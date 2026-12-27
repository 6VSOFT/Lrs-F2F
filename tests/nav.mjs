// 三个应用互相跳转、回到首页：node tests/nav.mjs；加 --shots 会把截图存到 tests/out
import {serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 400)); } };
const srv = await serve(), B = await browser(), {ev, size, errs, shot} = B, shots = process.argv.includes('--shots');
const wait = async x => { for (let i = 0; i < 150; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; };
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)throw Error('没有 '+${JSON.stringify(s)});b.click()})()`);
const W = "location.pathname==='/'&&typeof booted!=='undefined'&&booted&&!!document.querySelector('#app header')", K = "location.pathname==='/kraken/'&&typeof DOS==='object'&&!!document.querySelector('.top')", D = "location.pathname==='/dice/'&&typeof DO==='object'&&!!document.querySelector('.top')";
const fit = async n => { const r = await ev("({w:document.documentElement.scrollWidth<=innerWidth,h:[...document.querySelectorAll('header .ib,.top .ib,.aps .btn,.sht[open] .ap')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.offsetWidth<44||b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth)).map(b=>b.outerHTML.slice(0,80))})"); ok('版面 ' + n, r.w && !r.h.length, r); if (shots) { await sleep(400); await shot(`nav-${n.replace(/\s+/g, '-')}.png`); } };
try {
  await size(320, 700); await B.go(srv.url); ok('狼人杀打开', await wait(W));
  await ev("startGame('std');close_();S.n.step=1;render()"); await fit('狼人杀 对局 320'); await size(375, 812);
  await click('header .ib[aria-label^="回首页"]'); ok('狼人杀：顶栏一键回首页，本局保留', await ev("home&&!!S&&S.board==='std'&&!!document.querySelector('.home')")); ok('首页不显示回首页按钮', await ev(`!document.querySelector('header .ib[aria-label^="回首页"]')`));
  await ev('openMenu()'); await fit('狼人杀 菜单'); ok('菜单里有另外两个应用', await ev("[...document.querySelectorAll('#sheet a.btn')].map(a=>a.getAttribute('href')).join()") === 'kraken/,dice/');
  await click('#sheet a[href="kraken/"]'); ok('狼人杀 → 险恶疑航', await wait(K));
  await size(320, 700); await fit('险恶疑航 首页 320'); await ev("voice=false;seats=NMG.slice(0,8);setup={...setup,n:8,tr:true};DOS.again()"); await fit('险恶疑航 对局 320'); await size(375, 812);
  const id = await ev('S.id'); await ev('DOS.state()'); await fit('险恶疑航 本局面板'); await click('[data-do=tohome]'); await sleep(200); ok('险恶疑航：从本局回到首页，本局保留', await ev(`scr==='home'&&!rulesOpen&&S.id===${id}&&!!document.querySelector('[data-do=resume]')`));
  await click('[data-do=apps]'); await fit('险恶疑航 切换'); ok('在首页就不再列“回到首页”', await ev("!document.querySelector('[data-do=tohome]')"));
  await click('.aps a[href="../dice/"]'); ok('险恶疑航 → Dice Throne', await wait(D));
  await ev("location.hash='#/match'"); await sleep(150); await click('[data-do=apps]'); await fit('Dice 切换'); await click('#ahome'); await sleep(150); ok('Dice Throne：回到首页', await ev("!document.querySelector('dialog[open]')&&!!document.querySelector('.tile')"));
  await click('[data-do=apps]'); ok('在首页就不再列“回到首页”（Dice）', await ev("document.querySelector('#ahome').offsetHeight===0")); await click('#apps a[href="../kraken/"]'); ok('Dice Throne → 险恶疑航', await wait(K)); ok('险恶疑航那局还在', await ev(`S&&S.id===${id}`));
  await ev('DOS.home()'); await click('[data-do=apps]'); await click('.aps a[href="../"]'); ok('险恶疑航 → 狼人杀', await wait(W)); ok('狼人杀那局还在', await ev("S&&S.board==='std'"));
  await ev('openMenu()'); await click('#sheet a[href="dice/"]'); ok('狼人杀 → Dice Throne', await wait(D)); await click('[data-do=apps]'); await click('#apps a[href="../"]'); ok('Dice Throne → 狼人杀', await wait(W));
  await ev("goHome()"); await sleep(200); ok('首页有“更多桌游”', await ev("document.querySelectorAll('.home .kk').length===2&&!!document.querySelector('.home .gm')")); await fit('狼人杀 首页'); for (const w of [320, 375]) { await size(w, 812); ok('“更多桌游”按钮不折行 ' + w, await ev("(()=>{const b=document.querySelector('.home .gm');return b.offsetHeight<=60&&b.scrollWidth<=b.clientWidth+1})()")); }
  await click('.home .gm'); ok('更多桌游列出全部', await ev("[...document.querySelectorAll('#sheet a.kk')].map(a=>a.getAttribute('href')).join()===GAMES.map(g=>g.k+'/').join()&&GAMES.length>=2"));
  ok('每一款的页面都在', await ev("Promise.all(GAMES.map(g=>fetch(g.k+'/index.html').then(r=>r.ok))).then(a=>a.every(Boolean))")); await size(320, 700); await fit('更多桌游 320'); await ev("document.documentElement.classList.add('big')"); ok('大字窄屏：妙探寻凶的字不压到插图', await ev("(()=>{const a=document.querySelector('#sheet .kk.cl').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(document.querySelector('#sheet .kk.cl span'));const q=r.getBoundingClientRect();return (q.right-a.left)/a.width<.66})()")); await ev("document.documentElement.classList.remove('big')"); await size(375, 812); await fit('更多桌游');
  ok('以后加的没有插图也看得清', await ev("(()=>{GAMES.push({k:'x',n:'测试桌游',s:'说明'});openGames();const a=[...document.querySelectorAll('#sheet a.kk')].pop(),r=a.offsetHeight>=96&&getComputedStyle(a).backgroundColor==='rgb(35, 48, 58)';GAMES.pop();const h=document.querySelectorAll('.home .kk').length;openGames();return r&&h===2})()"));
  await click('#sheet a[href="kraken/"]'); ok('更多桌游 → 险恶疑航', await wait(K)); await click('[data-do=apps]'); await click('.aps a[href="../"]'); ok('再回到狼人杀', await wait(W));
  await ev("startGame('std');close_();openMenu()"); await click('#sheet button[onclick="openGames()"]'); ok('对局中从菜单打开，提示本局保留', await ev("!home&&document.querySelector('#sheet').innerText.includes('本局保留')&&document.querySelectorAll('#sheet a.kk').length===GAMES.length"));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
