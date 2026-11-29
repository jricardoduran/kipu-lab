'use strict';
/* Lector deliberadamente limitado al formato STORE del snapshot verificado. */
const SnapshotZip=(()=>{
const expected={size:135230797,count:1653,products:504,images:1650,references:2004,jsonHash:'1c1609ab64801161cc5de1d07467a0d7678c9c474273da794d2771084fb15aa9'};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const sha=async b=>hex(await crypto.subtle.digest('SHA-256',b));
async function open(file){
 if(file.size!==expected.size)throw Error('Tamaño distinto al snapshot histórico esperado');
 const read=async(p,n)=>{if(!Number.isSafeInteger(p)||!Number.isSafeInteger(n)||p<0||n<0||p+n>file.size)throw Error('Rango ZIP inválido');const b=new Uint8Array(await file.slice(p,p+n).arrayBuffer());if(b.length!==n)throw Error('Lectura parcial');return b;};
 const tailSize=Math.min(file.size,65557),tail=await read(file.size-tailSize,tailSize),t=new DataView(tail.buffer);let e=tail.length-22;
 while(e>=0&&(t.getUint32(e,true)!==0x06054b50||e+22+t.getUint16(e+20,true)!==tail.length))e--;
 if(e<0||t.getUint16(e+4,true)!==0||t.getUint16(e+6,true)!==0||t.getUint16(e+8,true)!==expected.count||t.getUint16(e+10,true)!==expected.count)throw Error('Directorio ZIP inesperado');
 const len=t.getUint32(e+12,true),offset=t.getUint32(e+16,true);if(offset+len!==file.size-tailSize+e||len>2*1024*1024)throw Error('Directorio fuera de límites');
 const bytes=await read(offset,len),v=new DataView(bytes.buffer),entries=new Map();let q=0;
 for(let i=0;i<expected.count;i++){
  if(q+46>bytes.length||v.getUint32(q,true)!==0x02014b50)throw Error('Entrada central inválida');
  const flag=v.getUint16(q+8,true),method=v.getUint16(q+10,true),compressed=v.getUint32(q+20,true),size=v.getUint32(q+24,true),n=v.getUint16(q+28,true),ex=v.getUint16(q+30,true),c=v.getUint16(q+32,true),local=v.getUint32(q+42,true);
  if(flag&1||method!==0||compressed!==size||q+46+n+ex+c>bytes.length||local>=offset)throw Error('ZIP incompatible con lector STORE');
  const name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(q+46,q+46+n));
  if(entries.has(name)||!(/^(productos\.json|trayectoria\.bin|imagenes\/|imagenes\/kobalt_[a-f0-9]{64}\.webp)$/.test(name)))throw Error('Entrada no admitida: '+name);
  entries.set(name,{size,local});q+=46+n+ex+c;
 }
 if(q!==len||[...entries.keys()].filter(x=>x.endsWith('.webp')).length!==expected.images)throw Error('Inventario ZIP inesperado');
 async function entry(name){const x=entries.get(name);if(!x)throw Error('Archivo faltante: '+name);const h=await read(x.local,30),d=new DataView(h.buffer);if(d.getUint32(0,true)!==0x04034b50||d.getUint16(8,true)!==0||d.getUint16(6,true)&1)throw Error('Cabecera local inválida');const n=d.getUint16(26,true),ex=d.getUint16(28,true);if(new TextDecoder().decode(await read(x.local+30,n))!==name)throw Error('Nombre local divergente');const start=x.local+30+n+ex;if(start+x.size>offset)throw Error('Entrada fuera del área de datos');return read(start,x.size);}
 const json=await entry('productos.json');if(await sha(json)!==expected.jsonHash)throw Error('SHA-256 de productos.json divergente');const data=JSON.parse(new TextDecoder().decode(json));
 if(!Array.isArray(data.items)||data.items.length!==expected.products)throw Error('Cantidad de productos inesperada');
 const ids=new Set(),hashes=new Set();let refs=0;
 for(const p of data.items){if(!Number.isSafeInteger(p.woo_id)||ids.has(p.woo_id)||!Array.isArray(p.images))throw Error('Registro inválido');ids.add(p.woo_id);for(const im of p.images){const h=im.sha_kobalt,name='kobalt_'+h+'.webp';if(!/^[a-f0-9]{64}$/.test(h)||im.nombre_kobalt!==name||!entries.has('imagenes/'+name))throw Error('Referencia de imagen inválida');hashes.add(h);refs++;}}
 if(hashes.size!==expected.images||refs!==expected.references)throw Error('Cobertura de imágenes inesperada');
 async function image(h){if(!hashes.has(h))throw Error('Imagen no referenciada');const name='kobalt_'+h+'.webp',b=await entry('imagenes/'+name);if(await sha(b)!==h)throw Error('SHA-256 imagen divergente: '+h);return {name,hash:h,bytes:b.length,data:b};}
 return {items:data.items,image,info:{products:ids.size,images:hashes.size,references:refs,generatedAt:data.generated_at}};
}
return {open,expected};})();
