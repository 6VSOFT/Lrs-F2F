// 白天折叠界面：每个板子只按底部主按钮和弹窗，都能从天亮走到天黑；一次只展开一个阶段、一个计时器（在页面里执行，返回 JSON）
(() => {
ADV = 0; dayAll = false;
const T = []; let pass = 0, days = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const ri = n => Math.floor(Math.random() * n), pick = a => a[ri(a.length)], all = s => [...document.querySelectorAll(s)];
const shown = () => document.querySelector('#bg').classList.contains('show');
try {
 for (const b of Object.keys(BOARDS)) for (let g = 0; g < 4; g++) {
  startGame(b); const deck = Object.entries(BD().cnt).flatMap(([k, c]) => Array(c).fill(k)).sort(() => Math.random() - .5); deck.forEach((k, i) => S.seats[i].role = k);
  S.n.knife = g ? S.seats.find(x => x.role === (g === 1 && cntOf('hunter') ? 'hunter' : deck.find(k => !isWolf({role: k})))).n : 0;
  S.n.step = stepsOf().length - 1; settle(); close_(); confirmDawn(); close_(); if (S.win) continue; days++;
  const path = []; let i = 0;
  for (; i < 60 && !S.night && !S.win; i++) {
   if (shown()) {
    const bs = all('#sheet button').filter(x => !x.disabled), pk = bs.filter(x => x.closest('.pk,.vc,.vv')), pri = bs.filter(x => x.classList.contains('pri')), z = bs.find(x => /仍然天黑|警徽流失|撕毁|不是竞选/.test(x.textContent));
    (z && Math.random() < .5 ? z : pk.length && Math.random() < .7 ? pick(pk) : pri[0] || pk[0] || bs[0]).click(); if (S.win) break; continue; }
   const open = all('.sg.o'), main = all('.stats .wf .pri');
   if (open.length !== 1 || main.length !== 1 || main[0].disabled && !(main[0].textContent.startsWith('先选：') && all('.sg.o .pad.dp button:not(:disabled)').length) || all('.tm').length > 1 || all('.sg.c').length !== 1 || /undefined|NaN|null/.test(document.querySelector('.side').textContent)) { ok('白天界面 ' + b, false, [path, open.length, main.length, all('.tm').length]); break; }
   path.push(document.querySelector('.sg.c b').textContent + '>' + main[0].textContent); (main[0].disabled ? pick(all('.sg.o .pad.dp button:not(:disabled)')) : main[0]).click(); }
  ok('按主按钮和号码能走到天黑 ' + b, S.night || !!S.win, path); if (S.win) close_();
 }
 // 点标题打开、收起；换阶段后自动回到当前阶段
 startGame('std'); 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ').forEach((k, i) => S.seats[i].role = k); S.n.knife = 5; S.n.step = stepsOf().length - 1; settle(); close_(); confirmDawn(); close_();
 const H = t => all('.sgh').find(x => x.querySelector('b').textContent === t), openT = () => all('.sg.o b')[0] && document.querySelector('.sg.o .sgh b').textContent;
 ok('先展开竞选警长', openT() === '竞选警长'); H('放逐').click(); ok('点标题打开放逐', openT() === '放逐' && all('.sg.o').length === 1); H('放逐').click(); ok('再点收起', !all('.sg.o').length);
 H('死讯·遗言').click(); ok('竞选没结束不露死讯', !/5号/.test(document.querySelector('.sg.o').textContent) && openT() === '死讯·遗言'); sheriff_(1); render(); ok('选完警长自动展开死讯', openT() === '死讯·遗言', openT()); ok('做完的一行写结果', H('竞选警长').textContent.includes('1号 当选'));
 ackStep('n'); ok('遗言说完展开发言', openT() === '发言', openT()); all('.stats .wf .pri')[0].click(); ok('主按钮去投票', openT() === '放逐');
 doExile(9); ok('放逐后展开遗言并写结果', openT() === '遗言' && H('放逐').textContent.includes('9号 出局'), openT()); ok('遗言用 1 分 30 秒', !!document.querySelector('#tm1')); tmReset(); tmDraw(); ok('重置后仍是 1 分 30 秒', !!document.querySelector('#tm1'));
 ok('出局斜带写明时间和死因', all('.seat')[8].querySelector('.stamp').textContent === '第1天放逐出局' && all('.seat')[4].querySelector('.stamp').textContent.startsWith('第1夜'), all('.seat')[8].querySelector('.stamp').textContent);
 // 口令：念出来的内容一样时只显示一遍
 startGame('std'); S.n.step = stepsOf().indexOf('seer'); render(); ok('口令只显示一遍', document.querySelector('.wiz .spt').textContent === ''); ok('不念的部分变灰', all('.say .nr').every(x => x.textContent[0] === '（'));
} catch (e) { T.push('ERROR ' + e.stack); }
tmReset(); return JSON.stringify({pass, fails: T, days});
})()
