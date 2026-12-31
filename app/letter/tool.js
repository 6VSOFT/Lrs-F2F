// 桌游共用的小工具：最近玩过、保持亮屏、搜索规则。每款各放一份，内容要完全一样（各款的离线缓存是分开的），测试会比对
(()=>{const $=s=>document.querySelector(s),KEY=location.pathname.split('/').filter(x=>x&&x!=='index.html').pop();
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const old=get('bg-recent',[]);put('bg-recent',[KEY,...(Array.isArray(old)?old:[]).filter(x=>x!==KEY)].slice(0,20));
document.head.insertAdjacentHTML('beforeend',`<style>.ib.fi{padding:0;width:44px;flex:none;display:grid;place-items:center}.ib.fi svg{width:22px;height:22px}
#find{margin:0 auto auto;border-radius:0 0 16px 16px;padding:calc(12px + env(safe-area-inset-top)) 16px 16px;max-height:92dvh;overflow:auto}#find[open]{display:block}
.fbar{position:sticky;top:0;display:flex;gap:8px;background:var(--pan);padding-bottom:10px}.fbar input{flex:1;min-width:0;min-height:48px;padding:0 14px;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:17px}.fbar button{min-height:48px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--pan2)}
#fr button{display:block;width:100%;text-align:left;margin-top:8px;padding:10px 14px;min-height:48px;border:1px solid var(--line);border-radius:10px;background:var(--pan2);font-size:16px;line-height:1.5}#fr b{display:block;font-size:15px}#fr mark{background:#ffd95e;color:#1d1a10;border-radius:3px}#fr p{color:var(--mut);font-size:15px}
.found{outline:3px solid #ffb300!important;outline-offset:3px;border-radius:10px}</style>`);
// 保持亮屏：默认开；15 分钟没碰屏幕就放开，免得忘了关一直耗电
let on=get('bg-awake',true)!==false,lock=null,ask=false,idle=0;const can=!!navigator.wakeLock;
const free=()=>{const l=lock;lock=null;if(l)l.release().catch(()=>{});};
const hold=async()=>{if(!on||!can||lock||ask||document.hidden)return;ask=true;try{const l=await navigator.wakeLock.request('screen');l.addEventListener('release',()=>{if(lock===l)lock=null;});lock=l;if(!on||document.hidden)free();}catch(e){}ask=false;};
const touch=()=>{clearTimeout(idle);idle=setTimeout(free,9e5);hold();};
['pointerdown','keydown','scroll'].forEach(t=>addEventListener(t,touch,{passive:true}));document.addEventListener('visibilitychange',()=>{if(!document.hidden)touch();});touch();
const box=$('#apps');if(box&&can){const b=document.createElement('button');b.className='ap';b.id='wake';const say=()=>{b.setAttribute('aria-pressed',on);b.innerHTML=`保持亮屏：${on?'开':'关'}<small>${on?'看规则时屏幕不熄灭，15 分钟没碰就放开':'屏幕照手机设定熄灭'}</small>`;};
 b.onclick=()=>{on=!on;put('bg-awake',on);on?touch():free();say();};say();box.lastElementChild.before(b);}
window.BG={awake:()=>!!lock};
// 搜索规则：页面上的每一条都找得到；PAGES 是还没显示出来的分页
const open=$('#fi');if(!open)return;
const SEL='details,li,tr,.row>div,.st>div,.opt>div,.trio>div,.k,.n,.q,.e,p,h2,h3,h4',HEAD='h2,h3,h4';
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const text=e=>{let o='';const go=n=>{for(const c of n.childNodes){if(c.nodeType===3)o+=c.data;else if(c.nodeType===1&&!c.matches('button,output,input')){const s=c.matches('b,small,span,p,td,th,summary,br,li');if(s)o+=' ';go(c);if(s)o+=' ';}}};go(e);return o.replace(/\s+/g,' ').replace(/ ([，。：、；！？])/g,'$1').trim();};
const collect=(root,name)=>{const all=[...root.querySelectorAll(SEL)].filter(e=>!e.parentElement.closest(SEL)&&!e.closest('[data-nofind]')),r=[];let h=name||'';for(const e of all){const t=text(e);if(e.matches(HEAD)){if(t)h=name&&t!==name?name+' · '+t:t;r.push({e,h:'',t:t,top:1});}else if(t.length>1)r.push({e,h,t});}return r;};
let items=[];const build=()=>{if(typeof FULL==='function')FULL();const P=typeof PAGES==='undefined'?null:PAGES,hide=P&&$(P.el);
 items=[...document.querySelectorAll('main section,main .hero')].flatMap(s=>collect(s)).filter(x=>!hide||!hide.contains(x.e));
 if(P)for(const p of P.list){const d=document.createElement('div');d.innerHTML=p.html();collect(d,p.name).forEach((x,i)=>items.push({...x,e:null,go(){p.open();return collect(hide)[i]?.e;}}));}
 const seen=new Set();items=items.filter(x=>{const k=x.h+'|'+x.t;return !seen.has(k)&&seen.add(k);});};
const search=q=>{const w=q.toLowerCase().split(/[\s，,、]+/).filter(Boolean);if(!w.length)return [];return items.map((x,i)=>{const a=x.t.toLowerCase(),b=(x.h+' '+x.t).toLowerCase();if(!w.every(k=>b.includes(k)))return null;const p=Math.min(...w.map(k=>{const n=a.indexOf(k);return n<0?999:n;}));return {x,i,s:(x.top?-50:0)+(p===0?0:p<12?100:p<999?200:400)+a.length/1000};}).filter(Boolean).sort((a,b)=>a.s-b.s||a.i-b.i).map(r=>r.x);};
const mark=(t,w)=>{const s=t.toLowerCase();let i=0,o='';while(i<t.length){const k=w.find(k=>s.startsWith(k,i));if(k){o+=`<mark>${esc(t.slice(i,i+k.length))}</mark>`;i+=k.length;}else o+=esc(t[i++]);}return o;};
document.body.insertAdjacentHTML('beforeend','<dialog id="find" aria-label="搜索规则"><div class="fbar"><input id="fq" type="search" autocomplete="off" enterkeyhint="search" placeholder="输入牌名、角色或规则" aria-label="搜索规则"><button id="fx">关闭</button></div><div id="fr" aria-live="polite"></div></dialog>');
const dlg=$('#find'),inp=$('#fq'),out=$('#fr');let hits=[],tm;
const draw=()=>{const w=inp.value.toLowerCase().split(/[\s，,、]+/).filter(Boolean),all=search(inp.value);hits=all.slice(0,30);
 out.innerHTML=!w.length?'<p>点一条结果，就跳到那一段。</p>':!hits.length?'<p>找不到。换短一点的词试试，请用简体字。</p>':`<p>${all.length} 条${all.length>30?'，先列 30 条':''}</p>`+hits.map((x,i)=>{const p=Math.max(0,Math.min(...w.map(k=>{const n=x.t.toLowerCase().indexOf(k);return n<0?1e4:n;}))),a=p===1e4||p<24?0:p-16,t=(a?'…':'')+x.t.slice(a,a+80)+(x.t.length>a+80?'…':'');return `<button data-i="${i}">${x.h?`<b>${mark(x.h,w)}</b>`:''}${mark(t,w)}</button>`;}).join('');};
open.onclick=()=>{build();dlg.showModal();draw();inp.focus();inp.select();};$('#fx').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
inp.addEventListener('input',draw);inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();inp.blur();}});
out.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=hits[b.dataset.i],el=x.go?x.go():x.e;dlg.close();if(!el)return;if(el.tagName==='DETAILS')el.open=true;const d=el.closest('details');if(d)d.open=true;
 el.scrollIntoView({block:el.offsetHeight>innerHeight*.6?'start':'center'});document.querySelectorAll('.found').forEach(n=>n.classList.remove('found'));el.classList.add('found');el.tabIndex=-1;el.focus({preventScroll:true});clearTimeout(tm);tm=setTimeout(()=>el.classList.remove('found'),3000);};
})();
