import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {serve,browser,sleep} from '../tests/lib.mjs';
const OUTD=fileURLToPath(new URL('./public/shots',import.meta.url)); // 存到本仓库的 marketing/public/shots
const s=await serve(),B=await browser();
await B.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
await B.go(s.url,3000);await B.ev("localStorage.setItem('lrs-tally','1');tallyOn=true;ADV=0");
const js=x=>B.ev(x);
const shot=async(n,y)=>{await js(`document.querySelectorAll('.toast').forEach(t=>t.remove());${y||'scrollTo(0,0)'}`);await sleep(400);const r=await B.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUTD}/${n}.png`,Buffer.from(r.result.data,'base64'));console.log('shot',n);};
const st=()=>js("JSON.stringify({night:S.night,day:S.day,step:stepsOf()[S.n.step],btns:[...document.querySelectorAll('.side button,.wiz button,.dayp button')].filter(b=>!b.disabled).map(b=>b.textContent.trim()).slice(0,14)})");
const click=t=>js(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return 'NO '+${JSON.stringify(t)};b.click();return 'ok'})()`);
await js(`startGame('std');S.names=['小明','阿强','美玲','老王','小李','Amy','大飞','阿珍','Ken','小白','Leo','阿杰'];['wolf','seer','villager','wolf','witch','villager','hunter','wolf','villager','idiot','wolf','villager'].forEach((r,i)=>S.seats[i].role=r);settle()`);
for(let i=0;i<12;i++){const x=JSON.parse(await st());console.log(JSON.stringify(x));if(!x.night)break;
 if(x.step==='wolf')await js("S.n.knife=7;settle()");
 if(x.step==='seer')await js("S.n.check=1;settle()");
 if(x.step==="dawn"){await click("确认");await sleep(300);break;}
 const r=await click('下一步');if(r!=='ok'){console.log(r,await click('跳过'));}
 await sleep(200);}
console.log(await js("[...document.querySelectorAll('#app button')].filter(b=>!b.disabled).map(b=>b.textContent.trim()+'|'+(b.getAttribute('onclick')||'').slice(0,40)).join('\\n')"));await shot('04-day');
await B.close();process.exit(0);
