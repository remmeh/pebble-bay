const name='pebble-bay-10',files=['./','./index.html','./style.css','./art.js','./sea.js','./sound.js','./lagoon.js','./game.js','./adventure.js','./three.js','./box.js','./round.woff2','./icon.png','./game.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let id of await caches.keys())if(id.startsWith('pebble-bay-')&&id!==name)await caches.delete(id);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return
 if(e.request.mode==='navigate'){
 e.respondWith(fetch(e.request).catch(async()=> (await caches.open(name)).match('./')))
 }else if(files.some(f=>new URL(f,self.registration.scope).href===u.href)){
 e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
 }
})
