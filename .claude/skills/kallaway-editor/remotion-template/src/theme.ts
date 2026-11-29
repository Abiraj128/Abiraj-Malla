// Design tokens for the Kallaway-style edit.
// Every scene reads from here. Change a value here, never inside a scene.

export type ThemeName = 'dark' | 'light';

export const CANVAS = {width: 1080, height: 1920, fps: 30};

// Layout: three horizontal zones (fundamental #1).
export const LAYOUT = {
  textTop: 150, // cinematic text block starts here
  textHeight: 420, // upper third
  stageTop: 560, // center animation zone
  stageHeight: 820,
  speakerTop: 1260, // masked speaker sits in the lower part
  speakerHeight: 660,
  sidePad: 80,
};

export const RADIUS = 20; // fundamental #5: every rounded corner is 20px
export const STROKE = 2; // thin strokes only

export const COLORS = {
  red: '#E5322D', // the single accent, used on ONE focus object per scene
  redSoft: 'rgba(229,50,45,0.18)',
  dark: {
    bg: '#161616',
    dot: 'rgba(255,255,255,0.07)',
    surface: '#232323',
    surface2: '#2C2C2C',
    stroke: 'rgba(255,255,255,0.16)',
    text: '#F2F0EB',
    muted: 'rgba(242,240,235,0.55)',
  },
  light: {
    bg: '#F4F2ED',
    dot: 'rgba(0,0,0,0.06)',
    surface: '#FFFFFF',
    surface2: '#ECEAE4',
    stroke: 'rgba(0,0,0,0.14)',
    text: '#1A1A1A',
    muted: 'rgba(26,26,26,0.5)',
  },
};

export const palette = (t: ThemeName) => COLORS[t];

// Fundamental #2: one simple sans font.
export const FONT =
  '"Inter", "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif';

export const TYPE = {
  cinematic: 74, // top text
  cinematicEmphasis: 82,
  label: 40,
  small: 30,
};
