import type {ThemeName} from './theme';

export type SceneType =
  | 'aroll' // speaker + text only (the 28%)
  | 'object' // 1  one-object showcase
  | 'phone' // 2  iPhone / video showcase
  | 'orbit' // 3  multiple videos / circular previews
  | 'listicle' // 4a listicle
  | 'funnel' // 4b chapters funnel
  | 'script' // 5  script box
  | 'graph' // 6  graphs & numbers
  | 'profile' // 7  personal brand profile card
  | 'prompt' // 8  Claude / AI prompt box
  | 'pipeline' // 9  element pipeline / automation (also "exchange")
  | 'selector' // 10 UI elements & selectors
  | 'users' // 11 user illustrations / audience field
  | 'brain' // 12 brain animation
  | 'rings' // 13 circular lines
  | 'roadmap' // 14 line road map
  | 'calendar' // 15 calendar
  | 'illustration' // 16 artistic metaphor
  | 'cta'; // 17 CTA end card

export interface CinematicTextSpec {
  /** 1-2 short lead lines (total 6-7 words with emphasis). */
  lines: string[];
  /** The important phrase, shown last, larger, red underline. */
  emphasis?: string;
}

export interface SfxCue {
  /** seconds from the start of the whole edit */
  at: number;
  /** file in public/sfx, e.g. "whoosh.wav" */
  file: string;
  volume?: number;
}

export interface Scene {
  type: SceneType;
  /** seconds, absolute in the raw video timeline */
  from: number;
  to: number;
  theme?: ThemeName;
  text?: CinematicTextSpec;
  /** free-form per-scene props, see references/scene-types.md */
  props?: Record<string, any>;
  /** optional note copied from the planning doc */
  note?: string;
}

export interface EditPlan {
  title: string;
  fps?: number;
  /** raw talking-head video in public/, e.g. "raw.mp4". Omit for a placeholder. */
  speaker?: {
    src?: string;
    /** true if src already has an alpha channel (background removed) */
    matted?: boolean;
    /** horizontal crop focus for 16:9 sources, 0 (left) .. 1 (right) */
    focusX?: number;
    /** zoom on the speaker in a-roll scenes */
    arollZoom?: number;
  };
  /** captions under the speaker in a-roll: off by default (text lives in top third) */
  scenes: Scene[];
  sfx?: SfxCue[];
  /** add the default SFX per scene automatically (whoosh on cut, pop on elements) */
  autoSfx?: boolean;
  music?: {src: string; volume?: number};
}
