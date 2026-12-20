import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

const C = {bg: '#1f1810', bg2: '#2b2216', card: '#3a2e20', ink: '#f3ece0', mute: '#b9a98f', gold: '#d9a75b', wolf: '#d26a5a', god: '#7fa6d6', vill: '#8fbf7a'};
const FONT = '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';

// 场景表：每段的帧数
const S = [
  ['hook', 105], ['title', 105],
  ['f1', 135], ['f2', 135], ['f3', 135], ['f4', 135], ['f5', 135], ['f6', 135], ['f7', 135],
  ['news', 120], ['cta', 75],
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
  return <AbsoluteFill style={{background: `radial-gradient(1200px 900px at ${x}% ${y}%, #4a3824 0%, ${C.bg2} 45%, ${C.bg} 100%)`}} />;
};
const Tag = ({children, color = C.gold}) => (
  <span style={{display: 'inline-block', padding: '10px 26px', borderRadius: 999, border: `3px solid ${color}`, color, fontSize: 34, fontWeight: 700, letterSpacing: 2}}>{children}</span>
);

// 手机外框 + 截图（可放大到某个区域）
const Phone = ({src, zoom = 1, ox = 50, oy = 50, delay = 6, hl}) => {
  const f = useCurrentFrame();
  const p = useIn(delay, 16);
  const z = interpolate(f, [delay + 20, delay + 70], [1, zoom], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const W = 640, H = Math.round(640 * 2532 / 1170);
  return (
    <div style={{position: 'absolute', left: (1080 - W - 36) / 2, top: 560 + (1 - p) * 220, opacity: p, width: W + 36, height: 1330, borderRadius: 70, background: '#0d0a07', padding: 18, boxShadow: '0 40px 120px rgba(0,0,0,.6), 0 0 0 3px #5a4630'}}>
      <div style={{width: W, height: 1294, borderRadius: 54, overflow: 'hidden', position: 'relative', background: C.bg2}}>
        <div style={{width: W, height: H, position: 'relative', transform: `scale(${z})`, transformOrigin: `${ox}% ${oy}%`}}>
          <Img src={staticFile(src)} style={{width: W, height: H}} />
          {hl && (() => {const k = W / 1170, o = interpolate(f, [delay + 70, delay + 85], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return <div style={{position: 'absolute', left: hl[0] * k, top: hl[1] * k, width: (hl[2] - hl[0]) * k, height: (hl[3] - hl[1]) * k, border: `4px solid ${C.gold}`, borderRadius: 18, boxShadow: `0 0 40px ${C.gold}`, opacity: o}} />;})()}
        </div>
      </div>
    </div>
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
const Feature = ({kicker, title, sub, shot, zoom, ox, oy, hl}) => (
  <AbsoluteFill><Bg /><Head kicker={kicker} title={title} sub={sub} /><Phone src={shot} zoom={zoom} ox={ox} oy={oy} hl={hl} /></AbsoluteFill>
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
  const chips = [['17 个板子', C.gold], ['免费', C.vill], ['离线可用', C.god], ['数据只存本机', C.wolf]];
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
    ['朗读不泄露信息', '17 个板子逐步核对：不念号码，同一夜同一步念同一段'],
    ['朗读原文显示在按钮旁', '每个身份每一步都能照着念、先核对'],
    ['放逐自动开始遗言倒数', '1 分 30 秒，不用再手动点'],
    ['静音震动提醒', '剩 30 秒震 2 下，到点再震 2 下'],
  ];
  const h = useIn(0);
  return (
    <AbsoluteFill style={{fontFamily: FONT, padding: '150px 70px'}}>
      <Bg />
      <div style={{position: 'relative'}}>
        <div style={{opacity: h}}><Tag color={C.vill}>最新改动 v78 – v82</Tag></div>
        <div style={{color: C.ink, fontSize: 80, fontWeight: 800, marginTop: 26, opacity: h}}>更安静，更不漏信息</div>
        {items.map(([t, s], i) => {
          const p = spring({frame: f - 14 - i * 12, fps: 30, config: {damping: 16}});
          return (
            <div key={t} style={{marginTop: i ? 30 : 60, padding: '34px 40px', borderRadius: 32, background: 'rgba(58,46,32,.85)', borderLeft: `10px solid ${[C.gold, C.god, C.vill, C.wolf][i]}`, opacity: p, transform: `translateX(${(1 - p) * 160}px)`}}>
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
        <div style={{marginTop: 50, padding: '30px 40px', borderRadius: 28, background: C.gold, color: '#2b2216', fontSize: 46, fontWeight: 800, opacity: b}}>6vsoft.github.io/Lrs-F2F</div>
        <div style={{color: C.mute, fontSize: 40, marginTop: 34, opacity: b, lineHeight: 1.5}}>手机浏览器打开 → 添加到主屏幕<br />免费 · 无需注册 · 断网也能用</div>
      </div>
    </AbsoluteFill>
  );
};

const F = {
  f1: {kicker: '夜间流程', title: '口令一步一步给你', sub: '按板子顺序显示口令，边走边录身份和目标', shot: 'shots/02-witch.png'},
  f2: {kicker: '语音朗读', title: '朗读从不念号码', sub: '每晚同一段话，场上听不出刀口；要念的原文就显示在按钮旁', shot: 'shots/02-witch.png', zoom: 1.6, ox: 0, oy: 67, hl: [80, 1180, 720, 1440]},
  f3: {kicker: '自动结算', title: '天亮直接给死讯', sub: '刀口、解药、毒药、守护、查验自动算，不怕算错', shot: 'shots/11-dawn.png', zoom: 1.15, ox: 50, oy: 40, hl: [100, 980, 1070, 1195]},
  f4: {kicker: '白天流程', title: '现在该做什么，一行写清', sub: '竞选警长 → 死讯遗言 → 开枪 → 发言 → 放逐 → 天黑', shot: 'shots/06-flow.png'},
  f5: {kicker: '记票', title: '谁投谁，一点就清楚', sub: '自动算票，警长 1.5 票，平票自动进 PK', shot: 'shots/05-police-vote.png', zoom: 1.3, ox: 50, oy: 75},
  f6: {kicker: '发言与计时', title: '发言顺序自动排好', sub: '死左死右自动排序，下一位自动计时，静音震动提醒', shot: 'shots/10-exile-timer.png', zoom: 1.25, ox: 50, oy: 20},
  f7: {kicker: '对局记录', title: '整局复盘一键导出', sub: '按夜按天记录，导出 Excel、生成复盘长图', shot: 'shots/12-log.png'},
};

// 字幕：每段一句，放在画面下方
const CAP = {
  hook: '面杀当法官，最怕记错、漏流程、说漏嘴',
  title: '狼人杀法官记录：线下面杀的真人法官助手',
  f1: '夜里每一步该念什么、该录什么，都给你列好',
  f2: '语音帮你念口令，从不念号码，不会泄露信息',
  f3: '天亮自动算出死讯，解药毒药守护不用心算',
  f4: '白天流程一行写清，跟着走就不会乱',
  f5: '投票逐人记，警长一票半，平票自动 PK',
  f6: '发言顺序自动排，计时只震动不出声',
  f7: '整局记录随时查，一键导出复盘',
  news: '最新版本：口令原文直接显示，照着念更放心',
  cta: '手机打开就能用：免费、离线、不用注册',
};
const Caption = ({text, dur}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [4, 12, dur - 10, dur - 3], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 96, fontFamily: FONT}}>
      <div style={{opacity: o, transform: `translateY(${(1 - o) * 16}px)`, maxWidth: 960, padding: '18px 36px', borderRadius: 20, background: 'rgba(10,8,5,.78)', color: '#fff', fontSize: 42, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap', textAlign: 'center', textShadow: '0 2px 6px rgba(0,0,0,.8)'}}>{text}</div>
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
