// 无依赖的测试底座：静态服务器 + 无头浏览器（CDP）
import {spawn} from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const here = path.dirname(fileURLToPath(import.meta.url)), APP = path.join(here, '..', 'app'), OUT = path.join(here, 'out');
fs.mkdirSync(OUT, {recursive: true});
const LIMIT = +process.env.LRS_LIMIT || 480; // 一个指令最多等几秒；最慢的一段在 GitHub 上约 250 秒
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const BIN = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
const TYPE = {'.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json'};
// hook(file, buffer) 可在测试里替换文件内容
export async function serve(hook) {
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(APP, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(APP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let d = fs.readFileSync(f); if (hook) d = hook(f, d) || d;
    if (d === 503) { r.writeHead(503); return r.end(); } // hook 返回 503：模拟下载失败
    r.writeHead(200, {'content-type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d);
  });
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  return {url: `http://127.0.0.1:${s.address().port}/`, stop: async () => { s.closeAllConnections(); await new Promise(r => s.close(r)); }};
}
export async function browser(args = []) {
  if (!BIN) throw Error('找不到 Edge / Chrome，可用环境变量 CHROME 指定');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'lrs-'));
  const p = spawn(BIN, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--disable-gpu', '--mute-audio', ...(process.env.CI ? ['--no-sandbox'] : []), ...args, 'about:blank'], {stdio: 'ignore'});
  const pf = path.join(prof, 'DevToolsActivePort');
  let port; for (let i = 0; i < 120 && !port; i++) { try { port = fs.readFileSync(pf, 'utf8').split('\n')[0].trim(); } catch {} if (!port) await sleep(250); }
  let t; for (let i = 0; i < 60 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch {} if (!t) await sleep(250); }
  if (!t) throw Error('浏览器启动失败');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0, closing = false; const pend = {}, errs = [];
  // 浏览器崩溃、中途断线，或一个指令等太久，就写明停在哪里并马上结束，不再一直等
  const stuck = (why, w = Object.values(pend).at(-1)) => { if (closing) return; closing = true; console.log(`✗ 测试中断：${why}${w ? `\n  指令：${w.what}\n${w.at}` : ''}`); p.kill(); process.exit(1); };
  ws.onclose = () => stuck('浏览器中途断线'); p.on('exit', () => stuck('浏览器中途关闭'));
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = pend[d.id]; delete pend[d.id]; if (w) { clearTimeout(w.t); w.r(d); } }
    else if (d.method === 'Inspector.targetCrashed') stuck('网页崩溃，多半是内存用光');
    else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console ' + JSON.stringify(d.params.args).slice(0, 200));
  };
  const cdp = (method, params = {}) => new Promise(r => { const n = ++id, w = pend[n] = {r, what: method + ' ' + JSON.stringify(params).slice(0, 160), at: Error().stack.split('\n').slice(2, 6).join('\n')}; w.t = setTimeout(() => stuck(`等了 ${LIMIT} 秒没有回应`, w), LIMIT * 1000); ws.send(JSON.stringify({id, method, params})); });
  const ev = async x => {
    const r = await cdp('Runtime.evaluate', {expression: x, awaitPromise: true, returnByValue: true});
    if (r.error) throw Error(r.error.message);
    if (r.result.exceptionDetails) throw Error((r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text) + ' :: ' + x.slice(0, 120));
    return r.result.result.value;
  };
  await cdp('Inspector.enable'); await cdp('Page.enable'); await cdp('Runtime.enable');
  // 测试全程静音：浏览器静音，朗读音量设为 0（事件照常触发）
  await cdp('Page.addScriptToEvaluateOnNewDocument', {source: "if(window.speechSynthesis){const s=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{u.volume=0;s(u);};}"});
  await cdp('Page.addScriptToEvaluateOnNewDocument', {source: "try{localStorage.getItem('lrs-guide')||localStorage.setItem('lrs-guide','1')}catch(e){}"}); // 测试默认跳过新手引导
  return {cdp, ev, errs,
    size: (w, h) => cdp('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: w < 700}),
    // 打开网页：先等 ms，再等到页面真正就绪（电脑忙时固定秒数不够），最多再等 45 秒
    go: async (url, ms = 2500) => {
      for (let t = 0; t < 2; t++) {
        await ev('window.__old=1'); await cdp('Page.navigate', {url}); await sleep(ms);
        for (let i = 0; i < 450; i++) { try { if (await ev("!window.__old&&typeof booted!=='undefined'&&booted&&typeof settle==='function'&&document.readyState==='complete'&&!!document.querySelector('#app header')")) return sleep(100); } catch {} await sleep(100); }
        console.log(t ? '  重开后还是没有就绪' : '  网页 45 秒还没就绪，重开一次'); // 浏览器偶尔会卡在载入：写明，只重开一次
      } },
    // 打上记号再刷新，等到新页面就绪。要等到 complete：浏览器在加载完成那一刻会恢复刷新前的滚动位置，早点按会点偏
    reload: async (ms = 600) => {
      await ev('window.__old=1'); await cdp('Page.reload');
      for (let i = 0; i < 450; i++) { try { if (await ev("!window.__old&&typeof S==='object'&&typeof settle==='function'&&document.readyState==='complete'&&!!document.querySelector('#app header')")) break; } catch {} await sleep(100); }
      await sleep(ms);
    },
    shot: async n => { const r = await cdp('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, n), Buffer.from(r.result.data, 'base64')); },
    mouse: async (type, x, y) => cdp('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1}),
    close: async () => { closing = true; for (const w of Object.values(pend)) clearTimeout(w.t); await Promise.race([cdp('Browser.close'), sleep(1500)]); await sleep(300); p.kill(); await sleep(200); try { fs.rmSync(prof, {recursive: true, force: true}); } catch {} }};
}
