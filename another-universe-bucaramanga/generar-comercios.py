"""Build a public, contact-free projection of the pinned Overture Places release."""
import duckdb, json, math, pathlib, hashlib, collections, sys
RELEASE="2026-11-18.0"
BASE=pathlib.Path(__file__).resolve().parent
OUT=BASE/"comercios-v1"
TMP=BASE/".comercios-v1-tmp"
KX=110460.37717563625
KY=111320
S=192
bounds=(-14592,-7680,9216,16896)
west=-73.13+bounds[0]/KX
east=-73.13+bounds[2]/KX
south=7.125-bounds[3]/KY
north=7.125-bounds[1]/KY
if OUT.exists(): sys.exit("Edition already constituted; refusing to overwrite")
con=duckdb.connect()
con.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET s3_region='us-west-2'; SET threads=4; SET memory_limit='3GB'")
uri=f"s3://overturemaps-us-west-2/release/{RELEASE}/theme=places/type=place/*"
query=f"""SELECT id, names.primary, taxonomy.primary, ST_X(geometry), ST_Y(geometry), sources
FROM read_parquet('{uri}', hive_partitioning=true)
WHERE bbox.xmin >= {west} AND bbox.xmax < {east} AND bbox.ymin > {south} AND bbox.ymax <= {north}
AND names.primary IS NOT NULL AND length(trim(names.primary))>0"""
rows=con.execute(query).fetchall()
if len(rows)<10000: raise RuntimeError(f"Unexpectedly low coverage: {len(rows)}")
groups=collections.defaultdict(list)
categories=set()
seen=set()
providers=collections.Counter()
for id,name,cat,lon,lat,sources in rows:
    if id in seen or not all(math.isfinite(v) for v in (lon,lat)): continue
    x=(lon+73.13)*KX;y=(7.125-lat)*KY
    if not (bounds[0]<=x<bounds[2] and bounds[1]<=y<bounds[3]): continue
    if not isinstance(name,str) or not name.strip(): continue
    cat=str(cat or "other")[:100]
    if any(v in cat.lower() for v in ("private_residence","private_home")): continue
    # No contact, address, social profile or personal data fields are copied.
    seen.add(id);categories.add(cat)
    tx=math.floor(x/S);ty=math.floor(y/S)
    localx=min(191,max(0,round(x-tx*S)));localy=min(191,max(0,round(y-ty*S)))
    groups[(tx,ty)].append([localx,localy,cat,name.strip()[:180],str(id)])
    for src in sources or []:
        if isinstance(src,dict): providers[(str(src.get("dataset","unknown")),str(src.get("license","not specified")))]+=1
cats=sorted(categories)
ci={v:i for i,v in enumerate(cats)}
TMP.mkdir(exist_ok=False)
(TMP/"sectores").mkdir()
def dump(path,obj):
    data=json.dumps(obj,ensure_ascii=False,separators=(",",":")).encode()
    path.write_bytes(data);return len(data)
sizes=[]
for (x,y),rs in sorted(groups.items()):
    rs.sort(key=lambda a:a[4])
    sizes.append(dump(TMP/"sectores"/f"{x}_{y}.json",[[a[0],a[1],ci[a[2]],a[3],a[4]] for a in rs]))
manifest={"version":"places-"+RELEASE+"-01","release":RELEASE,"bounds":list(bounds),"sector":S,"count":len(seen),"sectors":[f"{x}_{y}" for x,y in sorted(groups)],"categories":cats,"bytes":sum(sizes),"largestSector":max(sizes),"fields":["x","y","category","name","id"],"source":"Overture Maps Foundation Places","providers":[{"dataset":k[0],"license":k[1],"observations":v} for k,v in sorted(providers.items())],"coverage":"rectangular extract; not municipal polygons; named places only"}
dump(TMP/"manifest.json",manifest)
(TMP/"FUENTE.md").write_text(f"""# Overture Maps Foundation Places
Release {RELEASE}. Public regional projection: coordinates quantized to 1 m, primary names, taxonomy categories and GERS IDs only. No contact fields. This is a separate dataset, not an OSM-derived database. Data may be stale, duplicated or mislocated. Not all places are businesses.
Source: {uri}
Licenses and notices: https://docs.overturemaps.org/attribution/
Provider and license observations are in manifest.json. Includes data from Meta and Microsoft (CDLA-Permissive-2.0), and other providers as documented by Overture; Foursquare data is Apache-2.0 and subject to its applicable NOTICE. 
""",encoding="utf8")
TMP.rename(OUT)
print(json.dumps({k:v for k,v in manifest.items() if k not in ("categories","sectors")},ensure_ascii=False))
