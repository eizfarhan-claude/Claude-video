"""TikTok cut-downs of an already edited long video: pick caption-word ranges, get new EDL + captions per short.
usage: tt-cuts.py data/<parent>/tt.json     {"parent":"v68","videos":{"v69":[["hook",0,8],...]}}  (word indices of the parent's captions.json, inclusive)
Edges: parent clip joins are reused; a cut inside a clip is placed in the quietest 40 ms next to the word."""
import json,sys,os,wave,numpy as np
cfg=json.load(open(sys.argv[1])); P=cfg['parent']; W=json.load(open(f'src/videos/{P}/captions.json')); C=json.load(open(f'src/videos/{P}/edl.json'))['clips']
w=wave.open(f'public/{P}/source/voice.wav'); sr=w.getframerate(); ch=w.getnchannels(); pcm=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch)[:,0].astype(np.float32)/32768
def src(t):                                   # output second -> (clip index, source second)
    f=t*30
    for i,c in enumerate(C):
        if f<c['outFrom']+c['durationInFrames']: return i,(c['srcFrom']+max(0,f-c['outFrom']))/30
    c=C[-1]; return len(C)-1,(c['srcFrom']+c['durationInFrames'])/30
def db(t,n=.04):
    a=pcm[int((t-n/2)*sr):int((t+n/2)*sr)]; return 20*np.log10(np.sqrt((a*a).mean())+1e-7)
ov=cfg.get('edges',{})                        # {"s118": source second} / {"e184": ...} hand-set edges
def edge(k,start):
    key=('s' if start else 'e')+str(k)
    t=W[k]['start'] if start else W[k]['end']
    i,s=src(t+(.02 if start else -.05)); c=C[i]; a,b=c['srcFrom']/30,(c['srcFrom']+c['durationInFrames'])/30
    if key in ov: return i,ov[key],db(ov[key])
    near=a if start else b
    if abs(s-near)<.45: return i,near,db(near)
    r=np.arange(s-.30,s+.12,.01) if start else np.arange(s-.10,s+.45,.01)
    r=r[(r>a)&(r<b)]; e=np.array([db(x) for x in r]); q=e.min()
    ok=r[e<max(q+4,-52)]; t=(ok[-1]-.02) if start else min(ok[0]+.06,b)     # close to the speech on both sides
    return i,float(t),db(t)
for vid,ranges in cfg['videos'].items():
    clips=[];words=[];out=0
    for q,(sec,i0,i1) in enumerate(ranges):
        nx=ranges[q+1][1] if q+1<len(ranges) else None
        ca,sa,da=edge(i0,True); cb,sb,dd=edge(nx,True) if nx==i1+1 else edge(i1,False)      # running on: one shared edge, no cut
        if nx==i1+1 and cb>0 and abs(sb-C[cb]['srcFrom']/30)<.01: cb-=1; sb=(C[cb]['srcFrom']+C[cb]['durationInFrames'])/30
        base=out; segs=[]
        for k in range(ca,cb+1):
            c=C[k]; a=c['srcFrom'] if k>ca else max(c['srcFrom'],round(sa*30)); b=c['srcFrom']+c['durationInFrames'] if k<cb else min(c['srcFrom']+c['durationInFrames'],round(sb*30))
            if b-a<3: continue
            segs.append((k,a,b,out)); clips.append(dict(section=sec,srcFrom=a,durationInFrames=b-a,outFrom=out)); out+=b-a
        for x in W[i0:i1+1]:
            k,s=src(x['start']+.001); s*=30; g=[q for q in segs if q[0]==k] or [segs[0]]; q=g[0]; st=(q[3]+min(max(s-q[1],0),q[2]-q[1]))/30
            words.append(dict(text=x['text'],start=round(st,3),end=round(min(st+x['end']-x['start'],out/30),3),section=sec))
        print(f"{vid} {sec:7s} {base/30:6.2f}-{out/30:6.2f}  start {sa:.2f} {da:.0f}dB  end {sb:.2f} {dd:.0f}dB | {W[i0]['text']} … {W[i1]['text']}")
    os.makedirs(f'src/videos/{vid}',exist_ok=True)
    json.dump(dict(fps=30,durationInFrames=out,clips=clips,words=words),open(f'src/videos/{vid}/edl.json','w'),ensure_ascii=False,indent=1)
    json.dump(words,open(f'src/videos/{vid}/captions.json','w'),ensure_ascii=False,indent=0); print(vid,round(out/30,1),'s')
