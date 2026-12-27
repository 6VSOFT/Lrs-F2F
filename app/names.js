// 玩家名单：狼人杀和险恶疑航助手共用。改这里，两边一起变（改完运行 node tests/stamp.mjs，并把两边的版本号加一）
const NMG=['天天','WILLIS','Anqi','XX','HS','杰','Nugget','CherHui','YueYue','DS','Stanley','套','CJ','Lucas','Koyi','Jerome','Rulin','EMELY'],NMO=['帅哥','美女'],NMK='lrs-names';
const nmKnown=v=>[...NMG,...NMO].some(x=>x.toLowerCase()===v.toLowerCase());
// 名字会直接拼进界面，只保留安全字符
function cleanName(v){return [...v.replace(/[<>&"'`\\]/g,'').trim()].slice(0,8).join('');}
