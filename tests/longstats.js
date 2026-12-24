// 长期成绩：超过 20 局仍计入统计、按开局日期归月、备份合并、删除、撤销、坏数据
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
 for (const g of G) { ltAdd([g]); saveHist([g, ...loadHist()]); }
 ok('历史只留 20 局', loadHist().length === 20); const t = statsOf(statGames());
 ok('统计含全部 50 局', t.gs.length === 50 && t.fin.length === 50 && t.good === full.good, [t.gs.length, t.good]);
 ok('各玩家成绩与完整记录逐项相同', Object.keys(full.P).length === 9 && Object.keys(full.P).every(n => CK.every(k => (t.P[n][k] || 0) === (full.P[n][k] || 0))), [t.P['天天'], full.P['天天']]);
 ok('同名两人合并后仍一致', t.P['帅哥'].n === 100); ok('各板子局数', t.by.std.length === full.by.std.length && t.by.beauty.length === full.by.beauty.length);
 ok('每局不超过 1.5KB', localStorage.getItem('lrs-stats').length / 50 < 1500, localStorage.getItem('lrs-stats').length / 50);
 // Excel 四张表照常
 const sheets = statSheets(t); ok('Excel 对局表含旧局的名字和身份', sheets[3].rows.length === 51 && sheets[3].rows[50][4].includes('天天') && sheets[3].rows[50][4].includes('预言家') && sheets[3].rows[50][12].includes('放逐出局'), sheets[3].rows[50]);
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
 ok('统计页有座位和搭档', !!document.querySelector('#sheet .sg12 .top') && document.querySelectorAll('#sheet .pa li').length > 0 && sheets.map(x => x.name).join() === '总览,各板子,玩家,对局,搭档,座位', sheets.map(x => x.name));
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
} catch (e) { T.push('FAIL 异常 ' + e.stack); }
close_(); stR = 'all'; keep.forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)); undo.length = 0; startGame('hybrid');
return JSON.stringify({pass, fails: T});
})()
