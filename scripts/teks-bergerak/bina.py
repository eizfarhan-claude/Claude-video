"""Bina skrip.json daripada blok ringkas + masa setiap perkataan (captions.json video asal).
  python3 bina.py data/teks/v46.txt data/teks/v46.words.json data/teks/v46.json
Fail .txt: baris 'header: A | B', 'end: 72.5'; blok dipisah baris kosong; baris pertama boleh '@-90' (sudut).
  'DINAR EMAS *270'  saiz 270, * = emas; '!' = merah, '+' = hijau, tiada tanda = gelap; hujung ':petak' / ':bulat' / ':tick'
  'TEKS = sebut'     jika ejaan teks lain daripada sebutan; '#klip dinar' gambar emas (dinar/bars/coin), '#akaun 5 @kata'  ikon (nilai, perkataan isyarat)"""
import sys,re,json
T,WJ,OUT=sys.argv[1:4]; W=json.load(open(WJ)); n=lambda s: re.sub(r'[^a-z0-9.]','',s.lower()).strip('.')
w=[(n(p),x['start']) for x in W for p in x['text'].split()]; cur=0; D={'watermark':'Izzat Farhan | Public Gold','bg':'putih','blocks':[]}
def cari(ws,i0,jauh=14):  # mula perkataan ws (berturutan) selepas i0
    for i in range(i0,min(len(w),i0+jauh)):
        if all(i+j<len(w) and w[i+j][0]==x for j,x in enumerate(ws)): return i
    sys.exit(f'Tak jumpa {ws} selepas "{" ".join(x[0] for x in w[i0:i0+10])}"')
skip=[]
for b in re.split(r'\n\s*\n',open(T).read().strip()):
    L=[x.strip() for x in b.split('\n') if x.strip()]; B={'angle':0,'lines':[]}; pend=None
    for l in L:
        if l.startswith('header:'): D['header']=[x.strip() for x in l[7:].split('|')]; continue
        if l.startswith('end:'): D['end']=float(l[4:]); continue
        if l.startswith('@'): B['angle']=int(l[1:]); continue
        if l.startswith('#'):
            q=l[1:].split('@'); a=q[0].split(); pend={'clip':a[1],'speed':.5} if a[0]=='klip' else {'anim':a[0]}; cues=[x.strip() for x in q[1:]]
            if len(a)>1 and a[0]!='klip': pend['nilai']=' '.join(a[1:])
            continue
        m=re.match(r'(.+?)(?:\s*=\s*(.+?))?\s+([*!+]?)(\d+)(?::(\w+))?$',l); t,sb,c,s,sh=m.groups()
        ws=[n(x) for x in (sb or t).split() if n(x)]; i=cari(ws,cur); skip+=[x[0] for x in w[cur:i]]; cur=i+len(ws)
        k={'text':t,'size':int(s),'color':{'*':'emas','!':'merah','+':'hijau'}.get(c,'gelap'),'t':round(w[i][1]-.04,2)}
        if sh: k['shape']=sh
        if pend: pend['t']=round(k['t']-.25,2); pend['_c']=(cues,i); B['lines'].append(pend); pend=None
        B['lines'].append(k)
    for k in B['lines']:
        if '_c' in k: cu,i=k.pop('_c'); k.update({'cue':[round(w[cari([n(x)],i,20)][1],2) for x in cu]} if cu else {})
    if B['lines']: D['blocks'].append(B)
D['blocks'][0]['lines'][0]['t']=min(D['blocks'][0]['lines'][0]['t'],-.1)
json.dump(D,open(OUT,'w'),ensure_ascii=False,indent=1); print(len(D['blocks']),'blok; perkataan tak dipaparkan:',' '.join(skip+[x[0] for x in w[cur:]]))
