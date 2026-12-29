// 七大奇迹规则页的测试：node tests/wonders.mjs；加 --shots 会把截图存到 tests/out
import {rule, seats} from './rule.mjs';
await rule('wonders', async c => { const {ok, ev, J, T, click, reload, shot, shots} = c;
  for (const [n, g, off] of [[3, 5, '4,5,6,7'], [4, 6, '5,6,7'], [5, 7, '6,7'], [6, 8, '7'], [7, 9, '']]) { const x = await J(`setup(${n})`); ok('人数 ' + n, x.g === g && x.off.join() === off, x); }
  for (const [a, v] of [['3,2,1', 21], ['3,2,2', 31], ['0,0,0', 0], ['4,0,0', 16], ['1,1,0,1', 10], ['2,0,0,1', 9], ['3,3,2,1', 48], ['5,0,0,1', 36]]) ok('科技 ' + a, await ev(`sci(${a})`) === v, await ev(`sci(${a})`));
  for (const [a, v] of [['2,1,0', 1], ['2,1,1', 3], ['2,1,2', 5], ['0,1,2', -1], ['1,1,2', 0]]) ok('武力 ' + a, await ev(`mil(${a})`) === v);
  const Z = {w1: 0, w2: 0, w3: 0, l: 0, co: 0, wo: 0, bl: 0, ye: 0, pu: 0, s1: 0, s2: 0, s3: 0, sw: 0};
  for (const [o, v] of [[{w1: 1, w2: 1, w3: 1, l: 3}, 6], [{co: 14}, 4], [{wo: 10, bl: 13, s1: 3, s2: 2, s3: 1, ye: 4}, 48], [{l: 6}, -6]]) ok('总分 ' + JSON.stringify(o), await ev(`total(${JSON.stringify({...Z, ...o})})`) === v);
  const plus = (b, k) => click(`${b} [data-k=${k}][data-x="1"]`), num = (k, v) => ev(`(()=>{const e=document.querySelector('#sf [data-n=${k}]');e.value='${v}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await plus('#sg', 'a'); await plus('#sg', 'b'); await plus('#sg', 'w'); ok('点出来：任选标记凑一套', (await T('#sr')).includes('10 分'), await T('#sr')); await plus('#mg', 'me'); await click('#ma [data-v="1"]'); ok('点出来：武力', (await T('#mr')).includes('+6 分'), await T('#mr'));
  await click('#sn [data-v="3"]'); await num('co', '14'); await num('bl', '1a3'); await plus('#sf', 'w3'); ok('只收数字', await ev('sb.p[0].bl') === 13); ok('总分', (await T('#st')).includes('1 号领先22 分'), await T('#st')); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#sp').scrollIntoView()"); await shot('wonders-score.png'); }
  await click('#sp [data-v="1"]'); await num('bl', '22'); ok('同分比钱', (await T('#st')).includes('1 号领先22 分，同分比谁的钱多'), await T('#st')); await num('co', '2'); await click('#sp [data-v="0"]'); await num('co', '2'); ok('换人后数字还在', await ev("document.querySelector('#sf [data-n=bl]').value") === '13');
  ok('刷新后还在', await reload() && await ev('sb.p[1].bl') === 22); await click('#sx'); ok('清分要点两次', await ev('sb.p[1].bl') === 22); await click('#sx'); ok('清掉了', await ev('sb.p[1].bl') === 0 && await ev('sb.n') === 3);
  await ev("localStorage.setItem('wonders-score','{\"n\":3,\"p\":[{},{},{}]}')"); ok('存坏了也打得开', await reload() && await ev('sb.n') === 4);
  await seats(c, 'wonders', 'sb.n', '#sp');
});
