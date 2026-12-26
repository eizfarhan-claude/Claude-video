"""Seminar / stage footage -> talking-head source. Cuts one window out of a long recording, follows the speaker with a
smoothed 2x crop (head under the top band, body centred on x=540) and writes the usual public/<id>/source files.
usage: python3 scripts/prep-seminar.py v53 raw/src.MOV raw/a/voice.wav 358-392+596-672 [zoom=2.0]   (windows are joined)
       AUDIO=1 -> voice.wav only (transcribe while the video is still being prepared)
(voice.wav = the WHOLE recording already cleaned with prep-source.sh's audio chain, so all parts share one loudness)
All later times (config.json, transcript) are relative to the window start."""
import os, sys, subprocess, wave, pathlib, numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
vid, src, voice = sys.argv[1:4]
WIN = [tuple(map(float, w.split('-'))) for w in sys.argv[4].split('+')]
Z = float(sys.argv[5]) if len(sys.argv) > 5 else 2.0
HEAD_Y = 640                                # output y of the head centre (top band ends at 482)
GRADE = ("eq=contrast=1.05:saturation=1.04:gamma=1.16,colorbalance=rs=-0.02:bs=0.02:rm=-0.03:gm=0.005:bm=0.02,"
         "hqdn3d=1.5:1.5:4:4,unsharp=5:5:0.9:5:5:0.0")
out = pathlib.Path(f'public/{vid}/source'); out.mkdir(parents=True, exist_ok=True)
pathlib.Path(f'data/{vid}').mkdir(parents=True, exist_ok=True)
W, H = 1080, 1920
with wave.open(voice) as r, wave.open(str(out / 'voice.wav'), 'wb') as w:
    sr = r.getframerate(); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    for t0, t1 in WIN: r.setpos(int(t0 * sr)); w.writeframes(r.readframes(int(round((t1 - t0) * 30)) * sr // 30))
if os.environ.get('AUDIO') == '1': sys.exit(print(vid, 'voice ok'))
# 1. head position twice a second (hair + face-skin classes of the selfie segmenter, on the stage area only)
X0, X1, Y0, Y1 = 150, 950, 480, 1280
raw = b''.join(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-to', str(t1), '-i', src, '-an', '-vf',
                      f'fps=2,crop={X1-X0}:{Y1-Y0}:{X0}:{Y0},scale=512:512', '-frames:v', str(int((t1 - t0) * 2)), '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, check=True).stdout for t0, t1 in WIN)
fr = np.frombuffer(raw, np.uint8).reshape(-1, 512, 512, 3)
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path='raw/selfie_multiclass.tflite'), output_category_mask=True))
P = []
for f in fr:
    m = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=f.copy())).category_mask.numpy_view().reshape(512, 512)
    ys, xs = np.nonzero((m == 1) | (m == 3))
    P.append((np.median(xs), np.median(ys)) if len(xs) > 150 else (np.nan, np.nan))
P = np.array(P); s = (X1 - X0) / 512
for k in (0, 1):
    ok = ~np.isnan(P[:, k]); P[:, k] = np.interp(np.arange(len(P)), np.nonzero(ok)[0], P[ok, k])
hx, hy = X0 + P[:, 0] * s, Y0 + P[:, 1] * s
# 2. calm camera: median, then a 3 s gaussian -> no jitter, slow drift only
def calm(v):
    v = np.array([np.median(v[max(0, i - 4):i + 5]) for i in range(len(v))])
    g = np.exp(-0.5 * (np.arange(-18, 19) / 6) ** 2); g /= g.sum()
    return np.convolve(np.pad(v, 18, mode='edge'), g, 'valid')
hx = calm(hx); hy = np.full_like(hy, np.median(hy))
print(f'{vid}: head x {hx.min():.0f}-{hx.max():.0f}  y {hy[0]:.0f}', flush=True)
# 3. crop + grade
enc = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', GRADE,
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(out / 'video.mp4')], stdin=subprocess.PIPE)
base = tot = 0
for t0, t1 in WIN:
    n = int(round((t1 - t0) * 30)); k = int((t1 - t0) * 2)
    cx = np.interp(np.arange(n) / 30, np.arange(k) / 2 + 0.25, hx[base:base + k]); cy = hy[0]; base += k
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', src, '-an', '-vf', 'fps=30', '-frames:v', str(n), '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, bufsize=W * H * 3)
    for i in range(n):
        b = dec.stdout.read(W * H * 3)
        if len(b) < W * H * 3: sys.exit(f'{vid}: decode ended early at {i}/{n}')
        f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        x0 = float(np.clip(cx[i] - W / 2 / Z, 0, W - W / Z)); y0 = float(np.clip(cy - HEAD_Y / Z, 0, H - H / Z))
        M = np.float32([[Z, 0, -x0 * Z], [0, Z, -y0 * Z]])
        enc.stdin.write(cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).tobytes()); tot += 1
    dec.wait()
enc.stdin.close(); enc.wait()
print(vid, 'seminar source ok', tot, 'frames')
