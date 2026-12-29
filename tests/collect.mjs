// 小动物大眼萌规则页的测试：node tests/collect.mjs；加 --shots 会把截图存到 tests/out
import {rule} from './rule.mjs';
await rule('collect', async ({ok, ev, J, T, click, shot, shots}) => {
  // 0鳄鱼 1螃蟹 2猴子 3寄居蟹 4狮子 5章鱼 6变色龙 7鹦鹉
  for (const [l, k] of [['1,1,1,1', 'four'], ['1,1,2,1,1', ''], ['0,1,6,1,1', 'four'], ['6,1,1,1', 'four'], ['4,4,4,4', 'four'], ['0,1,2,3,4,5,7', 'lion'], ['0,1,2,3,4,5', ''], ['0,1,2,3,5,6,7', ''], ['0,1,2,3,4,5,6', 'lion'], ['1,1,7,7,3,3,5', 'octo'], ['1,1,7,7,3,3', ''], ['1,1,5,7,7,2,3,3', 'octo'], ['1,1,7,7,1,1,5', ''], ['5,5,1,1,6,2', 'octo'], ['1,1,2,1,1,7,7,5', ''], ['6,1,2,6', 'two'], ['', '']]) { const r = await J(`check([${l}])`); ok('检查 ' + l, r.k === k, r); }
  ok('8 种动物 8 张图', await ev("document.querySelectorAll('#zoo .row>div').length") === 8); ok('例子真的会赢', await ev("[...document.querySelectorAll('.eg')].every((e,i)=>check([...e.querySelectorAll('.im')].map(x=>+x.dataset.i)).k===['four','lion','octo'][i])"));
  for (const v of [1, 1, 6, 1]) await click(`#kb [data-v="${v}"]`); ok('牌列检查', (await T('#rs')).includes('动物联盟') && await ev("document.querySelectorAll('#ln .hi').length") === 4); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#chk').scrollIntoView()"); await shot('collect-check.png'); }
  await click('#ln [data-v="0"]'); ok('拿掉一张', (await T('#rs')).includes('还没赢')); await click('#kb [data-v="6"]'); ok('两张变色龙', (await T('#rs')).includes('牌堆底部')); await click('#cl'); ok('清空', await ev("document.querySelector('#cl').disabled&&!document.querySelector('#rs').textContent"));
});
