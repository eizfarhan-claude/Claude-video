"""captions.json -> YouTube .srt (max ~42 chars x 2 lines, breaks at punctuation/pauses). usage: make-srt.py <id> <out.srt>"""
import json,sys
w=json.load(open(f'src/videos/{sys.argv[1]}/captions.json')); L=[];c=[]
for i,x in enumerate(w):
    c.append(x); n=w[i+1] if i+1<len(w) else None; t=' '.join(y['text'] for y in c)
    if not n or t[-1] in '.?!' or n['start']-x['end']>.6 or len(t)+len(n['text'])>78 or (t[-1]==',' and len(t)>45): L.append(c); c=[]
f=lambda s:f"{int(s//3600):02}:{int(s//60)%60:02}:{int(s)%60:02},{int(s*1000)%1000:03}"
out=[]
for k,g in enumerate(L):
    e=max(g[-1]['end'],g[0]['start']+.8)
    if k+1<len(L): e=min(e+.25,L[k+1][0]['start'])
    t=' '.join(y['text'] for y in g)
    if len(t)>42:
        m=min((i for i,ch in enumerate(t) if ch==' '),key=lambda i:abs(i-len(t)/2)); t=t[:m]+'\n'+t[m+1:]
    out.append(f"{k+1}\n{f(g[0]['start'])} --> {f(e)}\n{t}\n")
open(sys.argv[2],'w').write('\n'.join(out)); print(len(out),'cues')
