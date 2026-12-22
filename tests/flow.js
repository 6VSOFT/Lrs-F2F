// 防流局：白天流程清单、天黑前检查、遗言规则、每步停顿计时（在页面里执行，返回 JSON）
(() => {
ADV = 0; dayAll = true;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const B = t => [...document.querySelectorAll('button')].find(b => b.textContent.includes(t) && !b.disabled && !(b.closest('#sheet') && !document.querySelector('#bg.show')));
const rowOf = l => [...document.querySelectorAll('.side .row')].find(x => x.querySelector('span').textContent === l);
const side = () => document.querySelector('.side').textContent;
const now = () => (document.querySelector('.now') || {}).textContent || '';
const cur = () => (document.querySelector('.sg.c .sgh') || {}).textContent || '';
const D0 = 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ');
const setup = (o = {}) => { close_(); startGame('std'); D0.forEach((k, i) => S.seats[i].role = k); Object.assign(S.n, o); S.n.step = stepsOf().length - 1; settle(); close_(); };
try {
 // 每步停顿计时
 setup(); S.n.step = stepsOf().indexOf('seer'); render(); ok('身份环节显示停顿计时', !!document.getElementById('stT') && side().includes('空喊也别念快'));
 S.seats[0].dead = 'night'; S.seats[0].at = '第0夜'; render(); ok('身份出局提示照样停顿', side().includes('也要停顿'));
 S.n.step = 0; render(); ok('天黑步骤不显示计时', !document.getElementById('stT'));
 // 白天流程：第一天
 setup({knife: 5}); confirmDawn(); close_();
 ok('第一天先竞选警长', cur().includes('竞选警长') && now().includes('警长竞选'), cur());
 sheriff_(0); render();
 ok('竞选后公布死讯并听遗言', cur().includes('死讯·遗言') && now().includes('请 5号 发表遗言') && side().includes('请 5号 发表遗言'), now());
 ok('普通玩家遗言 1 分 30 秒', now().includes('1 分 30 秒）'), now());
 [...document.querySelectorAll('#tm1 button')].find(b => b.textContent === '开始').click(); ok('遗言计时用玩家 1 分 30 秒倒数', !!tms[1].end && !tms[0].end && document.querySelector('#tm1 .on').textContent.includes('玩家·遗言'));
 tmReset(); tmDraw();
 B('遗言说完').click(); ok('遗言说完进入发言', cur().includes('发言') && S.ack.includes('1n'), cur());
 doExile(9); ok('放逐后请被放逐者发遗言', cur().includes('遗言') && now().includes('请 9号 发表遗言')); ok('放逐后自动开始遗言倒数', !!tms[1].end && !tms[0].end && tmLeft(tms[1]) > 85e3, tms[1]); tmReset(); tmDraw(); { let c = 0; const V0 = navigator.vibrate; navigator.vibrate = p => { c += (p.length + 1) / 2; return true; }; tmReset(); tmGo(0); ok('开始倒数不震动', c === 0, c); tms[0].end = Date.now() + 30500; tmTick(); ok('还剩 30 秒以上不震动', c === 0, c); tms[0].end = Date.now() + 29800; tmTick(); ok('最后 30 秒震动 2 下', c === 2, c); tmTick(); ok('30 秒提示只震一次', c === 2, c); tms[0].end = Date.now() - 1; tmTick(); ok('发言时间到震动 2 下', c === 4, c); navigator.vibrate = V0; tmReset(); tmDraw(); }
 adv(askNight); ok('遗言没说完，天黑前提醒', document.querySelector('#bg.show') && document.querySelector('#sheet').textContent.includes('请 9号 发表遗言') && S.day === 1);
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent === '回去处理').click(); ok('回去处理不入夜', !S.night);
 B('遗言说完').click(); ok('都做完后显示可以天黑', cur().includes('天黑'));
 adv(askNight); ok('都做完直接天黑', S.night && S.day === 2);
 // 死讯遗言：随机顺序、逐位倒数
 { const K = t => [...document.querySelectorAll('.tk button')].find(b => b.textContent.startsWith(t)), cu = () => (document.querySelector('.tko .cur') || {}).textContent, seen = new Set();
  for (let i = 0; i < 40; i++) { setup({knife: 5, poison: 6}); confirmDawn(); close_(); sheriff_(9); seen.add(lwOrder(lastNight()).join()); } ok('双死遗言顺序会随机', seen.size === 2 && seen.has('5,6') && seen.has('6,5'), [...seen]);
  render(); const o = [...lwOrder(lastNight())]; ok('显示顺序且还没计时', now().includes(`请 ${o.join('、')}号 依次发表遗言`) && side().includes(`请 ${o.join('号、')}号 依次发表遗言`) && !cu() && !tms[1].end && !!K('重抽'), now());
  const id = S.id; S = norm(JSON.parse(JSON.stringify(S))); render(); ok('刷新后顺序不变', S.id === id && lwOrder(lastNight()).join() === o.join());
  K('开始并计时').click(); ok('第一位开始倒数 90 秒', cu() === String(o[0]) && tmLeft(tms[1]) > 88e3 && !!tms[1].end && !tms[0].end && document.querySelectorAll('.spk2').length === 1 && document.querySelector('.spk2').textContent === '遗言', cu());
  tms[1].end = Date.now() - 1; tmTick(); const nb = [...document.querySelectorAll('#tm1 button')].find(b => b.textContent === '下一位'); ok('时间到可点下一位', !!nb); nb.click(); ok('换到第二位重新倒数', cu() === String(o[1]) && tmLeft(tms[1]) > 88e3 && !!tms[1].end, cu());
  tms[1].end = Date.now() - 1; tmTick(); ok('最后一位时间到不再有下一位', ![...document.querySelectorAll('#tm1 button')].some(b => b.textContent === '下一位'));
  K('上一位').click(); ok('可以回上一位', cu() === String(o[0])); K('说完，下一位').click(); K('结束遗言').click(); ok('说完停止计时', !cu() && !tms[1].end && side().includes('遗言结束'));
  const s2 = new Set(); for (let i = 0; i < 40; i++) { K('重抽').click(); s2.add(S.lw.o.join()); } ok('重抽会随机并从头开始', s2.size === 2 && S.lw.i === -1 && !tms[1].end, [...s2]);
  K('开始并计时').click(); B('遗言说完').click(); ok('遗言说完停表并进入发言', cur().includes('发言') && !tms[1].end && !document.querySelector('.spk2'), cur());
  setup({knife: 5, poison: 6}); confirmDawn(); close_(); sheriff_(9); render(); [...document.querySelectorAll('#tm1 button')].find(b => b.textContent === '开始').click(); ok('直接点计时器的开始也从第一位说起', cu() === String(lwOrder([5, 6])[0]) && !!tms[1].end); tmGo(1); ok('计时器仍可暂停', !tms[1].end && !!cu());
  setup({knife: 5}); confirmDawn(); close_(); sheriff_(9); render(); ok('单死不用抽顺序', !K('重抽') && !!K('开始并计时')); K('开始并计时').click(); ok('单死也能倒数', cu() === '5' && !!tms[1].end && !!K('结束遗言')); tmReset(); tmDraw();
 }
 // 白天底部“上一步”
 { const w = i => [...document.querySelectorAll('.wf .btn')].at(i), at = () => S.night ? '夜' + S.day + S.n.step : dayFlow().find(x => !x.done).k + (document.querySelector('.sg.o .sgh b') || {}).textContent, V = dayAll; dayAll = false;
  const back = (n, f) => { const a = at(); f(); close_(); const m = at(); w(0).click(); ok('上一步：' + n, m !== a && at() === a, [a, m, at()]); f(); close_(); };
  setup({knife: 5}); confirmDawn(); close_(); const g = S.id;
  back('选出警长', () => commit('', () => sheriff_(9))); back('遗言说完', () => w(-1).click()); back('发言结束去投票', () => w(-1).click());
  { const n = undo.length; dayOpen('talk'); dayOpen('vote'); w(0).click(); ok('只是翻到投票，返回时不动记录', undo.length === n && at().includes('发言')); dayOpen('vote'); }
  back('放逐', () => doExile(8)); ok('放逐后 8 号出局', seat(8).dead === 'exile'); back('被放逐者遗言说完', () => w(-1).click()); back('误点天黑', () => adv(askNight)); ok('已入第二夜', S.night && S.day === 2 && S.id === g);
  startGame('demon'); close_(); ok('新开局第一步不能退到上一局', w(0).disabled); dayAll = V; render();
 }
 { setup({knife: 5}); confirmDawn(); close_(); commit('', () => { S.police = [1, 9]; }); const vb = () => rowOf('警长投票').querySelector('button').disabled, v0 = vb(); boom(10, ''); ok('竞选没完就自爆入夜，不能再记警长票', !v0 && vb() && !S.v, [v0, vb()]); }
 // 猎人开枪、警徽移交挡住天黑
 setup({knife: 3}); confirmDawn(); close_(); sheriff_(3); render();
 ok('警长遗言也是 1 分 30 秒', now().includes('每人 1 分 30 秒'), now());
 lwGo(3); ok('警长遗言用玩家 1 分 30 秒倒数', !!tms[1].end && !tms[0].end); tmReset(); tmDraw();
 ok('猎人昨夜出局要先问开枪', [...document.querySelectorAll('.sgh b')].some(i => i.textContent === '开枪'));
 B('遗言说完').click();
 ok('现在提示猎人开枪', now().includes('3号 可以开枪'), now());
 ok('警长出局要移交警徽', [...document.querySelectorAll('.sgh b')].some(i => i.textContent === '警徽'));
 doExile(0); ok('无人放逐不计时', !tms[1].end); adv(askNight); const sh = document.querySelector('#sheet').textContent;
 ok('天黑前列出开枪和警徽', sh.includes('3号 可以开枪') && sh.includes('警长 3号 已出局'), sh);
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent === '仍然天黑').click(); ok('可以选择仍然天黑', S.night && S.day === 2);
 // 遗言规则
 setup({knife: 5}); confirmDawn(); close_(); sheriff_(0); render(); B('遗言说完').click(); doExile(0); nextNight(); S.n.knife = 6; S.n.step = stepsOf().length - 1; settle(); confirmDawn(); close_();
 ok('第二夜起夜间出局没有遗言', side().includes('今晚出局没有遗言') && !side().includes('请 6号 发表遗言') && cur().includes('公布死讯') && !!B('已公布'));
 openMenu(); ok('菜单不再有遗言设置', !document.querySelector('#sheet').textContent.includes('夜间死者遗言')); close_();
 // 精简：记票默认关，只点被放逐的人
 { const v = localStorage.getItem('lrs-tally'); localStorage.removeItem('lrs-tally'); loadPrefs(); ok('逐人记票默认开启', tallyOn === true); if (v !== null) localStorage.setItem('lrs-tally', v); loadPrefs(); }
 const t0 = tallyOn; tallyOn = false; setup({knife: 5}); confirmDawn(); close_(); render();
 ok('记票关闭时不显示警长投票记票', !rowOf('警长投票') && !!rowOf('警长'));
 sheriff_(0); render(); ok('记票关闭时不显示投票明细', !rowOf('投票明细') && !!rowOf('放逐'));
 openSettings(); ok('设置里可开逐人记票', document.querySelector('#sheet').textContent.includes('逐人记票') && document.querySelector('#sheet').textContent.includes('已关闭'));
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent.includes('逐人记票')).click(); ok('开启后显示投票明细', tallyOn && !!rowOf('投票明细'));
 tallyOn = t0; close_();
 // 夜间直接点号码：不开窗口、一点就录；能点的号码和带头像窗口里能点的一致
 {ADV = 0; guideDone = true; startGame('std'); close_(); const go = k => {upd(() => S.n.step = stepsOf().indexOf(k)); render();}, pb = (c, n) => [...document.querySelectorAll('.pad.' + c + ' button')].find(b => parseInt(b.textContent) === n), noSheet = () => !document.querySelector('#bg.show');
 go('wolf'); ok('身份没录完先不显示目标号码', getComputedStyle(document.querySelector('.pad.tgp')).display === 'none');
 [9, 10, 11, 12].forEach(n => pb('idp', n).click()); ok('点号码录齐狼人后收起', noSheet() && S.seats.filter(s => s.role === 'wolf').map(s => s.n).join() === '9,10,11,12' && !document.querySelector('.pad.idp'));
 pb('tgp', 3).click(); ok('点号码录刀口', noSheet() && S.n.knife === 3 && pb('tgp', 3).classList.contains('on'));
 go('seer'); ok('身份未录时不能点查验', !document.querySelector('.pad.tgp')); ok('已有身份的号码不能再点', pb('idp', 9).disabled); pb('idp', 1).click(); pb('tgp', 9).click(); ok('点号码录查验并显示结果', S.seats[0].role === 'seer' && S.n.check === 9 && noSheet() && document.querySelector('.wiz .res').textContent.includes('狼人 · 倒拇指'));
 const pd = [...document.querySelectorAll('.pad.tgp button')].map(b => b.disabled).join(); pickT('check'); ok('号码排和头像窗口可选的一致', pd === [...document.querySelectorAll('#sheet .pk button')].map(b => b.disabled).join()); close_();
 go('witch'); pb('idp', 2).click(); pb('tgp', 5).click(); ok('点号码录毒药', S.n.poison === 5); document.querySelector('.pad.tgp .pn').click(); ok('可改回不使用', !S.n.poison); }
 // 白天直接点号码：上警多选、警长、放逐、警徽、开枪；能点的号码和带头像窗口一致
 { const dp = l => [...document.querySelectorAll('.pad.dp')].find(p => p.getAttribute('aria-label').includes(l)), db = (l, n) => [...dp(l).querySelectorAll('button')].find(b => n ? parseInt(b.textContent) === n : b.classList.contains('pn')), t0 = tallyOn, same = (l, call) => { const a = [...dp(l).querySelectorAll('button:not(.pn)')].map(b => b.disabled).join(); Function(call)(); const b = [...document.querySelectorAll('#sheet .pk button')].map(b => b.disabled).join(); close_(); return a === b; };
  tallyOn = false; setup({knife: 3}); confirmDawn(); close_(); render();
  ok('上警号码排', !!dp('上警')); db('上警', 2).click(); db('上警', 9).click(); ok('点号码录上警、再点取消', S.police.join() === '2,9' && !document.querySelector('#bg.show')); db('上警', 9).click(); ok('上警可取消', S.police.join() === '2'); 
  pickPolice(); pkTap(9); pkOk(); ok('窗口里改上警，号码排跟着变', S.police.join() === '2,9' && db('上警', 9).classList.contains('on') && db('上警', 2).classList.contains('on'));
  ok('警长号码排只能点上警的人', same('警长', 'pickSheriff()') && db('警长', 5).disabled && !db('警长', 9).disabled); db('警长', 9).click(); ok('点号码选出警长', seat(9).badge && !document.querySelector('#bg.show'));
  B('遗言说完') && B('遗言说完').click(); render(); const g = dp('开枪'); if (g) { ok('开枪号码排和窗口一致', same('开枪', 'pickShot(3)')); db('开枪', 10).click(); ok('点号码开枪', seat(3).shot && seat(3).shot.t === 10 && seat(10).dead); } else ok('猎人出局有开枪号码排', false, side().slice(0, 200));
  render(); dayOpen('vote'); render(); ok('放逐号码排和窗口一致', same('今天放逐谁', 'pickExile()')); db('今天放逐谁', 9).click(); ok('点号码放逐，警长出局', seat(9).dead === 'exile');
  render(); ok('警徽号码排', !!dp('警徽') && same('警徽', 'passBadge()')); db('警徽', 0).click(); ok('点撕毁警徽', S.badgeLost && !S.seats.some(x => x.badge));
  tallyOn = true; setup({knife: 3}); confirmDawn(); close_(); sheriff_(0); render(); B('遗言说完') && B('遗言说完').click(); dayOpen('vote'); render(); ok('记票开着时放逐用记票，不显示放逐号码排', !dp('今天放逐谁'));
  tallyOn = t0; }
 // 精简：常用板子在前，其余收进“更多板子”
 home = true; render(); const vis = () => [...document.querySelectorAll('.home > .bds .bd')].filter(b => !b.hidden), cnt = t => { setBd(t); return vis().length; }, hb = (setBd('top'), vis().length), all = cnt('all'), cats = ['easy', 'mid', 'spec'].map(cnt); setBd('top');
 ok('首页常用板子固定 6 个；全部、入门、进阶、特殊分类不漏不重', hb === 6 && all === Object.keys(BOARDS).length && cats[0] + cats[1] + cats[2] === all && Math.min(...cats) > 0 && vis().map(b => b.firstChild.textContent).join() === '预女猎白混,狼王守卫,机械狼通灵师,西游杀,世界杯,复仇者联盟', [hb, all, cats]);
 ok('首页记录类收成一个入口，没有联机房间', document.querySelector('.home').textContent.includes('记录与数据') && !document.querySelector('.home').textContent.includes('对局统计') && !document.querySelector('.home').textContent.includes('联机房间'));
 home = false; render();
 // 发言顺序：单死选死左/死右，双死选警左/警右
 setup({knife: 5}); confirmDawn(); close_(); sheriff_(9); render(); B('遗言说完').click(); openTalk();
 ok('单死从死者旁边开始', window._tk.st === 6 && document.querySelector('#sheet').textContent.includes('死左：号码递增') && document.querySelector('#sheet').textContent.includes('死左'), window._tk.st);
 talkSet('dir', -1); ok('死右从死者另一边开始', window._tk.st === 4 && S.seats[8].badge && talkOrder(window._tk).join() === '4,3,2,1,12,11,10,9,8,7,6', [window._tk.st, talkOrder(window._tk)]); close_();
 setup({knife: 5, poison: 6}); confirmDawn(); close_(); const dn = lastNight().length; sheriff_(9); render(); openTalk();
 ok('双死从警长旁边开始', dn === 2 && (window._tk.st === 10 && document.querySelector('#sheet').textContent.includes('警左：号码递增') && document.querySelector('#sheet').textContent.includes('警右：号码递减')), [dn, window._tk.st]); close_();
 // 平安夜
 setup({knife: 0}); confirmDawn(); close_(); sheriff_(0); render(); ok('平安夜提示宣布平安夜', now().includes('平安夜') && !!B('已公布'));
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
close_();
return JSON.stringify({pass, fails: T});
})()
