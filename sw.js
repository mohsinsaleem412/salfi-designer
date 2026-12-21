const C='salfi-designer-v1';
const ASSETS=['.','index.html','styles.css?v=1','app.js?v=1','manifest.json','lib/fabric.min.js','lib/jszip.min.js','fonts/pdms-kalam.woff2','fonts/NotoNastaliqUrdu-Regular.woff2','fonts/NotoNastaliqUrdu-Bold.woff2','fonts/NotoNaskhArabic-Regular.woff2','fonts/Roboto-Bold.woff2','icons/icon-192.png','icons/icon-512.png','thumbs/mehfil.png','thumbs/khutba.png','thumbs/admission.png','thumbs/flex.png','thumbs/dua.png','thumbs/dars.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
