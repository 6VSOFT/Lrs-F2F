// 魔戒：中洲对决规则页的测试：node tests/middle.mjs；加 --shots 会把截图存到 tests/out
import {rule} from './rule.mjs';
await rule('middle', async c => { const {ok, ev, J, T, click, reload, shot, shots} = c;
  const map = await ev("(()=>{const r=[...document.querySelectorAll('#map table tbody tr')].map(t=>[...t.children].map(x=>x.textContent)),m=new Map(r.map(([a,b])=>[a,b.split('、')]));return m.size===7&&[...m].every(([a,l])=>l.every(b=>m.get(b)&&m.get(b).includes(a)))})()"); ok('地图相邻两边都写到', map);
  const at = (i, v) => click(`#mm [data-r="${i}"] [data-v="${v}"]`), M = () => T('#mo'); ok('一开始还没赢', (await M()).includes('还没有人马上赢') && (await M()).includes('一起赢')); await at(0, 1); await at(1, 1); await at(1, 2); ok('两边都有，两边都算', (await M()).includes('同盟 2 个地区，索伦 1 个地区') && (await M()).includes('同盟赢'), await M());
  for (let i = 0; i < 7; i++) if (!(await ev(`mw.r[${i}]&2`))) await at(i, 2); ok('七个地区都有', (await M()).includes('索伦马上赢') && (await M()).includes('7 个地区')); if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#mm').scrollIntoView()"); await shot('middle-win2.png'); } ok('刷新后还在', await reload() && (await M()).includes('索伦马上赢'));
  for (let i = 0; i < 6; i++) await click('#mr [data-k=a][data-x="1"]'); ok('两边都到，看谁先', (await M()).includes('看是谁先')); await click('#mx'); ok('清掉', (await M()).includes('还没有人')); for (let i = 0; i < 6; i++) await click('#mr [data-k=a][data-x="1"]'); ok('六个种族', (await M()).includes('同盟马上赢集齐 6 种'), await M());
  await click('#mx'); await click('#mt [data-v="2"]'); ok('被追上', (await M()).includes('索伦马上赢黑骑士')); await click('#mt [data-v="1"]'); ok('到火山', (await M()).includes('同盟马上赢护戒小队')); await ev("localStorage.setItem('middle-win','[1]')"); ok('存坏了也打得开', await reload() && await ev('mw.t') === 0);
});
