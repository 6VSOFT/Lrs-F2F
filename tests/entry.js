// 录入顺序穷举：每个板子、每个夜间目标、每个身份——先点目标，再把那个人录（改）成该身份，之后已录的目标必须仍合规则
(() => {
const _adv = ADV; ADV = 0; dayAll = true; let n = 0; const bad = {}, fields = {}, note = (k, d) => { (bad[k] = bad[k] || []).push(d); };
const legal = f => { const v = S.n[f]; if (!(v > 0)) return true; try { return !!TG[f][1](seat(v)); } catch (e) { return false; } };
const MU = [['sac', 'thor'], ['odin', 'thor'], ['stS', 'strange'], ['vc', 'var'], ['wkT', 'wukong'], ['elT', 'erlang']];
for (const bd of Object.keys(BOARDS)) for (const day of [1, 2]) {
 const deck = Object.entries(BOARDS[bd].cnt).flatMap(([k, c]) => Array(c).fill(k)), ks = [...new Set(deck)];
 close_(); startGame(bd); S.hide = false; S.day = day; deck.forEach((k, i) => { S.seats[i].role = k; }); S.n.knife = 0; settle(); if (S.win) { S.win = null; }
 const base = JSON.stringify(S), html = stepsOf().map((_, i) => { S.n.step = i; try { return wizard(); } catch (e) { return ''; } }).join('');
 const fs = Object.keys(TG).filter(f => html.includes(`'${f}'`)); fields[bd] = [...new Set([...(fields[bd] || []), ...fs])];
 const load_ = () => { S = JSON.parse(base); undo.length = 0; };
 for (const f of fs) for (const k of ks) {
  load_(); const x = S.seats.find(s => { try { return s.role !== k && TG[f][1](s); } catch (e) { return false; } }); if (!x) continue;
  S.n[f] = x.n; settle(); if (S.n[f] !== x.n) continue; // 这一步当晚不能用
  n++; const o = one(k); setRole(x.n - 1, k); if (o && cntOf(k) === 1) { seat(o.n).role = null; settle(); }
  if (!legal(f)) note(f + '←' + k, bd + ' 第' + day + '夜');
 }
 for (const [f, k] of MU) if (ks.includes(k)) { load_(); const o = one(k), l = S.seats.filter(s => s !== o).slice(-(f === 'odin' ? 4 : f === 'vc' ? 2 : /T$/.test(f) ? 1 : 3)).map(s => s.n); S.n[f] = l; settle(); if (!(S.n[f] || []).length) continue; n++; setRole(l[0] - 1, k); seat(o.n).role = null; settle(); if ((S.n[f] || []).includes(l[0])) note(f + '←' + k, bd + ' 第' + day + '夜'); }
}
ADV = _adv; undo.length = 0; close_(); startGame('hybrid');
return JSON.stringify({n, bad, fields});
})()
