// 世界杯板子：规则用例（在页面里执行，返回 JSON）
(() => {
ADV = 0; dayAll = true;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const B = t => [...document.querySelectorAll('button')].find(b => b.textContent.includes(t) && !b.disabled && !(b.closest('#sheet') && !document.querySelector('#bg.show')));
const pkb = n => [...document.querySelectorAll('.pk button')].find(x => x.querySelector('b').textContent == String(n));
const rowOf = l => { const rs = [...document.querySelectorAll('.side .row')]; return rs.find(x => x.querySelector('span').textContent === l) || rs.find(x => x.querySelector('span').textContent.startsWith(l)); };
const rb = l => { const r = rowOf(l); return r && r.querySelector('button'); };
const side = () => document.querySelector('.side').textContent;
// 1 Haaland 2 VAR 3 裁判 4 守门员 5-8 球员 9 Mbappe 10 狼守门员 11-12 狼
const D0 = 'haaland var referee keeper villager villager villager villager mbappe gkwolf wolf wolf'.split(' ');
const setup = (o = {}) => { close_(); startGame('worldcup'); D0.forEach((k, i) => S.seats[i].role = k); Object.assign(S.n, o); S.n.step = stepsOf().length - 1; settle(); close_(); };
const dawn = () => { confirmDawn(); close_(); };
const dead = n => !!S.seats[n - 1].dead;
const nightN = (o = {}) => { if (S.night) dawn(); if (!S.d) doExile(0); nextNight(); Object.assign(S.n, o); S.n.step = stepsOf().length - 1; settle(); close_(); };
const at = k => { S.n.step = stepsOf().indexOf(k); render(); };
const sc = () => wcScore();
try {
 const bd = BOARDS.worldcup;
 ok('世界杯板子 12 人', Object.values(bd.cnt).reduce((a, b) => a + b, 0) === 12 && bd.name === '世界杯');
 ok('夜间顺序', [].concat(bd.n2).join(' ') === 'close wolf mbappe haaland var referee keeper gkwolf dawn', bd.n2);
 ok('Mbappe 不和狼队见面', !bd.pack.includes('mbappe') && bd.pack.includes('gkwolf'));
 // 队长对决：被踢的一方得分
 const duel = (h, m) => { setup({hK: h, mK: m}); return wcDuel(); };
 ok('进攻对防守：防守方得分', (d => d.w === 1 && d.g === 0)(duel('atk', 'def')));
 ok('防守对进攻：防守方得分', (d => d.g === 1 && d.w === 0)(duel('def', 'atk')));
 ok('防守对补水：补水方得分', (d => d.w === 1)(duel('def', 'hyd')));
 ok('补水对进攻：进攻方得分', (d => d.w === 1)(duel('hyd', 'atk')));
 ok('进攻对补水：进攻方得分', (d => d.g === 1)(duel('atk', 'hyd')));
 ok('同招不得分', ['atk', 'def', 'hyd'].every(x => { const d = duel(x, x); return !d.g && !d.w; }));
 setup({hK: 'atk', mK: 'def'}); dawn(); ok('对决分天亮后累计', S.wc.w === 1 && sc().w === 1 && S.log.some(l => l.x.includes('队长对决')));
 // 互攻
 setup({hK: 'atk', hM: true, hT: 9, mK: 'def'}); dawn(); ok('互攻点中对面队长 +2，出招照算', S.wc.g === 2 && S.wc.w === 1 && S.wc.ma.h, S.wc);
 ok('得分原因写进记录', S.log.some(l => l.x.includes('Haaland 互攻点中 Mbappe，好人 +2')) && wcWhy().some(t => t.includes('互攻点中')) && wcWhy().some(t => t.includes('狼人 +1')));
 nightN({hM: true, hT: 9}); ok('互攻整局一次', !S.n.hM && wcMoves('hK').length === 3 && !wcMoves('hK').some(m => m[0] === 'ma'));
 setup({mK: 'atk', mM: true, mT: 5, hK: 'atk'}); dawn(); ok('互攻没点中不得分，也算用过', S.wc.w === 0 && S.wc.g === 0 && S.wc.ma.m);
 setup(); at('haaland'); ok('队长没出招不能下一步', !B('下一步') && !!rowOf('出招')); rb('出招').click(); ok('出招只有三选一', [...document.querySelectorAll('#sheet .opts button')].map(b => b.textContent).join() === '进攻,防守,补水');
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent === '进攻').click(); ok('出招后可以下一步，互攻默认不发动', S.n.hK === 'atk' && !S.n.hM && !!B('下一步'));
 rb('互攻').click(); ok('发动互攻要再点号码', S.n.hM && S.n.hK === 'atk' && !!rowOf('互攻点') && !B('下一步')); rb('互攻点').click(); pkb(9).click(); ok('点完号码可下一步', S.n.hT === 9 && !!B('下一步'));
 ok('房间模式：互攻是开关', stepActs(STEPS.haaland()).some(a => a.ty === 'tog' && a.f === 'hM'));
 // VAR
 setup({vc: [11, 5]}); ok('不同阵营为犯规', wcFoul(11, 5)); ok('同阵营没犯规', !wcFoul(5, 6) && !wcFoul(11, 10)); ok('Mbappe 算好人阵营', !wcFoul(9, 5) && wcFoul(9, 11));
 at('var'); ok('VAR 显示结果', side().includes('11、5号：犯规'));
 // 裁判
 setup({knife: 6, anti: true}); dawn(); ok('吹哨判狼刀无效', !dead(6) && S.used.anti);
 setup({knife: 3, anti: true}); dawn(); ok('首夜被刀不能自吹', dead(3));
 setup({knife: 3}); at('referee'); ok('首夜被刀可以发红卡', !!rowOf('红卡') && side().includes('不能自吹'));
 setup({knife: 3, red: 11}); dawn(); ok('红卡直接罚下', dead(11) && S.wc.red && sc().g === 1, sc()); ok('座位显示红牌罚下、记录写明原因', document.querySelectorAll('.seat')[10].textContent.includes('红牌罚下') && S.log.some(l => l.x.includes('11号（狼人）吃红卡罚下，好人 +1')));
 setup({knife: 6, red: 11}); dawn(); ok('没被刀不能发红卡', !dead(11) && !S.wc.red);
 setup({yc: 12}); dawn(); ok('第一张黄牌不出局', !dead(12) && S.wc.yc[12] === 1); ok('座位显示黄牌 1 张', document.querySelectorAll('.seat')[11].textContent.includes('黄牌 1 张'));
 nightN({yc: 12}); dawn(); ok('第二张黄牌出局并计分', dead(12) && S.seats[11].wco === 'yellow' && sc().g === 1, sc());
 setup({yc: 5}); dawn(); nightN({yc: 5}); dawn(); ok('好人吃两黄出局，狼人 +1', dead(5) && sc().w === 1);
 setup(); at('referee'); ok('裁判每晚须决定黄牌', !B('下一步'));
 // 哨子和黄牌二选一
 setup({knife: 6, yc: 12}); at('referee'); rb('哨子').click(); ok('吹哨后黄牌清空并锁定', S.n.anti && S.n.yc === 0 && rb('黄牌').disabled && side().includes('不能再发黄牌') && !!B('下一步'));
 ok('口令写明二选一', side().includes('二选一'));
 rb('哨子').click(); ok('取消吹哨后可以发黄牌', !S.n.anti && !rb('黄牌').disabled);
 setup({knife: 6, anti: true, yc: 12}); ok('同时录入：黄牌作废', S.n.anti && S.n.yc === 0); dawn(); ok('吹哨那晚没有黄牌', !dead(6) && !S.wc.yc[12]);
 // 计分：放逐计分，狼刀不计
 setup(); dawn(); doExile(11); ok('放逐计分写进记录', S.log.some(l => l.x.includes('比分：11号（狼人）被放逐，好人 +1')) && document.querySelector('.side').textContent.includes('被放逐，好人 +1'));
 setup({knife: 5}); dawn(); ok('狼刀不计分', dead(5) && sc().g === 0 && sc().w === 0);
 doExile(11); ok('放逐狼人好人 +1', sc().g === 1);
 setup(); dawn(); doExile(6); ok('放逐好人狼人 +1', sc().w === 1);
 revokeExile(); ok('更正放逐后分数回退', sc().w === 0);
 setup(); dawn(); doExile(9); ok('放逐 Mbappe 算狼人出局', sc().g === 1);
 // 先得 5 分获胜
 setup(); S.wc.g = 4; dawn(); doExile(11); ok('好人先得 5 分获胜', S.win && S.win.side === 'good' && S.win.why.includes('5 分'));
 setup(); S.wc.w = 4; dawn(); doExile(6); ok('狼人先得 5 分获胜', S.win && S.win.side === 'wolf' && S.win.why.includes('5 分') && winText().startsWith('狼人获胜'));
 setup(); S.seats[4].dead = S.seats[5].dead = S.seats[6].dead = 'night'; settle(); nightN({knife: 8}); dawn(); ok('屠边仍然获胜', S.win && S.win.side === 'wolf' && S.win.why === '平民全体出局');
 // 守门员看比分
 setup(); S.wc.g = 1; S.n.hK = 'hyd'; S.n.mK = 'def'; at('keeper'); ok('守门员看到比分（含今晚对决）', side().includes('比分：好人 2 : 0 狼人'));
 at('gkwolf'); ok('狼守门员也看到比分', side().includes('比分：好人 2 : 0 狼人'));
 // Mbappe 不刀人
 setup(); ok('Mbappe 不在狼队', !inPack(seat(9)) && inPack(seat(10))); S.seats[9].dead = S.seats[10].dead = S.seats[11].dead = 'night'; settle(); nightN({}); at('wolf'); ok('狼队全灭时 Mbappe 不带刀', !side().includes('带刀'));
 // 首夜录入狼队
 close_(); startGame('worldcup'); at('wolf'); ok('首夜狼队含狼守门员', side().includes('狼人 0/3') && !!rowOf('狼队守门员'));
 ok('身份说明', !!RI.haaland && !!RI.mbappe && !!RI.referee && !!RI.var);
 setup(); render(); ok('白天显示比分', (dawn(), side().includes('比分：好人 0 : 0 狼人')));
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
close_();
return JSON.stringify({pass, fails: T});
})()
