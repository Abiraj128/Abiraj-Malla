---
name: kallaway-editor
description: Edit a raw talking-head clip into a high-retention vertical short in the Kallaway editing style (cinematic top text with red underline, center motion-graphic scene, masked speaker at the bottom, dark/light themes, 17 scene types, snap cuts every 0.5–1s, full sound design) using Remotion. Use when the user asks to "edit this in the Kallaway style", make a "Kallaway edit", plan/build an educational talking-head reel, or study/extend this editing style from reference videos.
---

# Kallaway Editor

This skill turns a raw talking-head video into a finished 1080×1920 short in the Kallaway
style. It follows the same three phases as the original workflow:

1. **Study the style:** already done. The results are in `rules/` and `references/`. Extend them
   with your own references (see "Extending the style" below).
2. **Plan the edit:** a human-approved planning doc. Script on the right, what to build on the left.
3. **Build the edit:** turn the plan into `edit-plan.json`, render previews, get approval,
   do the sound design, render the final 1080p video.

> Golden rule: **the plan comes from content psychology, not decoration.** Every scene must
> do a job for the viewer: make the idea visible, show proof, or re-hook attention.

## Files: read these before building anything

| File | What it gives you |
|---|---|
| `rules/design-rules.md` | The 5 fundamentals: layout, typography, colors, backgrounds, shapes. Exact values. |
| `rules/animation-rules.md` | Motion vocabulary: pops, slides, draws, glitch, timing in frames. |
| `rules/editing-psychology.md` | Pacing (28% a-roll / 72% animation, new element every 0.5–1s), hook, transitions, when to use what. |
| `rules/sound-design.md` | Cue-sheet method and the SFX map. |
| `references/scene-types.md` | All 17 scene types: design, animation, when to use, and the exact `props` for each Remotion scene. |
| `templates/style-breakdown.md` | The study table (type, design, animation, when). Used when extending the style. |
| `remotion-template/` | The working Remotion project. Scenes live in `src/scenes/`, tokens in `src/theme.ts`. |
| `scripts/` | `transcribe.sh`, `make-planning-doc.py`, `extract-frames.sh`, `make-sfx.sh`. |

## Phase 2: Plan the edit

1. **Set up a working project** (do not edit the template in place):
   ```bash
   cp -r .claude/skills/kallaway-editor/remotion-template ./my-edit && cd my-edit && npm install
   bash ../.claude/skills/kallaway-editor/scripts/make-sfx.sh public/sfx   # if public/sfx is empty
   ```
   Put the raw clip at `public/raw.mp4`. A 16:9 podcast crop is fine. Optionally add a version
   with the background removed, `public/raw-matted.webm` (VP9 + alpha). See "Speaker masking".
2. **Transcribe** with `scripts/transcribe.sh public/raw.mp4 transcript`, or use an `.srt` the
   user supplies. If no transcription tool is available, ask the user for an SRT. Never invent
   the script.
3. **Make the planning doc** with `python3 scripts/make-planning-doc.py transcript/raw.srt planning.html`.
   Send the user `planning.html`. Each script block (about 2.5s) has a box for: scene type,
   theme, cinematic text, what to build, and a reference.
4. **Suggest a first draft of the plan** using `rules/editing-psychology.md`. For each block,
   propose a scene type and cinematic text. The user fills in or edits the boxes, clicks
   **Copy plan**, and pastes it back. If the user says "you plan it", write the whole plan
   yourself and show it as a table for approval before building.

## Phase 3: Build the edit

1. **Load all the rules** (the files above). Respect every value: 20px radius, one red focus
   object per scene, text of 6–7 words with the emphasis phrase underlined, and so on.
2. **Write `src/edit-plan.json`** from the approved plan (schema in `src/types.ts`):
   - `from`/`to` are seconds in the raw clip. Scenes must be contiguous with no gaps, and
     `to` of one equals `from` of the next. Cut on word boundaries using the transcript timings.
   - Split long blocks. A visual should change, or a new element should appear, every 0.5–1s.
     Within one scene, use staged props (`isolateAt`, `select.at`, `selectAt`, packets with
     `delay`) so something new happens every 15–30 frames.
   - Aim for about 28% `aroll` and 72% animation scenes. Use `aroll` for transitional
     statements ("These are three things I have to tackle").
   - Alternate dark and light themes for whole *sections*, not every scene.
   - Set `"speaker": {"src": "raw.mp4", "focusX": 0.5}` (or the matted file with `"matted": true`).
3. **If a plan needs a visual that no scene type covers**, add a new component in
   `src/scenes/`, register it in `REGISTRY` in `src/Edit.tsx`, and add it to `types.ts` and
   `references/scene-types.md`. Build it only from the primitives in `components/Primitives.tsx`
   and the helpers in `anim.ts`, so it stays on-style.
4. **Type-check:** run `npx tsc -p .`
5. **Preview before the full render.** Render one still per scene at its midpoint and show
   them to the user:
   `npx remotion still src/index.ts KallawayEdit out/s01.png --frame=<f> --scale=0.5`
   Fix anything that breaks the rules: overlaps, text wider than the frame, more than one red
   focus, elements hidden behind the speaker.
6. **Render a review cut** once the stills are approved:
   `npx remotion render src/index.ts KallawayEdit out/review.mp4 --scale=0.5`
7. **Sound design** (after the user approves the visuals): write a cue sheet following
   `rules/sound-design.md`, convert it to `"sfx": [...]` in the plan, and set `"autoSfx": false`
   if the cue sheet replaces the defaults. Keep the voice on top.
8. **Final render:** `npx remotion render src/index.ts KallawayEdit out/final.mp4`.
   Report the output path, its duration, and anything that was simplified.

If Chromium isn't found when rendering, pass `--browser-executable <path>` or set
`REMOTION_CHROME`.

## Speaker masking

The style puts a speaker cut out of their background in the lower third of every animation scene.
- **Best:** remove the background beforehand (CapCut "Remove background", Runway, or
  `rembg`/`backgroundremover` on a PNG sequence), then encode with alpha:
  `ffmpeg -i frames/%05d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 4M public/raw-matted.webm`.
  Then use `"speaker": {"src": "raw-matted.webm", "matted": true}`. Keep the audio from
  `raw.mp4` by adding the voice separately if needed.
- **Fallback (default):** no matte. The `Speaker` component crops the speaker into the lower
  zone and fades the top and sides into the background, which reads as masked at phone size.

## Extending the style (the study step)

To make the skill sharper, or to learn a different creator's style, follow the same method:
1. Collect about 20 reference videos you are allowed to use and put them in `references/videos/`.
2. Run `scripts/extract-frames.sh references/videos/x.mp4` for each one. This produces a
   frame per scene plus a contact sheet in `references/boards/<name>/`.
3. Group similar frames across videos and fill in `templates/style-breakdown.md`
   (type, design, animation, when used).
4. Ask Claude: "Study the boards in references/boards and the breakdown table, then update
   rules/ and references/scene-types.md and add any missing scene components."

## Output checklist
- [ ] 1080×1920, 30fps, voice track continuous, no silent gaps between scenes
- [ ] Every animation scene has the top text, center visual and bottom speaker layout
- [ ] Exactly one red focus element per scene; everything else uses ground colors
- [ ] Something new on screen every 0.5–1s
- [ ] The hook (first 3s) visualizes the core promise
- [ ] Ends on the CTA card (scene 17) if the video has a CTA
