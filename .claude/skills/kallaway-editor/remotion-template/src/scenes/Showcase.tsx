// Scene types 1, 2, 3, 5, 7, 8, 17 — "show the viewer a thing".
import React from 'react';
import {Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {COLORS, FONT, RADIUS, palette} from '../theme';
import {popStyle, slideUpStyle, progress, glitchX, stagger} from '../anim';
import {Avatar, Card, Icon, Pill} from '../components/Primitives';
import {SceneProps, Stage} from './Stage';

const Media: React.FC<{src?: string; style?: React.CSSProperties}> = ({src, style}) => {
  if (!src) return <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#3b3b3b,#1e1e1e)', ...style}} />;
  const isVideo = /\.(mp4|webm|mov)$/i.test(src);
  const s = {width: '100%', height: '100%', objectFit: 'cover' as const, ...style};
  return isVideo ? <OffthreadVideo src={staticFile(src)} muted style={s} /> : <Img src={staticFile(src)} style={s} />;
};

/** 1 — One object showcase: a real object / document with rounded corners. props: {src, w, h, caption} */
export const ObjectScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const drift = interpolate(frame, [0, 90], [1, 1.04]);
  return (
    <Stage>
      <div style={{...popStyle(frame, fps), transform: `${popStyle(frame, fps).transform} scale(${drift}) rotate(-2deg)`}}>
        <Card theme={theme} w={props.w ?? 680} h={props.h ?? 680}>
          <Media src={props.src} />
        </Card>
        {props.caption ? (
          <div style={{textAlign: 'center', marginTop: 24, ...popStyle(frame, fps, 10)}}>
            <Pill theme={theme} accent size={34}>{props.caption}</Pill>
          </div>
        ) : null}
      </div>
    </Stage>
  );
};

/** 2 — iPhone / video showcase. props: {src} (video or image of a reel) */
export const PhoneScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  return (
    <Stage>
      <div
        style={{
          ...slideUpStyle(frame, fps, 0, 300),
          width: 420,
          height: 820,
          borderRadius: 64,
          padding: 14,
          background: theme === 'dark' ? '#0b0b0b' : '#1b1b1b',
          border: `2px solid ${c.stroke}`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
          position: 'relative',
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: 52, overflow: 'hidden'}}>
          <Media src={props.src} />
        </div>
        <div style={{position: 'absolute', top: 30, left: '50%', marginLeft: -60, width: 120, height: 34, borderRadius: 20, background: '#000'}} />
      </div>
    </Stage>
  );
};

/** 3 — Multiple videos / circular previews: avatars orbit a center object.
 * props: {center?: src, centerLabel?, items: [{src?, label?}] , count?} */
export const OrbitScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items: any[] = props.items ?? Array.from({length: props.count ?? 8}, () => ({}));
  const R = 320;
  const rot = frame * 0.6;
  return (
    <Stage>
      <div style={{position: 'relative', width: 800, height: 800}}>
        <svg width={800} height={800} style={{position: 'absolute', inset: 0}}>
          <circle cx={400} cy={400} r={R} fill="none" stroke={palette(theme).stroke} strokeWidth={2} strokeDasharray="6 10" />
        </svg>
        {items.map((it, i) => {
          const a = ((i / items.length) * 360 + rot) * (Math.PI / 180);
          return (
            <div key={i} style={{position: 'absolute', left: 400 + R * Math.cos(a) - 65, top: 400 + R * Math.sin(a) - 65, ...popStyle(frame, fps, stagger(i, 2))}}>
              <Avatar theme={theme} size={130} src={it.src} label={it.label} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 250, top: 250, ...popStyle(frame, fps)}}>
          <Card theme={theme} w={300} h={300} accent style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {props.center ? <Media src={props.center} /> : <div style={{fontSize: 48, fontWeight: 800}}>{props.centerLabel ?? 'REELS'}</div>}
          </Card>
        </div>
      </div>
    </Stage>
  );
};

/** 5 — Script animation: big script box, lines type in, key words colored.
 * props: {title?, lines: string[], highlight?: string[]} */
export const ScriptScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const lines: string[] = props.lines ?? ['Hook: grab attention', 'Story: build tension', 'Payoff: deliver value'];
  const hl: string[] = (props.highlight ?? []).map((s: string) => s.toLowerCase());
  return (
    <Stage>
      <div style={{...slideUpStyle(frame, fps), transform: `${slideUpStyle(frame, fps).transform} translateX(${glitchX(frame, 2)}px)`}}>
        <Card theme={theme} w={860} style={{padding: 44}}>
          <div style={{display: 'flex', gap: 12, marginBottom: 28}}>
            {[0, 1, 2].map((i) => <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: c.stroke}} />)}
            <div style={{marginLeft: 16, fontSize: 28, color: c.muted, fontWeight: 600}}>{props.title ?? 'script.txt'}</div>
          </div>
          {lines.map((l, i) => {
            const start = 8 + i * 10;
            const chars = Math.floor(progress(frame, start, 12) * l.length);
            const shown = l.slice(0, chars);
            return (
              <div key={i} style={{fontSize: 42, lineHeight: 1.5, fontWeight: 500, minHeight: 63}}>
                {shown.split(' ').map((w, j) => (
                  <span key={j} style={{color: hl.includes(w.toLowerCase().replace(/[^a-z0-9]/g, '')) ? COLORS.red : c.text, fontWeight: hl.includes(w.toLowerCase().replace(/[^a-z0-9]/g, '')) ? 800 : 500}}>
                    {w}{' '}
                  </span>
                ))}
              </div>
            );
          })}
        </Card>
      </div>
    </Stage>
  );
};

/** 7 — Personal brand profile card (Instagram-style UI).
 * props: {name, handle, avatar?, posts, followers, following, bio?} */
export const ProfileScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const target = Number(String(props.followers ?? 270000).replace(/[^0-9.]/g, ''));
  const count = Math.round(progress(frame, 8, 24) * target);
  const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n));
  return (
    <Stage>
      <div style={popStyle(frame, fps)}>
        <Card theme={theme} w={860} style={{padding: 44}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
            <Avatar theme={theme} size={180} src={props.avatar} accent />
            <div style={{display: 'flex', gap: 46, textAlign: 'center'}}>
              {[
                [props.posts ?? 412, 'posts'],
                [fmt(count), 'followers'],
                [props.following ?? 180, 'following'],
              ].map(([v, l], i) => (
                <div key={i}>
                  <div style={{fontSize: 52, fontWeight: 800, color: i === 1 ? COLORS.red : c.text}}>{v}</div>
                  <div style={{fontSize: 28, color: c.muted}}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{marginTop: 26, fontSize: 38, fontWeight: 750}}>{props.name ?? 'Your Name'}</div>
          <div style={{fontSize: 30, color: c.muted}}>@{props.handle ?? 'yourhandle'}</div>
          {props.bio ? <div style={{fontSize: 30, marginTop: 12}}>{props.bio}</div> : null}
          <div style={{display: 'flex', gap: 16, marginTop: 28}}>
            <div style={{flex: 1, textAlign: 'center', padding: 18, borderRadius: RADIUS, background: COLORS.red, color: '#fff', fontWeight: 700, fontSize: 30}}>Follow</div>
            <div style={{flex: 1, textAlign: 'center', padding: 18, borderRadius: RADIUS, background: c.surface2, fontWeight: 700, fontSize: 30}}>Message</div>
          </div>
        </Card>
      </div>
    </Stage>
  );
};

/** 8 — Claude / AI prompt box. props: {prompt, model?, response?} */
export const PromptScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const prompt: string = props.prompt ?? 'Write me a hook for a video about offers';
  const typed = prompt.slice(0, Math.floor(progress(frame, 6, Math.max(14, prompt.length * 0.6)) * prompt.length));
  const caret = Math.floor(frame / 8) % 2 === 0;
  return (
    <Stage>
      <div style={slideUpStyle(frame, fps)}>
        <Card theme={theme} w={880} style={{padding: 36}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24, color: c.muted, fontSize: 28, fontWeight: 600}}>
            <span style={{color: '#D97757'}}><Icon name="sparkle" size={34} color="#D97757" /></span>
            {props.model ?? 'Claude'}
          </div>
          <div style={{fontSize: 40, lineHeight: 1.4, minHeight: 170, fontFamily: FONT}}>
            {typed}
            <span style={{opacity: caret ? 1 : 0, color: COLORS.red}}>|</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'flex-end'}}>
            <div style={{...popStyle(frame, fps, 30), width: 76, height: 76, borderRadius: RADIUS, background: COLORS.red, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="cursor" size={36} color="#fff" />
            </div>
          </div>
        </Card>
        {props.response ? (
          <div style={{marginTop: 24, ...slideUpStyle(frame, fps, 38)}}>
            <Card theme={theme} w={880} style={{padding: 32, fontSize: 34, color: c.muted}}>{props.response}</Card>
          </div>
        ) : null}
      </div>
    </Stage>
  );
};

/** 17 — CTA end card: "Comment WORD" + preview of the lead magnet.
 * props: {word, src?, label?} */
export const CtaScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  return (
    <Stage style={{flexDirection: 'column', gap: 40}}>
      <div style={{...slideUpStyle(frame, fps), transform: `${slideUpStyle(frame, fps).transform} rotate(-3deg)`}}>
        <Card theme={theme} w={620} h={420}>
          {props.src ? <Img src={staticFile(props.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : (
            <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
              <Icon name="doc" size={110} color={COLORS.red} />
              <div style={{fontSize: 40, fontWeight: 700}}>{props.label ?? 'Free Guide'}</div>
            </div>
          )}
        </Card>
      </div>
      <div style={{...popStyle(frame, fps, 10), transform: `${popStyle(frame, fps, 10).transform} scale(${pulse})`}}>
        <Pill theme={theme} accent size={54}>Comment “{props.word ?? 'GUIDE'}”</Pill>
      </div>
    </Stage>
  );
};
