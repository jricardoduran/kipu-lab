"""Reentrant sector worker. Durable immutable task records; outputs are derived.
python motor-generativo/worker.py --sectors 2_2 --max-vision 8
"""
import argparse,os,sys,json,hashlib,pathlib,subprocess,datetime,tempfile,time
from google25d import read_sector
from mapillary_adapter import discover,facades,associate,vision
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'generacion-v1'; JOURNAL=OUT/'trayectorias'; BASE=ROOT/'arquitectura-v1'
POLICY='worker-v1'; BASECAT=json.loads((BASE/'manifest.json').read_text())
def read(p):return json.loads(p.read_text())
def canonical(o):return json.dumps(o,sort_keys=True,separators=(',',':'),ensure_ascii=False,allow_nan=False)
def hashval(o):return hashlib.sha256(canonical(o).encode()).hexdigest()
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def atomic(p,v,immutable=False):
 p.parent.mkdir(parents=True,exist_ok=True);s=canonical(v)
 if p.exists() and p.read_text()==s:return
 if immutable and p.exists():raise RuntimeError('Immutable event already exists')
 fd,tmp=tempfile.mkstemp(dir=p.parent,prefix='.tmp-')
 try:
  with os.fdopen(fd,'w',encoding='utf-8') as f:f.write(s);f.flush();os.fsync(f.fileno())
  os.replace(tmp,p)
 finally:
  if os.path.exists(tmp):os.unlink(tmp)
def taskkey(sector,stage,inputs):return hashval([POLICY,BASECAT['base'],sector,stage,inputs])
def records(sector):return sorted((read(p) for p in (JOURNAL/sector).glob('*.json')),key=lambda a:(a['at'],a['id']))
def successful(rs,key):return next((r for r in rs if r['task']==key and r['status']=='done'),None)
def append(sector,key,stage,status,payload):
 body={'schema':'au.generator.event/1','sector':sector,'base':BASECAT['base'],'task':key,'stage':stage,'status':status,'at':stamp(),'payload':payload}
 body['id']=hashval(body);atomic(JOURNAL/sector/(body['id']+'.json'),body,True);return body
def checkpoint(enabled):
 if not enabled:return
 subprocess.run(['git','add','--',str(OUT.relative_to(ROOT.parent))],cwd=ROOT.parent,check=True)
 if subprocess.run(['git','diff','--cached','--quiet'],cwd=ROOT.parent).returncode==0:return
 subprocess.run(['git','commit','-m','AU generator checkpoint'],cwd=ROOT.parent,check=True)
 # A single worker per workflow group. Never overwrite remote history.
 subprocess.run(['git','pull','--rebase','origin','main'],cwd=ROOT.parent,check=True)
 subprocess.run(['git','push','origin','HEAD:main'],cwd=ROOT.parent,check=True)
def buildings(sector):
 p=BASE/'sectores'/(sector+'.json')
 return [b for e in read(p)['events'] if e['op']=='constitute' for b in e['buildings']] if p.exists() else []
def stage(sector,name,inputs,fn,ck):
 key=taskkey(sector,name,inputs);rs=records(sector);prior=successful(rs,key)
 if prior:return prior['payload'],False
 last=next((r for r in reversed(rs) if r['task']==key and r['status']=='error'),None)
 if last and (datetime.datetime.now(datetime.timezone.utc)-datetime.datetime.fromisoformat(last['at'])).total_seconds()<300:return None,False
 try:payload=fn()
 except Exception as e:
  # Never log credential-bearing URLs, HTTP response bodies or arbitrary exceptions.
  msg=type(e).__name__
  if isinstance(e,RuntimeError) and str(e).startswith(('Mapillary HTTP ','Vision HTTP ','Mapillary thumbnail unavailable','MAPILLARY_TOKEN required','OPENAI_API_KEY required')):msg=str(e)[:100]
  if isinstance(e,ValueError) and str(e).startswith('Band labels not verified:'):msg=str(e)[:160]
  append(sector,key,name,'error',{'error':msg});checkpoint(ck);print(sector,name,msg,flush=True);return None,True
 append(sector,key,name,'done',payload);checkpoint(ck);return payload,True
def satellite(sector,bs):
 out,diag=read_sector(sector,bs)
 ev=[]
 for id,v in out.items():
  ev.append({'id':hashval(['google25d-v1',sector,id,2023]),'buildingId':id,'field':'height','value':v['value'],'source':'google-open-buildings-2.5d','year':2023,'visible':True,'association':.85,'confidence':v['confidence'],'license':'ODbL-1.0','method':'median-masked-presence-v1','sample':v,'rasterUrls':diag['urls']})
 return {'evidence':ev,'diagnostics':diag}
def plan(sector,bs):
 images,complete=discover(sector);x,y=map(int,sector.split('_'));neighbors={f'{i}_{j}':buildings(f'{i}_{j}') for i in range(x-1,x+2) for j in range(y-1,y+2)}
 fs,obs=facades(sector,bs,neighbors);c=associate(images,fs,obs)
 return {'images':len(images),'complete':complete,'faces':len(fs),'candidates':c}
def materialize(sector,ck):
 rs=records(sector);ev={}
 for r in rs:
  if r['status']=='done':
   for e in r['payload'].get('evidence',[]):
    if e['id'] in ev and canonical(ev[e['id']])!=canonical(e):raise RuntimeError('Evidence ID collision')
    ev[e['id']]=e
 events=[ev[k] for k in sorted(ev)]
 # Reuse authoritative JS fusion in Node. No alternate policy.
 node="import {fuse} from './fusion-evidencias.mjs';let s='';for await(const c of process.stdin)s+=c;process.stdout.write(JSON.stringify(fuse(JSON.parse(s))));"
 res=json.loads(subprocess.run(['node','--input-type=module','-e',node],cwd=ROOT,input=canonical(events),text=True,capture_output=True,check=True).stdout)
 patches={}
 for r in res['resolved']:
  b=patches.setdefault(r['buildingId'],{'id':r['buildingId'],'attributes':{},'facades':{}})
  if r['faceId']:b['facades'].setdefault(r['faceId'],{})[r['field']]=r['value']
  else:b['attributes'][r['field']]=r['value']
  # Keep attribute-level provenance in runtime without transferring source images.
  b.setdefault('provenance',{})[(r['faceId']+'/' if r['faceId'] else '')+r['field']]={'evidence':r['evidence'],'source':r['source'],'dateRange':r['dateRange'],'confidence':r['confidence']}
  if r['source']=='mapillary':
   e=ev[r['evidence']];b['provenance'][(r['faceId']+'/' if r['faceId'] else '')+r['field']].update({'url':e['url'],'author':e['author'],'license':e['license']})
 digest=hashval([sector,BASECAT['base'],res['policy'],events])
 doc={'schema':'au.generator.projection/1','sector':sector,'base':BASECAT['base'],'revision':digest,'patches':list(patches.values()),'policy':res['policy']}
 # The pointer is mutable; every historical projection remains immutable.
 atomic(OUT/'proyecciones'/sector/(digest+'.json'),doc,True)
 atomic(OUT/'sectores'/(sector+'.json'),{'schema':'au.generator.head/1','sector':sector,'revision':digest,'path':f'proyecciones/{sector}/{digest}.json','patches':len(patches)})
 bs=buildings(sector);plans=[r['payload'] for r in rs if r['status']=='done' and r['stage']=='mapillary-plan'];g=[r for r in rs if r['status']=='done' and r['stage']=='google'];p=plans[-1] if plans else {}
 done={r['task'] for r in rs if r['stage']=='vision' and r['status']=='done'}
 expected=[taskkey(sector,'vision',[c['face']['buildingId'],c['face']['faceId'],c['image']['id'],os.environ.get('VISION_MODEL','gpt-4o-mini'),'prompt-v1']) for c in p.get('candidates',[])]
 report={'sector':sector,'buildings':len(set(b['id'] for b in bs)),'heightBuildings':len(set(r['buildingId'] for r in res['resolved'] if r['field']=='height')),'facadeBuildings':len(set(r['buildingId'] for r in res['resolved'] if r['faceId'])),'facades':len(set((r['buildingId'],r['faceId']) for r in res['resolved'] if r['faceId'])),'evidence':len(events),'rejected':len(res['rejected']),'conflicts':sum(len(r['conflicts']) for r in res['resolved']),'google':'queried' if g else 'pending','mapillary':'queried' if plans else 'pending','photosFound':p.get('images',0),'coverageComplete':p.get('complete',False),'facadesPlanned':len(expected),'facadesAnalyzed':sum(k in done for k in expected),'facadesPending':sum(k not in done for k in expected),'errors':sum(r['status']=='error' for r in rs),'revision':digest,'runtimeBytes':len(canonical(doc).encode()),'historyEvents':len(rs)}
 atomic(OUT/'estado'/(sector+'.json'),report);checkpoint(ck);return report
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--sectors',nargs='+',default=None);ap.add_argument('--next',type=int,default=0);ap.add_argument('--max-vision',type=int,default=0);ap.add_argument('--survey',default='initial');ap.add_argument('--git-checkpoint',action='store_true');ap.add_argument('--status-only',action='store_true');a=ap.parse_args()
 if not 0<=a.max_vision<=100:raise ValueError('max-vision 0..100')
 remaining=a.max_vision
 if not 0<=a.next<=25:raise ValueError('next 0..25')
 selected=a.sectors or ['2_2']
 if a.next:
  if a.sectors:raise ValueError('Use either --next or --sectors')
  selected=[]
  def priority(k):
   x,y=map(int,k.split('_'));return ((x-2)**2+(y-2)**2,y,x)
  for k in sorted(BASECAT['sectors'],key=priority):
   rs=records(k);bh=hashval(buildings(k))
   g=successful(rs,taskkey(k,'google',[bh,2023,'google25d-v1']))
   m=successful(rs,taskkey(k,'mapillary-plan',[bh,a.survey,'center-ray-v1']))
   missing=not g or bool(os.environ.get('MAPILLARY_TOKEN') and not m)
   if m and os.environ.get('MAPILLARY_TOKEN') and os.environ.get('OPENAI_API_KEY') and remaining:
    missing=missing or any(not successful(rs,taskkey(k,'vision',[c['face']['buildingId'],c['face']['faceId'],c['image']['id'],os.environ.get('VISION_MODEL','gpt-4o-mini'),'prompt-v1'])) for c in m['payload']['candidates'])
   if missing:selected.append(k)
   if len(selected)>=a.next:break
  if not selected:print('No pending executable tasks in catalog; coverage gaps are not marked observed.',flush=True)
 for sector in dict.fromkeys(selected):
  if sector not in BASECAT['sectors']:raise ValueError('Sector not yet constituted: '+sector)
  bs=buildings(sector);basehash=hashval(bs)
  if not a.status_only:
   stage(sector,'google',[basehash,2023,'google25d-v1'],lambda:satellite(sector,bs),a.git_checkpoint)
   if os.environ.get('MAPILLARY_TOKEN'):
    payload,_=stage(sector,'mapillary-plan',[basehash,a.survey,'center-ray-v1'],lambda:plan(sector,bs),a.git_checkpoint)
    if payload and os.environ.get('OPENAI_API_KEY'):
     for c in payload['candidates']:
      if remaining<=0:break
      key=taskkey(sector,'vision',[c['face']['buildingId'],c['face']['faceId'],c['image']['id'],os.environ.get('VISION_MODEL','gpt-4o-mini'),'prompt-v1'])
      if successful(records(sector),key):continue
      _,ran=stage(sector,'vision',[c['face']['buildingId'],c['face']['faceId'],c['image']['id'],os.environ.get('VISION_MODEL','gpt-4o-mini'),'prompt-v1'],lambda c=c:{'evidence':vision(c),'imageId':c['image']['id'],'faceId':c['face']['faceId']},a.git_checkpoint)
      remaining-=int(ran)
  print(canonical(materialize(sector,a.git_checkpoint)),flush=True)
if __name__=='__main__':main()
