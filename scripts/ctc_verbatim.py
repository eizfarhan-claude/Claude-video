"""Literal (CTC) transcript of the EDITED voice. Whisper tidies speech, so stutters and half words go missing there;
a CTC model writes the sounds it hears ("ka kalau", "su suri rumah"). Prints words with output time, a line per clip.
usage: python3 scripts/ctc_verbatim.py <model> v53 [v54 ...]   (needs torch + transformers)"""
import sys, json, wave, numpy as np, torch
from transformers import Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor, Wav2Vec2CTCTokenizer
torch.set_num_threads(2)
name = sys.argv[1]
fe = Wav2Vec2FeatureExtractor.from_pretrained(name); tok = Wav2Vec2CTCTokenizer.from_pretrained(name)
m = Wav2Vec2ForCTC.from_pretrained(name).eval()
blank = m.config.pad_token_id; inv = {v: k for k, v in tok.get_vocab().items()}; sep = tok.word_delimiter_token
for vid in sys.argv[2:]:
    e = json.load(open(f'src/videos/{vid}/edl.json')); fps = e['fps']
    w = wave.open(f'public/{vid}/source/voice.wav'); sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    x = np.concatenate([a[int(c['srcFrom'] / fps * sr):int((c['srcFrom'] + c['durationInFrames']) / fps * sr)] for c in e['clips']])
    x = x[:len(x) // 3 * 3].reshape(-1, 3).mean(1)          # 48k -> 16k
    R = 16000; W, H = 12 * R, 10 * R; words = []; cur = ''; st = 0; prev = blank
    for s in range(0, len(x), H):
        lo = max(0, s - R); seg = x[lo:min(len(x), s + H + R)]
        if len(seg) < 800: break
        with torch.no_grad(): ids = m(fe(seg, sampling_rate=R, return_tensors='pt').input_values).logits[0].argmax(-1).tolist()
        for i, k in enumerate(ids):
            t = lo / R + i * .02
            if t < s / R or t >= (s + H) / R: continue
            if k != prev and k != blank:
                c = inv[k]
                if c == sep:
                    if cur: words.append((st, cur)); cur = ''
                elif not c.startswith(('<', '[')):
                    if not cur: st = t
                    cur += c
            prev = k
    if cur: words.append((st, cur))
    print(f'##### {vid}')
    for c in e['clips']:
        o = c['outFrom'] / fps; z = o + c['durationInFrames'] / fps
        print(f"[{o:5.2f} src {c['srcFrom']/fps:6.2f}] " + ' '.join(f'{b}({t:.1f})' for t, b in words if o <= t < z))
