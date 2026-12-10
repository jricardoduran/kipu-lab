// Experimental quadtree quantization, not the production AUO1 codec.
import {readFile} from 'node:fs/promises';
export const S=192;
export function address(x,y,d){const n=2**d;let a=Math.max(0,Math.min(n-1,Math.floor(x*n/S))),b=Math.max(0,Math.min(n-1,Math.floor(y*n/S))),z=0;for(let j=d-1;j>=0;j--)z=z*4+(((a>>j)&1)+2*((b>>j)&1));return z}
export function centre(z,d){let x=0,y=0;for(let j=d-1;j>=0;j--){let q=Math.floor(z/4**j)%4;x=x*2+(q&1);y=y*2+(q>>1)}const s=S/2**d;return [(x+.5)*s,(y+.5)*s]}
const area=p=>p.reduce((a,v,i)=>{const w=p[(i+1)%p.length];return a+v[0]*w[1]-v[1]*w[0]},0)/2;
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function properCross(p){for(let i=0;i<p.length;i++)for(let j=i+2;j<p.length;j++){if(i===0&&j===p.length-1)continue;const a=p[i],b=p[(i+1)%p.length],c=p[j],d=p[(j+1)%p.length];if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return true}return false}
function polygon(row){let p=[];for(let i=2;i<row.length;i+=2)p.push([row[i]/10,row[i+1]/10]);if(p.length>3&&same(p[0],p.at(-1)))p.pop();return p}
export function assess(row,d){const p=polygon(row),a=area(p),codes=p.map(([x,y])=>address(x,y,d)),q=codes.map(z=>centre(z,d)),b=area(q),error=Math.max(...p.map((v,i)=>Math.hypot(v[0]-q[i][0],v[1]-q[i][1]))),rel=Math.abs(b-a)/Math.max(Math.abs(a),1e-9),collapsed=q.some((v,i)=>same(v,q[(i+1)%q.length])&&!same(p[i],p[(i+1)%p.length])),bad=Math.sign(a)!==Math.sign(b)||Math.abs(b)<1e-9||collapsed||(!properCross(p)&&properCross(q));
 let prefix=d;for(let j=0;j<d;j++){if(new Set(codes.map(v=>Math.floor(v/4**(d-j-1)))).size!==1){prefix=j;break}}
 const raw=2*d*p.length,shared=2*prefix+2*(d-prefix)*p.length+Math.ceil(Math.log2(d+1));return {d,vertices:p.length,error,rel,collapsed,bad,raw,shared:Math.min(raw,shared)+1,prefix,sourceArea:Math.abs(a)}}
export function report(rows){let result=[];for(let d=4;d<=10;d++){const a=rows.map(r=>assess(r,d)),sort=a.map(v=>v.error).sort((a,b)=>a-b),rel=a.map(v=>v.rel).sort((a,b)=>a-b);result.push({depth:d,cellM:S/2**d,pointBits:2*d,meanMaxError:a.reduce((s,v)=>s+v.error,0)/a.length,p95MaxError:sort[Math.ceil(.95*a.length)-1],medianAreaError:rel[Math.floor(a.length/2)],collapsed:a.filter(v=>v.collapsed).length,bad:a.filter(v=>v.bad).length,within10pct:a.filter(v=>!v.bad&&v.rel<=.1).length,coordinateBytes:Math.ceil(a.reduce((s,v)=>s+v.raw,0)/8),prefixCoordinateBytes:Math.ceil(a.reduce((s,v)=>s+v.shared,0)/8)})}
 let counts={},chosen=[],fallback=0;for(const r of rows){let v;for(let d=4;d<=11;d++){const q=assess(r,d);if(!q.bad&&q.error<=.75&&q.rel<=.1){v=q;break}}if(!v){fallback++;continue}counts[v.d]=(counts[v.d]||0)+1;chosen.push(v)}
 return {objects:rows.length,depths:result,adaptive:{maxVertexM:.75,maxRelativeArea:.1,counts,fallback,coordinateBytes:Math.ceil(chosen.reduce((s,v)=>s+v.shared+3,0)/8),note:'Payload estimate with 3 depth bits per encoded object, excludes IDs, heights, vertex count, byte alignment and fallback records. No full topology or inter-object collision test.'}}
}
const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
if(process.argv.includes('--measure')){const cat=await read('../catalogo.json'),rows=[];for(const [k,h] of Object.entries(cat.cells)){const d=await read('../proyecciones/'+k+'/'+(h.geometryRevision||h.revision)+'.json');rows.push(...d.objects)}console.log(JSON.stringify(report(rows),null,2))}
