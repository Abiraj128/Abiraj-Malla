import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {LAYOUT, palette, ThemeName} from '../theme';

interface SpeakerProps {
  src?: string;
  matted?: boolean;
  focusX?: number;
  /** seconds into the raw video where this scene starts */
  startFrom: number;
  fps: number;
  mode: 'lower' | 'full';
  theme: ThemeName;
  zoom?: number;
}

/** Grey silhouette used when no raw video is provided (previews / demos). */
const Placeholder: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 400 400" style={{width: '100%', height: '100%'}} preserveAspectRatio="xMidYMax meet">
    <circle cx="200" cy="150" r="78" fill={color} />
    <path d="M40 400 C40 280 110 240 200 240 C290 240 360 280 360 400 Z" fill={color} />
  </svg>
);

/**
 * The speaker layer.
 * - mode "lower": speaker cut out at the bottom of an animation scene (fundamental #1).
 *   If the source is matted (alpha), it is placed as-is. Otherwise a soft top-fade mask
 *   blends the frame into the background so it reads as "masked out".
 * - mode "full": a-roll, speaker fills the frame (9:16 crop of a 16:9 source).
 */
export const Speaker: React.FC<SpeakerProps> = ({
  src,
  matted,
  focusX = 0.5,
  startFrom,
  fps,
  mode,
  theme,
  zoom = 1.0,
}) => {
  const c = palette(theme);
  const media = src ? (
    <OffthreadVideo
      src={staticFile(src)}
      startFrom={Math.round(startFrom * fps)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: `${focusX * 100}% 30%`,
        transform: `scale(${zoom})`,
        transformOrigin: `${focusX * 100}% 35%`,
      }}
    />
  ) : (
    <Placeholder color={theme === 'dark' ? '#3a3a3a' : '#cfccc4'} />
  );

  if (mode === 'full') {
    return <AbsoluteFill style={{backgroundColor: c.bg}}>{media}</AbsoluteFill>;
  }

  const fadeMask = 'linear-gradient(to bottom, transparent 0%, black 28%, black 100%)';
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: LAYOUT.speakerTop,
        height: LAYOUT.speakerHeight,
        overflow: 'hidden',
        ...(matted
          ? {}
          : {WebkitMaskImage: fadeMask, maskImage: fadeMask}),
      }}
    >
      {media}
      {!matted && src ? (
        // side vignette so the rectangular edge disappears into the background
        <AbsoluteFill
          style={{
            background: `linear-gradient(90deg, ${c.bg} 0%, transparent 22%, transparent 78%, ${c.bg} 100%)`,
          }}
        />
      ) : null}
    </div>
  );
};
