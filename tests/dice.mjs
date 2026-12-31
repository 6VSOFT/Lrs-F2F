// Dice Throne 英雄速查的测试：node tests/dice.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const D = path.join(APP, 'dice'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), sw = rd('sw.js'), shots = process.argv.includes('--shots');
ok('版本号一致', rd('dice.js').match(/VER='(\w+)'/)[1] === sw.match(/V='dice-(\w+)'/)[1]);
const imgs = fs.readdirSync(path.join(D, 'img')).map(f => f.replace('.webp', '')), list = sw.match(/\.\.\.'([^']+)'/)[1].split(' ');
ok('小图、骰面都在离线清单里', imgs.filter(i => /^[dht]-/.test(i)).every(i => list.includes(i)) && list.every(i => imgs.includes(i)));
ok('大图不在离线清单里', !list.some(i => i.startsWith('f-')));
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, url = srv.url + 'dice/index.html';
const waiter = ev => async x => { for (let i = 0; i < 100; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, wait = waiter(ev), READY = "typeof route==='function'&&!!document.querySelector('.tile')";
const go = async h => { await ev(`location.hash='${h}'`); await sleep(120); }, click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)throw Error('没有 '+${JSON.stringify(s)});b.click()})()`);
// 每一屏：不横向溢出、按钮够大、没有漏掉的占位符
// 三种屏宽各开一个浏览器同时跑
const screens = async w => { const b = await browser(), {ev, size, cdp, shot, errs} = b, wait = waiter(ev); try {
  await size(w, 812); await cdp('Page.navigate', {url}); await wait(READY);
  const check = async n => { const r = await ev(`(()=>{const t=document.querySelector('#app').innerText,vis=[...document.querySelectorAll('#app button:not(.tm):not(.tray button),#app a,.nav a')].filter(b=>b.offsetWidth);return{w:document.documentElement.scrollWidth<=innerWidth,b:vis.filter(b=>b.offsetHeight<44).map(b=>b.className+b.innerText).slice(0,4),t:(t.match(/undefined|NaN|null|\\[object/)||[])[0]||'',s:[...document.querySelectorAll('.th img,.tile img')].filter(i=>i.complete&&i.naturalWidth&&Math.abs(i.clientWidth/i.clientHeight-(i.closest('.tile')?1.25:i.naturalWidth/i.naturalHeight))>.03).length,c:[...document.querySelectorAll('.nav a,.tabs a,.face,.chip,.ib,.pick button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText).slice(0,4)}})()`); ok('版面 ' + n, r.w && !r.b.length && !r.t && !r.c.length && !r.s, r); if (shots) { await sleep(400); await shot(`dice-${n.replace(/[\s/#]+/g, '-')}.png`); } };
  const ids = await ev('IDS'); await ev("match=['spider','strange'];dh='spider';dice=[1,2,3,4,6];q='连击'");
  for (const h of ['#/', '#/match', '#/dice', '#/search', '#/cmp', '#/start', ...ids.flatMap(i => ['skills', 'states', 'cards', 'panels'].map(t => `#/h/${i}/${t}`))]) { await ev(`location.hash='${h}'`); await sleep(120); await wait("[...document.querySelectorAll('.tile img')].every(i=>i.complete)"); await check(`${w} ${h}`); }
  ok('没有脚本错误 ' + w, !errs.length, errs); } finally { await b.close(); } };
try {
  await size(375, 812); await cdp('Page.navigate', {url}); await wait(READY);
  ok('卡牌张数', await ev("IDS.map(h=>H[h].deck.length).join()") === '31,32,32,32');
  ok('每张卡、每块面板都有图', !(await ev("IDS.flatMap(h=>[...H[h].deck.map(c=>imgOf(h,c[0])||c[0]),...PANELS[h].map(p=>p[0])])")).some(i => !imgs.includes('f-' + i) || !imgs.includes('t-' + i)));
  ok('骰面有 6 个、组合用的字都有定义', await ev("IDS.every(h=>H[h].f.length===6&&[...H[h].f].every(c=>H[h].s[c])&&H[h].k.every(k=>[k[1],k[5]&&k[5][1]].every(c=>!c||c[0]==='='||(c.length<6&&[...c].every(f=>H[h].s[f])))))"));
  ok('每个技能都在一块面板上', await ev("IDS.every(h=>H[h].k.every(k=>PANELS[h].some(p=>p[2].includes(k[0]))))"));
  ok('魔法施放后弃掉，只有法尔特之火回手牌', await ev("H.strange.deck.filter(c=>c[1]===3&&!c[4].includes('弃掉这张卡')).map(c=>c[0]).join()") === '法尔特之火');
  // 骰子查技能
  const S = async (h, d) => ev(`(()=>{const r=solve('${h}',[${d}]);return{ok:r.ok.map(o=>o.n+(o.now?'|'+o.now:'')),near:r.near.map(o=>o.n+'|'+o.need)}})()`);
  let r = await S('spider', '6,6,6,6,6'); ok('五个蜘蛛：终极在最前', r.ok[0] === '毒液冲击波' && r.ok.includes('毒刺') && r.ok.includes('组合拳'), r);
  r = await S('spider', '1,1,2,3,6'); ok('四个蛛丝：格斗 5 伤害', r.ok.includes('格斗|4 个蛛丝：5 伤害，升级后 6 伤害'), r); ok('还差一个蜘蛛：无限连击', r.near.includes('无限连击|蜘蛛（6 点）'), r);
  r = await S('spider', '1,2,3,4,5'); ok('大顺子', r.ok.includes('诱捕|投出了大顺子') && r.ok.includes('蜘蛛游墙') === false, r);
  r = await S('spider', '1,2,3,4,6'); ok('小顺子，差 5 成大顺', r.ok.includes('诱捕|投出了小顺子') && r.near.includes('诱捕|5 点成大顺子'), r);
  r = await S('widow', '1,2,3,4,4'); ok('只要小顺子的技能', r.ok.includes('黑客|投出了小顺子') && r.near.includes('复仇|5 点成大顺子'), r);
  r = await S('widow', '2,2,3,4,5'); ok('大顺子两头都能补', r.near.includes('复仇|1 或 6 点成大顺子'), r);
  r = await S('strange', '1,1,1,1,1'); ok('五个曼陀罗：什么都发动不了', !r.ok.length, r);
  ok('防御和被动不列', await ev("IDS.every(h=>{for(let a=1;a<7;a++)for(let b=1;b<7;b++){const r=solve(h,[a,a,b,b,b]);if([...r.ok,...r.near].some(o=>o.k==='防御'||o.k==='被动'))return false}return true})"));
  ok('每个进攻技能都投得出来', await ev("(()=>{const m=[];for(const h of IDS){const got=new Set();for(let i=0;i<7776;i++){const d=[0,1,2,3,4].map(j=>Math.floor(i/6**j)%6+1);solve(h,d).ok.forEach(o=>got.add(o.n));}for(const k of H[h].k)if(!['防御','被动'].includes(k[6]))for(const n of [k[0],k[5]&&k[5][0]])if(n&&!got.has(n))m.push(n);}return m.join()})()") === '');
  await Promise.all([320, 375, 1100].map(screens));
  await size(844, 390); await go('#/h/widow'); ok('手机横放：固定的部分不超过屏幕三分之一', await ev("(document.querySelector('.stick').offsetHeight+document.querySelector('.nav').offsetHeight)<=innerHeight/3&&document.documentElement.scrollWidth<=innerWidth"), await ev("document.querySelector('.stick').offsetHeight+'+'+document.querySelector('.nav').offsetHeight")); await ev('scrollTo(0,300)'); await sleep(200); if (shots) await shot('dice-land.png');
  await size(375, 812);
  // 快速入门
  await go('#/'); await click('.qs'); await sleep(150); ok('首页点进快速入门', await ev("location.hash==='#/start'&&document.querySelectorAll('.list .si').length===10&&document.querySelectorAll('.tb').length===3"));
  await click('[data-do=proll]'); ok('练习：投 5 颗', await ev("pr.n===1&&pr.d.length===5&&pr.d.every(v=>v>0&&v<7)")); await click('[data-lock="0"]'); await click('[data-lock="3"]'); const kept = await ev('[pr.d[0],pr.d[3]].join()'); await click('[data-do=proll]'); ok('练习：留下的不变', await ev('[pr.d[0],pr.d[3]].join()') === kept && await ev('pr.n') === 2); await click('[data-lock="3"]'); ok('练习：再点就不留', await ev('pr.k.join()') === '0');
  await click('[data-do=proll]'); ok('练习：最多 3 次', await ev("pr.n===3&&document.querySelector('[data-do=proll]').disabled&&document.querySelector('[data-lock]').disabled")); ok('练习：列的技能和查骰子一样', await ev("(()=>{const r=solve(pr.h,pr.d);return r.ok.every(o=>document.querySelector('#app').innerText.includes(o.n))})()")); await click('[data-do=pnew]'); ok('练习：重新来', await ev('pr.n===0&&!pr.d.length')); await click('[data-ph=widow]'); ok('练习：换英雄', await ev("pr.h==='widow'"));
  await click('main .go'); await sleep(150); ok('回到选英雄', await ev("!!document.querySelector('.tile')"));
  // 操作
  await go('#/'); await click('.tile[data-h=witch]'); await sleep(150); ok('点英雄进技能页', await ev("location.hash==='#/h/witch'&&document.querySelectorAll('.list>.it').length===H.witch.k.length"));
  await click('.tabs a:nth-child(3)'); ok('切到卡牌', await ev("document.querySelectorAll('.cd').length") === 32);
  await ev("(()=>{const s=document.querySelector('[data-flt=t]');s.value='1';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); ok('按类型筛选', await ev("document.querySelectorAll('.cd').length") === 8);
  await click('.th'); ok('看大图', await ev("document.querySelector('#box').open&&/f-/.test(document.querySelector('#pic').src)&&seq.length===8")); await click('[data-do=next]'); ok('下一张', await ev('at') === 1);
  await ev('history.back()'); await sleep(200); ok('返回键先关大图', await ev("!document.querySelector('#box').open&&location.hash==='#/h/witch/cards'"));
  await click('.tabs a:nth-child(1)'); await click('.tm'); ok('点状态名看说明', await ev("document.querySelector('#tip').open&&document.querySelector('#tipt').textContent.length>5")); await click('#tip [data-do=close]'); await sleep(200);
  await ev('history.back()'); await sleep(200); ok('返回回到选英雄', await ev("!!document.querySelector('.tile')"));
  await ev('match=[]'); await go('#/match'); await click('[data-m=widow]'); await click('[data-m=spider]'); ok('选本局英雄并保存', await ev("document.querySelectorAll('.ms').length===2&&localStorage.getItem('dice-match')") === '["spider","widow"]');
  await go('#/h/widow'); ok('英雄页只在本局英雄间切换', await ev("document.querySelectorAll('.sw a').length") === 2);
  await go('#/dice'); await ev('dice=[];draw()'); for (const n of [6, 6, 6, 6, 5]) await click(`[data-add="${n}"]`); ok('选满 5 颗出结果', await ev("document.querySelectorAll('#m .it').length>1&&dice.join()") === '5,6,6,6,6'); await click('[data-del="0"]'); ok('拿掉一颗', await ev('dice.length') === 4);
  await go('#/search'); await ev("(()=>{const e=document.querySelector('#q');e.value='深红魔带';e.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok('搜索', await ev("document.querySelectorAll('#res .it').length>3&&!!document.querySelector('mark')&&document.querySelector('#res h2').textContent.startsWith('状态')"));
  await ev("(()=>{const e=document.querySelector('#q');e.value='<b>';e.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok('搜不到有提示', await ev("!!document.querySelector('.none')"));
  // 离线：装好缓存后停掉服务器
  ok('离线缓存装好', await wait("navigator.serviceWorker.controller&&caches.has('dice-'+VER)")); await go('#/h/spider/panels'); await click('[data-pic="spider:p1"]'); ok('看过的大图存下来', await wait("caches.open('dicefull-1').then(c=>c.match('img/f-p1.webp')).then(r=>!!r)")); await click('#box [data-do=close]'); await sleep(200);
  await srv.stop(); await ev('window.old=1'); await cdp('Page.reload'); ok('断网能打开', await wait("!window.old&&document.querySelectorAll('.pn img').length===4"));
  ok('断网小图能看', await wait("[...document.querySelectorAll('.pn img')].every(i=>i.naturalWidth)")); await click('[data-pic="spider:p1"]'); ok('断网看得到看过的大图', await wait("document.querySelector('#pic').naturalWidth>800")); await click('[data-do=next]'); ok('没看过的大图：改用小图并说明', await wait("!document.querySelector('#off').hidden&&/t-p2/.test(document.querySelector('#pic').src)"));
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
