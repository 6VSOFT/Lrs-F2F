// 发布前运行：node tests/stamp.mjs —— 按内容算出每个文件的指纹写进 app/sw.js，手机更新时只下载指纹变了的文件
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app'), SW = path.join(APP, 'sw.js');
const hash = f => createHash('sha1').update(fs.readFileSync(path.join(APP, f))).digest('hex').slice(0, 8);
export function files() {
  const l = ['index.html', 'manifest.webmanifest', 'names.js', 'app.js', 'icon-192.png', 'icon-512.png', 'logo.png', ...['img', 'img/summer', 'img/motor'].flatMap(d => fs.readdirSync(path.join(APP, d)).filter(f => f.endsWith('.png')).sort().map(f => d + '/' + f)), ...fs.readdirSync(path.join(APP, 'img/bd')).sort().map(f => 'img/bd/' + f)];
  return {'./': hash('index.html'), ...Object.fromEntries(l.map(f => ['./' + f, hash(f)]))};
}
export const block = () => `const FILES=${JSON.stringify(files())};`;
export const scriptOk = () => ['names.js', 'app.js'].every(f => fs.readFileSync(path.join(APP, 'index.html'), 'utf8').includes(`src="${f}?v=${hash(f)}"`));
export const current = () => fs.readFileSync(SW, 'utf8').match(/^const FILES=.*;$/m)?.[0];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // index.html 里的 names.js、app.js 带内容指纹，没有离线缓存的浏览器（如微信内置）也不会拿到旧的 app.js
  const IX = path.join(APP, 'index.html'); fs.writeFileSync(IX, fs.readFileSync(IX, 'utf8').replace(/(names|app)\.js\?v=\w+/g, (_, f) => `${f}.js?v=${hash(f + '.js')}`));
  const ver = fs.readFileSync(path.join(APP, 'app.js'), 'utf8').match(/const VER='(v\d+)'/)[1];
  fs.writeFileSync(SW, fs.readFileSync(SW, 'utf8').replace(/^const FILES=.*;$/m, () => block()).replace(/werewolf-judge-v\d+/, 'werewolf-judge-' + ver));
  console.log(ver, Object.keys(files()).length, '个文件');
}
