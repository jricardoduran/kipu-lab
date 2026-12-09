"""Fetch a bounded review sample from the completed plan; no URLs or secrets retained."""
import io, json, pathlib, requests
from PIL import Image, ImageOps, ImageDraw
from worker import records, ROOT, atomic
from mapillary_adapter import api
def main():
 plans=[r for r in records('2_2') if r['stage']=='mapillary-plan' and r['status']=='done']
 if not plans:raise SystemExit('No completed plan')
 plan=plans[-1];out=ROOT/'revision-fotografica'/'2_2';out.mkdir(parents=True,exist_ok=True)
 candidates=plan['payload']['candidates'][:9];rows=[]
 for n,c in enumerate(candidates,1):
  i=c['image'];f=c['face'];file=f'{n:02d}.jpg'
  row={'n':n,'imageId':i['id'],'author':i['creator'],'capturedAt':i['capturedAt'],'url':'https://www.mapillary.com/app/?pKey='+i['id']+'&focus=photo','license':'CC-BY-SA-4.0','buildingId':f['buildingId'],'faceId':f['faceId'],'distance':c['distance'],'file':file,'status':'pending'}
  try:
   a=api(i['id'],{'fields':'id,thumb_1024_url'})
   url=a.get('thumb_1024_url')
   if not url or not url.startswith('https://'):raise ValueError('Missing image')
   with requests.get(url,stream=True,timeout=25) as r:
    r.raise_for_status();data=bytearray()
    for b in r.iter_content(65536):
     data.extend(b)
     if len(data)>3_000_000:raise ValueError('Image too large')
   im=Image.open(io.BytesIO(data)).convert('RGB');im.thumbnail((1024,1024));im.save(out/file,quality=84,optimize=True)
   row['status']='downloaded';row['bytes']=(out/file).stat().st_size
  except Exception as e:row['status']='unavailable';row['error']=type(e).__name__
  rows.append(row)
 atomic(out/'manifest.json',{'schema':'au.review.sample/1','sector':'2_2','plan':plan['id'],'photos':rows,'note':'Bounded review sample, not loaded by game; resized/reencoded photographs, CC BY-SA 4.0, original authors and links in each record.'})
 html=['<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Revisión Mapillary</title><style>body{background:#132028;color:#fff;font:16px system-ui;padding:20px}a{color:#a8dcc7}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:14px}article{background:#26363e;padding:10px;border-radius:10px}img{width:100%;height:auto}small{overflow-wrap:anywhere}</style><h1>Mapillary · Fachadas candidatas 2_2</h1><p>Asociaciones geométricas pendientes de revisión. Fotografías CC BY-SA 4.0, redimensionadas. No se descargan en el juego.</p><main>']
 import html as H
 for r in rows:
  html.append('<article><h2>'+str(r['n'])+' · '+H.escape(r['capturedAt'][:10])+'</h2>')
  if r['status']=='downloaded':html.append('<img loading="lazy" src="'+r['file']+'" alt="Fotografía candidata a revisión">')
  html.append('<p><a href="'+H.escape(r['url'],quote=True)+'">Original en Mapillary</a> · '+H.escape(r['author'])+' · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p><small>Edificio '+H.escape(r['buildingId'])+'<br>Fachada '+H.escape(r['faceId'])+'<br>Distancia estimada '+str(r['distance'])+' m</small></article>')
 (out/'index.html').write_text(''.join(html)+'</main>',encoding='utf8')
 print(json.dumps({'downloaded':sum(r['status']=='downloaded' for r in rows),'total':len(rows),'bytes':sum(r.get('bytes',0) for r in rows)}))
if __name__=='__main__':main()
