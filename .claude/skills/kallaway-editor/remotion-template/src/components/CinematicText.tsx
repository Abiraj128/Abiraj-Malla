import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {FONT, LAYOUT, TYPE, COLORS, palette, ThemeName} from '../theme';
import {pop, progress} from '../anim';
import type {CinematicTextSpec} from '../types';

/**
 * Fundamental #2: cinematic text in the upper third.
 * Words pop in one by one, the emphasis phrase lands last with a red underline
 * that draws left -> right.
 */
export const CinematicText: React.FC<{
  spec: CinematicTextSpec;
  theme: ThemeName;
  top?: number;
  /** frames between words */
  wordStep?: number;
}> = ({spec, theme, top = LAYOUT.textTop, wordStep = 3}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = palette(theme);

  let wordIndex = 0;
  const renderWords = (line: string, size: number, color: string, weight: number) =>
    line.split(' ').map((w, i) => {
      const d = wordIndex++ * wordStep;
      const p = pop(frame, fps, d);
      return (
        <span
          key={i + w}
          style={{
            display: 'inline-block',
            marginRight: '0.28em',
            opacity: interpolate(p, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
            transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
            filter: `blur(${interpolate(p, [0, 1], [6, 0])}px)`,
            fontSize: size,
            color,
            fontWeight: weight,
          }}
        >
          {w}
        </span>
      );
    });

  const lead = spec.lines.map((l, i) => (
    <div key={i} style={{lineHeight: 1.12}}>
      {renderWords(l, TYPE.cinematic, c.text, 600)}
    </div>
  ));
  const emphStart = wordIndex * wordStep; // computed after lead words
  const emph = spec.emphasis ? (
    <div style={{position: 'relative', display: 'inline-block', marginTop: 10}}>
      {renderWords(spec.emphasis, TYPE.cinematicEmphasis, c.text, 800)}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: -6,
          height: 9,
          borderRadius: 9,
          background: COLORS.red,
          width: `${progress(frame, emphStart + spec.emphasis.split(' ').length * wordStep + 2, 10) * 96}%`,
        }}
      />
    </div>
  ) : null;

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: LAYOUT.sidePad,
        right: LAYOUT.sidePad,
        height: LAYOUT.textHeight,
        fontFamily: FONT,
        letterSpacing: '-0.02em',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {lead}
      {emph}
    </div>
  );
};
