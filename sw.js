const CACHE='siraj-v10';const AUDIO_CACHE='siraj-audio-v1';
const CORE=['./','index.html','manifest.webmanifest','src/main.js','src/design-system/tokens.css','src/design-system/styles.css','src/design-system/app.css','assets/identity/siraj-symbol.svg','assets/identity/siraj-app-icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==AUDIO_CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
if(new URL(e.request.url).pathname.includes('/assets/audio/')&&!e.request.headers.has('range')){e.respondWith(caches.open(AUDIO_CACHE).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));return}e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});
