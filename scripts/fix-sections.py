"""Re-assign every caption word's section from the EDL clip it starts in (Whisper chunks straddle section joins).
usage: fix-sections.py v29 [v30 ...]"""
import sys, json
for vid in sys.argv[1:]:
    edl = json.load(open(f'src/videos/{vid}/edl.json')); fps = edl['fps']
    p = f'src/videos/{vid}/captions.json'; ws = json.load(open(p))
    spans = [(c['outFrom'] / fps, (c['outFrom'] + c['durationInFrames']) / fps, c['section']) for c in edl['clips']]
    n = 0
    for w in ws:
        mid = (w['start'] + w['end']) / 2
        sec = next((s for a, b, s in spans if a <= mid < b), spans[-1][2])
        if sec != w['section']: w['section'] = sec; n += 1
    json.dump(ws, open(p, 'w'), ensure_ascii=False, indent=1)
    print(vid, n, 'words moved')
    # a capitalised word that opens a sentence belongs with the section that follows it
    for i in range(1, len(ws) - 1):
        if ws[i]['section'] != ws[i + 1]['section'] and ws[i]['text'][:1].isupper() and ws[i - 1]['text'][-1:] in '.?!,' \
                and ws[i - 1]['section'] == ws[i]['section']:
            ws[i]['section'] = ws[i + 1]['section']; print(vid, 'moved', ws[i]['text'])
    json.dump(ws, open(p, 'w'), ensure_ascii=False, indent=1)
