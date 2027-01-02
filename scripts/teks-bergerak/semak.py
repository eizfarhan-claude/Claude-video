"""Blok yang baris terakhirnya terpapar terlalu sekejap (< 0.42 s).  python3 semak.py skrip.json"""
import json,sys
B=json.load(open(sys.argv[1]))['blocks']; n=0
for a,b in zip(B,B[1:]):
    d=b['lines'][0]['t']-a['lines'][-1]['t']
    if d<.42: n+=1; print(f"{a['lines'][-1]['t']:6.2f}s  {d:.2f}s  {a['lines'][-1].get('text')}")
print('bersih' if not n else f'{n} baris terlalu sekejap: gabungkan dengan baris sebelumnya')
