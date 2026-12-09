"""Pilot: only 9 sectors around the existing spawn. Overture buildings, ODbL."""
import duckdb,json, pathlib, collections, math, hashlib
from shapely import wkb
from shapely.geometry import Polygon,box
from shapely.ops import transform,unary_union
from shapely.validation import make_valid
ROOT=pathlib.Path(__file__).resolve().parent
OUT=ROOT/'arquitectura-v1'
S=192; KX=110460.37717563625; KY=111320
RELEASE='2026-11-18.0'; BASE='bga-osm-04b-20261209033509'
tiles=[(x,y) for y in range(3,6) for x in range(7,10)]
bounds=(7*S,3*S,10*S,6*S)
w=-73.13+bounds[0]/KX;e=-73.13+bounds[2]/KX;n=7.125-bounds[1]/KY;s=7.125-bounds[3]/KY
con=duckdb.connect()
con.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET s3_region='us-west-2'; SET threads=4; SET memory_limit='3GB'")
uri=f"s3://overturemaps-us-west-2/release/{RELEASE}/theme=buildings/type=building/*"
rows=con.execute(f"""SELECT id, ST_AsWKB(geometry),height,num_floors,facade_color,facade_material,roof_color,roof_shape,roof_material,roof_height,sources
FROM read_parquet('{uri}',hive_partitioning=true)
WHERE bbox.xmin < {e} AND bbox.xmax > {w} AND bbox.ymin < {n} AND bbox.ymax > {s} AND coalesce(is_underground,false)=false""").fetchall()
if len(rows)<30:raise RuntimeError(f'Insufficient buildings {len(rows)}')
def project(x,y,z=None): return ((x+73.13)*KX,(7.125-y)*KY)
def polys(g):
 if g.is_empty:return []
 if g.geom_type=='Polygon':return [g]
 if hasattr(g,'geoms'):return [p for a in g.geoms for p in polys(a)]
 return []
features=[];providers=collections.Counter()
for id,geo,h,f,fc,fm,rc,rs,rm,rh,src in rows:
 g=make_valid(transform(project,wkb.loads(bytes(geo))))
 if g.is_empty:continue
 a={k:v for k,v in zip(['height','floors','facadeColor','facadeMaterial','roofColor','roofShape','roofMaterial','roofHeight'],[h,f,fc,fm,rc,rs,rm,rh]) if v is not None}
 for x in src or []:
  if isinstance(x,dict):providers[(str(x.get('dataset','unknown')),str(x.get('license','unspecified')))]+=1
 features.append((str(id),g,a))
base={}
for x,y in tiles:
 base.update(json.loads((ROOT/f'trayectoria-v4b/bloques/{x//4}_{y//4}.json').read_text())['tiles'])
OUT.mkdir(exist_ok=True);(OUT/'sectores').mkdir(exist_ok=True)
def dump(p,v):
 b=json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode();p.write_bytes(b);return len(b)
old=json.loads((OUT/'manifest.json').read_text());catalog=dict(old['sectors']); counts=collections.Counter();unique=set()
for x,y in tiles:
 k=f'{x}_{y}'
 if k in catalog:continue
 clip=box(x*S,y*S,(x+1)*S,(y+1)*S);items=[];geoms=[]
 for id,g,a in features:
  if not g.intersects(clip):continue
  for j,p in enumerate(polys(g.intersection(clip))):
   if p.area<4:continue
   # exterior only; interior courtyards not yet represented by renderer.
   coords=[v for xx,yy in list(p.exterior.coords)[:-1] for v in (round(xx-x*S,1),round(yy-y*S,1))]
   if len(coords)<6:continue
   items.append({'id':id,'part':j,'geometry':[int(hashlib.sha256(id.encode()).hexdigest()[:8],16)%6]+coords,'attributes':a,'source':'overture'})
   geoms.append(p);unique.add(id)
 for i,a in enumerate(base[k][1]):
  if len(a)<7:continue
  p=make_valid(Polygon([(a[j]+x*S,a[j+1]+y*S) for j in range(1,len(a)-1,2)]))
  if p.is_empty or p.area<4:continue
  overlap=unary_union([g for g in geoms if g.intersects(p)]).intersection(p).area
  if overlap/p.area>=.45:continue
  items.append({'id':f'osm-fragment:{BASE}:{k}:{i}','part':0,'geometry':a,'attributes':{},'source':'osm'})
 c=collections.Counter(z['source'] for z in items)
 for z in items:
  for a in z['attributes']:c[a]+=1
 event={'schema':'au.architecture.events/1','sector':k,'base':BASE,'release':RELEASE,'events':[{'seq':1,'op':'constitute','buildings':items}]}
 size=dump(OUT/'sectores'/f'{k}.json',event)
 catalog[k]={'path':f'sectores/{k}.json','bytes':size,'counts':dict(c),'revision':1}
 counts.update(c)
manifest={'schema':'au.architecture.catalog/1','version':'architecture-teusaca-12','base':BASE,'release':RELEASE,'origin':[7.125,-73.13],'scale':[KX,KY],'sector':S,'sectors':catalog,'counts':dict(sum((collections.Counter(v['counts']) for v in catalog.values()),collections.Counter())),'uniqueOverture':len({b['id'] for k in catalog for b in json.loads((OUT/catalog[k]['path']).read_text())['events'][0]['buildings'] if b['source']=='overture'}),'bytes':sum(a['bytes'] for a in catalog.values()),'providers':[{'dataset':k[0],'license':k[1],'observations':v} for k,v in sorted(providers.items())]}
dump(OUT/'manifest.json',manifest)
(OUT/'FUENTE-teusaca.md').write_text(f'Overture Buildings {RELEASE}, ODbL 1.0; https://docs.overturemaps.org/attribution/ . OSM contributors ODbL 1.0 https://www.openstreetmap.org/copyright . Regional projection. Footprints clipped per sector, exterior rings only. OSM fragments with >=45% coverage by Overture omitted; otherwise retained. Attributes absent remain unknown. No Street View imagery. {uri}',encoding='utf8')
print(json.dumps(manifest,ensure_ascii=False))
