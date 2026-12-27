#!/usr/bin/env bash
# Cover frame for wide seminar shots: crop round the face, enlarge, brighten.
# scripts/cover-crop.sh <id> <frame> <faceX> <faceY> [cropW=680]  -> public/covers/<id>.png
set -euo pipefail
cd "$(dirname "$0")/.."
W=${5:-680}; H=$((W*16/9/2*2)); X=$(($3-W/2)); Y=$(($4-H*35/100)); [ $X -lt 0 ] && X=0; [ $Y -lt 0 ] && Y=0
mkdir -p public/covers
ffmpeg -nostdin -y -v error -i "public/$1/source/video.mp4" -vf "select=eq(n\,$2),crop=$W:$H:$X:$Y,scale=1080:1920:flags=lanczos,curves=all='0/0 0.25/0.36 0.5/0.64 1/1',unsharp=5:5:0.7" -frames:v 1 "public/covers/$1.png"
