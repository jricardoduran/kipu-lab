"use strict";
const CACHE="kipu-education-local-v1";
const PAGE=new URL("./index.html",self.location.href).href;
self.addEventListener("install",e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.add(new Request(PAGE,{cache:"reload"}));await self.skipWaiting();})()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||e.request.mode!=="navigate"||u.origin!==self.location.origin||![PAGE,new URL("./",self.location.href).href].includes(u.origin+u.pathname))return;e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok){const c=await caches.open(CACHE);await c.put(PAGE,r.clone());return r}}catch{}return (await caches.match(PAGE))||new Response("Offline page not cached",{status:503});})());});
