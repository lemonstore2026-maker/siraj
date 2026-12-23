const CACHE='siraj-v26';const AUDIO_CACHE='siraj-audio-v1';const MEDIA_CACHE='siraj-media-v1';
const CORE=['./','index.html','manifest.webmanifest','src/main.js?v=26','src/design-system/tokens.css?v=26','src/design-system/styles.css?v=26','src/design-system/app.css?v=26','assets/identity/siraj-symbol.svg','assets/identity/siraj-app-icon.svg','assets/fonts/amiri-quran-arabic.woff2','assets/images/hero.webp','assets/images/intro-poster.webp','assets/brand/maz-studio-logo.svg','assets/images/share-card.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==AUDIO_CACHE&&x!==MEDIA_CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
if(u.pathname.includes('/assets/audio/')&&!e.request.headers.has('range')){e.respondWith(caches.open(AUDIO_CACHE).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));return}
// Intro video (v22): runtime-cache after first play, never precached at
// install. Range requests are answered by slicing the cached full file.
if(u.pathname.includes('/assets/video/')){e.respondWith((async()=>{try{
 const c=await caches.open(MEDIA_CACHE);let res=await c.match(u.href);
 if(!res){res=await fetch(u.href);if(res.ok)await c.put(u.href,res.clone())}
 const range=e.request.headers.get('range');
 if(range&&res.ok){const buf=await res.clone().arrayBuffer();
  const m=/bytes=(\d+)-(\d*)/.exec(range);
  if(m){const start=+m[1],end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
   return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${start}-${end}/${buf.byteLength}`,'Accept-Ranges':'bytes','Content-Length':String(end-start+1)}})}}
 return res}catch{return fetch(e.request)}})());return}
const fresh=u.origin===location.origin&&(e.request.mode==='navigate'||/\.(html|css|js|webmanifest)$/.test(u.pathname));
e.respondWith(fetch(e.request,fresh?{cache:'no-cache'}:undefined).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
