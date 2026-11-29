# Design rules: the 5 fundamentals

Every scene in this style is built from these five fundamentals. A scene type is just a
different arrangement of them. The tokens live in `remotion-template/src/theme.ts`. Change
values there, never inside a scene.

## 1. Layout (three zones, always)
Canvas is 1080×1920.

| Zone | y range | Contents | Why |
|---|---|---|---|
| Upper third | 150–570 | Cinematic text | Tells the viewer what they're about to learn |
| Center | 560–1380 | The animation / visual | Shows the idea |
| Lower part | 1260–1920 | Speaker, cut out of the background | Keeps the human connection: you hear *and* see them say it |

- The center visual must not cover the speaker's face, which sits at about y 1350–1600.
- Side padding is 80px. Nothing touches the frame edge except backgrounds.
- A-roll scenes break this layout on purpose: the speaker fills the frame, with optional top text.

## 2. Typography (cinematic text)
- **One** simple sans-serif font (Inter, Helvetica or a system sans). No mixing fonts.
- **6–7 words in total.** 1–2 lead lines at weight 600, about 74px, then the **emphasis phrase**
  last: weight 800, about 82px, with a **red underline** (9px, rounded) that draws left to right.
- Center-aligned, letter-spacing −0.02em, line-height about 1.12.
- The text paraphrases the line being spoken, compressed to its core claim. It is not a
  caption.
- Good: lead "This business is", emphasis "very simple". Bad: the full sentence as a subtitle.

## 3. Colors
| Token | Value | Use |
|---|---|---|
| Dark ground | `#161616` bg, `#232323` surface | Dark theme backgrounds and cards |
| Light ground | `#F4F2ED` bg, `#FFFFFF` surface | Light theme backgrounds and cards |
| Ink | `#F2F0EB` on dark / `#1A1A1A` on light | Text and icons |
| Muted | 50–55% ink | Secondary labels, inactive users |
| **Red accent** | `#E5322D` | **Only the single focus object** of the scene |

- **One red object per scene.** It marks where the viewer should look: the active funnel
  segment, the selected option, the buyer, the number, the CTA pill. If two things are red,
  one of them is wrong.
- The emphasis underline is the one exception. It always appears in addition to the focus object.

## 4. Backgrounds (only two)
- **Dark:** dark gray, a subtle dotted texture (28px grid) and a strong vignette.
- **Light:** off-white, a fine halftone texture, and a 120px grid that **fades out toward the middle**.
- Switch themes per *section* of the story, e.g. hook dark, explanation light, then back to
  dark for the payoff. The theme change itself works as a re-hook.

## 5. Shape theory
| Shape | Meaning |
|---|---|
| Circle | People: profiles, avatars, users |
| Rounded square / rect (radius **20px**) | Everything else: cards, UI, tiles, documents, videos |
| Pill (fully rounded) | Emphasis: buttons, tags, labels, CTA |

- Strokes are always thin (2px, low-contrast). The focus object may use a red stroke plus a
  soft red halo.
- Soft drop shadows only. No gradients on UI apart from the brain glow.
- Everything should look modern, clean, and like real product UI.
