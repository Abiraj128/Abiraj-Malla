// Scene types 4, 9, 10, 14, 15 — "show the structure of an idea".
import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {COLORS, FONT, RADIUS, palette} from '../theme';
import {popStyle, slideUpStyle, progress, stagger, drawOffset, sec} from '../anim';
import {Avatar, Card, Icon, IconTile, Pill} from '../components/Primitives';
import {SceneProps, Stage} from './Stage';

/** 4a — Listicle: rounded rows that pop in one by one. props: {items: string[], active?: number, numbered?: boolean} */
export const ListicleScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const items: string[] = props.items ?? ['Traffic', 'Funnels', 'Offers'];
  return (
    <Stage style={{flexDirection: 'column', gap: 26}}>
      {items.map((it, i) => {
        const active = props.active === i;
        return (
          <div key={i} style={slideUpStyle(frame, fps, stagger(i, 6, 0), 60)}>
            <Card theme={theme} w={820} h={130} accent={active} style={{display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px'}}>
              {props.numbered !== false ? (
                <div style={{width: 70, height: 70, borderRadius: 35, background: active ? COLORS.red : c.surface2, color: active ? '#fff' : c.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800}}>{i + 1}</div>
              ) : null}
              <div style={{fontSize: 46, fontWeight: 650}}>{it}</div>
            </Card>
          </div>
        );
      })}
    </Stage>
  );
};

/** 4b — Funnel chapters: stacked segments. props: {labels: string[], active?: number,
 * isolate?: number, isolateAt?: seconds} — isolate fades the others and lifts one segment up. */
export const FunnelScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const labels: string[] = props.labels ?? ['Traffic', 'Funnels', 'Offers'];
  const n = labels.length;
  const iso = typeof props.isolate === 'number' ? props.isolate : -1;
  const isoP = iso >= 0 ? progress(frame, sec(props.isolateAt ?? 1, fps), 12) : 0;
  const segH = 170;
  const gap = 18;
  return (
    <Stage>
      <div style={{position: 'relative', width: 900, height: n * (segH + gap)}}>
        {labels.map((l, i) => {
          const topW = 860 - i * 170;
          const botW = topW - 170;
          const active = props.active === i || iso === i;
          const y = i * (segH + gap);
          const lift = iso === i ? -y * isoP : 0;
          const op = iso >= 0 && iso !== i ? 1 - isoP : 1;
          const path = `M ${(900 - topW) / 2} 0 L ${(900 + topW) / 2} 0 L ${(900 + botW) / 2} ${segH} L ${(900 - botW) / 2} ${segH} Z`;
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: y + lift, width: 900, height: segH, opacity: op}}>
              <div style={{position: 'absolute', inset: 0, ...slideUpStyle(frame, fps, stagger(i, 6, 0), 50)}}>
              <svg width={900} height={segH} style={{position: 'absolute', inset: 0}}>
                <path d={path} fill={active ? COLORS.red : c.surface} stroke={active ? COLORS.red : c.stroke} strokeWidth={2} strokeLinejoin="round" />
              </svg>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 50, fontWeight: 750, color: active ? '#fff' : c.text}}>{l}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

type PNode = {icon?: string; label?: string; kind?: 'tile' | 'user' | 'button' | 'video'; src?: string; accent?: boolean; x?: number; y?: number};

/** 9 — Element pipeline / automation (also the 2-node "exchange").
 * props: {nodes: PNode[], direction?: 'vertical'|'horizontal', packets?: [{edge: number, icon?, label?, reverse?}] }
 * Nodes pop in one after another, each connecting line draws after its node. */
export const PipelineScene: React.FC<SceneProps> = ({theme, props, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const nodes: PNode[] = props.nodes ?? [{icon: 'play', label: 'Video'}, {kind: 'button', label: 'Click'}, {icon: 'mail', label: 'Email'}, {icon: 'money', label: 'Sale', accent: true}];
  const vertical = (props.direction ?? (nodes.length > 2 ? 'vertical' : 'horizontal')) === 'vertical';
  const W = 900;
  const H = 800;
  const pos = nodes.map((nd, i) => {
    if (nd.x !== undefined && nd.y !== undefined) return {x: nd.x, y: nd.y};
    const t = nodes.length === 1 ? 0.5 : i / (nodes.length - 1);
    // gentle zig-zag for vertical pipelines, like an automation canvas
    return vertical ? {x: W / 2 + (i % 2 === 0 ? -150 : 150) * (nodes.length > 2 ? 1 : 0), y: 90 + t * (H - 180)} : {x: 140 + t * (W - 280), y: H / 2};
  });
  const step = Math.max(8, Math.floor((duration * 0.6) / Math.max(1, nodes.length)));
  const renderNode = (nd: PNode, i: number) => {
    if (nd.kind === 'user') return <Avatar theme={theme} size={150} src={nd.src} accent={nd.accent} />;
    if (nd.kind === 'button') return <Pill theme={theme} accent={nd.accent ?? true} size={42}>{nd.label ?? 'Click'}</Pill>;
    if (nd.kind === 'video') return <Card theme={theme} w={170} h={240} accent={nd.accent} style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon name="play" size={70} color={COLORS.red} /></Card>;
    return <IconTile theme={theme} icon={nd.icon} label={nd.label} accent={nd.accent} />;
  };
  return (
    <Stage>
      <div style={{position: 'relative', width: W, height: H}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {pos.slice(1).map((p, i) => {
            const a = pos[i];
            // cornered (elbow) connector
            const d = vertical ? `M ${a.x} ${a.y} L ${a.x} ${(a.y + p.y) / 2} L ${p.x} ${(a.y + p.y) / 2} L ${p.x} ${p.y}` : `M ${a.x} ${a.y} L ${p.x} ${p.y}`;
            const len = Math.abs(p.x - a.x) + Math.abs(p.y - a.y);
            return <path key={i} d={d} fill="none" stroke={c.stroke} strokeWidth={3} strokeDasharray={len} strokeDashoffset={drawOffset(frame, i * step + 6, step, len)} />;
          })}
        </svg>
        {(props.packets ?? []).map((pk: any, k: number) => {
          const a = pos[pk.edge] ?? pos[0];
          const b = pos[pk.edge + 1] ?? pos[pos.length - 1];
          const start = (pk.edge + 1) * step + 6 + (pk.delay ?? 0) * fps;
          let t = progress(frame, start, 16);
          if (pk.reverse) t = 1 - t;
          const vis = frame >= start ? 1 : 0;
          return (
            <div key={'pk' + k} style={{position: 'absolute', left: a.x + (b.x - a.x) * t - 45, top: a.y + (b.y - a.y) * t - 45 - (pk.offsetY ?? 0), opacity: vis, width: 90, height: 90, borderRadius: 45, background: COLORS.red, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 8px ${COLORS.redSoft}`}}>
              {pk.icon ? <Icon name={pk.icon} size={44} color="#fff" /> : <span style={{color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 26}}>{pk.label}</span>}
            </div>
          );
        })}
        {nodes.map((nd, i) => (
          <div key={i} style={{position: 'absolute', left: pos[i].x, top: pos[i].y, transform: 'translate(-50%,-50%)'}}>
            <div style={popStyle(frame, fps, i * step)}>{renderNode(nd, i)}</div>
            {nd.kind !== 'button' && nd.kind !== 'tile' && nd.label && nd.kind ? (
              <div style={{textAlign: 'center', marginTop: 10, fontFamily: FONT, fontSize: 30, color: c.muted, fontWeight: 600}}>{nd.label}</div>
            ) : null}
          </div>
        ))}
      </div>
    </Stage>
  );
};

/** 10 — UI elements & selectors: options, one gets selected with a red glow.
 * props: {options: [{label, icon?}], select: number, selectAt?: seconds} */
export const SelectorScene: React.FC<SceneProps> = ({theme, props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const options: any[] = props.options ?? [{label: 'Option A', icon: 'bolt'}, {label: 'Option B', icon: 'heart'}, {label: 'Option C', icon: 'star'}];
  const selAt = sec(props.selectAt ?? 0.8, fps);
  const sel = frame >= selAt ? props.select ?? 0 : -1;
  const cursorP = progress(frame, selAt - 10, 10);
  return (
    <Stage style={{flexDirection: 'column', gap: 24}}>
      {options.map((o, i) => (
        <div key={i} style={{...popStyle(frame, fps, stagger(i, 4, 0)), position: 'relative'}}>
          <Card theme={theme} w={760} h={140} accent={sel === i} style={{display: 'flex', alignItems: 'center', gap: 28, padding: '0 40px', transform: sel === i ? 'scale(1.05)' : undefined}}>
            <div style={{width: 56, height: 56, borderRadius: 28, border: `3px solid ${sel === i ? COLORS.red : c.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {sel === i ? <Icon name="check" size={34} color={COLORS.red} stroke={3} /> : null}
            </div>
            {o.icon ? <Icon name={o.icon} size={50} color={c.text} /> : null}
            <div style={{fontSize: 44, fontWeight: 650}}>{o.label}</div>
          </Card>
        </div>
      ))}
      <div style={{position: 'absolute', right: 120, top: interpolate(cursorP, [0, 1], [760, 120 + (props.select ?? 0) * 164]), opacity: cursorP > 0 ? 1 : 0}}>
        <Icon name="cursor" size={70} color={c.text} stroke={2.5} />
      </div>
    </Stage>
  );
};

/** 14 — Line road map: dots joined by a line, filled as we progress.
 * props: {steps: string[], reached?: number} */
export const RoadmapScene: React.FC<SceneProps> = ({theme, props, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const steps: string[] = props.steps ?? ['Idea', 'Script', 'Film', 'Edit', 'Post'];
  const reached = props.reached ?? steps.length - 1;
  const H = 600;
  const gapY = H / Math.max(1, steps.length - 1);
  const fillP = progress(frame, 6, Math.max(20, duration * 0.6));
  const fillTo = (reached / Math.max(1, steps.length - 1)) * fillP;
  return (
    <Stage>
      <div style={{position: 'relative', width: 760, height: H}}>
        <div style={{position: 'absolute', left: 58, top: 0, width: 6, height: H, borderRadius: 3, background: c.stroke}} />
        <div style={{position: 'absolute', left: 58, top: 0, width: 6, height: H * fillTo, borderRadius: 3, background: COLORS.red}} />
        {steps.map((s, i) => {
          const on = i / Math.max(1, steps.length - 1) <= fillTo + 0.001;
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: i * gapY - 60, display: 'flex', alignItems: 'center', gap: 40, ...popStyle(frame, fps, stagger(i, 4, 0))}}>
              <div style={{width: 122, height: 122, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: 54, height: 54, borderRadius: 27, background: on ? COLORS.red : c.surface, border: `3px solid ${on ? COLORS.red : c.stroke}`, boxShadow: on ? `0 0 0 10px ${COLORS.redSoft}` : 'none'}} />
              </div>
              <Card theme={theme} style={{padding: '22px 36px', fontSize: 42, fontWeight: 650}}>{s}</Card>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

/** 15 — Calendar: month grid where days fill in. props: {month?, days?: number, mark?: number[] | 'all', unit?: 'days'|'months'} */
export const CalendarScene: React.FC<SceneProps> = ({theme, props, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);
  const months = props.unit === 'months';
  const total = months ? 12 : props.days ?? 30;
  const cols = months ? 4 : 7;
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mark: number[] = props.mark === 'all' || props.mark === undefined ? Array.from({length: total}, (_, i) => i) : props.mark;
  const fillCount = Math.floor(progress(frame, 10, Math.max(20, duration * 0.6)) * mark.length);
  const marked = new Set(mark.slice(0, fillCount));
  const cell = months ? 170 : 104;
  return (
    <Stage>
      <div style={slideUpStyle(frame, fps)}>
        <Card theme={theme} style={{padding: 36}}>
          <div style={{fontSize: 44, fontWeight: 800, marginBottom: 24}}>{props.month ?? (months ? 'This year' : 'This month')}</div>
          <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap: 12}}>
            {Array.from({length: total}, (_, i) => (
              <div key={i} style={{height: months ? 110 : cell, borderRadius: RADIUS * 0.6, background: marked.has(i) ? COLORS.red : c.surface2, color: marked.has(i) ? '#fff' : c.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: months ? 36 : 32, fontWeight: 700, transform: marked.has(i) ? 'scale(1.04)' : 'none'}}>
                {months ? names[i] : i + 1}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Stage>
  );
};
