import React from 'react';
import {AbsoluteFill} from 'remotion';
import {palette, ThemeName} from '../theme';

/**
 * Fundamental #4: two backgrounds only.
 * dark  = dark gray + dotted texture + vignette
 * light = off-white + halftone dots + grid that fades out toward the middle
 */
export const Background: React.FC<{theme: ThemeName}> = ({theme}) => {
  const c = palette(theme);
  if (theme === 'dark') {
    return (
      <AbsoluteFill style={{backgroundColor: c.bg}}>
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${c.dot} 2px, transparent 2.5px)`,
            backgroundSize: '28px 28px',
          }}
        />
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)',
          }}
        />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{backgroundColor: c.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${c.dot} 1.6px, transparent 2px)`,
          backgroundSize: '14px 14px',
          opacity: 0.6,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,0,0,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,0.07) 2px, transparent 2px)',
          backgroundSize: '120px 120px',
          WebkitMaskImage:
            'radial-gradient(ellipse at 50% 50%, transparent 25%, black 75%)',
          maskImage: 'radial-gradient(ellipse at 50% 50%, transparent 25%, black 75%)',
        }}
      />
    </AbsoluteFill>
  );
};
