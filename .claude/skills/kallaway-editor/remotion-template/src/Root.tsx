import React from 'react';
import {Composition} from 'remotion';
import {Edit} from './Edit';
import {CANVAS} from './theme';
import type {EditPlan} from './types';
import plan from './edit-plan.json';

const p = plan as unknown as EditPlan;
const fps = p.fps ?? CANVAS.fps;
const t0 = p.scenes[0]?.from ?? 0;
const end = Math.max(...p.scenes.map((s) => s.to));

export const Root: React.FC = () => (
  <>
    <Composition
      id="KallawayEdit"
      component={Edit}
      width={CANVAS.width}
      height={CANVAS.height}
      fps={fps}
      durationInFrames={Math.max(1, Math.round((end - t0) * fps))}
      defaultProps={{plan: p}}
    />
  </>
);
