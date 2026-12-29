const VER='q3'; // 与 sw.js 的版本号一致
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
// 翻开几张：加了 9 号角色就多 1 张；8 人一定要加
const setup=(n,q)=>{q=n>7||(n>3&&!!q);return {q,up:n<4?0:Math.max(0,(q?7:6)-n),peek:n===(q?8:7),two:n<4};};let pn=5,pq=0;
const pdraw=()=>{const x=setup(pn,pq);btns($('#pn'),[2,3,4,5,6,7,8].map(v=>[v,v+' 人']),v=>+v===pn);btns($('#pq'),[['q','加 9 号角色']],()=>x.q);$('#pq button').disabled=pn>7||pn<4;$('#pc').innerHTML=`<div><dt>盖住</dt><dd><b>1 张</b></dd></div><div><dt>翻开</dt><dd><b>${x.up?x.up+' 张':'不用'}</b></dd></div>`+(x.peek?'<div><dt>最后的人</dt><dd>可以看盖住的那张，两张选一张</dd></div>':'')+(x.two?'<div><dt>每个人</dt><dd>选 2 个角色，做法看常见问题</dd></div>':'');};pick($('#pn'),v=>{pn=+v;pdraw();});pick($('#pq'),()=>{pq=pq?0:1;pdraw();});pdraw();
// ---- 叫号：i 现在的号码（9 是结束），k 被暗杀，r 被偷
const RN=['刺客','盗贼','魔术师','国王','主教','商人','建筑师','军阀'],TIP=['说出要暗杀的号码','说出要偷的号码','换手牌，或和牌库换','拿皇冠，黄色收钱，接着由国王叫号','蓝色收钱','绿色收钱，行动后多拿 1 枚','多抽 2 张，最多盖 3 座','红色收钱，最后可以摧毁 1 座'];
const note=c=>c.i===9?(c.k===4?'国王现在翻开角色，拿皇冠。':''):c.i===c.k?'被暗杀了，保持沉默。直接叫下一个。':c.i===c.r?'先把全部金币交给盗贼。':'';
const robbable=c=>[3,4,5,6,7,8].filter(x=>x!==c.k);let cs={i:1,k:0,r:0};
const cdraw=()=>{const c=cs,end=c.i>8,w=note(c);$('#cl').innerHTML=`<div class="call"><i class="im a_" data-i="${end?8:c.i-1}"></i><div><b>${end?'这一轮结束':`${c.i} 号，${RN[c.i-1]}`}</b>${end?'收回角色牌，拿皇冠的人洗匀。':c.i===c.k?'':TIP[c.i-1]}${w?`<div class="wn">${w}</div>`:''}</div></div>`;paint();
 const l=c.i===1?[2,3,4,5,6,7,8]:c.i===2&&c.k!==2?robbable(c):[];$('#cq').textContent=l.length?(c.i===1?'刺客要暗杀几号？没人回答就直接按下一个':'盗贼要偷几号？没人回答就直接按下一个'):'';btns($('#ck'),l.map(x=>[x,x+' '+RN[x-1]]),v=>+v===(c.i===1?c.k:c.r));
 $('#cb').disabled=c.i===1;$('#cn').textContent=end?'新的一轮':'下一个';};
pick($('#ck'),v=>{const k=cs.i===1?'k':'r';cs[k]=cs[k]===+v?0:+v;if(k==='k'&&(cs.r===cs.k||cs.k===2))cs.r=0;cdraw();});$('#cb').onclick=()=>{cs.i--;cdraw();};$('#cn').onclick=()=>{cs=cs.i>8?{i:1,k:0,r:0}:{...cs,i:cs.i+1};cdraw();};cdraw();
// ---- 全桌计分：e 1 第一个 8 座 2 其他 8 座
const total=p=>p.co+(p.f?3:0)+[0,4,2][p.e]+p.x;
board('citadels-score',2,8,5,[['num','co','建筑费用总和'],['chk','f','五种颜色都有'],['opt','e','盖好 8 座',[[0,'没有'],[1,'第一个'],[2,'有，不是第一个']],1],['num','x','紫色另外加的分'],['num','g','剩下的金币（同分才用）']],total,p=>p.co*1000+p.g,'先比建筑费用，再比金币');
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
