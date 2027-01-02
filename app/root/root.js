const VER='r10'; // 与 sw.js 的版本号一致
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// 每个派系一份资料。i：img/factions.webp 第几格；reach：官方影响力；ab：[图，名字，说明]；t：玩家板数字
const FAC=[
{k:'ca',n:'猫咪贵族',i:0,reach:10,men:25,tag:'最好上手',goal:'占着地图盖房子。<b>盖得越多，每次得的分越高。</b>',
 ab:[[0,'战地医院','士兵被移除时，弃 1 张那块领地花色的牌，就把<b>这一次被移除的士兵全部</b>放回城堡。'],[1,'木材','盖房子要用木材。木材在锯木厂那里，要靠自己控制的领地一路连过来。'],['','城堡','城堡那块领地，只有猫咪可以放东西。别人还是可以走进来打。']],
 dawn:['每个锯木厂生产 1 个木材，放在那块领地。'],
 day:['用工坊锻造。','做 <b>3 个行动</b>。每弃 1 张飞鹰牌，多做 1 个。从下面选，可以重复：','-<b>战斗</b>：打一场。','-<b>行军</b>：移动 2 次。','-<b>招募</b>：每个征兵所放 1 个士兵。<b>一回合只能一次</b>。','-<b>建造</b>：在控制的领地付木材盖 1 个建筑，拿分。','-<b>加班</b>：弃 1 张锯木厂所在领地花色的牌，那里多 1 个木材。'],
 night:['抽 1 张，每露出 1 个抽牌图示多抽 1 张。','弃到 5 张。'],
 t:['盖第几个',['1','2','3','4','5','6'],['花木材','0','1','2','3','3','4'],['锯木厂','0','1','2','3','4','5'],['工坊','0','2','2','3','4','5'],['征兵所','0','1','2＋','3','3＋','4']],tn:'下面三排是盖好马上得的分。＋ 是以后每晚多抽 1 张。每种的第 1 个开局就在地图上。',
 set:['城堡放在一个角落。','除了斜对角那块角落，每块领地放 1 个士兵。','锯木厂、工坊、征兵所各 1 个，放在城堡那块或相邻的领地。'],
 demo:['清晨：两个锯木厂，各放 1 个木材。','白天：两个工坊都在兔子领地，用掉它们，锻造 1 张需要两个兔子的牌，拿道具和分数。','行动 1 招募：每个征兵所放 1 个士兵。','行动 2、3 都加班：弃 2 张牌，再多 2 个木材，下回合可以盖贵的。','夜晚：抽 1 张，超过 5 张就弃。'],
 tip:['城堡被拆掉就没了，战地医院也不能再用。','木材被别人移除，对方每个得 1 分，不要堆在前线。','3 个行动不用全部做完。']},
{k:'ea',n:'飞鹰王朝',i:1,reach:7,men:20,tag:'每回合越做越多',goal:'盖鸟巢。<b>场上的鸟巢越多，每晚得的分越高。</b>',
 ab:[[2,'法令','4 个栏位：招募、移动、战斗、建造。每回合一定要加牌，而且<b>全部都要做完</b>。'],[3,'动乱','有一张做不到，就马上动乱：扣分、换领袖、白天结束。'],['','森林之主','控制权平手时算飞鹰的。那里要有飞鹰的配件。'],['','重武轻商','锻造道具一律只得 1 分，不看牌上写多少。']],
 dawn:['没有手牌，就抽 1 张。','把 1 或 2 张手牌加进法令，<b>最多 1 张飞鹰</b>。放哪一栏都可以。','地图上没有鸟巢，就在士兵最少的领地放 1 个鸟巢和 3 个士兵。'],
 day:['用鸟巢锻造。','由左到右执行法令。每张牌做一次，地点要符合牌的花色，飞鹰牌哪里都可以：','-<b>招募</b>：在有鸟巢的领地放 1 个士兵。','-<b>移动</b>：从那种领地出发，至少带 1 个士兵。','-<b>战斗</b>：在那种领地打一场。','-<b>建造</b>：在自己控制、还没有鸟巢的领地盖 1 个鸟巢。'],
 night:['照场上的鸟巢数得分。','抽 1 张，每露出 1 个抽牌图示多抽 1 张。','弃到 5 张。'],
 t:['场上鸟巢',['1','2','3','4','5','6','7'],['每晚得分','0','1','2＋','3','4','4＋','5']],tn:'＋ 是多抽 1 张，露出来以后一直有效。',
 x:'<h4>动乱的 4 步</h4><ol><li>法令里每张飞鹰牌扣 1 分，两张大臣也算。</li><li>丢掉法令里所有的牌，只留大臣。</li><li>现在的领袖盖起来，换一位还没盖的。大臣移到新领袖写的栏位。4 位都盖住了，就全部翻回来再选。</li><li>白天马上结束，进入夜晚。夜晚照常得分、抽牌。</li></ol><div class="dc" data-nofind></div><h4>4 位领袖</h4><table><thead><tr><th>领袖</th><th>大臣放在</th><th>能力</th></tr></thead><tbody><tr><td>建设者</td><td>招募、移动</td><td>锻造时照牌上的分数拿</td></tr><tr><td>号召者</td><td>招募、战斗</td><td>每次招募放 2 个士兵</td></tr><tr><td>指挥者</td><td>移动、战斗</td><td>当攻击方时，多 1 点命中</td></tr><tr><td>制裁者</td><td>移动、建造</td><td>战斗中有拆到建筑或指示物，多得 1 分</td></tr></tbody></table>',
 set:['在角落领地放 1 个鸟巢和 6 个士兵。尽量选别人起始角落的斜对角。','选 1 位领袖。','两张大臣牌塞进领袖写的两个栏位。'],
 demo:['清晨：把 2 张手牌加进法令。','白天：做完两次招募、三次移动、一场战斗。领袖是号召者，每次招募放 2 个士兵。','建造要做两次：兔子领地盖好了，老鼠领地却没有可以盖的地方。','<b>动乱</b>：法令里有 3 张飞鹰，扣 3 分。其他牌丢掉，换一位领袖。','夜晚：照鸟巢数拿 3 分，多 1 个抽牌图示，所以抽 2 张。'],
 tip:['加牌之前先想：下一回合、再下一回合还做得到吗？','移动那栏的花色看<b>出发地</b>，不是目的地。','号召者只剩 1 个士兵可以放时，放了还是会动乱。']},
{k:'al',n:'森林联盟',i:2,reach:3,men:10,tag:'前面慢，后面快',goal:'散播民意。<b>放得越多，每个得的分越高。</b>',
 ab:[[5,'民愤','别人移除民意，或把士兵走进有民意的领地，都要给你 1 张那种花色的手牌当支持者。没有的话，你从牌堆抽 1 张。'],[4,'游击战','你防守时拿大的点数，攻击方拿小的。'],['','支持者','另外一叠盖着的牌，用来起义和传播民意。没有基地时最多 5 张，有基地就没有上限。']],
 dawn:['<b>起义</b>，次数不限：','-选有民意的领地，而且那种花色的基地还在自己板子上。付 2 张同花色的支持者。','-移除那里所有敌人的配件，放基地。','-放士兵。同类领地上总共几个民意，就放几个。','-长官区也放 1 个士兵。','<b>传播民意</b>，次数不限：','-选和民意相邻的领地，付支持者，放 1 个民意，拿分。','-那里有同一个对手的 3 个以上士兵，要多付 1 张。'],
 day:['次数和顺序都不限：','-<b>锻造</b>：用民意。','-<b>动员</b>：把 1 张手牌放进支持者。','-<b>训练</b>：弃 1 张和场上基地同花色的<b>手牌</b>，长官区多 1 个。'],
 night:['有几个长官，就做几次行动：','-<b>移动</b>一次、<b>战斗</b>一场，或<b>招募</b>：在有基地的领地放 1 个士兵。','-<b>组织</b>：在没有民意的领地移除 1 个自己的士兵，换成 1 个民意，拿分。','抽 1 张，场上每有 1 个基地多抽 1 张。弃到 5 张。'],
 t:['第几个民意',['付支持者','得分'],['第 1、2、3 个','1 张','0、1、1'],['第 4、5、6 个','2 张','1、2、2'],['第 7 到 10 个','3 张','3、4、4、4']],tn:'每块领地最多 1 个民意。地图上还没有民意时，第 1 个可以放在任何领地。',
 set:['3 个基地和 10 个民意放在自己的板子上。','从牌堆抽 3 张，盖着当支持者。','地图上什么都不放。'],
 demo:['清晨起义：老鼠领地有民意，付 2 张老鼠支持者。拆掉 2 个敌人建筑得 2 分，放老鼠基地、1 个士兵，长官多 1 个。','传播民意：目标领地有飞鹰的 3 个士兵，所以本来付 1 张，变成付 2 张。','白天：锻造 1 张牌，动员 2 张狐狸，再弃 1 张牌训练 1 个长官。','夜晚：有 4 个长官，先移动 2 次，再组织 2 次，又放了 2 个民意。','多了 1 个基地，所以抽 2 张。'],
 tip:['先做完所有起义，才能传播民意，不能回头。','组织不用付支持者，也不用相邻。','基地被移除很痛：那种花色和飞鹰的支持者全部丢掉，长官少一半（向上取整）。']},
{k:'va',n:'神秘游侠',i:3,reach:5,men:0,tag:'只有一个人',goal:'到处帮人、解任务、打仗。<b>没有士兵和建筑，全靠道具做事。</b>',
 ab:[[6,'道具','用一次就翻到背面，叫“消耗”。清晨会翻回来几个。被打中就移到损坏区。'],['','机敏','移动不用看控制权。'],['','孤独的流浪者','棋子不算士兵，不能控制领地，也不会被移除。遇到“移除全部”的效果，改成损坏 3 个道具。']],
 dawn:['先翻回 3 个道具，道具栏上每个正面的茶壶再多翻 2 个。','<b>潜行</b>（可以不做）：免费走到相邻的领地或树林。<b>只有这样才能进树林。</b>'],
 day:['次数不限，有道具就能做。看下面的“道具怎么用”。'],
 night:['在树林里，就把损坏的道具全部修好，翻回正面。','抽 1 张，道具栏上每个正面的金币多抽 1 张。弃到 5 张。','检查背包：背包加损坏区最多 6 个，道具栏上每个正面的袋子多 2 个。超过的永远移出游戏。'],
 t:['关系往前一格',['同一回合协助','得分'],['第 1 步','1 次','1'],['第 2 步','2 次','2'],['第 3 步，变友好','3 次','2'],['友好以后','每次','2']],tn:'每一步的次数要在同一个回合里做完，不能跨回合累积。',
 x:'<h4>道具怎么用</h4><div class="row two" id="vi"></div><h4>友好和敌对</h4><ul><li><b>友好</b>：移动时可以带那个派系的士兵一起走，攻击时可以借他们的士兵。</li><li><b>敌对</b>：移除了那个派系的 1 个士兵，马上变敌对，靠协助也回不来。</li><li>在自己的回合战斗，每移除敌对派系 1 个配件多 1 分，所以拆 1 个建筑有 2 分。刚好让对方变敌对的那个士兵不算。</li><li>走进有敌对士兵的领地，要多消耗 1 个靴子。</li></ul><h4>角色能力（基本版）</h4><table><tbody><tr><td><b>盗贼</b></td><td>消耗火把，从同领地的对手手上随机抽 1 张。</td></tr><tr><td><b>工匠</b></td><td>消耗火把，从弃牌里拿 1 张和所在领地同花色的牌，飞鹰也可以。</td></tr><tr><td><b>猎人</b></td><td>消耗火把，修好 3 个道具，然后白天马上结束。</td></tr></tbody></table>',
 set:['选 1 张角色卡，棋子放进任何一片树林。','翻开 3 张任务。','R 字的袋子、靴子、锤子、剑，各藏 1 个在 4 个遗迹下面，洗乱。','拿角色卡上写的起始道具。','其他派系的关系标记全部放在“普通”。'],
 demo:['清晨：有 1 个茶壶，翻回 5 个道具。潜行到兔子领地。','探索：消耗火把，拿遗迹里最后 1 个道具，得 1 分，遗迹移除。','锻造：人在兔子领地，消耗 2 个锤子，锻造要两个兔子的牌。','战斗：带友好的飞鹰一起打猫咪。2 把剑加 2 个飞鹰士兵，上限是 4。','移除猫咪 2 个士兵和 1 个建筑。猫咪本来就敌对，得 3＋1＝4 分。','自己受 2 点命中：损坏 1 个道具，飞鹰也扣 1 个士兵。','任务：完成第 4 张兔子任务，得 4 分。'],
 tip:['借友军扛的命中，不能比自己损坏的道具多，不然打完就变敌对。','背面的剑也算进战斗上限，只要没坏。','拿走最后一个道具后，遗迹那格就空出来，想清楚让谁盖。']},
{k:'li',n:'蜥蜴神教',i:4,reach:2,men:25,tag:'河岸扩充',goal:'盖庭院。<b>出示手牌做事，牌还会收回来；要得分才真的花掉。</b>',
 ab:[[7,'朝圣','有自己的庭院，就一定控制那块领地，连飞鹰也赢不了。'],['','复仇','防守时被移除的士兵，变成仆从。'],['','憎恨飞鹰','飞鹰牌不能在仪式里当万用牌。'],['','遭弃者牌堆','所有人花掉或弃掉的牌，都先放到你这里，不进弃牌堆。']],
 dawn:['<b>更换遭弃类型</b>：看遭弃者牌堆哪种花色最多，飞鹰不算。换到新花色，标记就用“遭弃”面。还是同一种或平手，就翻到“憎恶”面。','把遭弃者牌堆全部放进弃牌堆。','<b>阴谋</b>：花仆从，在遭弃类型的领地做事，次数不限。憎恶面时每次少花 1 个：','-<b>圣战</b>（2 个）：打一场；或移动一次，想的话在目的地再打一场。','-<b>转化</b>（2 个）：1 个敌人士兵换成自己的士兵。','-<b>净化</b>（3 个）：1 个敌人建筑换成自己的庭院。'],
 day:['每出示 1 张手牌，做 1 次仪式，次数不限：','-<b>建造</b>：在自己控制、和牌同类的领地盖 1 个庭院。','-<b>招募</b>：在和牌同类的领地放 1 个士兵。','-<b>计分</b>：把牌<b>花掉</b>，照那种庭院的数量得分。每种花色一回合一次。','-<b>献祭</b>：出示飞鹰牌，1 个士兵变成仆从。'],
 night:['收回出示过的牌。','用遭弃类型的庭院锻造。','抽 1 张，每露出 1 个抽牌图示多抽 1 张。弃到 5 张。'],
 t:['同种庭院',['1','2','3','4','5'],['计分得分','0','2＋','2','3','4']],tn:'三种庭院分开算，每种最多 5 个。＋ 是多抽 1 张。',
 set:['在角落领地放 4 个士兵和 1 个庭院。尽量选别人起始角落的斜对角。','每块相邻的领地放 1 个士兵。','遭弃标记放在任何一种花色。'],
 demo:['清晨：狐狸最多，上次也是狐狸，所以翻到憎恶面。这回合每个阴谋少花 1 个仆从。','净化：花 2 个仆从，把狐狸领地的 1 个敌人建筑换成庭院，得 1 分。','白天：出示 2 张飞鹰，献祭 2 次。出示兔子盖庭院，出示老鼠招募。','花掉 1 张狐狸牌计分。','夜晚：出示的牌全部收回，露出 2 个抽牌图示，抽 3 张。'],
 tip:['平常不能移动和打仗，要靠仆从。','庭院被移除，要随机弃 1 张手牌。','遭弃类型看大家弃了什么牌，要留意别人弃的花色。']},
{k:'ri',n:'河岸商会',i:5,reach:5,men:15,tag:'河岸扩充',goal:'做生意。<b>别人用士兵付钱，你用收来的士兵做事和盖贸易站。</b>',
 ab:[[8,'游泳专家','可以沿河移动，沿河走时不用看控制权。'],['','展示商品','手牌公开，摆在桌上让大家买。'],['','三个区域','收入：刚收到的。资金：可以用的。调用：这回合用过的。']],
 dawn:['收入区没有士兵，就从自己的供应拿 2 个放进去。','地图上有贸易站，每 2 个资金得 1 分。','玩家板上所有士兵移到资金区。'],
 day:['次数不限，有资金就能做。<b>调用</b>是移到调用区，下回合还在；<b>花费</b>是还给原来的主人。','-<b>移动、战斗、抽 1 张牌</b>：各调用 1 个。','-<b>锻造</b>：把资金放在符合花色的贸易站空格。也可以不要效果，弃掉那张牌，改成收入区加 1 个士兵。','-<b>招募</b>：花费 1 个，在河边的领地放 1 个士兵。','-<b>建贸易站</b>：选有人控制、还没有贸易站的领地，花费<b>控制者的</b> 2 个资金。放贸易站和 1 个士兵，得 2 分。'],
 night:['弃到 5 张。<b>夜晚不抽牌。</b>','重新定三种服务的价钱。'],
 t:['服务',['效果'],['手牌','从你公开的手牌拿走 1 张'],['小舟','这回合把河流当成路'],['佣兵','这回合的白天和夜晚，战斗和算控制权时，把你的士兵当成自己的']],tn:'价钱 1 到 4 个士兵，你来定。买的人在自己清晨一开始付。',
 x:'<h4>别人怎么买</h4><ul><li>每回合可以买 1 次。每块有贸易站又有自己配件的领地，多买 1 次。</li><li>付的是还没上场的士兵，放进你的收入区。</li><li>游侠用道具付，消耗几个，你就从自己的供应拿几个士兵。游侠不能买佣兵。</li><li>用佣兵战斗时，受到的命中要和佣兵平分，单数那一点由自己扣。</li><li>佣兵不能帮忙达成特殊胜利。</li></ul>',
 set:['4 个士兵放在河边的领地，可以分开放。','9 个贸易站放在自己的板子上。','收入区放 3 个士兵。','三种服务各定一个价钱。手牌公开。'],
 demo:['清晨：收入区有士兵，不用补。有贸易站，8 个资金得 4 分，再把板子上的士兵全部收进资金。','白天：调用 1 个资金，沿河移动。','锻造：把资金放到贸易站空格，打出 1 张长期能力牌。','花费 1 个资金，招募 1 个士兵。','建贸易站：那块领地是猫咪控制，所以花 2 个猫咪的资金，得 2 分。'],
 tip:['先得分，才收集资金，顺序不能反。','贸易站被移除，要失去一半资金（向上取整），那个贸易站永远不能再用。','价钱定太高没人买，就没有别人的士兵可以盖贸易站。']},
];
const F=k=>FAC.find(f=>f.k===k),short={ca:'猫咪',ea:'飞鹰',al:'联盟',va:'游侠',li:'蜥蜴',ri:'河岸'};
// 道具：img/items.webp 第几格就是第几个；数量是地图供应区的
const ITEMS=[['茶壶',2],['金币',2],['袋子',2],['靴子',2],['剑',2],['弩',1],['锤子',1]];
const USE=[[3,'移动','靴子 1 个。走进敌对士兵的领地要 2 个。'],[4,'战斗','剑 1 个。命中上限是没坏的剑的总数。'],[7,'探索','火把 1 个。拿走所在领地遗迹里的 1 个道具，得 1 分。'],[2,'协助','任何道具 1 个。给同领地的对手 1 张那里花色的手牌，可以换走对方锻造的 1 个道具。'],[5,'袭击','弩 1 个。移除同领地 1 个敌人士兵；没有士兵才可以拆别的。这不算战斗。'],[6,'修复或锻造','锤子。修 1 个道具用 1 个；锻造时每个图示用 1 个，人要在那种领地。'],['k6','任务','卡上写的 2 个道具。人要在符合花色的领地。选：每张同花色的已完成任务 1 分，或抽 2 张牌。'],[0,'不用消耗的','茶壶、金币、袋子放在道具栏，正面朝上就有加成，每种最多 3 个。']];
const art=e=>{const i=+e.dataset.i;e.style.backgroundPosition=`${i%3*50}% ${Math.floor(i/3)*50}%`;},paint=()=>$$('.im').forEach(art);
const btns=(el,list,on)=>{const at=[...el.children].indexOf(document.activeElement);el.innerHTML=list.map(([v,t])=>`<button data-v="${v}" aria-pressed="${on(v)}">${t}</button>`).join('');if(at>=0)el.children[at].focus();};
const pick=(el,f)=>el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)f(b.dataset.v);});
const res=(k,a,b)=>`<div class="res ${k}"><b>${a}</b>${b}</div>`;
// 加减按钮
const step=(el,rows,st,f)=>{el.innerHTML=rows.map(([k,n,c=''])=>`<div class="sp ${c}"><span>${n}</span><button data-k="${k}" data-x="-1" aria-label="${n} 减 1">−</button><output data-o="${k}">${st[k]}</output><button data-k="${k}" data-x="1" aria-label="${n} 加 1">＋</button></div>`).join('');
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;st[k]=Math.max(0,Math.min(20,st[k]+ +b.dataset.x));el.querySelector(`[data-o=${k}]`).textContent=st[k];f();};};
// 派系搭配：官方影响力总和
const NEED={2:17,3:18,4:21,5:25,6:28},MIX=[...FAC.map(f=>[f.k,f.n,f.reach]),['v2','第二位游侠',2]];
const reach=l=>l.reduce((a,k)=>a+MIX.find(m=>m[0]===k)[2],0);
let mx=['ca','ea','al','va'];
const mix=()=>{btns($('#mx'),MIX.map(([k,n,r])=>[k,`${n} ${r}`]),k=>mx.includes(k));const n=mx.length,s=reach(mx),w=NEED[n];$('#mr').innerHTML=n<2?res('no','再选几个',`至少 2 个派系`):n>6?res('no','太多了','最多 6 个派系'):s>=w?res('yes',`${n} 人局：可以`,`影响力 ${s}，建议至少 ${w}`):res('no',`${n} 人局：偏弱`,`影响力 ${s}，建议至少 ${w}。换一个数字大的派系`);};
pick($('#mx'),k=>{if(mx.includes(k))mx=mx.filter(x=>x!==k&&!(k==='va'&&x==='v2'));else{mx.push(k);if(k==='v2'&&!mx.includes('va'))mx.push('va');}mix();});
// 控制权：平手没有人控制；飞鹰平手算飞鹰；蜥蜴有庭院一定是蜥蜴
const rule=(v,g)=>{if(g)return 'li';const m=Math.max(...Object.values(v));if(!m)return '';const t=Object.keys(v).filter(k=>v[k]===m);return t.length===1?t[0]:t.includes('ea')?'ea':'';};
const rv={ca:3,ea:3,al:0,li:0,ri:0};let gd=false;
const who=()=>{$('#gd').setAttribute('aria-pressed',gd);const k=rule(rv,gd),m=Math.max(...Object.values(rv)),tie=Object.values(rv).filter(x=>x===m).length>1;$('#rr').innerHTML=k?res(k,F(k).n+'控制',gd?'有庭院就一定是蜥蜴的':k==='ea'&&tie?'平手，但飞鹰平手也算赢':'数量最多'):res('no','没有人控制',m?'平手':'这里没有士兵和建筑');};
step($('#rs'),['ca','ea','al','li','ri'].map(k=>[k,F(k).n,k]),rv,who);$('#gd').onclick=()=>{gd=!gd;who();};
// 战斗。a、d 士兵数；h、l 骰子；al 联盟防守；am 奇袭成功；x 攻击方额外命中
const fight=({a,d,h,l,al,am,x})=>{if(am)a=Math.max(0,a-2);if(!a)return {over:1};const [p,q]=al?[l,h]:[h,l];return {a,atk:Math.min(p,a)+(d?0:1)+(x?1:0),def:Math.min(q,d),p,q};};
const bv={a:3,d:2},bs={h:3,l:2,al:0,am:0,x:0};
const calc=()=>{for(const k of 'hl')btns($(`[data-d=${k}]`),[0,1,2,3].map(v=>[v,v]),v=>v===bs[k]);btns($('#bf'),[['am','奇袭成功'],['al','对方是森林联盟'],['x','攻击方额外 +1']],k=>!!bs[k]);
 const r=fight({...bv,...bs});$('#br').innerHTML=!bv.a?res('no','不能打','攻击方没有士兵'):r.over?res('no','战斗结束','攻击方被奇袭打光，不用掷骰'):res('yes',`攻击方 ${r.atk} 点命中，防守方 ${r.def} 点命中`,`${bs.am?'奇袭先扣 2 个士兵。':''}${bs.al?'联盟防守拿大的点数。':''}攻击方点数 ${r.p}，有 ${r.a} 个士兵${bv.d?'':'；对方没有士兵，多 1'}${bs.x?'；额外 +1':''}。防守方点数 ${r.q}，有 ${bv.d} 个士兵。`);};
step($('#bs'),[['a','攻击方士兵'],['d','防守方士兵']],bv,calc);
$$('[data-d]').forEach(e=>pick(e,v=>{const k=e.dataset.d;bs[k]=+v;if(bs.h<bs.l)bs[k==='h'?'l':'h']=+v;calc();}));pick($('#bf'),k=>{bs[k]=bs[k]?0:1;calc();});
// 派系页。- 开头的是子项，缩进显示，不编号
const list=l=>{let o='',n=0;for(const t of l)o+=t[0]==='-'?`<li class="sub">${t.slice(1)}</li>`:`<li value="${++n}">${t}</li>`;return `<ol>${o}</ol>`;};
const tab=([a,h,...r])=>`<table class="${h.length>3?'tight':''}"><thead><tr><th>${a}</th>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
// 一个派系的整页；搜索也用它找还没点开的派系
const page=k=>{const f=F(k);return `<div class="fh ${k}"><i class="im f" data-i="${f.i}"></i><div><h3>${f.n}</h3><span class="tag">${f.tag}</span><span class="tag o">${f.men?f.men+' 个士兵':'没有士兵'}</span><p>${f.goal}</p></div></div>
<button class="go ${k}" data-turn="${k}"></button>
<h3>特色</h3><div class="row">${f.ab.map(([i,n,t])=>`<div${i===''?' class="np"':''}>${i===''?'':`<i class="im k" data-i="${i}"></i>`}<p><b>${n}</b>${t}</p></div>`).join('')}</div>
<h3>一个回合</h3><div class="ph">${PH.map(([n,i,l])=>`<div><i class="im g" data-i="${i}"></i><b>${n}</b>${list(f[l])}</div>`).join('')}</div>
<h3>${k==='ri'?'三种服务':k==='va'?'协助换来的分数':'玩家板上的数字'}</h3>${tab(f.t)}<p class="mut" style="margin-top:8px">${f.tn}</p>${(f.x||'').replace('<div class="row two" id="vi"></div>',`<div class="row two" id="vi">${USE.map(([i,n,t])=>`<div><i class="im ${i==='k6'?'k':'t'}" data-i="${i==='k6'?6:i}"></i><p><b>${n}</b>${t}</p></div>`).join('')}</div>`)}
<div class="why"><b class="yt">容易忘</b><ul>${f.tip.map(t=>`<li>${t}</li>`).join('')}</ul></div>
<details><summary>开局摆法</summary><ol>${f.set.map(t=>`<li>${t}</li>`).join('')}</ol></details><details><summary>示范一个回合</summary><ol>${f.demo.map(t=>`<li>${t}</li>`).join('')}</ol></details>`;};
const PH=[['清晨',6,'dawn'],['白天',7,'day'],['夜晚',8,'night']];
const show=k=>{$('#fp').innerHTML=FAC.map(x=>`<button class="${x.k}" data-v="${x.k}" aria-pressed="${x.k===k}"><i class="im f" data-i="${x.i}"></i>${short[x.k]}</button>`).join('');$('#fd').innerHTML=page(k);paint();goBtn();drawDecree();};
const PAGES={el:'#fd',list:FAC.map(f=>({name:f.n,html:()=>page(f.k),open:()=>show(f.k)}))};
// 我的回合：每个大步骤一个勾，- 开头的子项列在下面当提示；关掉再开还在，全部勾完后下次打开自动清空
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const steps=k=>PH.flatMap(([n,i,l])=>{const o=[];F(k)[l].forEach(t=>t[0]==='-'?o[o.length-1].sub.push(t.slice(1)):o.push({p:n,i,t,sub:[]}));return o;}).map((s,i)=>({...s,id:i}));
let turn=load('root-turn',{k:'',d:[]});if(!F(turn.k)||!Array.isArray(turn.d))turn={k:'',d:[]};
const left=()=>turn.k?steps(turn.k).length-turn.d.length:0;
const goBtn=()=>{const b=$('#fd .go');if(!b)return;const n=turn.k===b.dataset.turn?turn.d.length:0,all=steps(b.dataset.turn).length;b.innerHTML=n&&n<all?`继续我的回合<small>做到第 ${n} 步，共 ${all} 步</small>`:`开始我的回合<small>${all} 个步骤，做完一步勾一步</small>`;};
const drawTurn=()=>{const f=F(turn.k),l=steps(turn.k),nx=l.find(s=>!turn.d.includes(s.id));$('#tn').textContent=f.n+'的回合';$('#tc').textContent=nx?`${turn.d.length}／${l.length}`:'完成';
 $('#tl').innerHTML=PH.map(([n,i])=>`<div class="tp"><i class="im g" data-i="${i}"></i><b>${n}</b></div>${l.filter(s=>s.p===n).map(s=>`<button class="ts${s===nx?' nx':''}" data-s="${s.id}" role="checkbox" aria-checked="${turn.d.includes(s.id)}"><i>${turn.d.includes(s.id)?'✓':''}</i><span>${s.t}</span></button>${s.sub.length?`<ul class="tu">${s.sub.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${turn.k==='ea'&&s.t.startsWith('由左到右')?'<div class="dc" data-nofind></div>':''}`).join('')}`).join('');
 $('#te').innerHTML=nx?'<button class="btn2" data-t="clear">从头再来</button>':'<div class="res yes"><b>回合结束</b>换下一位</div><button class="btn" data-t="next">我的下一回合</button>';paint();drawDecree();goBtn();};
const startTurn=k=>{if(turn.k!==k||!left()){turn={k,d:[]};save('root-turn',turn);}drawTurn();$('#turn').showModal();$('#turn').scrollTop=0;};
$('#fd').addEventListener('click',e=>{const b=e.target.closest('[data-turn]');if(b)startTurn(b.dataset.turn);});
$('#turn').addEventListener('click',e=>{if(e.target===$('#turn'))return $('#turn').close();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.t==='close')$('#turn').close();else if(d.t){turn.d=[];save('root-turn',turn);if(d.t==='next'&&turn.k==='ea')nextDecree();drawTurn();$('#turn').scrollTop=0;}
 else if(d.s){const i=+d.s;turn.d=turn.d.includes(i)?turn.d.filter(x=>x!==i):[...turn.d,i];save('root-turn',turn);drawTurn();$(`#turn [data-s="${i}"]`).focus({preventScroll:true});}});
// 飞鹰法令：c 是四栏的牌（f 狐 r 兔 m 鼠 b 鹰），v 是两张大臣；add 是这回合加的，done 是执行完的
const COL=['招募','移动','战斗','建造'],SU={f:'狐',r:'兔',m:'鼠',b:'鹰'},LEAD={jian:['建设者',[0,1]],hao:['号召者',[0,2]],zhi:['指挥者',[1,2]],cai:['制裁者',[1,3]]};
const newDecree=()=>({l:'',used:[],c:[[],[],[],[]],add:[],done:[],run:0,mess:0});
let dec=load('root-decree',newDecree());if(!Array.isArray(dec.c)||dec.c.length!==4||dec.l&&!LEAD[dec.l])dec=newDecree();
const cards=(d,i)=>[...(d.l&&LEAD[d.l][1].includes(i)?[{id:'v'+i,s:'b',v:1}]:[]),...d.c[i]],allCards=d=>COL.flatMap((_,i)=>cards(d,i)),birds=d=>allCards(d).filter(x=>x.s==='b').length;
const freeLead=d=>{const l=Object.keys(LEAD).filter(k=>!d.used.includes(k));return l.length?l:Object.keys(LEAD);};
const addMsg=d=>{const n=d.add.length,b=d.add.filter(id=>d.c.flat().find(x=>x.id===id)?.s==='b').length;return b>1?['no','这回合最多加 1 张飞鹰']:n>2?['no',`加了 ${n} 张，最多 2 张`]:n?['yes',`这回合加了 ${n} 张，可以执行`]:['no','每回合要加 1 或 2 张'];};
const decree=()=>{if(!dec.l)return `<h4>法令检查</h4><p>选现在的领袖，两张大臣会自动放好。</p><div class="ch">${Object.entries(LEAD).map(([k,[n,c]])=>`<button data-l="${k}">${n}</button>`).join('')}</div>`;
 if(dec.mess){const n=birds(dec);return `<h4>动乱</h4><div class="res no"><b>扣 ${n} 分</b>法令里有 ${n} 张飞鹰，包括 2 张大臣</div><p style="margin-top:12px">丢掉其他牌，选一位新领袖：</p><div class="ch">${freeLead(dec).filter(k=>k!==dec.l||freeLead(dec).length===1).map(k=>`<button data-nl="${k}">${LEAD[k][0]}</button>`).join('')}</div><button class="btn2" data-d="undo">按错了，回去</button>`;}
 const cur=COL.findIndex((_,i)=>cards(dec,i).some(x=>!dec.done.includes(x.id))),[c,m]=addMsg(dec);
 return `<h4>法令检查 · ${LEAD[dec.l][0]}</h4><p class="mut">${dec.run?'由左到右，做完一张点一张。':'点 ＋ 加牌，点牌可以拿掉。'}</p>${COL.map((n,i)=>`<div class="dr${dec.run&&i===cur?' on':''}"><b>${n}</b><div class="dk">${cards(dec,i).map(x=>{const ok=dec.done.includes(x.id);return `<button class="s${x.s}${ok?' ok':''}" data-c="${x.id}" data-i="${i}"${dec.run?(i!==cur&&!ok?' disabled':''):x.v?' disabled':''} aria-label="${n}：${x.v?'大臣，飞鹰':SU[x.s]}${ok?'，做完了':''}">${ok?'✓':''}${x.v?'臣':SU[x.s]}</button>`;}).join('')||'<span class="mut">没有牌</span>'}</div>${dec.run?'':`<div class="dp">${Object.entries(SU).map(([k,t])=>`<button data-a="${k}" data-i="${i}" aria-label="${n}加${t}">＋${t}</button>`).join('')}</div>`}</div>`).join('')}
${dec.run?cur<0?'<div class="res yes"><b>法令全部完成</b>可以进入夜晚</div><button class="btn2" data-d="next">下一回合，再加牌</button>':'<button class="btn2 bad" data-d="mess">有一张做不到</button><button class="btn2" data-d="edit">回去改牌</button>':`<div class="res ${c}">${m}</div><button class="btn" data-d="run">开始执行</button><button class="btn2" data-d="reset">重新开局</button>`}`;};
const drawDecree=()=>{save('root-decree',dec);$$('.dc').forEach(e=>e.innerHTML=decree());};
const nextDecree=()=>{dec={...dec,add:[],done:[],run:0,mess:0};};
document.addEventListener('click',e=>{const b=e.target.closest('.dc button');if(!b)return;const d=b.dataset,i=+d.i;
 if(d.l)dec={...newDecree(),l:d.l,used:[d.l]};
 else if(d.nl){const u=dec.used.length>=4?[]:dec.used;dec={...newDecree(),l:d.nl,used:[...u,d.nl]};}
 else if(d.a){const id='c'+Date.now()+Math.random().toString(36).slice(2,6);dec.c[i]=[...dec.c[i],{id,s:d.a}];dec.add=[...dec.add,id];}
 else if(d.c&&dec.run)dec.done=dec.done.includes(d.c)?dec.done.filter(x=>x!==d.c):[...dec.done,d.c];
 else if(d.c){dec.c[i]=dec.c[i].filter(x=>x.id!==d.c);dec.add=dec.add.filter(x=>x!==d.c);}
 else if(d.d==='run')dec.run=1;else if(d.d==='edit'){dec.run=0;dec.done=[];}else if(d.d==='mess')dec.mess=1;else if(d.d==='undo')dec.mess=0;else if(d.d==='next')nextDecree();
 else if(d.d==='reset'){if(!allCards(dec).some(x=>!x.v)||b.dataset.ok)dec=newDecree();else{b.dataset.ok=1;b.textContent='再点一次，清掉全部法令';return;}}
 const q=['l','nl','a','c','d'].filter(k=>d[k]).map(k=>`[data-${k}="${d[k]}"]`).join('')+(d.i?`[data-i="${d.i}"]`:''),w=b.closest('.dc');drawDecree();(w.querySelector(q)||w.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});});
$('#fp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;show(b.dataset.v);$(`#fp [data-v=${b.dataset.v}]`).focus({preventScroll:true});});
$('#il').innerHTML=ITEMS.map(([n,c],i)=>`<div><i class="im t" data-i="${i}"></i>${n} ${c}</div>`).join('');
mix();who();calc();show('ca');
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
