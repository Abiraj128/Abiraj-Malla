# Style breakdown table (the study step)

This is the table from the original workflow. For every reference video:
1. Run `scripts/extract-frames.sh references/videos/<name>.mp4`. You get one frame per scene in
   `references/boards/<name>/frames/` and a `contact-sheet.jpg`.
2. Look through each sheet and group frames that are the same *kind* of scene across videos.
3. Fill in one row per kind. List example frames as `video/frame` so Claude can open them.

| # | Type (name it) | Examples (board/frame) | Design: how it's built | Animation: how it moves | When used & why |
|---|---|---|---|---|---|
| 1 | Script animation | vidA/012, vidC/004, vidF/019 | Thin UI, dark bg, cinematic text, rounded script box, key words red | Text pop-up, UI slide-in, glitch on elements | When they talk about storytelling/scripts, to make writing visible |
| 2 | | | | | |
| 3 | | | | | |

## Also note, per video
- A-roll vs animation split (count seconds): ____ % / ____ %
- Average time between visual changes: ____ s
- Hook visual (first 3s): ____
- Theme switches (dark ↔ light) and where: ____
- CTA style: ____

## Then ask Claude
> Study `references/boards/*/contact-sheet.jpg`, the frames, and this table. Update
> `rules/*.md` and `references/scene-types.md` with any new rules, and add a Remotion
> component for every new scene type, using only the primitives and anim helpers.
