'use strict';
const PersonalSource=(()=>{
 const key='06-asistente-personal/trayectoria.k5b';
 function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('kipu-asistente-personal',1);r.onupgradeneeded=()=>r.result.createObjectStore('datos');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
 async function cache(k,v){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('datos',v===undefined?'readonly':'readwrite'),s=t.objectStore('datos'),r=v===undefined?s.get(k):s.put(v,k);let x;r.onsuccess=()=>x=r.result;t.oncomplete=()=>{d.close();ok(x)};t.onabort=t.onerror=()=>{d.close();no(t.error||r.error||Error('IndexedDB'))};});}
 async function recognize(m){const st=Nucleo.memoria();await Nucleo.restaurar(st,new Uint8Array(m.bytes),Ambiente.usar(Nucleo));return Recursivo.conectar(Nucleo,Ambiente,st);}
 async function load(){const old=await cache(key);let material,mode,warning='';
 try{const ref=await fetch('https://api.github.com/repos/jricardoduran/kipu-lab/git/ref/heads/main',{cache:'no-store'});if(!ref.ok)throw Error('GitHub HTTP '+ref.status);const commit=(await ref.json()).object.sha;if(!/^[a-f0-9]{40}$/.test(commit))throw Error('Commit inválido');if(old?.commit===commit){material=old;mode='IndexedDB (commit conocido)';}else{const url='https://raw.githubusercontent.com/jricardoduran/kipu-lab/'+commit+'/'+key;const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);material={commit,bytes:await r.arrayBuffer()};mode='GitHub → IndexedDB';}}
 catch(e){warning=e.message;if(old){material=old;mode='Copia local';}else{const r=await fetch(new URL('trayectoria.k5b',location.href),{cache:'no-store'});if(!r.ok)throw Error('No se pudo adquirir binario '+r.status);material={commit:null,bytes:await r.arrayBuffer()};mode='Pages → IndexedDB';}}
 if(material!==old){if(old){const a=new Uint8Array(old.bytes),b=new Uint8Array(material.bytes);if(a.length>b.length||!a.every((v,i)=>v===b[i]))throw Error('Corte divergente: se conserva el prefijo local');}
 await recognize(material);await cache(key,material);}
 const saved=await cache(key);if(!saved)throw Error('No hay material persistido');const root=await recognize(saved);return {root,head:await root.head(),material:saved,mode,warning};}
 const ask=(root,corte,tabla,geometrias=[])=>root.consultaRuta({geometrias,pregunta:{op:'filas',tabla},corte});
 async function project(root,corte){
 const tables=await root.consultaRuta({pregunta:{op:'tablas'},corte}),org=await ask(root,corte,'Organizacion'),groups=[];
 for(const o of org){const t=tables[o.destino];if(!t)throw Error('Destino inexistente '+o.destino);const rows=await ask(root,corte,t.tabla);const g={...o,tabla:t.tabla,rows};
 if(t.tabla==='Obligacion'){for(const ob of rows){const path=['obligacion-'+ob.posicion];ob.path=path;ob.obs=await ask(root,corte,'Observacion',path);ob.vencimientos=await ask(root,corte,'Vencimiento',path);const geos=await root.consultaRuta({geometrias:path,pregunta:{op:'geometrias'},corte});for(const v of ob.vencimientos){const name='vencimiento-'+v.posicion;v.pagos=geos.some(x=>x.nombre===name)?await ask(root,corte,'Realizacion',[...path,name]):[];}}}groups.push(g);}
 const p={corte,tables,groups};const k='proyeccion/'+corte.cutHash;await cache(k,p);const saved=await cache(k);if(!saved)throw Error('Proyección no persistida');return saved;}
 return {load,project};
})();