// 瞎掰王规则页的测试：node tests/upper.mjs；加 --shots 会把截图存到 tests/out
import {rule, seats} from './rule.mjs';
await rule('upper', async c => { const {ok, ev, J, T, click, reload, shot, shots} = c;
  // 计分：t 想想、d 难度、x 被指、h 老实人、c 公三小
  for (const [g, v] of [[{t: 0, d: 2, x: 1, h: 1, c: -1}, '2,2,0,0'], [{t: 0, d: 3, x: 2, h: 1, c: -1}, '0,0,3,0'], [{t: 0, d: 1, x: 1, h: 1, c: 2}, '2,1,-1,0'], [{t: 0, d: 1, x: 2, h: 1, c: 1}, '-3,0,1,0'], [{t: 0, d: 2, x: 2, h: 1, c: 2}, '1,0,1,0'], [{t: 3, d: 3, x: 0, h: 0, c: 0}, '3,0,0,0']]) ok('计分 ' + JSON.stringify(g), (await J(`points(4,${JSON.stringify(g)})`)).join() === v, await J(`points(4,${JSON.stringify(g)})`));
  ok('每人当想想的次数', await ev('[3,4,5,6,7,8,9].map(TIMES).join()') === '3,3,2,2,2,1,1');
  const set = async (d, x, h, c) => { for (const [k, v] of [['d', d], ['x', x], ['h', h], ['c', c]]) await click(`#fm [data-k=${k}] [data-v="${v}"]`); };
  await click('#pn [data-v="8"]'); ok('8 人 8 回合', (await T('#ft')) === '第 1 回合，一共 8 回合'); ok('没选完不能记', await ev("document.querySelector('#ad').disabled")); ok('想想不能指自己', await ev("!document.querySelector('#fm [data-k=x] [data-v=\"0\"]')"));
  await set(2, 1, 1, 3); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#fm').scrollIntoView()"); await shot('upper-form.png'); } await click('#ad'); ok('总分', (await J("[...document.querySelectorAll('#tt tbody tr')].map(r=>r.textContent)")).slice(0, 2).join() === '1 号 · 领先6,2 号5', await T('#tt')); ok('换左边的人当想想', await ev('f.t') === 1); ok('有分数时不能改人数', await ev("(document.querySelector('#pn [data-v=\"4\"]').click(),st.n)") === 8);
  ok('刷新后还在', await reload() && await ev('st.l.length') === 1); await click('#un'); ok('撤回', await ev('st.l.length===0&&f.x===1&&f.c===3&&document.querySelector("#un").hidden')); await click('#fm [data-k=t] [data-v="1"]'); ok('换想想会清掉冲突', await ev('f.x===null&&f.h===null&&f.c===3')); await click('#fm [data-k=t] [data-v="0"]');
  for (let i = 0; i < 8; i++) await set(1, (i + 1) % 8, (i + 1) % 8, -1).then(() => click('#ad')); ok('打完了', (await T('#tt')).includes('赢了') && (await T('#ft')) === '打完了' && await ev("document.querySelector('#ad').disabled"), await T('#tt'));
  await click('#nw'); ok('清分要点两次', await ev('st.l.length') === 8); await click('#nw'); ok('清掉了', await ev('st.l.length') === 0); await ev("localStorage.setItem('upper-score','{\"n\":4,\"l\":[{\"t\":9}]}')"); ok('存坏了也打得开', await reload() && await ev('st.l.length') === 0);
  await seats(c, 'upper', 'st.n', '#tt');
});
