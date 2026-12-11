"""Merge chunked whisper.cpp DTW JSON (k000.wav.json ...) into one word list with source times.
Chunks were cut at bounds.data[k] with 0.3 s of silence padding in front.
usage: python3 scripts/merge-dtw-chunks.py <chunk_dir> out.json"""
import sys, json, os

D, out = sys.argv[1:3]
bounds = json.load(open(f'{D}/bounds.data'))
words = []
for k in range(len(bounds) - 1):
    f = f'{D}/k{k:03d}.wav.json'
    if not os.path.exists(f):
        break
    off = bounds[k] - 0.3
    cw = []
    for seg in json.load(open(f))['transcription']:
        for tk in seg['tokens']:
            tx = tk['text']
            if tx.startswith('[_') or tx.startswith('<|'):
                continue
            t_off = tk['offsets']['from'] / 1000
            t_dtw = tk['t_dtw'] / 100 if tk['t_dtw'] >= 0 else t_off
            t = min(t_off, t_dtw) if abs(t_off - t_dtw) < 0.6 else t_dtw
            t = max(bounds[k], off + t)
            to = off + tk['offsets']['to'] / 1000
            if tx.strip() in '.,?!' and cw:
                cw[-1]['text'] += tx.strip(); continue
            if tx.startswith(' ') or not cw:
                cw.append({'text': tx.strip(), 'start': t, 'tok_end': to})
            else:
                cw[-1]['text'] += tx; cw[-1]['tok_end'] = to
    for w in cw:
        w['tok_end'] = min(w['tok_end'], bounds[k + 1])
    words += [w for w in cw if w['text']]
for a, b in zip(words, words[1:]):
    if b['start'] <= a['start']:
        b['start'] = a['start'] + 0.02
for k, w in enumerate(words):
    nxt = words[k + 1]['start'] if k + 1 < len(words) else w['start'] + 0.6
    w['end'] = round(min(nxt, max(w['start'] + 0.08, w.pop('tok_end'))), 2)
    w['start'] = round(w['start'], 2)
json.dump(words, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(words), 'words up to', words[-1]['end'] if words else 0)
