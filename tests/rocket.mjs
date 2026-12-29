// 谁是火箭队规则页的测试：node tests/rocket.mjs；加 --shots 会把截图存到 tests/out
import {rule} from './rule.mjs';
await rule('rocket', async ({ok, ev, J, T, click, shot, shots}) => {
  const R = await J('ROLE'); ok('身份加起来等于人数', Object.entries(R).every(([n, a]) => a.reduce((x, y) => x + y) === +n && a[0] === 1 && a[3] === 1), R);
  for (const [n, t] of [[3, '没有'], [4, '照牌面'], [6, '3 人']]) { await click(`#pn [data-v="${n}"]`); ok('选人数 ' + n, (await T('#pc')).includes(t), await T('#pc')); } ok('4 人没有加体力，5 人有', await ev("(()=>{setup(4);const a=document.querySelector('#pc').textContent;setup(5);return a.includes('不增加')&&document.querySelector('#pc').textContent.includes('各 +1')})()"));
  for (const [o, v] of [['{base:2}', 2], ['{base:2,power:1}', 3], ['{base:3,burn:1}', 1], ['{base:1,burn:1,power:1,orb:1}', 1], ['{base:3,guard:1}', 1], ['{base:3,guard:1,para2:1}', 3], ['{base:2,power:1,para:1}', 2], ['{base:3,blaze:1,orb:1}', 6], ['{base:3,blaze:1,guard:1}', 1]]) ok('伤害 ' + o, await ev(`damage(${o})`) === v, await ev(`damage(${o})`));
  await click('#da [data-v=power]'); ok('点力量强化', (await T('#dr')).startsWith('3 点')); await click('#da [data-v=burn]'); ok('点灼伤', (await T('#dr')).startsWith('1 点')); await click('#da [data-v=para]'); ok('状态只有一种', await ev("!dm.burn&&dm.para") && (await T('#dr')).startsWith('2 点')); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#dmg').scrollIntoView()"); await shot('rocket-damage.png'); }
  ok('25 张牌', await ev("document.querySelectorAll('#cd>div').length") === 25); await click('#cf [data-v=h]'); ok('筛选持有物', await ev("document.querySelectorAll('#cd>div').length") === 10); if (shots) { await ev("document.querySelector('#cf').scrollIntoView()"); await shot('rocket-held.png'); } await click('#cf [data-v=""]');
  ok('六种状态、三种强化', await ev("document.querySelectorAll('.im.b_').length") === 9);
});
