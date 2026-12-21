// 录入顺序专项：首夜每一步先试着点目标（应被锁住）→ 录身份 → 随机点目标 → 再改身份时不能选自己当晚的目标
// 在页面里执行，返回 {pass, fails, out}
(() => {
const _adv = ADV; ADV = 0; dayAll = true;
let pass = 0; const fails = [], out = {steps: 0, locked: 0, refused: 0};
const ok = (n, c) => { if (c) pass++; else if (fails.length < 40) fails.push(n); };
const ri = n => Math.floor(Math.random() * n), pick = a => a[ri(a.length)];
const btns = () => [...document.querySelectorAll('.wiz .row button')];
const tgtBtns = () => btns().filter(b => /pickT\('/.test(b.getAttribute('onclick') || ''));
for (const bd of Object.keys(BOARDS)) {
 if (BOARDS[bd].ids) continue; // 身份另有一步统一录入的板子不在首夜各步录身份
 for (let run = 0; run < 4; run++) {
  startGame(bd); S.hide = false;
  // 先录好狼人（狼队里的特殊狼要从狼人中指认）
  const want = BD().cnt.wolf + BD().pack.filter(k => k !== 'wolf').reduce((a, k) => a + (BD().cnt[k] || 0), 0);
  const order = S.seats.map(s => s.n).sort(() => Math.random() - .5);
  order.slice(0, want).forEach(n => seat(n).role = 'wolf'); save();
  const st = stepsOf();
  for (let i = 0; i < st.length; i++) {
   const key = st[i]; if (key === 'wolf' || key === 'dawn') continue;
   S.n.step = i; render(); out.steps++;
   const need = [...new Set([...document.querySelector('.wiz').innerHTML.matchAll(/pickOne\('(\w+)'\)/g)].map(m => m[1]))].filter(k => !one(k));
   if (document.querySelector('.wiz .idfirst')) {
    out.locked++;
    ok(`${bd}|${key} 未录身份时目标应锁住`, tgtBtns().every(b => b.disabled));
   }
   // 录身份
   for (const k of need) { pickOne(k); const o = window._pk.o, c = S.seats.filter(s => o.ok(s)); if (c.length) o.done(pick(c).n); close_(); }
   S.n.step = i; render();
   ok(`${bd}|${key} 录完身份应解锁`, !document.querySelector('.wiz .idfirst') || need.some(k => !one(k)));
   // 随机点目标
   for (const b of tgtBtns().filter(b => !b.disabled)) {
    const f = b.getAttribute('onclick').match(/pickT\('(\w+)'\)/)[1]; const o = PO.T(f), c = S.seats.filter(s => o.ok(s));
    if (c.length && Math.random() < .8) { o.done(pick(c).n); S.n.step = i; render(); }
   }
   // 再改身份：不能选到这个身份当晚的目标
   for (const k of need) {
    if (!one(k)) continue; pickOne(k); const o = window._pk.o;
    for (const s of S.seats) if (ownT(k, s.n)) { out.refused++; ok(`${bd}|${key} ${R[k].n}不能改成自己的目标 ${s.n}号`, !o.ok(s)); }
    close_();
   }
  }
  // 天亮前：没有任何身份把技能用在自己身上
  S.n.step = st.indexOf('dawn'); render();
  for (const k of Object.keys(OWN)) { const me = one(k); if (me) ok(`${bd} 天亮前 ${R[k].n}${me.n}号 没有把技能用在自己身上`, !ownT(k, me.n)); }
  ok(`${bd} 天亮核对显示`, !!document.querySelector('.wiz .chk'));
 }
}
ADV = _adv; S.hide = false; startGame('std'); save(); render();
return JSON.stringify({pass, fails, out});
})()
