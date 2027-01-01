// 妙探寻凶规则页的测试：node tests/cluedo.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const D = path.join(APP, 'cluedo'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots');
ok('版本号一致', rd('cluedo.js').match(/VER='(\w+)'/)[1] === sw.match(/V='cluedo-(\w+)'/)[1]);
const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(3, -1)).filter(Boolean);
ok('离线清单里的文件都在', list.every(f => fs.existsSync(path.join(D, f))), list);
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + 'cluedo/index.html';
const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = "typeof deal==='function'&&document.readyState==='complete'&&!!document.querySelector('#deal tr')";
try {
  await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
  ok('发牌张数', JSON.stringify(await ev('[3,4,5,6].map(n=>{const d=deal(n);return[d.each,d.more]})')) === '[[6,0],[4,2],[3,3],[3,0]]'&&await ev('[3,4,5,6].every(n=>deal(n).each*n+deal(n).more===18)'));
  ok('按 1996 年规则：没有新版的房间和做法', await ev("(()=>{const t=['flow','setup','map','eg'].map(i=>document.querySelector('#'+i).textContent).join('');return !/车库|浴室|庭院|睡房|游戏室|奖励卡|问号/.test(t)&&['厨房','舞厅','温室','台球室','图书室','书房','大厅','客厅','饭厅'].every(r=>document.querySelector('.map').textContent.includes(r))})()"));
  ok('图片都载入', await ev("Promise.all([...[...document.images].map(i=>i.src),...['people','weapons','rooms'].map(n=>'img/'+n+'.webp')].map(s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=s}))).then(a=>a.every(Boolean)&&a.length>=10)"));
  // 图和名字要对得上：同一个名字，全页用的都是同一格图
  const pics = JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('.c')].filter(c=>c.querySelector(':scope>.t')).map(c=>[(c.querySelector('small')&&/^[黄红蓝]/.test(c.querySelector('small').textContent)?c.querySelector('small').textContent:c.childNodes[1].textContent),c.querySelector('.t').className+c.querySelector('.t').style.backgroundPosition]))")), seen = {}; ok('图和名字对得上', pics.length > 20 && pics.every(([n, p]) => (seen[n] ??= p) === p) && new Set(Object.values(seen)).size === Object.keys(seen).length, pics);
  ok('版图：9 个房间、6 件凶器、6 个起点都有图', await ev("(()=>{const c=n=>document.querySelectorAll('.map image[href*='+n+']').length;return c('rooms')===9&&c('weapons')===6&&c('people')===6})()"));
  ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)"));
  ok('标签的字够清楚', await ev("[...document.querySelectorAll('.src')].every(e=>getComputedStyle(e).color==='rgb(246, 241, 228)')"));
  ok('目录都有对应段落，流程图互相链接都有效', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
  for (const w of [320, 375, 1100]) { await size(w, 812); await sleep(150);
    const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('.n,.q,.e,.opt div,td,th,.c,.st p,.pr p,.pr small,.sc li')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&!e.closest('svg')&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
  await size(375, 812);
  await ev("document.documentElement.style.scrollBehavior='auto'"); for (const h of ['flow', 'setup', 'map', 'eg', 'faq']) { await ev(`document.querySelector('.nav a[href="#${h}"]').click()`); await sleep(120); ok('目录跳转 ' + h, await ev(`document.querySelector('.nav [aria-current]').getAttribute('href')==='#${h}'`), await ev("document.querySelector('.nav [aria-current]').textContent")); if (shots) await shot(`cluedo-${h}.png`); }
  ok('问答点得开', await ev("(()=>{const d=document.querySelector('details');d.querySelector('summary').click();return d.open})()"));
  if (shots) { await ev('scrollTo(0,0)'); await sleep(100); await shot('cluedo-top.png'); for (const f of ['f1', 'f2', 'f3']) { await ev(`document.querySelector('#${f}').scrollIntoView()`); await sleep(100); await shot(`cluedo-${f}.png`); await ev('scrollBy(0,690)'); await sleep(100); await shot(`cluedo-${f}b.png`); } }
  await ev("document.querySelector('#sw').click()"); ok('切换应用', await ev("document.querySelector('#apps').open&&[...document.querySelectorAll('#apps a')].map(a=>a.getAttribute('href')).join()==='../,../kraken/,../dice/,../fliptoons/,../sgs/,../snow/,../root/,../mino/,../collect/,../rocket/,../upper/,../blood/,../wonders/,../citadels/,../harmonies/,../startups/,../grove/,../kingfate/,../rose/,../middle/,../duel/,../puerto/,../sheriff/,../letter/,../deadman/,../modern/,../codenames/'")); await ev("document.querySelector('#close').click()"); ok('关闭', await ev("!document.querySelector('#apps').open"));
  ok('离线可用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),8000))])")); await sleep(500); ok('离线缓存齐全', await ev(`caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('cluedo-')))).keys()).length)`) === sw.match(/FILES=\[([^\]]+)\]/)[1].split(',').length);
  await ev("window.__o=1;document.querySelector('#fresh').click()"); ok('点 LOGO 检查更新并刷新', await wait("!window.__o&&" + READY));
  await cdp('Network.enable'); await cdp('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1}); await ev("document.querySelector('#fresh').click()"); ok('断网点 LOGO 有提示', await wait("document.querySelector('#toast').textContent.includes('连不上网')"));
  await ev('window.__o=1'); await cdp('Page.reload'); ok('断网也能打开', await wait("!window.__o&&" + READY));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
