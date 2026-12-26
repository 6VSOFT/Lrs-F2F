const V='kraken-k18'; // 改了 kraken/ 里的文件，这里和 kraken.js 的 VER 一起加一
const FILES=['./','./index.html','./data.js','./kraken.js','../names.js','./manifest.webmanifest','./icon-192.png','./icon-512.png',...'hero hero-wide sailor pirate leader cultist search flog tongue feed drunk mermaid scope armed disarm ritual log rest mutiny capt chart flow faq convert stash csearch win-sailor win-pirate win-leader logo setup round chars wins'.split(' ').map(n=>`./img/${n}.webp`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kraken-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 先用网上最新的，3 秒没回应或断网就用缓存；图片直接用缓存
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/\/sw\.js(\?|$)/.test(e.request.url)||!(e.request.url.startsWith(self.registration.scope)||new URL('../names.js',self.registration.scope).href===e.request.url))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(e.request,{ignoreSearch:true});if(hit&&/\.(webp|png)$/.test(new URL(e.request.url).pathname))return hit;
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;});if(!hit)return net;net.catch(()=>{});
  return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]);})());});
