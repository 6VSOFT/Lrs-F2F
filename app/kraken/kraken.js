const VER='k3'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),mem=(k,d)=>{try{const v=localStorage.getItem('kraken-'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem('kraken-'+k,JSON.stringify(v));}catch(e){}};
let lang=mem('lang','zh'),voice=mem('voice',true),setup=mem('setup',{n:8,map:'long',ch:true}),S=mem('game',null),H=mem('hist',[]),scr='home',rulesOpen=false,q='',play=null,pos=-1,back=null;
const L=(zh,en)=>lang==='zh'?zh:en,T=p=>p?p[lang==='zh'?0:1]:'';
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>k in o?o[k]:m),join=a=>a.join(L('、',', '));
const img=(n,c='')=>`<img src="img/${n}.webp" alt="" ${c}>`;
const vars=()=>({k:OFF(S.n).length,tok:join(TOK[S.map].map(([a,c])=>`${T(ACT[a])} ×${c}`)),n:S.n,m:S.n-1,map:T(MAPN[S.map]),deck:T(S.map==='quick'?DO.deckQ:DO.deckL),off:join(OFF(S.n).map(k=>T(R[k]))),crew:crewText(S.n)});
const list=k=>`<ol class="do">${(Array.isArray(k)?k:DO[k]).map(p=>`<li>${fill(T(p),vars())}</li>`).join('')}</ol>`;
const crewText=n=>['sailor','pirate','leader','cultist'].map((k,i)=>CREW[n][i]?`${CREW[n][i]} ${L('张','')}${T(F[k])}`.replace('  ',' '):'').filter(Boolean).join(L('、',', '));
const btn=(t,go,c='',sm='')=>`<button class="btn ${c}" data-go="${go}">${t}${sm?`<small>${sm}</small>`:''}</button>`;
const opt=(im,t,go,c='')=>`<button class="btn ${c}" data-go="${go}">${im?img(im):''}<span>${t}</span></button>`;

// ---- 流程：每一步返回画面内容；按钮写去向，改动状态的写在 ACTS ----
const STEPS={
 board:()=>({p:0,t:L('摆好版图和牌','Set up the board'),b:list('board'),n:btn(L('下一步','Next'),'deal','pri'),r:'setup'}),
 deal:()=>({p:0,t:L('发派系牌','Deal the factions'),b:`<div class="crew">${crewHTML(S.n)}</div>`+list(S.n===5?'deal5':'deal')+(S.n===11?note(L('11 人局开局就有 1 名邪教徒，他和首领互不认识。','With 11 players there is a Cultist from the start. They and the leader do not know each other.')):''),n:btn(L('下一步','Next'),'night','pri'),r:'setup'}),
 night:()=>({p:0,im:'pirate',t:L('海盗互认','Pirates meet'),b:list('night')+script('night'),n:btn(L('下一步','Next'),'chars','pri'),r:'setup'}),
 chars:()=>({p:0,t:S.ch?L('发角色牌，定船长','Characters and first captain'):L('定第一任船长','Choose the first captain'),b:(S.ch&&S.n<7?note(T(SMALL)):'')+list(S.ch?'chars':'charsNo'),n:btn(L('开始第 1 轮','Start round 1'),'team','pri'),r:'chars'}),
 team:()=>({p:1,im:'log',t:L('指派领航团队','Appoint the team'),say:L('船长，请指派副官和领航员。','Captain, appoint a lieutenant and a navigator.'),b:list('team')+few()+use('pre'),n:btn(L('选好了','Team chosen'),'loyal','pri'),r:'round'}),
 loyal:()=>({p:2,im:'armed',t:L('要求效忠','Question of loyalty'),say:L('不满意船长的决定，就让枪说话！','If you are not satisfied with the captain’s decision, let your guns speak!'),b:`<p class="big"><b>${NEED(S.n)}</b><span>${L('把枪或更多，哗变成功','guns or more: the mutiny succeeds')}</span></p>`+list('loyal')+`<button class="btn" data-say="1" style="margin-bottom:16px">${L('都藏好了，数一二三','All fists ready: count to three')}</button>`+use('post')+use('guns'),n:btn(L('哗变失败','Mutiny fails'),'fail','pri',L('枪收回，去领航','Guns back, set sail'))+btn(L('哗变成功','Mutiny succeeds'),'mutiny','',L('换船长','New captain')),r:'mutiny'}),
 mutiny:()=>({p:2,im:'armed',t:L('换新船长','A new captain'),b:list('mutiny'),n:btn(L('新船长选团队','New captain appoints'),'team','pri'),r:'mutiny'}),
 draw:()=>({p:3,im:'log',t:S.em?L('紧急领航','Emergency navigation'):L('船长和副官选牌','Captain and lieutenant choose'),say:L('领航开始，请保持安静。','Navigation begins. Silence, please.'),b:list('draw')+(S.ab<3?note(L('在场不到 3 人，按常见问题里的“不到 3 人怎么领航”来做。','Fewer than 3 players are left. See “What if fewer than 3 players are left?” in the FAQ.')):'')+use('nav'),n:btn(L('日志交给领航员了','Logbook passed on'),'pick','pri'),r:'nav'}),
 pick:()=>({p:3,im:'log',t:L('领航员选牌','Navigator chooses'),say:L('领航员，请从日志中选择一张。','Navigator, choose one card from the logbook.'),b:list('pick'),n:btn(L('选好了','Card chosen'),'card','pri')+btn(L('领航员跳船','Navigator jumps'),'jump'),r:'nav'}),
 jump:()=>({p:3,im:'feed',t:L('领航员跳船','Navigator overboard'),b:list('jump'),n:btn(L('重新领航','Navigate again'),'draw','pri'),r:'nav'}),
 card:()=>({p:3,im:'log',t:L('翻开了哪张领航牌？','Which card was revealed?'),b:list('card')+`<div class="opt">${CARDS.filter(c=>c[2][S.map==='quick'?0:1]).map(c=>opt(c[1],`${T(SYM[c[1]])}<br>${T(DIR[c[0]])}`,`card:${c[0]}:${c[1]}`,c[0])).join('')}</div>`,r:'syms'}),
 move:()=>({p:3,im:S.c[1],t:L('移动船','Move the ship'),say:{b:L('船向东，沿蓝色箭头移动。','The ship sails east, along the blue arrow.'),r:L('船向西，沿红色箭头移动。','The ship sails west, along the red arrow.'),y:L('船向北，沿黄色箭头移动。','The ship sails north, along the yellow arrow.')}[S.c[0]],b:(S.map==='long'?note(L('越过补给线（版图上的虚线）时，不足 3 把枪的人立刻补到 3 把。','If the ship crosses the supply line (the dashed line), everyone with fewer than 3 guns refills to 3.')):'')+(S.c[0]==='y'?use('yel'):'')+`<h2 style="font-size:21px;margin:0 0 10px">${L('船停在哪里？','Where did it stop?')}</h2><div class="opt">${opt('',L('普通格子','Plain space'),'sym')}${(S.map==='quick'?['search','feed']:['search','flog','tongue','feed']).map(k=>opt(k,T(ACT[k]),'act:'+k)).join('')}${opt('sailor',L('蓝色终点（东）','Bluewater Bay (east)'),'win:sailor','b')}${opt('pirate',L('红色终点（西）','Crimson Cove (west)'),'win:pirate','r')}${opt('leader',L('海怪（北）','The Kraken (north)'),'win:leader','y')}</div>`,r:'acts'}),
 act:()=>({p:3,im:S.a,t:T(ACT[S.a]),b:list(S.a),n:S.a==='feed'?btn(L('不是首领，继续','Not the leader, go on'),'fed','pri')+btn(L('他是邪教首领','It was the Cult Leader'),'win:fed'):btn(L('做完了，执行领航牌图标','Done, resolve the card symbol'),'sym','pri'),r:'acts'}),
 sym:()=>{const k=S.c[1];if(k!=='ritual')return{p:3,im:k,t:T(SYM[k]),b:list(k),n:btn(L('进入歇班','Go to off duty'),'off','pri'),r:'syms'};
  const left=Object.keys(RIT).filter(x=>S.rit[x]<RITN[x]);return{p:3,im:'ritual',t:T(SYM.ritual),b:left.length?list('ritual')+`<div class="opt">${left.map(x=>opt('',`${T(RIT[x])}<br>${L('还剩','Left:')} ${RITN[x]-S.rit[x]}`,'rit:'+x,'y')).join('')}</div>`:list('ritualNone'),n:left.length?'':btn(L('进入歇班','Go to off duty'),'off','pri'),r:'rits'};},
 rit:()=>({p:3,im:'ritual',t:T(RIT[S.x]),b:list(S.x)+script(S.x),n:btn(L('进入歇班','Go to off duty'),'off','pri'),r:'rits'}),
 off:()=>{const l=DO.off.slice();l[1]=S.n>8?off9:S.n<7?off5:DO.off[1];if(S.n<9)l[1]=off5;return{p:4,im:'rest',t:L('歇班','Off duty'),b:list(l)+few(),n:btn(L(`开始第 ${S.rd+1} 轮`,`Start round ${S.rd+1}`),'next','pri'),r:'offs'};}
};
const note=t=>`<p class="note">${t}</p>`;
// 够不够人：船长之外还要两名不歇班的人
const few=()=>S.ab<=3||S.ab-1-OFF(S.n).filter(k=>k!=='capt').length<2?note(L('不歇班的人不够选副官和领航员时，忽略歇班标志。','If there are not enough other players for both roles, ignore the off-duty signs.')):'';
const chRow=c=>`<p><b>${L(c[0],c[1])}</b>${lang==='zh'?` <span style="color:var(--mut)">${c[1]}</span>`:''}<br>${L(c[3],c[4])}</p>`;
function use(w){if(!S.ch)return '';const a=CH.filter(c=>c[2]===w);return `<details class="use"><summary>${L('可用角色牌：','Characters: ')}${T(WHEN[w])}${L('（','(')}${a.length}${L('）',')')}</summary><div class="in">${a.map(chRow).join('')}</div></details>`;}
const crewHTML=n=>['sailor','pirate','leader','cultist'].map((k,i)=>CREW[n][i]?`<div>${img(k)}<b>${n===5&&i<2?(i?L('1 或 2','1 or 2'):L('3 或 2','3 or 2')):CREW[n][i]}</b><span>${T(F[k])}</span></div>`:'').join('');
const ACTS={
 fail:()=>go('draw',{em:0}),
 jump:()=>go('jump',{ab:S.ab-1,em:1}),
 fed:()=>go('sym',{ab:S.ab-1}),
 next:()=>go('team',{rd:S.rd+1,em:0}),
 card:(c,k)=>go('move',{c:[c,k]}),
 act:k=>go('act',{a:k}),
 rit:k=>go('rit',{x:k,rit:{...S.rit,[k]:S.rit[k]+1}}),
 win:k=>go('win',{w:k})
};
function go(st,o={}){H.push(JSON.stringify(S));if(H.length>60)H.shift();S={...S,...o,st};stop();save();draw(true);auto();}
function save(){put('game',S);put('hist',H);}
function undo(){stop();if(H.length){S=JSON.parse(H.pop());save();draw(true);}else{scr='home';draw(true);}}

// ---- 语音 ----
const sy=window.speechSynthesis;let tk=0,tmr=0,wl=null;
function speak(t,done){const id=++tk;let ok=false;const fin=()=>{if(ok||id!==tk)return;ok=true;clearTimeout(tmr);done&&done();};
 clearTimeout(tmr);tmr=setTimeout(fin,sy&&voice?2500+t.length*(lang==='zh'?420:110):600); // 有的手机不报“念完了”，按字数兜底
 if(!sy||!voice)return;sy.cancel();const u=new SpeechSynthesisUtterance(t),vs=sy.getVoices(),p=lang==='zh'?/^(zh|cmn)/i:/^en/i;
 u.lang=lang==='zh'?'zh-CN':'en-US';const v=vs.find(v=>v.lang.replace('_','-')===u.lang)||vs.find(v=>p.test(v.lang)&&!/HK|yue/i.test(v.lang));if(v)u.voice=v;u.rate=.92;u.onend=fin;u.onerror=e=>{if(id===tk&&e.error!=='canceled'&&e.error!=='interrupted'){clearTimeout(tmr);tmr=setTimeout(fin,1500);}};sy.speak(u);}
function stop(){tk++;clearTimeout(tmr);if(sy)sy.cancel();play=null;pos=-1;}
function run(k,i){const s=SCRIPT[k];if(i>=s.length){play=null;pos=s.length;mark();return;}play=k;pos=i;mark();speak(L(s[i][0],s[i][1]),()=>{const id=tk;tmr=setTimeout(()=>{if(id===tk&&play===k)run(k,i+1);},s[i][2]*1000);});}
function mark(){document.querySelectorAll('.scr li').forEach((e,i)=>{e.className=i===pos?'on':i<pos?'ok':'';});const o=play&&$('.scr .on');if(o)o.scrollIntoView({block:'center'});const b=$('[data-play]');if(b)b.textContent=play?L('停止','Stop'):pos>0?L('重新播放口令','Play again'):L('播放口令','Play the script');}
const script=k=>`<ol class="scr">${SCRIPT[k].map(s=>`<li>${L(s[0],s[1])}${s[2]>9?`<i>${L(`停 ${s[2]} 秒`,`${s[2]} s pause`)}</i>`:''}</li>`).join('')}</ol><button class="btn" data-play="${k}" style="margin-bottom:16px">${L('播放口令','Play the script')}</button>${sy?'':note(L('这个浏览器不能朗读，请由一人照着念。','This browser cannot speak. One player reads the lines aloud.'))}`;
function auto(){const v=S&&STEPS[S.st]&&STEPS[S.st]();if(voice&&v&&v.say)speak(v.say);awake();}
async function awake(){try{if(navigator.wakeLock&&!wl&&scr==='game'&&!document.hidden){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null);}}catch(e){}}

// ---- 添加到手机屏幕：浏览器给了安装框就直接弹，没给就列步骤 ----
let bip=null;
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;});
addEventListener('appinstalled',()=>{bip=null;put('inst',1);if(scr==='home')draw();});
const dl='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>';
const instBar=()=>isApp()||mem('inst',0)?'':`<div class="inst"><div><b>${dl} ${L('添加到手机屏幕','Add to home screen')}</b><small>${L('像 App 一样全屏打开，没网也能用','Opens full screen like an app, works offline')}</small></div><button class="btn pri" data-do="inst">${L('添加','Add')}</button><button class="ib" data-do="noinst" aria-label="${L('不再提示','Do not show again')}">×</button></div>`;
function howTo(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),ol=a=>`<ol class="do">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`,h=t=>`<h2 style="font-size:20px;margin:20px 0 8px">${t}</h2>`,
 I=h(L('iPhone、iPad（用 Safari 打开）','iPhone or iPad (open in Safari)'))+ol([L('点底部的“分享”按钮（方框加向上箭头）。','Tap Share (the square with an up arrow).'),L('往下找“添加到主屏幕”。','Scroll to “Add to Home Screen”.'),L('点右上角“添加”。','Tap Add.')]),A=h(L('安卓（用 Chrome 打开）','Android (open in Chrome)'))+ol([L('点右上角 ⋮ 菜单。','Tap the ⋮ menu.'),L('选“安装应用”或“添加到主屏幕”。','Choose “Install app” or “Add to Home screen”.'),L('点“安装”。','Tap Install.')]);
 panel(L('添加到手机屏幕','Add to home screen'),`<p style="padding-top:14px">${L('这个浏览器不能直接弹出安装框，请按下面做。如果是在微信里打开的，先点右上角“…”，选“在浏览器打开”。','This browser cannot show an install prompt, so follow these steps. If you opened this inside a chat app, open it in your browser first.')}</p>`+(ios?I+A:A+I));}

// ---- 画面 ----
const tools=()=>`<button class="ib" data-do="lang" aria-label="${L('切换到英文','Switch to Chinese')}" lang="${L('en','zh')}">${L('EN','中文')}</button><button class="ib" data-do="voice" aria-pressed="${voice}">${voice?L('语音：开','Voice on'):L('语音：关','Voice off')}</button>`;
function home(){const {n}=setup,ms=MAPS(n);if(!ms.includes(setup.map))setup.map=ms[0];
 return `<div class="hero"><div class="w"><div class="top"><a class="ib" href="../">${L('狼人杀','Werewolf')}</a><b></b>${tools()}</div>
 <div class="ttl"><h1>${L('险恶疑航','Feed the Kraken')}</h1><p>${L('主持流程和规则查询，5–11 人','Step-by-step host and rules lookup, 5–11 players')}</p></div>
 <main>${S&&S.st!=='win'?`<div class="sec stack"><button class="btn pri" data-do="resume">${L('继续这局','Resume game')}<small>${S.n} ${L('人','players')} · ${S.rd?L(`第 ${S.rd} 轮`,`round ${S.rd}`):L('开局准备','setup')}</small></button></div>`:''}
 ${instBar()}<section class="sec"><h2>${L('几个人玩','Players')}</h2><div class="seg">${[5,6,7,8,9,10,11].map(i=>`<button data-n="${i}" aria-pressed="${i===n}">${i}</button>`).join('')}</div>
 <div class="crew">${crewHTML(n)}</div>
 <dl><dt>${L('哗变成功','Mutiny')}</dt><dd>${L(`${NEED(n)} 把枪或更多`,`${NEED(n)} guns or more`)}</dd><dt>${L('歇班','Off duty')}</dt><dd>${join(OFF(n).map(k=>T(R[k])))}</dd></dl></section>
 <section class="sec"><h2>${L('地图','Map')}</h2>${`<div class="seg">${['quick','long'].map(m=>`<button data-map="${m}" aria-pressed="${setup.map===m}" ${m==='long'&&n<7?'disabled style="opacity:.45"':''}>${T(MAPN[m])}</button>`).join('')}</div>`}<p style="margin-top:8px;color:var(--mut);font-size:15px">${n<7?L('长航程要 7 人以上。','The Long Journey needs 7 or more players.'):L('第一次玩，建议用快速航程。','For a first game, use the Quick Journey.')}</p></section>
 <section class="sec"><h2>${L('角色牌','Character cards')}</h2><div class="seg"><button data-ch="1" aria-pressed="${setup.ch}">${L('使用','Use them')}</button><button data-ch="0" aria-pressed="${!setup.ch}">${L('不用','Leave out')}</button></div></section>
 <div class="stack"><button class="btn ${S&&S.st!=='win'?'':'pri'}" data-do="start">${L('开始新局','Start a new game')}</button><button class="btn" data-rules="">${L('查规则','Look up rules')}</button></div>
 <p class="src" style="padding-top:20px">${L('非官方辅助工具，游戏版权归原作者和出版社所有。','Unofficial aid. The game belongs to its designers and publisher.')}</p></main></div></div>`;}
const PH=()=>[L('准备','Setup'),L('选团队','Team'),L('效忠','Loyalty'),L('领航','Sail'),L('歇班','Off duty')];
function game(){if(S.st==='win')return winHTML();const v=STEPS[S.st]();
 return `<div class="w step"><div class="top"><button class="ib" data-do="home">${L('首页','Home')}</button><b>${S.rd?L(`第 ${S.rd} 轮`,`Round ${S.rd}`):L('开局准备','Setup')}<small>${S.n} ${L('人','players')}${S.ab<S.n?L(`，在场 ${S.ab}`,`, ${S.ab} aboard`):''}</small></b>${tools()}</div>
 <ol class="ph">${PH().map((t,i)=>`<li class="${i===v.p?'on':i<v.p?'ok':''}" ${i===v.p?'aria-current="step"':''}>${t}</li>`).join('')}</ol>
 <main><div class="hd">${v.im?img(v.im):''}<h2 tabindex="-1" id="tt">${v.t}</h2></div>${v.say?`<p class="say">${v.say}</p>`:''}${v.b}</main></div>
 <div class="bar"><div class="w">${v.n?`<div class="row">${v.n}</div>`:''}<div class="row"><button class="btn" data-do="undo">${L('上一步','Back')}</button><button class="btn" data-rules="${v.r}">${L('查规则','Rules')}</button></div></div></div>`;}
function winHTML(){const k=S.w==='fed'?'leader':S.w,W={sailor:[L('水手获胜','Sailors win'),L('船抵达蓝色终点。','The ship reached Bluewater Bay.')],pirate:[L('海盗获胜','Pirates win'),L('船抵达红色终点。','The ship reached Crimson Cove.')],leader:[L('邪教获胜','The Cult wins'),L('船开到了海怪面前。','The ship reached the Kraken.')],fed:[L('邪教获胜','The Cult wins'),L('邪教首领被祭祀给海怪。','The Cult Leader was fed to the Kraken.')]}[S.w];
 return `<div class="w"><div class="top"><button class="ib" data-do="home">${L('首页','Home')}</button><b></b>${tools()}</div><main class="win">${img(k)}<h2 tabindex="-1" id="tt">${W[0]}</h2><p>${W[1]}</p><p style="margin-top:12px;color:var(--mut)">${L('所有人亮出派系牌。出局的人也跟着自己的派系赢；被转化的人算邪教。','Everyone reveals their faction. Eliminated players win with their team, and converts count as the Cult.')}</p></main><div class="stack"><button class="btn pri" data-do="again">${L('再来一局','Play again')}</button><button class="btn" data-do="undo">${L('点错了，返回','Undo')}</button></div></div>`;}
function draw(top){$('#app').innerHTML=scr==='game'&&S?game():home();document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=L('险恶疑航 · 规则助手','Feed the Kraken · Rules helper');if(top){scrollTo(0,0);const t=$('#tt');if(t)t.focus({preventScroll:true});}}

// ---- 规则 ----
const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,pl=k=>{const o=S;if(!S)S={n:setup.n,map:setup.map,ch:true,ab:setup.n};const n=S.n,r=ul((Array.isArray(k)?k:DO[k]).map(p=>fill(T(p),vars())));S=o;return r;};
function secs(){const n=scr==='game'&&S?S.n:setup.n,h=t=>`<h3>${t}</h3>`,sect=(o,ks)=>ks.map(k=>h(T(o[k]))+pl(k)).join('');
 return [
 ['conf',L('人数配置','Player counts'),`<div class="tw"><table><tr><th>${L('人数','Players')}</th>${['sailor','pirate','leader','cultist'].map(k=>`<th>${k==='leader'?L('首领','Leader'):T(F[k])}</th>`).join('')}<th>${L('哗变','Mutiny')}</th><th>${L('歇班','Off')}</th></tr>${Object.keys(CREW).map(i=>`<tr class="${+i===n?'me':''}"><td>${i}</td>${CREW[i].map(x=>`<td>${x}</td>`).join('')}<td>${NEED(+i)}</td><td>${OFF(+i).length}</td></tr>`).join('')}</table></div><p>${L('5 人局是 3 水手 1 海盗，或 2 水手 2 海盗，谁都不知道是哪种。歇班：1 是领航员，2 加上副官，3 再加上船长。','With 5 players it is 3 Sailors and 1 Pirate, or 2 and 2, and nobody knows which. Off duty: 1 is the navigator, 2 adds the lieutenant, 3 adds the captain.')}</p>`],
 ['wins',L('怎样算赢','How to win'),ul([L('水手：船抵达东边的蓝色终点。','Sailors: the ship reaches Bluewater Bay in the east.'),L('海盗：船抵达西边的红色终点。','Pirates: the ship reaches Crimson Cove in the west.'),L('邪教：船抵达北边的海怪，或邪教首领被选去祭祀海怪。','Cult: the ship reaches the Kraken in the north, or the Cult Leader is fed to the Kraken.'),L('出局的人跟着自己的派系赢。','Eliminated players win with their team.')])],
 ['setup',L('开局准备','Setup'),h(L('版图和牌','Board and cards'))+pl('board')+h(L('派系牌','Factions'))+pl(n===5?'deal5':'deal')+h(L('海盗互认','Pirates meet'))+ul(SCRIPT.night.map(s=>L(s[0],s[1])))+h(L('角色牌和船长','Characters and captain'))+pl('chars')],
 ['round',L('每轮流程','Round overview'),ul([L('指派领航团队：船长选副官和领航员。','Team: the captain appoints a lieutenant and a navigator.'),L('要求效忠：枪数够就换船长，回到上一步；不够就领航。','Loyalty: enough guns means a new captain and back to the start; otherwise sail.'),L('领航：选牌，移动船，做地图行动，再做牌上图标。','Navigation: choose a card, move, map action, card symbol.'),L('歇班：发标志，开始下一轮。','Off duty: hand out signs, then the next round.')])+h(L('指派领航团队','Appointing the team'))+pl('team')],
 ['mutiny',L('哗变','Mutiny'),`<p>${L(`${n} 人局：${NEED(n)} 把枪或更多就成功。`,`${n} players: ${NEED(n)} guns or more succeed.`)}</p>`+pl('loyal')+h(L('成功之后','If it succeeds'))+pl('mutiny')+h(L('失败之后','If it fails'))+ul([L('打出的枪各自收回，进入领航。','Everyone takes their guns back and navigation begins.')])],
 ['nav',L('领航和跳船','Navigation and jumping'),pl('draw')+pl('pick')+h(L('跳船','Jumping overboard'))+pl('jump')],
 ['syms',L('领航牌图标','Navigation card symbols'),`<div class="ico">${Object.keys(BRIEF).map(k=>`<div>${img(k)}<p><b>${T(SYM[k])}</b><br>${T(BRIEF[k])}</p></div>`).join('')}</div>${h(L('各有几张','How many of each'))}<div class="tw"><table><tr><th>${L('牌','Card')}</th><th>${L('方向','Direction')}</th><th>${T(MAPN.quick)}</th><th>${T(MAPN.long)}</th></tr>${Object.keys(DIR).map(d=>{const a=CARDS.filter(c=>c[0]===d),n=i=>a.reduce((x,c)=>x+c[2][i],0);return a.map(c=>`<tr><td>${T(SYM[c[1]])}</td><td>${T(DIR[d])}</td><td>${c[2][0]}</td><td>${c[2][1]}</td></tr>`).join('')+`<tr class="sum ${d}"><td>${{b:L('蓝色合计','Blue total'),r:L('红色合计','Red total'),y:L('黄色合计','Yellow total')}[d]}</td><td></td><td>${n(0)}</td><td>${n(1)}</td></tr>`;}).join('')}<tr class="sum"><td>${L('全部','All cards')}</td><td></td><td>19</td><td>23</td></tr></table></div>${h(L('详细做法','Full steps'))}`+sect(SYM,['drunk','disarm','armed','mermaid','scope','ritual'])],
 ['acts',L('地图行动','Map actions'),sect(ACT,Object.keys(ACT))+`<p>${L('鞭刑和割舌只在长航程出现。','Flogging and Off with the Tongue appear only on the Long Journey.')}</p>`+h(L('补给线（长航程）','Supply line (Long Journey)'))+`<p>${L('船越过虚线时，不足 3 把枪的人补到 3 把。','When the ship crosses the dashed line, everyone below 3 guns refills to 3.')}</p>`],
 ['rits',L('邪教仪式','Cult rituals'),`<p>${L('共 5 张：皈依邪教 3 张，秘密发枪 1 张，邪教搜索船舱 1 张。','Five cards: 3 Conversion to Cult, 1 Guns Stash, 1 Cult Cabin Search.')}</p>`+Object.keys(RIT).map(k=>h(T(RIT[k]))+pl(k)+ul(SCRIPT[k].map(s=>L(s[0],s[1])))).join('')],
 ['offs',L('歇班','Off duty'),pl([DO.off[0],n>8?off9:off5,DO.off[2],DO.off[3]])+`<p>${L('只有领航完成才重新发标志，哗变成功不会动标志。','Signs move only after a completed navigation, never after a mutiny.')}</p>`],
 ['chars',L('角色牌（22 张）','Character cards (22)'),`<p>${L('每张通常只能用一次，用时翻开念出能力。中文名是本助手的翻译，以实体牌为准。','Usually one use each: reveal the card and read it out. The printed card always wins.')}</p><p>${T(SMALL)}</p>`+Object.keys(WHEN).map(w=>h(T(WHEN[w]))+CH.filter(c=>c[2]===w).map(chRow).join('')).join('')],
 ['faq',L('常见问题','FAQ'),FAQ.map(f=>`<p><b>${T(f[0])}</b><br>${T(f[1])}</p>`).join('')]];}
const strip=s=>s.replace(/<[^>]+>/g,' ');
function found(){const k=q.trim().toLowerCase().split(/\s+/),hit=s=>k.every(x=>strip(s).toLowerCase().includes(x)),o=[];
 for(const [,t,h] of secs()){const d=document.createElement('div');d.innerHTML=h;const r=[];let sub='';d.querySelectorAll('h3,li,p,tr').forEach(e=>{if(e.tagName==='H3'){sub=e.textContent;return;}const x=e.tagName==='TR'?[...e.children].map(c=>c.textContent).join(' ').trim():e.innerHTML;if(hit(x)||(sub&&hit(sub)))r.push(`<p>${sub?`<span style="color:var(--brass)">${sub}</span><br>`:''}${x}</p>`);});
  if(hit(t)&&!r.length)r.push(h);if(r.length)o.push(`<details open><summary>${t}</summary><div class="in">${r.join('')}</div></details>`);}
 return o.join('')||`<p style="padding:20px 0">${L('没有找到。换个词试试，例如“平手”“歇班”“跳船”。','Nothing found. Try another word, such as “tie”, “off duty” or “jump”.')}</p>`;}
const src=()=>`<p class="src">${L('依据：官方说明书 1.0、','Based on: official Rulebook 1.0; ')}<a href="https://www.bilibili.com/video/BV1qnkLBVEHz/" target="_blank" rel="noopener">${L('桌游鼠王的规则视频','rules video (Chinese)')}</a>${L('、','; ')}<a href="https://rulespal.com/feed-the-kraken/faq" target="_blank" rel="noopener">${L('设计师答疑','designer rulings')}</a>${L('、','; ')}<a href="https://www.lautapeliopas.fi/wp-content/uploads/2024/10/Feed_the_Kraken_Character_Cards_EN-FI.pdf" target="_blank" rel="noopener">${L('角色牌文字','character card text')}</a>${L('。说明书没写到的，按设计师答疑。','. Designer rulings cover what the rulebook leaves open.')}</p>`;
function body(open){$('#rb').innerHTML=q.trim()?found():secs().map(([k,t,h])=>`<details id="r-${k}" ${k===open?'open':''}><summary>${t}</summary><div class="in">${h}</div></details>`).join('')+src();}
function panel(t,html,top=''){back=document.activeElement;rulesOpen=true;const e=$('#rules');e.setAttribute('aria-label',t);e.innerHTML=`<div class="hdr"><div class="w"><div class="top"><b style="font-size:20px">${t}</b><button class="ib" data-do="close">${L('关闭','Close')}</button></div>${top}</div></div><div class="w" id="rb">${html}</div>`;e.hidden=false;e.scrollTop=0;$('#app').inert=true;document.body.style.overflow='hidden';$('[data-do=close]').focus({preventScroll:true});if(!history.state?.r)history.pushState({r:1},'');}
function openRules(k){q='';panel(L('规则','Rules'),'',`<input type="search" id="q" placeholder="${L('搜索：平手、醉酒、跳船…','Search: tie, drunk, jump…')}" aria-label="${L('搜索规则','Search rules')}">`);body(k);$('#q').oninput=x=>{q=x.target.value;body(k);};const e=$('#rules'),d=k&&$('#r-'+k);e.scrollTop=d?d.offsetTop-e.querySelector('.hdr').offsetHeight:0;}
function shut(){rulesOpen=false;$('#rules').hidden=true;$('#app').inert=false;document.body.style.overflow='';if(back&&back.isConnected)back.focus({preventScroll:true});}
addEventListener('popstate',()=>{if(rulesOpen)shut();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&rulesOpen)history.back();});

const DOS={
 lang(){stop();lang=lang==='zh'?'en':'zh';put('lang',lang);draw();},
 voice(){voice=!voice;put('voice',voice);if(!voice)stop();draw();if(voice)speak(L('语音已打开','Voice is on'));},
 home(){stop();scr='home';draw(true);},resume(){scr='game';draw(true);auto();},
 start(){if(S&&S.st!=='win'&&!confirm(L('正在进行的这局会被清掉，开始新局吗？','This clears the current game. Start a new one?')))return;DOS.again();},
 again(){const o=S&&S.st==='win'?{n:S.n,map:S.map,ch:S.ch}:setup;H=[];S={...o,ab:o.n,rd:0,st:'board',rit:{convert:0,stash:0,csearch:0},em:0};scr='game';save();draw(true);awake();},
 undo,close(){history.back();},
 async inst(){if(!bip)return howTo();const e=bip;bip=null;try{await e.prompt();if((await e.userChoice).outcome==='accepted'){put('inst',1);draw();}}catch(x){howTo();}},
 noinst(){put('inst',1);draw();}
};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.go){const [k,...a]=d.go.split(':');if(k==='team'&&S.st==='chars')go('team',{rd:1});else if(ACTS[k]&&(a.length||!STEPS[k]||k==='jump'))ACTS[k](...a);else go(k);}
 else if(d.do)DOS[d.do]();
 else if('rules' in d)openRules(d.rules);
 else if(d.say)speak(L('一，，二，，三，，亮枪！','One. Two. Three. Reveal!'));
 else if(d.play){if(play)stop(),mark();else run(d.play,0);}
 else if(d.n||d.map||d.ch){if(d.n){setup.n=+d.n;setup.map=+d.n<7?'quick':'long';}if(d.map)setup.map=d.map;if(d.ch)setup.ch=d.ch==='1';put('setup',setup);const y=scrollY;draw();scrollTo(0,y);const f=d.n?`[data-n="${d.n}"]`:d.map?`[data-map="${d.map}"]`:`[data-ch="${d.ch}"]`;$(f).focus({preventScroll:true});}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)awake();});
if(sy)sy.getVoices();
draw();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
