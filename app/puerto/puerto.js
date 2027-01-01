const VER='p2'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 全桌计分表：F 每格 [种类,键,名字,上限或选项,只能一个人选的值]，calc 总分，tie 同分比什么
let sb;const board=(key,lo,hi,def,F,calc,tie,tt)=>{
 const fs=F.filter(f=>f[0]!=='h'),top=f=>f[0]==='num'?999:f[0]==='chk'?1:f[0]==='opt'?f[3].length-1:f[3],mk=()=>Object.fromEntries(fs.map(f=>[f[1],0])),fresh=n=>({n,p:Array.from({length:n},mk)}),used=()=>sb.p.some(p=>fs.some(f=>p[f[1]]));
 sb=load(key,null);if(!sb||!(sb.n>=lo&&sb.n<=hi)||!Array.isArray(sb.p)||sb.p.length!==sb.n||!sb.p.every(p=>p&&fs.every(f=>Number.isInteger(p[f[1]])&&p[f[1]]>=0&&p[f[1]]<=top(f))))sb=fresh(def);let c=0,sure=0;const P=i=>SP(i);
 const tally=()=>{save(key,sb);cos();const T=sb.p.map(calc),B=sb.p.map(tie),o=[...T.keys()].sort((a,b)=>T[b]-T[a]||B[b]-B[a]||a-b),w=o.filter(i=>T[i]===T[o[0]]&&B[i]===B[o[0]]),same=o.filter(i=>T[i]===T[o[0]]).length>w.length;
  $('#st').innerHTML=(used()?res(GO,w.map(P).join('、')+'领先',T[o[0]]+' 分'+(same?'，同分'+tt:'')):'')+`<table class="tot"><thead><tr><th>玩家</th><th>总分</th></tr></thead><tbody>${o.map(i=>`<tr><td>${P(i)}</td><td>${T[i]<0?'−'+-T[i]:T[i]}</td></tr>`).join('')}</tbody></table>`;};
 const draw=()=>{btns($('#sn'),Array.from({length:hi-lo+1},(_,i)=>[lo+i,lo+i+' 人']),v=>+v===sb.n);btns($('#sp'),sb.p.map((_,i)=>[i,P(i)]),v=>+v===c);const p=sb.p[c];$('#sh').textContent=P(c)+'的分数';
  $('#sf').innerHTML=F.map((f,i)=>f[0]==='h'?`<p class="lab">${f[1]}</p>`:f[0]==='num'?`<label class="nf"><span>${f[2]}</span><input inputmode="numeric" maxlength="3" autocomplete="off" data-n="${f[1]}" value="${p[f[1]]||''}" placeholder="0"></label>`:f[0]==='opt'?`<p class="lab">${f[2]}</p><div class="ch" data-f="${i}" role="group" aria-label="${f[2]}"></div>`:`<div data-f="${i}" class="${f[0]==='chk'?'ch':''}"></div>`).join('');
  for(const e of $$('#sf [data-f]')){const f=F[e.dataset.f],k=f[1];if(f[0]==='step')steps(e,p,[[k,f[2],f[3]]],tally);else{const d=()=>btns(e,f[0]==='chk'?[[1,f[2]]]:f[3],v=>+v===p[k]);d();pick(e,v=>{p[k]=f[0]==='chk'?1-p[k]:+v;if(f[4]&&+v===f[4])sb.p.forEach((o,i)=>{if(i!==c&&o[k]===f[4])o[k]=0;});d();tally();});}}tally();};
 $('#sf').addEventListener('input',e=>{const k=e.target.dataset.n;if(!k)return;e.target.value=e.target.value.replace(/\D/g,'').slice(0,3);sb.p[c][k]=+e.target.value||0;tally();});
 pick($('#sn'),v=>{if(+v===sb.n)return;const n=+v;if(n<sb.n&&sb.p.slice(n).some(p=>fs.some(f=>p[f[1]]))){toast('后面的玩家已经有分数，先开新的一局');return;}sb.p=Array.from({length:n},(_,i)=>sb.p[i]||mk());sb.n=n;c=Math.min(c,n-1);draw();});pick($('#sp'),v=>{c=+v;draw();});
 $('#sx').onclick=()=>{if(used()&&!sure){sure=1;$('#sx').textContent='再点一次，清掉全部分数';setTimeout(()=>{sure=0;$('#sx').textContent='开新的一局';},4000);return;}sure=0;sb=fresh(sb.n);c=0;$('#sx').textContent='开新的一局';draw();toast('新的一局');};draw();seatNames('#sn',()=>sb.n,draw);};
// ---- 盖建筑要多少钱：矿场最多抵第几排的数目，建筑师再少 1 元，最少 0
const BV=[['小染料厂',1,1],['小糖厂',2,1],['小市场',1,1],['农庄',2,1],['建筑舍',2,1],['小仓库',3,1],['大染料厂',3,2],['大糖厂',4,2],['民宿',4,2],['办公室',5,2],['大市场',5,2],['大仓库',6,2],['烟草厂',5,3],['咖啡厂',6,3],['工厂',7,3],['大学',8,3],['海港',8,3],['船坞',9,3],['大建筑',10,4]];
const cost=(b,q,a)=>Math.max(0,b[1]-Math.min(q,b[2])-(a?1:0)),BQ={q:0};let bi=0,ba=0;
const bshow=()=>{const b=BV[bi];$('#bz').innerHTML=res(GO,`付 ${cost(b,BQ.q,ba)} 元`,`${b[0]} 原价 ${b[1]} 元，矿场最多便宜 ${b[2]} 元`);},bdraw=()=>{btns($('#bv'),BV.map((b,i)=>[i,b[0]]),v=>+v===bi);btns($('#bb'),[[1,'我选了建筑师']],()=>ba);bshow();};steps($('#bq'),BQ,[['q','有工人的矿场',8]],bshow);pick($('#bv'),v=>{bi=+v;bdraw();});pick($('#bb'),()=>{ba=1-ba;bdraw();});bdraw();
// ---- 大建筑多拿的分
const xs=p=>({g:p.g?p.sf+2*p.lf:0,r:p.r?(p.is<10?4:p.is-5):0,f:p.f?Math.floor(p.wk/3):0,c:p.c?Math.floor(p.vp/4):0,h:p.h?p.vi:0}),XN={g:'公会厅',r:'府邸',f:'堡垒',c:'海关',h:'市政厅'},more=p=>Object.values(xs(p)).reduce((a,b)=>a+b,0),total=p=>p.vp+p.bv+more(p),tie=p=>p.mg;
const cos=()=>{const n=Object.keys(XN).filter(k=>sb.p.filter(p=>p[k]).length>1);$('#pk').innerHTML='<h3>大建筑多拿的分</h3><table><thead><tr><th>玩家</th><th>多拿</th></tr></thead><tbody>'+sb.p.map((p,i)=>{const x=xs(p),l=Object.keys(XN).filter(k=>p[k]).map(k=>XN[k]+' +'+x[k]);return `<tr><td>${SP(i)}</td><td>${l.join('、')||'没有'}</td></tr>`;}).join('')+'</tbody></table>'+(n.length?`<p class="wn">${n.map(k=>XN[k]).join('、')}只有 1 座，请再看一次。</p>`:'');};
board('puerto-score',2,5,4,[['num','vp','分数标记'],['num','bv','全部建筑的分'],['num','mg','钱和货加起来'],['h','有工人的大建筑，点亮再填数量'],['chk','g','公会厅'],['step','sf','小工厂几座',2],['step','lf','大工厂几座',4],['chk','r','府邸'],['step','is','田和矿场几块',12],['chk','f','堡垒'],['step','wk','全部工人几个',60],['chk','c','海关'],['chk','h','市政厅'],['step','vi','紫色建筑几座',12]],total,tie,'比钱和货');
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
