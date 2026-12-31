const VER='k1'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 三个计数：第 1 章照计数卡，第 2、3 章可以改名字和最高
const BASE=[['学识',2,5],['欢愉',4,7],['君威',4,7]],KEY='kingfate-count',fresh=()=>({ch:1,c:BASE.map(([n,v,m])=>({n,v,m}))}),clean=t=>String(t).replace(/[<>&"'`]/g,'').trim().slice(0,6);
let ct=load(KEY,null);if(!ct||![1,2,3].includes(ct.ch)||!Array.isArray(ct.c)||ct.c.length!==3||!ct.c.every(x=>x&&typeof x.n==='string'&&clean(x.n)===x.n&&x.n&&Number.isInteger(x.m)&&x.m>=3&&x.m<=15&&Number.isInteger(x.v)&&x.v>=0&&x.v<=x.m))ct=fresh();let sure=0;
// 到顶或归零时要做什么；第 1 章才知道，后面的章节照手上那张计数卡
const act=(ch,i,v,m)=>ch===1?(i===0?(v===5?'拿 1 张书本卡放进牌堆，学识改回 1':''):v===0?`丢掉牌堆，拿 ${i===1?2:33} 号卡`:''):v===0||v===m?'看这一章的计数卡，照上面写的做':'';
const alerts=()=>{save(KEY,ct);const l=ct.c.map((x,i)=>[x,act(ct.ch,i,x.v,x.m)]).filter(x=>x[1]);$('#cr').innerHTML=l.length?l.map(([x,t])=>res(x.v?GO:NO,x.n+(x.v?'到顶了':'归零了'),t+'。先做完卡上的全部图标。')).join(''):res(MID,'继续读故事','没有数值到顶或归零');};
const cdraw=()=>{btns($('#ch'),[[1,'第 1 章'],[2,'第 2 章'],[3,'第 3 章']],v=>+v===ct.ch);const o={};ct.c.forEach((x,i)=>{o['c'+i]=x.v;});steps($('#cs'),o,ct.c.map((x,i)=>['c'+i,`${x.n}（最高 ${x.m}）`,x.m]),()=>{ct.c.forEach((x,i)=>{x.v=o['c'+i];});alerts();});$('#ce').hidden=ct.ch===1;
 $('#cf').innerHTML=ct.c.map((x,i)=>`<label class="nf"><span>第 ${i+1} 个的名字</span><input data-n="${i}" maxlength="6" autocomplete="off" value="${x.n}"></label><label class="nf"><span>第 ${i+1} 个的最高</span><input data-m="${i}" inputmode="numeric" maxlength="2" autocomplete="off" value="${x.m}"></label>`).join('');};
$('#cf').addEventListener('change',e=>{const t=e.target,x=ct.c[t.dataset.n||t.dataset.m];if(t.dataset.n)x.n=clean(t.value)||x.n;else{const m=+t.value;if(m>=3&&m<=15&&Number.isInteger(m)){x.m=m;x.v=Math.min(x.v,m);}else toast('最高请填 3 到 15');}cdraw();});
pick($('#ch'),v=>{ct.ch=+v;if(ct.ch===1)ct.c.forEach((x,i)=>{x.n=BASE[i][0];x.m=BASE[i][2];x.v=Math.min(x.v,x.m);});cdraw();});
$('#cx').onclick=()=>{if(!sure){sure=1;$('#cx').textContent='再点一次，重新开始';setTimeout(()=>{sure=0;$('#cx').textContent='从第 1 章重新开始';},4000);return;}sure=0;$('#cx').textContent='从第 1 章重新开始';ct=fresh();cdraw();toast('回到第 1 章');};cdraw();
// ---- 找到的结局
const EK='kingfate-end';let en=load(EK,[]);en=Array.isArray(en)?[...new Set(en.filter(x=>Number.isInteger(x)&&x>0&&x<13))]:[];let sure2=0;
const edraw=()=>{save(EK,en);btns($('#es'),Array.from({length:12},(_,i)=>[i+1,i+1]),v=>en.includes(+v));$$('#es button').forEach(b=>b.setAttribute('aria-label','第 '+b.dataset.v+' 个结局'));$('#er').innerHTML=res(en.length===12?GO:MID,`找到 ${en.length} 个`,en.length===12?'全部结局都找到了':`还有 ${12-en.length} 个没找到`);$('#ex').disabled=!en.length;};
pick($('#es'),v=>{en=en.includes(+v)?en.filter(x=>x!==+v):[...en,+v];edraw();});
$('#ex').onclick=()=>{if(!sure2){sure2=1;$('#ex').textContent='再点一次，清掉记录';setTimeout(()=>{sure2=0;$('#ex').textContent='清掉结局记录';},4000);return;}sure2=0;$('#ex').textContent='清掉结局记录';en=[];edraw();};edraw();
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
