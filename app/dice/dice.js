const VER='d12'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IDS=Object.keys(H),TABS=[['skills','技能'],['states','状态'],['cards','卡牌'],['panels','面板图']];
for(const h of IDS){const x=H[h];x.id=h;x.deck=[...x.k.filter(k=>k[4]).map(k=>[k[0]+' II',1,M,k[4][0],k[4][1]+(k[5]?`。新增「${k[5][0]}」：${k[5][2]}`:'')]),...x.c,...common];}
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch{return d;}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
let match=[].concat(load('dice-match',[])).filter(h=>H[h]),flt={t:'',w:'',c:''},q='',dh='',dice=[];
const imgOf=(h,n)=>CARDIMG[h][n]||COMMONIMG[n];
// —— 小零件 ——
const die=(h,c,n)=>`<span class="d" style="background-image:url(img/d-${H[h].s[c][2]}.webp)">${n?`<i>${n}</i>`:''}</span>`;
const combo=(h,s)=>`<div class="co">${s[0]==='='?`<em>${s.slice(1)}</em>`:`<span class="co" style="margin:0" role="img" aria-label="${[...s].map(c=>H[h].s[c][0]).join('、')}">${[...s].map(c=>die(h,c)).join('')}</span>`}</div>`;
// 文字里的状态名可以点开看说明
const terms=(h,s)=>{const re=new RegExp(H[h].st.map(x=>x[0]).join('|'),'g');return esc(s).replace(re,m=>`<button class="tm" data-tip="${h}:${m}">${m}</button>`);};
const faces=h=>`<ul class="faces" aria-label="骰面">${[...H[h].f].map((c,i)=>`<li class="face">${die(h,c,i+1)}${H[h].s[c][0]}</li>`).join('')}</ul>`;
const dmg=k=>{const a=k[3],b=k[4]&&k[4][2];return a||b?`<b>${b&&b!==a?`${a} → ${b}`:a} 伤害</b>`:'';};
const tag=t=>t?`<span class="tag">${t}</span>`:'';
const skill=(h,k,link)=>`<li class="it ${k[6]==='终极'?'ult':''}"${link?` data-h="${h}"`:''}><div class="hh"><h3>${k[0]}${tag(k[6])}${link?tag(H[h].n):''}</h3>${dmg(k)}</div>${k[1]==='=被动'?'':combo(h,k[1])}<p>${terms(h,k[2])}</p>${k[4]?`<div class="up"><p><b>II · ${k[4][0]}CP</b>　${terms(h,k[4][1])}</p>${k[5]?`<h4>${k[5][0]}<span class="tag">II 新增</span></h4>${combo(h,k[5][1])}<p>${terms(h,k[5][2])}</p>`:''}</div>`:''}</li>`;
const state=(h,s,link)=>`<li class="it"${link?` data-h="${h}"`:''}><h3>${s[0]}${link?tag(H[h].n):''}</h3><p class="meta">${s[1]}</p><p>${s[2]}</p></li>`;
const thumb=(h,i,n)=>`<button class="th" data-pic="${h}:${i}" aria-label="看大图：${esc(n)}"><img src="img/t-${i}.webp" alt="" loading="lazy" width="150" height="${/p\d$/.test(i)?200:210}"></button>`;
const card=(h,c,who)=>`<li class="it cd"${who?` data-h="${h}"`:''}>${thumb(h,imgOf(h,c[0]),c[0])}<div><h3>${c[0]}${who?tag(who):''}</h3><p class="meta">${TYPES[c[1]]} · ${c[2]}${c[3]==null?'':` · ${c[3]}CP`}</p><p>${terms(h,c[4])}</p></div></li>`;
const top_=(t,s)=>`<div class="w top"><button class="logo" data-do="fresh" aria-label="检查最新版本并刷新" title="检查最新版本并刷新"><img src="icon-192.png" alt="" width="44" height="44"></button><b>${t}${s?`<small>${s}</small>`:''}</b><button class="ib" data-do="apps">切换</button></div>`;
const ord=()=>match.length>1?match:IDS;
// —— 每一页 ——
// 快速入门的练习：h 英雄，d 五颗点数，k 留下第几颗，n 投了几次
let pr={h:IDS[0],d:[],k:[],n:0};
const V={
 start(){const im=i=>`<span class="si" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%" aria-hidden="true"></span>`,st=(i,n,t)=>`<li class="it cd">${im(i)}<div><h3>${n}</h3><p>${t}</p></div></li>`,tb=(hd,rows)=>`<table class="tb"><thead><tr>${hd.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`,ul=l=>`<ul class="bl">${l.map(x=>`<li>${x}</li>`).join('')}</ul>`,bx=(t,k='')=>`<div class="fb ${k}">${t}</div>`,ar='<div class="fa" aria-hidden="true">↓</div>',two=(a,x,b,y)=>`<div class="f2"><div><b>${a}</b>${x}</div><div><b>${b}</b>${y}</div></div>`;
  return `${top_('快速入门','第一次玩，看这一页就能开始')}<main class="w" id="m" tabindex="-1"><img src="img/s-hero.webp" alt="" width="1080" height="540" style="width:100%;display:block;border-radius:12px"><h1 style="margin:18px 0 8px">投骰子，把对手打到 0</h1><p>每人一位英雄，50 点生命。轮流投 5 颗骰子，用投出的图案发动技能。对手的生命先到 0，你就赢。两个人同时到 0，算平手。</p>
<h2>开局准备</h2>${ul(['每人选一位英雄，拿他的面板、卡牌、骰子和标记。','生命调到 <b>50</b>，CP 调到 <b>2</b>。CP 是用来出牌的点数，最多 15。','洗匀卡牌，每人抽 <b>4 张</b>。','各投 1 颗骰子，最大的人先开始。'])}
<h2>一回合 8 步</h2><ul class="list" style="margin-top:0">${st(0,'1 维持','有些状态在这时发生，例如扣血。照状态上的字做。')}${st(1,'2 收入','拿 1 CP，抽 1 张牌。先开始的人，第一回合跳过这一步。')}${st(2,'3 主要阶段','可以出主要阶段卡、升级技能，或卖牌。卖 1 张拿 1 CP。')}${st(3,'4 进攻投掷','投 5 颗骰子，最多投 3 次。每次可以留下喜欢的，重投其他的。')}${st(4,'5 选对手','两个人玩就跳过。多人玩才要决定打谁。')}${st(5,'6 防御投掷','被打的人投防御骰，只投 1 次，不能重投。然后算伤害。')}${st(2,'7 主要阶段','和第 3 步一样，再来一次。')}${st(6,'8 弃牌','手牌超过 6 张，就卖到剩 6 张。每张拿 1 CP。')}</ul>
<h2>流程图：进攻</h2><div class="fl">${bx('投 5 颗骰子')}${ar}${bx('满意了吗？','q')}${ar}${two('还没','留下喜欢的，重投其他的。一共最多投 3 次','满意了','停下来')}${ar}${bx('有技能的图案对得上吗？','q')}${ar}${two('没有','这回合没有进攻，去第 7 步','有','选 1 个技能发动')}${ar}${bx('是普通伤害吗？','q')}${ar}${two('是','对手投防御骰，再扣血','不是','照下面的表，对手可能不能防御')}</div>
<p style="margin-top:12px">不知道投出什么？点 5 颗骰子，就列出能发动的技能。</p><div class="chips"><a class="chip" href="#/dice">打开骰子查技能</a></div>
<h2>练习投一次</h2><p>点骰子留下它，再重投其他的。</p><div class="chips">${IDS.map(h=>`<button class="chip" data-ph="${h}" aria-pressed="${h===pr.h}">${H[h].n}</button>`).join('')}</div>
<div class="tray" data-h="${pr.h}" style="margin-top:16px">${[0,1,2,3,4].map(i=>pr.d[i]?`<button data-lock="${i}" aria-pressed="${pr.k.includes(i)}" ${pr.n>2?'disabled':''} aria-label="${H[pr.h].s[H[pr.h].f[pr.d[i]-1]][0]}，${pr.d[i]} 点${pr.k.includes(i)?'，留下':''}">${die(pr.h,H[pr.h].f[pr.d[i]-1],pr.d[i])}</button>`:'<span class="em"></span>').join('')}</div>
<p style="margin-top:12px;font-weight:700" role="status">${!pr.n?'还没投':pr.n<3?`投了 ${pr.n} 次，留下 ${pr.k.length} 颗`:'投了 3 次，不能再投'}</p><div class="chips"><button class="btn" data-do="proll" ${pr.n>2||pr.k.length>4?'disabled':''}>${pr.n?'重投其他的':'投 5 颗'}</button>${pr.n?'<button class="chip" data-do="pnew">重新练习</button>':''}</div>
${pr.n?(r=>`<div class="it" style="margin-top:14px"><h3>现在能发动</h3><p>${r.ok.length?r.ok.map(o=>o.n+(o.up?'（要先升级）':'')).join('、'):'没有'}</p>${r.near.length&&pr.n<3?`<h3 style="margin-top:12px">还差 1 颗</h3>${r.near.map(o=>`<p>${o.n}：${o.need}</p>`).join('')}`:''}</div>`)(solve(pr.h,pr.d)):''}
<h2>卡牌什么时候能出</h2>${tb(['卡牌','什么时候'],[['主要阶段','自己的第 3 步和第 7 步'],['投掷阶段','有人投骰子的时候，别人的回合也可以'],['瞬时','任何时候'],['英雄升级','自己的第 3 步和第 7 步']])}
<h2>升级技能</h2><ul class="list" style="margin-top:0">${st(7,'把升级卡盖在技能上','可以跳过 II，直接升到 III，要付 III 的全部费用。')}</ul><p style="margin-top:12px"><b style="color:var(--a)">例子：</b>II 要 1 CP，III 要 2 CP。已经升到 II，再升到 III，只付相差的 1 CP。</p>
<h2>五种伤害</h2>${tb(['伤害','能投防御骰吗','能用效果避免吗','能加伤害吗'],[['普通','可以','可以','可以'],['不可防御','不行','可以','可以'],['真实','不行','可以','不行'],['附属','不行','可以','不行'],['终极','不行','不行','可以']])}
<h2>回血</h2><ul class="list" style="margin-top:0">${st(8,'最多比开局多 10 点','开局 50，最多回到 60。')}</ul>
<h2>三个人、四个人玩</h2>${ul(['<b>三个人：</b>每人 35 点生命。选谁打都可以，打生命最高的人，可以抽 1 张牌。','<b>两队，四个人：</b>队友共用 50 点生命。第 5 步投 1 颗骰子决定打谁。'])}${tb(['投出','打谁'],[['1、2','左边的对手'],['3、4','右边的对手'],['5','对手那队决定'],['6','自己选']])}
<h2>常见错误</h2>${ul(['忘记拿收入。每回合开始先拿 1 CP、抽 1 张牌。','防御投了好几次。防御只能投 1 次。','一次发动两个技能。每回合进攻只能选 1 个。','把终极技能拿去防御。终极不能防御。','手牌太多不卖。第 8 步要卖到 6 张。'])}
<p style="margin-top:20px"><a class="btn go" href="#/">选英雄</a></p></main>`;},
 home:()=>`${top_('Dice Throne','英雄速查')}<main class="w" id="m" tabindex="-1"><a class="qs" href="#/start"><b>快速入门</b><span>第一次玩？<br>一回合 8 步，边看边玩</span></a><h1 style="margin:20px 0 16px">选英雄</h1><div class="heroes">${IDS.map(h=>`<a class="tile" data-h="${h}" href="#/h/${h}"><img src="img/h-${h}.webp" alt="" width="640" height="512"><span><b>${H[h].n}</b>${H[h].t}</span></a>`).join('')}</div>
<footer><p>按实拍卡牌整理，效果是概括，不是卡面原文；有出入时以实体卡为准。插图是原创重绘，不是官方美术。</p><p>蜘蛛侠只收录到 31 张卡，可能还缺 1 张。快速入门按中文教学影片和英文规则整理。</p><p>申明：研究学习用途，版权归原作者。非官方工具。</p><p>版本 ${VER}</p></footer></main>`,
 hero(h,t){const x=H[h];return `<div data-h="${h}"><div class="hd"><div class="w"><div class="top"><a class="ib" href="#/" style="background:none;border-color:#ffffff73">首页</a><nav class="sw" style="flex:1" aria-label="切换英雄">${ord().concat(ord().includes(h)?[]:[h]).map(i=>`<a href="#/h/${i}/${t}" data-rep ${i===h?'aria-current="page"':''}>${H[i].n}</a>`).join('')}</nav></div><div class="intro"><h1>${x.full}</h1><p>${x.t}</p><p class="mut">${x.m}</p></div></div></div>
<div class="stick"><div class="w">${faces(h)}<nav class="tabs" aria-label="资料分页">${TABS.map(([k,n])=>`<a href="#/h/${h}/${k}" data-rep data-keep ${k===t?'aria-current="page"':''}>${n}</a>`).join('')}</nav></div></div>
<main class="w" id="m" tabindex="-1">${this[t](h)}</main></div>`;},
 skills:h=>`<ul class="list">${H[h].k.map(k=>skill(h,k)).join('')}</ul>`,
 states:h=>`<ul class="list">${H[h].st.map(s=>state(h,s)).join('')}</ul>`,
 cards(h){const u=i=>[...new Set(H[h].deck.map(c=>c[i]))].filter(v=>v!=null).sort(),sel=(k,n,a,f)=>`<label>${n}<select data-flt="${k}"><option value="">全部</option>${a.map(v=>`<option value="${v}" ${String(v)===flt[k]?'selected':''}>${f(v)}</option>`).join('')}</select></label>`;
  for(const [k,i] of [['t',1],['w',2],['c',3]])if(flt[k]&&!u(i).some(v=>String(v)===flt[k]))flt[k]='';
  const l=H[h].deck.filter(c=>(!flt.t||String(c[1])===flt.t)&&(!flt.w||c[2]===flt.w)&&(!flt.c||String(c[3])===flt.c));
  return `<div class="flt">${sel('t','类型',u(1),v=>TYPES[v])}${sel('w','时机',u(2),v=>v)}${sel('c','费用',u(3),v=>v+'CP')}</div><p class="mut" style="margin-top:12px" role="status">${l.length?`${l.length} / ${H[h].deck.length} 张`:'没有符合条件的卡牌，换个条件试试。'}</p><ul class="list" style="margin-top:8px">${l.map(c=>card(h,c)).join('')}</ul>`;},
 panels:h=>`<div class="pn">${PANELS[h].map(([i,n])=>`<figure>${thumb(h,i,n)}<figcaption>${n}</figcaption></figure>`).join('')}</div>`,
 match:()=>`${top_('本局对战','对手的防御、状态和终极技能')}<main class="w" id="m" tabindex="-1"><p>点选本局上场的英雄。选好 2 位以上，英雄页顶部就只在他们之间切换。</p><div class="chips">${IDS.map(h=>`<button class="chip" data-m="${h}" aria-pressed="${match.includes(h)}">${H[h].n}</button>`).join('')}${match.length?'<button class="chip" data-do="mclear" style="border-color:transparent;text-decoration:underline">清空</button>':''}</div>
${match.map(h=>{const x=H[h],row=(k,n)=>`<h3>${k[0]}${tag(n)}</h3>${k[1]==='=被动'?'':combo(h,k[1])}<p>${terms(h,k[2])}</p>${k[4]?`<p><b style="color:var(--a)">II</b>　${terms(h,k[4][1])}</p>`:''}`;return `<section class="ms" data-h="${h}"><a href="#/h/${h}">${x.n}<small>全部资料</small></a><div>${['防御','被动','终极'].flatMap(t=>x.k.filter(k=>k[6]===t).map(k=>row(k,t))).join('')}<h3 style="margin-top:18px">状态效果</h3>${x.st.map(s=>`<p><b style="color:var(--a)">${s[0]}</b>　<span class="mut">${s[1]}</span><br>${s[2]}</p>`).join('')}</div></section>`;}).join('')}</main>`,
 dice(){if(!H[dh]||!ord().includes(dh)){dh=ord()[0];dice=[];}const x=H[dh],r=dice.length===5?solve(dh,dice):null,f=n=>x.f[n-1];
  const row=(o,near)=>`<li class="it ${o.k==='终极'?'ult':''}"><div class="hh"><h3>${o.n}${tag(o.k)}${o.up?`<span class="tag">需先升级 ${o.up} II</span>`:''}</h3></div>${combo(dh,o.c)}${near?`<p><b style="color:var(--a)">再要 1 颗：${o.need}</b></p>`:o.now?`<p><b style="color:var(--a)">${o.now}</b></p>`:''}<p>${terms(dh,o.e)}</p>${o.e2?`<p><b style="color:var(--a)">II</b>　${terms(dh,o.e2)}</p>`:''}</li>`;
  return `${top_('骰子查技能','点选投出的 5 颗骰子')}<main class="w" id="m" tabindex="-1" data-h="${dh}"><nav class="chips" style="margin-top:4px" aria-label="选英雄">${ord().map(h=>`<button class="chip" data-dh="${h}" aria-pressed="${h===dh}">${H[h].n}</button>`).join('')}</nav>
<div class="pick" style="margin-top:20px">${[1,2,3,4,5,6].map(n=>`<button data-add="${n}" ${dice.length>4?'disabled':''} aria-label="加一颗 ${n} 点，${x.s[f(n)][0]}">${die(dh,f(n),n)}${x.s[f(n)][0]}</button>`).join('')}</div>
<p style="margin-top:18px;font-weight:700" role="status">${dice.length<5?`已选 ${dice.length} / 5 颗`:'已选 5 颗，点一颗可以拿掉重选'}</p>
<div class="tray">${[0,1,2,3,4].map(i=>dice[i]?`<button data-del="${i}" aria-label="拿掉 ${dice[i]} 点">${die(dh,f(dice[i]),dice[i])}</button>`:'<span class="em"></span>').join('')}</div>${dice.length?'<div class="chips"><button class="chip" data-do="dclear">全部重选</button></div>':''}
${r?`<h2>现在能发动</h2>${r.ok.length?`<ul class="list" style="margin-top:0">${r.ok.map(o=>row(o)).join('')}</ul>`:'<p>没有能发动的进攻技能。</p>'}<h2>还差 1 颗</h2>${r.near.length?`<ul class="list" style="margin-top:0">${r.near.map(o=>row(o,1)).join('')}</ul>`:'<p>没有只差 1 颗的技能。</p>'}`:''}</main>`;},
 search:()=>`${top_('搜索','所有英雄的技能、状态和卡牌')}<main class="w" id="m" tabindex="-1"><label class="mut">输入名称或效果<input type="search" id="q" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></label><div id="res">${results()}</div></main>`,
 cmp(){const u=h=>H[h].k.find(k=>k[6]==='终极'),mx=Math.max(...IDS.map(h=>u(h)[3]));
  return `${top_('英雄对比')}<main class="w" id="m" tabindex="-1"><h2 style="margin-top:12px">终极技能的固定伤害</h2><p class="mut">不含投骰和其他加成。</p>${IDS.map(h=>`<div class="r"><span>${H[h].n}</span><div><i class="sg t2" style="width:${u(h)[3]/mx*100}%"></i></div><b>${u(h)[3]}</b></div>`).join('')}
<h2>牌组构成（张）</h2>${IDS.map(h=>`<div class="r"><span>${H[h].n}</span><div>${TYPES.map((t,i)=>{const n=H[h].deck.filter(c=>c[1]===i).length;return n?`<i class="sg t${i}" style="font-style:normal;width:${n/32*100}%" title="${t} ${n} 张">${n}</i>`:'';}).join('')}</div><b>${H[h].deck.length}</b></div>`).join('')}<div class="key">${TYPES.map((t,i)=>`<span><i class="t${i}"></i>${t}</span>`).join('')}</div>
<h2>难度和打法</h2><ul class="list" style="margin-top:0">${IDS.map(h=>`<li class="it" data-h="${h}"><h3>${H[h].n}</h3><p class="meta">${H[h].m}</p><p>${H[h].t}</p></li>`).join('')}</ul></main>`;}
};
// —— 骰子查技能 ——
// 顺子：小顺子 4 个连续点数，大顺子 5 个；返回还缺几颗、缺的那颗可以是哪些点数
const straight=(d,len)=>{let best=9,need=new Set();for(let a=1;a+len-1<=6;a++){const miss=[];for(let v=a;v<a+len;v++)if(!d.includes(v))miss.push(v);if(miss.length<best){best=miss.length;need=new Set();}if(miss.length===best&&best===1)need.add(miss[0]);}return{miss:best,need:[...need].sort()};};
function solve(h,d){const x=H[h],have={};for(const n of d){const c=x.f[n-1];have[c]=(have[c]||0)+1;}const ok=[],near=[];
 const one=(n,c,e,k,o)=>{
  if(c[0]==='='){const s=[['小顺子',4],['大顺子',5]].filter(([t])=>c.includes(t)).map(([t,l])=>[t,straight(d,l)]),got=s.filter(([,r])=>!r.miss).pop();
   if(got)ok.push({n,c,e,k,...o,now:`投出了${got[0]}`});
   const nx=s.filter(([,r])=>r.miss===1);if(nx.length)near.push({n,c,e,k,...o,need:nx.map(([t,r])=>`${r.need.join(' 或 ')} 点成${t}`).join('；')});return;}
  const w={};for(const f of c)w[f]=(w[f]||0)+1;const lack=Object.entries(w).filter(([f,m])=>(have[f]||0)<m),miss=lack.reduce((a,[f,m])=>a+m-(have[f]||0),0);
  if(!miss){let now='';const m=e.match(/^3\/4\/5 个.+?：(\d+)\/(\d+)\/(\d+) 伤害/),m2=o.e2&&o.e2.match(/^(\d+)\/(\d+)\/(\d+) 伤害/),i=have[c[0]]-2;if(m)now=`${have[c[0]]} 个${x.s[c[0]][0]}：${m[i]} 伤害${m2?`，升级后 ${m2[i]} 伤害`:''}`;ok.push({n,c,e,k,...o,now});}
  else if(miss===1){const f=lack[0][0];near.push({n,c,e,k,...o,need:`${x.s[f][0]}（${[1,2,3,4,5,6].filter(n=>x.f[n-1]===f).join('、')} 点）`});}
 };
 for(const k of x.k){if(k[6]==='防御'||k[6]==='被动')continue;one(k[0],k[1],k[2],k[6],{e2:k[4]&&k[4][1]});if(k[5])one(k[5][0],k[5][1],k[5][2],'',{up:k[0]});}
 return{ok:ok.sort((a,b)=>(b.k==='终极')-(a.k==='终极')),near};}
// —— 搜索 ——
function results(){const s=q.trim().toLowerCase();
 if(!s)return `<h2>常查的状态</h2>${IDS.map(h=>`<div data-h="${h}" style="margin-top:14px"><b>${H[h].n}</b><div class="chips" style="margin-top:6px">${H[h].st.map(x=>`<button class="chip" data-q="${x[0]}">${x[0]}</button>`).join('')}</div></div>`).join('')}`;
 const has=a=>a.flat(9).filter(v=>typeof v==='string').join('\n').toLowerCase().includes(s),o={st:[],k:[],c:[]};
 for(const h of IDS){const x=H[h];for(const t of x.st)if(has(t))o.st.push([t[0],state(h,t,1)]);
  for(const k of x.k)if(has([k[0],k[2],k[4]||'',k[5]?[k[5][0],k[5][2]]:'',k[6]||'']))o.k.push([k[0],skill(h,k,1)]);
  for(const c of x.deck)if(c[1]&&has([c[0],c[4]]))o.c.push([c[0],card(h,c,x.n)]);}
 for(const c of common)if(has([c[0],c[4]]))o.c.push([c[0],card(IDS[0],c,'通用').replace(/ data-h="\w+"/,'')]);
 const best=a=>a.map((r,i)=>[r[0].toLowerCase().includes(s)?0:1,i,r[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]).join(''),n=o.st.length+o.k.length+o.c.length;
 return n?`<p class="mut" style="margin-top:12px" role="status">找到 ${n} 条</p>`+[['状态',o.st],['技能',o.k],['卡牌',o.c]].filter(x=>x[1].length).map(([t,a])=>`<h2>${t}（${a.length}）</h2><ul class="list" style="margin-top:0">${best(a)}</ul>`).join(''):'<p class="none" role="status">没有找到。换个短一点的词，例如“连击”“防止”“抽”。</p>';}
function hilite(){const s=q.trim().toLowerCase(),r=$('#res');if(!s||!r)return;const w=document.createTreeWalker(r,4),a=[];while(w.nextNode())if(!w.currentNode.parentNode.closest('h2,.tag,.meta,[role=status]'))a.push(w.currentNode);
 for(const t of a){let n=t,i;while((i=n.data.toLowerCase().indexOf(s))>=0){const m=n.splitText(i);n=m.splitText(s.length);const k=document.createElement('mark');m.replaceWith(k);k.append(m);}}}
// —— 路由：#/ 英雄　#/h/英雄/分页　#/match　#/dice　#/search　#/cmp　#/start ——
const NAV=[['','英雄','<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.5-6 8-6s8 2 8 6"/>'],['match','本局','<path d="M4 4l12 12M20 4L8 16M5 15l4 4M3 21l3-3M19 15l-4 4M21 21l-3-3"/>'],['dice','骰子','<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>'],['search','搜索','<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'],['cmp','对比','<path d="M5 20v-8M12 20V4M19 20v-12"/>']];
let pos={},cur='',linked=false;
const parse=()=>{const [a,b,c]=location.hash.replace(/^#\/?/,'').split('/');return a==='h'&&H[b]?['hero',b,TABS.some(t=>t[0]===c)?c:'skills']:['match','dice','search','cmp','start'].includes(a)?[a]:['home'];};
function draw(){const [p,...a]=parse();$('#app').innerHTML=V[p](...a);const on=['home','hero','start'].includes(p)?'':p;
 $('.nav').innerHTML=`<div>${NAV.map(([k,n,d])=>`<a href="#/${k}" ${k===on?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${n}</a>`).join('')}</div>`;
 document.title=(p==='hero'?H[a[0]].n+' · ':'')+'Dice Throne · 英雄速查';if(p==='search')hilite();const s=$('.sw [aria-current]');if(s)s.parentNode.scrollLeft=s.offsetLeft-s.parentNode.offsetLeft-60;}
function route(){const k=location.hash;draw();scrollTo(0,linked?0:pos[k]||0);if(linked)$('#m').focus({preventScroll:true});linked=false;cur=k;}
addEventListener('scroll',()=>{if(location.hash===cur)pos[cur]=scrollY;},{passive:true});addEventListener('hashchange',route);
if('scrollRestoration' in history)history.scrollRestoration='manual';
// —— 弹窗：手机的返回键先关弹窗，不离开页面 ——
const openDlg=d=>{if(!d.open){d.showModal();history.pushState({dlg:1},'');}},shutDlg=()=>{if(document.querySelector('dialog[open]'))history.back();};
addEventListener('popstate',()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
for(const d of document.querySelectorAll('dialog')){d.addEventListener('cancel',e=>{e.preventDefault();shutDlg();});d.addEventListener('click',e=>{if(e.target===d)shutDlg();});}
let seq=[],at=0,ph='';
function pic(i){at=(i+seq.length)%seq.length;const [n,l]=seq[at];zoom(false);$('#off').hidden=true;const e=$('#pic');e.onerror=()=>{e.onerror=null;e.src=`img/t-${n}.webp`;$('#off').hidden=false;};e.src=`img/f-${n}.webp`;e.alt=l;$('#cap').textContent=`${l}（${at+1} / ${seq.length}）`;}
function zoom(on=!$('#pane').classList.contains('big')){const p=$('#pane');p.classList.toggle('big',on);$('[data-do=zoom]').textContent=on?'适合屏幕':'放大';p.scrollTop=0;p.scrollLeft=on?(p.scrollWidth-p.clientWidth)/2:0;}
function openPic(h,i){const a=[...document.querySelectorAll('#app [data-pic]')].map(b=>{const [,n]=b.dataset.pic.split(':');return[n,b.getAttribute('aria-label').slice(4)];});seq=a.length?a:[[i,'']];pic(Math.max(0,seq.findIndex(x=>x[0]===i)));openDlg($('#box'));}
function tip(h,n){const s=H[h].st.find(x=>x[0]===n);$('#tip').dataset.h=h;$('#tipn').textContent=n;$('#tipm').textContent=`${H[h].n} · ${s[1]}`;$('#tipt').textContent=s[2];openDlg($('#tip'));}
let tst;function toast(t){let e=$('#toast');if(!e){e=document.createElement('p');e.id='toast';e.setAttribute('role','status');document.body.append(e);}e.textContent=t;e.hidden=false;clearTimeout(tst);tst=setTimeout(()=>{e.hidden=true;},3500);}
let fresh=false;
async function refresh(){if(fresh)return;fresh=true;$('.logo')?.classList.add('spin');toast('正在检查最新版本…');
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000),r=await fetch('sw.js?t='+Date.now(),{cache:'no-store',signal:c.signal});clearTimeout(t);if(!r.ok)throw 0;
  const g=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
  if(g){await g.update();const w=g.installing||g.waiting;if(w&&w.state!=='activated')await new Promise(ok=>{const e=setTimeout(ok,15000);w.addEventListener('statechange',()=>{if(w.state==='activated'||w.state==='redundant'){clearTimeout(e);ok();}});});}
  location.reload();
 }catch(e){fresh=false;$('.logo')?.classList.remove('spin');toast('连不上网，没有更新。现有资料可以继续查。');}}
const DO={apps(){$('#ahome').hidden=parse()[0]==='home';openDlg($('#apps'));},tohome(){document.querySelectorAll('dialog[open]').forEach(d=>d.close());history.replaceState(null,'','#/');route();$('#m').focus({preventScroll:true});},fresh:refresh,close:shutDlg,zoom:()=>zoom(),prev:()=>pic(at-1),next:()=>pic(at+1),mclear(){match=[];store('dice-match',match);draw();},dclear(){dice=[];draw();},proll(){if(pr.n>2)return;pr.d=[0,1,2,3,4].map(i=>pr.k.includes(i)?pr.d[i]:1+Math.floor(Math.random()*6));pr.n++;draw();($('[data-do=proll]:not(:disabled)')||$('[data-do=pnew]')).focus({preventScroll:true});},pnew(){pr={h:pr.h,d:[],k:[],n:0};redraw('[data-do=proll]');}};
// 重画后把焦点放回同一个按钮
const redraw=s=>{draw();$(s)?.focus({preventScroll:true});};
document.addEventListener('click',e=>{
 const l=e.target.closest('a[href^="#"]');if(l){const y=$('.stick');if(l.hasAttribute('data-rep')){e.preventDefault();if(l.getAttribute('href')===location.hash)return;const top=l.hasAttribute('data-keep')&&y?Math.min(scrollY,y.previousElementSibling.offsetHeight):0;history.replaceState(null,'',l.getAttribute('href'));cur=location.hash;draw();scrollTo(0,top);$('#m').focus({preventScroll:true});}else linked=true;return;}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.do)DO[d.do]();else if(d.tip)tip(...d.tip.split(':'));else if(d.pic)openPic(...d.pic.split(':'));
 else if(d.m){match=IDS.filter(h=>h===d.m?!match.includes(h):match.includes(h));store('dice-match',match);redraw(`[data-m=${d.m}]`);}
 else if(d.dh){if(dh!==d.dh){dh=d.dh;}redraw(`[data-dh=${d.dh}]`);}
 else if(d.ph){if(pr.h!==d.ph)pr={h:d.ph,d:[],k:[],n:0};redraw(`[data-ph=${d.ph}]`);}
 else if(d.lock){const i=+d.lock;pr.k=pr.k.includes(i)?pr.k.filter(x=>x!==i):[...pr.k,i];redraw(`[data-lock="${i}"]`);}
 else if(d.add){if(dice.length<5)dice=[...dice,+d.add].sort();redraw(`[data-add="${d.add}"]`);}
 else if(d.del){dice.splice(+d.del,1);redraw('.pick button');}
 else if(d.q){q=d.q;draw();scrollTo(0,0);}
});
document.addEventListener('change',e=>{const k=e.target.dataset.flt;if(k){flt[k]=e.target.value;redraw(`[data-flt=${k}]`);}});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('#res').innerHTML=results();hilite();}});
$('#pic').onclick=()=>zoom();$('#box').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')pic(at-1);if(e.key==='ArrowRight')pic(at+1);});
route();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
