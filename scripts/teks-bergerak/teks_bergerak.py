"""Video teks bergerak ikut suara, latar PUTIH kosong. Lalai 9:16 (TikTok); WIDE=1 = 16:9 (YouTube).
Tambahan dalam skrip.json: "header": [baris1, baris2]. Lama dan tidak lagi digunakan: "bg": "krim", "gaya": "animasi", baris {"anim": nama, "t": s, "cue": [s, ...], "nilai": "10"} (ikon.py).
  python3 teks_bergerak.py skrip.json SUMBER.mp4 WORKDIR test            -> WORKDIR/test.jpg (akhir setiap blok)
  python3 teks_bergerak.py skrip.json SUMBER.mp4 WORKDIR render OUT.mp4  -> video + audio asal
"""
import json, numpy as np, cv2, subprocess, sys, os, glob
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont
HERE=os.environ.get('TEKS_SKILL') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if not os.path.isdir(HERE+'/clips'): HERE=next(iter(glob.glob(os.path.expanduser('~/.claude/plugins/synced/*/video-teks-bergerak-emas/skills/video-teks-bergerak-emas'))),None) or sys.exit('Folder skill tak dijumpai (set TEKS_SKILL)')
F=HERE+'/fonts'
cv2.setNumThreads(1)  # sebelum fork: thread OpenCV + Pool = tersangkut
try: import ikon; ikon.FONT=F+'/Poppins-ExtraBold.ttf'
except ImportError: ikon=None  # ikon kartun tak digunakan lagi (pemilik)
if len(sys.argv)<5: sys.exit(__doc__)
SPEC=json.load(open(sys.argv[1])); SRC=os.path.abspath(sys.argv[2]); WD=sys.argv[3]; os.makedirs(WD,exist_ok=True)
WIDE=bool(os.environ.get('WIDE'))  # WIDE=1 -> 1920x1080 (YouTube): ikon di kiri, teks di kanan, header kecil di atas
W,H,FPS=(1920,1080,30) if WIDE else (1080,1920,30); WS=3600
CY,MXW,MXH,WMY=(590.,1560,660,1012) if WIDE else (950.,850,960,1470)
END=SPEC.get('end') or float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',SRC]))
DARK=(58,42,30); G=(210,140,14); RED=(190,40,44); GR=(40,130,70)
COL={'gelap':DARK,'emas':G,'merah':RED,'hijau':GR}; SH={'petak':'sq','bulat':'ci','tick':'tk'}
def _l(l):
    if 'anim' in l: return (('anim',l['anim'],tuple(c-l['t'] for c in l.get('cue',())),str(l.get('nilai',''))),0,0,l['t'])
    if 'clip' in l: return (('vid',l['clip'],l.get('speed',.6)),0,0,l['t'])
    q=(l['text'],l['size'],COL[l.get('color','gelap')],l['t']); return q+((SH[l['shape']],) if l.get('shape') else ())
B=[(b.get('angle',0),[_l(l) for l in b['lines']]) for b in SPEC['blocks']]
PUTIH=SPEC.get('bg','putih')!='krim'; BGF=WD+('/bg_putih.png' if PUTIH else '/bg.png')  # lalai putih bersih; "bg": "krim" -> kertas renyuk krim lama
ANIMASI=SPEC.get('gaya')=='animasi'  # lalai = gaya skill asal (teks + klip emas) atas putih kosong; "animasi" = huruf melantun, percikan, habuk emas
def bg():
    if PUTIH and not ANIMASI: return np.full((WS,WS,3),255,np.uint8)
    if os.path.exists(BGF): return cv2.imread(BGF)[:,:,::-1].copy()
    r=np.random.default_rng(4); n=WS//2; y,x=np.mgrid[0:n,0:n].astype(np.float32)
    def noise(c,a): return cv2.resize(r.normal(size=(c,c)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)*a
    h=np.zeros((n,n),np.float32)
    for i in range(16):
        a=r.uniform(0,np.pi); p=r.uniform(260,900)
        u=x*np.cos(a)+y*np.sin(a)+noise(9,p*.16)+noise(30,p*.03)+r.uniform(0,p)
        h+=np.abs((u/p)%1-.5)*p*r.uniform(.4,1)
    h=cv2.GaussianBlur(h,(0,0),1.3); s=cv2.Sobel(h,cv2.CV_32F,1,0)+cv2.Sobel(h,cv2.CV_32F,0,1)
    s=np.tanh((s-s.mean())/s.std()*.6); s=cv2.resize(s,(WS,WS),interpolation=cv2.INTER_CUBIC)*(2.2 if PUTIH else 10)+r.normal(size=(WS,WS)).astype(np.float32)*(.5 if PUTIH else 1.6)
    im=np.clip(np.array([253,253,253] if PUTIH else [244,235,222],np.float32)+s[...,None],0,255).astype(np.uint8)
    cv2.imwrite(BGF,im[:,:,::-1]); return im
def rot(a): a=np.deg2rad(a); return np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
def spr(t,size,font='Poppins-ExtraBold.ttf',ss=1.4):
    f=ImageFont.truetype(f'{F}/{font}',int(size*ss)); b=f.getbbox(t); p=24
    im=Image.new('L',(b[2]-b[0]+2*p,b[3]-b[1]+2*p),0); ImageDraw.Draw(im).text((p-b[0],p-b[1]),t,font=f,fill=255); return np.array(im),ss,p
def huruf(t,size,ss,p):  # huruf berasingan: [(mask, x tengah px)] dalam kanvas spr()
    f=ImageFont.truetype(f'{F}/Poppins-ExtraBold.ttf',int(size*ss)); b=f.getbbox(t); H0=b[3]-b[1]+2*p; o=[]
    for i,ch in enumerate(t):
        if ch==' ': continue
        x=f.getlength(t[:i+1])-f.getlength(ch); g=f.getbbox(ch); w=int(g[2]-g[0]+12)
        im=Image.new('L',(w,H0),0); ImageDraw.Draw(im).text((6-g[0],p-b[1]),ch,font=f,fill=255); o.append((np.array(im),p-b[0]+x+g[0]-6+w/2))
    return o
VW,VH=760,605; 
def shape(kind,s):  # brush polyline in box s
    if kind=='sq': q=[(.06,.1),(.96,.04),(.93,.95),(.04,.9),(.07,.02)]
    if kind=='tk': q=[(.08,.55),(.36,.9),(.98,.05)]
    if kind=='ci': return np.array([(.5+.47*np.cos(a),.5+.47*np.sin(a)*(.96)) for a in np.linspace(-1.9,4.75,60)])*s
    o=[]
    for a,b in zip(q,q[1:]):
        for u in np.linspace(0,1,16): o.append((a[0]+(b[0]-a[0])*u+.012*np.sin(u*5),a[1]+(b[1]-a[1])*u+.012*np.sin(u*4)))
    return np.array(o)*s
def load(n):  # nama klip dalam clips/, atau laluan fail video/gambar; dipotong tengah 760:605
    p=n if os.path.exists(n) else f'{HERE}/clips/{n}.mp4'; cap=cv2.VideoCapture(p); o=[]
    while len(o)<240:
        ok,f=cap.read()
        if not ok: break
        h,w=f.shape[:2]; k=max(VW/w,VH/h); f=cv2.resize(f,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA)
        y,x=(f.shape[0]-VH)//2,(f.shape[1]-VW)//2; o.append(f[y:y+VH,x:x+VW,::-1].copy())
    if not o: sys.exit('Klip tak dapat dibaca: '+p)
    return o
VID={n:load(n) for n in {l[0][1] for _,ls in B for l in ls if isinstance(l[0],tuple) and l[0][0]=='vid'}}
ITEMS=[];KEYS=[];o=np.array([0.,0.])
DIR=[(2700,300),(200,2800),(-300,2800),(2700,-200)]
last=-9
for bi,(ang,ls) in enumerate(B):
    if bi: o=o+np.array(DIR[bi%4],float)
    pan=max(ls[0][3]-.30,last+.38); ls=[(q[0],q[1],q[2],max(q[3],pan+.12+.09*j) if bi else q[3])+tuple(q[4:]) for j,q in enumerate(ls)]; last=ls[-1][3]
    ys=0; it=[]
    for i,l in enumerate(ls):
        what,s,c,tm=l[:4]; sh=l[4] if len(l)>4 else None
        if isinstance(what,tuple): w,h=(ikon.AW,ikon.AH) if what[0]=='anim' else (VW+36,VH+36); m=None; ss=p=0
        else:
            m,ss,p=spr(what,s); w=(m.shape[1]-2*p)/ss; h=(m.shape[0]-2*p)/ss
        sb=(h*1.12 if sh else 0); x=(0 if i%2==0 else 12)
        pre=sb+30 if sh=='tk' else 0; tw=w+(sb+34 if sh else 0)
        L=huruf(what,s,ss,p) if ANIMASI and m is not None and c==G else None
        it.append(dict(L=L,s=s,m=m,what=what,ss=ss,p=p,w=w,h=h,x=x+pre,x0=x,tw=tw,y=ys,c=c,t=tm,sh=sh,sb=sb)); ys+=h+(40 if m is not None else 46)
    ik=WIDE and len(it)>1 and it[0]['m'] is None
    if ik:  # 16:9: ikon/klip di kiri, teks di kanan
        d=it[1]['y']; ys-=d
        for k in it[1:]: k['y']-=d
        it[0]['y']=(ys-it[0]['h'])/2; it[0]['x']=it[0]['x0']=-it[0]['w']+(50 if it[0]['what'][0]=='anim' else -90)
    mw=max(k['x0']+k['tw'] for k in it if not(ik and k is it[0]))
    for i,k in enumerate(it):
        if k['m'] is None and not ik: k['x']=(mw-k['w'])/2
        k['l']=np.array([k['x']-mw/2+k['w']/2,k['y']-ys/2+k['h']/2]); k['o']=o.copy(); k['a']=ang; k['b']=bi
        if k['sh']:
            sx=k['x0'] if k['sh']=='tk' else k['x']+k['w']+34
            k['sp']=shape(k['sh'],k['sb'])+[sx-mw/2,k['y']-ys/2-k['sb']*.05]
        ITEMS.append(k); v=it[:i+1]
        l=0 if v[0]['m'] is not None or len(v)>1 else k['x']; r=max(q['x0']+q['tw'] if q['m'] is not None else q['x']+q['w'] for q in v)
        l=min(q['x0'] if q['m'] is not None else q['x'] for q in v); Bm=k['y']+k['h']
        if ik:  # bingkai penuh blok dari awal supaya ikon tak melompat
            l=it[0]['x']; r=mw if i else 0; top=min(0,it[0]['y']); bot=max(Bm,it[0]['y']+it[0]['h'])
        else: top,bot=0,Bm
        if not ik and it[0]['m'] is None and it[0]['what'][0]=='anim': l=min(0,(mw-ikon.AW)/2); r=mw-l  # ikon kekal di tengah x=540
        z=min(MXW/(r-l),MXH/(bot-top),1.5 if WIDE else 1.3); c=rot(ang)@np.array([(l+r)/2-mw/2,(top+bot)/2-ys/2])+o
        first=i==0 and bi>0
        KEYS.append((pan if first else k['t']-.04,.44 if first else .36,c[0],c[1],z,-ang))
KT=np.array([k[0] for k in KEYS])
WM=spr(SPEC.get('watermark','Izzat Farhan | Public Gold'),40,'PatrickHand.ttf',1)[0]
ease=lambda u:1-(1-min(max(u,0),1))**4
def eio(u): u=min(max(u,0),1); return u*u*u*(u*(6*u-15)+10)
def cam(t):
    n=np.searchsorted(KT,t,'right'); s=max(0,n-9); v=np.array(KEYS[s][2:],float)
    for k in KEYS[s+1:n]:
        e=(eio if k[1]>.4 else ease)((t-k[0])/k[1]); v=v+(np.array(k[2:])-v)*e
    return v[0],v[1],v[2]*(1+.012*np.sin(t*1.7)),v[3]
def M2(c): R=rot(c[3])*c[2]; p=np.array([W/2,CY])-R@np.array(c[:2]); return np.hstack([R,p[:,None]])
def put(im,m,M,col,al=1.,rgb=None):
    h,w=m.shape; q=M[:,:2]@np.array([[0,w,w,0],[0,0,h,h]])+M[:,2:]
    x0,y0=np.floor(q.min(1)).astype(int); x1,y1=np.ceil(q.max(1)).astype(int)+1
    x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,W),min(y1,H)
    if x1<=x0 or y1<=y0: return
    N=M.copy(); N[:,2]-=[x0,y0]; sz=(x1-x0,y1-y0)
    a=cv2.warpAffine(m,N,sz,flags=cv2.INTER_LINEAR).astype(np.float32)[...,None]*(al/255)
    src=np.array(col,np.float32) if rgb is None else cv2.warpAffine(rgb,N,sz,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    r=im[y0:y1,x0:x1]; r[:]=(r*(1-a)+src*a).astype(np.uint8)
CARD=(VH+36+60,VW+36+60); _s=np.zeros(CARD,np.uint8); cv2.rectangle(_s,(36,42),(CARD[1]-24,CARD[0]-18),110,-1); SHD=cv2.GaussianBlur(_s,(0,0),11)
CM=np.zeros(CARD,np.uint8); cv2.rectangle(CM,(30,30),(CARD[1]-30,CARD[0]-30),255,-1)
def card(k,t):
    _,n,sp=k['what']; f=VID[n]; i=int(max(0,t-k['t'])*FPS*sp)%max(1,2*len(f)-2); i=min(i,2*len(f)-2-i) if len(f)>1 else 0  # ulang-alik
    c=np.full(CARD+(3,),255,np.uint8); c[48:48+VH,48:48+VW]=f[i]; return c
def bintang(im,x,y,r,a,col):
    if r<1 or x<-50 or x>W+50 or y<-50 or y>H+50: return
    q=[(x+(r if i%2==0 else r*.34)*np.cos(a+i*np.pi/4),y+(r if i%2==0 else r*.34)*np.sin(a+i*np.pi/4)) for i in range(8)]
    cv2.fillPoly(im,[np.int32(np.array(q)*16)],col,cv2.LINE_AA,4)
def percik(im,M,C,R,k,u):
    g=np.random.default_rng(int(k['t']*100)+7); S=np.linalg.norm(M[:,0])
    for i in range(14):
        sx=g.choice([-1,1]); a=g.uniform(-1.1,.5); v=g.uniform(240,620); x0=sx*k['w']*g.uniform(.3,.52); r=g.uniform(8,20); sp=g.uniform(-4,4); c=int(g.integers(3))
        L=np.array([x0+sx*np.cos(a)*v*(1-np.exp(-4*u))/4*1.3,np.sin(a)*v*u*.9+520*u*u]); q=M[:,:2]@(C+R@L)+M[:,2]
        bintang(im,q[0],q[1],r*S*min(1,u/.08)*(1-u/.8),sp*u,[(210,140,14),(246,196,70),(190,120,12)][c])
_g=np.random.default_rng(11); DB=[(_g.uniform(0,W+200),_g.uniform(0,H+200),_g.uniform(5,17),_g.uniform(.06,.2),_g.uniform(14,40),_g.uniform(0,6),_g.uniform(.25,.6)) for _ in range(26)]
def debu(im,t,M):  # habuk emas terapung, paralaks ikut kamera
    c=np.linalg.solve(M[:,:2],np.array([W/2,CY])-M[:,2]); z=np.linalg.norm(M[:,0])
    for x,y,r,pf,v,ph,al in DB:
        X=int((x-c[0]*pf+20*np.sin(t*.8+ph))%(W+200)-100); Y=int((y-c[1]*pf-v*t)%(H+200)-100); q=int(r)+2
        x0,y0,x1,y1=max(X-q,0),max(Y-q,0),min(X+q,W),min(Y+q,H)
        if x1<=x0 or y1<=y0: continue
        o=im[y0:y1,x0:x1].copy(); cv2.circle(o,(X-x0,Y-y0),int(r),(228,178,74),-1,cv2.LINE_AA)
        im[y0:y1,x0:x1]=cv2.addWeighted(im[y0:y1,x0:x1],1-al*(.7+.3*np.sin(t*2+ph)),o,al*(.7+.3*np.sin(t*2+ph)),0)
def _hdr():
    a,b=SPEC['header']; w,h=860,188; im=Image.new('RGBA',(w*2,h*2),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,w*2-1,h*2-1),56,fill=DARK+(255,)); d.rounded_rectangle((11,11,w*2-12,h*2-12),46,outline=(210,140,14,255),width=6)
    for t,y,mx,c in((a,112,104,(253,243,228,255)),(b,252,160,(255,200,62,255))):
        s=mx
        while ImageFont.truetype(F+'/Poppins-ExtraBold.ttf',s).getlength(t)>w*2-150: s-=2
        d.text((w,y),t,font=ImageFont.truetype(F+'/Poppins-ExtraBold.ttf',s),fill=c,anchor='mm')
    return np.array(im.resize((w,h),Image.LANCZOS))
HD=_hdr() if SPEC.get('header') else None
def header(im,t):  # melantun masuk pada saat 0, kemudian kilauan melintas setiap 5 saat
    h,w=HD.shape[:2]; s=1-.22*np.exp(-7*t)*np.cos(12*t); k0=.62 if WIDE else 1.; s*=k0; cx,cy=W/2,(30 if WIDE else 232)+k0*h/2; rgb=HD[...,:3]; v=((t-.7)%5)/.75
    if t>.7 and v<1:
        y,x=np.mgrid[0:h,0:w]; b=(.5*np.exp(-((x+.5*y-(w+h)*v*1.05)/42)**2))[...,None]; rgb=(rgb*(1-b)+np.array([255,236,170])*b).astype(np.uint8)
    put(im,HD[...,3].copy(),np.array([[s,0,cx-s*w/2],[0,s,cy-s*h/2]]),0,1,rgb.copy())
def draw(t):
    M=M2(cam(t)); im=cv2.warpAffine(BG,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    cur=max([k['b'] for k in ITEMS if k['t']<=t+.3] or [0])
    if ANIMASI: debu(im,t,M)
    for k in ITEMS:
        u=t-k['t']
        if u<0 or k['b']<cur-1: continue
        s=1+(.5 if k['m'] is not None else .25)*np.exp(-13*u)*np.cos(15*u); al=min(1,u/.06+.25); R=rot(k['a'])
        P0=k['o']+R@(k['l']+[-140*np.exp(-16*u),0])
        def X(L,h,w): return M@np.vstack([np.hstack([L,(P0-L@np.array([w/2,h/2]))[:,None]]),[0,0,1]])
        if k['m'] is None and k['what'][0]=='anim':
            a,mk=ikon.gambar(k['what'][1],u,k['what'][2],k['what'][3]); P0=k['o']+R@k['l']; put(im,mk,X(R/ikon.AS,*mk.shape),0,1,a)
        elif k['m'] is None:
            L=R@rot(-3)*s; T=X(L,*CARD); put(im,SHD,T,(40,28,18),al); put(im,CM,T,0,al,card(k,t))
        elif k['L']:  # kata emas: huruf melantun satu-satu, kilauan, garis berus, percikan
            hh,ww=k['m'].shape; C=k['o']+R@k['l']; d=min(.028,.15/len(k['L']))
            if not k['sh'] and k['s']>=150:
                g=eio((u-.16)/.30)
                if g>0:
                    xx=np.linspace(-k['w']/2,-k['w']/2+k['w']*g,24); yy=k['h']/2+19+5*np.sin(xx/k['w']*5)
                    q=(M[:,:2]@(R@np.stack([xx,yy])+k['o'][:,None]+(R@k['l'])[:,None])+M[:,2:]).T
                    cv2.polylines(im,[np.int32(q*16)],False,(246,200,84),max(3,int(13*np.linalg.norm(M[:,0]))),cv2.LINE_AA,4)
            for j,(lm,cx) in enumerate(k['L']):
                v=u-j*d
                if v<0: continue
                z=1-np.exp(-11*v)*np.cos(13*v); z=max(z,.02); dy=70*np.exp(-12*v)*np.cos(9*v); h,w=lm.shape
                P0=C+R@np.array([(cx-ww/2)/k['ss'],dy])
                sw=(u-.55)/.55; rgb=None
                if 0<sw<1:
                    yy,xx=np.mgrid[0:h,0:w]; b=np.exp(-(((xx+cx-w/2)+.35*yy-(ww+hh)*sw*1.1)/(.16*hh+18))**2)[...,None]
                    rgb=(np.array(G,np.float32)*(1-.8*b)+np.array([255,244,196],np.float32)*.8*b).astype(np.uint8)
                put(im,lm,X(R*(z/k['ss']),h,w),G,min(1,v/.05),rgb)
            if .02<u<.8: percik(im,M,C,R,k,u-.02)
        else: put(im,k['m'],X(R*(s/k['ss']),*k['m'].shape),k['c'],al)
        if k['sh']:
            g=eio((u-.10)/.34)
            if g>0:
                p=k['sp'][:max(2,int(len(k['sp'])*g))]; p=(M[:,:2]@(R@p.T+k['o'][:,None])+M[:,2:]).T
                col=GR if k['sh']=='tk' else (G if k['sh']=='ci' else RED)
                cv2.polylines(im,[np.int32(p*16)],False,col,max(4,int(k['sb']*.085*np.linalg.norm(M[:,0]))),cv2.LINE_AA,4)
    return im
CTR=np.array([[0,W,0,W],[0,H,H,0],[1,1,1,1]])
def frame(i):
    t=i/FPS; a,b=M2(cam(t)),M2(cam(t+.8/FPS)); mv=np.abs(b@(np.linalg.inv(np.vstack([a,[0,0,1]]))@CTR)-CTR[:2]).max()
    n=int(np.clip(mv/14,5,22))
    if mv<1.5 and not any(-.04<t-k['t']<(.62 if k['L'] else .35) for k in ITEMS): n=1
    acc=np.zeros((H,W,3),np.float32)
    for q in range(n): acc+=draw(t+q/n*.8/FPS)
    im=(acc/n).astype(np.uint8)
    if HD is not None: header(im,t)
    put(im,WM,np.array([[1.,0,W/2-WM.shape[1]/2],[0,1,WMY]]),(120,100,84),.8); return im
BG=bg()
def part(r):
    out=f'p{r[0]:05d}.mp4'
    p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -crf 20 -preset veryfast -g 60 -pix_fmt yuv420p {WD}/tmp_{out}'.split(),stdin=subprocess.PIPE)
    for i in range(*r): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); assert p.wait()==0; os.rename(f'{WD}/tmp_{out}',f'{WD}/{out}'); return out
if __name__=='__main__':
    if sys.argv[4]=='test':
        Q=6 if WIDE else 10; ends=[max(0,b[1][0][3]-.36) for b in B[1:]]+[END-.2]
        T=[cv2.resize(frame(round(e*FPS)),((427,240) if WIDE else (240,427)),interpolation=cv2.INTER_AREA) for e in ends]
        T+=[np.zeros_like(T[0])]*(-len(T)%(6 if WIDE else 10)); Image.fromarray(np.vstack([np.hstack(T[k:k+Q]) for k in range(0,len(T),Q)])).save(WD+'/test.jpg')
    elif sys.argv[4]=='stil':  # stil t1,t2,... -> WORKDIR/stil.jpg
        T=[cv2.resize(frame(round(float(x)*FPS)),((960,540) if WIDE else (540,960)),interpolation=cv2.INTER_AREA) for x in sys.argv[5].split(',')]
        T+=[np.zeros_like(T[0])]*(-len(T)%5); Image.fromarray(np.vstack([np.hstack(T[k:k+5]) for k in range(0,len(T),5)])).save(WD+'/stil.jpg')
    else:
        N=int(END*FPS); st=list(range(0,N,280))+[N]
        with Pool(os.cpu_count()) as Pp: o=Pp.map(part,list(zip(st,st[1:])),chunksize=1)
        open(WD+'/l.txt','w').write(''.join(f"file '{x}'\n" for x in o))
        subprocess.check_call(['ffmpeg','-v','error','-y','-f','concat','-i',WD+'/l.txt','-i',SRC,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',sys.argv[5]])
