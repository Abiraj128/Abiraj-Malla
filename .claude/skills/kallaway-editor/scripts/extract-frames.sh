#!/usr/bin/env bash
# STEP 1 of the study workflow (Joseph's "Figma board"): turn a reference video into
# one screenshot per scene + a contact sheet, so every scene can be classified.
# Usage: scripts/extract-frames.sh path/to/reference.mp4 [outdir] [threshold]
#   threshold = scene-change sensitivity (default 0.1; lower = more frames)
set -euo pipefail
IN="$1"
NAME="$(basename "${IN%.*}")"
OUT="${2:-references/boards/$NAME}"
TH="${3:-0.1}"
mkdir -p "$OUT/frames"
# a frame on every scene cut, plus at least one frame per second (this style changes
# every 0.5-1s and many cuts share the same background, so cut detection alone misses some)
ffmpeg -hide_banner -loglevel info -y -i "$IN" \
  -vf "select='isnan(prev_selected_t)+gt(scene,$TH)+gte(t-prev_selected_t,1)',showinfo,scale=360:-2" -vsync vfr \
  "$OUT/frames/%03d.jpg" 2> "$OUT/showinfo.log" || true
# timestamps of each captured frame -> scenes.csv (index,seconds)
grep -o 'pts_time:[0-9.]*' "$OUT/showinfo.log" | cut -d: -f2 | awk '{printf "%03d,%.2f\n", NR, $1}' > "$OUT/scenes.csv" || true
N=$(ls "$OUT/frames" | wc -l)
COLS=6; ROWS=$(( (N + COLS - 1) / COLS ))
ffmpeg -hide_banner -loglevel error -y -pattern_type glob -i "$OUT/frames/*.jpg" \
  -vf "tile=${COLS}x${ROWS}:padding=8:color=white" -frames:v 1 "$OUT/contact-sheet.jpg"
rm -f "$OUT/showinfo.log"
echo "$N scene frames -> $OUT/frames, sheet -> $OUT/contact-sheet.jpg, times -> $OUT/scenes.csv"
