const NAME='madar-v3-01',files=['/','/manifest.webmanifest','/madar-180.png','/madar-192.png','/madar-512.png','/supabase-2.121.0.js','/tools-v3.js',...Array.from({length:5},(_,i)=>'/course65-'+i+'.txt')];
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(NAME);await c.addAll(files.map(x=>new Request(x,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('madar-v')&&n!==NAME)await caches.delete(n);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;
 const path=u.pathname==='/index.html'?'/':u.pathname;if(!files.includes(path))return;
 e.respondWith((async()=>{const cache=await caches.open(NAME),hit=await cache.match(path);
 if(path==='/'&&e.request.mode==='navigate'){try{let fresh=await fetch(e.request,{signal:AbortSignal.timeout(4000)});if(fresh.ok)return fresh}catch{}}
 return hit||fetch(e.request)})())
});
