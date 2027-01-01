const V='cluedo-c15'; // 改了 cluedo/ 里的文件，这里和 cluedo.js 的 VER 一起加一
const FILES=['./','./index.html','./cluedo.js','./tool.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./img/banner.webp','./img/hero.webp','./img/people.webp','./img/weapons.webp','./img/rooms.webp','./img/s1.webp','./img/s2.webp','./img/s3.webp','./img/s4.webp','./img/s5.webp','./img/s6.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cluedo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 先用网上最新的，3 秒没回应或断网就用缓存
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/\/sw\.js(\?|$)/.test(e.request.url)||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r;});
  if(!hit)return net;net.catch(()=>{});return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]);})());});
