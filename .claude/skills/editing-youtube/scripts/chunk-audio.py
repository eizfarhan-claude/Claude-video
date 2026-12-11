"""Split a 16 kHz mono wav into ~14-25 s chunks at the quietest points (whisper.cpp stalls on long files).
Writes <outdir>/k000.wav ... (each with 0.3 s silence in front) and <outdir>/bounds.data (chunk edges, s).
usage: python3 chunk-audio.py voice16k.wav <outdir> [min_s=14] [max_s=25]"""
import sys, json, wave, subprocess, os
import numpy as np

wav, out = sys.argv[1:3]
lo_s = float(sys.argv[3]) if len(sys.argv) > 3 else 14
hi_s = float(sys.argv[4]) if len(sys.argv) > 4 else 25
os.makedirs(out, exist_ok=True)
w = wave.open(wav)
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
n = len(a) // 160
db = 20 * np.log10(np.sqrt((a[:n * 160].reshape(n, 160) ** 2).mean(1)) / 32768 + 1e-9)
sm = np.convolve(db, np.ones(15) / 15, 'same')
T = n / 100
b = [0.0]
while T - b[-1] > hi_s:
    i0, i1 = int((b[-1] + lo_s) * 100), int((b[-1] + hi_s) * 100)
    b.append((i0 + int(np.argmin(sm[i0:i1]))) / 100)
b.append(T)
json.dump(b, open(f'{out}/bounds.data', 'w'))
for k in range(len(b) - 1):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(b[k]), '-to', str(b[k + 1]), '-i', wav,
                    '-af', 'adelay=300:all=1,apad=pad_dur=0.3', f'{out}/k{k:03d}.wav'], check=True)
print(len(b) - 1, 'chunks')
