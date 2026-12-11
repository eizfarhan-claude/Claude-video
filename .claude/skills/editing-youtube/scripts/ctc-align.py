"""Forced-align the DTW word list to the audio with torchaudio MMS_FA (CTC), chunk by chunk.
Gives word start/end at 20 ms resolution, much tighter than Whisper's timestamps.
usage: <venv>/bin/python scripts/ctc-align.py voice16k.wav words_dtw.json chunk_bounds.json out.json"""
import sys, json, re, unicodedata
import numpy as np, torch, torchaudio, wave

wav, wpath, bpath, out = sys.argv[1:5]
words = json.load(open(wpath))
bounds = json.load(open(bpath))
w = wave.open(wav)
audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
SR = 16000
bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=True).eval()
DICT = bundle.get_dict(star='*')
torch.set_num_threads(4)


def norm(t):
    t = unicodedata.normalize('NFKD', t.lower())
    t = re.sub(r'[^a-z\' ]', ' ', t.replace('-', ' '))
    return [x for x in t.split() if x]


for k in range(len(bounds) - 1):
    t0, t1 = bounds[k], bounds[k + 1]
    idx = [i for i, x in enumerate(words) if t0 <= (x['start'] + x['end']) / 2 < t1]
    if not idx:
        continue
    seg = torch.from_numpy(audio[int(t0 * SR):int(t1 * SR)]).unsqueeze(0)
    with torch.inference_mode():
        em, _ = model(seg)
    # transcript: each word -> its letters (numbers / symbols -> '*'), star between words
    toks, owner = [], []
    for i in idx:
        parts = norm(words[i]['text'])
        if not parts:
            parts = ['*']
        for p in parts:
            if p == '*':
                toks.append([DICT['*']]); owner.append(i)
            else:
                toks.append([DICT[c] for c in p if c in DICT] or [DICT['*']]); owner.append(i)
        toks.append([DICT['*']]); owner.append(None)
    flat = [c for t in toks for c in t]
    try:
        ali, scores = torchaudio.functional.forced_align(em, torch.tensor([flat], dtype=torch.int32), blank=0)
    except Exception as e:
        print('chunk', k, 'failed', e); continue
    ali, scores = ali[0], scores[0].exp()
    spans = torchaudio.functional.merge_tokens(ali, scores)
    ratio = seg.shape[1] / em.shape[1] / SR
    p = 0
    for t, i in zip(toks, owner):
        sp = spans[p:p + len(t)]; p += len(t)
        if i is None or not sp:
            continue
        s, e = t0 + sp[0].start * ratio, t0 + sp[-1].end * ratio
        x = words[i]
        if 'a_start' not in x:
            x['a_start'], x['a_end'] = round(s, 3), round(e, 3)
        else:
            x['a_end'] = round(e, 3)
    print(f'chunk {k}: {len(idx)} words', flush=True)
for x in words:
    x.setdefault('a_start', x['start']); x.setdefault('a_end', x['end'])
json.dump(words, open(out, 'w'), ensure_ascii=False, indent=0)
