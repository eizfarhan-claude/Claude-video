"""Long-form YouTube edit (subtitles only, no animation) from a Hyperframes word transcript.

usage: python3 scripts/build-youtube.py data/<id>/youtube.json <voice.wav 16k mono> <audio48k.wav> <outdir>
Writes <outdir>/keep.json (kept source intervals), <outdir>/voice.wav (edited audio), <outdir>/subs.ass
and <outdir>/video.ffscript (ffmpeg filter graph for the picture).
"""
import sys, json, wave, re, os
import numpy as np

cfg_path, v16, a48, outdir = sys.argv[1:5]
os.makedirs(outdir, exist_ok=True)
cfg = json.load(open(cfg_path))
words = json.load(open(cfg['words']))
FPS = cfg['fps']
FR = 0.01  # energy frame (s)

# ---------- energy envelope ----------
w = wave.open(v16)
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
n = len(a) // 160
db = 20 * np.log10(np.sqrt(np.mean(a[:n * 160].reshape(-1, 160) ** 2, axis=1)) + 1e-9)
SIL = cfg.get('silence_db', -50)


def quietest(t0, t1):
    i0, i1 = max(0, int(t0 / FR)), min(n - 1, int(t1 / FR) + 1)
    if i1 <= i0:
        return t0
    return (i0 + int(np.argmin(db[i0:i1]))) * FR


def boundary(i):
    """quietest point between word i-1 and word i (source seconds)."""
    if i <= 0:
        return 0.0
    if i >= len(words):
        return words[-1]['end'] + 0.3
    if cfg.get('boundary') == 'aligned':  # CTC forced-aligned word spans (a_start / a_end)
        pe, ns = words[i - 1]['a_end'], words[i]['a_start']
        if ns - pe >= 0.03:
            return quietest(pe + 0.01, ns - 0.01)
        return quietest(min(pe, ns) - 0.03, max(pe, ns) + 0.03)
    if cfg.get('boundary') == 'onset':  # DTW word list: starts are onsets, cut just before the onset
        o = words[i]['start']
        return quietest(o - 0.22, o + 0.03)
    pe, ns = words[i - 1]['end'], words[i]['start']
    lo, hi = min(pe, ns), max(pe, ns)
    return quietest(lo - 0.12, hi + 0.12)


# ---------- manual cuts (inclusive word ranges) ----------
end_word = cfg['end_word']
cuts = []
for c in cfg['cuts']:
    i, j, expect = c[:3]
    anchors = c[3] if len(c) > 3 else 'words'
    got = ' '.join(x['text'] for x in words[i:j + 1])
    if got != expect:
        sys.exit(f'cut {i}-{j}: expected "{expect}" got "{got}"')
    if anchors is None:  # Whisper phantom/duplicate: drop from subtitles only, audio untouched
        continue
    if anchors == 'words':
        cuts.append((boundary(i), boundary(j + 1)))
    else:  # DTW onsets of the first removed word and of the first kept word after the cut
        A, B = anchors  # a value written as "123.45!" is used as-is (not snapped to silence)
        snap = lambda t: float(t[:-1]) if isinstance(t, str) else quietest(t - 0.25, t + 0.02)
        cuts.append((0.0 if A == 0 else snap(A), snap(B)))
start = boundary(cfg['start_word'])
end = boundary(end_word + 1)
end = min(end, words[end_word].get('a_end', words[end_word]['end']) + 0.35)
end = max(end, words[end_word].get('a_end', 0) + 0.25)

keep = []
t = start
for c0, c1 in sorted(cuts):
    if c0 > t:
        keep.append([t, c0])
    t = max(t, c1)
keep.append([t, end])

# ---------- pause compression on the kept stream ----------
MAXP, HEAD, TAIL = cfg.get('max_pause', 0.4), cfg.get('pause_head', 0.18), cfg.get('pause_tail', 0.2)
mask = np.zeros(n, bool)
for k0, k1 in keep:
    mask[int(round(k0 / FR)):int(round(k1 / FR))] = True
idx = np.nonzero(mask)[0]
sil = db[idx] < SIL
drop = np.zeros(len(idx), bool)
r = 0
while r < len(idx):
    if sil[r]:
        s = r
        while r < len(idx) and sil[r]:
            r += 1
        if (r - s) * FR > MAXP:
            a0, a1 = s + int(HEAD / FR), r - int(TAIL / FR)
            if s == 0:
                a0 = s
            drop[a0:a1] = True
    else:
        r += 1
kept_frames = idx[~drop]
# back to intervals (break where source frames are not contiguous)
iv = []
b = kept_frames[0]
for p, q in zip(kept_frames, kept_frames[1:]):
    if q != p + 1:
        iv.append([b * FR, (p + 1) * FR]); b = q
iv.append([b * FR, (kept_frames[-1] + 1) * FR])
# quantize to video frames, drop slivers
q = []
for s, e in iv:
    s, e = round(s * FPS) / FPS, round(e * FPS) / FPS
    if e - s >= 3 / FPS:
        if q and abs(q[-1][1] - s) < 1e-6:
            q[-1][1] = e
        else:
            q.append([s, e])
iv = q
total = sum(e - s for s, e in iv)
print(f'source {start:.2f}-{end:.2f} ({end - start:.1f}s) -> {total:.1f}s, {len(iv)} pieces, {len(cuts)} manual cuts')

# energy at each join (loud joins = possible clipped words)
loud = []
tt = 0
for k, (s, e) in enumerate(iv):
    if k:
        l = max(db[int(iv[k - 1][1] / FR) - 1], db[min(n - 1, int(s / FR))])
        if l > SIL + 8:
            loud.append((round(tt, 2), round(iv[k - 1][1], 2), round(s, 2), round(float(l), 1)))
    tt += e - s
json.dump({'fps': FPS, 'intervals': iv, 'total': total, 'loud_joins': loud}, open(f'{outdir}/keep.json', 'w'), indent=1)
print(f'{len(loud)} joins over {SIL + 8} dB (see keep.json)')

# ---------- audio (48k) with 6 ms fades at every join ----------
w = wave.open(a48)
sr, ch = w.getframerate(), w.getnchannels()
A = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).astype(np.float32)
f = int(0.006 * sr)
ramp = np.linspace(0, 1, f)[:, None]
parts = []
for s, e in iv:
    seg = A[int(round(s * sr)):int(round(e * sr))].copy()
    seg[:f] *= ramp; seg[-f:] *= ramp[::-1]
    parts.append(seg)
out = np.concatenate(parts)
o = wave.open(f'{outdir}/voice.wav', 'w'); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(sr)
o.writeframes(np.clip(out, -32768, 32767).astype(np.int16).tobytes()); o.close()


# ---------- source -> edited time ----------
def remap(t):
    acc = 0.0
    for s, e in iv:
        if t < s:
            return None
        if t <= e:
            return acc + t - s
        acc += e - s
    return None


# ---------- subtitles ----------
def remap_clamp(t):
    """like remap, but a time inside a dropped pause/cut snaps to the nearest kept point
    (Whisper word stamps can drift into silences that were squeezed out)."""
    acc = 0.0
    for s, e in iv:
        if t < s:
            return acc
        if t <= e:
            return acc + t - s
        acc += e - s
    return acc


fix = [(re.compile(p, re.I), r) for p, r in cfg['fixes']]
cut_words = set()
for c in cfg['cuts']:
    i, j = c[:2]
    cut_words.update(range(i, j + 1))
kept = []
# true-case: a capitalised word mid-sentence is lower-cased when the transcript mostly writes it lower-case
low, cap = {}, {}
for x in words:
    t = x['text'].strip('.,?!')
    if t[:1].isupper(): cap[t.lower()] = cap.get(t.lower(), 0) + 1
    elif t[:1].islower(): low[t.lower()] = low.get(t.lower(), 0) + 1
prev_end = True
for i in range(cfg['start_word'], end_word + 1):
    if i in cut_words:
        continue
    wd = dict(words[i])
    wd['text'] = cfg.get('word_fix', {}).get(str(i), wd['text'])
    if not wd['text']:
        continue
    k = wd['text'].strip('.,?!').lower()
    if not prev_end and wd['text'][:1].isupper() and low.get(k, 0) >= cap.get(k, 0) and str(i) not in cfg.get('word_fix', {}):
        wd['text'] = wd['text'][:1].lower() + wd['text'][1:]
    prev_end = wd['text'][-1] in '.?!'
    s, e = remap_clamp(wd.get('a_start', wd['start'])), remap_clamp(wd.get('a_end', wd['end']))
    if kept:
        s = max(s, kept[-1]['s'] + 0.02)
    kept.append({'t': wd['text'], 's': s, 'e': max(e, s + 0.05)})

# sentences: split at . ? ! or at a long silence
sents, cur = [], []
for wd in kept:
    if cur and wd['s'] - cur[-1]['e'] > 0.9:
        sents.append(cur); cur = []
    cur.append(wd)
    if wd['t'][-1] in '.?!':
        sents.append(cur); cur = []
if cur:
    sents.append(cur)

MAXC = cfg.get('max_chars', 42)
MINC = cfg.get('merge_below', 14)


def apply_fixes(txt):
    for p, r in fix:
        txt = p.sub(r, txt)
    return re.sub(r'\s+', ' ', txt).strip()


# merge very short sentences ("Okey.") into the next one when it still fits
merged = []
for snt in sents:
    if merged:
        prev = merged[-1]
        lp = len(' '.join(x['t'] for x in prev))
        lc = len(' '.join(x['t'] for x in snt))
        if (lp < MINC or lc < MINC) and lp + lc + 1 <= MAXC and snt[0]['s'] - prev[-1]['e'] < 0.6:
            merged[-1] = prev + snt
            continue
    merged.append(snt)

cues = []  # (start, end, text)
for snt in merged:
    txt = apply_fixes(' '.join(x['t'] for x in snt))
    toks = txt.split(' ')
    # char-position -> time over the ORIGINAL words (fixes may change the token count)
    orig = ' '.join(x['t'] for x in snt)
    marks, pos = [], 0
    for x in snt:
        marks.append((pos, x['s'], pos + len(x['t']), x['e'])); pos += len(x['t']) + 1
    scale = len(orig) / max(1, len(txt))

    def at(cpos):
        c = cpos * scale
        for p0, s0, p1, e1 in marks:
            if c <= p1 + 0.5:
                return s0 if c < p0 else s0 + (e1 - s0) * (c - p0) / max(1, p1 - p0)
        return marks[-1][3]
    n = max(1, -(-len(txt) // MAXC))
    # balanced split into n chunks, preferring a comma near each target
    chunks, start_tok = [], 0
    for k in range(1, n):
        target = len(txt) * k / n
        best, bestcost = None, 1e9
        for ti in range(start_tok, len(toks) - 1):
            endpos = len(' '.join(toks[:ti + 1]))
            cost = abs(endpos - target) - (6 if toks[ti][-1] in ',;' else 0)
            if len(' '.join(toks[start_tok:ti + 1])) <= MAXC and cost < bestcost:
                best, bestcost = ti, cost
        if best is None:
            best = start_tok
        chunks.append((start_tok, best)); start_tok = best + 1
    chunks.append((start_tok, len(toks) - 1))
    for c0, c1 in chunks:
        if c1 < c0:
            continue
        p0 = len(' '.join(toks[:c0])) + (1 if c0 else 0)
        p1 = len(' '.join(toks[:c1 + 1]))
        cues.append([at(p0), at(p1), ' '.join(toks[c0:c1 + 1])])

# capitalisation: only at the start of a sentence
out_cues, sent_start = [], True
for s, e, t in cues:
    t = re.sub(r'([.?!] )([a-z])', lambda m: m.group(1) + m.group(2).upper(), t)
    if sent_start:
        t = t[:1].upper() + t[1:]
    sent_start = t[-1] in '.?!'
    t = re.sub(r'[.,]$', '', t)
    out_cues.append([s, e, t])
cues = out_cues


def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02d}:{s:05.2f}'


def srt_ts(x):
    ms = int(round(x * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


st = cfg['style']
lines, srt = [], []
for k, (s, e, txt) in enumerate(cues):
    e = e + 0.3
    if k + 1 < len(cues):
        e = min(e, cues[k + 1][0] - 0.02)
    e = max(e, s + 0.7)
    lines.append(f'Dialogue: 0,{ts(s)},{ts(e)},Sub,,0,0,0,,{txt}')
    srt.append(f'{k + 1}\n{srt_ts(s)} --> {srt_ts(e)}\n{txt}\n')
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{st['font']},{st['size']},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,{st['outline']},{st['shadow']},2,80,80,{st['margin_v']},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(lines) + '\n'
open(f'{outdir}/subs.ass', 'w').write(ass)
open(f'{outdir}/subs.srt', 'w').write('\n'.join(srt))
print(f'{len(cues)} subtitle cues')

# ---------- picture filter graph ----------
sel = '+'.join(f'between(t,{s - 0.5 / FPS:.3f},{e - 0.5 / FPS:.3f})' for s, e in iv)
lay = cfg['layout']  # list of [src_t0, src_t1, "head"|"share"]
share_out = []
for t0, t1, kind in lay:
    if kind != 'share':
        continue
    acc = 0.0
    for s, e in iv:
        a0, a1 = max(s, t0), min(e, t1)
        if a1 > a0:
            share_out.append((acc + a0 - s, acc + a1 - s))
        acc += e - s
# merge adjacent
m = []
for s, e in share_out:
    if m and s - m[-1][1] < 1e-3:
        m[-1][1] = e
    else:
        m.append([s, e])
en = '+'.join(f'between(t,{s:.3f},{e - 0.001:.3f})' for s, e in m) or '0'
H = cfg['head_crop']  # [w,h,x,y]
S = cfg['share_crop']
graph = (f"[0:v]select='{sel}',setpts=N/{FPS}/TB,split[a][b];"
         f"[a]crop={H[0]}:{H[1]}:{H[2]}:{H[3]},scale=1920:1080:flags=lanczos,setsar=1[head];"
         f"[b]crop={S[0]}:{S[1]}:{S[2]}:{S[3]},scale=-2:1080:flags=lanczos,pad=1920:1080:(ow-iw)/2:0:black,setsar=1[share];"
         f"[head][share]overlay=0:0:enable='{en}',ass={outdir}/subs.ass:fontsdir={cfg.get('fontsdir', '/usr/share/fonts')},format=yuv420p[v]")
open(f'{outdir}/video.ffscript', 'w').write(graph)
