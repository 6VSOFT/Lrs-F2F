const VER='k15'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),mem=(k,d)=>{try{const v=localStorage.getItem('kraken-'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem('kraken-'+k,JSON.stringify(v));}catch(e){}};
let lang=mem('lang','zh'),voice=mem('voice',true),setup={n:8,map:'long',ch:true,tr:true,gun:false,...mem('setup',{})},rate=mem('rate','fast'),seats=mem('seats',[]),act=0,S=mem('game',null),H=mem('hist',[]),scr='home',rulesOpen=false,q='',tv=mem('tv',false),bell=mem('bell',true),games=mem('games',[]),tab='pl',play=null,pos=-1,back=null;
if(S&&!S.pos){S=null;H=[];} // 旧版存的对局没有船的位置，接不上
if(S)S={id:Date.now(),log:[],...S}; // 旧版存的对局没有记录，从现在开始记
const L=(zh,en)=>lang==='zh'?zh:en,T=p=>p?p[lang==='zh'?0:1]:'';
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>k in o?o[k]:m),join=a=>a.join(L('、',', '));
const img=(n,c='')=>`<img src="img/${n}.webp" alt="" ${c}>`;
const vars=()=>({k:OFF(S.n).length,tok:join(TOK[S.map].map(([a,c])=>`${T(ACT[a])} ×${c}`)),n:S.n,m:S.n-1,map:T(MAPN[S.map]),deck:T(S.map==='quick'?DO.deckQ:DO.deckL),off:join(OFF(S.n).map(k=>T(R[k]))),crew:crewText(S.n)});
const list=k=>`<ol class="do">${(Array.isArray(k)?k:DO[k]).map(p=>`<li>${fill(T(p),vars())}</li>`).join('')}</ol>`;
const crewText=n=>['sailor','pirate','leader','cultist'].map((k,i)=>CREW[n][i]?`${CREW[n][i]} ${L('张','')}${T(F[k])}`.replace('  ',' '):'').filter(Boolean).join(L('、',', '));
const btn=(t,go,c='',sm='',off=false)=>`<button class="btn ${c}" data-go="${go}" ${off?'disabled':''}>${t}${sm?`<small>${sm}</small>`:''}</button>`;
const opt=(im,t,go,c='')=>`<button class="btn ${c}" data-go="${go}">${im?img(im):''}<span>${t}</span></button>`;

// ---- 玩家状态：S.P 按座位顺时针排；cap、lieu、navi 是座位下标，offs 是歇班的下标 ----
const nm=i=>i==null||!S.P[i]?L('空缺','nobody'):S.P[i].n||L(`${i+1}号`,`No. ${i+1}`),isOff=i=>S.offs.includes(i);
const names=a=>join(a.map(nm)),alive=()=>S.P.map((_,i)=>i).filter(i=>!S.P[i].out);
// 谁能当副官、领航员：歇班的人只有凑不齐两人时才能选
const canTeam=()=>{const a=alive().filter(i=>i!==S.cap),b=a.filter(i=>!isOff(i));return b.length<2?a:b;};
const canCap=()=>alive().filter(i=>i!==S.cap&&!S.P[i].tongue);
// 醉酒：从船长顺时针数，面前领航牌最少的人，一样少选先遇到的
function nextCap(){const n=S.P.length,o=[];for(let k=1;k<n;k++){const i=(S.cap+k)%n;if(canCap().includes(i))o.push(i);}const m=Math.min(...o.map(i=>S.P[i].c));return o.length?o.find(i=>S.P[i].c===m):null;}
// 名字下面的状态图标：船舵（船长）、军衔条纹（副官）、指南针（领航员）、吊床（歇班）、加号（可选）；文字留给读屏软件
const PI={cap:'<circle cx="12" cy="12" r="6.8"/><circle cx="12" cy="12" r="2.2"/><path d="M14.2 12.0L22.5 12.0M13.6 13.6L19.4 19.4M12.0 14.2L12.0 22.5M10.4 13.6L4.6 19.4M9.8 12.0L1.5 12.0M10.4 10.4L4.6 4.6M12.0 9.8L12.0 1.5M13.6 10.4L19.4 4.6"/>',off:'<path d="M3 4v16M21 4v16M3 7c3.500 10 14.500 10 18 0M3 7c4.500 4.500 13.500 4.500 18 0M8 10v3.500M12 10.500v4M16 10v3.500"/>',lieu:'<path d="M4 9.5l8-5.500 8 5.500M4 14.500L12 9l8 5.500M4 19.500L12 14l8 5.500"/>',navi:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M16 8l-2.500 5.500L8 16l2.500-5.500z"/>',ok:'<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>'};
const pic1=(k,w)=>`<small class="pi ${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${PI[k]}</svg><span class="sr">${w}</span></small>`,st1=(t,on)=>t===L('船长','Captain')?pic1('cap',t):t===L('歇班','Off duty')?pic1('off',t):t===T(R.lieu)?pic1('lieu',t):t===T(R.navi)?pic1('navi',t):!t&&on?pic1('ok',L('可选','Available')):t?`<small>${t}</small>`:'';
// 一格一人；f(i) 返回 [样式, 小字, 能不能点]
const grid=f=>`<div class="pl">${S.P.map((x,i)=>{const [c,t,on]=f(i);return `<button class="${x.out?'out':c}" data-p="${i}" ${on?`aria-pressed="${c==='sel'}"`:'disabled'}>${nm(i)}${x.out?`<small>${L('出局','Out')}</small>`:st1(t,on)}</button>`;}).join('')}</div>`;
const OFFT=()=>L('歇班','Off duty'),tag=i=>i===S.cap?L('船长','Captain'):S.P[i].tongue?L('被割舌','No tongue'):isOff(i)?L('歇班','Off duty'):'';
const pickOne=(sel,ok,say,no)=>grid(i=>i===sel?['sel',say]:ok.includes(i)?['',tag(i),1]:['no',no&&no(i)||tag(i)||L('不能选','Not allowed')]).replace(/class="sel" data-p="(\d+)" disabled/,'class="sel" data-p="$1" aria-pressed="true"');
const who=()=>S.P?`<p class="who">${[['capt',S.cap],['lieu',S.lieu],['navi',S.navi]].map(([k,i])=>`<span>${T(R[k])} <b>${nm(i)}</b></span>`).join('')}</p>`:'';
const unsafe=()=>S.P?alive().filter(i=>S.P[i].safe):[];
const OP={},fold=(t,h,id='')=>`<details class="fold" ${id?`data-op="${id}"`:''} ${OP[id]?'open':''}><summary>${t}</summary><div class="in">${h}</div></details>`,
 // 图标说明：选团队时放在规则提醒里
 lgd=()=>`<div class="icl">${[['ok',L('可选','Available')],['cap',T(R.capt)],['lieu',T(R.lieu)],['navi',T(R.navi)],['off',L('歇班','Off duty')]].map(([k,t])=>`<span><i class="pi ${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${PI[k]}</svg></i>${t}</span>`).join('')}</div>`,tip=k=>S.P?fold(L('规则提醒','Rules reminder'),(k==='team'?lgd():'')+list(k)):list(k);

// ---- 航海图 ----
const SZ=27,HH=SZ*Math.sqrt(3)/2;
const MK={search:[['',5,-2,'a6.5 6.5 0 1 1 -13 0a6.5 6.5 0 1 1 13 0'],['w',3.5,3,'l6 6']],
 flog:[['w',-10,10,'l8-8'],['',-2,2,'c1-6 -3-7 1-12'],['',-2,2,'c4-5 3-8 9-10'],['',-2,2,'c5-2 7 2 12-1']],
 tongue:[['f',10,-11,'l-3 7l-9 9l-3.5-3.5l9-9z'],['w',-8,-1,'l8 8'],['w',-5,4,'l-5 6']],
 feed:[['',-7,8,'c1-7-5-8-3-13c1.5-3 5.5-1 4 1.5'],['',0,8,'c1-8-4-10-1-16c2.5-4 8-1 5 2.5'],['',7,8,'c0-5 4-6 4-10c0-3-4-3-4 0'],['',-11,11,'c2-2 4-2 5.5 0c2 2 4 2 5.5 0c2-2 4-2 5.5 0c2 2 4 2 5.5 0']]};
const mark_=(k,x,y)=>MK[k].map(([c,a,b,d])=>`<path class="mk ${c}" d="M${(x+a).toFixed(1)} ${(y+b).toFixed(1)}${d}"/>`).join('');
function mapSvg(m,at,to,trail,pick){const g=GRID[m],top=Math.max(...g.map(x=>x[1])),W=Math.max(...g.map(x=>Math.abs(x[0]))),X=c=>(c+W)*SZ*1.5+SZ+2,Y=h=>(top-h+1)*HH+2;
 const an=a=>a*Math.PI/180,pt=(c,h,a,z=SZ)=>`${(X(c)+z*Math.cos(an(a))).toFixed(1)} ${(Y(h)+z*Math.sin(an(a))).toFixed(1)}`,hex=(c,h)=>[0,60,120,180,240,300].map(a=>pt(c,h,a,SZ-1.5)).join(' '),pic=(n,x,y,z)=>`<image href="img/${n}.webp" x="${x-z/2}" y="${y-z/2}" width="${z}" height="${z}"/>`;
 let o='';for(const [c,h,k] of g){const end={R:'pirate',B:'sailor',Y:'leader'}[k],nam=end?{R:L('红色终点','Crimson Cove'),B:L('蓝色终点','Bluewater Bay'),Y:L('海怪','The Kraken')}[k]:k?T(ACT[k]):L('普通格子','Plain space');
  o+=`<g ${pick?`data-cell="${c},${h}" role="button" tabindex="0" aria-label="${nam} ${c} ${h}"`:''}><polygon class="${end?'e'+k:south(m,[c,h])||m==='quick'?'so':'no'}" points="${hex(c,h)}"/>${k&&!end?mark_(k,X(c),Y(h)):end&&(k==='Y'||Math.abs(c)===2)?pic(end,X(c),Y(h),34):''}</g>`;}
 const ih=ISLE[m];o+=`<ellipse class="isl" cx="${X(0)}" cy="${Y(ih+1)}" rx="15" ry="6"/>`;
 let sup='';if(m==='long')for(const [c,h] of g)if(south(m,[c,h]))for(const [dc,dh,a,b] of [[0,2,240,300],[1,1,300,0],[-1,1,180,240]])if(cellAt(m,c+dc,h+dh)&&!south(m,[c+dc,h+dh]))sup+=`M${pt(c,h,a)}L${pt(c,h,b)}`;
 if(sup)o+=`<path class="sup" d="${sup}"/>`;
 if(trail&&trail.length)o+=`<polyline class="trl" points="${[...trail,at].map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`;
 if(to)o+=`<polygon class="to" points="${hex(...to)}"/><line class="go ${S.c[0]}" x1="${X(at[0])}" y1="${Y(at[1])}" x2="${X(to[0])}" y2="${Y(to[1])}"/>`;
 const x=X(at[0]),y=Y(at[1]);o+=`<g class="shp"><circle cx="${x}" cy="${y}" r="13"/><path d="M${x-8} ${y+3}h16l-3 5h-10zM${x} ${y-9}v11h-7zM${x+1.5} ${y-7}v9h6z"/></g>`;
 return `<svg class="map" viewBox="0 0 ${W*2*SZ*1.5+2*SZ+4} ${(top+2)*HH+4}" role="group" aria-label="${L('航海图','Sea chart')}">${o}</svg>`;}
const KEY_=()=>`<p class="key"><span><i class="k1"></i>${L('船','Ship')}</span><span><i class="k2"></i>${L('要去的格子','Next space')}</span>${S.map==='long'?`<span><i class="k3"></i>${L('补给线','Supply line')}</span>`:''}</p>`;
const dest=()=>S.to||sailTo(S.map,S.pos,S.c[0]),crossed=()=>south(S.map,S.pos)&&!south(S.map,dest());

// ---- 每轮记录：S.log 一轮一条；只记桌上公开看得到的事 ----
function ent(f){const a=(S.log||[]).slice();if(!a.length||a[a.length-1].r!==S.rd)a.push({r:S.rd});const e=a[a.length-1];a[a.length-1]={...e,...f(e)};return{log:a};}
const crewNow=()=>S.P?{tm:[S.cap,S.lieu,S.navi]}:{};
const gOn=()=>!!(S&&S.P&&S.gun),sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
// 出枪最多的人：只有一个、又没被割舌时，直接当新船长
function topGun(){const a=alive().filter(i=>i!==S.cap&&!S.P[i].tongue),m=Math.max(0,...a.map(i=>(S.sh||{})[i]||0)),t=a.filter(i=>((S.sh||{})[i]||0)===m);return{m,t,nx:m&&t.length===1?t[0]:null};}

// ---- 流程：每一步返回画面内容；按钮写去向，改动状态的写在 ACTS ----
const STEPS={
 board:()=>({p:0,t:L('摆好版图和牌','Set up the board'),b:list('board'),n:btn(L('下一步','Next'),'deal','pri'),r:'setup'}),
 deal:()=>({p:0,t:L('发派系牌','Deal the factions'),b:`<div class="crew">${crewHTML(S.n)}</div>`+list(S.n===5?'deal5':'deal')+(S.n===11?note(L('11 人局开局就有 1 名邪教徒，他和首领互不认识。','With 11 players there is a Cultist from the start. They and the leader do not know each other.')):''),n:btn(L('下一步','Next'),'night','pri'),r:'setup'}),
 night:()=>({p:0,im:'pirate',t:L('海盗互认','Pirates meet'),b:script('night',list('night')),n:scrBtns('night',L('下一步','Next'),'chars'),r:'setup'}),
 chars:()=>({p:0,t:S.ch?L('发角色牌，定船长','Characters and first captain'):L('定第一任船长','Choose the first captain'),b:(S.ch&&S.n<7?note(T(SMALL)):'')+list(S.ch?'chars':'charsNo')+(S.P?`<h2 class="q">${L('谁是第一任船长？','Who is the first captain?')}</h2>`+pickOne(S.cap,S.P.map((_,i)=>i),L('船长','Captain')):''),n:btn(S.P&&S.cap==null?L('先选第一任船长','Choose the first captain'):L('开始第 1 轮','Start round 1'),'team','pri','',S.P&&S.cap==null),r:'chars'}),
 team:()=>{const ok=S.P?canTeam():[],need=Math.min(2,ok.length),got=S.P?(S.lieu!=null)+(S.navi!=null):0;return{p:1,im:'log',t:L('指派领航团队','Appoint the team'),say:S.P?L(`${nm(S.cap)}船长，请指派副官和领航员。`,`Captain ${nm(S.cap)}, appoint a lieutenant and a navigator.`):L('船长，请指派副官和领航员。','Captain, appoint a lieutenant and a navigator.'),b:(S.P?`<p class="hint">${got<need?S.lieu==null?L('先点副官，再点领航员。','Tap the lieutenant, then the navigator.'):L('再点领航员。','Now tap the navigator.'):L('点一下已选的人可以取消。','Tap a chosen player to undo.')}</p>`+grid(i=>i===S.cap?['cap',tag(i)]:i===S.lieu?['sel',T(R.lieu),1]:i===S.navi?['sel',T(R.navi),1]:ok.includes(i)?['',isOff(i)?OFFT():tag(i),got<2]:['no',isOff(i)?OFFT():tag(i)])+tip('team'):list('team'))+few()+use('pre'),n:btn(S.P&&got<need?S.lieu==null?L('先选副官','Choose the lieutenant'):L('再选领航员','Choose the navigator'):L('选好了','Team chosen'),'loyal','pri','',S.P&&got<need),r:'round'};},
 loyal:()=>({p:2,im:'mutiny',t:L('要求效忠','Question of loyalty'),say:L('不满意船长的决定，就让枪说话！','If you are not satisfied with the captain’s decision, let your guns speak!'),b:(gOn()?`<p class="big"><b>${sum(S.sh)}</b><span>${L(`把枪，满 ${NEED(S.n)} 把就哗变`,`guns; ${NEED(S.n)} make a mutiny`)}</span></p>`:`<p class="big"><b>${NEED(S.n)}</b><span>${L('把枪或更多<br>哗变成功','guns or more:<br>the mutiny succeeds')}</span></p>`+who())+`<button class="btn cta" data-say="1">${L('都藏好了，数一二三','All fists ready: count to three')}</button>`+(gOn()?`<p class="hint">${L('亮枪后，点名字记他出了几把。','After the reveal, tap a name to count their guns.')}</p>`+grid(i=>{const g=S.P[i].g,x=(S.sh||{})[i]||0;return i===S.cap?['cap',L('船长','Captain')]:[x?'sel':g?'':'no',L(`出 ${x}，有 ${g}`,`${x} of ${g}`),g>0];}):'')+fold(L('怎么出枪','How to show guns'),list('loyal'))+use('post')+use('guns'),n:btn(L(`不到 ${NEED(S.n)} 把`,`Fewer than ${NEED(S.n)}`),'fail',gOn()&&sum(S.sh)<NEED(S.n)?'pri':'',L('枪收回，去领航','Guns back, set sail'))+btn(L(`${NEED(S.n)} 把或更多`,`${NEED(S.n)} or more`),'mutiny',gOn()&&sum(S.sh)>=NEED(S.n)?'pri':'',L('哗变成功，换船长','Mutiny: new captain')),r:'mutiny'}),
 mutiny:()=>({p:2,im:'capt',t:L('换新船长','A new captain'),b:(gOn()?note(topGun().nx!=null?L(`${nm(topGun().nx)}出枪最多（${topGun().m} 把），当新船长。打出的枪会自动扣掉。`,`${nm(topGun().nx)} showed the most guns (${topGun().m}) and becomes captain. Shown guns are removed automatically.`):L('有人平手，按下面的平手流程选。打出的枪会自动扣掉。','There is a tie. Follow the tie steps below. Shown guns are removed automatically.')):'')+(gOn()&&topGun().nx!=null?tip('mutiny'):list('mutiny'))+(S.P?`<h2 class="q">${L('谁当新船长？','Who is the new captain?')}</h2>`+pickOne(S.nx,canCap(),L('新船长','New captain')):''),n:btn(S.P&&S.nx==null&&canCap().length>0?L('先选新船长','Choose the new captain'):L('新船长选团队','New captain appoints'),'newcap','pri','',S.P&&S.nx==null&&canCap().length>0),r:'mutiny'}),
 draw:()=>({p:3,im:'log',t:S.em?L('紧急领航','Emergency navigation'):L('船长和副官选牌','Captain and lieutenant choose'),say:L('领航开始，请保持安静。','Navigation begins. Silence, please.'),b:who()+list('draw')+(S.ab<3?note(L('在场不到 3 人，按常见问题里的“不到 3 人怎么领航”来做。','Fewer than 3 players are left. See “What if fewer than 3 players are left?” in the FAQ.')):'')+use('nav'),n:btn(L('日志交给领航员了','Logbook passed on'),'pick','pri'),r:'nav'}),
 pick:()=>({p:3,im:'log',t:L('领航员选牌','Navigator chooses'),say:L('领航员，请从日志中选择一张。','Navigator, choose one card from the logbook.'),b:who()+list('pick'),n:btn(L('选好了','Card chosen'),'card','pri')+btn(L('领航员跳船','Navigator jumps'),'jump'),r:'nav'}),
 jump:()=>({p:3,im:'feed',t:L('领航员跳船','Navigator overboard'),b:list('jump')+(S.P?`<h2 class="q">${L('谁当紧急领航员？','Who is the emergency navigator?')}</h2>`+pickOne(S.navi,canJump(),L('领航员','Navigator')):''),n:btn(S.P&&S.navi==null&&canJump().length>0?L('先选紧急领航员','Choose the navigator'):L('重新领航','Navigate again'),'draw','pri','',S.P&&S.navi==null&&canJump().length>0),r:'nav'}),
 card:()=>({p:3,im:'log',t:L('翻开了哪张领航牌？','Which card was revealed?'),b:`<div class="cg">${Object.keys(DIR).map(d=>{const [a,b]=T(DIR[d]).split(' · ');return `<section class="${d}"><h3><span>${a}</span><span>${b}</span></h3><div class="cr">${CARDS.filter(c=>c[0]===d&&c[2][S.map==='quick'?0:1]).map(c=>`<button data-go="card:${d}:${c[1]}">${img(c[1])}${T(SYM[c[1]])}</button>`).join('')}</div></section>`;}).join('')}</div>`+note((S.P?L(`牌正面朝上放在船长${nm(S.cap)}面前，不会洗回牌堆。`,`Keep the card face up in front of captain ${nm(S.cap)}. It is never reshuffled.`):L('牌正面朝上放在船长面前，不会洗回牌堆。','Keep the card face up in front of the captain. It is never reshuffled.'))+L('现在可以说话了，说真话、说假话都行。',' Everyone may talk again, and may lie.')),r:'syms'}),
 move:()=>{const to=dest(),k=(cellAt(S.map,...to)||[])[2],end={R:'pirate',B:'sailor',Y:'leader'}[k],box=(im,t,u)=>`<div class="res">${img(im)}<div><b>${t}</b>${u?`<br>${u}`:''}</div></div>`;
  return{p:3,t:{b:L('船向东','East'),r:L('船向西','West'),y:L('船向北','North')}[S.c[0]],hid:1,say:{b:L('船向东，沿蓝色箭头移动。','The ship sails east, along the blue arrow.'),r:L('船向西，沿红色箭头移动。','The ship sails west, along the red arrow.'),y:L('船向北，沿黄色箭头移动。','The ship sails north, along the yellow arrow.')}[S.c[0]],
   b:mapSvg(S.map,S.pos,to,S.trail,1)+KEY_()+(crossed()?box('stash',L('越过补给线','Supply line crossed'),L('不足 3 把枪的人补到 3 把。','Everyone with fewer than 3 guns refills to 3.')):'')+(end?box(end,{R:L('到达红色终点','Crimson Cove reached'),B:L('到达蓝色终点','Bluewater Bay reached'),Y:L('到达海怪','The Kraken reached')}[k],''):k?box(k,T(ACT[k]),L('船停在行动格，下一步执行。','The ship stops on an action space. Resolve it next.')):crossed()?'':note(L('普通格子，没有地图行动。','Plain space, no map action.')))+(S.c[0]==='y'?use('yel'):'')+`<p class="hint">${L('和实体版图不一样？直接点图上正确的格子。','Different from your board? Tap the right space on the chart.')}</p>`,
   n:btn(end?L('船到终点，游戏结束','The game is over'):L('船已移动，继续','Ship moved, go on'),'sail','pri'),r:'map'};},
 act:()=>({p:3,im:S.a,t:T(ACT[S.a]),b:list(S.a)+(S.P?`<h2 class="q">${L('船长选了谁？','Who did the captain choose?')}</h2>`+pickOne(S.tg,canAct(),L('选中','Chosen')):''),n:S.a==='feed'?btn(noTg()?L('先选一个人','Choose a player'):L('不是首领，继续','Not the leader, go on'),'fed','pri','',noTg())+btn(L('他是邪教首领','It was the Cult Leader'),'win:fed'):btn(noTg()?L('先选一个人','Choose a player'):L('做完了，执行领航牌图标','Done, resolve the card symbol'),'did','pri','',noTg()),r:'acts'}),
 sym:()=>{const k=S.c[1];if(k==='drunk'&&S.P){const x=S.nx;return{p:3,im:k,t:T(SYM[k]),say:x==null?'':L(`新船长是 ${nm(x)}。`,`The new captain is ${nm(x)}.`),b:grid(i=>i===S.cap?['no',L('下台','Steps down')]:i===x?['sel',L(`新船长 · ${S.P[i].c} 张`,`Captain · ${S.P[i].c}`),1]:canCap().includes(i)?['',L(`${S.P[i].c} 张`,`${S.P[i].c} cards`),1]:['no',tag(i)])+note(x==null?L('没有人能接任，船长不变。','Nobody can take over. The captain stays.'):L(`从${nm(S.cap)}顺时针数，面前领航牌最少的是${nm(nextCap())}（${S.P[nextCap()].c} 张）。算错了可以点别人。`,`Clockwise from ${nm(S.cap)}, ${nm(nextCap())} is the first with the fewest cards (${S.P[nextCap()].c}). Tap someone else to correct it.`))+tip('drunk'),n:btn(L('交出日志，进入歇班','Pass the logbook, off duty'),'drunk','pri'),r:'syms'};}
  if(k!=='ritual')return{p:3,im:k,t:T(SYM[k]),b:(S.P&&/armed|disarm/.test(k)?`<p class="who"><span>${T(R.navi)} <b>${nm(S.navi)}</b></span></p>`:'')+(gOn()&&/armed|disarm/.test(k)&&S.navi!=null?note(L(`${nm(S.navi)}的枪：${S.P[S.navi].g} → ${gAfter()} 把，自动记好。`,`${nm(S.navi)}: ${S.P[S.navi].g} → ${gAfter()} guns, recorded automatically.`)):'')+list(k),n:btn(L('进入歇班','Go to off duty'),gOn()&&/armed|disarm/.test(k)?'symg':'off','pri'),r:'syms'};
  const left=Object.keys(RIT).filter(x=>S.rit[x]<RITN[x]);return{p:3,im:'ritual',t:T(SYM.ritual),b:left.length?list('ritual')+`<div class="opt">${left.map(x=>opt(x,`${T(RIT[x])}<br>${L('还剩','Left:')} ${RITN[x]-S.rit[x]}`,'rit:'+x,'y')).join('')}</div>`:list('ritualNone'),n:left.length?'':btn(L('进入歇班','Go to off duty'),'off','pri'),r:'rits'};},
 rit:()=>({p:3,im:S.x,t:T(RIT[S.x]),b:(S.x==='convert'&&unsafe().length?note(`<b>${L('不能被转化：','Cannot be converted: ')}</b>${names(unsafe())}${L('。他们不伸拳头。','. They keep their fists back.')}`):S.x==='csearch'?who():'')+script(S.x,list(S.x))+(S.x==='stash'&&gOn()&&play!=='stash'?`<h2 class="q">${L('谁拿到了枪？','Who received guns?')}</h2><p class="hint">${L(`点名字加 1 把，还剩 ${3-sum(S.st3)} 把没记。`,`Tap a name to add a gun. ${3-sum(S.st3)} left to record.`)}</p>`+grid(i=>{const x=(S.st3||{})[i]||0;return[x?'sel':'',x?`+${x}`:L(`有 ${S.P[i].g} 把`,`has ${S.P[i].g}`),1];}):''),n:scrBtns(S.x,L('进入歇班','Go to off duty'),S.x==='stash'&&gOn()?'stg':'off'),r:'rits'}),
 off:()=>{const l=DO.off.slice();l[1]=S.n>8?off9:off5;return{p:4,im:'rest',t:L('歇班','Off duty'),b:(S.P?note(`<b>${L('歇班标志发给：','Off-duty signs go to: ')}</b>${names(offNow())||L('没有人','nobody')}`):'')+list(l)+few(),n:btn(L(`开始第 ${S.rd+1} 轮`,`Start round ${S.rd+1}`),'next','pri'),r:'offs'};}
};
const gAfter=()=>Math.max(0,S.P[S.navi].g+(S.c[1]==='armed'?1:-1));
const note=t=>`<p class="note">${t}</p>`;
const canAct=()=>alive().filter(i=>i!==S.cap),canJump=()=>canAct().filter(i=>i!==S.lieu),noTg=()=>S.P&&S.tg==null&&canAct().length>0;
const offNow=()=>OFF(S.n).map(k=>({capt:S.nc,lieu:S.lieu,navi:S.navi})[k]).filter(i=>i!=null&&!S.P[i].out);
// 够不够人：船长之外还要两名不歇班的人
const few=()=>S.P?(S.st==='team'&&canTeam().some(isOff)?note(L('不歇班的人凑不齐副官和领航员，这一轮可以选歇班的人。','There are not enough other players, so off-duty players may be chosen this round.')):''):S.ab<=3||S.ab-1-OFF(S.n).length<2?note(L('不歇班的人不够选副官和领航员时，忽略歇班标志。','If there are not enough other players for both roles, ignore the off-duty signs.')):'';
const chRow=c=>`<p><b>${L(c[0],c[1])}</b>${lang==='zh'?` <span style="color:var(--mut)">${c[1]}</span>`:''}<br>${L(c[3],c[4])}</p>`;
function use(w){if(!S.ch)return '';const a=CH.filter(c=>c[2]===w);return `<details class="use"><summary>${L('可用角色牌：','Characters: ')}${T(WHEN[w])}${L('（','(')}${a.length}${L('）',')')}</summary><div class="in">${a.map(chRow).join('')}</div></details>`;}
const crewHTML=n=>['sailor','pirate','leader','cultist'].map((k,i)=>CREW[n][i]?`<div>${img(k)}<b>${n===5&&i<2?(i?L('1 或 2','1 or 2'):L('3 或 2','3 or 2')):CREW[n][i]}</b><span>${T(F[k])}</span></div>`:'').join('');
// 改一名玩家的状态，返回新的 P
const setP=(i,o)=>S.P&&i!=null?S.P.map((x,k)=>k===i?{...x,...o}:x):S.P,gone=P=>P?{P,ab:P.filter(x=>!x.out).length}:{ab:S.ab-1};
const ACTS={
 fail:()=>go('draw',{em:0,sh:{},...ent(crewNow)}),
 newcap:()=>{const n=S.nx==null?S.cap:S.nx,o=ent(e=>({mu:[...(e.mu||[]),S.P?[S.cap,n]:[]]}));go('team',S.P?{...o,cap:n,nx:null,lieu:null,navi:null,sh:{},...(S.gun?{P:S.P.map((x,i)=>({...x,g:x.g-((S.sh||{})[i]||0)}))}:{})}:o);},
 jump:()=>go('jump',{...ent(e=>({ju:[...(e.ju||[]),S.P?S.navi:-1]})),...gone(setP(S.navi,{out:1})),navi:null,em:1}),
 fed:()=>{const P=setP(S.tg,{out:1});go('sym',{...ent(()=>({a:S.a,tg:S.tg})),...gone(P),...symIn(P)});},
 did:()=>{const P=setP(S.tg,S.a==='tongue'?{tongue:1}:{safe:1});go('sym',{...ent(()=>({a:S.a,tg:S.tg})),P,...symIn(P)});},
 drunk:()=>go('off',{...ent(()=>({dr:S.nx})),cap:S.nx==null?S.cap:S.nx,nx:null}),
 symg:()=>go('off',{P:setP(S.navi,{g:gAfter()})}),
 stg:()=>go('off',{P:S.P.map((x,i)=>({...x,g:x.g+((S.st3||{})[i]||0)})),st3:{}}),
 next:()=>go('team',{rd:S.rd+1,em:0,to:null,...(S.P?{...ent(()=>({of:offNow()})),offs:offNow(),lieu:null,navi:null}:{})}),
 card:(c,k)=>go('move',{...ent(()=>({c:[c,k],...crewNow()})),c:[c,k],to:null,...(S.P?{nc:S.cap,P:setP(S.cap,{c:S.P[S.cap].c+1})}:{})}),
 sail:()=>{const to=dest(),x=crossed(),k=cellAt(S.map,...to)[2],P=gOn()&&x?S.P.map(p=>p.out?p:{...p,g:Math.max(p.g,3)}):S.P,o={...ent(()=>({x})),P,pos:to,trail:[...S.trail,S.pos],to:null},w={R:'pirate',B:'sailor',Y:'leader'}[k];if(w)go('win',{...o,w});else if(k)go('act',{...o,a:k,tg:null});else go('sym',{...o,...symIn(P)});},
 act:k=>go('act',{a:k,tg:null}),
 rit:k=>go('rit',{...ent(()=>({x3:k})),x:k,st3:{},rit:{...S.rit,[k]:S.rit[k]+1}}),
 win:k=>go('win',{...(k==='fed'?ent(()=>({a:S.a,tg:S.tg})):{}),w:k})
};
// 进入图标步骤时，醉酒先算好新船长
function symIn(P){if(!P||S.c[1]!=='drunk')return{nx:null};const o=S.P;S.P=P;const nx=nextCap();S.P=o;return{nx};}
// 点玩家：各步骤存到不同的位置
const PICK={chars:i=>S.cap=S.cap===i?null:i,mutiny:i=>S.nx=S.nx===i?null:i,jump:i=>S.navi=S.navi===i?null:i,act:i=>S.tg=S.tg===i?null:i,sym:i=>S.nx=i,
 loyal:i=>{const x=((S.sh||{})[i]||0)+1;S.sh={...S.sh,[i]:x>S.P[i].g?0:x};},rit:i=>{const o={...S.st3};o[i]=sum(o)<3?(o[i]||0)+1:0;S.st3=o;},
 team:i=>{if(S.lieu===i)S.lieu=null;else if(S.navi===i)S.navi=null;else if(S.lieu==null)S.lieu=i;else S.navi=i;}};
function keep(f,sel){const y=scrollY;f();draw();scrollTo(0,y);const e=$(sel);if(e)e.focus({preventScroll:true});}
function go(st,o={}){H.push(JSON.stringify(S));if(H.length>60)H.shift();S={...S,...o,st};if(st==='win')keepGame();stop();save();draw(true);auto();}
function save(){put('game',S);put('hist',H);}
function undo(){stop();if(H.length){if(S.st==='win'){games=games.filter(g=>g.id!==S.id);put('games',games);}S=JSON.parse(H.pop());save();draw(true);}else{scr='home';draw(true);}}

// ---- 语音 ----
const sy=window.speechSynthesis;let tk=0,tmr=0,wl=null;
function speak(t,done){const id=++tk;let ok=false;const fin=()=>{if(ok||id!==tk)return;ok=true;clearTimeout(tmr);done&&done();};
 clearTimeout(tmr);tmr=setTimeout(fin,sy&&voice?2500+t.length*(lang==='zh'?420:110):600); // 有的手机不报“念完了”，按字数兜底
 if(!sy||!voice)return;sy.cancel();const u=new SpeechSynthesisUtterance(t),vs=sy.getVoices(),p=lang==='zh'?/^(zh|cmn)/i:/^en/i;
 u.lang=lang==='zh'?'zh-CN':'en-US';const v=vs.find(v=>v.lang.replace('_','-')===u.lang)||vs.find(v=>p.test(v.lang)&&!/HK|yue/i.test(v.lang));if(v)u.voice=v;u.rate=.92;u.onend=fin;u.onerror=e=>{if(id===tk&&e.error!=='canceled'&&e.error!=='interrupted'){clearTimeout(tmr);tmr=setTimeout(fin,1500);}};sy.speak(u);}
function stop(){tk++;clearTimeout(tmr);clearInterval(cd);if(sy)sy.cancel();play=null;pos=-1;till=0;}
const RATE={fast:.7,std:1,slow:1.5},secsOf=(s,r=rate)=>r==='fast'&&s[3]||Math.round(s[2]*RATE[r]);let cd=0,till=0;
// 提示音：每句前“叮”一声，念完两声加震动（iPhone 网页不能震动）
let ac=null;
function ding(n=1){if(!bell)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.28;o.type='sine';o.frequency.value=i?1175:880;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.55);}}catch(e){}}
function say1(t,f){if(!bell)return speak(t,f);ding();const id=++tk;clearTimeout(tmr);tmr=setTimeout(()=>{if(id===tk)speak(t,f);},450);}
function run(k,i){const s=SCRIPT[k];clearInterval(cd);till=0;if(i>=s.length){play=null;pos=s.length;mark();ding(2);if(bell&&navigator.vibrate)navigator.vibrate([200,120,200]);return;}play=k;pos=i;mark();say1(L(s[i][0],s[i][1]),()=>{const id=tk,ms=(s[i][2]<1?s[i][2]:secsOf(s[i]))*1000;till=Date.now()+ms;tick();cd=setInterval(tick,250);tmr=setTimeout(()=>{if(id===tk&&play===k)run(k,i+1);},ms);});}
function tick(){const e=$('#cnt');if(e)e.textContent=till>Date.now()?Math.ceil((till-Date.now())/1000):'';}
// 口令换句时只更新这一屏，不滚动
function mark(){if(scr!=='game'||!$('#scr'))return;const f=document.activeElement?.dataset?.play!=null;keep(()=>{},f?'.bar [data-play]':'#none');tick();}
function script(k,how){const s=SCRIPT[k],i=Math.max(0,Math.min(pos,s.length-1)),done=pos>=s.length,on=play===k;
 return `<div id="scr"><p class="now" aria-live="off">${done?L('口令念完了。','The script is finished.'):L(s[i][0],s[i][1])}</p><div class="pg" aria-hidden="true">${s.map((_,x)=>`<i class="${x<pos||done?'ok':x===pos?'on':''}"></i>`).join('')}</div>${on?`<p class="cnt"><b id="cnt"></b><small>${s[i+1]?L('下一句：','Next: ')+L(s[i+1][0],s[i+1][1]):L('最后一句','Last line')}</small></p>`:how+fold(`${L('口令设置','Script settings')}<span class="st">${{fast:L('快','Fast'),std:L('标准','Normal'),slow:L('慢','Slow')}[rate]}${L('，提示音',', chime ')}${bell?L('开','on'):L('关','off')}</span>`,`<h2 class="lb">${L('口令快慢（最长的停顿）','Pace (longest pause)')}</h2><div class="seg" style="margin-bottom:16px">${[['fast',L('快','Fast')],['std',L('标准','Normal')],['slow',L('慢','Slow')]].map(([r,t])=>`<button data-rate="${r}" aria-pressed="${rate===r}">${t}<small>${Math.max(...s.map(x=>secsOf(x,r)))} ${L('秒','s')}</small></button>`).join('')}</div><h2 class="lb">${navigator.vibrate?L('每句前“叮”一声，念完震动','Chime before each line, vibrate at the end'):L('每句前“叮”一声','Chime before each line')}</h2><div class="seg" style="margin-bottom:16px">${[['1',L('开','On')],['0',L('关','Off')]].map(([v,t])=>`<button data-bell="${v}" aria-pressed="${bell===(v==='1')}">${t}</button>`).join('')}</div>`,'scr')+fold(L('全部口令','All lines'),`<ol class="scr">${s.map(x=>`<li>${L(x[0],x[1])}${x[2]>9?`<i>${L(`停 ${secsOf(x)} 秒`,`${secsOf(x)} s pause`)}</i>`:''}</li>`).join('')}</ol>`)+(sy?'':note(L('这个浏览器不能朗读，请由一人照着念。','This browser cannot speak. One player reads the lines aloud.')))}</div>`;}
// 底部按钮：没播先播，播着能停，播完往下走
const scrBtns=(k,t,to)=>play===k?`<button class="btn pri" data-play="${k}">${L('停止口令','Stop')}</button>`:pos>=SCRIPT[k].length?`<button class="btn" data-play="${k}">${L('再播一次','Play again')}</button>`+btn(t,to,'pri'):`<button class="btn pri" data-play="${k}">${L('播放口令','Play the script')}</button>`+btn(t,to);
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
const vic=()=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z${voice?'M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12':'M17 9l5 6M22 9l-5 6'}"/></svg>`;
// LOGO：点一下就取最新版并刷新；对局存在本机，刷新后回到原来的画面
const logo=()=>`<button class="logo" data-do="fresh" aria-label="${L('检查最新版本并刷新','Get the latest version and refresh')}" title="${L('检查最新版本并刷新','Get the latest version and refresh')}"><img src="img/logo.webp" alt="" width="40" height="40"></button>`;
let tst=null;
function toast(t){let e=$('#toast');if(!e){e=document.createElement('p');e.id='toast';e.setAttribute('role','status');document.body.append(e);}e.textContent=t;e.hidden=false;clearTimeout(tst);tst=setTimeout(()=>{e.hidden=true;},3500);}
let fresh=false;
async function refresh(){if(fresh)return;fresh=true;document.querySelectorAll('.logo').forEach(e=>e.classList.add('spin'));toast(L('正在检查最新版本…','Checking for the latest version…'));
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000),r=await fetch('sw.js?t='+Date.now(),{cache:'no-store',signal:c.signal});if(!r.ok)throw 0;const v=((await r.text()).match(/kraken-(k\d+)/)||[])[1];clearTimeout(t);if(!v)throw 0;
  const g=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
  if(g){await g.update();const w=g.installing||g.waiting;if(w&&w.state!=='activated')await new Promise(ok=>{const e=setTimeout(ok,15000);w.addEventListener('statechange',()=>{if(w.state==='activated'||w.state==='redundant'){clearTimeout(e);ok();}});});}
  stop();if(S)save();sessionStorage.setItem('kraken-fresh',JSON.stringify({scr,v:VER,n:v}));location.reload();
 }catch(e){fresh=false;document.querySelectorAll('.logo').forEach(e=>e.classList.remove('spin'));toast(L('连不上网，没有更新。这局还在，可以继续。','No connection, so nothing was updated. Your game is safe.'));}}
const tools=()=>`<button class="ib" data-do="lang" aria-label="${L('切换到英文','Switch to Chinese')}" lang="${L('en','zh')}">${L('EN','中文')}</button><button class="ib" data-do="voice" aria-pressed="${voice}" aria-label="${L('语音','Voice')}">${vic()}</button>`;
function home(){const {n}=setup,ms=MAPS(n);if(!ms.includes(setup.map))setup.map=ms[0];
 const on=S&&S.st!=='win',seg=(a,cur,k)=>`<div class="seg">${a.map(([v,t,off])=>`<button data-${k}="${v}" aria-pressed="${cur===v}" ${off?'disabled':''}>${t}</button>`).join('')}</div>`,got=seats.slice(0,n).filter(Boolean),ON=L('开','on'),OF=L('关','off'),YN=[['1',L('记录','Track')],['0',L('不记录','Do not track')]];
 return `<div class="hero"><div class="w"><div class="top"><a class="ib" href="../">${L('狼人杀','Werewolf')}</a>${logo()}<b></b>${tools()}</div>
 <div class="ttl"><h1>${L('险恶疑航','Feed the Kraken')}</h1><p>${L('主持流程和规则查询','Host guide and rules lookup')}</p></div>
 <main class="hm">${on?note(`<b>${L('有一局没打完：','Game in progress: ')}</b>${S.n} ${L('人','players')}，${S.rd?L(`第 ${S.rd} 轮`,`round ${S.rd}`):L('开局准备','setup')}`.replace('，',L('，',', '))):''}
 ${instBar()}<section class="sec"><h2 class="lb">${L('几个人玩','Players')}</h2>${seg([5,6,7,8,9,10,11].map(i=>[i,i]),n,'n')}
 <div class="crew">${crewHTML(n)}</div>
 <p class="facts"><span>${L('哗变','Mutiny')} <b>${NEED(n)} ${L('把枪','guns')}</b></span><span>${L('歇班','Off duty')} <b>${join(OFF(n).map(k=>T(R[k])))}</b></span></p></section>
 <section class="sec two"><div><h2 class="lb">${L('地图','Map')}</h2>${seg([['quick',L('快速','Quick')],['long',L('长航程','Long'),n<7]],setup.map,'map')}</div><div><h2 class="lb">${L('角色牌','Characters')}</h2>${seg([['1',L('使用','Use')],['0',L('不用','Skip')]],setup.ch?'1':'0','ch')}</div></section>
 <p class="hint" style="margin-top:-8px">${n<7?L('长航程要 7 人以上。','The Long Journey needs 7 or more players.'):L('第一次玩，建议用快速航程。','For a first game, use the Quick Journey.')}</p>
 ${setup.tr?`<button class="btn lft" data-do="seat" style="margin:0 0 12px">${got.length?`${L('座位：','Seats: ')}${join(got.slice(0,3))}${got.length>3?L(` 等 ${got.length} 人`,` and ${got.length-3} more`):''}`:L('点名字入座','Choose seats')}</button>`:''}
 ${fold(`${L('更多设置','More settings')}<span class="st">${L('记录玩家','Players')} ${setup.tr?ON:OF}${setup.tr?` · ${L('枪数','guns')} ${setup.gun?ON:OF}`:''} · ${L('大屏','big screen')} ${tv?ON:OF}</span>`,`<h2 class="lb">${L('记录玩家状态','Track the players')}</h2>${seg(YN,setup.tr?'1':'0','tr')}${setup.tr?`<h2 class="lb" style="margin-top:14px">${L('记录每人的枪数','Track guns')}</h2>${seg(YN,setup.gun?'1':'0','gun')}`:''}<button class="btn" data-do="tv" aria-pressed="${tv}" style="margin-top:14px">${tv?L('大屏模式：开','Big screen: on'):L('大屏模式：关','Big screen: off')}</button>`,'home')}
 <div class="two"><button class="btn" data-rules="one">${L('新手一页纸','One-page guide')}</button><button class="btn" data-rules="flow">${L('流程图','Flowchart')}</button><button class="btn" data-do="stats" style="grid-column:1/-1">${L('战绩','Results')}</button></div>
 <p class="src" style="padding-top:20px">${L('非官方辅助工具，游戏版权归原作者和出版社所有。','Unofficial aid. The game belongs to its designers and publisher.')}</p></main></div><div class="bar"><div class="w"><div class="row">${on?`<button class="btn pri" data-do="resume">${L('继续这局','Resume')}</button>`:''}<button class="btn ${on?'':'pri'}" data-do="start">${L('开始新局','New game')}</button><button class="btn" data-rules="">${L('查规则','Rules')}</button></div></div></div></div>`;}
// 入座：共用狼人杀的南马名单；手填过的名字也共用
function ownNames(){const rd=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};let a=rd(NMK);if(!Array.isArray(a)){const g=rd('lrs-werewolf-v2'),h=rd('lrs-history');a=[...(g&&Array.isArray(g.names)?g.names:[]),...(Array.isArray(h)?h:[]).flatMap(x=>x&&Array.isArray(x.names)?x.names:[])];}
 return [...new Set(a.map(x=>typeof x==='string'?cleanName(x):'').filter(x=>x&&!nmKnown(x)))].slice(0,60);}
function sit(v){const n=setup.n;seats[act]=v;for(let k=1;k<=n;k++){const i=(act+k)%n;if(!seats[i]){act=i;break;}}put('seats',seats);}
function seatHTML(){const n=setup.n,used=seats.slice(0,n),chips=a=>`<div class="chips">${a.map(x=>`<button data-nm="${x}" ${used.includes(x)&&!NMO.includes(x)?'disabled':''}>${x}</button>`).join('')}</div>`;
 return `<div class="w step"><div class="top"><button class="ib" data-do="home">${L('返回','Back')}</button><b id="tt" tabindex="-1">${L('按座位顺序点名字','Tap names in seat order')}<small>${L('顺时针，已选','Clockwise,')} ${used.filter(Boolean).length} / ${n}</small></b></div>
 <main><div class="pl" style="margin-top:12px">${Array.from({length:n},(_,i)=>`<button data-seat="${i}" class="${i===act?'sel':used[i]?'cap':'no'}" aria-pressed="${i===act}">${used[i]||L('空位','Empty')}<small>${L(`${i+1} 号`,`No. ${i+1}`)}</small></button>`).join('')}</div><p class="hint">${L('点已坐好的人可以清掉。空位会用号码代替。','Tap a seated player to clear the seat. Empty seats use their number.')}</p>
 <h2 class="lb">${L('南马群','Club')}</h2>${chips(NMG)}<h2 class="lb">${L('其他','Others')}</h2>${chips([...NMO,...ownNames()])}
 <form id="nf"><input maxlength="8" id="ni" aria-label="${L('手填名字','Type a name')}" placeholder="${L('手填名字','Type a name')}" enterkeyhint="done" autocomplete="off"><button class="btn">${L('入座','Add')}</button></form></main></div>
 <div class="bar"><div class="w"><div class="row"><button class="btn" data-do="clear">${L('清空','Clear')}</button><button class="btn pri" data-do="begin">${L('开始新局','New game')}</button></div></div></div>`;}
// “本局”面板：玩家、每轮记录、领航牌
function gameHTML(){const t=[...(S.P?[['pl',L('玩家','Players')]]:[]),['log',L('每轮记录','Rounds')],['cd',L('领航牌','Cards')]];if(!t.some(x=>x[0]===tab))tab=t[0][0];
 return `<div class="seg tabs">${t.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>`+(tab==='pl'?stateHTML():tab==='log'?logHTML(S):cardHTML())+`<button class="btn" data-do="tv" style="margin:16px 0 28px">${tv?L('退出大屏模式','Leave big screen'):L('大屏模式（平板横放）','Big screen (tablet, landscape)')}</button>`;}
const pill=c=>`<span class="pill ${c[0]}">${img(c[1])}${T(DIR[c[0]]).split(' · ')[0]} · ${T(SYM[c[1]])}</span>`;
// 选团队页的每轮概览：已经走完的轮次，第 1 轮在第一格
function roundsHTML(){const a=(S.log||[]).filter(e=>e.r<S.rd);return a.length?`<section class="ov"><h3>${L('每轮概览','Rounds so far')}</h3>${S.P?resHTML(a):''}<div class="ovg">${logHTML({log:a})}</div></section>`:'';}
// 那一轮领航后歇班的人：上一轮以现在桌上的标志为准（可能手动改过）；旧存档没记的按人数表推
const offOf=e=>!S||!S.P?null:e.r===S.rd-1?S.offs:e.of||(e.r<S.rd&&e.tm?OFF(S.n).map(k=>e.tm[{capt:0,lieu:1,navi:2}[k]]):null);
// 船长履历：每位船长面前留着的领航牌，按张数从多到少
function resHTML(a){const m=new Map();a.forEach(e=>{if(e.c&&e.tm)m.set(e.tm[0],[...(m.get(e.tm[0])||[]),e]);});const o=[...m].sort((x,y)=>y[1].length-x[1].length||x[0]-y[0]);return o.length?`<section class="rs"><h4>${L('船长履历','Captains’ résumés')}</h4>${o.map(([i,k])=>`<div><p><b>${nm(i)}</b><small>${L(`${k.length} 张`,`${k.length} ${k.length===1?'card':'cards'}`)}${S.P[i].out?L('，出局',', out'):''}</small></p><p>${k.map(e=>pill(e.c)).join('')}</p></div>`).join('')}</section>`:'';}
function logHTML(g){const a=g.log||[],n=nm;if(!a.length)return `<p class="hint" style="padding:14px 0">${L('第 1 轮开始后，这里会自动记下每一轮。','Each round is recorded here once round 1 begins.')}</p>`;
 return a.map(e=>{const l=[];(e.mu||[]).forEach(m=>l.push([L('哗变成功','Mutiny'),m.length?`${n(m[0])} → ${n(m[1])}`:L('换了船长','New captain')]));(e.ju||[]).forEach(i=>l.push([L('跳船','Jumped'),i<0?L('领航员','Navigator'):n(i)]));if(e.x)l.push([L('补给线','Supply line'),L('越过，补枪','Crossed, guns refilled')]);if(e.a)l.push([T(ACT[e.a]),e.tg==null?L('已执行','Done'):n(e.tg)]);if(e.dr!=null)l.push([L('新船长','New captain'),n(e.dr)]);if(e.x3)l.push([L('邪教仪式','Ritual'),T(RIT[e.x3])]);const of=offOf(e);if(of)l.push([`<i class="pi off"><svg viewBox="0 0 24 24" aria-hidden="true">${PI.off}</svg></i>${L('领航后歇班','Off duty after')}`,names(of)||L('无','none')]);
  return `<section class="lg"><h3>${L(`第 ${e.r} 轮`,`Round ${e.r}`)}${e.c?pill(e.c):''}</h3>${e.tm?`<p class="tm">${[['capt',0],['lieu',1],['navi',2]].map(([k,i])=>`<span>${T(R[k])}<b>${n(e.tm[i])}</b></span>`).join('')}</p>`:''}${l.length?`<dl>${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}</section>`;}).join('');}
const seen=()=>(S.log||[]).filter(e=>e.c).map(e=>e.c),TOT=(c,k)=>CARDS.filter(x=>x[0]===c&&(!k||x[1]===k)).reduce((a,x)=>a+x[2][S.map==='quick'?0:1],0);
function cardHTML(){const a=seen();return `<p class="hint" style="padding-top:14px">${L(`已翻开 ${a.length} 张，全副 ${CARDS.reduce((t,x)=>t+x[2][S.map==='quick'?0:1],0)} 张。背面朝上弃掉的牌没人公开，所以这里不等于“还剩几张”。`,`${a.length} revealed. Face-down discards are secret, so this does not show how many are left.`)}</p>`+Object.keys(DIR).map(c=>{const n=a.filter(x=>x[0]===c).length,t=TOT(c);return `<section class="ct ${c}"><h3>${T(DIR[c]).replace(' · ',L('，',', '))}<span><b>${n}</b> / ${t}</span></h3><div class="mt"><i style="width:${n/t*100}%"></i></div><p>${CARDS.filter(x=>x[0]===c&&TOT(c,x[1])).map(x=>`<span>${img(x[1])}${T(SYM[x[1]])} <b>${a.filter(y=>y[0]===c&&y[1]===x[1]).length}</b>/${TOT(c,x[1])}</span>`).join('')}</p></section>`;}).join('');}
// 大屏：左边航海图和本轮团队，右边照常操作
function asideHTML(){const mv=S.st==='move',a=seen();return `<aside><div>${mapSvg(S.map,S.pos,mv?dest():null,S.trail,mv)}</div>${S.P?`<div class="tw3">${[['capt',S.cap],['lieu',S.lieu],['navi',S.navi]].map(([k,i])=>`<p><span>${T(R[k])}</span><b>${i==null?'—':nm(i)}</b></p>`).join('')}</div>`:''}<p class="ln2">${S.P?`<span>${L('歇班','Off duty')} <b>${names(S.offs)||L('无','none')}</b></span>`:''}<span>${L('已翻开','Revealed')} ${Object.keys(DIR).map(c=>`<b class="${c}">${T(DIR[c]).split(' · ')[0]} ${a.filter(x=>x[0]===c).length}</b>`).join(' ')}</span></p></aside>`;}

// ---- 战绩：每局结束自动存，只在本机 ----
function keepGame(){const g={id:S.id,d:Date.now(),n:S.n,map:S.map,w:S.w,rd:S.rd,pos:S.pos,trail:S.trail,nm:S.P?S.P.map((_,i)=>nm(i)):[],real:S.P?S.P.map(x=>x.n?1:0):[],fa:{}};games=[g,...games.filter(x=>x.id!==g.id)].slice(0,100);put('games',games);}
const wk=g=>g.w==='fed'?'leader':g.w,WN=()=>({sailor:L('水手','Sailors'),pirate:L('海盗','Pirates'),leader:L('邪教','Cult')}),day=d=>{const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;};
const meta=g=>[L(`${g.n} 人`,`${g.n} players`),T(MAPN[g.map]),L(`${g.rd} 轮`,`${g.rd} rounds`)].join(' · ');
function statsHTML(){if(!games.length)return `<p class="hint" style="padding-top:14px">${L('打完一局会自动记在这里，只存在这部手机。','Finished games appear here. They stay on this device.')}</p>`;const W=WN(),KS=Object.keys(W),by={};
 // 每人每个阵营 [局, 胜]；只算填了派系、有名字的
 games.forEach(g=>g.nm.forEach((n,i)=>{const f=g.fa[i];if(!g.real[i]||!f)return;const o=by[n]=by[n]||{all:[0,0],sailor:[0,0],pirate:[0,0],leader:[0,0]},w=f===wk(g)?1:0;for(const k of [f,'all']){o[k][0]++;o[k][1]+=w;}}));
 const rk=Object.entries(by).sort(([,{all:a}],[,{all:b}])=>b[1]/b[0]-a[1]/a[0]||b[0]-a[0]),cell=([a,b],k)=>a?`<td class="${k}"><b>${Math.round(b/a*100)}%</b><small>${L(`${a} 局 ${b} 胜`,`${b} of ${a}`)}</small></td>`:'<td class="nil">—</td>',miss=games.filter(g=>g.nm.some((_,i)=>g.real[i]&&!g.fa[i])).length;
 return `<div class="g3 st3">${KS.map(k=>`<div>${img(k)}<b>${games.filter(g=>wk(g)===k).length}</b>${W[k]}${L('胜','')}</div>`).join('')}</div>${rk.length||miss?`<h2 class="q">${L('玩家各阵营胜率','Win rate by faction')}</h2>`:''}${rk.length?`<table class="fw"><tr><th>${L('玩家','Player')}</th>${KS.map(k=>`<th class="${k}">${W[k]}</th>`).join('')}<th>${L('全部','All')}</th></tr>${rk.map(([n,o])=>`<tr><td>${n}</td>${[...KS,'all'].map(k=>cell(o[k],k)).join('')}</tr>`).join('')}</table>`:''}${miss?`<p class="hint">${L(`还有 ${miss} 局没填完派系，没填的不计入。在下面点“填派系”补上。`,`${miss} ${miss===1?'game has':'games have'} missing factions, which are not counted. Tap Factions below to add them.`)}</p>`:''}<h2 class="q" style="margin-top:20px">${L(`共 ${games.length} 局`,`${games.length} ${games.length===1?'game':'games'}`)}</h2>`+games.map(g=>`<section class="gm">${img(wk(g))}<div><b>${W[wk(g)]}${L('获胜',' win')}</b><small>${day(g.d)} · ${meta(g)}</small></div><p><button class="btn" data-gm="${g.id}:pic">${L('战绩图','Image')}</button>${g.nm.length?`<button class="btn" data-gm="${g.id}:fac">${L('填派系','Factions')}</button>`:''}<button class="btn" data-gm="${g.id}:del">${L('删除','Delete')}</button></p></section>`).join('');}
function facHTML(g){const W=WN();return `<p class="hint" style="padding-top:14px">${L('点每人最后的派系；被转化的人选邪教。填了才会算个人胜率。','Tap each player’s final faction; converts count as the Cult. This feeds the player win rates.')}</p>`+g.nm.map((n,i)=>`<section class="fa"><b>${n}</b><div class="seg">${Object.keys(W).map(k=>`<button data-fa="${g.id}:${i}:${k}" aria-pressed="${g.fa[i]===k}">${W[k]}</button>`).join('')}</div></section>`).join('')+`<button class="btn pri" data-gm="${g.id}:pic" style="margin:16px 0 28px">${L('生成战绩图','Make the image')}</button>`;}
// 战绩图：把航海图照样画到画布上
let shot=null;
async function gamePic(g){const W=WN(),c=document.createElement('canvas'),x=c.getContext('2d'),F='"PingFang SC","Microsoft YaHei",system-ui,sans-serif',ld=async u=>{const i=new Image();i.src=u;await i.decode();return i;};c.width=1080;c.height=1440;
 const he=await ld('img/hero.webp'),k=Math.max(1080/he.width,620/he.height);x.fillStyle='#07182a';x.fillRect(0,0,1080,1440);x.drawImage(he,(1080-he.width*k)/2,0,he.width*k,he.height*k);let gr=x.createLinearGradient(0,0,0,640);gr.addColorStop(0,'#07182a55');gr.addColorStop(1,'#07182a');x.fillStyle=gr;x.fillRect(0,0,1080,640);x.fillStyle='#07182a';x.fillRect(0,639,1080,801);
 const tx=(t,X,Y,z,col='#f3ead6',w=400,al='left',mx)=>{x.font=`${w} ${z}px ${F}`;x.fillStyle=col;x.textAlign=al;x.fillText(t,X,Y,mx);};
 tx(L('险恶疑航','Feed the Kraken'),64,104,46,'#f3ead6',700);tx(day(g.d),1016,104,34,'#dce5ec',400,'right');
 x.drawImage(await ld(`img/${wk(g)}.webp`),64,164,210,210);tx(W[wk(g)]+L('获胜',' win'),310,268,92,'#f3ead6',700,'left',706);tx(meta(g),312,336,36,'#dce5ec',400,'left',704);
 const h=document.createElement('div');h.style.cssText='position:fixed;left:-9999px;top:0;width:440px';h.innerHTML=mapSvg(g.map,g.pos,null,g.trail);document.body.append(h);const v=h.firstChild,vb=v.viewBox.baseVal,q=Math.min(900/vb.width,690/vb.height);x.save();x.translate(540-vb.width*q/2,430);x.scale(q,q);
 for(const e of v.querySelectorAll('polygon,ellipse,path,polyline,circle,image')){const a=n=>+e.getAttribute(n),st=getComputedStyle(e);if(e.tagName==='image'){x.drawImage(await ld(e.getAttribute('href')),a('x'),a('y'),a('width'),a('height'));continue;}
  const pt=e.getAttribute('points'),p=e.tagName==='path'?new Path2D(e.getAttribute('d')):new Path2D();if(pt){const n=pt.trim().split(/[\s,]+/).map(Number);for(let i=0;i<n.length;i+=2)i?p.lineTo(n[i],n[i+1]):p.moveTo(n[i],n[i+1]);if(e.tagName==='polygon')p.closePath();}else if(e.tagName==='ellipse')p.ellipse(a('cx'),a('cy'),a('rx'),a('ry'),0,0,7);else if(e.tagName==='circle')p.arc(a('cx'),a('cy'),a('r'),0,7);
  x.globalAlpha=+st.opacity;if(st.fill!=='none'){x.fillStyle=st.fill;x.fill(p);}if(st.stroke!=='none'){x.strokeStyle=st.stroke;x.lineWidth=parseFloat(st.strokeWidth);x.lineCap=st.strokeLinecap;x.lineJoin=st.strokeLinejoin;x.setLineDash(st.strokeDasharray==='none'?[]:st.strokeDasharray.split(/[\s,]+/).map(parseFloat));x.stroke(p);}x.globalAlpha=1;}
 x.restore();h.remove();
 const col={sailor:'#7dbcf0',pirate:'#f08372',leader:'#ecca55'},per=g.n>8?4:g.n>6?4:3;g.nm.forEach((n,i)=>{const X=64+(i%per)*(952/per),Y=1190+Math.floor(i/per)*62;x.fillStyle=col[g.fa[i]]||'#24506f';x.beginPath();x.arc(X+12,Y-12,10,0,7);x.fill();tx(n,X+34,Y,34,g.fa[i]===wk(g)?'#f3ead6':'#dce5ec',g.fa[i]===wk(g)?700:400,'left',952/per-44);});
 if(Object.keys(g.fa).length){let X=64;for(const k in W){x.fillStyle=col[k];x.beginPath();x.arc(X+10,1386,8,0,7);x.fill();tx(W[k],X+28,1396,28,'#a9bccb');X+=x.measureText(W[k]).width+62;}}tx('6vsoft.github.io/Lrs-F2F/kraken',1016,1396,28,'#a9bccb',400,'right');
 return new Promise(r=>c.toBlob(r,'image/png'));}
async function showPic(g){let b;try{b=await gamePic(g);}catch(e){return put_(`<p class="hint" style="padding-top:14px">${L('图片没生成出来，请再试一次。','The image could not be made. Please try again.')}</p>`);}
 if(shot)URL.revokeObjectURL(shot.u);shot={f:new File([b],`kraken-${day(g.d)}.png`,{type:'image/png'}),u:URL.createObjectURL(b)};const can=navigator.canShare&&navigator.canShare({files:[shot.f]});
 put_(`<img class="shot" src="${shot.u}" alt="${L('战绩图','Result image')}">${can?`<button class="btn pri" data-do="share">${L('分享','Share')}</button>`:`<a class="btn pri" download="${shot.f.name}" href="${shot.u}">${L('保存图片','Save image')}</a>`}<p class="hint" style="margin:12px 0 28px;text-align:center">${L('也可以长按图片保存。','You can also press and hold the image to save it.')}</p>`);}
const put_=h=>{const e=$('#rb');if(e){e.innerHTML=h;$('#rules').scrollTop=0;}};
// 玩家状态：角色牌会改变职位、歇班和领航牌，在这里手动改
function stateHTML(){const chip=(i,k,t,on)=>`<button data-st="${i}:${k}" aria-pressed="${!!on}">${t}</button>`;
 return `<p class="hint" style="padding-top:14px">${L('平时会自动记录。角色牌改变了什么，或记错了，点一下就能改。','This fills in by itself. Tap to correct it, for example after a character card.')}</p>${S.rd?`<button class="btn" data-do="re" style="margin-bottom:8px">${L('回到选团队（船长不变）','Back to appointing the team')}</button>`:''}`+S.P.map((x,i)=>`<section class="ps"><h3>${nm(i)}<span><button data-st="${i}:-" aria-label="${L('少一张','One less')}">−</button><i>${x.c} ${L('张领航牌',x.c===1?'card':'cards')}</i><button data-st="${i}:+" aria-label="${L('多一张','One more')}">＋</button></span></h3>${gOn()?`<h3 class="gn"><span></span><span><button data-st="${i}:g-" aria-label="${L('少一把枪','One gun less')}">−</button><i>${x.g} ${L('把枪',x.g===1?'gun':'guns')}</i><button data-st="${i}:g+" aria-label="${L('多一把枪','One gun more')}">＋</button></span></h3>`:''}<div class="chips">${chip(i,'cap',T(R.capt),S.cap===i)}${chip(i,'lieu',T(R.lieu),S.lieu===i)}${chip(i,'navi',T(R.navi),S.navi===i)}${chip(i,'off',L('歇班','Off duty'),isOff(i))}${chip(i,'tongue',L('割舌','No tongue'),x.tongue)}${chip(i,'safe',L('搜过或鞭刑','Searched / flogged'),x.safe)}${chip(i,'out',L('出局','Out'),x.out)}</div></section>`).join('');}
function setSt(v){const [a,k]=v.split(':'),i=+a,x=S.P[i],o={};
 if(k==='+'||k==='-')o.P=setP(i,{c:Math.max(0,x.c+(k==='+'?1:-1))});
 else if(k==='g+'||k==='g-')o.P=setP(i,{g:Math.max(0,x.g+(k==='g+'?1:-1))});
 else if(k==='off')o.offs=isOff(i)?S.offs.filter(z=>z!==i):[...S.offs,i];
 else if(k==='cap'){if(S.cap===i)return;o.cap=i;if(S.lieu===i)o.lieu=null;if(S.navi===i)o.navi=null;}
 else if(k==='lieu'||k==='navi'){const z=k==='lieu'?'navi':'lieu';if(S.cap===i||x.out)return;if(S[k]===i)o[k]=null;else{if(S[z]===i)o[z]=S[k];o[k]=i;}}
 else{o.P=setP(i,{[k]:x[k]?0:1});if(k==='out'){o.ab=o.P.filter(z=>!z.out).length;if(!x.out){if(S.lieu===i)o.lieu=null;if(S.navi===i)o.navi=null;}}}
 H.push(JSON.stringify(S));S={...S,...o};if(S.st==='sym')S={...S,...symIn(S.P)};save();const e=$('#rules'),y=e.scrollTop;$('#rb').innerHTML=gameHTML();e.scrollTop=y;$(`[data-st="${v}"]`).focus({preventScroll:true});draw();}
const PH=()=>[L('准备','Setup'),L('选团队','Team'),L('效忠','Loyalty'),L('领航','Sail'),L('歇班','Off duty')];
function game(){if(S.st==='win')return winHTML();const v=STEPS[S.st]();
 return (tv?asideHTML():'')+`<div class="w step"><div class="top"><button class="ib" data-do="home">${L('首页','Home')}</button><b>${S.rd?L(`第 ${S.rd} 轮`,`Round ${S.rd}`):L('开局准备','Setup')}<small>${S.n} ${L('人','players')}${S.ab<S.n?L(`，在场 ${S.ab}`,`, ${S.ab} aboard`):''}</small></b>${logo()}<i class="sp"></i>${tools()}</div>
 <ol class="ph">${PH().map((t,i)=>`<li class="${i===v.p?'on':i<v.p?'ok':''}" ${i===v.p?'aria-current="step"':''}>${t}</li>`).join('')}</ol>
 <main><div class="hd">${v.im?img(v.im):''}<h2 tabindex="-1" id="tt">${v.t}</h2></div>${v.say&&!v.hid?`<p class="say">${v.say}</p>`:''}${v.b}${S.st==='team'&&S.rd>1?roundsHTML():''}</main></div>
 <div class="bar"><div class="w">${v.n?`<div class="row">${v.n}</div>`:''}<div class="row"><button class="btn" data-do="undo">${L('上一步','Back')}</button><button class="btn" data-do="state">${L('本局','This game')}</button><button class="btn" data-rules="${v.r}">${L('查规则','Rules')}</button></div></div></div>`;}
function winHTML(){const k=S.w==='fed'?'leader':S.w,W={sailor:[L('水手获胜','Sailors win'),L('船抵达蓝色终点。','The ship reached Bluewater Bay.')],pirate:[L('海盗获胜','Pirates win'),L('船抵达红色终点。','The ship reached Crimson Cove.')],leader:[L('邪教获胜','The Cult wins'),L('船开到了海怪面前。','The ship reached the Kraken.')],fed:[L('邪教获胜','The Cult wins'),L('邪教首领被祭祀给海怪。','The Cult Leader was fed to the Kraken.')]}[S.w];
 return `<div class="w"><div class="top"><button class="ib" data-do="home">${L('首页','Home')}</button>${logo()}<b></b>${tools()}</div><main class="win ${k}"><div class="wp" style="background-image:url(img/win-${k}.webp)"></div>${img(k)}<h2 tabindex="-1" id="tt">${W[0]}</h2><p>${W[1]}</p>${S.w==='fed'?'':mapSvg(S.map,S.pos,null,S.trail)}<p style="margin-top:12px;color:var(--mut)">${L('所有人亮出派系牌。出局的人也跟着自己的派系赢；被转化的人算邪教。','Everyone reveals their faction. Eliminated players win with their team, and converts count as the Cult.')}</p></main><div class="stack">${S.P?`<button class="btn" data-gm="${S.id}:fac">${L('填每人派系，算胜率','Record factions')}</button>`:''}<button class="btn" data-gm="${S.id}:pic">${L('生成战绩图','Make a result image')}</button><button class="btn pri" data-do="again">${L('再来一局','Play again')}</button><button class="btn" data-do="undo">${L('点错了，返回','Undo')}</button></div></div>`;}
function draw(top){document.body.classList.toggle('tv',!!(tv&&scr==='game'&&S&&S.st!=='win'));$('#app').innerHTML=scr==='game'&&S?game():scr==='seat'?seatHTML():home();document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=L('险恶疑航 · 规则助手','Feed the Kraken · Rules helper');fitStep();if(top){scrollTo(0,0);const t=$('#tt');if(t)t.focus({preventScroll:true});}}

function fitStep(){const m=$('.step main'),b=$('.bar');if(!m||!b||scr!=='game')return;const f=()=>m.getBoundingClientRect().bottom+scrollY<=innerHeight-b.offsetHeight-14;for(const c of ['lo2','lo1','']){m.className=c;if(!c||f())break;}}
addEventListener('resize',fitStep);
// ---- 流程图：主线竖排，右边是例外，左边回到下一轮；对局中标亮当前这一步 ----
function flowSvg(){const N=[[L('开局准备','Setup'),L('发派系牌，海盗互认，定船长','Factions, pirates meet, captain')],[L('选团队','Appoint the team'),L('船长选副官和领航员','Lieutenant and navigator')],[L('要求效忠','Question of loyalty'),L(`大家出枪，满 ${NEED(cfgN())} 把就哗变`,`${NEED(cfgN())}+ guns make a mutiny`)],[L('船长和副官选牌','Captain, lieutenant'),L('各抽 2 张，交出 1 张','Draw 2 each, pass on 1')],[L('领航员选牌','Navigator'),L('2 张里留 1 张','Keeps 1 of the 2')],[L('移动船','Move the ship'),L('按牌的颜色，越线就补枪','By card colour; refill guns')],[L('地图行动','Map action'),L('格子上有图标才做','Only if the space has one')],[L('牌上图标','Card symbol'),L('醉酒、缴械、邪教暴动等','Drunk, Disarmed, Uprising…')],[L('歇班','Off duty'),L('发歇班标志','Hand out the signs')]],
 at=scr==='game'&&S&&S.st!=='win'?{board:0,deal:0,night:0,chars:0,team:1,loyal:2,mutiny:2,draw:3,pick:4,jump:4,card:5,move:5,act:6,sym:7,rit:7,off:8}[S.st]:-1,H=52,P=88,X=38,W=196,R=X+W,Y=i=>4+i*P,M=i=>Y(i)+H/2,C=X+W/2,SX=252,SW=86,SC=SX+SW/2;
 const box=(c,a,b,cy,h=46)=>`<rect class="${c}" x="${SX}" y="${cy-h/2}" width="${SW}" height="${h}" rx="9"/><text class="s1" x="${SC}" y="${cy-3}">${a}</text><text class="s2" x="${SC}" y="${cy+14}">${b}</text>`;
 let o=`<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="#a9bccb"/></marker></defs>`;
 N.forEach(([a,b],i)=>{o+=`<rect class="${i===at?'on':'nd'}" x="${X}" y="${Y(i)}" width="${W}" height="${H}" rx="11"/><text class="${i===at?'t1 onx':'t1'}" x="${C}" y="${Y(i)+22}">${a}</text><text class="${i===at?'t2 onx':'t2'}" x="${C}" y="${Y(i)+41}">${b}</text>`;if(i<8)o+=`<path class="ln" d="M${C} ${Y(i)+H}V${Y(i+1)-1}"/>`;});
 o+=`<text class="s2" style="text-anchor:start" x="${C+8}" y="${Y(2)+H+22}">${L('枪不够','Not enough guns')}</text>`;
 const up=(from,to,a,b)=>{const m=(M(from)+M(to))/2;o+=`<path class="ln" d="M${R} ${M(from)}H${SC}V${m+24}"/>`+box('sd',a,b,m)+`<path class="ln" d="M${SC} ${m-23}V${M(to)}H${R+1}"/>`;};
 up(2,1,L('哗变成功','Mutiny'),L('换船长','New captain'));up(4,3,L('跳船','Jumps'),L('换领航员','New navigator'));
 o+=`<path class="ln" d="M${R} ${M(5)}H${SX-1}"/>`+box('wn',L('到达终点','Harbour'),L('对应派系赢','That side wins'),M(5))+`<path class="ln" d="M${R} ${M(6)}H${SX-1}"/>`+box('wy',L('献祭首领','Leader fed'),L('邪教赢','Cult wins'),M(6));
 o+=`<path class="ln" d="M${X} ${M(8)}H18V${M(1)}H${X-1}"/><text class="s2" transform="translate(12 ${(M(1)+M(8))/2}) rotate(-90)">${L('下一轮','Next round')}</text>`;
 return `<svg class="flow" viewBox="0 0 342 ${Y(8)+H+6}" role="img" aria-label="${L('流程图：','Flowchart: ')}${N.map(x=>x[0]).join(L('，',', '))}">${o}</svg>`;}
const cfgN=()=>scr==='game'&&S?S.n:setup.n;

// ---- 规则 ----
const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,pl=k=>{const o=S;if(!S)S={n:setup.n,map:setup.map,ch:true,ab:setup.n};const n=S.n,r=ul((Array.isArray(k)?k:DO[k]).map(p=>fill(T(p),vars())));S=o;return r;};
function secs(){const n=scr==='game'&&S?S.n:setup.n,h=t=>`<h3>${t}</h3>`,sect=(o,ks)=>ks.map(k=>h(T(o[k]))+pl(k)).join('');
 const g=(a)=>`<div class="g3">${a.map(([i,t,u])=>`<div>${img(i)}<b>${t}</b><br>${u}</div>`).join('')}</div>`,m=scr==='game'&&S?S:{map:setup.map,pos:[0,0],trail:[]};
 return [
 ['one',L('新手一页纸','One-page guide'),`<div class="one"><section><h3>${L('你要让船去哪里','Where you want the ship to go')}</h3>${g([['sailor',L('水手','Sailors'),L('东边蓝色终点','Blue, in the east')],['pirate',L('海盗','Pirates'),L('西边红色终点','Red, in the west')],['leader',L('邪教','Cult'),L('北边海怪，或首领被祭祀','The Kraken, or the leader is fed to it')]])}</section><section><h3>${L('每一轮','Each round')}</h3><ol><li>${L('船长选副官和领航员','The captain picks a lieutenant and a navigator')}</li><li>${L(`大家出枪，满 ${NEED(n)} 把就换船长，重新选人`,`Everyone may show guns. ${NEED(n)} or more means a new captain and a new team`)}</li><li>${L('船长、副官各抽 2 张交 1 张，领航员从中选 1 张','Captain and lieutenant draw 2 and pass 1 each; the navigator keeps 1')}</li><li>${L('船按牌的颜色走，再执行格子和牌上的图标','The ship follows the card colour, then the space and the card symbol take effect')}</li><li>${L(`${join(OFF(n).map(k=>T(R[k])))}歇班，到下次领航完成前不能当副官、领航员`,`Off duty: ${join(OFF(n).map(k=>T(R[k])))}. No lieutenant or navigator duty until the next navigation is done`)}</li></ol></section><section><h3>${L('牌上的图标','Card symbols')}</h3>${g([['drunk',T(SYM.drunk),L('换船长','New captain')],['disarm',T(SYM.disarm),L('领航员弃 1 把枪','Navigator loses a gun')],['armed',T(SYM.armed),L('领航员拿 1 把枪','Navigator gains a gun')],['mermaid',T(SYM.mermaid),L('看弃掉的 3 张','See 3 discards')],['scope',T(SYM.scope),L('看牌堆顶 1 张','See the top card')],['ritual',T(SYM.ritual),L('翻仪式牌','Ritual card')]])}</section><section><h3>${L('记住这三件事','Three things to remember')}</h3><ol><li>${L('派系只给自己看，嘴上可以说谎','Keep your faction secret. You may lie')}</li><li>${L('领航时不能说话，翻牌之后才能说','Stay silent during navigation until the card is revealed')}</li><li>${L('出局的人仍跟着自己的派系赢','Eliminated players still win with their team')}</li></ol></section></div>`],
 ['flow',L('流程图','Flowchart'),flowSvg()+`<h3>${L('三方怎样获胜','How each side wins')}</h3>`+g([['sailor',L('水手','Sailors'),L('船到东边的蓝色终点','Blue harbour, east')],['pirate',L('海盗','Pirates'),L('船到西边的红色终点','Red harbour, west')],['leader',L('邪教','Cult'),L('船到北边海怪，或首领被祭祀','The Kraken, north, or the leader is fed to it')]])],
 ['map',L('航海图','Sea chart'),mapSvg(m.map,m.pos,null,m.trail)+`<p>${T(MAPN[m.map])}${L('。红牌走左上，黄牌走正上，蓝牌走右上；贴着岸或小岛的格子，以箭头为准，助手会自动算。','. Red cards go up-left, yellow straight up, blue up-right. Spaces next to land follow the printed arrows; the helper works this out.')}</p>`+(m.map==='long'?`<p>${L('白色虚线是补给线。','The white dashed line is the supply line.')}</p>`:'')],
 ['conf',L('人数配置','Player counts'),`<div class="tw"><table><tr><th>${L('人数','Players')}</th>${['sailor','pirate','leader','cultist'].map(k=>`<th>${k==='leader'?L('首领','Leader'):T(F[k])}</th>`).join('')}<th>${L('哗变','Mutiny')}</th><th>${L('歇班','Off')}</th></tr>${Object.keys(CREW).map(i=>`<tr class="${+i===n?'me':''}"><td>${i}</td>${CREW[i].map(x=>`<td>${x}</td>`).join('')}<td>${NEED(+i)}</td><td>${OFF(+i).length}</td></tr>`).join('')}</table></div><p>${L('5 人局是 3 水手 1 海盗，或 2 水手 2 海盗，谁都不知道是哪种。歇班：1 是领航员，2 加上副官，3 再加上船长。','With 5 players it is 3 Sailors and 1 Pirate, or 2 and 2, and nobody knows which. Off duty: 1 is the navigator, 2 adds the lieutenant, 3 adds the captain.')}</p>`],
 ['wins',L('怎样算赢','How to win'),[['sailor',L('水手','Sailors'),L('船抵达东边的蓝色终点。','The ship reaches Bluewater Bay in the east.')],['pirate',L('海盗','Pirates'),L('船抵达西边的红色终点。','The ship reaches Crimson Cove in the west.')],['leader',L('邪教','Cult'),L('船抵达北边的海怪，或邪教首领被选去祭祀海怪。','The ship reaches the Kraken in the north, or the Cult Leader is fed to the Kraken.')]].map(([k,t,u])=>`<div class="wn3 ${k}">${img(k)}<div><b>${t}</b><p>${u}</p></div></div>`).join('')+`<p>${L('出局的人跟着自己的派系赢。','Eliminated players win with their team.')}</p>`],
 ['setup',L('开局准备','Setup'),h(L('版图和牌','Board and cards'))+pl('board')+h(L('派系牌','Factions'))+pl(n===5?'deal5':'deal')+h(L('海盗互认','Pirates meet'))+ul(SCRIPT.night.map(s=>L(s[0],s[1])))+h(L('角色牌和船长','Characters and captain'))+pl('chars')],
 ['round',L('每轮流程','Round overview'),ul([L('指派领航团队：船长选副官和领航员。','Team: the captain appoints a lieutenant and a navigator.'),L('要求效忠：枪数够就换船长，回到上一步；不够就领航。','Loyalty: enough guns means a new captain and back to the start; otherwise sail.'),L('领航：选牌，移动船，做地图行动，再做牌上图标。','Navigation: choose a card, move, map action, card symbol.'),L('歇班：发标志，开始下一轮。','Off duty: hand out signs, then the next round.')])+h(L('指派领航团队','Appointing the team'))+pl('team')],
 ['mutiny',L('哗变','Mutiny'),`<p>${L(`${n} 人局：${NEED(n)} 把枪或更多就成功。`,`${n} players: ${NEED(n)} guns or more succeed.`)}</p>`+pl('loyal')+h(L('成功之后','If it succeeds'))+pl('mutiny')+h(L('失败之后','If it fails'))+ul([L('打出的枪各自收回，进入领航。','Everyone takes their guns back and navigation begins.')])],
 ['nav',L('领航和跳船','Navigation and jumping'),pl('draw')+pl('pick')+h(L('跳船','Jumping overboard'))+pl('jump')],
 ['syms',L('领航牌图标','Navigation card symbols'),`<div class="ico">${Object.keys(BRIEF).map(k=>`<div>${img(k)}<p><b>${T(SYM[k])}</b><br>${T(BRIEF[k])}</p></div>`).join('')}</div>${h(L('各有几张','How many of each'))}<div class="tw"><table><tr><th>${L('牌','Card')}</th><th>${L('方向','Direction')}</th><th>${T(MAPN.quick)}</th><th>${T(MAPN.long)}</th></tr>${Object.keys(DIR).map(d=>{const a=CARDS.filter(c=>c[0]===d),n=i=>a.reduce((x,c)=>x+c[2][i],0);return a.map(c=>`<tr><td>${T(SYM[c[1]])}</td><td>${T(DIR[d])}</td><td>${c[2][0]}</td><td>${c[2][1]}</td></tr>`).join('')+`<tr class="sum ${d}"><td>${{b:L('蓝色合计','Blue total'),r:L('红色合计','Red total'),y:L('黄色合计','Yellow total')}[d]}</td><td></td><td>${n(0)}</td><td>${n(1)}</td></tr>`;}).join('')}<tr class="sum"><td>${L('全部','All cards')}</td><td></td><td>19</td><td>23</td></tr></table></div>${h(L('详细做法','Full steps'))}`+sect(SYM,['drunk','disarm','armed','mermaid','scope','ritual'])],
 ['acts',L('地图行动','Map actions'),sect(ACT,Object.keys(ACT))+`<p>${L('鞭刑和割舌只在长航程出现。','Flogging and Off with the Tongue appear only on the Long Journey.')}</p>`+h(L('补给线（长航程）','Supply line (Long Journey)'))+`<p>${L('船越过虚线时，不足 3 把枪的人补到 3 把。','When the ship crosses the dashed line, everyone below 3 guns refills to 3.')}</p>`],
 ['rits',L('邪教仪式','Cult rituals'),`<p>${L('共 5 张：皈依邪教 3 张，秘密发枪 1 张，邪教搜索船舱 1 张。','Five cards: 3 Conversion to Cult, 1 Guns Stash, 1 Cult Cabin Search.')}</p>`+Object.keys(RIT).map(k=>h(T(RIT[k]))+pl(k)+ul(SCRIPT[k].map(s=>L(s[0],s[1])))).join('')],
 ['offs',L('歇班','Off duty'),pl([DO.off[0],n>8?off9:off5,DO.off[2],DO.off[3]])+h(L('还要注意','Also note'))+ul([...(n>8?[]:[L('歇班的人当上船长后，标志不起作用，等他不当船长了才算歇班。','If an off-duty player becomes captain, the sign has no effect while they stay captain.')]),L('不歇班的人凑不齐副官和领航员时，忽略歇班标志。','If there are not enough other players for both roles, ignore the signs.'),L('有人离场，标志数量也不变，按开局人数算。','Players leaving the ship does not change the number of signs. It follows the starting player count.'),L('领航员跳船后，紧急领航员可以选歇班的人。','After a navigator jumps, the emergency navigator may be an off-duty player.')])],
 ['chars',L('角色牌（22 张）','Character cards (22)'),`<p>${L('每张通常只能用一次，用时翻开念出能力。中文名是本助手的翻译，以实体牌为准。','Usually one use each: reveal the card and read it out. The printed card always wins.')}</p><p>${T(SMALL)}</p>`+Object.keys(WHEN).map(w=>h(T(WHEN[w]))+CH.filter(c=>c[2]===w).map(chRow).join('')).join('')],
 ['faq',L('常见问题','FAQ'),FAQ.map(f=>`<p><b>${T(f[0])}</b><br>${T(f[1])}</p>`).join('')]];}
const strip=s=>s.replace(/<[^>]+>/g,' ');
function found(){const k=q.trim().toLowerCase().split(/\s+/),hit=s=>k.every(x=>strip(s).toLowerCase().includes(x)),o=[];
 for(const [,t,h] of secs()){const d=document.createElement('div');d.innerHTML=h;const r=[];let sub='';d.querySelectorAll('h3,li,p,tr').forEach(e=>{if(e.tagName==='H3'){sub=e.textContent;return;}const x=e.tagName==='TR'?[...e.children].map(c=>c.textContent).join(' ').trim():e.innerHTML;if(hit(x)||(sub&&hit(sub)))r.push(`<p>${sub?`<span style="color:var(--brass)">${sub}</span><br>`:''}${x}</p>`);});
  if(hit(t)&&!r.length)r.push(h);if(r.length)o.push(`<details open><summary>${t}</summary><div class="in">${r.join('')}</div></details>`);}
 return o.join('')||`<p style="padding:20px 0">${L('没有找到。换个词试试，例如“平手”“歇班”“跳船”。','Nothing found. Try another word, such as “tie”, “off duty” or “jump”.')}</p>`;}
const src=()=>`<p class="src">${L('依据：官方说明书 1.0、','Based on: official Rulebook 1.0; ')}${L('桌游鼠王的规则视频','rules video (Chinese)')}${L('、','; ')}${L('设计师答疑','designer rulings')}${L('、','; ')}${L('角色牌文字','character card text')}${L('。说明书没写到的，按设计师答疑。','. Designer rulings cover what the rulebook leaves open.')}</p>`;
const ICON={one:'log',flow:'flow',map:'chart',conf:'capt',wins:'sailor',setup:'leader',round:'cultist',mutiny:'mutiny',nav:'feed',syms:'drunk',acts:'search',rits:'ritual',offs:'rest',chars:'pirate',faq:'faq'};
const LOOK=['one','flow','wins','round','setup','map','mutiny','nav','syms','acts','rits','offs','chars','conf','faq'];
function body(open){const a=secs(),s=a.find(x=>x[0]===open);sec=q.trim()?null:s?open:null;$('#rb').innerHTML=q.trim()?found():s?`<button class="btn bk" data-sec="">← ${L('全部规则','All rules')}</button><section id="r-${s[0]}"><h2 class="rh">${s[1]}</h2><div class="in">${s[2]}</div></section>`:`<div class="gr">${LOOK.map(k=>`<button data-sec="${k}">${img(ICON[k])}${a.find(x=>x[0]===k)[1].replace(/ ?[（(].*/,'')}</button>`).join('')}</div>`+src();fitFlow();}
let sec=null;
// 流程图的字比框宽就缩小：各手机的字体宽窄不同
function fitFlow(){document.querySelectorAll('.flow text').forEach(t=>{t.style.fontSize='';const m=t.matches('.t1,.t2')?190:t.hasAttribute('transform')?150:t.hasAttribute('style')?104:80,w=t.getBBox().width;if(w>m)t.style.fontSize=parseFloat(getComputedStyle(t).fontSize)*m/w*.99+'px';});}
function panel(t,html,top=''){back=document.activeElement;rulesOpen=true;const e=$('#rules');e.setAttribute('aria-label',t);e.innerHTML=`<div class="hdr"><div class="w"><div class="top"><b style="font-size:20px">${t}</b><button class="ib" data-do="close">${L('关闭','Close')}</button></div>${top}</div></div><div class="w" id="rb">${html}</div>`;e.hidden=false;e.scrollTop=0;$('#app').inert=true;document.body.style.overflow='hidden';$('[data-do=close]').focus({preventScroll:true});if(!history.state?.r)history.pushState({r:1},'');}
function openRules(k){q='';panel(L('规则','Rules'),'',`<input type="search" id="q" placeholder="${L('搜索：平手、醉酒、跳船…','Search: tie, drunk, jump…')}" aria-label="${L('搜索规则','Search rules')}">`);body(k);$('#q').oninput=x=>{q=x.target.value;body('');};}
function shut(){rulesOpen=false;$('#rules').hidden=true;$('#app').inert=false;document.body.style.overflow='';if(back&&back.isConnected)back.focus({preventScroll:true});}
addEventListener('popstate',()=>{if(rulesOpen)shut();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&rulesOpen)history.back();});

const DOS={
 fresh(){refresh();},
 lang(){stop();lang=lang==='zh'?'en':'zh';put('lang',lang);draw();},
 voice(){voice=!voice;put('voice',voice);if(!voice)stop();draw();if(voice)speak(L('语音已打开','Voice is on'));},
 home(){stop();scr='home';draw(true);},resume(){scr='game';draw(true);auto();},
 start(){if(S&&S.st!=='win'&&!confirm(L('正在进行的这局会被清掉，开始新局吗？','This clears the current game. Start a new one?')))return;if(setup.tr&&scr==='home'&&!seats.slice(0,setup.n).some(Boolean))return DOS.seat();DOS.again();},
 begin(){DOS.start();},
 again(){const o=S&&S.st==='win'?{n:S.n,map:S.map,ch:S.ch,tr:!!S.P,gun:!!S.gun}:setup;H=[];S={id:Date.now(),log:[],n:o.n,map:o.map,ch:o.ch,ab:o.n,rd:0,st:'board',pos:[0,0],trail:[],to:null,...(o.tr?{gun:o.gun,sh:{},P:Array.from({length:o.n},(_,i)=>({n:seats[i]||'',c:0,g:3})),cap:null,lieu:null,navi:null,nc:null,nx:null,tg:null,offs:[]}:{}),rit:{convert:0,stash:0,csearch:0},em:0};scr='game';save();draw(true);awake();},
 undo,close(){history.back();},
 seat(){scr='seat';act=Math.max(0,Array.from({length:setup.n},(_,i)=>i).findIndex(i=>!seats[i]));draw(true);},clear(){seats=[];act=0;put('seats',seats);draw();},
 state(){panel(L('本局','This game'),gameHTML());},re(){history.back();go('team',{lieu:null,navi:null,nx:null});},
 stats(){panel(L('战绩','Results'),statsHTML());},async share(){try{await navigator.share({files:[shot.f]});}catch(e){}},
 tv(){tv=!tv;put('tv',tv);try{if(tv)document.documentElement.requestFullscreen?.()?.catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen();}catch(e){}if(rulesOpen)history.back();const y=scrollY;draw();scrollTo(0,y);if(tv&&!matchMedia('(min-width:900px) and (min-height:560px) and (orientation:landscape)').matches)alert(L('大屏模式已打开。请用平板或电脑，把屏幕横过来。','Big screen is on. Use a tablet or computer in landscape.'));},
 async inst(){if(!bip)return howTo();const e=bip;bip=null;try{await e.prompt();if((await e.userChoice).outcome==='accepted'){put('inst',1);draw();}}catch(x){howTo();}},
 noinst(){put('inst',1);draw();}
};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.go){const [k,...a]=d.go.split(':');if(k==='team'&&S.st==='chars')go('team',{rd:1});else if(k==='mutiny')go('mutiny',{nx:gOn()?topGun().nx:null});else if(ACTS[k]&&(a.length||!STEPS[k]||k==='jump'))ACTS[k](...a);else go(k);}
 else if(d.do)DOS[d.do]();
 else if('rules' in d)openRules(d.rules);
 else if(d.say)speak(L('一，，二，，三，，亮枪！','One. Two. Three. Reveal!'));
 else if(d.play){if(play)stop(),mark();else run(d.play,0);}
 else if(d.p)keep(()=>{PICK[S.st](+d.p);save();},`[data-p="${d.p}"]`);
 else if(d.st)setSt(d.st);
 else if(d.tab){tab=d.tab;put_(gameHTML());$(`[data-tab="${tab}"]`).focus({preventScroll:true});}
 else if(d.bell){bell=d.bell==='1';put('bell',bell);if(bell)ding();keep(()=>{},`[data-bell="${d.bell}"]`);}
 else if(d.gm){const [id,a]=d.gm.split(':'),g=games.find(x=>x.id===+id);if(!g)return;if(a==='del'){if(confirm(L('删除这一局的战绩吗？不能恢复。','Delete this result? This cannot be undone.'))){games=games.filter(x=>x!==g);put('games',games);put_(statsHTML());}}else{const w=`<p class="hint" style="padding-top:14px">${L('正在生成…','Working…')}</p>`,t=a==='pic'?L('战绩图','Result image'):L('每人派系','Factions'),h=a==='pic'?w:facHTML(g);if(rulesOpen){$('#rules .top b').textContent=t;put_(h);}else panel(t,h);if(a==='pic')showPic(g);}}
 else if(d.fa){const [id,i,k]=d.fa.split(':'),g=games.find(x=>x.id===+id);g.fa[i]=g.fa[i]===k?undefined:k;put('games',games);const e=$('#rules'),y=e.scrollTop;$('#rb').innerHTML=facHTML(g);e.scrollTop=y;$(`[data-fa="${d.fa}"]`).focus({preventScroll:true});}
 else if(d.rate){rate=d.rate;put('rate',rate);keep(()=>{},`[data-rate="${rate}"]`);}
 else if('sec' in d){body(d.sec);$('#rules').scrollTop=0;$('[data-sec],[data-do=close]').focus({preventScroll:true});}
 else if(d.seat){const i=+d.seat;keep(()=>{if(seats[i])seats[i]='';act=i;put('seats',seats);},`[data-seat="${i}"]`);}
 else if(d.nm)keep(()=>sit(d.nm),`[data-seat="${act}"]`);
 else if(d.n||d.map||d.ch||d.tr||d.gun){if(d.n){setup.n=+d.n;setup.map=+d.n<7?'quick':'long';}if(d.map)setup.map=d.map;if(d.ch)setup.ch=d.ch==='1';if(d.tr)setup.tr=d.tr==='1';if(d.gun)setup.gun=d.gun==='1';put('setup',setup);const y=scrollY;draw();scrollTo(0,y);const f=d.n?`[data-n="${d.n}"]`:d.map?`[data-map="${d.map}"]`:d.ch?`[data-ch="${d.ch}"]`:d.tr?`[data-tr="${d.tr}"]`:`[data-gun="${d.gun}"]`;$(f).focus({preventScroll:true});}
});
// 航海图上点格子：改船的落点
const cell=e=>{const g=e.target.closest&&e.target.closest('[data-cell]');if(!g||!S||S.st!=='move')return;const c=g.dataset.cell;if(c===S.pos.join())return;keep(()=>{S.to=c.split(',').map(Number);save();},`[data-cell="${c}"]`);};
document.addEventListener('click',cell);document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('[data-cell]')){e.preventDefault();cell(e);}});
// 手填名字入座，并记进两边共用的名单
document.addEventListener('submit',e=>{if(e.target.id!=='nf')return;e.preventDefault();const n=cleanName($('#ni').value),v=NMG.find(x=>x.toLowerCase()===n.toLowerCase())||n;if(!v||seats.slice(0,setup.n).includes(v)&&!NMO.includes(v))return;if(!nmKnown(v))try{localStorage.setItem(NMK,JSON.stringify([...new Set([...ownNames(),v])].slice(-60)));}catch(x){}keep(()=>sit(v),'#ni');});
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.op;if(k)OP[k]=e.target.open;},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)awake();});
if(sy)sy.getVoices();
// 点 LOGO 刷新回来：回到原来的画面，告诉用户有没有更新
{let f=null;try{f=JSON.parse(sessionStorage.getItem('kraken-fresh'));sessionStorage.removeItem('kraken-fresh');}catch(e){}if(f&&(f.scr!=='game'||S))scr=f.scr;draw();if(f)toast(f.n!==VER?L('新版还在下载，过一会儿再点一次 LOGO。','The new version is still downloading. Tap the logo again in a moment.'):f.v===VER?L(`已经是最新版（${VER}）`,`You have the latest version (${VER})`):L(`已更新到最新版（${VER}）`,`Updated to the latest version (${VER})`));}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
