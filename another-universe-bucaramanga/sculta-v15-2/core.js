// SPDX-License-Identifier: GPL-3.0-or-later
export const ENGINE = "forma/sculta@0.4.6";
const round = n => Number(Number(n).toFixed(3));
export function recipeFor(points,height,low=0.05){
 if(!Number.isFinite(height)||!Number.isFinite(low)||height<=low||height>200||low<0)throw Error("Altura inválida");
 const p=[];
 for(const v of points){const a=[round(v.x),round(-v.y)];if(!a.every(Number.isFinite))throw Error("Coordenada inválida");if(!p.length||a[0]!==p.at(-1)[0]||a[1]!==p.at(-1)[1])p.push(a)}
 if(p.length>2&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();
 let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}
 if(p.length<3||Math.abs(area)<0.01)throw Error("Huella degenerada");
 if(area<0)p.reverse();
 return "building = extrude2d(["+p.map(a=>"("+a.join(",")+")").join(",")+"], "+round(low)+", "+round(height)+")";
}
export function stlToWorld(bytes){
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(d.byteLength<84)throw Error("STL incompleto");
 const n=d.getUint32(80,true);
 if(!n||84+n*50!==d.byteLength||n>200000)throw Error("STL inválido");
 const out=new Float32Array(n*9);
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){let q=84+i*50+12+j*12,k=i*9+j*3;
  out[k]=d.getFloat32(q,true);out[k+1]=d.getFloat32(q+8,true);out[k+2]=-d.getFloat32(q+4,true);
  if(!Number.isFinite(out[k]+out[k+1]+out[k+2]))throw Error("Triángulo no finito");
 }
 return out;
}
export function generate(engine,code){
 const s=engine.createSession();
 try{const result=s.eval(code,{strict:true});const bytes=s.exportBytes("stl",{part:"building"});return {triangles:stlToWorld(bytes),bytes:bytes.byteLength,ms:result.elapsed_ms}}finally{s.free()}
}
export function appendRevision(history,recipes,now){
 const canonical=JSON.stringify(recipes);
 if(JSON.stringify(history.at(-1)?.recipes)===canonical)return history;
 return [...history,{engine:ENGINE,revision:history.length+1,at:now,recipes}];
}

/** Convert Gemini's normalized observed facade rectangles into actual closed extrusions. */
export function facadeRecipes(p,height,units,ox,oz){
 const out=[],clamp=n=>Math.max(0,Math.min(1,Number(n)));
 function inside(x,y){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)hit=!hit}return hit}
 for(const q of units.slice(0,5)){
  const A=q.association,v=q.visual;if(!A||!v||v.confidence<.65||!Array.isArray(v.features)||!A.a||!A.b)continue;
  let ax=A.a[0]-ox,az=A.a[1]-oz,dx=A.b[0]-A.a[0],dz=A.b[1]-A.a[1],len=Math.hypot(dx,dz);if(len<.5)continue;
  let nx=-dz/len,nz=dx/len;if(inside(ax+dx*.5+nx*.2,az+dz*.5+nz*.2)){nx=-nx;nz=-nz}
  const lo=clamp(A.lo),hi=clamp(A.hi),hh=Math.min(height-.08,v.fullBuilding?height-.08:Math.max(3.4,(v.visibleLevels||1)*3.1));if(hi-lo<.015||hh<.3)continue;
  for(const f of v.features.slice(0,18)){
   if(!/^#[0-9a-f]{6}$/i.test(f.color||''))continue;
   const x=clamp(f.x),y=clamp(f.y),w=Math.min(clamp(f.w),1-x),h=Math.min(clamp(f.h),1-y);
   const rows=Math.max(1,Math.min(8,Math.floor(f.rows||1))),cols=Math.max(1,Math.min(8,Math.floor(f.cols||1)));
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    if(out.length>=96)return out;
    let u0=x+w*c/cols,u1=x+w*(c+1)/cols,v0=y+h*r/rows,v1=y+h*(r+1)/rows;
    if(cols>1){u0+=w/cols*.08;u1-=w/cols*.08}if(rows>1){v0+=h/rows*.08;v1-=h/rows*.08}
    if(A.reversed)[u0,u1]=[1-u1,1-u0];const t0=lo+(hi-lo)*u0,t1=lo+(hi-lo)*u1;
    const z0=Math.max(.05,hh*(1-v1)+.05),z1=Math.min(height,hh*(1-v0)+.05);
    if((t1-t0)*len<.05||z1-z0<.05)continue;
    const depth=/balcony|awning|canopy/.test(f.kind)? .35:f.kind==='wall'?.035:.075;
    const offset=f.kind==='wall'?.025:.07;
    const P=(t,d)=>({x:ax+dx*t+nx*d,y:az+dz*t+nz*d});
    try{out.push({kind:f.kind,color:f.color,code:recipeFor([P(t0,offset),P(t1,offset),P(t1,offset+depth),P(t0,offset+depth)],z1,z0)})}catch(e){}
   }
  }
 }
 return out;
}
