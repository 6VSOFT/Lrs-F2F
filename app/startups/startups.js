const VER='s1'; // 与 sw.js 的版本号一致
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
// ---- 算钱：每家公司只有一个人最多时，其他人每张付 1 元，收的人每枚变 3 元
const CO=[[5,'长颈鹿啤酒'],[6,'汪汪游戏'],[7,'火烈鸟软件'],[8,'章鱼咖啡'],[9,'河马电力'],[10,'大象火星旅行']];
let one=+load('startups-first',0)||0,ready=0;
const lead=k=>{const v=sb.p.map(p=>p['c'+k]),m=Math.max(...v);return m&&v.filter(x=>x===m).length===1?v.indexOf(m):-1;},sum=k=>sb.p.reduce((a,p)=>a+p['c'+k],0);
const gain=i=>CO.reduce((a,[k])=>a+(lead(k)===i?sum(k)-sb.p[i]['c'+k]:0),0),pay=i=>CO.reduce((a,[k])=>a+(lead(k)>=0&&lead(k)!==i?sb.p[i]['c'+k]:0),0);
const total=(p,i)=>p.mo-pay(i)+3*gain(i),tie=(p,i)=>gain(i)*100+(i-one+sb.n)%sb.n;
const cos=()=>{if(one<0||one>=sb.n)one=0;btns($('#st1'),sb.p.map((_,i)=>[i,SP(i)]),v=>+v===one);
 const l=CO.map(([k,t])=>{const s=sum(k),w=lead(k);return [k,t,s,!s?'没人有':w<0?'平手，不用付':SP(w)+(s-sb.p[w]['c'+k]?' 收 '+(s-sb.p[w]['c'+k])+' 枚，变 '+3*(s-sb.p[w]['c'+k])+' 元':' 最多，没人要付')];}),over=l.filter(x=>x[2]>x[0]);
 $('#co').innerHTML='<h3>每家公司</h3><table><thead><tr><th>公司</th><th>结果</th></tr></thead><tbody>'+l.map(x=>`<tr><td>${x[0]} ${x[1]}</td><td>${x[3]}</td></tr>`).join('')+'</tbody></table>'+over.map(x=>`<p class="wn">${x[1]}填了 ${x[2]} 张，一共只有 ${x[0]} 张，请再数一次。</p>`).join('');if(ready)sdraw();};
// ---- 四盘赛：每盘第一名 +2，第二名 +1，最后一名 −1
let se=load('startups-series',[]);if(!Array.isArray(se)||se.length>4||!se.every(g=>g&&Array.isArray(g.p)&&g.p.length>2&&g.p.length<8&&g.p.length===se[0].p.length&&g.p.every(Number.isInteger)))se=[];
const four=()=>{const T=sb.p.map(total),B=sb.p.map(tie),o=[...T.keys()].sort((a,b)=>T[b]-T[a]||B[b]-B[a]),r=T.map(()=>0);r[o[0]]=2;r[o[1]]=1;r[o[o.length-1]]=-1;return r;};
const sdraw=()=>{$('#sdel').disabled=!se.length;if(!se.length){$('#se').innerHTML='<p class="mut">还没有记录。</p>';return;}const n=se[0].p.length,T=Array.from({length:n},(_,i)=>se.reduce((a,g)=>a+g.p[i],0)),m=Math.max(...T),o=[...T.keys()].sort((a,b)=>T[b]-T[a]||a-b),sg=v=>v<0?'−'+-v:''+v;
 $('#se').innerHTML=res(GO,o.filter(i=>T[i]===m).map(SP).join('、')+(se.length===4?'赢了四盘赛':'领先'),`记了 ${se.length} 盘，最高 ${sg(m)} 分`)+`<table class="tot"><thead><tr><th>玩家</th><th>总分</th></tr></thead><tbody>${o.map(i=>`<tr><td>${SP(i)}</td><td>${sg(T[i])}</td></tr>`).join('')}</tbody></table>`;};
board('startups-score',3,7,4,[['num','mo','剩几枚 1 元'],['h','每家公司有几张'],...CO.map(([k,t])=>['step','c'+k,k+' '+t,k])],total,tie,'先比 3 元硬币，再比谁后轮到');ready=1;sdraw();
pick($('#st1'),v=>{one=+v;save('startups-first',one);$('#sp [aria-pressed=true]').click();});
$('#sadd').onclick=()=>{const k=JSON.stringify(sb.p);if(!sb.p.some(p=>CO.some(([k])=>p['c'+k]))){toast('先填好这一盘的计分表');return;}if(se.length===4){toast('已经满四盘，先撤回');return;}if(se.length&&se[0].p.length!==sb.n){toast('人数和前几盘不一样');return;}if(se.length&&se[se.length-1].k===k){toast('这一盘已经记过了');return;}se.push({p:four(),k});save('startups-series',se);sdraw();toast('已记下第 '+se.length+' 盘');};
$('#sdel').onclick=()=>{se.pop();save('startups-series',se);sdraw();toast('已撤回，剩 '+se.length+' 盘');};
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
