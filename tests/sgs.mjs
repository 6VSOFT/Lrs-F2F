// 三国杀卡牌结构页的测试：node tests/sgs.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const D = path.join(APP, 'sgs'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots');
ok('版本号一致', rd('sgs.js').match(/VER='(\w+)'/)[1] === sw.match(/V='sgs-(\w+)'/)[1]);
const list = sw.match(/FILES=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x => x.slice(3, -1)).filter(Boolean);
ok('离线清单里的文件都在', list.every(f => fs.existsSync(path.join(D, f))), list);
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + 'sgs/index.html';
const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, READY = "typeof drawP==='function'&&document.readyState==='complete'&&!!document.querySelector('#pn td')";
try {
  await size(375, 812); await cdp('Page.navigate', {url}); ok('打开', await wait(READY));
  const J = x => ev(`JSON.stringify(${x})`).then(JSON.parse), C = await J('CARDS'), n = f => C.filter(f).length;
  ok('牌堆 161 张：基本 85、锦囊 50、装备 26', C.length === 161 && [0, 1, 2].map(t => n(c => c.t === t)).join() === '85,50,26');
  ok('花色 40、40、40、41', ['S', 'H', 'C', 'D'].map(s => n(c => c.s === s)).join() === '40,40,40,41');
  const want = {杀: 30, 雷杀: 9, 火杀: 5, 闪: 24, 桃: 12, 酒: 5, 无懈可击: 7, 过河拆桥: 6, 铁索连环: 6, 顺手牵羊: 5, 无中生有: 4, 决斗: 3, 南蛮入侵: 3, 火攻: 3, 借刀杀人: 2, 五谷丰登: 2, 万箭齐发: 1, 桃园结义: 1, 乐不思蜀: 3, 兵粮寸断: 2, 闪电: 2, 武器: 12, 防具: 6, '+1 马': 4, '-1 马': 3, 宝物: 1};
  ok('每种牌的张数', Object.entries(want).every(([k, v]) => n(c => c.n === k) === v) && new Set(C.map(c => c.n)).size === Object.keys(want).length);
  ok('点数都有效，装备都有名字', C.every(c => 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ').includes(c.r) && c.d && (c.t !== 2 || c.d !== c.n)));
  ok('牌阵画齐 161 张', await ev("document.querySelectorAll('.cell').length===52&&document.querySelectorAll('.u').length===161"));
  ok('牌名表合计 161', await ev("[...document.querySelectorAll('#ls summary em')].reduce((a,e)=>a+ +e.textContent,0)===161&&[...document.querySelectorAll('#ls summary')].every(s=>[...s.querySelectorAll('span')].reduce((a,e)=>a+(+e.textContent||0),0)===+s.querySelector('em').textContent)"));
  ok('结构图各类合计', await ev("[...document.querySelectorAll('#tr>div')].map(d=>[...d.querySelectorAll('.tags b')].reduce((a,e)=>a+ +e.textContent,0)).join()==='85,50,26'"));
  // 概率用另一种算法核对：一张一张摸，连乘“没摸到”的机会
  const miss = (K, m) => { let p = 1; for (let i = 0; i < m; i++) p *= (161 - K - i) / (161 - i); return p; }, pc = x => (x * 100).toFixed(1) + '%';
  ok('摸 4 张至少 1 张桃', await ev("document.querySelector('#bv').textContent") === pc(1 - miss(12, 4)));
  await ev("document.querySelector('#wh').value='0';document.querySelector('#wh').dispatchEvent(new Event('change'));document.querySelector('#pl').click();document.querySelector('#pl').click()"); ok('换成杀、摸 6 张', await ev("document.querySelector('#bv').textContent") === pc(1 - miss(44, 6)) && await ev("document.querySelector('#dn').textContent") === '6 张');
  await ev("for(let i=0;i<30;i++)document.querySelector('#mi').click()"); ok('最少 1 张', await ev("document.querySelector('#dn').textContent==='1 张'&&document.querySelector('#mi').disabled"));
  ok('起手四种情况合计 100%', Math.abs(await ev("[...document.querySelectorAll('#op .hb>b')].reduce((a,e)=>a+parseFloat(e.textContent),0)") - 100) < .25); ok('起手都没有', await ev("document.querySelector('#op .hb:last-child>b').textContent") === pc(miss(68, 4)));
  ok('判定', await ev("[...document.querySelectorAll('#jd .hb>b')].map(e=>e.textContent).join()") === [81, 40, 40, n(c => c.s === 'S' && +c.r >= 2 && +c.r <= 9)].map(k => pc(k / 161)).join());
  ok('点一格看是哪几张', await ev("(()=>{document.querySelector('[data-c=S7]').click();const o=document.querySelector('#out').textContent;return o.includes('3 张：杀、雷杀、南蛮入侵')&&document.querySelector('[data-c=S7]').getAttribute('aria-pressed')==='true'})()"), await ev("document.querySelector('#out').textContent"));
  ok('只看装备', await ev("(()=>{document.querySelector('#kd [data-v=\"2\"]').click();const r=document.querySelectorAll('.u:not(.off)').length===26;document.querySelector('#kd [data-v=\"-1\"]').click();return r&&!document.querySelector('.u.off')})()"));
  ok('图片都载入', await ev("Promise.all([...document.images].map(i=>i.decode().then(()=>i.naturalWidth>0,()=>false))).then(a=>a.every(Boolean))"));
  ok('没有外部链接', await ev("[...document.querySelectorAll('a')].every(a=>a.origin===location.origin)"));
  ok('目录都有对应段落，页内链接都有效', await ev("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>document.querySelector(a.getAttribute('href')))"));
  for (const w of [320, 375, 1100]) { await size(w, 812); await sleep(150);
    const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('button,.nav a,summary')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent),cut:[...document.querySelectorAll('td,th,.cell,.tags span,.prop div,.four div,.hb>*,summary>*,.fc p,.big b,.ch button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,20)),font:[...document.querySelectorAll('main *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&!e.closest('svg')&&parseFloat(getComputedStyle(e).fontSize)<14).length})"); ok('版面 ' + w, r.w && !r.small.length && !r.cut.length && !r.font, r); }
  await size(375, 812);
  await ev("document.documentElement.style.scrollBehavior='auto'"); for (const h of ['tree', 'map', 'names', 'draw', 'play']) { await ev(`document.querySelector('.nav a[href="#${h}"]').click()`); await sleep(120); ok('目录跳转 ' + h, await ev(`document.querySelector('.nav [aria-current]').getAttribute('href')==='#${h}'`), await ev("document.querySelector('.nav [aria-current]').textContent")); if (shots) await shot(`sgs-${h}.png`); }
  ok('问答点得开', await ev("(()=>{const d=document.querySelector('details');d.querySelector('summary').click();return d.open})()"));
  if (shots) { await ev('scrollTo(0,0)'); await sleep(100); await shot('sgs-top.png'); }
  await ev("document.querySelector('#sw').click()"); ok('切换应用', await ev("document.querySelector('#apps').open&&[...document.querySelectorAll('#apps a')].map(a=>a.getAttribute('href')).join()==='../,../kraken/,../dice/,../cluedo/,../fliptoons/,../snow/,../root/,../mino/,../collect/,../rocket/,../upper/,../blood/,../wonders/,../citadels/,../harmonies/,../startups/,../grove/,../kingfate/,../rose/,../middle/,../duel/,../puerto/,../sheriff/,../letter/,../deadman/,../modern/,../codenames/'")); await ev("document.querySelector('#close').click()"); ok('关闭', await ev("!document.querySelector('#apps').open"));
  ok('离线可用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),8000))])")); await sleep(500); ok('离线缓存齐全', await ev(`caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('sgs-')))).keys()).length)`) === sw.match(/FILES=\[([^\]]+)\]/)[1].split(',').length);
  await ev("window.__o=1;document.querySelector('#fresh').click()"); ok('点 LOGO 检查更新并刷新', await wait("!window.__o&&" + READY));
  await cdp('Network.enable'); await cdp('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1}); await ev("document.querySelector('#fresh').click()"); ok('断网点 LOGO 有提示', await wait("document.querySelector('#toast').textContent.includes('连不上网')"));
  await ev('window.__o=1'); await cdp('Page.reload'); ok('断网也能打开', await wait("!window.__o&&" + READY));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
