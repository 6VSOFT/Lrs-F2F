// 备份与恢复、口令语音播报、西游状态面板（在页面里执行，返回 JSON）
(() => {
ADV = 0; dayAll = true;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const sh = () => document.querySelector('#sheet').textContent;
const SB = t => [...document.querySelectorAll('#sheet button')].find(b => b.textContent.includes(t) && !b.disabled);
try {
 // ---------- 备份 ----------
 localStorage.removeItem('lrs-backup-at'); localStorage.removeItem('lrs-history'); localStorage.removeItem('lrs-stats');
 startGame('std'); 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ').forEach((k, i) => S.seats[i].role = k);
 S.names[0] = '小明'; S.n.knife = 5; S.n.step = stepsOf().length - 1; settle(); confirmDawn(); close_();
 const A = S.id, d = bkData();
 ok('备份内容', d.app === 'lrs-werewolf' && d.game.id === A && Array.isArray(d.history) && d.ver === VER && typeof d.settings === 'object');
 openMenu(); ok('菜单不放记录与数据，留回首页', !/备份与恢复|历史对局|对局统计|复盘/.test(sh()) && !!SB('回首页'));
 goHome(); ok('开局后能回首页', home && document.querySelector('.home').textContent.includes('继续本局') && S.id === A); openRecords(); ok('首页有备份入口', sh().includes('备份与恢复') && sh().includes('从未导出')); close_();
 document.querySelector('.resume').click(); ok('继续本局', !home && S.id === A && document.querySelectorAll('.seat').length === 12);
 openBackup(); ok('备份页说明只存本机', sh().includes('不会上传') && sh().includes('从未导出'));
 let dl = null; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { dl = this.download; };
 exportBackup(); HTMLAnchorElement.prototype.click = oc;
 ok('电脑上直接下载', /^狼人杀备份-\d{8}-\d{4}\.json$/.test(dl || ''), dl);
 ok('记下导出时间', bkAt() > 0 && sh().includes('上次导出'));
 const text = JSON.stringify(d);
 startGame('mech'); const B = S.id; S.log.push({t: '第1夜', x: '测试'}); save();
 askImport('{"x":1}'); ok('不是备份文件不能导入', sh().includes('无法导入'));
 askImport('不是 JSON'); ok('坏文件不能导入', sh().includes('无法导入'));
 localStorage.setItem('lrs-tally', '1'); tallyOn = true;
 const d2 = JSON.parse(text); d2.settings['lrs-tally'] = '0'; d2.settings['lrs-dim'] = '0';
 askImport(JSON.stringify(d2)); ok('导入前确认', sh().includes('导入这份备份') && sh().includes('预女猎白'));
 SB('确认导入').click();
 ok('导入后换成备份里的对局', S.id === A && S.board === 'std' && S.names[0] === '小明' && S.day === 1 && !S.night);
 ok('原对局存入历史', loadHist().some(g => g.id === B));
 ok('设置一起导入', localStorage.getItem('lrs-tally') === '0' && tallyOn === false);
 ok('已存盘', JSON.parse(localStorage.getItem(KEY)).id === A);
 doUndo(); ok('撤销回到导入前', S.id === B && !loadHist().some(g => g.id === B));
 localStorage.setItem('lrs-tally', '1'); tallyOn = true;
 // 历史合并：去重、按时间
 const H = Array.from({length: 18}, (_, i) => ({id: 'h' + i, end: 1e12 + i, board: 'std', day: 2, win: null, names: Array(12).fill(''), seats: d.game.seats, log: [{t: '第1夜', x: 'x'}]}));
 saveHist(H.slice(0, 10)); const d3 = JSON.parse(text); d3.history = H.slice(5);
 askImport(JSON.stringify(d3)); SB('确认导入').click();
 const hs = loadHist(); ok('历史按局合并', hs.length === 19 && new Set(hs.map(g => g.id)).size === 19 && hs[0].end >= hs[1].end, hs.length);
 // 提醒
 localStorage.removeItem('lrs-backup-at'); saveHist(H.slice(0, 16)); openHistory(); ok('15 局以上没备份时提醒', sh().includes('没有导出备份') && !!SB('去备份'));
 localStorage.setItem('lrs-backup-at', String(Date.now())); openHistory(); ok('刚备份过不提醒', !sh().includes('没有导出备份'));
 localStorage.setItem('lrs-backup-at', String(Date.now() - 8 * 864e5)); openHistory(); ok('超过 7 天再提醒', sh().includes('超过 7 天'));
 close_(); saveHist([]);

 // ---------- 自定义板子随备份走、删板子不丢成绩、坏记录 ----------
 { const kp = ['lrs-cb', 'lrs-cb-old', 'lrs-history', 'lrs-stats'].map(k => [k, localStorage.getItem(k)]), wipe = () => { kp.forEach(([k]) => localStorage.removeItem(k)); delete BOARDS.c_t1; delete BOARDS.c_t2; }; wipe();
  const cb = {k: 'c_t1', name: '周<b>六局', cnt: {seer: 1, witch: 1, hunter: 1, villager: 4, wolf: 3}}, dk = 'seer witch hunter villager villager villager villager wolf wolf wolf'.split(' ');
  localStorage.setItem('lrs-cb', JSON.stringify([cb])); regB(cb); ok('板子名去掉特殊符号', BOARDS.c_t1.name === '周b六局', BOARDS.c_t1.name);
  const play = () => { startGame('c_t1'); S.names[0] = '小明'; dk.forEach((r, i) => S.seats[i].role = r); S.win = {side: 'good', why: 'x'}; S.log.push({t: '第1夜', x: '测试'}); save(); };
  play(); startGame('c_t1'); S.log.push({t: '第1夜', x: '测试'}); const bk = JSON.stringify(bkData()), old = JSON.parse(bk); delete old.boards; delete old.boardsOld; delete old.game.cbd; old.game = {...JSON.parse(text).game, id: 'zz1'};
  let sc = ''; const gf = giveFile; giveFile = async (n, x) => { sc = x; }; startGame('std'); exportScores(); giveFile = gf;
  wipe(); S.log = []; askImport(bk); ok('换手机：当前对局是自定义板子也能导入', sh().includes('导入这份备份'), sh().slice(0, 40)); SB('确认导入').click();
  ok('板子和成绩一起恢复', S.board === 'c_t1' && cbList().length === 1 && loadLt().some(g => g.board === 'c_t1') && bdShow('c_t1'));
  startGame('std'); openCB('c_t1'); cbDel2(); ok('删板子：列表没有了，成绩还在', !bdShow('c_t1') && !boardsHTML().includes("'c_t1'") && loadLt().some(g => g.board === 'c_t1') && cbOld().length === 1);
  goHome(); const hn = document.querySelector('header small').textContent; openGuide('std'); ok('删掉的板子不算进板子数、不在速查里', hn.includes(Object.keys(BOARDS).filter(bdShow).length + ' 个板子') && ![...document.querySelectorAll('#sheet .gb .btn')].some(e => e.textContent.includes('周b六局')), hn); home = false; close_();
  wipe(); S.log = []; askImport(JSON.stringify(old)); SB('确认导入').click(); ok('旧备份没带板子：按座位身份补回', !!BOARDS.c_t1 && loadLt().some(g => g.board === 'c_t1') && !bdShow('c_t1'));
  wipe(); S.log = []; startGame('std'); askMerge(sc); ok('合并成绩：对方的自定义板子也能并入', window._mg.add.some(g => g.board === 'c_t1') && window._mg.bad === 0, window._mg); doMerge(); ok('对方的板子不进我的列表', loadLt().some(g => g.board === 'c_t1') && !bdShow('c_t1') && !cbList().length);
  wipe(); localStorage.setItem('lrs-history', JSON.stringify([{id: 'b1', end: 1e12, board: 'std', day: 1, win: null, names: Array(12).fill(''), seats: dk.concat('villager', 'wolf').map((r, i) => ({n: i + 1, role: r, dead: null, at: ''})), log: [{t: '第1夜'}, null, {t: '第1夜', x: '好的'}]}]));
  let er = ''; try { openHist('b1'); openStats(); openHistory(); } catch (e) { er = String(e); } ok('坏记录不影响历史和统计', !er && loadHist()[0].log.length === 1, er);
  localStorage.setItem('lrs-err', '[null]'); er = ''; try { openErrs(); } catch (e) { er = String(e); } ok('错误记录坏了也能打开', !er, er); localStorage.removeItem('lrs-err');
  wipe(); kp.forEach(([k, v]) => v !== null && localStorage.setItem(k, v)); startGame('std'); close_(); }

 { const de = document.documentElement, big = de.classList.contains('big'); de.classList.add('big'); for (const k of ['std', 'cfox']) { startGame(k); const e = document.querySelector('header .hc'); ok('大字：顶部人数不被截断 ' + k, e.scrollWidth <= e.clientWidth, [e.scrollWidth, e.clientWidth]); } de.classList.toggle('big', big); startGame('std'); close_(); }
 // ---------- 语音播报 ----------
 const said = []; const ss = window.speechSynthesis;
 ok('浏览器支持语音', TTS === !!ss);
 if (ss) {
  const uts = []; let cancels = 0; ss.speak = u => { said.push(u.text); uts.push(u); }; ss.cancel = () => { cancels++; };
  startGame('std'); 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ').forEach((k, i) => S.seats[i].role = k); S.n.knife = 5;
  S.n.step = stepsOf().indexOf('witch'); settle(); close_();
  ok('口令下有朗读按钮', !!document.querySelector('.spk button'));
  document.querySelector('.spk button').click();
  const t = said.at(-1) || '';
  ok('朗读女巫口令', t.includes('女巫请睁眼') && t.includes('女巫请闭眼'), t);
  ok('刀口号码不念', !/5|【|】/.test(t) && t.includes('这名玩家'), t);
  ok('括号里的法官提示不念', !t.includes('（') && !t.includes('使用请比'), t);
  voiceOn = false; said.length = 0; S.n.step = stepsOf().indexOf('hunter'); render(); ok('关闭时换步不自动念', said.length === 0);
  openSettings(); SB('语音播报').click(); SB('口令语音播报').click(); ok('菜单开启播报', voiceOn && localStorage.getItem('lrs-voice') === '1' && sh().includes('已开启'));
  close_(); said.length = 0; document.querySelector('.wf .pri').click(); ok('开启后换步自动念', said.length === 1 && said[0].includes('白痴'), said);
  render(); render(); ok('同一步不重复念', said.length === 1);
  document.querySelector('.wf .btn').click(); ok('上一步也念', said.length === 2 && said[1].includes('猎人'), said);
  openVoice(); SB('播报语速').click(); ok('语速可调', voiceRate === 1.2 && localStorage.getItem('lrs-voice-rate') === '1.2'); SB('播报语速').click(); SB('播报语速').click(); ok('语速循环', voiceRate === .8); SB('播报语速').click();
  SB('口令语音播报').click(); ok('菜单关闭播报', !voiceOn && localStorage.getItem('lrs-voice') === '0'); close_();
  // 按一次播放、再按暂停、再按继续
  const sb = () => document.querySelector('.spk button');
  S.n.step = stepsOf().indexOf('witch'); render(); said.length = 0; spStop();
  sb().click(); const full = said.at(-1); ok('按一次播放', said.length === 1 && sb().textContent.includes('暂停'));
  uts.at(-1).onboundary({charIndex: 6}); const c0 = cancels; sb().click(); ok('再按一次暂停', said.length === 1 && sb().textContent.includes('继续') && cancels > c0);
  sb().click(); ok('再按从暂停处继续', said.length === 2 && said[1] === full.slice(6) && sb().textContent.includes('暂停'), said);
  uts.at(-1).onboundary({charIndex: 3}); sb().click(); sb().click(); ok('第二次暂停后接着念', said[2] === full.slice(9), said);
  uts.at(-1).onend(); ok('念完按钮复原', sb().textContent.includes('朗读口令'));
  sb().click(); ok('念完再按从头念', said.at(-1) === full);
  document.querySelector('.wf .btn').click(); ok('换步停止朗读', sp.state === 'idle' && sb().textContent.includes('朗读口令'));
  // 第一轮：每个身份一个朗读按钮
  startGame('xiyou'); S.n.step = 1; render(); said.length = 0;
  const lb = [...document.querySelectorAll('.say .ln .sb')];
  ok('第一轮每个身份一个朗读按钮', lb.length === 6 && lb.map(b => b.dataset.spk).join() === BOARDS.xiyou.ids.join());
  lb[0].click(); ok('只念这个身份', said[0] && said[0].includes('紫霞仙子请睁眼') && said[0].includes('请闭眼') && !said[0].includes('二郎神'), said);
  ok('这个身份的按钮变暂停', document.querySelector('[data-spk="zixia"]').textContent.includes('暂停') && document.querySelector('[data-spk="erlang"]').textContent.includes('朗读'));
  document.querySelector('[data-spk="zixia"]').click(); ok('再按暂停', document.querySelector('[data-spk="zixia"]').textContent.includes('继续'));
  document.querySelector('[data-spk="erlang"]').click(); ok('换按别的身份从头念它', said.at(-1).includes('二郎神请睁眼') && !said.at(-1).includes('紫霞') && document.querySelector('[data-spk="zixia"]').textContent.includes('朗读'), said);
  sb().click(); const all = said.at(-1); ok('整段口令按顺序念全部身份、不念按钮字', all.includes('第一轮') && all.includes('紫霞仙子请睁眼') && all.includes('黑熊精请睁眼') && !all.includes('朗读'), all);
  spStop(); startGame('mech'); S.n.step = 1; render(); ok('机械狼板第一轮也有', document.querySelectorAll('.say .ln .sb').length === 6);
  startGame('std'); S.night = false; render(); ok('白天没有朗读按钮', !document.querySelector('.spk'));
 }

 // ---------- 西游状态面板 ----------
 const D0 = 'wukong zixia guanyin heixiong villager villager villager villager erlang tianbing tianbing tianbing'.split(' ');
 startGame('std'); render(); ok('其他板子没有西游面板', !document.querySelector('.xyp'));
 startGame('xiyou'); D0.forEach((k, i) => S.seats[i].role = k); settle(); close_();
 const P = () => document.querySelector('.xyp').textContent;
 ok('西游面板', !!document.querySelector('.xyp') && P().includes('孙悟空') && P().includes('二郎神') && P().includes('唐僧5号'));
 S.n.wkT = [6]; S.n.step = stepsOf().indexOf('wukong'); settle(); ok('今晚寻到显示', P().includes('镇魔圈获得当晚用：护一人及左右今晚得') && document.querySelector('.side').textContent.includes('6号：获得 C 镇魔圈（获得当晚用：护一人及左右）'), P());
 S.n.step = stepsOf().length - 1; settle(); confirmDawn(); close_(); ok('天亮后显示第几夜得', P().includes('镇魔圈获得当晚用：护一人及左右第1夜得'), P());
 Object.assign(S.xy.erlang, {A: 1, B: 1, C: 1, awake: 1}); Object.assign(S.xy.wukong, {A: 1, B: 1, C: 1}); S.xy.gyUsed = true; S.xy.bound = 6; S.xy.lastZx = 4; render();
 ok('觉醒、集齐待觉醒、关阴嬷、紫霞', P().includes('觉醒第1夜') && P().includes('觉醒下一夜') && P().includes('哮天犬获得当晚用：封印一人技能') && P().includes('火眼金睛觉醒时验具体身份') && P().includes('甘露水已用') && P().includes('收服6号') && P().includes('紫霞上次4号'), P());
 S.seats[5].dead = 'exile'; render(); ok('收服者出局', P().includes('6号 已出局'));
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
close_();
return JSON.stringify({pass, fails: T});
})()
