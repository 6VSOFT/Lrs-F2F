// 计分表里选玩家名字（可不选）：南马名单在 ../names.js，新增的名字只存本机，和狼人杀、险恶疑航共用。每款各放一份，内容要完全一样，测试会比对
(()=>{const K='bg-seats',$=s=>document.querySelector(s),rd=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const read=()=>{const a=rd(K);return Array.from({length:12},(_,i)=>Array.isArray(a)&&typeof a[i]==='string'?cleanName(a[i]):'');};let nm=read(),act=0,num=()=>0,redo=()=>{};
// 第 i 个玩家怎么称呼：选了名字就用名字，没选就用号码
window.SP=i=>nm[i]||(i+1)+' 号';
const own=()=>{let a=rd(NMK);const old=!Array.isArray(a);if(old){const g=rd('lrs-werewolf-v2'),h=rd('lrs-history');a=[...(g&&Array.isArray(g.names)?g.names:[]),...(Array.isArray(h)?h:[]).flatMap(x=>x&&Array.isArray(x.names)?x.names:[])];}return [...new Set(a.map(x=>typeof x==='string'?cleanName(x):'').filter(x=>x&&!(old?nmKnown:nmIn)(x)))].slice(0,60);};
document.head.insertAdjacentHTML('beforeend',`<style>#seats{max-height:92dvh;overflow:auto;padding-bottom:0}#seats h3{margin:0}#seats .lab{margin:14px 0 0;font-size:15px;color:var(--mut)}#seats .so button{min-width:72px;padding:4px 12px;line-height:1.25;border-radius:12px}#seats .so small{display:block;font-size:12px;font-weight:400}
#seats form{display:flex;gap:8px;margin-top:14px}#seats input{flex:1;min-width:0;min-height:48px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px}#seats form button{min-height:48px;padding:0 16px;border:1px solid var(--line);border-radius:10px;background:var(--pan);font-weight:700;white-space:nowrap}
#seats .sm{min-height:1.5em;margin:6px 0 0;font-size:14px;color:var(--mut)}#seats .sb{position:sticky;bottom:0;display:flex;gap:8px;padding:10px 0 calc(14px + env(safe-area-inset-bottom));background:var(--pan)}#seats .sb .btn{margin:0}#seats .sb .btn:first-child{background:none;color:var(--ink);border:1px solid var(--line)}
.who{min-height:44px;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:underline dotted;text-underline-offset:5px;cursor:pointer}</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="seats" aria-label="选玩家名字"><h3>选玩家名字</h3><div class="ch so" role="group" aria-label="座位"></div><div class="sl"></div><form><input maxlength="8" placeholder="新玩家的名字" aria-label="新玩家的名字" enterkeyhint="done" autocomplete="off"><button>新增</button></form><p class="sm" role="status"></p><div class="sb"><button class="btn" data-a="clr">全部用号码</button><button class="btn" data-a="ok">完成</button></div></dialog>`);
const D=$('#seats'),say=t=>{D.querySelector('.sm').textContent=t||'新增的名字只存在这台手机。';};
const draw=()=>{const n=num(),used=nm.slice(0,n),ch=(t,a)=>a.length?`<p class="lab">${t}</p><div class="ch">${a.map(x=>`<button data-nm="${x}"${used.includes(x)?' disabled':''}>${x}</button>`).join('')}</div>`:'';
 D.querySelector('.so').innerHTML=used.map((x,i)=>`<button data-seat="${i}" aria-pressed="${i===act}">${x||'未选'}<small>${i+1} 号${i===act&&x?'，再点清掉':''}</small></button>`).join('');D.querySelector('.sl').innerHTML=ch('南马群',NMG)+ch('本机玩家',own());};
const done=()=>{put(K,nm);label();redo();draw();};
const sit=x=>{const n=num();nm=nm.map((y,i)=>i>=n&&y===x?'':y);nm[act]=x;for(let k=1;k<n;k++){const i=(act+k)%n;if(!nm[i]){act=i;break;}}done();};
const label=()=>{const b=$('#nmb');if(b)b.textContent=nm.slice(0,num()).some(Boolean)?'改玩家名字':'选玩家名字（可不选）';};
const open=i=>{nm=read();act=Math.min(Math.max(i,0),num()-1);say('');draw();D.showModal();D.scrollTop=0;};
// after：按钮放在哪一格后面；n：现在几个人；f：名字改了重画
window.seatNames=(after,n,f)=>{num=n;redo=f;$(after).insertAdjacentHTML('afterend','<button class="lnk" id="nmb"></button>');$('#nmb').onclick=()=>{const i=nm.slice(0,num()).findIndex(x=>!x);open(i<0?0:i);};label();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-who]');if(b)open(+b.dataset.who);label();});
D.addEventListener('click',e=>{if(e.target===D)return D.close();const b=e.target.closest('button');if(!b||b.disabled)return;const {seat,nm:x,a}=b.dataset;
 if(seat!==undefined){if(+seat===act&&nm[act]){nm[act]='';done();}else{act=+seat;draw();}D.querySelector(`[data-seat="${seat}"]`).focus({preventScroll:true});}
 else if(x){say('');sit(x);D.querySelector(`[data-seat="${act}"]`).focus({preventScroll:true});}
 else if(a==='clr'){nm=nm.map(()=>'');act=0;done();}else if(a==='ok')D.close();});
D.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const f=D.querySelector('input'),n=cleanName(f.value),l=own(),v=[...NMG,...l].find(x=>x.toLowerCase()===n.toLowerCase());
 if(!n)return say('先填名字。');if(nm.slice(0,num()).includes(v||n))return say(`“${v||n}”已经坐好了。`);let kept=true;if(!v){if(l.length>=60)return say('本机最多存 60 位，先到狼人杀的“玩家名字”删掉不用的。');put(NMK,[...l,n]);kept=own().includes(n);}f.value='';say(v?'':kept?`已新增“${n}”，存在这台手机。`:`“${n}”这局可以用，但这台手机存不了名单。`);sit(v||n);});
})();
