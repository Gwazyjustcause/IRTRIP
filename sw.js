const CACHE='irtrip-2027-v16';
const SHELL=['./','./index.html','./styles.css?v=16','./guide.css?v=16','./data.js?v=16','./guide-data.js?v=16','./guide-ui.js?v=16','./route.js?v=16','./app.js?v=16','./manifest.webmanifest','./assets/icon.png','./assets/coast.webp','./assets/dublin.webp','./assets/kilkenny.webp','./assets/clonmel.webp','./assets/waterford.webp','./assets/cobh.webp','./assets/mahon.webp','./assets/leaflet.js','./assets/leaflet.css','./assets/outline.js','./assets/dublin-map.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('irtrip-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request,{cache:'no-store'}).then(async response=>{if(response.ok){const cache=await caches.open(CACHE);await cache.put('./index.html',response.clone());}return response;}).catch(()=>caches.match('./index.html')));return}
 // Versioned app assets cannot be confused with those from an older deployment.
 event.respondWith(caches.open(CACHE).then(async cache=>{const hit=await cache.match(event.request);if(hit)return hit;const response=await fetch(event.request);if(response.ok&&SHELL.some(path=>new URL(path,self.registration.scope).href===url.href))await cache.put(event.request,response.clone());return response;}));
});
