const VER='r2'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 结算：先拿走幽魂；有刀花全斩，白蔷薇被斩就结束
const judge=o=>o.k?(o.r?['end','血刃方赢了','白蔷薇被斩']:o.f?['cut',`斩掉 ${o.f} 朵花`,'放进血刃方的得分区，刀放进弃牌区']:['cut','刀落空了','没有花，刀放进弃牌区']):o.f||o.r?['ok',`献上 ${o.f} 朵花`+(o.r?'和白蔷薇':''),'放进白蔷薇方的得分区']:['no','这一天没有事','没有花，也没有刀'];
const O={k:0,f:0,r:0},RK='rose-zone',iv=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,RF=()=>({a:4,b:6,up:0,cut:0,r:0});let Z=load(RK,null);if(!Z||!iv(Z.a,1,20)||!iv(Z.b,1,20)||!iv(Z.up,0,99)||!iv(Z.cut,0,99)||!iv(Z.r,0,2))Z=RF();
const rshow=()=>{const j=judge(O);$('#rr').innerHTML=res({end:NO,cut:NO,ok:GO,no:MID}[j[0]],j[1],j[2]);$('#radd').disabled=j[0]==='no'||over();},rset=()=>steps($('#rs'),O,[['k','刀（双刃、巨刃、暗刃）',4],['f','花（信者、司教）',10],['r','白蔷薇',1]],rshow);
const over=()=>Z.r===2||Z.cut>=Z.b||Z.r===1&&Z.up>=Z.a;
const zdraw=()=>{save(RK,Z);$('#ra').value=Z.a;$('#rb').value=Z.b;$('#rt').innerHTML=res(Z.r===2||Z.cut>=Z.b?NO:Z.r===1&&Z.up>=Z.a?GO:MID,Z.r===2?'血刃方赢了':Z.cut>=Z.b?'血刃方赢了':Z.r===1&&Z.up>=Z.a?'白蔷薇方赢了':'还没结束',`献上 ${Z.up} / ${Z.a} 朵，斩掉 ${Z.cut} / ${Z.b} 朵。白蔷薇${['还没出现','平安打出','被斩了'][Z.r]}。`);rset();};
$('#radd').onclick=()=>{const [t]=judge(O);if(t==='ok'){Z.up+=O.f;if(O.r)Z.r=1;}else{Z.cut+=O.f;if(O.r)Z.r=2;}O.k=O.f=O.r=0;zdraw();toast('记好了');};
for(const [id,k] of [['#ra','a'],['#rb','b']])$(id).addEventListener('change',e=>{const v=+e.target.value;if(iv(v,1,20))Z[k]=v;else toast('请填 1 到 20');zdraw();});
let sure=0;$('#rx').onclick=()=>{if((Z.up||Z.cut||Z.r)&&!sure){sure=1;$('#rx').textContent='再点一次，清掉得分区';setTimeout(()=>{sure=0;$('#rx').textContent='重新开始';},4000);return;}sure=0;$('#rx').textContent='重新开始';Z={...RF(),a:Z.a,b:Z.b};zdraw();};zdraw();
// ---- 魔法之书：文字从下面的表拿，只写一份
let bk=0;const bdraw=()=>{btns($('#bk'),Array.from({length:12},(_,i)=>[i+1,i+1]),v=>+v===bk);$('#bt').innerHTML=bk?res(GO,bk+' 号',$$('#book table tbody tr')[bk-1].children[1].textContent):'';};pick($('#bk'),v=>{bk=+v;bdraw();});bdraw();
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
