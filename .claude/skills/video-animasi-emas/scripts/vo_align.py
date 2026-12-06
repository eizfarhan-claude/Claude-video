"""Padankan ayat VO dengan jeda dalam audio.
Guna: python3 vo_align.py vo_lines.txt sil.txt <tempoh_audio_saat>
vo_lines.txt = satu ayat setiap baris (ikut skrip VO)
sil.txt      = "mula tamat" setiap jeda (dari ffmpeg silencedetect)
Output: segs.json [(mula, tamat), ...] satu untuk setiap ayat."""
import sys, json
import numpy as np
L = [l.strip() for l in open(sys.argv[1]) if l.strip()]
end = float(sys.argv[3])
S = [tuple(map(float, l.split())) for l in open(sys.argv[2]) if l.strip()]
S = [s for s in S if s[0] > 0.3 and s[1] < end]
mids = [(a + b) / 2 for a, b in S]; gaps = [b - a for a, b in S]
n = len(L); c = np.array([len(x) + 12 for x in L], float)
exp = np.cumsum(c) / c.sum() * end
K = len(mids); INF = 1e18
dp = [[INF] * K for _ in range(n - 1)]; bk = [[-1] * K for _ in range(n - 1)]
for j in range(K): dp[0][j] = (mids[j] - exp[0]) ** 2 - 6 * gaps[j]
for i in range(1, n - 1):
    for j in range(K):
        best = INF; bj = -1
        for k in range(j):
            if dp[i - 1][k] < best: best = dp[i - 1][k]; bj = k
        if bj >= 0: dp[i][j] = best + (mids[j] - exp[i]) ** 2 - 6 * gaps[j]; bk[i][j] = bj
j = int(np.argmin(dp[n - 2])); B = []
for i in range(n - 2, -1, -1): B.append(j); j = bk[i][j]
B = B[::-1]
segs = []; prev = 0.0
for b in B:
    segs.append((prev, S[b][0])); prev = S[b][1]
segs.append((prev, end))
for (a, b), l in zip(segs, L): print(f"{a:6.2f} {b:6.2f} {b-a:5.2f} {l}")
json.dump(segs, open('segs.json', 'w'))
