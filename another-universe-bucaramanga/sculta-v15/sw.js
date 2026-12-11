const CACHE="au-sculta15-shell-02";
const CORE=["./","./index.html","./core.mjs","./bridge.mjs","./worker.mjs","./edge.mjs","./forma.wasm","../vendor/three.module.min.js","../open-world-engine.js","../mando-openworld.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==self.location.origin)return;
 if(!CORE.some(p=>new URL(p,self.location.href).pathname===u.pathname))return;
 e.respondWith(caches.open(CACHE).then(async c=>{const k=u.pathname;const cached=await c.match(k);if(cached)return cached;const r=await fetch(e.request);if(r.ok)await c.put(k,r.clone());return r}));
});
