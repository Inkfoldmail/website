// This worker is opt-in and confined to the prototype folder.
const prefix='inkfold-client-'+self.registration.scope
const cacheName=prefix+'-v2'
const files=['index.html','style.css','workspace.css','icons.js','client.js','console.css','console.js','bridge.js','workspace.js','courier.js','ori-search.js','access.js','manifest.webmanifest']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 const list=await fetch('offline-assets.json',{cache:'no-cache'}).then(r=>r.json())
 await store.addAll([...files,...list])
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const path=req.url.slice(self.registration.scope.length).split('?')[0]||'index.html'
 if(!files.includes(path)&&!path.startsWith('assets/'))return
 event.respondWith((async()=>{
  const store=await caches.open(cacheName)
  const saved=await store.match(path)
  if(saved&&path.startsWith('assets/')&&!req.headers.has('range'))return saved
  try{return await fetch(req)}catch{return saved||Response.error()}
 })())
})
