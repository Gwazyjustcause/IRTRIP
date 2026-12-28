const CACHE='irtrip-2027-v11';
const SHELL=['./','./index.html','./styles.css','./guide.css','./data.js','./guide-data.js','./guide-ui.js','./route.js','./app.js','./manifest.webmanifest','./assets/icon.png','./assets/coast.webp','./assets/dublin.webp','./assets/kilkenny.webp','./assets/clonmel.webp','./assets/waterford.webp','./assets/cobh.webp','./assets/mahon.webp','./assets/leaflet.js','./assets/leaflet.css','./assets/outline.js','./assets/dublin-map.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('irtrip-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('./index.html')));return}
 event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request)));
});
