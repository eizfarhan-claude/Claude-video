"""Verbatim (stutter-keeping) Whisper transcript of the EDITED voice, 7 s windows every 5.5 s — judge gagap/repeats from THIS, never from captions.
usage: OMP_NUM_THREADS=2 python3 scripts/verbatim.py v53 v54 … (run two processes in parallel)"""
import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('large-v3',device='cpu',compute_type='int8',cpu_threads=2)
P='Saya, saya... eh, yang, yang pertama. Ki- kita, kita boleh, bo- boleh simpan. Ermm, okey, jadi, jadi bagi anda. Dia tak, dia tak ada.'
for v in sys.argv[1:]:
    e=json.load(open(f'src/videos/{v}/edl.json'));w=wave.open(f'public/{v}/source/voice.wav');sr=w.getframerate()
    a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    x=np.concatenate([a[int(c['srcFrom']/30*sr):int((c['srcFrom']+c['durationInFrames'])/30*sr)] for c in e['clips']])
    x=x[:len(x)//3*3].reshape(-1,3).mean(1);R=16000;pad=np.zeros(R//3,np.float32)
    print('#####',v,flush=True)
    t=0
    while t*R<len(x)-R:
        s,_=m.transcribe(np.concatenate([pad,x[int(t*R):int((t+7)*R)],pad]),language='ms',beam_size=5,condition_on_previous_text=False,initial_prompt=P,temperature=0.0,word_timestamps=True,no_speech_threshold=.95,log_prob_threshold=-5,compression_ratio_threshold=10)
        print(f'{t:5.1f}',' '.join(f'{q.word.strip()}' for z in s for q in z.words),flush=True); t+=5.5
