#!/usr/bin/env python3
"""Turn an approved Samsung asset into a 9:16 clip with a text hook.

Usage:
  python3 make_clip.py INPUT.mp4 "Your hook text" OUTPUT.mp4 [--start 0] [--length 30] [--hook-secs 0]

- Crops/pads the asset to 1080x1920 (vertical).
- Burns the hook as bold white text on a dark rounded box in the top area.
  --hook-secs 0 (default) keeps the hook on screen for the whole clip, like the
  top-earning clips do; any other value shows it for that many seconds (minimum 2,
  because the brief requires the hook in the first 2 seconds).
- Keeps the original audio. Needs ffmpeg with Pillow installed.
"""
import argparse, subprocess, tempfile, textwrap, os
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"


def hook_png(text, path, width=1080):
    font = ImageFont.truetype(FONT, 64)
    lines = textwrap.wrap(text, width=24)
    draw = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    line_h = 78
    text_w = max(draw.textlength(l, font=font) for l in lines)
    box_w, box_h = int(text_w + 80), line_h * len(lines) + 50
    img = Image.new("RGBA", (width, box_h + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    x0 = (width - box_w) // 2
    d.rounded_rectangle([x0, 10, x0 + box_w, 10 + box_h], radius=28, fill=(0, 0, 0, 235))
    for i, l in enumerate(lines):
        w = d.textlength(l, font=font)
        d.text(((width - w) / 2, 32 + i * line_h), l, font=font, fill="white")
    img.save(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input"); ap.add_argument("hook"); ap.add_argument("output")
    ap.add_argument("--start", type=float, default=0)
    ap.add_argument("--length", type=float, default=0, help="0 = to the end")
    ap.add_argument("--hook-secs", type=float, default=0)
    a = ap.parse_args()
    if a.hook_secs and a.hook_secs < 2:
        ap.error("--hook-secs must be 0 (whole clip) or at least 2")
    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, "hook.png")
        hook_png(a.hook, png)
        enable = "" if not a.hook_secs else f":enable='lte(t,{a.hook_secs})'"
        vf = ("[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,"
              "pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black,setsar=1[bg];"
              f"[bg][1:v]overlay=0:260{enable}[v]")
        cmd = ["ffmpeg", "-y", "-v", "error", "-ss", str(a.start), "-i", a.input, "-i", png]
        if a.length:
            cmd += ["-t", str(a.length)]
        cmd += ["-filter_complex", vf, "-map", "[v]", "-map", "0:a?",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.output]
        subprocess.run(cmd, check=True)
    print("wrote", a.output)


if __name__ == "__main__":
    main()
