const VER='g2'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 谁是凶手：有 5 就找最小，没有就找最大；X 不算
const culprit=a=>{const v=a.filter(x=>x[0]!=='x').map(Number);return v.includes(5)?Math.min(...v):Math.max(...v);};
let gk=[];const kdraw=()=>{btns($('#gk'),[...[2,3,4,5,6,7,8].map(v=>[v,v]),['x1','X'],['x2','X']],v=>gk.includes(v));$$('#gk button').forEach(b=>{b.disabled=gk.length===3&&!gk.includes(b.dataset.v);if(b.dataset.v[0]==='x')b.setAttribute('aria-label',b.dataset.v==='x1'?'第一张 X':'第二张 X');});
 $('#gr').innerHTML=gk.length<3?res(MID,'再点 '+(3-gk.length)+' 个',''):res(GO,culprit(gk)+' 是凶手',gk.includes('5')?'有 5，数字最小的是凶手':'没有 5，数字最大的是凶手');};pick($('#gk'),v=>{gk=gk.includes(v)?gk.filter(x=>x!==v):[...gk,v];kdraw();});kdraw();
// ---- 开局：几个人用几张牌
const setup=n=>({x:n<4?2:n===4?1:0,all:n<4?7:n===4?8:9});let pn=3;
const pdraw=()=>{const s=setup(pn);btns($('#pn'),[2,3,4,5].map(v=>[v,v+' 人']),v=>+v===pn);$('#pc').innerHTML=`<div><dt>拿掉</dt><dd><b>${s.x?s.x+' 张 X':'不用拿掉'}</b></dd></div><div><dt>用几张牌</dt><dd><b>${s.all} 张</b></dd></div><div><dt>怎么分</dt><dd>${pn===2?'每人 1 张，1 张公开情报，剩 4 张放桌上':'每人 1 张，剩 4 张放桌上'}</dd></div>`;};pick($('#pn'),v=>{pn=+v;pdraw();});pdraw();
// ---- 记标记：b 糊涂标记，o 其中自己颜色的，u 用掉的侦探标记
const KEY='grove-score',mk=()=>({b:0,o:0,u:0}),fresh=n=>({n,p:Array.from({length:n},mk)}),int=(v,m)=>Number.isInteger(v)&&v>=0&&v<=m;
let sb=load(KEY,null);if(!sb||!int(sb.n,5)||sb.n<2||!Array.isArray(sb.p)||sb.p.length!==sb.n||!sb.p.every(p=>p&&int(p.b,35)&&int(p.o,7)&&int(p.u,7)))sb=fresh(3);let c=0,sure=0;
const over=p=>p.some(x=>x.b>=5||x.u>=7),worst=p=>{const m=Math.max(...p.map(x=>x.b)),a=[...p.keys()].filter(i=>p[i].b===m),o=Math.max(...a.map(i=>p[i].o));return m?a.filter(i=>p[i].o===o):[];};
const tally=()=>{const x=sb.p[c];if(x.o>x.b){x.o=x.b;const e=$('#sf [data-o=o]');if(e)e.textContent=x.o;}save(KEY,sb);const w=worst(sb.p),nm=w.map(SP).join('、'),end=over(sb.p),o=[...sb.p.keys()].sort((a,b)=>sb.p[a].b-sb.p[b].b||sb.p[a].o-sb.p[b].o||a-b);$('#rnd').disabled=end;
 $('#st').innerHTML=(end?res(NO,'游戏结束',(sb.p.some(x=>x.b>=5)?'有人拿到 5 个糊涂标记。':'有人用完侦探标记。')+(w.length?nm+(w.length>1?' 一样糊涂，一起输':' 最糊涂，输了'):'没有人糊涂')):w.length?res(MID,'继续玩',nm+' 最糊涂'+(w.length===1?'，下一轮先开始':'')):'')+`<table class="tot"><thead><tr><th>玩家</th><th>糊涂</th><th>还剩</th></tr></thead><tbody>${o.map(i=>`<tr><td>${SP(i)}</td><td>${sb.p[i].b}</td><td>${7-sb.p[i].u} 个</td></tr>`).join('')}</tbody></table>`;};
const draw=()=>{btns($('#sn'),[2,3,4,5].map(v=>[v,v+' 人']),v=>+v===sb.n);btns($('#sp'),sb.p.map((_,i)=>[i,SP(i)]),v=>+v===c);$('#sh').textContent=SP(c)+'的标记';steps($('#sf'),sb.p[c],[['b','糊涂标记',35],['o','其中自己颜色的',7],['u','用掉的侦探标记',7]],tally);};
pick($('#sn'),v=>{const n=+v;if(n===sb.n)return;if(n<sb.n&&sb.p.slice(n).some(p=>p.b||p.u)){toast('后面的玩家已经有标记，先开新的一局');return;}sb.p=Array.from({length:n},(_,i)=>sb.p[i]||mk());sb.n=n;c=Math.min(c,n-1);draw();});pick($('#sp'),v=>{c=+v;draw();});
$('#rnd').onclick=()=>{sb.p.forEach(p=>{p.u=Math.min(7,p.u+1);});draw();toast('每人用掉 1 个侦探标记');};
$('#sx').onclick=()=>{if(sb.p.some(p=>p.b||p.u)&&!sure){sure=1;$('#sx').textContent='再点一次，清掉全部标记';setTimeout(()=>{sure=0;$('#sx').textContent='开新的一局';},4000);return;}sure=0;sb=fresh(sb.n);c=0;$('#sx').textContent='开新的一局';draw();toast('新的一局');};draw();seatNames('#sn',()=>sb.n,draw);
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
