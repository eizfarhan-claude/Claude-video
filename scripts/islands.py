"""Speech islands of voice.wav (split at pauses >= gap s). usage: islands.py <id> [gap=0.25] [db=-45]"""
import sys,wave,numpy as np
v=sys.argv[1]; gap=float(sys.argv[2]) if len(sys.argv)>2 else .25; D=float(sys.argv[3]) if len(sys.argv)>3 else -45
w=wave.open(f'public/{v}/source/voice.wav'); sr=w.getframerate()
a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; n=sr//50
d=np.array([20*np.log10(np.sqrt(np.mean(a[i:i+n]**2))+1e-9) for i in range(0,len(a)-n,n)])
s=d>D; out=[]; i=0
while i<len(s):
    if s[i]:
        j=i; q=0
        while j<len(s) and q<gap*50: q=0 if s[j] else q+1; j+=1
        out.append((i*.02,(j-q)*.02,d[i:j].max())); i=j
    else: i+=1
if __name__=='__main__': print(' '.join(f'{x:.2f}-{y:.2f}({m:.0f})' for x,y,m in out))
