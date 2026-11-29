# Animation rules

All motion comes from `remotion-template/src/anim.ts`, so it stays consistent. At 30fps:

| Move | Helper | Spec | Used for |
|---|---|---|---|
| **Pop** | `pop`, `popStyle` | spring (damping 13, stiffness 190), scale 0.6 → 1 with overshoot, fade in over ~4f | Icons, avatars, tiles, pills: most entrances |
| **Word pop** | `CinematicText` | each word pops with a 3f stagger, rises 24px and un-blurs 6px → 0 | Top text |
| **Underline draw** | `CinematicText` | red bar grows 0 → 96% width over 10f after the last emphasis word | Emphasis phrase |
| **Slide up** | `slideUpStyle` | spring up 120px (300px for phones) and fade in | UI cards, documents, script boxes, phones |
| **Line draw** | `drawOffset` | stroke-dashoffset from length → 0 with ease-out | Pipelines, rings, graphs, roadmaps |
| **Stagger** | `stagger(i, step, base)` | default 4f between siblings | Lists, grids, orbiting avatars |
| **Glitch** | `glitchX` | x-jitter 14, −10, 8, −6, 3, −2, 0 px over 6f | Script/UI elements landing, "digital" moments |
| **Settle** | `Edit.tsx` | every scene starts at scale 1.05 and settles to 1 over 6f | Makes every cut feel like a snap |
| **Type-on** | Script/Prompt scenes | characters reveal over about 0.6f/char, with a blinking red caret | Prompts and scripts |
| **Count-up** | Graph/Profile scenes | number tweens with the graph line | Numbers and growth |
| **Ambient drift** | orbit/brain | slow rotation (0.6°/f) or float (±10px sine) | Keeps "still" scenes alive |

## Timing rules
- **Something changes every 15–30 frames** (0.5–1s): a new word, element, line or highlight.
- Scene animations start 3 frames before the cut (`LEAD` in `Edit.tsx`), so a cut never
  lands on an empty frame.
- Entrances are fast (about 6–10f). Exits are cuts, not fades. Inside a scene, use fades only
  to *isolate* something (e.g. funnel `isolate`: other segments fade, the chosen one lifts).
- Stage the reveal in the order the speaker says things. When they name item 2, item 2 appears.
- Hard cut back to a-roll for transitional lines. The a-roll alternates 1.0 / 1.12 punch-in zoom.

## Don'ts
- No bouncy, cartoony easing on text. Only one small overshoot.
- No spinning or 3D flips. No slow fades longer than 8f.
- No movement in the lower speaker zone apart from the speaker.
