const V='harmonies-h2'; // 改了 harmonies/ 里的文件，这里和 harmonies.js 的 VER 一起加一
const FILES=['./','./index.html','./harmonies.js','./tool.js','./seat.js','../names.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./img/hero.webp','./img/banner.webp','./img/animals.webp','./img/buildings.webp','./img/card.webp','./img/cube.webp','./img/example.webp','./img/fields.webp','./img/islands.webp','./img/mountains.webp','./img/pick.webp','./img/river.webp','./img/row.webp','./img/setup.webp','./img/spirit.webp','./img/stack.webp','./img/suns.webp','./img/take.webp','./img/trees.webp','./img/turn.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('harmonies-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 先用网上最新的，3 秒没回应或断网就用缓存
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/\/sw\.js(\?|$)/.test(e.request.url)||!(e.request.url.startsWith(self.registration.scope)||new URL('../names.js',self.registration.scope).href===e.request.url))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r;});
  if(!hit)return net;net.catch(()=>{});return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]);})());});
