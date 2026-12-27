"""Hand fixes to captions by word index (print the indexes first: cap-edit.py v55).
data/<id>/caption_edit.json = [["35-37","golongan yang"], ["18",""], ...]  — index range -> new text ("" deletes; time is shared out).
Always applied to captions.raw (saved on first run), so it is re-runnable. usage: cap-edit.py v55 [...]"""
import json, os, sys
for v in sys.argv[1:]:
    p, raw, ed = f'src/videos/{v}/captions.json', f'data/{v}/captions_raw.json', f'data/{v}/caption_edit.json'
    if not os.path.exists(raw): open(raw, 'w').write(open(p).read())
    W = json.load(open(raw)); E = json.load(open(ed)) if os.path.exists(ed) else []
    rep = {}
    for r, t in E:
        a, b = (map(int, r.split('-')) if '-' in r else (int(r), int(r))); g = W[a:b + 1]; n = t.split(); s, e = g[0]['start'], g[-1]['end']
        L = sum(len(x) + 1 for x in n) or 1; c = 0; out = []
        for x in n:
            m = s + (e - s) * (c / L); sec = next((w['section'] for w in g if m < w['end']), g[-1]['section'])
            out.append({'text': x, 'start': round(m, 3), 'end': round(s + (e - s) * ((c + len(x) + 1) / L), 3), 'section': sec}); c += len(x) + 1
        rep[a] = (b, out)
    o, i = [], 0
    while i < len(W):
        if i in rep: o += rep[i][1]; i = rep[i][0] + 1
        else: o.append(W[i]); i += 1
    for a, b in zip(o, o[1:]):
        if a['text'].lower() == 'public' and b['text'].lower().startswith('gold'): a['text'] = 'Public'; b['text'] = 'G' + b['text'][1:]
    json.dump(o, open(p, 'w'), ensure_ascii=False, indent=0)
    print(v, ' '.join(w['text'] for w in o))
