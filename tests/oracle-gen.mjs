// 世界杯、觉醒石像鬼、复仇者联盟，以及 v85 新增 10 个板子的独立计算：只用真实身份和当晚录入的技能，按规则自己算死亡、比分、查验、胜负
// 不调用 App 的 resolve / judge / wcScore 等函数；跨夜状态（比分、黄牌、诅咒、盔甲、转化者……）也自己记
export const NEW=new Set(['silence','butterfly','ghost','rogue','bigwolf','hidwolf','wildchild','tamer','fox9','std9','hguard','beautyh','ww7','ww8','ww10','whitewolf','wwknight','ww15','won6','won10','wonder','cfox10','cfox','cfoxcrow','open6','dark6','hunt6','cloud6','last8','fast10','beauty10','mask10','hunt10','hid10','awk10','awk']);
// v127：屠城板、女巫首夜可自救的板子
const CITYB=new Set(['ww8','won6','open6','dark6','hunt6','cloud6','hunt10']),NOK1=new Set(['hunt6','last8','hunt10']),SELF1=new Set(['ww7','ww8','ww10','won10','cfox10','cloud6','fast10','beauty10','mask10','hid10','agar10','agd10','awk10']);
// 所有狼人夜里见面的板子才有屠城条件；大灰狼、隐狼离群，不算
const CITY=new Set(['silence','butterfly','ghost','rogue','wildchild','fox9','std9','hguard','beautyh','ww7','ww8','ww10','whitewolf','wwknight','ww15','won6','won10','wonder','cfox10','cfox','cfoxcrow','open6','dark6','cloud6','last8','fast10','beauty10','mask10','awk10','awk']); // 猎杀潜狼全是猎人，人数相等时还能开枪翻盘，不算屠城条件
export function mkOracle(bd,deck,R){
 const N=deck.length,S12=Array.from({length:N},(_,i)=>i+1); // 9 人板只有 9 个座位
 const NB=NEW.has(bd),AG=['agarg','agargg','agar10','agd10'].includes(bd);
 const role=[null,...deck],orig=k=>deck.indexOf(k)+1,cur=k=>role.indexOf(k);
 const how={},alive=x=>!!x&&!how[x];
 // 狼王爪：觉醒狼王两次，传出一次少一次；开枪次数按人数算
 const claw=x=>role[x]==='awolfking'?2-O.x.claws.length:O.x.claws.includes(x)?1:0;
 const sm={},shot={has:x=>(sm[x]||0)>=Math.max(1,claw(x)),add:(x,no)=>{sm[x]=no?9:(sm[x]||0)+1;},delete:x=>{sm[x]=sm[x]>1&&sm[x]<9?sm[x]-1:0;}};
 const O={role,how,win:null,conv:0,lastDream:0,lastEx:0,todayEx:0,used:{anti:0,poison:0},
  x:{hug:0,mark:0,bkill:0,stab:0,ghost:0,lastGuard:0,lastMute:0,lastCurse:0,lastCharm:0,charmed:0,muted:0,cursed:0,due:0,model:0,turned:0,vote:{rec:false,v:0},prev:{rec:false,v:0},traded:0,lucky:null,lastLG:0,foxN:0,claws:[]},
  wc:{g:0,w:0,ma:{h:0,m:0},yc:{},red:0},
  av:{armor:0,cursed:[],enh:{},hammer:0,votes:0,sac:[],thorDie:0,odin:0,shield:0,lastGuard:0,charmed:0}};
 const base=x=>R[role[x]].c;
 // 野孩子：榜样没出局前算平民，变狼后算狼人
 const camp=x=>AG&&x===O.conv?'wolf':role[x]==='wildchild'?(O.x.turned?'wolf':'villager'):base(x);
 const wolf=x=>camp(x)==='wolf';
 const convLost=()=>!!O.conv&&!S12.some(x=>x!==O.conv&&alive(x)&&base(x)==='wolf');
 const kill=(x,c,day,night)=>{how[x]={c,day,night};};
 // 世界杯比分：队长对决累计 + 放逐、黄牌、红卡出局（狼人出局好人 +1，好人出局狼人 +1；狼刀不计）
 const score=()=>{let g=O.wc.g,w=O.wc.w;for(const x of S12){const h=how[x];if(h&&['exile','yellow','red'].includes(h.c)){if(wolf(x))g++;else w++;}}return {g,w};};
 // 胜负：屠边；觉醒石像鬼全部狼人见面，可屠城（转化者不在狼窝时不算）；世界杯先得 5 分；复仇者奥丁神力 4 人全中
 function judge(){
  const al=S12.filter(alive),n=c=>al.filter(x=>camp(x)===c).length,g=n('god'),v=n('villager'),w=n('wolf');
  const city=AG&&w>0&&w>=g+v&&(!O.conv||!alive(O.conv)||convLost())||CITY.has(bd)&&w>0&&w>=al.length-w;
  let W=((CITYB.has(bd)?!g&&!v:!g||!v)||city)?'wolf':null,G=!w?'good':null;
  if(bd==='avengers'&&O.av.odin)G='good';
  if(bd==='worldcup'){const s=score();if(s.g>=5)G='good';if(s.w>=5)W='wolf';}
  // 咒狐：任何一边达成条件时还在场，或就在这一夜出局，都算咒狐获胜
  const fx=orig('cfox');if(fx&&(W||G)){if(O.win==='fox'||alive(fx)||O.x.foxN)return O.win='fox';}
  if(O.win&&O.win!=='fox'&&(O.win==='wolf'?W:G))return O.win; // 先达成的结果不变
  return O.win=W||G;
 }
 const NOGUN=['poison','dreamkill','love','dream'];
 const gunRole=x=>['hunter','wolfking'].includes(role[x])||claw(x)>0;
 const lastW=(x,D=[])=>claw(x)>0&&!S12.some(y=>y!==x&&alive(y)&&!D.includes(y)&&base(y)==='wolf');
 const ng={}; // 夜里出局、不能开枪的玩家
 // 白天能否开枪：持枪身份，今天（含昨夜）出局，死因允许，还没开过枪，转化者没失去技能
 const gunOK=(x,d)=>gunRole(x)&&!!how[x]&&how[x].day===d&&!NOGUN.includes(how[x].c)&&!ng[x]&&!shot.has(x)&&!(lastW(x)&&!sm[x])&&!(AG&&x===O.conv&&convLost());
 // 白天出局：狼美人带走被魅惑者
 // 一批死亡之后：野孩子变狼、弱化版隐狼随狼队出局、九尾狐掉光尾巴。返回随之出局的人
 const tails=()=>9-S12.reduce((a,x)=>a+(alive(x)||role[x]==='fox9'?0:base(x)==='god'?2:base(x)==='villager'?1:0),0);
 function after(d,night){const out=[],h=orig('hidwolf'),f=orig('fox9'),wc=orig('wildchild');
  if(wc&&O.x.model&&!O.x.turned&&alive(wc)&&!alive(O.x.model))O.x.turned=1;
  if(bd==='tamer'&&alive(h)&&!S12.some(x=>x!==h&&alive(x)&&base(x)==='wolf')){kill(h,'hid',d,night);out.push(h);}
  if(f&&alive(f)&&tails()<=0){kill(f,'fox',d,night);out.push(f);}
  return out;}
 function dayKill(x,c,d){O.x.foxN=0;const out=[x];kill(x,c,d,false);if(c==='exile')O.todayEx=x;
  if(NB){const b=role[x]==='beauty'&&O.x.charmed;if(b&&alive(b)&&role[b]!=='rogue'){kill(b,'love',d,false);out.push(b);}return [...out,...after(d,false)].sort((a,b)=>a-b);}
  const b=role[x]==='beauty'&&O.av.charmed;if(b&&alive(b)){kill(b,'love',d,false);out.push(b);}return out.sort((a,b)=>a-b);}
 // 开枪：老流氓只负伤（第二天发言后死，已中毒的按较早的算）；夜里死的猎人打不死恶灵骑士
 function shotAt(x,t,d){
  if(role[t]==='rogue'){O.x.due=O.x.due>=d?Math.min(O.x.due,d+1):d+1;return [];}
  if(role[t]==='ghost'&&how[x].night)return [];
  return dayKill(t,'shot',d);}
 const rogueDue=d=>O.x.due===d&&alive(orig('rogue'))?orig('rogue'):0;
 const vote=v=>{O.x.vote={rec:true,v};};
 const canBoom=()=>S12.filter(x=>alive(x)&&wolf(x)&&!['beauty','ghost','bigwolf','hidwolf'].includes(role[x]));
 // 夜里各步骤面板上必须出现的话
 function says(k,d){
  if(k==='fox9'&&alive(orig('fox9')))return `现在有 ${tails()} 条尾巴`;
  if(k==='hidwolf'&&bd!=='tamer'&&d>1&&alive(orig('hidwolf')))return S12.some(x=>alive(x)&&role[x]==='wolf')?'未带刀 · 倒拇指':'隐狼带刀 · 大拇指';
  return '';}
 const save=()=>JSON.stringify({O,how,ng,shot:{...sm}});
 const load=j=>{const o=JSON.parse(j);for(const [t,s] of [[how,o.how],[ng,o.ng]]){for(const k in t)delete t[k];Object.assign(t,s);}for(const k in sm)delete sm[k];Object.assign(sm,o.shot);for(const k in o.O)if(!['role','how'].includes(k))O[k]=o.O[k];};
 function nightStart(d){O.x.prev=O.x.vote;O.x.vote={rec:false,v:0};O.x.foxN=0;if(d>1){O.lastEx=O.todayEx;O.todayEx=0;}}
 // 天亮结算。n 为当晚录入的技能（法官的点击），返回死亡、死因、应出现的记录、违规
 function night(d,n){
  const C={},E=[],bad=[],chk=(c,m)=>{if(!c)bad.push(m);};
  const die=(x,c)=>{if(x&&alive(x)&&!C[x])C[x]=c;};
  if(NOK1.has(bd)&&d===1)chk(n.knife===0,'首夜无狼刀的板子首夜刀了人');
  if(bd==='worldcup'){
   const h=orig('haaland'),m=orig('mbappe'),ref=orig('referee'),vr=orig('var'),hH=alive(h),hM=alive(m),rA=alive(ref);
   chk(hH||!n.hK,'哈队出局后还出招');chk(hM||!n.mK,'姆队出局后还出招');
   chk(!(O.wc.ma.h&&n.hM),'哈队互攻用了两次');chk(!(O.wc.ma.m&&n.mM),'姆队互攻用了两次');
   if(hH&&!n.hK)bad.push('哈队没出招');if(hM&&!n.mK)bad.push('姆队没出招');
   const BEAT={def:'atk',hyd:'def',atk:'hyd'}; // 防守胜进攻，补水胜防守，进攻胜补水
   let dg=0,dw=0;
   if(hH&&n.hK&&hM&&n.mK){if(BEAT[n.hK]===n.mK)dg++;else if(BEAT[n.mK]===n.hK)dw++;}
   if(hH&&n.hM&&n.hT){if(n.hK&&n.hT===m)dg+=2;O.wc.ma.h=1;}
   if(hM&&n.mM&&n.mT){if(n.mK&&n.mT===h)dw+=2;O.wc.ma.m=1;}
   const self=n.knife===ref;
   chk(!n.anti||(rA&&!O.used.anti&&n.knife>0&&!(self&&d===1)),'裁判吹哨不合规则');
   chk(!n.red||(rA&&self&&d===1&&!O.wc.red&&!n.anti),'红卡不合规则');
   chk(!n.yc||(rA&&!n.anti),'黄牌不合规则');
   if(n.knife>0&&!n.anti)die(n.knife,'knife');
   if(n.red>0){die(n.red,'red');O.wc.red=1;}
   if(n.yc>0){const c=(O.wc.yc[n.yc]||0)+1;O.wc.yc[n.yc]=c;if(c>=2)die(n.yc,'yellow');}
   if(n.anti)O.used.anti=1;
   O.wc.g+=dg;O.wc.w+=dw;
   if(alive(vr)&&(n.vc||[]).length===2){const c=x=>wolf(x)&&role[x]!=='mbappe'?'w':'g';E.push(`VAR：${n.vc.join('、')}号 → ${c(n.vc[0])!==c(n.vc[1])?'犯规':'没犯规'}`);}
  }
  if(NB){
   const X=O.x,p=k=>orig(k),h=n.hug>0?n.hug:0,act=k=>alive(p(k))&&(k==='butterfly'||p(k)!==h),ring=c=>[(c+N-2)%N+1,c,c%N+1];
   chk(!h||(act('butterfly')&&!X.hug&&h!==p('butterfly')&&alive(h)),'拥抱不合规则');
   chk(!(n.mark>0)||(act('diviner')&&!X.mark),'标记不合规则');
   const K=n.knife>0?n.knife:0,B=n.bkill>0?n.bkill:0,P=n.poison>0?n.poison:0,T=n.stab>0?n.stab:0;
   chk(!(h&&wolf(h)&&K),'抱到狼人，狼队还刀人');
   chk(!K||(alive(K)&&!['ghost','beauty'].includes(role[K])),'刀口不合规则');
   if(n.mark>0)chk((!K||ring(n.mark).includes(K))&&(!B||ring(n.mark).includes(B)),'刀口不在占卜师标记范围内');
   chk(!B||(act('bigwolf')&&!X.bkill&&alive(B)&&B!==p('bigwolf')),'大灰狼击杀不合规则');
   chk(!(n.anti||P)||act('witch'),'女巫不能用药时用了药');chk(!(n.anti&&P),'同一夜用了两瓶药');
   chk(!n.anti||(!O.used.anti&&K&&(K!==p('witch')||d===1&&SELF1.has(bd))),'解药不合规则');chk(!P||(!O.used.poison&&alive(P)),'毒药不合规则');
   chk(!n.check||(act('seer')&&alive(n.check)),'查验不合规则');
   chk(!(n.guard>0)||(act('guard')&&n.guard!==X.lastGuard),'守护不合规则');
   chk(!(n.mute>0)||(act('silencer')&&n.mute!==X.lastMute),'禁言不合规则');
   chk(!(n.crowC>0)||(act('crow')&&n.crowC!==X.lastCurse),'诅咒不合规则');
   chk(!(n.charm>0)||(act('beauty')&&n.charm!==X.lastCharm&&n.charm!==p('beauty')),'魅惑不合规则');
   chk(!T||(d>1&&act('stalker')&&!X.stab&&alive(T)&&T!==O.lastEx&&(!X.prev.rec||X.prev.v===T)),`暗杀不合规则：${T} 昨天投 ${JSON.stringify(X.prev)}`);
   chk(d===1||!n.wildM,'第二晚还在选榜样');
   // 奇迹商人：整局一次；选到狼人则自己出局；技能当晚起可用一次
   const wo=p('wonder'),tr=n.trade;let lk=X.lucky;
   if(tr){chk(alive(wo)&&!X.traded&&tr.n!==wo&&alive(tr.n)&&['check','poison','guard'].includes(tr.skill),'选幸运儿不合规则');X.traded=1;if(wolf(tr.n))die(wo,'trade');else lk={n:tr.n,skill:tr.skill,used:0};}
   const lok=lk&&!lk.used&&alive(lk.n),LP=n.lpoison>0?n.lpoison:0,LC=n.lcheck>0?n.lcheck:0,LG=n.lguard>0?n.lguard:0;
   chk(!LP||(lok&&lk.skill==='poison'&&alive(LP)&&!(role[lk.n]==='witch'&&LP===P)),'幸运儿毒药不合规则');
   chk(!LC||(lok&&lk.skill==='check'&&alive(LC)&&LC!==lk.n&&!(role[lk.n]==='seer'&&LC===n.check)),'幸运儿查验不合规则');
   chk(!LG||(lok&&lk.skill==='guard'&&alive(LG)&&!(role[lk.n]==='guard'&&(LG===n.guard||LG===X.lastGuard||LG===X.lastLG))),'幸运儿守护不合规则');
   if(role[(X.lucky||{}).n]==='guard')chk(!(n.guard>0)||n.guard!==X.lastLG,'守卫守了自己昨晚用幸运儿技能守的人');
   if(lok&&(LP||LC||LG))lk.used=1;X.lucky=lk;X.lastLG=lk&&role[lk.n]==='guard'?LG:0;
   if(LC)E.push(`${LC}号 → ${wolf(LC)?'狼人':'好人'}`);if(LG)E.push(`幸运儿：守 ${LG}号`);
   // 摄梦人：每晚必须摄一人，梦游者免疫狼刀和毒药；连续两夜同一人、或摄梦人当夜死亡，梦游者死亡
   const dm=p('dreamer'),dz=n.dream>0?n.dream:0;if(dm)chk(alive(dm)?dz&&alive(dz)&&dz!==dm:!dz,'摄梦不合规则 '+dz);
   if(LP&&LP!==dz&&role[LP]!=='ghost')die(LP,'poison');
   const cf=p('cfox');if(cf&&alive(cf)&&n.check===cf)die(cf,'curse'); // 咒狐被预言家查验则出局
   if(P&&P!==dz){if(role[P]==='rogue')X.due=d;else if(role[P]!=='ghost')die(P,'poison');}
   if(K&&K!==dz&&role[K]!=='cfox'&&(n.guard===K||LG===K)===!!n.anti)die(K,'knife'); // 守护、解药只有一个时救下；同守同救死亡
   if(B&&role[B]!=='ghost')die(B,'bkill');
   if(T)die(T,'stab');
   if(dz&&(dz===O.lastDream||C[dm])){if(!C[dz])E.push(C[dm]&&dz!==O.lastDream?`摄梦人死亡，梦游者 ${dz}号 一同死亡`:`${dz}号 连续两夜被摄梦，死亡`);die(dz,'dream');}if(dm)O.lastDream=dz;
   const g=p('ghost');if(g&&alive(g)&&!X.ghost){if(P===g){die(p('witch'),'ghost');X.ghost=1;}else if(n.check===g){die(p('seer'),'ghost');X.ghost=1;}}
   const bw=p('beauty'),ch=n.charm>0?n.charm:0;if(bd!=='rogue'&&bw&&C[bw]&&ch&&!C[ch]&&alive(ch)){die(ch,'love');E.push(`狼美人死亡，被魅惑的 ${ch}号 殉情`);} // 狼美人夜里被毒，被魅惑者殉情；老流氓板吃毒不能带人
   if(n.check)E.push(`预言家查验：${n.check}号 → ${wolf(n.check)&&role[n.check]!=='hidwolf'?'狼人':'好人'}`);
   if(bd==='tamer'){const t=p('tamer'),side=i=>{for(let j=1;j<N;j++){const y=((t-1+i*j)%N+N)%N+1;if(alive(y))return y;}return 0;}; // 用入夜前的座位
    E.push(alive(t)&&!C[t]&&[side(-1),side(1)].some(y=>y&&wolf(y)&&role[y]!=='hidwolf')?'熊：咆哮':'熊：没有咆哮');}
   if(n.anti)O.used.anti=1;if(P)O.used.poison=1;if(h){X.hug=1;ng[h]=1;}if(n.mark>0)X.mark=1;if(B)X.bkill=1;if(T)X.stab=1;if(n.wildM>0)X.model=n.wildM;
   X.lastGuard=n.guard>0?n.guard:0;X.lastMute=n.mute>0?n.mute:0;X.lastCurse=n.crowC>0?n.crowC:0;X.lastCharm=X.charmed=n.charm>0?n.charm:0;
   X.muted=X.lastMute&&!C[X.lastMute]?X.lastMute:0;X.cursed=X.lastCurse&&!C[X.lastCurse]?X.lastCurse:0;
   if(h&&!C[h])delete ng[h]; // 被抱只影响当夜
  }
  if(AG){
   const gu=orig('guard'),ad=orig('adreamer'),wi=orig('witch'),se=orig('seer'),ag=orig('agargoyle');
   const blk=x=>!alive(x)||(x===O.conv&&convLost());
   chk(blk(ad)?!n.dream:(!!n.dream&&n.dream!==O.lastDream&&alive(n.dream)),'摄取不合规则 '+n.dream+' 昨晚 '+O.lastDream);
   chk(d===1||!n.conv,'第二晚还在转化');
   if(d===1&&alive(ag))chk(!!n.conv,'首夜没有转化');
   if(d===1&&n.conv)chk(alive(n.conv)&&!wolf(n.conv)&&[n.conv%N+1,(n.conv+N-2)%N+1].some(wolf),'转化目标不是狼人相邻的好人');
   chk(!(n.anti||n.poison)||!blk(wi),'女巫不能用药时用了药');
   chk(!n.anti||(!O.used.anti&&n.knife>0&&(n.knife!==wi||d===1&&SELF1.has(bd))),'解药不合规则（女巫不能自救、只有一瓶）');
   chk(!n.poison||!O.used.poison,'毒药用了两次');
   chk(!n.dkill||(d>1&&!blk(ad)),'梦语出局不合规则');
   chk(!n.check||!blk(se),'预言家不能验时验了人');
   if(gu)chk(!(n.guard>0)||(!blk(gu)&&alive(n.guard)&&n.guard!==O.x.lastGuard),'守护不合规则');
   const safe=x=>!!n.dream&&x===n.dream; // 梦语者当晚免疫一切夜间伤害
   if(n.poison&&!safe(n.poison))die(n.poison,'poison');
   if(n.knife>0&&!safe(n.knife)&&(!!gu&&n.guard===n.knife)===!!n.anti)die(n.knife,'knife');O.x.lastGuard=n.guard>0?n.guard:0;
   if(n.dkill&&n.dream&&d>1&&!blk(ad)&&alive(n.dream))C[n.dream]='dreamkill';
   if(n.check)E.push(`预言家查验：${n.check}号 → ${base(n.check)==='wolf'||(n.check===O.conv&&d>1)?'狼人':'好人'}`);
   if(n.anti)O.used.anti=1;if(n.poison)O.used.poison=1;
  }
  if(bd==='avengers'){
   const A=O.av,th=orig('thor'),cp=orig('cap'),dm=orig('doom'),stg=orig('strange'),lk=orig('loki'),sk=['seer','bear','medium','star'][d-1]||'';
   // 强化：点到黑法师当晚换身份，点错落空，能力照样用掉
   chk(d<=3||!n.enhT,'第四晚还在强化');
   if(n.enhT&&n.enhK){chk(!A.enh[n.enhK],'强化能力重复');chk(n.enhT!==dm,'强化了毁灭博士');A.enh[n.enhK]=1;
    if(role[n.enhT]==='wolf')role[n.enhT]=n.enhK;else E.push(`强化 ${n.enhT}号 → ${R[n.enhK].n}（不是黑法师，落空`);}
   if(d===1)chk(!(n.knife>0),'黑法师第一夜刀人');
   chk(!n.hammer||(!A.hammer&&alive(th)),'雷神之锤用了两次');
   chk(!n.curse||!A.cursed.includes(n.curse),'诅咒重复');
   chk(!(n.guard>0)||n.guard!==A.lastGuard,'美队连续两晚守同一人');
   const armor=alive(dm)&&!A.armor&&(n.knife===dm||n.hammer===dm||(sk==='seer'&&alive(stg)&&n.stC===dm));
   const prevTD=A.thorDie,K=n.knife>0?n.knife:0;
   if(K){if(n.guard===K&&n.curse!==K){}else if(K===dm&&armor){}else if(K===th)A.thorDie=d+1;else die(K,'knife');}
   if(n.hammer&&alive(th)){const H=n.hammer;if(n.curse===H)die(th,'hammer');else if(H===cp){}else if(H===dm&&armor){}else die(H,'hammer');A.hammer=1;}
   if(alive(th)&&prevTD===d)die(th,'knife');
   const bt=cur('beauty');if(bt>0&&C[bt]&&n.charm&&!C[n.charm]&&alive(n.charm))die(n.charm,'love');
   // 奥丁神力：献祭三人都出局后觉醒（白天出局当夜觉醒，夜里出局隔一夜）
   const aw=alive(th)&&A.sac.length===3&&A.sac.every(x=>!alive(x))&&d>=Math.max(...A.sac.map(x=>how[x].day+(how[x].night?2:1)));
   chk(aw||!(n.odin||[]).length,'奥丁神力未觉醒就使用');
   if(aw&&(n.odin||[]).length===4){const c=n.odin.filter(wolf).length;E.push(`奥丁神力 ${n.odin.join('、')}号 → 毁灭阵营 ${c} 人`);if(c===4)A.odin=1;}
   if(d===1&&(n.sac||[]).length===3)A.sac=[...n.sac];
   if(d===1){E.push({m:'洛基拿到一个黑法师和一个复仇者',f:t=>{const r=/洛基：得知 (\d+)、(\d+)号/.exec(t);if(!r)return false;const q=[+r[1],+r[2]],mage=q.filter(x=>deck[x-1]==='wolf').length,good=q.filter(x=>!wolf(x)&&x!==lk&&x!==dm).length;return mage===1&&good===1;}});}
   if(alive(stg)){
    if(sk==='seer'&&n.stC)E.push(`奇异博士查验：${n.stC}号 → ${n.stC===dm&&!A.armor?'金水':wolf(n.stC)?'查杀':'金水'}`);
    if(sk==='bear'){const near=dir=>{for(let i=1;i<12;i++){const x=((stg-1+dir*i)%12+12)%12+1;if(alive(x)&&x!==stg)return x;}return 0;},p=[...new Set([near(-1),near(1)].filter(Boolean))];
     E.push(`奇异博士（熊）：两侧 ${p.join('、')}号 → ${p.some(wolf)?'咆哮':'不咆哮'}`);}
    if(sk==='medium'&&n.stM)E.push(`奇异博士验身份：${n.stM}号 → ${R[role[n.stM]].n}`);
    if(sk==='star'&&(n.stS||[]).length===3)E.push(`奇异博士观星：${n.stS.join('、')}号 → 毁灭阵营 ${n.stS.filter(wolf).length} 人`);
   }
   const cv=Object.entries(n.cv||{}),t=alive(cp)?cv.filter(([v,x])=>+x===cp&&role[+v]==='villager'&&alive(+v)).length:0;
   if(cv.length)E.push(`美国队长今晚 ${t} 票，累计 ${A.votes+t} 票`);
   A.armor=A.armor||armor;A.votes+=t;if(n.curse)A.cursed.push(n.curse);
   A.shield=n.guard>0&&n.curse!==n.guard?n.guard:0;A.lastGuard=n.guard>0?n.guard:0;A.charmed=n.charm||0;
  }
  if(n.claw){const k=orig('awolfking');chk(alive(k)&&n.claw!==k&&alive(n.claw)&&wolf(n.claw)&&O.x.claws.length<2&&!O.x.claws.includes(n.claw),'传狼王爪不合规则 '+n.claw);O.x.claws=[...O.x.claws,n.claw];E.push(`觉醒狼王：把一次狼王爪传给 ${n.claw}号`);}
  const D=Object.keys(C).map(Number).sort((a,b)=>a-b);
  // 夜里出局的持枪身份：被毒、梦语出局、殉情不能开枪；失去技能的转化者也不能
  for(const x of D)if(gunRole(x)&&(NOGUN.includes(C[x])||lastW(x,D)||(AG&&x===O.conv&&convLost())))ng[x]=1;
  if(AG){if(d===1&&n.conv)O.conv=n.conv;O.lastDream=n.dream||0;}
  for(const x of D)kill(x,C[x],d,true);O.x.foxN=D.includes(orig('cfox'))?1:0;
  const Z=NB?after(d,true):[];
  if(bd==='worldcup'){const s=score();E.push(`比分：好人 ${s.g} : ${s.w} 狼人`);}
  return {D,Z,C,E,bad};
 }
 // 守墓人：昨天被放逐的人是好人还是狼人
 const graveSays=()=>!O.lastEx?'昨天无人被放逐':wolf(O.lastEx)?'狼人 · 倒拇指':'好人 · 大拇指';
 return {gunRole,O,role,how,alive,wolf,camp,score,judge,night,nightStart,dayKill,gunOK,ng,shot,graveSays,shield:()=>O.av.shield,convLost,N,NB,S:S12,shotAt,rogueDue,vote,canBoom,says,save,load,
  cursed:()=>O.x.cursed&&alive(O.x.cursed)?O.x.cursed:0,muted:()=>O.x.muted&&alive(O.x.muted)?O.x.muted:0};
}
