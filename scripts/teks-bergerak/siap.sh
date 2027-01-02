#!/bin/bash
# Render dua versi + bawa suara ke -15 LUFS.  siap.sh skrip.json VIDEO KELUARAN   -> KELUARAN_TikTok.mp4 (1080x1920), KELUARAN_YouTube.mp4 (1920x1080)
set -e; D=$(cd "$(dirname "$0")" && pwd); J=$1; V=$2; O=$3; W=$(mktemp -d)
for m in TikTok YouTube; do
  if [ $m = YouTube ]; then export WIDE=1; else unset WIDE; fi
  mkdir -p $W/$m; python3 "$D/teks_bergerak.py" "$J" "$V" $W/$m render $W/$m.mp4
  I=$(ffmpeg -hide_banner -i $W/$m.mp4 -vn -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | grep -oE "\-?[0-9.]+" | head -1)
  ffmpeg -v error -y -i $W/$m.mp4 -c:v copy -af "volume=$(python3 -c "print(round(-15-($I),2))")dB,alimiter=limit=0.82:level=false" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "${O}_$m.mp4"
  echo "${O}_$m.mp4"; ffmpeg -hide_banner -i "${O}_$m.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "Duration|^ +I:|^ +Peak:"
done; rm -rf $W
