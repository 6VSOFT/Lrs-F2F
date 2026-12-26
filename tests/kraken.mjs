// 险恶疑航规则助手的测试：node tests/kraken.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
const K = path.join(APP, 'kraken'), rd = f => fs.readFileSync(path.join(K, f), 'utf8'), sw = rd('sw.js');
ok('版本号一致', rd('kraken.js').match(/VER='(\w+)'/)[1] === sw.match(/kraken-(\w+)/)[1]);
const imgs = fs.readdirSync(path.join(K, 'img')).map(f => f.replace('.webp', '')); ok('图片都在离线清单里', imgs.every(i => sw.includes(i)) && imgs.length === 17, imgs);
const srv = await serve(), B = await browser(), {ev, size, cdp} = B, url = srv.url + 'kraken/index.html';
process.on('uncaughtException', async e => { console.log('✗ 测试中断', e.stack); await B.close(); process.exit(1); }); // 出错也要关掉浏览器，不然会一直挂着
await size(375, 812); await cdp('Page.navigate', {url}); await sleep(1500); await ev("voice=false;lang='zh';draw()");
ok('人数配置加起来对', await ev("Object.entries(CREW).every(([n,c])=>+n===5||c.reduce((a,b)=>a+b)===+n)"));
ok('哗变枪数', await ev("[5,6,7,8,9,10,11].map(NEED).join()") === '3,3,3,4,4,5,5'); ok('歇班人数', await ev("[5,6,7,8,9,10,11].map(n=>OFF(n).length).join()") === '1,1,2,2,3,3,3');
ok('领航牌 19 / 23 张', await ev("[0,1].map(i=>CARDS.reduce((a,c)=>a+c[2][i],0)).join()") === '19,23'); ok('地图标志数量（说明书第 4、6 页）', await ev("JSON.stringify(TOK)") === '{"quick":[["search",3],["feed",2]],"long":[["search",4],["flog",2],["tongue",1],["feed",3]]}'); ok('角色牌 22 张', await ev('CH.length') === 22);
ok('中英文都不缺', await ev("(()=>{const bad=[],w=(o,p)=>{if(Array.isArray(o)&&o.length>=2&&typeof o[0]==='string'&&typeof o[1]==='string'){if(!o[0]||!o[1]||/[\\u4e00-\\u9fff]/.test(o[1]))bad.push(p);}else if(o&&typeof o==='object')Object.entries(o).forEach(([k,v])=>w(v,p+'.'+k));};w(DO,'DO');w(FAQ,'FAQ');w(SCRIPT,'S');w(RIT,'R');w(ACT,'A');return bad.join()})()") === '');
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)throw Error('没有按钮 '+${JSON.stringify(s)}+' @'+(S&&S.st));b.click();return S&&S.st})()`), g = k => click(`[data-go="${k}"]`);
// 每一屏：不横向溢出、按钮够大、没有漏掉的占位符
const check = async n => { const r = await ev("(()=>{const t=document.querySelector('#app').innerText;return{w:document.documentElement.scrollWidth<=innerWidth,b:[...document.querySelectorAll('#app button,#app a.ib')].filter(b=>b.offsetHeight<44||b.scrollWidth>b.clientWidth+1).map(b=>b.textContent),h:/undefined|NaN|\\{\\w+\\}/.test(t),z:lang==='en'&&/[\\u4e00-\\u9fff]/.test(t.replace('中文',''))}})()"); ok(n, r.w && !r.b.length && !r.h && !r.z, r); };
// 三种屏宽各开一个浏览器同时跑
const screens = async w => { const b = await browser(), {ev, size, cdp} = b; try { await cdp('Page.navigate', {url}); await sleep(1500); await ev('voice=false');
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)throw Error('没有按钮 '+${JSON.stringify(s)}+' @'+(S&&S.st));b.click();return S&&S.st})()`), g = k => click(`[data-go="${k}"]`);
// 每一屏：不横向溢出、按钮够大、没有漏掉的占位符
const check = async n => { const r = await ev("(()=>{const t=document.querySelector('#app').innerText;return{w:document.documentElement.scrollWidth<=innerWidth,b:[...document.querySelectorAll('#app button,#app a.ib')].filter(b=>b.offsetHeight<44||b.scrollWidth>b.clientWidth+1).map(b=>b.textContent),h:/undefined|NaN|\\{\\w+\\}/.test(t),z:lang==='en'&&/[\\u4e00-\\u9fff]/.test(t.replace('中文',''))}})()"); ok(n, r.w && !r.b.length && !r.h && !r.z, r); };
for (const lg of ['zh', 'en']) for (const n of [5, 8, 11]) {
  await size(w, 812); await ev(`stop();scr='home';lang='${lg}';S=null;H=[];setup={n:${n},map:'${n < 7 ? 'quick' : 'long'}',ch:true};draw()`); const c = x => check(`${lg} ${w} ${n}人 ${x}`);
  await c('首页'); await click('[data-do=start]'); await c('版图'); for (const k of ['deal', 'night', 'chars', 'team', 'loyal', 'mutiny', 'team', 'loyal', 'fail', 'pick', 'jump', 'draw', 'pick', 'card']) { await g(k); await c(k); }
  ok('跳船后少 1 人', await ev('S.ab') === n - 1); ok('武装只在长航程', await ev("!!document.querySelector('[data-go=\"card:r:armed\"]')") === n > 6);
  await g('card:b:drunk'); await c('移动'); ok('鞭刑只在长航程', await ev("!!document.querySelector('[data-go=\"act:flog\"]')") === n > 6);
  await g('act:feed'); await c('祭祀'); await g('fed'); await c('醉酒'); await g('off'); await c('歇班'); await g('next'); ok('到第 2 轮', await ev('S.rd') === 2);
  for (const k of ['convert', 'convert', 'stash', 'csearch', 'convert']) { await ev("go('card')"); await g('card:y:ritual'); await g('sym'); await c('仪式'); await g('rit:' + k); await c(k); }
  await ev("go('card')"); await g('card:y:ritual'); await g('sym'); ok('仪式牌翻完', await ev("!document.querySelector('[data-go^=\"rit:\"]')")); await g('off');
  for (const k of ['disarm', 'mermaid', 'scope', 'armed']) { await ev(`go('sym',{c:['r','${k}']})`); await c(k); } for (const k of ['search', 'flog', 'tongue']) { await ev(`go('act',{a:'${k}'})`); await c(k); }
  await ev("go('move',{c:['b','drunk']})"); for (const k of ['sailor', 'pirate', 'leader']) { await g('win:' + k); await c('胜利 ' + k); await click('[data-do=undo]'); }
  await click('[data-rules]'); ok(`${lg} ${w} 规则不溢出`, await ev("(()=>{const r=document.querySelector('#rules');r.querySelectorAll('details').forEach(d=>d.open=true);const x=r.scrollWidth<=r.clientWidth&&!/undefined|\\{\\w+\\}/.test(r.innerText);return x&&(lang==='zh'||!/[\\u4e00-\\u9fff]/.test(r.innerText))&&r.querySelectorAll('details').length===12})()")); await ev('history.back()'); await sleep(120); ok('返回键关闭规则，不离开对局', await ev("document.querySelector('#rules').hidden&&S.st==='move'"));
}
ok(w + ' 无脚本错误', !b.errs.length, b.errs); } catch (e) { ok(w + ' 异常', false, e.message); } finally { await b.close(); } };
await Promise.all([320, 375, 768].map(screens)); console.log('· 各屏宽 ' + pass + ' 项');
await size(375, 812); await ev("lang='zh';openRules('')"); const find = t => ev(`q=${JSON.stringify(t)};body('');document.querySelector('#rb').innerText`); ok('搜“平手”', (await find('平手')).includes('举手')); ok('6 个图标都有图案和说明', await ev("(async()=>{q='';body('syms');const a=[...document.querySelectorAll('#r-syms .ico>div')];await Promise.all(a.map(d=>d.querySelector('img').decode()));return a.length===6&&Object.keys(SYM).every(k=>BRIEF[k])&&a.every(d=>d.querySelector('img').naturalWidth>0&&d.innerText.length>10)})()")); ok('各颜色合计', await ev("q='';body('syms');[...document.querySelectorAll('#r-syms tr.sum')].map(t=>[...t.children].slice(2).map(c=>c.textContent).join('/')).join()") === '5/6,9/11,5/6,19/23'); ok('搜“主厨”', (await find('主厨')).includes('顺时针')); ok('搜不到有提示', (await find('火箭')).includes('没有找到')); await ev('history.back()'); await sleep(150);
await ev("lang='zh';put('lang','zh');DOS.again();go('team',{rd:3})"); await cdp('Page.reload'); await sleep(1200); ok('刷新后能继续', await ev("S.rd===3&&!!document.querySelector('[data-do=resume]')")); await click('[data-do=resume]'); await click('[data-do=undo]'); ok('刷新后还能上一步', await ev("S.st") !== 'team' || await ev('S.rd') !== 3);
// 语音：口令按顺序走完；离开这一步就停
await ev("voice=true;window.said=[];speechSynthesis.speak=u=>{said.push(u.text);setTimeout(()=>u.onend&&u.onend(),20)};SCRIPT.night.forEach(s=>s[2]=.05);go('night')"); await ev("document.querySelector('[data-play]').click()"); await sleep(1200); ok('口令按顺序念完', await ev("said.join()===SCRIPT.night.map(s=>s[0]).join()&&play===null"), await ev('said'));
await ev("SCRIPT.night.forEach(s=>s[2]=1);said=[];document.querySelector('[data-play]').click()"); await sleep(200); await g('chars'); await sleep(1500); ok('离开这一步，口令停止', await ev('said.length') === 1, await ev('said'));
// 离线
ok('离线功能已启用', await ev("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),6000))])")); await sleep(800); ok('离线缓存齐全', await ev("caches.keys().then(async k=>(await (await caches.open(k.find(x=>x.startsWith('kraken-')))).keys()).length)") === 24);
if (process.argv.includes('--shots')) { await ev("voice=true;setup={n:8,map:'long',ch:true};S=null;scr='home';localStorage.removeItem('kraken-inst');draw()"); await sleep(300); const s = async (n, x) => { await ev(x); await sleep(250); await B.shot('kraken-' + n + '.png'); };
  await cdp('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true}); await s(1, 'scrollTo(0,0)'); await s(2, "DOS.again();go('team',{rd:3})"); await s(3, "go('loyal')"); await s(4, "go('card')"); await s(5, "go('move',{c:['r','mermaid']})"); await s(6, "go('rit',{x:'convert',rit:{convert:1,stash:0,csearch:0}});pos=2;mark()"); await s(7, "openRules('mutiny')"); await s(8, "history.back()"); await s(8, "go('win',{w:'leader'})"); }
ok('安装条：没有安装框时列步骤', await ev("(async()=>{bip=null;localStorage.removeItem('kraken-inst');stop();scr='home';draw();document.querySelector('[data-do=inst]').click();const t=document.querySelector('#rules').innerText;history.back();await new Promise(r=>setTimeout(r,150));return t.includes('添加到主屏幕')&&t.includes('安装应用')})()"));
ok('安装条：有安装框就直接弹，装好后不再显示', await ev("(async()=>{let n=0;bip={prompt:async()=>{n++},userChoice:Promise.resolve({outcome:'accepted'})};document.querySelector('[data-do=inst]').click();await new Promise(r=>setTimeout(r,100));return n===1&&!document.querySelector('.inst')&&document.querySelector('#rules').hidden})()"));
await ev('window.__old=1'); await srv.stop(); await cdp('Page.reload'); let off = false; for (let i = 0; i < 24 && !off; i++) { await sleep(500); try { off = await ev("!window.__old&&!!document.querySelector('#app h1,#app h2')&&typeof CREW==='object'"); } catch {} } ok('断网也能打开', off);
ok('无脚本错误', !B.errs.length, B.errs); await B.close();
console.log(`${fails.length ? '失败' : '通过'}：${pass} 项通过，${fails.length} 项失败`); process.exit(fails.length ? 1 : 0);
