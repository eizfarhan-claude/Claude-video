"""Transcribe the first 3 s of every clip ALONE (no stutter prompt) and compare with the captions: shows real leftover
"okey / so / ha / dan" at clip starts, which qa-stutter.py tends to invent. Also prints the level just after each clip start/end.
usage: python3 scripts/qa-starts.py v57 [v58 ...]"""
import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-6) if len(s) else -99
for v in sys.argv[1:]:
    edl = json.load(open(f'src/videos/{v}/edl.json')); fps = edl['fps']; caps = json.load(open(f'src/videos/{v}/captions.json'))
    w = wave.open(f'public/{v}/source/voice.wav'); sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    print('#####', v); t = 0.0; P = np.zeros(6400, np.float32)
    for c in edl['clips']:
        s, d = c['srcFrom'] / fps, c['durationInFrames'] / fps
        seg = a[int(s * sr):int((s + d) * sr)]; x = seg[:int(3 * sr)][::3]
        segs, _ = m.transcribe(np.concatenate([P, x, P]), language='ms', beam_size=5, condition_on_previous_text=False, temperature=0.0)
        said = ' '.join(q.text.strip() for q in segs)
        cap = ' '.join(k['text'] for k in caps if t - 0.1 <= k['start'] < t + min(d, 3) - 0.1)
        n = int(.04 * sr)
        print(f'{t:6.2f} src {s:7.2f}-{s+d:7.2f} | in {db(seg[:n]):4.0f} out {db(seg[-n:]):4.0f} dB | HEARD: {said}\n{"":44}| CAPTN: {cap}')
        t += d
