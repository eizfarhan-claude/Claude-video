#!/bin/bash
# Portrait TikTok source with the ORIGINAL room (no studio plate): same window and frame numbers as public/<id>t.
# usage: scripts/tt-room.sh v68   -> public/v68r/source/video.mp4 + fg/ (alpha borrowed from public/v68t/fg)
set -e; id=$1; out=public/${id}r; mkdir -p $out/source $out/fg
ffmpeg -v error -y -i public/$id/source/video_room.mp4 -an -vf "crop=608:1080:${TTX:-560}:0,scale=1080:1920:flags=lanczos,curves=all='0/0 0.25/0.33 0.5/0.62 0.75/0.84 1/1',eq=saturation=0.97:contrast=1.03,unsharp=5:5:0.5:5:5:0" \
  -c:v libx264 -preset veryfast -crf 17 -g 15 -pix_fmt yuv420p -movflags +faststart $out/source/video.mp4
python3 - $id <<'P'
import cv2,glob,os,sys,numpy as np
i=sys.argv[1]; fs=sorted(int(os.path.basename(f)[:-5]) for f in glob.glob(f'public/{i}t/fg/*.webp')); cap=cv2.VideoCapture(f'public/{i}r/source/video.mp4'); pos=-1
for n in fs:
    if n!=pos: cap.set(1,n)
    im=cap.read()[1]; pos=n+1
    a=cv2.imread(f'public/{i}t/fg/{n}.webp',-1)[...,3]
    if a.shape!=im.shape[:2]: a=cv2.resize(a,im.shape[1::-1])
    cv2.imwrite(f'public/{i}r/fg/{n}.webp',np.dstack([im,a]),[cv2.IMWRITE_WEBP_QUALITY,92])
print('fg',len(fs))
P
