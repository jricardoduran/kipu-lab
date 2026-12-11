// SPDX-License-Identifier: GPL-3.0-or-later
export const ENGINE = "forma/sculta@0.4.6";
const round = n => Number(Number(n).toFixed(3));
export function recipeFor(points,height){
 if(!Number.isFinite(height)||height<=0.05||height>200)throw Error("Altura inválida");
 const p=[];
 for(const v of points){const a=[round(v.x),round(-v.y)];if(!a.every(Number.isFinite))throw Error("Coordenada inválida");if(!p.length||a[0]!==p.at(-1)[0]||a[1]!==p.at(-1)[1])p.push(a)}
 if(p.length>2&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();
 let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}
 if(p.length<3||Math.abs(area)<0.01)throw Error("Huella degenerada");
 if(area<0)p.reverse();
 return "building = extrude2d(["+p.map(a=>"("+a.join(",")+")").join(",")+"], 0.05, "+round(height)+")";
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
