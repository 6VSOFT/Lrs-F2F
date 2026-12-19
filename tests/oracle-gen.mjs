// 世界杯、觉醒石像鬼、复仇者联盟的独立计算：只用真实身份和当晚录入的技能，按规则自己算死亡、比分、查验、胜负
// 不调用 App 的 resolve / judge / wcScore 等函数；跨夜状态（比分、黄牌、诅咒、盔甲、转化者……）也自己记
export function mkOracle(bd,deck,R){
 const S12=Array.from({length:12},(_,i)=>i+1);
 const role=[null,...deck],orig=k=>deck.indexOf(k)+1,cur=k=>role.indexOf(k);
 const how={},alive=x=>!!x&&!how[x],shot=new Set();
 const O={role,how,win:null,conv:0,lastDream:0,lastEx:0,todayEx:0,used:{anti:0,poison:0},
  wc:{g:0,w:0,ma:{h:0,m:0},yc:{},red:0},
  av:{armor:0,cursed:[],enh:{},hammer:0,votes:0,sac:[],thorDie:0,odin:0,shield:0,lastGuard:0,charmed:0}};
 const base=x=>R[role[x]].c;
 const camp=x=>bd==='agarg'&&x===O.conv?'wolf':base(x);
 const wolf=x=>camp(x)==='wolf';
 const convLost=()=>!!O.conv&&!S12.some(x=>x!==O.conv&&alive(x)&&base(x)==='wolf');
 const kill=(x,c,day,night)=>{how[x]={c,day,night};};
 // 世界杯比分：队长对决累计 + 放逐、黄牌、红卡出局（狼人出局好人 +1，好人出局狼人 +1；狼刀不计）
 const score=()=>{let g=O.wc.g,w=O.wc.w;for(const x of S12){const h=how[x];if(h&&['exile','yellow','red'].includes(h.c)){if(wolf(x))g++;else w++;}}return {g,w};};
 // 胜负：屠边；觉醒石像鬼全部狼人见面，可屠城（转化者不在狼窝时不算）；世界杯先得 5 分；复仇者奥丁神力 4 人全中
 function judge(){
  const al=S12.filter(alive),n=c=>al.filter(x=>camp(x)===c).length,g=n('god'),v=n('villager'),w=n('wolf');
  const city=bd==='agarg'&&w>0&&w>=g+v&&(!O.conv||!alive(O.conv)||convLost());
  let W=(!g||!v||city)?'wolf':null,G=!w?'good':null;
  if(bd==='avengers'&&O.av.odin)G='good';
  if(bd==='worldcup'){const s=score();if(s.g>=5)G='good';if(s.w>=5)W='wolf';}
  if(O.win&&(O.win==='wolf'?W:G))return O.win; // 先达成的结果不变
  return O.win=W||G;
 }
 const NOGUN=['poison','dreamkill','love','dream'];
 const gunRole=x=>['hunter','wolfking'].includes(role[x]);
 const ng={}; // 夜里出局、不能开枪的玩家
 // 白天能否开枪：持枪身份，今天（含昨夜）出局，死因允许，还没开过枪，转化者没失去技能
 const gunOK=(x,d)=>gunRole(x)&&!!how[x]&&how[x].day===d&&!NOGUN.includes(how[x].c)&&!ng[x]&&!shot.has(x)&&!(bd==='agarg'&&x===O.conv&&convLost());
 // 白天出局：狼美人带走被魅惑者
 function dayKill(x,c,d){const out=[x];kill(x,c,d,false);if(c==='exile')O.todayEx=x;
  const b=role[x]==='beauty'&&O.av.charmed;if(b&&alive(b)){kill(b,'love',d,false);out.push(b);}return out.sort((a,b)=>a-b);}
 function nightStart(d){if(d>1){O.lastEx=O.todayEx;O.todayEx=0;}}
 // 天亮结算。n 为当晚录入的技能（法官的点击），返回死亡、死因、应出现的记录、违规
 function night(d,n){
  const C={},E=[],bad=[],chk=(c,m)=>{if(!c)bad.push(m);};
  const die=(x,c)=>{if(x&&alive(x)&&!C[x])C[x]=c;};
  if(bd==='worldcup'){
   const h=orig('haaland'),m=orig('mbappe'),ref=orig('referee'),vr=orig('var'),hH=alive(h),hM=alive(m),rA=alive(ref);
   chk(hH||!n.hK,'Haaland 出局后还出招');chk(hM||!n.mK,'Mbappe 出局后还出招');
   chk(!(O.wc.ma.h&&n.hM),'Haaland 互攻用了两次');chk(!(O.wc.ma.m&&n.mM),'Mbappe 互攻用了两次');
   if(hH&&!n.hK)bad.push('Haaland 没出招');if(hM&&!n.mK)bad.push('Mbappe 没出招');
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
  if(bd==='agarg'){
   const ad=orig('adreamer'),wi=orig('witch'),se=orig('seer'),ag=orig('agargoyle');
   const blk=x=>!alive(x)||(x===O.conv&&convLost());
   chk(blk(ad)?!n.dream:(!!n.dream&&n.dream!==O.lastDream&&alive(n.dream)),'摄取不合规则 '+n.dream+' 昨晚 '+O.lastDream);
   chk(d===1||!n.conv,'第二晚还在转化');
   if(d===1&&alive(ag))chk(!!n.conv,'首夜没有转化');
   if(d===1&&n.conv)chk(alive(n.conv)&&!wolf(n.conv)&&[n.conv%12+1,(n.conv+10)%12+1].some(wolf),'转化目标不是狼人相邻的好人');
   chk(!(n.anti||n.poison)||!blk(wi),'女巫不能用药时用了药');
   chk(!n.anti||(!O.used.anti&&n.knife>0&&n.knife!==wi),'解药不合规则（女巫不能自救、只有一瓶）');
   chk(!n.poison||!O.used.poison,'毒药用了两次');
   chk(!n.dkill||(d>1&&!blk(ad)),'梦语出局不合规则');
   chk(!n.check||!blk(se),'预言家不能验时验了人');
   const safe=x=>!!n.dream&&x===n.dream; // 梦语者当晚免疫一切夜间伤害
   if(n.poison&&!safe(n.poison))die(n.poison,'poison');
   if(n.knife>0&&!safe(n.knife)&&!n.anti)die(n.knife,'knife');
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
  const D=Object.keys(C).map(Number).sort((a,b)=>a-b);
  // 夜里出局的持枪身份：被毒、梦语出局、殉情不能开枪；失去技能的转化者也不能
  for(const x of D)if(gunRole(x)&&(NOGUN.includes(C[x])||(bd==='agarg'&&x===O.conv&&convLost())))ng[x]=1;
  if(bd==='agarg'){if(d===1&&n.conv)O.conv=n.conv;O.lastDream=n.dream||0;}
  for(const x of D)kill(x,C[x],d,true);
  if(bd==='worldcup'){const s=score();E.push(`比分：好人 ${s.g} : ${s.w} 狼人`);}
  return {D,C,E,bad};
 }
 // 守墓人：昨天被放逐的人是好人还是狼人
 const graveSays=()=>!O.lastEx?'昨天无人被放逐':wolf(O.lastEx)?'狼人 · 倒拇指':'好人 · 大拇指';
 return {O,role,how,alive,wolf,camp,score,judge,night,nightStart,dayKill,gunOK,ng,shot,graveSays,shield:()=>O.av.shield,convLost};
}
