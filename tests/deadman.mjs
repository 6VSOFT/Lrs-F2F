// 亡者神抽规则页的测试：node tests/deadman.mjs；加 --shots 会把截图存到 tests/out
import {rule, seats} from './rule.mjs';
await rule('deadman', async c => { const {ok, ev, J, T, click, reload, shot, shots} = c;
  ok('能填的数字', await ev("[0,2,7].every(v=>okv(0,v))&&![1,8].some(v=>okv(0,v))&&[0,4,9].every(v=>okv(9,v))&&![3,10].some(v=>okv(9,v))")); const num = (k, v) => ev(`(()=>{const e=document.querySelector('#sf [data-n=${k}]');e.value='${v}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`); for (let i = 0; i < 9; i++) await num('s' + i, 7); await num('s9', 9); ok('最高 72 分', (await T('#st')).includes('72 分') && !(await T('#dw')), await T('#st'));
  await num('s0', 9); ok('填错会提醒，先不算', (await T('#dw')).includes('船锚填了 9') && (await T('#st')).includes('65 分'), await T('#dw')); await click('#sp [data-v="1"]'); for (let i = 1; i < 9; i++) await num('s' + i, 7); await num('s9', 9); await num('n', 12); ok('同分比张数', (await T('#st')).includes('2 号领先65 分，同分比谁收的牌多'), await T('#st')); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#sp').scrollIntoView()"); await shot('deadman-score2.png'); }
  ok('刷新后还在', await reload() && await ev('sb.p[1].n') === 12); await ev("localStorage.setItem('deadman-score','{}')"); ok('存坏了也打得开', await reload() && await ev('sb.n') === 3); ok('十种花色都有图和说明', await ev("[...document.querySelectorAll('#suit .row')][0].children.length") === 10);
  await seats(c, 'deadman', 'sb.n', '#sp');
});
