// Produce deterministic materialized patches from independently collected evidence.
// node constituir-observaciones.mjs 2_2 google.json mapillary.json
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {fuse} from './fusion-evidencias.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),[sector,...files]=process.argv.slice(2);
if(!/^-?\d+_-?\d+$/.test(sector||'')||!files.length)throw Error('Usage: node constituir-observaciones.mjs sector observations.json ...');
const base=JSON.parse(await readFile(path.join(root,'arquitectura-v1','sectores',sector+'.json'),'utf8'));
const ids=new Set(base.events.flatMap(e=>e.buildings||[]).map(b=>b.id));
const events=[];
for(const file of files){
 const d=JSON.parse(await readFile(file,'utf8'));
 if(d.sector!==sector||d.base!==base.base||!Array.isArray(d.events))throw Error('Sector or base mismatch: '+file);
 for(const e of d.events){if(!ids.has(e.buildingId))throw Error('Unknown building: '+e.buildingId);events.push(e)}
}
const unique=new Map();
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x}
for(const e of events){const x=canonical(e),v=unique.get(e.id);if(v&&JSON.stringify(v)!==JSON.stringify(x))throw Error('Conflicting evidence ID '+e.id);unique.set(e.id,x)}
const sorted=[...unique.values()].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
const result=fuse(sorted),patches=new Map();
for(const r of result.resolved){
 if(!patches.has(r.buildingId))patches.set(r.buildingId,{id:r.buildingId,attributes:{},facades:{}});
 const b=patches.get(r.buildingId);
 if(r.faceId){b.facades[r.faceId]??={};b.facades[r.faceId][r.field]=r.value}
 else b.attributes[r.field]=r.value;
}
const digest=createHash('sha256').update(JSON.stringify([sector,base.base,result.policy,sorted])).digest('hex');
const doc={schema:'au.fused-observations/1',sector,base:base.base,revision:digest,policy:result.policy,evidence:sorted,resolution:result.resolved,rejected:result.rejected,patches:[...patches.values()]};
const dir=path.join(root,'observaciones-v1','sectores',sector);
await mkdir(dir,{recursive:true});
const target=path.join(dir,digest+'.json');
try{await writeFile(target,JSON.stringify(doc),{flag:'wx'})}catch(e){if(e.code!=='EEXIST')throw e}
console.log(JSON.stringify({sector,revision:digest,observations:sorted.length,attributes:result.resolved.length,buildings:patches.size,rejected:result.rejected.length,file:target}));
