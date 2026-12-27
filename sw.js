// Keeps the whole app on the device so it opens offline. build.js fills in the version and the files; a new version takes over the next time the app is opened fresh.
const V='life-islands-7601b439ce',F=["./","app.js","art/boat.webp","art/camp.webp","art/chapel.webp","art/garden.webp","art/gym.webp","art/hill.webp","art/home.webp","art/hub.webp","art/lot.webp","art/market.webp","art/masjid.webp","art/mill.webp","art/sapling.webp","art/school.webp","art/ship.webp","art/stage.webp","art/towers.webp","art/tree.webp","core.js","data.js","icon-180.png","icon-192.png","icon-512.png","islands.js","manifest.webmanifest","me.js","style.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('life-islands-')&&x!==V).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
