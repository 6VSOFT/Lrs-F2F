// 全量自动测试：node tests/run.mjs（失败时退出码 1）
// 本机想快些：--group 1 到 5 各跑一组，五组可以同时跑，合起来就是全部；不写就一次全跑
import fs from 'node:fs';
import path from 'node:path';
import {here, APP, serve, browser, sleep} from './lib.mjs';
import {files, block, current, scriptOk} from './stamp.mjs';
let pass = 0; const fails = [];
const ok = (n, c, d) => { if (c) pass++; else { fails.push(n + (d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 400))); console.log('✗ ' + fails.at(-1)); } };
const GROUP = +(process.argv[process.argv.indexOf('--group') + 1] || 0) || 0, HEAVY = {'12 板模拟与场景': 1, '西游杀': 2, '发言计时': 2, '朗读不泄露信息': 3, '随机乱点': 5};
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : ''; // --only 名称：只跑名字里有这几个字的段落
const part = async (n, f) => { if (ONLY && !n.includes(ONLY)) return; if (GROUP && (HEAVY[n] || 4) !== GROUP) return; const t = Date.now(), p0 = pass; try { await f(); } catch (e) { ok(n + ' 异常', false, e.stack); } console.log(`· ${n}：${pass - p0} 项，${((Date.now() - t) / 1000).toFixed(1)}s`); };
const src = f => fs.readFileSync(path.join(here, f), 'utf8');
const wait = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await f()) return true; } catch {} await sleep(150); } return false; };
const ROLES = ['seer,witch,hunter,idiot,villager,villager,villager,villager,wolf,wolf,wolf,wolf'];
const rect = s => `(()=>{const e=${s};e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`;

await part('静态检查', async () => {
  const app = fs.readFileSync(path.join(APP, 'app.js'), 'utf8'), sw = fs.readFileSync(path.join(APP, 'sw.js'), 'utf8');
  const a = app.match(/const VER='(v\d+)'/)?.[1], b = sw.match(/werewolf-judge-(v\d+)/)?.[1];
  ok('app.js 与 sw.js 版本号一致', a && a === b, [a, b]);
  const imgs = fs.readdirSync(path.join(APP, 'img')).filter(f => f.endsWith('.png')).map(f => f.replace('.png', '')), list = Object.keys(files()).filter(f => /^\.\/img\/[^/]+\.png$/.test(f)).map(f => f.slice(6, -4));
  ok('文件指纹是最新的（改了 app/ 要运行 node tests/stamp.mjs）', current() === block()); ok('index.html 里 app.js 的指纹是最新的', scriptOk());
  ok('角色图三套总量不超过 7.5MB', imgs.reduce((a, k) => a + fs.statSync(path.join(APP, 'img', k + '.png')).size + fs.statSync(path.join(APP, 'img', 'summer', k + '.png')).size + fs.statSync(path.join(APP, 'img', 'motor', k + '.png')).size, 0) < 7.5e6);
  ok('离线清单包含全部角色图', imgs.length >= 31 && imgs.every(k => list.includes(k)) && list.length === imgs.length, imgs.filter(k => !list.includes(k)));
  ok('应用不含联机房间代码', !/firebase|EventSource|联机|roomDealt|lrs-room|lrs-player/i.test(app + fs.readFileSync(path.join(APP, 'index.html'), 'utf8')));
  JSON.parse(fs.readFileSync(path.join(APP, 'manifest.webmanifest'), 'utf8')); ok('manifest 可解析', true);
});

const srv = await serve(), B = await browser(); const {ev, size, reload, cdp} = B;
await size(375, 812); await B.go(srv.url, 3500); await ev("localStorage.setItem('lrs-tally','1');tallyOn=true"); // 测试走逐人记票
await part('首页选板子', async () => {
  ok('首次打开是选板子', await ev("home&&document.querySelectorAll('.home .bd').length===Object.keys(BOARDS).length&&!document.querySelector('.seat')&&!document.querySelector('.stats')"));
  ok('首页不用大字', !await ev("document.documentElement.classList.contains('dim')"));
  for (const [w, h] of [[320, 568], [375, 812], [768, 1024], [1280, 800], [1920, 1080]]) { await size(w, h); await sleep(120); ok('首页宽度 ' + w, await ev("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.home button')].every(b=>b.hidden||b.scrollWidth<=b.clientWidth+1&&b.offsetHeight>=44)")); }
  await size(375, 812); const tapB = async n => { const [x, y] = await ev(rect(`[...document.querySelectorAll('.home .bd')].find(b=>b.firstChild.textContent==='${n}')`)); await B.mouse('mousePressed', x, y); await B.mouse('mouseReleased', x, y); await sleep(200); };
  await ev("openNames();document.querySelectorAll('.nms input')[0].value='小明';saveNames()"); ok('首页录名字后仍在首页', await ev("home&&document.querySelector('.home').textContent.includes('已录 1/12')"));
  await tapB('机械狼通灵师'); ok('点板子进入第 1 夜', await ev("!home&&S.board==='mech'&&S.day===1&&S.night&&S.names[0]==='小明'&&document.querySelectorAll('.seat').length===12"));
  await reload(); ok('没录东西再打开仍是首页', await ev('home')); await tapB('狼王守卫'); await ev('advAt=-1e4'); await ev("document.querySelector('.wf .pri').click()"); await reload(); ok('走过一步再打开留在对局', await ev("!home&&S.board==='wkguard'&&S.n.step===1")); await ev('newGame()'); await ev("startGame('std')"); await ev("setRole(0,'seer')"); await reload(); ok('有进行中的对局直接回对局', await ev("!home&&S.board==='std'&&S.seats[0].role==='seer'"));
  await ev("openMenu();newGame();close_()"); ok('换板子取消不影响对局', await ev("!home&&S.seats[0].role==='seer'")); await ev("startGame('mech');doUndo()"); ok('撤销换板子回到对局', await ev("!home&&S.board==='std'&&S.seats[0].role==='seer'"));
  await ev("S.names=Array(12).fill('');startGame('hybrid');close_()");
});
await part('安装与缓存', async () => {
  ok('SW 已启用', await ev("Promise.race([navigator.serviceWorker.ready.then(r=>r.active.state),new Promise(r=>setTimeout(()=>r('timeout'),5000))])") === 'activated');
  const NL = Object.keys(files()).filter(f => !/^\.\/img\/(summer|motor)\//.test(f)).length; ok('缓存全部文件（夏日派对、Motor 图选了才下载）', (await ev("caches.keys().then(async k=>(await (await caches.open(k[0])).keys()).length)")) === NL + 1); ok('断网要用的图都在缓存清单里', Object.keys(files()).filter(f => f.endsWith('.webp')).length === 56 && Object.keys(files()).filter(f => f.endsWith('.png')).length === 3 + 3 * fs.readdirSync(path.join(APP, 'img')).filter(f => f.endsWith('.png')).length);
  const e = (await cdp('Page.getInstallabilityErrors')).result?.installabilityErrors; ok('可安装', e && e.length === 0, e);
});
await part('12 板模拟与场景', async () => {
  // 12 个板子分三份，加上场景一份，各开一个浏览器同时跑；项数和整个跑一遍相同
  const all = [...src('sim.js').match(/const FLOW=\{[\s\S]*?\n\s*const /)[0].matchAll(/(?:\{|\],\s*)(\w+):\[/g)].map(m => m[1]);
  const rs = await Promise.all([0, 1, 2, 3].map(async i => { const b = await browser(); try { await b.size(375, 812); await b.go(srv.url, 1500); await b.ev('(async()=>{for(let i=0;i<100&&!(typeof booted!=="undefined"&&booted&&document.querySelector("#app header"));i++)await new Promise(r=>setTimeout(r,100))})()');
    await b.ev('window.__sim=' + JSON.stringify(i < 3 ? all.filter((_, j) => j % 3 === i) : [])); const x = JSON.parse(await b.ev(src('sim.js'))); x.fails.push(...b.errs.map(e => '脚本错误 ' + e)); return x; } finally { await b.close(); } }));
  const r = {pass: rs.reduce((a, x) => a + (x.pass || 0), 0), fails: rs.flatMap(x => x.fails), out: Object.assign({}, ...rs.map(x => x.out))}; pass += r.pass; r.fails.forEach(f => ok(f, false));
  for (const [k, v] of Object.entries(r.out)) if (k !== '_w') ok('模拟 ' + k + ' ' + v, / nights ok$/.test(v));
  ok('12 个板子都跑到', Object.keys(r.out).filter(k => k !== '_w').length === 12); ok('场景数不少于 200', r.pass >= 200, r.pass);
});
await reload();
await part('西游杀', async () => { const r = JSON.parse(await ev(src('xiyou.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('西游杀整局数 ' + r.out.games, r.out.games >= 100, r.out); ok('西游杀覆盖觉醒、击杀、记票', r.out.awake > 0 && r.out.kills > 0 && r.out.votes > 0, r.out); });
await part('防流局', async () => { const r = JSON.parse(await ev(src('flow.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('防流局用例数', r.pass >= 25, r.pass); });
await part('白天折叠界面', async () => { const r = JSON.parse(await ev(src('fold.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('折叠界面天数 ' + r.days, r.days >= 80, r.days); });
await part('世界杯', async () => { const r = JSON.parse(await ev(src('worldcup.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('世界杯用例数', r.pass >= 40, r.pass); });
await part('v127 新板子和新角色', async () => { const r = JSON.parse(await ev(src('newboards.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('新板子用例数', r.pass >= 225, r.pass); });
await part('复仇者联盟', async () => { const r = JSON.parse(await ev(src('avengers.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('复仇者联盟用例数', r.pass >= 50, r.pass); });
await part('备份、语音、西游面板', async () => { const r = JSON.parse(await ev(src('extra.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('备份等用例数', r.pass >= 35, r.pass); });
await reload();
// 耗时的随机测试：板子分成几份，各开一个独立浏览器同时跑，再合并结果；每个板子的局数和检查项不变
const split = async (file, n = 4) => {
  const all = JSON.parse(await ev('JSON.stringify(Object.keys(BOARDS))'));
  const rs = await Promise.all(Array.from({length: n}, async (_, i) => {
    const boards = all.filter((_, j) => j % n === i), b = await browser();
    try { await b.size(375, 812); await b.go(srv.url, 3500); await b.ev("localStorage.setItem('lrs-tally','1');tallyOn=true;window.__boards=" + JSON.stringify(boards)); const r = JSON.parse(await b.ev(src(file))); return {r, boards, errs: b.errs}; } finally { await b.close(); }
  }));
  ok(file + ' 每个板子都跑到', rs.flatMap(x => x.boards).length === all.length); ok(file + ' 无脚本错误', !rs.some(x => x.errs.length), rs.flatMap(x => x.errs));
  return rs.map(x => x.r);
};
await part('朗读不泄露信息', async () => { const rs = await split('tts.js'), ids = rs.reduce((a, r) => a + r.out.ids, 0); rs.forEach(r => { pass += r.pass; r.fails.forEach(f => ok(f, false)); }); ok('朗读检查步骤数 ' + ids, ids >= 300, ids); });
await reload(); await part('录入顺序专项（先点目标后录身份）', async () => { const r = JSON.parse(await ev(src('order.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('检查步骤数 ' + r.out.steps, r.out.steps >= 300 && r.out.locked >= 100 && r.out.refused >= 20, r.out); });
await reload(); await part('大字模式、语音帮助、新手引导', async () => {
  const r = JSON.parse(await ev(`(()=>{const o={};startGame('std');openVoice();const t=document.querySelector('#sheet').textContent;o.rate=/播报语速(慢|正常|较快|快)/.test(t);o.stat=/试听语音(中文语音：|未找到中文语音|语音还在加载|此浏览器不支持)/.test(t);
   voiceHelp();o.help=document.querySelector('#sheet').textContent.includes('Windows');close_();
   bigOn=false;localStorage.setItem('lrs-big','0');document.documentElement.classList.remove('big');togBig();close_();o.big=document.documentElement.classList.contains('big');o.saved=localStorage.getItem('lrs-big')==='1';return JSON.stringify(o)})()`));
  ok('语速显示名称', r.rate, r); ok('设置里显示中文语音状态', r.stat, r); ok('没有声音怎么办：列出添加方法', r.help, r); ok('大字模式开启并保存', r.big && r.saved, r);
  for (const [w, h] of [[320, 568], [375, 812], [768, 1024]]) { await size(w, h); await sleep(150); ok('大字模式不横向溢出 ' + w, await ev('document.documentElement.scrollWidth<=innerWidth+1')); }
  await size(375, 812); await ev('togBig();close_()'); ok('大字模式关闭', !await ev("document.documentElement.classList.contains('big')"));
  const G = "!!document.getElementById('guide')", put = (b, k) => ev(`close_();document.getElementById('guide')?.remove();guideSave('0');startGame('${b}');close_();S.n.step=stepsOf().indexOf('${k}');render()`);
  await put('std', 'close'); await sleep(600); ok('天黑一步不显示引导', !await ev(G));
  await put('xiyou', 'ids'); await sleep(600); ok('只录身份的一步不显示引导', !await ev(G)); await put('hybrid', 'hybrid'); await sleep(600); ok('混血儿不算神职、狼职', !await ev(G));
  await put('std', 'wolf'); await sleep(600); ok('首个发动技能的狼人处显示引导', await ev(G + "&&document.querySelector('#guide .gc').textContent.includes('轮到狼人发动技能')"));
  const hit = await ev("(()=>{const e=guideAt().getBoundingClientRect(),x=e.left+e.width/2,y=e.top+e.height/2,h=document.elementFromPoint(x,y),o=document.elementFromPoint(5,innerHeight-30);return [x,y,h.className,!!o.closest('#guide')||o.tagName]})()"); ok('圈住的就是真按钮的位置', hit[2] === 'gt', hit);
  await B.mouse('mousePressed', hit[0], hit[1]); await B.mouse('mouseReleased', hit[0], hit[1]); await sleep(200);
  ok('点 1 次就完成并打开录入', await ev("!document.getElementById('guide')&&localStorage.getItem('lrs-guide')==='n'&&$('#bg').classList.contains('show')&&!!document.querySelector('#sheet .pk')"));
  await ev("close_();startGame('wkguard');close_();S.n.step=1;render()"); await sleep(600); ok('首夜引导过就不再出现', !await ev(G));
  await ev("close_();S.seats.forEach((s,i)=>s.role=s.role||'villager');S.night=false;S.d=null;render()"); await sleep(600); ok('首个白天再引导一次：上警', await ev(G + "&&document.querySelector('#guide .gc').textContent.includes('先竞选警长')&&guideAt().getAttribute('onclick')==='pickPolice()'"));
  await ev("document.querySelector('#guide .gt').click()"); ok('白天点 1 次就全部完成', await ev("!document.getElementById('guide')&&localStorage.getItem('lrs-guide')==='1'&&!!document.querySelector('#sheet .pk')"));
  await ev("close_();guideSave('0');S.night=true;S.day=2;S.n.step=stepsOf().indexOf('wolf');render()"); await sleep(600); const n2 = await ev(G); await ev("S.night=false;render()"); await sleep(600); ok('第二夜、第二天不出现', !n2 && !await ev(G));
  await ev("guideSave('1');startGame('wkguard');close_();S.n.step=1;render()"); await sleep(600); ok('第二次开局不再显示引导', !await ev(G));
  await ev("openSettings();[...document.querySelectorAll('#sheet button')].find(b=>b.textContent.includes('重看新手引导')).click()"); ok('重看：当前就是技能步骤时马上显示', await ev(G + "&&document.querySelector('#guide .gc').textContent.includes('轮到守卫发动技能')"));
  await ev("document.querySelector('#guide .gb .btn').click()"); ok('可以跳过', !await ev(G) && await ev("guideDone&&!$('#bg').classList.contains('show')"));
  await ev("S.n.step=0;render();guideAgain()"); await sleep(500); const w0 = await ev(G); await ev("S.n.step=1;render()"); await sleep(600); ok('重看：不在技能步骤时，走到再显示', !w0 && await ev(G)); await ev('guideEnd()');
  const miss = JSON.parse(await ev("(()=>{const o=[];for(const k in BOARDS){startGame(k);close_();if(!stepsOf().some((x,i)=>{S.n.step=i;render();return !!guideAt()}))o.push(k);S.night=false;S.seats.forEach(s=>s.role=s.role||'villager');render();if(!BD().noSh&&!guideAt())o.push(k+' 白天')}startGame('std');close_();return JSON.stringify(o)})()")); ok('56 个板子首夜、首个白天都会引导到', !miss.length, miss);
});
await part('离线下载失败会重试', async () => {
  const no = {}, bad = f => { const k = f.replace(/\\/g, '/').match(/(icon-512|summer\/butterfly)\.png$/)?.[1]; if (!k) return; no[k] = (no[k] || 0) + 1; return no[k] < 3 ? 503 : undefined; }; // 这两个文件头两次都失败
  const s2 = await serve(bad), b = await browser(); try { await b.size(375, 812); await b.go(s2.url, 1500);
    const st = async () => JSON.parse(await b.ev("(async()=>{const g=await navigator.serviceWorker.getRegistration();let n=0,m=false;for(const x of await caches.keys()){const c=await caches.open(x);n+=(await c.keys()).filter(r=>r.url.includes('/img/summer/')).length;m=m||!!await c.match('./__files')}return JSON.stringify({a:!!(g&&g.active),m,n})})()"));
    ok('安装时有文件失败两次，离线缓存仍装好', await wait(async () => { const x = await st(); return x.a && x.m; }, 15000) && no['icon-512'] >= 3, [no, await st()]);
    await b.ev("startGame('std');close_();setArt('summer')"); const need = Object.keys(files()).filter(f => f.startsWith('./img/summer/')).length;
    ok('夏日图有一张失败两次，整套仍存齐', await wait(async () => (await st()).n === need, 15000) && no['summer/butterfly'] >= 3, [no, await st()]);
  } finally { await b.close(); await s2.stop(); } });
await reload(); await part('角色画风：经典 / 夏日派对 / Motor', async () => {
  const cl = fs.readdirSync(path.join(APP, 'img')).filter(f => f.endsWith('.png')).sort(), su = fs.readdirSync(path.join(APP, 'img', 'summer')).sort();
  ok('夏日派对图与经典图一一对应', JSON.stringify(cl) === JSON.stringify(su), cl.filter(f => !su.includes(f)));
  const mo = fs.readdirSync(path.join(APP, 'img', 'motor')).sort(), nIn = d => ev(`caches.keys().then(async k=>(await (await caches.open(k[0])).keys()).filter(r=>r.url.includes('/img/${d}/')).length)`); ok('Motor 图与经典图一一对应', JSON.stringify(cl) === JSON.stringify(mo), cl.filter(f => !mo.includes(f)));
  ok('默认经典画风', await ev("(()=>{localStorage.removeItem('lrs-art');artSkin='classic';render();openSettings();const t=[...document.querySelectorAll('#sheet .sl button')].find(b=>b.textContent.startsWith('角色画风')).textContent;close_();return t.includes('经典')&&!document.querySelector('header select');})()"));
  await ev("(()=>{startGame('std');S.seats[0].role='seer';home=true;render();openSettings();[...document.querySelectorAll('#sheet .sl button')].find(b=>b.textContent.startsWith('角色画风')).click();close_();home=false;render();})()"); ok('对局中顶栏只有一行，画风主题在设置里', await ev("(()=>{const h=document.querySelector('header');const a=!h.querySelector('select')&&h.getBoundingClientRect().height<70;openSettings();const t=document.querySelector('#sheet').textContent;close_();return a&&t.includes('角色画风')&&t.includes('主题');})()"));
  ok('选了夏日派对就整套存进离线缓存', await wait(async () => (await ev("caches.keys().then(async k=>(await (await caches.open(k[0])).keys()).filter(r=>r.url.includes('/img/summer/')).length)")) === Object.keys(files()).filter(f => f.startsWith('./img/summer/')).length, 15000), await ev("(async()=>{const g=await navigator.serviceWorker.getRegistration(),o={active:!!(g&&g.active)};for(const k of await caches.keys())o[k]=(await (await caches.open(k)).keys()).length;return JSON.stringify(o)})()")); ok('切到夏日派对：座位用夏日图并保存', await ev("localStorage.getItem('lrs-art')==='summer'&&document.querySelector('.seat img').getAttribute('src')==='img/summer/seer.png'"));
  await reload(); await ev('home=true;render()'); ok('刷新后保持夏日派对', await ev("artSkin==='summer'"));
  ok('夏日图能加载', await ev("new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth===320);i.onerror=()=>r(false);i.src='img/summer/wolf.png';})"));
  const tapArt = () => ev("(()=>{home=false;S.seats[0].role='seer';openSettings();const q=()=>[...document.querySelectorAll('#sheet .sl button')].find(b=>b.textContent.startsWith('角色画风'));q().click();const t=q().textContent;close_();render();return t})()");
  ok('没选 Motor 时不下载 Motor 图', await nIn('motor') === 0); ok('再点一次换成 Motor，设置里写明', (await tapArt()).includes('Motor')); ok('座位用 Motor 图并保存', await ev("localStorage.getItem('lrs-art')==='motor'&&document.querySelector('.seat img').getAttribute('src')==='img/motor/seer.png'"));
  ok('选了 Motor 就整套存进离线缓存', await wait(async () => await nIn('motor') === mo.length, 15000), await nIn('motor')); await reload(); ok('刷新后保持 Motor', await ev("artSkin==='motor'")); ok('Motor 图缩小时平滑，经典保持像素', await ev("(()=>{home=false;S.seats[0].role='seer';render();const q=()=>getComputedStyle(document.querySelector('.seat img')).imageRendering,m=q();setArt('classic');S.seats[0].role='seer';render();const c=q();setArt('motor');return m==='auto'&&c==='pixelated'})()")); ok('Motor 之后回到经典', (await tapArt()).includes('经典'));
  await ev("home=false;S.seats[0].role='seer';setArt('坏值')"); ok('认不得的画风当经典', await ev("artSkin==='classic'"));
  await ev("home=false;S.seats[0].role='seer';setArt('classic')"); ok('切回经典', await ev("localStorage.getItem('lrs-art')==='classic'&&document.querySelector('.seat img').getAttribute('src')==='img/seer.png'"));
  await ev("startGame('hybrid')");
});
await reload(); await part('蓝白主题（默认）与切换', async () => {
  ok('默认蓝白主题', await ev("localStorage.removeItem('lrs-theme');theme='blue';paintTheme();render();document.documentElement.classList.contains('blue')&&getComputedStyle(document.body).backgroundColor==='rgb(234, 241, 251)'"));
  await ev('home=true;render()'); ok('设置里能看到主题，首页顶栏只剩菜单', await ev("(()=>{openSettings();const t=[...document.querySelectorAll('#sheet .sl button')].find(b=>b.textContent.startsWith('主题')).textContent;close_();const h=document.querySelector('header');return t.includes('蓝白')&&!h.querySelector('select')&&h.getBoundingClientRect().height<80;})()"));
  await ev("(()=>{openSettings();[...document.querySelectorAll('#sheet .sl button')].find(b=>b.textContent.startsWith('主题')).click();[...document.querySelectorAll('#sheet .sl button')].find(b=>b.textContent.startsWith('主题')).click();close_();})()"); ok('切到经典并保存', await ev("!document.documentElement.classList.contains('blue')&&localStorage.getItem('lrs-theme')==='classic'"));
  await ev("setTheme('green')"); await reload(); await ev('home=true;render()'); ok('绿白主题刷新后保持', await ev("document.documentElement.classList.contains('green')&&!document.documentElement.classList.contains('blue')&&getComputedStyle(document.body).backgroundColor==='rgb(233, 245, 238)'&&document.querySelector('meta[name=theme-color]').content==='#e9f5ee'"));
  ok('设置里轮换三个主题', await ev("(()=>{const a=[];for(let i=0;i<3;i++){togTheme();a.push(theme);}return a.join()==='classic,blue,green';})()")); await ev("setTheme('classic')");
  await reload(); ok('刷新后保持经典', await ev("!document.documentElement.classList.contains('blue')"));
  await ev("setTheme('blue')"); ok('切回蓝白', await ev("document.documentElement.classList.contains('blue')&&localStorage.getItem('lrs-theme')==='blue'"));
});
await reload(); await part('神技率：天亮结算记录神职技能', async () => {
  const r = JSON.parse(await ev(`(()=>{const o={},go=(b,roles,f)=>{startGame(b);roles.split(',').forEach((k,i)=>S.seats[i].role=k);S.names=['甲','乙','丙','丁','','','','','','','',''];f(S.n);confirmDawn();return S.jk;};
   o.witch=go('std','witch,hunter,seer,idiot,villager,villager,villager,villager,wolf,wolf,wolf,wolf',n=>{n.knife=5;n.poison=9;});
   o.save=go('std','witch,hunter,seer,idiot,villager,villager,villager,villager,wolf,wolf,wolf,wolf',n=>{n.knife=5;n.anti=true;});
   o.guard=go('wkguard','guard,witch,hunter,seer,villager,villager,villager,villager,wolf,wolf,wolf,wolfking',n=>{n.knife=5;n.guard=5;});
   o.miss=go('wkguard','guard,witch,hunter,seer,villager,villager,villager,villager,wolf,wolf,wolf,wolfking',n=>{n.knife=5;n.guard=6;});
   S.day=2;S.night=false;S.win={side:'good',why:'x'};S.log.push({t:'第2天',x:'投票放逐：9号·狼人'});archive();
   const t=statsOf(loadHist().filter(g=>g.id===S.id));o.p=t.P['甲'];startGame('std');return JSON.stringify(o)})()`));
  ok('女巫毒死狼人记为杀', r.witch.length === 1 && r.witch[0].k === 'witch' && r.witch[0].t === 9 && r.witch[0].e === 'kill', r.witch);
  ok('女巫解药救人记为保', r.save[0] && r.save[0].e === 'save' && r.save[0].t === 5, r.save);
  ok('守卫守中狼刀记为保', r.guard[0] && r.guard[0].k === 'guard' && r.guard[0].e === 'save', r.guard);
  ok('守卫没守中记为用过', r.miss[0] && r.miss[0].e === 'use', r.miss);
  ok('历史对局带神技记录并计入神技率', r.p && r.p.jn === 1 && r.p.jg === 0, r.p);
});
await reload(); await part('首夜先录身份、天亮前核对', async () => {
  const r = JSON.parse(await ev(`(()=>{const o={},set=(k,n)=>{pickOne(k);window._pk.o.done(n);close_();};
   startGame('std');const st=stepsOf();S.n.step=st.indexOf('witch');render();
   o.lockNote=!!document.querySelector('.wiz .idfirst');o.poisonLocked=[...document.querySelectorAll('.wiz .row button')].filter(b=>/pickT/.test(b.getAttribute('onclick'))).every(b=>b.disabled);
   set('witch',6);S.n.step=st.indexOf('witch');render();o.unlocked=!document.querySelector('.wiz .idfirst')&&[...document.querySelectorAll('.wiz .row button')].some(b=>/pickT/.test(b.getAttribute('onclick'))&&!b.disabled);
   [1,2,3].forEach(n=>seat(n).role='wolf');save();S.n.knife=5;set('seer',4);S.n.check=1;S.n.step=st.indexOf('dawn');render();
   const before=JSON.stringify(S);render();o.pure=JSON.stringify(S)===before;
   const t=[...document.querySelectorAll('.wiz .chk')].map(e=>e.textContent).join('|');o.review=/狼刀：?5号/.test(t)&&/预言家查验：?1号/.test(t);
   o.idBad=[...document.querySelectorAll('.wiz .chk li.bad')].map(e=>e.textContent);o.miss=document.querySelectorAll('.seat.miss').length;
   S.n.step=st.indexOf('wolf');render();o.wolfNoLock=!document.querySelector('.wiz .idfirst');
   startGame('std');return JSON.stringify(o)})()`));
  ok('未录女巫：显示先录身份提示', r.lockNote, r); ok('未录女巫：毒药按钮锁住', r.poisonLocked, r); ok('录好女巫后解锁', r.unlocked, r);
  ok('天亮预览不改动对局', r.pure, r); ok('今夜录入列出刀口和查验', r.review, r);
  ok('身份核对标出缺少的身份', r.idBad.some(x => x.includes('狼人') && x.includes('3/4')) && r.idBad.some(x => x.includes('猎人')), r);
  ok('未录身份的座位标红框', r.miss === 7, r); ok('狼人步骤不锁刀口', r.wolfNoLock, r);
});
await reload(); await part('身份不能选自己当晚的目标（预言家、通灵师除外）', async () => {
  const r = JSON.parse(await ev(`(()=>{const can=n=>window._pk.o.ok(seat(n)),out={};
   startGame('std');S.n.step=stepsOf().indexOf('seer');render();upd(()=>S.n.check=5);pickOne('seer');out.seer=can(5);out.other=can(6);close_();upd(()=>seat(5).role='seer');window._pk=null;pickT('check');out.selfT=!!window._pk&&window._pk.o.ok(seat(5));close_();out.kept=S.n.check===5;
   startGame('bros');upd(()=>S.n.trade={n:7,skill:'gun'});pickOne('merchant');out.merchant=can(7);close_();
   startGame('worldcup');upd(()=>S.n.vc=[2,3]);pickOne('var');out.var=can(3);close_();
   startGame('std');return JSON.stringify(out)})()`));
  ok('预言家查验 5 号后仍可录成 5 号（可以查验自己）', r.seer === true, r); ok('其他号码仍可录', r.other === true, r);
  ok('预言家查验目标里可以选自己', r.selfT === true, r); ok('预言家查验自己不会被清掉', r.kept === true, r);
  ok('商人不能录成交易对象', r.merchant === false, r); ok('VAR 不能录成被看的人', r.var === false, r);
});
await reload();
await part('觉醒石像鬼', async () => { const r = JSON.parse(await ev(src('agarg.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('觉醒石像鬼用例数', r.pass >= 41, r.pass); });
await part('假面舞会', async () => { const r = JSON.parse(await ev(src('masq.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('假面舞会用例数', r.pass >= 40, r.pass); });

await part('新角色边角规则、名字模板', async () => { const r = JSON.parse(await ev(src('newroles.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('新角色用例数', r.pass >= 22, r.pass); });
await part('录入顺序穷举', async () => { const r = JSON.parse(await ev(src('entry.js'))); ok('先点目标后录身份：不留不合规则的目标', !Object.keys(r.bad).length, r.bad); ok('穷举组合数 ' + r.n, r.n >= 1400, r.n); });
await part('长期成绩', async () => { const r = JSON.parse(await ev(src('longstats.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('长期成绩用例数', r.pass >= 18, r.pass); }); await reload();
await part('发言顺序、速查、统计、长图', async () => { const r = JSON.parse(await ev(src('more.js'))); pass += r.pass; r.fails.forEach(f => ok(f, false)); ok('新功能用例数', r.pass >= 45, r.pass); });
await reload();
await part('专项探测', async () => { const r = JSON.parse(await ev(src('probe.js'))); r.forEach(x => ok(x, x.startsWith('PASS'))); ok('探测数', r.length >= 16, r.length); });
await reload();
await part('随机乱点', async () => { const rs = await split('monkey.js'), n = rs.reduce((a, r) => a + r.clicks, 0); rs.forEach(r => ok('乱点不变量', !Object.keys(r.bad).length, r.bad)); ok('乱点次数 ' + n, n > 20000, n); });
await ev("['lrs-timer','lrs-dim','lrs-wake'].forEach(k=>localStorage.removeItem(k))"); await reload(); // 乱点会改设置

await part('防连点', async () => {
  const r = await ev("(()=>{startGame('std');const o=Date.now;const k=ADV;ADV=350;const nx=()=>[...document.querySelectorAll('.wf .pri')][0].click();advAt=0;nx();const a=S.n.step;nx();const b=S.n.step;const t=o();Date.now=()=>t-60000;const s=performance.now();while(performance.now()-s<400);S.n.knife=0;'wolf,wolf,wolf,wolf,villager,villager,villager,villager,seer,witch,hunter,idiot'.split(',').forEach((x,i)=>S.seats[i].role=x);settle();nx();const c=S.n.step;Date.now=o;ADV=k;return [a,b,c]})()");
  ok('连点只算一次、系统时间回拨不卡按钮', r.join() === '1,1,2', r);
});
await part('发言计时', async () => { await ev('dayAll=false');
  await ev(`(()=>{startGame('std');'${ROLES[0]}'.split(',').forEach((k,i)=>S.seats[i].role=k);S.n.knife=0;settle()})()`); ok('夜里没有计时器', !await ev("!!document.querySelector('#tm0')"));
  await ev('confirmDawn();close_()'); ok('默认玩家 1:30，只显示一个', await ev("document.querySelectorAll('.tm').length===1&&document.querySelector('#tm1 b').textContent==='1:30'")); await ev('tmSet(0)'); const v = () => ev("document.querySelector('#tm0 b').textContent"), tap = async t => { const [x, y] = await ev(rect(`[...document.querySelectorAll('#tm0 button')].find(b=>b.textContent==='${t}')`)); await B.mouse('mousePressed', x, y); await B.mouse('mouseReleased', x, y); await sleep(150); };
  ok('默认 2 分钟', await v() === '2:00'); ok('时长固定，不能换', await ev("![...document.querySelectorAll('.tm button')].some(b=>/秒$/.test(b.textContent))&&document.querySelector('#tm0 .on').textContent.includes('警长')"));
  await tap('开始'); await sleep(2100); const a = await v(); ok('在走', /^1:5[678]$/.test(a), a); await ev('render()'); ok('重绘不重置', /^1:5[5678]$/.test(await v()));
  await reload(); const b = await v(); await sleep(1300); ok('刷新后继续走', await v() < b, [b, await v()]);
  await tap('暂停'); ok('刷新后暂停仍停在警长计时', await ev("!!document.querySelector('#tm0')")); const c = await v(); await sleep(1300); ok('暂停不动', await v() === c, [c, await v()]); await tap('开始'); await sleep(2300); ok('继续', await v() < c); await tap('重置'); ok('重置', await v() === '2:00');
  await ev("window._vib=0;navigator.vibrate=x=>{window._vib=1;return true};tms[0].left=11500;tmDraw();void 0"); await tap('开始'); await sleep(2200); ok('最后 30 秒数字变红', await ev("document.querySelector('#tm0').classList.contains('low')")); ok('变红用的是红色', await ev("(()=>{const d=document.createElement('i');d.style.color='var(--wolf)';document.body.append(d);const c=getComputedStyle(d).color;d.remove();return getComputedStyle(document.querySelector('#tm0 b')).color===c})()")); await ev('tms[0].end=Date.now()+400;void 0'); await sleep(1000);
  ok('到点提示', await v() === '时间到' && await ev("document.querySelector('#tm0').classList.contains('over')&&window._vib===1"));
  await tap('重新计时'); ok('没有下一位时可重新计时', /^(2:00|1:59)$/.test(await v())); await ev("doExile(0);nextNight()"); ok('天黑停止并重置', await ev("tms.every(t=>!t.end&&t.left===t.dur*1e3)&&tms[0].dur===120"));
  // 第二个计时器
  await ev(`(()=>{startGame('std');'${ROLES[0]}'.split(',').forEach((k,i)=>S.seats[i].role=k);S.n.knife=0;settle();confirmDawn();close_()})()`);
  const v1 = () => ev("document.querySelector('#tm1 b').textContent"), tap1 = async t => { const [x, y] = await ev(rect(`[...document.querySelectorAll('#tm1 button')].find(b=>b.textContent==='${t}')`)); await B.mouse('mousePressed', x, y); await B.mouse('mouseReleased', x, y); await sleep(150); };
  await ev('tmSet(0)'); await tap('开始'); await sleep(1300); await ev("[...document.querySelectorAll('.tms button')][0].click()"); const p0 = await ev('tmLeft(tms[0])');
  ok('换到玩家计时会暂停警长计时', p0 < 119e3 && await ev("!tms[0].end&&!tms[1].end&&document.querySelectorAll('.tm').length===1") && await v1() === '1:30');
  await tap1('开始'); await sleep(1300); ok('玩家计时在走，警长不动', /^1:2[789]$/.test(await v1()) && await ev('tmLeft(tms[0])') === p0);
  await reload(); await ev("home=false;render()"); const q1 = await v1(); await sleep(1300); ok('刷新后继续走，另一个不动', await v1() < q1 && await ev('tmLeft(tms[0])') === p0, [q1, await v1()]);
  await ev("window._vib=0;navigator.vibrate=x=>{window._vib=1;return true};tms[1].end=Date.now()+400;void 0"); await sleep(1000); ok('玩家计时到点提示', await v1() === '时间到' && await ev("window._vib===1&&document.querySelector('#tm1').classList.contains('over')"));
  await tap1('重新计时'); ok('玩家计时可重新计时', /^1:(30|29)$/.test(await v1())); await tap1('重置'); ok('重置只重置自己', await v1() === '1:30' && await ev('tmLeft(tms[0])') === p0 && await ev('!tms[1].end'));
  ok('按钮只留重置和开始', await ev("[...document.querySelectorAll('.tm .tb button')].map(b=>b.textContent).join()==='重置,开始'"));
  await ev("tms[1].dur=90;tmReset();localStorage.setItem('lrs-timer',JSON.stringify({dur:180,left:100000,end:0}))"); await reload(); ok('v24 旧存档', await ev('Math.round(tmLeft(tms[0])/1e3)===100&&Math.round(tmLeft(tms[1])/1e3)===90'));
  await ev("localStorage.setItem('lrs-timer','bad')"); await reload(); ok('坏存档不崩', await ev("tms[0].dur===120&&tms[1].dur===90&&!!document.querySelector('#app header')"));
});
await part('座位卡片比例、白天黑夜图标', async () => {
  const b2 = await browser(); const bad = [];
  try { for (const [w, h] of [[768, 1024], [820, 1180], [970, 1241], [1024, 1366], [1024, 768], [1100, 620], [1440, 900], [1920, 1080]]) { await b2.size(w, h); await b2.go(srv.url, 1200);
    for (const k of ['std', 'std9']) { const r = JSON.parse(await b2.ev(`close_();startGame('${k}');close_();JSON.stringify((()=>{const q=[...document.querySelectorAll('.seat')].map(e=>e.getBoundingClientRect()),f=document.querySelector('.seatsec').getBoundingClientRect();return {r:Math.max(...q.map(x=>x.height/x.width)),over:q.some(x=>x.bottom>f.bottom+1||x.right>f.right+1),x:document.documentElement.scrollWidth>innerWidth}})())`)); if (r.r > 1.65 || r.over || r.x) bad.push([w, h, k, r]); } }
    ok('各种窗口大小座位卡片都不拉长、不超出', !bad.length, JSON.stringify(bad));
    const sky = () => b2.ev("[...document.querySelectorAll('.wh .sky')].map(e=>e.querySelector('circle')?'日':'月').join()");
    ok('夜里标题旁是月亮', await sky() === '月', await sky()); await b2.ev("S.night=false;render()"); ok('白天标题旁是太阳', await sky() === '日', await sky()); ok('无错误', !b2.errs.length, b2.errs);
  } finally { await b2.close(); }
});
await part('选择板子的高亮', async () => {
  const b3 = await browser(); try { await b3.size(1100, 900); await b3.go(srv.url, 1500); const bad = [];
    for (const th of ['blue', 'green', 'classic']) for (const where of ['首页', '弹窗']) { await b3.ev(`close_();setTheme('${th}');startGame('hybrid');close_();` + (where === '首页' ? 'home=true;render();scrollTo(0,0)' : 'newGame()')); await sleep(200);
      for (const i of [0, 1, 4]) { const p = JSON.parse(await b3.ev(`(()=>{const r=[...document.querySelectorAll('${where === '首页' ? '.home' : '#sheet'} .bds .bd')][${i}];r.scrollIntoView({block:'center'});const q=r.getBoundingClientRect();return JSON.stringify([q.left+q.width/2,q.top+q.height/2])})()`)); await b3.mouse('mouseMoved', p[0], p[1]); await sleep(200);
        const r = JSON.parse(await b3.ev(`(()=>{const e=[...document.querySelectorAll('${where === '首页' ? '.home' : '#sheet'} .bds .bd')][${i}],c=getComputedStyle(e);return JSON.stringify({h:e.matches(':hover'),bg:/img\\/bd\\//.test(c.backgroundImage)})})()`)); if (!r.h || !r.bg) bad.push([th, where, i, r]); }
      const n = await b3.ev("document.querySelectorAll('" + (where === '首页' ? '.home' : '#sheet') + " .bd .cu').length"), w = where === '首页' ? 0 : 1; if (n !== w) bad.push([th, where, '角标', n]); await b3.mouse('mouseMoved', 1, 1); }
    ok('鼠标指着时背景图还在，弹窗里只有当前板子有角标', !bad.length, JSON.stringify(bad));
  } finally { await b3.close(); }
});
await part('夜间口令大字', async () => {
  await ev("startGame('std')"); const dim = () => ev("document.documentElement.classList.contains('dim')");
  ok('夜里口令大字、画面不变暗', await dim() && await ev("getComputedStyle(document.querySelector('.say')).fontSize") === '18px' && await ev("['::before','::after'].every(p=>[document.documentElement,document.body].every(e=>getComputedStyle(e,p).content==='none'))&&[document.documentElement,document.body].every(e=>getComputedStyle(e).filter==='none'&&getComputedStyle(e).opacity==='1')"));
  await ev(`'${ROLES[0]}'.split(',').forEach((k,i)=>S.seats[i].role=k);S.n.knife=0;settle();confirmDawn();close_()`); ok('白天恢复', !await dim()); await ev('doExile(0);nextNight()'); ok('天黑再放大', await dim());
  await ev("startGame('std');localStorage.setItem('lrs-dim','0');localStorage.setItem('lrs-wake','0');setRole(0,'seer')"); await reload(); ok('以前关过的也固定开启', await dim());
});
await part('屏幕常亮', async () => {
  const held = () => ev('!!wake&&!wake.released'); await cdp('Browser.grantPermissions', {origin: srv.url.slice(0, -1), permissions: ['wakeLockScreen', 'clipboardReadWrite', 'clipboardSanitizedWrite']}); await reload(1500);
  if (await ev("navigator.wakeLock.request('screen').then(w=>{w.release();return true},()=>false)")) {
    ok('打开即常亮', await wait(held, 3000));
  } else { console.log('  （本环境不允许常亮，跳过）'); }
});
await part('提示条不挡按钮', async () => {
  ok('提示条显示时点得到下面的按钮', await ev("(()=>{toast('测试提示条');const t=document.querySelector('#toast').getBoundingClientRect(),h=document.elementFromPoint(t.left+t.width/2,t.top+t.height/2);return getComputedStyle(document.querySelector('#toast')).pointerEvents==='none'&&!!h&&h.id!=='toast';})()"));
});
await part('复制', async () => {
  await ev("L('身份：甲1号｜乙2号｜丙3号')"); await ev('openLog()'); ok('记录遇｜换行', await ev("(()=>{const e=[...document.querySelectorAll('#sheet .log span')].at(-1);return e.querySelectorAll('br').length===2&&!e.textContent.includes('｜')})()")); const [x, y] = await ev(rect("[...document.querySelectorAll('#sheet button')].find(b=>b.textContent.includes('复制'))")); await B.mouse('mousePressed', x, y); await B.mouse('mouseReleased', x, y); await sleep(400);
  ok('剪贴板', (await ev("navigator.clipboard.readText().catch(e=>'ERR')")).startsWith('【狼人杀法官记录】')); const ct = (await ev('navigator.clipboard.readText()')).replace(/\r/g, ''); ok('复制遇｜换行', ct.includes('身份：甲1号\n　　　　乙2号\n　　　　丙3号') && !ct.includes('｜'), ct.slice(-80)); await ev('close_()');
});
await part('界面宽度', async () => {
  const views = {elect: "S.police=[1,3];S.night=false;S.day=1;S.badgeDone=S.badgeLost=false;S.d=null;render()", vote: "openVote('exile')", menu: 'openMenu()', hist: 'openHistory()', upd: 'close_();newSW={};render()', night: "newSW=null;S.night=true;S.n.step=2;render()", log: 'openLog()', unlog: 'close_();render()', talk: "S.night=false;S.day=1;S.d=null;S.badgeDone=false;S.police=[1,3,5];render();openTalk()", talkbox: "talkGo();render()", guide: "openGuide('xiyou')", guide2: "openGuide('bros')", stats: 'openStats()'};
  for (const [w, h] of [[320, 568], [375, 812], [430, 932], [768, 1024], [844, 390], [1024, 768], [1280, 800], [1920, 1080]]) {
    await size(w, h); await sleep(120);
    const r = await ev(`(()=>{const bad=[];const keep=JSON.stringify(S);S.names=['小明','阿强','Amy李','美玲','老王老王老王老王','Ken','张三丰','大飞','阿珍','小白','Leo','陈大文'];
     const chk=n=>{if(document.documentElement.scrollWidth>innerWidth)bad.push(n+' 横向溢出');const s=document.querySelector('#sheet');if(document.querySelector('#bg').classList.contains('show')&&s.scrollWidth>s.clientWidth)bad.push(n+' 弹层溢出');for(const b of document.querySelectorAll('button'))if(b.offsetHeight&&(b.offsetHeight<32||b.scrollWidth>b.clientWidth+1))bad.push(n+' 按钮 '+b.textContent.trim().slice(0,12)+b.offsetHeight);};
     for(const bb of Object.keys(BOARDS))for(const d of [1,2]){S.board=bb;S.day=d;S.night=true;for(let i=0;i<stepsOf().length;i++){S.n.step=i;render();chk(bb+d+stepsOf()[i]);}}
     S.board='std';S.night=false;S.d=null;render();chk('day');S.d={n:10,flip:true};render();chk('dayDone');
     S.win={side:'wolf',why:'神职、平民全体出局'};render();chk('winbar');showWin();chk('win');openNames();chk('names');openLog();chk('log');newGame();chk('newgame');tapSeat(0);chk('seat');pickRole(0);chk('role');S.night=true;pickT('knife');chk('picker');close_();
     ${Object.entries(views).map(([k, js]) => `${js};chk('${k}');`).join('')}
     S=JSON.parse(keep);newSW=null;render();scrollTo(0,99999);const last=document.querySelectorAll('.seat')[11].getBoundingClientRect();if(last.bottom>document.querySelector('.stats').getBoundingClientRect().top+1)bad.push('末座被遮');scrollTo(0,0);return [...new Set(bad)].slice(0,6);})()`);
    ok(`${w}x${h}`, !r.length, r);
  }
});
await part('旧存档与断网', async () => {
  await size(375, 812);
  await ev(`(()=>{const o=JSON.parse(localStorage.getItem(KEY));for(const k of ['id','out','v','elLater','board','police','names','lastGuard','lucky','mech','mechUsed','awakeDay','sealed','d','badgeDone','badgeLost'])delete o[k];o.n={step:5,knife:1,anti:false,poison:null,check:null};o.model=2;o.log=[];'hybrid,wolf,wolf,wolf,wolf,seer,hunter,idiot,witch,villager,villager,villager'.split(',').forEach((k,i)=>{o.seats[i].role=k;o.seats[i].dead=null;});o.day=2;o.night=false;o.seats[0].dead=o.seats[5].dead='night';addEventListener('beforeunload',()=>localStorage.setItem(KEY,JSON.stringify(o)));})()`);
  await reload(); ok('旧存档可读', await ev("S.board==='hybrid'&&S.day===2&&S.seats[0].role==='hybrid'&&[...document.querySelectorAll('.st b')].map(e=>e.textContent).join()==='4,3,3,10'"));
  await ev('doExile(2);close_()'); await srv.stop(); await reload(2500);
  ok('断网可打开', await ev("S.seats[1].dead==='exile'&&document.querySelectorAll('.seat').length===12")); ok('断网全部角色图', await ev("Promise.all([...ROLES.map(r=>r.k),'villager-xy','villager-wc','wolf-wc','villager-av','wolf-av'].map(k=>fetch('img/'+k+'.png').then(x=>x.ok,()=>false)).concat([...ROLES.map(r=>r.k),'villager-xy','villager-wc','wolf-wc','villager-av','wolf-av'].flatMap(k=>['summer','motor'].map(d=>fetch('img/'+d+'/'+k+'.png').then(x=>x.ok,()=>false))))).then(a=>a.filter(Boolean).length)") === 3 * fs.readdirSync(path.join(APP, 'img')).filter(f => f.endsWith('.png')).length);
  await ev('nextNight()'); ok('断网可继续', await ev('S.day===3&&S.night'));
});
await srv.stop().catch(() => {});
ok('无脚本错误', !B.errs.length, B.errs); await B.close();

await part('新版升级', async () => {
  // 新版：版本号、app.js 和一张角色图变了，其余不变
  let bump = 0; const got = [], s = await serve((f, d) => { if (!bump) return d; got.push(path.basename(f)); return /(sw|app)\.js$/.test(f) ? Buffer.from(d.toString().replace(/(const VER='|werewolf-judge-)v\d+/g, '$1v999').replace(/("\.\/(app\.js|img\/seer\.png)":")[0-9a-f]+/g, '$1ffffffff')) : d; }), b = await browser();
  await b.size(390, 844); await b.go(s.url, 3500); const bar = () => b.ev("!!document.querySelector('.upd')"), ver = await b.ev('VER');
  ok('首次无提示', !await bar()); ok('网址不带版本号', await b.ev('location.search') === ''); await b.reload(); ok('刷新无提示', !await bar()); await b.ev("startGame('demon');setRole(0,'seer');void 0"); const before = await b.ev('JSON.stringify(S)');
  // 等第一次安装把图片全部存好，再模拟出新版
  ok('首次安装存齐', await wait(() => b.ev("caches.open('werewolf-judge-'+VER).then(c=>c.match('./__files')).then(r=>!!r)"), 30000));
  bump = 1; await b.ev('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)'); ok('出现提示', await wait(bar)); ok('未点前不变', await b.ev('VER') === ver); await b.reload(); ok('刷新仍旧版并提示', await b.ev('VER') === ver && await wait(bar));
  const [x, y] = await b.ev(rect("document.querySelector('.upd')")); await b.mouse('mousePressed', x, y); await b.mouse('mouseReleased', x, y); ok('点击后更新', await wait(async () => (await b.ev('VER')) === 'v999')); await sleep(1200);
  ok('对局与撤销保留', await b.ev('JSON.stringify(S)') === before && await b.ev('undo.length>0')); ok('旧缓存已清', await b.ev('caches.keys().then(k=>k.join())') === 'werewolf-judge-v999' && !await bar()); ok('升级只下载有变化的文件', [...new Set(got.filter(f => f !== 'sw.js'))].sort().join() === 'app.js,seer.png', got); ok('升级后缓存仍齐全', await b.ev('caches.keys().then(async k=>(await (await caches.open(k[0])).keys()).length)') === Object.keys(files()).filter(f => !/^\.\/img\/(summer|motor)\//.test(f)).length + 1); ok('升级无错误', !b.errs.length, b.errs); await b.close(); await s.stop();
});
await part('平板横放、总结卡、自定义板子', async () => {
  const s = await serve(), b = await browser(), D = "'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ').forEach((k,i)=>S.seats[i].role=k)";
  await b.size(1024, 768); await b.go(s.url, 2500); await b.ev(`ADV=0;guideDone=true;dayAll=true;startGame('std');close_();${D};S.n.knife=8;S.n.step=stepsOf().length-1;settle();close_();confirmDawn();close_();render()`);
  const L = await b.ev("(()=>{const q=[...document.querySelectorAll('.seat')],bar=document.querySelector('.stats').getBoundingClientRect().top,sd=document.querySelector('.lay>.side');return {page:document.documentElement.scrollHeight-innerHeight,last:q[11].getBoundingClientRect().bottom,bar,pos:getComputedStyle(sd).position,ov:getComputedStyle(sd).overflowY,w:sd.getBoundingClientRect().width}})()");
  ok('平板横放：整页不滚，12 个座位都在底栏上方', L.page <= 8 && L.last <= L.bar, L); ok('平板横放：流程栏自己滚、变宽', L.pos === 'sticky' && L.ov === 'auto' && L.w >= 440, L);
  await b.size(768, 1024); await b.ev('render()'); ok('平板竖放不受影响', await b.ev("getComputedStyle(document.querySelector('.lay>.side')).position") !== 'sticky');
  await b.size(390, 844); await b.ev("S.names='天天 阿杰 Cindy Nugget 小明 阿强 美玲 老王 小李 Amy 大飞 阿珍'.split(' ');commit('',()=>sheriff_(5));ackStep('n');close_();[9,10,11].forEach(n=>seat(n).dead='exile');doExile(12);close_();render()");
  ok('结束页有本局总结卡', await b.ev("!!document.querySelector('.side button.pri')&&document.querySelector('.side button.pri').textContent.includes('本局总结卡')"));
  await b.ev("[...document.querySelectorAll('.side button')].find(x=>x.textContent.includes('本局总结卡')).click()");
  ok('总结卡生成图片', await wait(() => b.ev("!!lastImg&&lastImg.name.startsWith('狼人杀总结-')&&!!document.querySelector('#sheet img.lp')&&document.querySelector('#sheet img.lp').naturalWidth===1080"), 8000), await b.ev('lastImg&&lastImg.name'));
  await b.ev("close_();makeRoster('wkguard')"); ok('身份一览图生成图片', await wait(() => b.ev("!!lastImg&&lastImg.name==='狼人杀身份-狼王守卫.png'&&!!document.querySelector('#sheet img.lp')&&document.querySelector('#sheet img.lp').naturalWidth===1080"), 8000), await b.ev('lastImg&&lastImg.name'));
  await b.ev("close_();goHome();openCB();window._cb.name='刷新测试';cbSave()"); const k = await b.ev('S.board');
  await b.ev('location.reload()'); await sleep(2500); ok('自定义板子刷新后还在、对局接着打', await b.ev(`S.board==='${k}'&&BD().name==='刷新测试'&&cbList().length===1`));
  ok('无错误', !b.errs.length, b.errs); await b.close(); await s.stop();
});
await part('夏日派对用户升级', async () => {
  let bump = 0; const s = await serve((f, d) => bump && /(sw|app)\.js$/.test(f) ? Buffer.from(d.toString().replace(/(const VER='|werewolf-judge-)v\d+/g, '$1v999').replace(/("\.\/app\.js":")[0-9a-f]+/g, '$1ffffffff')) : d), b = await browser(), NS = Object.keys(files()).filter(f => f.startsWith('./img/summer/')).length, cnt = () => b.ev("caches.keys().then(async k=>k.length===1?(await (await caches.open(k[0])).keys()).filter(r=>r.url.includes('/img/summer/')).length:-1)");
  await b.size(390, 844); await b.go(s.url, 3000); ok('经典画风不下载夏日图', await cnt() === 0); await b.ev("setArt('summer')"); ok('选了夏日派对就下载', await wait(async () => await cnt() === NS, 15000)); const cm = () => b.ev("caches.keys().then(async k=>k.length===1?(await (await caches.open(k[0])).keys()).filter(r=>r.url.includes('/img/motor/')).length:-1)"); ok('只下载选中的那套', await cm() === 0);
  bump = 1; await b.ev('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)'); await wait(() => b.ev("!!document.querySelector('.upd')")); await b.ev("document.querySelector('.upd').click()"); ok('升级到新版', await wait(async () => { try { return await b.ev('VER') === 'v999'; } catch { return false; } }, 15000));
  ok('升级后夏日图仍全部离线可用', await wait(async () => await cnt() === NS, 8000), await cnt()); ok('升级也不会多下载 Motor', await cm() === 0); ok('无错误', !b.errs.length, b.errs); await b.close(); await s.stop();
});
await part('首页检查新版', async () => {
  { const o = await serve(), c = await browser(); await c.go(o.url + '?v=96&test=1', 2500); ok('旧链接的 ?v= 自动去掉，其他参数保留', await c.ev('location.search') === '?test=1'); await c.close(); await o.stop(); }
  let bump = 0, hold = 0; const s = await serve((f, d) => bump && /(sw|app)\.js$/.test(f) ? Buffer.from(d.toString().replace(/(const VER='|werewolf-judge-)v\d+/g, '$1v999').replace(/("\.\/app\.js":")[0-9a-f]+/g, '$1ffffffff')) : d), b = await browser(), t = () => b.ev("document.querySelector('.upd')?.textContent||''"), V = async () => { try { return await b.ev('VER'); } catch { return ''; } };
  await b.size(390, 844); await b.go(s.url, 3000); const old = await V(); await b.ev("startGame('std');save();void 0"); const id = await b.ev('S.id');
  await b.ev('home=true;render();ckAt=0;checkNew()'); await sleep(800); ok('已是最新时不提示', !await t());
  await b.ev('home=false;render()'); bump = 1; await b.ev("ckAt=0;document.dispatchEvent(new Event('visibilitychange'))"); ok('对局中回到页面就侦测到新版', await wait(async () => (await t()).includes('有新版 v999')), await t());
  await b.ev('latest=0;render()'); await b.ev('ckAt=0;home=true;render()'); ok('进首页就侦测到新版并写明版本号', await wait(async () => (await t()).includes('有新版 v999（现在是 ' + old + '）')), await t());
  await sleep(2500); ok('不会自动换', await V() === old); await b.ev("document.querySelector('.upd').click()"); ok('点了才更新', await wait(async () => await V() === 'v999')); await sleep(800);
  ok('对局保留、网址不带版本号、提示消失', await b.ev('S.id') === id && await b.ev('location.search') === '' && !await t()); ok('无错误', !b.errs.length, b.errs); await b.close(); await s.stop();
});
await part('点 LOGO 更新和刷新', async () => {
  let bump = 0, down = 0; const s = await serve((f, d) => down && /sw\.js$/.test(f) ? 503 : bump && /(sw|app)\.js$/.test(f) ? Buffer.from(d.toString().replace(/(const VER='|werewolf-judge-)v\d+/g, '$1v999').replace(/("\.\/app\.js":")[0-9a-f]+/g, '$1ffffffff')) : d), b = await browser(), V = async () => { try { return await b.ev('VER'); } catch { return ''; } }, T = async () => b.ev("document.querySelector('#toast').textContent");
  await b.size(390, 844); await b.go(s.url, 3000); const old = await V(), tap = () => b.ev("window.__pg=1;document.querySelector('.lgb').click()"), fresh = () => wait(async () => await b.ev("!window.__pg&&typeof booted!=='undefined'&&booted&&!!document.querySelector('#app header')"), 15000);
  await b.ev("startGame('std');S.names[0]='甲';S.n.step=2;save();goHome();void 0"); const id = await b.ev('S.id');
  ok('LOGO 是按钮，够大，有说明', await b.ev("(()=>{const e=document.querySelector('.lgb'),r=e.getBoundingClientRect();return e.tagName==='BUTTON'&&r.width>=44&&r.height>=44&&!!e.getAttribute('aria-label')})()"));
  await tap(); ok('没有新版：刷新页面', await fresh()); ok('说明已是最新版', (await T()).includes('已刷新，现在是最新版 ' + old), await T()); ok('对局保留，仍在首页', await b.ev('S.id') === id && await b.ev('home') === true && await b.ev('S.names[0]') === '甲');
  await b.ev('render()'); await b.reload(1500); ok('平常刷新不再提示', !(await T()).includes('已刷新'), await T()); await b.ev('goHome()'); down = 1; await tap(); ok('查不到新版也照样刷新', await fresh()); ok('说明没连上网', (await T()).includes('没连上网'), await T()); down = 0;
  await sleep(1500); bump = 1; await b.ev('goHome()'); await tap(); ok('有新版：下载并换上', await wait(async () => await V() === 'v999', 25000)); await wait(async () => (await T()).includes('已更新')); ok('说明更新到哪一版，对局保留', (await T()).includes('已更新到最新版 v999') && await b.ev('S.id') === id && await b.ev('home') === true, await T());
  ok('无错误', !b.errs.length, b.errs); await b.close(); await s.stop();
});
console.log(`\n${fails.length ? '失败' : '通过'}：${pass} 项通过，${fails.length} 项失败`); fails.forEach(f => console.log('  ✗ ' + f));
process.exit(fails.length ? 1 : 0);
