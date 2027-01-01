const VER='c10'; // 与 sw.js 的版本一起加一
const $=s=>document.querySelector(s);
// 牌名|牌阵里的简称|牌类（0 基本 1 锦囊 2 装备）|花色点数（S♠ H♥ C♣ D♦）|装备逐张的名字
const DATA=`杀|杀|0|S7 8 8 9 9 10 10,H10 10 J,C2 3 4 5 6 7 8 8 9 9 10 10 J J,D6 7 8 9 10 K
雷杀|雷|0|S4 5 6 7 8,C5 6 7 8
火杀|火|0|H4 7 10,D4 5
闪|闪|0|H2 2 8 9 J Q K,D2 2 3 4 5 6 6 7 7 8 8 9 10 10 J J J
桃|桃|0|H3 4 5 6 6 7 8 9 Q,D2 3 Q
酒|酒|0|S3 9,C3 9,D9
无懈可击|懈|1|SJ K,HA K,CQ K,DQ
过河拆桥|拆|1|S3 4 Q,HQ,C3 4
铁索连环|锁|1|SJ Q,C10 J Q K
顺手牵羊|顺|1|S3 4 J,D3 4
无中生有|无|1|H7 8 9 J
决斗|决|1|SA,CA,DA
南蛮入侵|蛮|1|S7 K,C7
火攻|攻|1|H2 3,DQ
借刀杀人|借|1|CQ K
五谷丰登|谷|1|H3 4
万箭齐发|箭|1|HA
桃园结义|园|1|HA
乐不思蜀|乐|1|S6,H6,C6
兵粮寸断|粮|1|S10,C4
闪电|电|1|SA,HQ
武器|武|2|SA 2 2 5 6 Q,H5,CA,DA A 5 Q|古锭刀 雌雄双股剑 寒冰剑 青龙偃月刀 青釭剑 丈八蛇矛 麒麟弓 诸葛连弩 诸葛连弩 朱雀羽扇 贯石斧 方天画戟
防具|防|2|S2 2,CA 2 2 2|八卦阵 藤甲 白银狮子 八卦阵 仁王盾 藤甲
+1 马|+1|2|S5,HK,C5,DK|绝影 爪黄飞电 的卢 骅骝
-1 马|-1|2|SK,H5,DK|大宛 赤兔 紫骍
宝物|宝|2|D5|木牛流马`;
const T=['基本牌','锦囊牌','装备牌'],TS=['出杀、防守、回血','一次用完，或放在判定区','装上后一直有效'],SU={S:'♠',H:'♥',C:'♣',D:'♦'},SK=Object.keys(SU),R='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' '),LATE=['乐不思蜀','兵粮寸断','闪电'];
const NAMES=[],CARDS=[];
for(const l of DATA.split('\n')){const [n,a,t,x,e]=l.split('|'),E=e?e.split(' '):[];NAMES.push({n,a,t:+t});let i=0;for(const g of x.split(','))for(const r of g.slice(1).split(' '))CARDS.push({n,a,t:+t,s:g[0],r,d:E.length?E[i++]:n});}
const N=CARDS.length,cnt=f=>CARDS.filter(f).length,of=(...n)=>cnt(c=>n.includes(c.n)),sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const C=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r*=(n-k+i)/i;return r;},some=(K,n)=>1-C(N-K,n)/C(N,n); // some：n 张里至少有 1 张的机会
const pc=x=>(x*100).toFixed(1)+'%',red=s=>s==='H'||s==='D'?' class="rd"':'',face=c=>`<span${red(c.s)}>${SU[c.s]}</span>${c.r}`;
// 结构
$('#prop').innerHTML=T.map((t,i)=>{const k=cnt(c=>c.t===i);return `<div class="k${i}" style="flex:${k} 1 0"><b>${k}</b>${t}</div>`;}).join('');
const tags=l=>`<div class="tags">${l.map(([n,k])=>`<span>${n}<b>${k}</b></span>`).join('')}</div>`,grp=(h,l)=>`<p class="sub">${h} ${sum(l,x=>x[1])} 张</p>${tags(l)}`,cn=f=>NAMES.filter(f).map(o=>[o.n,of(o.n)]);
const items=n=>{const m=new Map();for(const c of CARDS)if(c.n===n)m.set(c.d,(m.get(c.d)||0)+1);return [...m];};
$('#tr').innerHTML=T.map((t,i)=>`<div class="k${i}"><h3>${t}<span>${cnt(c=>c.t===i)} 张</span></h3><p>${TS[i]}，占 ${pc(cnt(c=>c.t===i)/N)}</p>${i===0?grp('杀',cn(o=>o.n.endsWith('杀')&&!o.t))+grp('闪、桃、酒',cn(o=>!o.t&&!o.n.endsWith('杀'))):i===1?grp('普通锦囊',cn(o=>o.t===1&&!LATE.includes(o.n)))+grp('延时锦囊',cn(o=>LATE.includes(o.n))):NAMES.filter(o=>o.t===2).map(o=>grp(o.n,items(o.n))).join('')}</div>`).join('');
$('#su').innerHTML=SK.map(s=>`<div><b${red(s)}>${SU[s]}</b>${cnt(c=>c.s===s)} 张</div>`).join('');
$('#rb').textContent=`黑色 ${cnt(c=>'SC'.includes(c.s))} 张，红色 ${cnt(c=>'HD'.includes(c.s))} 张，几乎各一半。`;
// 牌阵
let kind=-1,cell='';
$('#mp').innerHTML='<b></b>'+R.map(r=>`<b>${r}</b>`).join('')+SK.map(s=>`<b${red(s)}>${SU[s]}</b>`+R.map(r=>{const l=CARDS.filter(c=>c.s===s&&c.r===r);return `<button class="cell" data-c="${s}${r}" aria-pressed="false" aria-label="${SU[s]}${r}，${l.length} 张：${l.map(c=>c.d).join('、')}">${l.map(c=>`<span class="u k${c.t}" data-t="${c.t}">${c.a}</span>`).join('')}</button>`;}).join('')).join('');
function drawMap(){
 $('#kd').innerHTML=[['-1','全部',N],...T.map((t,i)=>[i,t,cnt(c=>c.t===i)])].map(([v,t,k])=>`<button data-v="${v}" class="k${v}" aria-pressed="${+v===kind}">${+v<0?'':'<i></i>'}${t} ${k}</button>`).join('');
 document.querySelectorAll('.u').forEach(e=>e.classList.toggle('off',kind>=0&&+e.dataset.t!==kind));document.querySelectorAll('.cell').forEach(e=>e.setAttribute('aria-pressed',e.dataset.c===cell));
 const l=CARDS.filter(c=>c.s+c.r===cell);$('#out').innerHTML=cell?`<span><b>${face(l[0])}</b>${l.length} 张：${l.map(c=>c.d+(c.d===c.n?'':`（${c.n}）`)).join('、')}</span>`:'<span class="mut">还没选格子</span>';
}
$('#kd').onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=+b.dataset.v;drawMap();$(`#kd [data-v="${kind}"]`).focus({preventScroll:true});};
$('#mp').onclick=e=>{const b=e.target.closest('.cell');if(!b)return;cell=cell===b.dataset.c?'':b.dataset.c;drawMap();};
drawMap();
// 牌名
$('#ls').innerHTML=NAMES.map(o=>{const l=CARDS.filter(c=>c.n===o.n),v=SK.map(s=>l.filter(c=>c.s===s));return `<details class="k${o.t}"><summary aria-label="${o.n}，${l.length} 张，${SK.map((s,i)=>`${['黑桃','红桃','梅花','方块'][i]} ${v[i].length}`).join('，')}"><b>${o.n}</b>${v.map(x=>`<span${x.length?'':' class="z"'}>${x.length||'·'}</span>`).join('')}<em>${l.length}</em></summary><div class="fc">${o.t===2?l.map(c=>`<p style="grid-template-columns:52px minmax(0,1fr)"><b>${face(c)}</b>${c.d}</p>`).join(''):SK.map((s,i)=>v[i].length?`<p><b${red(s)}>${SU[s]}</b>${v[i].map(c=>c.r).join('、')}</p>`:'').join('')}</div></details>`;}).join('');
// 摸牌
const WANT=[['杀（含雷杀、火杀）',of('杀','雷杀','火杀')],['闪',of('闪')],['桃',of('桃')],['酒',of('酒')],['桃或酒',of('桃','酒')],['无懈可击',of('无懈可击')],['拆牌（过河拆桥、顺手牵羊）',of('过河拆桥','顺手牵羊')],['群攻（南蛮入侵、万箭齐发）',of('南蛮入侵','万箭齐发')],['武器',of('武器')],['诸葛连弩',cnt(c=>c.d==='诸葛连弩')],['防具',of('防具')],['坐骑（+1 马、-1 马）',of('+1 马','-1 马')]];
WANT.push(...NAMES.filter(o=>!WANT.some(w=>w[0]===o.n)&&o.n!=='杀').map(o=>[o.n,of(o.n)]));
$('#wh').innerHTML=WANT.map(([n,k],i)=>`<option value="${i}">${n} · ${k} 张</option>`).join('');$('#wh').value='2';
let dn=4;function drawP(){const [n,k]=WANT[$('#wh').value];$('#dn').textContent=dn+' 张';$('#mi').disabled=dn<=1;$('#pl').disabled=dn>=20;$('#bt').textContent='至少摸到 1 张'+n.replace(/（.*/,'');$('#bv').textContent=pc(some(k,dn));$('#be').textContent=`平均摸到 ${(dn*k/N).toFixed(2)} 张`;}
$('#wh').onchange=drawP;$('#mi').onclick=()=>{dn=Math.max(1,dn-1);drawP();};$('#pl').onclick=()=>{dn=Math.min(20,dn+1);drawP();};drawP();
const NN=[2,4,6,8];$('#pt').innerHTML='<tr><th>牌</th>'+NN.map(n=>`<th>摸 ${n} 张</th>`).join('')+'</tr>'+[0,1,2,3,5,6,7,8,10,11].map(i=>{const [n,k]=WANT[i];return `<tr><td>${n.replace(/（.*/,'')}<small>${k} 张</small></td>${NN.map(x=>{const q=some(k,x);return `<td style="background:color-mix(in srgb,#9c1c22 ${Math.round(q*34)}%,#fff)">${Math.round(q*100)}%</td>`;}).join('')}</tr>`;}).join('');
// 对局
const bar=(n,s,v,x)=>`<div class="hb"><span>${n}${s?`<small>${s}</small>`:''}</span><div>${v.map(q=>`<i style="width:${(q*100).toFixed(2)}%"></i>`).join('')}</div><b>${x}</b></div>`;
const KS=WANT[0][1],SH=of('闪'),a=some(KS,4),b=some(SH,4),ab=a+b-some(KS+SH,4);
$('#op').innerHTML=[['有杀有闪',ab],['有杀没闪',a-ab],['有闪没杀',b-ab],['都没有',1-some(KS+SH,4)]].map(([n,v])=>bar(n,'',[v],pc(v))).join('');
$('#tj').textContent=`起手有桃或酒的机会：${pc(some(of('桃','酒'),4))}。`;
const JD=[['八卦阵','红色，算出闪',c=>'HD'.includes(c.s)],['乐不思蜀','♥，照常出牌',c=>c.s==='H'],['兵粮寸断','♣，照常摸牌',c=>c.s==='C'],['闪电','♠2–9，劈中',c=>c.s==='S'&&+c.r>=2&&+c.r<=9]];
$('#jd').innerHTML=JD.map(([n,s,f])=>bar(n,s,[cnt(f)/N],pc(cnt(f)/N))).join('');
$('#ht').innerHTML=[1,2,3,4,5,6].map(n=>{const v=1-some(SH,n),w=v*(1-cnt(JD[0][2])/N);return bar(n+' 张手牌','',[v,w],`${Math.round(v*100)}%<br>${Math.round(w*100)}%`);}).join('');
const ID={5:[1,1,2,1],6:[1,1,3,1],7:[1,2,3,1],8:[1,2,4,1]};
$('#pn').innerHTML='<tr><th>人数</th><th>主/忠/反/内</th><th>起手后剩</th><th>几轮摸完</th></tr>'+Object.entries(ID).map(([n,v])=>`<tr><td>${n} 人</td><td>${v.join('/')}</td><td>${N-4*n} 张</td><td>约 ${((N-4*n)/(2*n)).toFixed(1)}</td></tr>`).join('');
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
