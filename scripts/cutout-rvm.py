"""Intro-focus cut-outs with RobustVideoMatting: no lag when the head or hand moves fast (scripts/cutout.py smooths over time and leaves a halo).
usage: python3 scripts/cutout-rvm.py <id> <from> <to> [out_dir]   source frames, to = exclusive; needs raw/rvm.onnx"""
import sys,os,cv2,numpy as np,onnxruntime as ort
v,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); out=sys.argv[4] if len(sys.argv)>4 else f'public/{v}/fg'; os.makedirs(out,exist_ok=True)
o=ort.SessionOptions(); o.intra_op_num_threads=4; s=ort.InferenceSession('raw/rvm.onnx',o,providers=['CPUExecutionProvider'])
c=cv2.VideoCapture(f'public/{v}/source/video.mp4'); c.set(cv2.CAP_PROP_POS_FRAMES,a); r=[np.zeros((1,1,1,1),np.float32)]*4; first=True
for n in range(a,b):
    ok,im=c.read()
    if not ok: break
    x=(im[:,:,::-1].astype(np.float32)/255).transpose(2,0,1)[None]
    for _ in range(6 if first else 1):                       # warm the recurrent state up on the first frame
        fg,al,*r=s.run(None,dict(src=x,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=np.array([.4],np.float32)))
    first=False; m=np.clip((al[0,0]-.08)/.84,0,1); k=(m>.3).astype(np.uint8); q,lb,st,_=cv2.connectedComponentsWithStats(k)
    if q>2: big=1+st[1:,4].argmax(); keep=cv2.dilate((lb==big).astype(np.uint8),np.ones((15,15))); m=m*keep      # one person: drop loose specks
    cv2.imwrite(f'{out}/{n}.webp',np.dstack([im,(m*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,92])
print(v,'rvm cut-outs',a,b)
