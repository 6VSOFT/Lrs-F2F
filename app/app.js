const VER='v164'; // 与 sw.js 的版本号一致
const verNo=+VER.slice(1);
// 错误记录：出错时在本机记下时间、版本、走到哪一步和错误信息，最多 20 条；不含玩家名字，不上传
const ERK='lrs-err';
const errs=()=>{try{const a=JSON.parse(localStorage.getItem(ERK)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];}catch(e){return [];}};
function errAdd(m,stk){try{
 let at='首页';try{if(!home)at=BD().name+' · '+label()+nowStep()+' · 存活 '+S.seats.filter(x=>!x.dead).length;}catch(e){at='启动时';}
 let sh='';try{if(document.querySelector('#bg').classList.contains('show'))sh=(document.querySelector('#sheet h2')||{}).textContent||'';}catch(e){}
 let nm=[];try{nm=S.names.map(x=>String(x||'').trim()).filter(x=>x.length>1);}catch(e){}
 const seatNm=x=>{try{S.names.forEach((n,i)=>{n=String(n||'').trim();if(n)x=x.split(`${i+1}号 ${n}`).join(`${i+1}号`);});}catch(e){}return x;}; // 单字名字也去掉
 const cl=x=>nm.reduce((a,n)=>a.split(n).join('*'),seatNm(String(x||''))).replace(/https?:\/\/[^\s)]*\//g,'').slice(0,600);
 const a=errs(),x={t:new Date().toLocaleString('zh-CN',{hour12:false}),v:VER,at,sh:cl(sh).trim().slice(0,30),m:cl(m).slice(0,200),s:cl(stk),n:1},l=a[a.length-1];
 if(l&&l.m===x.m&&l.at===x.at&&l.v===x.v){l.n=(l.n||1)+1;l.t=x.t;}else a.push(x);
 localStorage.setItem(ERK,JSON.stringify(a.slice(-20)));
 if(!errAdd.told){errAdd.told=true;toast('刚才出了点问题，已记在“设置 → 错误记录”');}
}catch(e){}}
addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message))errAdd(e.message,e.error&&e.error.stack||`${e.filename}:${e.lineno}:${e.colno}`);});
addEventListener('unhandledrejection',e=>{const r=e.reason;if(r&&/AbortError|NotAllowedError/.test(r.name))return;errAdd(r&&r.message||r||'未知错误',r&&r.stack);});
const errText=()=>`狼人杀法官记录 错误记录（${VER}）\n${navigator.userAgent}\n`+errs().slice().reverse().map(x=>`\n[${x.t}] ${x.v}${x.n>1?` ×${x.n}`:''}\n位置：${x.at}${x.sh?`（窗口：${x.sh}）`:''}\n错误：${x.m}\n${x.s}`).join('\n');
function openErrs(){const a=errs().slice().reverse();
 sheet(`<h2 class="lh"><span>${ic('warn')} 错误记录</span><span class="hb"><button class="btn" onclick="openSettings()">← 返回设置</button></span></h2>${note('只存在这台手机，不会上传，也不含玩家名字。复制后发给做 App 的人，就能知道卡在哪一步。')}
 ${a.length?`<ul class="erl">${a.map(x=>`<li><b>${xesc(x.at)}</b><span>${xesc(x.m)}</span><small>${xesc(x.t)} · ${xesc(x.v)}${x.n>1?` · 连续 ${x.n} 次`:''}</small></li>`).join('')}</ul>`:'<p class="erz">还没有错误记录，一切正常。</p>'}
 <div class="pkf"><button class="btn" ${a.length?'':'disabled'} onclick="localStorage.removeItem(ERK);openErrs();toast('已清空错误记录')">清空</button><button class="btn pri" style="flex:2" ${a.length?'':'disabled'} onclick="errCopy()">${ic('copy')} 复制全部</button></div>`);}
function errCopy(){const t=errText(),done=ok=>toast(ok?'已复制，可以粘贴发出去':'复制失败，请截图这一页');
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(()=>done(true),()=>done(copyFallback(t)));else done(copyFallback(t));}
let newSW=null,applying=false,latest=0,swReg=null,ckAt=0,upWait=0; // 已下载、等待启用的新版
/* ---------- 图标 ---------- */
// 面板标题旁的白天、黑夜示意：太阳 / 月亮加星星
const skyIc=n=>n?'<svg class="sky" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.8 3.2A9 9 0 1 0 21 14.6 7.6 7.6 0 0 1 14.8 3.2Z" fill="#6d7fe0" stroke="#4453b4" stroke-width="1.4" stroke-linejoin="round"/><path d="m19 3.2.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" fill="#f2b632"/></svg>'
 :'<svg class="sky" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6v3M12 19.4v3M1.6 12h3M19.4 12h3M4.6 4.6l2.2 2.2M17.2 17.2l2.2 2.2M4.6 19.4l2.2-2.2M17.2 6.8l2.2-2.2" stroke="#e08a00" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="5" fill="#ffc53d" stroke="#e08a00" stroke-width="1.4"/></svg>';
const IC={dice:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01',theme:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18M12 8h4M12 12h5M12 16h4',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',chart:'M4 20V11M10 20V5M16 20v-6M21 20H3',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4ZM5 17a3 3 0 0 1 3-3h11',pic:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9h.01',talk:'M4 5h16v11H10l-5 4v-4H4z',vol:'M4 9v6h4l5 4V5L8 9H4ZM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',save:'M12 4v11M7 10l5 5 5-5M5 20h14',eye:'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
 more:'M5 12h.01M12 12h.01M19 12h.01',badge:'M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.500-.8Z',vote:'M4 11h16v9H4ZM8 11V4h8v7M9.500 15.500h5',moon:'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z',
 gun:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 2v5M12 17v5M2 12h5M17 12h5',redo:'M4 12a8 8 0 1 0 2.600-5.900L4 8.500M4 4v4.500h4.500',edit:'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19ZM14 6.500l3.500 3.500',tag:'M4 4h8l8 8-8 8-8-8ZM8 8h.01',
 find:'M10.5 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500L20 20',fav:'M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100-5.400-3-5.400 3 1.100-6.100L3.200 9.400l6.100-.8Z',home:'M4 11L12 4l8 7M6 9.500V20h12V9.500M10 20v-6h4v6',undo:'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',log:'M6 3h12v18H6ZM9.500 8h5M9.500 12h5M9.500 16h3',wx:'M8.500 16c-.600 0-1.200-.1-1.700-.2L4 17l.700-2.500C3 13.400 2 11.800 2 10c0-3.300 3.400-6 7.500-6 3.500 0 6.400 1.900 7.200 4.600M22 15c0-2.800-2.900-5-6.500-5S9 12.200 9 15s2.900 5 6.500 5c.800 0 1.500-.1 2.200-.300L20.300 21l-.700-2.200C21.100 17.900 22 16.500 22 15ZM7 8.500h.010M11 8.500h.010M13.500 14h.010M17.500 14h.010',copy:'M9 9h11v11H9ZM5 15H4V4h11v1',folder:'M3 6h6l2 2h10v11H3Z',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5',
 wolf:'M12 13c-3 0-5 2.300-5 4.500S9 20 12 20s5-.3 5-2.500S15 13 12 13ZM6 10.500a1.800 1.800 0 1 0 0-.01M9.500 6.500a1.800 1.800 0 1 0 0-.01M14.500 6.500a1.800 1.800 0 1 0 0-.01M18 10.500a1.800 1.800 0 1 0 0-.01',ok:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.500l2.700 2.700L16 9.500',no:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM6 6l12 12',
 cup:'M7 4h10v6a5 5 0 0 1-10 0ZM7 6H4c0 3 1 4.500 3 5M17 6h3c0 3-1 4.500-3 5M12 15v5M8.500 20h7',star:'M12 4v16M4 12h16M6.500 6.500l11 11M17.500 6.500l-11 11',warn:'M12 4l9 16H3ZM12 10v4.500M12 17.500h.01'};
// 标题旁的标志：像素狼头
const LOGO='<button class="lgb" onclick="logoTap()" title="检查新版并刷新" aria-label="检查新版并刷新"><img class="logo" src="logo.png" width="44" height="44" alt=""></button>';
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
/* ---------- 身份与板子 ---------- */
// c：阵营 god 神职 / villager 平民（含混血儿） / wolf 狼人 / third 第三方（咒狐，单独获胜）
const ROLES=[
 ['seer','预言家','god'],['medium','通灵师','god'],['witch','女巫','god'],['hunter','猎人','god'],['idiot','白痴','god'],['guard','守卫','god'],
 ['knight','骑士','god'],['magician','魔术师','god'],['merchant','黑市商人','god'],['dreamer','摄梦人','god'],['grave','守墓人','god'],['witchhunter','猎魔人','god'],['silencer','禁言长老','god'],['diviner','占卜师','god'],['tamer','驯熊师','god'],['fox9','九尾狐','god'],['crow','乌鸦','god'],['stalker','潜行者','god'],['butterfly','花蝴蝶','god'],
 ['hybrid','混血儿','villager'],['rogue','老流氓','villager'],['wildchild','野孩子','villager'],['villager','平民','villager'],
 ['wolf','狼人','wolf'],['wolfking','狼王','wolf'],['demon','恶魔','wolf'],['beauty','狼美人','wolf'],['elder','狼兄','wolf'],['younger','狼弟','wolf'],
 ['gargoyle','石像鬼','wolf'],['ghost','恶灵骑士','wolf'],['bigwolf','大灰狼','wolf'],['hidwolf','隐狼','wolf'],['mechwolf','机械狼','wolf'],['nightmare','噩梦之影','wolf'],['bloodmoon','血月使徒','wolf'],
 ['dancer','舞者','god'],['mask','假面','wolf'],['wukong','孙悟空','god'],['zixia','紫霞仙子','god'],['guanyin','关阴嬷','god'],['heixiong','黑熊精','god'],['erlang','二郎神','wolf'],['tianbing','天将','wolf'],
 ['haaland','哈队','god'],['var','视频裁判 VAR','god'],['referee','裁判','god'],['keeper','守门员','god'],['mbappe','姆队','wolf'],['gkwolf','狼队守门员','wolf'],
 ['strange','奇异博士','god'],['loki','洛基','god'],['cap','美国队长','god'],['thor','雷神索尔','god'],['doom','毁灭博士','wolf'],
 ['agargoyle','觉醒石像鬼','wolf'],['adreamer','觉醒摄梦人','god'],
 ['whitewolf','白狼王','wolf'],['wonder','奇迹商人','god'],['cfox','咒狐','third'],['awolfking','觉醒狼王','wolf']].map(([k,n,c])=>({k,n,c}));
const R=Object.fromEntries(ROLES.map(r=>[r.k,r]));
// cnt：各身份张数（合计 12）；pack：首夜一起睁眼的狼；mark：在狼人环节里单独确认的特殊狼
// n1 / n2：首夜 / 第 2 夜起的流程；np 人数，city 屠城，noSh 无警长，self1 女巫首夜可自救，open 明牌（出局公开身份），sec 每人发言秒数；noK1 首夜无狼刀，noPar 不算“狼人数量≥其他人”的屠城条件，fill 自动补的身份（默认平民），draw 神职多选三
const B4={seer:1,witch:1,hunter:1,villager:4,wolf:3};
const BOARDS={
 hybrid:{name:'预女猎白混',desc:'预女猎白混 + 3民 + 4狼',cnt:{seer:1,witch:1,hunter:1,idiot:1,hybrid:1,villager:3,wolf:4},pack:['wolf'],
  n1:'close hybrid wolf witch seer hunter idiot dawn',n2:'close wolf witch seer hunter dawn'},
 // 9 人标准：预女猎 + 3民 + 3狼，屠边；竞选中单狼自爆，警徽流失
 std9:{name:'9人预女猎',desc:'预女猎 + 3民 + 3狼 · 9 人',np:9,boomLost:true,cnt:{seer:1,witch:1,hunter:1,villager:3,wolf:3},pack:['wolf'],
  n1:'close wolf witch seer hunter dawn',n2:'close wolf witch seer hunter dawn'},
 std:{name:'预女猎白',desc:'预女猎白 + 4民 + 4狼',cnt:{...B4,idiot:1,wolf:4},pack:['wolf'],
  n1:'close wolf witch seer hunter idiot dawn',n2:'close wolf witch seer hunter dawn'},
 wkguard:{name:'狼王守卫',desc:'预女猎守 + 4民 + 3狼 + 狼王',cnt:{...B4,guard:1,wolfking:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close guard wolf witch seer hunter wolfking dawn',n2:'close guard wolf witch seer hunter wolfking dawn'},
 demon:{name:'恶魔守卫',desc:'预女猎守 + 4民 + 3狼 + 恶魔',cnt:{...B4,guard:1,demon:1},pack:['wolf','demon'],
  n1:'close guard wolf witch seer hunter demon dawn',n2:'close guard wolf witch seer hunter demon dawn'},
 beauty:{name:'狼美人骑士',desc:'预女守骑 + 4民 + 3狼 + 狼美人',cnt:{seer:1,witch:1,guard:1,knight:1,villager:4,wolf:3,beauty:1},pack:['wolf','beauty'],
  n1:'close guard wolf beauty witch seer knight dawn',n2:'close guard wolf beauty witch seer dawn'},
 magician:{name:'狼王魔术师',desc:'预女猎魔术 + 4民 + 3狼 + 狼王',cnt:{...B4,magician:1,wolfking:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close magician wolf witch seer hunter wolfking dawn',n2:'close magician wolf witch seer hunter wolfking dawn'},
 bros:{name:'狼兄狼弟黑市商人',desc:'预女商守 + 4民 + 2狼 + 狼兄弟',cnt:{seer:1,witch:1,merchant:1,guard:1,villager:4,wolf:2,elder:1,younger:1},pack:['wolf','elder'],
  n1:'close merchant guard bros wolf witch seer lucky dawn',n2:'close merchant guard younger wolf witch seer lucky dawn'},
 wkdream:{name:'狼王摄梦人',desc:'预女猎摄 + 4民 + 3狼 + 狼王',cnt:{...B4,dreamer:1,wolfking:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close dreamer wolf witch seer hunter wolfking dawn',n2:'close dreamer wolf witch seer hunter wolfking dawn'},
 gargoyle:{name:'石像鬼守墓人',desc:'预女猎墓 + 4民 + 3狼 + 石像鬼',cnt:{...B4,grave:1,gargoyle:1},pack:['wolf'],
  n1:'close wolf witch gargoyleId seer hunter grave gargoyle dawn',n2:'close gargoyle wolf witch seer hunter grave dawn'},
 mech:{name:'机械狼通灵师',desc:'通女猎守 + 4民 + 3狼 + 机械狼',cnt:{medium:1,witch:1,hunter:1,guard:1,villager:4,wolf:3,mechwolf:1},pack:['wolf'],
  ids:['guard','mechwolf','wolf','witch','medium','hunter'],
  n1:'close ids guard mech wolf witch medium hunter dawn',n2:'close guard mech wolf witch medium hunter mechgun dawn'},
 nightmare:{name:'噩梦之影摄梦人',desc:'预女猎摄 + 4民 + 3狼 + 噩梦之影',cnt:{...B4,dreamer:1,nightmare:1},pack:['wolf'],
  n1:'close nightmare dreamer wolf witch seer hunter dawn',n2:'close nightmare dreamer wolf witch seer hunter dawn'},
 blood:{name:'血月使徒猎魔人',desc:'预女猎魔白 + 4民 + 3狼 + 血月',cnt:{seer:1,witch:1,witchhunter:1,idiot:1,villager:4,wolf:3,bloodmoon:1},pack:['wolf','bloodmoon'],mark:'bloodmoon',
  n1:'close wolf witch seer witchhunter idiot dawn',n2:'close wolf witch seer witchhunter dawn'},
 // 禁言长老潜行者：长老每晚禁言一人（天亮与死讯同时公布）；潜行者白天投的人没被放逐，当晚可暗杀他（整局一次）
 silence:{name:'禁言长老潜行者',desc:'预女潜禁 + 4民 + 4狼',cnt:{seer:1,witch:1,stalker:1,silencer:1,villager:4,wolf:4},pack:['wolf'],
  n1:'close wolf witch seer silencer stalker dawn',n2:'close wolf witch seer silencer stalker dawn'},
 // 恶灵骑士：与狼队一起刀人，夜里不会死；第一次被毒或被验时反伤女巫或预言家（整局一次）
 ghost:{name:'恶灵骑士守卫',desc:'预女猎守 + 4民 + 3狼 + 恶灵骑士',cnt:{...B4,guard:1,ghost:1},pack:['wolf','ghost'],mark:'ghost',
  n1:'close guard wolf witch seer hunter dawn',n2:'close guard wolf witch seer hunter dawn'},
 // 狼美人老流氓：狼美人吃毒出局不能发动魅惑；老流氓不受魅惑影响，被毒、被枪不会立刻死亡
 rogue:{name:'狼美人老流氓',desc:'预女猎白 + 老流氓 + 3民 + 3狼 + 狼美人',cnt:{seer:1,witch:1,hunter:1,idiot:1,rogue:1,villager:3,wolf:3,beauty:1},pack:['wolf','beauty'],
  n1:'close wolf beauty witch seer hunter idiot rogue dawn',n2:'close wolf beauty witch seer hunter dawn'},
 // 大灰狼占卜师：占卜师整局标记一次，狼刀只能落在标记号码及左右；大灰狼离群，整局单独击杀一次
 bigwolf:{name:'大灰狼占卜师',desc:'预女猎占 + 4民 + 3狼 + 大灰狼',cnt:{seer:1,witch:1,hunter:1,diviner:1,villager:4,wolf:3,bigwolf:1},pack:['wolf'],
  n1:'close diviner wolf bigwolf witch seer hunter dawn',n2:'close diviner wolf bigwolf witch seer hunter dawn'},
 // 隐狼乌鸦：隐狼被验为好人，狼同伴全部出局后带刀；乌鸦诅咒的人第二天放逐投票默认多 1 票
 hidwolf:{name:'隐狼乌鸦',desc:'预女猎乌 + 4民 + 3狼 + 隐狼',cnt:{seer:1,witch:1,hunter:1,crow:1,villager:4,wolf:3,hidwolf:1},pack:['wolf'],
  n1:'close wolf hidwolf witch seer hunter crow dawn',n2:'close wolf hidwolf witch seer hunter crow dawn'},
 // 驯熊师隐狼：驯熊师身边（最近的两位存活玩家）有狼人则熊咆哮，天亮与死讯一起公布；本板隐狼不能刀人、被验为好人，狼人全部出局时随之出局
 tamer:{name:'驯熊师隐狼',desc:'驯女猎白 + 4民 + 3狼 + 隐狼',cnt:{tamer:1,witch:1,hunter:1,idiot:1,villager:4,wolf:3,hidwolf:1},pack:['wolf'],
  n1:'close wolf hidwolf witch tamer hunter idiot dawn',n2:'close wolf witch hunter dawn'},
 // 九尾狐：九条尾巴，神死掉两条、民死掉一条，尾巴掉光就死亡；每晚最后睁眼看尾巴数
 fox9:{name:'九尾狐',desc:'预女猎 + 九尾狐 + 4民 + 4狼',cnt:{seer:1,witch:1,hunter:1,fox9:1,villager:4,wolf:4},pack:['wolf'],
  n1:'close wolf witch seer hunter fox9 dawn',n2:'close wolf witch seer hunter fox9 dawn'},
 // 野孩子：首夜选榜样；榜样出局时野孩子变狼（野孩子先出局则始终是好人）
 wildchild:{name:'野孩子',desc:'预女猎白 + 野孩子 + 4民 + 3狼',cnt:{seer:1,witch:1,hunter:1,idiot:1,wildchild:1,villager:4,wolf:3},pack:['wolf'],
  n1:'close wildchild wolf witch seer hunter idiot dawn',n2:'close wolf witch seer hunter dawn'},
 // 花蝴蝶：整局拥抱一次，被抱的人当夜技能失效；抱到狼人则狼队当夜不能刀人
 butterfly:{name:'花蝴蝶潜行者',desc:'预猎花潜 + 4民 + 4狼',cnt:{seer:1,hunter:1,butterfly:1,stalker:1,villager:4,wolf:4},pack:['wolf'],
  n1:'close butterfly wolf seer hunter stalker dawn',n2:'close butterfly wolf seer hunter stalker dawn'},
 // 西游杀：两位领袖每晚“寻宝”，集齐三件宝物觉醒；离孙悟空最近的平民是唐僧（本人不知道）
 masq:{name:'假面舞会',desc:'预女舞白 + 4民 + 3狼 + 假面',cnt:{seer:1,witch:1,dancer:1,idiot:1,villager:4,wolf:3,mask:1},pack:['wolf'],
  n1:'close wolf maskId witch seer dancerId idiot dawn',n2:'close dancer wolf mask witch seer dawn'},
 xiyou:{name:'西游杀',desc:'悟空紫霞关阴嬷黑熊 + 4民 + 二郎神 + 3天将',cnt:{wukong:1,zixia:1,guanyin:1,heixiong:1,villager:4,erlang:1,tianbing:3},pack:['tianbing'],wn:'天将',
  ids:['zixia','erlang','wukong','tianbing','guanyin','heixiong'],
  n1:'close ids wukong erlang zixia wkX elX wolf guanyin heixiong dawn',n2:'close wukong erlang zixia wkX elX wolf guanyin heixiong dawn'},
 // 世界杯：两位队长每晚对决得分，出局（放逐、黄牌、红卡）也计分，先得 5 分或屠边获胜
 worldcup:{name:'世界杯',desc:'哈队 VAR 裁判 守门员 + 4球员 + 姆队 狼守门员 + 2狼',cnt:{haaland:1,var:1,referee:1,keeper:1,villager:4,mbappe:1,gkwolf:1,wolf:2},pack:['wolf','gkwolf'],mark:'gkwolf',
  n1:'close wolf mbappe haaland var referee keeper gkwolf dawn',n2:'close wolf mbappe haaland var referee keeper gkwolf dawn'},
 // 复仇者联盟：毁灭博士第 1–3 夜把石像鬼、狼王、狼美人的能力分给黑法师（身份随之改变），第四晚起和黑法师一起刀人
 // 觉醒石像鬼（网易 56.4 深梦迷航）：首夜石像鬼转化一名狼人相邻的好人；觉醒摄梦人每晚必摄，第二晚起可让梦语者出局
 agarg:{name:'觉醒石像鬼',desc:'预女猎墓 觉醒摄梦人 + 4民 + 觉醒石像鬼 狼王 狼人',cnt:{seer:1,witch:1,hunter:1,grave:1,adreamer:1,villager:4,agargoyle:1,wolfking:1,wolf:1},pack:['wolf','wolfking','agargoyle'],mark:['agargoyle','wolfking'],antiHide:true,
  n1:'close adreamer wolf agargoyle witch seer hunter grave adreamEnd convNote dawn',n2:'close convKnife adreamer wolf witch seer grave adreamEnd hunter dawn'},
 avengers:{name:'复仇者联盟',desc:'奇异博士 洛基 美队 索尔 + 4普通人 + 毁灭博士 + 3黑法师',cnt:{strange:1,loki:1,cap:1,thor:1,villager:4,doom:1,wolf:3},pack:['wolf','gargoyle','wolfking','beauty'],wn:'黑法师',
  n1:'close thor wolf doom gargoyle beauty wolfking loki strange cap civ assemble dawn',n2:'close thor wolf doom gargoyle beauty wolfking strange cap civ assemble dawn'},
 hguard:{name:'预女猎守',desc:'预女猎守 + 4民 + 4狼',cnt:{...B4,guard:1,wolf:4},pack:['wolf'],
  n1:'close guard wolf witch seer hunter dawn',n2:'close guard wolf witch seer hunter dawn'},
 beautyh:{name:'狼美猎骑',desc:'预女猎骑 + 4民 + 3狼 + 狼美人',cnt:{...B4,knight:1,beauty:1},pack:['wolf','beauty'],
  n1:'close wolf beauty witch seer hunter knight dawn',n2:'close wolf beauty witch seer hunter dawn'},
 agargg:{name:'觉醒石像鬼守卫版',desc:'预女猎守墓 + 4民 + 觉醒石像鬼 + 2狼',cnt:{...B4,guard:1,grave:1,wolf:2,agargoyle:1},pack:['wolf','agargoyle'],mark:'agargoyle',antiHide:true,
  n1:'close guard wolf agargoyle witch seer hunter grave convNote dawn',n2:'close convKnife guard wolf witch seer grave hunter dawn'},
 // 白狼王：白天自爆时可以带走一名玩家
 ww7:{name:'7人生还者',desc:'预女猎守 + 1民 + 狼 + 白狼王 · 7 人',np:7,noSh:true,self1:true,cnt:{...B4,guard:1,villager:1,wolf:1,whitewolf:1},pack:['wolf','whitewolf'],mark:'whitewolf',
  n1:'close guard wolf witch seer hunter dawn',n2:'close guard wolf witch seer hunter dawn'},
 ww8:{name:'8人诸神黄昏',desc:'预女猎守白 + 狼王 白狼王 恶灵骑士 · 8 人',np:8,noSh:true,self1:true,city:true,open:true,cnt:{seer:1,witch:1,hunter:1,guard:1,idiot:1,wolfking:1,whitewolf:1,ghost:1},pack:['wolf','wolfking','whitewolf','ghost'],mark:['wolfking','whitewolf','ghost'],
  n1:'close guard wolf witch seer hunter idiot wolfking dawn',n2:'close guard wolf witch seer hunter wolfking dawn'},
 ww10:{name:'10人白狼王骑士',desc:'预女白骑 + 3民 + 2狼 + 白狼王 · 10 人',np:10,noSh:true,self1:true,cnt:{seer:1,witch:1,idiot:1,knight:1,villager:3,wolf:2,whitewolf:1},pack:['wolf','whitewolf'],mark:'whitewolf',
  n1:'close wolf witch seer idiot knight dawn',n2:'close wolf witch seer dawn'},
 whitewolf:{name:'白狼王守卫',desc:'预女猎守 + 4民 + 3狼 + 白狼王',cnt:{...B4,guard:1,whitewolf:1},pack:['wolf','whitewolf'],mark:'whitewolf',
  n1:'close guard wolf witch seer hunter dawn',n2:'close guard wolf witch seer hunter dawn'},
 wwknight:{name:'白狼王骑士',desc:'预女守骑 + 4民 + 3狼 + 白狼王',cnt:{seer:1,witch:1,guard:1,knight:1,villager:4,wolf:3,whitewolf:1},pack:['wolf','whitewolf'],mark:'whitewolf',
  n1:'close guard wolf witch seer knight dawn',n2:'close guard wolf witch seer dawn'},
 ww15:{name:'快言快语',desc:'预女猎守白 + 3民 + 狼 狼王 白狼王 恶灵骑士 · 发言 15 秒',open:true,sec:15,cnt:{...B4,guard:1,idiot:1,villager:3,wolf:1,wolfking:1,whitewolf:1,ghost:1},pack:['wolf','wolfking','whitewolf','ghost'],mark:['wolfking','whitewolf','ghost'],
  n1:'close guard wolf witch seer hunter idiot wolfking dawn',n2:'close guard wolf witch seer hunter wolfking dawn'},
 // 奇迹商人：每晚最先睁眼，整局一次选一名幸运儿，给查验、毒药、守护之一，当晚就能用；选到狼人则自己出局
 won6:{name:'6人奇迹商人',desc:'预 奇迹商人 + 2民 + 2狼 · 6 人',np:6,noSh:true,city:true,cnt:{seer:1,wonder:1,villager:2,wolf:2},pack:['wolf'],
  n1:'close wonder wolf seer lucky dawn',n2:'close wonder wolf seer lucky dawn'},
 won10:{name:'10人奇迹商人',desc:'预女 奇迹商人 + 4民 + 2狼 + 狼王 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,wonder:1,villager:4,wolf:2,wolfking:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close wonder wolf witch seer lucky wolfking dawn',n2:'close wonder wolf witch seer lucky wolfking dawn'},
 wonder:{name:'奇迹商人',desc:'预女守 奇迹商人 + 4民 + 3狼 + 狼王',cnt:{seer:1,witch:1,guard:1,wonder:1,villager:4,wolf:3,wolfking:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close wonder guard wolf witch seer lucky wolfking dawn',n2:'close wonder guard wolf witch seer lucky wolfking dawn'},
 awk10:{name:'10人觉醒狼王',desc:'预女 奇迹商人 + 4民 + 2狼 + 觉醒狼王 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,wonder:1,villager:4,wolf:2,awolfking:1},pack:['wolf','awolfking'],mark:'awolfking',
  n1:'close wonder wolf witch seer lucky awolfking dawn',n2:'close wonder wolf witch seer lucky awolfking dawn'},
 awk:{name:'觉醒狼王',desc:'预女摄 奇迹商人 + 4民 + 3狼 + 觉醒狼王',cnt:{seer:1,witch:1,dreamer:1,wonder:1,villager:4,wolf:3,awolfking:1},pack:['wolf','awolfking'],mark:'awolfking',
  n1:'close wonder dreamer wolf witch seer lucky awolfking dawn',n2:'close wonder dreamer wolf witch seer lucky awolfking dawn'},
 // 咒狐：第三方。狼刀无效，被预言家查验则出局；狼人或好人达成胜利条件时还在场，就由咒狐获胜
 cfox10:{name:'10人咒狐',desc:'预女猎 + 3民 + 3狼 + 咒狐 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,hunter:1,villager:3,wolf:3,cfox:1},pack:['wolf'],
  n1:'close wolf witch seer hunter cfox dawn',n2:'close wolf witch seer hunter dawn'},
 cfox:{name:'咒狐',desc:'预女猎白 + 3民 + 4狼 + 咒狐',cnt:{seer:1,witch:1,hunter:1,idiot:1,villager:3,wolf:4,cfox:1},pack:['wolf'],
  n1:'close wolf witch seer hunter idiot cfox dawn',n2:'close wolf witch seer hunter dawn'},
 cfoxcrow:{name:'咒狐乌鸦',desc:'预女猎乌 + 4民 + 2狼 + 狼王 + 咒狐',cnt:{...B4,crow:1,wolf:2,wolfking:1,cfox:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close wolf witch seer hunter wolfking crow cfox dawn',n2:'close wolf witch seer hunter wolfking crow dawn'},
 // 6–8 人局
 open6:{name:'6人明牌',desc:'预猎 + 2民 + 2狼 · 6 人',np:6,noSh:true,city:true,open:true,cnt:{seer:1,hunter:1,villager:2,wolf:2},pack:['wolf'],
  n1:'close wolf seer hunter dawn',n2:'close wolf seer hunter dawn'},
 dark6:{name:'6人暗牌',desc:'预守 + 2民 + 2狼 · 6 人',np:6,noSh:true,city:true,cnt:{seer:1,guard:1,villager:2,wolf:2},pack:['wolf'],
  n1:'close guard wolf seer dawn',n2:'close guard wolf seer dawn'},
 hunt6:{name:'6人猎杀潜狼',desc:'4猎人 + 2狼 · 首夜无狼刀 · 6 人',np:6,noSh:true,city:true,open:true,noK1:true,noPar:true,fill:'hunter',cnt:{hunter:4,wolf:2},pack:['wolf'],
  n1:'close wolf dawn',n2:'close wolf dawn'},
 cloud6:{name:'6人云端追捕',desc:'预女 + 2民 + 狼 + 狼王 · 6 人',np:6,noSh:true,city:true,self1:true,cnt:{seer:1,witch:1,villager:2,wolf:1,wolfking:1},pack:['wolf','wolfking'],mark:'wolfking',
  n1:'close wolf witch seer wolfking dawn',n2:'close wolf witch seer wolfking dawn'},
 last8:{name:'8人末日狂徒',desc:'预守骑 + 2民 + 3狼 · 首夜无狼刀 · 8 人',np:8,noSh:true,noK1:true,cnt:{seer:1,guard:1,knight:1,villager:2,wolf:3},pack:['wolf'],
  n1:'close guard wolf seer knight dawn',n2:'close guard wolf seer dawn'},
 // 10 人局：单狼自爆吞警徽，女巫只有首夜可以自救
 fast10:{name:'10人速推',desc:'预女猎 + 4民 + 3狼 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,hunter:1,villager:4,wolf:3},pack:['wolf'],
  n1:'close wolf witch seer hunter dawn',n2:'close wolf witch seer hunter dawn'},
 beauty10:{name:'10人狼美人骑士',desc:'预女白骑 + 3民 + 2狼 + 狼美人 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,idiot:1,knight:1,villager:3,wolf:2,beauty:1},pack:['wolf','beauty'],
  n1:'close wolf beauty witch seer idiot knight dawn',n2:'close wolf beauty witch seer dawn'},
 mask10:{name:'10人假面之夜',desc:'预女猎守白五抽三 + 4民 + 3狼 · 10 人',np:10,boomLost:true,self1:true,draw:['seer','witch','hunter','guard','idiot'],cnt:{seer:1,witch:1,hunter:1,villager:4,wolf:3},pack:['wolf'],
  n1:'close guard wolf witch seer hunter idiot dawn',n2:'close guard wolf witch seer hunter dawn'},
 hunt10:{name:'10人猎杀潜狼',desc:'7猎人 + 3狼 · 首夜无狼刀 · 10 人',np:10,noSh:true,city:true,open:true,noK1:true,noPar:true,fill:'hunter',cnt:{hunter:7,wolf:3},pack:['wolf'],
  n1:'close wolf dawn',n2:'close wolf dawn'},
 hid10:{name:'10人隐狼骑士',desc:'预女骑 + 4民 + 2狼 + 隐狼 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,knight:1,villager:4,wolf:2,hidwolf:1},pack:['wolf'],
  n1:'close wolf hidwolf witch seer knight dawn',n2:'close wolf hidwolf witch seer dawn'},
 agar10:{name:'10人觉醒石像鬼',desc:'预女守墓 + 4民 + 觉醒石像鬼 + 狼 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,guard:1,grave:1,villager:4,wolf:1,agargoyle:1},pack:['wolf','agargoyle'],mark:'agargoyle',antiHide:true,
  n1:'close guard wolf agargoyle witch seer grave convNote dawn',n2:'close convKnife guard wolf witch seer grave dawn'},
 agd10:{name:'10人觉醒摄梦人',desc:'预女墓 觉醒摄梦人 + 4民 + 觉醒石像鬼 狼王 · 10 人',np:10,boomLost:true,self1:true,cnt:{seer:1,witch:1,grave:1,adreamer:1,villager:4,wolfking:1,agargoyle:1},pack:['wolf','wolfking','agargoyle'],mark:['agargoyle','wolfking'],antiHide:true,
  n1:'close adreamer wolf agargoyle witch seer grave adreamEnd convNote dawn',n2:'close convKnife adreamer wolf witch seer grave adreamEnd dawn'}};
for(const b of Object.values(BOARDS)){b.n1=b.n1.split(' ');b.n2=b.n2.split(' ');}
const CAUSE={fox:'尾巴掉光出局',hid:'随狼出局',rogue:'毒发/伤重出局',exile:'放逐出局',night:'夜间阵亡',shot:'枪杀出局',duel:'决斗出局',boom:'自爆出局',love:'殉情出局',ww:'白狼王带走'};
const SKILL={check:'查验',poison:'毒药',gun:'猎枪',guard:'守护'},TSK={merchant:['check','poison','gun'],wonder:['check','poison','guard']}; // 商人能给的技能

/* ---------- 自定义板子 ---------- */
// 只用规则通用的角色；夜里顺序按固定规则自动排；存本机，键名 c_ 开头
const CBR={god:['seer','witch','hunter','guard','idiot','knight'],villager:['villager','hybrid'],wolf:['wolf','wolfking','beauty','demon']};
const CBO1='hybrid guard wolf beauty witch seer hunter wolfking knight idiot demon',CBO2='guard wolf beauty witch seer hunter wolfking demon';
const CBK='lrs-cb';
const cbList=()=>{try{const a=JSON.parse(localStorage.getItem(CBK));return Array.isArray(a)?a.filter(cbOk):[];}catch(e){return [];}};
const cbNum=d=>Object.values(d.cnt).reduce((a,b)=>a+b,0);
const cbCamp=(d,c)=>Object.entries(d.cnt).filter(([k])=>R[k]&&R[k].c===c).reduce((a,[,v])=>a+v,0);
// 不能开局的原因；空字符串表示可以
const cbWhy=d=>{const n=cbNum(d),g=cbCamp(d,'god'),v=cbCamp(d,'villager'),w=cbCamp(d,'wolf');
 return n<9||n>12?`共 ${n} 人，要 9–12 人`:!w?'至少要 1 个狼人':!g?'至少要 1 个神职':!v?'至少要 1 个平民':w>=g+v?'狼人要少于好人':!String(d.name||'').trim()?'请填板子名字':'';};
const cbOk=d=>d&&typeof d.k==='string'&&/^c_\w+$/.test(d.k)&&d.cnt&&Object.entries(d.cnt).every(([k,v])=>Object.values(CBR).flat().includes(k)&&Number.isInteger(v)&&v>=0&&v<=8)&&!cbWhy(d);
const cbShort={seer:'预',witch:'女',hunter:'猎',guard:'守',idiot:'白',knight:'骑',hybrid:'混'};
function cbBoard(d){const cnt=Object.fromEntries(Object.entries(d.cnt).filter(([,v])=>v>0)),has=k=>cnt[k]>0,w=['wolf','wolfking','beauty','demon'].filter(has);
 const desc=Object.keys(cbShort).filter(has).map(k=>cbShort[k]).join('')+(cnt.villager?` + ${cnt.villager}民`:'')+(cnt.wolf?` + ${cnt.wolf}狼`:'')+w.filter(k=>k!=='wolf').map(k=>' + '+R[k].n).join('');
 return {name:String(d.name).replace(/[<>&"'`\\]/g,'').trim().slice(0,16)||'自定义板子',desc:desc+(d.city?' · 屠城':'')+(d.noSh?' · 无警长':''),np:cbNum(d),cnt,pack:w,...(has('wolfking')?{mark:'wolfking'}:{}),bg:'std',custom:d,
  city:!!d.city,noSh:!!d.noSh,self1:!!d.self1,n1:['close',...CBO1.split(' ').filter(has),'dawn'],n2:['close',...CBO2.split(' ').filter(has),'dawn']};}
const regB=d=>{if(cbOk(d))BOARDS[d.k]=cbBoard(d);return !!BOARDS[d.k];};
cbList().forEach(regB);
// 删掉的、别处带来的自定义板子：不再出现在板子列表，但留着配置，用它打过的对局才显示得出名字、算得进统计
const CBO='lrs-cb-old',cbOld=()=>{try{const a=JSON.parse(localStorage.getItem(CBO));return Array.isArray(a)?a.filter(cbOk):[];}catch(e){return [];}};
const bdShow=k=>!BOARDS[k].custom||cbList().some(d=>d.k===k);
function cbKeep(a){const o=cbOld(),n=a.filter(d=>cbOk(d)&&!cbList().some(x=>x.k===d.k)&&!o.some(x=>x.k===d.k));n.forEach(d=>{if(!BOARDS[d.k])regB(d);});
 if(n.length)try{localStorage.setItem(CBO,JSON.stringify([...o,...n]));}catch(e){}}
// 配置已经没了的旧对局：按座位上的身份数回来
const cbGuess=g=>{const cnt={};g.seats.forEach(s=>{if(s&&s.role)cnt[s.role]=(cnt[s.role]||0)+1;});return {k:g.board,name:'自定义板子',cnt};};
const cbHeal=h=>cbKeep(h.filter((g,i)=>isCB(g.board)&&!BOARDS[g.board]&&h.findIndex(x=>x.board===g.board&&cbOk(cbGuess(x)))===i).map(cbGuess));
const cbAll=()=>[...cbList(),...cbOld()];
const cbReg=a=>(Array.isArray(a)?a:[]).filter(d=>{if(!cbOk(d))return false;if(!BOARDS[d.k])regB(d);return true;}); // 文件里带来的板子：先登记，确认后才存
const isCB=k=>/^c_/.test(k);
/* ---------- 状态 ---------- */
const KEY='lrs-werewolf-v2';
const freshNight=()=>({step:0,guard:null,dream:null,fear:null,swap:null,knife:null,anti:false,poison:null,check:null,gcheck:null,dcheck:null,
 charm:null,hunt:null,bknife:null,trade:null,lcheck:null,lpoison:null,lguard:null,learn:null,mcheck:null,mpoison:null,mguard:null,mknife:null,
 dance:[],mkQ:null,mkM:null,zx:null,wkT:[],elT:[],wkB:null,elB:null,wkC:null,elC:null,wkA:null,elA:null,gyS:false,gyB:null,hK:null,mK:null,hM:false,mM:false,hT:null,mT:null,vc:null,yc:null,red:null,stC:null,stM:null,stS:null,curse:null,enhT:null,enhK:null,enhP:null,hammer:null,sac:null,odin:null,cv:{},conv:null,dkill:false,mute:null,stab:null,hug:null,mark:null,bkill:null,crowC:null,wildM:null,claw:null});
// 西游杀的跨夜状态：宝物记为获得的夜数（0=没有），awake 觉醒的夜数
const freshAV=()=>({armor:false,cursed:[],enh:{gargoyle:0,wolfking:0,beauty:0},hammer:false,votes:0,assembled:0,sac:[],loki:null,thorDie:0,odinWin:false,shield:0}); // 复仇者联盟的跨夜状态
const freshWC=()=>({g:0,w:0,ma:{h:false,m:false},yc:{},red:false,why:[]}); // 世界杯：队长对决累计分、互攻是否用过、黄牌数、红卡、夜间得分原因
const freshXY=()=>({wukong:{A:0,B:0,C:0,usedB:false,awake:0},erlang:{A:0,B:0,C:0,usedB:false,awake:0},lastZx:0,bound:0,tang:0,gyUsed:false});
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// police 上警；out 退水；elLater 竞选延到第 2 天；v 记票草稿 {kind,round,c:PK 候选,m:{投票人:被投}}
const fresh=(board='hybrid')=>({id:newId(),board,out:[],elLater:false,v:null,names:Array(12).fill(''),host:'',police:[],day:1,night:true,model:null,used:{anti:false,poison:false},
 lastGuard:0,lastLG:0,lastDream:0,lastCharm:0,charmed:0,lastExile:0,swapped:[],danced:[],lastMask:0,traded:null,lucky:null,mech:null,mechUsed:{poison:false,guard:false},awakeDay:null,draw:null,claws:[],sealed:0,knightUsed:false,conv:0,ghostUsed:false,roar:null,rogue:null,markUsed:false,bigUsed:false,lastCurse:0,cursed:null,wild:0,wildT:'',lastMute:0,muted:null,stabUsed:false,hugUsed:false,badgeDone:false,badgeLost:false,xy:freshXY(),wc:freshWC(),av:freshAV(),
 n:freshNight(),d:null,talk:null,lw:null,win:null,seats:Array.from({length:BOARDS[board]&&BOARDS[board].np||12},(_,i)=>({n:i+1,role:null,dead:null,at:'',badge:false,flip:false})),log:[]});
// 补齐旧存档、旧撤销记录缺少的字段
// 一条坏记录会让历史、统计都打不开：读入时去掉
const logOk=a=>Array.isArray(a)?a.filter(l=>l&&typeof l.x==='string'&&typeof l.t==='string'):[];
function norm(s){
 delete s.hide; // 旧版的“隐藏身份”已移除
  const o=Object.assign(fresh(),s);o.n=Object.assign(freshNight(),s.n);
  o.host=hostOf(o);o.log=logOk(o.log);
  if(o.cbd&&o.cbd.k===o.board)regB(o.cbd); // 自定义板子用这一局开局时的配置：之后改过、删掉都不影响这一局
  if(!BOARDS[o.board])o.board='hybrid'; // 旧存档默认原板子
  {const dr=BOARDS[o.board].draw;if(!dr||!Array.isArray(o.draw)||o.draw.length!==3||new Set(o.draw).size!==3||!o.draw.every(k=>dr.includes(k)))o.draw=null;}
  o.seats.forEach(x=>{if(x.flip&&!x.dead)x.dead='exile';}); // 旧存档：已翻牌的白痴补记为出局
  if(o.talk&&o.talk.k==='day'&&(o.talk.o||[]).length){const t=o.talk,cur=t.o[t.i],o2=talkFrom([...t.o].sort((a,b)=>a-b),t.st,t.dir);if(o2.join()!==t.o.join()){t.o=o2;t.i=Math.max(0,o2.indexOf(cur));}} // 旧存档：警长排在最后的发言顺序，改回按座位轮流
  o.xy=Object.assign(freshXY(),s.xy||{});o.wc=Object.assign(freshWC(),s.wc||{});o.av=Object.assign(freshAV(),s.av||{});
  const fl=[].concat(BOARDS[o.board][o.day===1?'n1':'n2']).join(' ').split(' ');if(o.n.step>=fl.length)o.n.step=fl.length-1;
  return o;
}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.seats&&s.seats.length?norm(s):fresh();}catch(e){return fresh();}}
// 撤销记录：内存留 200 步，存盘留最近 50 步（环形 50 格，每步只写一格），刷新后仍可撤销
const UK='lrs-undo',UN=50;
let uTop=0,uCnt=0,undoDirty='';
const uMeta=()=>localStorage.setItem(UK,JSON.stringify({t:uTop,c:uCnt}));
function loadUndo(){
 try{
  const m=JSON.parse(localStorage.getItem(UK))||{},a=[];uTop=m.t>0?m.t:0;uCnt=m.c>0?Math.min(m.c,UN):0;
  for(let k=uCnt-1;k>=0;k--){const x=localStorage.getItem('lrs-u'+(uTop-k)%UN);if(x&&JSON.parse(x).seats)a.push(x);else{a.length=0;}}
  uCnt=a.length;return a;
 }catch(e){uCnt=0;return [];}
}
function clearUndo(){try{for(let k=0;k<UN;k++)localStorage.removeItem('lrs-u'+k);uCnt=0;uMeta();}catch(e){}}
function saveUndo(){
 const d=undoDirty;undoDirty='';
 try{
  if(d==='push'){uTop++;uCnt=Math.min(UN,uCnt+1);localStorage.setItem('lrs-u'+uTop%UN,undo[undo.length-1]);}
  else{uTop--;uCnt=Math.max(0,uCnt-1);}
  uMeta();
 }catch(e){clearUndo();}
}
let S=load(), undo=loadUndo();
// 假面之夜：五张神职抽三张，本局抽到的存在 S.draw，换出对应的配置
const DRB={};
function drawBD(b,d){const id=S.board+d.join();return DRB[id]||(DRB[id]={...b,cnt:{...Object.fromEntries(b.draw.filter(k=>d.includes(k)).map(k=>[k,1])),...Object.fromEntries(Object.entries(b.cnt).filter(([k])=>!b.draw.includes(k)))}});}
const BD=()=>{const b=BOARDS[S.board];return b&&b.draw&&S.draw?drawBD(b,S.draw):b;};
const noCard=k=>!!BD().draw&&BD().draw.includes(k)&&!cntOf(k); // 这张神职本局没抽到：照样空喊
const allCnt=b=>b.draw?{...Object.fromEntries(b.draw.map(k=>[k,1])),...b.cnt}:b.cnt; // 速查、一览图：列出可能出现的全部身份
const FILL=()=>BD().fill||'villager'; // 其他身份录完后自动补上的身份
const cntOf=k=>BD().cnt[k]||0;
const $=s=>document.querySelector(s);
let saveOk=true;
function save(){
 const put=()=>localStorage.setItem(KEY,JSON.stringify(S));
 try{
  try{put();}catch(e){clearUndo();try{put();}catch(e){while(true){if(!trimHist())throw e;try{put();break;}catch(e){}}}} // 空间不足时先让出撤销记录，再让出最旧的历史对局
  saveOk=true;
 }catch(e){if(saveOk)toast('无法存档：刷新后记录会丢失');saveOk=false;return;}
 if(undoDirty)saveUndo();
}
const label=()=>`第${S.day}${S.night?'夜':'天'}`;
const L=x=>S.log.push({t:label(),x});
const seatsOf=k=>S.seats.filter(s=>s.role===k);
const one=k=>seatsOf(k)[0];
const seat=n=>S.seats[n-1];
// 转化者（觉醒石像鬼转化的好人）：天亮后算狼人阵营，带着原有技能；其他狼人全部出局后失去技能、入狼窝带刀
// 野孩子：榜样出局时野孩子还活着，就变成狼人（记下时间，之后一直是狼）
function wildTurned(){if(S.wildT)return true;const w=one('wildchild');return !!(w&&S.wild&&!w.dead&&seat(S.wild)&&seat(S.wild).dead);} // 只读；变狼时间在 settle 里记下
const campOf=s=>S.conv&&s.n===S.conv?'wolf':s.role==='wildchild'&&wildTurned()?'wolf':R[s.role].c;
const isWolf=s=>!!(s&&s.role&&campOf(s)==='wolf');
const convLost=()=>!!S.conv&&!S.seats.some(s=>s.n!==S.conv&&s.role&&R[s.role].c==='wolf'&&!s.dead);
const inPack=s=>isWolf(s)&&(BD().pack.includes(s.role)||(s.role==='erlang'&&(wokeOld('erlang')||woke('erlang')))||(s.role==='nightmare'&&S.day>1)||(s.role==='doom'&&S.day>=4)||(s.role==='younger'&&S.awakeDay!==null&&S.awakeDay<S.day)||(s.n===S.conv&&convLost())||(s.role==='hidwolf'&&S.board!=='tamer'&&!S.seats.some(x=>!x.dead&&x.role!=='hidwolf'&&isWolf(x)&&BD().pack.includes(x.role)))||(s.role==='wildchild'&&isWolf(s)));
const XY=()=>S.xy;
const wokeOld=k=>!!S.xy[k].awake&&S.xy[k].awake<S.day; // 之前的夜晚已觉醒
const woke=k=>{const t=S.xy[k],s=S.seats.find(x=>x.role===k);return !!S.night&&!!s&&(!s.dead||s.at===`第${S.day}夜`)&&(t.awake===S.day||(!t.awake&&'ABC'.split('').every(c=>t[c]&&t[c]<S.day)));}; // 集齐三件后的下一夜觉醒（最早第三夜），当晚三件宝物再各用一次
const packWant=()=>BD().pack.reduce((a,k)=>a+cntOf(k),0);
const nm=n=>S.names[n-1]?' '+S.names[n-1]:'';
const lab=n=>`${n}号${nm(n)}`;
const sn=n=>`${lab(n)}${seat(n).role?'·'+R[seat(n).role].n:''}`;
const snv=n=>sn(n);
const used=k=>seatsOf(k).length+(k==='wolf'&&S.board==='avengers'?['gargoyle','wolfking','beauty'].reduce((a,x)=>a+seatsOf(x).length,0):0); // 被强化的黑法师仍占黑法师名额
const left=k=>cntOf(k)-used(k);
const snap=()=>{undo.push(JSON.stringify(S));if(undo.length>200)undo.shift();undoDirty='push';};
// 每次改动后：补平民、清掉失效录入、判胜负，再存盘和刷新界面
function settle(){autoVillagers();sync();autoOut();enforce();if(S.wildT&&!(S.wild&&seat(S.wild)&&seat(S.wild).dead))S.wildT='';if(!S.wildT&&wildTurned())S.wildT=label(); // 野孩子变狼：记下时间，之后一直是狼；榜样的出局被更正则变回来
 const w=checkWin();save();render();if(w)showWin();else{const k=nwKey(nightWin());if(k&&k!==nwShown){nwShown=k;if(stepsOf()[S.n.step]!=='dawn')showNightWin();}else if(!k)nwShown='';}}
// 操作中途出错就整步还原，避免留下改了一半的状态
function commit(text,fn){
 snap();
 try{fn();if(text)L(text);}catch(e){S=norm(JSON.parse(undo.pop()));undoDirty='';save();render();toast('操作失败，已还原');throw e;}
 settle();
}
function upd(fn){commit('',fn);}
function antiSet(v){if(!!S.n.anti!==v)upd(()=>S.n.anti=v);}
function toast(m){if(PKC)return; // 只是读选人规则时不弹提示
const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',Math.max(1400,m.length*110));}
// 弹层新打开时回到顶部；已打开时（如多选重绘）保持位置
function sheet(h,keep){const e=$('#sheet');e.classList.remove('rvw');e.innerHTML=h;$('#bg').classList.add('show');if(!keep)e.scrollTop=0;}
// 防连点：避免双击“下一步”时把下一个环节也跳过
let ADV=350,advAt=-1e4; // 用单调时钟，系统时间回拨也不会卡住按钮
function adv(fn){const t=performance.now();if(t-advAt<ADV)return;advAt=t;fn();}
function close_(){cdOff();$('#bg').classList.remove('show');if(!guideDone)guideTry();}
$('#bg').addEventListener('click',e=>{if(e.target.id==='bg')close_();});
// 电脑键盘按 Esc 关弹窗，和点弹窗外面一样。上面还有倒数、放大图、新手引导时先关那一层（各自处理）；输入法选字时按 Esc 不算
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing&&!e.defaultPrevented&&$('#bg').classList.contains('show')&&!$('#cd')&&!$('#zoom')&&!$('#guide'))close_();},true);
const pristine=()=>S.day===1&&S.night&&!S.log.length&&!S.draw&&!S.seats.some(s=>s.role||s.dead||s.badge);

/* ---------- 胜负：屠边 / 屠城 ---------- */
// 神职全部出局或平民（含混血儿）全部出局 → 狼人胜；狼人全部出局 → 好人胜。同时达成按狼刀在先
// 所有狼人夜里见面的板子：存活狼人数 ≥ 神职+平民数 → 狼人达成屠城条件（转化者等没见面的狼人在场时不算）
const allMeet=(b=BD())=>Object.keys(b.cnt).every(k=>R[k].c!=='wolf'||b.pack.includes(k));
// ph：只算到第几阶段（夜、天各一段）为止的出局，用来看某一夜结束时有没有达成条件
function sides(ph=0){
 const on=s=>!s.dead||(ph>0&&phaseKey(s.at)>ph),c=k=>S.seats.filter(s=>on(s)&&campOf(s)===k).length,g=c('god'),v=c('villager'),w=c('wolf'),t=c('third');
 const city=w&&!BD().noPar&&w>=g+v+t&&allMeet()&&S.seats.every(s=>!on(s)||campOf(s)!=='wolf'||inPack(s)),gw=t?'其他玩家':'神职+平民';
 let wolf=(BD().city?!g&&!v:!g||!v)?{side:'wolf',why:!g&&!v?cntOf('villager')?'神职、平民全体出局':'神职全体出局':!g?'神职全体出局':'平民全体出局'}:city?{side:'wolf',why:`存活狼人 ${w} 人 ≥ ${gw} ${g+v+t} 人，狼人达成屠城条件`}:null,good=!w?{side:'good',why:'狼人全体出局'}:null;
 if(S.board==='avengers'&&S.av.odinWin)good={side:'good',why:'奥丁神力 4 人全中'};
 if(S.board==='worldcup'){const sc=wcScore();if(sc.g>=5)good={side:'good',why:`先得 5 分（${sc.g}:${sc.w}）`};if(sc.w>=5)wolf={side:'wolf',why:`先得 5 分（${sc.w}:${sc.g}）`};}
 return {wolf,good};
}
// 咒狐在场时，狼人或好人一达成条件就改判咒狐获胜；当夜和某个阵营一起出局也算咒狐获胜
function judge(){
 if(S.seats.some(s=>!s.role))return null;
 const {wolf,good}=sides(),b=wolf||good,x=one('cfox');
 if(x&&b){
  if(!x.dead)return {side:'fox',why:b.why+'，咒狐仍在场'};
  if(S.win&&S.win.side==='fox'&&/仍在场/.test(S.win.why))return S.win; // 先达成的结果不变
  if(x.dead==='night'){const q=sides(phaseKey(x.at)),y=q.wolf||q.good;if(y)return {side:'fox',why:y.why+'，咒狐同一夜出局'};}}
 if(S.win){const keep=S.win.side==='wolf'?wolf:S.win.side==='good'?good:null;if(keep)return S.win;} // 先达成的结果不变
 return b;
}
// 返回 true 表示刚刚分出胜负
function checkWin(){
 const o=S.win,j=judge();S.win=j;
 if(j&&(!o||o.side!==j.side)){L(`🏆 ${winText()}`);tmReset();return true;}
 if(o&&!j)L('更正：胜负结果取消');
 return false;
}
const SDN={wolf:'狼人',good:'好人',fox:'咒狐'};
const wolfWin=w=>/分/.test(w.why)?'狼人获胜':/屠城/.test(w.why)||BD().city?'狼人屠城获胜':'狼人屠边获胜';
const sideWin=w=>`本局${SDN[w.side]}胜利`; // 达成条件就直接判定本局结果
const winText=(w=S.win)=>`${sideWin(w)}（${w.why}）`;
function showWin(){
 const w=S.win.side==='wolf';
 const gun=gunners().filter(s=>s.dead&&gunPend(s)&&!noGun(s)); // 刚出局、还没决定是否开枪的玩家
 sheet(`<div class="wn ${S.win.side}"><div class="wi">${(S.win.side==='fox'?['cfox']:S.board==='xiyou'?(w?['tianbing','erlang','tianbing']:['zixia','wukong','guanyin']):w?['wolf','wolfking','nightmare']:['seer','witch','hunter']).map(k=>`<img src="${ip(k)}" alt="">`).join('')}</div><h3>${sideWin(S.win)}</h3><p>${S.win.why}</p></div>${gun.length?note('刚有可开枪的玩家出局，请先处理开枪再宣布结果。'):''}
  <div class="opts">${gun.map(s=>`<button class="btn danger" style="grid-column:span 2" onclick="pickShot(${s.n})">${ic('gun')} ${lab(s.n)} 开枪</button>`).join('')}<button class="btn pri" style="grid-column:span 2" onclick="makeImage('','sum')">${ic('pic')} 本局总结卡（发群里）</button></div>
  <div class="wnb"><button class="btn" onclick="startGame(S.board)">${ic('redo')} 同板再来一局</button><button class="btn" ${sameUndo()?'':'disabled'} onclick="goBack()">← 点错了，返回</button></div>
  <p class="note wnl">也可以 <button class="lnk" onclick="openLog()">查看本局记录</button> · <button class="lnk" onclick="openReplay()">复盘讲解</button> · <button class="lnk" onclick="newGame()">换板子开新局</button></p>`);
}
// 已分胜负：流程停在这里，不再提示放逐、天黑；误操作用“上一步”退回
const ended=()=>!!S.win&&!S.night&&!playOn;let playOn=false; // playOn：自动测试用，分出胜负后仍显示白天流程
function endPanel(){
 const gun=gunners().filter(s=>s.dead&&!noGun(s)),nd=lastNight(),over=`游戏结束，${SDN[S.win.side]}胜利。`;
 wfHTML=`<div class="wf"><button class="btn bk" ${sameUndo()?'':'disabled'} aria-label="上一步" title="点错了，返回上一步" onclick="adv(goBack)">← 上一步</button><button class="btn pri" style="flex:2" onclick="openLog()">查看本局记录 →</button></div>`;
 return `<div class="wiz endw"><div class="wh"><span class="lbl"><small>对局结束 · ${label()}</small><b>${sideWin(S.win)}</b></span></div><div class="winbar ${S.win.side}" onclick="showWin()">${ic('cup')} ${S.win.why}</div>${say(`“${S.d?'':nd.length?`天亮了。昨晚，${nd.join('号、')}号玩家出局。`:'天亮了。昨晚是平安夜。'}${!S.d&&foxOut()?foxOut()+'号玩家随之出局。':''}${over}”`)}${dayTop()}
  ${gun.map(s=>{const t=s.shot&&s.shot.t;return row('开枪',lab(s.n)+'：'+(!s.shot?'<i>未选</i>':t?'带走 '+shotTs(s):'不开枪'),t?'更正':'开枪',t?`revokeShot(${s.n})`:`pickShot(${s.n})`);}).join('')}
  <div class="opts"><button class="btn pri" onclick="makeImage('','sum')">${ic('pic')} 本局总结卡</button><button class="btn" onclick="openReplay()">${ic('talk')} 复盘讲解</button><button class="btn" onclick="askImage()">${ic('pic')} 复盘长图</button><button class="btn" onclick="startGame(S.board)">${ic('redo')} 同板再来一局</button><button class="btn" onclick="newGame()">${ic('redo')} 换板子开新局</button></div>${note('结果已判定，流程到此结束。点错了就按“上一步”返回。')}</div>`;
}
// 夜里按已录入的技能预先结算：今晚的出局名单若已达成胜负条件，立即提示法官
function nightWin(){
 if(!S.night||S.win||S.seats.some(s=>!s.role))return null;
 const D=resolve().D;if(!D.length)return null;
 const bak=D.map(x=>{const s=seat(x);return [s,s.dead,s.at];});
 try{bak.forEach(([s])=>{s.dead='night';s.at=label();});[hidDue,foxDue].forEach(f=>{const s=f();if(s){bak.push([s,s.dead,s.at]);s.dead='night';}});return judge();}finally{bak.forEach(([s,d,a])=>{s.dead=d;s.at=a;});}
}
let nwShown='';
const nwKey=w=>w?S.id+'|'+S.day+'|'+w.side+'|'+w.why:'';
const nwText=w=>w.side==='wolf'?wolfWin(w):w.side==='fox'?'咒狐获胜':'好人阵营获胜';
const nightWinBar=()=>{const w=nightWin();return w?`<div class="winbar ${w.side}" onclick="showNightWin()">${ic('warn')} 按今晚已录入的技能结算：天亮后${nwText(w)}（${w.why}）</div>`:'';};
function showNightWin(){const w=nightWin();if(!w)return;const st=stepsOf(),di=st.indexOf('dawn');
 sheet(`<div class="wn ${w.side}"><h3>${ic('warn')} 已达成${SDN[w.side]}获胜条件</h3><p>按今晚已录入的技能结算，天亮后：${nwText(w)}（${w.why}）</p></div>${note('后面还没行动的身份（如女巫解药、守卫）仍可能改变结果；确认无误后可以直接去天亮结算。')}
  <div class="opts">${di>S.n.step?`<button class="btn pri" style="grid-column:span 2" onclick="close_();upd(()=>S.n.step=${di})">直接去天亮结算 →</button>`:''}<button class="btn" style="grid-column:span 2" onclick="close_()">继续夜晚流程</button></div>`);}
const winBar=()=>S.win?`<div class="winbar ${S.win.side}" onclick="showWin()">${ic('cup')} ${winText()}</div>`:'';

// 女巫的语音每晚一字不差：不管空刀、刀口是谁、解药是否已用，播报都一样，不给场上玩家透露狼队刀型
const WITCH_TTS='女巫请睁眼。昨晚被袭击的是这名玩家，你有一瓶解药，是否使用？你有一瓶毒药，是否使用？女巫请闭眼。';
/* ---------- 夜间判定 ---------- */
// 技能是否被挡：dead 出局 / fear 被恐惧 / seal 被血月封印
function blocked(k){
 const s=one(k);if(!s)return '';
 if(s.dead)return 'dead';
 if(s.n===S.conv&&convLost())return 'conv';
 if(S.n.fear===s.n&&k!=='nightmare')return 'fear';
 if(S.n.hug===s.n&&k!=='butterfly')return 'hug';
 if(S.sealed===S.day&&R[k].c==='god')return 'seal';
 if(S.board==='xiyou'&&S.n.elC===s.n&&(['guanyin','heixiong'].includes(k)||(k==='zixia'&&elCMain())))return 'dog'; // 哮天犬封印之后行动的身份；额外寻宝得到的哮天犬封不到已行动的紫霞；孙悟空免疫
 return '';
}
const BLK={hug:'今夜被花蝴蝶拥抱，技能失效，口令照念。',dead:'已出局：照常念口令，空喊流程。',conv:'是转化者，其他狼人已全部出局，失去原有技能：照常念口令。',fear:'今夜被噩梦之影恐惧，不能使用技能，口令照念。',seal:'今夜被血月封印，不能使用技能，口令照念。',dog:'今夜被哮天犬封印，不能使用技能，口令照念。'};
const blkNote=k=>blocked(k)?note(R[k].n+BLK[blocked(k)]):'';
// 魔术师交换后的实际号码
const mg=x=>{const w=S.n.swap;return x&&w&&w.length===2?(x===w[0]?w[1]:x===w[1]?w[0]:x):x;};
const awakeTonight=()=>{const e=one('elder'),y=one('younger');return !!(e&&e.dead&&y&&!y.dead&&S.awakeDay===null);};
// 查验结果：狼弟觉醒前验出好人
const seerWolf=s=>isWolf(s)&&s.role!=='hidwolf'&&!(s.role==='younger'&&S.awakeDay===null&&!awakeTonight());
const learned=()=>S.mech||(S.n.learn?{n:S.n.learn,role:seat(S.n.learn).role,day:S.day}:null);
const exactName=s=>!s.role?'未录入':s.role==='villager'&&S.board==='xiyou'?'猴孙':R[s.role==='mechwolf'&&learned()&&learned().role?learned().role:s.role].n;
// 梦语者当晚有没有行动（觉醒摄梦人得知）
function dreamActed(x){const s=seat(x),n=S.n;if(!s||!s.role)return false;
 if(s.role==='agargoyle'&&S.day===1)return true; // 首夜转化
 if(inPack(s))return n.knife>0; // 狼刀不空刀就算有行动
 if(blocked(s.role))return false;
 return s.role==='seer'?!!n.check:s.role==='witch'?!!(n.anti||n.poison):s.role==='grave'||s.role==='adreamer';}
const NS=()=>S.seats.length; // 座位数：6–12
// 商人：黑市商人或奇迹商人。luNow：现在的幸运儿（奇迹商人当晚选的当晚就算）；luOk：这一晚能不能用技能；luIs：幸运儿是不是这个身份
const MK=()=>cntOf('wonder')?'wonder':'merchant';
const luNow=()=>S.lucky||(cntOf('wonder')&&S.n.trade&&!S.traded&&!isWolf(seat(S.n.trade.n))?{...S.n.trade,day:S.day,used:false}:null);
const luOk=()=>{const u=luNow();return u&&!u.used&&!seat(u.n).dead&&!isWolf(seat(u.n))&&(cntOf('wonder')||u.day<S.day)?u:null;};
const luIs=k=>{if(!cntOf('wonder'))return false;const u=luNow();return !!u&&seat(u.n).role===k;};
const adj=x=>[x%NS()+1,(x+NS()-2)%NS()+1];
const hugWolf=()=>{const h=S.n.hug&&seat(S.n.hug);return !!(h&&isWolf(h));}; // 花蝴蝶抱到狼人：狼队当夜不能刀人
// 恶灵骑士反伤：今夜被毒（女巫死）或被查验（预言家死），同验同毒只死女巫；整局一次
function ghostHit(){const g=one('ghost'),n=S.n;if(!g||g.dead||S.ghostUsed)return '';
 if(n.poison&&mg(n.poison)===g.n&&one('witch'))return 'witch';
 if(n.check&&mg(n.check)===g.n&&one('seer'))return 'seer';return '';}
const packFeared=()=>{const f=S.n.fear&&seat(S.n.fear);return !!(f&&inPack(f))||hugWolf();};
function resolve(){
 const n=S.n,C={},N=[];let RG=0;
 const die=(x,c)=>{
  if(!x||seat(x).dead||C[x])return;
  if(seat(x).role==='rogue'&&c==='poison'){RG=x;N.push(`${x}号 老流氓中毒：不宣布，今天发言环节结束后死亡。`);return;}
  if(seat(x).role==='demon'){if(!N.includes('恶魔夜间免死。'))N.push('恶魔夜间免死。');return;}
  if(seat(x).role==='ghost'){if(!N.includes('恶灵骑士夜间免死。'))N.push('恶灵骑士夜间免死。');return;} // 刀、毒等夜间伤害都无效
  if(seat(x).role==='cfox'&&['knife','bkill'].includes(c)){N.push(`${x}号 咒狐被狼刀，不出局。`);return;}
  C[x]=c;
 };
 const dz=one('dancer'),pool=n.dance||[],dImm=!!(dz&&pool.includes(dz.n)); // 舞者在舞池：舞池 3 人免疫狼刀
 const safe=x=>n.dream===x||n.mguard===x,gd=x=>n.guard===x||n.lguard===x; // 守卫或幸运儿守护
 const K=['xiyou','avengers'].includes(S.board)?0:mg(n.knife||0),P=mg(n.poison||0),bk=n.bknife||0; // 西游杀的刀口在 xyResolve 里结算
 [P,n.lpoison].forEach(x=>{if(!x||safe(x))return;if(seat(x).role==='witchhunter')N.push('猎魔人免疫毒药。');else if(['dancer','mask'].includes(seat(x).role))N.push(`${R[seat(x).role].n}免疫毒药。`);else die(x,'poison');});
 if(n.mpoison&&n.dream!==n.mpoison)die(n.mpoison,'poison'); // 机械狼的毒穿盾
 if(K&&bk===K){if(!safe(K))die(K,'knife');N.push(`${K}号 同时被狼队和狼弟袭击，解药与守护无效。`);}
 else{
  if(K&&dImm&&pool.includes(K))N.push(`${K}号 在舞池（舞者共舞），免疫狼刀。`);
  else if(K&&!safe(K)){const g=gd(K);if(g===!!n.anti)die(K,'knife');if(g&&n.anti)N.push(`${K}号 同守同救，死亡。`);}
  if(bk&&!safe(bk)&&!gd(bk))die(bk,'knife');
 }
 if(n.mknife&&!safe(n.mknife)&&!gd(n.mknife))die(n.mknife,'knife');
 if(cntOf('tamer')){const t=one('tamer');N.push(t&&!t.dead&&!C[t.n]?`驯熊师 ${t.n}号 身边：${nearBy(t.n).join('、')}号 → 熊${roarNow()?'咆哮':'不咆哮'}（与死讯同时公布）`:'驯熊师已出局：熊不咆哮。');}
 if(n.mute>0&&cntOf('silencer')&&!blocked('silencer')&&!C[n.mute])N.push(`${n.mute}号 被禁言长老禁言：今天发言只能用肢体动作（与死讯同时公布）。`);
 if(n.hunt){const h=one('witchhunter');if(isWolf(seat(n.hunt)))die(n.hunt,'hunt');else{die(h&&h.n,'hunt');N.push('猎魔人狩猎到好人，猎魔人死亡。');}}
 if(n.bkill>0&&!blocked('bigwolf')&&cntOf('bigwolf'))die(n.bkill,'bkill'); // 大灰狼单独击杀：女巫只看到狼队刀口
 const G=ghostHit();if(G){die(one(G).n,'ghost');N.push(G==='witch'?'女巫毒了恶灵骑士，女巫当夜死亡（反伤整局一次）。':'预言家查验了恶灵骑士，预言家当夜死亡（反伤整局一次）。');}
 if(n.stab>0&&!blocked('stalker')&&cntOf('stalker'))die(n.stab,'stab'); // 潜行者暗杀：解药救不了
 if(n.trade&&isWolf(seat(n.trade.n))){const m=one(MK());die(m&&m.n,'trade');N.push(MK()==='wonder'?'奇迹商人选中的幸运儿是狼人，奇迹商人出局。':'黑市商人与狼人交易，黑市商人死亡。');}
 {const f=one('cfox');if(f&&!f.dead&&n.check&&mg(n.check)===f.n&&one('seer')&&!blocked('seer')){die(f.n,'curse');N.push(`${f.n}号 咒狐被预言家查验，出局。`);}}
 if(n.dream&&n.dream===S.lastDream){die(n.dream,'dream');N.push(`${n.dream}号 连续两夜被摄梦，死亡。`);}
 if(cntOf('adreamer')&&n.dkill&&n.dream&&S.day>1&&!blocked('adreamer')&&!seat(n.dream).dead){C[n.dream]='dreamkill';N.push(`${n.dream}号 被觉醒摄梦人梦语出局（不能发动技能）。`);} // 梦语出局不受免疫影响
 if(S.board==='xiyou')xyResolve(die,C,N);
 if(S.board==='worldcup')wcResolve(die,C,N);
 if(S.board==='avengers')avResolve(die,C,N);
 {const r=danceOut();if(r&&r.out){die(r.out,'dance');N.push(`舞池结算：${danceDesc(r)} → ${r.out}号 出局（解药救不了）。`);}}
 for(let i=0;i<2;i++){
  const d=one('dreamer'),b=one('beauty');
  if(d&&C[d.n]&&n.dream&&!C[n.dream]&&!seat(n.dream).dead){die(n.dream,'dream');N.push(`摄梦人死亡，梦游者 ${n.dream}号 一同死亡。`);}
  if(b&&C[b.n]&&n.charm&&!C[n.charm]&&!seat(n.charm).dead&&seat(n.charm).role!=='rogue'&&!(S.board==='rogue'&&C[b.n]==='poison')){die(n.charm,'love');N.push(`狼美人死亡，被魅惑的 ${n.charm}号 殉情。`);}
 }
 return {C,N,RG,D:Object.keys(C).map(Number).sort((a,b)=>a-b)};
}
// 昨夜死亡名单：结算结果 + 法官当夜手动标记的夜间阵亡
const nightDead=r=>[...r.D,...S.seats.filter(s=>s.dead==='night'&&s.at===label()).map(s=>s.n)].sort((a,b)=>a-b);
// 持枪身份：猎人 / 狼王 / 学到猎人的机械狼 / 拿到猎枪的幸运儿
const luckyGun=s=>!!S.lucky&&S.lucky.skill==='gun'&&S.lucky.n===s.n&&!isWolf(s); // 狼人拿不到幸运儿的技能（身份后改为狼人时同样作废）
// 狼王爪：觉醒狼王有两次，每晚可传一次给还没得到过的狼队友（S.claws 已传给谁，今夜刚传的也算）
const clawTo=()=>[...new Set([...S.claws,...(S.night&&S.n.claw>0?[S.n.claw]:[])])];
const nClaw=s=>s.role==='awolfking'?Math.max(0,2-clawTo().length):cntOf('awolfking')&&isWolf(s)&&clawTo().includes(s.n)?1:0;
const lastWolf=(s,D=[])=>!S.seats.some(x=>x!==s&&isWolf(x)&&!x.dead&&!D.includes(x.n));
const gunPend=s=>!s.shot||(!!s.shot.t&&!s.shot2&&nClaw(s)>1); // 还没决定开不开枪；觉醒狼王留着两爪时要问两次
const shotTs=s=>[s.shot,s.shot2].filter(h=>h&&h.t).map(h=>lab(h.t)).join('、');
const isGun=s=>nClaw(s)>0||s.role==='hunter'||s.role==='wolfking'||(s.role==='mechwolf'&&!!S.mech&&S.mech.role==='hunter')||luckyGun(s);
const gunName=s=>luckyGun(s)?'幸运儿':s.role==='wolf'&&nClaw(s)?'持爪狼人':R[s.role].n;
// 开枪窗口：当天出局（含昨夜死亡）的持枪玩家，天黑后仍可补记；幸运儿白天存活时也可开枪
const gunDay=()=>S.night?S.day-1:S.day;
const gunSpent=s=>luckyGun(s)&&S.lucky.used&&!(s.shot&&s.shot.day===gunDay()); // 幸运儿的枪在之前已用掉
const gunners=()=>S.seats.filter(s=>isGun(s)&&!gunSpent(s)&&(s.dead?[`第${gunDay()}天`,`第${gunDay()}夜`].includes(s.at):!S.night&&luckyGun(s)));
const gunTonight=s=>isGun(s)&&!(luckyGun(s)&&S.lucky.used);
// 不能开枪的原因（转化者已经开出的枪不受之后失去技能影响，仍可更正）
const noGun=s=>s.dead==='boom'?'自爆':s.dead==='love'?'殉情':s.ng||(s.n===S.conv&&!(s.shot&&s.shot.t)&&convLost()?'转化者已失去技能':s.dead&&nClaw(s)&&!(s.shot&&s.shot.t)&&lastWolf(s)?'是最后一狼':'');
// 今夜能否开枪（猎人 / 狼王 / 学到猎人的机械狼）
function noShoot(x){
 const r=resolve(),c=r.C[x];
 if(c==='poison')return '被毒杀';if(c==='dream')return '死于梦中';if(c==='dreamkill')return '被梦语出局';if(c==='love')return '殉情';
 if(S.conv===x&&convLost())return '转化者已失去技能';
 if(nClaw(seat(x))&&lastWolf(seat(x),r.D))return '是最后一狼';
 if(S.n.fear===x)return '被恐惧';if(S.n.hug===x)return '被花蝴蝶拥抱';if(S.sealed===S.day&&R[seat(x).role].c==='god')return '被血月封印';
 return '';
}


/* ---------- 复仇者联盟 ---------- */
const avEnhLeft=()=>['gargoyle','wolfking','beauty'].filter(k=>!S.av.enh[k]);
const avSk=()=>['seer','bear','medium','star'][S.day-1]||''; // 奇异博士：第 1–4 晚依次是预言家、熊、通灵师、观星，第五晚起退休
// 能量盔甲：今晚被黑魔法、金水查验或雷神之锤点到时自动触发，免疫一整夜，用过一次后失效
function avArmor(){const d=one('doom'),n=S.n;if(!d||d.dead||S.av.armor)return false;return n.knife===d.n||n.hammer===d.n||(avSk()==='seer'&&n.stC===d.n);}
const avShield=x=>!!x&&S.n.guard===x&&S.n.curse!==x; // 美队的盾；被诅咒的人盾无效
// 黑魔法（黑法师刀）的结果
function avKnife(){const K=S.n.knife||0,d=one('doom'),t=one('thor');if(!K)return '';if(avShield(K))return 'shield';if(d&&K===d.n&&avArmor())return 'armor';if(t&&K===t.n)return 'thor';return 'kill';}
// 雷神之锤的结果
function avHammer(){const H=S.n.hammer||0,t=one('thor'),c=one('cap'),d=one('doom');if(!H||!t||t.dead)return '';if(S.n.curse===H)return 'reflect';if(c&&H===c.n)return 'cap';if(d&&H===d.n&&avArmor())return 'armor';return 'kill';}
function avResolve(die,C,N){
 const n=S.n,t=one('thor'),k=avKnife(),h=avHammer();
 if(k==='shield')N.push(`${n.knife}号 被美国队长的盾守护，黑魔法无效。`);
 if(k==='armor')N.push('毁灭博士的能量盔甲挡下了黑魔法。');
 if(k==='thor')N.push(`雷神索尔被黑魔法击中，延迟一晚死亡。`);
 if(k==='kill')die(n.knife,'knife');
 if(h==='reflect'){die(t.n,'hammer');N.push(`雷神之锤点中被毁灭诅咒的 ${n.hammer}号，反弹击中索尔。`);}
 if(h==='cap')N.push('雷神之锤对美国队长无效。');
 if(h==='armor')N.push('雷神之锤击破了毁灭博士的能量盔甲。');
 if(h==='kill')die(n.hammer,'hammer');
 if(t&&!t.dead&&S.av.thorDie===S.day){die(t.n,'knife');N.push('雷神索尔昨晚中的黑魔法发作，死亡。');}
}
// 奥丁神力：献祭的三人都出局后觉醒（白天触发当夜觉醒，夜里触发隔一夜觉醒）
function thorAwake(){
 const A=S.av,t=one('thor');if(!t||t.dead||!S.night||A.sac.length<3)return false;let w=0;
 for(const x of A.sac){const s=seat(x);if(!s.dead)return false;const m=/第(\d+)(夜|天)/.exec(s.at||'');if(!m)return false;w=Math.max(w,+m[1]+(m[2]==='夜'?2:1));}
 return S.day>=w;
}
const odinCount=()=>(S.n.odin||[]).filter(x=>isWolf(seat(x))).length;
// 美国队长得票：普通人每晚默投，累计 5 票觉醒
const capTonight=()=>{const c=one('cap');return c?Object.entries(S.n.cv||{}).filter(([v,t])=>t===c.n&&seat(+v).role==='villager'&&!seat(+v).dead).length:0;};
const capVotes=tonight=>S.av.votes+(tonight&&S.night?capTonight():0);
const avAssemble=()=>{const c=one('cap');return !S.av.assembled&&!!c&&!c.dead&&capVotes(true)>=5;};
// 洛基：首夜随机给一个黑法师和一个复仇者阵营的号码，不说谁是谁
function avLoki(){
 const lk=one('loki'),d=one('doom'),ms=S.seats.filter(s=>BD().pack.includes(s.role)).map(s=>s.n);if(!lk||!d||ms.length<3)return null; // 黑法师含首夜已被强化的（狼王、狼美人、石像鬼）
 const good=S.seats.filter(s=>s.n!==lk.n&&!isWolf(s)&&s.n!==d.n).map(s=>s.n),p=S.av.loki;
 if(p&&p.length===2&&p.filter(x=>ms.includes(x)).length===1&&p.filter(x=>good.includes(x)).length===1)return p;
 const r=[ms[Math.floor(Math.random()*ms.length)],good[Math.floor(Math.random()*good.length)]];return Math.random()<.5?r:r.reverse();
}
function avBear(){
 const h=one('strange');if(!h)return null;
 const near=dir=>{const N=NS();for(let i=1;i<N;i++){const x=((h.n-1+dir*i)%N+N)%N+1;if(!seat(x).dead&&x!==h.n)return x;}return 0;};
 const pair=[...new Set([near(-1),near(1)].filter(Boolean))];return {pair,say:pair.some(x=>isWolf(seat(x)))};
}
const avSeer=x=>{const s=seat(x),d=one('doom');return s.role==='doom'&&d&&!S.av.armor?'good':isWolf(s)?'wolf':'good';}; // 盔甲在时毁灭博士验为金水
// 强化当晚生效：选好后黑法师立刻换成石像鬼/狼王/狼美人，当晚就能用（狼王得知能否开枪）；改选或取消时换回黑法师。enhP 记下已换的 [号码, 能力]
function avEnhApply(){
 const n=S.n,want=n.enhT&&n.enhK?[n.enhT,n.enhK]:null,p=n.enhP;
 if(p&&(!want||p[0]!==want[0]||p[1]!==want[1])){if(seat(p[0]).role===p[1])seat(p[0]).role='wolf';n.enhP=null;}
 if(want&&!n.enhP&&seat(want[0]).role==='wolf'){seat(want[0]).role=want[1];n.enhP=want;}
}
const enhMiss=()=>!!(S.n.enhT&&S.n.enhK&&!S.n.enhP); // 点到的不是黑法师：落空
function avEnforce(){
 const n=S.n,A=S.av;
 if(S.day===1&&n.knife!==0)n.knife=0; // 黑法师第一夜不攻击
 if(S.day===1){const p=avLoki();if(JSON.stringify(p)!==JSON.stringify(A.loki))A.loki=p;}
 if(S.day>1)n.sac=null;
 if(A.hammer)n.hammer=null;
 if(!thorAwake())n.odin=null;
 if(S.day>3||!avEnhLeft().length){n.enhT=n.enhK=null;}else{if(n.enhK&&!avEnhLeft().includes(n.enhK))n.enhK=null;if(n.enhT&&one('doom')&&n.enhT===one('doom').n)n.enhT=null;} // 毁灭博士不知道黑法师是谁：可以点任何人，点到的不是黑法师就落空
 avEnhApply();
 if(n.curse&&A.cursed.includes(n.curse))n.curse=null;
 const sk=avSk();if(sk!=='seer')n.stC=null;if(sk!=='medium')n.stM=null;if(sk!=='star')n.stS=null;
 if((n.stS||[]).some(x=>seat(x).dead))n.stS=null;
 for(const v of Object.keys(n.cv||{}))if(seat(+v).role!=='villager'||seat(+v).dead||seat(n.cv[v]).dead)delete n.cv[v];
}
function avDawnLog(){
 const n=S.n,A=S.av,who=k=>one(k)&&!one(k).dead;
 if(S.day===1&&(n.sac||[]).length)L(`雷神索尔：阿拉斯加献祭 ${n.sac.join('、')}号`);
 if(n.hammer)L(`雷神索尔：雷神之锤击 ${n.hammer}号`);
 if((n.odin||[]).length===4)L(`雷神索尔：奥丁神力 ${n.odin.join('、')}号 → 毁灭阵营 ${odinCount()} 人`);
 if(who('doom')){if(n.enhT&&n.enhK)L(`毁灭博士：强化 ${n.enhT}号 → ${R[n.enhK].n}${enhMiss()?'（不是黑法师，落空，这项能力用掉）':''}`);L(n.curse?`毁灭博士：诅咒 ${n.curse}号`:'毁灭博士：诅咒空过');}
 if(avArmor())L('毁灭博士的能量盔甲触发，之后失效');
 if(S.day===1&&A.loki)L(`洛基：得知 ${A.loki.join('、')}号（一个黑法师、一个复仇者阵营）`);
 const sk=avSk();
 if(who('strange')){
  if(sk==='seer'&&n.stC)L(`奇异博士查验：${n.stC}号 → ${avSeer(n.stC)==='wolf'?'查杀':'金水'}`);
  if(sk==='bear'){const b=avBear();if(b)L(`奇异博士（熊）：两侧 ${b.pair.join('、')}号 → ${b.say?'咆哮':'不咆哮'}`);}
  if(sk==='medium'&&n.stM)L(`奇异博士验身份：${n.stM}号 → ${exactName(seat(n.stM))}`);
  if(sk==='star'&&(n.stS||[]).length===3)L(`奇异博士观星：${n.stS.join('、')}号 → 毁灭阵营 ${n.stS.filter(x=>isWolf(seat(x))).length} 人`);
 }
 if(who('cap'))L(`美国队长：${n.guard>0?'盾守 '+n.guard+'号'+(n.curse===n.guard?'（被诅咒，盾无效）':''):'不守'}`);
 const cv=Object.entries(n.cv||{});if(cv.length)L(`普通人默投：${cv.map(([v,t])=>v+'→'+t).join('、')}｜美国队长今晚 ${capTonight()} 票，累计 ${capVotes(true)} 票`);
 if(avAssemble())L('美国队长累计 5 票觉醒：Avengers assemble！英雄们睁眼互认');
}
function avCarry(){
 const n=S.n,A=S.av;
 if(avArmor())A.armor=true;
 if(avKnife()==='thor')A.thorDie=S.day+1;
 if(avAssemble())A.assembled=S.day;
 A.votes+=capTonight();
 if(n.curse)A.cursed.push(n.curse);
 if(n.hammer)A.hammer=true;
 if(S.day===1&&(n.sac||[]).length===3)A.sac=[...n.sac];
 if((n.odin||[]).length===4&&odinCount()===4)A.odinWin=true;
 A.shield=avShield(n.guard)?n.guard:0;
 if(n.enhT&&n.enhK)A.enh[n.enhK]=n.enhP?n.enhT:-n.enhT; // 身份在选的时候已经换好；落空的能力照样用掉（记负数）
}
const AVSTEPS={
 thor:()=>{const s=one('thor'),b=blocked('thor'),n=S.n,A=S.av,aw=thorAwake();let body=idRow('thor')+blkNote('thor');
  if(s&&!s.dead&&!b){
   if(S.day===1)body+=row('献祭 3 人',(n.sac||[]).length?n.sac.join('、')+'号':'<i>未选</i>','选择','pickSac()')+note('第一夜盲选三个号码作为阿拉斯加献祭；这三人都出局后觉醒奥丁神力（白天触发当夜觉醒，夜里触发隔一夜觉醒）。');
   else body+=note(`献祭：${A.sac.join('、')||'—'}号（已出局 ${A.sac.filter(x=>seat(x).dead).length}/3）${aw?'，奥丁神力已觉醒':''}${A.thorDie===S.day?'。索尔昨晚中了黑魔法，今晚天亮时死亡':''}`);
   if(!A.hammer)body+=tgt('雷神之锤（一次）','hammer',{none:'不使用'})+note('当场击毙一名玩家；对美国队长无效；能破毁灭博士的能量盔甲；点到被毁灭诅咒的人会反弹击中索尔自己。');
   if(aw)body+=row('奥丁神力 4 人',(n.odin||[]).length?n.odin.join('、')+'号':'<i>未选</i>','选择','pickOdin()')+((n.odin||[]).length===4?res(odinCount()<4,`其中毁灭阵营 ${odinCount()} 人${odinCount()===4?'：4 人全中，复仇者阵营获胜！':''}`):'')+note('可以点尸体；得知其中毁灭阵营的人数（0–4），4 人全中复仇者阵营直接获胜。');
  }
  return {t:'雷神索尔',tts:'雷神索尔请睁眼。'+(S.day===1?'请选三个号码作为阿拉斯加献祭。是否使用雷神之锤？':'是否使用雷神之锤？如果奥丁神力已经觉醒，请点四个号码。')+'雷神索尔请闭眼。',say:eye('thor')+(S.day===1?'请选三个号码作为阿拉斯加献祭。':'')+(A.hammer?'':'是否使用雷神之锤？')+(aw?'请点四个号码使用奥丁神力。':'')+'”<br>（比划号码）'+shut('thor'),body,
   ok:has('thor')&&(!s||!!s.dead||!!b||((S.day>1||(n.sac||[]).length===3)&&(A.hammer||n.hammer!==null)&&(!aw||(n.odin||[]).length===4)))};},
 doom:()=>{const s=one('doom'),b=blocked('doom'),n=S.n,A=S.av,enh=S.day<=3&&avEnhLeft().length>0;let body=idRow('doom')+blkNote('doom');
  if(s&&!s.dead&&!b){
   if(S.day===1)body+=res(1,`阿拉斯加献祭：${(n.sac||[]).length?n.sac.join('、')+'号':'索尔还没选'}`);
   if(enh)body+=row('强化黑法师',n.enhT?lab(n.enhT):'<i>未选</i>','选择',"pickT('enhT')")+row('强化能力',n.enhK?R[n.enhK].n:'<i>未选</i>','选择',"pickOpt('enhK')")+note(`第 1–3 夜每晚强化一位黑法师，从${avEnhLeft().map(k=>R[k].n).join('、')}里选一项（当晚生效，被强化的黑法师当晚就能用；狼王得知能否开枪）：石像鬼每晚验一人具体身份；狼王出局可开枪；狼美人每晚魅惑一人。毁灭博士不知道黑法师是谁，可以点任何人；点到的不是黑法师就落空，这项能力照样用掉。`)+(enhMiss()?note(`⚠ ${n.enhT}号 不是黑法师：这次强化会落空。`):'');
   body+=tgt('毁灭诅咒','curse',{none:'空过'})+note(`每晚可以诅咒一个号码（也可以空过），不能重复${A.cursed.length?`（已诅咒：${A.cursed.join('、')}号）`:''}。被诅咒的人：美队的盾无效；被雷神之锤点到则反弹回索尔。`)+
    note(A.armor?'能量盔甲已失效。':'能量盔甲：自动免疫一整夜的黑魔法、金水查验或雷神之锤，触发一次后失效（通灵师验身份无视盔甲）。')+(S.day>=4?note('第四晚起，毁灭博士在黑法师环节一起睁眼刀人。'):note('毁灭博士和黑法师不见面，第四晚起才一起刀人。'));
  }
  return {t:'毁灭博士',say:eye('doom')+(S.day===1?'这是阿拉斯加献祭的三个号码。':'')+(enh?'今晚强化哪位黑法师，给什么能力？':'')+'今晚诅咒谁？”<br>（比划号码）'+shut('doom'),body,
   ok:has('doom')&&(!s||!!s.dead||!!b||(n.curse!==null&&(!enh||(!!n.enhT&&!!n.enhK))))};},
 loki:()=>{const s=one('loki'),p=S.av.loki;let body=idRow('loki');
  if(s)body+=p?res(1,`告诉洛基：${p.join('、')}号`)+note('一个是黑法师，一个是复仇者阵营，不说谁是谁（App 随机选的）。'):note('先录入三位黑法师和毁灭博士，App 会随机选出两个号码。');
  return {t:'洛基',say:eye('loki')+'这两个号码，一个是黑法师，一个是复仇者阵营。”<br>（法官比划两个号码）'+shut('loki'),body,ok:has('loki')&&(!s||!!p)};},
 strange:()=>{const s=one('strange'),b=blocked('strange'),n=S.n,sk=avSk();let body=idRow('strange')+blkNote('strange');
  const nm={seer:'预言家：验金水或查杀',bear:'熊：法官宣布咆哮与否',medium:'通灵师：验具体身份',star:'观星：选三个号码得知毁灭阵营人数'}[sk]||'退休，没有技能';
  if(s&&!s.dead&&!b){body+=res(1,`今晚技能：${nm}`);
   if(sk==='seer')body+=tgt('查验','stC')+(n.stC?res(avSeer(n.stC)!=='wolf',`${n.stC}号：${avSeer(n.stC)==='wolf'?'查杀':'金水'}`):'')+note('毁灭博士的能量盔甲在时，被查验为金水（盔甲随之失效）。');
   if(sk==='bear'){const x=avBear();if(x)body+=res(!x.say,`两侧 ${x.pair.join('、')}号：${x.say?'咆哮（有毁灭阵营）':'不咆哮'}`);}
   if(sk==='medium')body+=tgt('验具体身份','stM')+(n.stM?res(1,`${n.stM}号：${exactName(seat(n.stM))}`):'')+note('通灵师无视能量盔甲。');
   if(sk==='star')body+=row('观星 3 人',(n.stS||[]).length?n.stS.join('、')+'号':'<i>未选</i>','选择','pickStar()')+((n.stS||[]).length===3?res(1,`其中毁灭阵营 ${n.stS.filter(x=>isWolf(seat(x))).length} 人`):'');
  }
  return {t:'奇异博士',say:eye('strange')+({seer:'今晚你要查验谁？',bear:'',medium:'今晚你要验谁的具体身份？',star:'请选三个号码观星。'}[sk]||'')+'”'+shut('strange'),body,
   ok:has('strange')&&(!s||!!s.dead||!!b||!sk||sk==='bear'||(sk==='seer'&&!!n.stC)||(sk==='medium'&&!!n.stM)||(sk==='star'&&(n.stS||[]).length===3))};},
 cap:()=>{const b=blocked('cap'),c=S.n.curse,g=S.n.guard;return {t:'美国队长',say:eye('cap')+'今晚你要用盾牌守护谁？”<br>（比划号码；可以守自己）'+shut('cap'),
  body:idRow('cap')+blkNote('cap')+tgt('盾牌守护','guard',{none:'不守',dis:b})+(g&&c===g?res(0,`${g}号 被毁灭诅咒，盾无效`):'')+note(`可以守自己，不能连续两晚守同一人${S.lastGuard?`（昨晚守 ${S.lastGuard}号）`:''}。盾挡黑魔法攻击和狼王的枪。`),ok:has('cap')&&(!!b||S.n.guard!==null)};},
 civ:()=>{const vs=S.seats.filter(s=>s.role==='villager'&&!s.dead),cv=S.n.cv||{};
  return {t:'愤怒的普通人',say:'“愤怒的普通人，请闭着眼睛，比划一个号码，认出你心中的美国队长。”<br>（普通人不睁眼，法官逐一记录）',
   body:(vs.length?vs.map(s=>row(`${s.n}号 投给`,cv[s.n]?cv[s.n]+'号':'<i>未选</i>','选择',`pickCiv(${s.n})`)).join(''):note('先录入其他身份，普通人会自动补齐。'))+res(1,`美国队长今晚 ${capTonight()} 票，累计 ${capVotes(true)}/5`)+note('普通人投中美国队长的票累计到 5 张，美国队长觉醒，英雄们睁眼互认一次。'),
   ok:vs.length>0&&vs.every(s=>cv[s.n])};},
 assemble:()=>{const go=avAssemble(),hs=['strange','loki','cap','thor'].map(k=>one(k)).filter(s=>s&&!s.dead).map(s=>s.n);
  return {t:'复仇者集结',say:go?'“Avengers assemble！美国队长的集结呼唤响起，复仇者们请睁眼，互相确认身份。”<br>“复仇者们请闭眼。”':'“（美国队长尚未觉醒，本环节不念口令）”',
   body:go?res(1,`美国队长累计 ${capVotes(true)} 票觉醒：${hs.join('、')}号 睁眼互认`):note(S.av.assembled?`复仇者已在第 ${S.av.assembled} 夜集结过。`:`美国队长累计 ${capVotes(true)}/5 票，未觉醒。`),ok:true};}
};

/* ---------- 世界杯 ---------- */
const WCM={atk:'进攻',def:'防守',hyd:'补水'}; // 每晚必须三选一；互攻另外选，不占出招
// 被踢的一方得分：进攻对防守→防守得分；防守对补水→补水得分；补水对进攻→进攻得分
const WCWIN={def:'atk',hyd:'def',atk:'hyd'};
const wcMoves=f=>Object.entries(WCM);
const wcHere=k=>{const s=one(k);return !!s&&(!s.dead||(S.night&&s.at===label()));}; // 今晚开始时还在场
// 今晚队长对决：返回双方得分和说明
function wcDuel(){
 const n=S.n,h=one('haaland'),m=one('mbappe'),hk=wcHere('haaland')&&n.hK,mk=wcHere('mbappe')&&n.mK,o={g:0,w:0,t:[]};
 if(hk&&mk){const d=`哈队 ${WCM[hk]} 对姆队 ${WCM[mk]}`;
  if(WCWIN[hk]===mk){o.g++;o.t.push(d+'，好人 +1');}else if(WCWIN[mk]===hk){o.w++;o.t.push(d+'，狼人 +1');}else o.t.push(d+'，不得分');}
 // 互攻（整局一次）：出招之外另外选，点中对方队长 +2
 if(hk&&n.hM&&n.hT){if(m&&n.hT===m.n){o.g+=2;o.t.push(`哈队互攻点中姆队，好人 +2`);}else o.t.push(`哈队互攻点 ${n.hT}号，没点中`);}
 if(mk&&n.mM&&n.mT){if(h&&n.mT===h.n){o.w+=2;o.t.push(`姆队互攻点中哈队，狼人 +2`);}else o.t.push(`姆队互攻点 ${n.mT}号，没点中`);}
 return o;
}
// 比分：队长对决累计分 + 出局计分（放逐、黄牌、红卡出局：狼人出局好人 +1，好人出局狼人 +1；狼刀不计）
function wcScore(tonight){
 let g=S.wc.g,w=S.wc.w;
 S.seats.forEach(s=>{if(s.dead==='exile'||(s.dead&&s.wco)){if(isWolf(s))g++;else w++;}});
 if(tonight&&S.night){const d=wcDuel();g+=d.g;w+=d.w;}
 return {g,w};
}
// 比分明细：每一分是怎么来的（夜间对决、互攻 + 白天放逐、黄牌、红卡出局）
function wcWhy(tonight){
 const l=[...(S.wc.why||[])];
 if(tonight&&S.night)wcDuel().t.filter(t=>/\+\d/.test(t)).forEach(t=>l.push(`${label()}（今晚）：${t}`));
 S.seats.forEach(s=>{if(s.dead==='exile'||(s.dead&&s.wco)){const w=isWolf(s),how=s.dead==='exile'?'被放逐':s.wco==='red'?'吃红卡罚下':'吃两张黄牌罚下';l.push(`${s.at||''}：${s.n}号（${w?'狼人':'好人'}）${how}，${w?'好人':'狼人'} +1`);}});
 return l;
}
const wcWhyHtml=t=>{const l=wcWhy(t);return l.length?`<div class="wcw">${l.map(x=>`<div>${x}</div>`).join('')}</div>`:'';};
const wcFoul=(a,b)=>{const c=s=>isWolf(s)&&s.role!=='mbappe'?'w':'g';return c(seat(a))!==c(seat(b));}; // 姆队查验为好人阵营
function wcResolve(die,C,N){
 const n=S.n;
 if(n.red>0){die(n.red,'red');N.push(`裁判红卡：${n.red}号 直接罚下。`);}
 if(n.yc>0){const c=(S.wc.yc[n.yc]||0)+1;if(c>=2){die(n.yc,'yellow');N.push(`${n.yc}号 第二张黄牌，罚下出局。`);}else N.push(`${n.yc}号 得到第一张黄牌。`);}
}
function wcEnforce(){
 const n=S.n,r=one('referee'),self=!!(r&&n.knife===r.n);
 for(const [k,f] of [['haaland','h'],['mbappe','m']]){if(!wcHere(k)){n[f+'K']=n[f+'T']=null;n[f+'M']=false;continue;}if(n[f+'K']&&!WCM[n[f+'K']])n[f+'K']=null;if(S.wc.ma[f])n[f+'M']=false;if(!n[f+'M'])n[f+'T']=null;}
 if(n.anti&&(!r||r.dead||S.used.anti||(self&&S.day===1)))n.anti=false; // 首夜被刀不能自吹
 if(n.red&&!(r&&!r.dead&&self&&S.day===1&&!S.wc.red&&!n.anti))n.red=null; // 红卡：首夜被刀时才能发，整局一次
 if((n.vc||[]).some(x=>seat(x).dead))n.vc=null;
}
function wcDawnLog(r){
 const n=S.n,who=k=>one(k)&&!one(k).dead;
 for(const [k,f] of [['haaland','h'],['mbappe','m']])if(who(k))L(`${R[k].n}：${n[f+'K']?WCM[n[f+'K']]:'未出招'}${n[f+'M']&&n[f+'T']?'｜互攻 '+n[f+'T']+'号':''}`);
 wcDuel().t.forEach(t=>L('队长对决：'+t));
 if(who('var')&&n.vc&&n.vc.length===2)L(`VAR：${n.vc.join('、')}号 → ${wcFoul(n.vc[0],n.vc[1])?'犯规':'没犯规'}`);
 if(who('referee'))L(`裁判：${n.anti?'吹哨判 '+n.knife+'号 被刀无效':'未吹哨'}｜${n.yc?'黄牌 '+n.yc+'号':'未发黄牌'}${n.red?'｜红卡 '+n.red+'号':''}`);
}
function wcCarry(r){
 const n=S.n,w=S.wc,d=wcDuel();w.g+=d.g;w.w+=d.w;w.why=w.why||[];d.t.filter(t=>/\+\d/.test(t)).forEach(t=>w.why.push(`${label()}：${t}`));
 if(n.hM&&n.hT&&wcHere('haaland'))w.ma.h=true;if(n.mM&&n.mT&&wcHere('mbappe'))w.ma.m=true;
 if(n.yc>0)w.yc[n.yc]=(w.yc[n.yc]||0)+1;if(n.red>0)w.red=true;
 r.D.forEach(x=>{if(['yellow','red'].includes(r.C[x]))seat(x).wco=r.C[x];}); // 黄牌、红卡出局要计分
}
function capStep(k){
 const f=k==='haaland'?'h':'m',s=one(k),b=blocked(k),opp=k==='haaland'?'姆队':'哈队',v=S.n[f+'K'];
 let body=idRow(k)+blkNote(k);
 const used=S.wc.ma[f],mOn=S.n[f+'M'];
 if(s&&!s.dead&&!b)body+=row('出招',v?WCM[v]:'<i>未选</i>','选择',`pickOpt('${f}K')`)+
  `<div class="row"><span>互攻</span><b>${used?'已用过':mOn?'发动':'不发动'}</b><button class="btn ${mOn?'act':''}" ${used?'disabled':''} onclick="upd(()=>S.n.${f}M=!S.n.${f}M)">${mOn?'取消':'发动'}</button></div>`+(mOn?tgt('互攻点',f+'T'):'')+
  note(`出招每晚必须三选一：进攻对防守，防守得 1 分；防守对补水，补水得 1 分；补水对进攻，进攻得 1 分；同招不得分。互攻整局一次，出招之外另外发动：点中${opp}得 2 分${used?'（已用过）':''}。`);
 return {t:R[k].n,tts:R[k].n+'请睁眼。请出招：进攻、防守、补水，三选一。要不要发动互攻？发动就点一个号码。'+R[k].n+'请闭眼。',say:eye(k)+'请出招：进攻、防守、补水，三选一。'+(used?'':'要不要发动互攻？发动就点一个号码。')+'”<br>（比划手势）'+shut(k),body,ok:has(k)&&(!s||!!s.dead||!!b||(!!v&&(!mOn||!!S.n[f+'T'])))};
}
function gkStep(k){
 const s=one(k),b=blocked(k),sc=wcScore(true);
 return {t:R[k].n,say:eye(k)+'”<br>（法官用手势告知目前比分：好人几分对狼人几分）'+shut(k),
  body:idRow(k)+blkNote(k)+(s&&!s.dead&&!b?res(1,`比分：好人 ${sc.g} : ${sc.w} 狼人`)+wcWhyHtml(true)+note('比分含队长对决（含今晚）和白天放逐、黄牌、红卡出局的计分；狼刀不计。'):''),ok:has(k)};
}
const WCSTEPS={
 haaland:()=>capStep('haaland'),
 mbappe:()=>capStep('mbappe'),
 var:()=>{const b=blocked('var'),l=S.n.vc||[];return {t:'视频裁判 VAR',say:eye('var')+'请选两个号码，看看有没有犯规。”<br>（法官手势：犯规 / 没犯规）'+shut('var'),
  body:idRow('var')+blkNote('var')+(b?'':row('VAR 两人',l.length?l.join('、')+'号':'<i>未选</i>','选择','pickVar()')+(l.length===2?res(!wcFoul(l[0],l[1]),`${l.join('、')}号：${wcFoul(l[0],l[1])?'犯规（不同阵营）':'没犯规（同一阵营）'}`):''))+note('不同阵营为犯规；姆队查验为好人阵营。'),ok:has('var')&&(!!b||l.length===2||!!(one('var')&&one('var').dead))};},
 referee:()=>{const r=one('referee'),b=blocked('referee'),n=S.n,self=!!(r&&n.knife===r.n),n1=S.day===1,dead=r&&r.dead;
  const wOk=!b&&!dead&&!S.used.anti&&n.knife>0&&!(self&&n1),redOk=!b&&!dead&&self&&n1&&!S.wc.red&&!n.anti;
  const yc=Object.entries(S.wc.yc).filter(([x,c])=>c&&!seat(+x).dead).map(([x,c])=>`${x}号 ${c} 张`).join('、');
  return {t:'裁判',tts:'裁判请睁眼。昨晚被袭击的是这名玩家，是否吹哨判无效？还是今晚要给谁黄牌？'+(n1?'如果被袭击的是你，你还可以发一张红卡。':'')+'裁判请闭眼。',say:(n.knife>0?`“裁判请睁眼。昨晚<em class="k">【${n.knife}】号</em>玩家被袭击，是否吹哨判无效？还是今晚要给谁黄牌？（哨子和黄牌二选一）`:'“裁判请睁眼。昨晚无人被袭击。今晚要给谁黄牌？')+''+(redOk?'你还可以发一张红卡。':'')+'”<br>“裁判请闭眼。”',
   body:idRow('referee')+blkNote('referee')+(dead?'':`<div class="row"><span>哨子</span><b>${S.used.anti?'已用':n.anti?'判 '+n.knife+'号 无效':'可用'}</b><button class="btn ${n.anti?'act':''}" ${wOk||n.anti?'':'disabled'} onclick="upd(()=>S.n.anti=!S.n.anti)">${n.anti?'取消':'吹哨'}</button></div>`+
    (self&&n1?note('裁判首夜被刀：不能自吹，可以发一张红卡。'):'')+tgt('黄牌','yc',{none:'不发',dis:b||n.anti})+note(`${n.anti?'今晚已吹哨，不能再发黄牌。':''}哨子和黄牌每晚二选一；每晚可以发一张黄牌，同一人累计两张出局。${yc?'已有黄牌：'+yc+'。':''}`)+
    (redOk||n.red?tgt('红卡','red',{none:'不发'})+note('红卡：当晚直接罚下一人（整局一次）。'):'')),ok:has('referee')&&(!!b||!!dead||n.yc!==null)};},
 keeper:()=>gkStep('keeper'),
 gkwolf:()=>gkStep('gkwolf')
};

/* ---------- 西游杀 ---------- */
const TR={wukong:{A:'火眼金睛',B:'定海神针',C:'镇魔圈'},erlang:{A:'天眼',B:'三尖两刃刀',C:'哮天犬'}};
// 宝物功能（简短）
const TRF={wukong:{A:'觉醒时验具体身份',B:'获得当晚用：点中二郎神则其出局',C:'获得当晚用：护一人及左右'},erlang:{A:'觉醒时验具体身份',B:'获得当晚用：点中齐天大圣则其出局',C:'获得当晚用：封印一人技能'}};
const trN=(k,c)=>`${c} ${TR[k][c]}（${TRF[k][c]}）`;
const LEAD={wukong:'孙悟空',erlang:'二郎神'};
const kindOf=s=>isWolf(s)?'A':R[s.role].c==='god'?'B':'C'; // 点到狼人 A，神职 B，平民（含唐僧）C
const gotNow=(k,c)=>!!S.night&&huntRes(k).some(r=>r.got&&r.c===c);
const canUse=(k,c)=>woke(k)||(c!=='A'&&gotNow(k,c)); // B、C 获得当晚立即使用；觉醒当晚三件宝物再各用一次
const hunting=k=>!woke(k)&&!wokeOld(k); // 觉醒后不再寻宝
const elCMain=()=>{if(woke('erlang'))return true;const r=huntRes('erlang')[0];return !!(r&&r.got&&r.c==='C');}; // 哮天犬在二郎神主环节使用（紫霞之前）
// 西游杀的平民用西游风格的图
// 西游杀、世界杯的平民（好人队球员）和世界杯的狼人（狼队球员）用各自风格的图
const pic=(k,b=S.board)=>k==='villager'&&b==='xiyou'?'villager-xy':(b==='worldcup'||b==='avengers')&&(k==='villager'||k==='wolf')?k+(b==='worldcup'?'-wc':'-av'):k;
const ring12=x=>[x===1?NS():x-1,x,x===NS()?1:x+1];
// 唐僧：离孙悟空座位最近的平民，两边一样近取顺时针方向（顺大于逆）
function findTang(){
 const w=one('wukong'),v=seatsOf('villager');if(!w||v.length!==cntOf('villager'))return 0;
 const d=x=>{const a=Math.abs(x-w.n);return Math.min(a,NS()-a);};
 const cw=x=>((x-w.n)%NS()+NS())%NS()===d(x)?0:1; // 顺时针（号码递增方向）优先
 return v.map(s=>s.n).sort((a,b)=>d(a)-d(b)||cw(a)-cw(b))[0];
}
// 紫霞加持：点中领袖则该领袖今晚在“额外寻宝”环节多寻宝一次；被哮天犬封印的紫霞不能加持
function boosted(k){const z=one('zixia'),t=S.n.zx&&seat(S.n.zx);return !!(z&&!z.dead&&!blocked('zixia')&&t&&t.role===k&&hunting(k));}
const picks=k=>hunting(k)?1+(boosted(k)?1:0):0; // 主环节寻宝 1 次，紫霞加持后在额外环节再寻 1 次
// 今晚寻宝的结果（按点的顺序）；已有的类别、点到唐僧都是“无法获取”
function huntRes(k){
 const have={...XY()[k]},T=S.n[k==='wukong'?'wkT':'elT']||[];
 return T.map(x=>{if(x===XY().tang)return {x,c:null,tang:true,got:false}; // 点到唐僧拿不到宝物
  const c=seat(x).role?kindOf(seat(x)):null;if(!c)return {x,c,got:false};const got=!have[c];if(got)have[c]=S.day;return {x,c,got};});
}
// 黑熊精：左右两侧最近的存活玩家里有没有狼；唐僧在旁边时结果反转
function bearSide(){
 const h=one('heixiong');if(!h)return null;
 const near=dir=>{const N=NS();for(let i=1;i<N;i++){const x=((h.n-1+dir*i)%N+N)%N+1;if(!seat(x).dead&&x!==h.n)return x;}return 0;};
 const L2=near(-1),R2=near(1),pair=[...new Set([L2,R2].filter(Boolean))];
 const wolf=pair.some(x=>isWolf(seat(x))),tang=pair.includes(XY().tang);
 return {pair,wolf,tang,say:tang?!wolf:wolf};
}
function xyResolve(die,C,N){
 const n=S.n,wk=one('wukong'),el=one('erlang'),gy=one('guanyin');
 const inv=wk&&!wk.dead&&woke('wukong'); // 齐天大圣觉醒当晚无敌
 const kill=(x,c)=>{if(!x)return;if(inv&&x===wk.n){N.push('齐天大圣觉醒，今夜无敌。');return;}die(x,c);};
 const self=!!(wk&&!wk.dead&&n.wkC>0&&n.wkC===wk.n); // 镇魔圈选自己：只护自己不被狼刀
 const ring=wk&&!wk.dead&&n.wkC>0&&!self?ring12(n.wkC).filter(x=>x!==wk.n):[]; // 护 3 人（死者也占位），对孙悟空自己无效
 const K=n.knife||0;
 if(K){
  if(ring.includes(K)||(self&&K===wk.n))N.push(`${K}号 受镇魔圈保护，狼刀无效。`);
  else if(n.gyS&&gy&&!gy.dead&&K!==gy.n)N.push(`关阴嬷以甘露水救下 ${K}号。`);
  else kill(K,'knife');
 }
 if(n.elB>0&&el&&!el.dead){
  const T=n.elB;
  if(ring.includes(T))N.push(`${T}号 在镇魔圈内，三尖两刃刀无效。`);
  else if(woke('erlang')||(wk&&T===wk.n))kill(T,'trident');
  else N.push('三尖两刃刀没有点中齐天大圣，无效。');
 }
 if(n.wkB>0&&wk&&!wk.dead){
  const T=n.wkB;
  if(woke('wukong')||(el&&T===el.n))die(T,'pin');else N.push('定海神针没有点中二郎神，无效。');
 }
 const b=XY().bound;
 if(gy&&C[gy.n]&&b&&!seat(b).dead&&!C[b]){die(b,'love');N.push(`关阴嬷出局，被收服的 ${b}号 殉情。`);}
}
function xyEnforce(){
 const n=S.n,F=freshNight(),x=XY();
 for(const k of ['wukong','erlang']){
  const f=k==='wukong'?'wk':'el',s=one(k);
  if(!s||s.dead){n[f+'T']=[];n[f+'B']=n[f+'C']=n[f+'A']=null;continue;}
  n[f+'T']=(n[f+'T']||[]).filter((t,i,a)=>t&&!seat(t).dead&&t!==s.n&&a.indexOf(t)===i).slice(0,picks(k));
  for(const c of 'ABC')if(!canUse(k,c))n[f+c]=null;
  for(const g of ['B','A'])if(n[f+g]===s.n)n[f+g]=null;
 }
 const gy=one('guanyin');
 if(n.gyS&&(!(n.knife>0)||x.gyUsed||!gy||n.knife===gy.n))n.gyS=false;
 if(n.gyB&&(x.bound||gy&&n.gyB===gy.n))n.gyB=null;
 if(n.elC&&one('wukong')&&n.elC===one('wukong').n)n.elC=null; // 哮天犬对齐天大圣无效
 if(n.zx&&n.zx===x.lastZx)n.zx=null;
}
function xyDawnLog(){
 const n=S.n,x=XY(),who=k=>one(k)&&!one(k).dead;
 if(who('zixia'))L(`紫霞仙子：${n.zx>0?`加持 ${n.zx}号${boosted('erlang')||boosted('wukong')?'（领袖多寻宝一次）':''}`:'未行动'}`);
 for(const k of ['erlang','wukong']){
  if(!who(k))continue;const f=k==='wukong'?'wk':'el',nm=LEAD[k];
  if(n[f+'C']>0)L(`${nm}：${TR[k].C} ${n[f+'C']}号${k==='wukong'&&n.wkC===one(k).n?'（只护自己）':''}`);
  if(n[f+'B']>0)L(`${nm}：${TR[k].B} 击 ${n[f+'B']}号`);
  if(n[f+'A']>0)L(`${nm}验身份：${n[f+'A']}号 → ${exactName(seat(n[f+'A']))}`);
  const h=huntRes(k);if(h.length)L(`${nm}寻宝：`+h.map(r=>`${r.x}号 ${r.tang?'无法获取（唐僧）':r.c?(r.got?'得 '+r.c+' '+TR[k][r.c]:'无法获取（已有 '+r.c+'）'):'未录入'}`).join('｜'));
 }
 if(who('guanyin'))L(`关阴嬷：${n.gyS?'甘露水救 '+n.knife+'号':'未用甘露水'}｜${n.gyB>0?'收服 '+n.gyB+'号':'未收服'}`);
 const b=bearSide();if(b&&who('heixiong')&&!blocked('heixiong'))L(`黑熊精：两侧 ${b.pair.join('、')}号 → ${b.say?'咆哮（报有狼）':'不咆哮（报没狼）'}${b.tang?'（唐僧在旁，结果反转）':''}`);
}
function xyCarry(){
 const n=S.n,x=XY();
 for(const k of ['erlang','wukong']){
  const t=x[k],aw=woke(k),had=t.A&&t.B&&t.C;
  for(const r of huntRes(k))if(r.got)t[r.c]=S.day;
  if(aw&&!t.awake){t.awake=S.day;L(`${LEAD[k]}觉醒：三件宝物再各用一次${k==='wukong'?'，当晚无敌':'，之后每晚和天将一起刀人'}`);}
  else if(!had&&t.A&&t.B&&t.C)L(`${LEAD[k]}集齐三件宝物，下一夜觉醒`);
 }
 if(n.gyS)x.gyUsed=true;if(n.gyB>0&&!x.bound)x.bound=n.gyB; // 整局只收服一人
 x.lastZx=n.zx||0;
}
function pickHunt(k,i=0){const o=PO.hunt(k,i);seatPicker(o.title,o);}
function leadStep(k,ex){
 const s=one(k),f=k==='wukong'?'wk':'el',t=XY()[k],dead=s&&s.dead,opp=k==='wukong'?'二郎神':'齐天大圣',nm=LEAD[k],i=ex?1:0;
 const T=S.n[f+'T']||[],h=huntRes(k),r=h[i];
 const rs=r=>!r?'':r.tang?res(0,`${r.x}号：没有宝物`):!r.c?res(0,`${r.x}号：身份未录入，请先点座位录入`):r.got?res(1,`${r.x}号：获得 ${trN(k,r.c)}`):res(0,`${r.x}号：没有宝物（已有 ${r.c}）`);
 const cNote=k==='wukong'?'护该号码及左右共 3 人今夜不被狼刀和三尖两刃刀杀死（死者也占位），对孙悟空自己无效；选自己则只护自己不被狼刀。':`封印该号码今夜的技能（${ex?'':'紫霞仙子、'}关阴嬷、黑熊精之后不能行动）；对齐天大圣无效。`;
 const use=c=>c==='B'?tgt(TR[k].B,f+'B',{none:'不使用'})+note(`获得当晚立即使用：点中${opp}则其出局，点错无效。`):c==='C'?tgt(TR[k].C,f+'C',{none:'不使用'})+note('获得当晚立即使用：'+cNote):note(`得到 A ${TR[k].A}：觉醒时才能使用。`);
 const done=c=>S.n[f+c]!==null;
 let body=(ex?'':idRow(k))+(dead?note(R[k].n+BLK.dead):''),say,ok=has(k);
 if(ex){
  say=eye(k)+'如果你得到紫霞仙子加持，请再点一个号码寻宝。”<br>（没有加持则空喊；法官用手势告知结果）'+shut(k);
  if(s&&!dead){
   if(!boosted(k))body+=note(`今晚${nm}没有得到紫霞仙子加持（或已觉醒），没有额外寻宝：照常念口令。`);
   else{body+=res(1,'紫霞仙子加持：再寻宝一次')+row('额外寻宝',T[1]?lab(T[1]):'<i>未选</i>','选择',`pickHunt('${k}',1)`)+rs(r);
    const g=r&&r.got?r.c:'';if(g)body+=use(g);
    ok=ok&&!!T[1]&&!!(r&&(r.c||r.tang))&&(!g||g==='A'||done(g));}
  }
  return {t:nm+' · 额外寻宝',say,body,ok};
 }
 if(s&&!dead&&woke(k)){
  say=eye(k)+'你已集齐三件宝物，觉醒！今晚可以同时使用三件宝物：验一人具体身份、击杀一人、'+(k==='wukong'?'镇魔圈守护':'哮天犬封印')+'。”'+shut(k);
  body+=res(1,`${nm}觉醒`)+note(k==='wukong'?'齐天大圣今晚无敌，不会死亡。':'二郎神从今晚起在天将环节睁眼一起刀人。')+
   tgt(TR[k].A+'（验具体身份）',f+'A',{none:'不使用'})+(S.n[f+'A']>0?res(1,`身份：${exactName(seat(S.n[f+'A']))}`):'')+
   tgt(TR[k].B+'（击杀任意一人）',f+'B',{none:'不使用'})+tgt(TR[k].C,f+'C',{none:'不使用'})+note(cNote);
  return {t:nm+' · 觉醒',tts:R[k].n+'请睁眼。请点一个号码寻宝。'+R[k].n+'请闭眼。',say,body,ok:'ABC'.split('').every(done)};
 }
 say=eye(k)+'请点一个号码寻宝。”<br>（法官用手势告知是否获得及宝物名称；获得 B、C 须立即使用）'+shut(k);
 if(s&&!dead){
  const have='ABC'.split('').filter(c=>t[c]).map(c=>trN(k,c)).join('、');
  body+=note(`之前已有：${have||'无'}${t.awake?'（已觉醒）':''}`);
  if(wokeOld(k)){body+=note(`${nm}已觉醒，不再寻宝${k==='erlang'?'；在天将环节一起刀人':''}：照常念口令。`);return {t:nm,say,body,ok};}
  body+=row('寻宝',T[0]?lab(T[0]):'<i>未选</i>','选择',`pickHunt('${k}',0)`)+rs(r)+
   note('点到天将得 A、神职得 B、平民得 C；每件宝物只能得一次，点到同类或唐僧都没有宝物。B、C 获得当晚立即使用；集齐三件后下一夜觉醒。');
  const g=r&&r.got?r.c:'';if(g)body+=use(g);
  ok=ok&&!!T[0]&&!!(r&&(r.c||r.tang))&&(!g||g==='A'||done(g));
 }
 return {t:nm,say,body,ok};
}
const XYSTEPS={
 zixia:()=>{const b=blocked('zixia');return {t:'紫霞仙子',say:eye('zixia')+'今晚你要加持谁？”<br>（比划号码）'+shut('zixia'),
  body:idRow('zixia')+blkNote('zixia')+tgt('加持','zx',{dis:b})+note(`点中齐天大圣或二郎神，该领袖今晚可以额外寻宝一次（在之后的额外寻宝环节）。不能连续两晚点同一人${XY().lastZx?`（昨晚点 ${XY().lastZx}号）`:''}。`),ok:has('zixia')&&(!!b||!!S.n.zx)};},
 erlang:()=>leadStep('erlang'),
 wukong:()=>leadStep('wukong'),
 wkX:()=>leadStep('wukong',1),
 elX:()=>leadStep('erlang',1),
 guanyin:()=>{const b=blocked('guanyin'),n=S.n,g=one('guanyin'),self=g&&n.knife===g.n,ok2=!b&&!XY().gyUsed&&n.knife>0&&!self;
  return {t:'关阴嬷',tts:'关阴嬷请睁眼。昨晚被袭击的是这名玩家，是否使用甘露水？今晚你要收服谁？关阴嬷请闭眼。',say:(n.knife>0?`“关阴嬷请睁眼。昨晚<em class="k">【${n.knife}】号</em>玩家被袭击，是否使用甘露水？`:'“关阴嬷请睁眼。昨晚无人被袭击。')+(XY().bound?'”':'<br>今晚你要收服谁？”')+'<br>“关阴嬷请闭眼。”',
   body:idRow('guanyin')+blkNote('guanyin')+`<div class="row"><span>甘露水</span><b>${XY().gyUsed?'已用':n.gyS?'救 '+n.knife+'号':'可用'}</b><button class="btn ${n.gyS?'act':''}" ${ok2||n.gyS?'':'disabled'} onclick="upd(()=>S.n.gyS=!S.n.gyS)">${n.gyS?'取消':'使用'}</button></div>`+(self?note('关阴嬷不能自救。'):'')+
    (XY().bound?row('收服',`已用（${XY().bound}号${seat(XY().bound).dead?'，已出局':''}）`):tgt('收服（一次）','gyB',{none:'不收服',dis:b}))+note('整局只能收服一人。被收服的玩家投票自动跟关阴嬷；关阴嬷出局时他一同殉情。'),ok:has('guanyin')};},
 heixiong:()=>{const b=blocked('heixiong'),h=one('heixiong'),x=h&&!h.dead&&!b?bearSide():null;
  return {t:'黑熊精',say:eye('heixiong')+'”<br>（两侧有狼就“咆哮”：法官给确认手势）'+shut('heixiong'),
   body:idRow('heixiong')+blkNote('heixiong')+(x?res(!x.say,`两侧 ${x.pair.join('、')}号：${x.say?'咆哮（有狼）':'不咆哮（没狼）'}`)+(x.tang?note('唐僧在黑熊精旁边：结果已反转。'):''):''),ok:has('heixiong')};}
};

/* ---------- 夜间流程 ---------- */
const stepsOf=()=>S.day===1?BD().n1:BD().n2;
const row=(a,b,btn,fn,dis)=>`<div class="row"><span>${a}</span><b>${b}</b>${btn?`<button class="btn" ${dis?'disabled':''} onclick="${fn}">${btn}</button>`:''}</div>`;
const say=(t,v)=>`<div class="say"${v?` data-tts="${v}"`:''}>${t.replace(/（[^（）]*）/g,m=>/<(?!br|\/?em|\/?b\b)/.test(m)?m:`<i class="nr">${m}</i>`)}</div>`; // v：固定的朗读内容，代替屏幕上的口令
const note=t=>`<div class="note">${t}</div>`;
const val=(n,none)=>n?lab(n):n===0?(none||'不使用'):'<i>未选</i>';
const res=(good,t)=>`<div class="res ${good?'good':'bad'}">${t}</div>`;
const eye=k=>`“${R[k].n}请睁眼。`, shut=k=>`<br>“${R[k].n}请闭眼。”`;
// 首夜录入身份的一行
const idRow1=k=>row(R[k].n,val(one(k)&&one(k).n),'选择',`pickOne('${k}')`);
const idRow=k=>S.day===1&&!BD().ids?row(R[k].n,val(one(k)&&one(k).n),one(k)?'更改':'看头像',`pickOne('${k}')`)+(one(k)?'':pad('idp',0,oneP(k).ok,`padOne('${k}'`)):'';
function padOne(k,n){const o=oneP(k);if(o.ok(seat(n)))o.done(n);}
const has=k=>S.day>1||!!one(k);
// 选目标的一行：field 为 S.n 里的字段
// 号码排：直接点号码录入；选不了的号码变灰。row 右边的按钮仍可打开带头像的窗口
const pad=(c,cur,ok,fn,none)=>`<div class="pad ${c}" role="group">${S.seats.map(s=>`<button class="btn ${cur===s.n?'on':''}" ${ok(s)?'':'disabled'} aria-pressed="${cur===s.n}" onclick="${fn},${s.n})">${s.n}<small>${S.names[s.n-1]||''}</small></button>`).join('')}${none?`<button class="btn pn ${none.on?'on':''}" onclick="${fn},0)">${none.t}</button>`:''}</div><!--p-->`;
const tgt=(label,field,o={})=>{const v=S.n[field],p=TG[field];
 return row(label,val(field==='claw'?v||0:v,o.none),'看头像',`pickT('${field}')`,o.dis)+(o.dis?'':pad('tgp',v,p[1],`padT('${field}'`,p[2]?{t:p[2],on:v===(['poison','claw'].includes(field)?null:0)}:null));};
function padT(f,n){const o=PO.T(f);if(n?!o.ok(seat(n)):!o.none)return;o.done(n||o.none.value);}
const gun=(k,x)=>{const s=x||one(k);if(!s)return '';if(s.dead)return `<div class="res">${R[k].n}已出局 · 空喊约 5 秒</div>`;const w=noShoot(s.n);return w?res(0,`${ic('no')} 今晚${w} · 不可开枪（倒拇指/摇手）`):res(1,''+ic('ok')+' 可以开枪（大拇指）');};
// 狼人环节里的传爪：狼队都睁着眼，接到的人当场看得到
function clawRow(ready){const k=one('awolfking'),l=S.claws;
 const h=l.length?`已传给 ${l.join('、')}号。`:'';
 if(k&&k.dead)return note(`${h}觉醒狼王已出局，不能再传狼王爪：照念口令。`);
 if(l.length>1)return note(`${h}两次狼王爪都已传出：照念口令。`);
 return tgt('传狼王爪','claw',{none:'不传',dis:!ready||!k})+note(`${h}觉醒狼王有两次狼王爪，每晚可以传一次给一名狼队友，同一人只能得到一次；不传就留给自己。`);}
const STEPS={
 close:()=>({t:'天黑',say:'“天黑请闭眼。”',body:note('确认所有玩家已闭眼。'+(S.day>1?'即使神职已出局，后续每个环节也要照常念完口令（空喊），防止场外信息泄露。':''))+
  (S.sealed===S.day?note(''+ic('moon')+' 血月之夜：所有神职技能今夜被封印。'):'')+(BD().draw?row('本局神职',drawT(),S.day===1?'更改':'','openDraw()')+note('五张神职里抽三张，和平民、狼人一起洗牌发下去。不要告诉玩家抽到哪三张；没抽到的神职，夜里也照念口令。'):'')}),
 hybrid:()=>({t:'混血儿',say:'“混血儿请睁眼。请指定你的榜样。”<br>（用手势确认榜样号码）<br>“混血儿请闭眼。”',
  body:idRow('hybrid')+row('榜样',val(S.model),'选择','pickModel()',!one('hybrid'))+note('混血儿属平民阵营，被预言家查验永远是好人。'),ok:!!(one('hybrid')&&S.model)}),
 guard:()=>{const b=blocked('guard');return {t:'守卫',say:eye('guard')+'今晚你要守护谁？”<br>（比划号码；空守请摇手）'+shut('guard'),
  body:idRow('guard')+blkNote('guard')+tgt('守护','guard',{none:'空守',dis:b})+note(`可以守自己，不能连续两夜守同一人${S.lastGuard?`（昨夜守 ${S.lastGuard}号）`:''}。守护挡不住毒药。`),ok:has('guard')&&(!!b||S.n.guard!==null)};},
 dreamer:()=>{const b=blocked('dreamer'),c=S.n.dream&&S.n.dream===S.lastDream;return {t:'摄梦人',say:eye('dreamer')+'今晚你要摄梦谁？”<br>（比划号码，每晚必须选择）'+shut('dreamer'),
  body:idRow('dreamer')+blkNote('dreamer')+tgt('摄梦','dream',{dis:b})+(c?res(0,`连续两夜摄梦 ${S.n.dream}号，将死于梦中`):'')+note(`梦游者当夜免疫狼刀和毒药；连续两夜摄同一人则该玩家死亡${S.lastDream?`（昨夜摄 ${S.lastDream}号）`:''}；摄梦人夜间死亡，梦游者一同死亡。`),ok:has('dreamer')&&(!!b||!!S.n.dream)};},
 adreamer:()=>{const b=blocked('adreamer');return {t:'觉醒摄梦人',say:eye('adreamer')+'请给法官你要摄取的目标。”<br>（比划号码，每晚必须选择）'+shut('adreamer'),
  body:idRow('adreamer')+blkNote('adreamer')+tgt('摄取','dream',{dis:b})+note(`被摄取的玩家成为梦语者，当晚免疫一切夜间伤害；不能连续两晚摄取同一人${S.lastDream?`（昨晚摄取 ${S.lastDream}号）`:''}。`),ok:has('adreamer')&&(!!b||!!S.n.dream)};},
 adreamEnd:()=>{const b=blocked('adreamer'),x=S.n.dream,a=x&&!b?dreamActed(x):null;return {t:'梦语者行动状态',say:eye('adreamer')+'梦语者的行动状态为——”<br>（大拇指=有行动；倒拇指=无行动）'+(S.day>1?'<br>“是否发动梦语摄取？”<br>（点头=发动，梦语者出局；摇手=不发动）':'')+shut('adreamer'),
  body:blkNote('adreamer')+(b?'':!x?note('还没有选摄取目标：回到“觉醒摄梦人”环节选择。'):res(a,`梦语者 ${lab(x)}：${a?'有行动 · 大拇指':'无行动 · 倒拇指'}`)+
   (S.day>1?`<div class="row"><span>梦语出局</span><b>${S.n.dkill?`${x}号 出局`:'不发动'}</b><button class="btn ${S.n.dkill?'act':''}" onclick="upd(()=>S.n.dkill=!S.n.dkill)">${S.n.dkill?'取消':'发动'}</button></div>`+note('被梦语出局的玩家不能发动技能（猎人、狼王不能开枪），解药救不了。'):note('第二晚起，觉醒摄梦人可以在得知行动状态后让梦语者出局。')))+
   note('有行动：预言家查验、女巫用药、守墓人（总是有行动）、狼刀不空刀时的狼人；首夜觉醒石像鬼因转化总是有行动。猎人、平民总是无行动。'),ok:true};},
 agargoyle:()=>{const b=blocked('agargoyle'),c=S.n.conv;return {t:'觉醒石像鬼 · 转化',say:eye('agargoyle')+'请给法官你要转化的目标。”<br>（必须选择一名与狼人相邻的好人）'+shut('agargoyle'),
  body:idRow('agargoyle')+blkNote('agargoyle')+tgt('转化','conv',{dis:b})+(c?res(0,`${lab(c)} 成为转化者：带着原有技能加入狼人阵营（天亮前再通知他）`):'')+note('转化者不能自爆，不占原有坑位；第二晚起被预言家、守墓人查验为狼人。其他狼人全部出局后，转化者失去原有技能，加入狼窝带刀。'),ok:has('agargoyle')&&(!!b||!!c)};},
 convNote:()=>{const c=S.n.conv;return {t:'通知转化者',say:'（绕场一圈，轻拍转化者）<br>“被点到的转化者请睁眼。你被转化，成为狼人阵营。”<br>“转化者请闭眼。”',
  body:c?res(0,`轻拍 ${lab(c)}${seat(c).role?'（'+R[seat(c).role].n+'）':''}`)+note('转化者保留原有技能，但不能自爆；不知道狼队是谁。'):note('没有转化目标：照常绕场一圈。')};},
 convKnife:()=>{const c=S.conv&&seat(S.conv),k=c&&!c.dead&&convLost();return {t:'转化者',say:'“转化者请睁眼。你的带刀状态为——”<br>（大拇指=带刀；倒拇指=未带刀）<br>“转化者请闭眼。”',
  body:!c?note('没有转化者：空喊流程。'):c.dead?note(`转化者 ${lab(c.n)} 已出局：空喊流程。`):k?res(0,`转化者 ${lab(c.n)}：带刀 · 大拇指（其他狼人已全部出局，失去原有技能，在狼人环节一起刀人）`):res(1,`转化者 ${lab(c.n)}：未带刀 · 倒拇指`)};},
 nightmare:()=>{const b=blocked('nightmare');return {t:'噩梦之影',say:eye('nightmare')+'今晚你要恐惧谁？”<br>（比划号码）'+shut('nightmare'),
  body:idRow('nightmare')+blkNote('nightmare')+tgt('恐惧','fear',{none:'不恐惧',dis:b})+note('被恐惧的玩家当夜不能使用技能；恐惧到狼人，狼队当夜不能刀人。首夜不与狼队相认。'),ok:has('nightmare')&&(!!b||S.n.fear!==null)};},
 magician:()=>{const b=blocked('magician'),w=S.n.swap;return {t:'魔术师',say:eye('magician')+'今晚你要交换哪两位玩家的号码？”<br>（比划两个号码；不交换请摇手）'+shut('magician'),
  body:idRow('magician')+blkNote('magician')+row('交换',w===null?'<i>未选</i>':w.length?w.join(' ⇄ ')+'号':'不交换','选择','pickSwap()',b)+note(`只在今夜有效，每个号码整局只能被交换一次，可以换自己${S.swapped.length?`（已换过：${S.swapped.join('、')}号）`:''}。狼刀、毒药、查验会作用到交换后的玩家。`),ok:has('magician')&&(!!b||w!==null)};},
 merchant:()=>{const b=blocked('merchant'),t=S.n.trade,done=S.traded;return {t:'黑市商人',say:eye('merchant')+'今晚是否交易？请比划玩家号码和技能。”<br>（1 查验 / 2 毒药 / 3 猎枪；不交易请摇手）'+shut('merchant'),
  body:idRow('merchant')+blkNote('merchant')+(done?note(`已在第${done.day}夜与 ${done.n}号 交易（${SKILL[done.skill]}），整局只能交易一次。`):
   row('交易',t?`${lab(t.n)} · ${SKILL[t.skill]}`:'不交易','选择','pickTrade()',b)+note('整局一次，不能给自己。交给好人则成为幸运儿；交给狼人（含狼弟）则黑市商人死亡，狼人不知情。')),ok:has('merchant')};},
 wonder:()=>{const b=blocked('wonder'),t=S.n.trade,done=S.traded;return {t:'奇迹商人',say:eye('wonder')+'今晚是否选择幸运儿？请比划玩家号码和技能。”<br>（1 查验 / 2 毒药 / 3 守护；不选请摇手）'+shut('wonder'),
  body:idRow('wonder')+blkNote('wonder')+(done?note(`已在第${done.day}夜选 ${done.n}号 为幸运儿（${SKILL[done.skill]}），整局只能选一次。`):
   row('幸运儿',t?`${lab(t.n)} · ${SKILL[t.skill]}`:'不选','选择','pickTrade()',b)+note('整局一次，不能选自己。幸运儿当晚起可以用一次技能；选到狼人则狼人得不到技能，奇迹商人天亮出局。')),ok:has('wonder')};},
 cfox:()=>({t:'咒狐',say:'“咒狐请睁眼，请确认你的身份。”<br>“咒狐请闭眼。”',body:idRow('cfox')+note('咒狐是第三方，狼刀无效；被预言家查验则天亮出局。狼人或好人达成胜利条件时咒狐还在场，就由咒狐获胜。从第 2 夜起不再睁眼。'),ok:!!one('cfox')}),
 bros:()=>({t:'狼兄狼弟',say:'“狼兄、狼弟请睁眼，请互相确认身份。”<br>“狼弟请闭眼。狼兄请闭眼。”',body:idRow('elder')+idRow('younger')+note('狼弟首夜不入狼窝，不参与狼刀；狼兄出局前，狼弟被查验是好人。'),ok:!!(one('elder')&&one('younger'))}),
 younger:()=>{const b=blocked('younger'),aw=awakeTonight();return {t:'狼弟',tts:'狼弟请睁眼。如果狼兄已经出局，今晚你要袭击谁？狼弟请闭眼。',say:eye('younger')+(aw?'今晚你要袭击谁？”<br>（必须选择一名玩家）':'”')+shut('younger'),
  body:blkNote('younger')+(b?'':aw?res(0,'狼兄已出局：狼弟今夜觉醒，单独刀一人')+tgt('狼弟刀','bknife')+note('不可空刀；女巫看不到这一刀。与狼队刀同一人时，解药和守护都救不了。'):S.awakeDay!==null?note('狼弟已觉醒，之后与狼队一起行动。'):note('狼兄存活，狼弟没有行动。')),ok:!!b||!aw||!!S.n.bknife};},
 wolf:()=>{
  const ws=S.seats.filter(s=>isWolf(s)&&BD().pack.includes(s.role)).map(s=>s.n),wt=packWant(),mks=[].concat(BD().mark||[]),mk=mks[0],pf=packFeared();
  const alive=S.seats.some(s=>inPack(s)&&!s.dead),solo=S.seats.filter(s=>isWolf(s)&&!inPack(s)&&!s.dead&&!['younger','erlang','mbappe','doom'].includes(s.role));
  const wn=BD().wn||'狼人';
  return {t:wn,say:(S.day===1&&!BD().ids?'“狼人请睁眼，请确认彼此身份。'+(mks.length?mks.map(k=>R[k].n).join('、')+'请举手示意。':'')+''+(BD().noK1?'”':'今晚你们要袭击谁？请统一意见。'+(cntOf('awolfking')?'觉醒狼王今晚要传狼王爪吗？':'')+'”<br>（狼人比划号码，法官确认落刀目标）'):`“${wn}请睁眼。今晚袭击谁？${cntOf('awolfking')?'觉醒狼王今晚要传狼王爪吗？':''}”`)+`<br>“${wn}请闭眼。”`,
   body:(S.day===1&&!BD().ids?row(`狼人 ${ws.length}/${wt}`,ws.length?ws.join('、')+'号':'<i>未录入</i>',ws.length===wt?'更改':'看头像','pickWolves()')+padWolves()+mks.map(k=>row(R[k].n,val(one(k)&&one(k).n),'选择',`pickOne('${k}')`,ws.length!==wt)).join(''):'')+
    (S.conv&&!seat(S.conv).dead&&S.day>1?note(convLost()?`其他狼人已全部出局：转化者 ${S.conv}号 加入狼窝一起刀人。`:`转化者 ${S.conv}号 不在狼窝：其他狼人全部出局后才加入狼窝带刀。`):'')+
    (S.board==='xiyou'&&!alive&&S.day>1?note('天将已全部出局，二郎神觉醒前不能刀人：选“空刀”。'):S.day>1&&!alive?note(solo.length?`狼队已全部出局，${solo.map(s=>R[s.role].n).join('、')}带刀（比划手势告知）。`:'狼队已全部出局，选“空刀”。'):'')+
    (S.board==='xiyou'&&(wokeOld('erlang')||woke('erlang'))?note('二郎神已觉醒，与天将一起商量刀人。'):'')+(S.board==='avengers'?note(S.day===1?'黑法师第一夜不攻击：刀口记为空刀。':S.day>=4?'第四晚起毁灭博士和黑法师一起睁眼刀人。':'毁灭博士第四晚起才和黑法师一起刀人。'):'')+note(S.board==='xiyou'?'天庭阵营全局不能自爆。':'').replace('<div class="note"></div>','')+(pf?note(hugWolf()?'花蝴蝶抱到狼人，狼队今夜不能刀人：选“空刀”。':'狼队有人被恐惧，今夜不能刀人。'):'')+(BD().noK1&&S.day===1?note('本板首夜没有狼刀：狼人只确认同伴，不能刀人。'):tgt('刀口','knife',{none:'空刀',dis:pf}))+(cntOf('awolfking')?clawRow(ws.length===wt):''),
   ok:S.n.knife!==null&&(S.day>1||!!BD().ids||(ws.length===wt&&mks.every(k=>!!one(k))))};},
 beauty:()=>{const b=blocked('beauty');return {t:'狼美人',say:eye('beauty')+'今晚你要魅惑谁？”<br>（比划号码）'+shut('beauty'),
  body:idRow('beauty')+blkNote('beauty')+tgt('魅惑','charm',{none:'不魅惑',dis:b})+note(`狼美人出局时，被魅惑者一同殉情且不能发动技能；被骑士决斗出局则不触发。不能连续两夜魅惑同一人${S.lastCharm?`（昨夜魅惑 ${S.lastCharm}号）`:''}，不能自刀、自爆。${S.board==='rogue'?'本板狼美人吃毒出局时不能发动技能（被魅惑者不殉情）；魅惑老流氓无效。':''}`),ok:has('beauty')&&(!!b||S.n.charm!==null)};},
 witch:()=>{
  const n=S.n,w=one('witch'),b=blocked('witch'),self=w&&n.knife===w.n;
  const selfOk=BD().self1&&S.day===1,antiOk=(S.day>1||w)&&!S.used.anti&&!b&&n.knife>0&&!n.poison&&(!self||selfOk),poiOk=!S.used.poison&&!b&&!n.anti;
  const hide=BD().antiHide&&S.used.anti;
  return {t:'女巫',tts:WITCH_TTS,say:(hide?'“女巫请睁眼。”<br>（解药已用，不告知刀口）':n.knife>0?`“女巫请睁眼。昨晚<em class="k">【${n.knife}】号</em>玩家被袭击，你有一瓶解药，是否使用？（使用请比大拇指，不使用请摇手）”`:'“女巫请睁眼。昨晚无人被袭击。”')+'<br>“你有一瓶毒药，是否使用？（使用请比毒杀号码，不使用请摇手）”<br>“女巫请闭眼。”',
   body:idRow('witch')+blkNote('witch')+
    (antiOk||n.anti?`<div class="lbl an2l"><strong>解药</strong>今晚被刀：${n.knife}号</div><div class="an2"><button class="btn ${n.anti?'act':''}" aria-pressed="${!!n.anti}" onclick="antiSet(true)"><b>救 ${n.knife}号</b><small>使用解药</small></button><button class="btn ${n.anti?'':'act'}" aria-pressed="${!n.anti}" onclick="antiSet(false)"><b>不救</b><small>解药留着</small></button></div>`
     :row('解药',S.used.anti?'已用':'可用','使用解药','',true))+
    (self?note(selfOk?'本板女巫首夜可以自救。':BD().self1?'本板女巫只有首夜可以自救。':'女巫全程不可自救。'):'')+row('毒药',S.used.poison?'已用':n.poison?'毒 '+lab(n.poison):'不使用','看头像',"pickT('poison')",!poiOk)+(poiOk?pad('tgp',n.poison,TG.poison[1],"padT('poison'",{t:TG.poison[2],on:!n.poison}):'')+note('同一夜女巫不能同时使用解药和毒药。')+note(ic('vol')+' 语音播报每晚固定念同一段，不念号码、不分空刀或解药已用；刀口请用手势示意女巫。'),ok:has('witch')};},
 seer:()=>{const b=blocked('seer'),c=S.n.check,t=c&&seat(mg(c));return {t:'预言家',say:eye('seer')+'今晚你要查验谁的身份？”<br>（大拇指=好人；摇手/倒拇指=狼人）'+shut('seer'),
  body:idRow('seer')+blkNote('seer')+tgt('查验','check',{dis:b})+(t?(mg(c)!==c?note(`魔术师交换：实际查验 ${mg(c)}号。`):'')+(seerWolf(t)?res(0,ic('wolf')+` ${lab(c)}：狼人 · 倒拇指/摇手`):res(1,ic('ok')+` ${lab(c)}：好人 · 大拇指`+(t.role==='hybrid'?'（混血儿永远是好人）':''))):''),ok:has('seer')&&(!!b||!!t)};},
 mediumId:()=>({t:'通灵师',say:'“通灵师请睁眼，请确认你的身份。”<br>“通灵师请闭眼。”',body:idRow('medium')+note('查验放在机械狼学习之后。'),ok:!!one('medium')}),
 medium:()=>{const b=blocked('medium'),t=S.n.check&&seat(S.n.check);return {t:'通灵师查验',say:eye('medium')+'今晚你要查验谁的具体身份？”<br>（告知具体身份）'+shut('medium'),
  body:blkNote('medium')+tgt('查验','check',{dis:b})+(t?res(!isWolf(t)||exactName(t)!==(t.role&&R[t.role].n),`身份：${exactName(t)}`):'')+note('查验已学习的机械狼，显示它学到的身份。'),ok:!!b||!!t};},
 hunter:()=>({t:'猎人',say:'“猎人请睁眼，请确认你的开枪状态。”<br>（大拇指=今晚可以开枪；倒拇指/摇手=不可开枪）<br>“猎人请闭眼。”',body:idRow('hunter')+(one('hunter')?gun('hunter'):''),ok:has('hunter')}),
 awolfking:()=>{const l=S.seats.filter(s=>!s.dead&&nClaw(s));return {t:'狼王爪',say:'“持有狼王爪的玩家请睁眼，请确认你的开枪状态。”<br>（大拇指=可以开枪；倒拇指/摇手=不可开枪）<br>“持有狼王爪的玩家请闭眼。”',
  body:l.map(s=>`<div class="lbl"><strong>${lab(s.n)}</strong>${R[s.role].n} · ${nClaw(s)} 次</div>${gun(s.role,s)}`).join('')||note('现在没有存活的玩家持有狼王爪：照念口令，空喊约 5 秒。')};},
 wolfking:()=>({t:'狼王',say:'“狼王请睁眼，请确认你的开枪状态。”<br>（大拇指=可以开枪；倒拇指/摇手=不可开枪）<br>“狼王请闭眼。”',body:gun('wolfking')}),
 rogue:()=>({t:'老流氓',say:'“老流氓请睁眼，请确认你的身份。”<br>“老流氓请闭眼。”',body:idRow('rogue')+note('老流氓不受狼美人魅惑影响；被女巫毒、被猎人枪击都不会立刻死亡：中毒（不宣布）在当天发言环节结束后死亡，负伤（法官宣布）在第二天发言环节结束后死亡。'),ok:!!one('rogue')}),
 idiot:()=>({t:'白痴',say:'“白痴请睁眼，请确认你的身份。”<br>“白痴请闭眼。”',body:idRow('idiot')+note('白痴从第 2 夜起不再睁眼。'),ok:!!one('idiot')}),
 knight:()=>({t:'骑士',say:'“骑士请睁眼，请确认你的身份。”<br>“骑士请闭眼。”',body:idRow('knight')+note('白天可翻牌决斗一名玩家，整局一次（在白天面板操作）。'),ok:!!one('knight')}),
 demon:()=>{const b=blocked('demon'),t=S.n.dcheck&&seat(S.n.dcheck);return {t:'恶魔',say:eye('demon')+'今晚你要查验谁？”<br>（大拇指=神职；摇手=不是神职）'+shut('demon'),
  body:idRow('demon')+blkNote('demon')+tgt('查验','dcheck',{dis:b})+(t?(t.role&&R[t.role].c==='god'?res(0,''+ic('star')+' 是神职 · 大拇指'):res(1,'不是神职 · 摇手')):'')+note('恶魔夜间免死：狼刀、毒药对其无效。'),ok:has('demon')&&(!!b||!!t)};},
 gargoyleId:()=>({t:'石像鬼',say:'“石像鬼请睁眼，请确认你的身份。”<br>“石像鬼请闭眼。”',body:idRow('gargoyle')+note('石像鬼不与狼队相认；查验放在其他身份录完之后。'),ok:!!one('gargoyle')}),
 gargoyle:()=>{const b=blocked('gargoyle'),t=S.n.gcheck&&seat(S.n.gcheck);return {t:'石像鬼查验',say:eye('gargoyle')+'今晚你要查验谁的具体身份？”<br>（告知具体身份）'+shut('gargoyle'),
  body:blkNote('gargoyle')+tgt('查验','gcheck',{dis:b})+(t?res(!isWolf(t),`身份：${exactName(t)}`):'')+(S.day>1&&!b?note(S.seats.some(s=>inPack(s)&&!s.dead)?'其他狼人仍在场：未带刀。':'其他狼人已全部出局：石像鬼带刀，在狼人环节录刀口。'):''),ok:!!b||!!t};},
 grave:()=>{const e=S.lastExile&&seat(S.lastExile),b=blocked('grave');return {t:'守墓人',say:eye('grave')+(S.day>1?'昨天被放逐的玩家是——”<br>（大拇指=好人；倒拇指=狼人；无人放逐则摇手）':'请确认你的身份。”')+shut('grave'),
  body:idRow('grave')+blkNote('grave')+(S.day===1?note('首夜没有技能。'):b?'':!e?`<div class="res">昨天无人被放逐 · 摇手</div>`:isWolf(e)?res(0,`${lab(e.n)}：${ic('wolf')} 狼人 · 倒拇指`):res(1,`${lab(e.n)}：${ic('ok')} 好人 · 大拇指`)),ok:has('grave')};},
 witchhunter:()=>{const b=blocked('witchhunter'),t=S.n.hunt&&seat(S.n.hunt);return {t:'猎魔人',say:eye('witchhunter')+(S.day>1?'今晚你要狩猎谁？”<br>（比划号码；不狩猎请摇手）':'请确认你的身份。”')+shut('witchhunter'),
  body:idRow('witchhunter')+blkNote('witchhunter')+(S.day===1?note('首夜不能狩猎。'):tgt('狩猎','hunt',{none:'不狩猎',dis:b})+(t?(isWolf(t)?res(1,`${lab(t.n)} 是狼人，天亮死亡`):res(0,`${lab(t.n)} 是好人，猎魔人天亮死亡`)):''))+note('猎魔人免疫女巫毒药。'),ok:has('witchhunter')};},
 mech:()=>{
  const b=blocked('mechwolf'),lr=S.mech,packDead=!S.seats.some(s=>inPack(s)&&!s.dead),t=S.n.mcheck&&seat(S.n.mcheck);let x='';
  if(!lr)x=tgt('学习','learn',{none:'不学习',dis:b})+(S.n.learn&&seat(S.n.learn).role?note(`学到：${R[seat(S.n.learn).role].n}（下一夜起可用）`):'');
  else{
   x=note(`已学习 ${lab(lr.n)}：${lr.role?R[lr.role].n:'未录入'}`);
   if(!b)x+=lr.role==='medium'?tgt('查验','mcheck')+(t?res(!isWolf(t),`身份：${exactName(t)}`):''):
    lr.role==='witch'?(S.mechUsed.poison?note('毒药已用。'):tgt('毒药','mpoison',{none:'不使用'})+note('机械狼的毒可穿守护。')):
    lr.role==='guard'?(S.mechUsed.guard?note('守护已用。'):tgt('守护','mguard',{none:'不使用'})+note('整局一次，当夜免疫一切伤害。')):
    R[lr.role||'villager'].c==='wolf'?(packDead?tgt('多刀','mknife',{none:'不使用'}):note('继承狼刀后可多刀一人。')):
    lr.role==='hunter'?note('猎人技能：在“机械狼开枪状态”环节确认。'):note('没有可用技能。');
  }
  return {t:'机械狼',tts:'机械狼请睁眼。'+(S.day===1?'今晚你要学习谁？':'请使用你的技能；如果还没有学习，今晚你要学习谁？')+'机械狼请闭眼。',say:eye('mechwolf')+(lr?'请使用你的技能。”':'今晚你要学习谁？”<br>（比划号码）')+shut('mechwolf'),body:idRow('mechwolf')+blkNote('mechwolf')+x+(S.day===1?note('机械狼不入狼窝，整局只能学习一次。'):packDead&&!b?note('其他狼人已全部出局：机械狼带刀，在狼人环节录刀口。'):''),ok:has('mechwolf')&&(S.day>1||S.n.learn!==null)};},
 mechgun:()=>({t:'机械狼状态',say:'“机械狼请睁眼，请确认你的开枪状态。”<br>“机械狼请闭眼。”',body:S.mech&&S.mech.role==='hunter'?gun('mechwolf'):note('未学到猎人：空喊流程。')}),
 lucky:()=>{
  const wd=!!cntOf('wonder'),lu=luNow(),tr=S.n.trade,ls=lu&&seat(lu.n),ok2=luOk(),t=S.n.lcheck&&seat(S.n.lcheck),lf=ok2&&{check:'lcheck',poison:'lpoison',guard:'lguard'}[lu.skill];
  let x=tr?(isWolf(seat(tr.n))?res(0,`今夜${wd?'选中':'交易给'}狼人 ${lab(tr.n)}：不拍，${R[MK()].n}${wd?'天亮出局':'死亡'}`):res(1,`今夜${wd?'选定':'交易成功'}：轻拍幸运儿 ${lab(tr.n)}（${SKILL[tr.skill]}）`)):'';
  if(lu){x+=note(`幸运儿 ${lab(lu.n)}：${SKILL[lu.skill]}${lu.used?'（已用）':ls.dead?'（已出局）':''}`);
   if(ok2&&lu.skill==='check')x+=tgt('查验','lcheck',{none:'不使用'})+(t?(seerWolf(t)?res(0,''+ic('wolf')+' 狼人'):res(1,''+ic('ok')+' 好人')):'');
   if(ok2&&lu.skill==='poison')x+=tgt('毒药','lpoison',{none:'不使用'});
   if(ok2&&lu.skill==='guard')x+=tgt('守护','lguard',{none:'不使用'})+note('和守卫的守护一样：碰上女巫解药也算同守同救，会死亡；挡不住毒药。');
   if(ok2&&lu.skill==='gun')x+=note('猎枪在白天使用：天亮后在白天面板点“开枪”。');}
  return {t:'幸运儿',say:wd?'“被拍到的玩家是幸运儿。”<br>（绕场一圈，今晚选了好人才轻拍，用手势告诉他得到的技能）<br>“幸运儿请睁眼，是否使用技能？”<br>（1 查验 / 2 毒药 / 3 守护；比划号码，不使用请摇手）<br>“幸运儿请闭眼。”':S.day===1?'“被拍到的玩家是幸运儿。”<br>（绕场一圈，交易成功则轻拍幸运儿）':'“幸运儿请睁眼，是否使用技能？”<br>“幸运儿请闭眼。”',body:x||note('没有幸运儿：空喊流程。'),ok:!(wd&&lf)||S.n[lf]!==null};},
 dancerId:()=>({t:'舞者',say:'“舞者请睁眼，请确认你的身份。”<br>“舞者请闭眼。”',body:idRow('dancer')+note('舞者从第 2 夜起每晚选 3 人共舞（可以选自己），每人整局只进一次舞池。'),ok:!!one('dancer')}),
 maskId:()=>({t:'假面',say:'“假面请睁眼，请确认你的身份。”<br>“假面请闭眼。”',body:idRow('mask')+note('假面不与狼队相认，从第 2 夜起行动；普通狼人全部出局后带刀。'),ok:!!one('mask')}),
 dancer:()=>{const b=blocked('dancer'),el=danceable(),d=S.n.dance||[];return {t:'舞者',say:eye('dancer')+'今晚你要和哪三位玩家共舞？”<br>（比划三个号码，可以包括自己）'+shut('dancer'),
  body:blkNote('dancer')+(b?'':el.length<3?note(`可进舞池的玩家不足 3 人（${el.length} 人），今晚技能失效。`):row('共舞',d.length?d.join('、')+'号':'<i>未选</i>','选择','pickDance()')+(d.length===3?danceRes():''))+
   note(`每人整局只进一次舞池${S.danced.length?`（已进过：${S.danced.join('、')}号）`:''}。天亮时舞池里人数少的阵营出局（3 人同阵营则无事），解药救不了；舞者在舞池时，舞池 3 人免疫狼刀。舞者、假面免疫毒药。`),ok:!!b||el.length<3||d.length===3};},
 mask:()=>{const b=blocked('mask'),q=S.n.mkQ,d=S.n.dance||[];return {t:'假面',say:eye('mask')+'你要询问谁是否在舞池？”<br>（法官手势告知：大拇指=在，摇手=不在）<br>“你要给谁戴上面具？”<br>（比划号码；不戴请摇手）'+shut('mask'),
  body:blkNote('mask')+(b?'':tgt('询问','mkQ')+(q?res(!d.includes(q),`${lab(q)}：${d.includes(q)?'在舞池 · 大拇指':'不在舞池 · 摇手'}`):'')+tgt('面具','mkM',{none:'不戴'})+(S.n.mkM&&d.length===3?danceRes():''))+
   note(`面具改变戴面具者在共舞计数里的阵营（只在他当晚进舞池时生效），可以给自己；不能连续两晚给同一人${S.lastMask?`（昨晚：${S.lastMask}号）`:''}。`),ok:!!b||(q!==null&&S.n.mkM!==null)};},
 sheriff:()=>({t:'警长',say:'“要竞选警长的玩家请举手。”<br>（记录上警号码）<br>“请放下。”',body:row('上警',S.police.length?S.police.join('、')+'号':'<i>未录入</i>','选择','pickPolice()')+note('可不录入，天亮后在白天面板继续：退水、投票、当选。')}),
 ...XYSTEPS,
 ...WCSTEPS,
 ...AVSTEPS,
 ids:()=>{const bd=BD(),wn=bd.wn||'狼人',pk=k=>bd.pack.includes(k),ws=S.seats.filter(s=>pk(s.role)).map(s=>s.n),wt=packWant(),t=S.board==='xiyou'&&XY().tang,nv=cntOf('villager');
  return {t:'第一轮：确认身份',say:'“第一轮，确认身份。”'+bd.ids.map(k=>`<span class="ln" data-sp="${k}">${spkBtn(k)}${pk(k)?`“${wn}请睁眼，互相确认。”……“请闭眼。”`:`${eye(k)}”……“请闭眼。”`}</span>`).join(''),
   body:bd.ids.map(k=>pk(k)?row(`${wn} ${ws.length}/${wt}`,ws.length?ws.join('、')+'号':'<i>未录入</i>',ws.length===wt?'更改':'看头像','pickWolves()')+padWolves():idRow1(k)).join('')+
    (t?note(`唐僧是 ${t}号（离孙悟空最近的平民，本人不知道）。`):'')+note(`先录全部身份，其余 ${nv} 人自动记为平民；第二轮再按顺序发动技能。`),
   ok:ws.length===wt&&bd.ids.every(k=>pk(k)||!!one(k))};},
 diviner:()=>{const b=blocked('diviner'),m=S.n.mark;return {t:'占卜师',say:eye('diviner')+'今晚你要发动技能吗？”<br>（发动请比划要标记的号码；不发动请摇手）'+shut('diviner'),
  body:idRow('diviner')+blkNote('diviner')+(S.markUsed?note('标记已用过（整局一次）。'):tgt('标记','mark',{none:'不标记',dis:b})+(m>0?res(1,`今晚狼刀只能落在 ${ring12(m).join('、')}号`):''))+note('标记后，今晚狼人（含大灰狼）只能从标记号码及其左右两位（死活不计）中下刀。整局只能用一次。'),ok:has('diviner')&&(S.markUsed||!!b||m!==null)};},
 bigwolf:()=>{const b=blocked('bigwolf'),m=S.n.mark>0&&!blocked('diviner')?S.n.mark:0;return {t:'大灰狼',say:eye('bigwolf')+(S.day===1?'这是你的狼队友。”<br>（比划三只狼的号码）<br>“':'')+'今晚你要发动技能吗？”<br>（发动后必须落刀，再告知占卜师是否标记；不发动请摇手）'+shut('bigwolf'),
  body:idRow('bigwolf')+blkNote('bigwolf')+(S.day===1?note('首夜：法官在狼人环节向狼队比划大灰狼的号码，在这里向大灰狼比划三只狼的号码。双方夜里不能沟通，互相看不到刀法。'):'')+
   (S.bigUsed?note('单独击杀已用过（整局一次）。'):tgt('击杀','bkill',{none:'不发动',dis:b})+(m?note(`占卜师今晚标记了 ${m}号：大灰狼只能击杀 ${ring12(m).join('、')}号。`):''))+note('大灰狼整局只能单独击杀一次，发动就必须落刀，不能空刀；女巫只看到狼队的刀口。'),ok:has('bigwolf')&&(S.bigUsed||!!b||S.n.bkill!==null)};},
 fox9:()=>{const f=one('fox9'),k=foxTails();return {t:'九尾狐',say:eye('fox9')+'你现在的尾巴数量是——”<br>（比划尾巴数量）'+shut('fox9'),
  body:idRow('fox9')+(f&&!f.dead?res(1,`九尾狐现在有 ${Math.max(k,0)} 条尾巴（不含今夜的死亡）`):f?note('九尾狐已出局：空喊流程。'):'')+note('每有一张神牌出局，九尾狐掉两条尾巴；每有一张民牌出局，掉一条。九条尾巴全部掉光，九尾狐出局。'),ok:!!f}},
 tamer:()=>({t:'驯熊师',say:'“驯熊师请睁眼，请确认你的身份。”<br>“驯熊师请闭眼。”',body:idRow('tamer')+note('每天天亮与死讯一起公布熊的咆哮状态：驯熊师身边两位（最近的存活玩家，入夜前确定）有狼人则咆哮；没有狼人或驯熊师已出局则不咆哮。本板隐狼不会让熊咆哮。'),ok:!!one('tamer')}),
 hidwolf:()=>{if(S.board==='tamer')return {t:'隐狼',say:'“隐狼请睁眼，请确认你的身份。”<br>“隐狼请闭眼。”',body:idRow('hidwolf')+note('本板隐狼与狼队互不相认，不能刀人，被验为好人；狼人全部出局时隐狼随之出局。'),ok:!!one('hidwolf')};const ws=S.seats.filter(s=>isWolf(s)&&BD().pack.includes(s.role)).map(s=>s.n),k=inPack(one('hidwolf')||{});return {t:'隐狼',say:eye('hidwolf')+(S.day===1?'这是你的狼同伴。”<br>（比划三只狼的号码）<br>“':'你的带刀状态为——”<br>（大拇指=带刀；倒拇指=未带刀）<br>“')+'隐狼请闭眼。”',
  body:idRow('hidwolf')+(S.day===1?note(`给隐狼看狼同伴：${ws.length?ws.join('、')+'号':'先在狼人环节录入狼人'}。狼队不认识隐狼。`):one('hidwolf')&&!one('hidwolf').dead?(k?res(0,'狼同伴已全部出局：隐狼带刀 · 大拇指（在狼人环节录刀口）'):note('狼同伴仍在场：未带刀 · 倒拇指')):note('隐狼已出局：空喊流程。'))+note('隐狼被预言家查验为好人；不能自爆。'),ok:S.day>1||!!one('hidwolf')};},
 crow:()=>{const b=blocked('crow');return {t:'乌鸦',say:eye('crow')+'今晚你要诅咒谁？”<br>（比划号码；不诅咒请摇手）'+shut('crow'),
  body:idRow('crow')+blkNote('crow')+tgt('诅咒','crowC',{none:'不诅咒',dis:b})+note(`被诅咒的玩家在明天的放逐投票中默认多 1 票，法官在放逐公投前公布。不能连续两晚诅咒同一人${S.lastCurse?`（昨晚诅咒 ${S.lastCurse}号）`:''}。`),ok:has('crow')&&(!!b||S.n.crowC!==null)};},
 wildchild:()=>({t:'野孩子',say:eye('wildchild')+'请选择你的榜样。”<br>（比划号码）'+shut('wildchild'),
  body:idRow('wildchild')+tgt('榜样','wildM',{none:'不选'})+note('榜样出局时野孩子变成狼人，之后和狼队一起睁眼刀人；野孩子先于榜样出局则始终是平民。'),ok:!!one('wildchild')&&S.n.wildM!==null}),
 silencer:()=>{const b=blocked('silencer');return {t:'禁言长老',say:eye('silencer')+'今晚你要禁言谁？”<br>（比划号码；不禁言请摇手）'+shut('silencer'),
  body:idRow('silencer')+blkNote('silencer')+tgt('禁言','mute',{none:'不禁言',dis:b})+note(`被禁言的玩家明天发言阶段不能说话，只能用肢体动作表达；禁言情况与死讯同时公布。不能连续两晚禁言同一人${S.lastMute?`（昨晚禁言 ${S.lastMute}号）`:''}。`),ok:has('silencer')&&(!!b||S.n.mute!==null)};},
 stalker:()=>{const b=blocked('stalker'),I=stalkInfo();let x='';
  if(S.day===1)x=note('首夜不能暗杀。白天放逐投票后，若潜行者投的玩家没有被放逐，当晚可以暗杀他（整局一次）。');
  else if(S.stabUsed)x=note('暗杀已用过（整局一次）。');
  else if(!b){
   if(I.rec&&!I.v)x=note('潜行者昨天没有投放逐票（或弃票），今晚不能暗杀。');
   else if(I.v&&(I.v===S.lastExile||seat(I.v).dead))x=note(`潜行者昨天投的 ${I.v}号 ${I.v===S.lastExile?'已被放逐':'已出局'}，今晚不能暗杀。`);
   else x=note(I.v?`潜行者昨天投的是 ${I.v}号，没有被放逐：今晚可以暗杀他。`:'昨天没有记票：请确认潜行者投的是谁，且此人没有被放逐。')+tgt('暗杀','stab',{none:'不暗杀'});
  }
  return {t:'潜行者',say:eye('stalker')+(S.day>1?'今晚你要发动暗杀吗？”<br>（可以暗杀时比划号码；不发动请摇手）':'请确认你的身份。”')+shut('stalker'),
   body:idRow('stalker')+blkNote('stalker')+x+note('暗杀在天亮结算，女巫解药救不了。'),ok:has('stalker')};},
 butterfly:()=>{const b=blocked('butterfly'),h=S.n.hug&&seat(S.n.hug);return {t:'花蝴蝶',say:eye('butterfly')+'今晚你要拥抱谁？”<br>（比划号码；不拥抱请摇手）'+shut('butterfly'),
  body:idRow('butterfly')+blkNote('butterfly')+(S.hugUsed?note('拥抱已用过（整局一次）。'):tgt('拥抱','hug',{none:'不拥抱',dis:b})+(h?(isWolf(h)?res(1,`抱到狼人 ${lab(h.n)}：狼队今夜不能刀人`):res(1,`${lab(h.n)} 今夜技能失效`)):''))+
   note('被拥抱的玩家当夜技能失效；抱到狼人，整个狼队当夜不能刀人。整局只能拥抱一次。'),ok:has('butterfly')&&(S.hugUsed||!!b||S.n.hug!==null)};},
 dawn:()=>{
  const r=resolve(),nd=nightDead(r),unk=S.seats.filter(s=>!s.role).length,guns=r.D.filter(d=>gunTonight(seat(d)));
  return {t:'天亮结算',say:(S.day===1||S.elLater)&&!BD().noSh?'“所有人请睁眼，现在开始警长竞选。”<br>（先竞选警长，竞选结束后再宣布天亮、公布昨夜死讯）':'“天亮了，请睁眼。”<br>（天亮后公布昨夜死讯）',
   body:res(!nd.length,nd.length?'昨夜死亡：'+nd.map(snv).join('、'):'平安夜')+r.N.map(note).join('')+
    guns.map(d=>note(`${gunName(seat(d))}${noShoot(d)?noShoot(d)+'，不可开枪。':'夜间死亡，可以开枪。'}`)).join('')+
    (r.D.some(d=>seat(d).role==='idiot')?note('白痴夜间死亡，直接出局，不能翻牌。'):'')+(unk?note(`${ic('warn')} 还有 ${unk} 个座位未录入身份（座位已标红框）。`):'')+voidNote()+idCheck()+nightReview()};}
};
// 天亮前核对：首夜逐个身份对人数；每晚列出今夜录入，确认无误再天亮
function idCheck(){
 if(S.day!==1)return '';
 const it=Object.keys(BD().cnt).filter(k=>k!=='villager'&&cntOf(k)).map(k=>{const l=seatsOf(k).map(s=>s.n),c=cntOf(k),u=used(k);
  return `<li class="${u===c?'ok':'bad'}${l.length>1?' wd':''}"><span>${R[k].n}${c>1||u!==c?` ${u}/${c}`:''}</span><b>${l.length?l.join('、')+'号':'未录入'}</b></li>`;});
 return `<div class="chk"><b>${ic('eye')} 身份核对</b><ul class="idg">${it.join('')}</ul></div>`;}
function nightReview(){
 const l=nightPreview();if(!l.length)return '';
 return `<div class="chk"><b>${ic('book')} 今夜录入（核对无误再天亮）</b><ul class="nrv">${l.map(nrvLi).join('')}</ul></div>`;}
// 今夜录入：每行前面一个彩色标签（狼刀红、女巫紫、预言家蓝、守卫绿，其他按阵营）
function nrvLi(x){const m=String(x).match(/^([^：]{1,10})：([\s\S]*)$/);if(!m)return `<li>${xesc(x)}</li>`;
 const t=m[1],k=Object.keys(R).find(k=>t.startsWith(R[k].n)),c=/^狼刀|刀/.test(t)?'k':k==='witch'?'w':k==='seer'||k==='medium'?'s':k==='guard'?'g':k&&R[k].c==='wolf'?'k':k?'o':'n';
 return `<li><i class="nt ${c}">${xesc(t)}</i><span>${xesc(m[2])}</span></li>`;}
const AV_TTS={gargoyle:'石像鬼请睁眼。今晚你要查验谁的具体身份？石像鬼请闭眼。',beauty:'狼美人请睁眼。今晚你要魅惑谁？狼美人请闭眼。',wolfking:'狼王请睁眼，请确认你的开枪状态。狼王请闭眼。'}; // 朗读不能听出这项能力有没有人拿到
for(const k of ['gargoyle','beauty','wolfking']){const f=STEPS[k];STEPS[k]=()=>S.board==='avengers'&&!one(k)?{t:R[k].n,tts:AV_TTS[k],say:eye(k)+'”<br>（还没有黑法师得到这项能力，照常念口令）'+shut(k),body:note(`还没有黑法师得到${R[k].n}的能力：照常念口令，空喊流程。`),ok:true}:f();}
// 每一步的停顿计时：身份出局或被封也要照常停顿，节奏一致才不泄露信息
let stK='',stAt=0;
function stepTimer(key){const k=S.id+'|'+S.day+'|'+S.n.step;if(k!==stK){stK=k;stAt=Date.now();}
 if(key==='close'||key==='dawn')return '';
 const b=key==='wolf'?S.day>1&&!S.seats.some(s=>!s.dead&&(inPack(s)||S.board!=='xiyou'&&isWolf(s)))||packFeared():R[key]&&blocked(key); // 狼队看全队：一只狼出局，其他狼照样行动
 return `<div class="note stt">${ic('clock')} 本步 <b id="stT">${Math.floor((Date.now()-stAt)/1000)}</b> 秒${b?'：身份不能行动，也要停顿 8～10 秒再闭眼':'　空喊也别念快'}</div>`;}
setInterval(()=>{const e=document.getElementById('stT');if(e)e.textContent=Math.floor((Date.now()-stAt)/1000);},1000);
// 首夜：①先录身份是几号 ②再录技能，分成两块；录好身份第二块自动亮起
function idCards(b,k,lock){
 const m=b.match(new RegExp(`^([\\s\\S]*?)(<div class="row"><span>[^<]*</span>(?:(?!<div class="row">)[\\s\\S])*?pickOne\\('${k}'\\)[^]*?</div>)(<div class="pad idp"[^]*?</div><!--p-->)?`));
 if(!m)return b;const [all,pre,rw,pd]=m,rest=b.slice(all.length),n=R[k].n,done=!!one(k);
 const c1=`<div class="stp ${done?'done':'on'}"><h4><i>${done?'✓':'1'}</i>${done?'':n+'是几号？'}</h4>${rw}${pd||''}</div>`;
 if(!/<button/.test(rest))return pre+c1+rest;
 return pre+c1+`<div class="stp ${lock?'lock idfirst':'on'}"><h4><i>2</i>${n}发动技能</h4>${lock?`<p class="lk">录好${n}是几号，下面的按钮自动亮起</p>`:''}${rest}</div>`;}
// “下一步”锁住时写明还差什么
function whyNot(b,need){if(need.length)return `先点${R[need[0]].n}是几号`;const m=b.match(/<div class="row"><span>([^<]*)<\/span><b><i>未/);return m?`先录：${m[1].replace(/ ?\d+\/\d+$/,'')}`:'这一步还没录完';}
// 容易念错的地方：只给法官看，不朗读
const NTIP={close:'天黑后确认所有人都闭眼、低头，再叫第一个身份。',wolf:'狼人统一意见后再录刀口；空刀也照样停顿。',witch:'刀口只用手势指，不要念号码；解药用过、空刀都照常做手势。',seer:'查验结果用手势（好人拇指向上、狼人向下），不要出声。',guard:'守卫被封或出局也照念口令、停顿后再闭眼。',hunter:'只确认开枪状态，不要说出能不能开枪。',awolfking:'只确认开枪状态，不要说出有几个人拿着狼王爪。',wolfking:'只确认开枪状态，不要说出能不能开枪。',dawn:'天亮先竞选警长（有竞选时），竞选结束后再公布死讯。'};
const DTIP={el:'上警的人不能投警长票；退水后不能再上警。',news:'只念出局号码，不说刀、毒、守等原因。',vote:'警长 1.5 票；平票进 PK，PK 再平票当天无人放逐。',talk:'时间到就请下一位，不提示任何人的身份。',gunN:'被毒杀的猎人、狼王不能开枪；口令照念，不说被毒。',gunX:'放逐后先问遗言，再确认是否开枪。'};
const tipHTML=t=>t?`<div class="note tip">${ic('warn')} 别念错：${t}</div>`:'';
let wfHTML=''; // 底部固定的操作按钮，由夜间向导或白天面板填入
function wizard(){
 const st=stepsOf(),total=st.length;if(S.n.step>=total)S.n.step=total-1;
 const key=st[S.n.step],x=STEPS[key]();if(noCard(key)){x.body=note(`本局没有抽到${R[key].n}：照念口令，停顿几秒再往下（空喊）。`);x.ok=true;}
 const sl=!!R[key]&&blocked(key)==='seal',ok=sl||x.ok===undefined||x.ok;
 // 首夜先录身份再点目标：身份没录好前，本步其他按钮先锁住（避免先点目标、再把身份录成同一个号码）
 const need=S.day===1&&!BD().ids&&key!=='wolf'&&!sl?[...new Set([...x.body.matchAll(/pickOne\('(\w+)'\)/g)].map(m=>m[1]))].filter(k=>!one(k)):[];
 const ids=S.day===1&&!BD().ids&&key!=='wolf'&&!sl?[...new Set([...x.body.matchAll(/pickOne\('(\w+)'\)/g)].map(m=>m[1]))]:[];
 if(need.length){const lk=x.body.replace(/<button class="btn([^"]*)"([^>]*?)onclick="(?!pickOne|padOne|padW)/g,(m,c,a)=>`<button class="btn${c}" disabled${a.replace(/\bdisabled\b/,'')}onclick="`).replace(/<div class="pad tgp".*?<\/div><!--p-->/gs,''); // 身份没录好，先不显示目标号码
  if(lk!==x.body)x.body=ids.length===1?lk:`<div class="note idfirst">${ic('warn')} 请先录入${need.map(k=>R[k].n).join('、')}是几号，再点技能目标。</div>`+lk;}
 if(ids.length===1)x.body=idCards(x.body,ids[0],need.length>0);
 wzT=x.t;
 if(sl)x.body=note(`${ic('moon')} ${R[key].n}今夜被血月封印：不能使用技能，口令照念，停顿后直接跳过。`); // 血月之夜：神职只能跳过
 const dots=st.map((k,i)=>`<i class="${i<S.n.step?'d':i===S.n.step?'c':''}"></i>`).join('');
 return `<div class="wiz"><div class="wh"><span class="lbl"><small>${label()} · ${S.n.step+1}/${total}${skyIc(1)}<span class="sr"> · </span></small><b>${x.t}</b></span><div class="spk">${spkBtn('step','口令')}</div><div class="dots">${dots}</div></div>
  ${say(x.say,x.tts)}<div class="spt" aria-label="朗读内容"></div>${stepTimer(key)}${tipHTML(key==='wolf'&&BD().noK1&&S.day===1?'首夜没有狼刀，不要问袭击谁；确认完同伴就请狼人闭眼。':NTIP[key])}${x.body}
  ${(wfHTML=`<div class="wf"><button class="btn" ${S.n.step||sameUndo('day')?'':'disabled'} onclick="${S.n.step?'upd(()=>S.n.step--)':'goBack()'}">← 上一步</button>
  ${key==='dawn'?`<button class="btn pri" style="flex:2" onclick="adv(confirmDawn)">${(S.day===1||S.elLater)&&!BD().noSh?'确认 · 警长竞选 →':'确认 · 天亮 →'}</button>`:`<button class="btn pri${ok?'':' why'}" style="flex:2" ${ok?'':'disabled'} onclick="adv(()=>upd(()=>S.n.step++))">${sl?'跳过 →':ok?'下一步 →':whyNot(x.body,need)}</button>`}</div>`,'')}</div>`;
}

/* ---------- 选座 ---------- */
// 白天号码排：借用选人窗口的规则（谁能选、能不能不选、单选或多选），直接点号码就录好
let PKC=null;
const capPk=call=>{PKC={};try{Function(call)();}catch(e){}const r=PKC.o?PKC:null;PKC=null;return r;};
const dpad=call=>{const c=capPk(call);if(!c)return '';const o=c.o,sel=new Set(o.sel||[]);
 return `<div class="pad dp${o.multi?' mp':''}" role="group" aria-label="${c.t}">${S.seats.map(s=>{const on=sel.has(s.n);return `<button class="btn ${on?'on':''}" ${!o.ok||o.ok(s)||on?'':'disabled'} aria-pressed="${on}" onclick="dpT('${call}',${s.n})">${s.n}<small>${S.names[s.n-1]||''}</small></button>`;}).join('')}${o.none&&!o.multi?`<button class="btn pn" onclick="dpT('${call}',0)">${o.none.label}</button>`:''}</div>`;};
function dpT(call,n){const c=capPk(call);if(!c)return;const o=c.o;advAt=performance.now();
 if(!n){if(o.none)o.done(o.none.value);return;}
 const s=new Set(o.sel||[]);if(o.ok&&!o.ok(seat(n))&&!s.has(n))return toast('该玩家不能选');
 if(!o.multi)return o.done(n);
 if(s.has(n))s.delete(n);else{if(o.max&&s.size>=o.max)return toast(`最多选 ${o.max} 人`);s.add(n);}
 o.done([...s].sort((a,b)=>a-b));}
function seatPicker(title,o){if(PKC){PKC.o=o;PKC.t=title;return;}window._pk={cur:new Set(o.sel||[]),o};drawPk(title);}
function drawPk(title){
 const {cur,o}=window._pk;window._pkTitle=title||window._pkTitle;
 sheet(`<h2>${window._pkTitle}</h2>${o.hd?note(o.hd):''}<div class="pk${o.hd?' mkd':''}">${S.seats.map(s=>{const r=s.role&&R[s.role],mk=o.mk&&o.mk(s.n);
  return `<button class="${cur.has(s.n)?'cur':''} ${s.dead?'dd':''}${mk?mk.top?' mk tp':' mk':''}" ${!o.ok||o.ok(s)?'':'disabled'} onclick="pkTap(${s.n})">${mk?`<i class="mkb">${mk.top?'最多 ':''}${mk.k} 票</i>`:''}${r?`<img src="${ip(pic(r.k))}" alt="">`:''}<b>${s.n}</b><small>${S.names[s.n-1]||(r?r.n:'')}</small></button>`;}).join('')}</div>
  <div class="pkf">${o.none?`<button class="btn" onclick="pkNone()">${o.none.label}</button>`:''}${o.multi?`<button class="btn pri" ${o.min&&cur.size<o.min?'disabled':''} onclick="pkOk()">确定（${cur.size}${o.max?'/'+o.max:''}）</button>`:''}</div>`,!title);
}
function pkTap(n){const {cur,o}=window._pk;
 if(o.ok&&!o.ok(seat(n)))return toast('该玩家不能选');
 if(o.multi){if(cur.has(n))cur.delete(n);else{if(o.max&&cur.size>=o.max)return toast(`最多 ${o.max} 个`);cur.add(n);}drawPk();}
 else{advAt=performance.now();close_();o.done(n);}}
function pkOk(){const {cur,o}=window._pk;advAt=performance.now();close_();o.done([...cur].sort((a,b)=>a-b));}
function pkNone(){const {o}=window._pk;advAt=performance.now();close_();o.done(o.none.value);}
const alive=s=>!s.dead, notMe=(s,k)=>!one(k)||s.n!==one(k).n;
// 夜间目标：标题、可选范围、不选的文案
const TG={
 claw:['狼王爪传给谁？',s=>alive(s)&&isWolf(s)&&s.role!=='awolfking'&&!S.claws.includes(s.n),'不传'],
 guard:['守护谁？',s=>alive(s)&&s.n!==S.lastGuard&&!(S.lastLG===s.n&&luIs('guard')),'空守'],dream:['摄梦谁？',s=>alive(s)&&notMe(s,'dreamer')&&!(cntOf('adreamer')&&s.n===S.lastDream)],conv:['转化谁？（狼人相邻的好人）',s=>alive(s)&&!isWolf(s)&&adj(s.n).some(x=>isWolf(seat(x)))],fear:['恐惧谁？',s=>alive(s)&&notMe(s,'nightmare'),'不恐惧'],
 knife:['刀口（狼人袭击谁）',s=>alive(s)&&!['beauty','ghost'].includes(s.role)&&inMark(s.n),'空刀'],charm:['魅惑谁？',s=>alive(s)&&notMe(s,'beauty')&&s.n!==S.lastCharm,'不魅惑'],
 poison:['女巫毒谁？',alive,'不使用毒药'],check:[()=>`${cntOf('medium')?'通灵师':'预言家'}查验谁？`,alive], // 预言家、通灵师可以查验自己

 dcheck:['恶魔查验谁？',s=>alive(s)&&notMe(s,'demon')],gcheck:['石像鬼查验谁？',s=>alive(s)&&notMe(s,'gargoyle')],hunt:['猎魔人狩猎谁？',s=>alive(s)&&notMe(s,'witchhunter'),'不狩猎'],
 bknife:['狼弟袭击谁？',alive],learn:['机械狼学习谁？',s=>alive(s)&&notMe(s,'mechwolf'),'不学习'],mcheck:['机械狼查验谁？',s=>alive(s)&&notMe(s,'mechwolf')],
 mpoison:['机械狼毒谁？',alive,'不使用'],mguard:['机械狼守护谁？',alive,'不使用'],mknife:['机械狼多刀谁？',alive,'不使用'],

 hT:['哈队互攻点谁？',s=>alive(s)&&notMe(s,'haaland')],mT:['姆队互攻点谁？',s=>alive(s)&&notMe(s,'mbappe')],
 stC:['奇异博士查验谁？',s=>alive(s)&&notMe(s,'strange')],stM:['奇异博士验谁的具体身份？',s=>alive(s)&&notMe(s,'strange')],
 curse:['毁灭诅咒谁？',s=>alive(s)&&notMe(s,'doom')&&!S.av.cursed.includes(s.n),'空过'],hammer:['雷神之锤击谁？',s=>alive(s)&&notMe(s,'thor'),'不使用'],
 enhT:['强化哪位黑法师？',s=>alive(s)&&notMe(s,'doom')],
 yc:['黄牌给谁？',s=>alive(s)&&notMe(s,'referee'),'不发'],red:['红卡给谁？',s=>alive(s)&&notMe(s,'referee'),'不发'],
 zx:['紫霞加持谁？',s=>alive(s)&&s.n!==XY().lastZx],gyB:['关阴嬷收服谁？',s=>alive(s)&&notMe(s,'guanyin'),'不收服'],
 wkB:['定海神针击谁？',s=>alive(s)&&notMe(s,'wukong'),'不使用'],elB:['三尖两刃刀击谁？',s=>alive(s)&&notMe(s,'erlang'),'不使用'],
 wkC:['镇魔圈护谁？（含左右）',()=>true,'不使用'],elC:['哮天犬封印谁？',s=>alive(s)&&notMe(s,'wukong')&&notMe(s,'erlang'),'不使用'],
 wkA:['齐天大圣查验谁？',s=>alive(s)&&notMe(s,'wukong')],elA:['二郎神查验谁？',s=>alive(s)&&notMe(s,'erlang')],
 lcheck:['幸运儿查验谁？',s=>alive(s)&&s.n!==luNow().n&&!(luIs('seer')&&s.n===S.n.check),'不使用'],lpoison:['幸运儿毒谁？',s=>alive(s)&&!(luIs('witch')&&s.n===S.n.poison),'不使用'],
 lguard:['幸运儿守护谁？',s=>alive(s)&&!(luIs('guard')&&[S.n.guard,S.lastGuard,S.lastLG].includes(s.n)),'不使用'],
 mkQ:['假面询问谁在不在舞池？',s=>alive(s)&&notMe(s,'mask')],mkM:['假面给谁戴面具？',s=>alive(s)&&s.n!==S.lastMask,'不戴'],
 mark:['占卜师标记哪个号码？（死活不计）',s=>true,'不标记'],bkill:['大灰狼击杀谁？',s=>alive(s)&&notMe(s,'bigwolf')&&inMark(s.n),'不发动'],
 crowC:['乌鸦诅咒谁？',s=>alive(s)&&s.n!==S.lastCurse,'不诅咒'],wildM:['野孩子选谁做榜样？',s=>alive(s)&&notMe(s,'wildchild'),'不选'],
 mute:['禁言长老禁言谁？',s=>alive(s)&&s.n!==S.lastMute,'不禁言'],stab:['潜行者暗杀谁？',s=>alive(s)&&notMe(s,'stalker')&&stabOk(s.n),'不暗杀'],hug:['花蝴蝶拥抱谁？',s=>alive(s)&&notMe(s,'butterfly'),'不拥抱']};
// 各选择的范围与录入：法官手动选、玩家手机提交都走这里
const PO={
 T:f=>{const [t,ok,none]=TG[f];return {title:typeof t==='function'?t():t,ok,none:none?{label:none,value:['poison','claw'].includes(f)?null:0}:null,done:v=>upd(()=>{const pf=packFeared();S.n[f]=v;if(f==='knife')S.n.anti=false;if(pf&&!packFeared())S.n.knife=null;})};},
 hunt:(k,i)=>{const f=k==='wukong'?'wkT':'elT',me=one(k),T=S.n[f]||[],other=T.filter((x,j)=>j!==i);
  return {title:`${LEAD[k]}${i?'额外':''}寻宝：点谁？`,ok:s=>alive(s)&&(!me||s.n!==me.n)&&!other.includes(s.n),done:x=>upd(()=>{const a=[...(S.n[f]||[])];a[i]=x;S.n[f]=a.slice(0,i+1);})};},
 dance:()=>({title:'舞者与哪三位共舞？',multi:true,max:3,min:3,sel:S.n.dance||[],ok:s=>danceable().includes(s.n),done:l=>upd(()=>S.n.dance=l)}),
 model:()=>({title:'榜样是几号？',ok:s=>notMe(s,'hybrid'),done:n=>upd(()=>S.model=n)}),
 swap:()=>({title:'交换哪两位？',multi:true,max:2,min:2,sel:S.n.swap||[],ok:s=>alive(s)&&!S.swapped.includes(s.n),none:{label:'不交换',value:[]},done:l=>upd(()=>S.n.swap=l)}),
 trade:()=>({title:MK()==='wonder'?'选谁做幸运儿？':'与谁交易？',ok:s=>alive(s)&&notMe(s,MK()),none:{label:MK()==='wonder'?'不选':'不交易',value:0}}),
 sac:()=>({title:'索尔：选三个号码作为阿拉斯加献祭',multi:true,max:3,min:3,sel:S.n.sac||[],ok:s=>notMe(s,'thor'),done:l=>upd(()=>S.n.sac=l)}),
 odin:()=>({title:'奥丁神力：点四个号码（可以点尸体）',multi:true,max:4,min:4,sel:S.n.odin||[],ok:s=>notMe(s,'thor'),done:l=>upd(()=>S.n.odin=l)}),
 star:()=>({title:'观星：选三个号码',multi:true,max:3,min:3,sel:S.n.stS||[],ok:s=>alive(s)&&notMe(s,'strange'),done:l=>upd(()=>S.n.stS=l)}),
 civ:n=>({title:`${n}号 普通人投给谁？`,ok:s=>alive(s)&&s.n!==n,done:t=>upd(()=>{S.n.cv={...(S.n.cv||{}),[n]:t};})}),
 var:()=>({title:'VAR 看哪两位有没有犯规？',multi:true,max:2,min:2,sel:S.n.vc||[],ok:s=>alive(s)&&notMe(s,'var'),done:l=>upd(()=>S.n.vc=l)})};
function pickT(f){const o=PO.T(f);seatPicker(o.title,o);}
// 平民是自动补的，重选特殊身份时允许改选平民座位
const free=(s,k)=>!s.role||s.role===k||s.role===FILL();
// 身份当晚已点的目标：录身份时不能选这些号码（例：先点查验 5 号，预言家就不能再录成 5 号）
const OWN={awolfking:['claw'],bigwolf:['bkill'],wildchild:['wildM'],stalker:['stab'],butterfly:['hug'],dreamer:['dream'],nightmare:['fear'],beauty:['charm'],demon:['dcheck'],gargoyle:['gcheck'],witchhunter:['hunt'],mechwolf:['learn','mcheck'],haaland:['hT'],mbappe:['mT'],strange:['stC','stM','stS'],doom:['curse','enhT'],thor:['hammer','sac','odin'],referee:['yc','red'],guanyin:['gyB'],wukong:['wkB','elC','wkA'],erlang:['elB','elC','elA'],mask:['mkQ'],var:['vc'],merchant:['trade'],wonder:['trade']};
const ownT=(k,n)=>S.night&&(OWN[k]||[]).some(f=>{const v=S.n[f];return v===n||(Array.isArray(v)&&v.includes(n))||(!!v&&typeof v==='object'&&v.n===n);});
const oneP=k=>{
 const inner=BD().pack.includes(k)&&k!=='elder'; // 狼队里的特殊狼：从已录的狼人中指认
 return {ok:s=>(inner?s.role==='wolf'||s.role===k:free(s,k))&&!ownT(k,s.n),done:n=>upd(()=>{
  S.seats.forEach(s=>{if(s.role===k)s.role=inner?'wolf':null;});seat(n).role=k;if(S.model===n&&k==='hybrid')S.model=null;
  if(S.board==='avengers'){if(S.n.enhK===k&&S.n.enhP){S.n.enhT=n;S.n.enhP=[n,k];}else if(S.av.enh[k]>0)S.av.enh[k]=n;}})}; // 复仇者：改指认被强化的黑法师，强化记录跟着改
};
function pickOne(k){seatPicker(`${R[k].n}是几号？`,oneP(k));}
// 舞者共舞：活着、整局没进过舞池的玩家里选 3 人
const danceable=()=>S.seats.filter(s=>alive(s)&&!S.danced.includes(s.n)).map(s=>s.n);
function pickDance(){const o=PO.dance();seatPicker(o.title,o);}
// 共舞计数：狼人阵营与好人阵营，戴面具者阵营反转；少数方出局
function danceOut(){const n=S.n,d=n.dance||[];if(d.length!==3)return null;
 const camp=x=>{const w=isWolf(seat(x));return n.mkM===x?!w:w;},w=d.filter(camp),g=d.filter(x=>!camp(x));
 return {w,g,out:w.length===1?w[0]:g.length===1?g[0]:0};}
// 写清每一方是谁、谁戴了面具，例：狼人 1、2号；好人 3号（戴面具，按好人算）
function danceDesc(r){const m=S.n.mkM,one_=(l,nm,sd)=>l.length?`${nm} ${l.map(x=>x+'号'+(x===m?`（戴面具，按${sd}算）`:'')).join('、')}`:'';return [one_(r.w,'狼人','狼人'),one_(r.g,'好人','好人')].filter(Boolean).join('；');}
function danceRes(){const r=danceOut();if(!r)return '';return r.out?res(0,`共舞：${danceDesc(r)} → 天亮 ${lab(r.out)} 出局`):res(1,'共舞 3 人同阵营：无事发生');}
function pickModel(){const o=PO.model();seatPicker(o.title,o);}
// 狼队号码排：点一下加入，再点取消；录满后收起
const isMine=s=>!!s.role&&BD().pack.includes(s.role);
const padWolves=()=>{const n=S.seats.filter(isMine).length;return n>=packWant()?'':pad('idp',0,s=>isMine(s)||free(s,'wolf'),'padW(0').replace(/class="btn "( [^>]*?)aria-pressed="false" onclick="padW\(0,(\d+)/g,(m,a,x)=>isMine(seat(+x))?`class="btn on"${a}aria-pressed="true" onclick="padW(0,${x}`:m);};
function padW(_,n){const s=seat(n);if(isMine(s))upd(()=>{seat(n).role=null;});else if(free(s,'wolf')&&S.seats.filter(isMine).length<packWant())upd(()=>{seat(n).role=BD().pack[0];});}
function pickWolves(){
 const pk=BD().pack,mine=s=>!!s.role&&pk.includes(s.role),extra=pk.filter(k=>k!=='wolf'&&cntOf(k)).map(k=>R[k].n).join('、');
 seatPicker(`选出 ${packWant()} 名狼人${extra?`（含${extra}）`:''}`,{multi:true,max:packWant(),sel:S.seats.filter(mine).map(s=>s.n),ok:s=>free(s,'wolf')||mine(s),
  done:l=>upd(()=>S.seats.forEach(s=>{if(l.includes(s.n)){if(!mine(s))s.role=pk[0];}else if(mine(s))s.role=null;}))});
}
function pickSwap(){const o=PO.swap();seatPicker(o.title,o);}
function pickVar(){const o=PO.var();seatPicker(o.title,o);}
function pickSac(){const o=PO.sac();seatPicker(o.title,o);}
function pickOdin(){const o=PO.odin();seatPicker(o.title,o);}
function pickStar(){const o=PO.star();seatPicker(o.title,o);}
function pickCiv(n){const o=PO.civ(n);seatPicker(o.title,o);}
const optList=f=>f==='enhK'?avEnhLeft().map(k=>[k,R[k].n]):wcMoves(f);
function pickOpt(f){sheet(`<h2>${f==='enhK'?'强化能力':R[f==='hK'?'haaland':'mbappe'].n+' 出招'}</h2><div class="opts">${optList(f).map(([v,t])=>`<button class="btn ${S.n[f]===v?'act':''}" onclick="close_();setOpt('${f}','${v}')">${t}</button>`).join('')}</div>`);}
function setOpt(f,v){if(!optList(f).some(m=>m[0]===v))return;upd(()=>{S.n[f]=v;});}
function pickPolice(){seatPicker('哪些玩家上警？',{multi:true,sel:S.police,done:l=>upd(()=>{S.police=l;S.out=S.out.filter(x=>l.includes(x));if(S.v&&S.v.kind==='sheriff')S.v=null;polDraw();})});}
// 上警名单定下后，随机抽警上首个发言的人和方向（顺序＝号码递增，逆序＝号码递减）
function polDraw(log){const a=runners().sort((x,y)=>x-y);if(!a.length){if(S.talk&&S.talk.k==='police')S.talk=null;return;}
 const r=new Uint32Array(2);crypto.getRandomValues(r);const d={k:'police',st:a[r[0]%a.length],dir:r[1]%2?1:-1,last:true};
 S.talk={...d,o:talkOrder(d),i:0,day:S.day};if(log!==false)L(`警上发言：随机从 ${d.st}号 开始，${d.dir>0?'顺序（号码递增）':'逆序（号码递减）'}`);}
function polRedraw(){if(!runners().length)return;commit('',()=>polDraw());toast(`${S.talk.st}号 先发言，${S.talk.dir>0?'顺序':'逆序'}`);}
function pickOut(){seatPicker('哪些玩家退水？',{multi:true,sel:S.out,ok:s=>S.police.includes(s.n),done:l=>upd(()=>{S.out=l;if(S.v&&S.v.kind==='sheriff')S.v=null;})});}
function pickTrade(){
 seatPicker(PO.trade().title,{...PO.trade(),done:n=>{
  if(!n)return upd(()=>S.n.trade=null);
  sheet(`<h2>交给 ${lab(n)} 的技能</h2><div class="opts">${TSK[MK()].map(k=>`<button class="btn" onclick="close_();upd(()=>S.n.trade={n:${n},skill:'${k}'})">${SKILL[k]}</button>`).join('')}</div>`);
 }});
}

/* ---------- 天亮结算 ---------- */
// 当夜录入写进记录（天亮时调用；天亮结算一步也用它预览给法官核对）
function nightLog(r){
  const n=S.n,who=k=>one(k)&&!one(k).dead,idn=k=>seatsOf(k).map(s=>s.n).join('、')||'—';
  if(S.day===1){
   L('身份：'+['strange','loki','cap','thor','doom','haaland','var','referee','keeper','mbappe','gkwolf','zixia','tianbing','erlang','wukong','guanyin','heixiong','hybrid','magician','merchant','dreamer','guard','nightmare','wolf','wolfking','awolfking','demon','beauty','elder','younger','gargoyle','agargoyle','mechwolf','bloodmoon','mask','witch','seer','medium','hunter','witchhunter','dancer','idiot','knight','grave','adreamer','ghost','rogue','bigwolf','hidwolf','diviner','crow','wildchild','tamer','fox9','silencer','stalker','butterfly','whitewolf','wonder','cfox']
    .filter(cntOf).map(k=>`${R[k].n}${idn(k)}号${k==='hybrid'?`（榜样${S.model||'—'}号）`:''}`).join('｜')+(S.board==='xiyou'&&XY().tang?`｜唐僧${XY().tang}号（平民）`:''));
  }
  const say2=(k,f,verb,none)=>{if(who(k))L(`${R[k].n}：${blocked(k)?'技能被封':n[f]>0?`${verb} ${n[f]}号`:none}`);};
  if(who('nightmare'))L(`噩梦之影：${n.fear>0?'恐惧 '+n.fear+'号':'不恐惧'}`);
  if(who('magician'))L(`魔术师：${n.swap&&n.swap.length?`交换 ${n.swap.join('、')}号`:'不交换'}`);
  if(n.trade)L(MK()==='wonder'?`奇迹商人：选 ${n.trade.n}号 为幸运儿（${SKILL[n.trade.skill]}）`:`黑市商人：与 ${n.trade.n}号 交易（${SKILL[n.trade.skill]}）`);
  say2('dreamer','dream','摄梦','未摄梦');
  if(who('adreamer')&&!blocked('adreamer')&&n.dream)L(`觉醒摄梦人：摄取 ${n.dream}号（${dreamActed(n.dream)?'有行动':'无行动'}）${n.dkill?'，梦语出局':''}`);
  if(n.conv)L(`觉醒石像鬼：转化 ${n.conv}号${seat(n.conv).role?'（'+R[seat(n.conv).role].n+'）':''}，成为狼人阵营`);say2('guard','guard','守','空守');
  if(n.learn>0)L(`机械狼：学习 ${n.learn}号（${seat(n.learn).role?R[seat(n.learn).role].n:'未录入'}）`);
  if(n.mcheck)L(`机械狼查验：${n.mcheck}号 → ${exactName(seat(n.mcheck))}`);
  if(n.mpoison)L(`机械狼：毒 ${n.mpoison}号`);if(n.mguard)L(`机械狼：守 ${n.mguard}号`);if(n.mknife)L(`机械狼：多刀 ${n.mknife}号`);
  if(n.bknife)L(`狼弟觉醒：刀 ${n.bknife}号`);
  if(who('butterfly')&&!S.hugUsed)L(`花蝴蝶：${blocked('butterfly')?'技能被封':n.hug>0?`拥抱 ${n.hug}号${hugWolf()?'（狼人，狼队今夜不能刀人）':''}`:'不拥抱'}`);
  if(n.mark>0)L(`占卜师：标记 ${n.mark}号（狼刀限 ${ring12(n.mark).join('、')}号）`);
  if(n.bkill>0&&!blocked('bigwolf'))L(`大灰狼：击杀 ${n.bkill}号`);
  if(who('crow'))L(`乌鸦：${blocked('crow')?'技能被封':n.crowC>0?`诅咒 ${n.crowC}号`:'不诅咒'}`);
  if(n.wildM>0)L(`野孩子：榜样 ${n.wildM}号`);
  if(who('silencer'))L(`禁言长老：${blocked('silencer')?'技能被封':n.mute>0?`禁言 ${n.mute}号`:'不禁言'}`);
  if(n.stab>0&&!blocked('stalker'))L(`潜行者：暗杀 ${n.stab}号`);
  if(n.claw>0)L(`觉醒狼王：把一次狼王爪传给 ${n.claw}号`);
  L(`狼刀：${n.knife>0?n.knife+'号':'空刀'}`);
  if(who('beauty'))L(`狼美人：${n.charm>0?'魅惑 '+n.charm+'号':'不魅惑'}`);
  if(who('witch'))L(`女巫：${n.anti?'解药救 '+n.knife+'号':'未用解药'}｜${n.poison?'毒 '+n.poison+'号':'未用毒药'}`);
  if(n.check)L(cntOf('medium')?`通灵师查验：${n.check}号 → ${exactName(seat(n.check))}`:`预言家查验：${n.check}号 → ${seerWolf(seat(mg(n.check)))?'狼人':'好人'}`);
  if(n.gcheck)L(`石像鬼查验：${n.gcheck}号 → ${exactName(seat(n.gcheck))}`);
  if(n.dcheck){const t=seat(n.dcheck);L(`恶魔查验：${n.dcheck}号 → ${t.role&&R[t.role].c==='god'?'神职':'非神职'}`);}
  if(n.hunt)L(`猎魔人：狩猎 ${n.hunt}号`);
  if(S.day>1&&(who('dancer')||(n.dance||[]).length))L(`舞者：${blocked('dancer')?'技能被封':(n.dance||[]).length?`共舞 ${n.dance.join('、')}号`:'未共舞'}`);
  if(cntOf('mask')&&S.day>1&&one('mask')&&!one('mask').dead)L(`假面：${n.mkQ?`询问 ${n.mkQ}号（${(n.dance||[]).includes(n.mkQ)?'在':'不在'}舞池）`:'未询问'}｜${n.mkM?`面具 ${n.mkM}号`:'不戴面具'}`);
  if(n.lcheck)L(`幸运儿查验：${n.lcheck}号 → ${seerWolf(seat(n.lcheck))?'狼人':'好人'}`);if(n.lpoison)L(`幸运儿：毒 ${n.lpoison}号`);if(n.lguard)L(`幸运儿：守 ${n.lguard}号`);
  if(S.board==='xiyou')xyDawnLog();
  if(S.board==='worldcup')wcDawnLog(r);
  if(S.board==='avengers')avDawnLog();
}
// 神技：天亮时记下神职当夜技能的结果，供“神技率”统计
// e：kill 有人因技能出局（目标是狼才算追回轮次）、save 保下当夜被刀的人（是好人才算）、use 用了技能没有结果
function jkNight(r){
 const n=S.n,C=r.C,N=r.N.join('｜'),J=S.jk=S.jk||[],d=S.day,on=k=>{const s=one(k);return s&&!s.dead&&!blocked(k)?s:null;};
 const K=['xiyou','avengers'].includes(S.board)?(n.knife||0):mg(n.knife||0),saved=t=>!!t&&t===K&&!C[t]&&seat(t).role!=='cfox';
 const ev=(k,t,e)=>{const s=one(k);if(s&&t)J.push({d,k,n:s.n,t,e});},kd=(t,...c)=>t&&c.includes(C[t])?'kill':'use';
 if(on('witch')){if(n.poison)ev('witch',mg(n.poison),kd(mg(n.poison),'poison'));if(n.anti&&K)ev('witch',K,saved(K)?'save':'use');}
 if(on('guard')&&n.guard)ev('guard',n.guard,saved(n.guard)?'save':'use');
 if(on('cap')&&n.guard)ev('cap',n.guard,n.knife===n.guard&&avKnife()==='shield'?'save':'use');
 for(const k of ['dreamer','adreamer'])if(on(k)&&n.dream)ev(k,n.dream,['dream','dreamkill'].includes(C[n.dream])?'kill':saved(n.dream)?'save':'use');
 if(on('witchhunter')&&n.hunt)ev('witchhunter',n.hunt,kd(n.hunt,'hunt'));
 if(on('magician')&&n.swap&&n.swap.length===2){const x=n.swap.find(t=>['knife','poison'].includes(C[t]));ev('magician',x||n.swap[0],x?'kill':'use');}
 if(n.trade&&isWolf(seat(n.trade.n)))ev(MK(),n.trade.n,'use');
 if(n.lpoison)ev(MK(),n.lpoison,kd(n.lpoison,'poison'));if(n.lguard)ev(MK(),n.lguard,saved(n.lguard)?'save':'use');
 if(on('dancer')&&(n.dance||[]).length===3){const o=danceOut();ev('dancer',o&&o.out||(n.dance.includes(K)&&n.dance.includes(one('dancer').n)&&saved(K)?K:n.dance[0]),o&&o.out?'kill':n.dance.includes(K)&&n.dance.includes(one('dancer').n)&&saved(K)?'save':'use');}
 if(on('wukong')){if(n.wkB>0)ev('wukong',n.wkB,kd(n.wkB,'pin'));if(n.wkC>0){const t=[K,n.elB].find(x=>x>0&&(N.includes(`${x}号 受镇魔圈保护`)||N.includes(`${x}号 在镇魔圈内`)));ev('wukong',t||n.wkC,t?'save':'use');}}
 if(on('guanyin')){if(n.gyS&&K)ev('guanyin',K,N.includes(`甘露水救下 ${K}号`)?'save':'use');if(n.gyB>0)ev('guanyin',n.gyB,'kill');}
 if(on('referee')){if(n.anti&&K)ev('referee',K,saved(K)?'save':'use');if(n.red>0)ev('referee',n.red,kd(n.red,'red'));if(n.yc>0&&C[n.yc]==='yellow')ev('referee',n.yc,'kill');}
 if(on('stalker')&&n.stab>0)ev('stalker',n.stab,kd(n.stab,'stab'));
 if(on('butterfly')&&n.hug>0)ev('butterfly',n.hug,'kill'); // 抱到狼人：狼队当夜不能刀人
 if(n.hammer&&one('thor'))ev('thor',n.hammer,kd(n.hammer,'hammer'));
}
// 潜行者昨天的放逐票（取当天最后一轮，含 PK）：rec 是否有记票，v 投给谁（0=没投）
function stalkInfo(){const k=one('stalker'),t=`第${S.day-1}天`;let rec=false,v=0;if(!k||S.day<2)return {rec,v};
 S.log.forEach(l=>{if(l.t!==t)return;const m=l.x.match(/^放逐投票(?:（PK）)?：([\s\S]*)$/);if(!m)return;rec=true;v=0;
  m[1].split('｜').forEach(p=>{const a=p.match(/^(\d+)号 [\d.]+票（(.*)）$/);if(a&&a[2].split('、').some(w=>parseInt(w)===k.n))v=+a[1];});});
 return {rec,v};}
const stabOk=n=>{const I=stalkInfo();return !S.stabUsed&&n!==S.lastExile&&(I.rec?n===I.v:true);};
const inMark=n=>!(S.n.mark>0)||blocked('diviner')||ring12(S.n.mark).includes(n); // 占卜师标记：只能刀标记号码及左右
const cursedToday=()=>!S.night&&S.cursed&&S.cursed.n>0&&S.cursed.day===S.day&&seat(S.cursed.n)&&!seat(S.cursed.n).dead?S.cursed.n:0;
const mutedToday=()=>!S.night&&S.muted&&S.muted.day===S.day&&!seat(S.muted.n).dead?S.muted.n:0;
// 预览：先写进记录再取出来，不改动对局
function nightPreview(){const k=S.log.length;try{nightLog(resolve());}catch(e){}return S.log.splice(k).map(e=>e.x).filter(x=>!x.startsWith('身份：'));}
function confirmDawn(){
 commit('',()=>{
  const n=S.n,r=resolve();
  nightLog(r);jkNight(r);
  r.N.forEach(x=>L(x.replace(/。$/,'')));
  r.D.filter(d=>gunTonight(seat(d))).forEach(d=>{const g=seat(d).ng=noShoot(d);if(g)L(`${gunName(seat(d))}${g}，不可开枪`);}); // ng：不可开枪的原因
  if(n.learn>0&&!S.mech&&seat(n.learn).role==='hunter'&&one('mechwolf')&&r.D.includes(one('mechwolf').n)){one('mechwolf').ng='当夜刚学习';L('机械狼当夜刚学习，不可开枪');}
  if(n.trade&&n.trade.skill==='gun'&&!isWolf(seat(n.trade.n))&&r.D.includes(n.trade.n)){seat(n.trade.n).ng='当夜刚获得猎枪';L('幸运儿当夜刚获得猎枪，不可开枪');}
  // 记录跨夜状态（须在标记死亡之前）
  if(S.board==='xiyou')xyCarry();
  if(S.board==='worldcup')wcCarry(r);
  if(S.board==='avengers')avCarry();
  if(awakeTonight())S.awakeDay=S.day;
  if(n.conv&&!S.conv)S.conv=n.conv;
  if(n.claw>0)S.claws.push(n.claw);
  if(n.mark>0)S.markUsed=true;if(n.bkill>0&&!blocked('bigwolf'))S.bigUsed=true;if(n.wildM>0)S.wild=n.wildM;
  if(cntOf('crow')){S.lastCurse=n.crowC>0?n.crowC:0;S.cursed=n.crowC>0&&!blocked('crow')?{n:n.crowC,day:S.day}:{n:0,day:S.day};}
  if(ghostHit())S.ghostUsed=true;if(r.RG)S.rogue={n:r.RG,day:S.day,why:'中毒'};
  S.lastMute=n.mute>0?n.mute:0;S.muted=n.mute>0&&!blocked('silencer')&&!r.C[n.mute]?{n:n.mute,day:S.day}:null;if(n.stab>0&&!blocked('stalker'))S.stabUsed=true;if(n.hug>0)S.hugUsed=true;
  S.lastGuard=n.guard>0?n.guard:0;S.lastDream=n.dream||0;S.lastCharm=n.charm||0;S.charmed=n.charm||0;
  if(n.swap)S.swapped.push(...n.swap);
  if((n.dance||[]).length)S.danced.push(...n.dance);if(cntOf('mask'))S.lastMask=n.mkM||0;
  if(n.trade){S.traded={...n.trade,day:S.day};if(!isWolf(seat(n.trade.n)))S.lucky={...n.trade,day:S.day,used:false};}
  if(S.lucky&&(n.lcheck||n.lpoison||n.lguard))S.lucky.used=true;
  S.lastLG=n.lguard>0&&luIs('guard')?n.lguard:0;
  if(n.learn>0&&!S.mech)S.mech={n:n.learn,role:seat(n.learn).role,day:S.day};
  if(n.mpoison)S.mechUsed.poison=true;if(n.mguard)S.mechUsed.guard=true;
  if(n.anti)S.used.anti=true;if(n.poison)S.used.poison=true;
  const nd=nightDead(r);
  const rr=cntOf('tamer')?roarNow():null; // 入夜前的状态
  r.D.forEach(d=>{seat(d).dead='night';seat(d).at=label();});
  hidGone();foxGone();
  if(rr!==null){const t=one('tamer');S.roar={day:S.day,v:rr&&!!t&&!t.dead};L(`熊：${S.roar.v?'咆哮':'没有咆哮'}`);}
  if(S.board==='worldcup'){r.D.filter(x=>seat(x).wco).forEach(x=>{const w=isWolf(seat(x));L(`比分：${x}号（${w?'狼人':'好人'}）${seat(x).wco==='red'?'吃红卡罚下':'吃两张黄牌罚下'}，${w?'好人':'狼人'} +1`);});const sc=wcScore();L(`比分：好人 ${sc.g} : ${sc.w} 狼人`);}
  L(nd.length?`昨夜死亡：${nd.map(sn).join('、')}`:'平安夜');
  S.night=false;S.d=null;L('—— 天亮 ——');
 });
}
function nextNight(){
 if(!S.d)return toast('请先完成今天的投票放逐');
 commit('',()=>{S.lastExile=S.d.n||0;S.v=null;tmReset();S.day++;S.night=true;S.n=freshNight();S.d=null;S.talk=null;S.lw=null;L('—— 天黑 ——');});
}

/* ---------- 白天流程：每天放逐 1 人 ---------- */
// S.d：今天的结果 {n:放逐座位(0=无人), flip:白痴翻牌, also:[连带殉情], skip:'duel'|'boom' 直接入夜, duel/boom:对应座位, lost:自爆吞掉警徽}；null=尚未投票
// 昨夜死讯：有警长竞选时，选完警长再公布（所有板子）
const lastNight=()=>S.seats.filter(s=>s.dead==='night'&&s.at===`第${S.day}夜`).map(s=>s.n);
const foxOut=()=>{const f=one('fox9');return f&&f.dead==='fox'&&f.at===`第${S.day}夜`?f.n:0;}; // 昨夜死讯让尾巴掉光
function deathNews(){const nd=lastNight(),dn=S.day===1||S.elDay===S.day?'天亮了。':'';return `<div class="dn">${say(nd.length?`“${dn}昨晚，${nd.join('号、')}号玩家出局。${nightWords()?`请 ${lwOrder(nd).join('号、')}号 ${nd.length>1?'依次':''}发表遗言。”`:'”<br>（只有首夜出局和被放逐的玩家有遗言，今晚出局没有遗言）'}`:`“${dn}昨晚是平安夜。”`)}${S.roar&&S.roar.day===S.day&&!S.night?say(S.roar.v?'“熊咆哮了。”':'“熊没有咆哮。”'):''}${foxOut()&&!S.night?say(`“${foxOut()}号玩家随之出局。”<br>（九尾狐九条尾巴掉光）`):''}${mutedToday()?say(`“${mutedToday()}号玩家今天被禁言，发言阶段不能说话，只能用肢体动作表达。”`):''}</div>`;}
// 今天的流程：按顺序列出每一步，自动跳过用不到的；ack 记录法官点过“完成”的步骤
const acked=k=>(S.ack||[]).includes(S.day+k);
function ackStep(k){if(k==='n'||k==='x')tmReset();commit('',()=>{S.ack=[...(S.ack||[]),S.day+k];});}
function dayFlow(){
 const d=S.d,el=electing(),nd=lastNight(),st=[],add=(k,t,done,hint,btn)=>st.push({k,t,done,hint,btn});
 const pendGun=w=>gunners().filter(x=>x.dead&&!noGun(x)&&gunPend(x)&&(w==='n'?x.dead==='night':x.dead!=='night'));
 const bx=S.seats.find(x=>x.badge&&x.dead),hb=w=>bx&&(w==='n'?bx.dead==='night':bx.dead!=='night');
 if(!BD().noSh&&(S.day===1||el||S.elDay===S.day))add('el','竞选警长',!el,'警长竞选：上警、发言、退水、警下投票，选出警长或警徽流失');
 const nw=nightWords();
 add('news',nw?'死讯·遗言':'公布死讯',!el&&acked('n'),nd.length?`公布昨夜死讯（${nd.join('、')}号出局）`+(nw?`，请 ${lwOrder(nd).join('、')}号 ${nd.length>1?'依次':''}发表遗言${lwTime(nd)}`:'，夜间出局没有遗言'):'宣布“昨晚是平安夜”',nw?'遗言说完':'已公布');if(nw&&nd.length)st[st.length-1].lw=nd;
 const gn=pendGun('n');if(gn.length||gunners().some(x=>x.dead==='night'&&x.shot))add('gunN','开枪',!gn.length,`${gn.map(x=>x.n+'号').join('、')} 可以开枪：问清开不开枪，再点号码记录`);
 if(hb('n')||acked('bn'))add('bdgN','警徽',!hb('n'),`警长 ${bx?bx.n:''}号 已出局：先移交或撕毁警徽`);
 add('talk','发言',!!d||!!S.v,'安排发言顺序，依次发言（可用下方发言顺序和计时）');
 const rg=rogueDue();if(rg||(S.rogue&&S.rogue.day===S.day))add('rogue','老流氓',!rg,rg?`发言环节结束：老流氓 ${rg}号 ${S.rogue.why==='中毒'?'毒发':'伤重'}死亡，点下方“老流氓出局”记录`:'老流氓已出局');
 add('vote','放逐',!!d,'请投票：点“放逐”选出今天被放逐的玩家（可先记票）');
 if(d&&d.n&&!d.skip)add('words','遗言',acked('x'),`请 ${d.n}号 发表遗言${lwTime([d.n])}`,'遗言说完');if(d&&d.n&&!d.skip)st[st.length-1].lw=[d.n];
 const gx=pendGun('x');if(gx.length||gunners().some(x=>x.dead&&x.dead!=='night'&&x.shot))add('gunX','开枪',!gx.length,`${gx.map(x=>x.n+'号').join('、')} 可以开枪：问清开不开枪，再点号码记录`);
 if(hb('x'))add('bdgX','警徽',false,`警长 ${bx.n}号 已出局：移交或撕毁警徽`);
 add('night','天黑',false,'今天的流程都完成了，可以天黑');
 return st;}
// 老流氓：中毒（不宣布）或负伤（宣布）后，在指定那天的发言环节结束后死亡
const rogueDue=()=>!S.night&&S.rogue&&S.rogue.day===S.day&&!seat(S.rogue.n).dead?S.rogue.n:0;
function rogueDie(){const n=rogueDue();if(!n)return;commit(`老流氓 ${lab(n)} ${S.rogue.why==='中毒'?'毒发':'伤重'}出局（发言环节结束后）`,()=>{const s=seat(n);s.dead='rogue';s.at=label();});}
// 天黑前还没做完的事
const dayTodo=()=>dayFlow().filter(x=>!x.done&&!['el','talk','vote','night'].includes(x.k));
function askNight(){
 if(!S.d)return toast('请先完成今天的投票放逐');
 const t=dayTodo();if(!t.length)return nextNight();
 sheet(`<h2>${ic('warn')} 还有事没做完</h2>${t.map(x=>res(false,x.hint)).join('')}${note('建议先处理完再天黑，避免流局。')}<div class="pkf"><button class="btn pri" onclick="close_()">回去处理</button><button class="btn" onclick="close_();nextNight()">仍然天黑</button></div>`);}
// 白天按阶段折叠：只展开现在要做的一步，其余收成一行，点一下可打开
let dayView={at:'',k:''},dayAll=false; // dayAll：全部展开（自动测试逐项核对用）
const dayAt=()=>S.id+'|'+S.day+'|'+(dayFlow().find(x=>!x.done)||{}).k;
function dayOpen(k){const at=dayAt();dayView={at,k:dayView.at===at&&dayView.k===k?'-':k};render();}
function daySum(x){const d=S.d,nd=lastNight(),c=chief();
 if(!x.done)return '';
 if(x.k==='el')return S.badgeLost?'警徽流失':c?`${c}号 当选`:'已结束';
 if(x.k==='news')return nd.length?nd.join('、')+'号 出局':'平安夜';
 if(x.k==='vote'&&d)return d.skip?'直接入夜':d.n?`${d.n}号 ${d.flip?'翻牌':'出局'}`:'无人放逐';
 return '已完成';}
// 今天的放逐、自爆、决斗结果和随之出局的人（白天面板、结束画面共用）
function dayTop(){
 const d=S.d,s=d&&d.n?seat(d.n):null;
 let top='';
 if(d){
  top=`<div class="res ${s||d.skip?'bad':'good'}"><span>${d.skip==='duel'?`骑士决斗成功，${snv(d.duel)} 出局，直接入夜`:d.skip==='boom'?`${d.boom?snv(d.boom):'血月使徒'} 自爆${d.take?`，带走 ${snv(d.take)}`:''}，直接入夜`:!s?'今天无人放逐':d.flip?`${snv(d.n)} 翻牌，视为出局`:`${snv(d.n)} 被放逐出局`}</span>${d.skip?'':'<button class="btn" onclick="revokeExile()">更正</button>'}</div>`;
  if(d.skip)top+=note('误操作可在菜单里“撤销上一步”，或点该座位“恢复存活”。');
  if(d.take)top+=note('白狼王和被带走的玩家都没有出局发言。');
  if(d.skip==='boom'&&S.sealed===S.day+1)top+=note('今夜所有神职技能被封印。');
  if(s&&d.flip)top+=note('白痴失去投票权，可继续发言；狼人无需追刀。');
  if(s&&s.role==='bloodmoon'&&!S.seats.some(x=>isWolf(x)&&!x.dead))top+=note('血月使徒作为最后一狼被放逐：可暂活入夜并多刀一人，按局规处理。');
  (d.also||[]).forEach(x=>top+=note(seat(x).dead==='fox'?`九尾狐 ${lab(x)} 九条尾巴掉光，随之出局。`:seat(x).dead==='hid'?`隐狼 ${lab(x)} 随狼队出局。`:`${lab(x)} 被魅惑，一同殉情，不能发动技能。`));
 }
 return top;
}
// 流程条上的两字简称
const SGT={el:'警长',news:'死讯',gunN:'开枪',bdgN:'警徽',talk:'发言',rogue:'流氓',vote:'放逐',words:'遗言',gunX:'开枪',bdgX:'警徽',night:'天黑'};
// 发言台：正在说话的人、倒数、换下一位集中在一起；还没安排发言时只显示原来的一行和计时器
const stage=(n,box)=>n?`<div class="stage">${seat(n).role?`<img class="fc" src="${ip(pic(seat(n).role))}" alt="">`:''}${box}${timerHTML()}</div>`:box+timerHTML();
// 开枪、移交警徽：人物加一句问话，下面直接点号码
const askBox=(n,q,why)=>`<div class="stage ask">${seat(n).role?`<img class="fc" src="${ip(pic(seat(n).role))}" alt="">`:''}<div class="tkn"><b>${lab(n)} ${q}</b><small>${why}</small></div></div>`;
function dayPanel(){
 const d=S.d,s=d&&d.n?seat(d.n):null,kn=one('knight'),bm=one('bloodmoon'),st=dayFlow(),cur=st.find(x=>!x.done)||st[st.length-1];
 const open=dayView.at===dayAt()?dayView.k:cur.k,tk=()=>stage(talkCur(),talkBox());
 const top=dayTop();
 // 开枪：已出局待处理的放进“开枪”阶段，活着的放进“随时可做”
 let guns='',tips='';const any=[];
 gunners().forEach(x=>{
  const w=`${lab(x.n)} ${gunName(x)}`,no=noGun(x),h=x.shot;
  if(no){tips+=note(`${ic('no')} ${w}${no}，不可开枪。`);return;}
  if(!x.dead)return any.push(h&&h.t?['gun',`${x.n}号 已带走 ${h.t}号 · 更正`,`revokeShot(${x.n})`]:['gun',`${x.n}号 开枪`,`pickShot(${x.n})`]);
  const two=h&&h.t&&gunPend(x);if(two)guns+=row('第一爪','带走 '+lab(h.t),'更正',`revokeShot(${x.n})`);
  if((!h||two)&&!dayAll){guns+=askBox(x.n,two?'第二爪带走谁？':nClaw(x)>1?'第一爪带走谁？':'开枪带走谁？',`${gunName(x)}${x.dead==='exile'?'被放逐':x.dead==='night'?'昨夜死亡':'出局'}，可以开枪${x.dead==='night'&&x.ng!==''?'；被毒杀则不可开枪':''} · 点号码就记录`)+dpad(`pickShot(${x.n})`);return;}
  if(two){guns+=row('开枪',`${lab(x.n)} 第二爪：<i>未选</i>`,'开枪',`pickShot(${x.n})`)+dpad(`pickShot(${x.n})`);return;}
  if(!h||!h.t)guns+=note(x.dead!=='night'?`${ic('gun')} ${w} ${x.dead==='exile'?'被放逐':'出局'}，可以开枪。`:x.ng===''?`${ic('gun')} ${w} 昨夜死亡，可以开枪。`:`${w} 昨夜死亡，可以开枪；被毒杀则不可开枪。`);
  guns+=row('开枪',`${lab(x.n)}：${!h?'<i>未选</i>':h.t?'带走 '+shotTs(x):'不开枪'}`,h&&h.t?'更正':'开枪',h&&h.t?`revokeShot(${x.n})`:`pickShot(${x.n})`)+(h||noGun(x)?'':dpad(`pickShot(${x.n})`));
 });
 if(!d){
  if(S.seats.some(x=>!x.dead&&canBoom(x)))any.push(['star','狼人自爆','pickBoom()']);
  if(kn&&!kn.dead&&!S.knightUsed)any.push(['badge','骑士决斗','pickDuel()']);
  if(bm&&!bm.dead)any.push(['moon','血月使徒自爆',`askBoom(${bm.n})`]);
 }
 const ex=S.seats.find(x=>x.badge&&x.dead),bdg=!ex?'':!dayAll?askBox(ex.n,'警徽给谁？','警长已出局 · 点号码就移交')+dpad('passBadge()'):note(ic('badge')+' 警长已出局，请移交或撕毁警徽。')+row('警徽',lab(ex.n),'看头像','passBadge()')+dpad('passBadge()');
 const rg=rogueDue()?row('老流氓',`${rogueDue()}号 ${S.rogue.why}`,'老流氓出局','rogueDie()'):'';
 const curse=cntOf('crow')&&S.cursed&&S.cursed.day===S.day?say(cursedToday()?`“昨晚乌鸦诅咒了 ${cursedToday()}号，放逐投票时他默认多 1 票。”`:'“昨晚乌鸦没有诅咒。”'):'';
 const body={el:()=>electing()?electPanel()+note(`${ic('moon')} 昨夜死讯在警长竞选结束后公布。`)+tk():note(daySum(st.find(x=>x.k==='el'))),
  news:()=>electing()?note('死讯在警长竞选结束后公布。'):deathNews()+(cur.k==='news'&&cur.lw?stage(lwCur()||(lwOk(cur.lw)&&S.lw.i>0?0:lwOrder(cur.lw)[0]),lwBox(cur.lw)):''),gunN:()=>guns,gunX:()=>guns,bdgN:()=>bdg,bdgX:()=>bdg,talk:tk,rogue:()=>rg,
  vote:()=>d?note('今天的放逐已有结果。'):curse+say('“请投票。”<br>（统计票数，选出今天被放逐的玩家）')+row('放逐','<i>未选</i>','选择','pickExile()')+(tallyOn?'':dpad('pickExile()'))+(tallyOn?row('投票明细',voteState('exile'),'记票',"openVote('exile')"):''),
  words:()=>d&&d.n?stage(d.n,`<div class="tkn"><b>${lab(d.n)} 遗言</b></div>`):timerHTML(),night:()=>note('今天的流程都完成了，可以天黑。')};
 const list=st.map(x=>{const o=dayAll||x.k===open,c=x===cur;
  return `<section class="sg ${x.done?'d':c?'c':''} ${o?'o':''}"><button class="sgh" aria-expanded="${o}" onclick="dayOpen('${x.k}')"><i>${x.done?'✓':st.indexOf(x)+1}</i><b data-s="${SGT[x.k]}">${x.t}</b><small>${c?'现在':daySum(x)}</small></button>${o?`<div class="sgb">${c&&x.k!=='night'&&x.k!=='words'&&(dayAll||!/^(gun|bdg)/.test(x.k))&&!(x.k==='talk'&&talkCur())?`<div class="now"><span>${x.hint}</span></div>${tipHTML(DTIP[x.k])}`:''}${body[x.k]()}</div>`:''}</section>`;}).join('');
 if(S.board==='xiyou'){const g=one('guanyin'),b=XY().bound;if(g&&!g.dead&&b&&!seat(b).dead)tips+=note(`法官宣布：关阴嬷收服了 ${lab(b)}，他的投票自动跟关阴嬷。`);}
 if(S.board==='worldcup'){const sc=wcScore();tips+=note(`${ic('cup')} 比分：好人 ${sc.g} : ${sc.w} 狼人（先得 5 分获胜）。白天放逐出局的是狼人，好人 +1；是好人，狼人 +1。`)+wcWhyHtml();}
 if(BD().open)tips+=note('本板明牌：出局时翻开身份牌，公开身份。');
 if(S.badgeLost)tips+=note(ic('badge')+' 警徽已流失，本局没有警长。');
 // 底部主按钮：跟着当前阶段走
 const g1=gunners().find(x=>x.dead&&!noGun(x)&&gunPend(x)),vt=open==='vote';
 const nx=cur.k==='words'?{gunX:'，去开枪',bdgX:'，处理警徽'}[(st.filter(x=>!x.done)[1]||{}).k]||'':''; // 遗言之后还有开枪、警徽要处理：按钮写明，不放“天黑了”
 const ask=dayAll||open!==cur.k?'':{gunN:'带走谁',gunX:'带走谁',bdgN:'警徽给谁',bdgX:'警徽给谁'}[cur.k]||'';
 const main={el:dayAll?['选出警长 →','pickSheriff()']:elMain(),news:[(cur.btn||'已公布')+' →',"ackStep('n')"],words:[`遗言说完${nx} →`,"ackStep('x')"],gunN:['记录开枪 →',g1?`pickShot(${g1.n})`:''],gunX:['记录开枪 →',g1?`pickShot(${g1.n})`:''],
  bdgN:['处理警徽 →','passBadge()'],bdgX:['处理警徽 →','passBadge()'],rogue:['老流氓出局 →','rogueDie()'],talk:vt?null:['发言结束，去投票 →',"dayOpen('vote')"],night:['天黑了 →','askNight']}[cur.k]||(tallyOn?['记票 →',"openVote('exile')"]:['选放逐的玩家 →','pickExile()']);
 const pend=!dayAll&&/^(gun|bdg)/.test(cur.k); // 开枪、警徽没处理完不放“天黑了”，主按钮也不会被挤成几行
 const sec=cur.k==='night'||nx||pend?null:d?['天黑了 →','adv(askNight)']:cur.k==='vote'||vt?['直接选放逐','pickExile()']:null;
 const back=cur.k==='talk'&&vt?"dayOpen('talk')":sameUndo()?'goBack()':'';
 wfHTML=`<div class="wf"><button class="btn bk" ${back?'':'disabled'} aria-label="上一步" title="点错了，返回上一步" onclick="adv(()=>{${back}})">←${sec||nx||pend?'':' 上一步'}</button>${sec?`<button class="btn" onclick="${sec[1]}">${sec[0]}</button>`:''}${ask?`<button class="btn pri why" style="flex:2" disabled>先选：${ask}</button>`:`<button class="btn pri" style="flex:2" onclick="adv(${main[1]==='askNight'?'askNight':`()=>{${main[1].replace(/"/g,"'")}}`})">${main[0]}</button>`}</div>`;
 return `<div class="wiz dayw"><div class="wh"><span class="lbl"><small>白天${skyIc(0)}</small><b>${label()}</b></span></div>${top}
  <div class="sgs ${dayAll?'':'strip'} ${st.length>6?'many':''}" style="--n:${st.length}">${list}</div>${any.length?`<div class="any"><small>随时可做</small>${any.map(([i,t,f])=>`<button class="btn" onclick="${f}">${ic(i)} ${t}</button>`).join('')}</div>`:''}${tips}</div>`;
}
// 狼美人白天出局：带走被魅惑者（决斗除外）
function follow(x){
 const t=seat(x).role==='beauty'&&S.charmed?seat(S.charmed):seat(x).role==='guanyin'&&S.board==='xiyou'&&XY().bound?seat(XY().bound):null;
 if(!t||t.dead||t.role==='rogue')return [...hidGone(),...foxGone()]; // 老流氓不受魅惑影响
 t.dead='love';t.at=label();L(`${sn(t.n)} 殉情出局`);return [t.n,...hidGone(),...foxGone()];
}
// 驯熊师隐狼板：狼人全部出局时隐狼随之出局
const packLeft=()=>S.seats.some(x=>!x.dead&&(!x.role||isWolf(x)&&x.role!=='hidwolf'));
function hidDue(){const h=S.board==='tamer'&&one('hidwolf');return h&&!h.dead&&!packLeft()?h:null;}
function hidGone(){const h=hidDue();if(!h)return [];
 h.dead='hid';h.at=label();L(`${sn(h.n)} 狼人已全部出局，隐狼随之出局`);return [h.n];}
// 九尾狐：神（不含自己）出局掉两条尾巴，民出局掉一条
const foxTails=()=>{const f=one('fox9');return 9-S.seats.reduce((a,x)=>a+(x.dead&&x!==f&&x.role&&!isWolf(x)?(R[x.role].c==='god'?2:1):0),0);};
function foxDue(){const f=one('fox9');return f&&!f.dead&&foxTails()<=0?f:null;}
function foxGone(){const f=foxDue();if(!f)return [];f.dead='fox';f.at=label();L(`${sn(f.n)} 九条尾巴全部掉光，九尾狐出局`);return [f.n];}
// 每次操作后统一核对：自爆、老流氓出局等也会触发；更正后条件不成立了就恢复
function autoOut(){
 const h=one('hidwolf'),f=one('fox9');
 if(h&&h.dead==='hid'&&packLeft())revive(h);
 if(f&&f.dead==='fox'&&foxTails()>0)revive(f);
 hidGone();foxGone();}
// 驯熊师身边：左右各最近的一位存活玩家
const nearBy=x=>{const o=[],N=NS();for(const d of [-1,1]){let y=x;for(let i=0;i<N-1;i++){y=(y-1+d+N)%N+1;if(y!==x&&!seat(y).dead){o.push(y);break;}}}return [...new Set(o)];};
const roarNow=()=>{const t=one('tamer');return !!t&&!t.dead&&nearBy(t.n).some(x=>isWolf(seat(x))&&seat(x).role!=='hidwolf');};
function pickExile(){
 // 记过票（还没按记票结果确认）时，在选人窗口标出票数
 const t=S.v&&S.v.kind==='exile'?tally():null,by={};if(t)t.t.forEach(x=>by[x.n]={k:x.k,top:t.top.includes(x.n)});
 seatPicker('今天放逐谁？',{mk:n=>by[n],hd:t&&t.t.length?`刚才记的票：${t.t.slice(0,3).map(x=>`<b>${x.n}号 ${x.k}票</b>（${x.who.join('、')}）`).join('，')}${t.t.length>3?' 等':''}${t.top.length>1?'。票数相同，按规则应 PK':''}`:cdBtn(),ok:s=>!s.dead&&!s.flip,none:{label:'无人放逐',value:0},done:n=>doExile(n)});}
function doExile(n){
 close_();
 if(S.night)return toast('夜间不能放逐');
 if(S.d)return toast('今天已完成放逐，需先更正');
 commit('',()=>exile_(n));lwAuto();
}
function exile_(n){
 const s=n?seat(n):null,flip=!!(s&&s.role==='idiot'&&!s.flip);
 L(!s?'今天无人放逐':`投票放逐：${sn(n)}${flip?' → 翻牌，视为出局':''}`);
 S.d={n,flip};S.v=null;
 if(s){s.dead='exile';s.at=label();s.flip=s.flip||flip;S.d.also=follow(n);} // 白痴翻牌同样视为出局，狼人无需追刀
 if(s&&S.board==='worldcup'){const w=isWolf(s),sc=wcScore();L(`比分：${n}号（${w?'狼人':'好人'}）被放逐，${w?'好人':'狼人'} +1 → 好人 ${sc.g} : ${sc.w} 狼人`);}
}
function revokeExile(){
 const d=S.d;if(!d)return;
 commit(d.n?`更正：取消 ${d.n}号 的放逐`:'更正：取消“无人放逐”',()=>{
  if(d.n)[d.n,...(d.also||[])].forEach(x=>revive(seat(x)));
  S.d=null;
 });
}
function pickDuel(){const k=one('knight');seatPicker('骑士与谁决斗？',{ok:s=>alive(s)&&s.n!==k.n,done:n=>commit('',()=>{
 S.knightUsed=true;const t=seat(n);
 if(isWolf(t)){t.dead='duel';t.at=label();S.d={n:0,skip:'duel',duel:n};S.v=null;L(`骑士决斗：${sn(n)} 是狼人，出局，直接入夜`);}
 else{k.dead='duel';k.at=label();L(`骑士决斗：${sn(n)} 是好人，骑士 ${lab(k.n)} 出局`);}
})});}

/* ---------- 警长竞选 ---------- */
// 第 1 天竞选；竞选中自爆且延期时，第 2 天再选
const electing=()=>!BD().noSh&&!S.night&&!S.badgeDone&&!S.badgeLost&&(S.day===1||(S.day===2&&S.elLater));
// 竞选在公布死讯之前，昨夜死亡的玩家仍可参加
const present=s=>!s.dead||(s.dead==='night'&&s.at===`第${S.day}夜`);
const runners=()=>S.seats.filter(s=>present(s)&&S.police.includes(s.n)&&!S.out.includes(s.n)).map(s=>s.n);
const nums=a=>a.length?a.join('、')+'号':'<i>未录入</i>';
// 警长竞选分步：上警 → 退水 → 投票 → 警长，一次只显示一项（自动测试全部展开时照旧全列）
const elKeys=()=>['pol','out',...(tallyOn?['vote']:[]),'win'],EL_T={pol:'上警',out:'退水',vote:'投票',win:'警长'};
const elCur=()=>{const k=S.elS&&S.elS.d===S.day?S.elS.k:'pol';return elKeys().includes(k)?k:'win';};
function elGo(k){S.elS={d:S.day,k};save();render();}
function elMain(){const k=elCur();if(S.d)return ['选出警长 →','pickSheriff()']; // 当天已有结果（如自爆）：不能再记票
 if(k==='pol')return S.police.length?['下一项：退水 →',"elGo('out')"]:['没人上警，选警长 →',"elGo('win')"];
 if(k==='out')return tallyOn&&runners().length>1?['下一项：投票 →',"elGo('vote')"]:['下一项：警长 →',"elGo('win')"];
 return k==='vote'&&runners().length?['记警长投票 →',"openVote('sheriff')"]:['选出警长 →','pickSheriff()'];}
function electPanel(){
 const B={pol:()=>row('上警',nums(S.police),'看头像','pickPolice()')+dpad('pickPolice()')+polRow(),
  out:()=>row('退水',S.out.length?nums(S.out):'无','看头像','pickOut()',!S.police.length)+(S.police.length&&!S.d?dpad('pickOut()'):''),
  vote:()=>row('警长投票',voteState('sheriff'),'记票',"openVote('sheriff')",!runners().length||!!S.d),
  win:()=>row('警长','<i>未选</i>','选择','pickSheriff()')+(S.police.length&&!S.d?dpad('pickSheriff()'):'')},ks=elKeys(),c=elCur(),ci=ks.indexOf(c);
 const head=say('“警长竞选，要竞选警长的玩家请举手。”<br>（先记录上警号码，再发言、退水、警下投票；选出警长后再公布死讯）');
 if(dayAll)return head+ks.map(k=>B[k]()).join('');
 const v={pol:S.police.length?S.police.length+' 人':'',out:S.out.length?S.out.length+' 人':'',vote:'',win:''};
 return (c==='pol'?head:'')+`<div class="els" role="group" aria-label="警长竞选进度">${ks.map((k,i)=>`<button class="btn ${i===ci?'on':i<ci?'dn':''}" ${i===ci?'aria-current="step"':''} onclick="elGo('${k}')"><b>${i<ci?'✓ ':i+1+' '}${EL_T[k]}</b><small>${v[k]}</small></button>`).join('')}</div>`+B[c]();
}
const polRow=()=>{const t=S.talk&&S.talk.k==='police'&&S.talk.day===S.day?S.talk:null;return runners().length?row('首个发言',t?`${t.st}号起 · ${t.dir>0?'顺序 →':'← 逆序'}`:'<i>未抽</i>',t?'重抽':'随机','polRedraw()'):'';};
function pickSheriff(){seatPicker('谁当选警长？',{ok:s=>S.police.length?runners().includes(s.n):present(s),none:{label:'警徽流失',value:0},done:n=>commit('',()=>sheriff_(n))});}
function sheriff_(n){
 L(`警长竞选：上警 ${S.police.length?S.police.join('、')+'号':'—'}${S.out.length?`，退水 ${S.out.join('、')}号`:''} → ${n?lab(n)+' 当选警长':'警徽流失'}`);
 S.seats.forEach(s=>s.badge=s.n===n);S.v=null;if(S.elLater)S.elDay=S.day;S.elLater=false;S.talk=null; // 选完警长重新安排发言
 if(n)S.badgeDone=true;else S.badgeLost=true;
}
// 警长出局：移交或撕毁
function passBadge(){
 const o=S.seats.find(s=>s.badge);if(!o)return;
 seatPicker(`${lab(o.n)} 的警徽交给谁？`,{ok:s=>alive(s)&&s.n!==o.n,none:{label:'撕毁警徽',value:0},done:n=>commit(n?`警徽移交：${lab(o.n)} → ${lab(n)}`:`${lab(o.n)} 撕毁警徽`,()=>{o.badge=false;if(n)seat(n).badge=true;else S.badgeLost=true;})});
}

/* ---------- 记票（可选） ---------- */
const VN={exile:'放逐投票',sheriff:'警长投票'};
const voteState=k=>S.v&&S.v.kind===k?`${S.v.round>1?'PK ':''}已记 ${tally().cast}/${voters().length} 票`:'<i>未记录</i>';
const cands=()=>S.v.c?S.v.c.filter(n=>S.v.kind==='sheriff'?present(seat(n)):!seat(n).dead):S.v.kind==='sheriff'?runners():S.seats.filter(s=>!s.dead).map(s=>s.n);
// 放逐：存活玩家投票，PK 台上的人不投；警长：警下投票
function voters(){
 if(S.v.kind==='sheriff')return S.seats.filter(s=>present(s)&&!S.police.includes(s.n)).map(s=>s.n);
 const a=S.seats.filter(s=>!s.dead).map(s=>s.n),b=S.v.c?a.filter(n=>!S.v.c.includes(n)):a;
 return b.length?b:a;
}
// 警长放逐投票算 1.5 票
const weight=n=>S.v.kind!=='exile'?1:(seat(n).badge?1.5:1)+(S.board==='xiyou'&&XY().tang===n?.5:0); // 放逐时唐僧多 0.5 票（本人不知道）；警长投票人人 1 票
// 关阴嬷收服的玩家：投票自动跟关阴嬷
const boundTo=n=>{if(S.board!=='xiyou')return 0;const g=one('guanyin'),b=XY().bound;return g&&b===n&&!g.dead&&!seat(b).dead&&g.n!==n?g.n:0;};
const voteOf=n=>boundTo(n)?S.v.m[boundTo(n)]:S.v.m[n];
function tally(){
 const c=cands(),vs=voters(),by={};let cast=0;
 vs.forEach(n=>{const t=voteOf(n);if(c.includes(t)){cast++;(by[t]=by[t]||[]).push(n);}});
 const cu=S.v.kind==='exile'&&cursedToday();if(cu&&c.includes(cu))by[cu]=by[cu]||[];
 const t=c.filter(n=>by[n]).map(n=>({n,who:n===cu?[...by[n],'乌鸦诅咒']:by[n],k:by[n].reduce((a,x)=>a+weight(x),0)+(n===cu?1:0)})).sort((a,b)=>b.k-a.k||a.n-b.n);
 return {t,cast,top:t.filter(x=>x.k===t[0].k).map(x=>x.n),none:vs.filter(n=>!c.includes(voteOf(n)))};
}
// 投票倒数：整屏大字加朗读“三、二、一、出手”，全场同时举手，少跟票。只在法官点了才念，不含号码
let cdT=0;const cdBtn=()=>`<button class="btn cdb" onclick="cdGo()">${ic('vol')} 三、二、一，出手<small>大家同时举手，再开始记票</small></button>`;
function cdGo(){clearTimeout(cdT);let e=$('#cd');if(!e){e=document.createElement('div');e.id='cd';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','投票倒数');document.body.appendChild(e);}
 const pk=S.v&&S.v.c?`只能投 ${S.v.c.join('、')}号`:'',say=t=>{if(zhVoice()){sp.key='cd';sp.text=t;sp.pos=0;spPlay(t,0);}};
 const go=i=>{const t=['三','二','一','出手'][i],end=i===3;
  e.innerHTML=`<p>${end?'举手不要动，等法官记票':'准备投票，先别举手'}</p><b class="${end?'end':''}" aria-live="assertive">${end?'出手':3-i}</b><p>${pk}</p><div><button class="btn" onclick="${end?'cdGo()':'cdOff()'}">${end?'再数一次':'取消'}</button>${end?'<button class="btn pri" onclick="cdOff()">开始记票</button>':''}</div>`;
  e.querySelector('.btn:last-child').focus({preventScroll:true});say(t);if(end)tmBuzz(1);else cdT=setTimeout(()=>go(i+1),1000);};go(0);}
function cdOff(){clearTimeout(cdT);const e=$('#cd');if(!e)return;e.remove();if(TTS&&sp.key==='cd')spStop();}
document.addEventListener('keydown',e=>{if(e.key==='Escape')cdOff();});
function openVote(kind){
 if(S.d||kind!=='exile'&&!electing())return;
 if(!S.v||S.v.kind!==kind)S.v={kind,round:1,c:null,m:{}};
 window._vc=0;save();drawVote();
}
function voteResult(){
 const r=tally(),ex=S.v.kind==='exile',fail=ex?'无人放逐':'警徽流失';
 if(!r.t.length)return {n:0,t:'无人投票：'+fail};
 if(r.top.length===1)return {n:r.top[0],t:(ex?'放逐 ':'当选 ')+lab(r.top[0])};
 return S.v.round===1?{pk:r.top,t:`平票 PK：${r.top.join('、')}号`}:{n:0,t:'再次平票：'+fail};
}
function drawVote(keep){
 const r=tally(),c=cands(),vs=voters(),of=n=>r.t.find(x=>x.n===n),res=voteResult();
 if(!c.includes(window._vc))window._vc=0;
 // 号码固定在自己的位置：不能选的留灰色占位；PK 时候选人少，只列候选人
 const slot=(a,f)=>a.length<S.seats.length/2?a.map(f).join(''):S.seats.map(s=>a.includes(s.n)?f(s.n):`<i class="gp">${s.n}</i>`).join('');
 // 每个被投的人一种颜色，按第一次得票的先后定下来，票数变了颜色也不变
 const cl=voteCl();const q=n=>of(n)?' q'+cl[n]:'';
 const mx=Math.max(1,...r.t.map(x=>x.k)),bars=r.t.length?`<div class="vbs">${[...r.t].sort((x,y)=>y.k-x.k).slice(0,3).map(x=>`<div class="vb ${x.k===mx?'top':''} q${cl[x.n]||0}"><span>${lab(x.n)}</span><i><i style="width:${x.k/mx*100}%"></i></i><em>${x.k} 票</em></div>`).join('')}</div>`:'';
 sheet(`<h2>${ic('vote')} ${VN[S.v.kind]}${S.v.round>1?' · PK':''}</h2>${note('先点被投的玩家，再点投给他的人；不点算弃票。'+(S.v.kind==='exile'&&S.seats.some(s=>s.badge&&!s.dead)?'警长 '+ic('badge')+' 算 1.5 票。':''))}${r.cast?'':cdBtn()}${bars}
  <div class="lbl vl"><strong>谁被投？</strong>${window._vc?`正在记：投给 ${window._vc}号`:'先点一位'}</div><div class="pk vc">${slot(c,n=>`<button class="${n===window._vc?'cur':''} ${of(n)?'hv':''}${q(n)}" onclick="voteFor(${n})"><b>${n}</b><small>${S.names[n-1]||''}</small><small class="vk">${of(n)?of(n).k+' 票':'0'}</small></button>`)}</div>
  <div class="lbl vl"><strong>谁投他？</strong>已投 ${vs.filter(n=>c.includes(voteOf(n))).length} / ${vs.length}，其余算弃票</div><div class="pk vv">${slot(vs,n=>{const t=voteOf(n),o=c.includes(t);return `<button class="${o&&t===window._vc?'cur':''} ${o?'hv'+q(t):''}" onclick="voteBy(${n})"><b>${n}${seat(n).badge?''+ic('badge')+'':''}</b><small>${S.names[n-1]||''}</small><small class="vk">${o?'→ '+t+'号':'弃票'}</small></button>`;})}</div>
  <div class="pkf vf"><button class="btn" onclick="voteClear()">清空</button><button class="btn pri" style="flex:2" onclick="adv(voteOk)">${res.t}${res.n&&of(res.n)?`（${of(res.n).k} 票）`:''}</button></div>`,keep);
}
function voteCl(){const cl={...S.v.cl};tally().t.forEach(x=>{if(!cl[x.n])cl[x.n]=Object.keys(cl).length%6+1;});return cl;}
function voteFor(n){window._vc=n;drawVote(true);}
function voteBy(n){
 if(boundTo(n))return toast('被关阴嬷收服：自动跟关阴嬷投票');
 if(!window._vc)return toast('先点被投的玩家');
 if(S.v.m[n]===window._vc)delete S.v.m[n];else S.v.m[n]=window._vc;
 S.v.cl=voteCl();save();render();drawVote(true);
}
function voteClear(){S.v.m={};S.v.cl={};save();render();drawVote(true);}
function voteOk(){
 const v=S.v,r=tally(),res=voteResult(),
  line=`${VN[v.kind]}${v.round>1?'（PK）':''}：${r.t.map(x=>`${x.n}号 ${x.k}票（${x.who.map(n=>n+(v.kind==='exile'&&seat(n)&&seat(n).badge?'🎖':'')).join('、')}）`).join('｜')||'无人投票'}${r.none.length&&r.t.length?`｜弃票 ${r.none.join('、')}号`:''}`;
 close_();
 if(res.pk)return commit('',()=>{L(line);L(`平票 PK：${res.pk.join('、')}号`);S.v={kind:v.kind,round:2,c:res.pk,m:{}};}),openVote(v.kind);
 commit('',()=>{L(line);v.kind==='exile'?exile_(res.n):sheriff_(res.n);});if(v.kind==='exile')lwAuto();
}

/* ---------- 狼人自爆 ---------- */
const NOBOOM=['beauty','gargoyle','mechwolf','erlang','tianbing','ghost','bigwolf','hidwolf'],canBoom=s=>isWolf(s)&&s.n!==S.conv&&!NOBOOM.includes(s.role); // 狼美人、石像鬼、机械狼、恶灵骑士不能自爆
function pickBoom(){seatPicker('哪位狼人自爆？',{ok:s=>alive(s)&&canBoom(s),done:askBoom});}
// 警长还没选出的竞选日，问清是否在竞选中自爆
// tk：白狼王带走的玩家（0＝不带人）
function askBoom(n,tk){
 if(S.d)return toast('今天已有结果，需先更正');
 if(seat(n).shot&&seat(n).shot.t)return toast('该玩家已开枪，需先更正开枪'); // 开过枪的玩家不能再自爆
 if(seat(n).role==='whitewolf'&&tk===undefined)return seatPicker(`白狼王 ${lab(n)} 自爆，带走谁？`,{ok:s=>alive(s)&&s.n!==n,none:{label:'不带人，按普通狼人自爆',value:0},done:t=>askBoom(n,t)});
 tk=tk||0;if(!electing())return boom(n,'',tk);
 const no=BD().boomLost?'本板单狼自爆警徽流失':S.day>1?'已延过一次':'';
 sheet(`<h2>${ic('star')} ${lab(n)} 自爆</h2>${note(`${tk?`带走 ${lab(tk)}。`:''}现在是警长竞选阶段，自爆后直接入夜。警徽怎么处理？`)}<div class="opts bmo">
  <button class="btn pri" onclick="boom(${n},'lost',${tk})">警徽流失<small>本局没有警长</small></button><button class="btn ${no?'':'pri'}" ${no?'disabled':''} onclick="boom(${n},'later',${tk})">竞选延到明天<small>${no||'明天再选警长'}</small></button></div>
  <p class="note wnl"><button class="lnk" onclick="boom(${n},'',${tk})">不是竞选阶段，按普通自爆处理</button></p>`);
}
function boom(n,badge,tk){close_();const s=seat(n);commit('',()=>{
 s.dead='boom';s.at=label();S.d={n:0,skip:'boom',boom:n,lost:badge==='lost',later:badge==='later'};S.v=null;
 L(`狼人自爆：${sn(n)}，直接入夜`);
 if(tk){const t=seat(tk);t.dead='ww';t.at=label();S.d.take=tk;L(`白狼王带走：${sn(tk)}`);S.d.also=follow(tk);}
 if(s.role==='bloodmoon'){S.sealed=S.day+1;L('血月使徒自爆，今夜神职技能被封印');}
 if(badge==='lost'){S.badgeLost=true;L('警长竞选中自爆：警徽流失');}
 if(badge==='later'){S.elLater=true;L('警长竞选中自爆：竞选延到明天');}
});}

/* ---------- 开枪 ---------- */
// 座位的 shot：{t:带走的座位(0=不开枪), d:开枪时已出局, day:哪一天}
const shooters=t=>gunners().filter(s=>!noGun(s)&&(!(s.shot&&s.shot.t)||gunPend(s))&&s.n!==t);
function pickShot(x){
 const s=seat(x);if(noGun(s))return toast(noGun(s)+'，不可开枪');
 seatPicker(`${lab(x)} ${s.shot&&s.shot.t&&gunPend(s)?'第二爪':nClaw(s)>1?'第一爪':'开枪'}带走谁？`,{ok:v=>alive(v)&&v.n!==x&&!(S.board==='avengers'&&v.n===S.av.shield),none:s.dead?{label:'不开枪',value:0}:null,done:t=>shoot(x,t)});
}
function shoot(x,t){close_();const s=seat(x);commit('',()=>{
 const two=s.shot&&s.shot.t&&gunPend(s),h={t,d:!!s.dead,day:gunDay()};
 if(two)s.shot2=h;else{unshoot(s);s.shot=h;}
 if(!t)return L(`${gunName(s)} ${lab(x)} ${two?'第二爪不用':'不开枪'}`);
 const v=seat(t);if(luckyGun(s))S.lucky.used=true;
 if(v.role==='rogue'&&S.rogue&&S.rogue.why==='中毒'&&S.rogue.n===t&&S.rogue.day>=gunDay())return L(`${gunName(s)} ${lab(x)} 开枪击中老流氓 ${lab(t)}：法官宣布负伤（他已中毒，仍在今天发言环节结束后死亡）`);
 if(v.role==='rogue')return S.rogue={n:t,day:gunDay()+1,why:'负伤'},L(`${gunName(s)} ${lab(x)} 开枪击中老流氓 ${lab(t)}：进入负伤状态（法官宣布），第 ${gunDay()+1} 天发言环节结束后死亡`);
 if(v.role==='ghost'&&s.dead==='night')return L(`${gunName(s)} ${lab(x)} 开枪击中恶灵骑士 ${lab(t)}：夜里死亡的枪对恶灵骑士无效`);
 v.dead='shot';v.at=`第${gunDay()}天`;
 L(`${gunName(s)} ${lab(x)} 开枪带走 ${sn(t)}`);follow(t);
});}
// 从被带走的座位录入：自动对应开枪的人，多人可开枪时再问
function shotAt(t){
 const g=shooters(t);if(!g.length)return;
 if(g.length===1)return shoot(g[0].n,t);
 sheet(`<h2>${ic('gun')} 谁带走 ${lab(t)}？</h2><div class="opts">${g.map(s=>`<button class="btn" onclick="shoot(${s.n},${t})">${lab(s.n)} ${gunName(s)}</button>`).join('')}</div>`);
}
function revokeShot(x){const s=seat(x);commit(`更正：取消 ${lab(x)} 的开枪`,()=>unshoot(s,true));}
// last：只撤销最近一次（觉醒狼王的第二爪）
function unshoot(s,last){
 if(s.shot2){const h=s.shot2;delete s.shot2;if(h.t&&seat(h.t).dead==='shot')revive(seat(h.t));if(last&&h.t)return;}
 const h=s.shot;delete s.shot;if(!h)return;
 if(luckyGun(s)&&h.t)S.lucky.used=false;
 if(h.t&&seat(h.t).dead==='shot')revive(seat(h.t));
 if(S.rogue&&S.rogue.why==='负伤'&&S.rogue.n===h.t)S.rogue=null;
}
const shotAll=x=>[x.shot,x.shot2].filter(h=>h&&h.t).map(h=>h.t);
// 恢复存活：连同死后开的枪、带走自己的那一枪一起撤销
function revive(s){
 if(s.shot&&s.shot.d)unshoot(s);
 s.dead=null;s.at='';s.flip=false;delete s.ng;delete s.wco;
 const by=S.seats.find(x=>shotAll(x).includes(s.n));if(by){if(luckyGun(by))S.lucky.used=false;if(by.shot2&&by.shot2.t===s.n)delete by.shot2;else if(by.shot2&&by.shot2.t){by.shot=by.shot2;delete by.shot2;}else{delete by.shot;delete by.shot2;}}
}

/* ---------- 渲染 ---------- */
function autoVillagers(){
 const f=FILL();if(ROLES.some(r=>r.k!==f&&left(r.k)>0))return;
 S.seats.forEach(s=>{if(!s.role)s.role=f;});
}
// 更正身份后，同步跨夜记录
function sync(){
 if(S.board==='xiyou'&&S.day===1&&S.night)XY().tang=findTang(); // 开局时确定，之后不变
 const h=one('hybrid');if(h&&S.model===h.n)S.model=null;
 if(S.mech&&seat(S.mech.n).role)S.mech.role=seat(S.mech.n).role;
}
// 改选身份后，清掉因此变得不合规则的夜间录入
const ACT={awolfking:['claw'],zixia:['zx'],guanyin:['gyS','gyB'],seer:['check'],medium:['check'],witch:['anti','poison'],guard:['guard'],dreamer:['dream'],magician:['swap'],merchant:['trade'],wonder:['trade'],beauty:['charm'],demon:['dcheck'],gargoyle:['gcheck'],adreamer:['dream','dkill'],agargoyle:['conv'],
 witchhunter:['hunt'],diviner:['mark'],bigwolf:['bkill'],crow:['crowC'],silencer:['mute'],stalker:['stab'],butterfly:['hug'],younger:['bknife'],mechwolf:['learn','mcheck','mpoison','mguard','mknife'],nightmare:['fear'],dancer:['dance'],mask:['mkQ','mkM']};
// 录入顺序：先点目标、后录或改身份，目标可能变得不合规则（点到自己、自刀狼美人等）。一律按 TG 的范围复查，作废并提醒重录
const LIST_OWN=[['sac','thor'],['odin','thor'],['stS','strange'],['vc','var']];
const voidName=f=>f==='sac'?'阿拉斯加献祭':f==='odin'?'奥丁神力':f==='stS'?'观星':f==='vc'?'VAR':(t=>(typeof t==='function'?t():t).replace(/？.*$/,''))(TG[f][0]);
function recheck(n,F){
 const v={...(n.voidT||{})},add=(f,x)=>{n[f]=f==='knife'?null:F[f];v[f]=x;fresh_.push(f);},fresh_=[];
 for(const f in TG)if(n[f]>0&&!seat(n[f]).dead){let k=false;try{k=TG[f][1](seat(n[f]));}catch(e){}if(!k)add(f,n[f]);}
 for(const [f,k] of LIST_OWN)if(Array.isArray(n[f])&&one(k)&&n[f].includes(one(k).n))add(f,one(k).n);
 if(n.trade&&one(MK())&&n.trade.n===one(MK()).n){n.trade=null;}
 for(const f in v)if(!fresh_.includes(f)&&JSON.stringify(n[f]===undefined?null:n[f])!==JSON.stringify(f==='knife'||F[f]===undefined?null:F[f]))delete v[f]; // 已重录
 if(Object.keys(v).length)n.voidT=v;else delete n.voidT;
 if(fresh_.length)setTimeout(()=>toast(`${fresh_.map(f=>`“${voidName(f)}”`+` ${v[f]}号`).join('、')} 不合规则，已作废，请重录`),0);}
const voidNote=()=>{const v=S.n.voidT;return v?note(`${ic('warn')} <b>需要重录</b>：${Object.keys(v).map(f=>`${voidName(f)}（原 ${v[f]}号）`).join('、')}。改了身份后，原来点的目标不合规则，已作废；请点“上一步”回去重选，不重录按没有使用（狼刀按空刀）结算。`):'';};
function enforce(){
 if(!S.night)return;
 const n=S.n,w=one('witch'),F=freshNight();
 if(BD().noK1&&S.day===1)n.knife=0; // 首夜无狼刀
 for(const k in ACT)if(cntOf(k)&&blocked(k))ACT[k].forEach(f=>{n[f]=F[f];if(n.voidT)delete n.voidT[f];});
 // 目标已被标记出局的录入作废（刀口按空刀）
 for(const f of Object.keys(TG))if(f!=='wkC'&&n[f]>0&&seat(n[f]).dead)n[f]=f==='knife'?0:F[f]; // 镇魔圈中心可以是死者（占位）
 if(n.swap&&n.swap.some(x=>seat(x).dead))n.swap=F.swap;
 if((n.dance||[]).some(x=>seat(x).dead||S.danced.includes(x)))n.dance=[];
 if(n.mkQ&&one('mask')&&n.mkQ===one('mask').n)n.mkQ=null;
 if(n.trade&&(seat(n.trade.n).dead||one(MK())&&n.trade.n===one(MK()).n))n.trade=null; // 幸运儿后来录成商人自己：交易先作废，下一行才会清掉幸运儿的录入
 if(cntOf('wonder')){const u=luOk();for(const [k,f] of [['check','lcheck'],['poison','lpoison'],['guard','lguard']])if(!u||u.skill!==k){n[f]=null;if(n.voidT)delete n.voidT[f];}} // 没有幸运儿或换了技能：清掉多余录入
 recheck(n,F);
 if(packFeared())n.knife=0;
 if(!cntOf('awolfking')||S.claws.length>1)n.claw=null;
 if(S.hugUsed)n.hug=null;
 if(S.markUsed)n.mark=null;if(S.bigUsed)n.bkill=null;
 if(n.anti&&n.yc>0&&cntOf('referee'))n.yc=0; // 裁判：哨子和黄牌每晚二选一
 if(n.conv&&(isWolf(seat(n.conv))||!adj(n.conv).some(x=>isWolf(seat(x)))))n.conv=null;
 if(n.dkill&&(!n.dream||S.day===1))n.dkill=false;
 if(n.anti&&(!(n.knife>0)||n.poison||(w&&w.n===n.knife&&!(BD().self1&&S.day===1))))n.anti=false; // 自定义板子可设女巫首夜自救
 if(S.board==='xiyou')xyEnforce();
 if(S.board==='worldcup')wcEnforce();
 if(S.board==='avengers')avEnforce();
}
// 南马狼人杀（面杀）：新山，周六周日开局；微信联系（点一下复制微信号）
const CLUB={name:'南马狼人杀',tag:'面杀',sub:'新山 · 周六周日开局',wx:[['开局找 天天','t1234t977'],['App 订制找 阿杰','gget93']]};
const clubHTML=()=>`<section class="club"><div class="ct"><b>${CLUB.name}<i>${CLUB.tag}</i></b><span>${CLUB.sub}</span></div><button class="btn ivo" onclick="openInvite()">${ic('pic')} 开局通告图</button><div class="cw">${CLUB.wx.map(([n,w])=>`<button class="wxr" title="点一下复制微信号" aria-label="${n}，复制微信号 ${w}" onclick="copyWx('${w}')"><i class="wxi">${ic('wx')}</i><span class="wxt"><small>${n}</small><b>${w}</b></span><em>${ic('copy')} 复制</em></button>`).join('')}</div></section>`;
// 桌游规则辅助：每个是单独的页面，在 app/<k>/。新加的只要在这里加一行，就会出现在“更多桌游”里
// k 目录，n 名字，s 说明，c 横幅样式（index.html 的 .kk.xx，不写用默认底色），home:1 首页也放横幅
const GAMES=[
 {k:'kraken',n:'险恶疑航',s:'Feed the Kraken 规则助手 · 5–\u206011\u00a0人',c:'fk',home:1},
 {k:'dice',n:'Dice Throne',s:'英雄资料速查',c:'dt',home:1},
 {k:'cluedo',n:'妙探寻凶',s:'Cluedo 流程图 · 3–\u20606\u00a0人',c:'cl'},
 {k:'fliptoons',n:'翻转星途',s:'FlipToons 图解 · 1–\u20604\u00a0人',c:'ft'},
 {k:'sgs',n:'三国杀',s:'卡牌结构 · 161\u00a0张',c:'sg'},
 {k:'snow',n:'白雪公主的最后晚餐',s:'规则图解 · 4–8\u00a0人',c:'sn'},
 {k:'root',n:'茂林源记 Root',s:'规则图解 · 2–6\u00a0人',c:'rt'},
 {k:'mino',n:'神骰鬼脸 Mino Dice',s:'规则和计分 · 3–6\u00a0人',c:'mi'},
 {k:'collect',n:'小动物大眼萌',s:'规则图解 · 2–5\u00a0人',c:'co'},
 {k:'rocket',n:'谁是火箭队',s:'规则和卡牌 · 3–6\u00a0人',c:'ro'},
 {k:'upper',n:'瞎掰王',s:'规则和计分 · 3–9\u00a0人',c:'up'},
 {k:'blood',n:'血契猎杀',s:'规则和推理 · 6–12\u00a0人',c:'bb'},
 {k:'wonders',n:'七大奇迹 7 Wonders',s:'规则和计分 · 3–7\u00a0人',c:'wd'},
 {k:'citadels',n:'富饶之城 Citadels',s:'规则和叫号 · 2–8\u00a0人',c:'ci'},
 {k:'harmonies',n:'和谐 Harmonies',s:'规则和计分 · 1–4\u00a0人',c:'hm'},
 {k:'startups',n:'初创公司 Startups',s:'规则和计分 · 3–7\u00a0人',c:'su'},
 {k:'grove',n:'竹林之中 In a Grove',s:'规则和找凶手 · 2–5\u00a0人',c:'gv'},
 {k:'kingfate',n:'翻转命运：王权之路',s:'规则和计数 · 1\u00a0人以上',c:'kf'},
 {k:'rose',n:'血与刃的白蔷薇',s:'规则和结算 · 5–10\u00a0人',c:'g-rose'},
 {k:'middle',n:'魔戒：中洲对决',s:'规则和胜负 · 2\u00a0人',c:'g-middle'},
 {k:'duel',n:'七大奇迹：对决',s:'规则和计分 · 2\u00a0人',c:'g-duel'},
 {k:'puerto',n:'波多黎各',s:'规则和计分 · 2–5\u00a0人',c:'g-puerto'},
 {k:'sheriff',n:'诺丁汉警长',s:'规则和计分 · 3–5\u00a0人',c:'g-sheriff'},
 {k:'letter',n:'情书 Love Letter',s:'规则和记牌 · 2–6\u00a0人',c:'g-letter'},
 {k:'deadman',n:'亡者神抽',s:'规则和计分 · 2–4\u00a0人',c:'g-deadman'},
 {k:'modern',n:'现代艺术',s:'规则和画价 · 3–5\u00a0人',c:'g-modern'},
 {k:'codenames',n:'机密代号 Codenames',s:'规则和发词 · 2\u00a0人以上',c:'g-codenames'},
];
const gameHTML=g=>`<a class="kk ${g.c||''}" href="${g.k}/"><b>${g.n}</b><span>${g.s}</span></a>`;
const gamesHTML=()=>GAMES.filter(g=>g.home).map(gameHTML).join('')+`<button class="btn gm" onclick="openGames()">${ic('dice')} 更多桌游<small>规则辅助 · ${GAMES.length} 款</small></button>`;
// 最近打开过的桌游排前面（各款打开时自己记）；没玩过的照原来的顺序
const byRecent=()=>{let r=[];try{r=JSON.parse(localStorage.getItem('bg-recent'));}catch(e){}if(!Array.isArray(r))r=[];const at=g=>{const i=r.indexOf(g.k);return i<0?99:i;};return GAMES.map((g,i)=>({...g,i,at:at(g)})).sort((a,b)=>a.at-b.at||a.i-b.i);};
function openGames(){const l=byRecent(),n=l.filter(g=>g.at<99).length;sheet(`<h2>${ic('dice')} 更多桌游</h2><p class="gmp">桌游规则辅助，点一下打开。${n?'最近玩过的排在前面。':''}${home?'':'本局保留，回来可继续。'}</p>${l.map(gameHTML).join('')}${note('之后新加的桌游会放在这里')}`);}
async function copyWx(w){try{await navigator.clipboard.writeText(w);toast('已复制微信号 '+w);}catch(e){toast('微信号：'+w);}}
// 首页选板子：没有进行中的对局时打开就是它
let home=false,wasHome=false; // wasHome：这次进首页已检查过新版
function homeHTML(){
 if(!wasHome){wasHome=true;setTimeout(checkNew,0);}
 const nm=S.names.slice(0,NS()).filter(x=>x).length,nt=[nm?`已录 ${nm}/${NS()}`:'',S.host?'主持人 '+S.host:''].filter(Boolean).join(' · ');
 return `<main class="home" id="top" tabindex="-1">${updBar()}${resumeBar()}${clubHTML()}${gamesHTML()}<h2>选择板子</h2><p>选好后直接进入第 1 夜。</p>${boardsHTML()}${instHTML()}
  <div class="opts"><button class="btn" onclick="openNames()">${ic('tag')} 玩家名字<small>${nt||'可不录'}</small></button><button class="btn" onclick="openRecords()">${ic('folder')} 记录与数据<small>历史 ${loadHist().length} 局、统计、备份</small></button><button class="btn" onclick="openGuide('hybrid')">${ic('book')} 身份速查<small>各板技能说明</small></button></div></main><footer class="cr">板子和人物版权归原作者拥有，本App仅为主持记录工具。</footer>`;
}
// 添加到主屏幕：没装过才提示；安卓 Chrome 能直接弹安装框，iPhone 给步骤
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;if(home)render();});
addEventListener('appinstalled',()=>{bip=null;localStorage.setItem('lrs-inst','x');if(home)render();});
function instHTML(){if(isApp()||localStorage.getItem('lrs-inst'))return '';
 return `<div class="inst"><div><b>${ic('save')} 添加到主屏幕</b><small>像 App 一样全屏打开，没网也能用</small></div><button class="btn pri" onclick="instGo()">${bip?'安装':'怎么装'}</button><button class="ib" aria-label="不再提示" title="不再提示" onclick="instNo()">×</button></div>`;}
function instNo(){localStorage.setItem('lrs-inst','x');close_();render();}
function instGo(){if(bip){const e=bip;bip=null;Promise.resolve(e.prompt()).catch(()=>{});e.userChoice.then(c=>{if(c&&c.outcome==='accepted')localStorage.setItem('lrs-inst','x');render();},()=>render());return;}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),I=`<div class="lbl"><strong>iPhone、iPad（用 Safari 打开）</strong></div><ol class="ins"><li>点底部的“分享”按钮（方框加向上箭头）</li><li>往下找“添加到主屏幕”</li><li>点右上角“添加”</li></ol>`,A=`<div class="lbl"><strong>安卓（Chrome 等浏览器）</strong></div><ol class="ins"><li>点右上角 ⋮ 菜单</li><li>选“安装应用”或“添加到主屏幕”</li><li>点“安装”</li></ol>`;
 sheet(`<h2>${ic('save')} 添加到主屏幕</h2>${ios?I+A:A+I}${note('装好后从主屏幕的图标打开，全屏显示，没网也能用；对局记录仍只存在本机。')}<div class="pkf"><button class="btn" onclick="close_()">知道了</button><button class="btn" onclick="instNo()">已装好，不再提示</button></div>`);}
function openRecords(){sheet(`<h2>${ic('folder')} 记录与数据</h2><div class="opts"><button class="btn" onclick="hqNew()">${ic('folder')} 历史对局<small>${loadHist().length} 局，可搜索</small></button><button class="btn" onclick="openStats()">${ic('chart')} 对局统计<small>胜率、玩家</small></button><button class="btn" onclick="openLeague()">${ic('cup')} 积分榜<small>玩家胜负排名</small></button><button class="btn" onclick="openBackup()">${ic('save')} 备份与恢复<small>${bkAt()?'上次导出 '+when({end:bkAt()}).slice(5):'从未导出'}</small></button></div>`);}
function render(){
 let h='';wzT='';tmSync();
 if(home)h+=homeHTML();else{wasHome=false;
 h+=`<main class="lay" id="top" tabindex="-1"><section class="side">${updBar()}${wakeBar()}${ended()?endPanel():winBar()+(S.night?nightWinBar()+wizard():dayPanel())}${S.board==='xiyou'?xyPanel():''}</section><section class="seatsec"><div class="lbl"><strong>座位</strong>点座位标记状态</div><div class="grid">${S.seats.map(seatHTML).join('')}</div></section></main>`;
 h+=`<div class="stats"><div class="in">${wfHTML}<div class="cnt"><button class="btn" onclick="openLog()">记录</button></div></div></div>`;
 }
 h=`<header class="${home?'':'g'}"><a class="skip-link" href="#top">跳到内容</a><h1>${home?`狼人杀法官记录<small>6–12 人 · ${Object.keys(BOARDS).filter(bdShow).length} 个板子</small>`:headHTML()}</h1>${LOGO}
  ${home?'':`<button class="ib" onclick="goHome()" title="回首页，本局保留" aria-label="回首页，本局保留">${ic('home')}</button>`}<button class="ib" onclick="openMenu()" title="菜单" aria-label="菜单">${ic('more')}<span class="sr">⋯</span></button></header>`+h;
 $('#app').innerHTML=h;if(!home)wasHome=false; // 下次进首页再检查一次新版
 {const st=$('.wiz .spt');if(st)st.textContent=sayText()===spText('step',1)?'':sayText();} // 朗读的内容和屏幕上的口令一样时只显示一遍（灰字不念）；有号码、朗读内容不同时才另外列出
 document.documentElement.classList.toggle('dim',S.night&&!home);document.documentElement.classList.toggle('day',!S.night);
 $('meta[name=theme-color]').content=THEMES[theme][1]||(S.night?'#2b2216':'#e9e1d2');
 autoSpeak();
 guideTry();
}
// 标题栏：开局后写第几夜/天和现在这一步，下面一行是板子和存活人数（原来在底栏）
let wzT='';
function headHTML(){const fx=cntOf('cfox'),al=S.seats.filter(s=>!s.dead),c=k=>al.filter(s=>s.role&&campOf(s)===k).length;let t=label();
 if(ended())t='本局结束';else if(S.night){const n=stepsOf().length;t+=` · ${wzT}<i class="hn">${Math.min(S.n.step,n-1)+1}/${n}</i>`;}
 else{const f=dayFlow().find(x=>!x.done);if(f)t+=' · '+f.t;}
 return `${t}<small class="hc"><span class="hb">${BD().name}</span><span class="st w"><b>${c('wolf')}</b>${fx?'狼':'狼人'}</span><span class="st g"><b>${c('god')}</b>${fx?'神':'神职'}</span><span class="st v"><b>${c('villager')}</b>${fx?'民':'平民'}</span>${fx?`<span class="st t"><b>${c('third')}</b>狐</span>`:''}<span class="st"><b>${al.length}</b>存活</span></small>`;}
function seatHTML(s){
 const r=s.role&&R[s.role],tags=[],n=S.n,nt=(c,t)=>tags.push(`<span class="tag nt ${c}">${t}</span>`);
 if(s.badge)tags.push(`<span class="tag badge ${s.dead?'off':''}">警长</span>`);
 if(s.flip)tags.push(`<span class="tag flip">已翻牌</span>`);
 if(s.role==='hybrid'&&S.model)tags.push(`<span class="tag mdl">榜样→${S.model}</span>`);
 if(s.role==='mechwolf'&&S.mech)tags.push(`<span class="tag mdl">学→${S.mech.n}</span>`);
 if(S.board==='xiyou'){const x=XY();if(x.tang===s.n)tags.push('<span class="tag mdl">唐僧</span>');if(x.bound===s.n&&!s.dead)tags.push('<span class="tag mdl">被收服</span>');if(s.role==='wukong'||s.role==='erlang'){const t=x[s.role],h='ABC'.split('').filter(c=>t[c]);if(h.length)tags.push(`<span class="tag mdl">${t.awake?'觉醒':'宝 '+h.join('')}</span>`);}}
 if(S.board==='worldcup'&&S.wc){const c=S.wc.yc[s.n]||0;if(s.wco==='red')tags.push('<span class="tag rc">红牌罚下</span>');else if(s.wco==='yellow')tags.push('<span class="tag yc">两黄罚下</span>');else if(c)tags.push(`<span class="tag yc">黄牌 ${c} 张</span>`);} // 世界杯：黄牌、红牌
 if(S.conv===s.n)tags.push(`<span class="tag mdl">转化者${convLost()?'·带刀':''}</span>`);
 if(luNow()&&luNow().n===s.n)tags.push(`<span class="tag mdl">幸运儿·${SKILL[luNow().skill]}</span>`);
 if((S.day===1||electing())&&S.police.includes(s.n))tags.push(`<span class="tag pol">${S.out.includes(s.n)?'退水':'上警'}</span>`);
 if(lwCur()===s.n)tags.push('<span class="tag spk2">遗言</span>');else if(!S.night&&talkCur()===s.n)tags.push('<span class="tag spk2">发言</span>');
  if(cursedToday()===s.n)tags.push('<span class="tag mdl">诅咒</span>');
 if(wildTurned()&&one('wildchild')===s)tags.push('<span class="tag mdl">变狼</span>');
 if(mutedToday()===s.n)tags.push('<span class="tag mdl">禁言</span>');
 if(!S.night&&S.charmed===s.n&&one('beauty')&&!one('beauty').dead&&!s.dead)tags.push('<span class="tag mdl">被魅惑</span>');
 if(S.night){
  if(S.board==='worldcup'){if(n.yc===s.n)nt('yc','今晚黄牌');if(n.red===s.n)nt('rc','今晚红牌');}
  if(n.swap&&n.swap.includes(s.n))nt('p','换');if(n.fear===s.n)nt('p','惧');if(n.dream===s.n)nt(n.dkill?'k':'g',n.dkill?'梦语出局':'梦');if(n.conv===s.n)nt('k','转化');if([n.guard,n.mguard,n.lguard].includes(s.n))nt('g','守');
  if(n.knife===s.n)nt('k',n.anti?'刀·救':'刀口');if(n.bknife===s.n||n.mknife===s.n)nt('k','刀');if(n.charm===s.n)nt('p','魅');
  if([n.poison,n.lpoison,n.mpoison].includes(s.n))nt('p','毒');if(n.elC===s.n)nt('p','封');if(n.wkB===s.n||n.elB===s.n)nt('k','刀');if(n.gyB===s.n)nt('p','收');if(n.zx===s.n)nt('g','霞');[['wkT','悟空'],['elT','二郎']].forEach(([f,w])=>{const i=(n[f]||[]).indexOf(s.n);if(i>=0)nt('c',`第${i+1}轮-${w}寻宝`);});if((n.dance||[]).includes(s.n))nt('g','舞');if(n.mkM===s.n)nt('p','面');if(n.hunt===s.n)nt('k','猎');if([n.check,n.gcheck,n.dcheck,n.lcheck,n.mcheck].includes(s.n))nt('c','验');
 }
 const miss=!r&&S.night&&S.day===1&&stepsOf()[S.n.step]==='dawn'; // 天亮前还没录身份的座位标红框
 return `<div class="seat ${r?r.c:'cmp'} ${s.dead?'dead':''} ${miss?'miss':''}" role="button" tabindex="0" aria-label="${lab(s.n)}${s.dead?'，'+CAUSE[s.dead]:''}" onclick="tapSeat(${s.n-1})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();tapSeat(${s.n-1})}">
  <span class="no">${s.n}</span><div class="tags">${tags.join('')}</div>
  ${r?`<img src="${ip(pic(r.k))}" alt=""><div class="rn"><span>${r.n}</span></div>`:`<div class="empty">?</div><div class="rn un"><span>未录入</span></div>`}
  ${S.names[s.n-1]?`<div class="nm">${S.names[s.n-1]}</div>`:''}
  ${s.dead?`<div class="stamp ${s.dead}"><small>${s.at}</small>${CAUSE[s.dead]}</div>`:''}</div>`;
}
function tapSeat(i){
 const s=S.seats[i],r=s.role&&R[s.role];
 let o=`<h2>${r?`<img src="${ip(pic(r.k))}" alt="">`:''}${lab(s.n)} · ${r?r.n:'未录入'}</h2>${r?note(roleInfo(r.k)):''}<div class="opts">`;
 o+=`<button class="btn ${s.badge?'act':''}" onclick="doBadge(${i})">${ic('badge')} ${s.badge?'撤销警徽':'警徽'}<small>${s.badge?'误操作更正':S.badgeLost?'警徽已流失':'授予/移交'}</small></button>`;
 if(s.badge)o+=`<button class="btn" onclick="close_();passBadge()">${ic('badge')} 移交 / 撕毁警徽<small>警长出局时</small></button>`;
 if(!s.dead){
  o+=`<button class="btn danger" ${S.night||S.d?'disabled':''} onclick="doExile(${s.n})">${ic('vote')} 放逐出局<small>${S.night?'仅白天':S.d?'今天已放逐':s.role==='idiot'&&!s.flip?'白痴翻牌，视为出局':'白天投票'}</small></button>`;
  o+=`<button class="btn danger" onclick="doDie(${i},'night')">${ic('moon')} 夜间阵亡<small>被刀/毒等</small></button>`;
  const g=shooters(s.n);
  o+=`<button class="btn danger" ${g.length?'':'disabled'} onclick="shotAt(${s.n})">${ic('gun')} 被枪带走<small>${g.length?g.map(x=>x.n+'号').join('、')+'开枪':'现在无人可开枪'}</small></button>`;
 }else o+=`<button class="btn" onclick="doRevive(${i})">${ic('redo')} 恢复存活<small>误操作更正</small></button>`;
 if(gunners().includes(s)){const no=noGun(s),h=s.shot&&s.shot.t&&!gunPend(s);o+=`<button class="btn danger" ${no||h?'disabled':''} onclick="pickShot(${s.n})">${ic('gun')} 开枪<small>${no?no+'，不可开枪':h?'已带走 '+shotAll(s).join('、')+'号':s.shot&&s.shot.t?'第二爪：再带走一名玩家':'带走一名玩家'}</small></button>`;}
 o+=`<button class="btn" onclick="pickRole(${i})">${ic('edit')} ${r?'修改身份':'录入身份'}<small>底牌</small></button><button class="btn" onclick="openNames(${i})">${ic('tag')} 玩家名字<small>${S.names[i]||'未录入'}</small></button></div>`;
 sheet(o);
}
function pickRole(i){
 const s=S.seats[i];
 sheet(`<h2>${lab(s.n)} · 身份底牌</h2><div class="rp">${ROLES.filter(r=>cntOf(r.k)).map(r=>`<button class="${s.role===r.k?'cur':''}" ${left(r.k)<=0&&s.role!==r.k?'disabled':''} onclick="setRole(${i},'${r.k}')"><img src="${ip(pic(r.k))}" alt="">${r.n}<div class="c">剩 ${Math.max(0,left(r.k))}</div></button>`).join('')}</div>${s.role?`<button class="btn" style="width:100%;margin-top:10px" onclick="setRole(${i},null)">清除身份</button>`:''}`);
}
function setRole(i,k){close_();commit(`${i+1}号 身份记为 ${k?R[k].n:'空'}`,()=>{const s=S.seats[i],by=S.seats.find(x=>shotAll(x).includes(s.n));
 // 中枪没死的人（恶灵骑士、老流氓，之后可能因别的原因出局）改了身份，这一枪的结果不再成立，作废重录
 if(by&&s.dead!=='shot'&&s.role!==k){unshoot(by);L(`${lab(by.n)} 开枪作废：${lab(s.n)} 改了身份，请重新记录`);setTimeout(()=>toast(`${lab(by.n)} 的开枪已作废，请重录`),0);}
 s.role=k;});}
function doBadge(i){close_();const had=S.seats[i].badge;commit(had?`${lab(i+1)} 警徽撤销`:`警徽授予 ${lab(i+1)}`,()=>{S.seats.forEach(s=>s.badge=false);S.seats[i].badge=!had;if(!had){S.badgeDone=true;S.badgeLost=false;}});}
function doDie(i,t){close_();commit('',()=>{const s=S.seats[i];s.dead=t;s.at=t==='night'?`第${S.day}夜`:label();L(`${sn(i+1)} ${CAUSE[t]}`);if(!S.night)follow(i+1);});}
function doRevive(i){close_();if(S.d&&S.d.n===i+1)return revokeExile();commit(`${lab(i+1)} 恢复存活（更正）`,()=>{const s=S.seats[i],d=S.d;
 // 自爆、决斗的误操作：连同直接入夜和已用技能一起恢复
 if(!S.night&&d&&d.skip==='boom'&&s.dead==='boom'){S.d=null;S.sealed=0;if(d.lost)S.badgeLost=false;if(d.later)S.elLater=false;}
 if(!S.night&&d&&d.skip==='duel'&&d.duel===s.n){S.d=null;S.knightUsed=false;}
 if(s.dead==='duel'&&s.role==='knight')S.knightUsed=false;
 if(d&&d.take&&d.boom===s.n&&!S.d)[d.take,...(d.also||[])].forEach(x=>revive(seat(x)));else if(d&&d.take===s.n&&s.dead==='ww'){(d.also||[]).forEach(x=>revive(seat(x)));d.take=0;d.also=[];}
 revive(s);});}
/* ---------- 玩家名字 ---------- */
// 名字模板：选了模板后，每个号码除了手填，还能从下拉名单里选
const NMT={nm:'南马群',other:'本机玩家','':'不用模板'}; // 名单在 names.js
let nmT='nm'; // 每次打开都从南马群开始；换模板只在这次有效
// 法官手填过的名字（不在模板里的）归到“本机玩家”，只存本机；第一次用时把已有的名字带进来
function nmOwn(){let a=null;try{a=JSON.parse(localStorage.getItem(NMK));}catch(e){}
 const old=!Array.isArray(a);if(old)a=[...S.names,...loadHist().flatMap(g=>g.names||[])];
 return [...new Set(a.map(x=>typeof x==='string'?cleanName(x):'').filter(x=>x&&!(old?nmKnown:nmIn)(x)))].slice(0,60);}
const nmKeep=a=>{try{localStorage.setItem(NMK,JSON.stringify(a));}catch(e){}};
// 打开下拉时才列名单：别的号码已用的名字不能重复选
function nmFill(e){const me=e.previousElementSibling.value,used=[...document.querySelectorAll('.nms input')].map(x=>x.value).filter(x=>x&&x!==me),own=nmT?nmOwn():[],
  op=a=>a.map(x=>{const u=used.includes(x);return `<option value="${x}" ${u?'disabled':''}>${x}${u?'（已选）':''}</option>`;}).join('');
 e.innerHTML='<option value="" selected disabled hidden></option>'+(nmT==='nm'?op(NMG):'')+(own.length?(nmT==='nm'?`<optgroup label="本机玩家">${op(own)}</optgroup>`:op(own)):'');}
function nmPick(e){e.previousElementSibling.value=e.value;nmFill(e);}
function nmSet(v){nmT=NMT[v]?v:'nm';nmDraw();}
function nmDraw(msg=''){const x=$('#nmx');if(!x)return;const own=nmOwn(),op=!!x.querySelector('details[open]')||nmT==='other'||!!msg;
 document.querySelector('.nms').classList.toggle('tpl',!!nmT);document.querySelectorAll('.nms select').forEach(nmFill);
 x.innerHTML=(nmT?note('点号码右边的箭头选名字，也可以照常手填。'):'')+`<div class="lbl"><strong>新增玩家</strong>名字只存在这台手机</div><div class="nma"><input id="nmn" maxlength="8" placeholder="新玩家的名字" aria-label="新玩家的名字" enterkeyhint="done" autocomplete="off" onkeydown="if(event.key==='Enter'&&!event.isComposing&&event.keyCode!==229)nmAdd()"><button class="btn" onclick="nmAdd()">新增</button></div><p class="nmg" role="status">${msg}</p>`+(own.length?`<details class="nmy" ${op?'open':''}><summary>本机玩家 ${own.length} 位</summary>${note('点名字可以从名单里删掉，已录的对局不受影响。')}<div class="nmo">${own.map(n=>`<button class="btn" onclick="nmDel('${n}')" aria-label="从名单删除 ${n}">${n} ×</button>`).join('')}</div></details>`:'');}
// 新增玩家：不用先坐下，直接存进本机名单，狼人杀和险恶疑航的下拉名单里都有
function nmAdd(){const e=$('#nmn'),n=cleanName(e.value),own=nmOwn(),same=x=>x.toLowerCase()===n.toLowerCase(),say=t=>{$('.nmg').textContent=t;e.focus();};
 if(!n)return say('先填名字。');if(nmIn(n)||own.some(same))return say(`“${n}”已经在名单里。`);if(own.length>=60)return say('本机最多存 60 位，先删掉不用的。');
 nmKeep([...own,n]);if(!nmOwn().includes(n))return say('这台手机存不了，可能是无痕模式。');nmDraw(`已新增“${n}”，点号码右边的箭头就能选。`);$('#nmn').focus();}
function nmDel(n){nmKeep(nmOwn().filter(x=>x!==n));nmDraw();}
// 主持人：换新局、撤销都保留，随对局存进历史、长图和导出
function hostOf(g){return typeof g.host==='string'?cleanName(g.host):'';}
const hostNote=g=>hostOf(g)?note(`主持人：${hostOf(g)}`):'';
// 主持人模板：每次打开默认“南马群主持人”，也可以手填
const HOT={nm:'南马群主持人','':'不用模板'},HOG=['天天','Anqi','Cindy','Nugget'];
let hoT='nm';
function hoFill(e){e.innerHTML='<option value="" selected disabled hidden></option>'+HOG.map(x=>`<option value="${x}">${x}</option>`).join('');}
function hoPick(e){e.previousElementSibling.value=e.value;hoFill(e);}
function hoSet(v){hoT=HOT[v]?v:'';document.querySelector('.hob').classList.toggle('tpl',!!hoT);}
function openNames(i){
 nmT='nm';hoT='nm';
 sheet(`<h2 class="lh"><span>${ic('tag')} 玩家名字</span><button class="btn pri" onclick="saveNames()">保存</button></h2><div class="nms${nmT?' tpl':''}">${S.names.slice(0,NS()).map((v,k)=>`<label><b>${k+1}</b><input maxlength="8" value="${v}" placeholder="${k+1}号玩家" enterkeyhint="next" onkeydown="nameKey(event,${k})"><select aria-label="${k+1}号从模板选名字" onmousedown="nmFill(this)" onfocus="nmFill(this)" onchange="nmPick(this)"></select></label>`).join('')}</div>
  <button class="btn" style="width:100%;margin-top:10px" onclick="document.querySelectorAll('.nms input').forEach(x=>x.value='')">清空全部</button>
  <label class="nmt"><span>名字模板</span><select onchange="nmSet(this.value)" aria-label="名字模板">${Object.entries(NMT).map(([k,t])=>`<option value="${k}" ${k===nmT?'selected':''}>${t}</option>`).join('')}</select></label><div id="nmx"></div>
  <div class="hob${hoT?' tpl':''}"><label><b>主持人</b><input maxlength="8" value="${S.host}" placeholder="可不填" enterkeyhint="done" onkeydown="if(event.key==='Enter'&&!event.isComposing&&event.keyCode!==229)saveNames()"><select aria-label="从模板选主持人" onmousedown="hoFill(this)" onfocus="hoFill(this)" onchange="hoPick(this)"></select></label></div>
  <label class="nmt"><span>主持人模板</span><select onchange="hoSet(this.value)" aria-label="主持人模板">${Object.entries(HOT).map(([k,t])=>`<option value="${k}" ${k===hoT?'selected':''}>${t}</option>`).join('')}</select></label>`);
 nmDraw();hoFill($('.hob select'));
 if(i!==undefined){const e=document.querySelectorAll('.nms input')[i];e.focus();e.select();}
}
function nameKey(e,k){if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;const x=document.querySelectorAll('.nms input')[k+1];if(x)x.focus();else saveNames();}
function saveNames(){const v=[...document.querySelectorAll('.nms input')].map(x=>{const n=cleanName(x.value);return NMG.find(y=>y.toLowerCase()===n.toLowerCase())||n;});const own=nmOwn();S.names=[...v,...S.names.slice(v.length)];const ho=cleanName(document.querySelector('.hob input').value);S.host=HOG.find(y=>y.toLowerCase()===ho.toLowerCase())||ho;nmKeep([...new Set([...own,...v.filter(x=>x&&!nmKnown(x))])].slice(-60));save();close_();render();toast('名字已保存');}

/* ---------- 历史对局 ---------- */
// 新开一局时自动存入，保留最近 100 局；收藏的另算，不会被挤掉。总量也有上限，给当前对局和长期成绩留出空间
const HK='lrs-history',HMAX=100,HSTAR=50,HBUD=12e5;
const histOk=a=>Array.isArray(a)?a.filter(g=>g&&g.id&&Array.isArray(g.seats)&&g.seats.every(Boolean)&&Array.isArray(g.log)&&Array.isArray(g.names)).map(g=>{g.log=logOk(g.log);return g;}):[];
function loadHist(){try{return histOk(JSON.parse(localStorage.getItem(HK)));}catch(e){return [];}}
// a 从新到旧。收藏的全留，其余从新到旧留到满 100 局或满总量为止
function histKeep(a){let n=0,sz=a.reduce((x,g)=>x+(g.star?JSON.stringify(g).length:0),0),full=false;
 return a.filter(g=>{if(g.star)return true;if(full)return false;sz+=JSON.stringify(g).length;if(n&&(n>=HMAX||sz>HBUD)){full=true;return false;}n++;return true;});}
// 去掉最旧的几局没收藏的；没有可去的就返回 null
function histDrop(a){const u=a.filter(g=>!g.star);if(!u.length)return null;const x=new Set(u.slice(-Math.ceil(u.length/8)));return a.filter(g=>!x.has(g));}
function saveHist(a,all){for(let l=all?a:histKeep(a);l;l=histDrop(l))try{localStorage.setItem(HK,JSON.stringify(l));return true;}catch(e){}
 toast('空间不足：历史对局没存上，请取消几局收藏');return false;}
function trimHist(){const l=histDrop(loadHist());if(!l)return false;try{localStorage.setItem(HK,JSON.stringify(l));return true;}catch(e){return false;}}
const hist=id=>loadHist().find(g=>g.id===id);
const bdName=g=>BOARDS[g.board]?BOARDS[g.board].name:g.board;
const when=g=>{const d=new Date(g.end),p=x=>String(x).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;};
function archive(){
 if(!S.log.length)return;
 const {id,board,day,win,names,host,seats,log}=S,jk=S.jk||[];
 const g={id,end:Date.now(),board,day,win,names,host,seats,log,jk},h=loadHist(),a=[g,...h.filter(x=>x.id!==id)];if((h.find(x=>x.id===id)||{}).star)g.star=1;
 ltAdd(a,[id]);saveHist(a);
}
/* 长期成绩：每局只留身份、结局和各玩家的统计数，历史对局被挤掉后，统计仍然算得到 */
const LK='lrs-stats',LMAX=1500,CK=['n','w','wolf','ww','sv','sg','ev','ew','kn','kg','xn','xg','sr','sl','jn','jg','fx','fw']; // fx、fw：当咒狐的局数和赢的局数
function loadLt(){try{const a=JSON.parse(localStorage.getItem(LK));return Array.isArray(a)?a.map(ltOk).filter(Boolean):[];}catch(e){return [];}}
// 读入时逐项校验（备份文件可能来自别处）
function ltOk(g){if(!g||typeof g.id!=='string'||!BOARDS[g.board]||!Array.isArray(g.s)||!g.p||typeof g.p!=='object')return null;const p={};
 for(const k in g.p){const n=cleanName(k),v=g.p[k];if(n&&Array.isArray(v))p[n]=CK.map((_,i)=>Math.max(0,+v[i]||0));}
 return {id:g.id,end:+g.end||0,board:g.board,day:+g.day||0,win:SDN[g.win]?g.win:'',s:g.s.slice(0,12).map(x=>Array.isArray(x)?[cleanName(String(x[0]||'')),R[x[1]]?x[1]:'',CAUSE[x[2]]?x[2]:'',/^第\d+[夜天]$/.test(x[3])?x[3]:'']:['','','','']),p};}
function ltPack(g){const P=statsOf([g]).P,p={};for(const n in P)p[n]=CK.map(k=>P[n][k]||0);
 return {id:g.id,end:g.end,board:g.board,day:g.day,win:g.win&&g.win.side||'',s:g.seats.map(s=>[cleanName(String(g.names[s.n-1]||'')),s.role||'',s.dead||'',s.dead?s.at:'']),p};}
const ltOpen=r=>({id:r.id,end:r.end,board:r.board,day:r.day,win:r.win?{side:r.win}:null,names:r.s.map(x=>x[0]),seats:r.s.map((x,i)=>({n:i+1,role:x[1]||null,dead:x[2]||null,at:x[3]})),p:r.p});
function saveLt(a){const t=JSON.stringify(a.sort((x,y)=>y.end-x.end).slice(0,LMAX));do{try{localStorage.setItem(LK,t);return true;}catch(e){}}while(trimHist());{toast('空间不足：长期成绩没存上，请先导出备份');return false;}}
// 把完整对局并入长期成绩；已有的不重算，redo 里的除外（同一局接着打完再存）
function ltAdd(gs,redo=[]){const a=loadLt(),has=new Set(a.map(g=>g.id)),add=gs.filter(g=>BOARDS[g.board]&&(!has.has(g.id)||redo.includes(g.id))).map(ltPack);if(!add.length)return;const n=new Set(add.map(g=>g.id));saveLt([...add,...a.filter(g=>!n.has(g.id))]);}
function ltMerge(l){const a=loadLt(),has=new Set(a.map(g=>g.id)),add=(Array.isArray(l)?l:[]).map(ltOk).filter(g=>g&&!has.has(g.id)&&has.add(g.id));if(add.length)saveLt([...a,...add]);}
/* 历史对局：搜索和筛选。只留成绩的旧局平时不列，搜索或筛选时也找得到 */
let hq={q:'',r:'',sd:'',w:'',m:60,y:0},hPool=null;
function hqNew(q=''){hq={q,r:'',sd:'',w:'',m:60,y:0};openHistory();}
const HWD={'狼':['sd','wolf'],'狼人':['sd','wolf'],'咒狐':['sd','fox'],'好人':['sd','good'],'赢':['w','1'],'胜':['w','1'],'输':['w','0'],'负':['w','0']};
const hName=(g,s)=>String(g.names[s.n-1]||'').toLowerCase();
// 逐词都要符合：玩家名字、板子、主持人、日期、身份；写了玩家时还认得“狼、好人、赢、输”，都指这位玩家
function hSearch(pool,o){const ts=o.q.trim().toLowerCase().split(/\s+/).filter(Boolean),pl=[],rest=[];
 ts.forEach(t=>{let ex=false,any=false;for(const g of pool){for(const s of g.seats){const n=hName(g,s);if(n===t){ex=any=true;break;}if(n&&n.includes(t))any=true;}if(ex)break;}
  if(any)pl.push({t,hit:n=>ex?n===t:n.includes(t)});else rest.push(t);});
 let sd=pl.length?o.sd:'',w=pl.length?o.w:'';const ws=rest.filter(t=>{const k=pl.length&&HWD[t];if(!k)return true;if(k[0]==='sd')sd=sd||k[1];else w=w||k[1];return false;});
 const out=[];
 for(const g of pool){if(o.r==='fav'?!g.star:o.r&&!(g.win&&g.win.side===o.r))continue;
  const meta=`${bdName(g)} ${g.host||''} ${when(g)}`.toLowerCase(),me=[];let ok=true;
  const good=s=>(!sd||!!s.role&&sideOf(s)===sd)&&(!w||!!s.role&&!!g.win&&(sideOf(s)===g.win.side)===(w==='1'));
  for(const p of pl){const a=g.seats.filter(s=>p.hit(hName(g,s))&&good(s));if(a.length)me.push(...a);else if(sd||w||!meta.includes(p.t)){ok=false;break;}}
  if(!ok)continue;let hs=me;
  for(const t of ws){if(meta.includes(t))continue;const f=s=>!!s.role&&R[s.role].n.toLowerCase().includes(t);if(me.length){hs=hs.filter(f);ok=hs.length>0;}else ok=!pl.length&&g.seats.some(f);if(!ok)break;}
  if(ok)out.push({g,me:[...new Set(hs)]});}
 return {out,pl,sd,w};}
const hWon=(g,s)=>s.role&&g.win?(sideOf(s)===g.win.side?1:0):-1;
function hqSet(k,v){hq[k]=hq[k]===v?'':v;hq.m=60;hqDraw();}
function hqType(v){hq.q=v;hq.m=60;if(!v.trim())hq.sd=hq.w='';hqDraw();}
function hqClear(){const e=$('#hqi');if(e){e.value='';e.focus();}hqType('');}
function hqDraw(){const box=$('#hsl');if(!box||!hPool)return;const on=!!(hq.q.trim()||hq.r),{out,pl,sd,w}=hSearch(on?hPool.all:hPool.full,hq),c=(k,v,t)=>{const act=(k==='sd'?sd:k==='w'?w:hq[k])===v;return `<button class="btn ${act?'act':''}" aria-pressed="${act}" onclick="hqSet('${k}','${v}')">${t}</button>`;};
 const x=$('#hqx');if(x)x.hidden=!hq.q;
 const one=pl.length===1,won=one?out.filter(o=>o.me.some(s=>hWon(o.g,s)===1)).length:0,lost=one?out.filter(o=>o.me.length&&o.me.every(s=>hWon(o.g,s)===0)).length:0;
 box.innerHTML=`<div class="gb str">${c('r','','全部')}${c('r','fav','收藏')}${c('r','good','好人胜')}${c('r','wolf','狼人胜')}${hPool.all.some(g=>g.win&&g.win.side==='fox')?c('r','fox','咒狐胜'):''}</div>${pl.length?`<div class="hp"><small>${one?'这位玩家':'这几位玩家'}</small><div class="gb str">${c('sd','good','当好人')}${c('sd','wolf','当狼人')}${c('w','1','赢')}${c('w','0','输')}</div></div>`:''}${on?`<div class="hn" role="status">找到 <b>${out.length}</b> 局${one&&!w&&won+lost?`，这位玩家赢 ${won} 局、输 ${lost} 局`:''}</div>`:''}${out.length?`<div class="hs">${out.slice(0,hq.m).map(({g,me})=>`<div class="hr"><button class="btn" onclick="hq.y=$('#sheet').scrollTop;${g.old?'openOld':'openHist'}('${g.id}')"><b>${xesc(bdName(g))}</b><small>${when(g)} · ${g.day} 天${g.old?' · 只留成绩':''}</small><small class="${g.win?g.win.side:''}">${g.win?g.old?sideWin(g.win):winText(g.win):'未分胜负'}</small>${me.slice(0,3).map(s=>{const k=hWon(g,s);return `<small class="me">${xesc(g.names[s.n-1])}：${s.n}号 ${s.role?R[s.role].n:'未录入'}${k<0?'':k?' · 赢':' · 输'}</small>`;}).join('')}</button>${g.old?'':`<button class="btn fv ${g.star?'on':''}" aria-pressed="${!!g.star}" aria-label="${g.star?'取消收藏':'收藏这一局'}" onclick="histStar('${g.id}')">${ic('fav')}</button>`}</div>`).join('')}</div>${out.length>hq.m?`<button class="btn pk1" style="margin-top:12px" onclick="hq.m+=60;hqDraw()">再显示一些（还有 ${out.length-hq.m} 局）</button>`:''}`:note(on?hq.r==='fav'&&!hq.q.trim()?'还没有收藏。点每局右边的星，就能收藏。':'没有符合的对局。可以少写一个词，或换个筛选。':'还没有历史对局。新开一局时，上一局会自动存到这里。')}`;}
// 收藏或取消；取消时先不清，等下次新开一局再按上限整理，点错了还能补回来
function histStar(id,back){const a=loadHist(),g=a.find(x=>x.id===id);if(!g)return;
 if(!g.star&&a.filter(x=>x.star).length>=HSTAR)return toast(`最多收藏 ${HSTAR} 局，请先取消几局`);
 if(g.star)delete g.star;else g.star=1;if(!saveHist(a,true))return;
 if(back)openHist(id);else{hPool&&hPool.all.forEach(x=>{if(x.id===id){if(g.star)x.star=1;else delete x.star;}});hqDraw();}
 toast(g.star?'已收藏，不会被自动清掉':histKeep(a).includes(g)?'已取消收藏':'已取消收藏，下次新开一局时会清掉完整记录');}
function openHistory(){
 const a=loadHist(),ids=new Set([S.id,...a.map(g=>g.id)]),old=loadLt().filter(g=>!ids.has(g.id)).map(g=>({...ltOpen(g),old:1})),y=hq.y;hq.y=0;
 hPool={full:a,all:[...a,...old].sort((p,q)=>(q.end||0)-(p.end||0))};
 sheet(`<h2>${ic('folder')} 历史对局</h2><button class="btn pk1" onclick="openStats()">${ic('chart')} 对局统计</button>${bkDue()?`<div class="res bad">${ic('warn')} 已存 ${a.length} 局，${bkAt()?'超过 7 天':'还从来'}没有导出备份。<button class="btn" onclick="openBackup()">去备份</button></div>`:''}${hPool.all.length?`<div class="hqb">${ic('find')}<input id="hqi" type="text" maxlength="40" enterkeyhint="search" autocomplete="off" aria-label="搜索历史对局" placeholder="搜玩家、板子、身份" value="${xesc(hq.q)}" oninput="hqType(this.value)" onkeydown="if(event.key==='Enter'&&!event.isComposing)this.blur()"><button class="btn" id="hqx" aria-label="清空搜索" onclick="hqClear()" hidden>×</button></div>`:''}<div id="hsl"></div>${note(`完整记录留最近 ${HMAX} 局，空间不够时会少留一些；点星收藏的不会被清掉，最多 ${HSTAR} 局。${old.length?`另有 ${old.length} 局只留成绩，搜索时也找得到。`:''}都只存在本机。`)}`);
 hqDraw();if(y)$('#sheet').scrollTop=y;
}
// 只留成绩的旧局：看得到身份和结局，没有过程
function openOld(id){const r=loadLt().find(g=>g.id===id);if(!r)return openHistory();const g=ltOpen(r);
 sheet(`<h2>${ic('folder')} ${xesc(bdName(g))}</h2>${note(when(g)+` · ${g.day} 天`)}${g.win?`<div class="winbar ${g.win.side}" style="margin-top:8px;cursor:default">${ic('cup')} ${sideWin(g.win)}</div>`:''}${rosterHTML(g)}${note('这一局只留了身份和结局，没有每夜每天的过程，所以不能看讲解或生成长图。')}<div class="pkf"><button class="btn" onclick="openHistory()">← 返回</button></div>`);}
function openHist(id){
 const g=hist(id);if(!g)return openHistory();
 sheet(`<h2 class="lh"><span>${ic('folder')} ${bdName(g)}</span><span class="hb"><button class="btn" onclick="exportGameXlsx('${id}')">${ic('save')} 导出 Excel</button><button class="btn pri" onclick="copyLog('${id}')">${ic('copy')} 复制</button></span></h2><div class="hsn">${note(when(g)+(hostOf(g)?` · 主持人：${hostOf(g)}`:''))}<button class="btn fvb ${g.star?'on':''}" aria-pressed="${!!g.star}" onclick="histStar('${id}',1)">${ic('fav')} ${g.star?'已收藏':'收藏'}</button></div>${g.win?`<div class="winbar ${g.win.side}" style="margin-top:8px;cursor:default">${ic('cup')} ${winText(g.win)}</div>`:''}${rosterHTML(g)}${logHTML(g)}
  <div class="pkf hdf"><button class="btn" onclick="openHistory()">← 返回</button><button class="btn" onclick="openReplay('${id}')">${ic('talk')} 讲解</button><button class="btn" onclick="makeImage('${id}','sum')">${ic('pic')} 总结卡</button><button class="btn" onclick="makeImage('${id}')">${ic('pic')} 长图</button><button class="btn danger" onclick="askDelHist('${id}')">删除这一局</button></div>`);
}
function askDelHist(id){const g=hist(id);if(!g)return;sheet(`<h2>删除这一局？</h2>${note(`${g.star?'这一局已收藏。':''}${bdName(g)} · ${when(g)}，删除后无法恢复。`)}<div class="pkf"><button class="btn" onclick="openHist('${id}')">取消</button><button class="btn danger" onclick="delHist('${id}')">确认删除</button></div>`);}
function delHist(id){saveLt(loadLt().filter(g=>g.id!==id));saveHist(loadHist().filter(g=>g.id!==id));openHistory();toast('已删除');}

/* ---------- 菜单 ---------- */
// 记录顶部：12 位玩家的身份与状态
function rosterHTML(g=S){return `<div class="ros">${g.seats.map(s=>{const r=s.role&&R[s.role];
 return `<div class="${s.dead?'out ':''}${r?r.c:''}"><b>${s.n}</b>${r?`<img src="${ip(pic(r.k,g.board))}" alt="">`:''}<span>${r?r.n:'未录入'}${s.badge?' '+ic('badge')+'':''}${g.names[s.n-1]?`<em>${g.names[s.n-1]}</em>`:''}${s.dead?`<small class="${s.dead}">${s.at}${CAUSE[s.dead]}</small>`:''}</span></div>`;}).join('')}</div>`;}
function openLog(){sheet(`<h2 class="lh"><span>${ic('log')} 对局记录</span><span class="hb"><button class="btn" onclick="exportGameXlsx()">${ic('save')} 导出 Excel</button><button class="btn pri" onclick="copyLog()">${ic('copy')} 复制</button></span></h2>${winBar()}<div class="lgb"><button class="btn pk1" onclick="askImage()">${ic('pic')} 生成复盘长图</button><button class="btn pk1" onclick="openReplay()">${ic('talk')} 复盘讲解</button></div>${hostNote(S)}${rosterHTML()}${logHTML()}`);}
// 记录里的“｜”换行显示
const logLine=x=>x.split('｜').join('<br>').replace(/🎖/g,ic('badge')).replace(/🏆/g,ic('cup'));
// 记录按“第N夜 / 第N天”分段；号码加粗，身份按阵营上色，死亡、查验、警徽等按类别标色
const RN=[...ROLES.map(r=>[r.n,r.c]),['好人','villager'],['神职','god'],['唐僧','villager']].sort((a,b)=>b[0].length-a[0].length),RNM=Object.fromEntries(RN);
const RRE=new RegExp(`(${RN.map(x=>x[0]).join('|')})|(\\d+(?:、\\d+)*号)`,'g');
const hl=t=>t.replace(RRE,(m,r,n)=>r?`<em class="r ${RNM[r]}">${r}</em>`:`<em class="no">${n}</em>`);
const logKind=x=>/^\u{1F3C6}/u.test(x)?'win':/^更正/.test(x)?'fix':/平安夜/.test(x)?'safe':/死亡|出局|阵亡|带走|自爆|殉情|放逐：/.test(x)?'dead':/警长|警徽|上警/.test(x)?'badge':/查验/.test(x)?'chk':/狼刀|刀 \d|毒 \d/.test(x)?'knife':'';
// 记票明细：每个被投的人一行，票数条、票数、投票人；弃票单列
function voteItem(x){const m=x.match(/^(放逐投票|警长投票)(（PK）)?：([\s\S]*)$/);if(!m)return '';
 const rows=[],none=[];let max=0;
 m[3].split('｜').forEach(t=>{const a=t.match(/^(\d+)号 ([\d.]+)票（(.*)）$/),b=t.match(/^弃票 (.*)$/);if(a){rows.push({n:a[1],k:+a[2],w:a[3]});max=Math.max(max,+a[2]);}else if(b)none.push(b[1]);});
 const body=rows.length?rows.map((r,i)=>`<span class="vr ${i===0&&(rows.length===1||rows[1].k<r.k)?'top':''}"><em class="no">${r.n}号</em><i class="vb"><i style="width:${max?Math.round(r.k*100/max):0}%"></i></i><b>${r.k} 票</b><small>${r.w.replace(/\u{1F396}/gu,'(警长)')}</small></span>`).join('')+(none.length?`<span class="vr vn">弃票 ${none.join('')}</span>`:''):'<span class="vr vn">无人投票</span>';
 return `<li class="vote ${m[1]==='警长投票'?'badge':''}"><span><b class="lk">${m[1]}${m[2]?'<small>PK</small>':''}</b><span class="lb vt">${body}</span></span></li>`;}
function logItem(x){const v=voteItem(x);if(v)return v;const m=x.match(/^([^：｜\d]{1,8})：([\s\S]*)$/),body=(m?m[2]:x).split('｜').map(hl).join('<br>');
 return `<li class="${logKind(x)}"><span>${m?`<b class="lk">${m[1]}</b>`:''}<span class="lb">${body.replace(/\u{1F396}/gu,ic('badge')).replace(/\u{1F3C6}\s*/gu,ic('cup')+' ')}</span></span></li>`;}
function logHTML(g=S){if(!g.log.length)return '<ul class="log"><li>暂无记录</li></ul>';
 const ps=[];let cur=null;
 g.log.forEach(l=>{if(/^—— 天[亮黑] ——$/.test(l.x))return;if(!cur||cur.t!==l.t){cur={t:l.t,a:[]};ps.push(cur);}cur.a.push(l.x);});
 return ps.map(p=>{const n=p.t.includes('夜');return `<div class="lgp ${n?'n':'d'}"><div class="lgh">${ic(n?'moon':'sun')} ${p.t}</div><ul class="log">${p.a.map(logItem).join('')}</ul></div>`;}).join('');}
function openMenu(){
 sheet(`<h2>菜单</h2><div class="opts">
  <button class="btn" ${undo.length?'':'disabled'} onclick="doUndo()">${ic('undo')} 撤销上一步<small>含夜间录入</small></button>
  <button class="btn" onclick="openLog()">${ic('log')} 对局记录</button>
  <button class="btn" onclick="openNames()">${ic('tag')} 玩家名字<small>已录 ${S.names.slice(0,NS()).filter(x=>x).length}/${NS()}</small></button>
  <button class="btn" onclick="openGuide()">${ic('book')} 身份速查<small>本板技能说明</small></button>
  <button class="btn" onclick="openSettings()">${ic('more')} 设置<small>自定义板子、主题、画风、语音</small></button>
  ${home?'':`<button class="btn" onclick="goHome()">${ic('home')} 回首页<small>本局保留，可继续</small></button>`}
  <button class="btn danger" onclick="newGame()" style="grid-column:1/-1">${ic('redo')} 新开一局 / 换板子</button></div><div class="lbl"><strong>切换应用</strong>${home?'':'本局保留，回来可继续'}</div><div class="opts"><a class="btn" href="kraken/">险恶疑航<small>规则助手</small></a><a class="btn" href="dice/">Dice Throne<small>英雄速查</small></a><button class="btn" onclick="openGames()" style="grid-column:1/-1">${ic('dice')} 更多桌游<small>规则辅助 · ${GAMES.length} 款</small></button></div>${note('版本 '+VER)}`);
}
// sw：开关；li：显示目前的值，点一下换下一个或打开
const sw=(i,t,fn,on,no)=>`<button role="switch" aria-checked="${!!on}" ${no?'disabled':''} onclick="${fn}">${ic(i)}<span>${t}</span>${no?`<em>${no}</em>`:`<i class="sw ${on?'y':''}"><span class="sr">${on?'已开启':'已关闭'}</span></i>`}</button>`;
const li=(i,t,fn,v,dis)=>`<button ${dis?'disabled':''} onclick="${fn}">${ic(i)}<span>${t}</span><em>${v||''} ›</em></button>`;
function openSettings(){
 const g=(t,...a)=>`<div class="lbl">${t}</div><div class="sl">${a.join('')}</div>`;
 sheet(`<h2 class="lh"><span>设置</span><span class="hb"><button class="btn" onclick="openMenu()">← 返回菜单</button></span></h2>
 ${g('主持',sw('vote','逐人记票<small>记录谁投谁，自动算票</small>','togTally()',tallyOn),li('edit','自定义板子<small>自选角色和人数，保存后在“全部”里</small>','openCB()',cbList().length?`已存 ${cbList().length} 个`:'新建'))}
 ${g('外观',li('theme','主题','togTheme(1)',THEMES[theme][0]),li('pic','角色画风',"setArt(nextArt());openSettings()",ARTS[artSkin]),sw('eye','大字模式','togBig()',bigOn))}
 ${g('语音',li('vol','语音播报','openVoice()',TTS?voiceOn?'已开启':'已关闭':'此浏览器不支持'))}
 ${g('帮助',li('redo','重看新手引导<small>首夜、首个白天各点 1 次</small>','guideAgain()'),li('warn','错误记录<small>出错时自动记下，可复制发出去</small>','openErrs()',errs().length?errs().length+' 条':'无'))}`);
}
// 关着自动朗读时也能调语速：每一步的“朗读口令”按钮同样用它
function openVoice(){sheet(`<h2 class="lh"><span>${ic('vol')} 语音播报</span><span class="hb"><button class="btn" onclick="openSettings()">← 返回设置</button></span></h2><div class="sl">${[sw('vol','口令语音播报<small>每到新的一步自动朗读</small>','togVoice()',voiceOn,TTS?'':'此浏览器不支持'),li('vol','播报语速','voiceRateNext()',`${RATE_N[RATES.indexOf(voiceRate)]}（${voiceRate}×）`,!TTS),li('vol','试听语音','voiceTry()',voiceStat(),!TTS),li('book','没有声音怎么办','voiceHelp()')].join('')}</div>`);}
// 回首页：对局照常保留，首页最上面可“继续本局”
function goHome(){if(TTS)spStop();close_();home=true;render();scrollTo(0,0);}
function goGame(){home=false;render();scrollTo(0,0);}
const nowStep=()=>{try{if(S.night){const st=stepsOf(),i=Math.min(S.n.step,st.length-1);return ` · ${STEPS[st[i]]().t} ${i+1}/${st.length}`;}const f=dayFlow().find(x=>!x.done);return f?' · '+f.t:'';}catch(e){return '';}};
const resumeBar=()=>pristine()&&!S.n.step?'':`<button class="btn pri resume" onclick="goGame()">继续本局<small>${BD().name} · ${S.win?'已结束':label()+nowStep()+` · 存活 ${S.seats.filter(x=>!x.dead).length} 人`}</small></button>${note(S.log.length?'选新板子时，本局会存入历史对局。':'选新板子时，本局已录入的内容会清空。')}`;
// 底部“上一步”：退回本局上一个操作（不会退到上一局）；夜里第一步只在刚从白天进来时可退
const sameUndo=w=>{const u=undo[undo.length-1];return !!u&&u.includes(`"id":"${S.id}"`)&&(!w||S.day>1&&u.includes('"night":false'));};
function goBack(){doUndo();toast('已返回上一步');}
function doUndo(){if(!undo.length)return;const {names,host,id}=S;S=norm(JSON.parse(undo.pop()));undoDirty='pop';home=false;S.names=names;S.host=host;
 if(S.id!==id)saveHist(loadHist().filter(g=>g.id!==S.id)); // 撤销“新开一局”：这一局又在进行，从历史移出
 save();close_();render();toast('已撤销');}
function newGame(){sheet(`<h2>${ic('redo')} 选择板子</h2>${pristine()?'':note(S.log.length?'当前对局会存入历史对局。':'当前录入将清空。')}${againBtn()}${boardsHTML()}`);}
// 同一批人、同一个板子再来一局：名字和主持人本来就保留，这里省掉选板子
const againBtn=()=>!home&&BOARDS[S.board]&&!pristine()?`<button class="btn pri again" onclick="startGame('${S.board}')">${ic('redo')} 同一个板子再来一局<small>${BD().name} · 玩家名字和主持人保留</small></button>`:'';
// 板子人数概要：4神 4民 4狼
const bdSum=b=>{const c={};for(const[k,v]of Object.entries(b.cnt)){const x=(R[k]||{}).c||'o';c[x]=(c[x]||0)+v;}return [['god','神'],['villager','民'],['wolf','狼'],['third','第三方']].filter(([x])=>c[x]).map(([x,n])=>c[x]+n).concat(Object.keys(c).filter(x=>!['god','villager','wolf','third'].includes(x)).map(x=>c[x]+'其他')).join(' · ');};
const bdBtn=([k,b])=>`<button class="btn bd ${!home&&S.board===k?'act cur':''}" ${!home&&S.board===k?'aria-current="true"':''} style="--bd:url(img/bd/${b.bg||k}.webp)" onclick="startGame('${k}')"><span class="bn">${b.name}</span><small>${bdSum(b)}</small><span class="bi">${Object.keys(b.cnt).filter(x=>x!=='villager'&&x!=='wolf').slice(-4).map(x=>`<img src="${ip(x)}" alt="">`).join('')}</span>${!home&&S.board===k?'<em class="cu">✓ 当前</em>':''}</button>`;
// 常用板子：固定这几个，其余收进“更多板子”；当前板子也算常用
const TOPB=['hybrid','wkguard','mech','xiyou','worldcup','avengers'];
function topBoards(){const a=[...TOPB];if(!home&&!a.includes(S.board))a.push(S.board);return a;}
// 分类：入门＝常见神职；进阶＝多一个新角色；特殊＝规则或胜负和平常不同
const BDC={easy:['std9','open6','dark6','cloud6','fast10','std','hguard','hybrid','wkguard','demon','beauty','magician','wkdream'],spec:['mech','masq','xiyou','worldcup','avengers','agarg','agargg','fox9','ww8','ww15','cfox10','cfox','cfoxcrow','hunt6','hunt10','mask10','agar10','agd10']};
const BDT={top:'常用',all:'全部',easy:'入门',mid:'进阶',spec:'特殊'};
let bdTab='top';
const bdIn=(k,t=bdTab)=>t==='all'||(isCB(k)?t==='top'&&topBoards().includes(k):false)||!isCB(k)&&((t==='top'?topBoards().includes(k):t==='mid'?!BDC.easy.includes(k)&&!BDC.spec.includes(k):BDC[t].includes(k)));
const boardsHTML=()=>{const t=topBoards(),ks=[...t,...Object.keys(BOARDS).filter(k=>!t.includes(k))];
 return `<div class="chips" role="group" aria-label="板子分类">${Object.entries(BDT).map(([k,n])=>`<button data-t="${k}" class="${k===bdTab?'on':''}" aria-pressed="${k===bdTab}" onclick="setBd('${k}')">${n}${k==='top'?'':' '+ks.filter(x=>bdIn(x,k)).length}</button>`).join('')}</div><div class="bds">${ks.filter(k=>bdShow(k)||(!home&&S.board===k)).map(k=>{const d=isCB(k)&&cbList().find(x=>x.k===k);return bdBtn([k,d?cbBoard(d):BOARDS[k]]).replace('<button ',`<button data-k="${k}" ${bdIn(k)?'':'hidden'} `);}).join('')}</div>`;};
// 自定义板子编辑器：window._cb 是正在编辑的板子
function openCB(k){const d=k&&cbList().find(x=>x.k===k);
 window._cb=d?JSON.parse(JSON.stringify(d)):{k:'c_'+Date.now().toString(36),name:'我的板子 '+(cbList().length+1),cnt:{seer:1,witch:1,hunter:1,guard:1,villager:4,wolf:3,wolfking:1},city:false,noSh:false,self1:false,isNew:true};drawCB();}
function drawCB(keep){const d=window._cb,why=cbWhy(d),b=cbBoard(d),my=cbList();
 const seg=(f,a,bb)=>`<div class="seg"><button class="btn ${d[f]?'':'on'}" aria-pressed="${!d[f]}" onclick="cbSet('${f}',false)">${a}</button><button class="btn ${d[f]?'on':''}" aria-pressed="${!!d[f]}" onclick="cbSet('${f}',true)">${bb}</button></div>`;
 const chip=k=>{const n=d.cnt[k]||0;return `<div class="cb ${n?'on':''}"><img src="${ip(k)}" alt=""><b>${R[k].n}</b><span class="st"><button class="btn" aria-label="${R[k].n}减一" ${n?'':'disabled'} onclick="cbAdd('${k}',-1)">−</button><i>${n}</i><button class="btn" aria-label="${R[k].n}加一" ${n>=8||(k!=='villager'&&k!=='wolf'&&n>=1)?'disabled':''} onclick="cbAdd('${k}',1)">+</button></span></div>`;};
 const g=cbCamp(d,'god'),v=cbCamp(d,'villager'),w=cbCamp(d,'wolf');
 sheet(`<h2 class="lh"><span>${ic('edit')} 自定义板子</span><span class="hb"><button class="btn" onclick="openSettings()">← 返回设置</button></span></h2>${my.length?`<div class="cbm">${my.map(x=>`<button class="btn ${x.k===d.k?'on':''}" onclick="openCB('${x.k}')">${xesc(x.name)}</button>`).join('')}<button class="btn ${d.isNew?'on':''}" onclick="openCB()">＋ 新建</button></div>`:''}
  <label class="fld"><span>名字</span><input id="cbn" maxlength="16" placeholder="例如：周六 12 人局" value="${xesc(d.name)}" oninput="window._cb.name=this.value;cbFoot()"></label>
  <div class="rl"><span>胜负</span>${seg('city','屠边','屠城')}<span>警长</span>${seg('noSh','有警长','无警长')}<span>女巫首夜</span>${seg('self1','不可自救','可自救')}</div>
  ${[['god','神职'],['villager','平民'],['wolf','狼人']].map(([c,t])=>`<h3 class="ch ${c}">${t}</h3><div class="cbs">${CBR[c].map(chip).join('')}</div>`).join('')}
  <div class="bsum" id="cbf"></div>`,keep);cbFoot();}
function cbFoot(){const d=window._cb,why=cbWhy(d),b=cbBoard(d),e=$('#cbf');if(!e)return;
 const nm={guard:'守卫',wolf:'狼人',beauty:'狼美人',witch:'女巫',seer:'预言家',hunter:'猎人',wolfking:'狼王',demon:'恶魔',hybrid:'混血儿',knight:'骑士',idiot:'白痴'};
 e.innerHTML=`<p>${cbNum(d)} 人 · ${cbCamp(d,'god')} 神 · ${cbCamp(d,'villager')} 民 · ${cbCamp(d,'wolf')} 狼　${why?`<span class="bad">${why}</span>`:'<span class="ok">✓ 可以开局</span>'}</p>
  <p class="sm">夜里顺序自动排好：${b.n2.filter(x=>x!=='close'&&x!=='dawn').map(k=>nm[k]||k).join(' → ')||'—'}${b.n1.length!==b.n2.length?'（首夜另确认 '+b.n1.filter(x=>!b.n2.includes(x)).map(k=>nm[k]||k).join('、')+' 身份）':''}</p>
  <div class="cbb">${d.isNew?'':`<button class="btn danger" onclick="cbDel()">删除</button>`}<button class="btn pri" ${why?'disabled':''} onclick="cbSave()">保存并开局</button></div>`;}
function cbSet(f,v){window._cb[f]=v;drawCB(true);}
function cbAdd(k,x){const c=window._cb.cnt,n=Math.max(0,Math.min(8,(c[k]||0)+x));if(n)c[k]=n;else delete c[k];drawCB(true);}
function cbSave(){const d=window._cb;d.name=String(d.name||'').trim();if(cbWhy(d))return toast(cbWhy(d));const o={k:d.k,name:d.name,cnt:Object.fromEntries(Object.entries(d.cnt).filter(([,v])=>v>0)),city:!!d.city,noSh:!!d.noSh,self1:!!d.self1};
 const a=cbList().filter(x=>x.k!==o.k);a.push(o);try{localStorage.setItem(CBK,JSON.stringify(a));}catch(e){return toast('保存失败：本机存储已满');}
 startGame(o.k);}
function cbDel(){const d=window._cb;sheet(`<h2>删除“${xesc(d.name)}”？</h2>${note('只删除这个自定义板子，已经打完的历史对局不受影响。')}<div class="pkf"><button class="btn" onclick="drawCB()">取消</button><button class="btn danger" onclick="cbDel2()">删除</button></div>`);}
function cbDel2(){const k=window._cb.k,d=cbList().find(x=>x.k===k),use=S.board===k||loadHist().some(g=>g.board===k)||loadLt().some(g=>g.board===k);try{localStorage.setItem(CBK,JSON.stringify(cbList().filter(x=>x.k!==k)));}catch(e){}if(use&&d)cbKeep([d]);else delete BOARDS[k];close_();render();toast('已删除自定义板子');}
function setBd(t){bdTab=t;document.querySelectorAll('.chips button').forEach(b=>{const o=b.dataset.t===t;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o);});document.querySelectorAll('.bds .bd').forEach(b=>{b.hidden=!bdIn(b.dataset.k);});}
// 假面之夜抽神职：随机抽或自己点三张；换掉的神职已录过身份就清掉，自动补的平民重新补
const drawT=()=>Object.keys(BD().cnt).filter(k=>BD().draw.includes(k)).map(k=>R[k].n).join('、');
function openDraw(d){const b=BD();if(!b.draw||S.day!==1||!S.night)return toast('过了首夜就不能改了');
 window._dr=d||b.draw.filter(k=>cntOf(k));const n=window._dr.length;
 sheet(`<h2>${ic('edit')} 本局抽到哪三张神职？</h2>${note('只给法官看。可以让 App 随机抽，也可以实际抽牌后在这里点出来。')}<div class="opts dr">${b.draw.map(k=>`<button class="btn ${window._dr.includes(k)?'pri':''}" aria-pressed="${window._dr.includes(k)}" onclick="drawTap('${k}')">${R[k].n}</button>`).join('')}</div>
  <div class="pkf"><button class="btn" onclick="drawRnd()">${ic('redo')} 随机抽三张</button><button class="btn pri" ${n===3?'':'disabled'} onclick="drawOk()">确定（${n}/3）</button></div>`);}
function drawTap(k){const d=window._dr;openDraw(d.includes(k)?d.filter(x=>x!==k):[...d,k]);}
function drawRnd(){const a=[...BD().draw];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}openDraw(BD().draw.filter(k=>a.slice(0,3).includes(k)));}
function drawOk(){const d=window._dr;if(d.length!==3)return;close_();upd(()=>{const out=BD().draw.filter(k=>!d.includes(k));if(S.seats.some(s=>out.includes(s.role))||BD().draw.some(k=>d.includes(k)&&!cntOf(k)))S.seats.forEach(s=>{if(out.includes(s.role)||s.role==='villager')s.role=null;});
 const n=S.n;if(out.includes('seer'))n.check=null;if(out.includes('witch')){n.anti=false;n.poison=null;}if(out.includes('guard'))n.guard=null;S.draw=BD().draw.filter(k=>d.includes(k));});}
// 误点可从菜单“撤销上一步”找回
function startGame(k){const {names,host}=S;close_();archive();tmReset();home=false;snap();{const d=cbList().find(x=>x.k===k);if(d)regB(d);}S=Object.assign(fresh(k),{names,host},BOARDS[k].custom?{cbd:BOARDS[k].custom}:{});settle();toast('已开新局：'+BD().name);voiceCheck();if(BD().draw)openDraw();} // settle：新局也按板子整理一次，和刷新后读出的一致
function copyLog(id){
 const g=id?hist(id):S;if(!g)return;
 const t=[`【狼人杀法官记录】${bdName(g)}${id?' '+when(g):''}`,...(hostOf(g)?['主持人：'+hostOf(g)]:[]),...(g.win?['结果：'+winText(g.win)]:[]),...g.seats.map(s=>`${s.n}号${g.names[s.n-1]?' '+g.names[s.n-1]:''} ${s.role?R[s.role].n:'-'}${s.badge?' 🎖':''}${s.dead?`（${s.at}${CAUSE[s.dead]}）`:''}`),'','过程：',...g.log.map(l=>`[${l.t}] ${l.x.split('｜').join('\n　　　　')}`)].join('\n');
 const done=r=>toast(r?'已复制到剪贴板':'复制失败');
 // 局域网 http 下没有 navigator.clipboard，退回 execCommand
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(()=>done(true),()=>done(copyFallback(t)));
 else done(copyFallback(t));
}
function copyFallback(t){
 const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
 document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,t.length);
 let r=false;try{r=document.execCommand('copy');}catch(e){}
 a.remove();return r;
}
/* ---------- 发言计时 ---------- */
// end 是到点的时间戳（0=未在走），切到后台或刷新后仍然准
// 时长固定：只有警长发言 2 分钟，其余（含所有人的遗言，警长也是）一律 1 分 30 秒
const TDS=[120,90],tmDur=i=>BD().sec||TDS[i]; // 快言快语：每人 15 秒
// 换了板子，时长跟着变；正在走的计时停下
function tmSync(){tms.forEach((t,i)=>{const d=tmDur(i);if(t.dur!==d){t.dur=d;t.left=d*1e3;t.end=0;}});}
const tmLow=t=>Math.min(3e4,t.dur*1e3/3); // 快到时间：最后 30 秒；15 秒的只看最后 5 秒
// 两个计时器 2:00 和 1:30；同一时间只走一个，开始一个会暂停另一个
let tms=[{dur:120,left:120e3,end:0},{dur:90,left:90e3,end:0}],tmInt=0;
const TML=['警长发言','玩家发言·遗言']; // 第 1 个给警长发言（120 秒），第 2 个给其他玩家发言和所有人的遗言（90 秒）
const tmLeft=t=>t.end?Math.max(0,t.end-Date.now()):t.left;
const tmText=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function tmSave(){try{localStorage.setItem('lrs-timer',JSON.stringify(tms));}catch(e){}}
let tmPick={at:'',i:1}; // 手动选的计时；换了发言人就自动跟着换
const tmAuto=()=>{const r=tms.findIndex(t=>t.end);if(r>=0)return r;const at=S.day+'|'+talkCur();if(tmPick.at===at)return tmPick.i;
 if(!S.night&&['news','words'].includes((dayFlow().find(x=>!x.done)||{}).k))return 1; // 遗言一律 1 分 30 秒
 return talkTm(talkCur());};
function tmSet(i){tms.forEach(x=>{if(x.end){x.left=tmLeft(x);x.end=0;}});tmPick={at:S.day+'|'+talkCur(),i};tmSave();tmDraw();}
const timerHTML=()=>`<div id="tmx">${tmOne(tms[tmAuto()],tmAuto())}</div>`; // 只显示一个：轮到警长自动换成 2 分钟
const tmPct=(t,l)=>Math.round(l/t.dur)/10;
function tmOne(t,i){
 const l=tmLeft(t),run=!!t.end&&l>0,fresh=!t.end&&t.left===t.dur*1e3,
  wd=fresh&&i===1&&!S.night&&S.d&&S.d.n&&(dayFlow().find(x=>!x.done)||{}).k==='words'?S.d.n:0; // 放逐遗言还没开始：和死讯遗言一样只有一个大按钮
 return `<div class="tm ${l<=0?'over':l<=tmLow(t)?'low':''}${wd?' tm0':''}" id="tm${i}"><div class="tms">${[1,0].map(k=>`<button class="${k===i?'on':''}" aria-pressed="${k===i}" onclick="tmSet(${k})">${(k?'玩家·遗言 ':'警长 ')+tmText(tms[k].dur*1e3)}</button>`).join('')}</div><b>${l<=0?'时间到':tmText(l)}</b><i class="tmp" aria-hidden="true"><i style="width:${tmPct(t,l)}%"></i></i><div class="tb"><button class="btn" onclick="tmReset(${i});tmDraw()">重置</button><button class="btn ${run?'':'act'}" onclick="tmGo(${i})">${run?'暂停':l<=0?(tmNext()?'下一位':'重新计时'):wd?`开始 ${wd}号 的遗言`:'开始'}</button></div></div>`;
}
function tmDraw(){const e=$('#tmx'),i=tmAuto();if(e)e.innerHTML=tmOne(tms[i],i);}
const tmPrev=[0,0];
function tmTickOn(){clearInterval(tmInt);tmInt=setInterval(tmTick,200);}
function tmTick(){
 const i=tms.findIndex(t=>t.end),t=tms[i];
 if(!t){clearInterval(tmInt);return;}
 const l=tmLeft(t);
 if(l<=0){t.end=0;t.left=0;clearInterval(tmInt);tmSave();tmDraw();if(!S.night)tmAlarm();return;}
 if(!S.night&&tmPrev[i]>tmLow(t)&&l<=tmLow(t))tmBuzz(2); // 最后 30 秒：震动 2 下
 tmPrev[i]=l;
 const e=$('#tm'+i);if(e){e.querySelector('b').textContent=tmText(l);e.querySelector('.tmp i').style.width=tmPct(t,l)+'%';e.classList.toggle('low',l<=tmLow(t));} // 最后 30 秒数字变红
}
const tmNext=()=>S.night?0:lwDead()?lwNext():(dayFlow().find(x=>!x.done)||{}).k==='words'?0:talkCur();
function tmGo(i){
 if(tmLeft(tms[i])<=0&&tmNext())return lwDead()?lwStep(1):talkStep(1); // 时间到点“下一位”：换到下一个发言人
 if(i===1&&lwDead()&&!lwGoing&&(lwOk(lwDead())||{i:-1}).i<0)return lwStep(1); // 遗言还没开始，点“开始”就从第一位说起
 tmPick={at:S.day+'|'+talkCur(),i}; // 开始、暂停都留在这个计时，不自动跳走
 const t=tms[i],l=tmLeft(t),go=!(t.end&&l>0);
 tms.forEach(x=>{if(x.end){x.left=tmLeft(x);x.end=0;}});
 if(go){t.end=Date.now()+(l>0?l:t.dur*1e3);tmTickOn();}
 tmSave();tmDraw();
}
// 不带参数则全部重置
function tmReset(i){tms.forEach((t,k)=>{if(i===undefined||k===i){t.end=0;t.left=t.dur*1e3;}});tmSave();}
// 静音提示：手机、平板震动 n 下（电脑和 iPhone 不支持震动，不提示）
function tmBuzz(n){try{navigator.vibrate&&navigator.vibrate(Array.from({length:n*2-1},(_,k)=>k%2?150:350));}catch(e){}}
// 发言时间到：震动 2 下
function tmAlarm(){tmBuzz(2);}
try{
 const a=JSON.parse(localStorage.getItem('lrs-timer')); // v24 只存了一个计时器
 (Array.isArray(a)?a:[a]).slice(0,2).forEach((t,i)=>{
  if(!t||!(t.left>=0)||!(t.end>=0))return;
  const d=tmDur(i),x=tms[i]={dur:d,left:Math.min(t.left,d*1e3),end:0}; // 时长固定，旧存档里改过的时长不再沿用
  if(t.end&&t.end<=Date.now())x.left=0;else if(t.end&&t.end-Date.now()<=d*1e3)x.end=t.end;
 });
 if(tms.some(t=>t.end))tmTickOn();
}catch(e){}

/* ---------- 逐人记票（默认关：只点被放逐的人） ---------- */
let tallyOn=true;try{tallyOn=localStorage.getItem('lrs-tally')!=='0';}catch(e){} // 默认开：记录谁投谁
function togTally(){tallyOn=!tallyOn;try{localStorage.setItem('lrs-tally',tallyOn?'1':'0');}catch(e){}render();openSettings();}
/* ---------- 遗言规则：夜里出局的玩家有没有遗言（放逐出局的都有） ---------- */
// 遗言：首夜出局的玩家和被放逐的玩家有遗言
const nightWords=()=>lastNight().length>0&&S.day===1;
/* ---------- 屏幕常亮 ---------- */
// 需要 https 或 localhost；切到后台会被系统释放，回到前台或点屏幕时重新申请
let wake=null,wakeWarned=false,wakeMsg=false;
const wakeBar=()=>wakeMsg?`<div class="wkb" role="status"><span>屏幕常亮没开成：手机开着省电模式时会自动锁屏</span><button class="ib" aria-label="关闭提示" onclick="wakeMsg=false;render()">×</button></div>`:'';
async function holdWake(){
 if(wake||!navigator.wakeLock||document.visibilityState!=='visible')return;
 try{
  const w=await navigator.wakeLock.request('screen');
  if(wake)return w.release();
  wake=w;w.addEventListener('release',()=>{if(wake===w)wake=null;});wakeMsg=false;
 }catch(e){if(!wakeWarned&&!home&&navigator.userActivation&&navigator.userActivation.hasBeenActive){wakeWarned=wakeMsg=true;/* 不马上重画：等下一次操作时再显示，免得页面突然下移点错 */}}
}
document.addEventListener('visibilitychange',holdWake);
document.addEventListener('pointerup',holdWake);
holdWake();

/* ---------- 备份与恢复 ---------- */
// 导出的文件保存在本机（下载或“存储到文件”），不上传到任何地方
const BK='lrs-backup-at',SETK=['lrs-voice','lrs-voice-rate','lrs-tally','lrs-inv'];
const bkAt=()=>{try{return +localStorage.getItem(BK)||0;}catch(e){return 0;}};
const bkDue=()=>loadHist().length>=15&&Date.now()-bkAt()>7*864e5;
function bkData(){const set={};SETK.forEach(k=>{try{const v=localStorage.getItem(k);if(v!==null)set[k]=v;}catch(e){}});
 return {app:'lrs-werewolf',v:1,ver:VER,at:Date.now(),game:S,history:loadHist(),stats:loadLt(),boards:cbList(),boardsOld:cbOld(),names:nmOwn(),settings:set};}
function bkName(){const d=new Date(),p=x=>String(x).padStart(2,'0');return `狼人杀备份-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;}
async function exportBackup(){const name=bkName();await giveFile(name,JSON.stringify(bkData()),()=>{try{localStorage.setItem(BK,String(Date.now()));}catch(e){}openBackup();});}
async function giveFile(name,text,done=()=>{}){
 // 手机上用系统分享面板（可“存储到文件”），电脑上直接下载
 try{const f=new File([text],name,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});done();return toast('已导出：'+name);}
 }catch(e){if(e&&e.name==='AbortError')return;}
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);done();toast('已导出：'+name);
}
function openBackup(){const t=bkAt();
 sheet(`<h2>${ic('save')} 备份与恢复</h2>${note('对局、历史对局、玩家名字和设置只存在这台设备的浏览器里，清除浏览器数据就没了。导出的备份文件也只存在本机，不会上传。')}
  ${row('上次导出',t?when({end:t}):'<i>从未导出</i>')}${row('历史对局',loadHist().length+' 局')}${row('长期成绩',loadLt().length+' 局')}
  <div class="opts" style="margin-top:12px"><button class="btn pri" onclick="exportBackup()">${ic('save')} 导出备份文件</button><button class="btn" onclick="pickBackup()">${ic('folder')} 从文件导入</button></div>
  ${note(`导入：当前对局先存入历史对局，再换成备份里的对局；历史对局按局合并，保留最近 ${HMAX} 局和收藏的；长期成绩也按局合并，全部保留。导入后可用“撤销上一步”回到导入前。`)}
  <div class="lbl" style="margin-top:16px"><strong>几位主持人合并成绩</strong></div><div class="opts"><button class="btn" onclick="exportScores()">${ic('save')} 导出成绩<small>发给另一位主持人</small></button><button class="btn" onclick="pickBackup(askMerge)">${ic('folder')} 合并成绩<small>选对方发来的文件</small></button></div>
  ${note('合并只加进对方的成绩，同一局不会重复算；你的当前对局、历史对局、名字和设置都不变。对方发来的成绩文件或备份文件都可以用。')}`);}
function pickBackup(fn=askImport){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
 i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>fn(String(r.result));r.onerror=()=>toast('读取失败');r.readAsText(f);};i.click();}
// 合并别的主持人的成绩：只并入长期成绩，当前对局、历史对局、名字和设置都不动。同一局（编号相同）只算一次
async function exportScores(){if(!statGames().length)return toast('还没有对局');
 const d=new Date(),p=x=>String(x).padStart(2,'0'),h=fullGames().filter(g=>g.id!==S.id||g.win).map(ltPack),has=new Set([...h.map(g=>g.id),S.id]);
 await giveFile(`狼人杀成绩-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`,JSON.stringify({app:'lrs-werewolf',kind:'scores',v:1,ver:VER,at:Date.now(),boards:cbAll(),stats:[...h,...loadLt().filter(g=>!has.has(g.id))]}));}
function mergeRead(t){let d;try{d=JSON.parse(t);}catch(e){return null;}
 if(!d||d.app!=='lrs-werewolf'||!Array.isArray(d.stats)&&!Array.isArray(d.history))return null;
 const cb=cbReg([d.boards,d.boardsOld,d.game&&d.game.cbd].flat());
 const raw=[],put=f=>{try{raw.push(f());}catch(e){}},full=[...(Array.isArray(d.history)?d.history:[]),...(d.game&&d.game.win?[{...d.game,end:d.at}]:[])];
 full.forEach(g=>put(()=>BOARDS[g.board]?ltPack(g):g));(Array.isArray(d.stats)?d.stats:[]).forEach(g=>raw.push(g));
 const lt=new Map(loadLt().map(g=>[g.id,g])),own=new Set([S.id,...loadHist().map(g=>g.id)]),seen=new Set(),r={cb,at:+d.at||0,add:[],upd:[],dup:0,bad:0};
 raw.forEach(g=>{if(!g||typeof g.id!=='string'||seen.has(g.id))return;seen.add(g.id);const o=ltOk(g);if(!o){r.bad++;return;}
  if(own.has(o.id))r.dup++;else if(!lt.has(o.id))r.add.push(o);else if(!lt.get(o.id).win&&o.win)r.upd.push(o);else r.dup++;});
 const know=new Set([...NMG,...NMX,...nmOwn(),...statGames().flatMap(g=>g.names.map(n=>cleanName(String(n||''))))]);
 r.names=[...new Set(r.add.flatMap(g=>g.s.map(x=>x[0])).filter(n=>n&&!know.has(n)))];return r;}
function askMerge(t){const r=mergeRead(t);
 if(!r)return sheet(`<h2>无法合并</h2>${note('这不是本应用导出的成绩或备份文件，或者文件已损坏。')}<div class="pkf"><button class="btn" onclick="openBackup()">返回</button></div>`);
 window._mg=r;const n=r.add.length+r.upd.length;
 sheet(`<h2>${n?`并入 ${n} 局成绩？`:'没有新的成绩'}</h2>${r.at?row('文件导出时间',when({end:r.at})):''}${row('新的对局',r.add.length+' 局')}${r.upd.length?row('补上胜负结果',r.upd.length+' 局'):''}${row('你已经有的',r.dup+' 局，不会重复算')}${r.bad?row('不能并入',r.bad+' 局'):''}
  ${r.bad?note('不能并入的局，用的是你手机上没有的自定义板子，或者数据不完整。'):''}${r.names.length?note(`<b>第一次出现的名字：</b>${r.names.slice(0,20).map(xesc).join('、')}${r.names.length>20?` 等 ${r.names.length} 个`:''}。同一个人如果写法不同，会算成两个人。`):''}
  ${note('只并入统计用的成绩。当前对局、历史对局、玩家名字和设置都不变。')}<div class="pkf"><button class="btn" onclick="openBackup()">${n?'取消':'返回'}</button>${n?`<button class="btn pri" onclick="doMerge()">并入 ${n} 局</button>`:''}</div>`);}
function doMerge(){const r=window._mg;if(!r)return;window._mg=null;const l=loadLt(),new_=[...r.add,...r.upd],ids=new Set(new_.map(g=>g.id)),old=l.filter(g=>ids.has(g.id));
 cbKeep(r.cb.filter(b=>new_.some(g=>g.board===b.k)));if(!saveLt([...new_,...l.filter(g=>!ids.has(g.id))]))return openBackup();window._mgU={ids,old};
 sheet(`<h2>${ic('save')} 已并入 ${new_.length} 局</h2>${row('长期成绩现在共',loadLt().length+' 局')}${note('统计、搭档和座位胜率都已经算进去。并错了文件，现在就可以撤销。')}<div class="pkf"><button class="btn" onclick="undoMerge()">撤销这次合并</button><button class="btn pri" onclick="setRange('all')">${ic('chart')} 看统计</button></div>`);}
function undoMerge(){const u=window._mgU;if(!u)return;window._mgU=null;saveLt([...u.old,...loadLt().filter(g=>!u.ids.has(g.id))]);openBackup();toast('已撤销合并');}
function parseBackup(t){try{const d=JSON.parse(t,(k,v)=>typeof v==='string'&&k!=='lrs-inv'?v.replace(/[<>]/g,''):v),g=d&&d.game;
 if(d&&d.app==='lrs-werewolf')d.cb=cbReg([d.boards,d.boardsOld,g&&g.cbd].flat()); // 当前对局用自定义板子的备份，换手机也要能导入
 if(!d||d.app!=='lrs-werewolf'||!g||!Array.isArray(g.seats)||!BOARDS[g.board]||g.seats.length!==(BOARDS[g.board].np||12)||!Array.isArray(g.log))return null;
 d.history=histOk(d.history);return d;}catch(e){return null;}}
function askImport(t){const d=parseBackup(t);
 if(!d&&/"kind":"scores"/.test(t))return askMerge(t); // 选错入口：成绩文件直接走合并
 if(!d)return sheet(`<h2>无法导入</h2>${note('这不是本应用导出的备份文件，或者文件已损坏。')}<div class="pkf"><button class="btn" onclick="openBackup()">返回</button></div>`);
 window._bk=d;const g=d.game;
 sheet(`<h2>导入这份备份？</h2>${row('导出时间',when({end:d.at}))}${row('对局',`${bdName(g)} · 第${g.day}${g.night?'夜':'天'}`)}${row('历史对局',d.history.length+' 局')}${Array.isArray(d.stats)?row('长期成绩',d.stats.length+' 局'):''}
  ${note('当前对局会先存入历史对局；导入后可用“撤销上一步”回到导入前。')}<div class="pkf"><button class="btn" onclick="openBackup()">取消</button><button class="btn pri" onclick="doImport()">确认导入</button></div>`);}
function doImport(){const d=window._bk;if(!d)return;window._bk=null;
 archive();snap();
 {const own=cbList(),add=cbReg(d.boards).filter(x=>!own.some(y=>y.k===x.k));if(add.length)try{localStorage.setItem(CBK,JSON.stringify([...own,...add]));}catch(e){}cbKeep(d.cb);cbHeal(d.history);}
 const fav=new Set([...loadHist(),...d.history].filter(g=>g.star).map(g=>g.id)),seen=new Set(),all=[...d.history,...loadHist()].map(g=>fav.has(g.id)?{...g,star:1}:g).filter(g=>!seen.has(g.id)&&seen.add(g.id)).sort((a,b)=>(b.end||0)-(a.end||0));
 S=norm(JSON.parse(JSON.stringify(d.game)));ltAdd(all.filter(g=>g.id!==S.id));ltMerge(d.stats);
 saveHist(all.filter(g=>g.id!==S.id));
 Object.entries(d.settings||{}).forEach(([k,v])=>{if(SETK.includes(k)&&typeof v==='string')try{localStorage.setItem(k,v);}catch(e){}});
 if(Array.isArray(d.names)){const own=nmOwn();nmKeep([...own,...d.names]);nmKeep(nmOwn());}
 loadPrefs();home=false;close_();settle();toast('已导入备份');}

/* ---------- 口令语音播报 ---------- */
// 用设备自带的语音（断网可用）；刀口等号码不念，由法官比划
const TTS=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance),RATES=[.8,1,1.2,1.4];
let voiceOn=false,voiceRate=1,spoke='',booted=false;
function loadPrefs(){try{tallyOn=localStorage.getItem('lrs-tally')!=='0';voiceOn=localStorage.getItem('lrs-voice')==='1';const r=+localStorage.getItem('lrs-voice-rate');voiceRate=RATES.includes(r)?r:1;}catch(e){}}
// 朗读：按一次播放，再按一次暂停，再按继续。暂停用“记住念到哪、停掉、从那里接着念”，各家浏览器都可靠
let sp={key:'',text:'',pos:0,state:'idle',u:null};
function spText(key,raw){const e=key==='step'?$('.wiz .say'):$(`.wiz .say [data-sp="${key}"]`);if(!e)return '';if(!raw&&key==='step'&&e.dataset.tts)return e.dataset.tts;const c=e.cloneNode(true);
 c.querySelectorAll('button').forEach(b=>b.remove());if(key==='step')c.querySelectorAll('.ln').forEach(l=>l.append('\n'));
 if(!raw)c.querySelectorAll('em.k').forEach(x=>x.textContent='这名');c.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));
 return c.textContent.replace(/（[^）]*）/g,'').replace(/[“”]/g,'').replace(/……/g,'，').replace(/([。？！])，/g,'$1').replace(/\s+/g,' ').trim();}
const sayText=()=>spText('step');
const spkLbl=key=>sp.key===key&&sp.state==='playing'?'暂停':sp.key===key&&sp.state==='paused'?'继续':'朗读';
function spkBtn(key,what){if(!TTS)return '';const l=spkLbl(key);return `<button class="btn sb ${l!=='朗读'?'on':''}" data-spk="${key}" onclick="spkTap('${key}')" aria-label="${l}${what||R[key]?.n||''}">${ic('vol')} ${l}${what&&l==='朗读'?what:''}</button>`;}
function drawSpk(){document.querySelectorAll('[data-spk]').forEach(b=>{const k=b.dataset.spk,l=spkLbl(k),w=k==='step'?'口令':'';b.innerHTML=`${ic('vol')} ${l}${w&&l==='朗读'?w:''}`;b.classList.toggle('on',l!=='朗读');});}
function spPlay(t,base){const old=sp.u;sp.u=null;if(old||speechSynthesis.speaking)speechSynthesis.cancel();if(!t){sp.state='idle';return drawSpk();}
 const vs=speechSynthesis.getVoices(),v=vs.find(x=>/^zh[-_](CN|Hans)/i.test(x.lang))||vs.find(x=>/^zh/i.test(x.lang)),u=new SpeechSynthesisUtterance(t);
 if(vs.length&&!v){sp.state='idle';window._said=t;drawSpk();return toast('本机没有中文语音，读不出口令：请在系统设置里添加“中文（简体）”语音');} // 只有英文语音时会静音，直接提示
 u.lang='zh-CN';u.rate=voiceRate;if(v)u.voice=v;
 u.onboundary=e=>{if(sp.u===u)sp.pos=base+(e.charIndex||0);};
 u.onend=u.onerror=()=>{if(sp.u===u){sp.u=null;sp.state='idle';sp.pos=0;drawSpk();}};
 sp.u=u;sp.state='playing';window._said=t;speechSynthesis.speak(u);drawSpk();}
function spStop(){const u=sp.u;sp.u=null;sp.state='idle';sp.pos=0;if(u)speechSynthesis.cancel();drawSpk();}
function spkTap(key){if(!TTS)return;
 if(sp.key===key&&sp.state==='playing'){const u=sp.u;sp.u=null;sp.state='paused';if(u)speechSynthesis.cancel();return drawSpk();}
 if(sp.key===key&&sp.state==='paused')return spPlay(sp.text.slice(sp.pos),sp.pos);
 sp.key=key;sp.text=spText(key);sp.pos=0;spPlay(sp.text,0);}
function speak(){if(!TTS)return;sp.key='step';sp.text=sayText();sp.pos=0;spPlay(sp.text,0);}
// 换到新的一步：先停掉上一步的朗读；开启自动播报时念新的一步（刚打开页面不自动念，浏览器也不允许）
function autoSpeak(){if(home||!S.night){if(sp.state!=='idle'&&TTS)spStop();return;}const k=S.id+'|'+S.day+'|'+S.n.step;if(k===spoke)return;spoke=k;if(!TTS)return;if(booted&&voiceOn)speak();else if(sp.state!=='idle')spStop();}
function togVoice(){voiceOn=!voiceOn;try{localStorage.setItem('lrs-voice',voiceOn?'1':'0');}catch(e){}if(TTS&&!voiceOn)spStop();openVoice();if(voiceOn)toast('已开启：每到新的一步自动朗读');}
const RATE_N=['慢','正常','较快','快'];
// 中文语音检测：有就报名字，没有就教怎么装
const zhVoice=()=>{if(!TTS)return null;const vs=speechSynthesis.getVoices();return vs.find(x=>/^zh[-_](CN|Hans)/i.test(x.lang))||vs.find(x=>/^zh/i.test(x.lang))||null;};
const voiceStat=()=>{if(!TTS)return '此浏览器不支持';const v=zhVoice();return v?'中文语音：'+v.name.replace(/^Microsoft /,'').replace(/ Online.*$/,'').replace(/ - .*$/,''):speechSynthesis.getVoices().length?'未找到中文语音':'语音还在加载';};
function voiceTry(){if(!zhVoice()&&speechSynthesis.getVoices().length)return voiceHelp();spStop();spPlay('女巫请睁眼。你有一瓶解药，是否使用？',0);}
function voiceHelp(){sheet(`<h2>${ic('vol')} 添加中文语音</h2>${note('朗读用的是设备自带的语音，断网也能用。没有中文语音时读不出口令，按下面的方法添加后，重新打开本页：')}
 <div class="chk"><ul><li><b>Windows：</b>设置 → 时间和语言 → 语音 → 添加语音 → 中文（简体，中国）</li><li><b>安卓：</b>设置 → 系统 → 语言和输入法 → 文字转语音 → 选 Google，下载“中文（中国）”</li><li><b>iPhone / iPad：</b>设置 → 辅助功能 → 朗读内容 → 声音 → 中文，下载一个声音</li><li><b>Mac：</b>系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音 → 中文</li></ul></div>
 ${note('当前：'+voiceStat())}<div class="opts" style="margin-top:12px"><button class="btn" onclick="openVoice()">← 返回语音播报</button></div>`);}
let voiceWarned=false; // 开着语音播报却没有中文语音：开局时提醒一次
function voiceCheck(){if(voiceWarned||!voiceOn||!TTS)return;const vs=speechSynthesis.getVoices();if(vs.length&&!zhVoice()){voiceWarned=true;toast('本机没有中文语音，读不出口令：菜单 → 设置 → 没有声音怎么办');}}
// 大字模式：整个界面放大，夜里光线暗也看得清
// 主题：默认蓝白，可换绿白或经典（棕色夜间 / 米色白天）
// 主题：名称、手机状态栏颜色（经典随昼夜变，留空）
const THEMES={blue:['蓝白','#eaf1fb'],green:['绿白','#e9f5ee'],classic:['经典','']};
let theme='blue';try{const t=localStorage.getItem('lrs-theme');if(Object.keys(THEMES).includes(t))theme=t;}catch(e){}
const paintTheme=()=>['blue','green'].forEach(k=>document.documentElement.classList.toggle(k,k===theme));paintTheme();
// 角色画风：经典 / 夏日派对 / Motor（图在 img/summer/、img/motor/，文件名与经典相同）
const ARTS={classic:'经典',summer:'夏日派对',motor:'Motor'},artOk=v=>ARTS.hasOwnProperty(v)?v:'classic',nextArt=()=>{const k=Object.keys(ARTS);return k[(k.indexOf(artSkin)+1)%k.length];};
let artSkin='classic';try{artSkin=artOk(localStorage.getItem('lrs-art'));}catch(e){}document.documentElement.dataset.art=artSkin;
const ip=k=>`img/${artSkin==='classic'?'':artSkin+'/'}${k}.png`;
const getArt=()=>{try{if(artSkin!=='classic')navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage(artSkin));}catch(e){}}; // 选了经典以外的画风：整套图存进离线缓存
getArt();
function setArt(v){document.documentElement.dataset.art=artSkin=artOk(v);try{localStorage.setItem('lrs-art',artSkin);}catch(e){}getArt();render();toast(`已切换：${ARTS[artSkin]}画风`);}
// 主题下拉：蓝白 / 绿白 / 经典
function setTheme(v){if(!Object.keys(THEMES).includes(v)||v===theme)return;theme=v;try{localStorage.setItem('lrs-theme',v);}catch(e){}paintTheme();render();toast('已切换：'+THEMES[v][0]+'主题');}
function togTheme(again){const k=Object.keys(THEMES);setTheme(k[(k.indexOf(theme)+1)%k.length]);if(again)openSettings();}
let bigOn=false;try{bigOn=localStorage.getItem('lrs-big')==='1';}catch(e){}
document.documentElement.classList.toggle('big',bigOn);
function togBig(){bigOn=!bigOn;try{localStorage.setItem('lrs-big',bigOn?'1':'0');}catch(e){}document.documentElement.classList.toggle('big',bigOn);render();openSettings();}
// 新手引导：只在首夜和首个白天，各点 1 次。首夜圈首个发动技能的神职或狼人，首个白天圈第一个要录的（上警）；圈的是真按钮，亲手点 1 次就完成
let guideDone=true,guideSeen='';try{const v=localStorage.getItem('lrs-guide');guideDone=v==='1';guideSeen=v==='n'||v==='d'?v:'';}catch(e){} // 存档：1 全部完成，n 只看过夜里的，d 只看过白天的
const guidePh=()=>S.night?'n':'d';
const guideAt=()=>{if(home||S.day!==1||S.win)return null;const k=stepsOf()[S.n.step];if(S.night&&(!R[k]||R[k].c==='villager'))return null; // 只录身份的一步、混血儿和野孩子不算
 return [...document.querySelectorAll(S.night?'.wiz .btn':'.dayw .sg.c .btn')].find(b=>!b.disabled&&!b.closest('.wf')&&/^pick/.test(b.getAttribute('onclick')||''))||null;};
const guideDue=()=>!guideDone&&guideSeen!==guidePh()&&!document.getElementById('guide')&&!$('#bg').classList.contains('show')&&!!guideAt();
function guideTry(){if(!guideDone&&guideDue())setTimeout(()=>{if(guideDue())guide();},400);}
const guideSave=v=>{guideDone=v==='1';guideSeen=v==='n'||v==='d'?v:'';try{localStorage.setItem('lrs-guide',v);}catch(e){}};
function guideEnd(tap){const g=document.getElementById('guide'),e=guideAt();if(g)g.remove();guideSave(!tap||guideSeen&&guideSeen!==guidePh()?'1':guidePh());if(tap&&e)e.click();}
function guide(){const old=document.getElementById('guide');if(old)old.remove();
 const e=guideAt();if(!e)return;const row=e.closest('.row'),what=row?row.querySelector('span').textContent.replace(/ ?\d+\/\d+$/,''):'',btn=e.textContent.trim(),num=what?what+'的号码':'号码',cur=S.night?null:dayFlow().find(x=>!x.done),[t,d]=S.night?[`轮到${R[stepsOf()[S.n.step]].n}发动技能`,`先照念口令，再点 1 次圈出的“${btn}”，录入${num}。<br>之后每个身份都一样：念口令 → 点选号码 → 下一步。`]:[cur.k==='el'?'天亮了，先竞选警长':'现在：'+cur.t,`先照念口令，再点 1 次圈出的“${btn}”，录入${num}。<br>之后照流程往下：写着“现在”的就是这一步，做完点最下面的按钮。`];
 e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),below=r.bottom<innerHeight*.55,p=`left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px`;
 const g=document.createElement('div');g.id='guide';g.setAttribute('role','dialog');g.setAttribute('aria-label','新手引导');
 g.innerHTML=`<div class="gh" style="${p}"></div><button class="gt" style="${p}" aria-label="${e.textContent.trim()}${what}" onclick="guideEnd(1)"></button><div class="gc" style="${below?`top:${Math.min(r.bottom+16,innerHeight-240)}px`:`bottom:${Math.min(innerHeight-r.top+16,innerHeight-240)}px`}"><small>新手引导</small><b>${t}</b><p>${d}</p><div class="gb"><button class="btn" onclick="guideEnd()">跳过</button></div></div>`;
 document.documentElement.append(g);g.querySelector('.gt').focus({preventScroll:true});} // 挂在 html 上，不受大字模式缩放影响
addEventListener('resize',()=>{if(document.getElementById('guide'))guide();});
function guideAgain(){close_();guideSave('0');if(guideAt())guide();else toast(S.day===1&&!home&&!S.win?'走到下一个要录入的步骤时，会再引导一次':'下一局的首夜和首个白天，会再引导一次');}
function voiceRateNext(){voiceRate=RATES[(RATES.indexOf(voiceRate)+1)%RATES.length];try{localStorage.setItem('lrs-voice-rate',String(voiceRate));}catch(e){}openVoice();}

/* ---------- 西游杀状态面板 ---------- */
function xyPanel(){const x=XY(),now=k=>S.night?huntRes(k).filter(r=>r.got).map(r=>r.c):[];
 const line=k=>{const t=x[k],s=one(k),nw=now(k),aw=t.awake||(S.night&&woke(k));
  return `<div class="xr"><b>${LEAD[k]}${s&&s.dead?'<small>已出局</small>':''}</b>${'ABC'.split('').map(c=>{const on=!!t[c]||nw.includes(c),sub=t[c]?`第${t[c]}夜得`:nw.includes(c)?'今晚得':'未得';
   return `<span class="${on?'on':''}">${c} ${TR[k][c]}<small class="f">${TRF[k][c]}</small><small>${sub}</small></span>`;}).join('')}<span class="${aw?'on':''}">觉醒<small>${t.awake?`第${t.awake}夜`:aw?'今晚':t.A&&t.B&&t.C?'下一夜':'未觉醒'}</small></span></div>`;};
 const b=x.bound;
 return `<div class="xyp"><div class="lbl"><strong>西游状态</strong></div>${line('wukong')}${line('erlang')}
  <div class="xi"><span>唐僧<small>${x.tang?x.tang+'号':'未定'}</small></span><span>甘露水<small>${x.gyUsed?'已用':'未用'}</small></span><span>收服<small>${b?b+'号'+(seat(b).dead?' 已出局':''):'未用'}</small></span><span>紫霞上次<small>${x.lastZx?x.lastZx+'号':'—'}</small></span></div></div>`;}

/* ---------- 发言顺序 ---------- */
// S.talk：{k:'day' 白天 | 'police' 警上, dir:1 号码递增 | -1 递减, st:起点, last:旧字段（已不用）, o:顺序, i:当前第几位, day}
// 轮到警长用“警长发言”计时（120 秒），其他人用“玩家发言”（90 秒）
// 遗言时长：全体玩家统一 1 分 30 秒（警长也一样），用下方的玩家计时
let lwGoing=false;
function lwGo(n){lwGoing=true;tmReset(1);tmGo(1);lwGoing=false;}
// 死讯遗言：昨夜出局 2 人以上时随机排先后，逐位倒数。S.lw：{day, o:顺序, i:第几位（-1 还没开始）}
// 没重抽前用对局编号算出随机顺序，刷新、撤销都不会变
const lwHash=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return (h^h>>>13)>>>0;};
const lwOk=a=>S.lw&&S.lw.day===S.day&&[...S.lw.o].sort((x,y)=>x-y).join()===[...a].sort((x,y)=>x-y).join()?S.lw:null;
const lwOrder=a=>lwOk(a)?S.lw.o:[...a].sort((x,y)=>lwHash(S.id+S.day+'|'+x)-lwHash(S.id+S.day+'|'+y));
const lwDead=()=>{const c=S.night?null:dayFlow().find(x=>!x.done);return c&&c.k==='news'&&c.lw||null;}; // 正在死讯遗言阶段：要说遗言的人
const lwCur=()=>{const a=lwDead(),t=a&&lwOk(a);return t&&t.o[t.i]||0;};
const lwNext=()=>{const a=lwDead(),t=a&&lwOk(a);return t&&t.o[t.i+1]||0;};
function lwShuffle(){const a=lwDead();if(!a)return;const o=[...a];for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]];}
 S.lw={day:S.day,o,i:-1};tmReset();save();render();toast(`遗言顺序：${o.join('、')}号`);}
function lwStep(dl){const a=lwDead();if(!a)return;const t=lwOk(a)||{day:S.day,o:lwOrder(a),i:-1};t.i=Math.max(0,Math.min(t.i+dl,t.o.length));S.lw=t;
 if(t.i<t.o.length)lwGo();else tmReset();save();render();}
function lwBox(a){const o=lwOrder(a),i=lwOk(a)?S.lw.i:-1,cur=o[i],nx=o[i+1],n=o.length;
 return `<div class="tk${i<0?' lw0':''}">${n>1?`<div class="tkh"><span>遗言顺序（随机）</span><button class="btn" onclick="lwShuffle()">重抽</button></div>`:''}
  <div class="tko">${o.map((x,j)=>`<span class="${j<i?'done':j===i?'cur':''}">${x}</span>`).join('')}</div>
  <div class="tkn">${cur?`<b>${lab(cur)} 遗言</b><small>${tmDur(1)} 秒 · 第 ${i+1}/${n} 位${nx?`，下一位 ${nx}号`:'，最后一位'}</small>`:i<0?`<b>${lab(o[0])} ${n>1?'先说遗言':'遗言'}</b><small>每人 ${tmDur(1)} 秒，还没开始</small>`:'<b>遗言结束</b>'}</div>
  <div class="tkb"><button class="btn" ${i>0?'':'disabled'} onclick="lwStep(-1)">上一位</button><button class="btn pri" ${i<n?'':'disabled'} onclick="lwStep(1)">${i<0?`开始 ${o[0]}号 的遗言`:nx?`说完，下一位 ${nx}号`:'结束遗言'}</button></div></div>`;}
// 有人被放逐：自动开始 1 分 30 秒遗言倒数（决斗、自爆直接入夜的不算；已分胜负不计时）
function lwAuto(){const d=S.d;if(d&&d.n&&!d.skip&&!S.win&&seat(d.n).dead)lwGo(d.n);}
const lwTime=a=>BD().sec?`（每人 ${BD().sec} 秒）`:'（每人 1 分 30 秒）';
const talkTm=n=>n&&n===chief()?0:1;
function talkTime(){const n=talkCur();if(!n)return;const k=talkTm(n);tmReset(k);tmGo(k);}
const talkPool=k=>(k==='police'?runners():S.seats.filter(s=>!s.dead).map(s=>s.n)).sort((a,b)=>a-b);
const chief=()=>{const c=S.seats.find(s=>s.badge&&!s.dead);return c?c.n:0;};
const talkChief=d=>d.k==='day'?chief():0; // 有警长时由警长选左右方向；警长按座位轮到就发言，只是计时 2 分钟
// 从 st 起按方向排一圈；st 不在名单里时，从它下一个（按方向）开始
function talkFrom(a,st,dir){if(!a.length)return [];let i=a.indexOf(st);
 if(i<0){i=dir>0?a.findIndex(x=>x>st):a.length-1-[...a].reverse().findIndex(x=>x<st);if(i<0||i>=a.length)i=dir>0?0:a.length-1;}
 return a.map((_,k)=>a[((i+dir*k)%a.length+a.length)%a.length]);}
function talkOrder(d){return talkFrom(talkPool(d.k),d.st,d.dir);}
const talkOn=()=>!S.night&&!!S.talk&&S.talk.day===S.day&&S.talk.o.length>0;
const talkGone=n=>S.talk.k==='police'?!present(seat(n))||S.out.includes(n):!!seat(n).dead; // 警上：退水的人跳过
const talkCur=()=>talkOn()&&S.talk.i<S.talk.o.length?S.talk.o[S.talk.i]:0;
const talkNext=()=>{if(!talkOn())return 0;const t=S.talk;for(let j=t.i+1;j<t.o.length;j++)if(!talkGone(t.o[j]))return t.o[j];return 0;};
// 左＝号码递增，右＝号码递减
// 有警长时：昨夜单死，警长选死左/死右（从死者旁边开始）；双死及以上或平安夜，照旧警左/警右（从警长旁边开始）
const talkDead=d=>{const nd=talkChief(d)?lastNight():[];return nd.length===1?nd[0]:0;};
// 死左/死右：从死者旁边开始（警长挨着死者就由警长先说）；警左/警右：从警长旁边开始，警长自然最后
function talkDefault(){const d=window._tk,c=talkChief(d),dd=talkDead(d),a=talkPool(d.k).filter(x=>dd||x!==c),m=dd||c;
 d.st=c?(d.dir>0?a.find(x=>x>m)||a[0]:[...a].reverse().find(x=>x<m)||a.at(-1))||0:a.includes(d.st)?d.st:a[0]||0;}
function openTalk(){const t=S.talk&&S.talk.day===S.day?S.talk:null,pol=electing()&&runners().length>0;
 window._tk={k:t&&(t.k==='day'||pol)?t.k:pol?'police':'day',dir:t?t.dir:1,st:t?t.st:0,last:t?t.last:true};
 if(!t||talkChief(window._tk)||!talkPool(window._tk.k).includes(window._tk.st))talkDefault();drawTalk();}
function drawTalk(keep){const d=window._tk,c=talkChief(d),o=talkOrder(d),pol=electing()&&runners().length>0,dd=talkDead(d),sd=c?(dd?'死':'警'):'';
 sheet(`<h2>${ic('talk')} 发言顺序</h2>
  <div class="seg">${pol?`<button class="btn ${d.k==='police'?'act':''}" onclick="talkSet('k','police')">警上发言</button>`:''}<button class="btn ${d.k==='day'?'act':''}" onclick="talkSet('k','day')">${pol?'全体发言':'白天发言'}</button></div>
  <div class="seg"><button class="btn ${d.dir>0?'act':''}" onclick="talkSet('dir',1)">${sd?sd+'左：':''}号码递增 →</button><button class="btn ${d.dir<0?'act':''}" onclick="talkSet('dir',-1)">← ${sd?sd+'右：':''}号码递减</button></div>
  ${c?note(dd?`昨夜单死（${dd}号），请警长 ${c}号 选死左或死右：从 ${dd}号 旁边开始，依次发言，轮到警长 ${c}号 时计时 2 分钟。`:`${lastNight().length>1?'昨夜双死及以上，':''}请警长 ${c}号 选警左或警右：从 ${c}号 旁边开始发言，警长最后发言（归票）。`):`<div class="lbl"><strong>起点</strong>点号码选第一个发言的人</div>
  <div class="pk">${talkPool(d.k).map(n=>`<button class="${n===d.st?'cur':''}" onclick="talkSet('st',${n})"><b>${n}</b><small>${S.names[n-1]||'&nbsp;'}</small></button>`).join('')}</div>
  <button class="btn" style="width:100%;margin-top:8px" onclick="talkRand()">随机起点和方向</button>`}
  <div class="lbl"><strong>座位图</strong>${o.length?'蓝色先发言，小数字是第几个':'没有可发言的玩家'}</div>${talkRing(o,d)}<div class="tko sr">${o.map(n=>`<span>${n}</span>`).join('')||'<i>没有可发言的玩家</i>'}</div>
  <div class="pkf"><button class="btn" onclick="close_()">取消</button><button class="btn pri" ${o.length?'':'disabled'} onclick="talkGo()">开始发言</button></div>`,keep);}
// 发言座位图：按桌上座位围一圈，箭头是方向
function talkRing(o,d){if(!o.length)return '';
 const N=S.seats.length,P=(n,r)=>{const a=-Math.PI/2+(n-1)*2*Math.PI/N;return [(150+r*Math.cos(a)).toFixed(1),(146+r*Math.sin(a)).toFixed(1)];},w=d.dir>0?1:-1,
  A=x=>{const a=-Math.PI/2+(o[0]-1+x*w)*2*Math.PI/N;return [(150+62*Math.cos(a)).toFixed(1),(146+62*Math.sin(a)).toFixed(1)];},p=A(0),e=A(N/4);
 return `<svg class="tkr" viewBox="0 0 300 292" role="img" aria-label="从 ${o[0]}号 开始，号码${w>0?'递增':'递减'}，共 ${o.length} 人"><defs><marker id="tkm" viewBox="0 0 8 8" markerWidth="5" markerHeight="5" refX="5" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker></defs>
  ${o.length>1?`<path class="ar" d="M${p}A62 62 0 0 ${w>0?1:0} ${e}" marker-end="url(#tkm)"/>`:''}
  ${S.seats.map(s=>{const i=o.indexOf(s.n),[x,y]=P(s.n,116),[u,v]=P(s.n,84);return `<g class="${i===0?'f':i>0?'y':'n'}"><circle cx="${x}" cy="${y}" r="23"/><text x="${x}" y="${+y+6}">${s.n}</text>${i>=0?`<text class="k" x="${u}" y="${+v+4}">${i+1}</text>`:''}</g>`;}).join('')}
  <text class="c" x="150" y="143">${o[0]}号 先发言</text><text class="c2" x="150" y="163">${w>0?'号码递增':'号码递减'} · ${o.length} 人</text></svg>`;}
function talkSet(f,v){const d=window._tk;d[f]=v;if(f==='k'||(f==='dir'&&talkChief(d)))talkDefault();drawTalk(true);}
function talkRand(){const d=window._tk,c=talkChief(d),a=talkPool(d.k).filter(x=>x!==c);if(a.length)d.st=a[Math.floor(Math.random()*a.length)];if(!c)d.dir=Math.random()<.5?1:-1;drawTalk(true);} // 没有警长时连方向一起随机
function talkGo(){const d=window._tk,o=talkOrder(d);if(!o.length)return;S.talk={...d,o,i:0,day:S.day};close_();save();talkTime();render();toast(`${o[0]}号 先发言`);}
function talkStep(dl){if(!talkOn())return;const t=S.talk;let i=t.i;do i+=dl;while(i>=0&&i<t.o.length&&talkGone(t.o[i]));
 if(i<0)return;t.i=Math.min(i,t.o.length);save();
 if(t.i<t.o.length)talkTime();else{tms.forEach(x=>{if(x.end){x.left=tmLeft(x);x.end=0;}});tmSave();}
 render();}
function talkBox(){if(!talkOn())return row('发言顺序','<i>未安排</i>','安排','openTalk()');
 const t=S.talk,cur=talkCur(),nx=talkNext();
 return `<div class="tk"><div class="tkh"><span>${t.k==='police'?'警上发言':'发言顺序'}</span><button class="btn" onclick="openTalk()">重排</button></div>
  <div class="tko">${t.o.map((x,j)=>`<span class="${j<t.i?'done':j===t.i?'cur':''} ${talkGone(x)?'dd':''}">${x}</span>`).join('')}</div>
  <div class="tkn">${cur?`<b>${lab(cur)} 发言</b><small>${TML[talkTm(cur)]} ${tms[talkTm(cur)].dur} 秒 · 第 ${t.i+1}/${t.o.length} 位${nx?`，下一位 ${nx}号`:'，最后一位'}</small>`:'<b>发言结束</b>'}</div>
  <div class="tkb"><button class="btn" ${t.i>0?'':'disabled'} onclick="talkStep(-1)">上一位</button><button class="btn pri" ${cur?'':'disabled'} onclick="talkStep(1)">${nx?`说完，下一位 ${nx}号`:'结束发言'}</button></div></div>`;}

/* ---------- 身份技能速查 ---------- */
const RI={strange:'第一晚预言家（验金水或查杀）；第二晚熊（法官宣布咆哮与否）；第三晚通灵师（验具体身份）；第四晚观星（选三个号码，得知其中毁灭阵营人数）；第五晚起退休。',
 loki:'第一夜法官随机给两个号码：一个是黑法师，一个是复仇者阵营，不说谁是谁。',
 cap:'每晚用盾守护一人（可以守自己，不能连续两晚守同一人），挡黑魔法攻击和狼王的枪；守到被毁灭诅咒的人，盾无效。普通人每晚默投累计 5 票时觉醒：英雄们睁眼互认一次。',
 thor:'雷神之锤整局一次，夜里击毙一人（对美队无效，能破毁灭博士盔甲，点到被诅咒的人反弹回自己）。被黑魔法攻击延迟一晚死亡。第一夜盲选三人献祭，三人都出局后觉醒奥丁神力：每晚点四个号码得知毁灭阵营人数，4 人全中复仇者获胜。',
 doom:'能量盔甲自动免疫一整夜的黑魔法、金水查验或雷神之锤，用过一次失效。第 1–3 夜每晚强化一位黑法师（石像鬼、狼王、狼美人各一次，当晚生效）；每晚可以诅咒一个号码（不重复，可以空过）：盾无效、雷神之锤反弹。第一夜得知献祭号码；第四晚起和黑法师一起刀人。',
 haaland:'好人队长。每晚出招，进攻、防守、补水三选一（进攻对防守，防守得 1 分；防守对补水，补水得 1 分；补水对进攻，进攻得 1 分）；互攻整局一次，出招之外另外发动，点中姆队得 2 分。',
 mbappe:'狼队长，单独行动、不和狼队见面，不参与刀人。每晚和哈队对决出招（三选一）；互攻整局一次，出招之外另外发动，点中哈队得 2 分。被 VAR 查验为好人阵营。',
 var:'每晚选两个号码，得知有没有犯规（不同阵营为犯规）；姆队算好人阵营。',
 referee:'哨子整局一次，判当晚狼刀无效（首夜被刀不能自吹）；每晚可以发一张黄牌（吹哨的那一晚不能发黄牌，二选一），同一人累计两张出局；首夜被刀时可以发一张红卡，直接罚下一人。',
 keeper:'每晚得知目前比分（好人几分对狼人几分）。',
 gkwolf:'狼队一员，和狼队一起刀人；另外每晚单独睁眼得知目前比分。',
 seer:'每晚查验一名玩家：好人还是狼人。',
 medium:'每晚查验一名玩家的具体身份；验到已学习的机械狼，显示它学到的身份。',
 witch:'有一瓶解药、一瓶毒药，各用一次。全程不能自救，同一夜不能同时用两瓶。',
 hunter:'出局时可以开枪带走一名玩家；被毒杀、殉情等情况不能开枪。',
 idiot:'白天被投票放逐时翻牌，视为出局但可继续发言，失去投票权；夜间死亡不能翻牌。',
 guard:'每晚守护一名玩家免受狼刀，可以守自己，不能连续两夜守同一人。同守同救则死亡，挡不住毒药。',
 knight:'白天可翻牌与一名玩家决斗，整局一次：对方是狼人则其出局并直接入夜；对方是好人则骑士出局。',
 magician:'每晚可交换两名玩家的号码，当夜狼刀、毒药、查验作用到交换后的玩家；每个号码整局只能被交换一次。',
 merchant:'整局可交易一次，把查验、毒药或猎枪交给一名玩家：交给好人则其成为幸运儿；交给狼人则黑市商人死亡。',
 dreamer:'每晚必须摄梦一名玩家，梦游者当夜免疫狼刀和毒药；连续两夜摄同一人则其死亡；摄梦人夜间死亡，梦游者一同死亡。',
 villagerWC:'好人队球员（平民），没有技能，白天靠听发言找出狼人，用投票把狼人放逐出局。',
 agargoyle:'狼人阵营，可以自爆。首夜与狼队一起行动后单独睁眼，必须选一名与狼人相邻的好人转化：转化者带着原有技能成为狼人阵营（不能自爆、不占原有坑位），第二晚起被预言家、守墓人查验为狼人；其他狼人全部出局后，转化者失去技能，入狼窝带刀。',
 adreamer:'每晚必须摄取一名玩家（不能连续两晚同一人），梦语者当晚免疫一切夜间伤害。每晚最后睁眼，得知梦语者当晚有没有行动；第二晚起可以让梦语者出局（被梦语出局不能发动技能）。',
 grave:'从第 2 夜起，得知前一天被放逐的玩家是好人还是狼人。',
 fox9:'好人阵营神牌，有九条尾巴：每有一张神牌出局掉两条，每有一张民牌出局掉一条，九条全部掉光则九尾狐出局。每晚最后一个睁眼查看尾巴数量。',
 tamer:'每天天亮，法官与死讯一起公布熊的咆哮状态：驯熊师身边两位玩家（入夜前确定）中有狼人则熊咆哮；没有狼人或驯熊师已出局则不咆哮。',
 diviner:'每晚率先睁眼，可以标记一个号码（整局一次）：当晚狼人只能从被标记的玩家及其左右两位（死活不计）中下刀。',
 bigwolf:'离群的狼人，每晚在狼队之后睁眼，整局可以单独击杀一名玩家一次（发动就必须落刀，不能空刀；先决定发动才知道占卜师是否标记）。与狼队互相认识但夜里不能沟通、看不到对方刀法。不能自爆。',
 hidwolf:'离群的狼人，认识狼同伴，狼同伴不认识他；被预言家查验为好人。不能自爆。狼同伴全部出局后继承刀人权。驯熊师隐狼板：与狼队互不相认、不能刀人，也不会让熊咆哮，狼人全部出局时随之出局。',
 crow:'每晚可以诅咒一名玩家，该玩家在第二天放逐投票中默认多 1 票（法官在放逐公投前公布）。不能连续两晚诅咒同一人。',
 wildchild:'首夜选一名玩家做榜样。榜样没出局前算平民；榜样出局后算狼人，之后和狼队一起刀人。野孩子先于榜样出局则始终是平民。',
 rogue:'民牌，算平民阵营。不受狼美人魅惑影响。被女巫毒后进入中毒状态（法官不宣布），当天发言环节结束后死亡；被猎人枪击后进入负伤状态（法官宣布），第二天发言环节结束后死亡。',
 ghost:'狼人。每晚与狼人一起睁眼刀人，不能自爆，狼队不能刀他。夜里永远不会死：免疫女巫毒药和夜里死亡的猎人的枪。女巫毒他则女巫当夜死亡；预言家验他则预言家当夜死亡（同验同毒时只死女巫）。反伤整局只能发动一次。',
 silencer:'每晚可以禁言一名玩家，被禁言的玩家第二天发言阶段不能说话，只能用肢体动作表达。不能连续两晚禁言同一人。禁言情况与死讯同时公布。',
 stalker:'白天放逐投票后，若潜行者投的玩家没有被放逐出局，潜行者可以在当晚将其暗杀（女巫解药救不了）。整局只能发动一次。',
 butterfly:'每晚可以拥抱一名玩家（整局只能用一次），该玩家当夜的特殊能力失效；若抱到狼人，整个狼队当夜不能刀人。',
 witchhunter:'从第 2 夜起可狩猎一名玩家：是狼人则其天亮死亡，是好人则猎魔人死亡。免疫女巫的毒药。',
 hybrid:'首夜选一名玩家做榜样。属平民阵营，被预言家查验永远是好人。',
 villager:'没有技能，靠发言和投票找出狼人。',
 villagerXY:'没有技能。离齐天大圣最近的猴孙是唐僧（本人不知道；两边一样近取顺时针方向）：被验具体身份为猴孙，放逐投票算 1.5 票（警长投票 1 票），被寻宝点到没有宝物。',
 wolf:'每晚和狼队一起刀一名玩家；白天可以自爆，直接进入黑夜。',
 wolfking:'狼人。出局时可以开枪带走一名玩家；被毒杀等情况不能开枪。',
 demon:'狼人。每晚查验一名玩家是不是神职；夜间免死，狼刀和毒药对其无效。',
 beauty:'狼人。每晚魅惑一名玩家，狼美人出局时被魅惑者一同殉情（被骑士决斗出局不触发）；不能连续两夜魅惑同一人，不能自爆。',
 elder:'狼人，首夜和狼弟互相确认。狼兄出局前，狼弟被查验是好人。',
 younger:'狼人。首夜不入狼窝、不参与狼刀；狼兄出局的当夜觉醒，单独刀一人，之后加入狼队。觉醒前被查验是好人。',
 gargoyle:'狼人，不与狼队相认。每晚查验一名玩家的具体身份；其他狼人全部出局后带刀。不能自爆。',
 mechwolf:'狼人，不入狼窝。整局可学习一名玩家的身份并获得其技能（下一夜起可用）；其他狼人全部出局后带刀。不能自爆。',
 nightmare:'狼人，首夜不与狼队相认。每晚恐惧一名玩家，使其当夜不能使用技能；恐惧到狼人则狼队当夜不能刀人。',
 bloodmoon:'狼人。白天自爆后，当夜所有神职的技能被封印。',
 wukong:'好人领袖。每晚点一个号码寻宝：点到天将得 A 火眼金睛；点到神职得 B 定海神针，当晚立即使用，点中二郎神则其出局；点到平民得 C 镇魔圈，当晚立即使用，护一人及左右共 3 人不被刀（含三尖两刃刀，死者也占位，对自己无效；选自己则只护自己不被狼刀）。每件宝物只能得一次，点到同类或唐僧没有宝物。集齐三件后下一夜觉醒：当晚三件宝物再各用一次（A 验具体身份、B 击杀任意一人、C 同样功能），当晚无敌。',
 zixia:'每晚点一名玩家；点到齐天大圣或二郎神，该领袖当晚可以额外寻宝一次。不能连续两晚点同一人。',
 guanyin:'甘露水整局一次，夜里救当晚被刀的人（只能救别人）；宝瓶咒整局一次，收服一名玩家，白天宣布；被收服者本人不知道，投票跟关阴嬷，关阴嬷出局时一同出局。',
 heixiong:'每晚得知左右两侧最近的存活玩家里有没有二郎神阵营，有就咆哮；唐僧在一侧时，另一侧的结果反转。',
 erlang:'天庭领袖。每晚点一个号码寻宝：点到天将得 A 天眼；点到神职得 B 三尖两刃刀，当晚立即使用，点中齐天大圣则其出局；点到平民得 C 哮天犬，当晚立即使用，封印一人当晚的技能（对齐天大圣无效）。每件宝物只能得一次，点到同类或唐僧没有宝物。集齐三件后下一夜觉醒：当晚三件宝物再各用一次（A 验具体身份、B 击杀任意一人、C 同样功能），之后每晚在天将环节一起刀人。',
 tianbing:'天庭阵营，每晚一起刀一名玩家。不能自爆。',
 dancer:'从第 2 夜起每晚选 3 人共舞（可以选自己），每人整局只进一次舞池。天亮时舞池里人数少的阵营出局（3 人同阵营则无事），解药救不了；舞者在舞池时，舞池 3 人免疫狼刀。免疫女巫毒药。',
 mask:'狼人，不与狼队相认。从第 2 夜起，先询问一名玩家是否在舞池，再可给一人戴面具，使其在共舞计数里阵营反转（可以给自己，不能连续两晚同一人）。免疫女巫毒药；普通狼人全部出局后带刀。'};
Object.assign(RI,{
 whitewolf:'狼人，和狼队一起刀人。白天自爆时可以带走一名玩家，自己和被带走的人都没有出局发言；不带人就和普通狼人自爆一样。被毒杀、被放逐、被枪杀时不能带人。',
 awolfking:'狼人，有两次“狼王爪”。每晚可以把其中一次传给一名还在场的狼队友，同一人只能得到一次；接爪的人就像狼王一样，出局时可以带走一名玩家。没传出去的留给自己，两次都在就能带走两人。被毒杀、死于梦中、殉情、自爆，或是场上最后一狼时不能用。',
 wonder:'每晚第一个睁眼，整局可以选一名其他玩家做幸运儿，给他查验、毒药、守护中的一个（用一次，当晚就能用，也可以留到以后）。选到狼人则狼人得不到技能，奇迹商人天亮出局。',
 cfox:'第三方，不算神职、平民或狼人。狼刀对其无效；被预言家查验显示好人，但天亮出局；毒药、放逐、开枪都能让其出局。狼人或好人达成胜利条件时咒狐还在场，就由咒狐获胜；同一夜和某个阵营一起全部出局，也是咒狐获胜。'});
const CAMP={god:'神职',villager:'平民阵营',wolf:'狼人阵营',third:'第三方阵营'};
const roleInfo=(k,b=S.board)=>b==='xiyou'&&k==='villager'?RI.villagerXY:b==='worldcup'&&k==='villager'?RI.villagerWC:RI[k]||'';
// 身份速查里的板子名：名字没写人数的，前面补上（如 12人预女猎白）
const bdN=x=>/^\d+\s*人/.test(x.name)?x.name:`${x.np||12}人${x.name}`;
function openGuide(b=S.board){const bd=BOARDS[b]||BD();
 sheet(`<h2>${ic('book')} 身份速查</h2><div class="gb">${Object.entries(BOARDS).filter(([k])=>bdShow(k)||k===b).map(([k,x])=>`<button class="btn ${k===b?'act':''}" onclick="openGuide('${k}')">${bdN(x)}</button>`).join('')}</div>
  <div class="lbl"><strong>${bdN(bd)}</strong>${bd.desc}</div><button class="btn rst" onclick="makeRoster('${b}')">${ic('pic')} 存成身份一览图<small>开局前给玩家看本局有哪些角色，也可以发群里预告</small></button>
  <div class="rg">${Object.keys(allCnt(bd)).map(k=>{const r=R[k];return `<div class="${r.c}" role="button" tabindex="0" aria-label="放大 ${r.n}" onclick="zoomRole('${k}','${b}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();zoomRole('${k}','${b}');}"><img src="${ip(pic(k,b))}" alt=""><div><b>${r.n}${bd.cnt[k]>1?` ×${bd.cnt[k]}`:''}<small>${CAMP[r.c]}</small></b><p>${roleInfo(k,b)}</p></div></div>`;}).join('')}</div>
  ${note(b==='xiyou'?'胜负（屠边）：孙悟空、紫霞仙子、关阴嬷、黑熊精全体出局，或平民（含唐僧）全体出局，天庭获胜；二郎神和天将全体出局，好人获胜。':(bd.city?`胜负（屠城）：神职${bd.cnt.villager?'和平民':''}全体出局，狼人获胜；狼人全体出局，好人获胜。`:'胜负（屠边）：神职全体出局或平民全体出局，狼人获胜；狼人全体出局，好人获胜。')+(bd.cnt.cfox?'两边任何一边达成条件时咒狐还在场，咒狐获胜。':'')+(bd.open?'本板明牌：玩家出局时翻开身份牌。':'')+(bd.sec?`每人发言限时 ${bd.sec} 秒。`:'')+(bd.noSh?'本板没有警长。':'')+(bd.self1?'女巫首夜可以自救。':'')+(bd.noK1?'首夜狼人只确认身份，不能刀人。':'')+(bd.draw?'五张神职里抽三张进牌堆，玩家不知道是哪三张；夜里五个神职都照念。':'')+(allMeet(bd)&&!bd.noPar?'所有狼人夜里见面：存活狼人数量大于或等于神职+平民数量时，狼人达成屠城条件获胜。':''))}`);}

// 点角色放大：大图加大字技能说明，可左右翻看本板其他角色；点空白处、关闭或 Esc 返回速查
let zmBack=null;
function zoomRole(k,b){const bd=BOARDS[b],ks=Object.keys(allCnt(bd)),i=ks.indexOf(k),r=R[k],at=d=>ks[(i+d+ks.length)%ks.length];
 let e=$('#zoom');if(!e){zmBack=document.activeElement;e=document.createElement('div');e.id='zoom';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.onclick=x=>{if(x.target===e)zoomOff();};document.body.appendChild(e);}
 e.setAttribute('aria-label',r.n);
 e.innerHTML=`<div class="zc ${r.c}"><img src="${ip(pic(k,b))}" alt="${r.n}"><h2>${r.n}${bd.cnt[k]>1?` ×${bd.cnt[k]}`:''}<small>${CAMP[r.c]}</small></h2><p>${roleInfo(k,b)}</p><div class="zf"><button class="btn" onclick="zoomRole('${at(-1)}','${b}')" aria-label="上一个角色">←</button><button class="btn pri" onclick="zoomOff()">关闭</button><button class="btn" onclick="zoomRole('${at(1)}','${b}')" aria-label="下一个角色">→</button></div></div>`;
 e.querySelector('.pri').focus({preventScroll:true});}
function zoomOff(){const e=$('#zoom');if(!e)return;e.remove();if(zmBack&&zmBack.isConnected)zmBack.focus({preventScroll:true});zmBack=null;}
document.addEventListener('keydown',e=>{if(!$('#zoom'))return;if(e.key==='Escape')zoomOff();else if(e.key==='ArrowLeft'||e.key==='ArrowRight')document.querySelectorAll('#zoom .zf .btn')[e.key==='ArrowLeft'?0:2].click();});

/* ---------- 对局统计 ---------- */
// 只用本机数据：当前对局、历史对局里的完整记录，更早的用长期成绩
function statGames(){const h=fullGames(),has=new Set(h.map(g=>g.id));return [...h,...loadLt().filter(g=>!has.has(g.id)).map(ltOpen)];}
function fullGames(){const h=loadHist();return S.log.length&&!h.some(g=>g.id===S.id)?[{id:S.id,end:Date.now(),board:S.board,day:S.day,win:S.win,names:S.names,host:S.host,seats:S.seats,log:S.log,jk:S.jk||[]},...h]:h;}
// 统计范围：按开局日期（对局编号里带开局时间）算
let stR='all';const STR={month:'本月',last:'上月',quarter:'本季',all:'全部'};
const startAt=g=>{const t=parseInt(String(g.id).slice(0,8),36);return t>16e11&&t<=(g.end||Date.now())+6e4?t:g.end||Date.now();};
function inRange(g,r=stR,now=new Date()){if(r==='all')return true;const d=new Date(startAt(g)),m=(d.getFullYear()-now.getFullYear())*12+d.getMonth()-now.getMonth();
 return r==='month'?m===0:r==='last'?m===-1:d.getFullYear()===now.getFullYear()&&Math.floor(d.getMonth()/3)===Math.floor(now.getMonth()/3);}
const rangeGames=()=>statGames().filter(g=>inRange(g));
function setRange(r){stR=STR[r]?r:'all';openStats();}
const sideOf=s=>{const c=s.role&&R[s.role]&&R[s.role].c;return c==='wolf'?'wolf':c==='third'?'fox':'good';};
const pct=(a,b)=>b?Math.round(a*100/b)+'%':'—';
const rounds=(ph,n)=>n?(ph/2/n).toFixed(1):'—'; // 阶段数折算成平均轮数
const avgDay=a=>a.length?(a.reduce((x,g)=>x+(+g.day||0),0)/a.length).toFixed(1):'—';
const bar2=(g,w,f=0)=>`<div class="sb2">${g+w+f?`<i class="g" style="flex:${g}"></i><i class="w" style="flex:${w}"></i>${f?`<i class="f" style="flex:${f}"></i>`:''}`:''}</div>`;
const winN=(a,k)=>a.filter(g=>g.win&&g.win.side===k).length;
function statsOf(gs){const fin=gs.filter(g=>g.win&&g.win.side),good=fin.filter(g=>g.win.side==='good').length,by={},P=Object.create(null);
 gs.forEach(g=>(by[g.board]=by[g.board]||[]).push(g));
 const P0=n=>P[n]=P[n]||{n:0,w:0,wolf:0,ww:0,sv:0,sg:0,ev:0,ew:0,kn:0,kg:0,xn:0,xg:0,sr:0,sl:0,jn:0,jg:0,fx:0,fw:0};
 fin.filter(g=>g.p).forEach(g=>Object.entries(g.p).forEach(([n,v])=>{const p=P0(n);CK.forEach((k,i)=>p[k]+=v[i]||0);}));
 const full=fin.filter(g=>!g.p);
 full.forEach(g=>g.seats.forEach(s=>{const n=cleanName(String(g.names[s.n-1]||''));if(!n||!s.role)return;const p=P0(n),sd=sideOf(s),won=sd===g.win.side;p.n++;if(won)p.w++;if(sd==='wolf'){p.wolf++;if(won)p.ww++;}else if(sd==='fox'){p.fx++;if(won)p.fw++;}}));
 full.forEach(g=>skillOf(g,P));
 const fox=winN(fin,'fox');return {gs,fin,good,fox,wolf:fin.length-good-fox,by,P};}
// 从对局记录算玩家表现：神民的警长票、放逐票；狼人的夜刀、白天放逐
// 站边率：神民的首轮警长票投给好人、第 1 天放逐票投给狼人的比例（两张票合计，都不含 PK）；投狼率：神民投的放逐票里，投给狼人的比例（不论是否放逐成功）
// 屠神率：狼人在场的夜里，狼刀刀中神职的比例；抗推率：狼人在场的白天，实际放逐出局的是好人的比例
// 存活率：狼人存活的阶段数 / 整局阶段数（一夜一天为一轮）
// 神技率：神职用技能为好人追回轮次的比例——女巫毒药毒狼、猎人开枪带走狼、守卫守中狼刀、摄梦人梦亡狼人（连续两夜摄同一人 / 觉醒摄梦人梦语出局）
const phaseKey=t=>{const m=String(t).match(/第(\d+)(夜|天)/);return m?m[1]*2-(m[2]==='夜'?1:0):0;};
// 首回合放逐：第 1 天的首轮放逐票；更正后重记的只看最后一次
const firstEx=g=>g.log.filter(l=>l.t==='第1天'&&/^放逐投票：/.test(l.x)).pop();
function skillOf(g,P){
 const who=n=>P[cleanName(String(g.names[n-1]||''))],st=n=>g.seats[n-1],on=(s,p)=>!s.dead||phaseKey(s.at)>=p,isGod=s=>!!(s&&s.role&&R[s.role]&&R[s.role].c==='god');
 const wolvesAt=p=>g.seats.filter(s=>s.role&&sideOf(s)==='wolf'&&on(s,p)),ex={},gd={},kf={},dr={};
 const isW=n=>{const t=st(n);return !!(t&&t.role&&sideOf(t)==='wolf');},god=k=>{const s=g.seats.find(x=>x.role===k);return s&&isGod(s)&&who(s.n);};
 const jx=(q,n)=>{if(!q)return;q.jn=(q.jn||0)+1;if(isW(n))q.jg=(q.jg||0)+1;};
 const f1=firstEx(g);
 g.log.forEach(l=>{const p=phaseKey(l.t);
  const v=l.x.match(/^(放逐投票|警长投票)(（PK）)?：([\s\S]*)$/);
  if(v&&v[1]==='警长投票'&&v[2])return; // 站边率只算首轮警长投票
  if(v)return v[3].split('｜').forEach(t=>{const a=t.match(/^(\d+)号 [\d.]+票（(.*)）$/),c=a&&st(+a[1]);if(!c)return;
   a[2].split('、').forEach(w=>{const vs=st(parseInt(w)),q=vs&&vs.role&&sideOf(vs)==='good'&&who(vs.n);if(!q)return;
    if(v[1]==='警长投票'){q.sv++;if(c.role&&sideOf(c)==='good')q.sg++;}else{const h=c.role&&sideOf(c)==='wolf';q.ev++;if(h)q.ew++;if(l===f1){q.sv++;if(h)q.sg++;}}});});
  let j=!g.jk&&l.x.match(/^女巫：.*毒 (\d+)号/);if(j){jx(god('witch'),+j[1]);return;}
  j=l.x.match(/^(\S+) (\d+)号\S* 开枪带走 (\d+)号/);if(j){const sh=st(+j[2]);if(j[1]==='幸运儿')jx(god('merchant'),+j[3]);else if(isGod(sh))jx(who(sh.n),+j[3]);return;}
  j=l.x.match(/^骑士决斗：(\d+)号/);if(j){jx(god('knight'),+j[1]);return;}
  if(!g.jk){j=l.x.match(/^守卫：守 (\d+)号/);if(j){gd[p]=+j[1];return;}
  j=l.x.match(/^摄梦人：摄梦 (\d+)号/);if(j){dr[p]=+j[1];return;}
  j=l.x.match(/^觉醒摄梦人：摄取 (\d+)号.*梦语出局/);if(j){jx(god('adreamer'),+j[1]);return;}}
  const k=l.x.match(/^狼刀：(\d+)号/);if(k)kf[p]=+k[1];
  if(k){const t=st(+k[1]);if(t)wolvesAt(p).forEach(s=>{const q=who(s.n);if(q){q.kn++;if(isGod(t))q.kg++;}});return;}
  const e=l.x.match(/^投票放逐：(\d+)号/);if(e){ex[p]=+e[1];return;}
  if(/^更正：取消/.test(l.x)&&/的放逐|无人放逐/.test(l.x))delete ex[p];});
 (g.jk||[]).forEach(e=>{const s=st(e.n),q=s&&isGod(s)&&who(s.n);if(!q)return;q.jn=(q.jn||0)+1;if((e.e==='kill'&&isW(e.t))||(e.e==='save'&&!isW(e.t)))q.jg=(q.jg||0)+1;});
 Object.entries(gd).forEach(([p,n])=>{const q=god('guard');if(q){q.jn=(q.jn||0)+1;if(kf[p]===n)q.jg=(q.jg||0)+1;}});
 Object.entries(dr).forEach(([p,n])=>{if(dr[p-2]===n)jx(god('dreamer'),n);});
 const L=Math.max(1,...g.log.map(l=>phaseKey(l.t)));
 g.seats.forEach(s=>{const q=s.role&&sideOf(s)==='wolf'&&who(s.n);if(!q)return;const d=s.dead&&phaseKey(s.at);q.sl=(q.sl||0)+L;q.sr=(q.sr||0)+(d?Math.min(L,d-1):L);});
 Object.entries(ex).forEach(([p,n])=>{const t=st(n);if(t&&t.role)wolvesAt(+p).filter(s=>s.n!==n).forEach(s=>{const q=who(s.n);if(q){q.xn++;if(sideOf(t)==='good')q.xg++;}});});}
// 搭档：同一局、同阵营的两个人一起赢了几局（NMX 里的名字不是固定的人，不算）；座位：每个号码的胜负。只算已分胜负的局
function pairsOf(gs){const P={};gs.filter(g=>g.win&&g.win.side).forEach(g=>{
  const a=g.seats.filter(s=>s.role).map(s=>({n:cleanName(String(g.names[s.n-1]||'')),d:sideOf(s)})).filter(x=>x.n&&!NMX.includes(x.n)),seen=new Set();
  a.forEach((x,i)=>a.slice(i+1).forEach(y=>{if(x.d!==y.d||x.n===y.n)return;const ab=[x.n,y.n].sort(),k=ab.join('\n');if(seen.has(k))return;seen.add(k);
   const p=P[k]=P[k]||{ab,n:0,w:0,wolf:0};p.n++;if(x.d===g.win.side)p.w++;if(x.d==='wolf')p.wolf++;}));});
 return Object.values(P).sort((a,b)=>wsc(b)-wsc(a)||b.n-a.n);}
function seatWin(gs){const a=Array.from({length:12},(_,i)=>({s:i+1,n:0,w:0,wolf:0}));
 gs.filter(g=>g.win&&g.win.side).forEach(g=>g.seats.forEach(s=>{const x=a[s.n-1];if(!x||!s.role)return;const d=sideOf(s);x.n++;if(d===g.win.side)x.w++;if(d==='wolf')x.wolf++;}));return a;}
const PMIN=3; // 同阵营不到 3 局的搭档不排名
function pairHTML(gs){const all=pairsOf(gs),a=all.filter(p=>p.n>=PMIN),li=(p,i)=>`<li><i>${i+1}</i><span><b>${xesc(p.ab[0])} + ${xesc(p.ab[1])}</b><small>同是好人 ${p.n-p.wolf} 局 · 同是狼人 ${p.wolf} 局</small></span><em>${pct(p.w,p.n)}<small>${p.w}/${p.n}</small></em></li>`;
 return `<div class="lbl"><strong>最佳搭档</strong>同阵营时一起赢的比例</div>${a.length?`<ol class="pa">${a.slice(0,5).map(li).join('')}</ol>${a.length>5?`<details class="pam"><summary>再看 ${Math.min(a.length,30)-5} 对</summary><ol class="pa">${a.slice(5,30).map((p,i)=>li(p,i+5)).join('')}</ol></details>`:''}`:note(`还没有同阵营满 ${PMIN} 局的两个人。录了玩家名字的对局才算。`)}`;}
function seatWinHTML(gs){const a=seatWin(gs).filter(x=>x.n),e=a.filter(x=>x.n>=PMIN),m=Math.max(0,...e.map(x=>x.w/x.n));if(!a.length)return '';
 return `<div class="lbl"><strong>座位胜率</strong>${e.length&&m?`${e.filter(x=>x.w/x.n===m).map(x=>x.s+'号').join('、')} 赢得最多`:'每个号码赢了几成'}</div><div class="sg12">${a.map(x=>`<span class="${x.n>=PMIN&&m&&x.w/x.n===m?'top':''}"><i>${x.s}号</i><b>${pct(x.w,x.n)}</b><small>${x.w}/${x.n}</small><small>狼 ${x.wolf} 局</small></span>`).join('')}</div>`;}
// 每位玩家：按开局先后的胜负、各板子胜负、对立阵营时对每个人的胜负。NMX 里的名字不是固定的人，不算
function profOf(gs){const P=Object.create(null);[...gs].filter(g=>g.win&&g.win.side).sort((a,b)=>startAt(a)-startAt(b)).forEach(g=>{const a=[],seen=new Set();
  g.seats.forEach(s=>{const n=cleanName(String(g.names[s.n-1]||''));if(!n||!s.role||NMX.includes(n)||seen.has(n))return;seen.add(n);a.push({n,s,d:sideOf(s)});});
  a.forEach(x=>{const p=P[x.n]=P[x.n]||{seq:[],bd:Object.create(null),vs:Object.create(null)},w=x.d===g.win.side,add=(o,k)=>{const q=o[k]=o[k]||{n:0,w:0};q.n++;if(w)q.w++;};
   p.seq.push({w,wolf:x.d==='wolf',fox:x.d==='fox',role:x.s.role,no:x.s.n,board:g.board,at:startAt(g)});add(p.bd,g.board);a.forEach(y=>{if(y.d!==x.d)add(p.vs,y.n);});});});return P;}
const wsc=q=>(q.w+1)/(q.n+2); // 排名用：局数多的更可信，3 胜 3 局不会压过 9 胜 10 局；显示的仍是真实胜率
const streak=a=>{let k=0;while(k<a.length&&a[a.length-1-k].w)k++;return k;};
const bestBd=p=>Object.entries(p.bd).filter(([,q])=>q.n>=PMIN&&q.w*2>=q.n).sort((a,b)=>wsc(b[1])-wsc(a[1])||b[1].n-a[1].n)[0];
// 克星：对立时输给他六成以上；克制：赢他六成以上。各取最明显的一个
const foeOk=q=>q.w*5>=q.n*3;
const foes=p=>Object.entries(p.vs).filter(([,q])=>q.n>=PMIN).sort((a,b)=>wsc(b[1])-wsc(a[1])||b[1].n-a[1].n);
const beatOf=p=>{const x=foes(p)[0];return x&&foeOk(x[1])?x:null;},nemOf=p=>{const l=foes(p).map(([n,q])=>[n,{n:q.n,w:q.n-q.w}]).sort((a,b)=>wsc(b[1])-wsc(a[1])||b[1].n-a[1].n)[0];return l&&foeOk(l[1])?l:null;};
const dots=a=>`<span class="dts" role="img" aria-label="最近 ${a.length} 局，从旧到新：${a.map(x=>x.w?'赢':'输').join('、')}">${a.map(x=>`<i class="${x.w?'y':'n'} ${x.wolf?'w':x.fox?'f':'g'}">${x.w?'胜':'负'}</i>`).join('')}</span>`;
// 统计页玩家卡：走势一行，拿手、克星一行，点名字看全部
function profLine(n,P){const p=P[n];if(!p)return '';const l=p.seq.slice(-10),k=streak(p.seq),b=bestBd(p),x=nemOf(p),t=[b?`拿手 <b>${xesc(bdName({board:b[0]}))}</b> ${b[1].w}/${b[1].n}`:'',x?`克星 <b>${xesc(x[0])}</b> 输 ${x[1].w}/${x[1].n}`:''].filter(Boolean);
 return `<div class="ptr">${dots(l)}${k>2?`<em>${k} 连胜</em>`:''}</div>${t.length?`<p class="pft">${t.map(q=>`<span>${q}</span>`).join('')}</p>`:''}`;}
function foePairs(P){const o=[];Object.entries(P).forEach(([a,p])=>Object.entries(p.vs).forEach(([b,q])=>{if(q.n>=PMIN&&foeOk(q))o.push({a,b,n:q.n,w:q.w});}));return o.sort((x,y)=>wsc(y)-wsc(x)||y.n-x.n);}
function foeHTML(P){const a=foePairs(P),li=(p,i)=>`<li><i>${i+1}</i><span><b>${xesc(p.a)} 克 ${xesc(p.b)}</b><small>对立 ${p.n} 局，${xesc(p.a)} 赢 ${p.w} 局</small></span><em>${pct(p.w,p.n)}</em></li>`;
 return `<div class="lbl"><strong>克星</strong>不同阵营时赢对方六成以上</div>${a.length?`<ol class="pa">${a.slice(0,5).map(li).join('')}</ol>${a.length>5?`<details class="pam"><summary>再看 ${Math.min(a.length,30)-5} 对</summary><ol class="pa">${a.slice(5,30).map((p,i)=>li(p,i+5)).join('')}</ol></details>`:''}`:note(`还没有对立满 ${PMIN} 局、而且胜负分得出的两个人。`)}`;}
// 个人数据图：全部 / 好人 / 狼人各五项，画成五边形。每项存 [次数, 总数]，总数是 0 就是没有记录
// 上警率、抢警徽率、冲锋率、存活率要读过程，只算完整记录；胜率、自爆率看结果，更早的成绩也算
// 抢警徽率：狼人上警且没退水，最后当选警长；冲锋率：狼人的首轮警长票投给狼（警上有狼时才算）、第 1 天放逐票投给好人，两张票合计；自爆率不算不能自爆的狼
const RDX={'':[['存活率','live'],['狼人胜率','wwin'],['投票准确率','vote'],['好人胜率','gwin'],['站边率','side']],good:[['上警率','gpol'],['平民胜率','vil'],['技能准确率','skill'],['站边率','side'],['神职胜率','god']],wolf:[['上警率','wpol'],['抢警徽率','badge'],['冲锋率','rush'],['存活率','wl'],['自爆率','boom']]};
let rd={n:'',sd:'',gk:''};
function rdOf(gs,n){const o={},ro={},add=(k,h,m=1)=>{const q=o[k];q[1]+=m;q[0]+=+h;};Object.values(RDX).flat().forEach(x=>o[x[1]]=[0,0]);
 const fin=gs.filter(g=>g.win&&g.win.side),at=g=>g.seats.find(s=>s.role&&cleanName(String(g.names[s.n-1]||''))===n),nl={live:0,wl:0},st=statsOf(fin).P[n],nums=x=>(x||'').split('、').filter(Boolean).map(Number);if(st){o.vote=[st.ew||0,st.ev||0];o.side=[st.sg||0,st.sv||0];o.skill=[st.jg||0,st.jn||0];}
 fin.forEach(g=>{const s=at(g);if(!s)return;const w=sideOf(s)==='wolf',won=g.win.side===sideOf(s),W=x=>{const q=g.seats[x-1];return !!(q&&q.role)&&sideOf(q)==='wolf';};ro[s.role]=(ro[s.role]||0)+1;if(sideOf(s)==='fox')return;add(w?'wwin':'gwin',won);
  if(!w)add(R[s.role].c==='god'?'god':'vil',won);else if(!NOBOOM.includes(s.role))add('boom',s.dead==='boom');
  if(g.p||!g.log)return;
  const L=Math.max(1,...g.log.map(l=>phaseKey(l.t))),d=s.dead&&phaseKey(s.at),lv=d?Math.min(L,d-1):L;(w?['live','wl']:['live']).forEach(k=>{add(k,lv,L);nl[k]++;});
  const to=l=>{for(const t of l?l.x.slice(5).split('｜'):[]){const a=t.match(/^(\d+)号 [\d.]+票（(.*)）$/);if(a&&a[2].split('、').some(x=>parseInt(x)===s.n))return +a[1];}return 0;},fx=w&&to(firstEx(g));if(fx)add('rush',!W(fx));
  const el=g.log.map(l=>l.x.match(/^警长竞选：上警 ([\d、]+)号(?:，退水 ([\d、]+)号)? → (?:(\d+)号)?/)).filter(Boolean).pop();if(!el)return; // 没录上警名单的不算
  const p=nums(el[1]),q=nums(el[2]),run=p.filter(x=>!q.includes(x));add(w?'wpol':'gpol',p.includes(s.n));if(!w)return;
  if(run.includes(s.n))add('badge',+el[3]===s.n);
  const sv=run.some(W)&&to(g.log.filter(l=>/^警长投票：/.test(l.x)).pop());if(sv)add('rush',W(sv));});
 const gk=Object.keys(ro).filter(k=>R[k].c==='god').map(k=>{const x=statsOf(fin.filter(g=>{const s=at(g);return s&&s.role===k;})).P[n]||{};return [k,[x.jg||0,x.jn||0]];}).filter(x=>x[1][1]);
 return {o,nl,ro,gk};}
function rdHTML(){const {n,sd}=rd,r=rdOf(rangeGames(),n),ax=RDX[sd],W=358,H=sd?250:252,cx=sd?138:218,cy=126,gk=r.gk.find(x=>x[0]===rd.gk),f=x=>x.toFixed(1),pt=(i,k)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [cx+Math.cos(a)*66*k,cy+Math.sin(a)*66*k];},poly=k=>ax.map((_,i)=>pt(i,k).map(f).join()).join(' ');
 const tabs=`<div class="rdt">${[['','全部数据'],['good','好人数据'],['wolf','狼人数据']].map(([k,t])=>`<button class="${k===sd?'on':''}" aria-pressed="${k===sd}" onclick="rdSet('sd','${k}')">${t}</button>`).join('')}</div>`,mine=Object.entries(r.ro).filter(([k])=>!sd||sideOf({role:k})===sd).sort((a,b)=>b[1]-a[1]);
 if(!mine.length)return `<div class="rd ${sd}">${tabs}<p class="rde">${STR[stR]}还没有当${sd==='wolf'?'狼人':'好人'}、又分出胜负的局。</p></div>`;
 const v=ax.map(([t,k])=>{const q=k==='skill'&&gk?gk[1]:r.o[k];return {t,k,q,p:q[1]?q[0]/q[1]:null};}),P=v.map((x,i)=>pt(i,x.p||0).map(f)),pv=x=>x.p===null?'—':Math.round(x.p*100)+'%';
 const lab=v.map((x,i)=>{const [a,b]=pt(i,1),X=a+[0,10,10,-10,-10][i],Y=b+[-32,-8,22,22,-8][i];return `<g text-anchor="${['middle','start','middle','middle','end'][i]}"><text class="rt" x="${f(X)}" y="${f(Y)}">${x.t}</text><text class="rv" x="${f(X)}" y="${f(Y+18)}">${pv(x)}</text></g>`;}).join('');
 const top=mine[0][0],img=`href="${ip(pic(sd==='wolf'?'wolf':sd?'seer':top,'std'))}"`;
 return `<div class="rd ${sd}">${tabs}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${v.map(x=>x.t+' '+(x.p===null?'没有记录':pv(x))).join('，')}">${[.25,.5,.75,1].map(k=>`<polygon class="rg${k===1?' o':''}" points="${poly(k)}"/>`).join('')}${ax.map((_,i)=>{const [x,y]=pt(i,1);return `<line class="rg" x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}"/>`;}).join('')}<polygon class="ra" points="${P.map(p=>p.join()).join(' ')}"/>${P.map((p,i)=>`<circle class="rp${v[i].p===null?' no':''}" cx="${p[0]}" cy="${p[1]}" r="4.5"/>`).join('')}${lab}${sd?`<image ${img} x="242" y="124" width="112" height="112"/>`:`<image ${img} x="14" y="88" width="66" height="66"/><circle class="rav" cx="47" cy="121" r="37"/><text class="rn" x="47" y="178" text-anchor="middle">最常拿</text><text class="rn" x="47" y="194" text-anchor="middle">${R[top].n}</text>`}</svg>
  ${sd==='good'&&r.gk.length>1?`<div class="rdf"><span>技能准确率看哪个身份</span><div>${[['','全部'],...r.gk.map(([k])=>[k,R[k].n])].map(([k,t])=>`<button class="${k===(gk?gk[0]:'')?'on':''}" aria-pressed="${k===(gk?gk[0]:'')}" onclick="rdSet('gk','${k}')">${t}</button>`).join('')}</div></div>`:''}
  <div class="rdn">${v.map(x=>`<span>${x.t} <b>${x.p===null?'没有记录':r.nl[x.k]?`平均活 ${rounds(x.q[0],r.nl[x.k])} 轮`:x.q.join('/')}</b></span>`).join('')}</div>
  <details class="rdh"><summary>每一项怎么算</summary>${sd==='wolf'?'<p><b>抢警徽率</b>：上警后没退水，最后当选警长。</p><p><b>冲锋率</b>：警长票投给狼人，第 1 天放逐票投给好人；两张票合计。警上没有狼人时，警长票不算。</p><p><b>存活率</b>：平均活过整局的几成。</p><p><b>自爆率</b>：不能自爆的狼不算。</p>':`${sd?'':'<p><b>存活率</b>：平均活过整局的几成。</p><p><b>投票准确率</b>：当好人时，放逐票投给狼人（就是统计页的投狼率）。</p>'}<p><b>站边率</b>：当好人时，警长票投给好人，第 1 天放逐票投给狼人；两张票合计。</p>${sd?'<p><b>技能准确率</b>：毒中狼、枪中狼、守住刀口等（就是统计页的神技率）。</p>':''}`}<p>投票的几项要有记票才算得出，PK 轮不算站边和冲锋。上警、抢警徽、冲锋和存活只算有完整记录的局。</p></details></div>`;}
function rdSet(k,v){rd[k]=v;if(k==='sd')rd.gk='';const e=$('#rdw');if(e)e.innerHTML=rdHTML();}
// 个人页：数据图、走势、各板子、搭档、克星
function openPlayer(n,from=''){plFrom=from;const gs=rangeGames(),p=profOf(gs)[n];if(!p)return from?openLeague():openStats();rd={n,sd:'',gk:''};const w=p.seq.filter(x=>x.w).length,l=p.seq.slice(-10),k=streak(p.seq),nm=x=>`<b>${xesc(x)}</b>`;
 const bar=(t,q,s)=>`<div class="pbr"><span>${t}</span><i><i style="width:${Math.round(q.w*100/q.n)}%"></i></i><em>${pct(q.w,q.n)}<small>${s||''}${q.w}/${q.n}</small></em></div>`;
 const md=pairsOf(gs).filter(x=>x.ab.includes(n)&&x.n>=PMIN&&x.w*2>=x.n)[0],bt=beatOf(p),nx=nemOf(p),d=x=>{const t=new Date(x.at);return `${t.getMonth()+1}/${t.getDate()}`;};
 sheet(`<h2 class="lh"><span>${ic('chart')} ${xesc(n)}</span><button class="btn pri" onclick="makeCard('${n}')">${ic('pic')} 生成玩家卡</button></h2><div class="sx x3"><span><b>${p.seq.length}</b>局</span><span><b>${pct(w,p.seq.length)}</b>总胜率</span><span><b>${k}</b>当前连胜</span></div>${note(`${STR[stR]}的成绩`)}<div id="rdw">${rdHTML()}</div>
  <div class="lbl"><strong>最近 ${l.length} 局</strong>最新的在最上面</div><ul class="prl">${[...l].reverse().map(x=>`<li>${dots([x])}<span><b>${R[x.role].n}</b> ${x.no}号 · ${xesc(bdName(x))}</span><small>${d(x)}</small></li>`).join('')}</ul>
  <div class="lbl"><strong>各板子</strong>${bestBd(p)?`最拿手：${xesc(bdName({board:bestBd(p)[0]}))}`:`满 ${PMIN} 局才评最拿手`}</div>${Object.entries(p.bd).sort((a,b)=>b[1].n-a[1].n||b[1].w-a[1].w).map(([b,q])=>bar(xesc(bdName({board:b})),q)).join('')}
  <div class="lbl"><strong>和别人</strong>一起或对立满 ${PMIN} 局才算</div>${md||bt||nx?`<ul class="prv">${md?`<li><i>搭档</i><span>和 ${nm(md.ab.find(x=>x!==n)||n)} 同阵营 ${md.n} 局，赢 ${md.w} 局</span></li>`:''}${bt?`<li><i>克制</i><span>对上 ${nm(bt[0])} ${bt[1].n} 局，赢 ${bt[1].w} 局</span></li>`:''}${nx?`<li><i class="w">克星</i><span>对上 ${nm(nx[0])} ${nx[1].n} 局，输 ${nx[1].w} 局</span></li>`:''}</ul>`:note('局数还不够。')}
  <div class="pkf"><button class="btn" onclick="${plFrom?'openLeague()">← 积分榜':'openStats()">← 对局统计'}</button><button class="btn" onclick="hqNew('${n}')">${ic('find')} 找出全部对局</button></div>`);}
function openStats(){const t=statsOf(rangeGames()),pf=profOf(t.gs),any=t.gs.length||statGames().length;
 sheet(`<h2 class="lh"><span>${ic('chart')} 对局统计</span>${t.gs.length?`<button class="btn pri" onclick="exportXlsx()">${ic('save')} 导出 Excel</button>`:''}</h2>${any?`<div class="gb str">${Object.entries(STR).map(([k,n])=>`<button class="btn ${k===stR?'act':''}" aria-pressed="${k===stR}" onclick="setRange('${k}')">${n}</button>`).join('')}</div>`:''}${t.gs.length?`<button class="btn pk1" onclick="openLeague()">${ic('cup')} 积分榜：玩家胜负排名</button>
  <div class="sx"><span><b>${t.gs.length}</b>局</span><span><b>${t.fin.length}</b>已分胜负</span><span class="g"><b>${pct(t.good,t.fin.length)}</b>好人胜</span><span class="w"><b>${pct(t.wolf,t.fin.length)}</b>狼人胜</span>${t.fox?`<span class="f"><b>${pct(t.fox,t.fin.length)}</b>咒狐胜</span>`:''}<span><b>${avgDay(t.fin)}</b>平均天数</span></div>${bar2(t.good,t.wolf,t.fox)}
  <div class="lbl"><strong>各板子</strong>绿色好人胜，红色狼人胜</div>
  <div class="st2">${Object.entries(t.by).sort((a,b)=>b[1].length-a[1].length).map(([k,a])=>{const f=a.filter(g=>g.win&&g.win.side),g=winN(f,'good'),w=winN(f,'wolf'),x=winN(f,'fox');
   return `<div><b>${bdName({board:k})}</b><small>${a.length} 局 · 好人 ${g} 胜 · 狼人 ${w} 胜 ·${x?` 咒狐 ${x} 胜 ·`:''} 平均 ${avgDay(f)} 天</small>${bar2(g,w,x)}</div>`;}).join('')}</div>
  ${seatWinHTML(t.gs)}${pairHTML(t.gs)}${foeHTML(pf)}
  <div class="lbl"><strong>玩家</strong>点名字看走势、板子和克星</div>${note('小格是最近 10 局，从旧到新：实心是赢，空心是输；红色是当狼人，绿色是当好人。')}
  ${Object.keys(t.P).length?`<div class="st2">${Object.entries(t.P).sort((a,b)=>b[1].n-a[1].n||b[1].w/b[1].n-a[1].w/a[1].n).map(([n,p])=>{const gn=p.n-p.wolf-p.fx,gw=p.w-p.ww-p.fw;return `<div class="pl">${pf[n]?`<button class="pnm" onclick="openPlayer('${n}')"><b>${n}</b><small>${p.n} 局</small><i aria-hidden="true">›</i></button>${profLine(n,pf)}`:`<b>${n}<small>${p.n} 局</small></b>`}<div class="pr"><span><b>${pct(p.w,p.n)}</b>总胜率<small>${p.w}/${p.n}</small></span><span class="g"><b>${pct(gw,gn)}</b>神民胜率<small>${gw}/${gn}</small></span><span class="w"><b>${pct(p.ww,p.wolf)}</b>狼人胜率<small>${p.ww}/${p.wolf}</small></span></div>${gn?`<div class="pr2 g x3"><i>神民</i><span><b>${pct(p.sg,p.sv)}</b>站边率<small>${p.sg}/${p.sv}</small></span><span><b>${pct(p.ew,p.ev)}</b>投狼率<small>${p.ew}/${p.ev}</small></span><span><b>${pct(p.jg,p.jn)}</b>神技率<small>${p.jg}/${p.jn}</small></span></div>`:''}${p.wolf?`<div class="pr2 w x3"><i>狼人</i><span><b>${pct(p.kg,p.kn)}</b>屠神率<small>${p.kg}/${p.kn}</small></span><span><b>${pct(p.xg,p.xn)}</b>抗推率<small>${p.xg}/${p.xn}</small></span><span><b>${pct(p.sr,p.sl)}</b>存活率<small>平均 ${rounds(p.sr,p.wolf)} 轮</small></span></div>`:''}</div>`;}).join('')}</div>${note('站边率：当神民时，警长票投给好人、第 1 天放逐票投给狼人的比例（两张票合计，不含 PK）。神技率：当神职时，用技能为好人追回轮次的比例。追回轮次指技能让狼人出局，或保下当夜被刀的好人：女巫毒狼、救人，猎人、幸运儿枪狼，骑士决斗狼，猎魔人狩猎狼，守卫、美队守中刀口，摄梦人、觉醒摄梦人梦亡狼或挡刀，魔术师换号让刀或毒落到狼，舞者舞池出局狼或免刀，孙悟空定海神针、镇魔圈挡刀，关阴嬷甘露水、收服狼，裁判吹哨、红黄牌罚下狼，雷神之锤击杀狼；每用一次技能算一次。预言家、通灵师等只拿信息的神职不计。投狼率：当神民时投的放逐票，投给狼人的比例；好人是闭眼视角，投给狼人即算，不论最后是否放逐成功（需用“记票”记录）。屠神率：当狼人时，狼刀刀中神职的比例。抗推率：当狼人时，白天实际放逐出局的是好人的比例；狼人是睁眼视角，只算成功放逐。存活率：当狼人时，存活的阶段占整局的比例（一夜一天为一轮），并显示平均存活轮数。')}`:note('录了玩家名字的对局才会统计到人。')}`
  :note(any?`${STR[stR]}还没有对局。`:'还没有对局。新开一局时，上一局会存入历史对局并计入统计。')}${note(`统计本机保存的全部对局${S.log.length?'（含当前对局）':''}，按开局日期归月；完整记录留最近 ${HMAX} 局和收藏的，更早的保留成绩。数据不上传，换手机前请导出备份。`)}
  <div class="pkf"><button class="btn" onclick="openHistory()">← 历史对局</button></div>`);}

/* ---------- 复盘长图 ---------- */
// 在本机画成 PNG，手机上用系统分享（可存相册），电脑上直接下载
const PAL={bg:'#2b2216',card:'#382d1e',ink:'#e4e2da',muted:'#b3aa9a',line:'#55493a',wolf:'#f2a08c',god:'#a9c8ea',villager:'#b9d39a',third:'#d6b0f2',accent:'#bda38b'},WBG={wolf:'#4e2c22',villager:'#34432a',third:'#41304f'},WCK={wolf:'wolf',good:'villager',fox:'third'}; // 结果条的底色、字色
const imgName=g=>{const d=new Date(g.end||Date.now()),p=x=>String(x).padStart(2,'0');return `狼人杀复盘-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.png`;};
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});
function wrapText(c,t,w){const out=[];let line='';for(const ch of [...t]){if(line&&c.measureText(line+ch).width>w){out.push(line);line=ch;}else line+=ch;}out.push(line);return out;}
function fitText(c,t,w){if(c.measureText(t).width<=w)return t;let s=[...t];while(s.length&&c.measureText(s.join('')+'…').width>w)s.pop();return s.join('')+'…';}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
const imgLine=x=>x.replace(/\u{1F396}/gu,'(警长)').replace(/\u{1F3C6}\s*/gu,'');
async function drawReview(g){
 const W=1080,P=56,F=getComputedStyle(document.body).fontFamily,f=(s,b)=>`${b?600:400} ${s}px ${F}`,ks=[...new Set(g.seats.filter(s=>s.role).map(s=>s.role))],im={};
 await Promise.all(ks.map(async k=>{im[k]=await loadImg(`${ip(pic(k,g.board))}`);}));
 const cv=document.createElement('canvas'),c=cv.getContext('2d'),TX=P+150,TW=W-TX-P,LH=42;
 c.font=f(28);const logs=g.log.map(l=>({t:l.t,ls:imgLine(l.x).split('｜').flatMap(x=>wrapText(c,x,TW))}));
 const cw=(W-P*2-16)/2,ch=100,H=P+74+60+(g.win?96:0)+20+Math.ceil(g.seats.length/2)*(ch+12)+40+60+logs.reduce((a,l)=>a+l.ls.length*LH+20,0)+90;
 cv.width=W;cv.height=H;c.textBaseline='top';c.fillStyle=PAL.bg;c.fillRect(0,0,W,H);
 let y=P;c.fillStyle=PAL.ink;c.font=f(52,1);c.fillText('狼人杀 · 对局复盘',P,y);y+=74;
 c.fillStyle=PAL.muted;c.font=f(30);c.fillText(fitText(c,`${bdName(g)} · ${when({end:g.end||Date.now()})} · ${g.day} 天${hostOf(g)?` · 主持人 ${hostOf(g)}`:''}`,W-P*2),P,y);y+=60;
 if(g.win){const k=WCK[g.win.side];c.fillStyle=WBG[k];rrect(c,P,y,W-P*2,76,16);c.fill();c.fillStyle=PAL[k];c.font=f(34,1);c.fillText(fitText(c,winText(g.win),W-P*2-56),P+28,y+19);y+=96;}
 y+=20;c.imageSmoothingEnabled=false;
 g.seats.forEach((s,i)=>{const x=P+(i%2)*(cw+16),yy=y+Math.floor(i/2)*(ch+12),r=s.role&&R[s.role];
  rrect(c,x,yy,cw,ch,14);if(s.dead){c.setLineDash([8,6]);c.strokeStyle=PAL.line;c.lineWidth=2;c.stroke();c.setLineDash([]);}else{c.fillStyle=PAL.card;c.fill();}
  if(r&&im[r.k]){c.globalAlpha=s.dead?.4:1;c.drawImage(im[r.k],x+14,yy+14,72,72);c.globalAlpha=1;}
  const tx=x+100,tw=cw-114;c.font=f(30,1);c.fillStyle=s.dead?PAL.muted:PAL.ink;const no=`${s.n}号`;c.fillText(no,tx,yy+14);let nx=tx+c.measureText(no).width+10;
  const nm=cleanName(String(g.names[s.n-1]||''));if(nm){c.font=f(26);c.fillStyle=PAL.muted;const t=fitText(c,nm,tw-(nx-tx)-(s.badge?80:0));c.fillText(t,nx,yy+18);nx+=c.measureText(t).width+10;}
  if(s.badge){c.font=f(24,1);c.fillStyle=PAL.accent;c.fillText('警长',nx,yy+19);}
  c.font=f(28,1);c.fillStyle=r?PAL[r.c]:PAL.muted;const rn=r?r.n:'未录入';c.fillText(rn,tx,yy+56);
  if(s.dead){const w0=c.measureText(rn).width+12;c.font=f(24);c.fillStyle=PAL.muted;c.fillText(fitText(c,`${s.at}${CAUSE[s.dead]||''}`,tw-w0),tx+w0,yy+60);}});
 y+=Math.ceil(g.seats.length/2)*(ch+12)+40;c.fillStyle=PAL.ink;c.font=f(34,1);c.fillText('过程',P,y);y+=60;
 logs.forEach(l=>{c.font=f(26);c.fillStyle=PAL.muted;c.fillText(l.t,P,y+2);c.font=f(28);c.fillStyle=PAL.ink;l.ls.forEach((t,j)=>c.fillText(t,TX,y+j*LH));y+=l.ls.length*LH+20;
  c.fillStyle=PAL.line;c.fillRect(P,y-10,W-P*2,1);});
 c.font=f(24);c.fillStyle=PAL.muted;c.fillText('狼人杀法官记录 · 本机生成',P,H-P-10);
 return cv;}
let lastImg=null; // {name,blob,url}
/* ---------- 本局总结卡：发群里的一张短图 ---------- */
// 从对局记录里挑每夜每天的关键事件：刀谁、验谁、女巫救毒、警长、放逐、开枪、自爆
function sumRows(g){const tn=n=>cleanName(String(g.names[n-1]||'')),nm=n=>tn(n)?`${n}号 ${tn(n)}`:`${n}号`,rows=[];
 // 记录里号码后面可能已带名字：去掉再统一加，避免重复
 const nn=x=>x.replace(/(\d+)号(\s+[^\s·、，（）：→]+)?/g,(m,n,r)=>nm(+n)+(r&&r.trim()!==tn(+n)?r:'')).replace(/·/g,'（').replace(/（([^）\s、，]+)(?=$|、|，)/g,'（$1）');
 g.log.forEach(l=>{if(/^(身份：|—— |\u{1F3C6}|更正|撤销)/u.test(l.x))return;const x=imgLine(l.x);let it=[];
  let m;
  if(m=x.match(/^狼刀：(.*)/))it.push(m[1]==='空刀'?{c:'k',t:'空刀'}:{c:'k',t:'刀 '+nn(m[1])});
  else if(m=x.match(/^女巫：(.*)/))m[1].split('｜').forEach(p=>{if(/^解药救/.test(p))it.push({c:'g',t:'女巫救 '+nn(p.replace('解药救 ',''))});else if(/^毒/.test(p))it.push({c:'g',t:'女巫毒 '+nn(p.slice(2))});});
  else if(m=x.match(/^(预言家|通灵师)查验：(\d+)号[^→]*→ (.*)/))it.push({c:'g',t:`验 ${nm(+m[2])} · ${m[3]==='狼人'?'狼':m[3]==='好人'?'好人':m[3]}`});
  else if(x==='平安夜')it.push({t:'平安夜'});
  else if(m=x.match(/^昨夜死亡：(.*)/))it.push({t:'出局 '+nn(m[1])});
  else if(m=x.match(/(\d+)号[^→]*当选警长/))it.push({t:nm(+m[1])+' 当选警长'});
  else if(/警徽流失/.test(x))it.push({t:'警徽流失'});
  else if(m=x.match(/^投票放逐：(.*)/))it.push({t:'放逐 '+nn(m[1])});
  else if(/无人放逐|平票/.test(x)&&/放逐/.test(x))it.push({t:'无人放逐'});
  else if(/开枪带走|白狼王带走|自爆|决斗|殉情|撕毁警徽|警徽移交|翻牌|出局/.test(x)&&x.length<=40)it.push({t:nn(x.replace(/^[^：]*自爆：/,'自爆 ').replace(/，直接入夜$/,''))});
  if(!it.length)return;const r=rows[rows.length-1];if(r&&r.t===l.t)r.it.push(...it);else rows.push({t:l.t,it});});
 return rows;}
// 本局亮点：查验出狼、女巫救人毒狼、开枪带走狼人、当选警长
function sumStars(g){const st=[],wolf=n=>{const s=g.seats[n-1];return s&&s.role&&R[s.role].c==='wolf';},by={};
 g.log.forEach(l=>{const x=l.x;let m;
  if(m=x.match(/^(预言家|通灵师)查验：(\d+)号[^→]*→ (.*)/)){if(wolf(+m[2])||m[3]==='狼人')by.seer=(by.seer||0)+1;}
  else if(m=x.match(/^女巫：(.*)/)){if(/解药救/.test(m[1]))by.save=1;const p=m[1].match(/毒 (\d+)号/);if(p&&wolf(+p[1]))by.pw=1;}
  else if(m=x.match(/(\d+)号[^带]*开枪带走 (\d+)号/)){if(wolf(+m[2]))(by.gun=by.gun||[]).push(+m[1]);}});
 const who=k=>g.seats.find(s=>s.role===k),add=(s,t)=>{if(s&&st.length<3&&!st.some(x=>x.s===s))st.push({s,t});};
 if(by.seer)add(who('seer')||who('medium'),`${R[(who('seer')||who('medium')).role].n} · 验出 ${by.seer} 狼`);
 if(by.save||by.pw)add(who('witch'),`女巫 · ${[by.save?'救人':'',by.pw?'毒狼':''].filter(Boolean).join(' + ')}`);
 (by.gun||[]).forEach(n=>{const s=g.seats[n-1];add(s,`${s.role?R[s.role].n:''} · 带走 1 狼`);});
 const ch=g.seats.find(s=>s.badge&&!s.dead);if(ch)add(ch,`${ch.role?R[ch.role].n+' · ':''}警长存活`);
 return st;}
async function drawSummary(g){
 const W=1080,P=52,F=getComputedStyle(document.body).fontFamily,f=(s,b)=>`${b?600:400} ${s}px ${F}`,rows=sumRows(g),stars=sumStars(g),im={};
 const ks=[...new Set([...stars.map(x=>x.s.role),g.win?{wolf:'wolf',good:'villager',fox:'cfox'}[g.win.side]:null].filter(Boolean))];
 await Promise.all(ks.map(async k=>{im[k]=await loadImg(ip(pic(k,g.board)));}));
 const cv=document.createElement('canvas'),c=cv.getContext('2d'),LX=P+128,TW=W-LX-P,CH=54,GP=12;
 c.font=f(28);const lay=rows.map(r=>{let x=0,y=0;const ps=r.it.map(it=>{const w=Math.min(TW,c.measureText(it.t).width+32);if(x&&x+w>TW){x=0;y+=CH+GP;}const p={...it,x,y,w};x+=w+GP;return p;});return {...r,ps,h:y+CH};});
 const nights=new Set(g.log.filter(l=>/夜$/.test(l.t)).map(l=>l.t)).size,days=new Set(g.log.filter(l=>/天$/.test(l.t)).map(l=>l.t)).size;
 const H=P+70+56+(g.win?120:0)+56+lay.reduce((a,r)=>a+r.h+36,0)+(stars.length?56+250:0)+80+P;
 cv.width=W;cv.height=H;c.textBaseline='top';c.fillStyle=PAL.bg;c.fillRect(0,0,W,H);c.imageSmoothingEnabled=false;
 let y=P;c.fillStyle=PAL.ink;c.font=f(52,1);c.fillText('狼人杀 · 本局总结',P,y);y+=70;
 c.fillStyle=PAL.muted;c.font=f(28);c.fillText(fitText(c,`${bdName(g)} · ${g.seats.length} 人 · ${when({end:g.end||Date.now()})} · ${nights} 夜 ${days} 天${hostOf(g)?` · 主持人 ${hostOf(g)}`:''}`,W-P*2),P,y);y+=56;
 if(g.win){const k=g.win.side==='fox'?'cfox':WCK[g.win.side];c.fillStyle=WBG[WCK[g.win.side]];rrect(c,P,y,W-P*2,100,20);c.fill();
  if(im[k])c.drawImage(im[k],P+18,y+6,88,88);c.fillStyle=PAL[WCK[g.win.side]];c.font=f(38,1);c.fillText(fitText(c,winText(g.win),W-P*2-150),P+124,y+28);y+=120;}
 c.fillStyle=PAL.muted;c.font=f(28);c.fillText('每夜每天',P,y);y+=56;
 lay.forEach(r=>{c.font=f(30,1);c.fillStyle=/夜$/.test(r.t)?'#b9b4e8':'#f0c674';c.fillText(r.t,P,y+11);
  r.ps.forEach(p=>{c.fillStyle=PAL.card;rrect(c,LX+p.x,y+p.y,p.w,CH,12);c.fill();c.font=f(28);c.fillStyle=p.c==='k'?PAL.wolf:p.c==='g'?PAL.god:PAL.ink;c.fillText(fitText(c,p.t,p.w-32),LX+p.x+16,y+p.y+12);});
  y+=r.h+18;c.fillStyle=PAL.line;c.fillRect(P,y,W-P*2,2);y+=18;});
 if(stars.length){y+=10;c.fillStyle=PAL.muted;c.font=f(28);c.fillText('本局亮点',P,y);y+=46;const cw=(W-P*2-2*20)/3;
  stars.forEach((st,i)=>{const x=P+i*(cw+20);c.fillStyle=PAL.card;rrect(c,x,y,cw,230,20);c.fill();if(im[st.s.role])c.drawImage(im[st.s.role],x+cw/2-56,y+14,112,112);
   c.textAlign='center';c.fillStyle=PAL.ink;c.font=f(30,1);const nm=cleanName(String(g.names[st.s.n-1]||''));c.fillText(fitText(c,`${st.s.n}号${nm?' '+nm:''}`,cw-20),x+cw/2,y+136);
   c.font=f(25);c.fillStyle=PAL.muted;c.fillText(fitText(c,st.t,cw-20),x+cw/2,y+182);c.textAlign='left';});y+=250;}
 c.font=f(24);c.fillStyle=PAL.muted;c.fillText(`${CLUB.name} · ${CLUB.sub}`,P,H-P-26);c.textAlign='right';c.fillText('狼人杀法官记录',W-P,H-P-26);c.textAlign='left';
 return cv;}
// 身份一览图：本板全部身份和人数，神 → 民 → 狼
async function drawRoster(b){const bd=BOARDS[b],W=1080,P=52,F=getComputedStyle(document.body).fontFamily,f=(s,w)=>`${w?600:400} ${s}px ${F}`,od=['god','villager','third','wolf'];
 const ks=Object.keys(allCnt(bd)).sort((x,y)=>((od.indexOf(R[x].c)+1)||9)-((od.indexOf(R[y].c)+1)||9)),im={},np=Object.values(bd.cnt).reduce((a,c)=>a+c,0);
 await Promise.all(ks.map(async k=>{im[k]=await loadImg(ip(pic(k,b)));}));
 const cw=(W-P*2-40)/3,ch=320,rows=Math.ceil(ks.length/3),H=P+70+56+rows*(ch+20)+90+P,cv=document.createElement('canvas'),c=cv.getContext('2d');
 cv.width=W;cv.height=H;c.textBaseline='top';c.fillStyle=PAL.bg;c.fillRect(0,0,W,H);c.imageSmoothingEnabled=false;
 let y=P;c.fillStyle=PAL.ink;c.font=f(52,1);c.fillText(fitText(c,`${bd.name} · 本局身份`,W-P*2),P,y);y+=70;
 c.fillStyle=PAL.muted;c.font=f(28);c.fillText(fitText(c,`${np} 人 · ${bdSum(bd)} · ${bd.draw?'神职五抽三 · ':''}${bd.city?'屠城':'屠边'}${bd.noSh?' · 没有警长':''}`,W-P*2),P,y);y+=56;
 ks.forEach((k,i)=>{const x=P+(i%3)*(cw+20),yy=y+Math.floor(i/3)*(ch+20),r=R[k],col=PAL[r.c]||PAL.ink;c.fillStyle=PAL.card;rrect(c,x,yy,cw,ch,20);c.fill();
  c.fillStyle=col;c.fillRect(x+20,yy,cw-40,5);if(im[k])c.drawImage(im[k],x+cw/2-90,yy+20,180,180);c.textAlign='center';
  c.fillStyle=PAL.ink;c.font=f(34,1);c.fillText(fitText(c,r.n+(bd.cnt[k]>1?` ×${bd.cnt[k]}`:''),cw-24),x+cw/2,yy+214);
  c.fillStyle=col;c.font=f(25);c.fillText(CAMP[r.c]||'',x+cw/2,yy+262);c.textAlign='left';});
 c.font=f(24);c.fillStyle=PAL.muted;c.fillText(`${CLUB.name} · ${CLUB.sub}`,P,H-P-26);c.textAlign='right';c.fillText('狼人杀法官记录',W-P,H-P-26);c.textAlign='left';
 return cv;}
async function makeRoster(b){const bd=BOARDS[b];if(!bd)return;sheet(`<h2>${ic('pic')} 身份一览图</h2>${note('正在生成…')}`);
 try{const cv=await drawRoster(b),blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw Error('toBlob');
  if(lastImg)URL.revokeObjectURL(lastImg.url);lastImg={name:`狼人杀身份-${bd.name}.png`,blob,url:URL.createObjectURL(blob),id:''};
  sheet(`<h2>${ic('pic')} 身份一览图</h2><img class="lp" src="${lastImg.url}" alt="${xesc(bd.name)}身份一览图">${note('开局前给玩家看本局有哪些角色，也可以发群里预告。')}
   <div class="pkf"><button class="btn" onclick="openGuide('${b}')">← 返回</button><button class="btn pri" onclick="saveImage()">${ic('save')} 保存 / 分享</button></div>`);
 }catch(e){sheet(`<h2>${ic('pic')} 身份一览图</h2>${note('生成失败。')}<div class="pkf"><button class="btn" onclick="openGuide('${b}')">← 返回</button></div>`);}}
// 复盘讲解：按 第1夜 → 第1天 → … 一段一段翻，用记录还原每一段时的座位（谁已出局、这一段刀/守/救/毒/验/放逐、谁拿警徽）
function rvSteps(g){const ps=[];let cur=null;
 g.log.forEach(l=>{if(/^—— 天[亮黑] ——$/.test(l.x)||/^身份：/.test(l.x))return;if(!cur||cur.t!==l.t){cur={t:l.t,a:[]};ps.push(cur);}cur.a.push(l.x);});
 let bd=0;return [{t:'开局',a:[],k:0,bd:0},...ps.map(p=>{const k=phaseKey(p.t),tg={},add=(n,c,t)=>{n=+n;if(n>0&&n<=g.seats.length)(tg[n]=tg[n]||[]).push({c,t});};
  p.a.forEach(x=>{let m;
   if(m=x.match(/^(?:守卫|幸运儿)：守 (\d+)号/))add(m[1],'g','守');
   if(m=x.match(/^幸运儿：毒 (\d+)号/))add(m[1],'p','毒');
   if(m=x.match(/^白狼王带走：(\d+)号/))add(m[1],'k','带走');
   if(m=x.match(/^狼刀：(\d+)号/))add(m[1],'k','刀');
   if(/^女巫：/.test(x)){if(m=x.match(/解药救 (\d+)号/))add(m[1],'g','救');if(m=x.match(/毒 ?(\d+)号/))add(m[1],'p','毒');}
   if(m=x.match(/查验：(\d+)号[^→]*→ ?(\S+)/))add(m[1],'c','验'+(/狼/.test(m[2])?'·狼':/好/.test(m[2])?'·好':''));
   if(m=x.match(/^投票放逐：(\d+)号/))add(m[1],'k','放逐');
   if(m=x.match(/开枪带走 ?(\d+)号/))add(m[1],'k','枪');
   if(m=x.match(/(\d+)号[^，。｜]*当选警长/))bd=+m[1];else if(/警徽流失|撕毁警徽/.test(x))bd=0;else if(m=x.match(/警徽(?:移交|交)给? ?(\d+)号/))bd=+m[1];});
  return {t:p.t,a:p.a,k,tg,bd};})];}
/* ---------- 票型分析：只看记票明细 ---------- */
// 每一轮记票：谁投谁。更正放逐后重新记票的，只算后一次
function vaRounds(g){const rs=[],n0=g.seats.length;let stale='';
 g.log.forEach(l=>{if(/^更正：取消/.test(l.x)&&/的放逐|无人放逐/.test(l.x)){stale=l.t;return;}
  const m=l.x.match(/^(放逐投票|警长投票)(（PK）)?：([\s\S]*)$/);if(!m)return;const ex=m[1]==='放逐投票';
  if(ex&&stale===l.t)for(let i=rs.length;i--;)if(rs[i].t===l.t&&rs[i].ex)rs.splice(i,1);if(ex)stale='';
  const r={t:l.t,ex,pk:!!m[2],o:[],none:[]};
  m[3].split('｜').forEach(t=>{const a=t.match(/^(\d+)号 ([\d.]+)票（(.*)）$/),b=t.match(/^弃票 (.*)$/);
   if(a&&+a[1]<=n0)r.o.push({n:+a[1],k:+a[2],curse:/诅咒/.test(a[3])?1:0,w:a[3].split('、').filter(x=>/^\d/.test(x)&&parseInt(x)<=n0).map(x=>({n:parseInt(x),b:/\u{1F396}/u.test(x)}))});
   else if(b)r.none=(b[1].match(/\d+/g)||[]).map(Number);});
  if(r.o.length)rs.push(r);});
 return rs;}
const vaTop=o=>{const m=Math.max(...o.map(x=>x.k));return o.filter(x=>x.k===m).map(x=>x.n);};
const vaNo=a=>a.map(n=>n+'号').join('、');
// 一轮里看得出的事：狼人冲票、倒钩、票差、谁的票决定了最高票
function vaFacts(g,r){const role=n=>g.seats[n-1].role,W=n=>!!role(n)&&sideOf(g.seats[n-1])==='wolf',G=n=>!!role(n)&&sideOf(g.seats[n-1])==='good',f=[];
 const all=[...r.o.flatMap(x=>x.w.map(v=>v.n)),...r.none].filter(W),wo=x=>x.w.filter(v=>W(v.n)).map(v=>v.n);
 r.o.forEach(x=>{const w=wo(x);if(!w.length)return;
  if(w.length>1&&w.length*2>all.length&&(r.ex?G(x.n):W(x.n)))f.push(['k','狼人冲票',`${w.length===all.length?`${w.length} 狼全部`:`${all.length} 狼里有 ${w.length} 狼`}（${vaNo(w)}）投${r.ex?`好人 ${x.n}号`:`狼人 ${x.n}号 当警长`}`]);
  else if(r.ex?W(x.n):G(x.n)&&r.o.some(y=>W(y.n)))f.push(['p','狼人倒钩',`${vaNo(w)} 投了${r.ex?'狼同伴':'好人'} ${x.n}号`]);});
 const top=vaTop(r.o),s=[...r.o].sort((a,b)=>b.k-a.k);
 if(top.length>1)f.push(['c','平票',`${vaNo(top)} 都是 ${s[0].k} 票`]);
 else if(s.length>1){const d=s[0].k-s[1].k,t=s[0];
  if(d<=2)f.push(['c','票很近',`${t.n}号 只比${s.filter(x=>x.k===s[1].k).length>1?'第二名':` ${s[1].n}号 `}多 ${d} 票，投 ${t.n}号 的人里有一个改投，就会${d<2?'翻过来':'平票'}`]);
  const cut=(n,c)=>{const v=vaTop(r.o.map(x=>({n:x.n,k:x.k-c(x)})));return v.length===1&&v[0]===n?'':v.length>1?`${vaNo(v)} 平票`:`最高票变成 ${v[0]}号`;};
  let e=wo(t).length&&cut(t.n,x=>x.w.reduce((a,v)=>a+(W(v.n)?1+(r.ex&&v.b?.5:0):0),0));if(e)f.push(['k','狼票决定结果',`不算狼人的票，${e}`]);
  e=r.ex&&t.w.some(v=>v.b)&&cut(t.n,x=>x.w.some(v=>v.b)?.5:0);if(e)f.push(['g','警长票决定结果',`警长不多出 0.5 票，${e}`]);
  e=t.curse&&cut(t.n,x=>x.curse);if(e)f.push(['g','诅咒决定结果',`没有乌鸦诅咒的 1 票，${e}`]);}
 return f;}
// 一起投过至少 3 轮（弃票不算），而且每轮都投同一个人
function vaSame(g,rs){const by=rs.map(r=>{const m={};r.o.forEach(x=>x.w.forEach(v=>m[v.n]=x.n));return m;}),ns=g.seats.map(s=>s.n);
 const com=(a,b)=>{let k=0;for(const m of by)if(m[a]&&m[b]){if(m[a]!==m[b])return 0;k++;}return k;},ok=(a,b)=>com(a,b)>2,out=[];
 const bk=(R0,P0,X0)=>{if(!P0.length&&!X0.length){if(R0.length>1)out.push(R0);return;}
  let P1=[...P0],X1=[...X0];for(const v of P0){bk([...R0,v],P1.filter(x=>x!==v&&ok(x,v)),X1.filter(x=>ok(x,v)));P1=P1.filter(x=>x!==v);X1.push(v);}};
 bk([],ns,[]);
 return out.map(a=>({a,k:by.filter(m=>a.every(n=>m[n])).length})).filter(x=>x.k>2).sort((x,y)=>y.a.length-x.a.length||y.k-x.k).slice(0,4);}
const vaLi=f=>`<li><b class="vtg ${f[0]}">${f[1]}</b><span>${hl(f[2])}</span></li>`;
const vaName=r=>(r.ex?'放逐投票':'警长投票')+(r.pk?' PK':'');
// 讲解里每一段：这一段的票型
function vaBox(g,rs){const a=rs.map(r=>({r,f:vaFacts(g,r)})).filter(x=>x.f.length);
 return a.length?`<div class="va"><h3>票型</h3>${a.map(x=>`${rs.length>1?`<p>${vaName(x.r)}</p>`:''}<ul>${x.f.map(vaLi).join('')}</ul>`).join('')}</div>`:'';}
// 最后一段：整局票型总表，狼人排最前面
function vaPage(g){const rs=vaRounds(g),W=s=>!!s.role&&sideOf(s)==='wolf',nm=n=>cleanName(String(g.names[n-1]||''));
 const at=(r,n)=>{const x=r.o.find(o=>o.w.some(v=>v.n===n));return x?x.n:r.none.includes(n)?0:null;};
 const row=s=>`<tr class="${W(s)?'w':''}"><th><b>${s.n}号</b> ${xesc(nm(s.n))}<small>${s.role?R[s.role].n:'未录入'}</small></th>${rs.map(r=>{const t=at(r,s.n);return t===null?'<td class="no">·</td>':t===0?'<td class="no">弃</td>':`<td><i class="${W(g.seats[t-1])?'w':'g'}">${t}</i></td>`;}).join('')}</tr>`;
 const ss=g.seats.filter(s=>rs.some(r=>at(r,s.n)!==null)),same=vaSame(g,rs);
 return `<div class="vaw"><table class="vat"><thead><tr><th>谁投的</th>${rs.map(r=>`<th>${r.t.replace('第','')}<small>${r.ex?'放逐':'警长'}${r.pk?' PK':''}</small></th>`).join('')}</tr></thead><tbody>${[...ss.filter(W),...ss.filter(s=>!W(s))].map(row).join('')}</tbody><tfoot><tr><th>最高票</th>${rs.map(r=>`<td>${vaTop(r.o).join('、')}</td>`).join('')}</tr></tfoot></table></div>
  ${note('格子里是投给几号：红色是投给狼人，绿色是投给好人；· 是没有投票。狼人排在最上面。')}
  <div class="va"><h3>一直投得一样的人</h3>${same.length?`<ul>${same.map(x=>{const w=x.a.filter(n=>W(g.seats[n-1]));return vaLi(['c',`${x.k} 轮都一样`,`${vaNo(x.a)}${w.length===x.a.length?'，都是狼人':w.length?`，其中狼人 ${vaNo(w)}`:'，都不是狼人'}`]);}).join('')}</ul>`:note(rs.length<3?'投票不到 3 轮，看不出来。':'没有人连续 3 轮以上都投得一样。')}</div>
  ${rs.map(r=>({r,f:vaFacts(g,r)})).filter(x=>x.f.length).map(x=>`<div class="va"><h3>${x.r.t} · ${vaName(x.r)}</h3><ul>${x.f.map(vaLi).join('')}</ul></div>`).join('')}`;}
function openReplay(id){const g=id?hist(id):S;if(!g||!g.log.length)return toast('还没有可以讲解的记录');window._rv={id:id||'',i:0,st:rvSteps(g)};if(vaRounds(g).length)window._rv.st.push({t:'票型',va:1,a:[],k:0,bd:0});rvDraw();}
function rvDraw(){const v=window._rv,g=v.id?hist(v.id):S;if(!g)return close_();const st=v.st,i=Math.max(0,Math.min(v.i,st.length-1)),p=st[i];v.i=i;
 const nm=n=>cleanName(String(g.names[n-1]||'')),last=i===st.length-1,end=i===st.length-(st[st.length-1].va?2:1),vr=p.a.length?vaRounds(g).filter(r=>r.t===p.t):[];
 const seats=g.seats.map(s=>{const r=s.role&&R[s.role],dk=s.dead&&s.at?phaseKey(s.at):0,out=dk&&p.k&&dk<p.k,now=dk&&p.k&&dk===p.k;
  return `<div class="rvs ${r?r.c:''} ${out?'out':''} ${now?'now':''}"><b>${s.n}${p.bd===s.n?' '+ic('badge'):''}</b>${r?`<img src="${ip(pic(r.k,g.board))}" alt="">`:''}<span>${r?r.n:'未录入'}</span>${nm(s.n)?`<em>${xesc(nm(s.n))}</em>`:''}${now?`<small class="ot">${CAUSE[s.dead]||'出局'}</small>`:out?'<small>已出局</small>':''}<i class="rvt">${((p.tg||{})[s.n]||[]).map(t=>`<u class="${t.c}">${t.t}</u>`).join('')}</i></div>`;}).join('');
 sheet(`<h2 class="lh"><span>${ic('talk')} 复盘讲解</span><span class="hb"><button class="btn" onclick="${v.id?`openHist('${v.id}')`:'close_()'}">结束讲解</button></span></h2>
  ${!v.id&&!g.win?note('本局还没结束：讲解会显示全部身份，别给场上玩家看。'):''}
  <div class="rvh"><b>${p.t==='开局'?'开局 · 本局身份':p.va?'整局票型':p.t}</b><small>第 ${i+1} / ${st.length} 段 · ${bdName(g)}</small></div>
  <div class="rvp">${st.map((x,j)=>`<button class="${j===i?'on':j<i?'d':''}" aria-label="${x.t}" onclick="rvGo(${j})">${x.t==='开局'?'始':x.t.replace(/^第(\d+)(.)$/,'$1$2')}</button>`).join('')}</div>
  ${p.va?vaPage(g):`<div class="rvg">${seats}</div>`}
  ${p.va?'':p.a.length?`<ul class="log rvl">${p.a.map(logItem).join('')}</ul>`:note('先给大家看本局的全部身份，再从第 1 夜开始一段一段讲。')}${vr.length?vaBox(g,vr):''}
  ${end&&g.win?`<div class="winbar ${g.win.side}" style="cursor:default">${ic('cup')} ${winText(g.win)}</div>`:''}
  <div class="pkf"><button class="btn" ${i?'':'disabled'} onclick="rvGo(${i-1})">← 上一段</button><button class="btn pri" ${last?'disabled':''} onclick="rvGo(${i+1})">${last?'讲完了':'下一段 '+st[i+1].t+' →'}</button></div>`);
 const sh=$('#sheet');if(sh){sh.classList.add('rvw');sh.scrollTop=0;}}
function rvGo(j){if(!window._rv)return;window._rv.i=j;rvDraw();}
document.addEventListener('keydown',e=>{if(!window._rv||!$('#sheet .rvh')||!$('#bg.show'))return;if(e.key==='ArrowRight'){e.preventDefault();rvGo(window._rv.i+1);}else if(e.key==='ArrowLeft'){e.preventDefault();rvGo(window._rv.i-1);}});
function askImage(){makeImage();}
async function makeImage(id,kind){const g=id?hist(id):S;if(!g)return;const sum=kind==='sum',T=sum?'本局总结卡':'复盘长图';
 sheet(`<h2>${ic('pic')} ${T}</h2>${note('正在生成…')}`);
 try{const cv=await (sum?drawSummary:drawReview)(g),blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw Error('toBlob');
  if(lastImg)URL.revokeObjectURL(lastImg.url);lastImg={name:sum?imgName(g).replace('复盘','总结'):imgName(g),blob,url:URL.createObjectURL(blob),id:id||''};
  sheet(`<h2>${ic('pic')} ${T}</h2><img class="lp" src="${lastImg.url}" alt="${T}预览">${note('手机上也可以长按图片保存。图片只在本机生成。')}
   <div class="pkf"><button class="btn" onclick="${id?`openHist('${id}')`:'openLog()'}">← 返回</button><button class="btn pri" onclick="saveImage()">${ic('save')} 保存 / 分享</button></div>`);
 }catch(e){sheet(`<h2>${ic('pic')} ${T}</h2>${note('生成失败，可以改用“复制复盘文本”。')}<div class="pkf"><button class="btn" onclick="close_()">关闭</button></div>`);}}
async function saveImage(){const m=lastImg;if(!m)return;
 try{const f=new File([m.blob],m.name,{type:'image/png'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:m.name});return toast('已分享');}
 }catch(e){if(e&&e.name==='AbortError')return;}
 const a=document.createElement('a');a.href=m.url;a.download=m.name;document.body.appendChild(a);a.click();a.remove();toast('已保存：'+m.name);}

/* ---------- 积分榜 ---------- */
// 像足球联赛的积分表：赢 3 分、输 0 分。按积分排时同分看胜率；按胜率排时不满 5 局的不排名。NMX 里的名字不是固定的人，不算
const LGM=5,LGS={'':'总榜',good:'好人榜',wolf:'狼人榜'};let lg={sd:'',by:'pt'},plFrom='';
function lgRank(gs,sd,by){const P=profOf(gs),all=Object.keys(P).map(n=>{const s=P[n].seq.filter(x=>!sd||(sd==='wolf'?x.wolf:!x.wolf&&!x.fox)),w=s.filter(x=>x.w).length;return {n,s,m:s.length,w,l:s.length-w,pt:w*3};}).filter(p=>p.m);
 const rt=(x,y)=>y.w*x.m-x.w*y.m,c=by==='rate'?(x,y)=>rt(x,y)||y.m-x.m:(x,y)=>y.pt-x.pt||rt(x,y),low=p=>by==='rate'&&p.m<LGM;
 const main=all.filter(p=>!low(p)).sort((x,y)=>c(x,y)||x.n.localeCompare(y.n,'zh'));main.forEach((p,i)=>p.r=i&&!c(main[i-1],p)?main[i-1].r:i+1); // 完全打平的并列同一名次
 return {main,few:all.filter(low).sort((x,y)=>y.m-x.m||x.n.localeCompare(y.n,'zh'))};}
// 最近一次开局：两局开局相隔不到 8 小时算同一次。去掉这一次再排一遍，就知道升降
function lgOf(gs,sd,by){const fin=gs.filter(g=>g.win&&g.win.side).sort((a,b)=>startAt(a)-startAt(b)),t=lgRank(fin,sd,by);let i=fin.length-1;while(i>0&&startAt(fin[i])-startAt(fin[i-1])<288e5)i--;
 const old=Object.create(null);if(i>0)lgRank(fin.slice(0,i),sd,by).main.forEach(p=>old[p.n]=p.r);
 const N=t.main.length;t.main.forEach((p,k)=>{p.d=old[p.n]?old[p.n]-p.r:null;p.z=N<8?'':k<4?'up':k>=N-3?'dn':'';});t.fin=fin;return t;}
const lgMv=d=>d>0?`<i class="u" aria-label="上升 ${d} 名">▲${d}</i>`:d<0?`<i class="d" aria-label="下降 ${-d} 名">▼${-d}</i>`:'';
function lgSet(k,v){if(k==='r')stR=STR[v]?v:'all';else lg[k]=v;openLeague();}
function openLeague(){const t=lgOf(rangeGames(),lg.sd,lg.by),pt=lg.by!=='rate',b=(k,v,on,n)=>`<button class="btn ${on?'act':''}" aria-pressed="${on}" onclick="lgSet('${k}','${v}')">${n}</button>`;
 const tr=(p,few)=>`<tr class="${few?'few':p.z}"><td class="rk">${few?'–':p.r}${few?'':lgMv(p.d)}</td><td class="ln"><button onclick="openPlayer('${p.n}','lg')">${xesc(p.n)}</button></td><td class="lm">${p.m}</td><td>${p.w}</td><td>${p.l}</td><td${pt?'':' class="pt"'}>${pct(p.w,p.m)}</td><td${pt?' class="pt"':''}>${p.pt}</td><td class="lf"><span role="img" aria-label="最近 ${Math.min(5,p.m)} 局，从旧到新：${p.s.slice(-5).map(x=>x.w?'赢':'输').join('、')}">${p.s.slice(-5).map(x=>`<i class="${x.w?'y':'n'}">${x.w?'胜':'负'}</i>`).join('')}</span></td></tr>`;
 const has=t.main.length+t.few.length,z=t.main.some(p=>p.z);
 sheet(`<h2 class="lh"><span>${ic('cup')} 积分榜</span>${t.main.length?`<button class="btn pri" onclick="makeLeague()">${ic('pic')} 生成榜单图</button>`:''}</h2><button class="btn pk1" onclick="makeWeek()">${ic('pic')} 每周战报：MVP、积分前 5</button>
  <div class="gb str">${Object.entries(STR).map(([k,n])=>b('r',k,k===stR,n)).join('')}</div><div class="gb str t3">${Object.entries(LGS).map(([k,n])=>b('sd',k,k===lg.sd,n)).join('')}</div><div class="lsr"><span>排名按</span>${b('by','pt',pt,'积分')}${b('by','rate',!pt,'胜率')}</div>
  ${has?`<div class="ltw"><table class="ltb"><thead><tr><th class="rk" aria-label="名次">#</th><th class="ln">玩家</th><th class="lm">局</th><th>胜</th><th>负</th><th>胜率</th><th>积分</th><th class="lf">近 5 局</th></tr></thead><tbody>${t.main.map(p=>tr(p)).join('')}${t.few.length?`<tr class="fh"><td colspan="8">不满 ${LGM} 局，不排名</td></tr>${t.few.map(p=>tr(p,1)).join('')}`:''}</tbody></table></div>
  <div class="ltk">${z?'<span><i class="u"></i>前四名</span><span><i class="d"></i>最后三名</span>':''}<span>▲▼ 和最近一次开局前比</span><span>赢 3 分，输 0 分；${pt?'同分看胜率':'胜率相同看局数'}</span></div>${note(`只算已分胜负、录了名字的对局，新人1–6号不算，共 ${t.fin.length} 局${lg.sd?`；这里只算当${lg.sd==='wolf'?'狼人':'好人'}的局`:''}。点名字看个人页。`)}`:note(`${stR==='all'?'':STR[stR]}还没有可以排名的对局。录了玩家名字、又分出胜负的对局才算。`)}
  <div class="pkf"><button class="btn" onclick="openStats()">← 对局统计</button></div>`);}
// 发群里的榜单图：固定浅色，和 App 当前的主题无关
async function drawLeague(t){const W=1080,P=48,RH=80,HH=196,TH=70,F=getComputedStyle(document.body).fontFamily,f=(s,b)=>`${b?700:400} ${s}px ${F}`,cv=document.createElement('canvas'),c=cv.getContext('2d'),C={bg:'#eaf1fb',ink:'#13243d',mu:'#55677f',ln:'#cfdbec',up:'#1d5fc4',dn:'#c23a22',y:'#2f7d3b',n:'#b3261e'};
 c.font=f(26);const fw=t.few.length?wrapText(c,`不满 ${LGM} 局，不排名：${t.few.map(p=>`${p.n}（${p.w}胜${p.l}负）`).join('、')}`,W-P*2):[],H=HH+TH+t.main.length*RH+fw.length*38+(fw.length?24:0)+130;cv.width=W;cv.height=H;
 c.fillStyle=C.bg;c.fillRect(0,0,W,H);const gr=c.createLinearGradient(0,0,W,HH);gr.addColorStop(0,'#123a86');gr.addColorStop(1,'#1f5fcf');c.fillStyle=gr;c.fillRect(0,0,W,HH);
 c.textBaseline='middle';c.fillStyle='#fff';c.font=f(60,1);c.fillText(`${CLUB.name} · 积分榜`,P,82);const dt=g=>{const d=new Date(startAt(g));return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;},a=dt(t.fin[0]),z=dt(t.fin[t.fin.length-1]);
 c.font=f(30);c.fillStyle='#dbe7fb';c.fillText(`${LGS[lg.sd]} · ${a===z?a:a+' 至 '+z} · 共 ${t.fin.length} 局`,P,146);
 const X={m:470,w:532,l:594,g:664,p:750,s:840},mid=(s,x,y)=>{c.textAlign='center';c.fillText(s,x,y);c.textAlign='left';},pt=lg.by!=='rate';let y=HH+TH/2;
 c.fillStyle=C.mu;c.font=f(26);c.fillText('#',P+18,y);c.fillText('玩家',P+122,y);[['局','m'],['胜','w'],['负','l'],['净胜','g'],['胜率','p'],['积分','s']].forEach(([s,k])=>mid(s,X[k],y));mid('近 5 局',955,y);
 y=HH+TH;const line=()=>{c.fillStyle=C.ln;c.fillRect(P,y-1,W-P*2,2);};line();
 t.main.forEach(p=>{const m=y+RH/2;if(p.z){c.fillStyle=C[p.z];rrect(c,P,y+10,7,RH-20,3);c.fill();}
  c.fillStyle=C.ink;c.font=f(32,1);c.fillText(String(p.r),P+18,m);if(p.d){c.fillStyle=p.d>0?C.y:C.dn;c.font=f(22);c.fillText((p.d>0?'▲':'▼')+Math.abs(p.d),P+66,m);}
  c.fillStyle=C.ink;c.font=f(34,1);c.fillText(fitText(c,p.n,274),P+122,m);c.font=f(30);mid(p.m,X.m,m);mid(p.w,X.w,m);mid(p.l,X.l,m);const g=p.w-p.l;mid((g>0?'+':'')+g,X.g,m);
  c.font=pt?f(30):f(36,1);mid(pct(p.w,p.m),X.p,m);c.font=pt?f(38,1):f(30);mid(p.pt,X.s,m);
  p.s.slice(-5).forEach((x,i)=>{const cx=899+i*28;c.fillStyle=x.w?C.y:C.n;c.beginPath();c.arc(cx,m,13,0,7);c.fill();c.fillStyle='#fff';c.font=f(17,1);mid(x.w?'胜':'负',cx,m+1);});y+=RH;line();});
 y+=24;c.fillStyle=C.mu;c.font=f(26);fw.forEach(s=>{c.fillText(s,P,y+16);y+=38;});if(fw.length)y+=24;
 c.font=f(24);c.fillText(`${t.main.some(p=>p.z)?'蓝条：前四名　红条：最后三名　':''}▲▼ 和最近一次开局前比`,P,y+14);c.fillText(`赢 3 分，输 0 分；${pt?'同分看胜率':'按胜率排名'}　·　狼人杀法官记录`,P,y+52);return cv;}
async function makeLeague(){const t=lgOf(rangeGames(),lg.sd,lg.by);if(!t.main.length)return;const back=`<button class="btn" onclick="openLeague()">← 返回</button>`,d=new Date(),p=x=>String(x).padStart(2,'0');
 sheet(`<h2>${ic('pic')} 榜单图</h2>${note('正在生成…')}`);
 try{const cv=await drawLeague(t),blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw Error('toBlob');
  if(lastImg)URL.revokeObjectURL(lastImg.url);lastImg={name:`狼人杀${LGS[lg.sd]}-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}.png`,blob,url:URL.createObjectURL(blob),id:''};
  sheet(`<h2>${ic('pic')} 榜单图</h2><img class="lp" src="${lastImg.url}" alt="${LGS[lg.sd]}图片预览">${note('手机上也可以长按图片保存。图片只在本机生成。')}<div class="pkf">${back}<button class="btn pri" onclick="saveImage()">${ic('save')} 保存 / 分享</button></div>`);
 }catch(e){sheet(`<h2>${ic('pic')} 榜单图</h2>${note('生成失败，请再试一次。')}<div class="pkf">${back}</div>`);}}

/* ---------- 每周战报图、玩家个人卡 ---------- */
// 一周从周一早上 6 点算到下周一早上 6 点：周日打过半夜的局仍算这一周。两张图固定浅色、固定用经典角色图
const CC={bg:'#eaf1fb',card:'#ffffff',ink:'#13243d',mu:'#55677f',ln:'#cfdbec',b:'#1d5fc4',g:'#2f7d3b',w:'#b3261e',f:'#7a3fb0'};
const wkStart=t=>{const d=new Date(t-216e5);d.setHours(6,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return +d;};
const wkEnd=t=>{const d=new Date(t);d.setDate(d.getDate()+7);return +d;};
const wkDate=t=>{const d=new Date(t);return `${d.getMonth()+1}月${d.getDate()}日`;};
const topRole=s=>{const c={},z={};s.forEach((x,i)=>{c[x.role]=(c[x.role]||0)+1;z[x.role]=i;});return Object.entries(c).sort((a,b)=>b[1]-a[1]||z[b[0]]-z[a[0]]);}; // 一样多时，取最近拿过的
const cImg=k=>loadImg(`img/${pic(k,'std')}.png`);
// 本周 MVP：积分最高；同分依次比胜率、投狼率
function wkOf(gs,t0){const t1=wkEnd(t0),a=gs.filter(g=>{const t=startAt(g);return t>=t0&&t<t1;}),st=statsOf(a),t=lgRank(st.fin,'','pt'),v=n=>{const p=st.P[n]||{};return p.ev?p.ew/p.ev:-1;};
 const top=t.main.slice().sort((x,y)=>x.r-y.r||v(y.n)-v(x.n));return {t0,t1,a,st,top,mvp:top[0],tie:top.filter(p=>p.r===top[0].r&&v(p.n)===v(top[0].n)).length-1};}
const cTxt=(c,s,x,y,font,col,al='left')=>{c.font=font;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y);const w=c.measureText(s).width;c.textAlign='left';return w;};
// 名字最多 8 个字：放不下就缩小字号，不截断
const cName=(c,s,x,y,w,f,z,col)=>{c.font=f(z,1);const m=c.measureText(s).width;cTxt(c,s,x,y,f(m>w?Math.floor(z*w/m):z,1),col);};
function cHead(c,W,h,f,a,b){const gr=c.createLinearGradient(0,0,W,h);gr.addColorStop(0,'#123a86');gr.addColorStop(1,'#1f5fcf');c.fillStyle=gr;c.fillRect(0,0,W,h);cTxt(c,a,56,82,f(60,1),'#fff');cTxt(c,b,56,148,f(32),'#dbe7fb');}
const cBox=(c,x,y,w,h)=>{c.fillStyle=CC.card;rrect(c,x,y,w,h,24);c.fill();};
async function drawWeek(k){const W=1080,P=48,F=getComputedStyle(document.body).fontFamily,f=(s,b)=>`${b?700:400} ${s}px ${F}`,cv=document.createElement('canvas'),c=cv.getContext('2d'),{st,mvp}=k,top=k.top.slice(0,5),n=st.fin.length,im={};
 await Promise.all([...new Set(top.map(p=>topRole(p.s)[0][0]))].map(async r=>im[r]=await cImg(r)));
 const RH=108,H=200+32+250+28+(mvp?330+28+92+top.length*RH+20:0)+110;cv.width=W;cv.height=H;c.fillStyle=CC.bg;c.fillRect(0,0,W,H);c.textBaseline='middle';c.imageSmoothingQuality='high';
 cHead(c,W,200,f,`${CLUB.name} · 每周战报`,`${new Date(k.t0).getFullYear()}年${wkDate(k.t0)} 至 ${wkDate(k.t1-864e5)}`);let y=232;
 // 几局、两边胜负
 cBox(c,P,y,W-P*2,250);cTxt(c,String(n),P+44,y+82,f(108,1),CC.ink);const nw=(c.font=f(108,1),c.measureText(String(n)).width);cTxt(c,'局',P+44+nw+14,y+100,f(40),CC.mu);
 const sd=[['好人',st.good,CC.g],['狼人',st.wolf,CC.w],...(st.fox?[['咒狐',st.fox,CC.f]]:[])],bx=P+300,cw=(W-P-44-bx)/sd.length;
 sd.forEach(([t,v,col],i)=>{const x=bx+i*cw,w=cTxt(c,`${v} 胜`,x+92,y+82,f(56,1),col);cTxt(c,t,x,y+86,f(38),CC.mu);});
 let bX=P+44;const BW=W-P*2-88;sd.filter(x=>x[1]).forEach(([t,v,col],i,a)=>{const w=(BW-(a.length-1)*6)*v/n;c.fillStyle=col;rrect(c,bX,y+160,w,50,10);c.fill();if(w>90)cTxt(c,pct(v,n),bX+w/2,y+186,f(28,1),'#fff','center');bX+=w+6;});
 y+=278;if(mvp){
 // MVP
 const r=topRole(mvp.s),q=st.P[mvp.n]||{};cBox(c,P,y,W-P*2,330);c.save();rrect(c,P,y,W-P*2,330,24);c.clip();c.fillStyle='#fff3d1';c.fillRect(P,y,330,330);c.restore();
 if(im[r[0][0]])c.drawImage(im[r[0][0]],P+20,y+20,290,290);const mx=P+372;
 c.fillStyle='#8a5a00';rrect(c,mx,y+36,190,54,27);c.fill();cTxt(c,'本周 MVP',mx+95,y+64,f(32,1),'#fff','center');if(k.tie>0)cTxt(c,`另有 ${k.tie} 人并列`,mx+214,y+64,f(30),CC.mu);
 cName(c,mvp.n,mx,y+148,W-P-mx-40,f,76,CC.ink);
 cTxt(c,`${mvp.pt} 分 · ${mvp.w} 胜 ${mvp.l} 负 · 胜率 ${pct(mvp.w,mvp.m)}`,mx,y+220,f(36,1),CC.b);
 cTxt(c,[`最常拿${R[r[0][0]].n}`,q.ev?`投中狼人 ${q.ew}/${q.ev} 票`:''].filter(Boolean).join(' · '),mx,y+276,f(32),CC.mu);y+=358;
 // 前五
 cBox(c,P,y,W-P*2,92+top.length*RH+4);cTxt(c,`积分前 ${top.length}`,P+36,y+48,f(38,1),CC.ink);cTxt(c,'胜负',650,y+50,f(28),CC.mu,'center');cTxt(c,'胜率',800,y+50,f(28),CC.mu,'center');cTxt(c,'积分',W-P-70,y+50,f(28),CC.mu,'center');y+=92;
 top.forEach(p=>{const m=y+RH/2,k=topRole(p.s)[0][0];c.fillStyle=CC.ln;c.fillRect(P+36,y,W-P*2-72,2);c.fillStyle=p.r===1?'#8a5a00':'#e3ebf7';c.beginPath();c.arc(P+64,m,28,0,7);c.fill();cTxt(c,String(p.r),P+64,m+2,f(32,1),p.r===1?'#fff':CC.ink,'center');
  if(im[k])c.drawImage(im[k],P+112,m-44,88,88);cName(c,p.n,P+218,m,290,f,40,CC.ink);cTxt(c,`${p.w} 胜 ${p.l} 负`,650,m,f(32),CC.ink,'center');cTxt(c,pct(p.w,p.m),800,m,f(32),CC.ink,'center');cTxt(c,String(p.pt),W-P-70,m,f(46,1),CC.b,'center');y+=RH;});}else y-=30;
 y+=56;cTxt(c,mvp?'赢 3 分，输 0 分；同分看胜率。MVP 再打平，看放逐票投中狼人的比例':'这一周没有录玩家名字，所以没有 MVP 和积分',P,y,f(26),CC.mu);cTxt(c,`${CLUB.sub} · 狼人杀法官记录`,P,y+40,f(26),CC.mu);return cv;}
async function drawCard(n,gs){const W=1080,P=48,F=getComputedStyle(document.body).fontFamily,f=(s,b)=>`${b?700:400} ${s}px ${F}`,cv=document.createElement('canvas'),c=cv.getContext('2d'),s=profOf(gs)[n].seq,w=s.filter(x=>x.w).length,rs=topRole(s),l=s.slice(-10),im={};
 await Promise.all([...new Set([...rs.slice(0,3).map(x=>x[0]),...l.map(x=>x.role)])].map(async k=>im[k]=await cImg(k)));
 const H=520+28+330+28+292+28+390+110;cv.width=W;cv.height=H;c.fillStyle=CC.bg;c.fillRect(0,0,W,H);c.textBaseline='middle';c.imageSmoothingQuality='high';
 const gr=c.createLinearGradient(0,0,W,520);gr.addColorStop(0,'#123a86');gr.addColorStop(1,'#1f5fcf');c.fillStyle=gr;c.fillRect(0,0,W,520);
 // 头像、名字、胜率
 c.fillStyle='rgba(255,255,255,.14)';rrect(c,P,56,408,408,32);c.fill();if(im[rs[0][0]])c.drawImage(im[rs[0][0]],P+14,70,380,380);const x0=P+452;
 cTxt(c,`${CLUB.name} · 玩家卡`,x0,92,f(30),'#dbe7fb');cName(c,n,x0,166,W-x0-P,f,84,'#fff');
 const pw=cTxt(c,pct(w,s.length),x0,300,f(140,1),'#fff');cTxt(c,'胜率',x0+pw+20,334,f(38),'#dbe7fb');cTxt(c,`${s.length} 局 · ${w} 胜 ${s.length-w} 负${streak(s)>2?` · ${streak(s)} 连胜`:''}`,x0,424,f(38,1),'#fff');let y=548;
 // 最常拿的身份
 cBox(c,P,y,W-P*2,330);cTxt(c,'最常拿的身份',P+36,y+48,f(38,1),CC.ink);const cw=(W-P*2-72)/3;
 rs.slice(0,3).forEach(([k,m],i)=>{const cx=P+36+cw*i+cw/2,g=s.filter(x=>x.role===k&&x.w).length;if(im[k])c.drawImage(im[k],cx-80,y+76,160,160);cTxt(c,`${R[k].n} ${m} 局`,cx,y+260,f(34,1),CC.ink,'center');cTxt(c,`赢 ${g} 局`,cx,y+300,f(28),CC.mu,'center');});y+=358;
 // 最擅长的阵营：两边都满 3 局才评
 const camp=[['好人',s.filter(x=>!x.wolf&&!x.fox),CC.g],['狼人',s.filter(x=>x.wolf),CC.w]].map(([t,a,col])=>({t,n:a.length,w:a.filter(x=>x.w).length,col})),[a,b]=camp,ok=a.n>=PMIN&&b.n>=PMIN,df=a.w*b.n-b.w*a.n;
 cBox(c,P,y,W-P*2,292);cTxt(c,'最擅长的阵营',P+36,y+48,f(38,1),CC.ink);cTxt(c,!ok?`两边都满 ${PMIN} 局才评`:df?(df>0?a:b).t:'两边一样强',W-P-36,y+48,f(ok?42:30,ok),!ok?CC.mu:df>0?CC.g:df<0?CC.w:CC.ink,'right');
 camp.forEach((q,i)=>{const yy=y+134+i*104,B=P+150,BW=520;cTxt(c,q.t,P+36,yy,f(36,1),q.col);c.fillStyle='#e3ebf7';rrect(c,B,yy-26,BW,52,10);c.fill();if(q.w){c.fillStyle=q.col;rrect(c,B,yy-26,Math.max(20,BW*q.w/q.n),52,10);c.fill();}cTxt(c,pct(q.w,q.n),W-P-172,yy,f(42,1),CC.ink,'right');cTxt(c,`${q.w}/${q.n} 局`,W-P-36,yy,f(28),CC.mu,'right');});y+=320;
 // 最近 10 局：赢在上、输在下，从旧到新
 cBox(c,P,y,W-P*2,390);cTxt(c,`最近 ${l.length} 局`,P+36,y+48,f(38,1),CC.ink);cTxt(c,'从旧到新，最右边是最近一局',W-P-36,y+50,f(28),CC.mu,'right');
 const sw=(W-P*2-72)/10,pt=l.map((x,i)=>[P+36+sw*(i+.5),y+(x.w?126:206)]);c.strokeStyle='#9fb4d3';c.lineWidth=5;c.beginPath();pt.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();
 l.forEach((x,i)=>{const [px,py]=pt[i];c.fillStyle=CC.card;c.beginPath();c.arc(px,py,33,0,7);c.fill();c.fillStyle=x.w?CC.b:'#fff';c.beginPath();c.arc(px,py,28,0,7);c.fill();if(!x.w){c.strokeStyle=CC.mu;c.lineWidth=4;c.stroke();}cTxt(c,x.w?'胜':'负',px,py+2,f(28,1),x.w?'#fff':CC.mu,'center');
  if(im[x.role])c.drawImage(im[x.role],px-38,y+254,76,76);cTxt(c,x.fox?'第三方':x.wolf?'狼人':'好人',px,y+354,f(24,1),x.fox?CC.f:x.wolf?CC.w:CC.g,'center');});y+=390;
 const d=t=>{const q=new Date(t);return `${q.getFullYear()}年${q.getMonth()+1}月${q.getDate()}日`;};const d0=d(s[0].at),d1=d(s[s.length-1].at);cTxt(c,`${d0===d1?d0:`${d0} 至 ${d1}`} 的成绩`,P,y+40,f(26),CC.mu);cTxt(c,`${CLUB.sub} · 狼人杀法官记录`,P,y+78,f(26),CC.mu);return cv;}
// 有对局的几周，从新到旧；默认看最近一周
const wkList=()=>[...new Set(statGames().filter(g=>g.win&&g.win.side).map(g=>wkStart(startAt(g))))].sort((a,b)=>b-a);
async function imgSheet(T,name,alt,draw,back,more='',tip='手机上也可以长按图片保存。图片只在本机生成。'){const h=`<h2>${ic('pic')} ${T}</h2>`;sheet(`${h}${more}${note('正在生成…')}`);const me=$('#sheet').firstElementChild;
 const still=()=>me.isConnected&&$('#bg').classList.contains('show'); // 生成时已关掉或换了页，就不再弹出来
 try{const cv=await draw(),blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw Error('toBlob');if(!still())return;
  if(lastImg)URL.revokeObjectURL(lastImg.url);lastImg={name,blob,url:URL.createObjectURL(blob),id:''};
  sheet(`${h}${more}<img class="lp" src="${lastImg.url}" alt="${xesc(alt)}">${note(tip)}<div class="pkf">${back}<button class="btn pri" onclick="saveImage()">${ic('save')} 保存 / 分享</button></div>`);
 }catch(e){if(still())sheet(`${h}${more}${note('生成失败，请再试一次。')}<div class="pkf">${back}</div>`);}}
function makeWeek(t0){const ws=wkList(),back=`<button class="btn" onclick="openLeague()">← 积分榜</button>`;if(!ws.length)return sheet(`<h2>${ic('pic')} 每周战报</h2>${note('还没有分出胜负的对局。')}<div class="pkf">${back}</div>`);
 const i=Math.max(0,ws.indexOf(t0)),t=ws[i],k=wkOf(statGames(),t),nav=(j,s)=>`<button class="btn" ${ws[j]?`onclick="makeWeek(${ws[j]})"`:'disabled'}>${s}</button>`;
 return imgSheet('每周战报',`狼人杀周报-${ivDay(new Date(t)).replace(/-/g,'')}.png`,`${wkDate(t)} 至 ${wkDate(k.t1-864e5)} 的每周战报`,()=>drawWeek(k),back,`<div class="wkn">${nav(i+1,'← 前一周')}<span>${wkDate(t)}<br>至 ${wkDate(k.t1-864e5)}</span>${nav(i-1,'后一周 →')}</div>`,k.mvp?undefined:'这一周的局都没有录玩家名字，所以没有 MVP 和积分。');}
function makeCard(n){const gs=rangeGames();if(!profOf(gs)[n])return;return imgSheet('玩家卡',`狼人杀玩家卡-${n.replace(/[\\/:*?"<>|]/g,'')}.png`,`${n} 的玩家卡`,()=>drawCard(n,gs),`<button class="btn" onclick="openPlayer('${n}','${plFrom}')">← ${n}</button>`);}

/* ---------- 开局通告图 ---------- */
// 填日期、时间、地点、板子，画成一张招人图；填过的内容记在本机，下次只要改日期
const IVK='lrs-inv',IVN=4,ivDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ivNext=(d=new Date())=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());while(x.getDay()%6)x.setDate(x.getDate()+1);return ivDay(x);}; // 最近的周六或周日（含今天）
function ivLoad(){let o={};try{o=JSON.parse(localStorage.getItem(IVK))||{};}catch(e){}const s=(v,d,n)=>typeof v==='string'?v.slice(0,n):d;
 const date=/^\d{4}-\d\d-\d\d$/.test(o.date)&&o.date>=ivDay(new Date())?o.date:ivNext();
 return {date,time:/^\d\d:\d\d$/.test(o.time)?o.time:'',place:s(o.place,CLUB.sub.split(' ')[0],40),host:s(o.host,S.host||'',20),wx:s(o.wx,CLUB.wx[0][0].replace(/^.*找 /,'')+' '+CLUB.wx[0][1],40),memo:s(o.memo,'',80),bds:(Array.isArray(o.bds)?o.bds:[]).filter(k=>BOARDS[k]).slice(0,IVN)};}
const ivSave=()=>{try{localStorage.setItem(IVK,JSON.stringify(window._iv));}catch(e){}};
const ivBd=()=>{const b=window._iv.bds;return b.length?b.map(k=>BOARDS[k].name).join('、'):'不选就写“板子现场决定”';};
function openInvite(){const v=window._iv=ivLoad(),f=(k,t,type,ph,max)=>`<label class="ivf"><span>${t}</span><input type="${type}" value="${xesc(v[k])}" ${ph?`placeholder="${ph}"`:''} ${max?`maxlength="${max}"`:''} oninput="_iv.${k}=this.value;ivSave()"></label>`;
 sheet(`<h2>${ic('pic')} 开局通告图</h2>${note('填好后生成一张图，发群里招人。除了日期，其他都可以不填。')}
  <div class="iv">${f('date','日期','date')}${f('time','时间','time')}${f('place','地点','text','例如：新山 xx 咖啡馆',40)}${f('host','主持人','text','可不填',20)}${f('wx','报名微信','text','可不填',40)}${f('memo','补充','text','例如：满 12 人开局，新手欢迎',80)}</div>
  <div class="lbl"><strong>板子</strong>最多选 ${IVN} 个</div><p class="ivb">${xesc(ivBd())}</p><div class="gb ivg">${Object.entries(BOARDS).filter(([k])=>bdShow(k)||v.bds.includes(k)).map(([k,b])=>`<button class="btn ${v.bds.includes(k)?'act':''}" aria-pressed="${v.bds.includes(k)}" onclick="ivPick(this,'${k}')">${xesc(b.name)}</button>`).join('')}</div>
  <div class="pkf"><button class="btn" onclick="close_()">关闭</button><button class="btn pri" onclick="makeInvite()">${ic('pic')} 生成通告图</button></div>`);}
function ivPick(e,k){const b=window._iv.bds,i=b.indexOf(k);if(i<0&&b.length>=IVN)return toast(`最多选 ${IVN} 个板子`);i<0?b.push(k):b.splice(i,1);
 e.classList.toggle('act',i<0);e.setAttribute('aria-pressed',i<0);$('#sheet .ivb').textContent=ivBd();ivSave();}
const ivDate=s=>{const m=String(s).match(/^(\d{4})-(\d\d)-(\d\d)$/);if(!m)return null;const d=new Date(+m[1],m[2]-1,+m[3]);return ivDay(d)===s?d:null;};
const ivTime=s=>{const m=String(s).match(/^(\d\d):(\d\d)$/);if(!m)return '';const h=+m[1];return `${h<6?'凌晨':h<12?'上午':h<13?'中午':h<18?'下午':'晚上'} ${h%12||12}:${m[2]}`;};
async function drawInvite(v){const W=1080,P=60,F=getComputedStyle(document.body).fontFamily,f=(s,b)=>`${b?700:400} ${s}px ${F}`,d=ivDate(v.date),cv=document.createElement('canvas'),c=cv.getContext('2d');
 const bs=v.bds.filter(k=>BOARDS[k]),ks=k=>Object.keys(BOARDS[k].cnt).filter(x=>x!=='villager'&&x!=='wolf').slice(0,5),im={};
 const bg=await loadImg(`img/bd/${bs[0]?BOARDS[bs[0]].bg||bs[0]:'hybrid'}.webp`);await Promise.all([...new Set(bs.flatMap(k=>ks(k).map(x=>k+'/'+x)))].map(async q=>{const [k,x]=q.split('/');im[q]=await loadImg(ip(pic(x,k)));}));
 c.font=f(38);const rows=[['地点',v.place],['主持人',v.host],['说明',v.memo]].map(([a,b])=>[a,String(b||'').trim()]).filter(x=>x[1]).map(([a,b])=>[a,wrapText(c,b,W-P*2-160)]);
 const HH=540,BH=150,H=HH+230+rows.reduce((a,r)=>a+r[1].length*54+18,0)+30+(bs.length?70+bs.length*(BH+16):100)+(v.wx.trim()?150:0)+90;
 cv.width=W;cv.height=H;c.textBaseline='top';c.fillStyle=PAL.bg;c.fillRect(0,0,W,H);
 if(bg)c.drawImage(bg,0,0,W,HH);const gr=c.createLinearGradient(0,0,0,HH);gr.addColorStop(0,'rgba(20,14,8,.35)');gr.addColorStop(.45,'rgba(20,14,8,.45)');gr.addColorStop(1,PAL.bg);c.fillStyle=gr;c.fillRect(0,0,W,HH+1);
 c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=18;c.fillStyle='#f3d9b1';c.font=f(108,1);c.fillText(CLUB.name,P,HH-250);
 c.fillStyle='#fff';c.font=f(46,1);c.fillText(`${CLUB.tag} · 开局通告`,P,HH-112);c.shadowBlur=0;c.shadowColor='transparent';
 let y=HH;c.fillStyle='#fff';c.font=f(96,1);c.fillText(`${d.getMonth()+1}月${d.getDate()}日`,P,y);const dw=c.measureText(`${d.getMonth()+1}月${d.getDate()}日`).width;c.font=f(54,1);c.fillStyle='#f3d9b1';c.fillText('周'+'日一二三四五六'[d.getDay()],P+dw+28,y+36);
 y+=128;const tm=ivTime(v.time);c.fillStyle='#fff';c.font=f(60,1);c.fillText(tm?tm+' 开局':'时间请看群里通知',P,y);y+=102;
 rows.forEach(([a,ls])=>{c.font=f(38);c.fillStyle=PAL.muted;c.fillText(a,P,y);c.fillStyle=PAL.ink;ls.forEach((t,i)=>c.fillText(t,P+160,y+i*54));y+=ls.length*54+18;});
 y+=30;c.fillStyle=PAL.muted;c.font=f(34);
 if(bs.length){c.fillText(bs.length>1?`这次玩 ${bs.length} 个板子`:'这次的板子',P,y);y+=70;c.imageSmoothingEnabled=false;
  bs.forEach(k=>{const b=BOARDS[k],xs=ks(k),iw=xs.length*104;c.fillStyle=PAL.card;rrect(c,P,y,W-P*2,BH,20);c.fill();c.fillStyle=PAL.ink;c.font=f(42,1);c.fillText(fitText(c,b.name,W-P*2-iw-70),P+30,y+34);
   c.fillStyle=PAL.muted;c.font=f(30);c.fillText(fitText(c,`${Object.values(b.cnt).reduce((a,n)=>a+n,0)} 人 · ${bdSum(b)}`,W-P*2-iw-70),P+30,y+92);
   xs.forEach((x,i)=>{const m=im[k+'/'+x];if(m)c.drawImage(m,W-P-20-iw+i*104,y+25,100,100);});y+=BH+16;});c.imageSmoothingEnabled=true;}
 else{c.fillStyle=PAL.ink;c.font=f(42,1);c.fillText('板子现场决定',P,y);y+=100;}
 if(v.wx.trim()){c.fillStyle='#1f7a45';rrect(c,P,y,W-P*2,116,20);c.fill();c.fillStyle='#d9f2e3';c.font=f(34);c.fillText('微信报名',P+30,y+40);c.fillStyle='#fff';c.font=f(48,1);c.fillText(fitText(c,v.wx.trim(),W-P*2-240),P+200,y+32);y+=150;}
 c.fillStyle=PAL.muted;c.font=f(26);c.fillText('狼人杀法官记录',P,H-66);return cv;}
async function makeInvite(){const v=window._iv,d=ivDate(v.date);if(!d)return toast('请先选日期');if(v.date<ivDay(new Date()))return toast('这个日期已经过了');
 sheet(`<h2>${ic('pic')} 开局通告图</h2>${note('正在生成…')}`);
 try{const cv=await drawInvite(v),blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw Error('toBlob');
  if(lastImg)URL.revokeObjectURL(lastImg.url);lastImg={name:`狼人杀通告-${v.date.replace(/-/g,'')}.png`,blob,url:URL.createObjectURL(blob),id:''};
  sheet(`<h2>${ic('pic')} 开局通告图</h2><img class="lp" src="${lastImg.url}" alt="开局通告图预览">${note('手机上也可以长按图片保存。图片只在本机生成。')}
   <div class="pkf"><button class="btn" onclick="openInvite()">← 修改</button><button class="btn pri" onclick="saveImage()">${ic('save')} 保存 / 分享</button></div>`);
 }catch(e){sheet(`<h2>${ic('pic')} 开局通告图</h2>${note('生成失败，请再试一次。')}<div class="pkf"><button class="btn" onclick="openInvite()">← 返回</button></div>`);}}

/* ---------- 导出 Excel ---------- */
// 在本机生成标准 .xlsx（不压缩的 zip），不依赖外部库，不上传
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};
function zipStore(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
 files.forEach(([name,text])=>{const nb=enc.encode(name),db=enc.encode(text),c=crc32(db);
  const head=[...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)];
  parts.push(new Uint8Array(head),nb,db);
  cen.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
  off+=head.length+nb.length+db.length;});
 const cl=cen.reduce((a,b)=>a+b.length,0);
 return new Blob([...parts,...cen,new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cl),...u32(off),...u16(0)])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
const xesc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const xcol=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;};
// 单元格：数字、文字；{p:比例} 显示成百分比；表头加粗
function xSheet(rows,widths){
 const cell=(v,r,c)=>{const ref=xcol(c)+(r+1);if(v===null||v===undefined||v==='')return '';
  if(v&&typeof v==='object'&&'p' in v)return v.p===null?'':`<c r="${ref}" s="2"><v>${v.p}</v></c>`;
  if(typeof v==='number'&&isFinite(v))return `<c r="${ref}"${r===0?' s="1"':''}><v>${v}</v></c>`;
  return `<c r="${ref}" t="inlineStr"${r===0?' s="1"':''}><is><t xml:space="preserve">${xesc(v)}</t></is></c>`;};
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`+
  (widths?`<cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`:'')+
  `<sheetData>${rows.map((row,r)=>`<row r="${r+1}">${row.map((v,c)=>cell(v,r,c)).join('')}</row>`).join('')}</sheetData></worksheet>`;}
function xlsxBlob(sheets){
 const ws=sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,xSheet(s.rows,s.w)]);
 return zipStore([
  ['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${ws.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xesc(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
  ...ws]);}
const rate=(a,b)=>({p:b?Math.round(a*1000/b)/1000:null});
// 积分榜一张表：总榜、好人榜、狼人榜接着排，“榜”一列可以筛选；名次规则和积分榜页面按积分排时相同
function lgSheet(gs){return {name:'积分榜',w:[10,8,14,8,8,8,8,10,8,10,16],rows:[['榜','名次','玩家','局数','胜','负','净胜','胜率','积分','升降','近 5 局（旧到新）'],
 ...Object.entries(LGS).flatMap(([sd,n])=>lgOf(gs,sd,'pt').main.map(p=>[n,p.r,p.n,p.m,p.w,p.l,p.w-p.l,rate(p.w,p.m),p.pt,p.d===null?'':p.d,p.s.slice(-5).map(x=>x.w?'胜':'负').join('')]))]};}
function statSheets(t){
 const side=g=>g.win&&g.win.side?SDN[g.win.side]+'胜':'未分胜负';
 return [
  {name:'总览',w:[16,12],rows:[['项目','数值'],['统计范围',STR[stR]],['对局数',t.gs.length],['已分胜负',t.fin.length],['好人胜',t.good],['狼人胜',t.wolf],...(t.fox?[['咒狐胜',t.fox]]:[]),['好人胜率',rate(t.good,t.fin.length)],['狼人胜率',rate(t.wolf,t.fin.length)],['平均天数',t.fin.length?+avgDay(t.fin):''],['导出时间',when({end:Date.now()})]]},
  {name:'各板子',w:[20,8,10,8,8,10,10,8],rows:[['板子','局数','已分胜负','好人胜','狼人胜','好人胜率','平均天数','咒狐胜'],...Object.entries(t.by).sort((a,b)=>b[1].length-a[1].length).map(([k,a])=>{const f=a.filter(g=>g.win&&g.win.side),g=winN(f,'good');return [bdName({board:k}),a.length,f.length,g,winN(f,'wolf'),rate(g,f.length),f.length?+avgDay(f):'',winN(f,'fox')];})]},
  {name:'玩家',w:[12,6,6,8,8,8,10,8,8,10,12,10,8,8,8,8,10,10,8,8,8,10,8,8,10,8,12,8],rows:[['玩家','局数','胜','总胜率','神民局','神民胜','神民胜率','狼人局','狼人胜','狼人胜率','站边票数','站对次数','站边率','放逐票','投给狼人','投狼率','神技次数','神技有效','神技率','狼刀','刀中神职','屠神率','放逐','放逐好人','抗推率','平均存活轮数','存活率'],
   ...Object.entries(t.P).sort((a,b)=>b[1].n-a[1].n).map(([n,p])=>{const gn=p.n-p.wolf-p.fx,gw=p.w-p.ww-p.fw;return [n,p.n,p.w,rate(p.w,p.n),gn,gw,rate(gw,gn),p.wolf,p.ww,rate(p.ww,p.wolf),p.sv,p.sg,rate(p.sg,p.sv),p.ev,p.ew,rate(p.ew,p.ev),p.jn,p.jg,rate(p.jg,p.jn),p.kn,p.kg,rate(p.kg,p.kn),p.xn,p.xg,rate(p.xg,p.xn),p.wolf?+(p.sr/2/p.wolf).toFixed(1):'',rate(p.sr,p.sl)];})]},
  {name:'玩家走势',w:[12,14,8,18,10,12,12],rows:[['玩家','最近 10 局','连胜','最拿手的板子','板子战绩','克星','输给克星'],...Object.entries(profOf(t.gs)).sort((a,b)=>b[1].seq.length-a[1].seq.length).map(([n,p])=>{const b=bestBd(p),x=nemOf(p);return [n,p.seq.slice(-10).map(q=>q.w?'胜':'负').join(''),streak(p.seq),b?bdName({board:b[0]}):'',b?`${b[1].w}/${b[1].n}`:'',x?x[0]:'',x?`${x[1].w}/${x[1].n}`:''];})]},
  {name:'对局',w:[17,18,6,10,...Array(12).fill(18)],rows:[['结束时间','板子','天数','结果',...Array.from({length:12},(_,i)=>`${i+1}号`)],
   ...t.gs.map(g=>[when({end:g.end||Date.now()}),bdName(g),+g.day||'',side(g),...g.seats.map(s=>[cleanName(String(g.names[s.n-1]||'')),s.role&&R[s.role]?R[s.role].n:'未录入',s.dead?`${s.at}${CAUSE[s.dead]||''}`:'存活'].filter(Boolean).join(' '))])]},
  {name:'搭档',w:[12,12,10,8,10,10,10],rows:[['玩家','搭档','同阵营局','一起赢','胜率','同是好人','同是狼人'],...pairsOf(t.gs).map(p=>[...p.ab,p.n,p.w,rate(p.w,p.n),p.n-p.wolf,p.wolf])]},
  {name:'克星',w:[12,12,10,8,10],rows:[['玩家','对手','对立局','赢','胜率'],...foePairs(profOf(t.gs)).map(p=>[p.a,p.b,p.n,p.w,rate(p.w,p.n)])]},
  {name:'座位',w:[8,8,8,8,10],rows:[['号码','局数','胜','胜率','当狼人'],...seatWin(t.gs).filter(x=>x.n).map(x=>[x.s,x.n,x.w,rate(x.w,x.n),x.wolf])]},
  lgSheet(t.gs),
 ];}
const xlsxName=()=>{const d=new Date(),p=x=>String(x).padStart(2,'0');return `狼人杀统计-${stR==='all'?'':STR[stR]+'-'}${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xlsx`;};
// 单局导出：玩家、过程、投票三张表
const CAMPN={god:'神职',villager:'平民',wolf:'狼人',third:'第三方'};
function gameSheets(g){
 const votes=[];g.log.forEach(l=>{const m=l.x.match(/^(放逐投票|警长投票)(（PK）)?：([\s\S]*)$/);if(!m)return;
  m[3].split('｜').forEach(t=>{const a=t.match(/^(\d+)号 ([\d.]+)票（(.*)）$/),b=t.match(/^弃票 (.*)$/);
   if(a)votes.push([l.t,m[1],m[2]?'PK':'第一轮',+a[1],+a[2],a[3].replace(/\u{1F396}/gu,'(警长)')]);else if(b)votes.push([l.t,m[1],m[2]?'PK':'第一轮','弃票','',b[1]]);});});
 return [
  {name:'玩家',w:[6,12,12,10,8,20],rows:[['号码','名字','身份','阵营','警长','结局'],...g.seats.map(s=>{const r=s.role&&R[s.role];return [s.n,cleanName(String(g.names[s.n-1]||'')),r?r.n:'未录入',r?CAMPN[r.c]:'',s.badge?'警长':'',s.dead?`${s.at}${CAUSE[s.dead]||''}`:'存活'];}),
   [],['板子',bdName(g)],...(hostOf(g)?[['主持人',hostOf(g)]]:[]),['结果',g.win&&g.win.side?winText(g.win):'未分胜负'],['天数',+g.day||'']]},
  {name:'过程',w:[8,14,60],rows:[['时间','事项','内容'],...g.log.filter(l=>!/^—— 天[亮黑] ——$/.test(l.x)).map(l=>{const x=l.x.replace(/\u{1F396}/gu,'(警长)').replace(/\u{1F3C6}\s*/gu,''),m=x.match(/^([^：｜\d]{1,8})：([\s\S]*)$/);return [l.t,m?m[1]:'',(m?m[2]:x).split('｜').join('；')];})]},
  {name:'投票',w:[8,10,8,8,8,30],rows:[['时间','类型','轮次','被投','票数','投票人'],...votes]},
 ];}
async function saveXlsx(name,blob){window._xlsx={name,blob};
 try{const f=new File([blob],name,{type:blob.type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return toast('已导出：'+name);}
 }catch(e){if(e&&e.name==='AbortError')return;}
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);toast('已导出：'+name);}
async function exportGameXlsx(id){const g=id?hist(id):S;if(!g)return;if(!g.log.length)return toast('还没有记录');
 const d=new Date(g.end||Date.now()),p=x=>String(x).padStart(2,'0');
 await saveXlsx(`狼人杀对局-${bdName(g)}-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xlsx`,xlsxBlob(gameSheets(g)));}
async function exportXlsx(){const t=statsOf(rangeGames());if(!t.gs.length)return toast('还没有对局');
 await saveXlsx(xlsxName(),xlsxBlob(statSheets(t)));}

loadPrefs();cbOld().forEach(d=>{if(!BOARDS[d.k])regB(d);});{const h=loadHist(),k='lrs-side2';cbHeal(h);ltAdd(h,localStorage.getItem(k)?[]:h.map(g=>g.id));try{localStorage.setItem(k,'1');}catch(e){}} // 升级后把已有的历史对局并入长期成绩
home=pristine()&&!S.n.step; // 走过一步就算已开局，刷新后留在对局
settle(); // 打开旧存档时也整理一次并补判胜负
booted=true;
/* ---------- 新版提示 ---------- */
// 网址带版本号（?v=96）：分享出去的链接每版不同，浏览器、微信不会拿旧页面
function cleanURL(){try{const q=new URLSearchParams(location.search);if(!q.has('v'))return;q.delete('v');history.replaceState(null,'',location.pathname+(q+''?'?'+q:'')+location.hash);}catch(e){}}
cleanURL(); // 网址不带版本号：旧链接里的 ?v= 也去掉
// 每次进首页都向服务器问一次最新版本号（带时间参数，绕过各级缓存）；不是最新就提示，用户点了才换。对局已存盘，刷新后接着录
// 何时检查：打开网页、回到这个页面（切回浏览器、亮屏、从后台回来）、进首页，以及开着时每 5 分钟；5 秒内只问一次
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkNew();});
addEventListener('focus',()=>checkNew());addEventListener('pageshow',e=>{if(e.persisted)checkNew();});
addEventListener('load',()=>setTimeout(checkNew,1500));setInterval(()=>{if(document.visibilityState==='visible')checkNew();},3e5);
async function checkNew(){if(Date.now()-ckAt<5e3)return;ckAt=Date.now();
 try{const t=await (await fetch('sw.js?t='+Date.now(),{cache:'no-store'})).text(),m=t.match(/werewolf-judge-v(\d+)/);if(!m||+m[1]<=verNo)return;
  const n=+m[1]!==latest;latest=+m[1];if(swReg)swReg.update().catch(()=>{});if(n)render();}catch(e){}} // 新版已在后台下载好也重画，提示里写明版本号
function updBar(){return newSW||latest>verNo?`<div class="winbar upd" onclick="applyUpdate()">${ic('star')} ${upWait?'正在下载新版，请稍候…':`有新版${latest>verNo?` v${latest}（现在是 ${VER}）`:''}，点此更新（对局保留）`}</div>`:'';}
// 点 LOGO：问服务器最新版本；有新版就下载换上，没有就刷新页面。对局先存盘，刷新后留在原来的画面，并说明结果
let lgBusy=false;const RFK='lrs-refresh';
async function logoTap(){if(lgBusy||upWait||applying)return;lgBusy=true;save();document.querySelector('.lgb')?.classList.add('on');toast('正在检查最新版…');
 let n=0;const c=new AbortController(),t=setTimeout(()=>c.abort(),8e3);
 try{n=+((await (await fetch('sw.js?t='+Date.now(),{cache:'no-store',signal:c.signal})).text()).match(/werewolf-judge-v(\d+)/)||[])[1]||0;}catch(e){}clearTimeout(t);
 try{sessionStorage.setItem(RFK,JSON.stringify({v:VER,home,net:!!n}));}catch(e){}
 if(newSW||n>verNo){lgBusy=false;latest=Math.max(latest,n);toast('正在更新到最新版…');applyUpdate();return;}
 location.reload();}
function afterRefresh(){let r=null;try{r=JSON.parse(sessionStorage.getItem(RFK));sessionStorage.removeItem(RFK);}catch(e){}if(!r)return;if(r.home&&!home)goHome();
 toast(r.v!==VER?`已更新到最新版 ${VER}`:r.net?`已刷新，现在是最新版 ${VER}`:`已刷新。没连上网，查不到有没有新版（现在是 ${VER}）`);}
afterRefresh();
function applyUpdate(){save();
 if(newSW){applying=true;newSW.postMessage('skip');setTimeout(()=>location.reload(),3000);return;}
 if(!swReg){upWait=1;render();Promise.all(['','app.js','sw.js'].map(f=>fetch(f||location.pathname,{cache:'reload'}).catch(()=>{}))).then(()=>location.reload());return;} // 没有离线缓存的浏览器：重新下载网页再刷新
 if(upWait)return;upWait=setTimeout(()=>{upWait=0;render();toast('新版还在发布，请过几分钟再点');},2e4);render();swReg.update().catch(()=>{}); // 还没下载完：下载好就换
}
function watchSW(reg){
 swReg=reg;
 const ready=w=>{if(w&&navigator.serviceWorker.controller){newSW=w;if(upWait){clearTimeout(upWait);upWait=0;applyUpdate();}else render();}};
 const follow_=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed')ready(w);});
 ready(reg.waiting);follow_(reg.installing);
 reg.addEventListener('updatefound',()=>follow_(reg.installing));
 let last=Date.now(); // 长时间开着时，回到前台顺便检查
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(Date.now()-last>6e5){last=Date.now();reg.update().catch(()=>{});}});
}
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying){applying=false;location.reload();}});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(watchSW).catch(()=>{}));
}
