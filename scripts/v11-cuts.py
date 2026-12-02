"""Build data/v11/youtube.json (round 2: drop every "So", fillers, stutters, false starts and dead air)
from the DTW word list data/v11/words_dtw.json.
usage: python3 scripts/v11-cuts.py"""
import json, re

ws = json.load(open('data/v11/words_aligned.json'))
base = json.load(open('data/v11/youtube.json'))
norm = lambda t: re.sub(r'[^\w-]', '', t.lower())
N = len(ws)
END_TEXT = 'nanti.'  # "...sesi online nanti." (20:51)
end_word = max(i for i, w in enumerate(ws) if w['start'] < 1251.2 and norm(w['text']) == 'nanti')

drop = set()
# 1) fillers everywhere: so / alright / okey (except acknowledgement "okey baik", "okey silakan", "okey dapat")
KEEP_AFTER = {'baik', 'silakan', 'dapat'}
for i, w in enumerate(ws[:end_word + 1]):
    t = norm(w['text'])
    nxt = norm(ws[i + 1]['text']) if i + 1 < N else ''
    if t in ('so', 'alright', 'allright', 'aa', 'eh', 'haa', 'ha', 'emm', 'erm'):
        drop.add(i)
    elif t in ('okey', 'okay', 'ok') and nxt not in KEEP_AFTER:
        drop.add(i)
# 2) immediate repeats (stutter): w w -> drop first; also 2- and 3-word repeats
for n in (3, 2, 1):
    for i in range(end_word + 1 - 2 * n):
        a = [norm(x['text']) for x in ws[i:i + n]]
        b = [norm(x['text']) for x in ws[i + n:i + 2 * n]]
        if a == b and all(a) and not any(k in drop for k in range(i, i + n)):
            if a in (['belajar'],):  # rhetorical "belajar, belajar dan belajar"
                continue
            drop.update(range(i, i + n))

# 3) manual: false starts, repeated sentences, side talk. (i, j, expected text)
MANUAL = json.load(open('data/v11/manual_cuts.json'))
for i, j, exp in MANUAL:
    got = ' '.join(x['text'] for x in ws[i:j + 1])
    assert got == exp, (i, j, exp, got)
    drop.update(range(i, j + 1))
for i in json.load(open('data/v11/keep_words.json')):
    drop.discard(i)
# Cik Farhana's dialogue is kept in full: no word or audio cut inside these word ranges
PROTECT = json.load(open('data/v11/protect.json'))
P_T = []
for a, b, _ in PROTECT:
    drop.difference_update(range(a, b + 1))
    P_T.append((ws[a]['a_start'] - 0.05, ws[b]['a_end'] + 0.02))

# merge to ranges
cuts, run = [], None
for i in range(end_word + 1):
    if i in drop:
        run = [i, i] if run is None else [run[0], i]
    elif run:
        cuts.append(run); run = None
if run:
    cuts.append(run)
cfg = dict(base)
cfg.update({'words': 'data/v11/words_aligned.json', 'boundary': 'aligned', 'start_word': 0, 'end_word': end_word,
            'max_pause': 0.28, 'pause_head': 0.1, 'pause_tail': 0.12})
cfg['cuts'] = [[i, j, ' '.join(x['text'] for x in ws[i:j + 1]), 'words'] for i, j in cuts]
# explicit audio cuts where Whisper merged a spoken repeat into one phrase (verified in round 1)
tf = lambda v: float(str(v).rstrip('!'))
for a, b in json.load(open('data/v11/audio_only_cuts.json')):
    if any(tf(a) < y and tf(b) > x for x, y in P_T):
        print('skip audio cut inside protected dialogue', a, b); continue
    cfg['cuts'].append([0, -1, '', [a, b]])
cfg['word_fix'] = json.load(open('data/v11/word_fix_dtw.json'))
for f in [[r"\bpublic go\b", "Public Gold"], [r"\bpenyipat\b", "penyimpan"], [r"\btoolset\b", "tool set"],
          [r"\bpertamalah\b", "pertama lah"], [r"\bsayalah\b", "saya lah"], [r"\bdiorang\b", "dia orang"]]:
    if f not in cfg['fixes']:
        cfg['fixes'].append(f)
json.dump(cfg, open('data/v11/youtube.json', 'w'), ensure_ascii=False, indent=1)
print(len(cfg['cuts']), 'cuts;', len(drop), 'words dropped; end word', end_word, ws[end_word])
