"""Speech islands: every burst of speech between real gaps with its exact edges and the words inside -> pick cut edges from this.
usage: python3 scripts/islands.py v54 [min_gap=0.10] [db=-45]"""
import sys, json, wave, numpy as np
v = sys.argv[1]; G = float(sys.argv[2]) if len(sys.argv) > 2 else 0.10; DB = float(sys.argv[3]) if len(sys.argv) > 3 else -45
w = wave.open(f'public/{v}/source/voice.wav'); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
h = sr // 100; d = 20 * np.log10(np.sqrt((a[:len(a) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9)
on = d > DB; isl = []; i = 0
while i < len(on):
    if on[i]:
        j = i
        while j < len(on) and on[j:j + int(G * 100) + 1].any(): j += 1
        if j - i > 3: isl.append([i / 100, j / 100, []])
        i = j
    else: i += 1
for s in json.load(open(f'data/{v}/transcript.json')):
    for x in s['words']:
        m = (x['s'] + x['e']) / 2
        k = min(isl, key=lambda c: max(c[0] - m, m - c[1], 0)); k[2].append(x['w'].strip())
print(v, ' '.join(f"[{a:.2f}-{b:.2f}] {' '.join(t) or '~'}" for a, b, t in isl))
