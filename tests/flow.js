// 防流局：白天流程清单、天黑前检查、遗言规则、开局核对身份牌、每步停顿计时（在页面里执行，返回 JSON）
(() => {
ADV = 0;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const B = t => [...document.querySelectorAll('button')].find(b => b.textContent.includes(t) && !b.disabled && !(b.closest('#sheet') && !document.querySelector('#bg.show')));
const rowOf = l => [...document.querySelectorAll('.side .row')].find(x => x.querySelector('span').textContent === l);
const side = () => document.querySelector('.side').textContent;
const now = () => (document.querySelector('.now') || {}).textContent || '';
const cur = () => (document.querySelector('.flow i.c') || {}).textContent || '';
const D0 = 'seer witch hunter idiot villager villager villager villager wolf wolf wolf wolf'.split(' ');
const lw0 = lwRule;
const setup = (o = {}) => { close_(); startGame('std'); D0.forEach((k, i) => S.seats[i].role = k); Object.assign(S.n, o); S.n.step = stepsOf().length - 1; settle(); close_(); };
try {
 // 开局核对身份牌
 close_(); startGame('std'); render();
 ok('第一夜开始先核对身份牌', side().includes('核对身份牌') && side().includes('预言家、女巫、猎人、白痴、平民 ×4、狼人 ×4') && !B('下一步'));
 rowOf('身份牌').querySelector('button').click(); ok('点牌已核对后可以开始', S.cardOk && !!B('下一步'));
 doUndo(); ok('撤销后回到未核对', !S.cardOk);
 setup(); S.day = 2; render(); ok('第二夜起不再核对', !side().includes('核对身份牌'));
 // 每步停顿计时
 setup(); S.n.step = stepsOf().indexOf('seer'); render(); ok('身份环节显示停顿计时', !!document.getElementById('stT') && side().includes('停顿'));
 S.seats[0].dead = 'night'; S.seats[0].at = '第0夜'; render(); ok('身份出局提示照样停顿', side().includes('也要停顿'));
 S.n.step = 0; render(); ok('天黑步骤不显示计时', !document.getElementById('stT'));
 // 白天流程：第一天
 lwRule = 'first'; setup({knife: 5}); confirmDawn(); close_();
 ok('第一天先竞选警长', cur().includes('竞选警长') && now().includes('警长竞选'), cur());
 sheriff_(0); render();
 ok('竞选后公布死讯并听遗言', cur().includes('死讯·遗言') && now().includes('请 5号 发表遗言') && side().includes('请 5号 发表遗言'), now());
 B('遗言说完').click(); ok('遗言说完进入发言', cur().includes('发言') && S.ack.includes('1n'), cur());
 doExile(9); ok('放逐后请被放逐者发遗言', cur().includes('遗言') && now().includes('请 9号 发表遗言'));
 adv(askNight); ok('遗言没说完，天黑前提醒', document.querySelector('#bg.show') && document.querySelector('#sheet').textContent.includes('请 9号 发表遗言') && S.day === 1);
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent === '回去处理').click(); ok('回去处理不入夜', !S.night);
 B('遗言说完').click(); ok('都做完后显示可以天黑', cur().includes('天黑'));
 adv(askNight); ok('都做完直接天黑', S.night && S.day === 2);
 // 猎人开枪、警徽移交挡住天黑
 setup({knife: 3}); confirmDawn(); close_(); sheriff_(3); render();
 ok('猎人昨夜出局要先问开枪', [...document.querySelectorAll('.flow i')].some(i => i.textContent === '开枪'));
 B('遗言说完').click();
 ok('现在提示猎人开枪', now().includes('3号 可以开枪'), now());
 ok('警长出局要移交警徽', [...document.querySelectorAll('.flow i')].some(i => i.textContent === '警徽'));
 doExile(0); adv(askNight); const sh = document.querySelector('#sheet').textContent;
 ok('天黑前列出开枪和警徽', sh.includes('3号 可以开枪') && sh.includes('警长 3号 已出局'), sh);
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent === '仍然天黑').click(); ok('可以选择仍然天黑', S.night && S.day === 2);
 // 遗言规则
 lwRule = 'none'; setup({knife: 5}); confirmDawn(); close_(); sheriff_(0); render();
 ok('设成都没有：死讯口令说没有遗言', side().includes('夜间出局没有遗言') && cur().includes('公布死讯') && !!B('已公布'));
 lwRule = 'first'; setup({knife: 5}); confirmDawn(); close_(); sheriff_(0); render(); B('遗言说完').click(); doExile(0); nextNight(); S.n.knife = 6; S.n.step = stepsOf().length - 1; settle(); confirmDawn(); close_();
 ok('只有首夜有：第二夜死者没有遗言', side().includes('夜间出局没有遗言') && !side().includes('请 6号 发表遗言'));
 lwRule = 'all'; render(); ok('每夜都有：第二夜也有遗言', side().includes('请 6号 发表遗言'));
 openMenu(); ok('菜单可改遗言规则', document.querySelector('#sheet').textContent.includes('夜间死者遗言')); close_();
 // 精简：记票默认关，只点被放逐的人
 const t0 = tallyOn; tallyOn = false; setup({knife: 5}); confirmDawn(); close_(); render();
 ok('记票关闭时不显示警长投票记票', !rowOf('警长投票') && !!rowOf('警长'));
 sheriff_(0); render(); ok('记票关闭时不显示投票明细', !rowOf('投票明细') && !!rowOf('放逐'));
 openSettings(); ok('设置里可开逐人记票', document.querySelector('#sheet').textContent.includes('逐人记票') && document.querySelector('#sheet').textContent.includes('已关闭'));
 [...document.querySelectorAll('#sheet button')].find(b => b.textContent.includes('逐人记票')).click(); ok('开启后显示投票明细', tallyOn && !!rowOf('投票明细'));
 tallyOn = t0; close_();
 // 精简：常用板子在前，其余收进“更多板子”
 home = true; render(); const hb = document.querySelectorAll('.home > .bds .bd').length, mb = document.querySelectorAll('.home details.more .bd').length;
 ok('首页常用板子 5 个，其余收起', hb === 5 && hb + mb === Object.keys(BOARDS).length && !document.querySelector('.home details.more').open, [hb, mb]);
 ok('首页记录类收成一个入口', document.querySelector('.home').textContent.includes('记录与数据') && !document.querySelector('.home').textContent.includes('对局统计'));
 const h0 = loadHist(); saveHist([...Array(3)].map((_, i) => ({...JSON.parse(JSON.stringify(S)), id: 'tb' + i, board: 'xiyou', names: S.names, log: [{t: '', x: ''}]}))); render();
 ok('常玩的板子排到前面', document.querySelector('.home > .bds .bd').textContent.startsWith('西游杀')); saveHist(h0); home = false; render();
 // 平安夜
 lwRule = 'first'; setup({knife: 0}); confirmDawn(); close_(); sheriff_(0); render(); ok('平安夜提示宣布平安夜', now().includes('平安夜') && !!B('已公布'));
} catch (e) { T.push('ERROR ' + e.stack.slice(0, 600)); }
lwRule = lw0; close_();
return JSON.stringify({pass, fails: T});
})()
