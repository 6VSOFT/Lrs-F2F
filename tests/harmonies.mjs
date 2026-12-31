// 和谐规则页的测试：node tests/harmonies.mjs；加 --shots 会把截图存到 tests/out
import {rule, seats} from './rule.mjs';
await rule('harmonies', async c => { const {ok, ev, J, T, click, reload, shot, shots} = c;
  const OK = {绿: ['', '棕', '棕棕'], 棕: ['', '棕'], 灰: ['', '灰', '灰灰'], 红: ['', '棕', '灰', '红'], 蓝: [''], 黄: ['']};
  const bad = await J(`(()=>{const O=${JSON.stringify(OK)},r=[];for(const [a] of C)for(const [b] of ON)if(!!can(a,b)!==O[a].includes(b)||!can(a,b)&&!whyNo(a,b))r.push(a+'放'+b);return r})()`); ok('可以放吗：72 种都对', bad.length === 0, bad);
  await click('#ka [data-v="灰"]'); ok('点出来：不能放', (await T('#kr')).includes('灰色只能叠在灰色上面'), await T('#kr')); await click('#kb [data-v="灰灰"]'); ok('点出来：可以放', (await T('#kr')).includes('3 层的山'));
  for (const [n, v] of [[0, 0], [1, 0], [2, 2], [3, 5], [4, 8], [5, 11], [6, 15], [7, 19], [10, 31]]) ok('河流 ' + n, await ev(`river(${n})`) === v);
  const Z = {t1: 0, t2: 0, t3: 0, m1: 0, m2: 0, m3: 0, fi: 0, bu: 0, rl: 0, is: 0, an: 0, sp: 0, cu: 0};
  for (const [o, v] of [[{t1: 1, t2: 1, t3: 1}, 11], [{m1: 2, m2: 1, m3: 1}, 12], [{fi: 2, bu: 3}, 25], [{rl: 5, is: 9}, 11], [{an: 63, sp: 9, cu: 8}, 72]]) ok('总分 ' + JSON.stringify(o), await ev(`total(${JSON.stringify({...Z, ...o})})`) === v);
  for (const [a, v] of [['39,"b","ea"', 0], ['40,"b","ea"', 1], ['130,"a","gr"', 7], ['160,"a","no"', 11], ['145,"b","no"', 8]]) ok('太阳 ' + a, await ev(`suns(${a})`) === v, await ev(`suns(${a})`));
  const plus = k => click(`#sf [data-k=${k}][data-x="1"]`), num = (k, v) => ev(`(()=>{const e=document.querySelector('#sf [data-n=${k}]');e.value='${v}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`), vis = k => ev(`document.querySelector('#sf [data-k=${k}]').offsetParent!==null`);
  ok('A 面只填河流', await vis('rl') && !await vis('is')); await click('#sn [data-v="2"]'); await plus('t3'); await plus('rl'); await plus('rl'); await num('an', '1a3'); ok('全桌总分', (await T('#st')).includes('1 号领先22 分'), await T('#st'));
  if (shots) { await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#sp').scrollIntoView()"); await shot('harmonies-score.png'); }
  await click('#sd [data-v="b"]'); ok('B 面只填岛', !await vis('rl') && await vis('is')); await plus('is'); ok('B 面算岛', (await T('#st')).includes('25 分'), await T('#st')); await num('cu', '3');
  await click('#sp [data-v="1"]'); await num('an', '25'); await num('cu', '2'); ok('同分比动物方块', (await T('#st')).includes('1 号领先25 分，同分比动物方块'), await T('#st'));
  ok('刷新后还在', await reload() && await ev('sb.p[1].an') === 25 && await ev('side') === 'b'); await click('#sx'); ok('清分要点两次', await ev('sb.p[1].an') === 25); await click('#sx'); ok('清掉了', await ev('sb.p[1].an') === 0 && await ev('sb.n') === 2);
  await ev("localStorage.setItem('harmonies-score','{\"n\":3,\"p\":[{},{},{}]}');localStorage.setItem('harmonies-side','7')"); ok('存坏了也打得开', await reload() && await ev('sb.n') === 4 && await ev('side') === 'a');
  await ev("(()=>{const e=document.querySelector('#ss');e.value='130';e.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok('点出来：太阳', (await T('#su')).includes('8 个太阳'), await T('#su'));
  const im = JSON.parse(await ev("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().then(()=>[i.getAttribute('src'),i.naturalWidth,+i.getAttribute('width'),i.naturalHeight,+i.getAttribute('height')],()=>[i.getAttribute('src'),0])})).then(JSON.stringify)")); const wrong = im.filter(x => !x[1] || x[0].startsWith('img/') && (x[1] !== x[2] || x[3] !== x[4])); ok('原图都打得开，尺寸对', im.length > 15 && !wrong.length, wrong);
  await click('[data-z]'); ok('点图放大', await ev("document.querySelector('#zm').open&&document.querySelector('#zm img').getBoundingClientRect().width>=1000&&document.documentElement.scrollWidth<=innerWidth")); await click('#zm .btn'); ok('放大后关得掉', !await ev("document.querySelector('#zm').open"));
  await seats(c, 'harmonies', 'sb.n', '#sp');
});
