const CACHE='arkeon-v24-u1';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./dig3d.js','./three.module.min.js','./world3d.js','./lab3d.js','./world.json','./fonts/cinzel.woff','./fonts/cormorant.woff','./fonts/cormorant-italic.woff','./privacy.html','./terms.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&(e.request.mode==='navigate'||/\.(html|js)$/.test(new URL(e.request.url).pathname)||new URL(e.request.url).pathname.endsWith('/'))){
    e.respondWith(Promise.race([fetch(e.request).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(e.request,c))}return res}),new Promise((_,rj)=>setTimeout(rj,4000))]).catch(()=>caches.match(e.request)));return}
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
    return res;
  }).catch(()=>hit)));
});
