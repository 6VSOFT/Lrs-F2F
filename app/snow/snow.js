const VER='s1'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const FAC={sn:'白雪公主阵营',qu:'女王阵营',th:'第三阵营'};
// 名字、阵营、喜欢苹果、喜欢蘑菇、能力；顺序和 img/roles.webp 的九格一样
const ROLES=[
['白雪公主','sn',1,0,'没有能力。要想办法让自己活到最后。'],
['格林','sn',0,1,'开局闭眼时，知道谁是白雪公主。'],
['葛瑞','sn',0,1,'行动：翻开自己。到你下一次回合开始前，牌的效果不能指定你，手牌和苹果也不能被换走。只能用一次。'],
['莱特','sn',1,0,'行动：翻开自己，指定两个人，让他们交换苹果。只能用一次。'],
['布朗','sn',1,1,'没有能力。苹果和蘑菇都喜欢。'],
['女王','qu',1,0,'结尾时最先翻开。手上是毒苹果，就可以指定一个人吃下。'],
['布莱克','qu',0,1,'开局闭眼时，知道谁拿着毒苹果。'],
['奈维','qu',0,1,'被故事牌问到时，可以说谎。'],
['罗泽','th',0,0,'自己和白雪公主都活着，就独自获胜，其他人全输。'],
];
const XROLES=[
['薇尔莉特','sn','喜欢苹果','被问阵营时，要当作女王阵营回答。不会被诅咒戒指杀死。'],
['魔女','qu','喜欢蘑菇','开局闭眼时知道谁是女王。被问阵营时，要当作白雪公主阵营回答。'],
['猎人','qu','喜欢苹果','被武器指定时，可以翻开自己，把目标改成另一个人。只能用一次。'],
['王子（第三阵营）','th','都不喜欢','自己活着而白雪公主死了，就独自获胜。'],
['黑雪公主','th','都喜欢','被诅咒戒指、毒梳子或女王的毒苹果杀死，就独自获胜。'],
];
// 牌名、图（cards.webp 第几格，没有图是 ''）、标签、效果
const CARDS=[
['你喜欢苹果吗？',0,['提问'],'交给一个人。喜欢就竖着放，不喜欢就横着放。'],
['你喜欢蘑菇吗？',1,['提问'],'交给一个人。喜欢就竖着放，不喜欢就横着放。'],
['绳索',2,['武器'],'指定一个人，跳过下一次回合。'],
['毒梳子',3,['最后回合才能用'],'杀死指定的一个人。'],
['诅咒戒指',4,['不能自己丢掉'],'可以用换手牌送走。最后回合轮到你时还拿着，你就被杀，之后戒指丢掉。'],
['啊，是王子大人',5,['留在手上'],'白雪公主拿着它，被毒苹果害死时可以复活。'],
['哎呀好危险',7,['被攻击时用'],'被武器指定时亮出来，那个武器无效。之后盖着放回手牌。'],
['苹果往旁边传',8,['牌名看实体卡'],'所有人同时把苹果传给旁边的人。往哪边、传几位，看牌上写的。'],
['魔镜啊魔镜',6,['4、5 人局不用'],'效果没查到，看实体卡。'],
['今天要做些什么好呢','',[],'从牌堆抽最多 3 张，留 1 张，其他照你要的顺序放回牌堆顶。'],
['放在哪里了呀？','',[],'从弃牌里选 1 张加入手牌，再丢 1 张。不能用来丢诅咒戒指。'],
['交棒！','',[],'指定另一个人，那个人马上做 1 个行动。'],
['交换角色','',['牌名看实体卡'],'和另一个人交换角色牌，阵营也跟着变。'],
['封印之杖','',['扩充','武器'],'放在一个人面前，那个人不能用角色能力，到那个人的回合结束为止。最后回合用，可以挡住女王送毒苹果。'],
['你是白雪公主的同伴吗？','',['扩充','6 人以上'],'交给一个人。是白雪公主阵营就竖着放，不是就横着放。'],
['你是女王的同伴吗？','',['扩充','6 人以上'],'交给一个人。是女王阵营就竖着放，不是就横着放。'],
];
// 人数：[阵营配置（白雪、女王、罗泽），可以有两种]、毒苹果、拿掉的故事牌（苹果、蘑菇、魔镜）
const SETUP={4:[[[2,2,1],[3,2,0]],2,[4,3,1]],5:[[[2,2,1],[3,2,0]],2,[2,2,1]],6:[[[3,2,1]],3,[2,2,0]],7:[[[4,2,1],[3,3,1]],3,[0,0,0]],8:[[[4,3,1]],4,[0,0,0]]},STORY=31;
const plan=n=>{const [f,p,x]=SETUP[n],seats=n===4?5:n,use=STORY-x[0]-x[1]-x[2];return {f,p,x,seats,good:seats-p,use,pile:use-1-seats};};
const art=(e)=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;};
const paint=()=>$$('.im').forEach(art);
const btns=(el,list,on)=>{const at=[...el.children].indexOf(document.activeElement);el.innerHTML=list.map(([v,t])=>`<button data-v="${v}" aria-pressed="${on(v)}">${t}</button>`).join('');if(at>=0)el.children[at].focus();};
const pick=(el,f)=>el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)f(b.dataset.v);});
// 开局配置
const setup=n=>{const s=plan(n);btns($('#pn'),[4,5,6,7,8].map(v=>[v,v+' 人']),v=>v===n);
 $('#pc').innerHTML=[['角色',s.f.map(([a,b,c])=>`白雪公主阵营 <b>${a}</b>、女王阵营 <b>${b}</b>${c?`、罗泽 <b>${c}</b>`:'，不用罗泽'}`).join('<br>或者 ')+(n===4?'<br>共 5 张，多的 1 张给 NPC':'')],
 ['苹果',`毒苹果 <b>${s.p}</b>、好苹果 <b>${s.good}</b>`],
 ['故事牌',s.use===STORY?`31 张全部用`:`拿掉“喜欢苹果” ${s.x[0]} 张、“喜欢蘑菇” ${s.x[1]} 张${s.x[2]?'、“魔镜啊魔镜”':''}，剩 <b>${s.use}</b> 张`],
 ['牌堆',`发完后有 <b>${s.pile}</b> 张可以抽`]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');};
pick($('#pn'),v=>setup(+v));
// 闭眼确认的念词
const NIGHT=[['g','格林',['白雪公主，竖起大拇指。','格林，睁开眼睛，看谁是白雪公主。','五、四、三、二、一。','格林闭眼，白雪公主收回拇指。']],['w','魔女（扩充）',['女王，竖起大拇指。','魔女，睁开眼睛，看谁是女王。','五、四、三、二、一。','魔女闭眼，女王收回拇指。']],['b','布莱克',['拿着毒苹果的人，竖起大拇指。','布莱克，睁开眼睛，看毒苹果在哪里。','五、四、三、二、一。','布莱克闭眼，其他人收回拇指。']]];
let on=new Set(['g','b']);const night=()=>{btns($('#nt'),NIGHT.map(x=>[x[0],x[1]]),v=>on.has(v));const l=NIGHT.filter(x=>on.has(x[0]));$('#ns').innerHTML=(l.length?['所有人闭上眼睛，伸出一只手，握拳。',...l.flatMap(x=>x[2]),'所有人睁开眼睛，游戏开始。']:['不用闭眼，直接开始。']).map(t=>`<li>${t}</li>`).join('');};
pick($('#nt'),v=>{on.has(v)?on.delete(v):on.add(v);night();});
// 谁赢
let sw=1,rz='n';const winner=(s,z)=>s?(z==='1'?'th':'sn'):'qu';
const win=()=>{$$('#win [data-s]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===sw));$$('#win [data-z]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===rz));const w=winner(sw,rz);$('#wr').innerHTML=`<div class="res ${w}"><b>${w==='th'?'罗泽独自获胜':FAC[w]+'获胜'}</b>${w==='th'?'两个都活着，其他人全输':w==='sn'?'白雪公主活了下来':'白雪公主死了'}</div>`;};
$('#win').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)sw=+b.dataset.s;else rz=b.dataset.z;win();};
// 角色
const like=(a,m)=>a&&m?'苹果和蘑菇都喜欢':a?'喜欢苹果':m?'喜欢蘑菇':'都不喜欢';
const roles=k=>{btns($('#rf'),[['','全部'],['sn','白雪公主'],['qu','女王'],['th','第三']],v=>v===k);$('#rl').innerHTML=ROLES.map((r,i)=>[r,i]).filter(([r])=>!k||r[1]===k).map(([[n,f,a,m,t],i])=>`<div class="${f}"><i class="im r" data-i="${i}"></i><p><b>${n}</b><span class="tag">${FAC[f]}</span><span class="tag o">${like(a,m)}</span><br>${t}</p></div>`).join('');paint();};
pick($('#rf'),roles);
$('#xl').innerHTML=XROLES.map(([n,f,l,t])=>`<tr class="${f}"><td><b>${n}</b><br><span class="tag">${FAC[f]}</span><span class="tag o">${l}</span><br>${t}</td></tr>`).join('')+'<tr><td class="mut">扩充还有 1 位喜欢蘑菇的小矮人，属于白雪公主阵营，没有能力，名字看实体卡。</td></tr>';
// 推理：奈维可以说谎，所以怎样都有可能
const ans={a:'',m:''},maybe=(r,a)=>r[0]==='奈维'||(a.a===''||+a.a===r[2])&&(a.m===''||+a.m===r[3]);
const guess=()=>{$$('[data-q]').forEach(e=>btns(e,[['','没问'],['1','竖着'],['0','横着']],v=>v===ans[e.dataset.q]));$('#who').innerHTML=ROLES.map(r=>`<span class="${r[1]}${maybe(r,ans)?'':' no'}">${r[0]}</span>`).join('');const n=ROLES.filter(r=>maybe(r,ans)).length;$('#wn').textContent=n===9?'还没有线索，九个都有可能。':`还有 ${n} 个可能。奈维会说谎，所以一直留着；这局没用到的角色自己排除。`;};
$$('[data-q]').forEach(e=>pick(e,v=>{ans[e.dataset.q]=v;guess();}));
$('#cl').innerHTML=CARDS.map(([n,i,g,t])=>`<div${i===''?' style="grid-template-columns:minmax(0,1fr);padding-left:16px"':''}>${i===''?'':`<i class="im c" data-i="${i}"></i>`}<p><b>${n}</b>${g.map(x=>`<span class="tag o">${x}</span>`).join('')}${g.length?'<br>':''}${t}</p></div>`).join('');
setup(6);night();win();guess();roles('');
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
