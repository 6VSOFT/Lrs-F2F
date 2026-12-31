const VER='n1'; // 与 sw.js 的版本号一致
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
// ---- 检查：说的那种算真话，其余没收并付罚金；全对就由警长赔
const GD=[['苹果',2,2,20,10],['奶酪',3,2,15,10],['面包',3,2,15,10],['鸡',4,2,10,5]],BGN=['胡椒','蜂蜜酒','丝绸','十字弓'];
const inspect=(d,a)=>{const all=a.reduce((x,y)=>x+y,0),bad=all-a[d],fine=a.reduce((s,n,i)=>s+(i===d?0:n*(i<4?2:4)),0);return !all?null:bad?{who:'m',pay:fine,bad,in:a[d]}:{who:'s',pay:all*2,bad:0,in:all};};
let kd=0;const K8={};for(let i=0;i<8;i++)K8['g'+i]=0;const kshow=()=>{btns($('#kd'),GD.map((g,i)=>[i,g[0]]),v=>+v===kd);const a=Object.values(K8),n=a.reduce((x,y)=>x+y,0),r=inspect(kd,a);$('#kr').innerHTML=!r?res(MID,'先填袋子里有什么',''):n>5?res(NO,'太多了','一个袋子最多 5 张'):r.who==='s'?res(GO,`警长付 ${r.pay} 金币`,`商人说真话，${r.in} 张全部运进去`):res(NO,`商人付 ${r.pay} 金币`,`没收 ${r.bad} 张`+(r.in?`，说对的 ${r.in} 张运进去`:''));};
steps($('#ks'),K8,[...GD.map(g=>g[0]),...BGN.map(t=>t+'（违禁品）')].map((t,i)=>['g'+i,t,5]),kshow);pick($('#kd'),v=>{kd=+v;kshow();});
// ---- 王和后：最多的平手就两份奖金平分，没有后
const crown=(v,k,q)=>{const r=v.map(()=>0),m=Math.max(...v);if(!m)return r;const a=v.map((x,i)=>x===m?i:-1).filter(i=>i>=0);if(a.length>1){a.forEach(i=>{r[i]=Math.floor((k+q)/a.length);});return r;}r[a[0]]=k;const s=Math.max(0,...v.filter(x=>x<m));if(s){const b=v.map((x,i)=>x===s?i:-1).filter(i=>i>=0);b.forEach(i=>{r[i]=Math.floor(q/b.length);});}return r;};
const bonus=i=>GD.reduce((s,g,k)=>s+crown(sb.p.map(p=>p['l'+k]),g[3],g[4])[i],0),total=(p,i)=>p.mo+p.bd+GD.reduce((s,g,k)=>s+p['l'+k]*g[1],0)+bonus(i),tie=p=>p.l0+p.l1+p.l2+p.l3;
const cos=()=>{$('#kq').innerHTML='<h3>王和后</h3><table><thead><tr><th>货物</th><th>奖金</th></tr></thead><tbody>'+GD.map((g,k)=>{const r=crown(sb.p.map(p=>p['l'+k]),g[3],g[4]);return `<tr><td>${g[0]}</td><td>${r.map((x,i)=>x?SP(i)+' +'+x:'').filter(Boolean).join('、')||'没人有'}</td></tr>`;}).join('')+'</tbody></table>';};
board('sheriff-score',3,5,4,[['num','mo','金币'],['h','合法货有几张'],...GD.map((g,i)=>['num','l'+i,g[0]]),['h','违禁品'],['num','bd','违禁品的价值加起来']],total,tie,'比谁的合法货多');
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
