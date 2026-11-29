// Animation vocabulary. Scenes only use these helpers so motion stays consistent.
import {interpolate, spring, Easing} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Snappy pop: 0 -> 1 with a small overshoot. Used for most element entrances. */
export const pop = (frame: number, fps: number, delay = 0) =>
  spring({frame: frame - delay, fps, config: {damping: 13, stiffness: 190, mass: 0.6}});

/** Pop scale (0.6 -> 1 with overshoot) + opacity. Spread into style. */
export const popStyle = (frame: number, fps: number, delay = 0) => {
  const p = pop(frame, fps, delay);
  return {
    opacity: interpolate(p, [0, 0.4], [0, 1], clamp),
    transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
  };
};

/** Slide up into place (UI cards, documents). */
export const slideUpStyle = (frame: number, fps: number, delay = 0, distance = 120) => {
  const p = spring({frame: frame - delay, fps, config: {damping: 18, stiffness: 140}});
  return {
    opacity: interpolate(p, [0, 0.5], [0, 1], clamp),
    transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px)`,
  };
};

/** Linear-ish 0..1 progress between two frames with ease-out. */
export const progress = (frame: number, start: number, duration: number) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

/** Fade everything out near the end of a scene (in frames). */
export const fadeOut = (frame: number, total: number, len = 6) =>
  interpolate(frame, [total - len, total], [1, 0], clamp);

/** Quick digital glitch: x-offset jitter for a few frames after `start`. */
export const glitchX = (frame: number, start: number, len = 6) => {
  const f = frame - start;
  if (f < 0 || f > len) return 0;
  const seq = [14, -10, 8, -6, 3, -2, 0];
  return seq[Math.min(f, seq.length - 1)];
};

/** Stagger helper: delay for item i. */
export const stagger = (i: number, step = 4, base = 4) => base + i * step;

/** Line draw: returns strokeDashoffset for an SVG path of given length. */
export const drawOffset = (frame: number, start: number, duration: number, length: number) =>
  length * (1 - progress(frame, start, duration));

export const sec = (s: number, fps: number) => Math.round(s * fps);
