// 联机房间：用内存里的假 Firebase 测建房、选座、发牌加密、玩家查看身份、关房（在页面里执行，返回 JSON）
(async () => {
ADV = 0;
const T = []; let pass = 0; const ok = (n, c, d) => { if (c) pass++; else T.push('FAIL ' + n + (d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 300))); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) {} await sleep(30); } return false; };
const app = () => document.querySelector('#app').textContent, sh = () => document.querySelector('#sheet').textContent;
// 假 Firebase：REST 读写 + EventSource 推送整棵子树
let tree = {}; const subs = [];
const RF = window.fetch, RE = window.EventSource, F0 = FB;
FB = 'https://fake.test';
const pth = u => decodeURIComponent(u.slice(FB.length).replace(/\.json.*$/, '')).split('/').filter(Boolean);
const get = ks => ks.reduce((o, k) => o && typeof o === 'object' ? o[k] : undefined, tree);
const clean = v => { if (v && typeof v === 'object') { for (const k in v) { v[k] = clean(v[k]); if (v[k] === null) delete v[k]; } return Object.keys(v).length ? v : null; } return v === undefined ? null : v; };
let tsn = 0; const sv = v => { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now() * 100 + (++tsn); for (const k in v) v[k] = sv(v[k]); } return v; };
const set = (ks, v) => { if (!ks.length) { tree = clean(v) || {}; return; } let o = tree; ks.slice(0, -1).forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }); o[ks[ks.length - 1]] = v; tree = clean(tree) || {}; };
const push = () => subs.forEach(s => { if (s.closed) return; const v = JSON.stringify(get(s.ks) ?? null); if (v !== s.last) { s.last = v; s.fire('put', {path: '/', data: JSON.parse(v)}); } });
window.fetch = async (u, o = {}) => { u = String(u); if (!u.startsWith(FB)) return RF(u, o); const ks = pth(u), m = o.method || 'GET';
 if (m === 'PUT') set(ks, sv(JSON.parse(o.body))); else if (m === 'PATCH') { const v = sv(JSON.parse(o.body)); for (const k in v) set([...ks, k], v[k]); } else if (m === 'DELETE') set(ks, null);
 if (m !== 'GET') setTimeout(push, 0);
 const r = m === 'GET' ? get(ks) : m === 'DELETE' ? null : JSON.parse(o.body); return {ok: true, status: 200, json: async () => r === undefined ? null : JSON.parse(JSON.stringify(r))}; };
window.EventSource = class { constructor(u) { this.ks = pth(u); this.l = {}; this.closed = false; subs.push(this); setTimeout(push, 0); } addEventListener(k, f) { this.l[k] = f; } fire(k, d) { this.l[k] && this.l[k]({data: JSON.stringify(d)}); } close() { this.closed = true; } };
const room = () => tree.rooms && tree.rooms[RM ? RM.code : code];
let code;
try {
 localStorage.removeItem('lrs-room'); localStorage.removeItem('lrs-player'); RM = null; PL = null;
 S.names = Array(12).fill(''); startGame('std'); close_();
 ok('首页有联机建房、加入房间', (home = true, render(), app().includes('联机建房') && app().includes('加入房间')));
 home = false; render();
 await openRoom(); code = RM && RM.code;
 ok('建房得到 4 位房号', /^\d{4}$/.test(code), code);
 ok('房间写入板子信息', await until(() => room().meta.board === 'std' && room().meta.cur === S.id && !room().meta.gid), room());
 ok('房间面板显示房号与邀请链接', sh().includes(code) && sh().includes('?room=' + code) && sh().includes('座位 0/12'));
 ok('不满 12 人不能发牌', document.querySelector('#sheet .btn.pri').disabled);
 // 13 位玩家：1~12 各坐一个座位，第 13 位晚到也想坐 3 号
 const P = [];
 for (let i = 1; i <= 13; i++) { const k = await plKeys(); P.push({pub: rid(), ...k, name: '玩家' + i}); }
 for (let i = 0; i < 12; i++) await fetch(fbU(code + '/req/' + P[i].pub), {method: 'PATCH', body: JSON.stringify({name: P[i].name, key: P[i].key, seat: i + 1, ts: {'.sv': 'timestamp'}})});
 await fetch(fbU(code + '/req/' + P[12].pub), {method: 'PATCH', body: JSON.stringify({name: P[12].name, key: P[12].key, seat: 3, ts: {'.sv': 'timestamp'}})});
 ok('12 人按请求坐下', await until(() => Object.keys(RM.seats).length === 12), RM.seats);
 ok('先到先得：3 号不被后来的人挤掉', RM.seats.s3.pub === P[2].pub && !Object.values(RM.seats).some(x => x.pub === P[12].pub));
 ok('座位同步到服务器', await until(() => room().seats && Object.keys(room().seats).length === 12 && room().seats.s5.name === '玩家5'));
 ok('面板实时更新座位数', sh().includes('座位 12/12') && !document.querySelector('#sheet .btn.pri').disabled);
 // 发牌
 await roomDeal();
 const cnt = {}; S.seats.forEach(s => cnt[s.role] = (cnt[s.role] || 0) + 1);
 ok('发牌后每个座位都有身份，数量与板子一致', S.seats.every(s => s.role) && Object.entries(BD().cnt).every(([k, c]) => cnt[k] === c), cnt);
 ok('名字自动录入', S.names.join() === P.slice(0, 12).map(p => p.name).join(), S.names);
 ok('记录里有联机发牌', S.log.some(l => l.x.includes('联机发牌')));
 ok('服务器只存密文', await until(() => room().roles && Object.keys(room().roles).length === 12) && !JSON.stringify(room().roles).includes('"role"') && !JSON.stringify(room()).includes('seer'));
 let dec = 0;
 for (let i = 0; i < 12; i++) { const r = room().roles[P[i].pub], v = JSON.parse(await decWith(P[i].priv, r.c)); if (v.role === S.seats[i].role && v.n === i + 1 && v.gid === S.id) dec++; }
 ok('每位玩家只能用自己的私钥解出自己的身份', dec === 12, dec);
 let cross = false; try { await decWith(P[1].priv, room().roles[P[0].pub].c); cross = true; } catch (e) {}
 ok('别人的私钥解不开', !cross);
 ok('房间标记本局已发牌', await until(() => room().meta.gid === S.id && room().meta.cur === S.id));
 ok('发牌后座位锁定，不能请离', roomDealt() && [...document.querySelectorAll('#sheet .pk button')].every(b => b.disabled));
 // 玩家手机
 plStart({code, pub: P[0].pub, priv: P[0].priv, key: P[0].key, name: P[0].name, on: 1});
 ok('玩家收到身份', await until(() => PL.my && PL.my.role === S.seats[0].role), PL.my);
 ok('身份默认盖住', app().includes('点击查看身份') && !app().includes(R[S.seats[0].role].n + '阵营'));
 plFlip(); ok('点开看到身份、号码、技能', app().includes(R[S.seats[0].role].n) && app().includes('1号 · 你的身份') && app().includes(CAMPN[R[S.seats[0].role].c]));
 plFlip(); ok('再点盖住', app().includes('点击查看身份'));
 ok('玩家界面座位已锁定', [...document.querySelectorAll('.plm .pk button')].every(b => b.disabled) && app().includes('你坐在 1 号'));
 // 联机行动：夜里各身份在自己手机上操作，白天手机投票
 const who = k => S.seats.filter(s => s.role === k).map(s => s.n);
 const phone = async i => { plStart({code, pub: P[i].pub, priv: P[i].priv, key: P[i].key, name: P[i].name, on: 1}); return until(() => PL.task && PL.task.k === taskKey()); };
 const ix = id => PL.task.acts.findIndex(e => e.id === id), act = id => PL.task.acts.find(e => e.id === id);
 ok('房间公布法官公钥', await until(() => room().meta.jk && room().meta.jk.n));
 ok('每人一份加密任务，看不出身份', await until(() => room().ask && Object.keys(room().ask).length === 12) && !/预言家|女巫|狼人|seer|witch|wolf/.test(JSON.stringify(room().ask)));
 upd(() => S.n.step = 1);
 const W = who('wolf'), V = who('villager'), wi = who('witch')[0], se = who('seer')[0], hu = who('hunter')[0];
 ok('狼人手机出现刀人和队友', await phone(W[0] - 1) && ix("pickT('knife')") >= 0 && PL.task.team.length === 3 && app().includes('刀口') && app().includes('队友'), PL.task);
 plAct(ix("pickT('knife')"), V[0]); ok('狼人手机刀人自动录入', await until(() => S.n.knife === V[0]));
 await phone(W[1] - 1); ok('队友手机看到这名狼人选了谁', await until(() => PL.task.team.some(x => x.n === W[0] && x.p === V[0])), PL.task.team);
 plAct(ix("pickT('knife')"), V[1]); ok('后提交的狼人改刀口', await until(() => S.n.knife === V[1]));
 await phone(V[2] - 1); ok('其他人手机只显示闭眼', PL.task.w === 1 && !PL.task.acts && app().includes('天黑请闭眼'));
 plSend("pickT('knife')", V[3]); await sleep(300); ok('不是该身份的提交不录入', S.n.knife === V[1]);
 upd(() => S.n.step = 2);
 await phone(wi - 1); ok('女巫手机看到谁被刀，没有手势提示', PL.task.say.includes(V[1] + '号') && !/大拇指|摇手/.test(PL.task.say), PL.task.say);
 const ai = PL.task.acts.findIndex(e => e.ty === 'tog');
 plAct(ai, 1); ok('女巫手机用解药', await until(() => S.n.anti === true));
 ok('用了解药，毒药同夜不能用', await until(() => act("pickT('poison')").dis));
 plAct(ai, 0); await until(() => S.n.anti === false && !act("pickT('poison')").dis);
 plAct(ix("pickT('poison')"), W[2]); ok('女巫手机毒人', await until(() => S.n.poison === W[2] && S.n.anti === false));
 upd(() => S.n.step = 3);
 await phone(se - 1); plAct(ix("pickT('check')"), W[0]);
 ok('预言家手机查验并看到结果', await until(() => S.n.check === W[0] && PL.task.info.some(t => t.includes('狼人'))), PL.task);
 ok('别人手机看不到查验结果', !JSON.stringify(room()).includes('狼人'));
 const ci = ix("pickT('check')"); plSend("pickT('check')", se); await sleep(300); ok('不能查验自己', S.n.check === W[0] && !act("pickT('check')").opts.includes(se) && ci >= 0);
 const stale = PL.task.k; upd(() => S.n.step = 4); await until(() => PL.task.k !== stale);
 await fetch(fbU(code + '/ans/' + P[se - 1].pub), {method: 'PUT', body: JSON.stringify({c: await seal(room().meta.jk, JSON.stringify({gid: S.id, k: stale, id: "pickT('check')", v: V[2]}))})});
 await sleep(300); ok('上一步的旧提交不录入', S.n.check === W[0]);
 await phone(hu - 1); ok('猎人手机看到开枪状态', PL.task.info.some(t => /开枪/.test(t)) && !PL.task.info.some(t => /拇指/.test(t)), PL.task);
 upd(() => S.n.step = stepsOf().length - 1); confirmDawn(); ok('天亮', !S.night && seat(V[1]).dead && seat(W[2]).dead);
 // 首个白天：手机报名上警 → 警下手机投票 → 选出警长后公布死讯
 const pan = () => { const d = document.createElement('div'); d.innerHTML = dayPanel(); return d.textContent; };
 ok('联机竞选先开始上警报名，死讯后公布', electing() && pan().includes('上警报名') && !pan().includes('昨晚，'), pan().slice(0, 400));
 suOpen(); suClose(); ok('无人上警，结束报名警徽直接流失', S.badgeLost && !electing() && S.log.some(x => /警徽流失/.test(x.x)) && pan().includes('昨晚，'));
 upd(() => { S.badgeLost = false; S.su = null; S.log = S.log.filter(x => !/警徽流失/.test(x.x)); });
 suOpen(); const ca = [W[0], V[1], se], nv = S.seats.find(x => !x.dead && !ca.includes(x.n) && x.n !== V[1]).n;
 await phone(V[1] - 1); ok('昨夜出局的玩家竞选时还看不到死讯，可以上警', !!PL.task.pol && !PL.task.dead && app().includes('警长竞选'), PL.task);
 for (const n of ca) { await phone(n - 1); await until(() => PL.task.pol); plSend('pol', 1); }
 await phone(nv - 1); await until(() => PL.task.pol); plSend('pol', 0);
 ok('手机上警自动记入', await until(() => ca.slice().sort((x, y) => x - y).join() === S.police.join() && S.su.no.includes(nv)), S.police);
 await phone(se - 1); plSend('pol', 0); ok('报名结束前可以改成不上警', await until(() => !S.police.includes(se) && S.su.no.includes(se)));
 plSend('pol', 1); await until(() => S.police.includes(se));
 suClose(); ok('结束报名进入警上发言', suSt() === 2 && electing() && pan().includes('警长投票'));
 await phone(W[0] - 1); ok('警上玩家手机有退水', await until(() => PL.task.out) && app().includes('退水'));
 plSend('out', 1); ok('手机退水自动记入', await until(() => S.out.includes(W[0])));
 await phone(nv - 1); ok('警下玩家此时没有退水', !PL.task.out && !PL.task.pol);
 openVote('sheriff'); close_();
 await phone(V[1] - 1); ok('警上玩家不能投警长票', await until(() => PL.task.k === taskKey()) && !PL.task.vote);
 const sv = voters(); ok('上过警的（含退水）都不投票', !sv.some(n => S.police.includes(n)) && sv.includes(nv));
 for (const n of sv.slice(0, 3)) { await phone(n - 1); await until(() => PL.task.vote); plVote(se); }
 ok('警下玩家手机投警长票', await until(() => sv.slice(0, 3).every(n => S.v.m[n] === se)), S.v);
 voteOk(); ok('选出警长后公布昨夜死讯', seat(se).badge && !electing() && pan().includes('昨晚，'), pan().slice(0, 300));
 openVote('exile'); close_();
 const vs = S.seats.filter(s => !s.dead).map(s => s.n).slice(0, 3);
 for (const n of vs) { await phone(n - 1); await until(() => PL.task.vote); plVote(V[2]); }
 ok('手机投票自动记入记票', await until(() => vs.every(n => S.v.m[n] === V[2])), S.v);
 ok('投票时结果不公开', !room().meta.vr);
 await phone(vs[0] - 1); plVote(0); ok('手机改成弃票', await until(() => S.v.m[vs[0]] === undefined));
 await phone(V[1] - 1); ok('出局玩家不能投票', !!PL.task.dead && !PL.task.vote && app().includes('你已出局'));
 voteOk(); ok('确认后放逐', S.d && S.d.n === V[2]);
 ok('法官确认后所有手机看到投票结果', await until(() => room().meta.vr && room().meta.vr.includes('放逐投票') && app().includes('最近投票结果')), room().meta.vr);
 // 每个板子走两夜：每个环节只靠身份本人的手机提交，都能让“下一步”可点
 const bad = [], seen = new Set();
 for (const b of Object.keys(BOARDS)) {
  startGame(b); close_(); const rl = []; for (const [k, c] of Object.entries(BD().cnt)) for (let i = 0; i < c; i++) rl.push(k);
  upd(() => { S.seats.forEach((x, i) => x.role = rl[(i * 5) % 12]); if (b === 'xiyou') S.xy.tang = S.seats.find(x => x.role === 'villager').n; }); RM.gid = S.id;
  for (let night = 1; night <= 2 && S.night !== undefined; night++) {
   for (let g = 0; g < 20 && S.night; g++) {
    const key = curKey();
    for (let pass = 0; pass < 4; pass++) for (const s of actorsOf(key).filter(x => !x.dead)) {
     const pub = RM.seats['s' + s.n].pub, tk = taskFor(s.n, key, STEPS[key]());
     (tk.acts || []).forEach(e => { if (e.dis || e.ty === 'tog' || (e.cur !== null && e.cur !== undefined)) return; seen.add(b + ':' + e.id.replace(/[()',0-9]/g, ''));
      const o = e.opts.filter(n => n !== s.n), v = e.ty === 'seat' ? (o[0] || e.opts[0] || 0) : e.ty === 'multi' ? (e.opts.length >= e.min ? e.opts.slice(0, e.max) : 0) : {n: o[0], skill: 'check'};
      applyAns(pub, {gid: S.id, k: taskKey(), id: e.id, v}); });
    }
    const x = STEPS[key](); if (!(x.ok === undefined || x.ok)) bad.push(b + ' 第' + S.day + '夜 ' + key);
    if (key === 'dawn') { confirmDawn(); break; } upd(() => S.n.step++);
   }
   if (!S.night && !S.win) { commit('', () => exile_(0)); nextNight(); }
  }
 }
 close_();
 ok('各板子各环节都能用手机完成', !bad.length, bad);
 ok('覆盖交换、交易、共舞、寻宝、榜样、学习、刀人', ['magician:pickSwap', 'bros:pickTrade', 'masq:pickDance', 'xiyou:pickHuntwukong', 'hybrid:pickModel', 'mech:pickTlearn', 'std:pickTknife', 'beauty:pickTcharm'].every(k => seen.has(k)), [...seen].join(' '));
 ok('页面无报错', !document.querySelector('#toast').textContent.includes('操作失败'));
 await phone(0); ok('切回 1 号手机', PL.pub === P[0].pub);
 // 法官开新局：玩家身份收回，可换座
 startGame('wkguard');
 ok('法官开新局后玩家身份收回', await until(() => !PL.my && app().includes('选座位') === false && app().includes('点空位可换座')), app().slice(0, 300));
 ok('玩家看到新板子', await until(() => app().includes('狼王守卫')));
 plSit(0); ok('玩家起身后座位空出', await until(() => !RM.seats.s1 && room().seats && !room().seats.s1));
 plSit(1); ok('玩家重新坐下', await until(() => RM.seats.s1 && RM.seats.s1.pub === P[0].pub));
 plSit(2); ok('有人的座位坐不上', await until(() => RM.seats.s1 && RM.seats.s1.pub === P[0].pub && RM.seats.s2.pub === P[1].pub && room().req[P[0].pub].seat === 2, 1500));
 plSit(1);
 // 加入房间流程（另一部手机）
 const keep = PL; PL = null; render();
 openJoin(code); document.querySelector('#jn').value = '<小红>'; await plJoin();
 ok('通过房号加入房间', PL && PL.code === code && PL.name === '小红' && await until(() => room().req[PL.pub] && room().req[PL.pub].name === '小红'));
 ok('名字去掉危险字符', !JSON.stringify(room()).includes('<'));
 openJoin('9999'); document.querySelector('#jc').value = '0000'; await plJoin(); ok('房号不存在时提示', document.querySelector('#toast').textContent.includes('没有这个房间'));
 close_(); plLeave(); ok('离开后回到法官界面', !PL && await until(() => !room().req[JSON.parse(localStorage.getItem('lrs-player')).pub]));
 PL = keep; render();
 // 请离
 await until(() => RM.seats.s1); roomSheet(); roomKick(4);
 ok('法官请离座位', !RM.seats.s4 && await until(() => room().req[P[3].pub].seat === 0 && !RM.seats.s4));
 await roomDeal(); ok('少人时不能发牌', !S.seats.some(s => s.role) && document.querySelector('#toast').textContent.includes('还差'));
 // 房间里选板子
 home = true; roomSheet(); ok('房间面板有板子选择', sh().includes('先选一个板子') && document.querySelector('#sheet').innerHTML.includes('roomBoard('));
 roomBoard('wkguard'); ok('房间里选板子开新局', !home && S.board === 'wkguard' && sh().includes('联机房间') && /class="cur"[^>]*roomBoard\('wkguard'\)/.test(document.querySelector('#sheet').innerHTML));
 // 测试机器人
 startGame('std'); roomSheet(); ok('有加机器人按钮', sh().includes('加机器人'));
 await Promise.all(P.slice(5, 12).map(p => fetch(fbU(code + '/req/' + p.pub), {method: 'DELETE'}))); ok('7 人离开', await until(() => Object.keys(RM.seats).length === 4), RM.seats);
 const real = Object.keys(RM.seats).length; await roomBots();
 ok('机器人补满到 11 人', await until(() => Object.keys(RM.seats).length === 11 && Object.values(RM.seats).filter(x => /^机器人/.test(x.name)).length === 11 - real), RM.seats);
 ok('机器人坐空位，不挤真人', Object.values(RM.seats).filter(x => x.pub === P[0].pub).length === 1);
 await roomBots(); ok('满 11 人后不再加', Object.keys(RM.seats).length === 11);
 await sleep(100); const free12 = Array.from({length: 12}, (_, i) => i + 1).find(i => !RM.seats['s' + i]);
 await fetch(fbU(code + '/req/' + P[3].pub), {method: 'PATCH', body: JSON.stringify({seat: free12})});
 ok('真人补上第 12 位', await until(() => Object.keys(RM.seats).length === 12));
 await roomDeal(); const bk = Object.entries(RM.seats).find(([k, x]) => /^机器人/.test(x.name));
 ok('有机器人也能发牌', S.seats.every(s => s.role) && room().roles && Object.keys(room().roles).length === 12 && S.names.some(n => /^机器人/.test(n)), bk);
 // 机器人自动夜间操作和投票
 close_(); const botN = new Set(Object.entries(RM.seats).filter(([k, x]) => /^机器人/.test(x.name)).map(([k]) => +k.slice(1)));
 const stuck = [], did = [];
 for (let g = 0; g < 20 && S.night; g++) { const key = curKey(); if (key === 'dawn') break;
  const ac = actorsOf(key).filter(s => !s.dead), anyBot = ac.some(s => botN.has(s.n)), allBot = ac.length && ac.every(s => botN.has(s.n));
  if (anyBot) { const n0 = JSON.stringify(S.n); const x0 = STEPS[key](), need = stepActs(x0).filter(e => !e.dis && e.ty !== 'tog').length;
   if (need && !(await until(() => JSON.stringify(S.n) !== n0, 5000))) stuck.push(key); else if (need) did.push(key);
   await sleep(2200); const x = STEPS[key](); if (allBot && !(x.ok === undefined || x.ok)) stuck.push(key + '(ok)'); }
  upd(() => S.n.step++); }
 ok('机器人夜里自动操作，各环节都能往下走', !stuck.length && did.includes('wolf') && S.n.knife, {stuck, did, n: S.n});
 upd(() => S.n.step = stepsOf().length - 1); confirmDawn(); suOpen();
 ok('机器人手机报名上警或不上警', await until(() => S.seats.filter(x => present(x) && botN.has(x.n)).every(x => S.police.includes(x.n) || S.su.no.includes(x.n)), 5000), S.su);
 suClose(); if (electing()) { await sleep(2200); openVote('sheriff'); close_(); const sv = voters().filter(n => botN.has(n));
  ok('机器人投警长票', await until(() => Object.keys(S.v.m).filter(n => botN.has(+n)).length >= Math.ceil(sv.length / 2), 5000), S.v); voteOk(); } else ok('机器人投警长票', S.badgeLost);
 openVote('exile'); close_();
 const bv = voters().filter(n => botN.has(n));
 ok('机器人自动投票，不投自己', await until(() => Object.keys(S.v.m).filter(n => botN.has(+n)).length >= Math.ceil(bv.length / 2), 5000) && await sleep(2200) === undefined && Object.entries(S.v.m).every(([n, v]) => +n !== v), S.v.m);
 ok('真人的票不会被机器人代投', bv.length === voters().filter(n => botN.has(n)).length && !voters().filter(n => !botN.has(n)).some(n => S.v.m[n] !== undefined), S.v.m);
 ok('发牌后不能加减机器人', !sh().includes('加机器人'));
 startGame('std'); roomSheet(); roomBotsOff(); ok('移除机器人', await until(() => !Object.values(RM.seats).some(x => /^机器人/.test(x.name)) && !Object.values(room().req).some(r => r.bot)));
 // 法官刷新：恢复房间
 const c0 = RM.code; RM.es.close(); RM = null; await roomResume();
 ok('法官刷新后恢复房间与座位', RM && RM.code === c0 && Object.keys(RM.seats).length === Object.keys(room().seats || {}).length && Object.keys(RM.seats).length > 0, RM && RM.seats);
 // 关房
 roomClose(); ok('关房后法官端清空', !RM && !localStorage.getItem('lrs-room'));
 ok('玩家看到房间已关闭', await until(() => app().includes('房间已关闭')));
 plLeave(); ok('玩家返回首页', !PL && !document.querySelector('.plm'));
 ok('页面无 undefined', !/undefined|NaN/.test(document.body.textContent));
} catch (e) { T.push('EXC ' + e.message + ' ' + e.stack); }
subs.forEach(s => s.close()); window.fetch = RF; window.EventSource = RE; FB = F0;
if (RM) { RM.es && RM.es.close(); RM = null; } if (PL) { PL.es && PL.es.close(); PL = null; }
localStorage.removeItem('lrs-room'); localStorage.removeItem('lrs-player');
close_(); S.names = Array(12).fill(''); startGame('hybrid'); close_(); ADV = 350;
return JSON.stringify({pass, fails: T});
})()
