// 玩家名单：狼人杀和险恶疑航助手共用。改这里，两边一起变（改完运行 node tests/stamp.mjs，并把两边的版本号加一）
const NMG=['天天','WILLIS','Anqi','XX','HS','杰','Nugget','CherHui','YueYue','DS','Stanley','套','CJ','Lucas','Koyi','Jerome','Rulin','EMELY','新人1号','新人2号','新人3号','新人4号','新人5号','新人6号'],NMK='lrs-names';
// 不是固定的人：不计入积分榜、搭档、克星。“帅哥”“美女”已从名单移除，留在这里是因为旧对局里还有
const NMX=['帅哥','美女',...NMG.filter(x=>/^新人\d+号$/.test(x))];
const nmIn=v=>NMG.some(x=>x.toLowerCase()===v.toLowerCase());
// nmKnown 连移除的“帅哥”“美女”也算：旧对局里的不会自动回到本机玩家；自己按“新增”才加得回来
const nmKnown=v=>nmIn(v)||NMX.includes(v);
// 名字会直接拼进界面，只保留安全字符
function cleanName(v){return [...v.replace(/[<>&"'`\\]/g,'').trim()].slice(0,8).join('');}
