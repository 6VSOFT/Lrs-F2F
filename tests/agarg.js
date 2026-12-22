// 觉醒石像鬼：首夜转化狼人相邻的好人、转化者阵营与技能、觉醒摄梦人摄取/行动状态/梦语出局（在页面里执行，返回 JSON）
(() => {
ADV = 0; dayAll = true;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const side = () => document.querySelector('.side').textContent;
// 1 预言家 2 女巫 3 猎人 4 守墓人 5 觉醒摄梦人 6-9 平民 10 觉醒石像鬼 11 狼王 12 狼人：与狼相邻的好人是 1、9 号
const R0 = 'seer witch hunter grave adreamer villager villager villager villager agargoyle wolfking wolf'.split(' ');
const titles = () => stepsOf().map(k => STEPS[k]().t).join(' ');
const go = k => { S.n.step = stepsOf().indexOf(k); render(); };
const setup = (o = {}) => { close_(); startGame('agarg'); R0.forEach((k, i) => S.seats[i].role = k); Object.assign(S.n, {dream: 6, knife: 0, conv: 9}, o); S.n.step = stepsOf().length - 1; settle(); };
const toNight2 = (ex = 0, o = {}) => { confirmDawn(); close_(); doExile(ex); nextNight(); Object.assign(S.n, o); settle(); };
try {
 const bd = BOARDS.agarg;
 ok('有觉醒石像鬼板子', bd && bd.name === '觉醒石像鬼' && Object.values(bd.cnt).reduce((a, b) => a + b, 0) === 12 && R.agargoyle.c === 'wolf' && R.adreamer.c === 'god');
 startGame('agarg');
 ok('首夜流程', titles() === '天黑 觉醒摄梦人 狼人 觉醒石像鬼 · 转化 女巫 预言家 猎人 守墓人 梦语者行动状态 通知转化者 天亮结算', titles());
 go('wolf'); ok('狼人环节觉醒石像鬼、狼王示意', side().includes('觉醒石像鬼、狼王请举手示意') && packWant() === 3);
 setup({conv: null});
 // 转化目标
 ok('只能转化与狼人相邻的好人', TG.conv[1](seat(1)) && TG.conv[1](seat(9)) && !TG.conv[1](seat(5)) && !TG.conv[1](seat(10)) && !TG.conv[1](seat(12)));
 go('agargoyle'); ok('不选转化不能下一步', !STEPS.agargoyle().ok);
 S.n.conv = 9; render(); ok('选了转化', STEPS.agargoyle().ok && side().includes('9号 成为转化者'));
 ok('座位标“转化”', document.querySelectorAll('.seat')[8].textContent.includes('转化'));
 S.n.conv = 5; settle(); ok('不相邻的转化目标作废', S.n.conv === null);
 S.n.conv = 9; settle();
 // 首夜预言家验转化者：好人
 S.n.check = 9; go('seer'); ok('首夜验转化者是好人', side().includes('好人'));
 // 摄梦免疫、行动状态
 S.n.knife = 6; ok('梦语者免疫狼刀', !resolve().D.includes(6));
 S.n.dream = 10; S.n.knife = 0; go('adreamEnd'); ok('首夜摄取空刀的觉醒石像鬼：有行动', side().includes('10号') && side().includes('有行动'));
 ok('首夜没有梦语出局', ![...document.querySelectorAll('.side .row span')].some(e => e.textContent === '梦语出局'));
 S.n.dream = 3; render(); ok('猎人无行动', side().includes('无行动'));
 S.n.dream = 4; ok('守墓人有行动', dreamActed(4));
 S.n.dream = 2; S.n.poison = 7; ok('女巫用药有行动', dreamActed(2)); S.n.poison = null; ok('女巫没用药无行动', !dreamActed(2));
 S.n.dream = 11; S.n.knife = 7; ok('狼刀不空刀：狼王有行动', dreamActed(11)); S.n.knife = 0; ok('空刀：狼王无行动', !dreamActed(11));
 go('convNote'); ok('天亮前通知转化者', side().includes('轻拍 9号'));
 // 天亮：转化者成为狼人阵营
 S.n.dream = 6; S.n.knife = 7; setup({knife: 7}); confirmDawn(); close_();
 ok('天亮后转化者算狼人', S.conv === 9 && isWolf(seat(9)) && !canBoom(seat(9)));
 ok('记录转化', S.log.some(l => l.x.includes('觉醒石像鬼：转化 9号')));
 ok('转化者不占平民坑位', document.querySelector('.st.v b').textContent === '2' && document.querySelector('.st.w b').textContent === '4', [document.querySelector('.st.v b').textContent, document.querySelector('.st.w b').textContent]);
 ok('座位标转化者', document.querySelectorAll('.seat')[8].textContent.includes('转化者'));
 // 第一天放逐转化者：守墓人验出狼人
 doExile(9); nextNight();
 ok('第二夜流程', titles() === '天黑 转化者 觉醒摄梦人 狼人 女巫 预言家 守墓人 梦语者行动状态 猎人 天亮结算', titles());
 go('grave'); ok('守墓人验出转化者是狼人', side().includes('9号') && side().includes('狼人'));
 go('convKnife'); ok('转化者出局：空喊', side().includes('已出局'));
 ok('不能连续两晚摄取同一人', !TG.dream[1](seat(6)) && TG.dream[1](seat(5)));
 // 梦语出局
 S.n.dream = 3; S.n.dkill = true; settle(); go('adreamEnd');
 ok('第二晚可以梦语出局', side().includes('梦语出局') && side().includes('3号 出局'));
 const r = resolve(); ok('梦语出局：猎人出局不能开枪', r.C[3] === 'dreamkill' && noShoot(3) === '被梦语出局');
 go('hunter'); ok('猎人环节显示不能开枪', side().includes('被梦语出局'));
 ok('座位标“梦语出局”', document.querySelectorAll('.seat')[2].textContent.includes('梦语出局'));
 // 女巫：解药用过后不告知刀口
 S.used.anti = true; S.n.knife = 6; go('witch'); ok('解药用过不告知刀口', side().includes('不告知刀口') && !side().includes('【6】号'));
 // 转化者带着技能；其他狼人都出局后失去技能、带刀
 setup({conv: 1}); toNight2(0);
 ok('转化的预言家仍能查验', !blocked('seer') && isWolf(seat(1)));
 go('convKnife'); ok('其他狼人在场：转化者未带刀', side().includes('未带刀'));
 go('wolf'); ok('狼人环节提示转化者不在狼窝', side().includes('不在狼窝'));
 [10, 11, 12].forEach(x => { S.seats[x - 1].dead = 'exile'; S.seats[x - 1].at = '第1天'; }); settle();
 ok('其他狼人都出局：游戏没结束', !S.win);
 ok('转化者失去技能、入狼窝', convLost() && blocked('seer') === 'conv' && inPack(seat(1)));
 go('convKnife'); ok('转化者带刀', side().includes('带刀 · 大拇指'));
 go('seer'); ok('预言家环节写明失去技能', side().includes('失去原有技能'));
 S.seats[0].dead = 'exile'; S.seats[0].at = '第1天'; settle(); ok('转化者出局后好人获胜', S.win && S.win.side === 'good');
 // 转化者没见面：狼人数 ≥ 神民数也不屠城；转化者入狼窝后才算
 setup({conv: 1}); toNight2(0); [2, 6, 7, 8].forEach(x => { S.seats[x - 1].dead = 'exile'; S.seats[x - 1].at = '第1天'; }); settle();
 ok('转化者不在狼窝：不屠城', !S.win && !convLost());
 // 速查
 ok('速查有两个新身份说明', roleInfo('agargoyle').includes('转化') && roleInfo('adreamer').includes('梦语'));
 // 转化者是猎人：他开枪带走最后一名狼人后，这一枪仍有效，仍可更正
 setup({conv: 3}); confirmDawn(); close_(); S.conv = 3; [10, 11].forEach(n => { seat(n).dead = 'night'; seat(n).at = '第1夜'; }); seat(3).dead = 'exile'; seat(3).at = '第1天'; shoot(3, 12);
 ok('转化者开枪带走最后一狼后仍可更正', convLost() && seat(12).dead === 'shot' && !noGun(seat(3)) && document.querySelector('#app').innerHTML.includes('revokeShot(3)'), noGun(seat(3)));
 revokeShot(3); ok('更正后目标恢复、可重新开枪', !seat(12).dead && !seat(3).shot && !noGun(seat(3)));
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
close_();
return JSON.stringify({pass, fails: T});
})()
