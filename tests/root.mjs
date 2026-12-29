// 茂林源记规则页的测试：node tests/root.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const D = path.join(APP, 'root'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots');
ok('版本号一致', rd('root.js').match(/VER='(\w+)'/)[1] === sw.match(/V='root-(\w+)'/)[1]);
const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(3, -1)).filter(Boolean);
ok('离线清单里的文件都在', list.every(f => fs.existsSync(path.join(D, f))), list);
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + 'root/index.html';
const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = "typeof fight==='function'&&document.readyState==='complete'&&document.querySelector('#ver').textContent===VER";
try {
  await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
  const J = x => ev(`JSON.stringify(${x})`).then(JSON.parse), T = s => ev(`document.querySelector('${s}').textContent`), click = s => ev(`document.querySelector('${s}').click()`);
  // 每个派系资料齐全
  const A = await J('FAC'); ok('6 个派系', A.map(f => f.k).join() === 'ca,ea,al,va,li,ri'); ok('士兵数', A.map(f => f.men).join() === '25,20,10,0,25,15');
  ok('资料齐全', A.every(f => f.dawn.length && f.day.length && f.night.length && f.set.length && f.demo.length && f.tip.length && f.ab.length));
  const row = (k, i) => A.find(f => f.k === k).t[i].join();
  ok('猫咪建筑', row('ca', 2) === '花木材,0,1,2,3,3,4' && row('ca', 3) === '锯木厂,0,1,2,3,4,5' && row('ca', 4) === '工坊,0,2,2,3,4,5' && row('ca', 5) === '征兵所,0,1,2＋,3,3＋,4'); ok('飞鹰鸟巢', row('ea', 2) === '每晚得分,0,1,2＋,3,4,4＋,5'); ok('蜥蜴庭院', row('li', 2) === '计分得分,0,2＋,2,3,4');
  // 派系搭配
  ok('官方影响力', await J("['ca','ea','al','va','li','ri','v2'].map(k=>reach([k]))").then(a => a.join() === '10,7,3,5,2,5,2')); ok('默认 4 人局可以', (await T('#mr')).includes('影响力 25，建议至少 21'));
  await click('#mx [data-v=ca]'); ok('去掉猫咪变 3 人局', (await T('#mr')).includes('3 人局：偏弱'), await T('#mr')); await click('#mx [data-v=v2]'); await click('#mx [data-v=va]'); ok('没有游侠就没有第二位游侠', await J('mx').then(a => a.join() === 'ea,al')); for (const k of ['va', 'ca']) await click(`#mx [data-v=${k}]`);
  // 控制权
  const ru = (o, g = false) => ev(`rule(${JSON.stringify({ca: 0, ea: 0, al: 0, li: 0, ri: 0, ...o})},${g})`);
  ok('控制权：最多', await ru({ca: 3, al: 2}) === 'ca'); ok('控制权：平手没人', await ru({ca: 2, al: 2}) === ''); ok('控制权：飞鹰平手赢', await ru({ca: 2, ea: 2}) === 'ea'); ok('控制权：别人平手飞鹰较少', await ru({ca: 3, al: 3, ea: 1}) === ''); ok('控制权：空的', await ru({}) === ''); ok('控制权：庭院赢飞鹰', await ru({ea: 9}, true) === 'li');
  ok('控制权画面：开头平手算飞鹰', (await T('#rr')).startsWith('飞鹰王朝控制')); await click('#rs [data-k=ca][data-x="1"]'); ok('加 1 变猫咪', (await T('#rr')).startsWith('猫咪贵族控制')); await click('#gd'); ok('按庭院变蜥蜴', (await T('#rr')).startsWith('蜥蜴神教控制')); await click('#gd');
  // 战斗：影片的例子和规则条文
  const fi = (a, d, h, l, o = {}) => J(`fight(${JSON.stringify({a, d, h, l, al: 0, am: 0, x: 0, ...o})})`).then(r => r.over ? 'over' : r.atk + ',' + r.def);
  ok('战斗：3 打 2，点数 3 和 3', await fi(3, 2, 3, 3) === '3,2'); ok('战斗：士兵不够', await fi(1, 5, 3, 2) === '1,2'); ok('战斗：没有士兵多 1', await fi(3, 0, 2, 1) === '3,0'); ok('战斗：联盟防守反过来', await fi(3, 3, 3, 1, {al: 1}) === '1,3'); ok('战斗：奇袭', await fi(3, 3, 3, 2, {am: 1}) === '1,2'); ok('战斗：奇袭打光', await fi(2, 3, 3, 2, {am: 1}) === 'over'); ok('战斗：额外命中不受上限', await fi(1, 2, 0, 0, {x: 1}) === '1,0');
  ok('战斗画面', (await T('#br b')) === '攻击方 3 点命中，防守方 2 点命中', await T('#br')); await click('[data-d=h] [data-v="1"]'); ok('大的点数不会小过小的', await J('bs').then(b => b.h === 1 && b.l === 1)); for (let i = 0; i < 4; i++) await click('#bs [data-k=a][data-x="-1"]'); ok('没有士兵不能打', (await T('#br')).includes('不能打') && (await T('#bs [data-o=a]')) === '0');
  // 派系切换
  for (const f of A) { await click(`#fp [data-v=${f.k}]`); ok('派系 ' + f.n, (await T('#fd h3')) === f.n && (await T('#fp [aria-pressed=true]')).length === 2 && await ev("document.querySelectorAll('#fd .ph>div').length===3&&document.querySelectorAll('#fd details').length===2")); if (f.k === 'va') ok('游侠道具表', await ev("document.querySelectorAll('#vi>div').length===8"));
    for (const w of [320, 375, 1100]) { await size(w, 812); await sleep(60); const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,cut:[...document.querySelectorAll('#fd p,#fd td,#fd th,#fd li,#fp button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20))})"); ok(`版面 ${f.n} ${w}`, r.w && !r.cut.length, r); } }
  await size(375, 812); await click('#fp [data-v=al]'); ok('子项不算编号', await ev("[...document.querySelectorAll('#fd .ph ol')].map(o=>[...o.querySelectorAll('li:not(.sub)')].map(l=>l.value).join('')).join()") === '12,1,12'); await click('#fp [data-v=ca]');
  ok('图都对得到位置', await ev("[...document.querySelectorAll('.im')].every(e=>+e.dataset.i>=0&&+e.dataset.i<9&&e.style.backgroundPosition)"));
  ok('图片都载入', await ev("Promise.all([...[...document.images].map(i=>i.src),'img/factions.webp','img/basics.webp','img/powers.webp','img/items.webp','img/banner.webp'].map(u=>{const i=new Image();i.src=u;return i.decode().then(()=>i.naturalWidth>0,()=>false)})).then(a=>a.every(Boolean))"));
  ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)"));
  ok('目录都有对应段落', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
  for (const w of [320, 375, 1100]) { await size(w, 812); await sleep(150);
    const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('.n,.q,.e,.row p,td,dd,dt,.trio div,.st p,.say li,.who span,.top b')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
  await size(375, 812);
  await ev("document.documentElement.style.scrollBehavior='auto'"); for (const h of ['flow', 'rule', 'battle', 'fac', 'faq']) { await ev(`document.querySelector('.nav a[href="#${h}"]').click()`); await sleep(120); ok('目录跳转 ' + h, await ev(`document.querySelector('.nav [aria-current]').getAttribute('href')==='#${h}'`), await T('.nav [aria-current]')); if (shots) await shot(`root-${h}.png`); }
  ok('问答点得开', await ev("(()=>{const d=document.querySelector('details');d.querySelector('summary').click();return d.open})()"));
  await click('#sw'); ok('切换应用', await ev("document.querySelector('#apps').open&&[...document.querySelectorAll('#apps a')].map(a=>a.getAttribute('href')).join()==='../,../kraken/,../dice/,../cluedo/,../fliptoons/,../sgs/,../snow/'")); await click('#close'); ok('关闭', await ev("!document.querySelector('#apps').open"));
  ok('离线可用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),8000))])")); await sleep(500); ok('离线缓存齐全', await ev(`caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('root-')))).keys()).length)`) === sw.match(/FILES=\[([^\]]+)\]/)[1].split(',').length);
  await ev("window.__o=1;document.querySelector('#fresh').click()"); ok('点 LOGO 检查更新并刷新', await wait("!window.__o&&" + READY));
  await cdp('Network.enable'); await cdp('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1}); await click('#fresh'); ok('断网点 LOGO 有提示', await wait("document.querySelector('#toast').textContent.includes('连不上网')"));
  await ev('window.__o=1'); await cdp('Page.reload'); ok('断网也能打开', await wait("!window.__o&&" + READY));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
