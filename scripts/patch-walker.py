"""Someone walks in front of the camera: replace the PICTURE of src a..b by the clean footage just before `ref`, played
backwards (pose matches), with a 5-frame blend back into the real footage. Voice untouched. Keeps video_orig.mp4.
usage: python3 scripts/patch-walker.py v59 58.36 59.74 57.95"""
import sys, subprocess, os, numpy as np
v, a, b, ref = sys.argv[1], *map(float, sys.argv[2:5]); d = f'public/{v}/source'; F = 30; W, H = 1080, 1920; B = 5
src = f'{d}/video_orig.mp4'
if not os.path.exists(src): os.rename(f'{d}/video.mp4', src)
A, Z, R = round(a * F), round(b * F), round(ref * F); n = Z - A + B; sz = W * H * 3 // 2
rd = lambda s, k: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', src, '-vf', f'select=between(n\\,{s}\\,{s+k-1})', '-vsync', '0', '-frames:v', str(k),
     '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], capture_output=True).stdout, np.uint8).reshape(k, sz)
clean = rd(R - n + 1, n)[::-1]; tail = rd(Z, B)
i = subprocess.Popen(['ffmpeg', '-v', 'error', '-nostdin', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
o = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', str(F), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-i', '-',
     '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', f'{d}/video.new.mp4'], stdin=subprocess.PIPE)
k = 0
while len(f := i.stdout.read(sz)) == sz:
    if A <= k < Z: f = clean[k - A].tobytes()
    elif Z <= k < Z + B:
        w = (k - Z + 1) / (B + 1); f = (clean[k - A] * (1 - w) + tail[k - Z] * w).astype(np.uint8).tobytes()
    o.stdin.write(f); k += 1
o.stdin.close(); o.wait(); os.replace(f'{d}/video.new.mp4', f'{d}/video.mp4'); print(v, k, 'frames, patched', A, Z)
