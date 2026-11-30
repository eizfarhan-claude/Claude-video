import numpy as np, wave
from scenes import SCENES
SR=44100
total=sum(s['dur'] for s in SCENES)
N=int(SR*(total+0.5)); out=np.zeros(N)
bpm=92; beat=60/bpm
def note(f): return 440*2**((f-69)/12)
prog=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]]
bar=beat*4
for i in range(int(total/bar)+1):
    ch=prog[i%4]; s0=int(i*bar*SR); s1=min(N,int((i+1)*bar*SR)+SR//4)
    if s0>=N: break
    seg=np.arange(s1-s0)/SR
    env=np.minimum(1,seg/0.4)*np.minimum(1,(seg[-1]-seg+1e-3)/0.4)
    for m in ch+[ch[0]-12]:
        f=note(m); out[s0:s1]+=0.035*env*(np.sin(2*np.pi*f*seg)+0.3*np.sin(2*np.pi*2*f*seg+0.5))
    for k in range(8):
        m=(ch+[ch[0]+12])[ [0,1,2,3,2,1,2,3][k] ]+12
        a=int((i*bar+k*beat/2)*SR); L=int(0.6*SR)
        if a>=N: break
        seg2=np.arange(min(L,N-a))/SR
        out[a:a+len(seg2)]+=0.05*np.exp(-seg2*6)*np.sin(2*np.pi*note(m)*seg2)*(np.sin(2*np.pi*note(m)*2*seg2)*0.3+1)
    for k in (0,2):
        a=int((i*bar+k*beat)*SR); L=int(0.25*SR)
        if a>=N: break
        seg2=np.arange(min(L,N-a))/SR
        out[a:a+len(seg2)]+=0.18*np.exp(-seg2*18)*np.sin(2*np.pi*(50+80*np.exp(-seg2*30))*seg2)
t0=0
for s in SCENES:
    for p in s['pops']:
        a=int((t0+p)*SR); L=int(0.18*SR); seg2=np.arange(L)/SR
        if a+L<N: out[a:a+L]+=0.22*np.exp(-seg2*25)*np.sin(2*np.pi*(700+900*np.exp(-seg2*40))*seg2)
    t0+=s['dur']
fo=int(2.5*SR); out[-fo:]*=np.linspace(1,0,fo)
out/=np.max(np.abs(out))*1.15
w=wave.open('music.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print(total)
