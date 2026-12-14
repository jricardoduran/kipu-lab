"use strict";
const ROOT=new URL("./",self.location.href),SHELL=new URL("index.html",ROOT).href,CACHE="kobalt-cooperation-shell-v1";
self.addEventListener("install",e=>e.waitUntil((async()=>{const r=await fetch(SHELL,{cache:"no-cache"});if(!r.ok)throw Error("Shell unavailable");await(await caches.open(CACHE)).put(SHELL,r);await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{if(e.request.mode!=="navigate")return;const u=new URL(e.request.url);if(u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;const p=u.pathname.slice(ROOT.pathname.length).replace(/\/$/,"");if(p&&p!=="index.html"&&!/^[a-z0-9][a-z0-9-]{0,62}$/.test(p))return;e.respondWith((async()=>{const c=await caches.open(CACHE),r=await c.match(SHELL);return r||fetch(e.request)})())});
