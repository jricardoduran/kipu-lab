import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
const ROOT=new URL('../',import.meta.url),OUT=new URL('./',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,ROOT),'utf8'));
const readOld=async path=>{try{return await read(path)}catch(e){if(e.code==='ENOENT')return null;throw e}};
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
async function save(path,data,immutable=false){
 const u=new URL(path,ROOT),s=JSON.stringify(data);
 await mkdir(dirname(u.pathname),{recursive:true});
 if(immutable){try{await writeFile(u,s,{flag:'wx'});return}catch(e){if(e.code!=='EEXIST')throw e;if(await readFile(u,'utf8')!==s)throw Error('Immutable record mismatch '+path);return}}
 await writeFile(u,s);
}
const base=await read('trayectoria-v4b/manifest.json'),catalog=await read('arquitectura-v1/manifest.json'),S=base.sector;
if(S!==192||catalog.base!==base.version)throw Error('Base mismatch');
const keys=process.argv.slice(2).length?process.argv.slice(2):Object.keys(catalog.sectors).sort();
const heads={};let total=0,known=0,arts=0,bytes=0;
for(const k of keys){
 const [x,y]=k.split('_').map(Number);if(!catalog.sectors[k])throw Error('No architecture for '+k);
 const tile=(await read('trayectoria-v4b/bloques/'+Math.floor(x/4)+'_'+Math.floor(y/4)+'.json')).tiles[k];
 const arch=await read('arquitectura-v1/'+catalog.sectors[k].path);
 const generated=await readOld('generacion-v1/sectores/'+k+'.json');
 const gen=generated?await read('generacion-v1/'+generated.path):null;
 const patches=new Map((gen?.patches||[]).map(b=>[b.id,b]));
 const prev=await readOld('universo14/sectores/'+k+'.json'),registry=prev?await read('universo14/registros/'+k+'/'+(prev.registryRevision||prev.revision)+'.json'):null;
 const assigned=new Map((registry?.identities||[]).map(v=>[v.ref,v.n]));let next=Math.max(0,...assigned.values())+1;
 const objects=new Map();for(const e of arch.events){if(e.op==='constitute'){objects.clear();for(const b of e.buildings)objects.set(b.id+'#'+b.part,{...b,attributes:{...b.attributes}})}else if(e.op==='patch'){for(const b of objects.values())if(b.id===e.id)Object.assign(b.attributes,e.attributes)}}
 const rows=[],identities=[],edges=new Map();
 for(const [ref,b] of [...objects].sort((a,b)=>a[0].localeCompare(b[0]))){
  if(!assigned.has(ref))assigned.set(ref,next++);const n=assigned.get(ref),p=patches.get(b.id),a={...b.attributes,...p?.attributes};
  const height=Number(a.height),floors=Number(a.floors);let h=null,method='unknown';
  if(Number.isFinite(height)&&height>=2&&height<=200){h=Math.round(height*10);method=p?.attributes?.height!=null?'height-observation':'source-height'}
  else if(Number.isInteger(floors)&&floors>=1&&floors<=60){h=Math.round(floors*31);method='floors-estimate'}
  const pts=b.geometry.slice(1).map(v=>Math.round(v*10));
  if(pts.length<6||pts.length%2||!pts.every(Number.isFinite))continue;
  rows.push([n,h,...pts]);identities.push({n,ref,source:b.source,heightMethod:method});
  for(let i=0;i<pts.length;i+=2){let j=(i+2)%pts.length,a=[pts[i]/10+x*S,pts[i+1]/10+y*S],b2=[pts[j]/10+x*S,pts[j+1]/10+y*S];let face='edge:'+([a,b2].sort((a,b)=>a[0]-b[0]||a[1]-b[1])).flat().map(v=>v.toFixed(1)).join(',');edges.set(ref.split('#')[0]+'/'+face,{n,edge:i/2,forward:a[0]<b2[0]||(a[0]===b2[0]&&a[1]<=b2[1])})}
 }
 for(const [ref,n] of assigned)if(!identities.some(v=>v.ref===ref))identities.push({n,ref,retired:true});
 rows.sort((a,b)=>a[0]-b[0]);identities.sort((a,b)=>a.n-b.n);
 const pack=await readOld('arte-v2/sectores/'+k+'.json'),surfaces=[];
 for(const q of pack?.surfaces||[]){const match=edges.get(q.buildingId+'/'+q.faceId);if(!match)continue;surfaces.push({id:q.id,object:match.n,edge:match.edge,lo:match.forward?q.lo:1-q.hi,hi:match.forward?q.hi:1-q.lo,flip:match.forward?q.reversed:!q.reversed,heightM:q.heightM,full:q.full,rect:q.rect,photoId:q.photoId})}
 const doc={schema:'au14.cell/1',sector:k,base:base.version,roads:tile[0],objects:rows,green:tile[2]};
 const art=surfaces.length?{schema:'au14.skin/1',sector:k,library:'../../arte-v2/componentes-v1.svg',atlas:'../../arte-v2/'+pack.atlas,size:pack.size,surfaces}:null;
 const registryDoc={schema:'au14.identities/1',sector:k,identities,source:{architecture:catalog.version,release:arch.release,generated:generated?.revision||null}};
 const geometryRevision=hash(doc),registryRevision=hash(registryDoc),skinRevision=art?hash(art):null,revision=hash([geometryRevision,registryRevision,skinRevision]);
 const head={schema:'au14.head/1',sector:k,revision,geometryRevision,registryRevision,skinRevision,objects:rows.length,knownHeights:rows.filter(a=>a[1]!=null).length,skins:surfaces.length};
 if(prev?.revision!==revision){
  const refs={objects:'proyecciones/'+k+'/'+geometryRevision+'.json',identities:'registros/'+k+'/'+registryRevision+'.json',skin:art?'capas/'+k+'/'+skinRevision+'.json':null};
  await save('universo14/'+refs.objects,doc,true);await save('universo14/'+refs.identities,registryDoc,true);
  if(art)await save('universo14/'+refs.skin,art,true);
  const event={schema:'au14.event/1',sector:k,op:prev?'reconstitute':'constitute',previous:prev?.revision||null,revision,source:{...registryDoc.source,art:pack?.revision||null},refs};
  await save('universo14/trayectorias/'+k+'/'+hash(event)+'.json',event,true);await save('universo14/sectores/'+k+'.json',head);
 }
 heads[k]=head;total+=head.objects;known+=head.knownHeights;arts+=head.skins;bytes+=Buffer.byteLength(JSON.stringify(doc));
}
const previous=await readOld('universo14/catalogo.json');const all={...previous?.cells,...heads};await save('universo14/catalogo.json',{schema:'au14.catalog/1',base:base.version,sector:S,origin:catalog.origin,scale:catalog.scale,grid:base.grid,cells:all,source:'Overture / OpenStreetMap / Google Open Buildings 2.5D',license:'ODbL-1.0'});
console.log(JSON.stringify({cells:keys.length,objects:total,knownHeights:known,skins:arts,projectionBytes:bytes}));
