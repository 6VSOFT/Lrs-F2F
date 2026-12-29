const VER='r1'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 身份：规则书的人数表 [馆主, 训练家, 挑战者, 火箭队]
const ROLE={3:[1,0,1,1],4:[1,1,1,1],5:[1,1,2,1],6:[1,1,3,1]},RN=['道馆馆主','道馆训练家','挑战者','火箭队手下'];let pn=5;
const setup=n=>{pn=n;btns($('#pn'),[3,4,5,6].map(x=>[x,x+' 人']),v=>+v===n);$('#pc').innerHTML=ROLE[n].map((x,i)=>`<div class="i${i}"><dt>${RN[i]}</dt><dd><b>${x?x+' 人':'没有'}</b></dd></div>`).join('')+`<div><dt>馆主体力</dt><dd>${n>4?'两只宝可梦的体力上限各 +1':'照牌面，不增加'}</dd></div>`;};pick($('#pn'),v=>setup(+v));
// ---- 伤害：灼伤时不能增加，大于 1 改成 1；挨打的有防御强化，大于 1 改成 1
const damage=o=>{let d=o.base;if(o.burn)d=Math.min(d,1);else d+=(o.power&&!o.para?1:0)+(o.orb?1:0)+(o.blaze?2:0);if(o.guard&&!o.para2)d=Math.min(d,1);return d;};
const dm={base:2};const dgo=()=>{$('#ds').innerHTML=`<div class="stp"><span>招式的数字</span><button data-x="-1" aria-label="招式伤害减 1"${dm.base<=1?' disabled':''}>−</button><output>${dm.base}</output><button data-x="1" aria-label="招式伤害加 1"${dm.base>=5?' disabled':''}>＋</button></div>`;
 btns($('#da'),[['power','力量强化'],['orb','生命宝珠'],['blaze','猛火发动'],['burn','灼伤'],['para','麻痹']],v=>dm[v]);btns($('#dd'),[['guard','防御强化'],['para2','麻痹']],v=>dm[v]);const d=damage(dm);
 const w=[];if(dm.burn)w.push('灼伤：不能增加，最多 1 点');if(dm.power&&dm.para)w.push('麻痹：力量强化没用');if(dm.guard&&dm.para2)w.push('麻痹：防御强化没用');else if(dm.guard)w.push('防御强化：最多 1 点');if(dm.orb&&!dm.burn)w.push('用了生命宝珠，结算后自己失去 1 点体力');$('#dr').innerHTML=res(GO,`${d} 点伤害`,w.join('<br>')||'没有加减');};
$('#ds').onclick=e=>{const b=e.target.closest('button');if(!b)return;dm.base+=+b.dataset.x;dgo();const x=b.dataset.x,f=$(`#ds [data-x="${x}"]`);(f.disabled?$('#ds button:not(:disabled)'):f).focus({preventScroll:true});};
for(const s of ['#da','#dd'])pick($(s),v=>{dm[v]=!dm[v];if(dm[v]&&(v==='burn'||v==='para'))dm[v==='burn'?'para':'burn']=false;dgo();});
// ---- 卡牌：名字、种类、像三国杀的哪张、效果
const TYPE={b:'基础',t:'道具',h:'持有物',e:'事件'};
const CARDS=[
['接招吧！','b','杀','发动出战宝可梦有爆炸图案的招式。'],
['快躲开！','b','闪','抵消一次【接招吧！】。'],
['伤药／万灵药','t','桃','选 1 种。伤药：自己的出牌阶段，让受伤的出战或备战宝可梦回复 2 点；或有宝可梦体力变成 0 时，让它回复 2 点。万灵药：治好 1 只宝可梦的异常状态。'],
['力量强化／速度强化','t','酒','选 1 种，让 1 只还没有这种指示物的出战宝可梦拿到 1 个。'],
['神奇糖果／金珠','t','无中生有','选 1 种。神奇糖果：1 只不到 3 级的出战宝可梦升 1 级。金珠：1 位训练家摸 2 张牌。'],
['先制之爪','h','','用牌和用招式都不看距离。别人的回合开始时，可以对那个人用 1 张晴天的【接招吧！】。'],
['凸凸头盔','h','','受到伤害后，对打它的那只造成 1 点伤害。'],
['王者之证','h','','招式造成伤害后，对方陷入畏缩。'],
['力量头带','h','丈八蛇矛','需要用【接招吧！】时，可以把 2 张手牌当 1 张用。'],
['打空保险','h','贯石斧','招式被【快躲开！】抵消时，可以丢 2 张手牌，让这次照样打中。'],
['毒针','h','','受到伤害后，打它的那只陷入中毒。'],
['光粉','h','八卦阵','需要用【快躲开！】时，可以判定。晴天就算用了 1 张。'],
['吃剩的东西','h','','你的回合结束时，回复 1 点体力。'],
['电气球','h','','出牌阶段可以丢掉它，让 1 只宝可梦陷入麻痹。'],
['生命宝珠','h','','造成伤害时可以 +1。结算完，自己失去 1 点体力。'],
['急冻鸟的庇护','e','无懈可击','选 1 种：抵消 1 张事件牌对 1 个目标的效果；或在宝可梦陷入异常状态后，治好它。'],
['闪电鸟的惩戒','e','闪电','所有人的出战宝可梦轮流判定。雷暴就受伤，几级就受几点。从你的下一位开始。'],
['火焰鸟的试炼','e','南蛮入侵','其他人轮流打出 1 张【接招吧！】，不打就让出战宝可梦受 2 点伤害。'],
['超梦的威压','e','万箭齐发','其他人轮流打出 1 张【快躲开！】，不打就让出战宝可梦受 2 点伤害。'],
['梦幻的祝福','e','桃园结义','从你开始，每个人让自己的出战宝可梦选 1 种：回复 2 点，或升 1 级。'],
['劲敌的挑战','e','决斗','选 1 个人，从对方开始轮流打出【接招吧！】。先打不出来的人，出战宝可梦受 2 点伤害。'],
['大葱鸭的恶作剧','e','过河拆桥','选 1 种：丢掉别人 1 张手牌；或丢掉 1 只出战宝可梦的持有物，或 1 个强化指示物。'],
['魔墙人偶的戏法','e','顺手牵羊','选 1 只距离内的出战宝可梦，拿走那个人 1 张手牌，或拿走它的持有物。'],
['胖丁的表演','e','乐不思蜀','选 1 只宝可梦，对方判定。不是雷暴就陷入睡眠。'],
['树果大丰收','e','五谷丰登','翻开和人数一样多的牌，从你开始，每人拿 1 张。'],
];
const cards=k=>{btns($('#cf'),[['','全部'],...Object.entries(TYPE)],v=>v===k);$('#cd').innerHTML=CARDS.filter(c=>!k||c[1]===k).map(c=>`<div style="grid-template-columns:minmax(0,1fr);padding-left:16px"><p><b>${c[0]}</b><span class="tag o">${TYPE[c[1]]}</span>${c[2]?`<span class="tag" style="--f:#ffd866">像${c[2]}</span>`:''}<br>${c[3]}</p></div>`).join('');};
pick($('#cf'),cards);const FULL=()=>cards('');
setup(5);dgo();cards('');
paint();
$('#ver').textContent=VER;
// 目录：看到哪一段就亮哪一格
const links=[...document.querySelectorAll('.nav a')],secs=links.map(a=>$(a.getAttribute('href')));
const mark=()=>{const y=innerHeight*.35;let i=0;secs.forEach((s,j)=>{if(s.getBoundingClientRect().top<=y)i=j;});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)i=secs.length-1;links.forEach((a,j)=>j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));};
addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
const dlg=$('#apps');$('#sw').onclick=()=>dlg.showModal();$('#close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close();};
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3500);};
// 点 LOGO：拿最新版本再刷新；断网就保留现在的
let busy=false;$('#fresh').onclick=async()=>{if(busy)return;busy=true;$('#fresh').classList.add('spin');toast('正在检查最新版本…');
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000),r=await fetch('sw.js?t='+Date.now(),{cache:'no-store',signal:c.signal});clearTimeout(t);if(!r.ok)throw 0;
  const g=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
  if(g){await g.update();const w=g.installing||g.waiting;if(w&&w.state!=='activated')await new Promise(ok=>{const e=setTimeout(ok,15000);w.addEventListener('statechange',()=>{if(w.state==='activated'||w.state==='redundant'){clearTimeout(e);ok();}});});}
  location.reload();}
 catch(e){busy=false;$('#fresh').classList.remove('spin');toast('连不上网，没有更新。现有内容可以继续看。');}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
