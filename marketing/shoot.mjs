// 截取 App 画面给营销视频用：node marketing/shoot.mjs
import fs from 'node:fs';import {serve,browser,sleep} from '../tests/lib.mjs';
const OUTD='D:/LRS-Face2Face/marketing/public/shots';
const s=await serve(),B=await browser();
await B.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
await B.go(s.url,3000);await B.ev("document.head.insertAdjacentHTML('beforeend','<style>.toast{display:none!important}</style>')");await B.ev("localStorage.setItem('lrs-tally','1');tallyOn=true;ADV=0");
const shot=async n=>{await sleep(500);const r=await B.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUTD}/${n}.png`,Buffer.from(r.result.data,'base64'));console.log('shot',n);};
const js=x=>B.ev(x);
await js("S.names=['小明','阿强','美玲','老王','小李','Amy','大飞','阿珍','Ken','小白','Leo','阿杰'];home=true;render();scrollTo(0,0)");await shot('01-home');
const deck="['wolf','seer','villager','wolf','witch','villager','hunter','wolf','villager','idiot','wolf','villager']";
await js(`startGame('std');S.names=['小明','阿强','美玲','老王','小李','Amy','大飞','阿珍','Ken','小白','Leo','阿杰'];${deck}.forEach((r,i)=>S.seats[i].role=r);settle();scrollTo(0,0)`);
await js("S.n.knife=7;S.n.step=stepsOf().indexOf('witch');settle();scrollTo(0,0)");await shot('02-witch');
process.exit(0);
