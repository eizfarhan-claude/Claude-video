"""Masa setiap perkataan daripada audio video SEBENAR.  python3 masa.py VIDEO words.json [large-v3]
Perlu: pip install --break-system-packages faster-whisper"""
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
V,O=sys.argv[1:3]; M=WhisperModel(sys.argv[3] if len(sys.argv)>3 else 'large-v3',compute_type='int8')
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V,'-vn','-ac','1','-ar','16000','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32)  # ffmpeg sendiri: pembaca PyAV gagal pada sesetengah versi
seg,_=M.transcribe(a,language='ms',word_timestamps=True,condition_on_previous_text=False,beam_size=5); w=[]
for s in seg:
    w+=[{'text':x.word.strip(),'start':round(x.start,2),'end':round(x.end,2)} for x in s.words]; print(f'{s.start:6.2f} {s.text.strip()}',flush=True)
json.dump(w,open(O,'w'),ensure_ascii=False,indent=1); print(len(w),'perkataan ->',O)
