import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import type {EditPlan, Scene, SceneType, SfxCue} from './types';
import {Background} from './components/Background';
import {CinematicText} from './components/CinematicText';
import {Speaker} from './components/Speaker';
import {LAYOUT} from './theme';
import type {SceneProps} from './scenes/Stage';
import {ObjectScene, PhoneScene, OrbitScene, ScriptScene, ProfileScene, PromptScene, CtaScene} from './scenes/Showcase';
import {ListicleScene, FunnelScene, PipelineScene, SelectorScene, RoadmapScene, CalendarScene} from './scenes/Structure';
import {UsersScene, BrainScene, RingsScene, GraphScene, IllustrationScene} from './scenes/Audience';

const LEAD = 3;

export const REGISTRY: Record<Exclude<SceneType, 'aroll'>, React.FC<SceneProps>> = {
  object: ObjectScene,
  phone: PhoneScene,
  orbit: OrbitScene,
  listicle: ListicleScene,
  funnel: FunnelScene,
  script: ScriptScene,
  graph: GraphScene,
  profile: ProfileScene,
  prompt: PromptScene,
  pipeline: PipelineScene,
  selector: SelectorScene,
  users: UsersScene,
  brain: BrainScene,
  rings: RingsScene,
  roadmap: RoadmapScene,
  calendar: CalendarScene,
  illustration: IllustrationScene,
  cta: CtaScene,
};

const SceneView: React.FC<{scene: Scene; plan: EditPlan; index: number; duration: number}> = ({scene, plan, index, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = scene.theme ?? 'dark';
  const sp = plan.speaker ?? {};
  // Snap-in: every new scene lands with a tiny scale settle (cuts feel punchy, not soft).
  const settle = interpolate(frame, [0, 6], [1.05, 1], {extrapolateRight: 'clamp'});

  if (scene.type === 'aroll') {
    // alternate punch-in zoom on consecutive a-roll scenes for energy
    const zoom = (sp.arollZoom ?? 1.0) * (index % 2 === 0 ? 1.0 : 1.12);
    return (
      <AbsoluteFill style={{transform: `scale(${settle})`}}>
        <Speaker src={sp.src} matted={false} focusX={sp.focusX} startFrom={scene.from} fps={fps} mode="full" theme={theme} zoom={zoom} />
        {scene.text ? (
          <>
            <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 38%)'}} />
            <Sequence from={-LEAD} layout="none">
              <CinematicText spec={scene.text} theme="dark" top={LAYOUT.textTop - 40} />
            </Sequence>
          </>
        ) : null}
      </AbsoluteFill>
    );
  }

  const Comp = REGISTRY[scene.type];
  return (
    <AbsoluteFill>
      <Background theme={theme} />
      <AbsoluteFill style={{transform: `scale(${settle})`}}>
        {/* animations start LEAD frames early so the cut never lands on an empty frame */}
        <Sequence from={-LEAD} layout="none">
          {scene.text ? <CinematicText spec={scene.text} theme={theme} /> : null}
          {Comp ? <Comp theme={theme} props={scene.props ?? {}} duration={duration} /> : null}
        </Sequence>
      </AbsoluteFill>
      <Speaker src={sp.src} matted={sp.matted} focusX={sp.focusX} startFrom={scene.from} fps={fps} mode="lower" theme={theme} />
    </AbsoluteFill>
  );
};

/** Default sound design when plan.autoSfx is true (the cue sheet can override). */
export const autoCues = (plan: EditPlan): SfxCue[] => {
  const cues: SfxCue[] = [];
  const t0 = plan.scenes[0]?.from ?? 0;
  plan.scenes.forEach((s, i) => {
    const at = s.from - t0;
    if (i > 0) cues.push({at, file: s.type === 'aroll' ? 'snap.wav' : 'whoosh.wav', volume: 0.5});
    if (s.type !== 'aroll') cues.push({at: at + 0.12, file: 'pop.wav', volume: 0.45});
    if (s.text?.emphasis) cues.push({at: at + 0.35, file: 'click.wav', volume: 0.35});
    if (s.type === 'graph' || s.type === 'calendar' || s.type === 'roadmap') cues.push({at: at + 0.2, file: 'riser.wav', volume: 0.35});
    if (s.type === 'cta') cues.push({at: at + 0.3, file: 'ding.wav', volume: 0.5});
  });
  return cues;
};

export const Edit: React.FC<{plan: EditPlan}> = ({plan}) => {
  const {fps} = useVideoConfig();
  const t0 = plan.scenes[0]?.from ?? 0;
  const cues = [...(plan.autoSfx ? autoCues(plan) : []), ...(plan.sfx ?? [])];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {plan.scenes.map((s, i) => {
        const from = Math.round((s.from - t0) * fps);
        const dur = Math.max(1, Math.round((s.to - s.from) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`${i + 1}. ${s.type}`}>
            <SceneView scene={s} plan={plan} index={i} duration={dur} />
          </Sequence>
        );
      })}
      {/* original voice: one continuous track so audio never stutters across cuts */}
      {plan.speaker?.src ? <Audio src={staticFile(plan.speaker.src)} startFrom={Math.round(t0 * fps)} /> : null}
      {plan.music ? <Audio src={staticFile(plan.music.src)} volume={plan.music.volume ?? 0.08} loop /> : null}
      {cues.map((c, i) => (
        <Sequence key={'sfx' + i} from={Math.max(0, Math.round(c.at * fps))} durationInFrames={fps * 3} name={`sfx ${c.file}`}>
          <Audio src={staticFile('sfx/' + c.file)} volume={c.volume ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
