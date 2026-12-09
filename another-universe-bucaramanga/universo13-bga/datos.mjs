// Data access: immutable projections + mutable heads. No AI or photos.
export class Store {
 constructor(){this.db=null;this.bytes=0;this.requests=0;this.hits=0;this.pending=new Map();this.offline=false}
 async open(){try{this.db=await new Promise((ok,no)=>{const r=indexedDB.open('au13-bga-world',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch{}}
 get(k){return new Promise(ok=>{try{if(!this.db)return ok(null);const r=this.db.transaction('data').objectStore('data').get(k);r.onsuccess=()=>ok(r.result??null);r.onerror=()=>ok(null)}catch{ok(null)}})}
 put(k,v){return new Promise(ok=>{try{if(!this.db)return ok();const t=this.db.transaction('data','readwrite');t.objectStore('data').put(v,k);t.oncomplete=t.onerror=t.onabort=()=>ok()}catch{ok()}})}
 acquire(path,{fresh=false,format='json'}={}){
  const key=new URL(path,location.href).href;if(this.pending.has(key))return this.pending.get(key);
  const task=(async()=>{const cached=await this.get(key);if(cached!==null&&(!fresh||this.offline)){this.hits++;return cached}if(this.offline)throw Error('No está en caché: '+path);
   try{this.requests++;const r=await fetch(key,{cache:fresh?'no-cache':'default'});if(!r.ok)throw Error('HTTP '+r.status+' '+path);const raw=await r.text();this.bytes+=new TextEncoder().encode(raw).length;const v=format==='text'?raw:JSON.parse(raw);await this.put(key,v);return v}
   catch(e){if(cached!==null){this.hits++;return cached}throw e}
  })();this.pending.set(key,task);task.then(()=>this.pending.delete(key),()=>this.pending.delete(key));return task
 }
}
export const keyAt=(x,y)=>Math.floor(x/192)+'_'+Math.floor(y/192);
export const points=row=>{const p=[];for(let i=2;i<row.length;i+=2)p.push([row[i]/10,row[i+1]/10]);return p};
export function contains(p,x,y){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
export function needed(catalog,x,y,r=65){return Object.keys(catalog.cells).filter(k=>{const [i,j]=k.split('_').map(Number),a=i*192,b=j*192;return Math.hypot(Math.max(a-x,0,x-a-192),Math.max(b-y,0,y-b-192))<=r})}
export function validateCell(doc,k,base){if(doc.schema!=='au14.cell/1'||doc.sector!==k||doc.base!==base||!Array.isArray(doc.objects)||new Set(doc.objects.map(r=>r[0])).size!==doc.objects.length||doc.objects.some(r=>!Number.isInteger(r[0])||r.length<8||r.length%2||!(r[1]===null||Number.isInteger(r[1]))||!r.slice(2).every(Number.isInteger)))throw Error('Cuadrícula incompatible '+k);return doc}
