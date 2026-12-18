"""Apply hand fixes to src/videos/<id>/captions.json from data/<id>/caption_ops.json (re-runnable after build-captions).
ops: [["set", t, "old", "new"], ["del", t, "old"], ["ins", t_after, "new"]]  — t = output start (nearest within ±1 s) of the word.
usage: caption-ops.py v43"""
import json, sys
vid = sys.argv[1]; p = f'src/videos/{vid}/captions.json'
W = json.load(open(p)); ops = json.load(open(f'data/{vid}/caption_ops.json'))
def find(t, old):
    c = [i for i, w in enumerate(W) if abs(w['start'] - t) <= 1.0 and w['text'].strip('.,?!').lower() == old.strip('.,?!').lower()]
    if not c: sys.exit(f'!! not found: {old}@{t}')
    return min(c, key=lambda i: abs(W[i]['start'] - t))
for op in ops:
    if op[0] == 'set': W[find(op[1], op[2])]['text'] = op[3]
    elif op[0] == 'del': W.pop(find(op[1], op[2]))
    elif op[0] == 'ins':
        i = find(op[1], op[2]); w = W[i]
        W.insert(i + 1, {'text': op[3], 'start': w['end'], 'end': w['end'] + 0.2, 'section': w['section']})
json.dump(W, open(p, 'w'), ensure_ascii=False, indent=1)
print(vid, ' '.join(w['text'] for w in W))
