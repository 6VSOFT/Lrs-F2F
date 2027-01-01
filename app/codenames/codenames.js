const VER='c1'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paint=()=>$$('.im').forEach(e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;});
const btns=(e,l,on)=>{e.innerHTML=l.map(([v,t])=>`<button data-v="${v}" aria-pressed="${!!on(String(v))}">${t}</button>`).join('');};
const pick=(e,f)=>e.addEventListener('click',x=>{const b=x.target.closest('button[data-v]');if(!b||b.disabled)return;f(b.dataset.v);const c=e.querySelector(`[data-v="${b.dataset.v}"]`);if(c)c.focus({preventScroll:true});});
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const res=(c,b,t)=>`<div class="res" style="--f:${c}"><b>${b}</b>${t}</div>`,GO='#8fe0b4',NO='#f2a393',MID='#f4d08a';
// ---- 加减格：e 容器，o 数值，l [键,名字,上限]，f 改了之后做什么
const steps=(e,o,l,f)=>{e.innerHTML=l.map(([k,t])=>`<div class="stp"><span>${t}</span><button data-k="${k}" data-x="-1" aria-label="${t}减 1">−</button><output data-o="${k}"></output><button data-k="${k}" data-x="1" aria-label="${t}加 1">＋</button></div>`).join('');const d=()=>{for(const [k,,m] of l){e.querySelector(`[data-o="${k}"]`).textContent=o[k];e.querySelector(`[data-k="${k}"][data-x="-1"]`).disabled=!o[k];e.querySelector(`[data-k="${k}"][data-x="1"]`).disabled=o[k]>=m;}f();};e.onclick=x=>{const b=x.target.closest('button');if(!b||b.disabled)return;o[b.dataset.k]+=+b.dataset.x;d();if(b.disabled)e.querySelector(`[data-k="${b.dataset.k}"]:not(:disabled)`)?.focus({preventScroll:true});};d();};
// ---- 发词：同一个 5 位号码，每台手机都发出同一桌词和同一张答案图。改词表或 mix 会让旧号码变成别的词
const W='苹果 西瓜 香蕉 葡萄 柠檬 辣椒 土豆 面包 蛋糕 饺子 咖啡 牛奶 啤酒 冰块 糖 盐 鸡蛋 蜂蜜 月亮 太阳 星星 彩虹 闪电 沙漠 海洋 岛 瀑布 火山 森林 竹子 玫瑰 蘑菇 仙人掌 老虎 狮子 大象 熊猫 兔子 猴子 蛇 乌龟 鲸鱼 鲨鱼 章鱼 蝴蝶 蜘蛛 蚂蚁 孔雀 企鹅 鹰 凤凰 恐龙 狐狸 骆驼 火车 飞机 轮船 自行车 潜水艇 火箭 地铁 桥 隧道 红绿灯 机场 医院 学校 银行 监狱 教堂 城堡 金字塔 长城 博物馆 电影院 超市 酒店 农场 动物园 伦敦 巴黎 纽约 北京 东京 埃及 印度 非洲 南极 医生 老师 警察 律师 厨师 司机 国王 王后 士兵 海盗 忍者 巫师 天使 魔鬼 机器人 外星人 侦探 小偷 演员 歌手 新娘 婴儿 钢琴 吉他 鼓 小提琴 唱片 照片 电视 电话 电脑 键盘 鼠标 相机 手表 眼镜 钥匙 锁 剪刀 锤子 钉子 针 绳子 梯子 雨伞 帽子 手套 围巾 皮带 口袋 戒指 项链 皇冠 镜子 床 沙发 椅子 窗户 门 楼梯 电梯 厨房 冰箱 台灯 蜡烛 火柴 书 报纸 信封 邮票 地图 字典 铅笔 橡皮 黑板 考试 足球 篮球 网球 象棋 扑克 骰子 风筝 气球 玩具 冠军 奖杯 比赛 心脏 骨头 牙齿 眼睛 耳朵 舌头 拳头 血 影子 梦 秘密 幽灵 面具 宝藏 炸弹 子弹 剑 盾牌 弓 毒药 实验 显微镜 望远镜 磁铁 卫星 电池 渔网 病毒 密码 圣诞节 生日 婚礼 黄金 钻石 丝绸 玻璃 塑料 木头 石油'.split(' ');
const mix=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;},shuf=(l,r)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return l;};
const table=c=>{const r=mix(c*7919),w=shuf(W,r).slice(0,25),f=r()<.5?'r':'b',o=f==='r'?'b':'r';return {w,f,k:shuf([...Array(9).fill(f),...Array(8).fill(o),...Array(7).fill('n'),'x'],r)};};
const TN={r:'红队',b:'蓝队'},CN={r:'红',b:'蓝',n:'路人',x:'刺客'},op=t=>t==='r'?'b':'r';
// 一局就是号码加一串动作：c 说了数字（10＝不限）、t 碰一张、e 停手、x 线索犯规、b 犯规后对方盖一张；不合规则的动作返回 false
const begin=d=>({d,t:d.f,n:null,g:0,win:null,why:'',bon:0,o:{}}),left=(s,t)=>s.d.k.filter((c,i)=>c===t&&!s.o[i]).length;
const act=(s,[a,v])=>{if(s.win)return false;const turn=()=>{s.t=op(s.t);s.n=null;s.g=0;},chk=()=>{for(const t of['r','b'])if(!left(s,t)){s.win=t;s.why='全部特工都找到了';}},cell=()=>Number.isInteger(v)&&v>=0&&v<25&&!s.o[v];
 if(a==='c'){if(s.n!==null||!Number.isInteger(v)||v<0||v>10)return false;s.n=v;s.bon=0;return true;}
 if(a==='x'){if(s.n!==null&&s.g)return false;turn();s.bon=1;return true;}
 if(a==='b'){if(!s.bon||!cell()||s.d.k[v]!==s.t)return false;s.o[v]=1;s.bon=0;chk();return true;}
 if(a==='e'){if(s.n===null||!s.g)return false;turn();return true;}
 if(a!=='t'||s.n===null||!cell())return false;const c=s.d.k[v];s.o[v]=1;if(c==='x'){s.win=op(s.t);s.why=TN[s.t]+'碰到刺客';return true;}chk();if(s.win)return true;if(c!==s.t)turn();else{s.g++;if(s.n>0&&s.n<10&&s.g>s.n)turn();}return true;};
const most=s=>s.n===0||s.n===10?Infinity:s.n+1;
const CK='codenames-table',okc=c=>Number.isInteger(c)&&c>=10000&&c<=99999,fresh=()=>({c:10000+Math.floor(Math.random()*90000),l:[]});let cg=load(CK,null),sel=-1,key=0,st;
const replay=()=>{st=begin(table(cg.c));return cg.l.every(a=>Array.isArray(a)&&act(st,a));};if(!cg||!okc(cg.c)||!Array.isArray(cg.l)||!replay()){cg=fresh();replay();}
const cdraw=()=>{save(CK,cg);const s=st,d=s.d;$('#cno').textContent=cg.c;
 $('#cs').innerHTML=key?res(MID,'只给两位队长看',`${TN[d.f]}先开始。画线的已经盖上。${s.bon?TN[s.t]+'队长可以点自己队的 1 个词盖上。':''}`):s.win?res(GO,TN[s.win]+'赢了',s.why):res(MID,'轮到'+TN[s.t],(s.n===null?(s.bon?'对方线索犯规，队长可以先盖自己队的 1 个词。':'')+'队长说一个词，再点数字':`${s.n===10?'不限':'数字 '+s.n}，猜对 ${s.g} 次，${most(s)===Infinity?'次数不限':`还能猜 ${most(s)-s.g} 次`}`)+`<br>还没找到：红队 ${left(s,'r')} 个，蓝队 ${left(s,'b')} 个`);
 const g=$('#cg');g.className='g5'+(key?' key':'');g.innerHTML=d.w.map((w,i)=>{const c=key||s.o[i]||s.win?d.k[i]:'';return `<button data-i="${i}"${c?` data-c="${c}"`:''} class="${s.o[i]?'off':''}${sel===i?' on':''}" aria-pressed="${sel===i}"><span>${w}</span>${c?`<i>${CN[c]}</i>`:''}</button>`;}).join('');
 $('#ca').innerHTML=key?'':(s.win?'':s.n===null?`<p class="lab">队长说的数字</p><div class="nb">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-a="c" data-v="${n}">${n}</button>`).join('')}</div><button class="lnk" data-a="c" data-v="10">不限</button>`:`<button class="lnk" data-a="t"${sel<0?' disabled':''}>${sel<0?'先点一个词':`翻开「${d.w[sel]}」`}</button><button class="lnk" data-a="e"${s.g?'':' disabled'}>${s.g?'停手，换'+TN[op(s.t)]:'至少要猜 1 次'}</button>`)+(!s.win&&!s.g?'<button class="lnk" data-a="x">线索犯规，换另一队</button>':'')+(cg.l.length?'<button class="lnk" data-a="u">点错了，退一步</button>':'');
 $('#ck').textContent=key?'收起答案':'队长看答案';};
const go=a=>{if(!act(st,a))return;cg.l.push(a);sel=-1;cdraw();};
$('#cg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(key){if(st.bon&&st.d.k[i]===st.t&&!st.o[i])go(['b',i]);return;}if(st.win||st.o[i])return;if(st.n===null){toast('先点队长说的数字');return;}sel=sel===i?-1:i;cdraw();$(`#cg [data-i="${i}"]`).focus({preventScroll:true});};
$('#ca').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;if(a==='u'){cg.l.pop();sel=-1;replay();cdraw();}else if(a==='t')go(['t',sel]);else go(a==='c'?['c',+b.dataset.v]:[a]);};
// 会看到答案或清掉这一局的按钮，要点两次
const twice=(b,t,need,f)=>{let on=0,old,h;const off=()=>{clearTimeout(h);if(on)b.textContent=old;on=0;};b.addEventListener('click',e=>{if(b.type==='submit')e.preventDefault();if(need()&&!on){on=1;old=b.textContent;b.textContent=t;h=setTimeout(off,4000);return;}off();f();});};
const swap=c=>{cg={c,l:[]};sel=-1;key=0;replay();cdraw();};
twice($('#ck'),'再点一次，只给队长看',()=>!key,()=>{key=1-key;sel=-1;cdraw();});twice($('#cn'),'再点一次，这一局会清掉',()=>cg.l.length,()=>{swap(fresh().c);toast('换好了');});
twice($('#cf button'),'再点一次',()=>cg.l.length&&okc(+$('#ci').value)&&+$('#ci').value!==cg.c,()=>{const c=+$('#ci').value;if(!okc(c)){toast('号码是 5 位数字，从 10000 到 99999');return;}$('#ci').value='';if(c===cg.c){toast('已经是这一桌');return;}swap(c);toast('换到 '+c);});
$('#ci').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,5);};cdraw();
paint();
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
