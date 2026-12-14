const VERSION = "ea8ef73ed15b";
const scope = self.registration.scope;
const prefix = 'forja-offline:' + scope + ':';
const cacheName = prefix + VERSION;
const url = file => new URL(file,scope).href;
const home = url('index.html');
const assets = [home,url('manifest.webmanifest'),url('icon-180.png'),url('icon-192.png'),url('icon-512.png')];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName)
    .then(cache=>cache.addAll(assets.map(asset=>new Request(asset,{cache:'reload'}))))
    .then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',event=>{
  const request = event.request;
  if(request.method!=='GET') return;
  const target = new URL(request.url);
  const base = new URL(scope);
  if(request.mode==='navigate'&&target.origin===base.origin&&(target.pathname===base.pathname||target.pathname===new URL(home).pathname)){
    event.respondWith(caches.open(cacheName).then(async cache=>{
      const cached = await cache.match(home);
      return cached ?? fetch(request);
    }));
  } else if(assets.includes(request.url)){
    event.respondWith(caches.open(cacheName).then(async cache=>{
      const cached = await cache.match(request);
      return cached ?? fetch(request);
    }));
  }
});
