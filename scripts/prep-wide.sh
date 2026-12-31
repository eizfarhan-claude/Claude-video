#!/usr/bin/env bash
# Landscape (YouTube 1920x1080) prep. FLIP=1 un-mirrors selfie-camera clips (check the shirt logo reads correctly).
# usage: FLIP=1 scripts/prep-wide.sh <id> raw/x.MOV -> public/<id>/source/video.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
ID="$1"; IN="$2"; OUT="public/$ID/source"; mkdir -p "$OUT"
F=""; [ "${FLIP:-0}" = 1 ] && F="hflip,"
ffmpeg -y -v error -i "$IN" -an -vf "${F}scale=1920:1080:flags=lanczos,fps=30,eq=contrast=1.06:saturation=1.03:brightness=0.02,colorbalance=rm=-0.01:bm=0.012:rh=-0.005:bh=0.008,unsharp=5:5:0.6:5:5:0.0" \
  -c:v libx264 -preset veryfast -crf 16 -g 15 -pix_fmt yuv420p "$OUT/tmp.mp4"
mv "$OUT/tmp.mp4" "$OUT/video.mp4"
echo "$ID wide ok"
