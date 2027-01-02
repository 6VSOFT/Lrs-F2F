const VER='a5'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t,,h])=>`<div class="stp"><span>${h||t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 画价：每季前三名加 30、20、10；这一季没进前三，卖 0
const AR=['Manuel Carvalho','Sigrid Thaler','Daniel Melim','Ramon Martins','Rafael Silveira'],pl=i=>`<i class="art c${i}">${AR[i]}</i>`,rank=c=>{const r=c.map(()=>0);c.map((n,i)=>[n,i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,3).forEach((x,k)=>{r[x[1]]=[30,20,10][k];});return r;};
const worth=(S,k)=>{const R=S.slice(0,k+1).map(rank);return AR.map((_,i)=>R[k][i]?R.reduce((a,r)=>a+r[i],0):0);};
// 算法：每一季加了多少，写在价钱下面。中间断了一季，以前的还是算（说明书 Rafael Silveira 的例子）
const how=(S,k,i)=>{const R=S.slice(0,k+1).map(c=>rank(c)[i]),b=R.reduce((a,v)=>a+v,0);if(!k||!b)return '';return R[k]?R.map((v,j)=>`<span>第 ${j+1} 季 ${v}</span>`).join(' ＋ ')+` <span>＝ <b>${b} 万</b></span>`:k<3?`没进前三，卖 0。以前的 ${b} 万留着`:`没进前三，卖 0。以前的 ${b} 万不算`;};
const AK='modern-price',az=()=>Array.from({length:4},()=>[0,0,0,0,0]);let S=load(AK,null);if(!Array.isArray(S)||S.length!==4||!S.every(c=>Array.isArray(c)&&c.length===5&&c.every(v=>Number.isInteger(v)&&v>=0&&v<=6)))S=az();let k=0,sure=0;
const show=()=>{save(AK,S);const c=S[k],r=rank(c),w=worth(S,k),five=c.filter(v=>v>=5).length;$('#ar').innerHTML=(!c.some(Boolean)?res(MID,'先填这一季的张数',''):five===1?res(GO,'这一季结束了','照下面的价钱卖画'):five>1?res(NO,'请再数一次','只会有一位画家到 5 张'):res(MID,'还没有人到 5 张','现在结束的话，照下面的价钱'))+'<table class="tot"><thead><tr><th>画家</th><th>今季</th><th>一幅卖</th></tr></thead><tbody>'+AR.map((t,i)=>{const h=how(S,k,i);return `<tr${h?' class="nb"':''}><td>${pl(i)}</td><td>${r[i]?'+'+r[i]:'没有'}</td><td>${w[i]?w[i]+' 万':'0'}</td></tr>`+(h?`<tr class="how"><td colspan="3">${h}</td></tr>`:'');}).join('')+'</tbody></table>';};
const adraw=()=>{btns($('#as'),[0,1,2,3].map(i=>[i,'第 '+(i+1)+' 季']),v=>+v===k);$('#at').textContent='第 '+(k+1)+' 季出了几张';const o=Object.fromEntries(S[k].map((v,i)=>['a'+i,v]));steps($('#ac'),o,AR.map((t,i)=>['a'+i,t,6,pl(i)]),()=>{S[k]=AR.map((_,i)=>o['a'+i]);show();});};pick($('#as'),v=>{k=+v;adraw();});
$('#ax').onclick=()=>{if(S.some(c=>c.some(Boolean))&&!sure){sure=1;$('#ax').textContent='再点一次，清掉四季';setTimeout(()=>{sure=0;$('#ax').textContent='开新的一局';},4000);return;}sure=0;$('#ax').textContent='开新的一局';S=az();k=0;adraw();toast('新的一局');};adraw();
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
