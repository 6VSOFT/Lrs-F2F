// 新角色规则的边角情形、玩家名字模板（在页面里执行，返回 JSON）
(async () => {
ADV = 0; dayAll = true;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d))); };
const app = () => document.querySelector('#app').innerText;
const go = (bd, l) => { close_(); startGame(bd); home = false; l.split(' ').forEach((k, i) => S.seats[i].role = k); S.n.knife = 0; settle(); };
const dawn = () => { confirmDawn(); sheriff_(0); settle(); }, next = () => { if (!S.d) exile_(0); settle(); nextNight(); close_(); };
try {
 // 野孩子：榜样没出局前算平民，榜样出局后算狼人
 go('wildchild', 'wildchild villager villager villager villager wolf wolf wolf seer witch hunter idiot');
 S.n.wildM = 9; dawn(); [2, 3, 4].forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); settle(); ok('还有一民，未分胜负', !S.win, S.win);
 seat(5).dead = 'exile'; seat(5).at = label(); settle(); ok('四民出局、野孩子还在，未屠民', !S.win && app().includes('1\n平民'), S.win);
 seat(1).dead = 'exile'; seat(1).at = label(); settle(); ok('野孩子也出局即屠民', S.win && S.win.side === 'wolf' && S.win.why.includes('平民全体'), S.win);
 go('wildchild', 'wildchild villager villager villager villager wolf wolf wolf seer witch hunter idiot');
 S.n.wildM = 9; dawn(); [2, 3, 4, 5].forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); settle(); ok('榜样在场，仍有一民', !S.win); seat(9).dead = 'exile'; seat(9).at = label(); settle(); ok('榜样出局，野孩子转狼，平民归零', isWolf(seat(1)) && S.win && S.win.side === 'wolf' && S.win.why.includes('平民全体'), S.win);
 // 更正榜样的放逐，野孩子变回好人
 go('wildchild', 'wildchild villager villager villager villager wolf wolf wolf seer witch hunter idiot');
 S.n.wildM = 9; dawn(); doExile(9); ok('榜样出局，野孩子变狼', isWolf(seat(1))); revokeExile(); ok('更正后变回好人', !isWolf(seat(1)) && !S.wildT);
 // 先点刀口、后把这人录成狼美人 / 恶灵骑士：刀口作废并提醒重录
 for (const [b, k] of [['rogue', 'beauty'], ['ghost', 'ghost'], ['beauty', 'beauty']]) {
  close_(); startGame(b); home = false; [0, 1, 2, 3].forEach(i => S.seats[i].role = 'wolf'); S.n.knife = 2; settle(); ok(b + ' 刀口有效', S.n.knife === 2);
  pickOne(k); window._pk.o.done(2); ok(b + ' 刀口作废', S.n.knife === null && seat(2).role === k, S.n.knife);
  S.n.step = stepsOf().indexOf('dawn'); render(); ok(b + ' 天亮前提醒重录', app().includes('需要重录') && !resolve().D.includes(2)); S.n.knife = 5; settle(); ok(b + ' 重录后提醒消失', !app().includes('需要重录'));
 }
 // 驯熊师隐狼：最后一狼自爆，隐狼随之出局
 const TM = 'tamer witch hunter idiot villager villager villager villager wolf wolf wolf hidwolf';
 go('tamer', TM); dawn(); [9, 10].forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); settle(); boom(11, '');
 ok('最后一狼自爆，隐狼出局、好人胜', seat(12).dead === 'hid' && S.win && S.win.side === 'good', [seat(12).dead, S.win]);
 // 夜里毒死最后一狼，也提前预判
 go('tamer', TM); dawn(); [9, 10].forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); next(); S.n.poison = 11; settle(); ok('夜里预判算上隐狼', nightWin() && nightWin().side === 'good', nightWin());
 // 老流氓
 const RG = 'rogue seer witch hunter idiot villager villager villager wolf wolf wolf beauty';
 go('rogue', RG); S.n.knife = 4; S.n.poison = 1; settle(); dawn(); shoot(4, 1); ok('中毒又被枪击，仍当天死', rogueDue() === 1, S.rogue);
 boom(9, ''); ok('自爆后仍可记录老流氓出局', app().includes('老流氓出局')); rogueDie(); ok('老流氓出局', seat(1).dead === 'rogue');
 go('rogue', RG); S.n.knife = 4; settle(); dawn(); shoot(4, 1); ok('只被枪击，第二天死', !rogueDue() && S.rogue.day === 2); revokeShot(4); ok('更正开枪，负伤取消', !S.rogue);
 // 九尾狐：夜里掉光尾巴，与死讯一起公布；更正后恢复
 go('fox9', 'fox9 seer witch hunter villager villager villager villager wolf wolf wolf wolf');
 dawn(); [5, 6, 7].forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); [2, 3].forEach(x => { seat(x).dead = 'exile'; seat(x).at = label(); }); settle(); ok('剩 2 条尾巴', foxTails() === 2 && !seat(1).dead, foxTails());
 S.badgeLost = true; next(); S.n.knife = 4; settle(); dawn(); ok('尾巴掉光随之出局', seat(1).dead === 'fox', foxTails()); ok('面板公布九尾狐出局', app().includes('1号玩家随之出局'));
 // 名字模板
 S.names = Array(12).fill(''); localStorage.setItem(NMK, '[]'); openNames(); const sel = () => [...document.querySelectorAll('.nms select')], list = i => [...sel()[i].options].slice(1);
 ok('默认南马群', document.querySelector('.nmt select').value === 'nm' && list(0).length === 24); nmSet(''); ok('不用模板时没有下拉', getComputedStyle(sel()[0]).display === 'none'); close_(); openNames(); ok('换过模板，再打开仍默认南马群', nmT === 'nm' && document.querySelector('.nmt select').value === 'nm' && getComputedStyle(sel()[0]).display !== 'none');
 nmSet('nm'); ok('南马群 24 人', list(0).length === 24 && list(0)[0].value === '天天' && list(0)[16].value === 'Rulin' && list(0)[17].value === 'EMELY' && list(0)[23].value === '新人6号' && getComputedStyle(sel()[0]).display !== 'none');
 sel()[0].value = '杰'; nmPick(sel()[0]); nmFill(sel()[1]); const I = document.querySelectorAll('.nms input');
 ok('下拉填入名字，不能重复选', I[0].value === '杰' && list(1).find(o => o.value === '杰').disabled);
 I[1].value = '阿强'; I[2].value = 'willis'; I[3].value = '帅哥'; saveNames(); ok('保存；大小写按模板统一', S.names.slice(0, 4).join() === '杰,阿强,WILLIS,帅哥', S.names);
 openNames(); nmSet('other'); ok('手填的归到本机玩家', list(5).map(o => o.value).join() === '阿强'); ok('帅哥、美女不在名单里', !NMG.includes('帅哥') && !list(5).some(o => /帅哥|美女/.test(o.value)));
 { nmSet('nm'); const n0 = list(5).length, add = v => { document.querySelector('#nmn').value = v; document.querySelector('.nma button').click(); return document.querySelector('.nmg').textContent; }; I.length; document.querySelectorAll('.nms input')[6].value = '没存的'; const m = add(' 小<b>明 '); ok('新增玩家：马上存本机、能选，号码栏里没存的不丢', m.includes('已新增') && nmOwn().join() === '阿强,小b明' && list(5).length === n0 + 1 && list(5).at(-1).value === '小b明' && document.querySelectorAll('.nms input')[6].value === '没存的', [m, nmOwn()]); ok('新增玩家：空的、重复的、名单里有的不加', add('  ').includes('先填') && add('小B明').includes('已经在') && add('willis').includes('已经在') && nmOwn().length === 2); nmDel('小b明'); ok('新增的可以删', nmOwn().join() === '阿强'); ok('删掉后可以重新新增，帅哥也可以', add('小b明').includes('已新增') && add('帅哥').includes('已新增') && nmOwn().join() === '阿强,小b明,帅哥' && add('帅哥').includes('已经在')); nmDel('小b明'); nmDel('帅哥'); { const k = localStorage.getItem(NMK), n = S.names; localStorage.removeItem(NMK); S.names = ['帅哥', '阿强']; ok('旧对局的帅哥不会自己回到名单', !nmOwn().includes('帅哥') && nmOwn().includes('阿强')); S.names = n; localStorage.setItem(NMK, k); } nmSet('other'); }
 ok('备份含名单', bkData().names.join() === '阿强'); nmDel('阿强'); ok('可从名单删除', nmOwn().length === 0 && S.names[1] === '阿强');
 localStorage.setItem(NMK, '["<img src=x>","甲"]'); ok('名单只留安全字符', !/[<>]/.test(nmOwn().join()));
 // 打中恶灵骑士后又改他的身份：这一枪作废，不留悬空记录
 go('ghost', 'ghost seer witch hunter guard villager villager villager villager wolf wolf wolf'); dawn(); seat(4).dead = 'night'; seat(4).at = '第1夜'; render(); shoot(4, 1); const hit = seat(4).shot && seat(4).shot.t === 1 && !seat(1).dead; setRole(0, null); ok('改身份后悬空的开枪作废', hit && !seat(4).shot && S.log.some(l => l.x.includes('开枪作废')), JSON.stringify([hit, seat(4).shot])); shoot(4, 1); const h2 = seat(4).shot; setRole(0, 'ghost'); shoot(4, 1); seat(1).dead = 'exile'; seat(1).at = '第1天'; setRole(0, null); ok('中枪没死、后来被放逐的人改身份，开枪也作废', !seat(4).shot && seat(1).dead === 'exile', JSON.stringify([h2, seat(4).shot, seat(1).dead]));
 // 主持人：存得住，换局、撤销、历史、复制、导出都带着
const sh = () => document.querySelector('#sheet').innerText; const H = () => document.querySelector('.hob input'); S.names = Array(12).fill(''); S.host = ''; close_(); startGame('std'); openNames();
 const hs = () => document.querySelector('.hob select'), ht = () => document.querySelector('[aria-label="主持人模板"]');
 ok('主持人模板默认南马群主持人', ht().selectedOptions[0].text === '南马群主持人' && [...hs().options].slice(1).map(o => o.value).join() === '天天,Anqi,Cindy,Nugget' && getComputedStyle(hs()).display !== 'none');
 hoSet(''); ok('不用主持人模板时没有下拉', getComputedStyle(hs()).display === 'none'); close_(); openNames(); ok('再打开仍默认南马群主持人', ht().value === 'nm');
 H().value = 'cindy'; saveNames(); ok('主持人大小写按模板统一', S.host === 'Cindy' && !nmOwn().includes('Cindy')); openNames(); hs().value = '天天'; hoPick(hs()); saveNames(); ok('录入主持人', S.host === '天天' && S.names.length === 12 && S.names.every(x => !x), S.names);
 S.log.push({t: '第1夜', x: '测试'}); const hid = S.id; ok('文字记录、导出带主持人', (openLog(), sh().includes('主持人：天天')) && JSON.stringify(gameSheets(S)).includes('["主持人","天天"]')); close_();
 startGame('std9'); ok('换新局保留主持人', S.host === '天天' && hist(hid).host === '天天'); openHist(hid); ok('历史对局显示主持人', sh().includes('主持人：天天'));
 openNames(); ok('9 人板也有主持人', document.querySelectorAll('.nms input').length === 9 && H().value === '天天'); H().value = '<b>小王'; saveNames(); ok('主持人只留安全字符', S.host === 'b小王' && S.names.length === 12, S.host);
 commit('x', () => {}); S.host = '阿明'; doUndo(); ok('撤销不丢主持人', S.host === '阿明'); ok('旧存档没有主持人也能打开', norm({board: 'std', seats: S.seats, log: []}).host === '');
 home = true; render(); ok('首页显示主持人', app().includes('主持人 阿明')); home = false; S.host = ''; saveHist(loadHist().filter(g => g.id !== hid));
 // 角色图：三套画风都要齐全、互不相同（防止拿错图），人物身高和脚底线一致
 const KS = [...ROLES.map(r => r.k), 'villager-xy', 'villager-wc', 'wolf-wc', 'villager-av', 'wolf-av'], seen = {}, badA = [];
 for (const dir of ['', 'summer/', 'motor/']) for (const k of KS) {
  const im = new Image(); im.src = `img/${dir}${k}.png`; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let top = 1e9, bot = 0, h = 0; for (let i = 3; i < d.length; i += 4) { if (d[i] > 60) { const y = (i >> 2) / c.width | 0; top = Math.min(top, y); bot = y; } h = (h * 31 + d[i - 3] * 7 + d[i]) | 0; }
  if (seen[h]) badA.push(`${dir}${k} 与 ${seen[h]} 相同`); seen[h] = dir + k; const H = bot - top + 1;
  if (c.width !== 320 || c.height !== 320 || H < (k === 'wildchild' ? 258 : 280) || H > 312 || bot < 306 || bot > 313) badA.push(`${dir}${k} 高 ${H} 脚底 ${bot}`);
 }
 ok('角色图不重复、比例一致', KS.length === 66 && !badA.length, badA);
 const badB = [], own = Object.keys(BOARDS).filter(k => !isCB(k)); for (const k of own) { const im = new Image(); im.src = `img/bd/${k}.webp`; try { await im.decode(); if (im.naturalWidth !== 720 || im.naturalHeight !== 360) badB.push(k); } catch (e) { badB.push(k + ' 缺图'); } }
 ok('每个板子都有背景图', own.length === 56 && !badB.length, badB);
 // 身份速查放大
 openGuide('std'); const rows = [...document.querySelectorAll('.rg>div')]; ok('身份速查列表不变浅', getComputedStyle(document.querySelector('#sheet .rg')).opacity === '1'); rows[1].click(); const Z = () => document.querySelector('#zoom');
 ok('放大女巫', Z() && Z().textContent.includes('女巫') && Z().textContent.includes(RI.witch) && Z().querySelector('img').offsetWidth >= 200, Z() && Z().querySelector('img').offsetWidth);
 Z().querySelectorAll('.zf .btn')[2].click(); ok('下一个角色', Z().textContent.includes('猎人')); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})); ok('Esc 关闭，速查还在', !Z() && document.querySelector('#bg').classList.contains('show'));
} catch (e) { T.push('EXC ' + e.message + ' ' + e.stack); }
nmT = 'nm'; localStorage.removeItem(NMK); S.names = Array(12).fill(''); close_(); startGame('std'); render(); ADV = 350;
return JSON.stringify({pass, fails: T});
})()
