// 规则页共用的检查（神骰鬼脸、小动物大眼萌、谁是火箭队、瞎掰王、血契猎杀、七大奇迹、富饶之城）：版本、离线、版面、目录、切换；各款自己的规则检查用 body 传进来
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
export const GAMES = ['kraken', 'dice', 'cluedo', 'fliptoons', 'sgs', 'snow', 'root', 'mino', 'collect', 'rocket', 'upper', 'blood', 'wonders', 'citadels'];
export async function rule(g, body) {
  let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
  const D = path.join(APP, g), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots'), VER = rd(g + '.js').match(/VER='(\w+)'/)[1];
  ok('版本号一致', sw.includes(`V='${g}-${VER}'`)); const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(3, -1));
  ok('离线清单里的文件都在', list.filter(Boolean).every(f => fs.existsSync(path.join(D, f))), list);
  const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + g + '/index.html';
  const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = `document.readyState==='complete'&&document.querySelector('#ver').textContent==='${VER}'`;
  const J = x => ev(`JSON.stringify(${x})`).then(x => JSON.parse(x)), T = s => ev(`document.querySelector(${JSON.stringify(s)}).textContent`), click = s => ev(`document.querySelector(${JSON.stringify(s)}).click()`), reload = async () => { await ev('window.__o=1'); await cdp('Page.reload'); return wait('!window.__o&&' + READY); };
  try {
    await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
    await body({ok, ev, J, T, click, reload, sleep, size, shot, shots});
    ok('图都对得到位置', await ev("[...document.querySelectorAll('.im')].every(e=>+e.dataset.i>=0&&+e.dataset.i<9&&e.style.backgroundPosition)"));
    ok('图片都载入', await ev(`Promise.all(${JSON.stringify(list.filter(f => /webp|png/.test(f)))}.map(u=>{const i=new Image();i.src=u;return i.decode().then(()=>i.naturalWidth>0,()=>false)})).then(a=>a.every(Boolean))`));
    ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)")); ok('链接都有对应段落', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
    for (const w of [320, 375, 768, 1100]) { await size(w, 812); await sleep(150);
      const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('.n,.q,.e,.row p,td,th,dd,dt,.four div,.box p,.res,.top b,.pl')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
    await size(375, 812); await ev("document.documentElement.style.scrollBehavior='auto'");
    for (const h of await J("[...document.querySelectorAll('.nav a')].map(a=>a.getAttribute('href').slice(1))")) { await click(`.nav a[href="#${h}"]`); await sleep(120); ok('目录跳转 ' + h, await ev(`document.querySelector('.nav [aria-current]').getAttribute('href')==='#${h}'`), await T('.nav [aria-current]')); if (shots) await shot(`${g}-${h}.png`); }
    ok('问答点得开', await ev("(()=>{const d=document.querySelector('details');d.querySelector('summary').click();return d.open})()"));
    await click('#sw'); ok('切换应用', await ev("document.querySelector('#apps').open&&[...document.querySelectorAll('#apps a')].map(a=>a.getAttribute('href')).join()") === ['../', ...GAMES.filter(x => x !== g).map(x => `../${x}/`)].join()); await click('#close'); ok('关闭', await ev("!document.querySelector('#apps').open"));
    ok('离线可用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),8000))])")); await sleep(500); ok('离线缓存齐全', await ev(`caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('${g}-')))).keys()).length)`) === list.length);
    await ev("window.__o=1;document.querySelector('#fresh').click()"); ok('点 LOGO 检查更新并刷新', await wait('!window.__o&&' + READY));
    await cdp('Network.enable'); await cdp('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1}); await click('#fresh'); ok('断网点 LOGO 有提示', await wait("document.querySelector('#toast').textContent.includes('连不上网')")); ok('断网也能打开', await reload());
    ok('没有脚本错误', !errs.length, errs);
  } catch (e) { ok('测试中断', false, e.stack); }
  await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
}
