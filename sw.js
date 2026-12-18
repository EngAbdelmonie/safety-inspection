const CACHE='safety-inspection-v11-critical-controls';
const ASSETS=['./','./index.html','./inspection-logic.js','./modules-logic.js','./modules.js','./extras-logic.js','./extras.js','./attachments-logic.js','./attachments.js','./consultant-logic.js','./consultant.js','./critical-controls-logic.js','./critical-controls.js','./manifest.json','./icon.svg','./logo-mark-source.png','./logo-full.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
