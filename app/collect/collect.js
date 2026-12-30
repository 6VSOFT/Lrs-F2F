const VER='z3'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// 顺序和 img/a.webp 的九格一样
const AN=['鳄鱼','螃蟹','猴子','寄居蟹','狮子','章鱼','变色龙','鹦鹉'],CH=6;
// l 是牌列（动物编号，左到右）。回传赢法和用到的位置
const check=l=>{if(l.filter(x=>x===CH).length>1)return {k:'two',at:l.map((x,i)=>x===CH?i:-1).filter(i=>i>=0)};
 const same=(a)=>{const s=[...new Set(a.filter(x=>x!==CH))];return s.length<=1?(s.length?s[0]:CH):-1;};
 for(let i=0;i+4<=l.length;i++)if(same(l.slice(i,i+4))>=0)return {k:'four',a:same(l.slice(i,i+4)),at:[i,i+1,i+2,i+3]};
 const kinds=[...new Set(l)];if(l.includes(4)&&kinds.length>=7)return {k:'lion',at:kinds.slice(0,8).map(x=>l.indexOf(x))};
 if(l.includes(5)){const go=(i,use,at)=>{if(use.length===3)return at;if(i+1>=l.length)return null;const a=same([l[i],l[i+1]]);if(a>=0&&!use.includes(a)){const r=go(i+2,[...use,a],[...at,i,i+1]);if(r)return r;}return go(i+1,use,at);};const r=go(0,[],[]);if(r)return {k:'octo',at:r};}
 return {k:'',at:[],kinds:kinds.length};};
let ln=[];const draw=()=>{const r=check(ln);$('#ln').innerHTML=ln.length?ln.map((x,i)=>`<button data-v="${i}" class="${r.at.includes(i)?'hi':''}" aria-label="拿掉第 ${i+1} 张${AN[x]}"><i class="im a_" data-i="${x}"></i>${AN[x]}</button>`).join(''):'<span class="mut">还没有牌</span>';
 $('#kb').innerHTML=AN.map((a,i)=>`<button data-v="${i}"${ln.length>=16?' disabled':''}><i class="im a_" data-i="${i}"></i>${a}</button>`).join('');$('#cl').disabled=!ln.length;
 $('#rs').innerHTML=!ln.length?'':r.k==='two'?res(NO,'两张变色龙','两张都要放到牌堆底部'):r.k==='four'?res(GO,'赢了：动物联盟',`4 张${AN[r.a]}连在一起`):r.k==='lion'?res(GO,'赢了：狮子','有 7 种不同的动物'):r.k==='octo'?res(GO,'赢了：章鱼','有 3 对不同的动物'):res(MID,'还没赢',ln.includes(4)?`有狮子，已经有 ${r.kinds} 种，要 7 种`:'继续收集');paint();};
pick($('#kb'),v=>{ln=[...ln,+v];draw();});pick($('#ln'),v=>{ln=ln.filter((_,i)=>i!==+v);draw();});$('#cl').onclick=()=>{ln=[];draw();};
draw();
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
