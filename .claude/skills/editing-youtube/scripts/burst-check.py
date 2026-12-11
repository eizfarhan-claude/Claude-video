"""Find hidden stutters / "errmm" that Whisper smoothed over: a kept word whose span (up to the next word)
holds clearly more syllable bursts than the word has vowels. Writes clips for each candidate so they can be
transcribed ONE BY ONE (in a full sentence Whisper corrects stutters away; alone it hears them).

usage: python3 burst-check.py <words_aligned.json> <voice16k.wav> <keep.json> <outdir> [end_word]
Then: whisper-cli ... -f <outdir>/b000.wav -f <outdir>/b001.wav ... -oj   and compare heard vs exp."""
import sys, json, re, wave, subprocess, os
import numpy as np

wpath, wav, kpath, out = sys.argv[1:5]
ws = json.load(open(wpath))
end_word = int(sys.argv[5]) if len(sys.argv) > 5 else len(ws) - 1
iv = json.load(open(kpath))['intervals']
os.makedirs(out, exist_ok=True)
w = wave.open(wav)
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
n = len(a) // 160
db = 20 * np.log10(np.sqrt((a[:n * 160].reshape(n, 160) ** 2).mean(1)) / 32768 + 1e-9)
sm = np.convolve(db, np.ones(3) / 3, 'same')


def bursts(t0, t1):
    c, state, peak = 0, 0, -99
    for v in sm[int(t0 * 100):int(t1 * 100)]:
        if state == 0:
            if v > -30:
                state, peak, c = 1, v, c + 1
        else:
            peak = max(peak, v)
            if v < peak - 9 or v < -40:
                state = 0
    return c


kept = lambda t0, t1: any(s <= t0 and t1 <= e for s, e in iv)
vow = lambda t: len(re.findall(r'[aeiou]+', re.sub(r'[^a-z]', '', t.lower())))
C = []
for i in range(min(end_word, len(ws) - 2) + 1):
    wd, nx = ws[i], ws[i + 1]
    t0, t1 = wd['a_start'], nx['a_start'] - 0.02
    if t1 - t0 < 0.3 or re.search(r'\d', wd['text']) or not kept(t0 + 0.02, min(t1, t0 + 0.3)):
        continue
    if bursts(t0, t1) - vow(wd['text']) >= 2:
        C.append([i, round(t0, 2), round(t1, 2), wd['text'], nx['text']])
for k, c in enumerate(C):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(c[1] - 0.08), '-to', str(c[2] + 0.02), '-i', wav,
                    '-af', 'adelay=400:all=1,apad=pad_dur=0.6', f'{out}/b{k:03d}.wav'], check=True)
json.dump(C, open(f'{out}/candidates.json', 'w'), ensure_ascii=False)
print(len(C), 'candidates ->', out)
