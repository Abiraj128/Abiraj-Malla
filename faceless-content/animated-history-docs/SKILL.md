---
name: animated-history-docs
description: Make 10–20 minute faceless animated history documentaries end to end with Claude Code, HyperFrames, Kokoro voice and AI images (Gemini/ChatGPT). Use when the user wants to set up a history video studio, find a history topic, write a documentary script, plan images, voice narration, build/render the film, review it, or package it for YouTube.
---

# Animated History Documentaries

Source: "Animated History Documentaries – Step-by-step guide + prompts" by @scalewithluv
(original PDF: https://drive.google.com/file/d/1uc9sT-y7NkwWoJMriZY9SC8F7krHwjFc/view).

The user describes the story. Claude writes it, voices it, animates every scene in code and
renders a finished MP4. The user owns the idea, the images and the final call.

## The stack

| Tool | Role |
|---|---|
| Claude Code | Director and editor (Claude Pro plan or higher) |
| HyperFrames | Turns HTML scenes into video, frame by frame (free, open source) |
| Kokoro | Local narration voice (free, open source) |
| Gemini / ChatGPT | Illustrations: scenes, characters, maps (free tiers work) |
| ffmpeg + Whisper | Audio and word-timing helpers |

Requirements: Windows or Mac, 8 GB+ RAM, ~10 GB free disk, no GPU needed.
Time: first video ≈ a weekend; after that 1–2 days per 15-minute film.

## Why this niche

Animated history is one of YouTube's most watched education niches: 15–30 min watch
sessions, evergreen views. Reference channels (Nov 2026): OverSimplified (9.69M subs),
Simple History (5.12M), Kings and Generals (4.22M), Armchair Historian (2.54M).

What winners share: one recognisable art style in every video; a clear question in the first
30 seconds; maps showing where things happen; a story with stakes, not a list of dates; long
runtimes.

## Workflow

### Step 1 – Install Claude Code
1. Install Node.js LTS from nodejs.org.
2. `npm install -g @anthropic-ai/claude-code` (or the desktop app from claude.com/download).
3. `mkdir history-studio && cd history-studio && claude`

Keep one folder per channel; each video is a subfolder so assets get reused.

### Step 2 – Studio setup

**Prompt 1 · Studio setup**
```
Set up this folder as my video studio for animated history documentaries.
1. Install HyperFrames (npx hyperframes) and its Claude Code skills, so you can build and render HTML videos.
2. Install ffmpeg and Whisper for audio and word timing.
3. Install Kokoro text-to-speech locally (kokoro-onnx with the v1.0 model and voices) in a project venv.
4. Make a 10-second test video: one title card, one Kokoro line in the voice bm_george, rendered to MP4.
5. Write a short README of what you installed and how to run each tool.
Keep everything inside this folder. Ask before installing anything system-wide.
```
If something fails, paste the exact error back and say "fix this and try again".

### Step 3 – Pick your style
One look for the whole channel — your style is your brand.
- Would I recognise it with the sound off? Can I keep it up for 100 videos? Does it suit the stories?
- Avoid copying a big channel's look, switching styles between videos, mixing looks in one video.
- Test a few looks on one short scene before committing.

### Step 4 – Pick a topic
Formula: a surprising moment + why it changed everything.

**Prompt 2 · Topic finder**
```
Give me 15 animated history video ideas for a channel in the [your style] style. For each: a one-line hook question, the main place and year, why it mattered, and a title under 60 characters. Rank them by how surprising the hook is. Avoid the most overdone topics.
```
Checks: hook fits in one line? A place to show on a map? Real sources? A twist/payoff? Not overdone?

### Step 5 – Write the script
Structure: **1 Hook** (a question worth staying for) → **2 Story** (people, stakes, what
happened) → **3 Payoff** (answer the question). Write for the ear; read every line aloud.

**Prompt 3 · Script**
```
Write a [15]-minute narration script on [topic]. Open with a hook question and answer it by the end. Short spoken sentences. Add a source list at the end and flag anything uncertain.
```

### Step 6 – Make the images
One consistent style. No text inside images, clear file names, reuse assets, generate in small
batches, keep only the best.

**Prompt 4 · Image list**
```
Read the script and list the pictures this video needs in the [your style] style, as a checklist I can generate in Gemini or ChatGPT. No text in any image.
```

### Step 7 – Voice with Kokoro
Voices: `bm_george` (British male, deep, classic documentary), `bm_daniel` (British male,
lighter), `am_michael` (American male, warm), `bf_emma` (British female, gentle),
`af_heart` (American female, bright). Pick one for the channel.

**Prompt 5 · Narration**
```
Voice the script with Kokoro, voice [voice]. Transcribe it with Whisper and keep the word timings for the edit.
```
Listen to the whole narration before building — fixing a line now is far cheaper.

### Step 8 – Build the film

**Prompt 6 · Build the film**
```
Make a [15]-minute animated history documentary.
Topic: [your topic] (script.md)
Style: [your style]
Voice: Kokoro (already in /audio)
Images: Gemini / ChatGPT (in /images)
Use HyperFrames and my images. Time the scenes to the narration.
First show me a storyboard of key frames. Wait for my notes. Then render 1080p.
```

### Step 9 – Review like a director
Never accept the first render. Watch once as a viewer, write timestamped notes, send them all
in one message (e.g. "At 2:14 the map leaves before I can read it. Hold it longer.").

**Prompt 7 · Fix round**
```
Here are my notes with timestamps: [paste notes]. Fix each one, then show me before/after frames for every change. Only re-render the parts you changed.
```
Check facts last: list every name, date and number next to its source.

### Step 10 – Publish
- Title < 60 chars, built on the hook question
- Thumbnail: one big image, 2–3 words, high contrast
- Description: two-line summary, then sources and image credits
- Chapters for the story parts
- 3 vertical Shorts from the best moments
- First comment: a debate-starting question
- Same day and time every week

**Prompt 8 · Packaging**
```
For this video, write: 10 title options (under 60 characters), 3 thumbnail ideas with 2–3 words each, a YouTube description with chapters and sources, and 3 Shorts cut points with a hook line for each.
```

## Grow and earn
- Build a library: every character, map and prop is reused; video 10 takes half the time of video 1.
- Stay original: your own angle, real sources, your own style — never re-uploaded content.
- YouTube Partner Program: 1,000 subs + 4,000 watch hours in 12 months, or 10M Shorts views in 90 days.
- Rhythm: one long video a week + 3 Shorts cut from it.
- Beyond ads: sponsors, memberships, a history newsletter, art prints.

## Common mistakes
- Giving up at video 3 — plan 10 topics before starting.
- A list of events — ask one question and keep answering it.
- Mixed art styles — pick one look.
- Static slides — keep the screen alive.
- Unchecked facts — keep a sources list and fix errors before publishing.
