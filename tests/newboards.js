// v127：15 个新板子的配置、白狼王、奇迹商人、咒狐、明牌、15 秒发言（在页面里执行，返回 JSON）
(async () => {
const _a = ADV; ADV = 0; dayAll = true; const F = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else F.push('✗ ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const app = () => document.querySelector('#app').innerText, sh = () => document.querySelector('#sheet').innerText, side = () => document.querySelector('.side').innerText;
const go = (bd, l) => { close_(); startGame(bd); home = false; l.split(' ').forEach((k, i) => S.seats[i].role = k); S.n.knife = 0; settle(); };
const dawn = () => { S.n.step = stepsOf().length - 1; confirmDawn(); close_(); if (electing()) sheriff_(0); settle(); close_(); }, next = () => { if (!S.d) exile_(0); settle(); nextNight(); close_(); S.n.knife = 0; settle(); };
const step = k => { S.n.step = stepsOf().indexOf(k); render(); return document.querySelector('.wiz').innerText; };
const out = (...a) => { a.forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); settle(); };
const pickable = () => [...document.querySelectorAll('#sheet .pk button')].filter(b => !b.disabled).map(b => +b.querySelector('b').textContent);
const seatBtn = n => [...document.querySelectorAll('#sheet .pk button')].find(b => +b.querySelector('b').textContent === n).click(), B = t => [...document.querySelectorAll('#sheet button')].find(b => b.textContent.includes(t));
try {
 // 配置：人数、狼数，首夜每个要确认身份的角色都会叫到
 const N = {hguard: [12, 4], beautyh: [12, 4], agargg: [12, 3], ww7: [7, 2], ww8: [8, 3], ww10: [10, 3], whitewolf: [12, 4], wwknight: [12, 4], ww15: [12, 4], won6: [6, 2], won10: [10, 3], wonder: [12, 4], cfox10: [10, 3], cfox: [12, 4], cfoxcrow: [12, 3], open6: [6, 2], dark6: [6, 2], hunt6: [6, 2], cloud6: [6, 2], last8: [8, 3], fast10: [10, 3], beauty10: [10, 3], mask10: [10, 3], hunt10: [10, 3], hid10: [10, 3], agar10: [10, 2], agd10: [10, 2], awk10: [10, 3], awk: [12, 4]};
 for (const [k, [n, w]] of Object.entries(N)) { startGame(k); close_(); const c = BD().cnt, t = Object.values(c).reduce((a, b) => a + b, 0), wn = Object.entries(c).reduce((a, [x, v]) => a + (R[x].c === 'wolf' ? v : 0), 0);
  ok(k + ' 人数、狼数', t === n && NS() === n && wn === w && document.querySelectorAll('.seat').length === n, [t, NS(), wn]);
  const miss = Object.keys(c).filter(x => x !== 'villager' && x !== BD().fill && !BD().n1.includes(x) && !BD().pack.includes(x)); ok(k + ' 首夜叫全角色', !miss.length, miss);
  ok(k + ' 每步都有内容', stepsOf().every((x, i) => { S.n.step = i; render(); return document.querySelector('.wiz').innerText.length > 10; }) && !/undefined|NaN/.test(app()));
  openGuide(k); ok(k + ' 身份速查', Object.keys(c).every(x => sh().includes(R[x].n)) && !/undefined/.test(sh())); close_(); }
 // ---------- 白狼王 ----------
 const WW = 'wolf wolf wolf whitewolf villager villager villager villager seer witch hunter guard';
 go('whitewolf', WW); dawn(); askBoom(1); ok('普通狼人自爆不问带人', !!S.d && S.d.boom === 1 && !S.d.take);
 go('whitewolf', WW); dawn(); askBoom(4); ok('白狼王自爆先问带走谁', sh().includes('带走谁') && !pickable().includes(4) && pickable().length === 11, pickable()); seatBtn(11);
 ok('带走猎人', seat(4).dead === 'boom' && seat(11).dead === 'ww' && S.d.take === 11 && S.log.some(l => l.x.includes('白狼王带走：11号')), [seat(4).dead, seat(11).dead]); close_(); render();
 ok('白天面板写明带走、没有遗言', side().includes('带走') && side().includes('没有出局发言') && !side().includes('遗言说完'), side().slice(0, 300)); ok('被带走的猎人可以开枪', !noGun(seat(11)) && side().includes('开枪'));
 ok('总结有带走', sumRows(S).some(r => r.it.some(i => /带走/.test(i.t)))); ok('复盘标出带走', JSON.stringify(rvSteps(S)).includes('带走'));
 doRevive(3); close_(); ok('更正白狼王自爆，两人都恢复', !seat(4).dead && !seat(11).dead && !S.d);
 askBoom(4); seatBtn(9); close_(); doRevive(8); close_(); ok('只更正被带走的人，自爆保留', !seat(9).dead && seat(4).dead === 'boom' && !S.d.take);
 go('whitewolf', WW); dawn(); askBoom(4); B('不带人').click(); ok('可以不带人', seat(4).dead === 'boom' && !S.d.take && S.seats.filter(s => s.dead).length === 1); doUndo(); ok('撤销自爆', !seat(4).dead);
 go('whitewolf', WW); dawn(); out(1, 2, 3); S.win = null; settle(); askBoom(4); seatBtn(5); ok('最后一狼自爆带人，好人胜', S.win && S.win.side === 'good', S.win);
 go('whitewolf', WW); dawn(); out(1, 2, 3, 5, 6, 7); askBoom(4); seatBtn(8); ok('同时带走最后一民，按狼人先达成', S.win && S.win.side === 'wolf', S.win);
 go('whitewolf', WW); S.n.poison = 4; settle(); dawn(); ok('白狼王被毒，夜里出局', seat(4).dead === 'night');
 startGame('whitewolf'); dawn; S.badgeDone = false; S.seats.forEach((s, i) => s.role = WW.split(' ')[i]); S.night = false; settle(); askBoom(4); seatBtn(9); ok('竞选中自爆：先选带走，再处理警徽', sh().includes('警徽怎么处理') && sh().includes('带走')); B('警徽流失').click(); ok('警徽流失、带走都记下', S.badgeLost && seat(9).dead === 'ww'); close_();
 // ---------- 诸神黄昏、明牌、屠城 ----------
 const G8 = 'wolfking whitewolf ghost seer witch hunter guard idiot';
 go('ww8', G8); S.n.knife = 5; S.n.anti = true; settle(); ok('女巫首夜可自救', S.n.anti); dawn(); ok('无警长、明牌提示', !electing() && side().includes('明牌'), side().slice(0, 200)); out(4); ok('屠城板，一神出局不结束', !S.win, S.win); out(5, 6, 7, 8); ok('神职全部出局，狼人胜', S.win && S.win.side === 'wolf' && !/平民/.test(S.win.why), S.win);
 openGuide('ww8'); ok('速查写明牌、没有平民', sh().includes('明牌') && !sh().includes('和平民')); close_();
 // ---------- 15 秒 ----------
 startGame('ww15'); close_(); ok('快言快语 15 秒', tms.every(t => t.dur === 15 && t.left === 15e3) && lwTime([1]).includes('15 秒') && tmLow(tms[0]) === 5e3, tms.map(t => t.dur)); startGame('std'); close_(); ok('换回普通板恢复 2 分、1 分 30 秒', tms[0].dur === 120 && tms[1].dur === 90 && lwTime([1]).includes('1 分 30 秒') && tmLow(tms[1]) === 3e4);
 // ---------- 奇迹商人 ----------
 const WD = 'wonder seer witch guard villager villager villager villager wolf wolf wolf wolfking';
 go('wonder', WD); ok('第一个睁眼', stepsOf()[1] === 'wonder'); step('wonder'); pickOne; pickTrade(); ok('不能选自己', !pickable().includes(1) && pickable().length === 11); seatBtn(5); ok('三种技能，没有猎枪', ['查验', '毒药', '守护'].every(t => !!B(t)) && !B('猎枪')); B('毒药').click();
 ok('记下幸运儿', S.n.trade.n === 5 && S.n.trade.skill === 'poison'); ok('幸运儿步骤：轻拍', step('lucky').includes('轻拍')); const bn = () => [...document.querySelectorAll('.wf button')].find(b => b.classList.contains('pri')); ok('没录使用或不使用，不能下一步', !!bn().disabled);
 S.n.lpoison = 9; settle(); ok('录了就能下一步', !bn().disabled); ok('当晚能用毒药', resolve().D.join() === '9', resolve().D); dawn(); ok('用掉', S.lucky.used && seat(9).dead); next(); ok('用过后不能再用', !luOk() && (step('lucky'), !document.querySelector('.wiz [onclick*=lpoison]')));
 go('wonder', WD); S.n.trade = {n: 9, skill: 'check'}; settle(); ok('选到狼人：不拍', step('lucky').includes('不拍')); dawn(); ok('选到狼人，奇迹商人出局', seat(1).dead && !S.lucky, S.lucky);
 go('wonder', WD); S.n.trade = {n: 5, skill: 'guard'}; S.n.knife = 6; S.n.lguard = 6; settle(); ok('幸运儿守护挡刀', !resolve().D.length); S.n.anti = true; settle(); ok('守护加解药：同守同救死亡', resolve().D.join() === '6', resolve().D); S.n.anti = false; S.n.poison = 6; settle(); ok('守护挡不住毒药', resolve().D.join() === '6');
 go('wonder', WD); S.n.trade = {n: 4, skill: 'guard'}; S.n.guard = 6; settle(); ok('幸运儿是守卫：不能重复守同一人', !TG.lguard[1](seat(6)) && TG.lguard[1](seat(7))); S.n.lguard = 7; settle(); dawn(); next(); ok('第二晚守卫不能守昨晚两次守过的人', !TG.guard[1](seat(6)) && !TG.guard[1](seat(7)) && TG.guard[1](seat(8)));
 go('wonder', WD); S.n.trade = {n: 2, skill: 'check'}; S.n.check = 9; settle(); ok('幸运儿是预言家：不能重复验', !TG.lcheck[1](seat(9)) && TG.lcheck[1](seat(10)) && !TG.lcheck[1](seat(2))); S.n.lcheck = 10; settle(); dawn(); ok('幸运儿查验写进记录', S.log.some(l => /幸运儿.*10号 → 狼人/.test(l.x)), S.log.slice(-6));
 go('wonder', WD); S.n.trade = {n: 3, skill: 'poison'}; S.n.poison = 9; settle(); ok('幸运儿是女巫：不能重复毒', !TG.lpoison[1](seat(9))); S.n.lpoison = 10; settle(); ok('两瓶毒各毒一人', resolve().D.join() === '9,10');
 go('wonder', WD); S.n.trade = {n: 5, skill: 'poison'}; S.n.lpoison = 9; settle(); S.n.trade = {n: 5, skill: 'guard'}; settle(); ok('改了技能，多余录入清掉', S.n.lpoison === null); S.n.trade = null; S.n.lguard = 3; settle(); ok('取消幸运儿，录入清掉', S.n.lguard === null);
 for (const [sk, f] of [['check', 'lcheck'], ['poison', 'lpoison'], ['guard', 'lguard']]) { go('wonder', WD); S.seats[0].role = null; S.n.trade = {n: 5, skill: sk}; S.n[f] = 9; settle(); const had = S.n[f] === 9; S.seats[4].role = 'wonder'; settle(); ok('幸运儿后来录成商人：交易和录入都作废 ' + sk, had && S.n.trade === null && S.n[f] === null, [had, S.n.trade, S.n[f]]); }
 go('wonder', WD); S.n.trade = {n: 5, skill: 'guard'}; S.n.lguard = 0; settle(); dawn(); next(); ok('没用的技能留到第二晚', !!luOk()); seat(5).dead = 'exile'; seat(5).at = '第1天'; settle(); ok('幸运儿出局后不能用', !luOk());
 go('bros', 'merchant seer witch guard villager villager villager villager wolf wolf elder younger'); S.lucky = {n: 2, skill: 'check', day: 0, used: false}; S.n.check = 9; ok('黑市商人板不受奇迹商人的限制', TG.lcheck[1](seat(9)) && TSK.merchant.join() === 'check,poison,gun');
 // ---------- 咒狐 ----------
 const CF = 'cfox seer witch hunter idiot villager villager villager wolf wolf wolf wolf';
 go('cfox', CF); S.n.knife = 1; settle(); ok('狼刀无效', !resolve().D.length && resolve().N.some(x => x.includes('咒狐被狼刀'))); S.n.poison = 1; S.n.knife = 0; settle(); ok('毒药有效', resolve().D.join() === '1');
 go('cfox', CF); S.n.check = 1; settle(); ok('预言家验出好人', step('seer').includes('好人')); ok('被查验则出局', resolve().D.join() === '1'); dawn(); ok('出局、与死讯一起公布', seat(1).dead === 'night' && !S.win);
 ok('底栏有咒狐', app().includes('咒狐') && !!document.querySelector('.st.t'));
 go('cfox', CF); dawn(); out(9, 10, 11); ok('还剩一狼，未结束', !S.win, S.win); out(12); ok('狼人全部出局，咒狐在场则咒狐胜', S.win && S.win.side === 'fox', S.win); close_(); render(); ok('胜负条写咒狐', document.querySelector('.winbar.fox') && app().includes('咒狐胜利')); showWin(); ok('胜负窗口', sh().includes('本局咒狐胜利') && !!document.querySelector('.wn.fox')); close_();
 ok('统计：咒狐一方', stat_side() === 'fox'); function stat_side() { return sideOf(seat(1)); }
 S.names = Array.from({length: 12}, (_, i) => '玩家' + 'ABCDEFGHIJKL'[i]); save(); archive(); const g = hist(S.id); ok('存进历史', g.win.side === 'fox'); const t = statsOf([g]); ok('统计局数', t.fox === 1 && t.good === 0 && t.wolf === 0 && t.P['玩家A'].fx === 1 && t.P['玩家A'].fw === 1 && t.P['玩家A'].wolf === 0 && t.P['玩家J'].ww === 0, [t.fox, t.good, t.wolf, t.P['玩家A']]);
 openStats(); ok('统计页有咒狐胜', sh().includes('咒狐胜') && !/undefined|NaN/.test(sh())); close_(); openHist(); ok('历史可按咒狐胜筛选', sh().includes('咒狐胜')); openHist(g.id); ok('历史详情', sh().includes('咒狐') && !/undefined/.test(sh())); close_();
 for (const m of ['', 'sum']) { await makeImage(g.id, m); ok('咒狐局能出图 ' + (m || '长图'), !!document.querySelector('#sheet img.lp')); } ok('单局表格写咒狐胜', JSON.stringify(gameSheets(g)).includes('咒狐')); saveHist(loadHist().filter(x => x.id !== g.id)); close_();
 go('cfox', CF); dawn(); out(6, 7); S.day = 1; next(); S.n.knife = 8; S.n.check = 1; settle(); ok('夜里预判', nightWin() && nightWin().side === 'fox', nightWin()); dawn(); ok('同一夜：平民全灭加咒狐出局，咒狐胜', S.win && S.win.side === 'fox' && S.win.why.includes('同一夜'), S.win);
 go('cfox', CF); S.n.check = 1; settle(); dawn(); out(6, 7, 8); ok('咒狐先出局，狼人屠边正常获胜', S.win && S.win.side === 'wolf', S.win);
 go('cfox', CF); S.n.check = 1; settle(); dawn(); next(); S.n.knife = 6; settle(); dawn(); out(9, 10, 11, 12); ok('咒狐前一晚出局，好人正常获胜', S.win && S.win.side === 'good', S.win);
 go('cfoxcrow', 'cfox seer witch hunter crow villager villager villager villager wolf wolf wolfking'); dawn(); ok('放逐咒狐不算好人出局', (doExile(1), !S.win)); close_();
 // ---------- v128：猎杀潜狼（全是猎人、首夜无狼刀） ----------
 go('hunt6', 'wolf wolf hunter hunter hunter hunter'); S.seats.forEach(s => s.role = null); S.seats[0].role = S.seats[1].role = 'wolf'; settle(); ok('录完狼人，其余自动补成猎人', S.seats.filter(s => s.role === 'hunter').length === 4);
 pickWolves(); ok('可以改选狼人', pickable().length === 6); close_(); ok('首夜没有刀口按钮', step('wolf').includes('首夜没有狼刀') && !document.querySelector('.wiz [onclick*=knife]') && !document.querySelector('.wiz .say').innerText.includes('袭击谁') && document.querySelector('.wiz').innerText.includes('不要问袭击谁') && !document.querySelector('.wiz').innerText.includes('录刀口')); S.n.knife = 3; settle(); ok('首夜刀口固定为空', S.n.knife === 0);
 dawn(); next(); ok('第二晚可以刀人', /袭击谁/.test(step('wolf')) && !!document.querySelector('.wiz [onclick*=knife]')); S.n.knife = 3; settle(); dawn(); ok('猎人出局可以开枪', gunners().map(s => s.n).join() === '3'); shoot(3, 4); close_(); ok('带走的猎人也能接着开枪', gunners().some(s => s.n === 4 && !s.shot) && !S.win, S.win); ok('2 狼 2 猎不算狼人胜（还能开枪）', !S.win); shoot(4, 1); close_(); exile_(5); close_(); ok('一狼一猎，仍未结束', !S.win, S.win); shoot(5, 2); close_(); ok('枪带走最后一狼，好人胜', S.win && S.win.side === 'good', S.win);
 go('last8', 'seer guard knight villager villager wolf wolf wolf'); S.n.knife = 4; settle(); ok('末日狂徒首夜无狼刀', S.n.knife === 0 && !resolve().D.length); dawn(); out(4, 5); ok('末日狂徒屠边', S.win && S.win.side === 'wolf', S.win);
 go('open6', 'seer hunter villager villager wolf wolf'); dawn(); out(3); ok('6人屠城：3 好 2 狼未结束', !S.win, S.win); out(4); ok('2 好 2 狼，屠城条件', S.win && S.win.side === 'wolf', S.win);
 // ---------- 假面之夜（五抽三） ----------
 close_(); startGame('mask10'); ok('开局先问抽到哪三张', sh().includes('抽到哪三张')); drawTap('hunter'); ok('没抽牌时算还没开局', pristine()); ok('不足三张不能确定', !!B('确定').disabled); drawTap('guard'); drawOk(); ok('抽过牌就算已开局，刷新后留在本局', !pristine()); ok('换成预女守', cntOf('guard') === 1 && cntOf('hunter') === 0 && Object.values(BD().cnt).reduce((a, b) => a + b, 0) === 10, BD().cnt);
 ok('夜里照样叫五个神职', stepsOf().join(' ') === 'close guard wolf witch seer hunter idiot dawn'); const q1 = step('hunter'); ok('没抽到的空喊，可以下一步', q1.includes('本局没有抽到猎人') && q1.includes('猎人请睁眼') && !document.querySelector('.wf .pri').disabled); ok('抽到的照常录', step('guard').includes('守护'));
 'wolf wolf wolf seer witch guard'.split(' ').forEach((k, i) => S.seats[i].role = k); S.n.knife = 7; S.n.guard = 7; settle(); ok('四个平民自动补', S.seats.filter(s => s.role === 'villager').length === 4 && !resolve().D.length); save(); ok('刷新后抽牌还在', JSON.stringify(load()) === JSON.stringify(S) && load().draw.includes('guard'));
 openDraw(['seer', 'witch', 'idiot']); drawOk(); ok('改抽白痴：守卫身份和守护清掉', !one('guard') && S.n.guard === null && S.seats.filter(s => !s.role).length === 5 && !cntOf('guard')); S.seats[5].role = 'idiot'; settle(); dawn(); openDraw(); ok('过了首夜不能改', !sh().includes('抽到哪三张') || !document.querySelector('#bg').classList.contains('show')); close_();
 for (let i = 0; i < 20; i++) { startGame('mask10'); drawRnd(); if (window._dr.length !== 3 || new Set(window._dr).size !== 3) { ok('随机抽三张', false, window._dr); break; } } ok('随机抽三张不重复', window._dr.length === 3); close_();
 openGuide('mask10'); ok('速查列出五张神职', ['预言家', '女巫', '猎人', '守卫', '白痴'].every(x => sh().includes(x)) && sh().includes('抽三张')); close_(); startGame('std'); ok('换板子不带抽牌', S.draw === null); close_();
 // 隐狼骑士：两个同伴出局后带刀
 go('hid10', 'wolf wolf hidwolf seer witch knight villager villager villager villager'); S.n.check = 3; settle(); ok('隐狼被验为好人', step('seer').includes('好人')); dawn(); out(1, 2); next(); ok('同伴全部出局，隐狼带刀', step('hidwolf').includes('带刀 · 大拇指'));
 // 10 人局转化：座位首尾相接
 go('agar10', 'villager seer witch guard grave villager villager villager wolf agargoyle'); ok('1 号和 10 号相邻，可以转化', TG.conv[1](seat(1)) && TG.conv[1](seat(8)) && !TG.conv[1](seat(4)));
 // ---------- v129：觉醒狼王 ----------
 const AW = 'wolf wolf wolf awolfking villager villager villager villager seer witch dreamer wonder';
 go('awk', AW); ok('口令每晚都问传不传', step('wolf').includes('要传狼王爪吗') && S.n.claw === null && !document.querySelector('.wf').innerText.includes('先录：传狼王爪')); pickT('claw'); ok('只能传给狼队友', pickable().join() === '1,2,3', pickable()); seatBtn(2); ok('传给 2 号', S.n.claw === 2 && nClaw(seat(2)) === 1 && nClaw(seat(4)) === 1);
 S.n.dream = 5; settle(); ok('确认开枪状态列出两人', step('awolfking').includes('2号') && step('awolfking').includes('4号') && !step('awolfking').includes('1号')); S.n.knife = 2; settle(); ok('当晚接爪当晚中刀可以开枪', noShoot(2) === ''); dawn();
 ok('接爪的人出局可开枪', gunners().map(s => s.n).join() === '2' && gunName(seat(2)) === '持爪狼人' && app().includes('持爪狼人')); shoot(2, 9); close_(); ok('带走 9 号，只能带一人', seat(9).dead === 'shot' && !gunPend(seat(2)));
 next(); ok('第二晚：不能重复传给同一人', TG.claw[1](seat(1)) && !TG.claw[1](seat(2)) && !TG.claw[1](seat(4))); S.n.claw = 3; S.n.dream = 6; settle(); dawn(); ok('两次都传出', S.claws.join() === '2,3' && nClaw(seat(4)) === 0); exile_(4); close_(); ok('觉醒狼王没有爪，不能开枪', !gunners().some(s => s.n === 4));
 next(); ok('觉醒狼王出局后口令照念', step('wolf').includes('要传狼王爪吗') && step('wolf').includes('觉醒狼王已出局')); S.n.dream = 7; settle(); dawn(); exile_(3); close_(); ok('还有狼在场，3 号可开枪', gunners().some(s => s.n === 3) && !noGun(seat(3)));
 go('awk', AW); S.n.dream = 5; settle(); dawn(); exile_(4); close_(); ackStep('n'); ackStep('x'); const dq = () => app() + [...document.querySelectorAll('.side')].map(x => x.innerText).join(); ok('两爪都在：先问第一爪', /第一爪带走谁|开枪/.test(dq()) && gunPend(seat(4)), dq()); shoot(4, 9); close_(); ok('再问第二爪', /第二爪/.test(dq()) && gunPend(seat(4)) && !S.win, dq()); shoot(4, 10); close_(); ok('带走两人', seat(9).dead === 'shot' && seat(10).dead === 'shot' && !gunPend(seat(4)) && shotTs(seat(4)).includes('9号') && shotTs(seat(4)).includes('10号'));
 revokeShot(4); ok('更正只撤最近一爪', seat(9).dead === 'shot' && !seat(10).dead && gunPend(seat(4))); shoot(4, 0); close_(); ok('第二爪可以不用', !gunPend(seat(4)) && S.log.at(-1).x.includes('第二爪不用')); doRevive(8); ok('恢复 9 号：第一爪也撤销', !seat(9).dead && !seat(4).shot && !seat(4).shot2);
 shoot(4, 1); close_(); shoot(4, 5); close_(); doRevive(0); ok('恢复第一爪的人，第二爪保留', !seat(1).dead && seat(5).dead === 'shot' && seat(4).shot.t === 5 && !seat(4).shot2); revokeExile(); ok('更正放逐：开的枪一起还原', S.seats.every(s => !s.dead) && !seat(4).shot, S.seats.filter(s => s.dead).map(s => s.n));
 go('awk', AW); S.n.dream = 5; S.n.poison = 4; settle(); ok('被毒不能开枪', noShoot(4) === '被毒杀'); dawn(); ok('天亮标明不可开枪', noGun(seat(4)) === '被毒杀');
 go('awk', AW); S.n.dream = 5; settle(); dawn(); out(1, 2); exile_(4); close_(); ok('还有 3 号狼，可以开枪', !noGun(seat(4)));
 go('awk', AW); S.n.dream = 5; settle(); dawn(); out(1, 2, 3); next(); S.n.dream = 6; S.n.knife = 4; settle(); ok('最后一狼不能开枪', noShoot(4) === '是最后一狼'); dawn(); ok('最后一狼出局，好人胜', S.win && S.win.side === 'good' && !gunners().some(s => !noGun(s)), S.win);
 go('awk', AW); S.n.dream = 5; settle(); dawn(); askBoom(4); close_(); if (!seat(4).dead) boom(4); close_(); ok('自爆不能开枪', seat(4).dead === 'boom' && noGun(seat(4)) === '自爆', seat(4).dead);
 go('awk', AW); S.n.claw = 1; settle(); S.seats[0].role = 'villager'; S.seats[4].role = 'wolf'; settle(); ok('接爪的人改成好人：传爪作废要重录', !(S.n.claw > 0) && !!S.n.voidT, S.n); save(); ok('刷新后存档一致', JSON.stringify(load()) === JSON.stringify(S));
 startGame('awk10'); close_(); ok('10 人板步骤', stepsOf().join(' ') === 'close wonder wolf witch seer lucky awolfking dawn' && BD().self1 && BD().boomLost); ok('首夜没录完狼人不能传', !document.querySelector('.wiz [onclick*=claw]:not([disabled])'));
 // 打到一半改同一个自定义板子、另开一局，再撤销：原局仍用原来的配置（v140）
 {const c1 = localStorage.getItem('lrs-cb'), wasB = S.board; openCB(); const k = window._cb.k; window._cb.name = '改前'; cbSave(); setRole(0, 'guard'); const st = stepsOf().includes('guard');
  openCB(k); window._cb.name = '改后'; delete window._cb.cnt.guard; window._cb.cnt.villager = 5; cbSave(); ok('改过的自定义板子开新局用新配置', st && S.board === k && !cntOf('guard') && cntOf('villager') === 5 && BD().name === '改后' && S.cbd.name === '改后');
  doUndo(); ok('撤销回原局用原来的配置', S.board === k && S.seats[0].role === 'guard' && cntOf('guard') === 1 && cntOf('villager') === 4 && stepsOf().includes('guard') && BD().name === '改前', [BD().name, cntOf('guard')]);
  S = load(); ok('刷新后原局仍是原来的配置', cntOf('guard') === 1 && BD().name === '改前'); const d = document.createElement('div'); d.innerHTML = boardsHTML(); ok('板子列表显示改过的', d.querySelector(`[data-k="${k}"] .bn`).textContent === '改后'); startGame(k); ok('从列表再开用改过的', !cntOf('guard') && BD().name === '改后');
  startGame(wasB); if (c1 === null) localStorage.removeItem('lrs-cb'); else localStorage.setItem('lrs-cb', c1); delete BOARDS[k];}
 // 首页删除正在用的自定义板子不出错
 const c0 = localStorage.getItem('lrs-cb'); openCB(); const ck = window._cb.k; cbSave(); home = true; render(); openCB(ck); cbDel(); cbDel2(); let er = ''; try { render(); BD().name; } catch (e) { er = e.message; } ok('首页删自定义板子', !er && ![...document.querySelectorAll('.bds .bd')].some(e => e.dataset.k === ck), er);
 home = false; startGame('std'); delete BOARDS[ck]; if (c0) localStorage.setItem('lrs-cb', c0); else localStorage.removeItem('lrs-cb');
} catch (e) { F.push('✗ EXC ' + e.message + ' ' + e.stack.slice(0, 500)); }
close_(); ADV = _a; return JSON.stringify({pass, fails: F});
})()
