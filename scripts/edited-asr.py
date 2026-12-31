"""Sharded ASR of the EDITED voice (long videos): N processes in parallel, 2 threads each.
usage: edited-asr.py <id> <shard> <nshards> <outdir>   -> caps<k>.json (words, output seconds) + qa<k>.txt (verbatim pass)"""
import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
vid,k,N,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
edl=json.load(open(f'src/videos/{vid}/edl.json')); w=wave.open(f'public/{vid}/source/voice.wav'); sr=w.getframerate()
a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; R=16000
x=np.concatenate([a[c['srcFrom']*sr//30:(c['srcFrom']+c['durationInFrames'])*sr//30] for c in edl['clips']])[::3]; dur=len(x)/R
starts=np.array([c['outFrom']/30 for c in edl['clips']]); sec=[c['section'] for c in edl['clips']]
e=np.array([np.sqrt(np.mean(x[i:i+320]**2)) for i in range(0,len(x)-320,320)])
def chunks(mn,mx):
    b,c=[0.0],0.0
    while c+mx<dur: lo,hi=int((c+mn)/.02),int((c+mx)/.02); c=(lo+int(np.argmin(e[lo:hi])))*.02; b.append(c)
    b.append(dur); return list(zip(b,b[1:]))[k::N]
m=WhisperModel('large-v3',device='cpu',compute_type='int8',cpu_threads=2); pad=np.zeros(6400,np.float32)
def run(t0,t1,prompt):
    g,_=m.transcribe(np.concatenate([pad,x[int(t0*R):int(t1*R)],pad]),language='ms',word_timestamps=True,beam_size=4,condition_on_previous_text=False,temperature=[0,.2],initial_prompt=prompt)
    return [(q.word.strip(),max(t0,q.start-.4+t0),min(t1,q.end-.4+t0)) for s in g for q in s.words]
W=[]
for t0,t1 in chunks(9,17):
    for t,s,n in run(t0,t1,'Simpanan emas, Public Gold, dealer, insentif, pelanggan aktif, pencen, hartanah, dividen, bisnes, RM5,000, RM250.'):
        if W and t[:1] in '.,%-' and len(t)>=1 and (t=='%' or t[1:2].isdigit() or t[0]=='-'): W[-1]['text']+=t; W[-1]['end']=round(n,3); continue
        W.append({'text':t,'start':round(s,3),'end':round(max(n,s+.05),3),'section':sec[int(np.searchsorted(starts,(s+n)/2,side='right'))-1]})
json.dump(W,open(f'{out}/caps{k}.json','w'),ensure_ascii=False)
with open(f'{out}/qa{k}.txt','w') as f:
    for t0,t1 in chunks(6,11): f.write(f"{t0:6.1f} "+' '.join(q[0] for q in run(t0,t1,'Saya, saya... eh, yang, yang pertama. Kita, kita boleh, boleh simpan. Ermm, jadi, jadi bagi anda.'))+'\n'); f.flush()
