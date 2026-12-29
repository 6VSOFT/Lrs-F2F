const VER='m3'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 谁赢这一墩：l 是照顺序掷出来的面，牛 狮 鱼 旗 或 1–7
const last=(l,f)=>l.lastIndexOf(f);
const winner=l=>{const h=f=>l.includes(f);if(!l.length)return {i:-1};if(h('牛')&&h('鱼'))return {i:last(l,'鱼'),x:50,t:h('狮')?'三种图案都有，美人鱼赢':'美人鱼打败牛头怪'};
 if(h('牛')){const g=l.filter(f=>f==='狮').length;return {i:last(l,'牛'),x:g*30,t:g?`牛头怪打败 ${g} 只狮鹫`:'图案比数字大'};}
 if(h('狮'))return {i:last(l,'狮'),x:0,t:h('鱼')?'狮鹫打败美人鱼':l.filter(f=>f==='狮').length>1?'一样大，后掷的赢':'图案比数字大'};
 if(h('鱼'))return {i:last(l,'鱼'),x:0,t:l.filter(f=>f==='鱼').length>1?'一样大，后掷的赢':'图案比数字大'};
 const m=Math.max(...l.map(f=>+f||0));if(!m)return {i:0,x:0,t:'全部是白旗，先掷的赢'};return {i:last(l,String(m)),x:0,t:l.filter(f=>f===String(m)).length>1?'一样大，后掷的赢':`${m} 点最大`};};
const COL={牛:['#6b3f33','#fff','牛头怪'],狮:['#23764d','#fff','狮鹫'],鱼:['#2670ad','#fff','美人鱼'],旗:['#fdf1dd','#1d1a10','白旗']},MAX={牛:1,狮:3,鱼:2},FACE=['牛','狮','鱼','旗','1','2','3','4','5','6','7'];
let tr=[];const look=f=>COL[f]||['#c92f4d','#fff',f];
const judge=()=>{$('#kb').innerHTML=FACE.map(f=>`<button data-v="${f}" style="background:${look(f)[0]};color:${look(f)[1]}"${tr.length>=6||tr.filter(x=>x===f).length>=(MAX[f]||9)?' disabled':''}>${look(f)[2]}</button>`).join('');const w=winner(tr);
 $('#ln').innerHTML=tr.length?tr.map((f,i)=>`<i class="d${i===w.i?' w1':''}" style="background:${look(f)[0]};color:${look(f)[1]}">${look(f)[2]}</i>`).join(''):'<span class="mut">还没有骰子</span>';
 $('#jr').innerHTML=tr.length>1?res(GO,`第 ${w.i+1} 个人赢`,w.t+(w.x?`。这一轮猜中就加 ${w.x} 分`:'')):'';$('#jb').disabled=$('#jc').disabled=!tr.length;};
pick($('#kb'),v=>{tr=[...tr,v];judge();});$('#jb').onclick=()=>{tr=tr.slice(0,-1);judge();};$('#jc').onclick=()=>{tr=[];judge();};
// ---- 计分：b 下注、w 赢几墩、g 打败几只狮鹫、m 打败牛头怪
const score=(r,b,w,g,m,easy)=>b===w?(b?b*20+(easy?0:g*30+(m?50:0)):r*10):easy?0:b?-10*Math.abs(b-w):-10*r;
const RN={3:8,4:8,5:7,6:6},fresh=n=>({n,r:1,e:0,d:{}});let bd=load('mino-score',null);if(!bd||!RN[bd.n]||!(bd.r>=1&&bd.r<=RN[bd.n])||typeof bd.d!=='object'||!bd.d)bd=fresh(4);
const at=(r,p)=>({b:0,w:0,g:0,m:0,...((bd.d[r]||{})[p]||{})}),won=r=>[...Array(bd.n)].reduce((a,_,p)=>a+at(r,p).w,0),done=r=>won(r)===r,pts=(r,p)=>{const x=at(r,p);return score(r,x.b,x.w,x.g,x.m,bd.e);},sg=v=>v>0?'+'+v:v<0?'−'+-v:'0';
const stp=(p,k,t,v,max)=>`<div class="stp"><span>${t}</span><button data-p="${p}" data-k="${k}" data-x="-1" aria-label="${SP(p)}${t}减 1"${v<=0?' disabled':''}>−</button><output>${v}</output><button data-p="${p}" data-k="${k}" data-x="1" aria-label="${SP(p)}${t}加 1"${v>=max?' disabled':''}>＋</button></div>`;
const board=()=>{save('mino-score',bd);const N=[...Array(bd.n).keys()],M=RN[bd.n],r=bd.r;btns($('#pn'),[3,4,5,6].map(x=>[x,x+' 人']),v=>+v===bd.n);btns($('#rn'),[...Array(M)].map((_,i)=>[i+1,(done(i+1)?'✓ ':'')+'第 '+(i+1)+' 轮']),v=>+v===r);
 $('#ps').innerHTML=N.map(p=>{const x=at(r,p),ok=x.b===x.w&&x.b>0&&!bd.e;return `<div class="pl"><b><button class="who" data-who="${p}" aria-label="${SP(p)}，改名字">${SP(p)}</button><span>${done(r)?sg(pts(r,p)):''}</span></b>${stp(p,'b','下注',x.b,r)}${stp(p,'w','赢了几墩',x.w,r)}${ok?stp(p,'g','打败狮鹫',x.g,3)+stp(p,'m','打败牛头怪',x.m,1):''}</div>`;}).join('');
 const w=won(r);$('#ck').innerHTML=w===r?res(GO,`第 ${r} 轮记好了`,r<M?'可以选下一轮':'全部打完，看总分'):res(MID,w<r?`还差 ${r-w} 墩`:`多了 ${w-r} 墩`,`这一轮一共只有 ${r} 墩，记好才会算进总分`);
 const D=[...Array(M)].map((_,i)=>i+1).filter(done),T=N.map(p=>D.reduce((a,x)=>a+pts(x,p),0)),top=Math.max(...T);$('#tt').innerHTML=`<table class="tot"><thead><tr><th>玩家</th><th>总分（算了 ${D.length} 轮）</th></tr></thead><tbody>${N.map(p=>[T[p],p]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(([t,p])=>`<tr><td>${SP(p)}${D.length&&t===top?' · 领先':''}</td><td>${sg(t).replace('+','')}</td></tr>`).join('')}</tbody></table>`;$('#ez').setAttribute('aria-pressed',!!bd.e);};
pick($('#pn'),v=>{if(+v===bd.n)return;bd={...bd,n:+v,r:Math.min(bd.r,RN[v])};board();});pick($('#rn'),v=>{bd.r=+v;board();});
$('#ps').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const {p,k,x}=b.dataset,r=bd.r,o=at(r,+p);o[k]+=+x;if(o.b!==o.w||!o.b)o.g=o.m=0;bd.d[r]={...bd.d[r],[p]:o};board();const s=`#ps [data-p="${p}"][data-k="${k}"]`,f=$(`${s}[data-x="${x}"]`);(f.disabled?$(`${s}:not(:disabled)`):f)?.focus({preventScroll:true});};
$('#ez').onclick=()=>{bd.e=bd.e?0:1;board();};let sure=0;$('#nw').onclick=()=>{const b=$('#nw');if(!sure&&Object.keys(bd.d).length){sure=1;b.textContent='再点一次，清掉全部分数';setTimeout(()=>{sure=0;b.textContent='开新的一局';},4000);return;}sure=0;b.textContent='开新的一局';bd={...fresh(bd.n),e:bd.e};board();toast('新的一局');};
judge();board();seatNames('#pn',()=>bd.n,board);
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
