import React from 'react';
import {LAYOUT} from '../theme';
import type {ThemeName} from '../theme';

export interface SceneProps {
  theme: ThemeName;
  props: Record<string, any>;
  /** scene length in frames */
  duration: number;
}

/** The center animation zone (fundamental #1). Children are centered inside it. */
export const Stage: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: LAYOUT.stageTop,
      height: LAYOUT.stageHeight,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);
