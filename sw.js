const CACHE='siraj-v19';const AUDIO_CACHE='siraj-audio-v1';
const CORE=['./','index.html','manifest.webmanifest','src/main.js?v=19','src/design-system/tokens.css?v=19','src/design-system/styles.css?v=19','src/design-system/app.css?v=19','assets/identity/siraj-symbol.svg','assets/identity/siraj-app-icon.svg','assets/fonts/amiri-quran-arabic.woff2','assets/images/hero.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==AUDIO_CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
if(u.pathname.includes('/assets/audio/')&&!e.request.headers.has('range')){e.respondWith(caches.open(AUDIO_CACHE).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));return}
const fresh=u.origin===location.origin&&(e.request.mode==='navigate'||/\.(html|css|js|webmanifest)$/.test(u.pathname));
e.respondWith(fetch(e.request,fresh?{cache:'no-cache'}:undefined).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
