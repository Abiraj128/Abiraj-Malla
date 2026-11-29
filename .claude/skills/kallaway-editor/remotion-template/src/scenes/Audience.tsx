// Scene types 6, 11, 12, 13, 16 — "show people, minds, growth and metaphors".
import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {COLORS, FONT, palette} from '../theme';
import {popStyle, progress, drawOffset, sec, stagger} from '../anim';
import {Avatar, Card, Icon, UserGlyph} from '../components/Primitives';
import {SceneProps, Stage} from './Stage';

// deterministic pseudo random so renders are stable
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** 11 — User illustrations: a field of user icons = an audience.
 * props: {center?: boolean (big user in the middle), redRatio?: 0..1, redAt?: seconds,
 *         select?: {x,y,r, at: seconds, label?} (white circle closes in on a group),
 *         buyer?: string (label that pops up in the center after selection)} */
export const UsersScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const cols = 9;
  const rows = 9;
  const W = 960;
  const H = 820;
  const redAt = sec(props.redAt ?? 0.6, fps);
  const redRatio = props.redRatio ?? 0;
  const sel = props.select;
  const selP = sel ? progress(frame, sec(sel.at ?? 1, fps), 14) : 0;
  const selR = sel ? interpolate(selP, [0, 1], [900, sel.r ?? 170]) : 0;
  const icons = [];
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const i = r * cols + col;
      const x = (col + 0.5) * (W / cols) + (rand(i) - 0.5) * 30;
      const y = (r + 0.5) * (H / rows) + (rand(i + 99) - 0.5) * 30;
      if (props.center && Math.hypot(x - W / 2, y - H / 2) < 170) continue;
      const dist = Math.hypot(x - W / 2, y - H / 2);
      const delay = Math.floor(dist / 40); // ripple outward from center
      const isRed = frame >= redAt + delay && rand(i + 7) < redRatio;
      const inSel = sel && Math.hypot(x - sel.x, y - sel.y) < (sel.r ?? 170) && selP > 0.95;
      const dim = sel && selP > 0.5 && !inSel ? 0.25 : 1;
      icons.push(
        <div key={i} style={{position: 'absolute', left: x - 32, top: y - 32, opacity: dim}}>
          <div style={popStyle(frame, fps, delay)}>
            <UserGlyph color={isRed || inSel ? COLORS.red : c.muted} size={64} />
          </div>
        </div>,
      );
    }
  }
  return (
    <Stage>
      <div style={{position: 'relative', width: W, height: H}}>
        {icons}
        {props.center ? (
          <div style={{position: 'absolute', left: W / 2 - 110, top: H / 2 - 110, ...popStyle(frame, fps)}}>
            <Avatar theme={theme} size={220} src={props.centerSrc} accent />
          </div>
        ) : null}
        {sel ? (
          <div style={{position: 'absolute', left: sel.x - selR, top: sel.y - selR, width: selR * 2, height: selR * 2, borderRadius: '50%', border: `5px solid ${theme === 'dark' ? '#fff' : '#111'}`, opacity: selP > 0 ? 1 : 0, boxShadow: '0 0 40px rgba(255,255,255,0.25)'}} />
        ) : null}
        {props.buyer && sel ? (
          <div style={{position: 'absolute', left: sel.x - 200, width: 400, top: Math.max(0, sel.y - (sel.r ?? 170) - 120), display: 'flex', justifyContent: 'center', ...popStyle(frame, fps, sec((sel.at ?? 1) + 0.5, fps))}}>
            <div style={{padding: '22px 46px', borderRadius: 999, background: COLORS.red, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 48, display: 'flex', gap: 16, alignItems: 'center'}}>
              <Icon name="money" size={46} color="#fff" /> {props.buyer}
            </div>
          </div>
        ) : null}
      </div>
    </Stage>
  );
};

/** Stylised brain outline (swap for a realistic 3D render via props.src). */
const BrainSvg: React.FC<{color: string; glow: string; size: number}> = ({color, glow, size}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round">
    <defs>
      <radialGradient id="bg" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={glow} stopOpacity={0.55} />
        <stop offset="100%" stopColor={glow} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="98" fill="url(#bg)" stroke="none" />
    <path d="M98 40c-10-12-34-10-40 6-16 0-26 16-20 30-12 8-12 28 2 36-2 16 12 28 28 24 6 14 26 16 30 2z" />
    <path d="M102 40c10-12 34-10 40 6 16 0 26 16 20 30 12 8 12 28-2 36 2 16-12 28-28 24-6 14-26 16-30 2z" />
    <path d="M100 40v98 M60 70c10 0 16 8 16 16 M58 110c10-6 22-2 26 8 M140 70c-10 0-16 8-16 16 M142 110c-10-6-22-2-26 8 M80 50c4 8 0 14-6 18 M120 50c-4 8 0 14 6 18" />
  </svg>
);

/** 12 — Brain animation: mind / psychology of the viewer.
 * props: {src? (realistic brain png), title?, icons?: string[], feed?: boolean (user icons dragged into the brain)} */
export const BrainScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const icons: string[] = props.icons ?? ['heart', 'bolt', 'star', 'target'];
  const float = Math.sin(frame / 12) * 10;
  return (
    <Stage>
      <div style={{position: 'relative', width: 900, height: 800}}>
        <div style={{position: 'absolute', left: 200, top: 160 + float, ...popStyle(frame, fps)}}>
          {props.src ? <Img src={staticFile(props.src)} style={{width: 500, height: 500, objectFit: 'contain'}} /> : <BrainSvg color={COLORS.red} glow={COLORS.red} size={500} />}
        </div>
        {props.title ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', ...popStyle(frame, fps, 6)}}>
            <span style={{fontFamily: FONT, fontSize: 52, fontWeight: 800, color: c.text, padding: '12px 36px', borderRadius: 999, border: `2px solid ${c.stroke}`, background: c.surface}}>{props.title}</span>
          </div>
        ) : null}
        {icons.map((ic, i) => {
          const a = (i / icons.length) * Math.PI * 2 + frame / 60;
          return (
            <div key={i} style={{position: 'absolute', left: 450 + Math.cos(a) * 380 - 50, top: 410 + Math.sin(a) * 300 - 50, ...popStyle(frame, fps, stagger(i, 4, 8))}}>
              <Card theme={theme} w={100} h={100} style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name={ic} size={50} color={c.text} />
              </Card>
            </div>
          );
        })}
        {props.feed
          ? Array.from({length: 6}, (_, i) => {
              const start = 10 + i * 5;
              const t = progress(frame, start, 18);
              const sx = i % 2 === 0 ? -40 : 940;
              const sy = 120 + i * 110;
              return (
                <div key={'f' + i} style={{position: 'absolute', left: interpolate(t, [0, 1], [sx, 420]), top: interpolate(t, [0, 1], [sy, 380]), opacity: interpolate(t, [0, 0.1, 0.85, 1], [0, 1, 1, 0]), transform: `scale(${1 - t * 0.6})`}}>
                  <UserGlyph color={c.muted} size={70} />
                </div>
              );
            })
          : null}
      </div>
    </Stage>
  );
};

/** 13 — Circular lines: concentric rings around a center, items sit on rings.
 * props: {center?: string (label), centerIcon?, rings?: [{items: number|[{src?,label?}], label?}]} */
export const RingsScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const rings: any[] = props.rings ?? [{items: 4}, {items: 7}, {items: 10}];
  const S = 860;
  return (
    <Stage>
      <div style={{position: 'relative', width: S, height: S}}>
        <svg width={S} height={S} style={{position: 'absolute', inset: 0}}>
          {rings.map((_, i) => {
            const r = 150 + i * 130;
            const len = 2 * Math.PI * r;
            return <circle key={i} cx={S / 2} cy={S / 2} r={r} fill="none" stroke={c.stroke} strokeWidth={2} strokeDasharray={len} strokeDashoffset={drawOffset(frame, i * 5, 14, len)} transform={`rotate(-90 ${S / 2} ${S / 2})`} />;
          })}
        </svg>
        {rings.map((ring, ri) => {
          const r = 150 + ri * 130;
          const list = typeof ring.items === 'number' ? Array.from({length: ring.items}, () => ({})) : ring.items;
          return list.map((it: any, k: number) => {
            const a = (k / list.length) * Math.PI * 2 + ri * 0.4 + (frame / 200) * (ri % 2 ? -1 : 1);
            const size = 84 - ri * 10;
            return (
              <div key={ri + '-' + k} style={{position: 'absolute', left: S / 2 + Math.cos(a) * r - size / 2, top: S / 2 + Math.sin(a) * r - size / 2, ...popStyle(frame, fps, ri * 5 + k)}}>
                <Avatar theme={theme} size={size} src={it.src} label={it.label} />
              </div>
            );
          });
        })}
        <div style={{position: 'absolute', left: S / 2 - 90, top: S / 2 - 90, ...popStyle(frame, fps)}}>
          <div style={{width: 180, height: 180, borderRadius: 90, background: COLORS.red, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 36, textAlign: 'center', boxShadow: `0 0 0 14px ${COLORS.redSoft}`}}>
            {props.centerIcon ? <Icon name={props.centerIcon} size={80} color="#fff" /> : props.center ?? 'YOU'}
          </div>
        </div>
      </div>
    </Stage>
  );
};

/** 6 — Graphs & numbers: a line draws upward, a big number counts.
 * props: {values?: number[], number?: number, prefix?, suffix?, label?} */
export const GraphScene: React.FC<SceneProps> = ({theme, props, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const values: number[] = props.values ?? [2, 3, 2.6, 4, 5.2, 4.8, 7, 9.5];
  const W = 820;
  const H = 440;
  const max = Math.max(...values);
  const pts = values.map((v, i) => [30 + (i / (values.length - 1)) * (W - 60), H - 30 - (v / max) * (H - 80)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const len = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  const drawLen = Math.max(18, duration * 0.55);
  const p = progress(frame, 6, drawLen);
  const target = props.number ?? 270000;
  const n = Math.round(target * p);
  const fmt = n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n.toLocaleString('en-US');
  const last = pts[Math.min(pts.length - 1, Math.floor(p * (pts.length - 1)))];
  return (
    <Stage style={{flexDirection: 'column', gap: 30}}>
      <div style={{fontFamily: FONT, textAlign: 'center', ...popStyle(frame, fps)}}>
        <div style={{fontSize: 130, fontWeight: 850, color: COLORS.red, letterSpacing: '-0.03em', lineHeight: 1}}>{props.prefix ?? ''}{fmt}{props.suffix ?? ''}</div>
        {props.label ? <div style={{fontSize: 38, color: c.muted, marginTop: 8, fontWeight: 600}}>{props.label}</div> : null}
      </div>
      <div style={popStyle(frame, fps, 4)}>
        <Card theme={theme} w={W} h={H}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke={c.stroke} strokeWidth={1.5} strokeDasharray="6 8" />)}
            <path d={d} fill="none" stroke={COLORS.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
            <circle cx={last[0]} cy={last[1]} r={12} fill={COLORS.red} stroke="#fff" strokeWidth={4} />
          </svg>
        </Card>
      </div>
    </Stage>
  );
};

/** 16 — Artistic illustration metaphor. props: {src? (image), preset?: 'bullseye'|'road'|'stairs', label?} */
export const IllustrationScene: React.FC<SceneProps> = ({theme, props, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const preset = props.preset ?? 'bullseye';
  let art: React.ReactNode;
  if (props.src) {
    art = <Img src={staticFile(props.src)} style={{width: 760, height: 760, objectFit: 'contain'}} />;
  } else if (preset === 'bullseye') {
    const t = progress(frame, 12, 8);
    art = (
      <svg width={760} height={760} viewBox="0 0 760 760">
        {[300, 225, 150, 75].map((r, i) => <circle key={r} cx={380} cy={380} r={r} fill={i % 2 ? c.surface : i === 3 ? COLORS.red : c.surface2} stroke={c.stroke} strokeWidth={2} />)}
        <g transform={`translate(${interpolate(t, [0, 1], [420, 0])} ${interpolate(t, [0, 1], [-420, 0])})`}>
          <line x1={380} y1={380} x2={640} y2={120} stroke={c.text} strokeWidth={10} strokeLinecap="round" />
          <path d="M640 120 l-10 50 l40 -40 z M640 120 l-50 10 l40 -40 z" fill={COLORS.red} />
        </g>
      </svg>
    );
  } else if (preset === 'stairs') {
    art = (
      <svg width={760} height={700} viewBox="0 0 760 700">
        {Array.from({length: 5}, (_, i) => {
          const s = popStyle(frame, fps, i * 4);
          return <rect key={i} x={60 + i * 130} y={560 - i * 110} width={130} height={110 + i * 110} rx={20} fill={i === 4 ? COLORS.red : c.surface} stroke={c.stroke} strokeWidth={2} style={{opacity: s.opacity}} />;
        })}
      </svg>
    );
  } else {
    // road: perspective road that draws toward the horizon
    const len = 900;
    art = (
      <svg width={760} height={760} viewBox="0 0 760 760">
        <path d="M200 760 L360 260 L400 260 L560 760 Z" fill={c.surface2} stroke={c.stroke} strokeWidth={2} />
        <path d="M380 760 L380 260" stroke={COLORS.red} strokeWidth={10} strokeDasharray="40 30" strokeDashoffset={-frame * 3} />
        <circle cx={380} cy={220} r={34} fill={COLORS.red} style={{opacity: progress(frame, 6, 10)}} />
        <path d="M0 260 H760" stroke={c.stroke} strokeWidth={2} strokeDasharray={len} strokeDashoffset={drawOffset(frame, 0, Math.max(10, duration / 3), len)} />
      </svg>
    );
  }
  return (
    <Stage style={{flexDirection: 'column'}}>
      <div style={popStyle(frame, fps)}>{art}</div>
      {props.label ? <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 700, color: c.text, marginTop: -20}}>{props.label}</div> : null}
    </Stage>
  );
};
