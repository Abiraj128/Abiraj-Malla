# Samsung Galaxy Z Fold8 clipping campaign: plan

Campaign: https://contentrewards.com/c/campaigns/491167cf-de51-4f1a-aa8a-e2d5dd1b3dad
Run by ClippedIn. $2 per 1K views, $2 min, **$500 max per clip**. TikTok and Instagram only.
Budget: about $13,777 of $15,000 left (9 Dec 2026). 45 clippers.

## Rules (public part of the brief)

- **Approved Samsung assets only.** They're in the campaign's reference file, which unlocks after you join.
- **Your own text hook in the first 2 seconds.**
- **No other brands or phones** on screen or in the caption. Never name Apple, iPhone, Pixel, etc.
- **Caption = model name + the handle of the creator in the asset + `#Ad #ExploreGalaxy`.**
- **20%+ of views from the US, UK or Australia.**
- 2 more content rules and the asset links unlock after you join.

## What the top clips do (watched and transcribed, 9 Dec 2026)

| Views | Asset | Hook on screen | Length |
|---|---|---|---|
| 88.2K | Samsung's boxing-ring ad (Fold8 vs. an apple, "foldables arena") | `Who challenged Galaxy?` | 30 s |
| 47.9K | Samsung lifestyle ad (phone slid into a jacket pocket, "Thin. Light.") | `POV: your friend says a phone is just a phone, until the Galaxy Z Fold8 Ultra` | 16 s |
| 39.5K | Same Samsung ad | Same POV style | 15 s |
| 35.1K | Daniel Schiffer review ("21% thinner… 17% more screen") | `POV: You thought all foldables were the same until you saw the Galaxy Z Fold8 Ultra 🔥` | 40 s |

Pattern:
- **The hook is a challenge or a POV, not a description.** The #1 clip doesn't say what the phone does; it asks "Who challenged Galaxy?" and lets the ad answer.
- **The hook stays on screen for the whole clip**, in a dark box near the top.
- **The asset itself is untouched.** Clippers add only the hook and caption.
- **Thin, light, big screen** is the message every top clip lands on.

## The hooks (best first)

Use one per clip, each on a different asset or a different cut.

1. **`Who challenged Galaxy?`** — on the boxing-ring ad. Already proven: the #1 clip.
2. **`Name a foldable thinner than this. I'll wait.`** — on any asset that shows the phone's edge. A challenge, which is what made #1 work, and it gets comments.
3. **`POV: you said foldables were a gimmick`** — on the pocket ad or the Schiffer review.
4. **`This phone just made every other foldable look heavy`** — on the "Thin. Light." pocket ad.
5. **`Wait for it to open…`** — on any shot that unfolds the phone. Builds suspense to the reveal.
6. **`It's a phone. It's a tablet. It fits in your pocket.`** — on the Schiffer split-screen part.

All six avoid naming another brand or phone, as the brief requires.

## Captions to paste

Swap in the handle of the creator in that asset (e.g. `@danielschiffer`). For Samsung's own ads, use `@samsungmobile` (check the guidelines for the exact handle they want).

- `Galaxy Z Fold8 Ultra is thinner than you think 👀 @danielschiffer #Ad #ExploreGalaxy`
- `Who challenged Galaxy? 🥊 Galaxy Z Fold8 Ultra @samsungmobile #Ad #ExploreGalaxy`
- `Name a thinner foldable. I'll wait. Galaxy Z Fold8 Ultra @samsungmobile #Ad #ExploreGalaxy`

## Making a clip (2 minutes each)

```bash
python3 make_clip.py asset.mp4 "Who challenged Galaxy?" clip1.mp4
python3 make_clip.py asset.mp4 "Name a foldable thinner than this. I'll wait." clip2.mp4 --start 4 --length 20
```

The script makes a 1080x1920 vertical video, puts the hook in a dark box near the top for the whole clip, and keeps Samsung's audio. Use `--hook-secs 3` to show the hook only at the start.

## Posting plan

- 2–3 clips a day on each of TikTok and Instagram. Each clip uses a different hook or a different cut.
- Post at US evening time (about 7–10 pm ET, which is about 5:45–8:45 am in Nepal) to help reach the 20% US/UK/AU audience.
- Upload as a new original post, never a repost or duet.
- Turn on the platform's paid-partnership / branded-content label as well as `#Ad`.
- Submit every post link on the campaign page right after posting.
