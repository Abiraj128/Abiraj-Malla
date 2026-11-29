#!/usr/bin/env bash
# Synthesizes a small, license-free SFX kit with ffmpeg (no downloads).
# Usage: scripts/make-sfx.sh [outdir]   (default: remotion-template/public/sfx)
set -euo pipefail
OUT="${1:-$(dirname "$0")/../remotion-template/public/sfx}"
mkdir -p "$OUT"
ff() { ffmpeg -hide_banner -loglevel error -y "$@"; }

# whoosh: band-passed noise sweeping up then fading — scene transitions
ff -f lavfi -i "anoisesrc=d=0.45:c=pink:a=0.9" -af "bandpass=f=900:width_type=o:w=2,afade=t=in:d=0.18,afade=t=out:st=0.2:d=0.25,volume=2.2" -ar 48000 "$OUT/whoosh.wav"
# pop: short pitched blip — element entrances
ff -f lavfi -i "sine=f=620:d=0.09" -af "asetrate=48000*1.0,aresample=48000,afade=t=in:d=0.005,afade=t=out:st=0.02:d=0.07,volume=1.6" "$OUT/pop.wav"
# click: tiny UI tick — underline / selections
ff -f lavfi -i "sine=f=2400:d=0.03" -af "afade=t=out:st=0.005:d=0.025,volume=1.2" -ar 48000 "$OUT/click.wav"
# snap: tight transient — back to a-roll
ff -f lavfi -i "anoisesrc=d=0.07:c=white:a=1" -af "highpass=f=2500,afade=t=out:st=0.01:d=0.06,volume=1.4" -ar 48000 "$OUT/snap.wav"
# riser: rising tone — graphs, growth, build-ups
ff -f lavfi -i "aevalsrc='0.35*sin(2*PI*(200+900*t*t)*t)':d=1.2:s=48000" -af "afade=t=in:d=0.3,afade=t=out:st=0.9:d=0.3" "$OUT/riser.wav"
# ding: bright bell — CTA / payoff
ff -f lavfi -i "aevalsrc='0.5*sin(2*PI*1320*t)*exp(-5*t)+0.25*sin(2*PI*1980*t)*exp(-7*t)':d=0.9:s=48000" "$OUT/ding.wav"
# type: keyboard tick — script / prompt typing
ff -f lavfi -i "anoisesrc=d=0.025:c=white:a=0.8" -af "bandpass=f=3500,afade=t=out:st=0.005:d=0.02,volume=1.5" -ar 48000 "$OUT/type.wav"
# cash: two quick rising blips — money moments
ff -f lavfi -i "aevalsrc='0.4*sin(2*PI*(1000+600*gte(t,0.07))*t)*exp(-12*mod(t,0.07))':d=0.2:s=48000" "$OUT/cash.wav"
echo "SFX written to $OUT:"; ls "$OUT"
