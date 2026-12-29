// 桌游共用小工具（搜索规则、保持亮屏、最近玩过）的测试：node tests/tools.mjs；加 --shots 会把截图存到 tests/out
import fs from 'node:fs';
import path from 'node:path';
import {APP, serve, browser, sleep} from './lib.mjs';
let pass = 0; const fails = [], ok = (n, c, d) => { if (c) pass++; else { fails.push(n); console.log('✗ ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); } };
// 每款：要搜的词、结果里该有的字、（可选）点下去之后该成立的条件
const FIND = {cluedo: [['信封', '信封']], fliptoons: [['名气', '名气']], sgs: [['判定', '判定']], snow: [['戒指 交棒', '交棒'], ['罗泽', '罗泽']], root: [['奇袭 5', '奇袭卡只有 5 张'], ['动乱 大臣', '大臣', "document.querySelector('#fp [aria-pressed=true]').dataset.v==='ea'"], ['佣兵 平分', '平分', "document.querySelector('#fp [aria-pressed=true]').dataset.v==='ri'"], ['清晨 茶壶', '茶壶', "document.querySelector('#fp [aria-pressed=true]').dataset.v==='va'"]]};
const ALL = [...Object.keys(FIND), 'dice'], src = ALL.map(g => fs.readFileSync(path.join(APP, g, 'tool.js'), 'utf8'));
ok('各款的 tool.js 内容一样', src.every(s => s === src[0])); ok('离线清单都有 tool.js', ALL.every(g => fs.readFileSync(path.join(APP, g, 'sw.js'), 'utf8').includes("'./tool.js'")));
const srv = await serve(), B = await browser(), {ev, size, cdp, errs, shot} = B, shots = process.argv.includes('--shots');
const wait = async x => { for (let i = 0; i < 100; i++) { try { if (await ev(x)) return true; } catch {} await sleep(100); } return false; }, go = async g => { await cdp('Page.navigate', {url: `${srv.url}${g}/index.html`}); return wait(`location.pathname.startsWith('/${g}/')&&typeof BG==='object'&&document.readyState==='complete'`); };
const FAKE = "window.__n=0;Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{const l=new EventTarget();window.__n++;l.release=async()=>{window.__n--;l.dispatchEvent(new Event('release'))};return l}}});";
try {
  await cdp('Page.addScriptToEvaluateOnNewDocument', {source: FAKE});
  for (const g of ALL) { await size(375, 812); ok(g + ' 打开', await go(g));
    ok(g + ' 默认亮屏', await wait('BG.awake()&&__n===1')); await ev("document.querySelector('#wake').click()"); ok(g + ' 关掉亮屏', await wait('!BG.awake()&&__n===0') && await ev("document.querySelector('#wake').textContent.includes('关')&&localStorage.getItem('bg-awake')==='false'")); await ev("document.querySelector('#wake').click()"); ok(g + ' 再打开', await wait('BG.awake()&&__n===1'));
    ok(g + ' 记下最近玩过', await ev(`JSON.parse(localStorage.getItem('bg-recent'))[0]==='${g}'`));
    if (!FIND[g]) { ok(g + ' 用自己的搜索', await ev("!document.querySelector('#find')")); continue; }
    for (const w of [320, 375, 1100]) { await size(w, 812); await ev("document.querySelector('#fi').click()"); const r = await ev("(()=>{const i=document.querySelector('#fq');i.value='的';i.dispatchEvent(new Event('input'));const bs=[...document.querySelectorAll('#find button')];return {n:bs.length,wide:document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#find').scrollWidth<=document.querySelector('#find').clientWidth+1,small:bs.concat([...document.querySelectorAll('.top button')]).filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.offsetWidth<44)).length,focus:document.activeElement===i}})()"); ok(`${g} 搜索版面 ${w}`, r.n > 3 && r.wide && !r.small && r.focus, r); if (shots && w === 375) await shot(`find-${g}.png`); await ev("document.querySelector('#fx').click()"); }
    await size(375, 812);
    for (const [q, has, then] of FIND[g]) { await ev(`document.querySelector('#fi').click();document.querySelector('#fq').value='${q}';document.querySelector('#fq').dispatchEvent(new Event('input'))`); const t = await ev("(document.querySelector('#fr button')||{textContent:''}).textContent"); ok(`${g} 搜“${q}”`, t.includes(has), t);
      await ev("document.documentElement.style.scrollBehavior='auto';document.querySelector('#fr button').click()"); await sleep(120); const v = await ev(`(()=>{const e=document.querySelector('.found');if(!e)return 'none';const r=e.getBoundingClientRect(),k='${q}'.split(' ').pop();return [!document.querySelector('#find').open,r.bottom>0&&r.top<innerHeight,document.activeElement===e,${then || 'true'}].join()})()`); ok(`${g} 点“${q}”跳过去`, v === 'true,true,true,true', v); }
    await ev("document.querySelector('#fi').click();document.querySelector('#fq').value='<img src=x>没有这个';document.querySelector('#fq').dispatchEvent(new Event('input'))"); ok(g + ' 找不到有说明', await ev("document.querySelector('#fr').textContent.includes('找不到')&&!document.querySelector('#fr img')")); await ev("document.querySelector('#fx').click()"); }
  await go('fliptoons'); await ev("show('f')"); await ev("document.querySelector('#fi').click()"); ok('翻转星途：筛选时也搜得到全部', await ev("document.querySelectorAll('#cd>div').length===TOONS.length"));
  // 茂林源记：没点开的派系，每一条都能跳到同一条
  await go('root'); ok('茂林源记：每个派系的结果都对得上', await ev("(()=>{document.querySelector('#fi').click();const q=document.querySelector('#fq');for(const f of FAC){for(const t of [f.tip[0],f.set[0],f.demo[0]]){const w=t.replace(/<[^>]+>/g,'').slice(0,12);q.value=w;q.dispatchEvent(new Event('input'));const b=[...document.querySelectorAll('#fr button')].find(b=>b.textContent.includes(f.n));if(!b)return f.n+w;b.click();const e=document.querySelector('.found');if(!e||!e.closest('#fd')||!document.querySelector('.fh h3').textContent.includes(f.n)||!e.textContent.replace(/\\s/g,'').includes(w.replace(/\\s/g,'')))return f.n+'|'+w;document.querySelector('#fi').click()}}document.querySelector('#fx').click();return 'ok'})()") === 'ok');
  ok('没有脚本错误', !errs.length, errs);
} catch (e) { ok('测试中断', false, e.stack); }
await B.close(); await srv.stop(); console.log(fails.length ? `${fails.length} 项没通过，${pass} 项通过` : `全部通过：${pass} 项`); process.exit(fails.length ? 1 : 0);
