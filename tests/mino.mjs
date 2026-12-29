// 神骰鬼脸规则页的测试：node tests/mino.mjs；加 --shots 会把截图存到 tests/out
import {rule, seats} from './rule.mjs';
await rule('mino', async c => { const {ok, ev, J, T, click, reload, size, shot, shots} = c;
  // 谁赢：照官方规则书的条文和例子
  for (const [l, i, x] of [['6 7 2 7 5', 3], ['旗 旗 旗', 0], ['旗 1 旗', 1], ['3 3 2', 1], ['7 狮 7', 1, 0], ['狮 鱼 狮', 2, 0], ['牛 狮 狮 5', 0, 60], ['鱼 牛 7', 0, 50], ['牛 鱼 鱼', 2, 50], ['狮 鱼 牛 7', 1, 50], ['鱼 7 鱼', 2, 0], ['牛 旗 7', 0, 0]]) { const r = await J(`winner(${JSON.stringify(l.split(' '))})`); ok('谁赢 ' + l, r.i === i && (x === undefined || r.x === x), r); }
  // 计分：轮、注、赢、狮鹫、牛头怪
  for (const [a, v] of [[[4, 0, 0, 0, 0, 0], 40], [[4, 0, 1, 0, 0, 0], -40], [[5, 3, 3, 0, 0, 0], 60], [[5, 3, 1, 0, 0, 0], -20], [[6, 2, 2, 2, 0, 0], 100], [[6, 2, 2, 0, 1, 0], 90], [[6, 2, 3, 2, 1, 0], -10], [[6, 2, 2, 2, 1, 1], 40], [[6, 2, 0, 0, 0, 1], 0], [[6, 0, 0, 0, 0, 1], 60]]) ok('计分 ' + a, await ev(`score(${a})`) === v, await ev(`score(${a})`));
  ok('骰子 36 颗', await ev("[...document.querySelectorAll('.dk .mut')].reduce((a,e)=>a+parseInt(e.textContent),0)") === 36); ok('每颗六面', await ev("[...document.querySelectorAll('.dk .ds')].every(e=>e.children.length===6)"));
  // 判断器
  for (const f of ['7', '狮', '鱼', '狮']) await click(`#kb [data-v="${f}"]`); ok('判断：狮鹫打败美人鱼', (await T('#jr')).startsWith('第 4 个人赢'), await T('#jr')); await click('#jb'); ok('拿掉最后一颗', (await T('#jr')).startsWith('第 2 个人赢')); await click('#kb [data-v="牛"]'); ok('三种都有', (await T('#jr')).includes('加 50 分') && await ev("document.querySelector('#kb [data-v=\"牛\"]').disabled")); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#judge').scrollIntoView()"); await shot('mino-judge.png'); } await click('#jc'); ok('清空', await ev("!document.querySelector('#jr').textContent&&document.querySelector('#jc').disabled"));
  // 计分表：3 人第 2 轮
  await click('#pn [data-v="3"]'); ok('3 人 8 轮', await ev("document.querySelectorAll('#rn button').length") === 8); await click('#pn [data-v="6"]'); ok('6 人 6 轮', await ev("document.querySelectorAll('#rn button').length") === 6); await click('#pn [data-v="3"]'); await click('#rn [data-v="2"]');
  const add = (p, k) => click(`#ps [data-p="${p}"][data-k="${k}"][data-x="1"]`); await add(0, 'b'); await add(0, 'w'); await add(0, 'g'); await add(1, 'b'); ok('没记完不算', (await T('#ck')).includes('还差 1 墩') && (await T('#tt')).includes('算了 0 轮')); await add(2, 'w');
  ok('总分', await J("[...document.querySelectorAll('#tt tbody tr')].map(r=>r.textContent)").then(a => a.join() === '1 号 · 领先50,2 号−10,3 号−20'), await T('#tt')); if (shots) { await ev("document.querySelector('#board').scrollIntoView()"); await shot('mino-board.png'); }
  await click('#ez'); ok('新手玩法', (await T('#tt tbody')).includes('1 号 · 领先20') && !(await T('#tt tbody')).includes('−')); await click('#ez'); ok('刷新后还在', await reload() && (await T('#tt')).includes('领先50')); await ev("localStorage.setItem('mino-score','{\"n\":9}')"); ok('存坏了也打得开', await reload() && (await T('#tt')).includes('算了 0 轮'));
  await add(0, 'w'); await click('#nw'); ok('清分要点两次', (await T('#nw')).includes('再点一次') && await ev('at(1,0).w') === 1); await click('#nw'); ok('清掉了', await ev('at(1,0).w') === 0);
  await seats(c, 'mino', 'bd.n', '#ps');
});
