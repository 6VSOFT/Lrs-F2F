// 血与刃的白蔷薇规则页的测试：node tests/rose.mjs；加 --shots 会把截图存到 tests/out
import {rule} from './rule.mjs';
await rule('rose', async c => { const {ok, ev, J, T, click, reload, shot, shots} = c;
  const plus = async (k, n = 1) => { for (let i = 0; i < n; i++) await click(`#rs [data-k=${k}][data-x="1"]`); }, add = () => click('#radd');
  const bad = []; for (let k = 0; k < 4; k++) for (let f = 0; f < 6; f++) for (const r of [0, 1]) { const g = (await J(`judge({k:${k},f:${f},r:${r}})`))[0], w = k ? (r ? 'end' : 'cut') : f || r ? 'ok' : 'no'; if (g !== w) bad.push([k, f, r, g]); } ok('结算 48 种都对', !bad.length, bad);
  ok('没填不能记', await ev("document.querySelector('#radd').disabled")); await plus('f', 3); await add(); ok('献上 3 朵', (await T('#rt')).includes('献上 3 / 4')); await plus('f'); await add(); ok('花够了但白蔷薇没出现，还没赢', (await T('#rt')).includes('还没结束'), await T('#rt')); await plus('r'); await add(); ok('白蔷薇平安打出就赢', (await T('#rt')).includes('白蔷薇方赢了'));
  await plus('f'); ok('结束后不能再记', await ev("document.querySelector('#radd').disabled")); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#rs').scrollIntoView()"); await shot('rose-judge2.png'); } ok('刷新后还在', await reload() && await ev('Z.up') === 4);
  await click('#rx'); await click('#rx'); await plus('k'); await plus('f', 6); await add(); ok('斩 6 朵血刃方赢', (await T('#rt')).includes('血刃方赢了')); await click('#rx'); await click('#rx'); await plus('k'); await plus('r'); await add(); ok('斩白蔷薇马上赢', (await T('#rt')).includes('白蔷薇被斩了'));
  const num = (id, v) => ev(`(()=>{const e=document.querySelector('${id}');e.value='${v}';e.dispatchEvent(new Event('change'))})()`); await num('#ra', 5); await num('#rb', 'x'); ok('门槛可以改，乱填不收', (await J('[Z.a,Z.b]')).join() === '5,6'); await click('#rx'); await click('#rx'); ok('重新开始保留门槛', (await J('[Z.a,Z.up]')).join() === '5,0');
  for (const i of [1, 9, 12]) { await click(`#bk [data-v="${i}"]`); ok('魔法之书 ' + i, await ev(`document.querySelector('#bt').textContent.includes(document.querySelectorAll('#book table tbody tr')[${i - 1}].children[1].textContent)`)); } ok('一共 12 条', await ev("document.querySelectorAll('#book table tbody tr').length") === 12);
  await ev("localStorage.setItem('rose-zone','{\"a\":0}')"); ok('存坏了也打得开', await reload() && (await J('[Z.a,Z.b]')).join() === '4,6');
});
