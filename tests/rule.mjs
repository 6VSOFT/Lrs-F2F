// 规则页共用的检查（神骰鬼脸、小动物大眼萌、谁是火箭队、瞎掰王、血契猎杀、七大奇迹、富饶之城、和谐、初创公司、竹林之中、王权之路、白蔷薇、中洲对决、七大奇迹：对决、波多黎各、诺丁汉警长、情书、亡者神抽、现代艺术、机密代号）：版本、离线、版面、目录、切换；各款自己的规则检查用 body 传进来
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
export const GAMES = ['kraken', 'dice', 'cluedo', 'fliptoons', 'sgs', 'snow', 'root', 'mino', 'collect', 'rocket', 'upper', 'blood', 'wonders', 'citadels', 'harmonies', 'startups', 'grove', 'kingfate', 'rose', 'middle', 'duel', 'puerto', 'sheriff', 'letter', 'deadman', 'modern', 'codenames'];
export async function rule(g, body) {
  let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
  const D = path.join(APP, g), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots'), VER = rd(g + '.js').match(/VER='(\w+)'/)[1];
  ok('版本号一致', sw.includes(`V='${g}-${VER}'`)); const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(1, -1).replace(/^\.\//, ''));
  ok('离线清单里的文件都在', list.filter(Boolean).every(f => fs.existsSync(path.join(D, f))), list);
  const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + g + '/index.html';
  const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = `document.readyState==='complete'&&document.querySelector('#ver').textContent==='${VER}'`;
  const J = x => ev(`JSON.stringify(${x})`).then(x => JSON.parse(x)), T = s => ev(`document.querySelector(${JSON.stringify(s)}).textContent`), click = s => ev(`document.querySelector(${JSON.stringify(s)}).click()`), reload = async () => { await ev('window.__o=1'); await cdp('Page.reload'); return wait('!window.__o&&' + READY); };
  try {
    await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
    await body({ok, ev, J, T, click, reload, sleep, size, shot, shots});
    ok('图都对得到位置', await ev("[...document.querySelectorAll('.im')].every(e=>+e.dataset.i>=0&&+e.dataset.i<9&&e.style.backgroundPosition)"));
    ok('图片都载入', await ev(`Promise.all(${JSON.stringify(list.filter(f => /webp|png/.test(f)))}.map(u=>{const i=new Image();i.src=u;return i.decode().then(()=>i.naturalWidth>0,()=>false)})).then(a=>a.every(Boolean))`));
    ok('没有漏出代码', await ev("!/a_|undefined|NaN|\\[object|\\$\\{/.test(document.body.innerText)"), await ev("(document.body.innerText.match(/.{0,20}(a_|undefined|NaN|\\[object|\\$\\{).{0,20}/)||[''])[0]"));
    ok('结果框的字看得清', await ev("[...document.querySelectorAll('.e,.res')].every(e=>{const L=c=>{const v=c.match(/[\\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},s=getComputedStyle(e),a=L(s.color),b=L(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5})"));
    ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)")); ok('链接都有对应段落', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
    for (const w of [320, 375, 768, 1100]) { await size(w, 812); await sleep(150);
      const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('main table')].every(t=>t.getBoundingClientRect().right<=t.parentElement.getBoundingClientRect().right+1),small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('.n,.q,.e,.row p,td,th,dd,dt,.four div,.box p,.res,.top b,.pl')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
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

// 计分表里选玩家名字：各款共用 seat.js。n 现在几个人，show 哪一格会显示名字
export async function seats({ok, ev, T, J, reload, sleep, size, shot, shots}, g, n, show) {
  const D = s => ev(`document.querySelector('#seats ${s}').click()`), seat = () => J("[...document.querySelectorAll('#seats [data-seat]')].map(b=>b.firstChild.textContent)"), nm = x => D(`[data-nm="${x}"]`);
  await ev("localStorage.removeItem('bg-seats');localStorage.setItem('lrs-names','[]')"); await reload(); ok('没选名字就用号码', (await T(show)).includes('1 号'));
  await ev("document.querySelector('#nmb').click()"); ok('打开选名字', await ev("document.querySelector('#seats').open") && (await seat()).length === await ev(n) && await ev("[...document.querySelectorAll('#seats [data-nm]')].map(b=>b.dataset.nm).join()===NMG.join()"));
  await nm('天天'); await nm('新人1号'); const N = await ev(n), K = Math.min(2, N - 1); ok('依次坐下，坐过的不能再选', (await seat()).slice(0, 3).join() === (N < 3 ? '天天,新人1号' : '天天,新人1号,未选') && await ev(`document.querySelector('#seats [data-nm="天天"]').disabled`), await seat());
  const add = v => ev(`(()=>{const f=document.querySelector('#seats form');f.querySelector('input').value=${JSON.stringify(v)};f.requestSubmit();return document.querySelector('#seats .sm').textContent})()`);
  ok('新增玩家存本机', (await add('小<b>明')).includes('已新增') && await ev("localStorage.getItem('lrs-names')") === '["小b明"]' && (await seat())[K] === '小b明'); ok('空的、重复的不加', (await add(' ')).includes('先填') && (await add('小B明')).includes('已经坐好') && (await add('天天')).includes('已经坐好') && await ev("localStorage.getItem('lrs-names')") === '["小b明"]');
  ok('移除过的名字可以重新新增', (await add('帅哥')).includes('已新增') && await ev("localStorage.getItem('lrs-names')") === '["小b明","帅哥"]' && await ev("!!document.querySelector('#seats [data-nm=\"帅哥\"]')")); await ev("localStorage.setItem('lrs-names','[\"小b明\"]')");
  for (const w of [320, 768, 375]) { await size(w, 812); await sleep(120); ok('名单不超出 ' + w, await ev("(()=>{const d=document.querySelector('#seats');return d.scrollWidth<=d.clientWidth&&[...d.querySelectorAll('button')].every(b=>b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)})()")); }
  if (shots) await shot(g + '-seats.png'); await D('[data-a=ok]'); const t = await T(show); ok('计分表显示名字', !await ev("document.querySelector('#seats').open") && t.includes('天天') && t.includes(N < 4 ? '帅哥' : '小b明'), t);
  ok('刷新后名字还在', await reload() && (await T(show)).includes('天天')); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#nmb').scrollIntoView()"); await shot(g + '-named.png'); }
  await ev("document.querySelector('#nmb').click()"); await D('[data-seat="0"]'); await D('[data-seat="0"]'); ok('再点一次清掉', (await seat())[0] === '未选', await seat()); await D('[data-a=clr]'); await D('[data-a=ok]'); ok('全部用号码', !/天天|小b明/.test(await T(show)) && (await T('#nmb')).includes('可不选'));
}
