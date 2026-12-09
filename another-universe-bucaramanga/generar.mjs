// Ejecutar node generar.mjs. Descarga exactamente las cajas del piloto. Los datos OSM pueden cambiar; no sobrescribir una edición publicada.
import {mkdirSync,writeFileSync} from 'node:fs';
const convert=function convert(inputs){
 const S=192,lat0=7.125,lon0=-73.130,kx=111320*Math.cos(lat0*Math.PI/180),ky=111320;
 const nodes=new Map(),ways=new Map(),sectors=new Map(), names=[],nameIndex=new Map();
 const bounds=inputs.map(s=>s.data.bounds), minX=Math.floor((Math.min(...bounds.map(b=>b.minlon))-lon0)*kx),maxX=Math.ceil((Math.max(...bounds.map(b=>b.maxlon))-lon0)*kx),minY=Math.floor((lat0-Math.max(...bounds.map(b=>b.maxlat)))*ky),maxY=Math.ceil((lat0-Math.min(...bounds.map(b=>b.minlat)))*ky);
 for(const s of inputs)for(const e of s.data.elements){if(e.type==="node")nodes.set(e.id,e);else if(e.type==="way")ways.set(e.id,e)}
 function sector(x,y){let k=x+"_"+y;if(!sectors.has(k))sectors.set(k,{r:[],b:[],p:[]});return sectors.get(k)}
 function coord(n){return [(n.lon-lon0)*kx,(lat0-n.lat)*ky]}
 function clipLine(a,b,l,t,r,d){let dx=b[0]-a[0],dy=b[1]-a[1],u=0,v=1;for(const [p,q] of [[-dx,a[0]-l],[dx,r-a[0]],[-dy,a[1]-t],[dy,d-a[1]]]){if(p===0){if(q<0)return null;continue}let z=q/p;if(p<0)u=Math.max(u,z);else v=Math.min(v,z);if(u>v)return null}return [[a[0]+u*dx,a[1]+u*dy],[a[0]+v*dx,a[1]+v*dy]]}
 function clipPoly(points,l,t,r,b){let p=points;for(const [axis,val,sign] of [[0,l,1],[0,r,-1],[1,t,1],[1,b,-1]]){let o=[];if(!p.length)return o;let a=p[p.length-1];for(const c of p){let ai=(a[axis]-val)*sign>=0,ci=(c[axis]-val)*sign>=0;if(ai!==ci){let f=(val-a[axis])/(c[axis]-a[axis]);o.push([a[0]+f*(c[0]-a[0]),a[1]+f*(c[1]-a[1])])}if(ci)o.push(c);a=c}p=o}return p}
 function local(p,x,y){return p.flatMap(q=>[Math.round(q[0]-x*S),Math.round(q[1]-y*S)])}
 function box(p){return [Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]}
 function ranges(b,fn){for(let y=Math.max(Math.floor(minY/S),Math.floor(b[1]/S));y<=Math.min(Math.floor((maxY-1)/S),Math.floor(b[3]/S));y++)for(let x=Math.max(Math.floor(minX/S),Math.floor(b[0]/S));x<=Math.min(Math.floor((maxX-1)/S),Math.floor(b[2]/S));x++){const l=Math.max(x*S,minX),t=Math.max(y*S,minY),r=Math.min((x+1)*S,maxX),d=Math.min((y+1)*S,maxY);fn(x,y,l,t,r,d)}}
 let roadWays=0,buildingWays=0,parkWays=0;
 for(const w of ways.values()){const t=w.tags||{},p=(w.nodes||[]).map(id=>nodes.get(id)).filter(Boolean).map(coord);if(p.length<2||p.length!==(w.nodes||[]).length)continue;const h=t.highway;
 if(h&&["motorway","trunk","primary","secondary","tertiary","unclassified","residential","living_street","service","motorway_link","trunk_link","primary_link","secondary_link","tertiary_link","pedestrian","footway","path","cycleway","steps"].includes(h)){roadWays++;let type=/motorway|trunk|primary/.test(h)?0:/secondary|tertiary/.test(h)?1:/footway|path|cycleway|steps|pedestrian/.test(h)?3:2;let name=t.name||"",ni=-1;if(name){if(!nameIndex.has(name)){nameIndex.set(name,names.length);names.push(name)}ni=nameIndex.get(name)}for(let i=1;i<p.length;i++)ranges(box([p[i-1],p[i]]),(x,y,l,top,r,b)=>{let z=clipLine(p[i-1],p[i],l,top,r,b);if(!z)return;let a=local(z,x,y);if(a[0]===a[2]&&a[1]===a[3])return;sector(x,y).r.push([type,ni,...a])});}
 else if(p.length>=4&&w.nodes[0]===w.nodes[w.nodes.length-1]&&(t.building&&t.building!=="no"||["park","garden","recreation_ground"].includes(t.leisure)||["grass","forest","recreation_ground"].includes(t.landuse))){let isBuilding=!!(t.building&&t.building!=="no");if(isBuilding)buildingWays++;else parkWays++;ranges(box(p),(x,y,l,top,r,b)=>{let z=clipPoly(p.slice(0,-1),l,top,r,b);if(z.length<3)return;let a=local(z,x,y);if(isBuilding)sector(x,y).b.push([w.id%6,...a]);else sector(x,y).p.push(a)});}
 }
 // Materialize only sector descriptors, including genuinely empty cells in the coverage rectangle.
 for(let y=Math.floor(minY/S);y<=Math.floor((maxY-1)/S);y++)for(let x=Math.floor(minX/S);x<=Math.floor((maxX-1)/S);x++)sector(x,y);
 const meta={version:"bga-osm-01",sector:S,origin:[lat0,lon0],scale:[ky,kx],bounds:[minX,minY,maxX,maxY],grid:[Math.floor(minX/S),Math.floor(minY/S),Math.floor((maxX-1)/S),Math.floor((maxY-1)/S)],source:"OpenStreetMap",license:"ODbL-1.0",names:names.length,roads:roadWays,buildings:buildingWays,parks:parkWays,coverage:bounds,tiles:sectors.size};
 return {meta,sectors,names};
};
const urls=["https://api.openstreetmap.org/api/0.6/map.json?bbox=-73.13,7.117,-73.126,7.121","https://api.openstreetmap.org/api/0.6/map.json?bbox=-73.126,7.117,-73.122,7.121","https://api.openstreetmap.org/api/0.6/map.json?bbox=-73.13,7.121,-73.126,7.125","https://api.openstreetmap.org/api/0.6/map.json?bbox=-73.126,7.121,-73.122,7.125"];
const inputs=[];for(const url of urls){const r=await fetch(url,{headers:{'User-Agent':'KipuLab/1.0 (public research; github.com/jricardoduran/kipu-lab)'}});if(!r.ok)throw Error('HTTP '+r.status);inputs.push({url,data:await r.json()})}
const {meta,sectors,names}=convert(inputs);const base=new URL('./resultado/',import.meta.url);mkdirSync(new URL('sectores/',base),{recursive:true});writeFileSync(new URL('topologia.json',base),JSON.stringify(meta));writeFileSync(new URL('nombres.json',base),JSON.stringify(names));for(const [k,d] of sectors)writeFileSync(new URL('sectores/'+k+'.json',base),JSON.stringify([d.r,d.b,d.p]));console.log(meta);
