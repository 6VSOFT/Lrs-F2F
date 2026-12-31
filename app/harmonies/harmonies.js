const VER='h2'; // 与 sw.js 的版本号一致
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
 const tally=()=>{save(key,sb);const T=sb.p.map(calc),B=sb.p.map(tie),o=[...T.keys()].sort((a,b)=>T[b]-T[a]||B[b]-B[a]||a-b),w=o.filter(i=>T[i]===T[o[0]]&&B[i]===B[o[0]]),same=o.filter(i=>T[i]===T[o[0]]).length>w.length;
  $('#st').innerHTML=(used()?res(GO,w.map(P).join('、')+'领先',T[o[0]]+' 分'+(same?'，同分'+tt:'')):'')+`<table class="tot"><thead><tr><th>玩家</th><th>总分</th></tr></thead><tbody>${o.map(i=>`<tr><td>${P(i)}</td><td>${T[i]<0?'−'+-T[i]:T[i]}</td></tr>`).join('')}</tbody></table>`;};
 const draw=()=>{btns($('#sn'),Array.from({length:hi-lo+1},(_,i)=>[lo+i,lo+i+' 人']),v=>+v===sb.n);btns($('#sp'),sb.p.map((_,i)=>[i,P(i)]),v=>+v===c);const p=sb.p[c];$('#sh').textContent=P(c)+'的分数';
  $('#sf').innerHTML=F.map((f,i)=>f[0]==='h'?`<p class="lab">${f[1]}</p>`:f[0]==='num'?`<label class="nf"><span>${f[2]}</span><input inputmode="numeric" maxlength="3" autocomplete="off" data-n="${f[1]}" value="${p[f[1]]||''}" placeholder="0"></label>`:f[0]==='opt'?`<p class="lab">${f[2]}</p><div class="ch" data-f="${i}" role="group" aria-label="${f[2]}"></div>`:`<div data-f="${i}" class="${f[0]==='chk'?'ch':''}"></div>`).join('');
  for(const e of $$('#sf [data-f]')){const f=F[e.dataset.f],k=f[1];if(f[0]==='step')steps(e,p,[[k,f[2],f[3]]],tally);else{const d=()=>btns(e,f[0]==='chk'?[[1,f[2]]]:f[3],v=>+v===p[k]);d();pick(e,v=>{p[k]=f[0]==='chk'?1-p[k]:+v;if(f[4]&&+v===f[4])sb.p.forEach((o,i)=>{if(i!==c&&o[k]===f[4])o[k]=0;});d();tally();});}}tally();};
 $('#sf').addEventListener('input',e=>{const k=e.target.dataset.n;if(!k)return;e.target.value=e.target.value.replace(/\D/g,'').slice(0,3);sb.p[c][k]=+e.target.value||0;tally();});
 pick($('#sn'),v=>{if(+v===sb.n)return;const n=+v;if(n<sb.n&&sb.p.slice(n).some(p=>fs.some(f=>p[f[1]]))){toast('后面的玩家已经有分数，先开新的一局');return;}sb.p=Array.from({length:n},(_,i)=>sb.p[i]||mk());sb.n=n;c=Math.min(c,n-1);draw();});pick($('#sp'),v=>{c=+v;draw();});
 $('#sx').onclick=()=>{if(used()&&!sure){sure=1;$('#sx').textContent='再点一次，清掉全部分数';setTimeout(()=>{sure=0;$('#sx').textContent='开新的一局';},4000);return;}sure=0;sb=fresh(sb.n);c=0;$('#sx').textContent='开新的一局';draw();toast('新的一局');};draw();seatNames('#sn',()=>sb.n,draw);};
// ---- 点图放大：图放宽，可以左右拖着看
const zm=document.createElement('dialog');zm.id='zm';zm.setAttribute('aria-label','放大图片');zm.innerHTML='<div tabindex="0"></div><button class="btn">关闭</button>';document.body.append(zm);zm.querySelector('.btn').onclick=()=>zm.close();
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const i=b.querySelector('img'),d=zm.firstChild;d.innerHTML=`<img src="${i.getAttribute('src')}" alt="${i.alt}">`;zm.showModal();d.scrollTo(0,0);});
// ---- 可以放吗：每种板块能放在什么上面，放了会变成什么
const C=[['绿','绿色'],['棕','棕色'],['灰','灰色'],['红','红色'],['蓝','蓝色'],['黄','黄色']],ON=[['','空格'],['棕','1 个棕'],['棕棕','2 个棕'],['灰','1 个灰'],['灰灰','2 个灰'],['灰灰灰','3 个灰'],['红','1 个红'],['树','树'],['屋','建筑'],['蓝','水'],['黄','田'],['兽','有动物方块']];
const MAKE={绿:{'':'1 层的树','棕':'2 层的树','棕棕':'3 层的树'},棕:{'':'树干，还不是树','棕':'2 层树干，还不是树'},灰:{'':'1 层的山','灰':'2 层的山','灰灰':'3 层的山'},红:{'':'地基，还不是建筑','棕':'建筑','灰':'建筑','红':'建筑'},蓝:{'':'水'},黄:{'':'田'}};
const can=(a,b)=>MAKE[a][b]||'',whyNo=(a,b)=>b==='兽'?'有动物的格子不能再放':b==='树'||b==='屋'?(b==='树'?'树':'建筑')+'已经完成，不能再叠':b==='蓝'||b==='黄'?'水和田上面不能叠':a==='蓝'||a==='黄'?'水和田只能放在空格':a==='绿'?'绿色只能叠在棕色上面':a==='棕'?(b==='棕棕'?'树干最多 2 个':'棕色只能叠在棕色上面'):a==='灰'?(b==='灰灰灰'?'山最高 3 层':'灰色只能叠在灰色上面'):'红色底下只能有 1 个板块';
let ka='绿',kb='棕';const kd=()=>{btns($('#ka'),C,v=>v===ka);btns($('#kb'),ON,v=>v===kb);const m=can(ka,kb);$('#kr').innerHTML=m?res(GO,'可以放','变成 '+m):res(NO,'不能放',whyNo(ka,kb));};pick($('#ka'),v=>{ka=v;kd();});pick($('#kb'),v=>{kb=v;kd();});kd();
// ---- 全桌计分：版图 A 面算河流，B 面算岛
let side=load('harmonies-side','a')==='b'?'b':'a';const river=n=>n>6?15+4*(n-6):[0,0,2,5,8,11,15][n];
const total=p=>p.t1+3*p.t2+7*p.t3+p.m1+3*p.m2+7*p.m3+5*p.fi+5*p.bu+(side==='a'?river(p.rl):5*p.is)+p.an+p.sp;
const sdraw=()=>{btns($('#sd'),[['a','A 面：算河流'],['b','B 面：算岛']],v=>v===side);$('#score').dataset.side=side;};sdraw();
board('harmonies-score',2,4,4,[['h','树（有绿叶的）'],['step','t1','1 层高',19],['step','t2','2 层高',19],['step','t3','3 层高',10],['h','山（旁边有山的）'],['step','m1','1 层高',23],['step','m2','2 层高',11],['step','m3','3 层高',7],['h','其他地形'],['step','fi','田有几块',9],['step','bu','有分的建筑',15],['step','rl','最长河流几格',23],['step','is','岛有几个',12],['h','卡片'],['num','an','动物卡的分'],['num','sp','自然之灵加分'],['num','cu','放了几个动物方块']],total,p=>p.cu,'比动物方块');
pick($('#sd'),v=>{side=v;save('harmonies-side',v);sdraw();$('#sp [aria-pressed=true]').click();});
// ---- 单人：分数换太阳
const suns=(t,s,g)=>[40,70,90,110,130,140,150,160].filter(x=>t>=x).length+(s==='a'?1:0)+{no:2,gr:1,ea:0}[g];
let sa='a',gk='no';const udraw=()=>{btns($('#sa'),[['a','A 面'],['b','B 面']],v=>v===sa);btns($('#sg'),[['no','没有用'],['gr','算一群一群的'],['ea','算一个一个的']],v=>v===gk);const t=+$('#ss').value||0;$('#su').innerHTML=res(t?GO:MID,t?suns(t,sa,gk)+' 个太阳':'先填总分',t?'分数照已经达到的那一档算':'');};
$('#ss').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,3);udraw();});pick($('#sa'),v=>{sa=v;udraw();});pick($('#sg'),v=>{gk=v;udraw();});udraw();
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
