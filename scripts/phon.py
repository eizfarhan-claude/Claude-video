"""Greedy MMS_FA (CTC letters) decode of the edited audio -> per-frame letters with times.
usage: <venv>/bin/python phon.py v16.wav out.json"""
import sys, json, wave, numpy as np, torch, torchaudio
wav, out = sys.argv[1:3]
w = wave.open(wav)
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
SR = 16000
bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False).eval()
labels = bundle.get_labels(star=None)
torch.set_num_threads(4)
res = []  # [char, t_start, t_end]
step = 30
for t0 in np.arange(0, len(a) / SR, step):
    seg = torch.from_numpy(a[int(t0 * SR):int((t0 + step + 0.5) * SR)].copy()).unsqueeze(0)
    with torch.inference_mode():
        em, _ = model(seg)
    ids = em[0].argmax(-1).tolist()
    r = seg.shape[1] / em.shape[1] / SR
    prev = 0
    for f, c in enumerate(ids):
        t = t0 + f * r
        if t >= t0 + step:
            break
        if c != 0 and c != prev:
            res.append([labels[c], round(t, 3), round(t + r, 3)])
        elif c != 0 and c == prev:
            res[-1][2] = round(t + r, 3)
        prev = c
    print(f'{t0:.0f}s', flush=True)
json.dump(res, open(out, 'w'))
