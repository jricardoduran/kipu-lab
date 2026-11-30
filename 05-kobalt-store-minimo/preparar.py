import os,zipfile,json,hashlib,re
from pathlib import Path
tmp=Path(os.environ['RUNNER_TEMP'])
z=zipfile.ZipFile(tmp/'snapshot-kobalt.zip')
infos=z.infolist()
assert len(infos)==1653 and len({i.filename for i in infos})==1653
assert all(not i.filename.startswith('/') and '..' not in Path(i.filename).parts for i in infos)
assert sum(i.file_size for i in infos)<160_000_000 and z.testzip() is None
b=z.read('productos.json')
assert hashlib.sha256(b).hexdigest()=='1c1609ab64801161cc5de1d07467a0d7678c9c474273da794d2771084fb15aa9'
rows=json.loads(b)['items'];assert len(rows)==504 and len({p['woo_id'] for p in rows})==504
images={};out=[];refs=0
from collections import Counter
keys=Counter();stock_keys=Counter();attribute_types=Counter()
for p in rows:
    keys.update(p.keys())
    stock_keys.update((p.get('stock') or {}).keys())
    attribute_types.update([type(p.get('attributes')).__name__])
    links=[]
    for i in p['images']:
        h=i['sha_kobalt'];name='kobalt_'+h+'.webp'
        assert re.fullmatch('[a-f0-9]{64}',h) and i['nombre_kobalt']==name
        if h not in images:
            blob=z.read('imagenes/'+name)
            assert hashlib.sha256(blob).hexdigest()==h
            assert (Path('04-kobalt-store/imagenes')/name).read_bytes()==blob
            images[h]=len(blob)
        links.append({'name':name,'hash':h,'bytes':images[h]});refs+=1
    out.append({'product':{k:v for k,v in p.items() if k!='images'},'images':links})
assert len(images)==1650 and refs==2004
(tmp/'productos-kipu.json').write_text(json.dumps(out,ensure_ascii=False))
audit={'keys':dict(keys),'stockKeys':dict(stock_keys),'attributeTypes':dict(attribute_types),'sourceBytes':135230797,'sourceSha256':'a331e11e52281724af743e90feb99732c7a38e5d5a8cf2d8d5446811ea304e56','imageBytes':sum(images.values())}
(tmp/'audit.json').write_text(json.dumps(audit,ensure_ascii=False))
print('AUDITORIA',json.dumps(audit,ensure_ascii=False))
