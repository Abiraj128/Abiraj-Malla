#!/usr/bin/env bash
# Transcribe the raw talking-head clip into a timed transcript (SRT + JSON).
# Uses OpenAI Whisper locally (pip install -U openai-whisper). Model "small" is a good default.
# Usage: scripts/transcribe.sh raw.mp4 [outdir] [model]
set -euo pipefail
IN="$1"; OUT="${2:-.}"; MODEL="${3:-small}"
if ! command -v whisper >/dev/null 2>&1; then
  echo "whisper not found. Install with: pip install -U openai-whisper" >&2
  echo "Or export captions as .srt from CapCut / Premiere / YouTube and pass that file to make-planning-doc.py." >&2
  exit 1
fi
mkdir -p "$OUT"
whisper "$IN" --model "$MODEL" --output_dir "$OUT" --output_format all --word_timestamps True --max_line_width 42 --max_line_count 1
echo "Transcript written to $OUT (use the .srt or .json with make-planning-doc.py)"
