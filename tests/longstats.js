// 长期成绩：被挤出历史的局仍计入统计、按开局日期归月、备份合并、删除、撤销、坏数据
(async () => {
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 300))); };
const sh = () => document.querySelector('#sheet').textContent, B = t => [...document.querySelectorAll('#sheet button')].find(b => b.textContent.includes(t));
const keep = ['lrs-history', 'lrs-stats'].map(k => [k, localStorage.getItem(k)]);
try {
 close_(); saveHist([]); localStorage.removeItem('lrs-stats'); stR = 'all'; S.log = [];
 const deck = 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' '), names = ['天天', '杰', 'XX', 'HS', '帅哥', '帅哥', '', '', '套', 'CJ', 'DS', 'Koyi'];
 const id = t => t.toString(36).slice(0, 8) + 'abcd', now = new Date(), day = (y, m, d) => new Date(y, m, d, 20).getTime(), Y = now.getFullYear(), M = now.getMonth();
 const mk = (t, i, side) => ({id: id(t + i), end: t + i + 36e5, board: i % 3 ? 'std' : 'beauty', day: 3, win: {side, why: 'x'}, names, jk: [], seats: deck.map((k, j) => ({n: j + 1, role: k, dead: j === 8 ? 'exile' : null, at: j === 8 ? '第1天' : ''})),
  log: [{t: '第1夜', x: '狼刀：1号'}, {t: '第1夜', x: '女巫：未用解药｜毒 9号'}, {t: '第1天', x: '警长投票：3号 2票（1、2）｜9号 1票（4）'}, {t: '第1天', x: '放逐投票：9号 3票（1、2、5）｜5号 1票（3）'}, {t: '第1天', x: '投票放逐：9号·狼人'}, {t: '第2夜', x: '狼刀：6号'}]});
 const G = Array.from({length: 50}, (_, i) => mk(day(Y - 2, 0, 1) + i * 864e5, i, i % 5 < 3 ? 'good' : 'wolf')), full = statsOf(G);
 for (const g of G) { ltAdd([g]); saveHist([g, ...loadHist()].slice(0, 20)); }
 ok('历史只留 20 局', loadHist().length === 20); const t = statsOf(statGames());
 ok('统计含全部 50 局', t.gs.length === 50 && t.fin.length === 50 && t.good === full.good, [t.gs.length, t.good]);
 ok('各玩家成绩与完整记录逐项相同', Object.keys(full.P).length === 9 && Object.keys(full.P).every(n => CK.every(k => (t.P[n][k] || 0) === (full.P[n][k] || 0))), [t.P['天天'], full.P['天天']]);
 ok('同名两人合并后仍一致', t.P['帅哥'].n === 100); ok('各板子局数', t.by.std.length === full.by.std.length && t.by.beauty.length === full.by.beauty.length);
 ok('每局不超过 1.5KB', localStorage.getItem('lrs-stats').length / 50 < 1500, localStorage.getItem('lrs-stats').length / 50);
 // Excel 四张表照常
 const sheets = statSheets(t); ok('Excel 对局表含旧局的名字和身份', sheets[4].rows.length === 51 && sheets[4].rows[50][4].includes('天天') && sheets[4].rows[50][4].includes('预言家') && sheets[4].rows[50][12].includes('放逐出局'), sheets[4].rows[50]);
 // 归月：按开局日期
 const at = (d, r, n) => inRange({id: id(d), end: d + 7 * 864e5}, r, new Date(n));
 ok('月底开的局，下月才存档，仍算当月', at(day(2026, 0, 31), 'month', day(2026, 0, 31)) && !at(day(2026, 0, 31), 'month', day(2026, 1, 7)) && at(day(2026, 0, 31), 'last', day(2026, 1, 7)));
 ok('跨年的上月', at(day(2025, 11, 28), 'last', day(2026, 0, 3)) && !at(day(2025, 11, 28), 'quarter', day(2026, 0, 3)));
 ok('本季', at(day(2026, 3, 1), 'quarter', day(2026, 5, 30)) && !at(day(2026, 2, 31), 'quarter', day(2026, 5, 30)) && !at(day(2025, 4, 1), 'quarter', day(2026, 5, 30)));
 ok('编号没有时间时用存档时间', startAt({id: 'h1', end: 123}) === 123);
 // 页面
 const g0 = mk(Date.now() - 72e5, 0, 'good'); ltAdd([g0]); openStats(); ok('统计页显示全部', sh().includes('51局') && !!B('本月') && !!B('上月') && !!B('本季'));
 // 搭档、座位（v119）
 const pg = (w, side, nm2) => ({id: 'p' + w + side, end: 1, board: 'std', day: 2, win: {side}, names: nm2 || names, jk: [], seats: deck.map((k, j) => ({n: j + 1, role: k})), log: []}), PG = [pg(1, 'good'), pg(2, 'good'), pg(3, 'wolf')], pp = pairsOf(PG), pf = (a, b) => pp.find(p => p.ab.includes(a) && p.ab.includes(b));
 ok('搭档：同阵营才算，胜负对', pf('天天', '杰').n === 3 && pf('天天', '杰').w === 2 && pf('CJ', 'DS').w === 1 && pf('CJ', 'DS').wolf === 3 && !pf('天天', 'CJ'), pp.slice(0, 3));
 ok('搭档：帅哥和没名字的不算', !pp.some(p => p.ab.includes('帅哥') || p.ab.includes('')) && pp.length === 6 + 6, pp.length);
 const so = seatWin(PG); ok('座位：各号码胜负', so[0].n === 3 && so[0].w === 2 && so[8].w === 1 && so[8].wolf === 3 && so.length === 12, so[8]);
 ok('座位、搭档：没分胜负的不算', !pairsOf([{...PG[0], win: null}]).length && !seatWin([{...PG[0], win: null}])[0].n);
 ok('长期成绩里的旧局也算得到', JSON.stringify(pairsOf(PG.map(g => ltOpen(ltPack(g))))) === JSON.stringify(pp));
 ok('统计页有座位和搭档', !!document.querySelector('#sheet .sg12 .top') && document.querySelectorAll('#sheet .pa li').length > 0 && sheets.map(x => x.name).join() === '总览,各板子,玩家,玩家走势,对局,搭档,克星,座位,积分榜', sheets.map(x => x.name));
 // 走势、克星、拿手板子（v121）
 {const gm = (i, side, board = 'std') => ({...pg(i, side), id: (Date.now() - (50 - i) * 36e5).toString(36).slice(0, 8) + 'q' + i, end: Date.now(), board}), Q = [gm(1, 'wolf'), gm(2, 'good'), gm(3, 'good'), gm(4, 'good', 'hybrid'), gm(5, 'good', 'hybrid')], F = profOf([...Q].reverse());
 ok('走势按开局先后', F['杰'].seq.map(x => +x.w).join('') === '01111' && streak(F['杰'].seq) === 4 && streak(F['CJ'].seq) === 0 && F['CJ'].seq[0].wolf, F['杰'].seq);
 ok('对立阵营胜负', F['杰'].vs['CJ'].n === 5 && F['杰'].vs['CJ'].w === 4 && !F['杰'].vs['天天'] && nemOf(F['CJ'])[1].w === 4 && !nemOf(F['杰']) && !!beatOf(F['杰']) && !beatOf(F['CJ']));
 ok('拿手板子满 3 局且过半', bestBd(F['杰'])[0] === 'std' && bestBd(F['杰'])[1].w === 2 && !bestBd(F['CJ']), F['杰'].bd); ok('帅哥和没名字的不算', !F['帅哥'] && !F['']);
 ok('名字撞上内置属性也不出错', (() => { const g = {...Q[1], names: ['valueOf', 'toString', ...names.slice(2)]}, f = profOf([g]); return f.valueOf.seq.length === 1 && statsOf([g]).P.toString.n === 1; })());
 ok('搭档排名也是局数多的更可信', (() => { const l = pairsOf([...Array(10)].map((_, i) => pg(i + 1, i ? 'good' : 'wolf')).concat([1, 2, 3].map(i => pg(i, 'good', ['新甲', '新乙'])))); return l.findIndex(p => p.ab.includes('天天') && p.ab.includes('杰')) < l.findIndex(p => p.ab.includes('新甲')); })());
 ok('排名局数多的更可信', wsc({n: 10, w: 9}) > wsc({n: 3, w: 3})); const fp = foePairs(F); ok('克星榜只列赢过半的一方', fp.length > 0 && fp.every(p => p.w * 2 > p.n) && !fp.some(p => p.a === 'CJ'), fp[0]);
 ok('长期成绩里的旧局结果相同', JSON.stringify(profOf(Q.map(g => ltOpen(ltPack(g))))) === JSON.stringify(profOf(Q)));
 stR = 'all'; openStats(); const nb = [...document.querySelectorAll('#sheet .pnm')].find(b => b.textContent.includes('天天')); ok('玩家卡有走势', !!nb && nb.parentNode.querySelectorAll('.dts i').length === 10 && sh().includes('克星')); nb.click();
 ok('点名字看个人页', document.querySelector('#sheet h2').textContent.includes('天天') && document.querySelectorAll('#sheet .prl li').length === 10 && !!document.querySelector('#sheet .pbr')); B('对局统计').click(); ok('能返回统计', !!document.querySelector('#sheet .sg12')); openPlayer('没有这个人'); ok('找不到的人回到统计', !!document.querySelector('#sheet .sg12'));}
 B('本月').click(); ok('切到本月', stR === 'month' && B('本月').classList.contains('act') && (Date.now() - 72e5 < new Date(Y, M, 1) || sh().includes('1局')), sh().slice(0, 60)); B('全部').click();
 // 删除、备份
 const d = bkData(); ok('备份含长期成绩', d.stats.length === 51); delHist(G[49].id); ok('删除一局，统计也去掉', loadLt().length === 50 && !statGames().some(g => g.id === G[49].id));
 localStorage.removeItem('lrs-stats'); saveHist([]); askImport(JSON.stringify(d)); ok('导入前显示长期成绩', sh().includes('51 局')); B('确认导入').click(); ok('导入后全部恢复', loadLt().length >= 51 && G.every(g => loadLt().some(x => x.id === g.id)), loadLt().length); doUndo();
 // 旧版备份没有长期成绩
 localStorage.removeItem('lrs-stats'); saveHist([]); const o = JSON.parse(JSON.stringify(d)); delete o.stats; askImport(JSON.stringify(o)); B('确认导入').click(); ok('旧备份也能导入并计入', loadLt().length >= 19, loadLt().length); doUndo();
 // 坏数据、注入
 localStorage.setItem('lrs-stats', JSON.stringify([null, {id: 'x'}, {id: 'y', board: 'std', s: [['<img src=x>', 'zz', 'q', '<b>']], p: {'<img src=x onerror=1>': ['1e3x', -5]}, win: '<i>', day: '<u>'}]));
 const L0 = loadLt(); ok('坏数据被过滤', L0.length === 1 && !/[<>]/.test(JSON.stringify(L0)) && L0[0].win === '' && L0[0].day === 0, L0); localStorage.setItem('lrs-stats', '{bad'); ok('存档损坏时当作空', loadLt().length === 0);
 // 新开一局 → 存入；撤销后接着打完，再存时更新而不是重复
 localStorage.removeItem('lrs-stats'); saveHist([]); startGame('std'); deck.forEach((k, i) => { S.seats[i].role = k; }); S.names = names; S.n.knife = 0; settle(); confirmDawn(); const me = S.id; startGame('std'); ok('新开一局时存入长期成绩', loadLt().length === 1 && loadLt()[0].id === me && !loadLt()[0].win);
 doUndo(); ok('撤销后不重复计', S.id === me && statGames().filter(g => g.id === me).length === 1); S.seats.forEach(s => { if (s.role === 'wolf') { s.dead = 'exile'; s.at = label(); } }); settle(); startGame('std'); ok('接着打完再存，结果更新', loadLt().length === 1 && loadLt()[0].win === 'good', loadLt()[0]);
 // ---------- v120：合并成绩 ----------
 {const kl = localStorage.getItem('lrs-stats'), kh = localStorage.getItem('lrs-history'), dk = 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ');
 const lg = (id, win, nm, board = 'std') => ({id, end: 5e5, board, day: 3, win, s: dk.map((k, i) => [i ? '' : nm, k, '', '']), p: {[nm]: [1, win === 'good' ? 1 : 0]}});
 saveHist([]); saveLt([lg('m1', 'good', '杰'), lg('m2', '', '杰')]); const s0 = S.id, h0 = JSON.stringify(S);
 const f = JSON.stringify({app: 'lrs-werewolf', kind: 'scores', at: 1e12, stats: [lg('m1', 'good', '杰'), lg('m2', 'wolf', '杰'), lg('m3', 'good', '新来的<b>'), lg('m4', 'good', '杰', 'c_none'), lg('m3', 'good', '杰'), null, {id: S.id, board: 'std', s: [], p: {}}]});
 askMerge(f); const m = window._mg; ok('合并：新的、补结果、已有、不能并入分得对', m.add.length === 1 && m.upd.length === 1 && m.dup === 2 && m.bad === 1, [m.add.length, m.upd.length, m.dup, m.bad]);
 ok('合并前列出第一次出现的名字', m.names.length === 1 && sh().includes('新来的') && !document.querySelector('#sheet .note b b'), m.names);
 B('并入 2 局').click(); ok('并入后成绩增加、结果补上', loadLt().length === 3 && loadLt().find(g => g.id === 'm2').win === 'wolf' && sh().includes('已并入 2 局'));
 ok('合并不动当前对局和历史', S.id === s0 && JSON.stringify(S) === h0 && !loadHist().length);
 B('撤销这次合并').click(); ok('撤销合并', loadLt().length === 2 && loadLt().find(g => g.id === 'm2').win === '' && sh().includes('备份与恢复'));
 askImport(f); ok('成绩文件从导入进来也走合并', sh().includes('并入 2 局')); doMerge(); askMerge(f); ok('同一文件合并两次不重复', sh().includes('没有新的成绩') && !B('并入')); 
 askMerge('{"x":1}'); ok('坏文件不能合并', sh().includes('无法合并')); askMerge('坏'); ok('不是 JSON 不能合并', sh().includes('无法合并'));
 const full = JSON.stringify({...bkData(), stats: [lg('m9', 'good', '杰')], history: [{id: 'h9', end: 9, board: 'std', day: 2, win: {side: 'good', why: ''}, names: ['杰'], seats: dk.map((k, i) => ({n: i + 1, role: k})), log: [{t: '第1夜', x: '狼刀：1号'}]}]}); askMerge(full); ok('完整备份也能拿来合并', window._mg.add.map(g => g.id).sort().join() === 'h9,m9', window._mg.add.map(g => g.id));
 [['lrs-stats', kl], ['lrs-history', kh]].forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)); close_();}
 // ---------- v120：开局通告图 ----------
 {const ki = localStorage.getItem('lrs-inv'); localStorage.removeItem('lrs-inv');
 ok('默认最近的周六周日', ivNext(new Date(2026, 11, 24)) === '2026-12-26' && ivNext(new Date(2026, 11, 27)) === '2026-12-27' && ivNext(new Date(2026, 11, 28)) === '2027-01-02');
 ok('时间写法', ivTime('20:00') === '晚上 8:00' && ivTime('12:30') === '中午 12:30' && ivTime('00:05') === '凌晨 12:05' && ivTime('') === ''); ok('坏日期认得出', !ivDate('2026-02-30') && !ivDate('') && !!ivDate('2026-12-26'));
 openInvite(); const pk = t => [...document.querySelectorAll('#sheet .ivg button')].find(b => b.textContent === t); ['预女猎白', '狼王守卫', '西游杀', '世界杯'].forEach(t => pk(t).click()); pk('复仇者联盟').click();
 ok('最多选 4 个板子', _iv.bds.length === 4 && !pk('复仇者联盟').classList.contains('act') && document.querySelector('.ivb').textContent.includes('西游杀')); pk('西游杀').click(); ok('再点取消', _iv.bds.length === 3);
 const pl = document.querySelectorAll('#sheet .ivf input')[2]; pl.value = '"><img src=x>'; pl.dispatchEvent(new Event('input')); openInvite(); ok('填过的内容记住，特殊字符安全', document.querySelectorAll('#sheet .ivf input')[2].value === '"><img src=x>' && _iv.bds.length === 3 && !document.querySelector('#sheet .iv img'));
 const a = await drawInvite(_iv), b = await drawInvite({..._iv, bds: [], place: '', wx: '', host: '', memo: ''}); ok('通告图能画，空的也能画', a.width === 1080 && a.height > b.height && b.height > 800, [a.height, b.height]);
 _iv.date = '2020-01-01'; await makeInvite(); ok('过去的日期不生成', !!document.querySelector('#sheet .iv')); _iv.date = ivNext(); await makeInvite(); ok('生成后可以保存', !!document.querySelector('#sheet img.lp') && /^狼人杀通告-\d{8}\.png$/.test(lastImg.name));
 ki === null ? localStorage.removeItem('lrs-inv') : localStorage.setItem('lrs-inv', ki); close_();}
 // ---------- v144：Esc 关弹窗 ----------
 {const esc = o => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true, ...o})), op = () => document.querySelector('#bg').classList.contains('show');
 startGame('std'); close_(); const u = undo.length; openMenu(); esc(); ok('Esc 关菜单', !op()); openGames(); esc(); ok('Esc 关更多桌游', !op()); esc(); ok('没有弹窗时 Esc 不改对局', !op() && undo.length === u && S.board === 'std');
 openNames(); const f = document.querySelector('#sheet input'); f.focus(); esc({isComposing: true}); ok('输入法选字时 Esc 不关弹窗', op()); esc(); ok('在输入框里按 Esc 也能关', !op());
 openGuide('std'); zoomRole('seer', 'std'); esc(); ok('Esc 先关放大图，速查还在', !document.querySelector('#zoom') && op()); esc(); ok('再按一次关速查', !op());
 openMenu(); cdGo(); esc(); ok('Esc 先取消倒数，弹窗还在', !document.querySelector('#cd') && op()); esc(); ok('再按一次关弹窗', !op());}
 // ---------- v120：投票倒数 ----------
 {startGame('std'); deck.forEach((k, i) => { S.seats[i].role = k; }); S.n.knife = 0; settle(); confirmDawn(); close_(); S.electDone = true; openVote('exile'); const w = ms => new Promise(r => setTimeout(r, ms)), big = () => (document.querySelector('#cd b') || {}).textContent;
 ok('没记票时有倒数按钮', !!document.querySelector('#sheet .cdb')); document.querySelector('#sheet .cdb').click(); ok('从 3 开始', big() === '3'); await w(1150); ok('再到 2', big() === '2'); await w(2100); ok('最后是出手', big() === '出手' && document.querySelector('#cd').textContent.includes('开始记票'));
 [...document.querySelectorAll('#cd button')].pop().click(); ok('点开始记票回到记票窗口', !document.querySelector('#cd') && !!document.querySelector('#sheet .vc')); voteFor(9); voteBy(1); ok('开始记票后收起倒数按钮', !document.querySelector('#sheet .cdb'));
 cdGo(); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})); await w(1100); ok('Esc 取消后不再继续数', !document.querySelector('#cd')); S.v.c = [5, 7]; cdGo(); ok('PK 写明只能投几号', document.querySelector('#cd').textContent.includes('只能投 5、7号')); close_(); ok('关窗口时倒数一起关', !document.querySelector('#cd'));}
 // 完整记录留 100 局、收藏、搜索（v123）
 {const keepB = localStorage.getItem('lrs-backup-at'), N = 130, big = Array.from({length: N}, (_, i) => mk(day(Y - 1, 0, 1) + (N - i) * 864e5, i, i % 2 ? 'good' : 'wolf')), ids = a => a.map(g => g.id).join();
 localStorage.removeItem('lrs-stats'); ltAdd(big); saveHist(big); ok('完整记录留最近 100 局', loadHist().length === 100 && ids(loadHist()) === ids(big.slice(0, 100)), loadHist().length);
 big[110].star = 1; big[120].star = 1; saveHist(big); ok('收藏的旧局不会被挤掉，不占 100 局', loadHist().length === 102 && loadHist().filter(g => g.star).length === 2);
 const fat = big.map(g => ({...g, log: [...g.log, {t: '第2天', x: '长'.repeat(20000)}]})); saveHist(fat); const fl = loadHist(); ok('总量有上限，收藏的仍在，最新的仍在', JSON.stringify(fl).length <= HBUD + 25000 && fl.filter(g => g.star).length === 2 && fl[0].id === big[0].id && fl.length < 70, [fl.length, JSON.stringify(fl).length]);
 // 空间满了：让出最旧的没收藏的，当前对局照样存得上
 localStorage.removeItem('lrs-history'); saveHist(big); const o0 = Storage.prototype.setItem; let lim = 0; const used = () => Object.keys(localStorage).reduce((n, k) => n + localStorage.getItem(k).length, 0);
 clearUndo(); lim = used(); Storage.prototype.setItem = function (k, v) { const was = (localStorage.getItem(k) || '').length; if (used() - was + String(v).length > lim) throw Error('quota'); return o0.call(this, k, v); };
 try { const hl = localStorage.getItem('lrs-history').length; S.log = Array.from({length: 300}, () => ({t: '第1天', x: '满'.repeat(100)})); save(); const h2 = loadHist(); ok('空间不足时当前对局仍存得上', saveOk && JSON.parse(localStorage.getItem(KEY)).log.length === 300 && h2.length < 102 && h2[0].id === big[0].id && h2.filter(g => g.star).length === 2, [saveOk, h2.length, hl]);
  const all = Array.from({length: 40}, (_, i) => ({...big[i], star: 1})); saveHist(all, true); const before = localStorage.getItem('lrs-history'), r = saveHist([{...big[50], star: 1, log: [{t: '第1夜', x: '大'.repeat(3e5)}]}, ...all]); ok('全是收藏又放不下：旧的原样保留并提示', r === false && localStorage.getItem('lrs-history') === before); }
 finally { Storage.prototype.setItem = o0; }
 S.log = []; save(); big.forEach(g => delete g.star); saveHist(big); localStorage.setItem('lrs-backup-at', String(Date.now()));
 // 页面
 hqNew(); const box = () => document.querySelector('#hsl'), rows = () => box().querySelectorAll('.hr'), type = v => { const e = document.querySelector('#hqi'); e.value = v; e.oninput(); }, cb = t => [...box().querySelectorAll('.gb button')].find(b => b.textContent === t), cnt = () => +(box().querySelector('.hn b') || {textContent: -1}).textContent;
 ok('平时只列完整记录，先列 60 局', rows().length === 60 && cnt() === -1 && sh().includes('另有 30 局只留成绩')); [...box().querySelectorAll('button')].find(b => b.textContent.includes('再显示')).click(); ok('再显示其余的', rows().length === 100);
 const W2 = (n, sd, won) => big.filter(g => g.seats.some(s => g.names[s.n - 1] === n && (!sd || sideOf(s) === sd) && (won === undefined || (sideOf(s) === g.win.side) === won))).length;
 type('天天'); ok('按名字搜，含只留成绩的旧局', cnt() === 130 && sh().includes(`赢 ${W2('天天', '', true)} 局、输 ${W2('天天', '', false)} 局`), cnt()); ok('列出他的号码和身份', rows()[0].textContent.includes('天天：1号 预言家'));
 cb('赢').click(); ok('筛赢', cnt() === W2('天天', '', true) && cb('赢').getAttribute('aria-pressed') === 'true'); cb('当狼人').click(); ok('没当过狼人就是 0 局', cnt() === 0 && sh().includes('没有符合')); cb('当狼人').click(); cb('赢').click(); ok('再点取消', cnt() === 130);
 type('套 狼 赢'); ok('直接写“狼 赢”', cnt() === W2('套', 'wolf', true) && cnt() === 65 && cb('当狼人').classList.contains('act'), cnt()); type('套 cj 输'); ok('两位玩家、不分大小写', cnt() === 65, cnt());
 type('dS'); ok('完全相同的名字优先', cnt() === 130); type('天天 女巫'); ok('名字加身份要是同一人', cnt() === 0); type('杰 女巫'); ok('名字加身份', cnt() === 130);
 type(bdName({board: 'beauty'})); ok('按板子搜', cnt() === big.filter(g => g.board === 'beauty').length, cnt()); type(String(Y - 1) + '-01'); ok('按月份搜', cnt() === big.filter(g => when(g).startsWith(Y - 1 + '-01')).length && cnt() > 0, cnt());
 type('查无此人'); ok('搜不到有说明', cnt() === 0 && sh().includes('没有符合')); type('<img src=x onerror=window.__x=1>'); ok('搜索字当文字处理', !window.__x && !box().querySelector('img')); type(''); ok('清空后回到全部', cnt() === -1 && rows().length === 60);
 cb('好人胜').click(); ok('只看好人胜', cnt() === 65); cb('收藏').click(); ok('没有收藏时有说明', cnt() === 0 && sh().includes('还没有收藏')); cb('收藏').click();
 // 收藏：列表、详情、返回后保留筛选
 rows()[2].querySelector('.fv').click(); const sid = big[2].id; ok('点星收藏', hist(sid).star === 1 && rows()[2].querySelector('.fv').getAttribute('aria-pressed') === 'true'); cb('收藏').click(); ok('只看收藏', cnt() === 1);
 rows()[0].querySelector('.btn').click(); ok('详情显示已收藏', sh().includes('已收藏')); B('返回').click(); ok('返回后筛选还在', cnt() === 1); rows()[0].querySelector('.btn').click(); B('已收藏').click(); ok('详情里取消', !hist(sid).star && !!B('收藏')); B('删除这一局').click(); B('取消').click(); B('返回').click();
 hqNew('天天'); [...box().querySelectorAll('button')].find(b => b.textContent.includes('再显示')).click(); [...box().querySelectorAll('button')].find(b => b.textContent.includes('再显示')).click(); const last = rows()[129]; ok('旧局标明只留成绩、没有星', last.textContent.includes('只留成绩') && !last.querySelector('.fv')); last.querySelector('.btn').click(); ok('旧局看得到身份', document.querySelectorAll('#sheet .ros>div').length === 12 && sh().includes('没有每夜每天的过程') && sh().includes('天天')); B('返回').click(); ok('返回后搜索字还在', document.querySelector('#hqi').value === '天天' && cnt() === 130);
 const l50 = loadHist(); l50.slice(0, 50).forEach(g => g.star = 1); saveHist(l50, true); histStar(l50[60].id); ok('最多收藏 50 局', !hist(l50[60].id).star); 
 // 取消很旧的收藏：先留着，下次存新局才清
 localStorage.removeItem('lrs-history'); big[125].star = 1; saveHist(big); histStar(big[125].id); ok('取消旧收藏不会马上丢', !!hist(big[125].id) && !hist(big[125].id).star); saveHist(loadHist()); ok('下次整理才清掉', !hist(big[125].id));
 setRange('all'); openPlayer('杰'); B('找出全部对局').click(); ok('个人页一键找出全部对局', document.querySelector('#hqi').value === '杰' && cnt() === 130); hqNew(); close_();
 if (keepB === null) localStorage.removeItem('lrs-backup-at'); else localStorage.setItem('lrs-backup-at', keepB);}
 // 积分榜（v124）
 {const H8 = 36e5, base = Date.now() - 60 * 864e5, gm = (i, side, t, nms = names) => ({...pg('lg' + i, side, nms), id: t.toString(36).slice(0, 8) + 'L' + i, end: t + 1}), A1 = [gm(1, 'good', base), gm(2, 'good', base + H8), gm(3, 'wolf', base + 2 * H8)], A2 = [gm(4, 'wolf', base + 7 * 864e5), gm(5, 'wolf', base + 7 * 864e5 + 7 * H8)], LG = [...A2, ...A1], t = lgOf(LG, '', 'pt'), who = (x, n) => x.main.find(p => p.n === n);
 ok('积分：赢 3 分输 0 分', who(t, 'CJ').pt === 9 && who(t, 'CJ').w === 3 && who(t, 'CJ').l === 2 && who(t, '天天').pt === 6 && who(t, '天天').m === 5, t.main.map(p => [p.n, p.pt]));
 ok('帅哥不上榜，完全打平并列', t.main.length === 8 && !who(t, '帅哥') && who(t, 'CJ').r === 1 && who(t, 'Koyi').r === 1 && who(t, '天天').r === 5 && who(t, 'XX').r === 5, t.main.map(p => [p.n, p.r]));
 ok('新人1到6号不上榜，也不算搭档', (() => { const nw = names.map((n, i) => i < 6 ? `新人${i + 1}号` : n), L2 = [gm(7, 'good', base, nw), gm(8, 'good', base + H8, nw)], r = lgOf(L2, '', 'pt').main.map(p => p.n); return r.length === 4 && !r.some(n => /新人/.test(n)) && !pairsOf(L2).some(p => /新人/.test(p.ab.join())) && !Object.keys(profOf(L2)).some(n => /新人/.test(n)); })());
 ok('升降：和最近一次开局前比，同一晚的局一起算', who(t, 'CJ').d === 4 && who(t, '天天').d === -4, t.main.map(p => [p.n, p.d])); ok('只有一次开局时没有升降', lgOf(A1, '', 'pt').main.every(p => p.d === null));
 ok('前四名、最后三名；不到 8 人不标', t.main.map(p => p.z).join() === 'up,up,up,up,,dn,dn,dn' && lgOf(LG, 'wolf', 'pt').main.every(p => !p.z)); ok('狼人榜只算当狼的局', lgOf(LG, 'wolf', 'pt').main.length === 4 && lgOf(LG, 'good', 'pt').main.length === 4);
 ok('没分胜负的不算', lgOf([{...A1[0], win: null}], '', 'pt').main.length === 0); const rr = lgOf([...LG, gm(6, 'good', base + 8 * 864e5, ['新人', ...Array(11).fill('')])], '', 'rate');
 ok('按胜率：不满 5 局不排名', rr.main.length === 8 && rr.few.length === 1 && rr.few[0].n === '新人' && who(rr, 'CJ').r === 1); const s2 = lgOf([gm(7, 'good', base, ['甲', '乙', ...Array(6).fill(''), '丙', '', '', '']), gm(8, 'good', base + H8, ['甲', ...Array(7).fill(''), '乙', '', '', ''])], '', 'pt'); ok('同分看胜率', s2.main.map(p => p.n + p.r).join() === '甲1,乙2,丙3', s2.main.map(p => [p.n, p.pt, p.m, p.r]));
 // 和统计页逐人核对
 localStorage.removeItem('lrs-stats'); saveHist([]); S.log = []; ltAdd(LG); saveHist(LG); stR = 'all'; lg = {sd: '', by: 'pt'}; openRecords(); B('积分榜').click(); const st = statsOf(rangeGames()).P; ok('胜负和统计页一致', t.main.every(p => st[p.n].n === p.m && st[p.n].w === p.w));
 const tr = () => [...document.querySelectorAll('#sheet .ltb tbody tr')]; ok('表格每人一行', tr().length === 8 && tr()[0].cells.length === 8 && tr()[0].cells[6].textContent === '9' && tr()[0].cells[7].textContent.length === 5 && tr()[0].textContent.includes('▲4'), tr()[0] && tr()[0].textContent);
 ok('默认按积分', B('积分').parentNode && [...document.querySelectorAll('#sheet .lsr .act')].map(b => b.textContent).join() === '积分'); B('狼人榜').click(); ok('切到狼人榜', tr().length === 4 && sh().includes('只算当狼人的局')); [...document.querySelectorAll('#sheet .lsr .btn')][1].click(); ok('切到胜率', tr()[0].cells[5].classList.contains('pt')); B('总榜').click(); [...document.querySelectorAll('#sheet .lsr .btn')][0].click();
 tr()[0].querySelector('button').click(); ok('点名字看个人页，返回积分榜', sh().includes('各板子')); B('← 积分榜').click(); ok('回到积分榜', tr().length === 8); B('对局统计').click(); [...document.querySelectorAll('#sheet .pnm')][0].click(); ok('从统计页进个人页仍回统计页', !!B('← 对局统计')); openStats(); B('积分榜').click();
 await makeLeague(); const im = document.querySelector('#sheet img.lp'); if (im) await im.decode(); ok('生成榜单图', !!im && im.naturalWidth === 1080 && im.naturalHeight > 900 && /^狼人杀总榜-\d{8}\.png$/.test(lastImg.name), im && [im.naturalWidth, im.naturalHeight]); B('返回').click(); lgSet('r', 'last'); lgSet('r', 'month'); ok('没有对局的月份有说明', tr().length > 0 || sh().includes('还没有可以排名'));
 stR = 'all'; close_();
 // Excel 里的积分榜（v125）
 const xs = statSheets(statsOf(LG)).find(x => x.name === '积分榜'), hd = xs.rows[0], bd = xs.rows.slice(1), of = n => bd.filter(r => r[0] === n), same = (n, sd) => { const m = lgOf(LG, sd, 'pt').main; return of(n).length === m.length && m.every((p, i) => { const r = of(n)[i]; return r[1] === p.r && r[2] === p.n && r[3] === p.m && r[4] === p.w && r[5] === p.l && r[6] === p.w - p.l && r[8] === p.pt && r[9] === p.d; }); };
 ok('Excel 有积分榜：三个榜都在，和页面一致', bd.length === 16 && same('总榜', '') && same('好人榜', 'good') && same('狼人榜', 'wolf') && bd.every(r => r.length === hd.length) && xs.w.length === hd.length, bd.slice(0, 2));
 ok('Excel 能生成', (await xlsxBlob(statSheets(statsOf(LG)))).size > 5000); ok('没有对局时积分榜只有表头', lgSheet([]).rows.length === 1);}
 // 每周战报、玩家卡（v140）
 {const mon = new Date(2026, 10, 2, 6).getTime(), at = (i, side, ms, nms = names) => ({...pg('wk' + i, side, nms), id: ms.toString(36).slice(0, 8) + 'W' + i, end: ms + 9e5}), hr = 36e5, dy = 864e5;
 ok('一周从周一早上 6 点算起', wkStart(mon) === mon && wkStart(mon - 6e4) === mon - 7 * dy && wkStart(mon + 7 * dy - 6e4) === mon && wkStart(mon + 7 * dy) === wkEnd(mon));
 const WG = [at(1, 'good', mon + 5 * dy + 8 * hr), at(2, 'wolf', mon + 6 * dy + 14 * hr), at(3, 'wolf', mon + 6 * dy + 19 * hr), at(4, 'good', mon + 7 * dy + hr), {...at(5, 'good', mon + 5 * dy), win: null}], k = wkOf(WG, mon);
 ok('周日打过半夜的局算这一周，下周一早上之后的不算；没分胜负的不计', k.st.fin.length === 3 && k.st.good === 1 && k.st.wolf === 2, [k.st.fin.length, k.st.good, k.st.wolf]);
 ok('MVP 是当周积分第一', k.mvp.r === 1 && k.mvp.pt === Math.max(...k.top.map(p => p.pt)) && k.mvp.pt === k.mvp.w * 3);
 {const nm = ['甲', '乙', ...Array(10).fill('')], v = {...at(6, 'good', mon + dy, nm), log: [{t: '第1天', x: '放逐投票：9号 1票（2号）｜3号 1票（1号）'}]}, q = wkOf([v], mon); ok('完全同分时，投中狼人多的当 MVP', q.top.length === 2 && q.top[0].r === q.top[1].r && q.mvp.n === '乙', q.top.map(p => p.n));}
 {const g = at(8, 'good', mon + dy, Array(12).fill('')), gd = g.seats.filter(x => R[x.role].c !== 'wolf').slice(0, 3), tx = [], ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, x, y) {const m = this.measureText(t).width; tx.push([t, this.textAlign === 'right' ? x - m : this.textAlign === 'center' ? x - m / 2 : x, m]); ft.call(this, t, x, y);};
 const nm = ['一二三四五六七八', '乙', '丙']; gd.forEach((x, i) => {g.names[x.n - 1] = nm[i];}); const q = wkOf([g], mon); await drawWeek(q); const wt = tx.splice(0); await drawCard(nm[0], [g]); CanvasRenderingContext2D.prototype.fillText = ft; const nw = wt.filter(x => x[0] === nm[0]);
 ok('八个字的名字完整画出，不截断也不超出', nw.length >= 1 && nw.every(x => x[1] + x[2] <= 1032) && tx.some(x => x[0] === nm[0] && x[1] + x[2] <= 1033) && ![...wt, ...tx].some(x => x[0].includes('…')), nw);
 ok('完全并列时写明还有几人', q.tie === 2 && wt.some(x => x[0] === `另有 ${q.tie} 人并列`), q.tie);
 ok('玩家卡：100% 不压到长条，同一天只写一个日期', tx.filter(x => x[0] === '100%').every(x => x[1] > 730 || x[1] < 520) && tx.some(x => /^2026年11月3日 的成绩$/.test(x[0])), tx.filter(x => /100%|的成绩/.test(x[0])));}
 ok('最常拿的身份：一样多时取最近拿过的', topRole([{role: 'seer'}, {role: 'witch'}, {role: 'wolf'}, {role: 'wolf'}, {role: 'seer'}])[0][0] === 'seer');
 localStorage.removeItem('lrs-stats'); saveHist([]); S.log = []; stR = 'all'; lg = {sd: '', by: 'pt'}; openLeague(); B('每周战报').click(); ok('没有对局时有说明', sh().includes('还没有分出胜负的对局'));
 const NN = at(7, 'good', mon + 15 * dy, Array(12).fill('')); ltAdd([...WG.slice(0, 4), NN]); saveHist([...WG.slice(0, 4), NN]); ok('只列有对局的周，新的在前', wkList().length === 3 && wkList()[0] === mon + 14 * dy && wkList()[2] === mon, wkList().length);
 const src = [], pd = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', {...pd, set(v) { src.push(String(v)); pd.set.call(this, v); }}); const art0 = artSkin; artSkin = 'motor'; const pic1 = async () => {const im = document.querySelector('#sheet img.lp'); if (im) await im.decode(); return im;};
 await makeWeek(); let im = await pic1(); ok('没录名字的一周也能生成，写明没有 MVP', !!im && im.naturalHeight < 800 && sh().includes('没有录玩家名字') && B('后一周').disabled && !B('前一周').disabled, im && im.naturalHeight);
 await makeWeek(mon); im = await pic1(); ok('生成战报图', !!im && im.naturalWidth === 1080 && im.naturalHeight > 1500 && lastImg.name === '狼人杀周报-20261102.png' && B('前一周').disabled, lastImg && lastImg.name);
 openPlayer('CJ'); await makeCard('CJ'); im = await pic1(); ok('生成玩家卡', !!im && im.naturalWidth === 1080 && im.naturalHeight === 1726 && lastImg.name === '狼人杀玩家卡-CJ.png', im && im.naturalHeight); ok('两张图固定用经典角色图', src.length > 0 && src.every(x => /^img\/[\w-]+\.png$/.test(x)), src.slice(0, 3)); B('← CJ').click(); ok('返回个人页', sh().includes('各板子'));
 Object.defineProperty(HTMLImageElement.prototype, 'src', pd); artSkin = art0; const gen = makeCard('CJ'); close_(); await gen; ok('生成时关掉就不再弹出', !document.querySelector('#bg').classList.contains('show')); stR = 'all'; close_();}
 // 名单里 Jerry 换成 Jerome（v126）：是两个人，旧的 Jerry 成绩不并过去
 {localStorage.removeItem('lrs-stats'); saveHist([]); S.log = []; const T1 = Date.now() - 9e7, j = (i, a, w) => { const g = {...pg('je' + i, w), id: (T1 + i * 36e5).toString(36).slice(0, 8) + 'J' + i, end: T1 + i * 36e5 + 1}; return {...g, names: [a, '杰', ...Array(10).fill('')]}; }, js = [j(1, 'Jerry', 'good'), j(2, 'Jerry', 'wolf'), j(3, 'Jerome', 'good')];
  ltAdd(js); saveHist(js.slice(1)); const t = statsOf(statGames()).P; ok('Jerry 和 Jerome 分开计算', t.Jerry.n === 2 && t.Jerry.w === 1 && t.Jerome.n === 1 && t.Jerome.w === 1, [t.Jerry, t.Jerome]); ok('南马名单 24 位（含新人1号到6号），有 Jerome 没有 Jerry', NMG.length === 24 && NMG.slice(18).join() === '新人1号,新人2号,新人3号,新人4号,新人5号,新人6号' && cleanName('新人6号') === '新人6号' && NMG.includes('Jerome') && !NMG.includes('Jerry') && cleanName('Jerry') === 'Jerry');}
 // 个人数据图（v126）：答案都是手工算的
 {const T0 = Date.now() - 864e5, nm = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '狼一', '狼二', '狼三', '狼四'], g = (i, side, log, seats = {}, x = {}) => ({id: (T0 + i * 36e5).toString(36).slice(0, 8) + 'R' + i, end: T0 + i * 36e5 + 1, board: 'std', day: 2, win: {side}, names: nm, jk: [], seats: deck.map((k, j) => ({n: j + 1, role: k, dead: null, at: '', ...(seats[j + 1] || {})})), log, ...x}), d1 = x => ({t: '第1天', x}), d2 = {t: '第2天', x: '投票放逐：无人'};
 const A = g(1, 'good', [d1('警长投票：9号 3票（10号、2号、11号）｜1号 2票（3号、12号）'), d1('警长投票（PK）：1号 1票（10号）'), d1('警长竞选：上警 1、9、4号，退水 4号 → 9号 狼一 当选警长'), d1('放逐投票：9号 2票（1号\u{1F396}、2号）｜5号 2票（3号、10号）'), d1('放逐投票（PK）：1号 1票（12号）'), d2], {9: {dead: 'boom', at: '第2天'}, 3: {dead: 'night', at: '第1夜'}}),
  B2 = g(2, 'wolf', [d1('警长投票：1号 2票（9号、10号）'), d1('警长竞选：上警 1、2号 → 1号 甲 当选警长'), {t: '第2天', x: '放逐投票：9号 2票（3号、12号）'}, d2]), C2 = g(3, 'wolf', [d1('警长竞选：上警 — → 警徽流失'), d2], {}, {jk: [{n: 2, e: 'kill', t: 9}, {n: 2, e: 'kill', t: 5}]}), GS = [A, B2, C2], v = (n, k) => rdOf(GS, n).o[k].join('/');
 ok('上警率：没录名单的局不算；退水也算上过警', v('甲', 'gpol') === '2/2' && v('丁', 'gpol') === '1/2' && v('狼一', 'wpol') === '1/2', [v('甲', 'gpol'), v('丁', 'gpol'), v('狼一', 'wpol')]);
 ok('抢警徽率', v('狼一', 'badge') === '1/1' && v('狼二', 'badge') === '0/0'); ok('冲锋率：警长票投狼、第 1 天放逐票投好人；警上没狼、PK、第 2 天都不算', v('狼二', 'rush') === '2/2' && v('狼四', 'rush') === '0/1' && v('狼一', 'rush') === '0/0', [v('狼二', 'rush'), v('狼四', 'rush')]);
 ok('自爆率', v('狼一', 'boom') === '1/3' && v('狼二', 'boom') === '0/3'); ok('存活率', v('狼一', 'wl') === '11/12' && v('丙', 'live') === '8/12' && v('狼一', 'live') === '11/12', [v('狼一', 'wl'), v('丙', 'live')]);
 ok('胜率：好人、神职、平民、狼人', v('甲', 'gwin') === '1/3' && v('甲', 'god') === '1/3' && v('甲', 'vil') === '0/0' && v('戊', 'vil') === '1/3' && v('狼一', 'wwin') === '2/3'); ok('投票准确率、站边率、技能准确率和统计页一致', v('甲', 'vote') === '1/1' && v('丙', 'vote') === '1/2' && v('乙', 'side') === '1/2' && v('丙', 'side') === '1/2' && v('甲', 'side') === '1/1' && ['甲', '乙', '丙'].every(n => { const p = statsOf(GS).P[n]; return v(n, 'side') === p.sg + '/' + p.sv; }) && v('乙', 'skill') === '1/2' && rdOf(GS, '乙').gk[0].join() === 'witch,1,2', [v('甲', 'vote'), v('乙', 'side'), v('乙', 'skill')]);
 {const c = {...A, log: [...A.log.slice(0, 4), d1('更正：取消 5号 的放逐'), d1('放逐投票：9号 1票（10号）'), d2]}; ok('更正后重记的放逐票，只算最后一次', rdOf([c], '狼二').o.rush.join('/') === '1/2' && rdOf([c], '甲').o.side.join('/') === '0/0', rdOf([c], '狼二').o.rush);} ok('没分胜负的不算', rdOf([{...A, win: null}], '甲').o.gwin[1] === 0); const nb = rdOf([{...A, seats: A.seats.map(s => s.n === 9 ? {...s, role: 'beauty', dead: null} : s)}], '狼一'); ok('不能自爆的狼不算自爆率', nb.o.boom[1] === 0 && nb.o.wwin[1] === 1);
 localStorage.removeItem('lrs-stats'); saveHist([]); ltAdd(GS); const old = rdOf(statGames(), '狼一').o; ok('只剩成绩的旧局：胜率、自爆照算，过程不算', old.wwin.join('/') === '2/3' && old.boom.join('/') === '1/3' && old.wpol[1] === 0 && old.wl[1] === 0 && rdOf(statGames(), '乙').o.skill.join('/') === '1/2', old);
 saveHist(GS); const tx = () => document.querySelector('#rdw').textContent, lb = () => document.querySelector('#rdw svg').getAttribute('aria-label'); openPlayer('狼一'); ok('个人页默认全部数据，没有的项写没有记录', lb().startsWith('存活率 92%，狼人胜率 67%') && lb().includes('站边率 没有记录') && tx().includes('最常拿狼人') && !/NaN|undefined/.test(tx()), lb());
 B('狼人数据').click(); ok('切到狼人数据', lb() === '上警率 50%，抢警徽率 100%，冲锋率 没有记录，存活率 92%，自爆率 33%' && document.querySelectorAll('#rdw .rp').length === 5 && document.querySelectorAll('#rdw .rp.no').length === 1, lb()); B('好人数据').click(); ok('没当过好人时有说明', tx().includes('还没有当好人') && !document.querySelector('#rdw svg'));
 openPlayer('乙'); ok('换人后回到全部数据', document.querySelector('#rdw .rdt .on').textContent === '全部数据'); saveHist([...GS, {...g(4, 'good', [d2], {}, {jk: [{n: 1, e: 'kill', t: 9}]}), names: ['乙', '甲', ...nm.slice(2)], seats: A.seats.map(s => s.n === 1 ? {...s, role: 'knight'} : s)}]); openPlayer('乙'); B('好人数据').click(); ok('技能准确率按身份分开看', lb().includes('技能准确率 67%')); const kb = [...document.querySelectorAll('#rdw .rdf button')]; kb.find(b => b.textContent === '女巫').click(); ok('只看女巫', kb.length === 3 && lb().includes('技能准确率 50%') && lb().includes('神职胜率 50%'), lb());
 const bx = document.querySelector('#rdw').getBoundingClientRect(); ok('图里文字不出格', [...document.querySelectorAll('#rdw text')].every(e => { const q = e.getBoundingClientRect(); return q.left >= bx.left && q.right <= bx.right; })); close_();}
} catch (e) { T.push('FAIL 异常 ' + e.stack); }
close_(); stR = 'all'; keep.forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)); undo.length = 0; startGame('hybrid');
return JSON.stringify({pass, fails: T});
})()
