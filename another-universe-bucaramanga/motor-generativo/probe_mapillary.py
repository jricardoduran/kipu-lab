"""Bounded Mapillary access diagnostic; does not persist URLs, secrets or photo bytes."""
import os, requests
from google25d import bounds
from worker import stage,canonical,records
from mapillary_adapter import api
def probe():
 q={'bbox':','.join(map(str,bounds('2_2',45))),'fields':'id,captured_at,computed_geometry,geometry,computed_compass_angle,compass_angle,creator,is_pano','limit':30}
 d=api('images',q);rows=d.get('data',[])
 out={'sampleCount':len(rows),'hasMore':bool(d.get('paging',{}).get('next')),'withCreator':sum(bool((x.get('creator') or {}).get('username')) for x in rows),'withBearing':sum(x.get('computed_compass_angle') is not None or x.get('compass_angle') is not None for x in rows),'panoramas':sum(x.get('is_pano') is True for x in rows),'samples':[]}
 for x in rows[:3]:
  a=api(str(x['id']),{'fields':'id,creator,captured_at,thumb_256_url,thumb_1024_url,thumb_2048_url'})
  item={'id':str(x['id']),'creatorAvailable':bool((a.get('creator') or {}).get('username')),'thumbnailFields':[k for k in ('thumb_256_url','thumb_1024_url','thumb_2048_url') if a.get(k)]}
  url=a.get('thumb_1024_url') or a.get('thumb_256_url') or a.get('thumb_2048_url')
  if url and url.startswith('https://'):
   try:
    with requests.get(url,stream=True,timeout=20) as r:
     item['httpStatus']=r.status_code;item['imageReadable']=r.ok and r.headers.get('Content-Type','').startswith('image/') and bool(next(r.iter_content(1024),b''))
   except requests.RequestException:item['imageReadable']=False
  out['samples'].append(item)
 return out
if __name__=='__main__':
 if not os.environ.get('MAPILLARY_TOKEN'):raise SystemExit('MAPILLARY_TOKEN missing')
 result,_=stage('2_2','mapillary-access-probe',['probe-v1'],probe,True)
 print(canonical(result),flush=True)
