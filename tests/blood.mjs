// 血契猎杀规则页的测试：node tests/blood.mjs；加 --shots 会把截图存到 tests/out
import {rule} from './rule.mjs';
await rule('blood', async ({ok, ev, J, T, click, shot, shots}) => {
  for (const [n, c, q, f] of [[6, 3, 0, 0], [7, 3, 1, 1], [8, 4, 0, 0], [9, 4, 1, 2], [10, 5, 0, 0], [11, 5, 1, 3], [12, 6, 0, 0]]) { const x = await J(`NUM(${n})`); ok('配置 ' + n, x.c === c && x.q === q && x.f === f && 2 * c + q === n, x); }
  const Z = {g: 0, p: 0, u: 0, q: 0, s: 0}; for (const [o, l] of [[{g: 1}, '1,5,6,7,8,9'], [{p: 2}, '1,5,6'], [{u: 1}, '2,3,4,7,8,9'], [{u: 2}, '2,3,4'], [{g: 1, u: 1}, '7,8,9'], [{g: 1, p: 1}, ''], [{u: 2, s: 1}, '1,2,3,4,5,6,7,8,9'], [{g: 1, u: 1, s: 1}, '1,5,6,7,8,9']]) { const r = await J(`guess(${JSON.stringify({...Z, ...o})})`); ok('推理 ' + JSON.stringify(o), r.l.join() === l, r); }
  ok('对照表和推理工具一样', await ev("[...document.querySelectorAll('#guess tbody tr')].slice(0,5).map(r=>r.cells[1].textContent.replace(/、/g,',')).join('|')===[{g:1,p:0,u:0},{g:2,p:0,u:0},{g:0,p:0,u:1},{g:0,p:0,u:2},{g:1,p:0,u:1}].map(o=>guess(o).l.join()).join('|')"));
  ok('角色标记和资料一样', await ev("[...document.querySelectorAll('#role .row.two .tk')].map(e=>[...e.children].filter(i=>i.textContent==='族').length).join()===RO.map(r=>r[1]).join()"));
  for (const [a, v] of [["'l',0", 'me'], ["'e',0", 'foe'], ["'m',0", 'foe'], ["'q',0", 'q'], ["'l',1", 'q'], ["'m',1", 'q']]) ok('胜负 ' + a, await ev(`verdict(${a})`) === v);
  for (const [a, v] of [['[3,5,8],0', 3], ['[1,4,6],0', 1], ['[1,4,6],1', 6], ['[2,4],1', 2], ['[],0', 0]]) ok('族长 ' + a, await ev(`leader(${a})`) === v);
  const add = k => click(`#gt [data-k=${k}][data-x="1"]`); await add('p'); await add('u'); ok('点出来：凤凰 7、8、9', (await T('#gr')).includes('凤凰氏族') && (await T('#gr')).includes('3 种可能') && await ev("document.querySelector('#gt [data-x=\"1\"]').disabled"), await T('#gr')); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#gs').scrollIntoView()"); await shot('blood-guess.png'); }
  await click('#gt [data-k=u][data-x="-1"]'); await add('g'); ok('两族都有：没调查官', (await T('#gr')).includes('不会出现')); await click('#go [data-v=q]'); ok('两族都有：调查官', (await T('#gr')).includes('一定是调查官'));
  await click('#jw [data-v=l]'); ok('刺中族长', (await T('#jr')).includes('动手的那一族赢')); await click('#jc [data-v="1"]'); ok('真诅咒', (await T('#jr')).includes('调查官一个人赢'));
  for (const v of [1, 4, 6]) await click(`#ln [data-v="${v}"]`); ok('族长是长老', (await T('#lr')).includes('1 号长老')); await click('#lq button'); ok('长老让位', (await T('#lr')).includes('6 号卫士')); await click('#pn [data-v="11"]'); ok('11 人', (await T('#pc')).includes('诅咒牌 4 张'));
});
