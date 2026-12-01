"""whisper.cpp `-ojf -dtw large.v3 -nfa` JSON -> word list [{text,start,end}] with onset-accurate starts.
A word's start = min(token offset, DTW time) of its first token; its end = the next word's start (capped).
usage: python3 scripts/dtw-words.py dtw.json out.json"""
import sys, json

d = json.load(open(sys.argv[1]))
words = []
for seg in d['transcription']:
    for tk in seg['tokens']:
        tx = tk['text']
        if tx.startswith('[_') or tx.startswith('<|'):
            continue
        t_off = tk['offsets']['from'] / 1000
        t_dtw = tk['t_dtw'] / 100 if tk['t_dtw'] >= 0 else t_off
        t = min(t_off, t_dtw) if abs(t_off - t_dtw) < 0.6 else t_dtw
        if tx.startswith(' ') or not words or tx.strip() == '':
            if tx.strip() in '.,?!' and words:
                words[-1]['text'] += tx.strip(); continue
            words.append({'text': tx.strip(), 'start': round(t, 2), 'tok_end': tk['offsets']['to'] / 1000})
        else:
            words[-1]['text'] += tx
            words[-1]['tok_end'] = tk['offsets']['to'] / 1000
words = [w for w in words if w['text']]
for a, b in zip(words, words[1:]):
    if b['start'] < a['start']:
        b['start'] = a['start'] + 0.02
for k, w in enumerate(words):
    nxt = words[k + 1]['start'] if k + 1 < len(words) else w['start'] + 0.6
    w['end'] = round(min(nxt, max(w['start'] + 0.08, w.pop('tok_end'))), 2)
json.dump(words, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(words), 'words')
