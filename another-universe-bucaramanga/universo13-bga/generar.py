import os,json,hashlib,re,base64,math,time,copy,subprocess,io,html
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image,ImageDraw
import requests,cairosvg
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'universo13-bga'
MODEL=os.environ.get('GEMINI_MODEL','gemini-3.6-flash')
LIMIT=12
calls=0
def read(p):return json.loads(p.read_text())
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
def write(p,v,immutable=False):
 p.parent.mkdir(parents=True,exist_ok=True);s=json.dumps(v,ensure_ascii=False,separators=(',',':')) if not isinstance(v,str) else v
 if immutable and p.exists():
  if p.read_text()!=s:raise ValueError('Immutable collision '+str(p))
  return
 temp=p.with_suffix(p.suffix+'.tmp');temp.write_text(s);temp.replace(p)
def checkpoint():
 subprocess.run(['git','add',str(OUT)],check=True)
 if subprocess.run(['git','diff','--cached','--quiet']).returncode:
  subprocess.run(['git','commit','-m','BGA 13: immutable visual evidence and projections'],check=True)
  for i in range(6):
   subprocess.run(['git','pull','--rebase','origin','main'],check=True)
   if subprocess.run(['git','push','origin','HEAD:main']).returncode==0:break
   time.sleep(2+i)
  else:raise RuntimeError('Cannot checkpoint after retries')
def pic(data,mime='image/jpeg'):
 return {'inlineData':{'mimeType':mime,'data':base64.b64encode(data).decode()}}
def query(skill,context,parts,keys):
 global calls
 prompt=(OUT/'skills'/(skill+'.md')).read_text()
 key=digest([MODEL,prompt,context,keys,[hashlib.sha256(base64.b64decode(p['inlineData']['data'])).hexdigest() for p in parts if 'inlineData' in p]])
 path=OUT/'trayectorias'/skill/(key+'.json')
 if path.exists():return read(path)['response']
 if calls>=LIMIT:return None
 calls+=1
 try:
  r=requests.post('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent',headers={'x-goog-api-key':os.environ['GEMINI_API_KEY']},json={'contents':[{'parts':[{'text':prompt+'\nContexto:\n'+json.dumps(context,ensure_ascii=False)},*parts]}],'generationConfig':{'temperature':0.15,'maxOutputTokens':8192,'responseMimeType':'application/json'}},timeout=100)
  if not r.ok:
   print(skill,'HTTP',r.status_code,flush=True);write(OUT/'errores'/(key+'-'+str(time.time_ns())+'.json'),{'task':key,'skill':skill,'http':r.status_code},True);checkpoint()
   if r.status_code in (401,403,429):raise SystemExit('Quota or credential stopped')
   return None
  d=r.json();c=d['candidates'][0]
  if c.get('finishReason')!='STOP':raise ValueError('Incomplete response')
  v=json.loads(''.join(p.get('text','') for p in c['content']['parts'] if not p.get('thought')))
  expected={'biblioteca':'components','asociacion':'matches','composicion':'facades'}[skill]
  if not isinstance(v,dict) or not isinstance(v.get(expected),list):raise ValueError('Invalid output')
  write(path,{'task':key,'skill':skill,'model':MODEL,'input':keys,'promptHash':digest(prompt),'contextHash':digest(context),'response':v,'usage':d.get('usageMetadata',{})},True);checkpoint()
  print(skill,'ok',len(v[expected]),flush=True);return v
 except (requests.RequestException,ValueError,KeyError,IndexError) as e:
  print(skill,'error',type(e).__name__,flush=True);return None
def validhex(c):return isinstance(c,str) and re.fullmatch(r'#[0-9a-fA-F]{6}',c) is not None
def box(a):return isinstance(a,list) and len(a)==4 and all(type(x) in (int,float) and math.isfinite(x) for x in a) and 0<=a[0]<a[2]<=1 and 0<=a[1]<a[3]<=1
def symbol(q,ids):
 if not isinstance(q,dict) or q.get('photoId') not in ids or not box(q.get('region')):return None
 name=q.get('id','');body=q.get('svg','')
 if not isinstance(name,str) or not re.fullmatch('[a-z][a-z0-9-]{2,60}',name) or not isinstance(body,str) or len(body)>9000:return None
 try:root=ET.fromstring('<root>'+body+'</root>')
 except ET.ParseError:return None
 if not 1<=len(root)<=80 or (root.text or '').strip():return None
 attrs={'x','y','width','height','d','fill','stroke','stroke-width','opacity','stroke-opacity'}
 for e in root:
  if e.tag not in ('rect','path') or len(e) or (e.text or '').strip() or (e.tail or '').strip() or not set(e.attrib)<=attrs:return None
  for k,v in e.attrib.items():
   if k in ('fill','stroke'):
    if v not in ('currentColor','none') and not validhex(v):return None
   elif k=='d':
    if len(v)>3000 or not re.fullmatch(r'[MmLlHhVvCcSsQqTtAaZz0-9.,+\- eE]+',v):return None
   elif not re.fullmatch(r'-?\d+(?:\.\d+)?',v) or abs(float(v))>1000:return None
 body=''.join(ET.tostring(e,encoding='unicode') for e in root)
 return {'id':name,'category':str(q.get('category','other'))[:60],'description':str(q.get('description',''))[:300],'photoId':q['photoId'],'region':q['region'],'defaultColor':q['defaultColor'] if validhex(q.get('defaultColor')) else '#b9b4a7','svg':body}
def make_library(components):
 defs='<defs>'+''.join('<symbol id="'+q['id']+'" viewBox="0 0 100 100" preserveAspectRatio="none">'+q['svg']+'</symbol>' for q in components)+'</defs>'
 return '<svg xmlns="http://www.w3.org/2000/svg">'+defs+'</svg>',defs
def sample():
 t=read(ROOT/'generacion-v1/teusaca-v1/estado.json')['photos']
 c=read(ROOT/'revision-fotografica/2_2/manifest.json')['photos']
 a=[dict(q,path='generacion-v1/teusaca-v1/fotos/'+q['file']) for q in t]
 a += [dict(q,path='revision-fotografica/2_2/'+q['file']) for q in c if q['n'] in (2,4,6,8) and q['status']=='downloaded']
 return a[:20]
def photo_part(q):
 im=Image.open(ROOT/q['path']).convert('RGB');im.thumbnail((768,768));buf=io.BytesIO();im.save(buf,format='JPEG',quality=84);return [{'text':'Foto '+q['imageId']},pic(buf.getvalue())]
def cell(cat,k):
 h=cat['cells'][k];return read(ROOT/'universo14/proyecciones'/k/((h.get('geometryRevision') or h['revision'])+'.json'))
def map_image(cat,k,targets,cam):
 d=cell(cat,k); im=Image.new('RGB',(800,800),'#e4e8df');g=ImageDraw.Draw(im);S=800/192
 def xy(x,y):return (x*S,y*S)
 for r in d['roads']:g.line([xy(r[2],r[3]),xy(r[4],r[5])],fill='#9b9f98',width=12)
 ids={t['object'] for t in targets}
 for r in d['objects']:
  p=[xy(r[i]/10,r[i+1]/10) for i in range(2,len(r),2)]
  g.polygon(p,fill='#bec8c0' if r[0] not in ids else '#d6aa67',outline='#66756e')
  if r[0] in ids:
   g.text((sum(x for x,y in p)/len(p),sum(y for x,y in p)/len(p)),str(r[0]),fill='black')
   for t in targets:
    if t['object']==r[0]:g.line([p[t['edge']],p[(t['edge']+1)%len(p)]],fill='#b52235',width=5)
 i,j=map(int,k.split('_'));x,y=xy(cam['x']-192*i,cam['y']-192*j);theta=math.radians(cam['bearing']);g.ellipse((x-5,y-5,x+5,y+5),fill='#007eb0');g.line((x,y,x+math.sin(theta)*55,y-math.cos(theta)*55),fill='#007eb0',width=4)
 b=io.BytesIO();im.save(b,format='PNG');return b.getvalue()
def render_sheet(components,defs):
 w=800;h=math.ceil(len(components)/5)*125
 content=''
 for i,q in enumerate(components):
  x=i%5*160;y=i//5*125
  content+=f'<use href="#{q["id"]}" x="{x+30}" y="{y+4}" width="100" height="85" color="{q["defaultColor"]}"/><text x="{x+80}" y="{y+108}" text-anchor="middle" font-size="10">{html.escape(q["id"])}</text>'
 # CairoSVG needs xlink href for compatibility.
 return cairosvg.svg2png(bytestring=(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="#e5e7df"/>'+defs+content.replace('href=','xlink:href=')+'</svg>').encode())
def valid_layout(f,ids):
 if not isinstance(f,dict) or not isinstance(f.get('components'),list):return None
 comps=[]
 def geom(q):
  return isinstance(q,dict) and all(type(q.get(k)) in (int,float) and math.isfinite(q[k]) for k in ('x','y','w','h')) and 0<=q['x']<1 and 0<=q['y']<1 and 0<q['w']<=1 and 0<q['h']<=1 and q['x']+q['w']<=1.001 and q['y']+q['h']<=1.001
 for q in f['components'][:80]:
  if geom(q) and q.get('symbol') in ids and validhex(q.get('color')):comps.append({k:q[k] for k in ('symbol','x','y','w','h','color')})
 if len(comps)<3 or len(comps)!=len(f['components']):return None
 signs=[]
 for q in f.get('signs',[])[:8]:
  if geom(q) and validhex(q.get('color')) and isinstance(q.get('text'),str):signs.append({**{k:q[k] for k in ('x','y','w','h','color')},'text':q['text'][:60]})
 return {'components':comps,'signs':signs,'missing':[str(x)[:120] for x in f.get('missing',[])[:20]],'notes':str(f.get('notes',''))[:400]}
def main():
 if not os.getenv('GEMINI_API_KEY'):raise SystemExit('Missing GEMINI_API_KEY')
 photos=sample();assert len(photos)==20 and all((ROOT/q['path']).exists() for q in photos)
 write(OUT/'muestra.json',{'photos':photos,'note':'Existing Mapillary photos, January 2022, reused for library; no new captures.'})
 comp={}
 for i in range(0,len(photos),5):
  batch=photos[i:i+5];ids=[q['imageId'] for q in batch]
  v=query('biblioteca',{'existing':[{'id':q['id'],'description':q['description']} for q in comp.values()]},[p for q in batch for p in photo_part(q)],ids)
  for q in (v or {}).get('components',[])[:15]:
   c=symbol(q,ids)
   if c and c['id'] not in comp:
    comp[c['id']]=c;write(OUT/'componentes'/c['id']/(digest(c)+'.json'),c,True)
  print('Library',len(comp),'components',flush=True)
 if not comp:raise SystemExit('No validated components')
 components=list(comp.values());lib,defs=make_library(components);librev=digest(components)
 write(OUT/'biblioteca'/('simbolos-'+librev+'.svg'),lib,True)
 write(OUT/'biblioteca'/('catalogo-'+librev+'.json'),{'revision':librev,'components':components},True)
 sheet=render_sheet(components,defs)
 write(OUT/'biblioteca.json',{'revision':librev,'svg':'biblioteca/simbolos-'+librev+'.svg','catalog':'biblioteca/catalogo-'+librev+'.json','count':len(components)})
 checkpoint()
 cat=read(ROOT/'universo14/catalogo.json');project=copy.deepcopy(cat);targets={}
 for k,h in cat['cells'].items():
  if not h['skins']:continue
  skin=read(ROOT/'universo14/capas'/k/((h.get('skinRevision') or h['revision'])+'.json'))
  prior=read(ROOT/'generacion-v1/teusaca-v1/sectores'/(k+'.json'))
  scene=read(ROOT/'generacion-v1/teusaca-v1/proyecciones'/k/(prior['revision']+'.json'))
  for q in skin['surfaces']:
   s=next((s for s in scene['scenes'] if s['id']==q['photoId']),None)
   if not s:continue
   u=next((u for u in s['units'] if u['id']==q['id']),None)
   if not u:continue
   targets.setdefault((k,q['photoId']),[]).append(dict(q,sector=k,view=s['view'],priorVisual=u['visual'],geometryRevision=h.get('geometryRevision',h['revision'])))
 # New edition deliberately does not silently use old skins.
 for h in project['cells'].values():h['skins']=0;h['skinRevision']=None
 accepted=[];matches=[];byphoto={q['imageId']:q for q in photos}
 for (k,pid),ts in targets.items():
  q=byphoto.get(pid)
  if not q:continue
  ctx={'sector':k,'camera':ts[0]['view'],'targets':[{a:v for a,v in t.items() if a!='view'} for t in ts],'note':'Map candidate edge in red, camera blue; prior assignments unverified.'}
  v=query('asociacion',ctx,photo_part(q)+[{'text':'Mapa geométrico de candidatos'},pic(map_image(cat,k,ts,ts[0]['view']),'image/png')],[pid,k,[t['id'] for t in ts]])
  chosen=[]
  for m in (v or {}).get('matches',[]):
   t=next((t for t in ts if t['id']==m.get('id')),None)
   if not t or m.get('status')!='candidate' or type(m.get('confidence')) not in (int,float) or not .75<=m['confidence']<=1 or not all(type(m.get(a)) in (int,float) for a in ('x0','x1')) or not 0<=m['x0']<m['x1']<=1:continue
   old=t['priorVisual'];overlap=max(0,min(m['x1'],old['x1'])-max(m['x0'],old['x0']))
   if overlap<.5*min(m['x1']-m['x0'],old['x1']-old['x0']):continue
   if any(t['id']==a['id'] for a in chosen):continue
   chosen.append(dict(t,match=m));matches.append(dict(t,match=m))
  if not chosen:continue
  ctx={'targets':[{k:v for k,v in t.items() if k!='view'} for t in chosen],'library':[{'id':c['id'],'category':c['category'],'description':c['description'],'defaultColor':c['defaultColor']} for c in components],'libraryRevision':librev}
  v=query('composicion',ctx,photo_part(q)+[{'text':'Lámina de símbolos existentes'},pic(sheet,'image/png')],[pid,k,librev,[t['id'] for t in chosen]])
  for f in (v or {}).get('facades',[]):
   t=next((t for t in chosen if t['id']==f.get('id')),None)
   if not t or any(t['id']==a['id'] for a in accepted):continue
   layout=valid_layout(f,comp)
   if layout:
    row=dict(t,layout=layout,libraryRevision=librev,photo=q);accepted.append(row);write(OUT/'composiciones'/k/(str(t['object'])+'-'+str(t['edge']))/(digest(row)+'.json'),row,True)
  print('Composed',len(accepted),flush=True)
  checkpoint()
 for k,h in project['cells'].items():
  rows=[q for q in accepted if q['sector']==k]
  if not rows:continue
  y=2;art=[];surfs=[]
  for q in rows:
   _,_,w,hh=q['rect'];w=max(80,min(380,w));hh=max(96,min(680,hh))
   parts=[]
   for c in q['layout']['components']:
    parts.append(f'<use href="#{c["symbol"]}" x="{c["x"]*w:.2f}" y="{c["y"]*hh:.2f}" width="{c["w"]*w:.2f}" height="{c["h"]*hh:.2f}" color="{c["color"]}"/>')
   for c in q['layout']['signs']:
    fs=min(c['h']*hh*.65,c['w']*w/max(1,len(c['text']))*1.5)
    parts.append(f'<text x="{(c["x"]+c["w"]/2)*w:.2f}" y="{(c["y"]+c["h"]/2)*hh:.2f}" font-size="{max(3,fs):.2f}" font-family="monospace" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="{c["color"]}">{html.escape(c["text"])}</text>')
   art.append(f'<svg x="2" y="{y}" width="{w}" height="{hh}" viewBox="0 0 {w} {hh}" overflow="hidden">'+''.join(parts)+'</svg>')
   surfs.append({**{a:q[a] for a in ('id','object','edge','lo','hi','flip','heightM','full','photoId')},'rect':[2,y,w,hh]});y+=hh+4
  svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="384" height="{y}" viewBox="0 0 384 {y}" shape-rendering="crispEdges">'+''.join(art)+'</svg>'
  ar=digest(svg);write(OUT/'atlas'/k/(ar+'.svg'),svg,True)
  skin={'schema':'au14.skin/1','sector':k,'library':'biblioteca/simbolos-'+librev+'.svg','atlas':'atlas/'+k+'/'+ar+'.svg','size':[384,y],'surfaces':surfs,'geometryRevision':h.get('geometryRevision',h['revision'])}
  rev=digest(skin);write(OUT/'capas'/k/(rev+'.json'),skin,True);h['skins']=len(surfs);h['skinRevision']=rev
  write(OUT/'trayectorias'/'proyeccion'/k/(rev+'.json'),{'revision':rev,'geometryRevision':skin['geometryRevision'],'libraryRevision':librev,'compositions':[digest(q) for q in rows]},True)
 write(OUT/'catalogo.json',project)
 report={'photos':len(photos),'components':len(components),'libraryRevision':librev,'matches':len(matches),'facades':len(accepted),'callsThisRun':calls,'surfaces':[{'sector':q['sector'],'object':q['object'],'edge':q['edge'],'photoId':q['photoId'],'id':q['id'],'instances':len(q['layout']['components']),'missing':q['layout']['missing'],'confidence':q['match']['confidence']} for q in accepted],'note':'Candidate associations only; no independent verification. Photographs are historical.'}
 write(OUT/'estado.json',report);checkpoint();print('RESULT',json.dumps(report),flush=True)
if __name__=='__main__':main()
