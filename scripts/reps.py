"""Find adjacent repeated letter sequences (stutters) in the phonetic decode that the kept transcript
does not explain. usage: python3 reps.py <S> words_aligned.json"""
import json, sys, re
S, wpath = sys.argv[1:3]
ph = json.load(open(f'{S}/phon.json'))
ws = json.load(open(wpath))
iv = json.load(open(f'{S}/out11/keep.json'))['intervals']
norm = lambda t: re.sub(r'[^a-z]', '', t.lower())


def ed(t):
    acc = 0
    for s, e in iv:
        if s <= t < e:
            return acc + t - s
        if t < s:
            return None
        acc += e - s


def src(x):
    acc = 0
    for s, e in iv:
        if x < acc + e - s:
            return s + x - acc
        acc += e - s


kept = []
for w in ws:
    a, b = ed(w['a_start'] + 0.01), ed(w['a_end'] - 0.01)
    if a is not None and b is not None:
        kept.append((a, b, w['text']))
s = ''.join(c for c, _, _ in ph)
T = [(t0, t1) for _, t0, t1 in ph]
found = []
i = 0
while i < len(s):
    hit = None
    for L in range(10, 2, -1):
        if i + 2 * L <= len(s) and s[i:i + L] == s[i + L:i + 2 * L]:
            dur = T[i + L - 1][1] - T[i][0]
            if dur >= 0.12 and len(set(s[i:i + L])) > 1:
                hit = L
                break
    if hit:
        L = hit
        t0, tm, t1 = T[i][0], T[i + L][0], T[i + 2 * L - 1][1]
        ctxw = [k for k in kept if k[1] > t0 - 0.6 and k[0] < t1 + 0.6]
        joined = ''.join(norm(k[2]) for k in ctxw)
        if s[i:i + L] * 2 not in joined:
            ctx_txt = ' '.join(k[2] for k in ctxw)
            found.append((t0, tm, t1, s[i:i + L], ctx_txt, s[max(0, i - 12):i + 2 * L + 12]))
        i += L
    else:
        i += 1
for t0, tm, t1, r, c, raw in found:
    print(f'ed={t0:7.2f}-{t1:7.2f} src={src(t0):8.2f} rep="{r}" | {c} | raw:{raw}')
print(len(found), 'candidates')
