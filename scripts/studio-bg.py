"""Replace the room with a studio plate + relight the speaker (landscape videos).
RobustVideoMatting (raw/rvm.onnx) on a crop around the speaker; only frames used by the EDL are processed, frame numbers
stay identical to source/video.mp4, so the edit/graphics need no change. Writes shard files; join with ffmpeg concat.
usage: studio-bg.py <id> <plate.png> <shard> <nshards> <outdir> | studio-bg.py <id> <plate> still <outdir> <frame>...
Frames outside the EDL are written as the bare plate.
TT=data/<id>/tt.json: TikTok version -> 1080x1920 (x window TTX, plate moved TTS px left so the shelf sits behind the speaker),
only the frames of those shorts; cut-outs for their hooks in public/<id>t/fg."""
import os,sys,json,subprocess,numpy as np,cv2,onnxruntime as ort
vid,plate,mode=sys.argv[1:4]
W,H=1920,1080; X0,X1,Y0,Y1=352,1408,216,1080                    # crop fed to the matting net
DESK=966                                                 # source y of the far edge of the photographic desk; the real laptop stays in front
FACE=(865,470)
# look per plate (last letter of the file name): crop (x0,y0,x1,y1 of the image, hides the floor), rim light BGR, glow, desk BGR
LOOK={'A':dict(wood=('wood_table_worn',0,1.25),rim=(52,110,165),glow=.30,desk=(52,84,122)),
      'B':dict(wood=('wood_table_worn',0,1.15),rim=(70,140,200),glow=.40,gamma=.68,gain=1.16,sat=1.12,key=1.04),   # owner: B, "cerahkan warna"
      'C':dict(wood=('wood_table_worn',0,.95),crop=(.17,0,.99,.82),rim=(150,110,80),glow=.12,desk=(38,56,84)),
      'D':dict(wood=('oak_veneer_01',1,1.12),rim=(70,78,84),glow=.0,gain=.90,desk=(110,150,188),sh=.34),
      'E':dict(wood=('wood_table_001',1,.85),crop=(.03,0,.97,.94),rim=(50,120,200),glow=.38,desk=(30,36,46))}
TT=os.environ.get('TT'); TTX=int(os.environ.get('TTX',560)); TTS=int(os.environ.get('TTS',580))
def port(im):                                            # portrait window, upscaled + lightly sharpened
    q=cv2.resize(im[:,TTX:TTX+608],(1080,1920),interpolation=cv2.INTER_LANCZOS4).astype(np.float32); c=q[...,:3]; q[...,:3]=c+.35*(c-cv2.GaussianBlur(c,(0,0),2.0))
    return q.clip(0,255).astype(np.uint8)
LK=dict(crop=None,gain=1.0,sh=.20,gamma=1.0,sat=1.0,key=1.0); LK.update(LOOK.get(plate.rsplit('.',1)[0][-1],LOOK['A'])); LK.update(json.loads(os.environ.get('LOOK','{}')))
def desk_plate():
    f,rot,g=LK['wood']; t=cv2.imread(f'data/desk/{f}.jpg'); t=cv2.rotate(t,cv2.ROTATE_90_CLOCKWISE) if rot else t
    t=np.hstack([t,t[:,::-1],t]); th,tw=t.shape[:2]; M=cv2.getPerspectiveTransform(np.float32([[0,0],[tw,0],[tw,th*.55],[0,th*.55]]),np.float32([[0,0],[W,0],[W+1500,H-DESK],[-1500,H-DESK]]))
    k=4; Mk=np.diag([1,k,1.]).astype(np.float64)@M                          # supersample vertically: no shimmer at the far edge
    d=cv2.resize(cv2.warpPerspective(t,Mk,(W,(H-DESK)*k),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT),(W,H-DESK),interpolation=cv2.INTER_AREA).astype(np.float32)*g
    h=H-DESK; y=np.linspace(0,1,h)[:,None,None]; x=np.arange(W)[None,:,None]
    d=d*(1.12-.25*y)+np.array(LK['rim'],np.float32)*.30*np.exp(-((x-1330)/330.)**2)*np.exp(-y*4)       # sheen from the shelf light
    d[:2]=d[:2]*1.5; return d
def plate_img():
    p=cv2.imread(plate)
    if LK['crop']: x0,y0,x1,y1=LK['crop']; h,w=p.shape[:2]; p=cv2.resize(p[int(y0*h):int(y1*h),int(x0*w):int(x1*w)],(W,H),interpolation=cv2.INTER_LANCZOS4)
    p=cv2.resize(p,(W,int(p.shape[0]*W/p.shape[1])),interpolation=cv2.INTER_AREA); o=(p.shape[0]-H)//2; p=p[o:o+H] if o>=0 else cv2.resize(p,(W,H))
    q=p.astype(np.float32); p=np.clip(q+.55*(q-cv2.GaussianBlur(q,(0,0),1.6)),0,255)   # owner wants the background SHARP: no depth-of-field blur
    p=255*(p/255)**LK['gamma']; l=p.mean(2,keepdims=True); p=np.clip(l+(p-l)*LK['sat'],0,255)      # brighter / richer plate
    if TT: p=np.hstack([p[:,TTS:],p[:,:TTS]])
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    glow=np.exp(-(((xx-800)/620)**2+((yy-430)/430)**2))[...,None]            # background light behind the speaker
    p=p*LK['gain']*(1.02+LK['glow']*glow)+np.array([10,20,30],np.float32)*glow*(LK['glow']>0)
    p[DESK:]=desk_plate(); return p+np.random.default_rng(1).normal(0,1.3,(H,W,1)).astype(np.float32)      # fine grain: no banding on the smooth wall
BG=plate_img(); BGc=BG[Y0:Y1,X0:X1]
yy,xx=np.mgrid[Y0:Y1,X0:X1].astype(np.float32)
KEY=np.exp(-(((xx-FACE[0]+40)/230)**2+((yy-FACE[1]-20)/260)**2))[...,None]    # soft key light on the face
BODY=np.exp(-(((xx-FACE[0]+120)/520)**2+((yy-650)/430)**2))[...,None]
DM=1.0
# laptop: rigid polygon traced on data/<id>/laptop_ref.png, tracked by template matching (the camera moved a little between takes)
LAP=np.float32([[645,953],[646,946],[650,942],[1215,942],[1219,948],[1219,962],[1214,995],[1205,1055],[1202,1120],[660,1120],[653,1035],[648,985]])
REF=cv2.cvtColor(cv2.imread(f'data/{vid}/laptop_ref.png'),cv2.COLOR_BGR2GRAY)[946:1040,700:1190]
def lap_mask(dx,dy):
    m=np.zeros(((Y1-Y0)*4,(X1-X0)*4),np.uint8); cv2.fillPoly(m,[np.int32((LAP+[dx-X0+.5,dy-Y0+.5])*4)],255)
    return cv2.resize(m,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def lap_track(f):
    g=cv2.cvtColor(f[920:1080,670:1230],cv2.COLOR_BGR2GRAY); r=cv2.matchTemplate(g,REF,cv2.TM_CCOEFF_NORMED); _,v,_,(px,py)=cv2.minMaxLoc(r)
    q=lambda a,b,c:0 if a-2*b+c==0 else .5*(a-c)/(a-2*b+c)
    sx=q(r[py,px-1],r[py,px],r[py,px+1]) if 0<px<r.shape[1]-1 else 0; sy=q(r[py-1,px],r[py,px],r[py+1,px]) if 0<py<r.shape[0]-1 else 0
    n=np.array([px+sx-30,py+sy-26]); p=lap_track.p
    lap_track.p=n if p is None or np.abs(n-p).max()>2 else p*.7+n*.3
    lap_track.v=v; return lap_track.p
lap_track.p=None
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
    a[-28:]=np.maximum(a[-28:],a[-32:-31])                                   # the net fades out at the frame edge: arms run on to the bottom
    clean.lost=float(((skin>.8)&(cv2.resize(a,(w//4,h//4),interpolation=cv2.INTER_AREA)<.4))[:(930-Y0)//4].sum())   # skin cut away (QA)
    return a
LUT=(255*((np.arange(256)/255.)**.86)).astype(np.float32)                     # lift shadows / mid-tones
def frame(f,rec):
    c=f[Y0:Y1,X0:X1]; x=(c[...,::-1].astype(np.float32)/255).transpose(2,0,1)[None]
    fg,a,*rec=net.run(None,{'src':x,'r1i':rec[0],'r2i':rec[1],'r3i':rec[2],'r4i':rec[3],'downsample_ratio':R})
    a0=a[0,0]; a=clean(c,np.clip((a0-.06)/.88,0,1)); g=(fg[0].transpose(1,2,0)[...,::-1]*255).clip(0,255); rd=(cv2.subtract(c[...,2],cv2.max(c[...,0],c[...,1]))>85)[...,None]; rd|=((a-a0)>.25)[...,None]; g=np.where(rd,c,g)
    g=LUT[g.astype(np.uint8)]*(1.0+.13*KEY+.05*BODY)*np.array([.97,1.0,1.03],np.float32)*LK['key']
    s=cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25),(0,0),2.2); s=cv2.resize(s,(a.shape[1],a.shape[0]))
    dx,dy=lap_track(f); L=lap_mask(dx,dy)[...,None]; k0=950-Y0   # forearm on the desk: smooth the ragged edge left by cables
    lo=np.where(L[k0:,:,0]>0,np.maximum(a[k0:],1.0),a[k0:]); a[k0:]=np.clip((cv2.GaussianBlur(cv2.medianBlur((lo*255).astype(np.uint8),21),(0,0),2.2)/255.-.35)/.3,0,1)
    rim=np.clip(np.maximum(a,L[...,0])-np.roll(np.maximum(s,L[...,0]),-14,1),0,1)                                       # warm LED rim on the panel side
    g=g+rim[...,None]*np.array(LK['rim'],np.float32)*.26
    a=np.clip((a-.22)/.60,0,1); g=g+.45*(g-cv2.GaussianBlur(g,(0,0),1.3))          # crisp edge, sharper face / shirt
    m=a[...,None]; sh=np.roll(s,(10,-16),(0,1))[...,None]*LK['sh']; sh[:14]=0          # soft shadow on the wall
    dk=DESK-Y0
    ls=cv2.GaussianBlur(np.maximum(L[...,0],a)[dk-40:],(0,0),13)[40:,:,None]; sh[dk:]=np.maximum(sh[dk:],ls*.62)   # contact shadow on the desk
    lp=LUT[c]*np.array([1.0,.97,1.0],np.float32)*1.08; lp=lp+.5*(lp-cv2.GaussianBlur(lp,(0,0),1.3))
    out=BG.copy(); r=g*m+BGc*(1-sh)*(1-m); out[Y0:Y1,X0:X1]=lp*L+r*(1-L); m=np.maximum(m,L)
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
        print('skin lost',n,clean.lost,'laptop',lap_track.p.round(1),round(lap_track.v,2)); cv2.imwrite(f'{sys.argv[4]}/s{n:06d}.png',port(im) if TT else im)
    print('s/frame',(time.time()-T)/9/len(sys.argv[5:])); sys.exit()
k,N,out=int(mode),int(sys.argv[4]),sys.argv[5]
clips=json.load(open(f'src/videos/{vid}/edl.json'))['clips']; total=int(os.environ.get('END',cap.get(cv2.CAP_PROP_FRAME_COUNT)))   # END=frame: stop early (add frames to an existing source)
use=np.zeros(total,bool); focus=set(range(0,140))|{12075}   # intro cut-outs + thumbnail frame
ends={len(clips)-1}                                                       # last clip of every video is held ~1.5 s longer
if TT:
    clips=[]; focus=set(); ends=set()
    for v in json.load(open(TT))['videos']:
        q=json.load(open(f'src/videos/{v}/edl.json'))['clips']; clips+=q; ends.add(len(clips)-1); h=[c for c in q if c['section']=='hook']
        for c in h: focus|=set(range(c['srcFrom'],c['srcFrom']+c['durationInFrames']+10))
DST=f'public/{vid}t' if TT else f'public/{vid}'; os.makedirs(DST+'/fg',exist_ok=True)
for i,c in enumerate(clips): use[max(0,c['srcFrom']-2):c['srcFrom']+c['durationInFrames']+(50 if i in ends else 3)]=True
cs=np.cumsum(use); a=int(np.searchsorted(cs,cs[-1]*k/N)) if k else 0; b=int(np.searchsorted(cs,cs[-1]*(k+1)/N)) if k<N-1 else total
a=(a//15)*15; b=(b//15)*15 if k<N-1 else total
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920' if TT else '1920x1080','-r','30','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','17','-g','15','-threads','2','-pix_fmt','yuv420p',f'{out}/bg{k}.mp4'],stdin=subprocess.PIPE)
rec=zero(); BGu=BG.clip(0,255).astype(np.uint8); BGu=(port(BGu) if TT else BGu).tobytes(); done=0
for n in range(a,b):
    if not use[n]: p.stdin.write(BGu); rec=zero() if n and use[n-1] else rec; continue
    f=read(n)
    if n==a or not use[n-1]:
        for _ in range(4): _,_,rec=frame(f,rec)                              # warm up the recurrent state
    im,m,rec=frame(f,rec); p.stdin.write((port(im) if TT else im).tobytes()); done+=1
    e=max(m[:,:3].max(),m[:,-3:].max(),m[:3].max())
    if clean.lost>25: print('SKIN',n,int(clean.lost),flush=True)
    if e>.5: print('EDGE',n,round(float(e),2),flush=True)
    if n in focus:                                                            # cut-out for the intro focus (speaker + desk)
        al=np.zeros((H,W),np.float32); al[Y0:Y1,X0:X1]=m; al[DESK:]=1   # speaker + laptop + desk
        rgba=np.dstack([im,(al*255).astype(np.uint8)]); cv2.imwrite(f'{DST}/fg/{n}.webp',port(rgba) if TT else rgba,[cv2.IMWRITE_WEBP_QUALITY,92])
    if done%300==0: print(k,done,n,flush=True)
p.stdin.close(); p.wait(); print(k,'done',done,flush=True)
