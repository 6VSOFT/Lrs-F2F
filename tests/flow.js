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
 { const W = f => { setup(); S.day = 2; S.night = true; f(); S.n.step = stepsOf().indexOf('wolf'); render(); return document.querySelector('.stt').textContent.includes('身份不能行动'); };
  ok('第一只狼出局，其他狼还能行动', !W(() => { S.seats[8].dead = 'exile'; })); ok('狼人全部出局才提示不能行动', W(() => S.seats.slice(8).forEach(s => s.dead = 'exile'))); }
 // 白天流程：第一天
 setup({knife: 5}); confirmDawn(); close_();
 ok('第一天先竞选警长', cur().includes('竞选警长') && now().includes('警长竞选'), cur());
 sheriff_(0); render();
 ok('竞选后公布死讯并听遗言', cur().includes('死讯·遗言') && now().includes('请 5号 发表遗言') && side().includes('请 5号 发表遗言'), now());
 ok('普通玩家遗言 1 分 30 秒', now().includes('1 分 30 秒）'), now());
 [...document.querySelectorAll('#tm1 button')].find(b => b.textContent === '开始').click(); ok('遗言计时用玩家 1 分 30 秒倒数', !!tms[1].end && !tms[0].end && document.querySelector('#tm1 .on').textContent.includes('玩家·遗言'));
 tmReset(); tmDraw();
 B('遗言说完').click(); ok('遗言说完进入发言', cur().includes('发言') && S.ack.includes('1n'), cur());
 doExile(9); ok('放逐后请被放逐者发遗言', cur().includes('遗言') && document.querySelector('.sg.c .tkn').textContent === lab(9) + ' 遗言' && !now()); ok('放逐后自动开始遗言倒数', !!tms[1].end && !tms[0].end && tmLeft(tms[1]) > 85e3, tms[1]); tmReset(); tmDraw(); { let c = 0; const V0 = navigator.vibrate; navigator.vibrate = p => { c += (p.length + 1) / 2; return true; }; tmReset(); tmGo(0); ok('开始倒数不震动', c === 0, c); tms[0].end = Date.now() + 30500; tmTick(); ok('还剩 30 秒以上不震动', c === 0, c); tms[0].end = Date.now() + 29800; tmTick(); ok('最后 30 秒震动 2 下', c === 2, c); tmTick(); ok('30 秒提示只震一次', c === 2, c); tms[0].end = Date.now() - 1; tmTick(); ok('发言时间到震动 2 下', c === 4, c); navigator.vibrate = V0; tmReset(); tmDraw(); }
 adv(askNight); ok('遗言没说完，天黑前提醒', document.querySelector('#bg.show') && document.querySelector('#sheet').textContent.includes('请 9号 发表遗言') && S.day === 1);
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent === '回去处理').click(); ok('回去处理不入夜', !S.night);
 B('遗言说完').click(); ok('都做完后显示可以天黑', cur().includes('天黑'));
 adv(askNight); ok('都做完直接天黑', S.night && S.day === 2);
 // 死讯遗言：随机顺序、逐位倒数
 { const K = t => [...document.querySelectorAll('.tk button')].find(b => b.textContent.startsWith(t)), cu = () => (document.querySelector('.tko .cur') || {}).textContent, seen = new Set();
  for (let i = 0; i < 40; i++) { setup({knife: 5, poison: 6}); confirmDawn(); close_(); sheriff_(9); seen.add(lwOrder(lastNight()).join()); } ok('双死遗言顺序会随机', seen.size === 2 && seen.has('5,6') && seen.has('6,5'), [...seen]);
  render(); const o = [...lwOrder(lastNight())]; ok('显示顺序且还没计时', now().includes(`请 ${o.join('、')}号 依次发表遗言`) && side().includes(`请 ${o.join('号、')}号 依次发表遗言`) && !cu() && !tms[1].end && !!K('重抽'), now());
  const id = S.id; S = norm(JSON.parse(JSON.stringify(S))); render(); ok('刷新后顺序不变', S.id === id && lwOrder(lastNight()).join() === o.join());
  K('开始 ').click(); ok('第一位开始倒数 90 秒', cu() === String(o[0]) && tmLeft(tms[1]) > 88e3 && !!tms[1].end && !tms[0].end && document.querySelectorAll('.spk2').length === 1 && document.querySelector('.spk2').textContent === '遗言', cu());
  tms[1].end = Date.now() - 1; tmTick(); const nb = [...document.querySelectorAll('#tm1 button')].find(b => b.textContent === '下一位'); ok('时间到可点下一位', !!nb); nb.click(); ok('换到第二位重新倒数', cu() === String(o[1]) && tmLeft(tms[1]) > 88e3 && !!tms[1].end, cu());
  tms[1].end = Date.now() - 1; tmTick(); ok('最后一位时间到不再有下一位', ![...document.querySelectorAll('#tm1 button')].some(b => b.textContent === '下一位'));
  K('上一位').click(); ok('可以回上一位', cu() === String(o[0])); K('说完，下一位').click(); K('结束遗言').click(); ok('说完停止计时', !cu() && !tms[1].end && side().includes('遗言结束'));
  const s2 = new Set(); for (let i = 0; i < 40; i++) { K('重抽').click(); s2.add(S.lw.o.join()); } ok('重抽会随机并从头开始', s2.size === 2 && S.lw.i === -1 && !tms[1].end, [...s2]);
  K('开始 ').click(); B('遗言说完').click(); ok('遗言说完停表并进入发言', cur().includes('发言') && !tms[1].end && !document.querySelector('.spk2'), cur());
  setup({knife: 5, poison: 6}); confirmDawn(); close_(); sheriff_(9); render(); [...document.querySelectorAll('#tm1 button')].find(b => b.textContent === '开始').click(); ok('直接点计时器的开始也从第一位说起', cu() === String(lwOrder([5, 6])[0]) && !!tms[1].end); tmGo(1); ok('计时器仍可暂停', !tms[1].end && !!cu());
  setup({knife: 5}); confirmDawn(); close_(); sheriff_(9); render(); ok('单死不用抽顺序', !K('重抽') && !!K('开始 ')); K('开始 ').click(); ok('单死也能倒数', cu() === '5' && !!tms[1].end && !!K('结束遗言')); tmReset(); tmDraw();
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
 // 自定义板子：编辑器、校验、叫醒顺序、存本机、分类、规则（屠城 / 无警长 / 女巫首夜自救）、删除
 { const cb0 = localStorage.getItem('lrs-cb'), h0 = home; localStorage.removeItem('lrs-cb');
  home = true; render(); ok('首页不再有自定义板子按钮', !B('自定义板子')); openSettings(); const SE = () => [...document.querySelectorAll('#sheet .sl button')].find(b => b.textContent.includes('自定义板子')); ok('自定义板子在设置里', !!SE() && SE().textContent.includes('新建')); SE().click(); ok('从设置打开编辑器', !!document.querySelector('#cbf')); [...document.querySelectorAll('#sheet button')].find(b => b.textContent.includes('返回设置')).click(); ok('编辑器能回设置', !!SE());
  openCB(); ok('编辑器：默认 12 人可开局', !cbWhy(window._cb) && document.querySelector('#cbf .ok') && !document.querySelector('#cbf .pri').disabled);
  cbAdd('wolf', 3); ok('超过 12 人不能开局', /要 9–12 人/.test(cbWhy(window._cb)) && document.querySelector('#cbf .pri').disabled);
  cbAdd('wolf', -3); ok('没有平民不能开局', cbWhy({name: 'x', cnt: {seer: 1, witch: 1, hunter: 1, guard: 1, idiot: 1, knight: 1, wolf: 3}}) === '至少要 1 个平民'); ok('神职每种最多 1 个', [...document.querySelectorAll('.cb')].find(c => c.textContent.includes('预言家')).querySelectorAll('.st .btn')[1].disabled);
  ok('狼人要少于好人', cbWhy({name: 'x', cnt: {seer: 1, villager: 3, wolf: 5}}) === '狼人要少于好人');
  window._cb.name = ' 周六局 '; cbSet('city', true); cbSet('noSh', true); cbSet('self1', true); cbAdd('demon', 1); cbAdd('villager', -1); cbAdd('idiot', 1); cbAdd('villager', -1);
  const k = window._cb.k; cbSave(); const b = BOARDS[k];
  ok('保存后直接开局', S.board === k && !home && S.seats.length === 12 && b.name === '周六局' && S.cbd && S.cbd.k === k);
  ok('叫醒顺序自动排', b.n1.join(' ') === 'close guard wolf witch seer hunter wolfking idiot demon dawn' && b.n2.join(' ') === 'close guard wolf witch seer hunter wolfking demon dawn', b.n1);
  ok('狼队见面、狼王标记', b.pack.join() === 'wolf,wolfking,demon' && b.mark === 'wolfking');
  ok('存到本机', JSON.parse(localStorage.getItem('lrs-cb')).length === 1);
  ok('只在“全部”分类', bdIn(k, 'all') && !bdIn(k, 'easy') && !bdIn(k, 'mid') && !bdIn(k, 'spec'));
  ok('身份速查写明规则', (openGuide(k), /屠城/.test(document.querySelector('#sheet').textContent) && /没有警长/.test(document.querySelector('#sheet').textContent))); close_();
  const D1 = 'seer witch hunter guard idiot villager villager wolf wolf wolf wolfking demon'.split(' '); D1.forEach((r, i) => S.seats[i].role = r);
  S.n.knife = 2; S.n.step = stepsOf().indexOf('witch'); render(); ok('首夜女巫可自救', !!B('使用解药') && /首夜可以自救/.test(side())); B('使用解药').click(); ok('自救留住', S.n.anti === true);
  S.n.step = stepsOf().length - 1; settle(); close_(); confirmDawn(); close_(); render();
  ok('无警长：天亮直接公布、没有竞选', !electing() && !/警长竞选/.test(side()) && !seat(2).dead);
  S.seats.forEach(x => { x.dead = [1, 6, 7, 8].includes(x.n) ? null : 'exile'; }); S.win = null; seat(1).dead = 'exile'; ok('屠城：神职全出局、还有平民，没分胜负', !judge(), judge());
  seat(6).dead = seat(7).dead = 'exile'; ok('屠城：神民都出局才算狼胜', !!judge() && judge().side === 'wolf', judge());
  startGame('std'); home = true; render(); ok('首页列出自定义板子', [...document.querySelectorAll('.bds .bd')].some(e => e.dataset.k === k));
  openCB(k); ok('设置里写已存几个', (openSettings(), SE().textContent.includes('已存 1 个'))); openCB(k); ok('编辑已存板子', window._cb.k === k && !window._cb.isNew && !!B('删除')); cbDel(); cbDel2(); ok('删除：列表里没有了，打过的局还认得出板子', !cbList().length && !boardsHTML().includes(`'${k}'`) && loadHist().some(g => g.board === k && bdName(g) === '周六局') && loadLt().some(g => g.board === k)); localStorage.removeItem('lrs-cb-old'); delete BOARDS[k];
  if (cb0) localStorage.setItem('lrs-cb', cb0); else localStorage.removeItem('lrs-cb'); home = h0; close_(); }
 // 本局总结卡：每夜每天的关键事件、亮点
 { setup({knife: 8, anti: true, check: 9}); S.names = '天天 阿杰 Cindy Nugget 小明 阿强 美玲 老王 小李 Amy 大飞 阿珍'.split(' ');
  confirmDawn(); close_(); sheriff_(5); ackStep('n'); close_(); doExile(9); close_();
  const r = sumRows(S); const tx = r.map(x => x.t + '：' + x.it.map(i => i.t).join('，')).join('｜');
  ok('总结：每夜每天', r[0].t === '第1夜' && r[1].t === '第1天', tx);
  ok('总结：刀、救、验、平安夜', /刀 8号 老王/.test(tx) && /女巫救 8号 老王/.test(tx) && /验 9号 小李 · 狼/.test(tx) && /平安夜/.test(tx), tx);
  ok('总结：警长和放逐，名字不重复', /5号 小明 当选警长/.test(tx) && /放逐 9号 小李（狼人）/.test(tx) && !/小李 小李/.test(tx), tx);
  ok('总结：不含身份核对', !/身份/.test(tx), tx);
  const st = sumStars(S); ok('亮点：预言家验出狼、女巫救人', st.some(x => x.s.n === 1 && /验出 1 狼/.test(x.t)) && st.some(x => x.s.n === 2 && /救人/.test(x.t)), st.map(x => x.t)); }
 // 精简：常用板子在前，其余收进“更多板子”
 home = true; render(); const vis = () => [...document.querySelectorAll('.home > .bds .bd')].filter(b => !b.hidden), cnt = t => { setBd(t); return vis().length; }, hb = (setBd('top'), vis().length), all = cnt('all'), cats = ['easy', 'mid', 'spec'].map(cnt); setBd('top');
 ok('首页常用板子固定 6 个；全部、入门、进阶、特殊分类不漏不重', hb === 6 && all === Object.keys(BOARDS).filter(bdShow).length && cats[0] + cats[1] + cats[2] === all && Math.min(...cats) > 0 && vis().map(b => b.firstChild.textContent).join() === '预女猎白混,狼王守卫,机械狼通灵师,西游杀,世界杯,复仇者联盟', [hb, all, cats]);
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
 // v110：标题栏人数、小座位、首夜两步、下一步写原因、别念错提醒、退水号码、同板再来、身份一览图、安装引导、常亮横条
 close_(); startGame('wkguard'); close_(); S.n.step = stepsOf().indexOf('guard'); render();
 const hd = () => document.querySelector('header h1').textContent, nx = () => document.querySelector('.stats .wf .pri');
 ok('标题栏写第几夜和步骤', hd().startsWith('第1夜 · 守卫') && hd().includes('2/') && [...document.querySelectorAll('header .st b')].map(x => x.textContent).join() === '0,0,0,12', hd());
 ok('底栏只剩按钮和记录', !document.querySelector('.stats .st') && !!document.querySelector('.stats .cnt .btn'));
 ok('没录身份的座位是小格', document.querySelectorAll('.seat.cmp').length === 12);
 ok('首夜分两步：第二步锁住', !!document.querySelector('.stp.on .pad.idp') && !!document.querySelector('.stp.lock.idfirst') && document.querySelector('.stp.lock').textContent.includes('录好守卫是几号'));
 ok('下一步写明还差什么', nx().disabled && nx().textContent.includes('先点守卫是几号'), nx().textContent);
 padOne('guard', 4); render();
 ok('录好身份第一步收起、第二步亮起', !!document.querySelector('.stp.done') && document.querySelector('.stp.done').textContent.includes('4号') && !!document.querySelector('.stp.on .pad') && !document.querySelector('.idfirst') && document.querySelectorAll('.seat.cmp').length === 11);
 ok('还没点目标时写明', nx().disabled && nx().textContent.includes('先录：守护'), nx().textContent);
 ok('夜里有别念错提醒', (document.querySelector('.wiz .note.tip') || {}).textContent.includes('别念错'));
 S.n.step = stepsOf().indexOf('witch'); render(); ok('女巫提醒用手势', document.querySelector('.wiz .note.tip').textContent.includes('手势'));
 S.n.step = stepsOf().indexOf('close'); render(); ok('能走的步骤照常写下一步', !nx().disabled && nx().textContent.includes('下一步'));
 wakeMsg = true; render(); ok('常亮失败显示横条', !!document.querySelector('.side .wkb') && document.querySelector('.wkb').textContent.includes('省电模式')); wakeMsg = false; render();
 S.names = '天天 阿杰 Cindy Nugget 小明 阿强 美玲 老王 小李 Amy 大飞 阿珍'.split(' ');
 setup({knife: 8}); confirmDawn(); close_(); S.names = '天天 阿杰 Cindy Nugget 小明 阿强 美玲 老王 小李 Amy 大飞 阿珍'.split(' '); S.police = [1, 3, 5]; render();
 ok('标题栏写白天这一步', hd().startsWith('第1天 · '), hd());
 ok('竞选时有退水号码', !!document.querySelector('.pad.dp[aria-label="哪些玩家退水？"]')); dpT('pickOut()', 3); render(); ok('点号码就退水', S.out.join() === '3', S.out);
 ok('白天有别念错提醒', !!document.querySelector('.sgb .note.tip') && document.querySelector('.sgb .note.tip').textContent.includes('上警'));
 newGame(); ok('新开一局有同板再来', !!B('同一个板子再来一局')); B('同一个板子再来一局').click();
 ok('同板再来：板子和名字不变、重新开始', S.board === 'std' && S.day === 1 && S.night && !S.seats.some(s => s.role) && S.names[3] === 'Nugget');
 openGuide('wkguard'); ok('速查里有身份一览图', !!B('存成身份一览图')); close_();
 S.n.step = 1; localStorage.removeItem('lrs-inst'); home = true; render(); ok('继续本局写明这一步和存活', /第1夜 · .+ 2\/\d+ · 存活 12 人/.test(document.querySelector('.resume').textContent), document.querySelector('.resume').textContent); ok('首页有添加到主屏幕', !!document.querySelector('.home .inst'));
 bip = null; instGo(); ok('安装步骤分 iPhone 和安卓', /iPhone/.test(document.querySelector('#sheet').textContent) && /安卓/.test(document.querySelector('#sheet').textContent));
 instNo(); ok('不再提示就不显示', !document.querySelector('.inst') && localStorage.getItem('lrs-inst') === 'x'); localStorage.removeItem('lrs-inst'); home = false; render();
 // v111：复盘讲解、天亮核对小格、胜负弹窗按钮
 setup({knife: 5}); S.n.step = stepsOf().length - 1; render();
 ok('天亮核对是小格', document.querySelectorAll('.wiz .chk .idg li').length > 0 && !!document.querySelector('.wiz .chk .idg li b'));
 ok('今夜录入有彩色标签', !!document.querySelector('.wiz .nrv .nt.k') && document.querySelector('.wiz .nrv .nt.k').textContent.includes('狼刀'));
 confirmDawn(); close_(); sheriff_(9); render();
 openReplay(); const rv = window._rv;
 ok('讲解第一段是开局身份', rv.st[0].t === '开局' && document.querySelector('#sheet .rvh').textContent.includes('本局身份') && document.querySelectorAll('#sheet .rvs').length === 12);
 rvGo(1); ok('第1夜标出刀口', rv.st[1].t === '第1夜' && !!document.querySelectorAll('#sheet .rvs')[4].querySelector('.rvt u.k') && document.querySelectorAll('#sheet .rvs')[4].textContent.includes('刀'));
 ok('第1夜出局的人这一段标红', document.querySelectorAll('#sheet .rvs')[4].classList.contains('now'));
 rvGo(2); ok('第1天显示警长、前一夜出局变灰', rv.st[2].t === '第1天' && !!document.querySelectorAll('#sheet .rvs')[8].querySelector('b svg') && document.querySelectorAll('#sheet .rvs')[4].classList.contains('out'));
 ok('最后一段不能再往后', [...document.querySelectorAll('#sheet .pkf button')].pop().disabled);
 rvGo(0); ok('第一段不能往前', document.querySelector('#sheet .pkf button').disabled);
 openLog(); ok('对局记录里有复盘讲解', !!B('复盘讲解')); close_();
 S.win = {side: 'good', why: '测试'}; showWin(); ok('胜负弹窗主按钮是总结卡', document.querySelector('#sheet .opts .pri').textContent.includes('本局总结卡') && !!B('同板再来一局') && !!B('查看本局记录') && !!B('换板子开新局'));
 S.win = null; close_(); render();
 // v122：记票窗口里“→ 1号”是普通小字，不带底色、不超出格子
 setup({knife: 5}); confirmDawn(); close_(); sheriff_(9); openVote('exile'); voteFor(1); voteBy(2); {const v = document.querySelector('#sheet .vv button.hv'), k = v.querySelector('.vk'); ok('记票小字没有多余底色、不溢出', getComputedStyle(k).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(k).paddingLeft === '0px' && v.scrollWidth <= v.clientWidth + 1, [getComputedStyle(k).backgroundColor, v.scrollWidth, v.clientWidth]);} close_();
 // v119：票型分析
 {const deck2 = 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' '), vg = lines => ({id: 'va', board: 'std', names: [], win: {side: 'wolf', why: 'x'}, seats: deck2.map((k, j) => ({n: j + 1, role: k})), log: lines.map(x => ({t: x[0], x: x[1]}))}), kinds = g => vaRounds(g).map(r => vaFacts(g, r).map(f => f[1]).join());
 const a = vg([['第1天', '警长投票：9号 4票（5、10、11、12）｜1号 3票（2、3、4）'], ['第1天', '放逐投票：1号 5.5票（9🎖、10、11、12、5）｜9号 5票（2、3、4、6、7）｜弃票 8号'], ['第2天', '放逐投票：10号 5票（2、3、4、9、6）｜3号 1票（10）'], ['第3天', '放逐投票：2号 2票（9🎖）｜3号 2票（4、12）']]);
 const k = kinds(a); ok('冲票、票差、狼票决定', k[0] === '狼人冲票,票很近,狼票决定结果' && k[1] === '狼人冲票,票很近,狼票决定结果,警长票决定结果', k);
 ok('倒钩、平票', k[2] === '狼人倒钩' && k[3] === '平票', k);
 ok('去掉半票是平票', vaFacts(a, vaRounds(a)[1])[3][2].includes('1号、9号 平票') && vaFacts(a, vaRounds(a)[1])[2][2].includes('最高票变成 9号'), vaFacts(a, vaRounds(a)[1]));
 const fx = vg([['第1天', '放逐投票：1号 2票（2、3）'], ['第1天', '更正：取消 1号 的放逐'], ['第1天', '放逐投票：5号 3票（2、3、4）｜6号 3票（7、8、9）'], ['第1天', '放逐投票（PK）：5号 4票（2、3、4、7）'], ['第2天', '放逐投票：9号 2票（2、3）']]);
 ok('更正后重新记票只算后一次', vaRounds(fx).length === 3 && vaRounds(fx)[0].o[0].n === 5, vaRounds(fx)); const sm = vaSame(fx, vaRounds(fx)); ok('一直投得一样的人', sm.length === 1 && sm[0].a.join() === '2,3' && sm[0].k === 3, sm);
 ok('乌鸦诅咒决定结果', kinds(vg([['第2天', '放逐投票：5号 3票（2、3、乌鸦诅咒）｜6号 2票（7、8）']]))[0].includes('诅咒决定结果'));
 ok('没有记票时没有票型', !vaRounds(vg([['第1天', '今天无人放逐']])).length && !vaRounds(vg([['第1天', '放逐投票：无人投票']])).length);
 const h0 = loadHist(); saveHist([{...a, end: Date.now(), day: 3}]); openReplay('va'); const L2 = window._rv.st.length - 1; rvGo(L2); ok('讲解最后一段是整局票型', document.querySelectorAll('#sheet .vat tbody tr').length === 11 && document.querySelector('#sheet .vat tbody tr').textContent.includes('9号') && !document.querySelector('#sheet .rvg') && !document.querySelector('#sheet .winbar'));
 rvGo(L2 - 1); ok('最后一天仍写胜负，也有票型', !!document.querySelector('#sheet .winbar') && document.querySelector('#sheet .va').textContent.includes('平票')); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight'})); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft'})); ok('票型页也能用方向键翻', window._rv.i === L2 - 1); close_(); saveHist(h0);}
 // v112：解药两个大按钮
 { const DA = dayAll; setup({knife: 6}); S.n.step = stepsOf().indexOf('witch'); render(); const an = () => [...document.querySelectorAll('.an2 .btn')];
 ok('解药两个按钮写明刀口', an().length === 2 && an()[0].textContent.includes('救 6号') && an()[1].classList.contains('act'));
 an()[0].click(); ok('点救就用解药', S.n.anti === true && an()[0].classList.contains('act')); an()[0].click(); ok('再点救不会取消', S.n.anti === true);
 an()[1].click(); ok('点不救收回解药', !S.n.anti && an()[1].classList.contains('act'));
 S.n.knife = 0; render(); ok('空刀时没有救的按钮', !an().length && rowOf('解药').querySelector('button').disabled);
 // 警长竞选分步
 setup({knife: 6}); confirmDawn(); close_(); dayAll = false; const pri = () => document.querySelector('.wf .btn.pri'), els = () => document.querySelector('.els .on').textContent;
 render(); ok('竞选先只显示上警', els().includes('上警') && !!rowOf('上警') && !rowOf('退水') && !rowOf('警长') && pri().textContent.includes('没人上警'));
 dpT('pickPolice()', 1); dpT('pickPolice()', 9); dpT('pickPolice()', 3); ok('录了上警，主按钮变下一项', pri().textContent.includes('退水') && els().includes('上警'));
 elGo('out'); ok('第二步只显示退水', !!rowOf('退水') && !rowOf('上警') && pri().textContent.includes('投票')); dpT('pickOut()', 3);
 elGo('vote'); ok('第三步记警长投票', !!rowOf('警长投票') && pri().textContent.includes('记警长投票'));
 elGo('win'); ok('第四步选警长', !!rowOf('警长') && pri().textContent.includes('选出警长')); elGo('pol'); ok('可以点回前面一步', S.police.join() === '1,3,9' && !!rowOf('上警'));
 S.out = [3, 9]; elGo('out'); ok('只剩一人时跳过投票', pri().textContent.includes('下一项：警长')); S.out = []; dayAll = DA;
 // 当天已有结果时不能再记警长票
 setup({knife: 6}); confirmDawn(); close_(); dayAll = false; S.police = [1, 9]; elGo('vote'); S.d = {n: 0, skip: 'boom', boom: 9}; openVote('sheriff'); ok('当天有结果后不再记警长票', !S.v && elMain()[1] === 'pickSheriff()'); S.d = null; S.police = []; S.elS = null; dayAll = DA; render();
 // 遗言还没开始：只看得到一个开始按钮
 setup({knife: 6}); confirmDawn(); close_(); sheriff_(9); render(); { const vis = () => [...document.querySelectorAll('.stage .tb .btn, .stage .tkb .btn')].filter(b => b.getClientRects().length).map(b => b.textContent);
 ok('遗言开始前只有一个按钮', vis().join() === '开始 6号 的遗言', vis()); lwStep(1); ok('开始后有暂停和下一步', vis().length === 4 && vis().includes('暂停'), vis()); tmReset(); }
 // 放逐遗言：开始前也只有一个大按钮
 setup({knife: 6}); confirmDawn(); close_(); dayAll = false; sheriff_(9); ackStep('n'); exile_(3); close_(); tmReset(); render(); { const vis = () => [...document.querySelectorAll('.stage .tb .btn')].filter(b => b.getClientRects().length).map(b => b.textContent);
 ok('放逐遗言开始前只有一个按钮', vis().join() === '开始 3号 的遗言', vis()); tmGo(1); tmDraw(); ok('放逐遗言开始后有重置和暂停', vis().join() === '重置,暂停', vis()); tmReset(); } dayAll = DA; render();
 // 放逐遗言之后还有事：主按钮写明下一步，不放“天黑了”
 { const f = (n, bg) => { setup({knife: 6}); confirmDawn(); close_(); dayAll = false; sheriff_(bg); ackStep('n'); exile_(n); close_(); tmReset(); render(); return [...document.querySelectorAll('.wf .btn')].map(b => b.textContent).join('|'); };
  let t = f(3, 9); ok('猎人遗言后去开枪', t === '←|遗言说完，去开枪 →', t); document.querySelector('.wf .pri').click(); ok('遗言说完就到开枪', cur().includes('开枪') && !B('天黑了'), cur());
  t = f(8, 8); ok('警长遗言后处理警徽', t === '←|遗言说完，处理警徽 →', t); t = f(3, 3); ok('猎人兼警长先去开枪', t === '←|遗言说完，去开枪 →', t);
  t = f(8, 9); ok('没别的事照旧可以天黑', t === '←|天黑了 →|遗言说完 →', t); dayAll = DA; render(); }
 // 开枪、移交警徽页：人物加一句问话，直接点号码
 { const barFit = () => { const h = document.documentElement, was = h.classList.contains('big'), one = b => { h.classList.toggle('big', b); const r = document.createRange(); r.selectNodeContents(document.querySelector('.wf .pri')); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size === 1; }, z = one(false) && one(true); h.classList.toggle('big', was); return z; }; // 普通和大字模式下主按钮都是一行字
  const S0 = JSON.stringify(S), pg = () => document.querySelector('.sg.o'), bar = () => [...document.querySelectorAll('.wf .btn')].map(b => b.textContent).join('|'), q = () => [...pg().querySelectorAll('.ask b')].map(b => b.textContent).join('|'), tapN = n => [...pg().querySelectorAll('.pad.dp button')].find(b => n ? parseInt(b.textContent) === n : b.classList.contains('pn')).click();
  const go = (n, bg, k) => { setup(k || {knife: 6}); confirmDawn(); close_(); dayAll = false; sheriff_(bg); ackStep('n'); if (n) { exile_(n); close_(); ackStep('x'); } tmReset(); render(); };
  go(3, 9); ok('开枪页只有一句问话', q() === lab(3) + ' 开枪带走谁？' && pg().querySelector('.ask small').textContent.startsWith('猎人被放逐，可以开枪') && !pg().querySelector('.now, .tip, .row') && bar() === '←|先选：带走谁' && barFit() && document.querySelector('.wf .pri').disabled, [q(), bar()]);
  dayOpen('vote'); ok('翻看别的步骤时主按钮能点', bar() === '←|记录开枪 →' && barFit() && !document.querySelector('.wf .pri').disabled, bar()); dayOpen('gunX');
  tapN(10); close_(); ok('点号码就开枪', seat(3).shot.t === 10 && seat(10).dead === 'shot' && cur().includes('天黑'), cur());
  go(3, 9); tapN(0); ok('点不开枪就到天黑', seat(3).shot.t === 0 && cur().includes('天黑'), cur());
  go(8, 8); ok('警徽页只有一句问话', q() === lab(8) + ' 警徽给谁？' && !pg().querySelector('.now, .tip, .row, .note') && bar() === '←|先选：警徽给谁' && barFit(), [q(), bar()]); tapN(2); ok('点号码就移交警徽', seat(2).badge && !seat(8).badge && cur().includes('天黑'), cur());
  go(8, 8); tapN(0); ok('点撕毁警徽', S.badgeLost && cur().includes('天黑'));
  go(0, 9, {knife: 3}); ok('夜里出局的猎人写昨夜死亡', pg().querySelector('.ask small').textContent.startsWith('猎人昨夜死亡，可以开枪'), pg().textContent);
  go(3, 3); tapN(10); close_(); ok('猎人兼警长开完枪再问警徽', q() === lab(3) + ' 警徽给谁？', q());
  close_(); S = norm(JSON.parse(S0)); dayAll = DA; render(); }
 S.names[0] = '强'; localStorage.removeItem('lrs-err'); sheet('<h2>' + lab(1) + ' 自爆</h2>'); errAdd('坏了 1号 强', ''); ok('错误记录去掉单字名字', !JSON.stringify(errs()).includes('强') && errs()[0].sh.includes('1号'), errs()); localStorage.removeItem('lrs-err'); S.names[0] = ''; close_();
 // 投票颜色、放逐选人标票数
 sheriff_(1); S.v = {kind: 'exile', round: 1, c: null, m: {1: 9, 2: 9, 4: 10}}; render(); drawVote(); const V = (c, n) => [...document.querySelectorAll('.' + c + ' button')].find(b => b.querySelector('b').textContent === String(n));
 const qc = b => (b.className.match(/ q\d/) || [''])[0]; ok('投票的人和被投的人同色', qc(V('vc', 9)) && qc(V('vv', 2)) === qc(V('vc', 9)) && qc(V('vv', 4)) === qc(V('vc', 10)) && qc(V('vc', 9)) !== qc(V('vc', 10)) && !qc(V('vv', 5)));
 { const q0 = qc(V('vc', 9)); voteFor(10); voteBy(5); voteBy(7); voteBy(2); ok('票数变了颜色不变', qc(V('vc', 9)) === q0); }
 S.v.m = {1: 9, 2: 9, 4: 10}; close_(); pickExile(); ok('选放逐时标出票数', document.querySelector('#sheet .mk.tp b').textContent === '9' && document.querySelector('#sheet .mk.tp').textContent.includes('最多 2.5 票') && document.querySelectorAll('#sheet .mk').length === 2 && /刚才记的票/.test(document.querySelector('#sheet').textContent)); close_();
 S.v = null; pickExile(); ok('没记票就不标', !document.querySelector('#sheet .mk')); close_();
 // 发言座位图
 openTalk(); talkSet('k', 'day'); const rg = document.querySelector('#sheet .tkr'), kk = [...rg.querySelectorAll('text.k')].length; ok('发言座位图人数和顺序一致', rg.querySelectorAll('circle').length === 12 && kk === talkOrder(window._tk).length && rg.querySelector('.f text').textContent === String(talkOrder(window._tk)[0])); close_();
 // 看得清：蓝色按钮上的小字、经典主题夜里的提示；大字模式窗口不超出屏幕
 { const css = (e, k) => getComputedStyle(e)[k], H = document.documentElement, old = H.className;
 newGame(); const ab = document.querySelector('#sheet .btn.again'); ok('再来一局的小字和按钮文字同色', !!ab && css(ab.querySelector('small'), 'color') === css(ab, 'color'));
 H.classList.add('big'); const rc = document.querySelector('#sheet').getBoundingClientRect(); ok('大字模式窗口顶部不出屏', rc.top >= 0 && rc.height <= innerHeight, [rc.top, rc.height]);
 H.className = ''; sheet('<p class="note tip">x</p><i style="color:var(--warn)">y</i>'); ok('提示颜色随主题变', css(document.querySelector('#sheet .tip'), 'color') === css(document.querySelector('#sheet i'), 'color')); H.className = old; close_(); }
 // 错误记录
 localStorage.removeItem('lrs-err'); S.names[0] = '天天测试'; errAdd('坏了 天天测试', 'Error at https://x.y/app.js:1:2'); errAdd('坏了 天天测试', 'x');
 ok('错误记录合并重复、不含名字', errs().length === 1 && errs()[0].n === 2 && !errText().includes('天天测试') && errText().includes(VER) && errs()[0].at.includes('第1天'));
 for (let i = 0; i < 25; i++) errAdd('e' + i, ''); ok('最多留 20 条', errs().length === 20 && errs()[19].m === 'e24');
 dispatchEvent(new ErrorEvent('error', {message: '按钮出错'})); ok('页面报错会自动记下', errs()[19].m === '按钮出错');
 openSettings(); ok('设置里有错误记录', !![...document.querySelectorAll('#sheet .sl button')].find(b => b.textContent.includes('错误记录') && b.textContent.includes('20 条'))); openErrs(); ok('错误记录可复制可清空', document.querySelectorAll('.erl li').length === 20 && !!B('复制全部')); B('清空').click(); ok('清空后写没有错误', !errs().length && document.querySelector('#sheet').textContent.includes('一切正常')); close_(); S.names[0] = ''; render(); }
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
close_();
return JSON.stringify({pass, fails: T});
})()
