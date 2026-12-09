"""Open Buildings 2.5D public GCS adapter, one sector per call.
Uses spatial window reads; never downloads a nationwide dataset.
"""
import json, math, requests, numpy as np, rasterio
from rasterio.features import geometry_mask
from rasterio.windows import from_bounds
from shapely.geometry import Polygon, box, mapping
from shapely.ops import transform
from pyproj import Transformer
from s2sphere import CellId, LatLng
from functools import lru_cache
BUCKET='open-buildings-temporal-data'
KX=110460.37717563625; KY=111320; S=192
def lonlat(x,y):return (-73.13+x/KX,7.125-y/KY)
def world(lon,lat):return ((lon+73.13)*KX,(7.125-lat)*KY)
def bounds(sector,pad=0):
 x,y=map(int,sector.split('_'));w,n=lonlat(x*S-pad,y*S-pad);e,s=lonlat((x+1)*S+pad,(y+1)*S+pad)
 return w,s,e,n
def get_json(url,params=None):
 r=requests.get(url,params=params,timeout=40);r.raise_for_status();return r.json()
@lru_cache(maxsize=32)
def manifests(token,year):
 prefix=f'v1/manifests/{token}_';url=f'https://storage.googleapis.com/storage/v1/b/{BUCKET}/o'
 page=None;out=[]
 while True:
  params={'prefix':prefix,'maxResults':1000}
  if page:params['pageToken']=page
  d=get_json(url,params)
  for obj in d.get('items',[]):
   name=obj['name']
   if f'_{year}_' in name:out.append(get_json('https://storage.googleapis.com/'+BUCKET+'/'+name))
  page=d.get('nextPageToken')
  if not page:break
 return out
def locate(sector,year=2023):
 w,s,e,n=bounds(sector,12);aoi=box(w,s,e,n);tokens={CellId.from_lat_lng(LatLng.from_degrees(lat,lon)).parent(2).to_token() for lat in (s,n) for lon in (w,e)}
 found={}
 for token in tokens:
  for man in manifests(token,year):
   for ts in man['tilesets']:
    crs=ts['crs'];pr=Transformer.from_crs('EPSG:4326',crs,always_xy=True);region=transform(pr.transform,aoi)
    for item in ts['sources']:
     a=item['affineTransform'];d=item['dimensions'];x,y=a['translateX'],a['translateY'];xx=x+d['width']*a['scaleX'];yy=y+d['height']*a['scaleY']
     if region.intersects(box(min(x,xx),min(y,yy),max(x,xx),max(y,yy))):
      uri=man['uriPrefix']+item['uris'][0];url=uri.replace('gs://','https://storage.googleapis.com/',1)
      if not url.startswith('https://storage.googleapis.com/'+BUCKET+'/'):raise ValueError('Unexpected raster origin')
      found[url]=crs
 return list(found)
def normalize(v):return str(v or '').lower().replace('-','_').replace(' ','_')
def read_sector(sector,buildings,year=2023):
 urls=locate(sector,year);out={}; diagnostics=[]
 if not urls:return out,{'status':'no_raster','urls':[]}
 # Aggregate across all intersecting raster tiles; only positive-presence samples.
 samples={b['id']:[] for b in buildings}; totals={b['id']:0 for b in buildings}
 x,y=map(int,sector.split('_'))
 for url in urls:
  with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif,.tiff',GDAL_HTTP_TIMEOUT='35',GDAL_HTTP_MAX_RETRY='2',VSI_CACHE='FALSE'):
   with rasterio.open(url) as ds:
    names=[normalize(v) for v in ds.descriptions]
    diagnostics.append({'url':url,'bands':names,'count':ds.count,'resolution':list(ds.res),'crs':str(ds.crs)})
    if 'building_height' not in names or 'building_presence' not in names:
     raise ValueError('Band labels not verified: '+str(names))
    hi=names.index('building_height')+1;pi=names.index('building_presence')+1
    project=Transformer.from_crs('EPSG:4326',ds.crs,always_xy=True)
    region=transform(project.transform,box(*bounds(sector,2)))
    win=from_bounds(*region.bounds,transform=ds.transform).round_offsets().round_lengths()
    try:win=win.intersection(rasterio.windows.Window(0,0,ds.width,ds.height))
    except rasterio.errors.WindowError:continue
    if win.width<=0 or win.height<=0:continue
    if win.width*win.height>4_000_000:raise ValueError('Window too large')
    vals=ds.read([hi,pi],window=win,masked=True).astype('float32').filled(np.nan);aff=ds.window_transform(win)
    h,pr=vals
    for b in buildings:
     a=b['geometry'];poly=Polygon([lonlat(x*S+a[i],y*S+a[i+1]) for i in range(1,len(a)-1,2)])
     if not poly.is_valid:poly=poly.buffer(0)
     if poly.is_empty:continue
     poly=transform(project.transform,poly)
     mask=geometry_mask([mapping(poly)],out_shape=h.shape,transform=aff,invert=True)
     totals[b['id']]+=int(mask.sum())
     good=mask&np.isfinite(h)&np.isfinite(pr)&(pr>=.65)&(h>=2)&(h<=100)
     if good.any():samples[b['id']].append((h[good],pr[good]))
 for id,parts in samples.items():
  if not parts:continue
  h=np.concatenate([v[0] for v in parts]);pr=np.concatenate([v[1] for v in parts])
  coverage=len(h)/max(1,totals[id])
  # Pixels at 0.5m spacing are correlated; count is not independent sample size.
  if coverage<.45 or len(h)<16:continue
  med=float(np.median(h));iqr=float(np.percentile(h,75)-np.percentile(h,25))
  quality=min(.95,.65+.25*coverage+.1*float(np.median(pr)))*max(.5,1-iqr/max(8,med*3))
  out[id]={'value':round(med,1),'presence':round(float(np.median(pr)),3),'coverage':round(coverage,3),'iqr':round(iqr,2),'pixels':len(h),'confidence':round(quality,3)}
 return out,{'status':'ok','urls':urls,'rasters':diagnostics,'year':year,'effectiveResolutionM':4}
