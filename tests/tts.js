// 朗读不泄露信息：17 个板子随机打局，同一夜同一步的朗读内容必须一样（不随刀口、药、技能用没用、谁出局而变），且不念任何号码；天亮那步要不要竞选警长全场都知道，不算
(async () => {
const _adv=ADV;ADV=0;const _f=window.fetch;window.fetch=()=>new Promise(()=>{});
const ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
const BS=window.__boards||Object.keys(BOARDS),full=BS.length/Object.keys(BOARDS).length;const texts={},norm=t=>t.replace(/\s+/g,'');
const add=(id,t)=>{(texts[id]=texts[id]||new Set()).add(norm(t));};
const grab=()=>{ // 按当前板子归类：撤销可能退回上一个板子的对局；乱点也会把同一个自定义板子改了角色再开局，配置不同就是不同板子
 if(!S.night||home)return;const key=stepsOf()[S.n.step]||'?';if(key==='dawn')return;const id=S.board+(S.cbd?'#'+JSON.stringify(S.cbd):'')+'|第'+Math.min(S.day,6)+'夜|'+key;const t=spText('step'),e=document.querySelector('.wiz .spt');shown++;if(!e||e.textContent!==(t===spText('step',1)?'':t))miss.push(id);add(id,t);document.querySelectorAll('.wiz .say [data-sp]').forEach(e=>add(id+'/'+e.dataset.sp,spText(e.dataset.sp)));};
let steps=0,shown=0;const miss=[];
for(const bd of BS){for(let run=0;run<10;run++){startGame(bd);save();render();
 for(let i=0;i<500;i++){grab();steps++;const open=document.querySelector('#bg').classList.contains('show');
  let els=[...(open?document.querySelector('#sheet'):document.querySelector('#app')).querySelectorAll('button,.seat,.winbar')].filter(e=>!e.disabled);
  // 不点换板子、回首页：离开这局后点开别的板子，会把两个板子的口令混在一起比
  els=els.filter(e=>!/新开一局|换板子|清空全部|确认删除|删除这一局|新版|新窗口|保存 \/ 分享|导出备份|从文件导入|朗读|暂停|继续/.test(e.textContent)&&!e.classList.contains('bd')&&!/copyLog|goHome/.test(e.getAttribute('onclick')||''));
  if(!open&&Math.random()<.8){const s=els.filter(e=>e.closest('.side,.wf')&&!/上一步/.test(e.textContent));if(s.length)els=s;}
  if(!els.length){if(open)close_();else break;continue;}
  if(open&&Math.random()<.06){close_();continue;}
  try{pick(els).click();}catch(x){}
  if(S.win&&Math.random()<.3)break;}
 await new Promise(r=>setTimeout(r,0));}} // 每局让浏览器歇一下，才会清掉用过的画面；不歇会吃到十几 GB
ADV=_adv;window.fetch=_f;save();render();
let pass=0;const fails=[],ok=(n,c,d)=>{if(c)pass++;else fails.push(n+(d===undefined?'':' '+JSON.stringify(d).slice(0,400)));};
const ids=Object.keys(texts);
ok('朗读内容和屏幕口令不同时才另外列出',shown>1000*full&&!miss.length,[shown,miss.slice(0,5)]);ok('收集到足够多的步骤',ids.length>=300*full*.6,ids.length);
for(const id of ids){const v=[...texts[id]];
 // 复仇者集结：美国队长满 5 票觉醒时才喊，复仇者听到才睁眼，规则要求全场听见；没觉醒时不念。喊的内容仍须固定
 if(/^avengers\|第\d夜\|assemble$/.test(id)&&v.length===2&&v.includes(''))v.splice(v.indexOf(''),1);
 ok('朗读不念号码 '+id,v.every(t=>!/[0-9０-９]/.test(t)&&!/[一二三四五六七八九十]+号(?!码)/.test(t)),v);
 ok('朗读不随局面变化 '+id,v.length===1,v);}
for(const bd of BS)ok('板子都录到朗读 '+bd,ids.some(id=>id.startsWith(bd+'|')));
return JSON.stringify({pass,fails,out:{ids:ids.length,steps}});})()
