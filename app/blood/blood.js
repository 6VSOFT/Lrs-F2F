const VER='b2'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// 名字，自己氏族的指示物数量（一共 2 个，其他是问号）
const RO=[['长老',2],['刺客',0],['弄臣',0],['炼金术士',0],['灵喻师',2],['卫士',2],['狂战士',1],['法师',1],['舞妓',1]];
const NUM=n=>({c:Math.floor(n/2),q:n%2,f:{7:1,9:2,11:3}[n]||0});let pn=8;
const setup=n=>{pn=n;const x=NUM(n);btns($('#pn'),[6,7,8,9,10,11,12].map(v=>[v,v+' 人']),v=>+v===n);$('#pc').innerHTML=`<div class="i0"><dt>石像鬼</dt><dd><b>${x.c} 张</b></dd></div><div class="i1"><dt>凤凰</dt><dd><b>${x.c} 张</b></dd></div><div><dt>调查官</dt><dd>${x.q?`<b>1 张</b><br>诅咒牌 ${x.f+1} 张：1 真 ${x.f} 假`:'<b>不用</b>'}</dd></div>`;};pick($('#pn'),v=>setup(+v));
// ---- 推理：g 石像鬼、p 凤凰、u 问号、q 有调查官、s 有法杖
const guess=o=>{const c=o.g+o.p,l=o.g&&o.p?[]:RO.map((r,i)=>i+1).filter(k=>c<=RO[k-1][1]&&(o.s||o.u<=2-RO[k-1][1]));return {l,q:!!o.q,f:o.g&&o.p?'':o.g?'石像鬼':o.p?'凤凰':'还不知道哪一族'};};
const ob={g:0,p:0,u:0,q:0,s:0};const gdraw=()=>{const full=ob.g+ob.p+ob.u>=2;$('#gt').innerHTML=[['g','石像鬼指示物'],['p','凤凰指示物'],['u','问号指示物']].map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1"${ob[k]?'':' disabled'}>−</button><output>${ob[k]}</output><button data-k="${k}" data-x="1" aria-label="${t}加 1"${full?' disabled':''}>＋</button></div>`).join('');
 btns($('#go'),[['q','这局有调查官'],['s','那个人有法杖']],v=>ob[v]);const r=guess(ob),n=ob.g+ob.p+ob.u;
 $('#gr').innerHTML=!n?res(MID,'还没有线索','先加上看到的指示物'):!r.l.length?(r.q?res(GO,'一定是调查官','两族的指示物都有'):res(NO,'不会出现这种组合','没有调查官的话，再看一次指示物')):res(GO,r.f+(r.f.length<4?'氏族':''),`${r.l.length} 种可能${r.q?'，也可能是调查官':''}`)+`<div class="lst">${r.l.map(k=>`<span>${k} ${RO[k-1][0]}</span>`).join('')}</div>`;};
$('#gt').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const {k,x}=b.dataset;ob[k]+=+x;gdraw();const s=`#gt [data-k="${k}"]`,f=$(`${s}[data-x="${x}"]`);(f.disabled?$(`${s}:not(:disabled)`)||$('#gt button:not(:disabled)'):f)?.focus({preventScroll:true});};pick($('#go'),v=>{ob[v]=ob[v]?0:1;gdraw();});
// ---- 胜负：w 被刺倒的人 l 敌方族长 / o 其他人 / q 调查官；c 真诅咒在赢的族长手上
const verdict=(w,c)=>w==='q'?'q':c?'q':w==='l'?'me':'foe';let jw='',jc=0;
const jdraw=()=>{btns($('#jw'),[['l','敌方族长'],['e','敌方其他人'],['m','自己人'],['q','调查官']],v=>v===jw);btns($('#jc'),[['0','不在，或没有调查官'],['1','在']],v=>+v===jc);if(jw==='q')$$('#jc button').forEach(b=>b.disabled=true);if(!jw){$('#jr').innerHTML='';return;}const r=verdict(jw,jc);$('#jr').innerHTML=r==='q'?res(MID,'调查官一个人赢',jw==='q'?'被刺倒就是调查官的目标':'真诅咒把胜利抢走'):r==='me'?res(GO,'动手的那一族赢','刺中敌方族长'):res(NO,'动手的那一族输','刺错人，另一族赢');};
pick($('#jw'),v=>{jw=v;jdraw();});pick($('#jc'),v=>{jc=+v;jdraw();});
// ---- 族长：平常数字最小；长老用过能力，改成数字最大
const leader=(l,q)=>l.length?(q&&l.includes(1)?Math.max(...l):Math.min(...l)):0;let ls=[],lq=0;
const ldraw=()=>{btns($('#ln'),RO.map((r,i)=>[i+1,String(i+1)]),v=>ls.includes(+v));if(ls.length>=6)$$('#ln button[aria-pressed=false]').forEach(b=>b.disabled=true);const has=ls.includes(1);if(!has)lq=0;btns($('#lq'),[['q','长老用过能力']],()=>lq);$('#lq button').disabled=!has;const k=leader(ls,lq);$('#lr').innerHTML=k?res(GO,`${k} 号${RO[k-1][0]}`,lq?'长老让位，数字最大的当族长':'数字最小的当族长'):'';};
pick($('#ln'),v=>{ls=ls.includes(+v)?ls.filter(x=>x!==+v):[...ls,+v];ldraw();});pick($('#lq'),()=>{lq=lq?0:1;ldraw();});
setup(8);gdraw();jdraw();ldraw();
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
