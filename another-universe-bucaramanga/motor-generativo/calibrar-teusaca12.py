"""Refine placement with Mapillary camera intrinsics. Reuses saved Gemini observations."""
import math,json,os,concurrent.futures,collections,numpy as np
from PIL import Image
from shapely.geometry import LineString,Point
import teusaca12 as t
from worker import ROOT,OUT,stage,records,hashval,taskkey,successful,checkpoint,atomic
from mapillary_adapter import api
def metadata(c):
 try:
  d=api(c['id'],{'fields':'id,width,height,camera_type,camera_parameters,computed_rotation,computed_compass_angle,exif_orientation'})
  return c['id'],{k:d.get(k) for k in ('width','height','camera_type','camera_parameters','computed_rotation','computed_compass_angle','exif_orientation')}
 except Exception as e:return c['id'],{'error':type(e).__name__}
def get_metadata(plan):
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:return dict(ex.map(metadata,plan['selected']))
def ray_heading(cam,meta,u):
 typ=meta.get('camera_type');a=meta.get('camera_parameters');w=meta.get('width');h=meta.get('height');orientation=meta.get('exif_orientation')
 if typ not in ('perspective','fisheye') or not isinstance(a,list) or len(a)<3 or not w or not h or orientation not in (None,1):return None
 f,k1,k2=map(float,a[:3])
 if not .08<f<4 or not all(math.isfinite(v) for v in (f,k1,k2)):return None
 r=(u-.5)*w/max(w,h);sgn=1 if r>=0 else -1;r=abs(r)
 def radial(z):return f*z*(1+k1*z*z+k2*z**4)
 # Invert the increasing branch only; reject parameters outside supported projection.
 lo,hi=0.,0.
 for z in np.linspace(.025,1.56 if typ=='fisheye' else 4,160):
  if radial(z)<radial(hi):break
  hi=float(z)
  if radial(hi)>=r:break
 if radial(hi)<r:return None
 for _ in range(25):
  mid=(lo+hi)/2
  if radial(mid)<r:lo=mid
  else:hi=mid
 angle=sgn*((lo+hi)/2 if typ=='fisheye' else math.atan((lo+hi)/2))
 heading=math.radians(cam['bearing'])
 rot=meta.get('computed_rotation')
 if isinstance(rot,list) and len(rot)==3 and all(type(v) in (float,int) for v in rot):
  v=np.array(rot,float);th=float(np.linalg.norm(v));R=np.eye(3)
  if th>1e-9:
   x,y,z=v/th;K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
   R=R+math.sin(th)*K+(1-math.cos(th))*(K@K)
  center=R.T@np.array([0,0,1.])
  centerheading=math.atan2(center[0],center[1])
  if abs(math.atan2(math.sin(centerheading-heading),math.cos(centerheading-heading)))<math.radians(15):
   ray=R.T@np.array([math.sin(angle),0,math.cos(angle)])
   return math.atan2(ray[0],ray[1])
 return heading+angle
def hit(cam,theta,faces,obstacles):
 p=Point(cam['x'],cam['y']);ray=LineString([p,(p.x+math.sin(theta)*65,p.y-math.cos(theta)*65)])
 hs=[]
 for f in faces:
  if (p.x-f['mid'][0])*f['normal'][0]+(p.y-f['mid'][1])*f['normal'][1]<=.5:continue
  q=ray.intersection(LineString([f['a'],f['b']]))
  if q.geom_type!='Point':continue
  d=p.distance(q)
  if 2<d<55:hs.append((d,f,q))
 if not hs:return None
 d,f,q=min(hs,key=lambda a:a[0])
 for bid,poly in obstacles:
  if bid==f['buildingId']:continue
  inter=ray.intersection(poly)
  if not inter.is_empty and p.distance(inter)<d-.6:return None
 a,b=sorted([f['a'],f['b']]);return f,LineString([a,b]).project(q,normalized=True)
def key(h):return (h[0]['sector'],h[0]['buildingId'],h[0]['faceId'])
def locate(cam,meta,u,fs,obs):
 if u['confidence']<.75 or u['occluded']:return {'status':'unlocated','reason':'occluded or low confidence'}
 if ray_heading(cam,meta,.5) is None:return {'status':'unlocated','reason':'camera intrinsics missing'}
 samples=[];center=(u['x0']+u['x1'])/2
 for i in range(15):
  x=u['x0']+(u['x1']-u['x0'])*(i+.5)/15
  theta=ray_heading(cam,meta,x)
  if theta is None:continue
  a=hit(cam,theta,fs,obs)
  if a:samples.append((i,a))
 if not samples:return {'status':'unlocated','reason':'calibrated rays miss building'}
 counts=collections.Counter(key(a) for _,a in samples);k,n=counts.most_common(1)[0]
 theta=ray_heading(cam,meta,center);checks=[hit(cam,theta+math.radians(d),fs,obs) for d in (-3,0,3)] if theta is not None else []
 if n<9 or not all(h and key(h)==k for h in checks) or (len(counts)>1 and counts.most_common(2)[1][1]>=5):return {'status':'unlocated','reason':'calibrated views ambiguous'}
 matching=[a for _,a in samples if key(a)==k];f=matching[0][0];ts=[a[1] for a in matching];lo,hi=min(ts),max(ts)
 if hi-lo<.09:return {'status':'unlocated','reason':'mapped width too small'}
 a,b=sorted([f['a'],f['b']])
 return {'status':'candidate','sector':f['sector'],'buildingId':f['buildingId'],'faceId':f['faceId'],'a':list(a),'b':list(b),'lo':round(lo,4),'hi':round(hi,4),'support':n,'reversed':ts[-1]<ts[0],'method':'camera-intrinsics-ray-v2'}
def main():
 plan=[r for r in records('8_4') if r['stage']=='teusaca-survey' and r['status']=='done'][-1]['payload']
 # Metadata is a separate immutable observation; no new calls to Gemini.
 md,_=stage('8_4','teusaca-camera-calibration',['camera-intrinsics-v2',[c['id'] for c in plan['selected']]],lambda:get_metadata(plan),True)
 if not md:raise SystemExit('Camera metadata unavailable')
 faces,obs=t.geo();heights={};scenes=[];attempts=0
 for k in t.AREA:
  for r in records(k):
   if r['stage']=='google' and r['status']=='done':
    for e in r['payload'].get('evidence',[]):heights[(k,e['buildingId'])]=e['value']
   if r['stage']=='teusaca-scene':attempts+=1
 for cam in plan['selected']:
  k=f"{int(cam['x']//192)}_{int(cam['y']//192)}";tk=taskkey(k,'teusaca-scene',[t.VERSION,t.MODEL,cam['id'],hashval(t.PROMPT)])
  r=successful(records(k),tk)
  if not r:continue
  s=t.compile_scene(cam,r['payload'],faces,obs,heights);fs,os_=t.localgeo(cam,faces,obs)
  meta=md.get(cam['id'],{});s['cameraCalibration']=meta
  for q in s['units']:
   u=q['visual'];a=locate(cam,meta,u,fs,os_)
   # Reject overlap with another clear unit of equal/higher confidence, not an obscured sliver.
   if any(v is not q and not v['visual']['occluded'] and v['visual']['confidence']>=u['confidence']-.02 and min(u['x1'],v['visual']['x1'])-max(u['x0'],v['visual']['x0'])>.07 for v in s['units']):a={'status':'unlocated','reason':'overlapping clear units'}
   if a['status']=='candidate' or ray_heading(cam,meta,.5) is not None:q['association']=a
   q['height']=heights.get((q['association'].get('sector'),q['association'].get('buildingId')))
  scenes.append(s)
 if not scenes:raise SystemExit('No stored scene')
 t.project(scenes,plan,heights,attempts)
 print('CALIBRATION',sum(ray_heading(c,md.get(c['id'],{}),.5) is not None for c in plan['selected']),'of',len(plan['selected']),'cameras',flush=True)
if __name__=='__main__':main()
