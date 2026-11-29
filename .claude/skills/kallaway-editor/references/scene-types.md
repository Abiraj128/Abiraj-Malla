# The 17 scene types

Every animation scene follows the same layout: text on top, a visual in the center, the
speaker at the bottom. Only the center changes. Each entry below covers the **design**,
**animation**, **when to use it**, and the **`type` + `props`** for `edit-plan.json`.
Images and videos referenced in props go in `public/` (e.g. `"src": "assets/doc.png"`).

Every scene also accepts `theme: "dark" | "light"` and `text: {lines: [...], emphasis: "..."}`.

---

### 0. A-roll + text: `aroll`
- **Design:** speaker full-frame (9:16 crop), optional cinematic text over a top gradient.
- **Animation:** hard snap cut; alternate 1.0 / 1.12 punch-in on consecutive a-rolls.
- **When:** transitional statements, emotional lines, about 28% of the runtime.
- **Props:** none.

### 1. One-object showcase: `object`
- **Design:** a real object or document in a 20px rounded card, slightly rotated (−2°), optional red caption pill.
- **Animation:** pop in, slow 4% push-in.
- **When:** showing a real thing (a document, a product, a screenshot). Adds credibility.
- **Props:** `{src, w?: 680, h?: 680, caption?}`

### 2. iPhone / video showcase: `phone`
- **Design:** an iPhone frame (64px outer radius) with a reel playing inside.
- **Animation:** slides up 300px on a spring.
- **When:** talking about content, a video style, a reel.
- **Props:** `{src}` (mp4/webm/png)

### 3. Multiple videos / circular previews: `orbit`
- **Design:** circle avatars on a dashed ring orbiting a red-bordered center card.
- **Animation:** avatars pop in staggered, then the ring rotates slowly.
- **When:** creators, multiple reels, "lots of examples".
- **Props:** `{items?: [{src?, label?}], count?: 8, center?: src, centerLabel?: "REELS"}`

### 4a. Listicle: `listicle`
- **Design:** stacked 130px rounded rows with number circles; the active row is red.
- **Animation:** rows slide up one by one (6f stagger).
- **When:** "3 things", steps, lists. Shows progression.
- **Props:** `{items: string[], active?: number, numbered?: true}`

### 4b. Chapters funnel: `funnel`
- **Design:** trapezoid segments narrowing downward, with labels.
- **Animation:** segments slide in; `isolate` fades the others and lifts the chosen one to the top.
- **When:** frameworks with stages; chapter markers (call back to it later with `isolate`).
- **Props:** `{labels: string[], active?: number, isolate?: number, isolateAt?: seconds}`

### 5. Script animation: `script`
- **Design:** a large script box with window dots and a title; key words in bold red.
- **Animation:** slides up with a glitch, lines type on.
- **When:** storytelling, hooks, scripts, writing.
- **Props:** `{title?, lines: string[], highlight?: string[]}`

### 6. Graphs & numbers: `graph`
- **Design:** a big red count-up number with a label, and a card with a dashed grid and a red line.
- **Animation:** the line draws as the number counts up, with an end-dot tracker.
- **When:** growth, results, statistics.
- **Props:** `{number, prefix?, suffix?, label?, values?: number[]}`

### 7. Personal brand profile: `profile`
- **Design:** Instagram-style profile card: avatar, stats (followers in red, counting), name, handle, Follow/Message.
- **Animation:** pop in, follower count-up.
- **When:** personal brands, accounts, social proof.
- **Props:** `{name, handle, avatar?, posts?, followers?, following?, bio?}`

### 8. Claude / AI prompt: `prompt`
- **Design:** a prompt box with an AI label, typed text, a red send button, and an optional response card.
- **Animation:** slides up, types on with a blinking red caret; the send button pops; the response slides up.
- **When:** whenever a prompt, an AI tool, or a doc they built with AI is mentioned.
- **Props:** `{prompt, model?: "Claude", response?}`

### 9. Element pipeline / automation: `pipeline`
- **Design:** nodes (icon tiles / users / button pills / video cards) joined by thin elbow connectors. Red = the outcome node.
- **Animation:** nodes pop in sequence, each connector draws after its node; packets (red circles with icons) travel along edges.
- **When:** systems, funnels-in-practice, workflows, "you do X, then Y". With 2 users and packets it becomes the **exchange** ("I give you this, you give me money").
- **Props:** `{nodes: [{kind?: "tile"|"user"|"button"|"video", icon?, label?, accent?, x?, y?}], direction?: "vertical"|"horizontal", packets?: [{edge, icon?|label?, reverse?, delay?, offsetY?}]}`
- Icons: mail, money, play, check, doc, bolt, heart, chart, cursor, edit, star, target, user, link, sparkle (add more in `Primitives.tsx`).

### 10. UI elements & selectors: `selector`
- **Design:** option rows with radio circles; the selected one gets a red border, a halo and a check.
- **Animation:** options pop in, the cursor moves to the choice at `selectAt`, the choice scales to 1.05.
- **When:** describing options or choices.
- **Props:** `{options: [{label, icon?}], select: number, selectAt?: seconds}`

### 11. User illustrations: `users`
- **Design:** a 9×9 field of user glyphs, optional big red-ringed center user.
- **Animation:** users ripple outward from the center; `redRatio` turns a share red (reaction); `select` closes a white circle onto a group, dims the rest, and the `buyer` pill pops.
- **When:** audiences, customers, how people react.
- **Props:** `{center?: bool, centerSrc?, redRatio?: 0..1, redAt?: s, select?: {x, y, r, at}, buyer?: string}` (x/y are within a 960×820 stage)

### 12. Brain: `brain`
- **Design:** a glowing red brain (stylized SVG, or `src` for a realistic 3D PNG), a title pill, and orbiting icon tiles.
- **Animation:** pop, float; with `feed`, user icons fly into the brain.
- **When:** the viewer's mind, psychology, attention, "what your audience thinks".
- **Props:** `{src?, title?, icons?: string[], feed?: bool}`

### 13. Circular lines: `rings`
- **Design:** concentric thin rings around a red center, with avatars on the rings.
- **Animation:** rings draw in, avatars pop, rings counter-rotate slowly.
- **When:** relationships to a center, reach, network, inner/outer circles.
- **Props:** `{center?: "YOU", centerIcon?, rings?: [{items: number | [{src?, label?}]}]}`

### 14. Line road map: `roadmap`
- **Design:** a vertical track with dots and step cards; reached dots are red with a halo.
- **Animation:** the red line fills down the track and dots light up as it passes.
- **When:** storytelling arcs, journeys, step-by-step processes over time.
- **Props:** `{steps: string[], reached?: number}`

### 15. Calendar: `calendar`
- **Design:** a month grid (7 columns) or a year grid (4 columns of months); marked cells turn red.
- **Animation:** slides up, cells fill in sequence.
- **When:** consistency, posting schedules, timelines (`unit: "months"` when they say months).
- **Props:** `{month?: title, days?: 30, unit?: "days"|"months", mark?: number[] | "all"}`

### 16. Artistic illustration: `illustration`
- **Design:** a metaphor drawing in the center: built-in `bullseye` (an arrow hits red), `road` (a road to the horizon), `stairs` (red top step), or any `src` image.
- **Animation:** pop; the arrow flies in, the road's dashes move, the stairs build.
- **When:** metaphors (aiming, path, climbing). Use a custom illustration for anything else.
- **Props:** `{preset?: "bullseye"|"road"|"stairs", src?, label?}`

### 17. CTA end card: `cta`
- **Design:** a tilted card previewing the lead magnet (or a doc icon with a label), and a pulsing red pill "Comment “WORD”".
- **Animation:** the card slides up, the pill pops and pulses.
- **When:** the end of every video that has a CTA.
- **Props:** `{word, src?, label?}`
