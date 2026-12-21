// 发布前运行：node tests/stamp.mjs —— 按内容算出每个文件的指纹写进 app/sw.js，手机更新时只下载指纹变了的文件
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app'), SW = path.join(APP, 'sw.js');
const hash = f => createHash('sha1').update(fs.readFileSync(path.join(APP, f))).digest('hex').slice(0, 8);
export function files() {
  const l = ['index.html', 'manifest.webmanifest', 'app.js', 'icon-192.png', 'icon-512.png', ...['img', 'img/summer'].flatMap(d => fs.readdirSync(path.join(APP, d)).filter(f => f.endsWith('.png')).sort().map(f => d + '/' + f))];
  return {'./': hash('index.html'), ...Object.fromEntries(l.map(f => ['./' + f, hash(f)]))};
}
export const block = () => `const FILES=${JSON.stringify(files())};`;
export const current = () => fs.readFileSync(SW, 'utf8').match(/^const FILES=.*;$/m)?.[0];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ver = fs.readFileSync(path.join(APP, 'app.js'), 'utf8').match(/const VER='(v\d+)'/)[1];
  fs.writeFileSync(SW, fs.readFileSync(SW, 'utf8').replace(/^const FILES=.*;$/m, () => block()).replace(/werewolf-judge-v\d+/, 'werewolf-judge-' + ver));
  console.log(ver, Object.keys(files()).length, '个文件');
}
