import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const C = {bg: '#0b1730', bg2: '#13284d', glow: '#2456a6', ink: '#f2f6fd', mute: '#b3c4e0', gold: '#f0b95c', wolf: '#f08a76', god: '#8dbcf7', vill: '#9bd08c'};
const FONT = '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC","Noto Sans CJK SC",sans-serif';

// 场景表：每段的帧数
const S = [
  ['hook', 105], ['title', 105],
  ['f0', 120], ['f1', 120], ['f2', 120], ['f3', 120], ['f4', 120], ['f5', 120], ['f6', 120], ['f7', 120],
  ['news', 105], ['cta', 75],
];
export const TOTAL = S.reduce((a, [, d]) => a + d, 0);

const useIn = (delay = 0, damping = 18) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping}});
};
const Fade = ({dur, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
const Bg = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 90) * 18, y = 30 + Math.cos(f / 110) * 10;
  return <AbsoluteFill style={{background: `radial-gradient(1200px 900px at ${x}% ${y}%, ${C.glow} 0%, ${C.bg2} 45%, ${C.bg} 100%)`}} />;
};
const Tag = ({children, color = C.gold}) => (
  <span style={{display: 'inline-block', padding: '10px 26px', borderRadius: 999, border: `3px solid ${color}`, color, fontSize: 34, fontWeight: 700, letterSpacing: 2}}>{children}</span>
);

// 手机外框 + 整屏截图；cut 是要看清的区域 [左, 上, 右, 下]（截图像素），稍后放大浮出在手机上
const Phone = ({src, delay = 6, cut}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig();
  const p = useIn(delay, 16);
  const W = 520, H = Math.round(W * 2532 / 1170), top = 540; // 整屏都看得到（含底部主按钮），且不被字幕挡住
  const q = cut ? spring({frame: f - delay - 26, fps, config: {damping: 18}}) : 0;
  const z = cut && 940 / (cut[2] - cut[0]), k = W / 1170, ch = cut && (cut[3] - cut[1]) * z;
  const cy = cut && Math.min(top + H - ch, Math.max(top + 60, top + 18 + (cut[1] + cut[3]) / 2 * k - ch / 2));
  return (
    <>
      <div style={{position: 'absolute', left: (1080 - W - 36) / 2, top: top + (1 - p) * 220, opacity: p, width: W + 36, height: H + 36, borderRadius: 70, background: '#050b18', padding: 18, boxShadow: '0 40px 120px rgba(0,0,0,.6), 0 0 0 3px #3f5f96'}}>
        <div style={{width: W, height: H, borderRadius: 54, overflow: 'hidden', position: 'relative', background: C.bg2}}>
          <Img src={staticFile(src)} style={{width: W, height: H}} />
          <div style={{position: 'absolute', inset: 0, background: C.bg, opacity: q * 0.45}} />
        </div>
      </div>
      {cut && <div style={{position: 'absolute', left: 70, top: cy, width: 940, height: ch, overflow: 'hidden', borderRadius: 28, opacity: q, transform: `scale(${0.6 + q * 0.4})`, boxShadow: `0 0 0 5px ${C.gold}, 0 30px 90px rgba(0,0,0,.65)`}}>
        <Img src={staticFile(src)} style={{position: 'absolute', width: 1170 * z, maxWidth: 'none', left: -cut[0] * z, top: -cut[1] * z}} />
      </div>}
    </>
  );
};
const Head = ({kicker, title, sub}) => {
  const a = useIn(0), b = useIn(6), c = useIn(12);
  return (
    <div style={{position: 'absolute', top: 120, left: 70, right: 70, fontFamily: FONT}}>
      <div style={{opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}><Tag>{kicker}</Tag></div>
      <div style={{marginTop: 28, color: C.ink, fontSize: 78, fontWeight: 800, lineHeight: 1.18, opacity: b, transform: `translateY(${(1 - b) * 40}px)`}}>{title}</div>
      <div style={{marginTop: 22, color: C.mute, fontSize: 40, lineHeight: 1.45, opacity: c, transform: `translateY(${(1 - c) * 30}px)`}}>{sub}</div>
    </div>
  );
};
const Feature = ({kicker, title, sub, shot, cut}) => (
  <AbsoluteFill><Bg /><Head kicker={kicker} title={title} sub={sub} /><Phone src={shot} cut={cut} /></AbsoluteFill>
);

const Hook = () => {
  const f = useCurrentFrame();
  const a = useIn(0, 14), b = useIn(22), lines = ['记错刀口？', '漏了流程？', '念出号码？'];
  return (
    <AbsoluteFill style={{fontFamily: FONT, justifyContent: 'center', padding: 80}}>
      <Bg />
      <div style={{position: 'relative'}}>
        <div style={{color: C.mute, fontSize: 46, opacity: a}}>面杀法官，一个人管 12 个人</div>
        {lines.map((t, i) => {
          const p = spring({frame: f - 10 - i * 12, fps: 30, config: {damping: 14}});
          return <div key={t} style={{color: i === 2 ? C.wolf : C.ink, fontSize: 120, fontWeight: 900, lineHeight: 1.25, opacity: p, transform: `translateX(${(1 - p) * -120}px)`}}>{t}</div>;
        })}
        <div style={{marginTop: 40, color: C.gold, fontSize: 52, fontWeight: 700, opacity: b, transform: `translateY(${(1 - b) * 30}px)`}}>交给它。</div>
      </div>
    </AbsoluteFill>
  );
};
const Title = () => {
  const a = useIn(0, 12), b = useIn(10), c = useIn(20);
  const chips = [['27 个板子', C.gold], ['免费', C.vill], ['离线可用', C.god], ['数据只存本机', C.wolf]];
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
      <Bg />
      <Img src={staticFile('shots/wolf.png')} style={{width: 300, opacity: a, transform: `scale(${0.6 + a * 0.4})`}} />
      <div style={{color: C.ink, fontSize: 104, fontWeight: 900, marginTop: 20, opacity: b, transform: `translateY(${(1 - b) * 40}px)`}}>狼人杀 · 法官记录</div>
      <div style={{color: C.mute, fontSize: 44, marginTop: 18, opacity: b}}>线下面杀的真人法官助手</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center', marginTop: 56, padding: '0 80px', opacity: c, transform: `translateY(${(1 - c) * 30}px)`}}>
        {chips.map(([t, col]) => <Tag key={t} color={col}>{t}</Tag>)}
      </div>
    </AbsoluteFill>
  );
};
const News = () => {
  const f = useCurrentFrame();
  const items = [
    ['板子增加到 27 个', '新增 10 个板子、13 个角色，也有 9 人局'],
    ['夜里直接点号码', '号码就排在口令下面，点一下就录好'],
    ['白天流程收成一行', '走到哪一步一眼看到，发言大字倒数'],
    ['自动判定胜负', '达成条件马上宣布，点错可按“上一步”返回'],
  ];
  const h = useIn(0);
  return (
    <AbsoluteFill style={{fontFamily: FONT, padding: '150px 70px'}}>
      <Bg />
      <div style={{position: 'relative'}}>
        <div style={{opacity: h}}><Tag color={C.vill}>最新改动 v83 – v102</Tag></div>
        <div style={{color: C.ink, fontSize: 80, fontWeight: 800, marginTop: 26, opacity: h}}>板子更多，录入更快</div>
        {items.map(([t, s], i) => {
          const p = spring({frame: f - 14 - i * 12, fps: 30, config: {damping: 16}});
          return (
            <div key={t} style={{marginTop: i ? 30 : 60, padding: '34px 40px', borderRadius: 32, background: 'rgba(28,54,102,.85)', borderLeft: `10px solid ${[C.gold, C.god, C.vill, C.wolf][i]}`, opacity: p, transform: `translateX(${(1 - p) * 160}px)`}}>
              <div style={{color: C.ink, fontSize: 52, fontWeight: 800}}>{t}</div>
              <div style={{color: C.mute, fontSize: 36, marginTop: 10, lineHeight: 1.4}}>{s}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
const Cta = () => {
  const a = useIn(0, 12), b = useIn(10);
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 70}}>
      <Bg />
      <div style={{position: 'relative'}}>
        <div style={{color: C.ink, fontSize: 92, fontWeight: 900, opacity: a, transform: `scale(${0.85 + a * 0.15})`}}>今晚就用它主持</div>
        <div style={{marginTop: 50, padding: '30px 40px', borderRadius: 28, background: C.gold, color: '#13243d', fontSize: 46, fontWeight: 800, opacity: b}}>6vsoft.github.io/Lrs-F2F</div>
        <div style={{color: C.mute, fontSize: 40, marginTop: 34, opacity: b, lineHeight: 1.5}}>手机浏览器打开 → 添加到主屏幕<br />免费 · 无需注册 · 断网也能用</div>
      </div>
    </AbsoluteFill>
  );
};

const F = {
  f0: {kicker: '选板子', title: '27 个板子，点开就开局', sub: '常用 6 个一屏看完，还能按入门、进阶、特殊切换', shot: 'shots/13-boards.png'},
  f1: {kicker: '夜间流程', title: '口令一步一步给你', sub: '号码就排在口令下面，点一下就录好', shot: 'shots/14-seer.png', cut: [75, 1390, 1095, 1970]},
  f2: {kicker: '语音朗读', title: '朗读从不念号码', sub: '每晚同一段话，场上听不出刀口', shot: 'shots/02-witch.png', cut: [60, 1165, 1110, 1380]},
  f3: {kicker: '自动结算', title: '天亮直接给死讯', sub: '刀口、解药、毒药、守护、查验自动算', shot: 'shots/11-dawn.png', cut: [90, 815, 1080, 1440]},
  f4: {kicker: '白天流程', title: '现在到哪一步，一行看清', sub: '警长 → 死讯 → 开枪 → 发言 → 放逐 → 天黑', shot: 'shots/06-flow.png', cut: [60, 470, 1110, 890]},
  f5: {kicker: '记票', title: '谁投谁，一点就清楚', sub: '自动算票，警长 1.5 票，平票自动进 PK', shot: 'shots/09-exile-vote.png', cut: [15, 1105, 1155, 1305]},
  f6: {kicker: '发言与计时', title: '发言顺序自动排好', sub: '死左死右自动排序，大字倒数，一个按钮换下一位', shot: 'shots/07-talk.png', cut: [60, 1100, 1110, 1740]},
  f7: {kicker: '对局记录', title: '整局复盘一键导出', sub: '按夜按天记录，导出 Excel、生成复盘长图', shot: 'shots/12-log.png', cut: [40, 340, 1135, 705]},
};

// 字幕：每段一句，放在画面下方
const CAP = {
  hook: '面杀当法官，最怕记错、漏流程、说漏嘴',
  title: '狼人杀法官记录：线下面杀的真人法官助手',
  f0: '选好板子，直接进入第 1 夜',
  f1: '夜里每一步该念什么、该录什么，都给你列好',
  f2: '语音帮你念口令，从不念号码，不会泄露信息',
  f3: '天亮自动算出死讯，解药毒药守护不用心算',
  f4: '白天流程收成一行，跟着走就不会乱',
  f5: '投票逐人记，警长一票半，平票自动 PK',
  f6: '发言顺序自动排，计时全程静音',
  f7: '整局记录随时查，一键导出复盘',
  news: '最新版本：板子更多、录入更快、点错能返回',
  cta: '手机打开就能用：免费、离线、不用注册',
};
const Caption = ({text, dur}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [4, 12, dur - 10, dur - 3], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 96, fontFamily: FONT}}>
      <div style={{opacity: o, transform: `translateY(${(1 - o) * 16}px)`, maxWidth: 960, padding: '18px 36px', borderRadius: 20, background: 'rgba(4,10,22,.78)', color: '#fff', fontSize: 42, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap', textAlign: 'center', textShadow: '0 2px 6px rgba(0,0,0,.8)'}}>{text}</div>
    </AbsoluteFill>
  );
};

export const Promo = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Audio src={staticFile('music.wav')} volume={f => interpolate(f, [0, 20, TOTAL - 45, TOTAL], [0, 0.55, 0.55, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {S.map(([k, d]) => {
        const from = at; at += d;
        const body = k === 'hook' ? <Hook /> : k === 'title' ? <Title /> : k === 'news' ? <News /> : k === 'cta' ? <Cta /> : <Feature {...F[k]} />;
        return <Sequence key={k} from={from} durationInFrames={d}><Fade dur={d}>{body}</Fade><Caption text={CAP[k]} dur={d} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
