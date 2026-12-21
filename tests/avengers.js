// 复仇者联盟板子：规则用例（在页面里执行，返回 JSON）
(() => {
ADV = 0; dayAll = true;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const B = t => [...document.querySelectorAll('button')].find(b => b.textContent.includes(t) && !b.disabled && !(b.closest('#sheet') && !document.querySelector('#bg.show')));
const pkb = n => [...document.querySelectorAll('.pk button')].find(x => x.querySelector('b').textContent == String(n));
const rowOf = l => { const rs = [...document.querySelectorAll('.side .row')]; return rs.find(x => x.querySelector('span').textContent === l) || rs.find(x => x.querySelector('span').textContent.startsWith(l)); };
const side = () => document.querySelector('.side').textContent;
// 1 奇异博士 2 洛基 3 美队 4 索尔 5-8 普通人 9 毁灭博士 10-12 黑法师
const D0 = 'strange loki cap thor villager villager villager villager doom wolf wolf wolf'.split(' ');
const setup = (o = {}) => { close_(); startGame('avengers'); D0.forEach((k, i) => S.seats[i].role = k); Object.assign(S.n, o); S.n.step = stepsOf().length - 1; settle(); close_(); };
const dawn = () => { confirmDawn(); close_(); };
const dead = n => !!S.seats[n - 1].dead;
const nightN = (o = {}) => { if (S.night) dawn(); if (!S.d) doExile(0); nextNight(); Object.assign(S.n, o); S.n.step = stepsOf().length - 1; settle(); close_(); };
const at = k => { S.n.step = stepsOf().indexOf(k); render(); };
try {
 const bd = BOARDS.avengers;
 ok('复仇者联盟 12 人', Object.values(bd.cnt).reduce((a, b) => a + b, 0) === 12 && bd.name === '复仇者联盟');
 ok('首夜顺序', [].concat(bd.n1).join(' ') === 'close thor wolf doom gargoyle beauty wolfking loki strange cap civ assemble dawn', bd.n1);
 ok('次夜顺序', [].concat(bd.n2).join(' ') === 'close thor wolf doom gargoyle beauty wolfking strange cap civ assemble dawn', bd.n2);
 // 黑法师第一夜不攻击
 setup({knife: 5}); ok('第一夜刀口记为空刀', S.n.knife === 0); dawn(); ok('第一夜没人被刀', !dead(5));
 // 洛基
 setup(); const lp = S.av.loki; ok('洛基得到一个黑法师和一个复仇者阵营', lp && lp.length === 2 && lp.filter(x => x >= 10).length === 1 && lp.some(x => x < 9 && x !== 2), lp);
 at('loki'); ok('洛基环节显示号码', side().includes(`告诉洛基：${lp.join('、')}号`)); ok('洛基号码保存不变', JSON.stringify(S.av.loki) === JSON.stringify(lp));
 // 奇异博士
 setup(); ok('第一晚预言家：黑法师查杀', avSeer(10) === 'wolf'); ok('盔甲在时毁灭博士验为金水', avSeer(9) === 'good');
 setup({stC: 9}); dawn(); ok('金水查验用掉盔甲', S.av.armor && avSeer(9) === 'wolf');
 setup(); nightN({}); at('strange'); ok('第二晚熊：两侧有毁灭阵营咆哮', side().includes('两侧 12、2号：咆哮'));
 nightN({stM: 9}); at('strange'); ok('第三晚通灵师验具体身份', side().includes('9号：毁灭博士'));
 nightN({stS: [9, 10, 5]}); at('strange'); ok('第四晚观星', side().includes('其中毁灭阵营 2 人'));
 nightN({}); at('strange'); ok('第五晚起退休', side().includes('退休') && !!B('下一步'));
 // 美国队长
 setup(); nightN({knife: 5, guard: 5, curse: 6}); dawn(); ok('盾挡黑魔法', !dead(5));
 setup(); nightN({}); at('doom'); ok('诅咒没选不能下一步', S.n.curse === null && !STEPS.doom().ok); S.n.curse = 0; S.n.enhT = 11; S.n.enhK = 'beauty'; settle(); close_(); at('doom'); ok('诅咒可以空过', STEPS.doom().ok && document.querySelector('.side').textContent.includes('空过')); S.n.guard = 5; S.n.knife = 5; dawn(); ok('空过：盾照常有效、记录写明', !dead(5) && S.log.some(l => l.x === '毁灭博士：诅咒空过') && !S.av.cursed.includes(0));
 setup(); nightN({knife: 5, guard: 5, curse: 5}); dawn(); ok('被诅咒的人盾无效', dead(5));
 setup(); nightN({guard: 5, curse: 6}); dawn(); nightN({}); at('cap'); document.querySelector('.side .row:last-of-type'); ok('不能连续两晚守同一人', S.lastGuard === 5);
 // 雷神索尔
 setup(); nightN({knife: 4, curse: 6}); dawn(); ok('索尔中黑魔法延迟一晚', !dead(4) && S.av.thorDie === 3);
 nightN({curse: 7}); dawn(); ok('索尔第二天亮时死亡', dead(4));
 setup(); nightN({knife: 4, guard: 4, curse: 6}); dawn(); ok('盾守住索尔就不会延迟死亡', !dead(4) && !S.av.thorDie);
 setup(); nightN({hammer: 10, curse: 6}); dawn(); ok('雷神之锤击毙', dead(10) && S.av.hammer);
 nightN({}); at('thor'); ok('雷神之锤整局一次', !rowOf('雷神之锤'));
 setup(); nightN({hammer: 3, curse: 6}); dawn(); ok('雷神之锤对美队无效', !dead(3));
 setup(); nightN({hammer: 9, curse: 6}); dawn(); ok('雷神之锤破盔甲，毁灭博士不死', !dead(9) && S.av.armor);
 setup(); S.av.armor = true; nightN({hammer: 9, curse: 6}); dawn(); ok('盔甲失效后雷神之锤击毙毁灭博士', dead(9));
 setup(); nightN({hammer: 6, curse: 6}); dawn(); ok('点到被诅咒的人反弹回索尔', dead(4) && !dead(6));
 // 能量盔甲挡黑魔法
 setup(); nightN({knife: 9, curse: 6}); dawn(); ok('盔甲挡黑魔法', !dead(9) && S.av.armor);
 nightN({knife: 9, curse: 7}); dawn(); ok('盔甲用过后再刀就死', dead(9));
 // 毁灭博士强化黑法师
 setup({enhT: 10, enhK: 'gargoyle', curse: 6}); at('doom'); ok('首夜毁灭博士看到献祭号码与强化', side().includes('阿拉斯加献祭') && !!rowOf('强化黑法师'));
 S.n.step = stepsOf().length - 1; dawn(); ok('强化后黑法师获得石像鬼能力', S.seats[9].role === 'gargoyle' && S.av.enh.gargoyle === 10);
 ok('被强化的黑法师仍占黑法师名额', left('wolf') === 0 && inPack(seat(10)));
 nightN({}); at('gargoyle'); ok('第二夜石像鬼验身份', !!rowOf('查验')); at('beauty'); ok('没强化的能力照常空喊', side().includes('还没有黑法师得到狼美人的能力') && !!B('下一步'));
 at('doom'); ok('已给的能力不再出现', !optList('enhK').some(x => x[0] === 'gargoyle'));
 ok('诅咒号码不能重复', !TG.curse[1](seat(6)) && TG.curse[1](seat(7)));
 setup(); ok('强化可以点任何人（除了自己）', TG.enhT[1](seat(7)) && TG.enhT[1](seat(1)) && !TG.enhT[1](seat(one('doom').n))); S.n.enhT = 7; S.n.enhK = 'beauty'; S.n.curse = 0; at('doom'); ok('点到非黑法师提示落空', document.querySelector('.side').textContent.includes('不是黑法师')); S.n.step = stepsOf().length - 1; dawn(); ok('落空：身份不变、能力用掉、记录写明', S.seats[6].role !== 'beauty' && !avEnhLeft().includes('beauty') && S.log.some(l => l.x.includes('落空')));
 // 强化当晚生效
 setup({enhT: 10, enhK: 'gargoyle', curse: 0}); ok('选好强化后当晚就是石像鬼', S.seats[9].role === 'gargoyle' && !!one('gargoyle')); at('gargoyle'); ok('首夜石像鬼当晚查验', !!rowOf('查验'));
 S.n.enhK = 'wolfking'; settle(); ok('改选能力：换成狼王', S.seats[9].role === 'wolfking' && !one('gargoyle')); at('wolfking'); ok('狼王当晚得知能否开枪', side().includes('开枪'));
 S.n.enhT = 11; settle(); ok('改选人：原来的换回黑法师', S.seats[9].role === 'wolf' && S.seats[10].role === 'wolfking');
 S.n.enhT = null; settle(); ok('取消强化：换回黑法师', S.seats[10].role === 'wolf' && !S.n.enhP);
 S.n.enhT = 12; S.n.enhK = 'beauty'; settle(); S.n.charm = 5; S.n.step = stepsOf().length - 1; dawn(); ok('狼美人当晚魅惑生效', S.seats[11].role === 'beauty' && S.av.enh.beauty === 12 && S.charmed === 5, S.charmed);
 setup(); nightN({}); nightN({}); nightN({}); at('doom'); ok('第四晚起不再强化', !rowOf('强化黑法师')); ok('第四晚起毁灭博士一起刀人', inPack(seat(9)));
 setup(); nightN({}); ok('第四晚前毁灭博士不刀人', !inPack(seat(9)));
 // 狼王的枪被盾挡
 setup({enhT: 10, enhK: 'wolfking', guard: 5, curse: 6}); dawn(); ok('盾守的人记录下来', S.av.shield === 5 && S.seats[9].role === 'wolfking'); doExile(10); pickShot(10); ok('狼王的枪打不到盾守的人', pkb(5).disabled && !pkb(6).disabled); close_();
 // 普通人默投与集结
 setup({cv: {5: 3, 6: 3, 7: 3, 8: 1}, curse: 6}); at('civ'); ok('普通人投票显示', side().includes('美国队长今晚 3 票，累计 3/5'));
 S.n.step = stepsOf().length - 1; dawn(); ok('累计票数', S.av.votes === 3 && !S.av.assembled);
 nightN({cv: {5: 3, 6: 3, 7: 3, 8: 2}, curse: 7}); at('assemble'); ok('累计满 5 票当晚集结', side().includes('觉醒') && avAssemble());
 S.n.step = stepsOf().length - 1; dawn(); ok('集结只一次', S.av.assembled === 2 && S.av.votes === 6); nightN({cv: {5: 3}}); ok('之后不再集结', !avAssemble());
 setup(); at('civ'); ok('普通人都投完才能下一步', !B('下一步'));
 // 奥丁神力
 setup({sac: [5, 6, 7], curse: 8}); dawn(); ok('献祭号码保存', S.av.sac.join() === '5,6,7');
 [5, 6, 7].forEach(x => { S.seats[x - 1].dead = 'exile'; S.seats[x - 1].at = '第1天'; }); settle(); doExile(0); nextNight(); ok('白天触发当夜觉醒', thorAwake());
 setup({sac: [5, 6, 7], curse: 8}); dawn(); [5, 6].forEach(x => { S.seats[x - 1].dead = 'exile'; S.seats[x - 1].at = '第1天'; }); doExile(0); nextNight(); S.n.knife = 7; S.n.curse = 1; S.n.step = stepsOf().length - 1; settle(); dawn();
 ok('夜里触发：下一夜还没觉醒', dead(7) && (nightN({}), !thorAwake())); nightN({}); ok('隔一夜觉醒', thorAwake());
 at('thor'); ok('觉醒后有奥丁神力', !!rowOf('奥丁神力'));
 S.n.odin = [9, 10, 11, 5]; render(); ok('奥丁神力显示人数', side().includes('其中毁灭阵营 3 人'));
 S.n.odin = [9, 10, 11, 12]; S.n.step = stepsOf().length - 1; settle(); dawn(); ok('4 人全中复仇者获胜', S.win && S.win.side === 'good' && S.win.why.includes('奥丁'));
 // 屠边
 setup(); [5, 6, 7].forEach(x => { S.seats[x - 1].dead = 'exile'; S.seats[x - 1].at = '第1天'; }); settle(); nightN({knife: 8, curse: 1}); dawn(); ok('普通人全灭毁灭阵营获胜', S.win && S.win.side === 'wolf');
 ok('身份说明', !!RI.strange && !!RI.loki && !!RI.cap && !!RI.thor && !!RI.doom);
 setup({enhT: 10, enhK: 'wolfking', curse: 0}); at('loki'); { const p = S.av.loki, mg = S.seats.filter(x => ['wolf', 'wolfking'].includes(x.role)).map(x => x.n); ok('首夜强化后洛基仍拿到两个号码', !!p && p.length === 2 && p.filter(x => mg.includes(x)).length === 1 && STEPS.loki().ok, p); }
 setup({enhT: 10, enhK: 'beauty', curse: 0}); pickOne('beauty'); pkb(11).click(); ok('改指认狼美人，强化记录跟着改', S.seats[10].role === 'beauty' && S.seats[9].role === 'wolf' && S.n.enhT === 11 && JSON.stringify(S.n.enhP) === '[11,"beauty"]', S.n); dawn(); ok('改指认后记录强化的是新号码', S.av.enh.beauty === 11 && S.log.some(l => l.x.includes('强化 11号 → 狼美人')), S.av.enh);
 close_(); startGame('avengers'); at('wolf'); ok('首夜录入三位黑法师', side().includes('狼人 0/3') && side().includes('第一夜不攻击'));
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
close_();
return JSON.stringify({pass, fails: T});
})()
