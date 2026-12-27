"""Natural pacing: give the pauses back that tight cutting removed (owner, seminar batch: "cutting jangan rapat sangat, nampak lebih nature").
Only SILENCE around each join is restored (never speech, so removed stutters stay out): a silent gap up to MAX s becomes uncut footage,
a longer one keeps MAX s, and a join over removed speech gets up to 0.35 s after and 0.25 s before. Captions: remap-captions.py after.
usage: python3 scripts/loosen.py <old_edl_dir> v53 [v54 ...]   (reads <dir>/<id>/edl.json, writes src/videos/<id>/edl.json + config)"""
import sys, json, wave, numpy as np
D, MAX, POST, PRE, TH = sys.argv[1], .8, .35, .25, -45
for v in sys.argv[2:]:
    e = json.load(open(f'{D}/{v}/edl.json')); F = e['fps']; w = wave.open(f'public/{v}/source/voice.wav'); sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.; h = sr // F
    L = 20 * np.log10(np.sqrt(np.mean(a[:len(a) // h * h].reshape(-1, h) ** 2, 1)) + 1e-6)
    C = [[c['section'], c['srcFrom'], c['srcFrom'] + c['durationInFrames']] for c in e['clips']]
    old = sum(y - x for _, x, y in C); starts = sorted(x for _, x, _ in C); ends = sorted(y for _, _, y in C); full = 0
    for i in range(len(C) - 1):
        p, q = C[i], C[i + 1]; g = q[1] - p[2]
        if g <= 0 and g > -2: continue
        lim = min([x for x in starts if x >= p[2]] or [len(L)]); f = p[2]
        while f < lim and f < len(L) and L[f] < TH: f += 1
        lo = max([y for y in ends if y <= q[1]] or [0]); b = q[1]
        while b > lo and L[b - 1] < TH: b -= 1
        if 0 < g and f >= q[1]:                       # pure silence between the clips
            if g <= MAX * F: p[2] = q[1]; full += 1; continue
            p[2] += round((MAX - PRE) * F); q[1] -= round(PRE * F); continue
        r = f - p[2]; s = q[1] - b; k = lambda n: max(0, n - 1)
        p[2] += min(k(r), round(POST * F)); q[1] -= min(k(s), round(PRE * F))
    M = [C[0]]
    for c in C[1:]:
        if c[0] == M[-1][0] and c[1] == M[-1][2]: M[-1][2] = c[2]
        else: M.append(c)
    t = 0; out = []
    for s, x, y in M: out.append({'section': s, 'srcFrom': x, 'durationInFrames': y - x, 'outFrom': t}); t += y - x
    cuts = sum(1 for p, q in zip(M, M[1:]) if q[1] != p[2])
    print(f'{v}: {old/F:.1f}s -> {t/F:.1f}s, visible cuts {len(C)-1} -> {cuts}')
    e.update(clips=out, durationInFrames=t); json.dump(e, open(f'src/videos/{v}/edl.json', 'w'), ensure_ascii=False, indent=1)
    p = f'data/{v}/config.json'; c = json.load(open(p)); c['ranges'] = [[s, f'{x/F:.3f}!', f'{y/F:.3f}!'] for s, x, y in M]; json.dump(c, open(p, 'w'), ensure_ascii=False, indent=1)
