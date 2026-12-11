"""Build data/<id>/youtube.json: drop every "So"/filler, stutters (immediate repeats), manual cuts and
exact audio cuts, while keeping the guest's dialogue (protect.json) untouched.

usage: python3 make-cuts.py data/<id> [END]
  END = last source second to keep (e.g. 1251.2) or a word index (e.g. w3031) for the final word

Reads from data/<id>/:
  words_aligned.json   word list with a_start/a_end (ctc-align.py)
  youtube.json         base config (copy templates/youtube.json first, then set layout/crops)
  manual_cuts.json     [[i, j, "exact text of words i..j"], ...]  false starts, repeated sentences
  keep_words.json      [i, ...]   words the auto rules must NOT drop (optional)
  audio_only_cuts.json [[a, b], ...] source seconds; "123.45!" = exact, else snapped to silence (optional)
  protect.json         [[i, j, "note"], ...] guest dialogue: no word or audio cut inside (optional)
  word_fix.json        {"index": "replacement text" | ""} subtitle spelling fixes (optional)
"""
import json, re, sys, os

D = sys.argv[1]
END = sys.argv[2] if len(sys.argv) > 2 else ''
P = lambda n: os.path.join(D, n)
load = lambda n, d: json.load(open(P(n))) if os.path.exists(P(n)) else d

ws = json.load(open(P('words_aligned.json')))
base = json.load(open(P('youtube.json')))
norm = lambda t: re.sub(r'[^\w-]', '', t.lower())
N = len(ws)
if END.startswith('w'):
    end_word = int(END[1:])
else:
    end_word = max(i for i, w in enumerate(ws) if w['start'] < (float(END) if END else 1e9))

drop = set()
# 1) fillers everywhere; "okey" kept only as an acknowledgement ("okey baik", "okey silakan", "okey dapat")
FILLERS = {'so', 'alright', 'allright', 'aa', 'aaa', 'eh', 'haa', 'ha', 'emm', 'erm', 'err', 'em', 'hmm', 'um', 'uh'}
KEEP_AFTER = {'baik', 'silakan', 'dapat'}
for i, w in enumerate(ws[:end_word + 1]):
    t = norm(w['text'])
    nxt = norm(ws[i + 1]['text']) if i + 1 < N else ''
    if t in FILLERS:
        drop.add(i)
    elif t in ('okey', 'okay', 'ok') and nxt not in KEEP_AFTER:
        drop.add(i)
# 2) immediate repeats (stutter): w w -> drop the first copy; also 2- and 3-word repeats
RHETORICAL = (['belajar'],)  # "belajar, belajar dan belajar"
for n in (3, 2, 1):
    for i in range(end_word + 1 - 2 * n):
        a = [norm(x['text']) for x in ws[i:i + n]]
        b = [norm(x['text']) for x in ws[i + n:i + 2 * n]]
        if a == b and all(a) and not any(k in drop for k in range(i, i + n)) and a not in RHETORICAL:
            drop.update(range(i, i + n))
# 3) manual cuts, checked against the exact text so indices never drift silently
for i, j, exp in load('manual_cuts.json', []):
    got = ' '.join(x['text'] for x in ws[i:j + 1])
    assert got == exp, (i, j, exp, got)
    drop.update(range(i, j + 1))
for i in load('keep_words.json', []):
    drop.discard(i)
# 4) guest dialogue is kept in full
P_T = []
for a, b, _ in load('protect.json', []):
    drop.difference_update(range(a, b + 1))
    P_T.append((ws[a]['a_start'] - 0.05, ws[b]['a_end'] + 0.02))

cuts, run = [], None
for i in range(end_word + 1):
    if i in drop:
        run = [i, i] if run is None else [run[0], i]
    elif run:
        cuts.append(run); run = None
if run:
    cuts.append(run)
cfg = dict(base)
cfg.update({'words': P('words_aligned.json'), 'boundary': 'aligned', 'start_word': 0, 'end_word': end_word})
cfg['cuts'] = [[i, j, ' '.join(x['text'] for x in ws[i:j + 1]), 'words'] for i, j in cuts]
tf = lambda v: float(str(v).rstrip('!'))
for a, b in load('audio_only_cuts.json', []):
    if any(tf(a) < y and tf(b) > x for x, y in P_T):
        print('skip audio cut inside protected dialogue', a, b); continue
    cfg['cuts'].append([0, -1, '', [a, b]])
cfg['word_fix'] = load('word_fix.json', cfg.get('word_fix', {}))
json.dump(cfg, open(P('youtube.json'), 'w'), ensure_ascii=False, indent=1)
print(len(cfg['cuts']), 'cuts;', len(drop), 'words dropped; end word', end_word, ws[end_word]['text'])
