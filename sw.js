const C='salfi-designer-v25';
const SHELL=[".","index.html","styles.css?v=25","app.js?v=25","manifest.json?v=25","icons/icon-192.png","icons/icon-256.png","icons/icon-512.png","fonts/pdms-kalam.woff2","fonts/NotoNastaliqUrdu-Regular.woff2","fonts/Roboto-Regular.woff2","thumbs/design-1.webp","thumbs/design-2.webp","thumbs/design-3.webp","thumbs/design-4.webp","thumbs/design-5.webp","thumbs/design-6.webp","thumbs/design-7.webp","thumbs/design-8.webp","thumbs/design-9.webp","thumbs/design-10.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==location.origin)return; /* Google Fonts etc: straight to network */
 if(e.request.mode==='navigate'){
  /* page: network first so updates arrive, cache fallback offline */
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put('index.html',cp));return r}).catch(()=>caches.match('index.html')));
  return;
 }
 /* static assets (versioned ?v=, fonts, templates, images): cache first, fill cache on first use */
 e.respondWith(caches.match(e.request,{ignoreSearch:false}).then(hit=>{
  if(hit)return hit;
  return fetch(e.request).then(r=>{
   if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}
   return r;
  });
 }));
});
