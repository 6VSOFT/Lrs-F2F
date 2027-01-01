// 翻转星途规则页的测试：node tests/fliptoons.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const D = path.join(APP, 'fliptoons'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots');
ok('版本号一致', rd('fliptoons.js').match(/VER='(\w+)'/)[1] === sw.match(/V='fliptoons-(\w+)'/)[1]);
const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(3, -1)).filter(Boolean);
ok('离线清单里的文件都在', list.every(f => fs.existsSync(path.join(D, f))), list);
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + 'fliptoons/index.html';
const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = "typeof show==='function'&&document.readyState==='complete'&&!!document.querySelector('#cd .k')";
try {
  await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
  const J = x => ev(`JSON.stringify(${x})`).then(JSON.parse), T = await J('TOONS'), by = n => T.find(t => t[1] === n);
  ok('明星牌：5 种起始 + 24 种，等级不重复，图都有', T.length === 29 && T.filter(t => t[0] === 0).length === 5 && new Set(T.map(t => t[0]).filter(r => r > 0)).size === 22 && await ev('TOONS.every(t=>ART.includes(t[2]))&&new Set(TOONS.map(t=>t[2])).size===ART.length'), T.length);
  ok('画面上的图都对得到位置', await ev("[...document.querySelectorAll('.t')].every(e=>ART.includes(e.dataset.t)&&e.style.backgroundPosition)"));
  // 示范和市场里的等级要和速查表一样，每格的分数照效果重新算
  const cards = await J("[...document.querySelectorAll('.g .c[class],.mk .c')].filter(c=>c.querySelector('.t')).map(c=>[c.querySelector('.t').dataset.t,+c.querySelector('em').textContent])");
  ok('示范牌的等级和速查一致', cards.length === 22 && cards.every(([k, r]) => T.find(t => t[2] === k)[0] === r), cards);
  const mk = await J("[...document.querySelectorAll('.mk .c em')].map(e=>+e.textContent)"); ok('市场例子照等级排', mk.every((r, i) => !i || mk[i - 1] < r), mk);
  const gs = await J("[...document.querySelectorAll('#eg .g')].map(g=>({c:[...g.children].map(c=>[c.querySelector('.t').dataset.t,+c.querySelector('b').textContent]),sum:+g.nextElementSibling.querySelector('b').textContent}))");
  const score = (g, left) => g.map(([k], i) => { const t = T.find(t => t[2] === k), nb = [i % 3 && i - 1, i % 3 < 2 && i + 1, i < 3 ? i + 3 : i - 3].filter((x, j) => x !== false && (j || i % 3)).map(j => T.find(t => t[2] === g[j][0])), fish = g.filter(([k]) => T.find(t => t[2] === k)[5].includes('f')).length; let f = t[3];
    if (k === 'spider' && i < 3) f++; if (k === 'grasshopper' && i > 2) f++; if (k === 'goldfish') f += fish; if (k === 'clownfish' && nb.some(t => t[5].includes('f'))) f += 2; if (k === 'hen') f += g.filter(([k]) => T.find(t => t[2] === k)[0] >= 6).length; if (k === 'rhino') f += 3 * nb.filter(t => t[0] % 2).length; if (k === 'capybara' && left >= 3) f += 4; return f; });
  for (const [i, left] of [[0, 0], [1, 3]]) { const s = score(gs[i].c, left); ok('算分示范 ' + (i + 1), s.join() === gs[i].c.map(c => c[1]).join() && s.reduce((a, b) => a + b) === gs[i].sum, [s, gs[i]]); }
  ok('筛选：鱼只有 4 种', await ev("(()=>{document.querySelector('.ch [data-k=f]').click();const n=[...document.querySelectorAll('#cd .k p>b')].map(b=>b.textContent).join();const ok=n==='金鱼,小丑鱼,海星,剑鱼'&&document.querySelector('.ch [data-k=f]').getAttribute('aria-pressed')==='true';document.querySelector('.ch button').click();return ok&&document.querySelectorAll('#cd .k').length===29})()"));
  ok('图片都载入', await ev("Promise.all([...document.images].map(i=>i.decode().then(()=>i.naturalWidth>0,()=>false))).then(a=>a.every(Boolean))"));
  ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)"));
  ok('目录都有对应段落，流程图互相链接都有效', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
  for (const w of [320, 375, 1100]) { await size(w, 812); await sleep(150);
    const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('.n,.q,.e,.opt div,td,th,.c,.k p,.st p,.tm p,.p,.ch button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&!e.closest('svg')&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
  await size(375, 812);
  await ev("document.documentElement.style.scrollBehavior='auto'"); for (const h of ['flow', 'setup', 'eg', 'toons', 'faq']) { await ev(`document.querySelector('.nav a[href="#${h}"]').click()`); await sleep(120); ok('目录跳转 ' + h, await ev(`document.querySelector('.nav [aria-current]').getAttribute('href')==='#${h}'`), await ev("document.querySelector('.nav [aria-current]').textContent")); if (shots) await shot(`fliptoons-${h}.png`); }
  ok('问答点得开', await ev("(()=>{const d=document.querySelector('details');d.querySelector('summary').click();return d.open})()"));
  if (shots) { await ev('scrollTo(0,0)'); await sleep(100); await shot('fliptoons-top.png'); for (const f of ['f1', 'f2', 'f3']) { await ev(`document.querySelector('#${f}').scrollIntoView()`); await sleep(100); await shot(`fliptoons-${f}.png`); await ev('scrollBy(0,690)'); await sleep(100); await shot(`fliptoons-${f}b.png`); } }
  await ev("document.querySelector('#sw').click()"); ok('切换应用', await ev("document.querySelector('#apps').open&&[...document.querySelectorAll('#apps a')].map(a=>a.getAttribute('href')).join()==='../,../kraken/,../dice/,../cluedo/,../sgs/,../snow/,../root/,../mino/,../collect/,../rocket/,../upper/,../blood/,../wonders/,../citadels/,../harmonies/,../startups/,../grove/,../kingfate/,../rose/,../middle/,../duel/,../puerto/,../sheriff/,../letter/,../deadman/,../modern/,../codenames/'")); await ev("document.querySelector('#close').click()"); ok('关闭', await ev("!document.querySelector('#apps').open"));
  ok('离线可用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),8000))])")); await sleep(500); ok('离线缓存齐全', await ev(`caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('fliptoons-')))).keys()).length)`) === sw.match(/FILES=\[([^\]]+)\]/)[1].split(',').length);
  await ev("window.__o=1;document.querySelector('#fresh').click()"); ok('点 LOGO 检查更新并刷新', await wait("!window.__o&&" + READY));
  await cdp('Network.enable'); await cdp('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1}); await ev("document.querySelector('#fresh').click()"); ok('断网点 LOGO 有提示', await wait("document.querySelector('#toast').textContent.includes('连不上网')"));
  await ev('window.__o=1'); await cdp('Page.reload'); ok('断网也能打开', await wait("!window.__o&&" + READY));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
