"""Turn the CC0 MakeHuman base mesh into a small rigged file for the renderer (body, longyi, clothes, hair, eyes, teeth, face shapes, 163 bones).
usage: python build_human.py MAKEHUMAN_DATA_DIR OUTDIR"""
import json,sys,os,struct,collections,numpy as np
D,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
V=[];g='';F=collections.defaultdict(list)
for l in open(D+'/3dobjs/base.obj'):
    p=l.split()
    if not p:continue
    if p[0]=='v':V.append([float(q) for q in p[1:4]])
    elif p[0]=='g':g=p[1]
    elif p[0]=='f':F[g].append([int(q.split('/')[0])-1 for q in p[1:]])
V=np.array(V);N=len(V)
def target(f):
    d=np.zeros((N,3))
    for l in open(f'{D}/targets/{f}.target'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#':d[int(p[0])]=[float(q) for q in p[1:]]
    return d
R=json.load(open(D+'/rigs/default.mhskel'));W=json.load(open(D+'/rigs/default_weights.mhw'))['weights']
order=[];
def visit(b):
    order.append(b);[visit(c) for c,k in R['bones'].items() if k['parent']==b]
[visit(b) for b,k in R['bones'].items() if not k['parent']]
bi={b:i for i,b in enumerate(order)}
acc=[[] for _ in range(N)]
for b,l in W.items():
    for i,w in l:acc[int(i)].append((w,bi[b]))
SI=np.zeros((N,4),np.uint8);SW=np.zeros((N,4),np.float32)
for i,a in enumerate(acc):
    a=sorted(a,reverse=True)[:4] or [(1,0)];s=sum(w for w,_ in a) or 1
    for j,(w,b) in enumerate(a):SI[i,j]=b;SW[i,j]=w/s
U='expression/units/asian/'
SH={'blinkL':'eye-left-closure','blinkR':'eye-right-closure','wideL':'eye-left-opened-up','wideR':'eye-right-opened-up','slitL':'eye-left-slit','slitR':'eye-right-slit','madL':'eyebrows-left-down','madR':'eyebrows-right-down','sadL':'eyebrows-left-inner-up','sadR':'eyebrows-right-inner-up','upL':'eyebrows-left-up','upR':'eyebrows-right-up','open':'mouth-open','smile':'mouth-corner-puller','frown':'mouth-depression','snarl':'mouth-upward-retraction','pucker':'mouth-pursing','stretch':'mouth-retraction','part':'mouth-part-later','lower':'mouth-depression-retraction'}
def make(name,sex,extra,old=0,fat=0):
    v=V.copy()
    for age,a in (('young',1-old),('old',old)):
        if a:
            v=v+a*target(f'macrodetails/asian-{sex}-{age}')
            for w,b in (('averageweight',1-fat),('maxweight',fat)):
                if b:v=v+a*b*target(f'macrodetails/universal-{sex}-{age}-averagemuscle-{w}')
    for f,a in extra:v=v+a*target(f)
    J={k:v[ix].mean(0) for k,ix in R['joints'].items()}
    tri=lambda fs:[t for f in fs for t in ([f[:3]] if len(f)==3 else [[f[0],f[1],f[2]],[f[0],f[2],f[3]]])]
    dom=SI[:,0];names=np.array(order)
    # clothes come from the fitted shell around the body; the skin underneath them is thrown away
    hid={'spine01','spine02','spine03','spine04','spine05','root','pelvis.L','pelvis.R','breast.L','breast.R','upperleg01.L','upperleg01.R','upperleg02.L','upperleg02.R','special01'}
    neck=J['neck01____head'];cy=lambda f:v[f].mean(0)
    hem=J['spine05____head'][1]-1.3;el=J['lowerarm01.L____head'];sh=J['upperarm01.L____head']
    def sleeve(c):
        q=np.array([abs(c[0]),c[1],c[2]]);d=el-sh;t=float((q-sh)@d/(d@d));return t if np.linalg.norm(q-sh-t*d)<.78 else (0. if abs(c[0])<sh[0]+.15 else 9.)
    def inshirt(f):
        c=cy(f);return c[1]>hem-.6 and sleeve(c)<cut+.1
    def skin(f):
        c=cy(f);n=names[dom[f]]
        if any(q.startswith(('upperleg','pelvis','root','breast')) for q in n):return False
        if sum(q in hid for q in n)>=2:return c[1]>neck[1]-.42 and abs(c[0])<.75
        if any(q.startswith(('clavicle','shoulder')) for q in n):return c[1]>neck[1]-.42 and abs(c[0])<.75
        if any(q.startswith('upperarm') for q in n):return sleeve(c)>cut-.12
        return True
    cut=.62 if sex=='male' else .42
    parts={'skin':[f for f in F['body'] if skin(f)],'eyes':F['helper-l-eye']+F['helper-r-eye'],'teeth':F['helper-upper-teeth']+F['helper-lower-teeth'],'tongue':F['helper-tongue'],'lashes':[f for k in F if 'eyelash' in k for f in F[k]],'shirt':[f for f in F['helper-tights'] if inshirt(f)],'skirt':F['helper-skirt'],'hair':F['helper-hair']}
    out={'bones':[],'parts':{},'shapes':list(SH),'joints':{k:np.round(J[k+'____head'],4).tolist() for k in ('eye.L','eye.R','jaw','head','neck01','oris05','oris01')}|{'hem':round(float(hem),3),'cut':cut,'el':np.round(el,3).tolist(),'sh':np.round(sh,3).tolist()}}
    for b in order:
        k=R['bones'][b];out['bones'].append([b,bi[k['parent']] if k['parent'] else -1,*np.round(J[k['head']],4).tolist(),*np.round(J[k['tail']],4).tolist()])
    dl={k:target(U+f) for k,f in SH.items()};bin=b''
    def put(a):
        nonlocal bin;o=len(bin);bin+=a.tobytes();bin+=b'\0'*(-len(bin)%4);return [o,a.size]
    for pn,fs in parts.items():
        t=np.array(tri(fs),np.uint32);u,inv=np.unique(t,return_inverse=True);p={'pos':put(v[u].astype(np.float32)),'idx':put(inv.reshape(-1).astype(np.uint32)),'si':put(SI[u]),'sw':put(SW[u]),'morph':{}}
        for k,d in dl.items():
            if np.abs(d[u]).max()>1e-4:p['morph'][k]=put(d[u].astype(np.float32))
        out['parts'][pn]=p
    open(f'{O}/{name}.bin','wb').write(bin);json.dump(out,open(f'{O}/{name}.json','w'));print(name,len(bin)//1024,'KB height',round(float(v[np.unique(np.array(tri(F['body'])))][:,1].ptp()) if hasattr(np.ndarray,'ptp') else float(np.ptp(v[np.unique(np.array(tri(F['body'])))][:,1])),2))
eyes=lambda a,h:[('eyes/l-eye-scale-incr',a*1.9),('eyes/r-eye-scale-incr',a*1.9),('eyes/l-eye-height2-incr',h),('eyes/r-eye-height2-incr',h)]
make('phyo','male',eyes(1,.7)+[('head/head-oval',.4),('mouth/mouth-scale-horiz-incr',.5)])
make('nini','female',eyes(1,.8)+[('head/head-oval',.7)])
make('htoo','male',eyes(.75,.5)+[('head/head-round',.8),('stomach/stomach-pregnant-incr',.75),('nose/nose-scale-horiz-incr',.6),('mouth/mouth-scale-horiz-incr',.7)],old=.42,fat=.6)
make('auntie','female',eyes(.8,.6)+[('head/head-round',.7),('mouth/mouth-scale-horiz-incr',.4),('nose/nose-scale-horiz-incr',.4)],old=.5,fat=.55)
