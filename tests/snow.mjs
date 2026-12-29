// 白雪公主的最后晚餐规则页的测试：node tests/snow.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const D = path.join(APP, 'snow'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots');
ok('版本号一致', rd('snow.js').match(/VER='(\w+)'/)[1] === sw.match(/V='snow-(\w+)'/)[1]);
const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(3, -1)).filter(Boolean);
ok('离线清单里的文件都在', list.every(f => fs.existsSync(path.join(D, f))), list);
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + 'snow/index.html';
const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = "typeof plan==='function'&&document.readyState==='complete'&&document.querySelector('#ver').textContent===VER";
try {
  await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
  const J = x => ev(`JSON.stringify(${x})`).then(JSON.parse), T = s => ev(`document.querySelector('${s}').textContent`), click = s => ev(`document.querySelector('${s}').click()`);
  // 开局：角色数要等于座位数，苹果和牌堆要对得上规则书
  const P = await J('[4,5,6,7,8].map(plan)');
  ok('每种配置的角色数等于座位数', P.every(p => p.f.every(f => f[0] + f[1] + f[2] === p.seats)), P);
  ok('4 人局多 1 个 NPC', P.map(p => p.seats).join() === '5,5,6,7,8'); ok('毒苹果', P.map(p => p.p).join() === '2,2,3,3,4'); ok('苹果总数', P.every(p => p.p + p.good === p.seats));
  ok('故事牌张数', P.map(p => p.use).join() === '23,26,27,31,31', P.map(p => p.use)); ok('牌堆张数', P.map(p => p.pile).join() === '17,20,20,23,22', P.map(p => p.pile));
  for (const n of [4, 5, 6, 7, 8]) { await click(`#pn [data-v="${n}"]`); const t = await T('#pc'); ok('选人数 ' + n, t.includes(`有 ${P[n - 4].pile} 张`) && t.includes(`毒苹果 ${P[n - 4].p}`) && t.includes('NPC') === (n === 4) && await T('#pn [aria-pressed=true]') === n + ' 人', t); }
  // 闭眼念词
  const say = () => J("[...document.querySelectorAll('#ns li')].map(e=>e.textContent)");
  let s = await say(); ok('念词：格林先，布莱克后', s.length === 10 && s.findIndex(x => x.startsWith('格林，')) < s.findIndex(x => x.startsWith('布莱克，')) && !s.some(x => x.includes('魔女')), s);
  await click('#nt [data-v=w]'); s = await say(); ok('加魔女', s.length === 14 && s.some(x => x.startsWith('魔女，')), s);
  for (const k of 'gwb') await click(`#nt [data-v=${k}]`); s = await say(); ok('没有这些角色就跳过', s.length === 1 && s[0].includes('不用闭眼'), s);
  // 胜负
  for (const [a, z, r] of [[1, 'n', '白雪公主阵营'], [1, '1', '罗泽独自'], [1, '0', '白雪公主阵营'], [0, 'n', '女王阵营'], [0, '1', '女王阵营'], [0, '0', '女王阵营']]) { await click(`#win [data-s="${a}"]`); await click(`#win [data-z="${z}"]`); ok(`胜负 ${a}${z}`, (await T('#wr b')).startsWith(r), await T('#wr')); }
  // 角色和推理
  const R = await J('ROLES'); ok('9 个角色：5 白雪、3 女王、1 第三', R.length === 9 && ['sn', 'qu', 'th'].map(f => R.filter(r => r[1] === f).length).join() === '5,3,1');
  ok('筛选女王阵营', await ev("(()=>{document.querySelector('#rf [data-v=qu]').click();const n=[...document.querySelectorAll('#rl p>b')].map(b=>b.textContent).join();document.querySelector('#rf [data-v=\"\"]').click();return n==='女王,布莱克,奈维'&&document.querySelectorAll('#rl>div').length===9})()"));
  const left = () => J("[...document.querySelectorAll('#who span:not(.no)')].map(e=>e.textContent).join()"), q = async (a, m) => { await click(`[data-q=a] [data-v="${a}"]`); await click(`[data-q=m] [data-v="${m}"]`); return left(); };
  ok('推理：喜欢苹果', await q('1', '') === '白雪公主,莱特,布朗,女王,奈维', await left()); ok('推理：都喜欢', await q('1', '1') === '布朗,奈维', await left()); ok('推理：都不喜欢', await q('0', '0') === '奈维,罗泽', await left()); ok('推理：没问', (await q('', '')).split(',').length === 9);
  ok('图都对得到位置', await ev("[...document.querySelectorAll('.im')].every(e=>+e.dataset.i>=0&&+e.dataset.i<9&&e.style.backgroundPosition)"));
  ok('图片都载入', await ev("Promise.all([...[...document.images].map(i=>i.src),'img/roles.webp','img/steps.webp','img/cards.webp','img/banner.webp'].map(u=>{const i=new Image();i.src=u;return i.decode().then(()=>i.naturalWidth>0,()=>false)})).then(a=>a.every(Boolean))"));
  ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)"));
  ok('目录都有对应段落', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
  for (const w of [320, 375, 1100]) { await size(w, 812); await sleep(150);
    const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('.n,.q,.e,.row p,td,dd,dt,.trio div,.st p,.say li,.who span,.top b')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
  await size(375, 812);
  await ev("document.documentElement.style.scrollBehavior='auto'"); for (const h of ['flow', 'setup', 'roles', 'cards', 'faq']) { await ev(`document.querySelector('.nav a[href="#${h}"]').click()`); await sleep(120); ok('目录跳转 ' + h, await ev(`document.querySelector('.nav [aria-current]').getAttribute('href')==='#${h}'`), await T('.nav [aria-current]')); if (shots) await shot(`snow-${h}.png`); }
  ok('问答点得开', await ev("(()=>{const d=document.querySelector('details');d.querySelector('summary').click();return d.open})()"));
  await click('#sw'); ok('切换应用', await ev("document.querySelector('#apps').open&&[...document.querySelectorAll('#apps a')].map(a=>a.getAttribute('href')).join()==='../,../kraken/,../dice/,../cluedo/,../fliptoons/,../sgs/,../root/'")); await click('#close'); ok('关闭', await ev("!document.querySelector('#apps').open"));
  ok('离线可用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),8000))])")); await sleep(500); ok('离线缓存齐全', await ev(`caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('snow-')))).keys()).length)`) === sw.match(/FILES=\[([^\]]+)\]/)[1].split(',').length);
  await ev("window.__o=1;document.querySelector('#fresh').click()"); ok('点 LOGO 检查更新并刷新', await wait("!window.__o&&" + READY));
  await cdp('Network.enable'); await cdp('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1}); await click('#fresh'); ok('断网点 LOGO 有提示', await wait("document.querySelector('#toast').textContent.includes('连不上网')"));
  await ev('window.__o=1'); await cdp('Page.reload'); ok('断网也能打开', await wait("!window.__o&&" + READY));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
