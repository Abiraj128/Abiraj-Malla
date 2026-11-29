// Shape theory (fundamental #5): circles = people, rounded squares = everything,
// pills = emphasis. Radius 20, thin stroke, clean and modern.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLORS, FONT, RADIUS, STROKE, palette, ThemeName} from '../theme';

type Div = React.CSSProperties;

export const Card: React.FC<{
  theme: ThemeName;
  w?: number | string;
  h?: number | string;
  accent?: boolean;
  style?: Div;
  children?: React.ReactNode;
}> = ({theme, w, h, accent, style, children}) => {
  const c = palette(theme);
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: RADIUS,
        background: c.surface,
        border: `${STROKE}px solid ${accent ? COLORS.red : c.stroke}`,
        boxShadow: accent
          ? `0 0 0 6px ${COLORS.redSoft}, 0 18px 50px rgba(0,0,0,0.25)`
          : '0 18px 50px rgba(0,0,0,0.22)',
        fontFamily: FONT,
        color: c.text,
        overflow: 'hidden',
        position: 'relative',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Pill: React.FC<{
  theme: ThemeName;
  accent?: boolean;
  size?: number;
  style?: Div;
  children?: React.ReactNode;
}> = ({theme, accent, size = 40, style, children}) => {
  const c = palette(theme);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        whiteSpace: 'nowrap',
        padding: `${size * 0.35}px ${size * 0.8}px`,
        borderRadius: 999,
        fontFamily: FONT,
        fontWeight: 650,
        fontSize: size,
        background: accent ? COLORS.red : c.surface,
        color: accent ? '#fff' : c.text,
        border: `${STROKE}px solid ${accent ? COLORS.red : c.stroke}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Circle avatar. `src` = image in public/, otherwise initials. */
export const Avatar: React.FC<{
  theme: ThemeName;
  size?: number;
  src?: string;
  label?: string;
  accent?: boolean;
  style?: Div;
}> = ({theme, size = 120, src, label, accent, style}) => {
  const c = palette(theme);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        border: `${accent ? 4 : STROKE}px solid ${accent ? COLORS.red : c.stroke}`,
        background: c.surface2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: size * 0.36,
        color: c.muted,
        flexShrink: 0,
        ...style,
      }}
    >
      {src ? (
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        label ?? <UserGlyph color={c.muted} size={size * 0.6} />
      )}
    </div>
  );
};

export const UserGlyph: React.FC<{color: string; size: number}> = ({color, size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="8" r="4.2" fill={color} />
    <path d="M3.5 21c0-4.6 3.8-7.2 8.5-7.2s8.5 2.6 8.5 7.2z" fill={color} />
  </svg>
);

/** Minimal line icons. Add more paths here when a plan needs them. */
const ICONS: Record<string, string> = {
  mail: 'M3 6h18v12H3z M3 6l9 7 9-7',
  money: 'M12 2v20 M17 6.5c0-1.9-2.2-3-5-3s-5 1.1-5 3.2c0 4.8 10 2.3 10 7.3 0 2-2.2 3.4-5 3.4s-5-1.2-5-3.3',
  play: 'M7 4l13 8-13 8z',
  check: 'M4 12.5l5 5L20 6.5',
  doc: 'M6 2h9l5 5v15H6z M15 2v5h5 M9 12h8 M9 16h8',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  heart: 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  cursor: 'M5 3l14 7-6 2-2 6z',
  edit: 'M4 20h4L19 9l-4-4L4 16z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10 M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  sparkle: 'M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z',
};

export const Icon: React.FC<{name: string; size?: number; color?: string; stroke?: number}> = ({
  name,
  size = 48,
  color = 'currentColor',
  stroke = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONS[name] ?? ICONS.sparkle} />
  </svg>
);

/** Icon inside a rounded square tile, the standard "node" of pipelines/selectors. */
export const IconTile: React.FC<{
  theme: ThemeName;
  icon?: string;
  label?: string;
  size?: number;
  accent?: boolean;
  style?: Div;
}> = ({theme, icon, label, size = 150, accent, style}) => {
  const c = palette(theme);
  return (
    <Card theme={theme} w={size} h={size} accent={accent} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, ...style}}>
      {icon ? <Icon name={icon} size={size * 0.42} color={accent ? COLORS.red : c.text} /> : null}
      {label ? <div style={{fontSize: size * 0.15, fontWeight: 600, color: c.muted}}>{label}</div> : null}
    </Card>
  );
};
