// 规则内容，每条都是 [中文, English]。依据见 README“险恶疑航规则助手”
const CREW={5:['3 / 2','1 / 2',1,0],6:[3,2,1,0],7:[4,2,1,0],8:[4,3,1,0],9:[5,3,1,0],10:[5,4,1,0],11:[5,4,1,1]};
const NEED=n=>n<8?3:n<10?4:5; // 哗变成功要的枪数，按开局人数，死人也不变
const OFF=n=>n<7?['navi']:n<9?['lieu','navi']:['capt','lieu','navi'];
const MAPS=n=>n<7?['quick']:['quick','long'];
const R={capt:['船长','Captain'],lieu:['副官','Lieutenant'],navi:['领航员','Navigator']};
const F={sailor:['水手','Sailors'],pirate:['海盗','Pirates'],leader:['邪教首领','Cult Leader'],cultist:['邪教徒','Cultist']};
const MAPN={quick:['快速航程','Quick Journey'],long:['长航程','Long Journey']};
// 领航牌：颜色决定方向，图标决定效果；数量 [快速, 长航程]
const CARDS=[
 ['b','drunk',[3,4]],['b','disarm',[2,2]],['r','drunk',[5,5]],['r','mermaid',[2,2]],['r','scope',[2,2]],['r','armed',[0,2]],['y','ritual',[5,6]]];
const DIR={b:['蓝色 · 向东','Blue · east'],r:['红色 · 向西','Red · west'],y:['黄色 · 向北','Yellow · north']};
const SYM={drunk:['醉酒','Drunk'],disarm:['缴械','Disarmed'],mermaid:['美人鱼','Mermaid'],scope:['望远镜','Telescope'],armed:['武装','Armed'],ritual:['邪教暴动','Cult Uprising']};
// 每个图标一句话说明，详细做法在 DO 里
const BRIEF={drunk:['换船长：顺时针找面前领航牌最少的人接任。','New captain: clockwise, the next player with the fewest navigation cards.'],disarm:['领航员弃 1 把枪，没有就跳过。','The navigator discards 1 gun, if they have any.'],armed:['领航员拿 1 把枪。只在长航程出现。','The navigator gains 1 gun. Long Journey only.'],mermaid:['船长选另一人，偷看最后弃掉的 3 张领航牌。','The captain picks another player to look at the last 3 discarded navigation cards.'],scope:['船长选另一人，偷看牌堆顶 1 张，放回或弃掉。','The captain picks another player to look at the top card, then keep or discard it.'],ritual:['船长翻 1 张邪教仪式牌并执行。','The captain reveals 1 Cult Ritual card and carries it out.']};
const ACT={search:['搜索船舱','Cabin Search'],flog:['鞭刑','Flogging'],tongue:['割舌','Off with the Tongue'],feed:['祭祀海怪','Feed the Kraken']};
const RIT={convert:['皈依邪教','Conversion to Cult'],stash:['秘密发枪',"Cult's Guns Stash"],csearch:['邪教搜索船舱','Cult Cabin Search']};
const RITN={convert:3,stash:1,csearch:1};

// 每一步要做的事
const DO={
 board:[['地图选“{map}”那一面，船放在南边起点。','Use the {map} side of the map. Put the ship on the southern start.'],['按格子上的图案放好地图行动标志：{tok}。','Put the action tokens on the matching spaces: {tok}.'],['5 张邪教仪式牌洗匀，背面朝上放在版图边。','Shuffle the 5 Cult Ritual cards face down beside the board.'],['{deck}','{deck}'],['找出 {n} 人的船员牌，放在版图边当提示。','Place the crew card for {n} players beside the board.'],['拿出 {k} 个歇班标志放在版图边。','Set aside {k} off-duty sign(s) beside the board.'],['每人拿 3 把枪，放在自己面前，数量始终公开。','Give everyone 3 guns, kept in plain sight.']],
 deckQ:['领航牌去掉 1 张黄色邪教暴动、1 张蓝色醉酒、2 张红色武装，剩 19 张洗匀。','Remove 1 yellow Cult Uprising, 1 blue Drunk and 2 red Armed cards. Shuffle the other 19 navigation cards.'],
 deckL:['23 张领航牌全部洗匀，“我不是…”牌和 3 张鞭刑牌放在版图边。','Shuffle all 23 navigation cards. Keep the “I am not a…” card and the 3 flogging cards nearby.'],
 deal5:[['3 张水手和 2 张海盗背面朝上洗匀，抽掉 1 张，谁都不看。','Shuffle 3 Sailors and 2 Pirates face down and remove one without looking.'],['加入 1 张邪教首领，再洗匀，每人发 1 张。','Add the Cult Leader, shuffle again and deal one to each player.'],['各自偷看自己的派系牌，不要给别人看。','Everyone secretly checks their own faction.']],
 deal:[['取出 {crew}，洗匀后每人发 1 张。','Take {crew}. Shuffle and deal one to each player.'],['各自偷看自己的派系牌，不要给别人看。','Everyone secretly checks their own faction.']],
 night:[['点“播放口令”，按提示闭眼、睁眼。邪教不在这时互认。','Press Play and follow the voice. The Cult does not meet now.']],
 chars:[['先把“船长”角色牌拿出来，其余角色牌洗匀，抽 {m} 张。','Set the Captain character card aside. Shuffle the rest and draw {m}.'],['加回“船长”牌，洗匀，每人暗发 1 张。','Add the Captain card, shuffle and deal one face down to each player.'],['拿到“船长”牌的人马上亮出来，他是第一任船长，再补抽 1 张角色牌。','Whoever has the Captain card reveals it, becomes the first captain and draws a replacement character card.'],['船长拿好船长日志、副官徽章和领航员徽章。','The captain takes the logbook and both badges.']],
 charsNo:[['这局不用角色能力。随机选一人当第一任船长。','No character powers this game. Pick a first captain at random.'],['船长拿好船长日志、副官徽章和领航员徽章。','The captain takes the logbook and both badges.']],
 team:[['船长选一名副官和一名领航员，把徽章交给他们。先选谁都可以。','The captain picks a lieutenant and a navigator, in any order, and hands over the badges.'],['不能选自己，两个职位不能是同一人，不能选歇班的人。','Not the captain, not the same person twice, and nobody who is off duty.']],
 loyal:[['除船长外，每人把想打出的枪（可以是 0 把）藏在伸出的拳头里，其余的枪握在另一只手。','Everyone except the captain hides 0 or more guns in an outstretched fist and keeps the rest in the other hand.'],['船长数 1、2、3，所有人同时张开手，加起来数总数。','The captain counts to three. Everyone opens their fist. Add up the guns.']],
 mutiny:[['打出枪最多的人当新船长。','Whoever showed the most guns becomes captain.'],['平手时，平手的人举手：原船长选一人放下手，这个人再选下一人放下手，直到剩一人举着手，他就是新船长。','On a tie, the tied players raise a hand. The old captain makes one lower it, that player makes the next one lower it, and so on. The last hand up is captain.'],['所有人这次打出的枪都弃回供应堆，包括新船长。','Everyone discards the guns they showed, including the new captain.'],['新船长拿走日志和徽章，重新选领航团队。新团队同样要过哗变这一关。','The new captain takes the logbook and badges and appoints a new team, which can be mutinied again.']],
 draw:[['先数抽牌堆：不到 4 张，就把弃牌洗进去。','Fewer than 4 cards in the draw pile? Shuffle the discards in first.'],['船长抽 2 张，副官再抽 2 张，各自偷看。','The captain draws 2, then the lieutenant draws 2. Look in secret.'],['两人各弃 1 张（背面朝上），另 1 张放进船长日志。要自己选，不能洗牌后随机弃。','Each discards 1 face down and puts the other in the logbook. Choose it yourself; shuffling and discarding at random is not allowed.'],['船长摇一摇日志，交给领航员。','The captain shakes the logbook and passes it to the navigator.']],
 pick:[['领航员偷看 2 张牌，留 1 张在日志里，弃 1 张，把日志还给船长。必须自己选，不能随机。','The navigator looks at the 2 cards, keeps 1 in the logbook, discards 1 and returns it. This must be a choice, not random.'],['不想选，可以跳船：2 张牌都弃掉，领航员出局。','Or refuse and jump overboard: both cards are discarded and the navigator is out.']],
 jump:[['日志里的 2 张牌背面朝上弃掉。','Discard both cards from the logbook face down.'],['领航员出局，不能再说话，不能说出看到的牌，也不能亮派系。','The navigator is out, stays silent, and may not reveal the cards or their faction.'],['船长马上指定紧急领航员，歇班的人也能选，但不能是船长或副官。不能哗变。','The captain immediately names an emergency navigator. Off-duty players are allowed, the captain and lieutenant are not. No mutiny.'],['邪教首领跳船不算胜利；之后邪教获胜，他仍跟着赢。','A Cult Leader who jumps does not win by it, but still wins if the Cult wins later.']],
 card:[['船长翻开日志里的牌，正面朝上放在自己面前。这是他的履历，不会再洗回牌堆。','The captain reveals the card and keeps it face up in front of them as a résumé. It is never reshuffled.'],['现在可以说话了，说真话、说假话都行。','Everyone may talk again, and may lie.']],
 search:[['船长选一名其他玩家，把搜索船舱标志交给他。','The captain gives the token to another player.'],['除了这两人，所有人闭眼。','Everyone except these two closes their eyes.'],['船长偷看他的派系牌。已经皈依邪教的人，要对船长做触手手势。','The captain secretly checks their faction. A converted player makes a tentacle gesture to the captain.'],['大家睁眼。船长可以公布，也可以说谎或不说。','Eyes open. The captain may tell, lie or say nothing.'],['被搜过的人不能再被转化成邪教徒。','A searched player can no longer be converted.']],
 flog:[['船长选一名其他玩家，把鞭刑标志交给他。','The captain gives the token to another player.'],['他看 3 张鞭刑牌，把自己派系那张背面朝上放在面前，另外 2 张背面朝上洗匀。已皈依的人选邪教那张。','They look at the 3 flogging cards, keep their own faction face down, and shuffle the other 2 face down. Converts keep the Cult card.'],['船长随机翻开这 2 张中的 1 张，放到“我不是…”牌上，全场可见，一直留到结束。','The captain reveals one of those 2 at random on the “I am not a…” card. It stays public all game.'],['另外 2 张洗匀移出游戏，不要看。','Shuffle the other 2 and remove them unseen.'],['受过鞭刑的人不能再被转化成邪教徒。','A flogged player can no longer be converted.']],
 tongue:[['船长选一名其他玩家，把割舌标志交给他。','The captain gives the token to another player.'],['他不能再说词语，可以出声、做手势。','They may not speak words, but may make sounds and gestures.'],['他还能参加哗变，枪算进总数，但不能当船长。醉酒换船长时也跳过他。','Their guns still count toward a mutiny, but they can never be captain. Drunk skips them too.']],
 feed:[['船长选一名其他玩家去祭祀海怪，不能选自己。大家可以先讨论，最后由船长决定。','The captain chooses another player to feed to the Kraken, never themselves. Discuss first; the captain decides.'],['被选的人立刻出局，不能说话，也不能亮派系。','That player is out at once, silent, and may not reveal their faction.'],['只有一个例外：他是邪教首领，就亮出派系牌，邪教立刻获胜。','One exception: the Cult Leader reveals their card and the Cult wins immediately.']],
 drunk:[['船长下台。从他开始顺时针找，面前领航牌最少的人当新船长；一样少，选顺时针先遇到的。','The captain steps down. Going clockwise, the next player with the fewest navigation cards in front of them takes over; the first one reached breaks ties.'],['下台的船长自己的牌数不算。跳过出局和被割舌的人，歇班的人可以当。','The old captain does not count. Skip eliminated and tongueless players. Off-duty players are allowed.'],['把船长日志交给新船长。','Pass the logbook to the new captain.']],
 disarm:[['领航员从自己面前弃 1 把枪。没有枪就跳过。','The navigator discards 1 gun, if they have any.']],
 armed:[['领航员从供应堆拿 1 把枪，可以超过 3 把。','The navigator takes 1 gun from the supply. Going above 3 is fine.']],
 mermaid:[['船长选一名其他玩家。','The captain chooses another player.'],['他把最后弃掉的 3 张领航牌洗匀，偷看后放回弃牌堆。','They shuffle the last 3 discarded navigation cards, look at them in secret and return them to the discards.'],['他可以说出看到的牌，也可以说谎。','They may share what they saw, or lie.']],
 scope:[['船长选一名其他玩家。','The captain chooses another player.'],['他偷看抽牌堆最上面 1 张，放回原处或背面朝上弃掉。','They secretly look at the top card of the draw pile, then put it back or discard it face down.'],['他可以说出看到的牌，也可以说谎。','They may share what they saw, or lie.']],
 ritual:[['船长从还没翻开的邪教仪式牌里随机翻 1 张，正面朝上留在桌上。','The captain reveals 1 random face-down Cult Ritual card. It stays face up.'],['点下面翻到的牌。','Tap the card you revealed.']],
 ritualNone:[['5 张仪式牌都翻完了，这次没有仪式。','All 5 ritual cards have been used. No ritual this time.']],
 convert:[['被搜索过船舱、受过鞭刑的人不参加；其余每人（包括邪教徒）把一个拳头伸到桌子中央，近到任何人都碰得到。','Searched and flogged players sit out. Everyone else, Cultists included, puts a fist in the centre, within reach of every other player.'],['点“播放口令”。邪教首领碰谁的拳头，谁就变成邪教徒。派系牌不换。','Press Play. Whoever the Cult Leader touches becomes a Cultist. Faction cards are not swapped.']],
 stash:[['船长从供应堆拿 3 把枪放在桌子中央，每人把一只手摊开伸到中央。够不到就全体站起来。','The captain puts 3 guns from the supply in the centre. Everyone holds out an open hand. Stand up if anyone cannot reach.'],['点“播放口令”。3 把枪必须全部发完，可以给同一个人，也可以给自己。','Press Play. All 3 guns must be handed out. One player may get several, including the Cult Leader.']],
 csearch:[['现任船长、副官、领航员拿好自己的派系牌。','The current captain, lieutenant and navigator hold their faction cards ready.'],['点“播放口令”。邪教首领会看到这三人的派系。','Press Play. The Cult Leader sees the factions of these three.']],
 off:[['收回所有旧的歇班标志。','Take back all old off-duty signs.'],['把歇班标志发给这次的{off}。','Give off-duty signs to this navigation’s {off}.'],['标志还在面前，就不能当副官或领航员，直到下次领航完成。哗变成功不会收回标志。歇班的人能参加哗变，也能当船长。','While the sign is in front of them, players cannot be lieutenant or navigator. It stays until the next completed navigation, even after a mutiny. They may still mutiny and become captain.'],['副官和领航员徽章还给船长。','Return both badges to the captain.']]
};
const off9=['把歇班标志发给这次的{off}。刚因醉酒下台，也发给主持这次领航的那位船长。船长的标志在他当船长时不起作用，被换下后才生效。','Give off-duty signs to this navigation’s {off}. If the captain was just replaced by Drunk, the sign still goes to the captain who led this navigation. A captain’s sign has no effect until they are replaced.'];
// 说明书建议 5–6 人局不用的角色
const SMALL=['说明书建议：5–6 人局先把讨债人、吟游诗人、导师这 3 张拿掉。','The rulebook suggests leaving out Debt Collector, Minstrel and Mentor with 5–6 players.'];
const TOK={quick:[['search',3],['feed',2]],long:[['search',4],['flog',2],['tongue',1],['feed',3]]};
const off5=['把歇班标志发给这次的{off}。','Give off-duty signs to this navigation’s {off}.'];

// 航海图：[列, 行, 图标]；列从左到右 -3 到 3，往北一格行数加 2，斜走加 1。R、B、Y 是红、蓝、黄终点。按说明书第 4 到 7 页的版图核对
const GRID={
 quick:[[0,0],[0,2],[0,4],[0,6],[0,8],[0,10,'Y'],[-1,1],[1,1],[-1,3,'search'],[1,3,'search'],[-1,5],[1,5],[-1,7,'feed'],[1,7,'feed'],[-1,9,'R'],[1,9,'B'],[-2,2],[2,2],[-2,4,'search'],[2,4],[-2,6],[2,6],[-2,8,'R'],[2,8,'B'],[-3,5],[3,5],[-3,7,'R'],[3,7,'B']],
 long:[[0,0],[0,2],[0,4,'search'],[0,6,'tongue'],[0,8],[0,10,'feed'],[0,12,'Y'],[-1,1],[1,1],[-1,3,'search'],[1,3,'search'],[-1,5],[1,5],[-1,7,'flog'],[1,7,'flog'],[-1,9,'feed'],[1,9,'feed'],[-1,11,'R'],[1,11,'B'],[-2,4,'search'],[2,4],[-2,6],[2,6],[-2,8],[2,8],[-2,10,'R'],[2,10,'B'],[-3,7],[3,7],[-3,9,'R'],[3,9,'B']]};
// 平常红走左上、黄走正上、蓝走右上；贴着岸或小岛的格子例外（只写左半边，右半边对称）
const BEND={quick:{'-2,2r':[0,2],'-2,6r':[0,2],'-2,6y':[1,1],'-3,5r':[0,2],'-3,5y':[1,1]},long:{'-1,1r':[0,2],'-2,4r':[0,2],'-2,8r':[0,2],'-2,8y':[1,1],'-3,7r':[0,2],'-3,7y':[1,1]}};
const ISLE={quick:2,long:4}; // 小岛挡住中间这一格的正北，黄牌改走左上
const cellAt=(m,c,h)=>GRID[m].find(x=>x[0]===c&&x[1]===h);
function sailTo(m,[c,h],k){let d;if(k==='y'&&c===0&&h===ISLE[m])d=[-1,1];
 else if(c>0){const o=BEND[m][`${-c},${h}${{r:'b',b:'r',y:'y'}[k]}`];d=o&&[-o[0],o[1]];}else d=BEND[m][`${c},${h}${k}`];
 d=d||{r:[-1,1],y:[0,2],b:[1,1]}[k];return [c+d[0],h+d[1]];}
// 补给线以南（长航程）；从南边开到北边就补枪
const south=(m,[c,h])=>m==='long'&&h<[8,7,6,0][Math.abs(c)];

// 朗读口令：[中文, 英文, 念完后停几秒（标准）, “快”停几秒；不写就是标准的 0.7 倍]
const SCRIPT={
 night:[['所有玩家，请闭眼。','All players, close your eyes.',4],['海盗请睁眼，记住你的同伴。','Pirates, open your eyes and remember your crewmates.',20],['海盗请闭眼。','Pirates, close your eyes.',4],['所有玩家，请睁眼。','All players, open your eyes.',0]],
 convert:[['可以被转化的玩家，请把一个拳头伸到桌子中央。','Players who can be converted, put one fist in the centre.',5],['所有玩家，请闭眼，船长也要闭眼。','All players, close your eyes. Captain, you too.',5],['邪教首领请睁眼，选择一名可以被转化的玩家。','Cult Leader, open your eyes and choose a convertible player.',15],['请像触手一样，用手指触碰他的拳头。','Touch that player’s fist with your tentacle fingers.',6],['被碰到的玩家，你现在是邪教徒，不再是水手或海盗。请睁眼，认识你的首领。','Chosen player, you are now a Cultist instead of a Sailor or Pirate. Open your eyes and meet your leader.',15],['邪教首领和邪教徒，请闭眼。','Cult Leader and Cultist, close your eyes.',4],['所有玩家，请收回拳头，睁眼。','All players, take back your fists and open your eyes.',0]],
 stash:[['所有玩家，请把一只手摊开，伸到桌子中央，然后闭眼。','All players, hold an open hand over the centre and close your eyes.',6],['邪教首领请睁眼，把三把枪分给任意玩家。','Cult Leader, open your eyes and hand out the three guns.',20],['邪教首领请闭眼。','Cult Leader, close your eyes.',4],['所有玩家，请睁眼。','All players, open your eyes.',0]],
 csearch:[['所有玩家，请闭眼。','All players, close your eyes.',5],['船长、副官和领航员，请闭着眼亮出派系牌。','Captain, lieutenant and navigator, keep your eyes closed and show your faction cards.',5],['邪教首领请睁眼，查看这三人的派系。','Cult Leader, open your eyes and look at the three factions.',30,14],['邪教首领请闭眼。','Cult Leader, close your eyes.',4],['船长、副官和领航员，请收好派系牌。','Captain, lieutenant and navigator, hide your cards.',5],['所有玩家，请睁眼。','All players, open your eyes.',0]]
};

// 角色牌：[中文名, 英文名, 使用时机, 中文效果, 英文效果]；中文名是本助手的翻译
const WHEN={any:['任何时候','Any time'],pre:['选领航团队之前','Before the team is appointed'],post:['选好领航团队之后','After the team is appointed'],guns:['亮枪之后、算结果之前','Right after guns are revealed'],nav:['抽领航牌之前','Before navigation cards are drawn'],yel:['打出黄色领航牌的这一轮','During a turn with a yellow card'],start:['开局','Start of the game']};
const CH=[
 ['船长','Captain','start','开局亮出，当第一任船长，拿船长日志。弃掉这张，再抽一张角色牌。','Reveal at the start. You are the first captain. Discard this and draw another character.'],
 ['顾问','Consultant','pre','由你指定下一任副官，再由船长选领航员。不能指定歇班的人。','You appoint the next lieutenant, then the captain picks the navigator. Off-duty players are not allowed.'],
 ['草药师','Herbalist','pre','把一个歇班标志移给另一名玩家，改为他歇班。','Move one off-duty sign to another player, who is off duty instead.'],
 ['煽动者','Agitator','post','选两人，他们在下次哗变中至少各打出 1 把枪。','Choose two players. Each must reveal at least one gun in the next mutiny.'],
 ['主厨','Chief Cook','post','船长职位顺时针转给下一个面前领航牌最少的人，由他重新选团队。','The captain role moves clockwise to the next player with the fewest navigation cards. They appoint a new team.'],
 ['讨债人','Debt Collector','post','选领航团队中的一人，他要给团队另外两人各 1 把枪。','Choose a member of the navigation team. They give each of the others one gun.'],
 ['均衡者','Equalizer','post','下次哗变只要 1 把枪就成功，每人最多打出 1 把。','The next mutiny needs only one gun, and each player may reveal at most one.'],
 ['吟游诗人','Minstrel','post','选两人，他们不参加接下来的哗变。','Choose two players. They sit out the upcoming mutiny.'],
 ['教唆者','Instigator','guns','选一人（不能选船长），他可以把自己所有的枪加进这次哗变。他不加，哗变后你把这张牌翻回背面，以后可以再用。','Choose a player other than the captain. They may add all their guns to this mutiny. If they refuse, turn this card face down afterwards; you may use it again.'],
 ['战略大师','Master Strategist','guns','如果你没当上新船长，哗变后拿回你打出的枪。','If you do not become captain, you get your revealed guns back after the mutiny.'],
 ['和事佬','Peacemaker','guns','选一人，他收回打出的枪，这些枪不计入这次哗变。','Choose a player. They take back their revealed guns, which do not count.'],
 ['鼓动者','Rabble-rouser','guns','这次哗变需要的枪数减半，向上取整。','This mutiny needs only half the guns, rounded up.'],
 ['捣蛋鬼','Troublemaker','guns','选一人，他打出的每把枪在这次哗变中算 2 把。','Choose a player. Each of their guns counts as two in this mutiny.'],
 ['档案员','Archivist','nav','选船长或副官，他可以把手上的 2 张领航牌都弃掉，重抽 2 张。不能只弃 1 张。','Choose the captain or lieutenant. They may discard both navigation cards and draw two new ones, not just one.'],
 ['水手长','Bosun','nav','当前副官和领航员互换徽章。','Swap the lieutenant and navigator badges of the current team.'],
 ['走私者','Smuggler','nav','选船长或副官，他抽 3 张领航牌，不是 2 张。','Choose the captain or lieutenant. They draw three navigation cards instead of two.'],
 ['通灵者','Spiritualist','yel','选两人，他们各给你指定的一名玩家 1 把枪。','Choose two players. Each gives one gun to a player of your choice.'],
 ['神枪手','Gunslinger','any','从供应堆拿 2 把枪。','Take two guns from the supply.'],
 ['枪匠','Gunsmith','any','弃 1 把枪来亮出这张牌。此后每次哗变成功，你都拿回 1 把打出的枪。','Discard a gun to reveal this. From then on you get one used gun back after each successful mutiny.'],
 ['盗窃狂','Kleptomaniac','any','选一人，偷走他 1 把枪。哗变进行中不能用。','Choose a player and steal one of their guns. Not during a mutiny.'],
 ['瞭望员','Look-Out','any','偷看抽牌堆最上面 1 张领航牌，可以背面朝上弃掉或放回。','Look at the top navigation card. Discard it face down or leave it.'],
 ['导师','Mentor','any','选一人，把他用过的角色牌翻回背面，可以再用一次。','Choose a player and turn their character card face down. It may be used a second time.']];

const FAQ=[
 [['领航途中牌堆抽完了怎么办？','What if the draw pile runs out during navigation?'],['档案员、走私者、瞭望员可能造成这种情况。牌堆空了，就把弃牌洗成新牌堆继续抽。','Archivist, Smuggler and Look-Out can cause this. Once the pile is empty, shuffle the discards into a new one.']],
 [['有人出局后，歇班标志会变少吗？','Do we use fewer off-duty signs when players are out?'],['不会，数量一直按开局人数算。','No. The number always follows the starting player count.']],
 [['有人出局后，哗变要的枪数会减少吗？','Does the mutiny threshold drop when players are out?'],['不会，一直按开局人数算。','No. It always follows the starting player count.']],
 [['枪最多只能有 3 把吗？','Is there a limit of three guns?'],['没有上限。只有越过补给线时补到 3 把。','No limit. Only the supply line refill stops at 3.']],
 [['别人问我有几把枪，要说实话吗？','Do I have to say how many guns I have?'],['要。除了哗变时拳头里的枪，枪数一直公开。','Yes. Gun counts are public except for guns hidden in a fist during the vote.']],
 [['哗变前能讨论要出几把枪吗？','Can we discuss guns before the vote?'],['可以，但出的时候可以和说的不一样。','Yes, and you may show a different number than you promised.']],
 [['平手时放下手的人，枪能拿回来吗？','Do tied players who lower their hand get guns back?'],['不能。哗变成功，所有打出的枪都弃掉。','No. After a successful mutiny all revealed guns are discarded.']],
 [['只有被割舌的人出枪，哗变也够数，谁当船长？','Only a tongueless player showed enough guns. Who is captain?'],['哗变成功，但他不能当船长。其他人当作 0 把平手，按平手流程选。','The mutiny succeeds, but they cannot be captain. Everyone else is tied at zero, so use the tie procedure.']],
 [['移动、补给、地图行动、牌的图标，先做哪个？','What resolves first after the card is revealed?'],['先移动船，越过补给线就补枪，再做格子上的地图行动，最后做领航牌的图标。','Move the ship, refill guns if it crossed the supply line, do the map action, then the card symbol.']],
 [['选牌时能说话或打手势吗？','Can we talk while cards are being chosen?'],['不能，翻开最后那张牌之后才能说。之后可以说谎。','Not until the final card is revealed. After that you may talk, and lie.']],
 [['跳船的人能说看到了什么牌吗？','Can the navigator who jumped say what the cards were?'],['不能，出局后要保持沉默。','No. They are out and must stay silent.']],
 [['被割舌的领航员能跳船吗？','Can a tongueless navigator jump overboard?'],['能，不需要说出那句台词。','Yes. The spoken line is only flavour.']],
 [['紧急领航之后还发歇班标志吗？','Are off-duty signs given after an emergency navigation?'],['照常发，按人数表发给最后完成领航的人。说明书第 12 页写的是直接进入选团队，设计师后来说那是印刷疏漏。','Yes, by player count, to those who finished the navigation. Page 12 of the rulebook goes straight to appointing a team; the designer later called that a printing glitch.']],
 [['在场不到 3 人怎么领航？','What if fewer than 3 players are left?'],['没有副官：船长拿 2 张牌不看，洗匀，1 张放进日志，1 张弃掉。没有领航员：船长和副官各放 1 张进日志，洗匀后随机翻 1 张。','No lieutenant: the captain takes 2 cards unseen, shuffles, puts 1 in the logbook and discards the other. No navigator: captain and lieutenant each add a card, then one is revealed at random.']],
 [['人不够选团队，歇班的人能上吗？','Too few players for a team. Can off-duty players serve?'],['只有不歇班的人凑不齐副官和领航员时，才忽略歇班标志。','Off-duty signs are ignored only when there are not enough other players to fill both roles.']],
 [['转化后的邪教徒被祭祀海怪，邪教会赢吗？','Does feeding a converted Cultist win for the Cult?'],['不会，只有邪教首领被祭祀才算。','No. Only the Cult Leader counts.']],
 [['海盗都被转化了，船到红色终点谁赢？','All Pirates were converted. Who wins at Crimson Cove?'],['被转化的人算邪教，不能跟海盗赢。出局的海盗还算海盗；一个海盗都没有，就没人获胜。','Converts belong to the Cult. Eliminated Pirates still count as Pirates; if there are none at all, nobody wins.']],
 [['新邪教徒知道其他邪教徒是谁吗？','Does a new Cultist learn who the others are?'],['不知道，只认识首领。','No, only the leader.']],
 [['11 人局的邪教徒和首领开局认识吗？','In an 11-player game, do the Cultist and Cult Leader know each other?'],['不认识，要自己找。首领可能误选他来转化，这次转化就浪费了。','No. They must find each other. The leader may waste a conversion on them by mistake.']],
 [['邪教首领已经出局，仪式怎么办？','The Cult Leader is out. What about rituals?'],['皈依和发枪都不会发生任何事。','Conversion and the guns stash do nothing.']],
 [['秘密发枪之后，大家看得到谁拿了枪吗？','Is the guns stash result public?'],['看得到，枪数本来就公开，只是不知道是谁发的。','Yes. Gun counts are public, but nobody sees who handed them out.']],
 [['出局的人还能赢吗？能用角色牌吗？','Can eliminated players still win or use their character?'],['跟着自己的派系赢，但不能再用角色牌。','They win with their team, but can no longer use their character card.']],
 [['场上只剩一个派系，游戏会结束吗？','Does the game end if only one faction is left aboard?'],['不会，要继续到船抵达终点，或邪教首领被祭祀。','No. Play on until the ship arrives or the Cult Leader is fed.']],
 [['卡牌写“选一名玩家”，能选自己吗？','Can “choose a player” mean yourself?'],['能。写“另一名玩家”就不能。','Yes. “Another player” excludes you.']]];
