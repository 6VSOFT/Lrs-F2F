const V='snow-s10'; // 改了 snow/ 里的文件，这里和 snow.js 的 VER 一起加一
const FILES=['./','./index.html','./snow.js','./tool.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./img/banner.webp','./img/hero.webp','./img/roles.webp','./img/steps.webp','./img/cards.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('snow-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 先用网上最新的，3 秒没回应或断网就用缓存
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/\/sw\.js(\?|$)/.test(e.request.url)||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r;});
  if(!hit)return net;net.catch(()=>{});return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]);})());});
