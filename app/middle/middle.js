const VER='m2'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 胜负：魔戒轨、六种族、七个地区马上赢；都没有，第三章后比地区多少
const RG=['林顿','阿诺','罗瓦尼安','埃奈德','洛汗','刚铎','魔多'],MK='middle-win',mz=()=>({r:RG.map(()=>0),a:0,s:0,t:0}),iv=(v,m)=>Number.isInteger(v)&&v>=0&&v<=m;let mw=load(MK,null);if(!mw||!Array.isArray(mw.r)||mw.r.length!==7||!mw.r.every(v=>iv(v,3))||!iv(mw.a,6)||!iv(mw.s,6)||!iv(mw.t,2))mw=mz();
// 每个地区：0 没有人 1 同盟 2 索伦 3 两边都有
const who=o=>{const a=o.r.filter(v=>v&1).length,s=o.r.filter(v=>v&2).length,A=[],S=[];if(o.t===1)A.push('护戒小队到了末日火山');if(o.t===2)S.push('黑骑士追上护戒小队');if(o.a===6)A.push('集齐 6 种种族');if(o.s===6)S.push('集齐 6 种种族');if(a===7)A.push('7 个地区都有');if(s===7)S.push('7 个地区都有');return {a,s,A,S};};
const mshow=()=>{save(MK,mw);const w=who(mw),n=`同盟 ${w.a} 个地区，索伦 ${w.s} 个地区`;$('#mo').innerHTML=w.A.length&&w.S.length?res(MID,'看是谁先做到','两边都到了，先做到的人赢'):w.A.length?res(GO,'同盟马上赢',w.A.join('、')):w.S.length?res(NO,'索伦马上赢',w.S.join('、')):res(MID,'还没有人马上赢',n+'。第三章结束时，'+(w.a===w.s?'一起赢':(w.a>w.s?'同盟':'索伦')+'赢'));};
const mdraw=()=>{$('#mm').innerHTML=RG.map((t,i)=>`<div class="rg"><b>${t}</b><div class="ch" data-r="${i}" role="group" aria-label="${t}"></div></div>`).join('');$$('#mm [data-r]').forEach(e=>{const i=+e.dataset.r,d=()=>btns(e,[[1,'同盟'],[2,'索伦']],v=>mw.r[i]&+v);d();pick(e,v=>{mw.r[i]^=+v;d();mshow();});});steps($('#mr'),mw,[['a','同盟',6],['s','索伦',6]],mshow);const d=()=>btns($('#mt'),[[0,'还没到'],[1,'到末日火山'],[2,'被追上']],v=>+v===mw.t);d();$('#mt').onclick=x=>{const b=x.target.closest('button');if(b){mw.t=+b.dataset.v;d();$(`#mt [data-v="${mw.t}"]`).focus({preventScroll:true});mshow();}};mshow();};$('#mx').onclick=()=>{mw=mz();mdraw();toast('清掉了');};mdraw();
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
