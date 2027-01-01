"""Ikon emas beranimasi untuk teks bergerak. gambar(nama, u, cue) -> (rgb, alpha), kanvas AW x AH pada skala AS.
u = saat sejak ikon muncul; cue = senarai saat (relatif) untuk ikon yang ikut sebutan."""
import numpy as np, cv2
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
AW,AH,AS=640,340,1.5
CW,CH=int(AW*AS),int(AH*AS)
DARK=(58,42,30); FONT=None
def _grad(w,h,stops,ang=.35):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); v=(x/w*ang+y/h*(1-ang))
    p=[s[0] for s in stops]; return np.stack([np.interp(v,p,[s[1][c] for s in stops]) for c in range(3)],-1)
GOLD=[(0,(255,232,150)),(.3,(246,196,70)),(.55,(222,158,30)),(.75,(250,210,100)),(1,(188,122,14))]
def _mk(w,h,f):
    "lukis 2x kemudian kecilkan -> RGBA float"
    im=Image.new('RGBA',(w*2,h*2),(0,0,0,0)); f(im,ImageDraw.Draw(im)); return np.array(im.resize((w,h),Image.LANCZOS))
def _fill(mask,stops,ang=.35):
    h,w=mask.shape; return np.dstack([_grad(w,h,stops,ang).astype(np.uint8),mask])
def _txt(d,c,t,size,fill): d.text(c,t,font=ImageFont.truetype(FONT,size),fill=fill,anchor='mm')
@lru_cache(None)
def bar():
    w,h=220,300
    def f(im,d):
        m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((4,4,w*2-5,h*2-5),44,fill=255)
        im.paste(Image.fromarray(_fill(np.array(m),GOLD)),(0,0))
        d.rounded_rectangle((30,30,w*2-31,h*2-31),28,outline=(166,104,10,255),width=6)
        d.rounded_rectangle((36,36,w*2-25,h*2-25),28,outline=(255,240,180,255),width=4)
        _txt(d,(w,h-70),'GOLD',104,(140,84,6,255)); _txt(d,(w,h+50),'BAR',104,(140,84,6,255))
        d.rounded_rectangle((110,h+140,w*2-110,h+152),6,fill=(140,84,6,255))
    return _mk(w,h,f)
@lru_cache(None)
def coin(label='DINAR',D=280):
    def f(im,d):
        S=D*2; m=Image.new('L',im.size,0); ImageDraw.Draw(m).ellipse((4,4,S-5,S-5),fill=255)
        im.paste(Image.fromarray(_fill(np.array(m),GOLD)),(0,0))
        d.ellipse((S*.07,S*.07,S*.93,S*.93),outline=(166,104,10,255),width=max(3,S//90))
        for a in np.linspace(0,2*np.pi,48,endpoint=False):
            x,y=S/2+S*.405*np.cos(a),S/2+S*.405*np.sin(a); r=S*.011; d.ellipse((x-r,y-r,x+r,y+r),fill=(166,104,10,255))
        if label: _txt(d,(S/2,S/2),label,int(S*.17),(140,84,6,255))
    return _mk(D,D,f)
@lru_cache(None)
def kilau(D=60):
    def f(im,d):
        c=D; q=[]
        for i in range(8):
            r=D*.96 if i%2==0 else D*.2; a=i*np.pi/4; q.append((c+r*np.cos(a),c+r*np.sin(a)))
        d.polygon(q,fill=(255,214,90,255))
    return _mk(D,D,f)
class K:
    def __init__(s): s.rgb=np.zeros((CH,CW,3),np.float32); s.a=np.zeros((CH,CW),np.float32)
    def over(s,rgb,a):
        o=a+s.a*(1-a); k=np.where(o>1e-4,a/np.maximum(o,1e-4),0)[...,None]; s.rgb=s.rgb*(1-k)+rgb*k; s.a=o
    def spr(s,im,x,y,sx=1,sy=None,rot=0,al=1,dark=1.):
        "im berpusat di (x,y), unit kanvas"
        sy=sx if sy is None else sy
        if abs(sx)<.01 or abs(sy)<.01 or al<=0: return
        h,w=im.shape[:2]; c,n=np.cos(rot),np.sin(rot); L=np.array([[c*sx,-n*sy],[n*sx,c*sy]])*AS
        M=np.hstack([L,(np.array([x,y])*AS-L@[w/2,h/2])[:,None]])
        pm=im.astype(np.float32); A=pm[...,3:]/255; pm=np.dstack([pm[...,:3]*A,A])
        o=cv2.warpAffine(pm,M,(CW,CH),flags=cv2.INTER_LINEAR if abs(sx)>.5 else cv2.INTER_AREA); a=np.clip(o[...,3],0,1)
        s.over(o[...,:3]/np.maximum(a,1e-3)[...,None]*dark,a*al)
    def poly(s,fn,col,al=1):
        m=np.zeros((CH,CW),np.uint8); fn(m); s.over(np.array(col,np.float32),m.astype(np.float32)/255*al)
    def line(s,p,w,col,al=1): s.poly(lambda m:cv2.polylines(m,[np.int32(np.array(p)*AS*16)],False,255,int(w*AS),cv2.LINE_AA,4),col,al)
    def rr(s,x,y,w,h,r,col,al=1):
        def f(m):
            q=[]
            for cx,cy,a0 in((x+w-r,y+r,-90),(x+w-r,y+h-r,0),(x+r,y+h-r,90),(x+r,y+r,180)):
                for a in np.deg2rad(np.linspace(a0,a0+90,12)): q.append((cx+r*np.cos(a),cy+r*np.sin(a)))
            cv2.fillPoly(m,[np.int32(np.array(q)*AS*16)],255,cv2.LINE_AA,4)
        s.poly(f,col,al)
def pop(u,f=11,g=9):
    return 0 if u<=0 else 1-np.exp(-g*u)*np.cos(f*u)
def sm(u): u=min(max(u,0),1); return u*u*(3-2*u)
def syiling(k,x,y,s,ph,label='DINAR',al=1):
    "syiling berpusing 3D: ph=0 menghadap depan"
    im=coin(label); c=np.cos(ph); w=max(abs(c),.06); e=14*s*np.sin(ph)
    for q in np.linspace(1,0,6)[:-1]: k.spr(im,x+e*q,y,s*w,s,al=al,dark=.66)
    k.spr(im,x,y,s*w,s,al=al,dark=.86+.14*abs(c))
def bayang(k,x,y,w,al=.16): 
    k.poly(lambda m:cv2.ellipse(m,(int(x*AS),int(y*AS)),(max(1,int(w*AS)),max(1,int(w*.13*AS))),0,0,360,255,-1,cv2.LINE_AA),(70,48,28),al)
def dua(k,u,cue,pilih=False):
    XB,XC=(150,490) if pilih else (180,460)
    a=[pop(u),pop(u-.12)]; b=[0.,0.]
    if pilih:  # anak panah beralih kiri-kanan
        s=np.sin(u*4.2); s=np.sign(s)*abs(s)**.4; b=[max(0,-s),max(0,s)]
    else:
        for i,c in enumerate(cue[:2]): v=u-c; b[i]=(np.exp(-4*v)*abs(np.sin(8*v)) if v>0 else 0)
    hb=14*np.sin(u*2.6); hc=14*np.sin(u*2.6+1.6); Y=190
    for x,i in((XB,0),(XC,1)): bayang(k,x,326,82*a[i]*(1-.25*b[i]))
    k.spr(bar(),XB,Y-hb*.5-34*b[0],.82*a[0]*(1+.10*b[0]),rot=.07*np.sin(u*2.1)+.10*b[0])
    c=cue[1] if len(cue)>1 and not pilih else .1; v=u-c
    ph=2*np.pi*(1-sm(v/.8)) if v>0 else .35*np.sin(u*2)
    syiling(k,XC,Y-hc*.5-34*b[1],.84*a[1]*(1+.10*b[1]),ph)
    if pilih:
        x=316+14*s; d=1 if s>0 else -1
        k.line([(320-d*38+10*s,190),(320+d*38+10*s,190)],15,(190,40,44)); k.line([(320+d*12+10*s,164),(320+d*40+10*s,190),(320+d*12+10*s,216)],15,(190,40,44))
def imbang(k,u,A=None,B=None,sa=.42,sb=.46):
    e=pop(u,9,7); th=.30*np.exp(-1.5*u)*np.cos(5.2*u); cx,cy=320,62; R=205*min(e,1.1)
    k.rr(312,62,16,246,8,DARK); k.rr(240,304,160,20,10,DARK)
    for d,im,s in((-1,bar() if A is None else A,sa),(1,coin() if B is None else B,sb)):
        x,y=cx+d*R*np.cos(th),cy+d*R*np.sin(th); py=y+172
        k.line([(x,y),(x-76,py)],4,DARK); k.line([(x,y),(x+76,py)],4,DARK)
        k.spr(im,x,py-im.shape[0]*s/2+4,s*min(e,1.1)); k.rr(x-88,py,176,15,7,DARK)
    k.line([(cx-R*np.cos(th),cy-R*np.sin(th)),(cx+R*np.cos(th),cy+R*np.sin(th))],14,(210,140,14)); k.spr(coin('',120),cx,cy,.36)
@lru_cache(None)
def gram():  # jongkong kecil 5 gram
    w,h=150,210
    def f(im,d):
        m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((4,4,w*2-5,h*2-5),34,fill=255)
        im.paste(Image.fromarray(_fill(np.array(m),GOLD)),(0,0)); d.rounded_rectangle((22,22,w*2-23,h*2-23),22,outline=(166,104,10,255),width=6)
        _txt(d,(w,h-36),'5',170,(140,84,6,255)); _txt(d,(w,h+90),'GRAM',66,(140,84,6,255))
    return _mk(w,h,f)
@lru_cache(None)
def duit():  # wang kertas generik (bukan rupa sebenar)
    w,h=270,140
    def f(im,d):
        d.rounded_rectangle((4,4,w*2-5,h*2-5),22,fill=(112,176,128,255),outline=(44,112,70,255),width=8)
        d.rounded_rectangle((28,28,w*2-29,h*2-29),14,outline=(206,234,210,255),width=5)
        d.ellipse((w-84,h-84,w+84,h+84),fill=(206,234,210,255)); _txt(d,(w,h),'RM',88,(44,112,70,255))
        for x in(74,w*2-74): d.ellipse((x-18,h-18,x+18,h+18),fill=(44,112,70,255))
    return _mk(w,h,f)
COK,COKG=(140,86,48),(104,60,32)
def dompet_blk(k,x,y,e): k.rr(x-140*e,y-78*e,280*e,150*e,24*e,COKG)
def dompet_dpn(k,x,y,e):
    k.rr(x-150*e,y-48*e,300*e,140*e,26*e,COK)
    q=[(x+a*e,y+b*e) for a,b in((-132,-32),(132,-32),(132,76),(-132,76),(-132,-32))]
    for a,b in zip(q,q[1:]):  # jahitan
        n=int(np.hypot(b[0]-a[0],b[1]-a[1])/(18*e+.1))
        for i in range(n): u0,u1=i/n,(i+.55)/n; k.line([(a[0]+(b[0]-a[0])*u0,a[1]+(b[1]-a[1])*u0),(a[0]+(b[0]-a[0])*u1,a[1]+(b[1]-a[1])*u1)],3,(206,160,112))
    k.rr(x+66*e,y-4*e,92*e,48*e,22*e,COKG); k.spr(coin('',120),x+94*e,y+20*e,.2*e)
def dompet(k,u,im,s,n=1):
    "barang jatuh masuk ke dalam dompet"
    e=pop(u); X,Y=320,226; bayang(k,X,326,150*e); dompet_blk(k,X,Y,e)
    for i in range(n):
        v=sm((u-.28-i*.2)/.38)
        if u>.28+i*.2:
            y=20+(Y-88-20)*v+5*np.sin(u*3+i); k.spr(im,X+(i-(n-1)/2)*26,y,s,rot=(i-(n-1)/2)*.16+.08*np.sin(u*2.4)*v,al=min(1,(u-.28-i*.2)/.1))
    b=max(0,u-.62); dompet_dpn(k,X,Y+6*np.exp(-7*b)*np.sin(22*b)*(u>.62),e)
def duitsusut(k,u,cue):
    "cue: masuk, ambil, masuk, ambil, habis"
    e=pop(u); X,Y=320,226; bayang(k,X,326,150*e); c=list(cue)+[99]*5; z=.05*np.sin(30*(u-c[4]))*np.exp(-4*(u-c[4])) if u>c[4] else 0
    dompet_blk(k,X,Y,e)
    for a,b in((c[0],c[1]),(c[2],c[3])):
        if a<u:
            i=sm((u-a)/.24); o=sm((u-b)/.32); k.spr(duit(),X+250*o,20+118*i-120*o,.8,rot=.35*o,al=min(1,(u-a)/.08)*(1-o))
    dompet_dpn(k,X+z*200,Y,e)
    if u>c[4]:
        v=u-c[4]
        for i in range(3):  # rama-rama debu kosong -> garisan "tiada"
            q=min(1,v/.25); a=-np.pi/2+(i-1)*.5; k.line([(X+92*np.cos(a),Y-20+92*np.sin(a)),(X+(92+52*q)*np.cos(a),Y-20+(92+52*q)*np.sin(a))],9,(190,40,44))
def hujan(k,u):
    e=pop(u); X=320; bayang(k,X,332,130*e); g=np.random.default_rng(3)
    for i in range(22):
        x=g.uniform(170,470); v=(u*1.9+g.uniform())%1; y=100+v*190
        if 185<x<455 and y>222: continue
        if u>.15: k.line([(x,y),(x-7,y+24)],5,(92,150,206),.85*min(1,(u-.15)*5)*min(1,(1-v)*6))
    dompet_blk(k,X,270,.62*e); k.spr(gram(),X,226,.36*e); dompet_dpn(k,X,270,.62*e); d=8*np.sin(u*1.8)
    def awan(m):
        for a,b,r in((-82,10,40),(-34,-16,54),(30,-10,48),(82,12,36)): cv2.circle(m,(int((X+d+a*e)*AS),int((74+b*e)*AS)),int(max(1,r*e)*AS),255,-1,cv2.LINE_AA)
        cv2.rectangle(m,(int((X+d-82*e)*AS),int(76*AS)),(int((X+d+82*e)*AS),int((74+48*e)*AS)),255,-1)
    k.poly(awan,(120,134,150))
def kekal(k,u):
    "kalendar TAHUN 1 -> TAHUN 2, jongkong 5 gram tetap"
    e=pop(u); a=pop(u-.12); v=(u-.75)/.35; n=1 if v<.5 else 2; sy=1 if v<=0 or v>=1 else max(.04,abs(np.cos(np.pi*v)))
    x,y=185,180; bayang(k,x,326,100*e); bayang(k,465,326,74*a)
    k.rr(x-98*e,y-112*e,196*e,220*e,20*e,DARK); k.rr(x-89*e,y-56*e,178*e,155*e,12*e,(255,252,245)); k.rr(x-98*e,y-112*e,196*e,58*e,20*e,(190,40,44))
    for q in(-50,50): k.rr(x+q*e-7,y-130*e,14,38*e,6,(150,150,150))
    k.spr(_lab('TAHUN',(255,255,255,255),104),x,y-80*e,.5*e); k.spr(_lab(str(n),DARK+(255,),210,200,150),x,y+24*e,.95*e,.95*e*sy)
    k.spr(gram(),465,180-10*abs(np.sin(u*2.4)),1.22*a,rot=.05*np.sin(u*2))
    w=sm((u-1.15)/.25)
    if w>0:
        p=np.array([(520,262),(540,284),(580,232)],float); L=np.vstack([p[0]+(p[1]-p[0])*np.linspace(0,1,10)[:,None],p[1]+(p[2]-p[1])*np.linspace(0,1,16)[:,None]]); k.line(L[:max(2,int(26*w))],15,(40,130,70))
def emasduit(k,u,cue,pilih=False):
    a=[pop(u),pop(u-.12)]; b=[0.,0.]
    if pilih: s=np.sin(u*4.6); s=np.sign(s)*abs(s)**.4; b=[max(0,-s),max(0,s)]
    else:
        for i,c in enumerate(cue[:2]): v=u-c; b[i]=(np.exp(-4*v)*abs(np.sin(8*v)) if v>0 else 0)
    for x,i,w in((150,0,76),(480,1,120)): bayang(k,x,322,w*a[i]*(1-.25*b[i]))
    k.spr(gram(),150,185-7*np.sin(u*2.6)-34*b[0],1.2*a[0]*(1+.1*b[0]),rot=.07*np.sin(u*2.1)+.08*b[0])
    for j in(2,1,0): k.spr(duit(),480+j*8-8,205-j*26-7*np.sin(u*2.6+1.5)-34*b[1],.86*a[1]*(1+.1*b[1]),rot=.05*np.sin(u*2+j*.7)+(j-1)*.07)
    if pilih: k.spr(_lab('?',(190,40,44,255),230,160,170),292,180,(.9+.1*np.sin(u*9))*min(1,u*5))
def tukar(k,u):
    "petak menjadi bulat menjadi petak"
    e=pop(u); w=sm((u-.55)/.45)-sm((u-1.5)/.45); hw=104+26*w; hh=140-10*w; r=22+108*w
    rot=w*np.pi*.5; bayang(k,320,328,100*e); im=bar() if w<.5 else coin()
    a=np.linspace(0,2*np.pi,200,endpoint=False); q=[]
    for cx,cy,a0 in((hw-r,-(hh-r),-90),(hw-r,hh-r,0),(-(hw-r),hh-r,90),(-(hw-r),-(hh-r),180)):
        for t in np.deg2rad(np.linspace(a0,a0+90,24)): q.append((cx+r*np.cos(t),cy+r*np.sin(t)))
    q=np.array(q)*e; q=q+[320,172]
    m=np.zeros((CH,CW),np.uint8); cv2.fillPoly(m,[np.int32(q*AS*16)],255,cv2.LINE_AA,4)
    k.over(_grad(CW,CH,GOLD),m.astype(np.float32)/255); cv=q-[320,172]
    k.line(np.vstack([cv,cv[:1]])*.88+[320,172],3,(166,104,10)); 
    f=abs(2*w-1)**2  # label memudar semasa bertukar
    if f>.02:
        T=_lab('PETAK' if w<.5 else 'BULAT'); k.spr(T,320,172,.5*e,al=f)
    for d in(-1,1):
        x=320+d*215; k.line([(x-d*30,172),(x+d*26,172)],10,DARK,.55*min(1,u*3)); k.line([(x+d*4,150),(x+d*28,172),(x+d*4,194)],10,DARK,.55*min(1,u*3))
@lru_cache(None)
def _lab(t,col=(140,84,6,255),size=180,w=420,h=110): return _mk(w,h,lambda im,d:_txt(d,(w,h),t,size,col))
def akaun(k,u,lv=(.15,.8),jatuh=True):
    "telefon akaun GAP, paras emas naik; jatuh=False: kosong, bergoyang"
    e=pop(u); sh=0 if jatuh else .05*np.sin(u*26)*np.exp(-2.2*max(0,u-.35))*(u>.35); cx=320
    def P(x,y): return x*1.,y
    w,h=216*e,324*e
    if w<30: return
    x0,y0=cx-w/2+sh*260,170-h/2; bayang(k,cx,333,118*e)
    k.rr(x0,y0,w,h,30*e,DARK); k.rr(x0+11*e,y0+11*e,w-22*e,h-22*e,20*e,(255,250,240))
    L=lv[0]+(lv[1]-lv[0])*sm((u-.35)/1.3); bot,top=y0+h-11*e,y0+92*e; yl=bot-(bot-top)*L
    if L>.01:
        xs=np.linspace(x0+11*e,x0+w-11*e,40); W=[(x,yl+5*np.sin(x*.06+u*6)) for x in xs]
        m=np.zeros((CH,CW),np.uint8); cv2.fillPoly(m,[np.int32(np.array(W+[(xs[-1],bot-10),(xs[-1]-14,bot),(xs[0]+14,bot),(xs[0],bot-10)])*AS*16)],255,cv2.LINE_AA,4)
        k.over(_grad(CW,CH,GOLD),m.astype(np.float32)/255)
    k.spr(_lab('AKAUN GAP',(58,42,30,255),116),cx+sh*260,y0+52*e,.5*e)
    if jatuh:
        for i in range(7):
            v=(u-.3-i*.22)/.5
            if 0<v<1:
                x=cx+[-44,38,-8,52,-50,14,-26][i]; y=y0+84+(yl-y0-84)*v*v; syiling(k,x,y,.17,v*7+i,'',al=min(1,v*6)*min(1,(1-v)*8))
    else: k.line([(cx-34+sh*260,y0+h*.6),(cx+34+sh*260,y0+h*.6)],9,(190,40,44),sm((u-.3)/.2))
def timbun(k,u):
    "syiling emas bertimbun, tiga lajur makin tinggi"
    n=[2,4,6]; j=0
    for c,x in enumerate((150,320,490)):
        bayang(k,x,322,92)
        for i in range(n[c]):
            v=u-j*.085; j+=1
            if v<=0: continue
            f=min(1,v/.2); y=300-i*36-(1-f*f)*220+(5*np.exp(-9*(v-.2))*np.sin(26*(v-.2)) if v>.2 else 0)
            for q,col in((16,(150,92,8)),(8,(196,130,18))):
                k.poly(lambda m:cv2.ellipse(m,(int(x*AS),int((y+q)*AS)),(int(80*AS),int(23*AS)),0,0,360,255,-1,cv2.LINE_AA),col,min(1,v*9))
            k.spr(coin(''),x,y,80/140,23/140,al=min(1,v*9))
def cincin(k,u):
    e=[pop(u),pop(u-.14)]; gap=150*(1-sm((u-.1)/.45)); c=[(252-gap,206),(388+gap,206)]; bayang(k,320,330,170*min(1,e[1]+.01))
    def arc(i,a0,a1):
        for w,col,dr in((26,(176,112,12),0),(18,(236,182,54),0),(5,(255,240,180),-5)):
            a=np.linspace(a0,a1,60); r=(98+dr)*e[i]; k.line([(c[i][0]+r*np.cos(t),c[i][1]+r*np.sin(t)) for t in a],max(1,w*e[i]),col)
    if e[0]>.05: arc(0,0,2*np.pi)
    if e[1]>.05: arc(1,0,2*np.pi); arc(0,-.9,.15)   # saling berkait
    if e[1]>.05:
        x,y=c[1][0],c[1][1]-110*e[1]; s=e[1]
        k.poly(lambda m:cv2.fillPoly(m,[np.int32(np.array([(x-38*s,y-22*s),(x-20*s,y-44*s),(x+20*s,y-44*s),(x+38*s,y-22*s),(x,y+16*s)])*AS*16)],255,cv2.LINE_AA,4),(190,226,240))
        k.line([(x-38*s,y-22*s),(x+38*s,y-22*s)],3,(255,255,255)); k.line([(x-14*s,y-22*s),(x,y+14*s),(x+14*s,y-22*s)],3,(255,255,255))
def _kilau(k,u,P):
    for i,(x,y) in enumerate(P):
        v=((u-.45-i*.27)%1.35)/.5 if u>.45+i*.27 else -1
        if 0<v<1: k.spr(kilau(),x,y,1.1*np.sin(np.pi*v),rot=v*.9)
@lru_cache(64)
def _g(n,q,cue):
    u=q/30; k=K()
    if n=='dua': dua(k,u,cue); _kilau(k,u,[(262,80),(560,90),(92,250)])
    elif n=='pilih': dua(k,u,cue,True)
    elif n=='imbang': imbang(k,u)
    elif n=='tukar': tukar(k,u); _kilau(k,u,[(440,70),(204,286)])
    elif n=='akaun': akaun(k,u); _kilau(k,u,[(460,90),(180,200),(474,262)])
    elif n=='penuh': akaun(k,u,(0,1)); _kilau(k,u,[(460,90),(180,200),(474,262)])
    elif n=='kosong': akaun(k,u,(0,0),False)
    elif n=='timbun': timbun(k,u); _kilau(k,u,[(548,70),(230,180),(390,120)])
    elif n=='cincin': cincin(k,u); _kilau(k,u,[(452,60),(140,120),(320,60)])
    elif n=='imbangduit': imbang(k,u,duit(),gram(),.6,.6)
    elif n=='emasduit': emasduit(k,u,cue); _kilau(k,u,[(232,70),(66,110),(225,270)])
    elif n=='manahabis': emasduit(k,u,cue,True)
    elif n=='dompetemas': dompet(k,u,gram(),.92); _kilau(k,u-.4,[(420,60),(214,90),(450,150)])
    elif n=='dompetduit': dompet(k,u,duit(),.8,3)
    elif n=='duitsusut': duitsusut(k,u,cue)
    elif n=='hujan': hujan(k,u)
    elif n=='kekal': kekal(k,u); _kilau(k,u,[(556,70),(380,110),(376,270)])
    else: raise SystemExit('Ikon tak dikenali: '+n)
    return np.clip(k.rgb,0,255).astype(np.uint8),np.clip(k.a*255,0,255).astype(np.uint8)
def gambar(n,u,cue=()): return _g(n,int(max(0,u)*30+.5),tuple(cue))
