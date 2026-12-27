"""Take stutters / repeated lines out of a finished cut: removes SOURCE intervals from the current EDL, snapping each new edge to
the quietest frame within +-3 frames, rewrites config ranges + edl.json (captions: run remap-captions.py after).
usage: python3 scripts/recut.py v54 <old_edl.json> 29.73-30.32 32.76-33.46 ...   ("=" before a number: use that edge exactly; "48.03>47.93" moves a clip start)"""
import sys, json, wave, numpy as np
vid, src, cuts = sys.argv[1], sys.argv[2], sys.argv[3:]
e = json.load(open(src)); F = e['fps']
w = wave.open(f'public/{vid}/source/voice.wav'); sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
def db(fr, d=.012):
    t = fr / F; x = a[int((t - d) * sr):int((t + d) * sr)]; return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-6)
def snap(s):
    if s.startswith('='): return round(float(s[1:]) * F)
    f = round(float(s) * F); return min(range(f - 3, f + 4), key=lambda k: db(k) + abs(k - f) * .8)
clips = [(c['section'], c['srcFrom'], c['srcFrom'] + c['durationInFrames']) for c in e['clips']]
for c in [c for c in cuts if '>' in c]:      # "48.03>47.93" moves a clip START
    p, q = (round(float(x) * F) for x in c.split('>')); assert any(abs(x - p) <= 1 for _, x, _ in clips), c
    clips = [(s, q if abs(x - p) <= 1 else x, y) for s, x, y in clips]
for c in [c for c in cuts if '>' not in c]:
    p, q = map(snap, c.split('-')); out = []
    print(f'  {vid} cut {p/F:.2f} ({db(p):.0f}dB) - {q/F:.2f} ({db(q):.0f}dB)')
    for s, x, y in clips:
        if q <= x or p >= y: out.append((s, x, y)); continue
        if p - x >= 5: out.append((s, x, p))
        if y - q >= 5: out.append((s, q, y))
    clips = out
t = 0; new = []
for s, x, y in clips: new.append({'section': s, 'srcFrom': x, 'durationInFrames': y - x, 'outFrom': t}); t += y - x
print(f"{vid}: {e['durationInFrames']/F:.1f}s -> {t/F:.1f}s, {len(new)} clips")
e.update(clips=new, durationInFrames=t); e['words'] = []
json.dump(e, open(f'src/videos/{vid}/edl.json', 'w'), ensure_ascii=False, indent=1)
p = f'data/{vid}/config.json'; c = json.load(open(p)); c['ranges'] = [[s, f'{x/F:.3f}!', f'{y/F:.3f}!'] for s, x, y in clips]; c['max_gap'] = 9
json.dump(c, open(p, 'w'), ensure_ascii=False, indent=1)
