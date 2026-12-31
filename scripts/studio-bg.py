"""Replace the room with a studio plate + relight the speaker (landscape videos).
RobustVideoMatting (raw/rvm.onnx) on a crop around the speaker; only frames used by the EDL are processed, frame numbers
stay identical to source/video.mp4, so the edit/graphics need no change. Writes shard files; join with ffmpeg concat.
usage: studio-bg.py <id> <plate.png> <shard> <nshards> <outdir> | studio-bg.py <id> <plate> still <outdir> <frame>...
Frames outside the EDL are written as the bare plate."""
import sys,json,subprocess,numpy as np,cv2,onnxruntime as ort
vid,plate,mode=sys.argv[1:4]
W,H=1920,1080; X0,X1,Y0,Y1=352,1408,216,936                    # crop fed to the matting net
DESK=932                                                 # source y of the new desk edge (hides the laptop)
FACE=(865,470)
def desk_plate():
    h=H-DESK; y=np.linspace(0,1,h)[:,None]; rng=np.random.default_rng(3)
    grain=cv2.GaussianBlur(rng.normal(0,1,(h,W)).astype(np.float32),(0,0),sigmaX=60,sigmaY=.8); grain/=np.abs(grain).max()
    base=np.array([52,84,122],np.float32)[None,None]*(1.12-.5*y[...,None])   # oak, BGR
    d=base*(1+.10*grain[...,None]); d[:3]*=1.35                             # lit front edge
    x=np.arange(W)[None,:]; refl=np.exp(-((x-865)/330.)**2)*np.exp(-y*3.2)*.28 # soft reflection of the red shirt
    return d*(1-refl[...,None])+np.array([38,28,140],np.float32)*refl[...,None]
def plate_img():
    p=cv2.imread(plate); p=cv2.resize(p,(W,int(p.shape[0]*W/p.shape[1])),interpolation=cv2.INTER_AREA); o=(p.shape[0]-H)//2; p=p[o:o+H] if o>=0 else cv2.resize(p,(W,H))
    p=cv2.GaussianBlur(p,(0,0),3.2).astype(np.float32)                       # lens depth of field
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    glow=np.exp(-(((xx-800)/620)**2+((yy-430)/430)**2))[...,None]            # background light behind the speaker
    p=p*(1.02+.30*glow)+np.array([10,20,30],np.float32)*glow
    p[DESK:]=desk_plate(); return p
BG=plate_img(); BGc=BG[Y0:Y1,X0:X1]
yy,xx=np.mgrid[Y0:Y1,X0:X1].astype(np.float32)
KEY=np.exp(-(((xx-FACE[0]+40)/230)**2+((yy-FACE[1]-20)/260)**2))[...,None]    # soft key light on the face
BODY=np.exp(-(((xx-FACE[0]+120)/520)**2+((yy-650)/430)**2))[...,None]
DM=np.clip((DESK-yy)/2.,0,1)[...,None]                                        # speaker ends at the desk edge
o=ort.SessionOptions(); o.intra_op_num_threads=4 if mode=='still' else 2
net=ort.InferenceSession('raw/rvm.onnx',o,providers=['CPUExecutionProvider'])
R=np.array([.4],np.float32); zero=lambda:[np.zeros([1,1,1,1],np.float32)]*4
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path='raw/selfie_multiclass.tflite'),output_confidence_masks=True))
K9=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)); K_C=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)); K_E=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))
def clean(c,a):
    """gate the matte with a person segmentation (drops chair / shelf bits) and remove red book slivers beside the head"""
    h,w=a.shape; sm=cv2.resize(c,(w//4,h//4),interpolation=cv2.INTER_AREA)
    r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(sm[...,::-1])))
    skin=np.maximum(r.confidence_masks[2].numpy_view().squeeze(),r.confidence_masks[3].numpy_view().squeeze())
    q=(1-r.confidence_masks[0].numpy_view().squeeze()).astype(np.float32)
    q=cv2.dilate(np.clip((q-.25)/.35,0,1),K9); a4=cv2.resize(a,(w//4,h//4),interpolation=cv2.INTER_AREA)
    lim=(575-Y0)//4; hs=cv2.cvtColor(sm[:lim],cv2.COLOR_BGR2HSV); red=((hs[...,0]<9)|(hs[...,0]>168))&(hs[...,1]>172)&(hs[...,2]>70)&(skin[:lim]<.3)
    edge=a4[:lim]-cv2.erode(a4,K_E)[:lim]
    q[:lim]*=1-cv2.dilate((red&(edge>.3)).astype(np.float32),np.ones((3,3)))
    # chair: dark unsaturated pixels in the outer band of the matte, beside / below the neck (hair is above, tee + mic are inside)
    
    # -> below the ears the outer band of the matte may only hold skin or red shirt (+ the thin white piping next to it)
    j=(508-Y0)//4; t=sm[j:]; mx=cv2.max(t[...,0],t[...,1]); red=(cv2.subtract(t[...,2],mx)>16)&(t[...,2].astype(np.float32)>1.9*mx)   # ratio: shaded shirt too
    keep=cv2.morphologyEx((red|(skin[j:]>.25)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); near=cv2.dilate(keep,np.ones((3,3),np.uint8))
    band=(a4-cv2.erode(a4,K_C,borderValue=1))[j:]; v=t.max(2)
    q[j:][((keep==0)&(v<92)&((band>.15)|(a4[j:]<.6)))|((near==0)&(a4[j:]<.6))]=0      # dark = chair; white collar / piping stays
    a=a*cv2.resize(cv2.GaussianBlur(q,(0,0),.8),(w,h))
    # skin the segmentation is sure about is never cut (jaw next to the red books, fast hands)
    sk=cv2.erode(np.clip((skin-.7)/.2,0,1),np.ones((3,3),np.uint8)); a=np.maximum(a,cv2.resize(cv2.GaussianBlur(sk,(0,0),.9),(w,h)))
    # shirt: saturated red below the shoulders is always the shirt (nothing else red there) -> never let the matte eat a sleeve
    b,g,r=cv2.split(c); d=cv2.subtract(r,cv2.max(g,b)).astype(np.float32); d=np.clip((cv2.GaussianBlur(d,(3,3),0)-85)/45,0,1)
    a=np.maximum(a,d*np.clip((np.arange(h)[:,None]+Y0-585)/15.,0,1).astype(np.float32))
    clean.lost=float(((skin>.8)&(cv2.resize(a,(w//4,h//4),interpolation=cv2.INTER_AREA)<.4))[:(DESK-Y0)//4-2].sum())   # skin cut away (QA)
    return a
LUT=(255*((np.arange(256)/255.)**.86)).astype(np.float32)                     # lift shadows / mid-tones
def frame(f,rec):
    c=f[Y0:Y1,X0:X1]; x=(c[...,::-1].astype(np.float32)/255).transpose(2,0,1)[None]
    fg,a,*rec=net.run(None,{'src':x,'r1i':rec[0],'r2i':rec[1],'r3i':rec[2],'r4i':rec[3],'downsample_ratio':R})
    a0=a[0,0]; a=clean(c,np.clip((a0-.06)/.88,0,1)); g=(fg[0].transpose(1,2,0)[...,::-1]*255).clip(0,255); rd=(cv2.subtract(c[...,2],cv2.max(c[...,0],c[...,1]))>85)[...,None]; rd|=((a-a0)>.25)[...,None]; g=np.where(rd,c,g)
    g=LUT[g.astype(np.uint8)]*(1.0+.13*KEY+.05*BODY)*np.array([.97,1.0,1.03],np.float32)
    s=cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25),(0,0),2.2); s=cv2.resize(s,(a.shape[1],a.shape[0]))
    rim=np.clip(a-np.roll(s,-14,1),0,1)                                       # warm LED rim on the panel side
    g=g+rim[...,None]*np.array([52,110,165],np.float32)*.55
    m=a[...,None]*DM; sh=np.roll(s,(10,-16),(0,1))[...,None]*.20*DM; sh[:14]=0           # soft contact shadow on the wall
    out=BG.copy(); out[Y0:Y1,X0:X1]=g*m+BGc*(1-sh)*(1-m)
    return out.clip(0,255).astype(np.uint8),m[...,0],rec
cap=cv2.VideoCapture(f'public/{vid}/source/video_room.mp4')
def read(n):
    if read.p!=n: cap.set(cv2.CAP_PROP_POS_FRAMES,n)
    read.p=n+1; return cap.read()[1]
read.p=-1
import time
if mode=='still':
    T=time.time()
    for n in map(int,sys.argv[5:]):
        rec=zero()
        for k in range(n-8,n+1): im,m,rec=frame(read(k),rec)
        print('skin lost',n,clean.lost); cv2.imwrite(f'{sys.argv[4]}/s{n:06d}.png',im)
    print('s/frame',(time.time()-T)/9/len(sys.argv[5:])); sys.exit()
k,N,out=int(mode),int(sys.argv[4]),sys.argv[5]
clips=json.load(open(f'src/videos/{vid}/edl.json'))['clips']; total=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
use=np.zeros(total,bool)
for i,c in enumerate(clips): use[max(0,c['srcFrom']-2):c['srcFrom']+c['durationInFrames']+(50 if i==len(clips)-1 else 3)]=True
cs=np.cumsum(use); a=int(np.searchsorted(cs,cs[-1]*k/N)) if k else 0; b=int(np.searchsorted(cs,cs[-1]*(k+1)/N)) if k<N-1 else total
a=(a//15)*15; b=(b//15)*15 if k<N-1 else total
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','17','-g','15','-threads','2','-pix_fmt','yuv420p',f'{out}/bg{k}.mp4'],stdin=subprocess.PIPE)
rec=zero(); BGu=BG.clip(0,255).astype(np.uint8).tobytes(); done=0
focus=set(range(0,140))|{12075}   # intro cut-outs + thumbnail frame
for n in range(a,b):
    if not use[n]: p.stdin.write(BGu); rec=zero() if n and use[n-1] else rec; continue
    f=read(n)
    if n==a or not use[n-1]:
        for _ in range(4): _,_,rec=frame(f,rec)                              # warm up the recurrent state
    im,m,rec=frame(f,rec); p.stdin.write(im.tobytes()); done+=1
    e=max(m[:,:3].max(),m[:,-3:].max(),m[:3].max())
    if clean.lost>25: print('SKIN',n,int(clean.lost),flush=True)
    if e>.5: print('EDGE',n,round(float(e),2),flush=True)
    if n in focus:                                                            # cut-out for the intro focus (speaker + desk)
        al=np.zeros((H,W),np.float32); al[Y0:Y1,X0:X1]=m; al[DESK:]=1
        cv2.imwrite(f'public/{vid}/fg/{n}.webp',np.dstack([im,(al*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,92])
    if done%300==0: print(k,done,n,flush=True)
p.stdin.close(); p.wait(); print(k,'done',done,flush=True)
