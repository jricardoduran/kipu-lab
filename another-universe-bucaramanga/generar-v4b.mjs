// Importador puntual de datos abiertos. No es un servidor del juego.
// Ejecutar desde cualquier directorio: node another-universe-bucaramanga/generar-v3.mjs
// Node 20+. La edición fija solo se publica si ambas consultas tienen éxito.
import {mkdir,writeFile,readFile,rename,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const S=192, KX=110460.37717563625,KY=111320;
const base=path.dirname(fileURLToPath(import.meta.url));
const destination=path.join(base,'trayectoria-v4b');
const temp=path.join(base,'.trayectoria-v4b-tmp');
const endpoint=process.env.OVERPASS_URL||'https://overpass-api.de/api/interpreter';
const grid=[-76,-40,47,87],gx0=Math.floor(grid[0]/4),gx1=Math.floor(grid[2]/4),gy0=Math.floor(grid[1]/4),gy1=Math.floor(grid[3]/4);
const queryFor=b=>'[out:json][timeout:100];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|pedestrian|footway|path|cycleway|steps|track)$"]('+b+');way["building"]('+b+');way["leisure"~"^(park|garden|recreation_ground)$"]('+b+');way["landuse"~"^(grass|forest|recreation_ground)$"]('+b+'););out geom;';
const bbox=(a,b,c,d)=>[7.125-d*4*S/KY,-73.13+a*4*S/KX,7.125-b*4*S/KY,-73.13+c*4*S/KX].map(v=>v.toFixed(7)).join(',');
const sources=[],ways=new Map();
if(process.argv[2]){
 const raw=JSON.parse(await readFile(process.argv[2],'utf8'));
 if(!Array.isArray(raw.elements)||!raw.elements.length)throw Error('Extracto local vacío');
 for(const w of raw.elements)if(w.type==='way'&&Array.isArray(w.geometry)&&w.geometry.every(n=>n&&Number.isFinite(n.lat)&&Number.isFinite(n.lon)))ways.set(w.id,w);
 sources.push({source:raw.source||'Extracto local OSM',bbox:bbox(gx0,gy0,gx1+1,gy1+1),osmTimestamp:raw.osmTimestamp||null,sha256:raw.sha256||null,ways:ways.size});
}else throw Error('La edición 04 requiere un extracto PBF local convertido a JSON');
/* for(let y=gy0;y<=gy1;y+=3){
 const b=bbox(gx0,y,gx1+1,Math.min(gy1+1,y+3));
 const q=queryFor(b);
 const url=endpoint+'?data='+encodeURIComponent(q);
 const res=await fetch(url,{headers:{'User-Agent':'KipuLab-AnotherUniverse/3.0 (github.com/jricardoduran/kipu-lab)'},signal:AbortSignal.timeout(150000)});
 if(!res.ok)throw Error('Overpass '+res.status+' '+b+' — no se publica una cobertura parcial.');
 const json=await res.json();if(!Array.isArray(json.elements)||json.remark)throw Error('Respuesta incompleta '+b);
 for(const w of json.elements)if(w.type==='way'&&Array.isArray(w.geometry)&&w.geometry.every(n=>n&&Number.isFinite(n.lat)&&Number.isFinite(n.lon)))ways.set(w.id,w);
 sources.push({bbox:b,osmTimestamp:json.osm3s?.timestamp_osm_base??null,ways:json.elements.length});
 console.log('Franja',b,json.elements.length,'vías/elementos');
 await new Promise(r=>setTimeout(r,3000));
}
*/
if(!ways.size)throw Error('Respuesta vacía');
const index=new Map();
for(let y=gy0;y<=gy1;y++)for(let x=gx0;x<=gx1;x++)index.set(x+'_'+y,[]);
for(const w of ways.values()){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
 for(const n of w.geometry){const x=(n.lon+73.13)*KX,y=(7.125-n.lat)*KY;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
 for(let gy=Math.max(gy0,Math.floor(t/(4*S)));gy<=Math.min(gy1,Math.floor(b/(4*S)));gy++)for(let gx=Math.max(gx0,Math.floor(l/(4*S)));gx<=Math.min(gx1,Math.floor(r/(4*S)));gx++)index.get(gx+'_'+gy).push(w)
}

function direction(t){
 const v=t['oneway:motorcar']??t['oneway:motor_vehicle']??t['oneway:vehicle']??t.oneway;
 if(Object.keys(t).some(k=>k.startsWith('oneway')&&k.endsWith(':conditional')))return 3;
 if(v==='yes'||v==='1'||v==='true')return 1;
 if(v==='-1'||v==='reverse')return 2;
 if(v==='no'||v==='0'||v==='false')return 0;
 if(v!=null)return 3;
 if(t.junction==='roundabout'||t.highway==='motorway')return 1;
 if(t.highway==='motorway_link')return 3;
 return 0
}
function convertRegion(elements,gx,gy){
 var out={},x0=gx*4,y0=gy*4;
 for(var y=y0;y<y0+4;y++)for(var x=x0;x<x0+4;x++)out[x+'_'+y]=[[],[],[]];
 function coord(n){return [(n.lon+73.13)*110460.37717563625,(7.125-n.lat)*111320]}
 function box(p){var b=[Infinity,Infinity,-Infinity,-Infinity];p.forEach(function(a){b[0]=Math.min(b[0],a[0]);b[1]=Math.min(b[1],a[1]);b[2]=Math.max(b[2],a[0]);b[3]=Math.max(b[3],a[1])});return b}
 function ranges(b,f){for(var y=Math.max(y0,Math.floor(b[1]/S));y<=Math.min(y0+3,Math.floor(b[3]/S));y++)for(var x=Math.max(x0,Math.floor(b[0]/S));x<=Math.min(x0+3,Math.floor(b[2]/S));x++)f(x,y,x*S,y*S,(x+1)*S,(y+1)*S)}
 function line(a,b,l,t,r,d){var dx=b[0]-a[0],dy=b[1]-a[1],u=0,v=1;var pq=[[-dx,a[0]-l],[dx,r-a[0]],[-dy,a[1]-t],[dy,d-a[1]]];for(var i=0;i<4;i++){var p=pq[i][0],q=pq[i][1];if(!p){if(q<0)return null;continue}var z=q/p;if(p<0)u=Math.max(u,z);else v=Math.min(v,z);if(u>v)return null}return [[a[0]+u*dx,a[1]+u*dy],[a[0]+v*dx,a[1]+v*dy]]}
 function poly(points,l,t,r,b){var p=points;[[0,l,1],[0,r,-1],[1,t,1],[1,b,-1]].forEach(function(edge){var axis=edge[0],val=edge[1],sign=edge[2],o=[];if(p.length){var a=p[p.length-1];p.forEach(function(c){var ai=(a[axis]-val)*sign>=0,ci=(c[axis]-val)*sign>=0;if(ai!==ci){var f=(val-a[axis])/(c[axis]-a[axis]);o.push([a[0]+f*(c[0]-a[0]),a[1]+f*(c[1]-a[1])])}if(ci)o.push(c);a=c})}p=o});return p}
 function local(p,x,y){var a=[];p.forEach(function(q){a.push(Math.round(q[0]-x*S),Math.round(q[1]-y*S))});return a}
 var seen=new Set();elements.forEach(function(w){if(w.type!=='way'||seen.has(w.id)||!Array.isArray(w.geometry)||w.geometry.length<2||w.geometry.some(function(n){return !n||!Number.isFinite(n.lat)||!Number.isFinite(n.lon)}))return;seen.add(w.id);var t=w.tags||{},p=w.geometry.map(coord),h=t.highway;
 if(h){var type=/motorway|trunk|primary/.test(h)?0:/secondary|tertiary/.test(h)?1:/footway|path|cycleway|steps|pedestrian/.test(h)?3:2;var n=String(t.name||t.ref||'').slice(0,160),dir=direction(t);
 for(var i=1;i<p.length;i++){var a=p[i-1],b=p[i];ranges(box([a,b]),function(x,y,l,top,r,d){var z=line(a,b,l,top,r,d);if(!z)return;var q=local(z,x,y);if(q[0]!==q[2]||q[1]!==q[3])out[x+'_'+y][0].push([type,n].concat(q,[dir]))})}}
 else if(p.length>=4&&p[0][0]===p[p.length-1][0]&&p[0][1]===p[p.length-1][1]){var build=t.building&&t.building!=='no';if(!build&&!/^(park|garden|recreation_ground|grass|forest)$/.test(t.leisure||t.landuse||''))return;ranges(box(p),function(x,y,l,top,r,d){var z=poly(p.slice(0,-1),l,top,r,d);if(z.length<3)return;var q=local(z,x,y);out[x+'_'+y][build?1:2].push(build?[w.id%6].concat(q):q)})}
 });return out
}
await rm(temp,{recursive:true,force:true});await mkdir(path.join(temp,'bloques'),{recursive:true});
let roads=0,buildings=0,parks=0,bytes=0,nonempty=0,directions=[0,0,0,0],motorDirections=[0,0,0,0],roadBytes=0;await mkdir(path.join(temp,'vial'),{recursive:true});
for(const [key,features] of index){
 const [gx,gy]=key.split('_').map(Number);
 const tiles=convertRegion(features,gx,gy);
 for(const d of Object.values(tiles)){roads+=d[0].length;d[0].forEach(a=>{directions[a[6]]++;if(a[0]!==3)motorDirections[a[6]]++});buildings+=d[1].length;parks+=d[2].length;if(d.some(a=>a.length))nonempty++}
 const data=JSON.stringify({tiles});bytes+=Buffer.byteLength(data);
 await writeFile(path.join(temp,'bloques',key+'.json'),data);const roadOnly=JSON.stringify({tiles:Object.fromEntries(Object.entries(tiles).map(([k,d])=>[k,[d[0],[],[]]]))});roadBytes+=Buffer.byteLength(roadOnly);await writeFile(path.join(temp,'vial',key+'.json'),roadOnly)
}
if(roads<89402||nonempty<2981||motorDirections[1]+motorDirections[2]<100)throw Error('Cobertura anormalmente baja; revisar datos antes de publicar.');
const manifest={version:'bga-osm-04b-'+new Date().toISOString().replace(/[^0-9]/g,'').slice(0,14),grid,sector:S,groups:[...index.keys()],bounds:[-14592,-7680,9216,16896],source:'OpenStreetMap',license:'ODbL-1.0',sources,ways:ways.size,roadSegments:roads,buildingFragments:buildings,greenFragments:parks,nonempty,bytes,roadBytes,directions,motorDirections,roadFormat:['class','name','x1','y1','x2','y2','direction']};
await writeFile(path.join(temp,'manifest.json'),JSON.stringify(manifest));
await writeFile(path.join(temp,'FUENTE.md'),'Datos © colaboradores de OpenStreetMap (https://www.openstreetmap.org/copyright), ODbL 1.0. Geometrías vectoriales derivadas, redondeadas a 1 m. Las franjas, fecha y conteos se describen en manifest.json. Sentidos OSM explícitos e inferidos según reglas documentadas; casos condicionales como desconocidos. No implementa restricciones de giro, acceso completo, niveles ni relaciones multipolígono.');
try{await readFile(path.join(destination,'manifest.json'));throw Error('Ya existe una edición fija; conservarla y crear una nueva carpeta/version antes de sustituir.')}catch(e){if(e.code!=='ENOENT')throw e}
await rename(temp,destination);console.log(JSON.stringify(manifest));
