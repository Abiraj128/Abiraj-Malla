# Sound design

Sound design happens **after** the visuals are approved, in two steps, as in the original
workflow.

## 1. Write a cue sheet
A table of every on-screen event, when it happens, and the sound for it. Save it as
`cue-sheet.md` in the edit project:

| Time (s, from edit start) | On-screen event | SFX | Vol |
|---|---|---|---|
| 0.00 | Funnel slides in | whoosh.wav | 0.5 |
| 0.12 | Segment "Traffic" pops | pop.wav | 0.45 |
| 0.60 | Underline draws under "very simple" | click.wav | 0.35 |
| 3.20 | Cut to user field | whoosh.wav | 0.5 |
| 4.60 | Selection circle closes | riser.wav | 0.35 |
| 5.10 | "Buyer" pill pops | cash.wav | 0.5 |
| 6.40 | Snap to a-roll | snap.wav | 0.5 |

## 2. Apply it
Convert the cue sheet to `"sfx": [{"at": 0.0, "file": "whoosh.wav", "volume": 0.5}, …]` in
`edit-plan.json`. Set `"autoSfx": false` when the cue sheet is complete. Use `autoSfx: true`
for a quick first pass.

## SFX map (files made by `scripts/make-sfx.sh`)
| File | Use it for |
|---|---|
| `whoosh.wav` | Cut into an animation scene, big slides |
| `snap.wav` | Cut back to a-roll |
| `pop.wav` | Element entrances (avatars, tiles, pills). Don't pop more than one per 4 frames |
| `click.wav` | Underline draws, UI selection, cursor clicks |
| `type.wav` | Script / prompt typing (repeat every 3–4 frames, vol 0.2) |
| `riser.wav` | Graphs climbing, build-ups, selection closing in |
| `ding.wav` | Payoff moment, CTA |
| `cash.wav` | Money appears (exchange packets, buyer, sale) |

## Mix rules
- Voice is king. SFX volume is 0.3–0.5, and music (optional, `plan.music`) is 0.05–0.1.
- Don't stack more than 2 SFX within 3 frames.
- Silence is a tool. Leave a beat without SFX before a key line.
- You can swap the generated SFX for your own licensed kit with the same file names.
