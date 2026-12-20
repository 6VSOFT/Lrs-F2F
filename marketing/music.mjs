// 生成无版权背景音乐：node music.mjs → public/music.wav（45 秒，A 小调，夜色悬疑感，80 BPM）
import fs from 'node:fs';
const SR = 44100, DUR = 45, N = SR * DUR, BPM = 80, BEAT = 60 / BPM;
const L = new Float32Array(N), R = new Float32Array(N);
const hz = m => 440 * 2 ** ((m - 69) / 12);
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

// 和弦进行：Am – F – C – G，每个和弦 2 小节（8 拍 = 6 秒）
const CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const BAR8 = 8 * BEAT;
const chordAt = t => CH[Math.floor(t / BAR8) % 4];

// 1. 铺底 pad：每个和弦慢起慢收，略微失谐，左右声道错开
for (let c = 0; c * BAR8 < DUR; c++) {
  const t0 = c * BAR8, notes = CH[c % 4];
  for (const m of notes) for (const [det, pan] of [[-0.06, 0.8], [0.06, 0.2]]) {
    const f = hz(m + det), s0 = Math.floor(t0 * SR), len = Math.floor((BAR8 + 1.2) * SR);
    for (let k = 0; k < len; k++) {
      const t = k / SR, env = Math.min(1, t / 1.6) * Math.min(1, (BAR8 + 1.2 - t) / 1.4);
      const ph = 2 * Math.PI * f * t;
      const v = (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph)) * env * 0.035;
      add(s0 + k, v * pan * 2, v * (1 - pan) * 2);
    }
  }
}
// 2. 低音：和弦根音，每 2 拍一下
for (let b = 0; b * 2 * BEAT < DUR; b++) {
  const t0 = b * 2 * BEAT, m = chordAt(t0)[0] - 12, f = hz(m), s0 = Math.floor(t0 * SR);
  for (let k = 0; k < SR * 1.4; k++) { const t = k / SR, env = Math.min(1, t / 0.02) * Math.exp(-t * 2.2); add(s0 + k, Math.sin(2 * Math.PI * f * t) * env * 0.16); }
}
// 3. 琶音拨弦：从第 4 秒开始，八分音符上下行，左右交替
const ARP = [0, 1, 2, 1, 0, 2, 1, 2];
for (let e = 0; e * BEAT / 2 < DUR; e++) {
  const t0 = e * BEAT / 2; if (t0 < 4 || t0 > DUR - 3) continue;
  const ch = chordAt(t0), m = ch[ARP[e % 8]] + 12, f = hz(m), s0 = Math.floor(t0 * SR), pan = e % 2 ? 0.3 : 0.7;
  for (let k = 0; k < SR * 1.2; k++) {
    const t = k / SR, env = Math.min(1, t / 0.004) * Math.exp(-t * 4.5), ph = 2 * Math.PI * f * t;
    const v = (Math.sin(ph) + 0.25 * Math.sin(2 * ph) * Math.exp(-t * 6)) * env * 0.06;
    add(s0 + k, v * pan * 2, v * (1 - pan) * 2);
  }
}
// 4. 轻打击：第 8 秒后每拍一下柔和的低鼓，像心跳
for (let b = 0; b * BEAT < DUR; b++) {
  const t0 = b * BEAT; if (t0 < 8 || t0 > DUR - 4) continue;
  const s0 = Math.floor(t0 * SR), acc = b % 4 === 0 ? 1 : 0.55;
  for (let k = 0; k < SR * 0.35; k++) { const t = k / SR, f = 55 + 70 * Math.exp(-t * 30); add(s0 + k, Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 11) * 0.22 * acc); }
}
// 5. 简单混响：几路反馈延迟
const rev = (X, ds) => { const Y = Float32Array.from(X); for (const [d, g] of ds) { const n = Math.floor(d * SR); for (let i = n; i < N; i++) Y[i] += Y[i - n] * g; } return Y; };
const L2 = rev(L, [[0.137, 0.28], [0.291, 0.2]]), R2 = rev(R, [[0.163, 0.28], [0.317, 0.2]]);
// 整体淡入淡出 + 归一化到 -3 dB
let peak = 0;
for (let i = 0; i < N; i++) { const t = i / SR, g = Math.min(1, t / 1.5) * Math.min(1, (DUR - t) / 2.5); L2[i] *= g; R2[i] *= g; peak = Math.max(peak, Math.abs(L2[i]), Math.abs(R2[i])); }
const norm = 0.7 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L2[i] * norm)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R2[i] * norm)) * 32767), 46 + i * 4); }
fs.writeFileSync('public/music.wav', buf);
console.log('public/music.wav', (buf.length / 1e6).toFixed(1) + ' MB');
