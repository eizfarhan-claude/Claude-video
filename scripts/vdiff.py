"""Compare a verbatim re-transcription of the edited audio against the kept words.
Extra words (insertions) are stutters / fillers still audible. Prints edited + source times.
usage: python3 vdiff.py <S> words_aligned.json"""
import json, sys, re, difflib, os
S, wpath = sys.argv[1:3]
ws = json.load(open(wpath))
iv = json.load(open(f'{S}/out11/keep.json'))['intervals']
b = json.load(open(f'{S}/vb/bounds.data'))
norm = lambda t: re.sub(r'[^a-z0-9]', '', t.lower())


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
for i, w in enumerate(ws):
    m = (w['a_start'] + w['a_end']) / 2
    x = ed(m)
    if x is not None and norm(w['text']):
        kept.append((x, norm(w['text']), i))
FILL = re.compile(r'^(e+r+m*|e+m+|h?m+|u+m+|u+h+|a+h*|e+h*|so|okey|okay|ok|alright)$')
for k in range(len(b) - 1):
    f = f'{S}/vb/k{k:03d}.wav.json'
    if not os.path.exists(f):
        continue
    hyp = []
    for seg in json.load(open(f))['transcription']:
        for tk in seg['tokens']:
            tx = tk['text']
            if tx.startswith('[_') or tx.startswith('<|'):
                continue
            t = b[k] - 0.3 + max(tk['t_dtw'], tk['offsets']['from'] / 10) / 100
            if tx.startswith(' ') or not hyp:
                hyp.append([tx.strip(), t])
            else:
                hyp[-1][0] += tx
    hyp = [(norm(h[0]), h[1], h[0]) for h in hyp if norm(h[0])]
    exp = [x for x in kept if b[k] <= x[0] < b[k + 1]]
    sm = difflib.SequenceMatcher(None, [e[1] for e in exp], [h[0] for h in hyp], autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op in ('insert', 'replace') and (j2 - j1) > (i2 - i1):
            ins = hyp[j1:j2]
            words = [h[0] for h in ins]
            ctx_prev = hyp[j1 - 1][0] if j1 else ''
            ctx_next = hyp[j2][0] if j2 < len(hyp) else ''
            rep = any(wd in (ctx_prev, ctx_next) or (len(wd) >= 2 and (ctx_next.startswith(wd) or ctx_prev.startswith(wd))) for wd in words)
            fil = any(FILL.match(wd) for wd in words)
            tag = ('REP ' if rep else '') + ('FIL ' if fil else '')
            if not tag:
                tag = 'ins '
            t = ins[0][1]
            ctx = ' '.join(h[2] for h in hyp[max(0, j1 - 4):j2 + 4])
            exptxt = ' '.join(e[1] for e in exp[i1:i2])
            print(f'{tag:9s} ed={t:7.2f} src={src(t):8.2f} [{" ".join(words)}] exp=[{exptxt}] | {ctx}')
