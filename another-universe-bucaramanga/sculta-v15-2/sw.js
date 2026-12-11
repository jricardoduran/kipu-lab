const CACHE="au-sculta15-2-shell-01";
const CORE=["./","./index.html","./core.js","./bridge.js","./worker.js","./edge.js","./forma.wasm","../vendor/three.module.min.js"];
const URLS=new Set(CORE.map(p=>new URL(p,self.location.href).pathname));
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==self.location.origin||!URLS.has(u.pathname))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
 const key=new URL(u.pathname,u.origin).href;
 try{const r=await fetch(e.request);if(r.ok){await c.put(key,r.clone());return r}const previous=await c.match(key);return previous||r}catch(err){const previous=await c.match(key);if(previous)return previous;throw err}
 }));
});