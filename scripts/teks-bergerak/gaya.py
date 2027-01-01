"""Sampel gaya teks bergerak (latar putih) pada potongan v57 21.75-32.35.
  python3 gaya.py SUMBER.mp4 WORKDIR stil            -> WORKDIR/gaya.jpg
  python3 gaya.py SUMBER.mp4 WORKDIR render N        -> WORKDIR/gN.mp4   (N: 2 papan, 3 lawan, 4 gulung, 5 chat, 6 resit)"""
import sys,os,glob,subprocess,numpy as np,cv2
cv2.setNumThreads(1)
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
import ikon
SK=os.environ.get('TEKS_SKILL') or glob.glob(os.path.expanduser('~/.claude/plugins/synced/*/video-teks-bergerak-emas/skills/video-teks-bergerak-emas'))[0]
PB,PH=SK+'/fonts/Poppins-ExtraBold.ttf',SK+'/fonts/PatrickHand.ttf'; ikon.FONT=PB
MONO=next(f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Mono' in f and 'Bold' in f and 'Oblique' not in f and 'Italic' not in f)
W,H,FPS=1080,1920,30; A,Z=21.75,32.35
DARK=(58,42,30);G=(210,140,14);GL=(246,196,70);RED=(190,40,44);GR=(40,130,70);AB=(150,142,134)
NAMA={1:'KAMERA TERBANG',2:'PAPAN PUTIH',3:'EMAS LAWAN DUIT',4:'KATA BERGULUNG',5:'GAYA CHAT',6:'RESIT DOMPET'}
sm=ikon.sm; pop=ikon.pop
def out(u): u=min(max(u,0),1); return 1-(1-u)**4
@lru_cache(None)
def F(p,s): return ImageFont.truetype(p,int(s))
@lru_cache(800)
def T(t,s,col,p=PB):
    f=F(p,s); sw=max(0,round(s/38)) if p==PH and s>50 else 0; b=f.getbbox(t,stroke_width=sw); im=Image.new('RGBA',(b[2]-b[0]+12,b[3]-b[1]+12),col+(0,)); ImageDraw.Draw(im).text((6-b[0],6-b[1]),t,font=f,fill=col+(255,),stroke_width=sw,stroke_fill=col+(255,)); return im
@lru_cache(None)
def I(n): return Image.fromarray(getattr(ikon,n)())
def put(im,s,cx,cy,k=1.,rot=0,al=1.):
    if k<.02 or al<=.01: return
    if abs(k-1)>.003: s=s.resize((max(1,round(s.width*k)),max(1,round(s.height*k))),Image.BILINEAR if k>.6 else Image.BOX)
    if rot: s=s.rotate(rot,Image.BICUBIC,expand=True)
    if al<1: s=s.copy(); s.putalpha(s.getchannel('A').point(lambda v:int(v*al)))
    x,y=round(cx-s.width/2),round(cy-s.height/2); a,b=max(0,-x),max(0,-y)
    if a>=s.width or b>=s.height or x>=W or y>=H: return
    im.alpha_composite(s,(max(0,x),max(0,y)),(a,b))
def kotak(im,x0,y0,x1,y1,r,col,outl=None,w=0):
    k=2; X,Y=int(x0)-4,int(y0)-4; w_,h_=int(x1-x0)+9,int(y1-y0)+9
    if w_<12 or h_<12: return
    t=Image.new('RGBA',(w_*k,h_*k),col[:3]+(0,)); ImageDraw.Draw(t).rounded_rectangle(((x0-X)*k,(y0-Y)*k,(x1-X)*k,(y1-Y)*k),r*k,fill=col,outline=outl,width=w*k); t=t.resize((w_,h_),Image.LANCZOS); put(im,t,X+w_/2,Y+h_/2)
def garis(im,p,w,col):
    if len(p)<2: return
    a=np.array(im); cv2.polylines(a,[np.int32(np.array(p)*16)],False,tuple(col)+(255,),int(w),cv2.LINE_AA,4); im.paste(Image.fromarray(a))
def wm(im,y=1470): put(im,T('Izzat Farhan | Public Gold',40,(120,100,84),PH),540,y,al=.85)
def kepala(im,t,y=300):
    e=pop(t-A+.25); s=T('EMAS ATAU DUIT',58,DARK); b=T('MANA HABIS DULU?',82,G); put(im,s,540,y-46,e); put(im,b,540,y+32,e)
# ---------- 2 papan putih
SEG=[(21.75,25.2),(25.2,26.85),(26.85,99)]
def goyang(p,n=3.): p=np.array(p,float); i=np.arange(len(p)); return p+np.stack([np.sin(i*.9)*n*.4,np.cos(i*.7)*n*.4],1)
def laluan(*q):
    o=[]
    for a,b in zip(q,q[1:]):
        for u in np.linspace(0,1,14): o.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))
    return goyang(o)
def bulat(cx,cy,rx,ry): a=np.linspace(-2,4.7,70); return np.stack([cx+rx*np.cos(a)*(1+.01*a),cy+ry*np.sin(a)*(1+.012*a)],1)
def petak(x,y,w,h): return laluan((x,y+4),(x+w,y),(x+w-4,y+h),(x+3,y+h-4),(x,y))
BIRU=(36,60,130)
P2=[ # segmen, jenis, data, t0, t1
(0,'l',(petak(170,640,330,210),DARK,9),21.76,21.95),(0,'l',(laluan((500,720),(430,720),(430,775),(500,775)),DARK,8),21.95,22.05),(0,'l',(petak(260,490,120,150),G,10),22.1,22.4),(0,'t',('5g',320,565,84,G),22.4,22.55),
(0,'t',('Cuba letak',765,520,98,DARK),21.95,22.5),(0,'t',('5 gram',765,640,140,G),22.55,22.95),(0,'t',('dalam dompet',770,770,78,DARK),23.05,23.6),
(0,'l',(petak(580,1000,330,210),DARK,9),23.66,23.85),(0,'l',(laluan((910,1080),(840,1080),(840,1135),(910,1135)),DARK,8),23.85,23.92),(0,'l',(petak(630,890,230,110),GR,10),23.92,24.02),(0,'t',('RM',745,945,76,GR),24.02,24.12),
(0,'t',('Cuba letak',330,930,104,DARK),24.14,24.42),(0,'t',('duit',330,1060,150,GR),24.48,24.7),(0,'t',('dalam dompet',325,1185,78,DARK),24.72,25.1),
(1,'t',('Yang mana',540,660,150,DARK),25.34,25.68),(1,'t',('habis dulu?',540,890,200,RED),25.74,26.2),(1,'l',(bulat(540,895,440,160),RED,11),26.25,26.6),
(2,'t',('EMAS',300,560,110,G),26.88,26.96),(2,'l',(laluan((540,500),(536,1300)),AB,7),26.96,27.0),(2,'t',('Dua tahun',300,700,96,DARK),27.02,27.5),(2,'t',('emas masih lagi',300,810,70,DARK),27.58,28.3),(2,'t',('5 gram',300,940,140,G),28.34,28.75),(2,'l',(laluan((220,1110),(285,1180),(410,1040)),GR,18),28.8,29.05),
(2,'t',('DUIT',780,560,110,GR),29.1,29.24),(2,'t',('Tapi duit lepas',780,690,72,DARK),29.3,30.15),(2,'t',('masuk, ambil',780,790,80,DARK),30.26,30.84),(2,'t',('masuk, ambil lagi',780,885,64,DARK),30.92,31.56),(2,'t',('TAK ADA',780,1030,120,RED),31.64,31.9),(2,'l',(laluan((620,1110),(940,1100)),RED,12),31.9,32.0),(2,'l',(laluan((640,1136),(925,1128)),RED,10),32.0,32.1)]
@lru_cache(None)
def pen():
    k=2; im=Image.new('RGBA',(150*k,330*k),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((45*k,70*k,105*k,320*k),16*k,fill=(250,250,250,255),outline=(150,150,150,255),width=3*k); d.rounded_rectangle((45*k,210*k,105*k,320*k),16*k,fill=BIRU+(255,)); d.polygon([(54*k,70*k),(96*k,70*k),(84*k,30*k),(66*k,30*k)],fill=(70,70,76,255)); d.rounded_rectangle((68*k,8*k,82*k,34*k),5*k,fill=(30,30,34,255))
    r=im.rotate(38,Image.BICUBIC,expand=False,center=(75*k,10*k),translate=(0,0)); big=Image.new('RGBA',(700*k,700*k),(0,0,0,0)); big.paste(im,(275*k,340*k)); big=big.rotate(38,Image.BICUBIC,center=(350*k,350*k)); return big.resize((700,700),Image.LANCZOS)
@lru_cache(None)
def papan():
    im=Image.new('RGBA',(W,H),(253,253,253,255)); d=ImageDraw.Draw(im); g=np.random.default_rng(2)
    l=Image.new('L',(W,H),0); q=ImageDraw.Draw(l)
    for _ in range(18): x,y=g.uniform(0,W),g.uniform(200,1700); q.line((x,y,x+g.uniform(200,500),y+g.uniform(-60,60)),fill=int(g.uniform(5,12)),width=int(g.uniform(30,80)))
    l=Image.fromarray(cv2.GaussianBlur(np.array(l),(0,0),16)); im.paste((170,180,196,255),(0,0),l)
    d.rounded_rectangle((40,420,1040,1400),26,outline=(188,192,198,255),width=16); d.rounded_rectangle((52,432,1028,1388),18,outline=(224,227,231,255),width=5); d.rounded_rectangle((300,1392,780,1418),8,fill=(168,172,178,255)); return im
def g2(t):
    im=papan().copy(); kepala(im,t); sg=max(i for i,(a,b) in enumerate(SEG) if t>=a); tip=None
    for s,j,d,t0,t1 in P2:
        if s!=sg or t<t0: continue
        u=min(1,(t-t0)/(t1-t0))
        if j=='l': p,c,w=d; q=p[:max(2,int(len(p)*u))]; garis(im,q,w,c); tip=q[-1]
        else:
            tx,cx,cy,z,c=d; m=T(tx,z,c,PH); w=max(1,int(m.width*u)); x0=cx-m.width/2; im.alpha_composite(m.crop((0,0,w,m.height)),(int(x0),int(cy-m.height/2))); tip=(x0+w,cy+(m.height*.36)*np.sin(u*len(tx)*6.3))
    nx=[e for e in P2 if e[0]==sg and e[3]>t]
    for a,b in SEG[1:]:  # pemadam menyapu
        u=(t-a+.18)/.36
        if 0<u<1:
            X=-150+1400*sm(u)
            if t<a: im.alpha_composite(papan().crop((62,442,int(min(1018,max(64,X))),1378)),(62,442))
            kotak(im,X-70,760,X+70,1090,24,(70,80,100,255)); kotak(im,X-70,760,X-20,1090,20,(226,226,222,255)); tip=None
    if tip is not None: put(im,pen(),tip[0],tip[1])
    wm(im); return im
# ---------- kapsyen bersama
KP=[('CUBA LETAK',21.9,DARK),('5 GRAM',22.54,G),('DALAM DOMPET',23.05,DARK),('CUBA LETAK',24.0,DARK),('DUIT',24.46,GR),('DALAM DOMPET',24.72,DARK),('YANG MANA',25.36,DARK),('HABIS DULU?',25.72,RED),('DUA TAHUN',27.0,DARK),('EMAS',27.56,G),('MASIH LAGI',27.88,DARK),('5 GRAM',28.34,G),('TAPI DUIT',29.22,DARK),('LEPAS',29.98,DARK),('MASUK',30.24,GR),('AMBIL',30.54,RED),('MASUK',30.9,GR),('AMBIL LAGI',31.18,RED),('TAK ADA',31.62,RED)]
def muat(t,z,w): 
    while F(PB,z).getlength(t)>w: z-=4
    return z
# ---------- 3 emas lawan duit
LV=[(0,0),(24.5,0),(24.95,.9),(30.54,.9),(30.8,.45),(30.92,.45),(31.12,.65),(31.2,.65),(31.5,.2),(31.62,.2),(31.85,0)]
def balang(im,x,y,w,h,lv,stops,t):
    kotak(im,x-w/2,y,x+w/2,y+h,46,(246,246,246,255),DARK+(255,),9)
    if lv>.01:
        k=ikon._grad(w-28,h-28,stops).astype(np.uint8); yy,xx=np.mgrid[0:h-28,0:w-28]; top=(h-28)*(1-lv)+6*np.sin(xx*.045+t*6); m=np.clip((yy-top),0,1)*255
        r=Image.new('L',(w-28,h-28),0); ImageDraw.Draw(r).rounded_rectangle((0,0,w-29,h-29),34,fill=255); m=np.minimum(m,np.array(r)); put(im,Image.fromarray(np.dstack([k,m.astype(np.uint8)])),x,y+h/2)
def g3(t):
    im=Image.new('RGBA',(W,H),(253,253,253,255)); kepala(im,t); e=pop(t-A+.3); L,R=300,780; y,h,w=590,500,270
    sh=14*np.sin((t-31.64)*60)*np.exp(-6*(t-31.64)) if t>31.64 else 0
    put(im,T('EMAS',74,G),L,490,e); put(im,T('DUIT',74,GR),R,490,e)
    gl=.9*sm((t-22.75)/.4); dl=np.interp(t,[a for a,_ in LV],[b for _,b in LV])
    balang(im,L,y,w,h,gl,ikon.GOLD,t); balang(im,R+sh,y,w,h,dl,[(0,(176,222,186)),(.5,(96,168,114)),(1,(52,122,76))],t)
    for x,n,a,z in((L,'gram',22.3,1.25),(R,'duit',24.3,.85)):
        if t>a: u=min(1,(t-a)/.45); al=1 if n=='gram' or dl>.12 else max(0,dl/.12); put(im,I(n),x,(420+(y+h*.56-420)*u*u),z,rot=6*np.sin(t*2.4),al=al)
    for a,d in((30.54,1),(30.9,-1),(31.18,1)):  # duit masuk / keluar
        u=(t-a)/.36
        if 0<u<1: put(im,I('duit'),R+(190*u if d>0 else 190*(1-u)),y+150-(210*u if d>0 else 210*(1-u)),.7,rot=-25*u,al=1-u if d>0 else u)
    q=pop(t-25.72) if t>25.72 else 0; b=1+.12*q*abs(np.sin((t-25.7)*6))*(t<27)
    c=T('VS' if not 25.72<t<26.95 else '?',64,(255,255,255)); D=int(58*e*b); kotak(im,540-D,840-D,540+D,840+D,D,RED+(255,)); put(im,c,540,840,e*b)
    if t>27: 
        n='TAHUN 1' if t<27.5 else 'TAHUN 2'; u=pop(t-(27 if t<27.5 else 27.5)); kotak(im,540-118*u,990-38*u,540+118*u,990+38*u,18,DARK+(255,)); put(im,T(n,40,(255,255,255)),540,990,u)
    if t>28.5: p=np.array([(250,1020),(290,1062),(372,968)],float); u=sm((t-28.5)/.3); q=np.vstack([p[0]+(p[1]-p[0])*np.linspace(0,1,10)[:,None],p[1]+(p[2]-p[1])*np.linspace(0,1,18)[:,None]]); garis(im,q[:max(2,int(28*u))],30,(255,255,255)); garis(im,q[:max(2,int(28*u))],20,GR)
    if t>31.64:
        u=sm((t-31.64)/.2)
        for a_,b_ in(((700,740),(860,930)),((860,740),(700,930))): garis(im,[a_,(a_[0]+(b_[0]-a_[0])*u,a_[1]+(b_[1]-a_[1])*u)],24,RED)
    k=[c for c in KP if c[1]<=t]
    if k: w_,a,c=k[-1]; put(im,T(w_,muat(w_,170,860),c),540,1270,.6+.4*pop(t-a+.06))
    wm(im); return im
# ---------- 4 kata bergulung
def g4(t):
    im=Image.new('RGBA',(W,H),(253,253,253,255)); kepala(im,t); p=-1.
    for i,(w,a,c) in enumerate(KP): p+=out((t-a+.06)/.22) if t>a-.06 else 0
    for i,(w,a,c) in enumerate(KP):
        d=i-p
        if abs(d)>2.6 or (d>.98 and t<a-.06 and d>1.02): continue
        if d>1: continue
        z=muat(w,300,880); s=T(w,z,c); k=np.exp(-.62*abs(d)) if d<0 else 1-.35*d; y=900+(d*255 if d>=0 else -275*(1-np.exp(.75*d))*1.45); al=max(0,1-abs(d)*(.40 if d<0 else 1))
        if c!=DARK and abs(d)<.9:  # blok warna membuka di belakang kata penting
            u=out((t-a)/.25)*(1-min(1,abs(d)/.9) if d<0 else 1); hw=(s.width/2+34)*k; hh=(s.height/2+30)*k
            if u>.03: kotak(im,540-hw,y-hh,540-hw+2*hw*u,y+hh,26,c+(255,)); 
            if u>.5: s=T(w,z,(255,255,255))
        put(im,s,540,y,k,al=al if d<0 else 1-max(0,d))
    ic=[(22.54,24.0,'gram',1.15),(24.46,25.3,'duit',1.1),(27.56,29.2,'gram',1.15),(30.24,31.6,'duit',1.1)]
    for a,b,n,z in ic:
        if a<t<b+.2: put(im,I(n),540,1235,z*pop(t-a)*(1-sm((t-b)/.2)),rot=8*np.sin(t*4))
    u=(t-A)/(Z-A); kotak(im,140,1408,940,1420,6,(232,228,222,255)); kotak(im,140,1408,140+max(14,800*u),1420,6,G+(255,)); wm(im); return im
# ---------- 5 chat
CH=[('k',[[('Cuba',21.9),('letak',22.16),('5',22.52),('gram',22.7)],[('dalam',23.05),('dompet',23.25)]],'gram',21.85),
('k',[[('Cuba',24.0),('letak',24.2),('duit',24.46)],[('dalam',24.72),('dompet',24.9)]],'duit',23.95),
('k',[[('Yang',25.34),('mana',25.5),('habis',25.7),('dulu?',25.94)]],None,25.3),
('e',[[('Dua',26.98),('tahun,',27.18),('emas',27.54)],[('masih',27.86),('lagi',28.12),('5',28.32),('gram',28.5)]],None,26.95),
('d',[[('Tapi',29.2),('duit',29.44),('lepas',29.96)],[('masuk,',30.22),('ambil,',30.52)],[('masuk,',30.88),('ambil',31.16),('lagi',31.38)]],None,29.15),
('d',[[('TAK',31.6),('ADA',31.76)]],None,31.58)]
def avatar(im,x,y,j,s): 
    kotak(im,x-44*s,y-44*s,x+44*s,y+44*s,44*s,(255,244,214,255) if j=='e' else (222,240,226,255)); put(im,I('gram' if j=='e' else 'duit'),x,y,(.3 if j=='e' else .26)*s)
def g5(t):
    im=Image.new('RGBA',(W,H),(253,253,253,255)); z=56; lh=74; hs=[]
    for j,ls,ic,a in CH: big=ls[0][0][0]=='TAK'; hs.append((len(ls)*lh if not big else 120)+56)
    off=0; ys=[]; y=470
    for h in hs: ys.append(y); y+=h+28
    for i,c in enumerate(CH): off+=max(0,min(hs[i]+28,ys[i]+hs[i]-1395-sum(max(0,min(hs[q]+28,ys[q]+hs[q]-1395)) for q in range(0))*0) if ys[i]+hs[i]>1395 else 0)*out((t-c[3]+.05)/.3)
    for i,(j,ls,ic,a) in enumerate(CH):
        if t<a: continue
        big=ls[0][0][0]=='TAK'; f=F(PB,96 if big else z); sp=f.getlength(' '); w=max(sum(f.getlength(x) for x,_ in l)+sp*(len(l)-1) for l in ls)+72+(120 if ic else 0); h=hs[i]; e=pop(t-a,10,11); Y=ys[i]-off; r=j=='k'
        x0=990-w if r else 190; lay=Image.new('RGBA',(int(w)+20,int(h)+20),(0,0,0,0)); col=(255,226,150,255) if r else ((243,241,238,255) if not big else (252,226,226,255))
        d=ImageDraw.Draw(lay); d.rounded_rectangle((6,6,w+6,h+6),36,fill=col); d.polygon([(w-30,h-24),(w+14,h+8),(w-60,h+6)] if r else [(36,h-24),(-2,h+8),(66,h+6)],fill=col)
        for q,l in enumerate(ls):
            x=42
            for x_,tt in l:
                c=(RED if big or x_.startswith('ambil') else GR if x_.startswith(('masuk','duit')) else (176,104,0) if x_ in('5','gram','emas') else DARK); 
                al=1 if t>=tt else .16
                d.text((x,82+q*lh+(20 if big else 0)),x_,font=f,fill=tuple(int(c[n]*al+col[n]*(1-al)) for n in range(3))+(255,),anchor='ls'); x+=f.getlength(x_)+sp
        if ic: put(lay,I(ic),w-60,h/2+6,.52 if ic=='gram' else .42,rot=6)
        cx=(x0+w) if r else x0; put(im,lay,cx+(-1 if r else 1)*(w/2+4)*e,Y+h-h/2*e,e)
        if not r: avatar(im,130,Y+h-44,j,min(e,1.1))
    for a,b,j,i in((26.25,26.95,'e',3),(28.9,29.15,'d',4)):  # sedang menaip
        if a<t<b:
            Y=ys[i]-off; e=pop(t-a,10,12); avatar(im,130,Y+50,j,e); kotak(im,190,Y,190+180*e,Y+96,40,(243,241,238,255))
            for q in range(3): r=11; X=234+q*44; yy=Y+48-10*max(0,np.sin(t*11-q*.8)); kotak(im,X-r,yy-r,X+r,yy+r,r,AB+(255,))
    d=ImageDraw.Draw(im); d.rectangle((0,0,W,420),fill=(253,253,253,255)); kotak(im,110,232,970,400,40,DARK+(255,)); put(im,I('coin'),200,316,.44,rot=6*np.sin(t*2)); put(im,T('EMAS ATAU DUIT',44,(253,243,228)),600,284); put(im,T('MANA HABIS DULU?',60,(255,200,62)),600,344)
    d.rectangle((0,1420,W,H),fill=(253,253,253,255)); wm(im); return im
# ---------- 6 resit
RS=[('tajuk','DOMPET SAYA','',0),('--','','',0),('b','CUBA LETAK','5 GRAM',21.9,22.54,G),('b','CUBA LETAK','DUIT',24.0,24.46,GR),('--','','',25.2),('c','YANG MANA HABIS DULU?','',25.34,0,RED),('--','','',26.9),('b','DUA TAHUN','',26.98,0,DARK),('b','EMAS MASIH LAGI','5 GRAM',27.54,28.32,G),('--','','',29.1),('b','TAPI DUIT LEPAS','',29.2,0,DARK),('b','+ MASUK','',30.22,0,GR),('b','- AMBIL','',30.52,0,RED),('b','+ MASUK','',30.88,0,GR),('b','- AMBIL LAGI','',31.16,0,RED)]
def g6(t):
    im=Image.new('RGBA',(W,H),(253,253,253,255)); lh=62; n=0
    for r in RS: n+=out((t-r[3]+.08)/.16) if t>r[3]-.08 else 0
    hh=n*lh+50; base=1270; top=base-hh; x0,x1=150,930
    sdw=Image.new('L',(W//4,H//4),0); ImageDraw.Draw(sdw).rectangle((x0//4+2,int(top)//4+4,x1//4+3,base//4),fill=70); sdw=Image.fromarray(cv2.GaussianBlur(np.array(sdw),(0,0),5)).resize((W,H)); im.paste((90,80,70,255),(0,0),sdw)
    d=ImageDraw.Draw(im); z=[(x0,base)]; 
    for i in range(40): x=x0+(x1-x0)*i/39; z.append((x,top+(0 if i%2 else 16)))
    d.polygon(z+[(x1,base)],fill=(255,254,250,255)); d.line(z+[(x1,base)],fill=(222,216,206,255),width=3)
    for i,r in enumerate(RS):
        y=top+46+i*lh+24
        if y>base: break
        if r[0]=='--': d.text((540,y),'-'*27,font=F(MONO,46),fill=AB+(255,),anchor='mm'); continue
        if r[0]=='tajuk': d.text((540,y),'* '+r[1]+' *',font=F(MONO,56),fill=DARK+(255,),anchor='mm'); continue
        if r[0]=='c': 
            if t>r[3]: q=sm((t-25.7)/.35); d.rectangle((180,y-28,180+720*q,y+28),fill=(255,224,222,255)); d.text((540,y),r[1],font=F(MONO,54),fill=RED+(255,),anchor='mm')
            continue
        k=max(1,int(len(r[1])*min(1,(t-r[3]+.05)/.25))) if t>r[3]-.05 else 0
        c=r[5] if not r[2] else DARK; d.text((190,y),r[1][:k],font=F(MONO,48),fill=c+(255,),anchor='lm')
        if r[2] and t>r[4]: 
            if r[2]=='5 GRAM': q=sm((t-r[4]-.1)/.25); wd=F(MONO,50).getlength(r[2]); d.rectangle((890-wd-10,y-28,890-wd-10+(wd+20)*q,y+28),fill=(255,232,160,255))
            put(im,T(r[2],50,r[5],MONO),890-F(MONO,50).getlength(r[2])/2,y,.5+.5*pop(t-r[4]))
    if t>31.6:  # cop merah
        u=t-31.6; k=1+1.6*np.exp(-16*u); s=cop(); put(im,s,715,top+hh*.845,k*.62,rot=12,al=min(1,u/.07))
    jj=3*np.sin(t*70) if any(0<t-r[3]+.08<.2 for r in RS) else 0
    kotak(im,90,base-26+jj,990,base+120+jj,34,DARK+(255,)); kotak(im,130,base-6+jj,950,base+8+jj,7,(20,14,10,255)); kotak(im,880,base+50+jj,912,base+82+jj,16,(90,210,120,255) if int(t*6)%2 or not jj else (255,200,62,255)); put(im,T('EMAS ATAU DUIT: MANA HABIS DULU?',36,(255,200,62)),490,base+66+jj)
    wm(im); return im
@lru_cache(None)
def cop():
    s=T('TAK ADA',150,RED); im=Image.new('RGBA',(s.width+90,s.height+90),RED+(0,)); d=ImageDraw.Draw(im); d.rounded_rectangle((6,6,im.width-7,im.height-7),24,outline=RED+(255,),width=14); im.alpha_composite(s,(45,45)); a=np.array(im).astype(np.float32); g=cv2.GaussianBlur(np.random.default_rng(5).normal(size=a.shape[:2]).astype(np.float32),(0,0),2.2); a[...,3]*=np.where(g>.2,.55,1)*.93; return Image.fromarray(a.astype(np.uint8))
def label(im,n):
    s=T(f'PILIHAN {n}: {NAMA[n]}',46,(255,255,255)); w=s.width/2+44; kotak(im,540-w,1560,540+w,1650,45,(60,90,170,255)); put(im,s,540,1605); return im
FN={2:g2,3:g3,4:g4,5:g5,6:g6}
def frame(n,t): return np.array(label(FN[n](t),n).convert('RGB'))
if __name__=='__main__':
    SRC,WD,M=sys.argv[1:4]
    if M=='stil':
        n=int(sys.argv[4]); Image.fromarray(np.hstack([cv2.resize(frame(n,t),(400,711),interpolation=cv2.INTER_AREA) for t in(21.8,23.4,26.1,28.9,30.7,32.2)])).save(f'{WD}/s{n}.png')
    else:
        n=int(sys.argv[4]); N=round((Z-A)*FPS)
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-ss',str(A),'-t',str(N/FPS),'-i',SRC,'-map','0:v','-map','1:a','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000',f'{WD}/g{n}.mp4'],stdin=subprocess.PIPE)
        for i in range(N): p.stdin.write(frame(n,A+i/FPS).tobytes())
        p.stdin.close(); assert p.wait()==0
