// 通用整局驱动：世界杯、觉醒石像鬼、复仇者联盟，以及 v85 新增的 10 个板子（含 9 人局）
// 新板子另外真实点击：逐人记票放逐（含 PK、乌鸦诅咒加票）、狼人自爆、更正放逐、老流氓出局
// 每一步都用真实点击完成；死亡、比分、查验、开枪资格、胜负都和 oracle-gen.mjs 的独立计算比对；另核对存盘、刷新、撤销、终局记录
// node tests/play-gen.mjs [--url 网址] [--round 1手机触控|2桌面鼠标] [--boards a,b] [--games 1] [--seed 1]
import fs from 'node:fs';import path from 'node:path';
import {OUT,serve,browser,sleep} from './lib.mjs';
import {mkOracle} from './oracle-gen.mjs';
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:d;};
const round=+arg('round',1),only=arg('boards','')&&arg('boards','').split(','),GAMES=+arg('games',1);
const touch=round===1,[VW,VH]=touch?[390,844]:[1280,800];
const srv=arg('url')?null:await serve();
const URL_=arg('url')||srv.url,ORG=new URL(URL_).origin;
let seed=+arg('seed',round*7919);const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)],shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const B_=await browser(),{cdp,ev,errs}=B_;
await cdp('Emulation.setDeviceMetricsOverride',{width:VW,height:VH,deviceScaleFactor:1,mobile:touch});
if(touch)await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});
await cdp('Browser.grantPermissions',{origin:ORG,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
const nav=async()=>{for(let i=0;i<20;i++){try{if(await ev("typeof S==='object'&&typeof adv==='function'&&!!document.querySelector('#app header')"))break;}catch{}await sleep(250);}
 await ev(`dayAll=true;render();window.Q={scope:()=>document.querySelector('#bg').classList.contains('show')?document.querySelector('#sheet'):document.querySelector('#app'),
 btn:t=>[...Q.scope().querySelectorAll('button')].find(b=>b.textContent.includes(t)&&!b.disabled),
 row:l=>{const rs=[...document.querySelectorAll('.side .row')];return rs.find(x=>x.querySelector('span').textContent===l)||rs.find(x=>x.querySelector('span').textContent.startsWith(l))},
 rb:l=>{const r=Q.row(l);return r?r.querySelector('button'):[...document.querySelectorAll('.any button')].find(b=>b.textContent.includes(l))},
 pk:n=>[...document.querySelectorAll('.pk button')].find(b=>b.querySelector('b').textContent===String(n)),
 seat:n=>document.querySelectorAll('.seat')[n-1]}`);};
let clicks=0,last=0;
const tap=async expr=>{
 if(!/继续夜晚流程|直接去天亮/.test(expr)&&await ev("!!document.querySelector('#bg.show')&&[...document.querySelectorAll('#sheet button')].some(b=>b.textContent.includes('继续夜晚流程'))")){await tap("[...document.querySelectorAll('#sheet button')].find(b=>b.textContent.includes('继续夜晚流程'))");G.preWin=(G.preWin||0)+1;await sleep(400);}
 const c=await ev(`(()=>{const e=${expr};if(!e)return 'missing';if(e.disabled)return 'disabled';const r0=e.getBoundingClientRect(),bar=(document.querySelector('.stats')||{getBoundingClientRect:()=>({top:innerHeight})}).getBoundingClientRect().top;const hb=document.querySelector('header')?document.querySelector('header').getBoundingClientRect().bottom+4:60;if(r0.top<hb||r0.bottom>bar||document.querySelector('#bg').classList.contains('show'))e.scrollIntoView({block:'center'});{const q=e.getBoundingClientRect(),h0=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);if(!h0||!(h0===e||e.contains(h0)))e.scrollIntoView({block:'center'});} /* 平板横放时流程栏自己滚动：按钮在栏里被裁掉就先滚进来 */const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);const o=document.documentElement.scrollWidth-innerWidth;return [x,y,!!h&&(h===e||e.contains(h)),o,r.width,r.height,h?(h.tagName+'.'+h.className+' '+(h.textContent||'').trim().slice(0,30)+' @'+Math.round(y)+'/'+innerHeight):'无']})()`);
 if(typeof c==='string')throw Error(c+': '+expr);if(!c[2])throw Error('covered: '+expr+' 被 '+c[6]+' 挡住');if(c[3]>0)throw Error('overflow '+c[3]);
 if(c[5]<28)throw Error('small target '+c[5]+' '+expr);
 clicks++;
 if(touch){await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c[0],y:c[1]}]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 else{await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:c[0],y:c[1],button:'left',clickCount:1});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:c[0],y:c[1],button:'left',clickCount:1});}
 await sleep(45);last=Date.now();
};
const btn=t=>tap(`Q.btn(${JSON.stringify(t)})`),rb=l=>tap(`Q.rb(${JSON.stringify(l)})`),pk=n=>tap(`Q.pk(${n})`),seatT=n=>tap(`Q.seat(${n})`);
const none=()=>tap("document.querySelector('.pkf .btn')");
const adv=async t=>{const w=390-(Date.now()-last);if(w>0)await sleep(w);if(await ev("!!Q.btn('继续夜晚流程')")){await btn('继续夜晚流程');G.preWin=(G.preWin||0)+1;const z=390-(Date.now()-last);if(z>0)await sleep(z);}await btn(t);};
// 夜间单选：有号码排就一半直接点号码，一半走头像窗口
const PADQ=(l,n)=>`(()=>{const r=Q.row(${JSON.stringify(l)}),p=r&&r.nextElementSibling;return p&&p.classList.contains('pad')&&p.offsetParent?(${n}?[...p.querySelectorAll('button')].find(b=>parseInt(b.textContent)===${n}):p.querySelector('.pn')):null})()`;
const one1=async(l,n)=>{if(rnd()<.5&&await ev('!!'+PADQ(l,n))){await tap(PADQ(l,n));need(!await ev("!!document.querySelector('#bg.show #sheet .pk')"),'号码排不该开窗口');G.pad=(G.pad||0)+1;}else{await rb(l);if(n)await pk(n);else await none();}};
const st=async()=>JSON.parse(await ev("JSON.stringify(S)"));
const en=l=>ev(`(()=>{const b=Q.rb(${JSON.stringify(l)});return !!b&&!b.disabled})()`);
const side=()=>ev("document.querySelector('.side').textContent");
const res1=()=>ev("(document.querySelector('.side .res')||{textContent:''}).textContent");
const need=(c,m)=>{if(!c)throw Error(m);};
const ready=async()=>{for(let i=0;i<150;i++){try{if(await ev("!window.__old&&typeof booted!=='undefined'&&booted&&typeof settle==='function'&&!!document.querySelector('#app header')"))return;}catch{}await sleep(100);}}; // 等页面真正就绪，电脑忙时固定秒数不够
await cdp('Page.navigate',{url:URL_});await sleep(4000);await ready();await nav();await ev("localStorage.setItem('lrs-tally','1');tallyOn=true"); // 走逐人记票
const BOARDS=JSON.parse(await ev('JSON.stringify(BOARDS)')),R=JSON.parse(await ev('JSON.stringify(R)')),SK={check:'查验',poison:'毒药',gun:'猎枪',guard:'守护'},CA=JSON.parse(await ev('JSON.stringify(CAUSE)'));
const W0=new Set(['mask','wolf','wolfking','demon','beauty','elder','younger','gargoyle','mechwolf','nightmare','bloodmoon','erlang','tianbing']);
const NAMES=['小明','阿强','Amy李','美玲','老王老王老王老王','Ken','张三丰','大飞','阿珍','小白','Leo','陈大文'];
const out={round,url:URL_,boards:{}};
out.ver=await ev('caches.keys().then(k=>k.join())');
// 真实键盘录 12 个名字
await btn('⋯');await btn('玩家名字');await tap("document.querySelectorAll('.nms input')[0]");
for(let i=0;i<12;i++){await cdp('Input.insertText',{text:NAMES[i]});if(i<11){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await sleep(30);}}
await btn('保存');need((await st()).names.join()===NAMES.join(),'names '+(await st()).names.join());await sleep(1500);
const G={reload:0,undo:0,hide:0,badge:0,shot:0,revoke:0,duel:0,boom:0};
const steps=b=>d=>d===1?BOARDS[b].n1:BOARDS[b].n2;
async function reload(){const a=await ev('JSON.stringify(S)');await ev('window.__old=1');await cdp('Page.reload');await sleep(900);await ready();await nav();const b=await ev('JSON.stringify(S)');need(a===b,'reload changed state');G.reload++;if(await ev('home')){await ev("setBd('all')");await tap("[...document.querySelectorAll('.home .bd')].find(b=>b.firstChild.textContent===BD().name)");await sleep(1450);}}
async function undoNext(label){ // 下一步 → 撤销 → 再下一步
 const a=await ev('JSON.stringify(S)');await adv(label);if(rnd()<.5){await reload();G.undoReload=(G.undoReload||0)+1;}await btn('⋯');await btn('撤销上一步');const b=await ev('JSON.stringify(S)');need(a===b,'undo mismatch');G.undo++;await sleep(1450);}
async function shot(n){const r=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,n),Buffer.from(r.result.data,'base64'));}

const ACT="[...document.querySelectorAll('.wiz button')].filter(b=>!b.disabled&&b.offsetParent&&!/上一步|下一步|跳过 →|确认 ·|朗读|语音|停止|换板子|录名字/.test(b.textContent)&&!b.closest('.pad.idp'))";
const sheetOpen=()=>ev("document.querySelector('#bg').classList.contains('show')");
// 处理一个弹层：选座（单选 / 多选）或选项按钮
async function handleSheet(){if(await ev("!!document.querySelector('#sheet .wn')&&(close_(),true)"))return;
 for(let k=0;k<6&&await sheetOpen();k++){
  if(await ev("!!document.querySelector('#sheet .wn')&&(close_(),true)")){if(k)G.winMid=(G.winMid||0)+1;return;} // 中途（如开枪）分出胜负：胜负弹窗里的总结卡等按钮不能当普通选项点
  if(await ev("[...document.querySelectorAll('#sheet button')].some(b=>b.textContent.includes('继续夜晚流程'))")){await tap("[...document.querySelectorAll('#sheet button')].find(b=>b.textContent.includes('继续夜晚流程'))");G.preWin=(G.preWin||0)+1;continue;}
  const info=JSON.parse(await ev(`JSON.stringify((()=>{const sh=document.querySelector('#sheet');const pk=[...sh.querySelectorAll('.pk button')];const ok=[...sh.querySelectorAll('.pkf .pri')][0];const nn=[...sh.querySelectorAll('.pkf .btn:not(.pri)')][0];
   return {pk:pk.filter(b=>!b.disabled).map(b=>+b.querySelector('b').textContent),cur:pk.filter(b=>b.classList.contains('cur')).map(b=>+b.querySelector('b').textContent),multi:!!ok,okTxt:ok?ok.textContent:'',none:nn?nn.textContent:'',opts:[...sh.querySelectorAll('.opts button,.seg button')].filter(b=>!b.disabled).map(b=>b.textContent.trim())}})())`));
  if(info.pk.length||info.cur.length){
   if(info.multi){const m=info.okTxt.match(/（(\d+)(?:\/(\d+))?）/),max=m&&m[2]?+m[2]:Math.min(3,info.pk.length);
    for(const x of info.cur)if(rnd()<.5)await pk(x);
    let cur=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('#sheet .pk button.cur')].map(b=>+b.querySelector('b').textContent))"));
    for(const x of shuf(info.pk.filter(x=>!cur.includes(x))).slice(0,Math.max(0,max-cur.length)))await pk(x);
    if(await ev("!!document.querySelector('#sheet .pkf .pri')&&!document.querySelector('#sheet .pkf .pri').disabled"))await tap("document.querySelector('#sheet .pkf .pri')");
    else if(info.none){await tap("[...document.querySelectorAll('#sheet .pkf .btn:not(.pri)')][0]");}
    else throw Error('multi picker stuck '+info.okTxt);}
   else if(info.none&&!/取消/.test(info.none)&&(rnd()<.2||!info.pk.length))await tap("[...document.querySelectorAll('#sheet .pkf .btn:not(.pri)')][0]");
   else if(info.pk.length)await pk(pick(info.pk));else await ev('close_()');}
  else if(info.none&&!/取消/.test(info.none)){await tap("[...document.querySelectorAll('#sheet .pkf .btn:not(.pri)')][0]");G.onlyNone=(G.onlyNone||0)+1;} // 没有可选的人，只剩“空过”之类
  else if(info.opts.length){const o=pick(info.opts.filter(t=>!/取消|关闭/.test(t)));if(!o){await ev('close_()');break;}await tap(`[...document.querySelectorAll('#sheet .opts button,#sheet .seg button')].find(b=>!b.disabled&&b.textContent.trim()===${JSON.stringify(o)})`);}
  else{await ev('close_()');break;}
 }
}
async function game(bd){
 await ev('close_()');await btn('⋯');await btn('新开一局');await ev("setBd('all')");await tap(`[...document.querySelectorAll('#sheet .bd')].find(b=>b.firstChild.textContent===${JSON.stringify(BOARDS[bd].name)})`);
 let s=await st();need(s.board===bd&&s.day===1&&s.night&&!s.log.length&&s.seats.every(x=>!x.role),'new game');await sleep(1450);
 const B0={...BOARDS[bd]},base=[];
 if(B0.draw){const d=shuf(B0.draw).slice(0,3),D="[...document.querySelectorAll('#sheet .dr button')]";for(const k of B0.draw)if(d.includes(k)!==await ev(`${D}.find(b=>b.textContent==='${R[k].n}').classList.contains('pri')`))await tap(`${D}.find(b=>b.textContent==='${R[k].n}')`);await btn('确定（3/3）');B0.cnt={...Object.fromEntries(d.map(k=>[k,1])),villager:4,wolf:3};G.draw=(G.draw||0)+1;}
 for(const[k,c]of Object.entries(B0.cnt))for(let i=0;i<c;i++)base.push(k);
 const deck=shuf(base),at=k=>deck.indexOf(k)+1,byName=Object.fromEntries(Object.keys(B0.cnt).map(k=>[R[k].n,k])),packR=B0.pack,wn=B0.wn||'狼人';
 let nights=0,d=0;const OR=mkOracle(bd,deck,R);
 const winChk=async w=>{s=await st();const e=OR.judge();need((s.win?s.win.side:null)===e,`${w} win ${JSON.stringify(s.win)} 独立计算 ${e}`);if(e)G.wins=(G.wins||0)+1;
  if(OR.NB){const q=await ev('S.seats.filter(x=>!x.dead&&isWolf(x)).map(x=>x.n).join()'),x=OR.S.filter(y=>OR.alive(y)&&OR.wolf(y)).join();need(q===x,`${w} 狼人阵营 ${q} 独立计算 ${x}`);}};
 // 白天操作后：新出局的人必须和独立计算一致
 const dayChk=async(w,pre,kind,p,tk)=>{s=await st();const nd=s.seats.filter(x=>x.dead&&OR.alive(x.n)).map(x=>x.n).sort((a,b)=>a-b);let exp=[];
  if(p)exp=OR.dayKill(p,kind,d);if(tk&&OR.alive(tk))exp=[...exp,...OR.dayKill(tk,'ww',d)].sort((a,b)=>a-b);
  {const js=x=>JSON.stringify([x.shot||0,x.shot2||0]),sh=s.seats.find(x=>x.shot&&js(x)!==js(pre.seats[x.n-1])),h=sh&&(sh.shot2||sh.shot);if(sh&&sh.shot2){need(OR.role[sh.n]==='awolfking'&&pre.seats[sh.n-1].shot.t>0&&!pre.seats[sh.n-1].shot2,w+' 第二爪');G.shot2=(G.shot2||0)+1;}else if(sh&&pre.seats[sh.n-1].shot){need(!pre.seats[sh.n-1].shot.t,w+' 已开枪又改');OR.shot.delete(sh.n);G.reShot=(G.reShot||0)+1;}
   if(!sh){if(kind==='shot')G.sameShot=(G.sameShot||0)+1;}else{need(!!sh,w+' 没有记下开枪 '+(await ev("(document.querySelector(\"#bg.show #sheet\")||{innerText:\"\"}).innerText.slice(0,200)"))+' | '+s.log.slice(-4).map(l=>l.x).join("/"));need(OR.gunOK(sh.n,d),`${w} ${sh.n}号 按规则不能开枪`);OR.shot.add(sh.n,!h.t);
   if(h.t){need(h.t!==OR.shield(),w+' 枪打中了美队的盾');exp=[...exp,...OR.shotAt(sh.n,h.t,d)].sort((a,b)=>a-b);}G.shotChk=(G.shotChk||0)+1;}}
  need(nd.join()===exp.join(),`${w} 出局 ${nd} 独立计算 ${exp}`);await winChk(w);};
 const consistent=async w=>{
  s=await st();need(await ev('localStorage.getItem(KEY)===JSON.stringify(S)'),w+' persist');
  const jw=await ev('JSON.stringify(judge())');need(JSON.stringify(s.win)===jw||(!s.win&&jw==='null'),w+' win '+JSON.stringify(s.win)+' judge '+jw);
  const al=s.seats.filter(x=>!x.dead).length,bar=await ev("[...document.querySelectorAll('.st b')].map(x=>+x.textContent)");need(bar.at(-1)===al,w+' alive bar '+bar);
  if(s.win){const h=await ev("document.querySelector('#bg').classList.contains('show')&&(document.querySelector('#sheet h3')||{}).textContent||document.querySelector('.winbar')&&'bar'");need(!!h,w+' no win display');}
  const t=await ev("document.body.innerText");need(!/undefined|NaN|null|\[object/.test(t),w+' bad text '+(t.match(/.{20}(undefined|NaN|null|\[object).{10}/)||[''])[0]);
 };
 // 逐人记票：独立算票（警长 1.5 票、乌鸦诅咒多 1 票），平票进 PK；返回被放逐的号码或 0
 const ballot=async()=>{
  await rb('投票明细');const al=OR.S.filter(OR.alive),bg=((await st()).seats.find(x=>x.badge&&!x.dead)||{n:0}).n,cu=OR.cursed();let cs=al;
  for(let rd=1;;rd++){
   let vs=rd===1?al:al.filter(x=>!cs.includes(x));if(!vs.length)vs=al;const m={},k={};
   const got=await ev("[...document.querySelectorAll('.vc b')].map(e=>e.textContent).join()+'|'+[...document.querySelectorAll('.vv b')].map(e=>parseInt(e.textContent)).join()");need(got===cs.join()+'|'+vs.join(),`记票名单 ${got} 应为 ${cs}|${vs}`);
   if(rnd()<.95)for(const c of shuf(cs).slice(0,rnd()<.4?2:3)){const l=vs.filter(v=>!m[v]&&rnd()<.5);if(!l.length)continue;await tap(`[...document.querySelectorAll('.vc button')].find(b=>parseInt(b.querySelector('b').textContent)===${c})`);for(const v of l){m[v]=c;await tap(`[...document.querySelectorAll('.vv button')].find(b=>parseInt(b.querySelector('b').textContent)===${v})`);}}
   for(const v in m)k[m[v]]=(k[m[v]]||0)+(+v===bg?1.5:1);if(cu&&cs.includes(cu)){k[cu]=(k[cu]||0)+1;G.curse=(G.curse||0)+1;}
   const mx=Math.max(0,...Object.values(k)),top=Object.keys(k).filter(c=>k[c]===mx).map(Number).sort((a,b)=>a-b);
   if(rnd()<.15){await reload();await rb('投票明细');}
   const bt=(await ev("document.querySelector('#sheet .pkf .pri').textContent")).replace(/（([\d.]+) 票）$/,(_,v)=>{need(+v===mx,`按钮票数 ${v} 独立计算 ${mx}`);return '';}),exp=!top.length?'无人投票：无人放逐':top.length===1?`放逐 ${top[0]}号 ${NAMES[top[0]-1]}`:rd===1?`平票 PK：${top.join('、')}号`:'再次平票：无人放逐';
   need(bt===exp,`记票结果 ${bt} 独立计算 ${exp} ${JSON.stringify(m)} 诅咒${cu} 警长${bg}`);
   const z=390-(Date.now()-last);if(z>0)await sleep(z);await tap("document.querySelector('#sheet .pkf .pri')");G.ballot=(G.ballot||0)+1;
   OR.vote(m[at('stalker')]||0);
   if(top.length>1&&rd===1){cs=top;G.pk=(G.pk||0)+1;continue;}
   return top.length===1?top[0]:0;
  }};
 // 狼人自爆：可选名单、9 人局不能延期竞选；弱化版隐狼随最后一狼出局
 const boom=async pre=>{
  const can=OR.canBoom();if(!can.length)return;await rb('狼人自爆');
  const l=await ev("[...document.querySelectorAll('#sheet .pk button')].filter(b=>!b.disabled).map(b=>+b.querySelector('b').textContent).join()");need(l===can.join(),`可自爆 ${l} 独立计算 ${can}`);
  const x=pick(can);await pk(x);let tk=0;
  if(OR.role[x]==='whitewolf'){const ts=OR.S.filter(y=>OR.alive(y)&&y!==x);const l2=await ev("[...document.querySelectorAll('#sheet .pk button')].filter(b=>!b.disabled).map(b=>+b.querySelector('b').textContent).join()");need(l2===ts.join(),`白狼王可带走 ${l2} 独立计算 ${ts}`);if(rnd()<.8){tk=pick(ts);await pk(tk);G.take=(G.take||0)+1;}else await none();}
  if(await ev("!!Q.btn('不是竞选阶段')")){const later=await ev("!!Q.btn('竞选延到明天')");need(later===(!B0.boomLost&&d===1),'竞选延到明天 '+later);await btn(pick(['不是竞选阶段','警徽流失',...later?['竞选延到明天']:[]]));}
  G.boom++;await consistent('boom');await dayChk('boom',pre,'boom',x,tk);};
 // 更正放逐：连带出局、变狼都要还原，再重新放逐
 const fix=async(pre,sv)=>{if((await st()).win||rnd()>.12)return;const v=OR.O.x.vote;await tap("[...document.querySelectorAll('.side .res button')].find(b=>b.textContent==='更正')");OR.load(sv);OR.O.x.vote=v;
  s=await st();const f=z=>z.seats.map(x=>x.dead||'').join();need(f(s)===f(pre)&&s.d===null,'更正放逐 '+f(s)+' 应为 '+f(pre));await winChk('更正放逐');G.revoke++;};
 for(d=1;d<=10;d++){nights++;const list=steps(bd)(d);OR.nightStart(d);
  for(let i=0;i<list.length;i++){const key=list[i];
   const head=await ev("document.querySelector('.wh .lbl').textContent");need(head.includes(`${i+1}/${list.length}`),'step '+head+' exp '+key);
   if(key==='dawn')break;
   if(key==='grave'&&d>1&&OR.alive(at('grave'))&&!(at('grave')===OR.O.conv&&OR.convLost())){const t=await ev("document.querySelector('.wiz').innerText");need(t.includes(OR.graveSays()),'守墓人 '+t.slice(0,200).replace(/\n/g,'/')+' 独立计算 '+OR.graveSays());G.grave=(G.grave||0)+1;}
   {const t=OR.NB&&d>1&&OR.says(key,d);if(t){const w=await ev("document.querySelector('.wiz').innerText");need(w.includes(t),`${key} 应显示「${t}」：`+w.slice(0,300).replace(/\n/g,'/'));G.says=(G.says||0)+1;}}
   const tried=new Set();
   for(let it=0;it<40;it++){
    if(await sheetOpen()){await handleSheet();continue;}
    // 首夜录身份：行名是身份名，或“狼人 x/y”
    const rows=JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.wiz .row')].map(r=>[r.querySelector('span').textContent.trim(),r.querySelector('b')?r.querySelector('b').textContent:'',!!(r.querySelector('button')&&!r.querySelector('button').disabled)]))`));
    let did=false;
    rows.sort((x,y)=>(new RegExp('^(狼人|'+wn+') \\d').test(y[0])?1:0)-(new RegExp('^(狼人|'+wn+') \\d').test(x[0])?1:0)); // 先录狼队
    for(const [lb,val,on] of rows){if(!on)continue;
     if(new RegExp('^(狼人|'+wn+') \\d+/\\d+$').test(lb)&&!/\d/.test(val.replace(/\d+\/\d+/,''))){await rb(lb);const want=deck.map((k,j)=>packR.includes(k)?j+1:0).filter(Boolean);const cur=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('#sheet .pk button.cur')].map(b=>+b.querySelector('b').textContent))"));for(const x of cur)if(!want.includes(x))await pk(x);for(const x of want)if(!cur.includes(x))await pk(x);await btn('确定');did=true;G.ids=(G.ids||0)+1;break;}
     const k=byName[lb];if(k&&!/\d+号/.test(val)){await one1(lb,at(k));did=true;if(process.env.DEBUG)console.log('  id',lb,at(k),(await st()).seats.map(x=>x.role).join());G.ids=(G.ids||0)+1;break;}
    }
    if(did)continue;
    const next=await ev("!!Q.btn('下一步')||!!Q.btn('跳过 →')");
    const acts=JSON.parse(await ev(`JSON.stringify(${ACT}.map((b,j)=>j+'|'+(b.closest('.pad')?'号码排':b.closest('.row')?b.closest('.row').querySelector('span').textContent:'')+b.textContent.trim()))`)).filter(x=>!tried.has(x.split('|')[1]))
    const idLb=x=>{const l=x.split('|')[1].replace(/(选择|修改|更正|更改|看头像)$/,'');return !!byName[l]||new RegExp('^(狼人|'+wn+') \\d').test(l);};for(let q=acts.length-1;q>=0;q--)if(idLb(acts[q]))acts.splice(q,1); // 身份行只录一次
    {const p=acts.filter(x=>x.includes('|号码排'));if(p.length>2){const kp=new Set(shuf(p).slice(0,2));for(let q=acts.length-1;q>=0;q--)if(acts[q].includes('|号码排')&&!kp.has(acts[q]))acts.splice(q,1);}} // 号码排只抽两个，免得盖过其他操作
    if(next&&(!acts.length||rnd()<.35))break;
    if(!acts.length){if(it>30)throw Error('stuck '+key+' :: '+(await ev("document.querySelector('.wiz').innerText")).replace(/\n/g,'/').slice(0,500));tried.clear();continue;}
    const a=pick(acts),[j,nm]=[+a.split('|')[0],a.split('|')[1]];tried.add(nm);
    await tap(`${ACT}[${j}]`);G.act=(G.act||0)+1;await sleep(60);
    if(nm.startsWith('本局神职')){need(await ev("document.querySelectorAll('#sheet .dr .pri').length===3"),'draw sheet');await btn('确定（3/3）');continue;} // 假面之夜：打开抽牌窗口，原样确定
    if(process.env.DEBUG){const r=(await st()).seats.map(x=>x.role).join();console.log('  ',key,nm,'| sheet:',await ev("document.querySelector('#bg.show')?(document.querySelector('#sheet h2')||{textContent:'胜负'}).textContent:''"),'|',r);}
   }
   need(await ev("!!Q.btn('下一步')||!!Q.btn('跳过 →')"),'next disabled at '+key);
   if(rnd()<.06)await reload();else if(rnd()<.05)await undoNext(await ev("!!Q.btn('跳过 →')")?'跳过 →':'下一步');
   await adv(await ev("!!Q.btn('跳过 →')")?'跳过 →':'下一步');
  }
  const s0=await st(),r=OR.night(d,s0.n);need(!r.bad.length,'第'+d+'夜 '+r.bad.join('；'));
  const got=s0.seats.map(x=>x.role).join();need(got===OR.role.slice(1).join(),'roles '+got+' 独立计算 '+OR.role.slice(1).join());
  const exp=r.D,dt=await side();
  need(exp.length?dt.includes('昨夜死亡：'):dt.includes('平安夜'),'dawn text '+dt.slice(0,80)+' 独立计算 '+exp);
  for(const x of exp)need(dt.includes(`${x}号 ${NAMES[x-1]}`),'dawn lists '+x);
  const before=s0.seats.filter(x=>!x.dead).map(x=>x.n),L0=s0.log.length;const pv=OR.NB?await ev('(nightWin()||{side:null}).side'):null;const exA=[...exp,...r.Z||[]].sort((a,b)=>a-b);
  await adv('确认');s=await st();
  const nowDead=before.filter(x=>s.seats[x-1].dead);need(nowDead.join()===exA.join(),'dawn deaths '+nowDead+' 独立计算 '+exA+' '+JSON.stringify(r.C));G.deaths=(G.deaths||0)+exp.length;
  const lg=s.log.slice(L0).map(l=>l.x).join('\n');
  for(const e of r.E){if(typeof e==='string')need(lg.includes(e),'记录缺少「'+e+'」：'+lg.replace(/\n/g,'/').slice(0,600));else need(e.f(lg),e.m+'：'+lg.replace(/\n/g,'/').slice(0,400));G.info=(G.info||0)+1;}
  for(const x of exp)if(OR.gunRole(x))need(!!s.seats[x-1].ng===!!OR.ng[x],`${x}号 开枪资格 ${s.seats[x-1].ng||'可开枪'} 独立计算 ${OR.ng[x]?'不能':'能'}`);
  await winChk('dawn');
  if(OR.NB){need(pv===(s.win?s.win.side:null),`夜里预判 ${pv} 天亮 ${JSON.stringify(s.win)}`);
   const g=JSON.parse(await ev('JSON.stringify([cursedToday(),mutedToday()])'));need(g.join()===[OR.cursed(),OR.muted()].join(),`诅咒、禁言 ${g} 独立计算 ${[OR.cursed(),OR.muted()]}`);}
  await consistent('dawn');if(rnd()<.2)await reload();
  if(s.win)break;
  // 白天
  for(let k=0;!(await st()).win;k++){need(k<40,'白天走了 40 步还没走完');G.dayMax=Math.max(G.dayMax||0,k+1);
   if(await sheetOpen()){await handleSheet();continue;}
   const side_=await side();
   const pre=await st();
   if(OR.NB&&pre.d===null&&rnd()<.05){await boom(pre);continue;}
   if(/警长竞选/.test(side_)&&await en('警长')){if(rnd()<.2){await rb('警长');await none();}else{await rb('警长');const l=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('#sheet .pk button')].filter(b=>!b.disabled).map(b=>+b.querySelector('b').textContent))"));await pk(pick(l));}G.sheriff=(G.sheriff||0)+1;await consistent('sheriff');await dayChk('sheriff',pre);continue;}
   const gun=await ev("(()=>{const r=[...document.querySelectorAll('.side .row')].find(r=>r.querySelector('span').textContent==='开枪'&&r.querySelector('button')&&!r.querySelector('button').disabled&&r.querySelector('button').textContent==='开枪');return r?[...document.querySelectorAll('.side .row')].indexOf(r):-1})()");
   if(gun>=0){await tap(`[...document.querySelectorAll('.side .row')][${gun}].querySelector('button')`);await handleSheet();G.shot=(G.shot||0)+1;await consistent('shot');await dayChk('shot',pre,'shot');continue;}
   if(await en('警徽')){await rb('警徽');await handleSheet();G.badge++;await consistent('badge');await dayChk('badge',pre);continue;}
   if(await ev("!!Q.btn('遗言说完')")){await btn('遗言说完');continue;}
   if(OR.NB){const u=OR.rogueDue(d);need(await en('老流氓')===!!u,`老流氓 出局按钮 独立计算 ${u}`);
    if(u){await rb('老流氓');G.rogue=(G.rogue||0)+1;await consistent('rogue');await dayChk('rogue',pre,'rogue',u);continue;}}
   if(OR.NB&&await en('放逐')&&rnd()<.75){const x=await ballot();await consistent('ballot');const sv=OR.save();await dayChk('ballot',pre,'exile',x);await fix(pre,sv);continue;}
   if(await en('放逐')){const al=(await st()).seats.filter(x=>!x.dead).map(x=>x.n);let ex=0;await rb('放逐');if(rnd()<.1)await none();else{const l=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('#sheet .pk button')].filter(b=>!b.disabled).map(b=>+b.querySelector('b').textContent))"));ex=pick(l);await pk(ex);}
    if(await sheetOpen())await handleSheet();G.exile=(G.exile||0)+1;await consistent('exile');const sv=OR.save();await dayChk('exile',pre,'exile',ex);if(OR.NB)await fix(pre,sv);continue;}
   break;
  }
  s=await st();if(s.win)break;
  if(rnd()<.15)await reload();
  await adv('天黑了');if(await ev("!!Q.btn('仍然天黑')")){G.todo=(G.todo||0)+1;await btn('仍然天黑');}s=await st();need(s.night&&s.day===d+1&&s.n.step===0,'next night '+JSON.stringify([s.night,s.day,s.n.step]));
 }
 s=await st();
 await ev('close_()');await tap("document.querySelector('.stats .cnt .btn')");
 const ros=await ev("[...document.querySelectorAll('.ros>div')].map(e=>e.textContent).join('|')");need(deck.every((k,i)=>ros.includes(`${i+1}`))&&ros.split('|').length===OR.N,'roster '+ros.slice(0,200)+' | '+await ev("JSON.stringify([document.querySelector('#bg').className,(document.querySelector('#sheet').textContent||'').slice(0,160),(document.querySelector('.stats')||{textContent:'无底栏'}).textContent,home,!!S.win])"));
 await btn('复制');await sleep(250);const clip=await ev('navigator.clipboard.readText()');
 need(s.seats.every((x,i)=>clip.includes(`${i+1}号 ${NAMES[i]} ${R[x.role].n}`))&&clip.includes(B0.name)&&clip.includes('过程：')&&(!s.win||clip.includes('结果：')),'clipboard '+s.seats.map((x,i)=>clip.includes(`${i+1}号 ${NAMES[i]} ${R[x.role].n}`)?'':i+1+R[x.role].n).join('')+' '+clip.slice(0,300).replace(/\n/g,'/'));
 await ev('close_()');await sleep(1500);
 return {nights,win:s.win?s.win.side+'('+s.win.why.slice(0,12)+')':'未分胜负'};
}
let failed=0;
for(const bd of Object.keys(BOARDS)){if(only&&!only.includes(bd))continue;const c0=clicks,t0=Date.now();
 out.boards[bd]='';
 for(let g=0;g<GAMES;g++){const s1=seed;try{const r=await game(bd);out.boards[bd]+=`ok ${r.nights}夜${r.win} `;}
 catch(e){failed++;if(process.env.DEBUG)console.log(e.stack);if(process.env.DEBUG)try{console.log(await ev("JSON.stringify({log:S.log.slice(-14).map(l=>l.t+' '+l.x),wiz:(document.querySelector('.wiz')||{innerText:''}).innerText.slice(0,900),sheet:document.querySelector('#bg.show')?document.querySelector('#sheet').innerText.slice(0,400):''},null,1)"));}catch{}out.boards[bd]+=`FAIL ${e.message.slice(0,500)} (seed ${s1}) `;try{out.boards[bd]+=await ev("S.day+(S.night?'夜':'天')+' '+(S.night?stepsOf()[S.n.step]:'')")}catch{};await shot(`fail-${round}-${bd}.png`);await B_.reload();await nav();}}
 out.boards[bd]+=`${clicks-c0}次操作 ${Math.round((Date.now()-t0)/1000)}s`;console.log(bd,out.boards[bd]);
}
out.clicks=clicks;out.did=G;out.errs=errs;console.log(JSON.stringify(out));
await B_.close();if(srv)await srv.stop();process.exit(failed||errs.length?1:0);
