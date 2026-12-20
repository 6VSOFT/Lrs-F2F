import fs from 'node:fs';import {serve,browser,sleep} from '../tests/lib.mjs';
const OUTD='D:/LRS-Face2Face/marketing/public/shots';
const s=await serve(),B=await browser();
await B.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
await B.go(s.url,3000);await B.ev("localStorage.setItem('lrs-tally','1');tallyOn=true;ADV=0");
const js=x=>B.ev(x);
const shot=async(n,y)=>{await js(`document.querySelectorAll('.toast').forEach(t=>t.remove());${y||'scrollTo(0,0)'}`);await sleep(400);const r=await B.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUTD}/${n}.png`,Buffer.from(r.result.data,'base64'));console.log('shot',n);};
const click=t=>js(`(()=>{const b=[...document.querySelectorAll('#bg.show #sheet button, #app button')].find(b=>!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return 'NO '+${JSON.stringify(t)};b.click();return 'ok'})()`);
const pk=n=>js(`(()=>{const b=[...document.querySelectorAll('.pk button')].find(x=>x.querySelector('b')&&x.querySelector('b').textContent=='${n}');if(!b||b.disabled)return 'NOPK ${n}';b.click();return 'ok'})()`);
const btns=()=>js("[...document.querySelectorAll('#bg.show #sheet button')].filter(b=>!b.disabled).map(b=>b.textContent.trim()).join(' / ')");
await js(`startGame('std');S.names=['小明','阿强','美玲','老王','小李','Amy','大飞','阿珍','Ken','小白','Leo','阿杰'];['wolf','seer','villager','wolf','witch','villager','hunter','wolf','villager','idiot','wolf','villager'].forEach((r,i)=>S.seats[i].role=r);settle()`);
for(let i=0;i<10;i++){const step=await js("stepsOf()[S.n.step]");if(step==='wolf')await js("S.n.knife=7;settle()");if(step==='seer')await js("S.n.check=1;settle()");if(step==='dawn'){await click('确认');break;}await click('下一步');}
// 上警
console.log(await click('选择'),await btns());
for(const n of [2,6,9])console.log(await pk(n));
await click('确定');
// 警长投票记票（用界面上的“记票”按钮）
console.log(await js("(()=>{const r=[...document.querySelectorAll('.row')].find(x=>x.textContent.startsWith('警长投票'));r.querySelector('button').click();return 'x'})()"));
console.log(await btns());
const vb=(t,i)=>js(`(()=>{const b=[...document.querySelectorAll('#sheet button')].filter(b=>!b.disabled&&b.textContent.trim().startsWith('${t}'));if(!b[${'${i}'}])return 'NOVB';b[${'${i}'}].click();return 'ok'})()`);
const vote=async m=>{for(const [t,vs] of m){await js(`voteFor(${t})`);for(const v of vs)await js(`voteBy(${v})`);}};
await vote([[6,[1,3,5,7,10,12]],[2,[4,8]],[9,[11]]]);await shot('05-police-vote','document.querySelector("#sheet").scrollTo(0,0)');
console.log(await btns());
const pri=()=>js("(()=>{const b=[...document.querySelectorAll('#sheet .btn.pri, #sheet button')].filter(b=>!b.disabled).pop();const t=b.textContent.trim();b.click();return t})()");
console.log('confirm',await pri());
const appb=()=>js("[...document.querySelectorAll('#app .side button, #app .dayp button, #app button')].filter(b=>!b.disabled).map(b=>b.textContent.trim()).join(' / ')");
console.log(await appb());
console.log(await js("document.querySelector('.now')?.textContent||document.querySelector('#app main').textContent.slice(0,300)"));
await click('开始遗言计时');await sleep(3200);await shot('06-flow');
await click('遗言说完');console.log('A',await js("document.querySelector('.now')?.textContent"));
console.log(await appb());
await click('开枪');console.log('gun',await btns());
await js("(()=>{const b=[...document.querySelectorAll('#sheet button')].find(b=>b.textContent.includes('不开枪'));b&&b.click()})()");
console.log('B',await js("document.querySelector('.now')?.textContent"));
await click('安排');console.log('talk',await btns());
await click('死左');await click('开始发言');await sleep(4200);
console.log('C',await js("document.querySelector('.now')?.textContent"));
await shot('07-talk',"scrollTo(0,document.querySelector('.tm').getBoundingClientRect().top+scrollY-420)");
await shot('08-seats',"scrollTo(0,document.querySelector('.seat').getBoundingClientRect().top+scrollY-110)");
console.log(await js("[...document.querySelectorAll('[class]')].map(e=>e.className).filter(c=>/talk|tm|order|spk/.test(c)).slice(0,20).join(',')"));
await js("tmReset(0);tmReset(1)");
// 放逐记票
console.log(await js("(()=>{const r=[...document.querySelectorAll('.row')].find(x=>x.textContent.startsWith('投票明细'));r.querySelector('button').click();return 'x'})()"));
await vote([[4,[1,2,3,6,9,10,12]],[2,[4,8,11]]]);await shot('09-exile-vote','document.querySelector("#sheet").scrollTo(0,0)');
console.log('exile',await pri());
console.log('D',await js("document.querySelector('.now')?.textContent"));
await sleep(5200);await shot('10-exile-timer',"scrollTo(0,document.querySelector('.tm').getBoundingClientRect().top+scrollY-330)");
await click('遗言说完');console.log('E',await js("document.querySelector('.now')?.textContent"));
await click('天黑了');await sleep(300);console.log('F',await btns());
await js("(()=>{const b=[...document.querySelectorAll('#sheet button')].filter(b=>!b.disabled).pop();b&&b.click()})()");
for(let i=0;i<12;i++){const step=await js("S.night?stepsOf()[S.n.step]:'day'");console.log(step);if(step==='day')break;
 if(step==='wolf')await js("S.n.knife=3;settle()");if(step==='witch')await js("S.n.poison=11;settle()");if(step==='seer')await js("S.n.check=8;settle()");
 if(step==='dawn'){await shot('11-dawn');break;}await click('下一步');}
await click('确认');await sleep(300);await js("openLog()");await sleep(300);await shot('12-log','document.querySelector("#sheet").scrollTo(0,0)');
process.exit(0);
process.exit(0);
