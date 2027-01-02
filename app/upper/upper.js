const VER='u8'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// 一回合：t 想想、d 难度、x 被指的人、h 老实人、c 拿到公三小的人（-1 没用）
const points=(n,g)=>{const p=Array(n).fill(0);p[g.x]+=g.d;if(g.x===g.h)p[g.t]+=g.d;if(g.c>=0){if(g.c===g.h)p[g.t]-=3;else{p[g.c]-=1;p[g.t]+=1;}}return p;};
const TIMES=n=>n<5?3:n<8?2:1,fresh=n=>({n,l:[]}),good=(n,g)=>g&&[1,2,3].includes(g.d)&&[g.t,g.x,g.h].every(v=>Number.isInteger(v)&&v>=0&&v<n)&&g.x!==g.t&&g.h!==g.t&&Number.isInteger(g.c)&&g.c>=-1&&g.c<n&&g.c!==g.t;
let st=load('upper-score',null);if(!st||!(st.n>=3&&st.n<=9)||!Array.isArray(st.l)||!st.l.every(g=>good(st.n,g)))st=fresh(5);
const start=()=>({t:st.l.length?(st.l[st.l.length-1].t+1)%st.n:0,d:null,x:null,h:null,c:-1});let f=start();
const sg=v=>v>0?'+'+v:v<0?'−'+-v:'0',P=i=>SP(i);
const draw=()=>{save('upper-score',st);const n=st.n,all=n*TIMES(n),k=st.l.length,over=k>=all,who=[...Array(n).keys()];
 btns($('#pn'),[3,4,5,6,7,8,9].map(x=>[x,x+' 人']),v=>+v===n);$('#ft').textContent=over?'打完了':`第 ${k+1} 回合，一共 ${all} 回合`;
 for(const e of $$('#fm .ch')){const key=e.dataset.k,o=key==='d'?[1,2,3].map(x=>[x,x+' 分']):[...(key==='c'?[[-1,'没用']]:[]),...who.filter(i=>key==='t'||i!==f.t).map(i=>[i,P(i)])];btns(e,o,v=>+v===f[key]);if(over)e.querySelectorAll('button').forEach(b=>b.disabled=true);}
 const ok=!over&&good(n,f);$('#ad').textContent=over?'全部回合都记好了':ok?'记下这一回合':'先选难度、指了谁和老实人';$('#ad').disabled=!ok;
 const T=st.l.reduce((a,g)=>points(n,g).map((v,i)=>v+a[i]),Array(n).fill(3)),top=Math.max(...T),ws=who.filter(i=>T[i]===top);
 $('#tt').innerHTML=(over?res(GO,ws.map(P).join('、')+'赢了',top+' 分'):'')+`<table class="tot"><thead><tr><th>玩家</th><th>总分</th></tr></thead><tbody>${who.sort((a,b)=>T[b]-T[a]||a-b).map(i=>`<tr><td>${P(i)}${k&&!over&&T[i]===top?' · 领先':''}</td><td>${sg(T[i]).replace('+','')}</td></tr>`).join('')}</tbody></table>`;
 $('#lg').innerHTML=k?`<table class="lg"><thead><tr><th>回合</th><th>得分</th></tr></thead><tbody>${st.l.map((g,i)=>`<tr><td>${i+1}：${P(g.t)}指 ${P(g.x)}，${g.x===g.h?'指对':'指错'}</td><td>${points(n,g).map((v,j)=>v?`${P(j)} ${sg(v)}`:'').filter(Boolean).join('<br>')||'没有变化'}</td></tr>`).join('')}</tbody></table>`:'';$('#un').hidden=!k;};
let sure=0;const ask=(b,t,go)=>{if(!sure&&st.l.length){sure=1;const o=b.textContent;b.textContent=t;setTimeout(()=>{sure=0;if(b.textContent===t)b.textContent=o;},4000);return;}sure=0;go();};
pick($('#pn'),v=>{if(+v===st.n)return;if(st.l.length){toast('先开新的一局，再改人数');return;}st=fresh(+v);f=start();draw();});
for(const e of $$('#fm .ch'))pick(e,v=>{const k=e.dataset.k;f[k]=+v;if(k==='t')for(const j of ['x','h','c'])if(f[j]===f.t)f[j]=j==='c'?-1:null;draw();});
$('#ad').onclick=()=>{if(!good(st.n,f))return;st.l.push({...f});f=start();draw();toast('记好了');};$('#un').onclick=()=>{f=st.l.pop();draw();toast('已撤回，可以改了再记');};$('#nw').onclick=()=>ask($('#nw'),'再点一次，清掉全部分数',()=>{st=fresh(st.n);f=start();$('#nw').textContent='开新的一局';draw();toast('新的一局');});
draw();seatNames('#pn',()=>st.n,draw);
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
