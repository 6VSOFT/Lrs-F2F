const VER='c11'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s);
// img/toons.webp 是 6 列 5 排的动物图，照这个顺序排
const ART='mosquito spider grasshopper ladybug firefly salamander groundhog rat goldfish mole hen raccoon panther opossum mongoose capybara crow coyote clownfish fox crab gorilla vulture zebra shark rhino hippo starfish swordfish'.split(' ');
const pos=k=>{const i=ART.indexOf(k);return `${i%6*20}% ${Math.floor(i/6)*25}%`;};
const paint=el=>el.querySelectorAll('.t').forEach(e=>e.style.backgroundPosition=pos(e.dataset.t));
// 等级、名字、图、基本名气、效果、分类：f 鱼 p 加分 m 翻牌时移动 d 招募和解雇。等级或名气是 '' 表示没查到
const TOONS=[
[0,'蚊子','mosquito',0,'没有效果。每人有 2 张。',''],
[0,'蜘蛛','spider',1,'同一列在它下面的牌，每张 +1。','p'],
[0,'蚱蜢','grasshopper',1,'同一列在它上面的牌，每张 +1。','p'],
[0,'瓢虫','ladybug',1,'解雇和它相邻的牌，只要付 3，不用付 5。','d'],
[0,'萤火虫','firefly',1,'算完名气后，如果只有你最低，+2。','p'],
[1,'水螈','salamander',3,'紧接着翻开的牌如果等级是 1 或 0，把那张返回。','m'],
[2,'土拨鼠','groundhog',3,'市场阶段结束后，如果它在第 1 格或第 6 格，解雇它。','d'],
[3,'老鼠','rat',1,'叠在上一张放下的牌上。解雇它这一叠里的牌，少付 1。','md'],
[4,'金鱼','goldfish',1,'每有 1 张鱼就 +1，自己也算。不能被翻面。','fp'],
[5,'鼹鼠','mole',3,'放在下排时，叠到正上方那张牌上，空格再翻 1 张补上。','m'],
[6,'母鸡','hen',0,'每有 1 张等级 6 或以上的牌就 +1，自己也算。','p'],
[8,'浣熊','raccoon',3,'招募它时，可以免费拿走任何人解雇的 1 张牌。','d'],
[9,'黑豹','panther','','叠在上一张放下的牌上。招募它时，要免费解雇自己牌阵里正面的 1 张牌。','md'],
[10,'负鼠','opossum',2,'你解雇的牌里，每有一对相同的就 +2。它不能被解雇。','p'],
[11,'猫鼬','mongoose',2,'解雇自己牌堆最底下那张，再从明星牌堆拿最上面 1 张，放到自己牌堆顶。','d'],
[12,'水豚','capybara',2,'牌堆里至少还剩 3 张牌，+4。','p'],
[13,'乌鸦','crow',2,'它被解雇时，可以免费招募市场里的 1 张牌，再补满市场。','d'],
[14,'郊狼','coyote',5,'把上一张放下的牌返回，自己站到那一格。那张不能返回的话，就叠在它上面。郊狼不能被返回。','m'],
[15,'小丑鱼','clownfish',3,'和至少 1 张鱼相邻，+2。不能被翻面。','fp'],
[16,'狐狸','fox','','任何人的牌阵里有母鸡，+3。','p'],
[17,'螃蟹','crab',5,'放在中间那一列时，马上返回。','m'],
[19,'大猩猩','gorilla',5,'放在上排时，下一张牌放到它的上面，等于多翻 1 张。','m'],
[20,'秃鹫','vulture',6,'市场阶段结束后，解雇你牌阵里等级最低的牌。','d'],
[21,'斑马','zebra',5,'把牌阵里等级最低的牌返回，自己站到那一格。斑马不能被返回。','m'],
[22,'鲨鱼','shark',3,'你牌阵里每有 1 张鱼就 +1。鲨鱼自己不算鱼。','p'],
[23,'犀牛','rhino',1,'每和 1 张等级是单数的牌相邻，+3。','p'],
[24,'河马','hippo',0,'牌堆里每剩 1 张牌，+2。','p'],
['','海星','starfish','','叠在上一张放下的牌上，把那张翻成背面。鱼不会被翻面。','fm'],
['','剑鱼','swordfish',8,'把之前放下的牌翻成背面，翻哪几张看实体卡。鱼不会被翻面。','fm'],
];
const KIND=[['','全部'],['f','鱼'],['p','会加分'],['m','改变翻牌'],['d','招募和解雇']];
const show=k=>{$('.ch').innerHTML=KIND.map(([v,n])=>`<button data-k="${v}" aria-pressed="${v===k}">${n}</button>`).join('');
 $('#cd').innerHTML=TOONS.filter(t=>t[5].includes(k)).map(([r,n,a,f,e])=>`<div class="k"><i class="t" data-t="${a}"></i>${r===''?'':`<em>${r}</em>`}<p><b>${n}</b>${f===''?'<u class="w">名气看实体卡</u>':`<u>名气 ${f}</u>`}${r===''?' <u class="w">等级看实体卡</u>':''}<br>${e}</p></div>`).join('');paint($('#cd'));};
$('.ch').onclick=e=>{const b=e.target.closest('button');if(!b)return;show(b.dataset.k);$(`.ch [data-k="${b.dataset.k}"]`).focus();};
paint(document);show('');
const FULL=()=>show(''); // 搜索前先列出全部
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
