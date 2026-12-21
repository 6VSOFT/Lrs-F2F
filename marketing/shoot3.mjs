import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {serve,browser,sleep} from '../tests/lib.mjs';
const OUTD=fileURLToPath(new URL('./public/shots',import.meta.url)); // 存到本仓库的 marketing/public/shots
const s=await serve(),B=await browser();
await B.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
await B.go(s.url,3000);await B.ev("localStorage.setItem('lrs-tally','1');tallyOn=true;ADV=0");
const js=x=>B.ev(x);
const shot=async(n,y)=>{await js(`document.querySelectorAll('.toast').forEach(t=>t.remove());${y||'scrollTo(0,0)'}`);await sleep(400);const r=await B.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUTD}/${n}.png`,Buffer.from(r.result.data,'base64'));console.log('shot',n);};
// 找不到按钮就报错停下，避免界面改版后默默拍到错的画面
const must=async(what,x)=>{const r=await js(x);if(r!=='ok')throw Error('找不到：'+what);await sleep(150);};
const click=t=>must(t,`(()=>{const b=[...document.querySelectorAll('#bg.show #sheet button, #app button')].find(b=>!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return 'NO';b.click();return 'ok'})()`);
const main=t=>must('主按钮 '+t,`(()=>{const b=document.querySelector('.stats .wf .pri');if(!b||b.disabled||!b.textContent.includes(${JSON.stringify(t)}))return 'NO';b.click();return 'ok'})()`);
const pk=n=>must(n+'号',`(()=>{const b=[...document.querySelectorAll('#bg.show #sheet .pk button')].find(x=>x.querySelector('b')?.textContent=='${n}');if(!b||b.disabled)return 'NO';b.click();return 'ok'})()`);
const rowBtn=t=>must(t,`(()=>{const r=[...document.querySelectorAll('.row')].find(x=>x.textContent.startsWith(${JSON.stringify(t)})),b=r&&r.querySelector('button');if(!b||b.disabled)return 'NO';b.click();return 'ok'})()`);
const okSheet=()=>must('弹窗确认按钮',"(()=>{const b=[...document.querySelectorAll('#bg.show #sheet .btn.pri')].filter(b=>!b.disabled).pop();if(!b)return 'NO';b.click();return 'ok'})()");
const vote=async m=>{for(const [t,vs] of m){await js(`voteFor(${t})`);for(const v of vs)await js(`voteBy(${v})`);}};
const night=async(set,atDawn)=>{for(let i=0;i<14;i++){const step=await js("stepsOf()[S.n.step]");if(set[step])await js(set[step]+";settle()");if(step==='dawn'){if(atDawn)await atDawn();return click('确认');}await click('下一步');}throw Error('没走到天亮结算');};
await js(`startGame('std');S.names=['小明','阿强','美玲','老王','小李','Amy','大飞','阿珍','Ken','小白','Leo','阿杰'];['wolf','seer','villager','wolf','witch','villager','hunter','wolf','villager','idiot','wolf','villager'].forEach((r,i)=>S.seats[i].role=r);settle()`);
// 第 1 夜：刀 7 号猎人，预言家验 1 号
await night({wolf:'S.n.knife=7',seer:'S.n.check=1'});
// 竞选警长：上警、记票
await rowBtn('上警');for(const n of [2,6,9])await pk(n);await okSheet();
await rowBtn('警长投票');await vote([[6,[1,3,5,7,10,12]],[2,[4,8]],[9,[11]]]);
await shot('05-police-vote','document.querySelector("#sheet").scrollTo(0,0)');await okSheet();
// 死讯遗言倒数
await click('开始并计时');await sleep(3200);await shot('06-flow');await main('遗言说完');
await main('记录开枪');await click('不开枪');
// 发言：死左，进行到第 2 位
await click('安排');await click('死左');await click('开始发言');await sleep(300);await click('说完，下一位');await sleep(4200);
await shot('07-talk');await shot('08-seats',"scrollTo(0,document.querySelector('.seat').getBoundingClientRect().top+scrollY-110)");
// 放逐记票、遗言倒数
await main('去投票');await main('记票');
await vote([[4,[1,2,3,6,9,10,12]],[2,[4,8,11]]]);await shot('09-exile-vote','document.querySelector("#sheet").scrollTo(0,0)');await okSheet();
await sleep(5200);await shot('10-exile-timer');await main('遗言说完');await main('天黑了');
// 第 2 夜：刀 3 号，毒 11 号
await night({wolf:'S.n.knife=3',witch:'S.n.poison=11',seer:'S.n.check=8'},()=>shot('11-dawn'));
await js("close_();openLog()");await sleep(300);await shot('12-log','document.querySelector("#sheet").scrollTo(0,0)');
await B.close();process.exit(0);
