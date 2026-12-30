const CACHE='pinkbudget-v1';
const FILES=['./','index.html','logic.js','app.js','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pinkbudget')&&n!==CACHE).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request))));
