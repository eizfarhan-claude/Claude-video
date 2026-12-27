"""Phrase-level caption fixes after a re-cut. File: {"v54": [["old phrase","new phrase"], ...]}; old phrase = consecutive caption words
(case/punctuation-insensitive, first match); its time span is shared out over the new words. Also copies captions into edl.words.
usage: python3 scripts/cap-phrase.py fixes.json"""
import json, sys, re
n = lambda s: re.sub(r'[^\w%\-]', '', s.lower())
for v, ops in json.load(open(sys.argv[1])).items():
    p = f'src/videos/{v}/captions.json'; W = json.load(open(p))
    for old, new in ops:
        o = [n(x) for x in old.split()]; k = next((i for i in range(len(W)) if [n(w['text']) for w in W[i:i+len(o)]] == o), None)
        if k is None: print('!! NOT FOUND', v, old); continue
        g = W[k:k+len(o)]; ws = new.split(); s, e = g[0]['start'], g[-1]['end']; L = sum(len(x)+1 for x in ws) or 1; c = 0; out = []
        for x in ws:
            a = s+(e-s)*c/L; c += len(x)+1
            out.append({'text': x, 'start': round(a, 3), 'end': round(s+(e-s)*c/L, 3), 'section': min(g, key=lambda w: abs(w['start']-a))['section']})
        W[k:k+len(o)] = out
    json.dump(W, open(p, 'w'), ensure_ascii=False, indent=1)
    q = f'src/videos/{v}/edl.json'; E = json.load(open(q)); E['words'] = W; json.dump(E, open(q, 'w'), ensure_ascii=False, indent=1)
    print(v, ' '.join(w['text'] for w in W), '\n')
