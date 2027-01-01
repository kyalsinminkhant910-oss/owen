"""Original score + sound effects, all synthesised here: no samples, loops or existing melodies, so nothing to license or claim.
usage: mix.py <episode_dir> <out.wav>   Reads cues.json (written by render.cjs) so sound always lands on the picture."""
import sys,json,pathlib,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
ep=pathlib.Path(sys.argv[1]); J=json.load(open(ep/"cues.json")); C=J["CUES"]; SR=48000; D=J["DUR"]; N=int(D*SR); R=np.random.default_rng(11)
v,_=sf.read(ep/"voice_track.wav"); v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
T=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f:sosfilt(butter(2,f,fs=SR,output='sos'),x)
nz=lambda n:R.standard_normal(n)
nf=lambda m:440*2**((m-69)/12)
DUCK=(.58,.45)   # how far music and effects drop under speech; a score.py may change it
mus=np.zeros((N+SR*8,2)); fx=np.zeros_like(mus)
def add(b,t,x,g=1,pan=0):
    i=int(max(0,t)*SR); x=x[:max(0,len(b)-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.41; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.41
_c={}
def harp(m,d=2.2,b=.6):   # plucked string voiced like a saung-gauk
    if (m,d,b) in _c: return _c[m,d,b]
    f=nf(m); p=int(SR/f); y=np.zeros(int(d*SR)); ex=lp(R.uniform(-1,1,p),900+f*8*b); y[:p]=ex/abs(ex).max(); k=.9965 if f<300 else .994
    for i in range(p,len(y),p):
        q=y[i-p:i]; q=k*(.5*q+.5*np.roll(q,1)); n=min(p,len(y)-i); y[i:i+n]=q[:n]
    r=f*(p+.5)/SR; y=np.interp(np.arange(int(len(y)/r)-2)*r,np.arange(len(y)),y); y*=np.minimum(1,(len(y)-np.arange(len(y)))/4000); _c[m,d,b]=y; return y
def strings(m,d,at=.25,rel=.4,br=1600):   # detuned bowed section
    t=T(d); f=nf(m); x=sum(np.sin(2*np.pi*f*h*(1+.0022*s)*t+.12*np.sin(2*np.pi*(5+.3*s)*t+s)+s*h)/h**1.15 for h in range(1,8) for s in(-1.3,0,1.1))/6
    return lp(x,br)*np.clip(t/at,0,1)*np.clip((d-t)/rel,0,1)
def pat(f,g=1): t=T(.5); return (np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-t/.02)))/SR)*np.exp(-t/.13)+.25*nz(len(t))*np.exp(-t/.007))*g
def big(g=1): t=T(1.4); return (np.sin(2*np.pi*np.cumsum(44*(1+1.6*np.exp(-t/.035)))/SR)*np.exp(-t/.34)+lp(nz(len(t)),400)*2*np.exp(-t/.05))*g
def tick(g=1): t=T(.08); return bp(nz(len(t)),4500,11000)*np.exp(-t/.014)*g
def temple(d=7,f=92):   # large bronze bell: inharmonic partials, slow beating, long tail, no clapper rattle
    t=T(d); P=[(.5,.55,1),(1,.9,.8),(1.19,.55,.62),(1.5,.35,.5),(2,.6,.42),(2.51,.3,.3),(3.01,.26,.22),(4.17,.16,.14),(5.43,.1,.09)]
    x=sum(a*(np.sin(2*np.pi*f*r*t)+.7*np.sin(2*np.pi*f*r*1.0035*t+1))*np.exp(-t/(d*.42*k)) for r,a,k in P); return (x*np.minimum(1,t/.004)+lp(nz(len(t)),900)*np.exp(-t/.02)*1.2)*.42
# ---- score. Pentatonic on D, written for this film.
sc=[50,52,55,57,59]; dg=lambda n:sc[n%5]+12*(n//5)
def groove(a,b,step,line,g,bass,drums=1,oct=0,str_=None):
    k=0; t=a
    while t<b-.02:
        i=k%16; n=line[k%len(line)]; fade=min(1,(b-t)/.8)
        if n is not None: add(mus,t+R.uniform(0,.006),harp(dg(n)+12+oct,1.8,.9),.27*g*fade,.3)
        if i%4==0: add(mus,t,harp(bass[(k//16)%len(bass)],2.2,.45),.36*g*fade,-.25)
        if i in(6,14): add(mus,t,harp(bass[(k//16)%len(bass)]+12,1.6,.5),.2*g*fade,-.25)
        if drums:
            if i in(0,8,11): add(mus,t,pat(82,.42*drums*g),1,-.1)
            if i in(4,12): add(mus,t,pat(138,.32*drums*g),1,.15)
            add(mus,t,tick(.10*drums*g*(1 if i%2==0 else .5)),1,.4)
        if str_ and i==0:
            for m in str_[(k//16)%len(str_)]: add(mus,t,strings(m,min(step*17,b-t+.3),.3,.35),.085*g)
        t+=step; k+=1
def sparse(a,b,seq,step,g,ch):
    t=a;k=0
    while t<b-.3:
        n=seq[k%len(seq)]
        if n is not None: add(mus,t,harp(dg(n)+12,3.2,.45),.26*g,.2)
        if k%8==0:
            for m in ch[(k//8)%len(ch)]: add(mus,t,strings(m,min(step*9,b-t+.6),1.0,1.0,1100),.10*g)
        t+=step;k+=1
exec(compile((ep/"score.py").read_text(),"score.py","exec"))   # each episode has its own music
# ---- effects
def S(k):
    if k=='hit': return big(.8)
    if k=='boom': return big(1.3)
    if k=='moo': x=T(1.3); f=118+34*np.sin(np.pi*np.clip(x/1.1,0,1))+2*np.sin(2*np.pi*5*x); q=np.cumsum(f)/SR; w=sum(np.sin(2*np.pi*i*q)/i for i in range(1,16)); m=np.clip((x-.18)/.25,0,1); return (lp(w,320)*(1-m)+(bp(w,250,760)*1.1+lp(w,300)*.5)*m)*np.minimum(1,x*12)*np.clip((1.3-x)/.3,0,1)*.42
    if k=='bell': return temple(6.5)
    if k=='metal': return temple(3.2,58)*.55
    if k=='shimmer': x=T(2.2); return sum(np.sin(2*np.pi*nf(n)*x+i)*np.clip((x-i*.09)*8,0,1)*np.exp(-np.maximum(0,x-i*.09)*2.4) for i,n in enumerate((86,88,91,93,98)))*.045
    if k=='whoosh': x=T(.8); n=nz(len(x)); e=np.sin(np.pi*x/.8)**2; return (bp(n,200,900)*(1-x/.8)+bp(n,800,4200)*(x/.8))*e*.45
    if k=='rise': x=T(1.2); return bp(nz(len(x)),400,5000)*(x/1.2)**2.5*.4*np.clip((1.2-x)/.03,0,1)
    if k=='splash': x=T(1.7); return (bp(nz(len(x)),350,2400)*np.exp(-x*2.6)*.6+bp(nz(len(x)),2500,8500)*np.exp(-x*3.4)*.3)*np.minimum(1,x*40)
    if k=='dive': x=T(3.4); return lp(nz(len(x)),380)*np.minimum(1,x*9)*np.clip((3.4-x)/1.6,0,1)*.7+sum(np.where((x>a)&(x<a+.09),np.sin(2*np.pi*(320+260*R.random()+2600*(x-a))*(x-a))*np.sin(np.pi*np.clip((x-a)/.09,0,1)),0) for a in R.random(16)*3)*.09
    if k=='water': x=T(5); return bp(nz(len(x)),250,1300)*(.5+.5*np.sin(2*np.pi*.7*x))*np.sin(np.pi*x/5)*.17
    if k=='storm': x=T(2.8); return bp(nz(len(x)),700,6000)*np.sin(np.pi*x/2.8)**.5*.13
    if k=='fire': x=T(3.8); return (lp(nz(len(x)),260)*.35+bp(nz(len(x)),1200,6000)*(R.random(len(x)//400+2)[(np.arange(len(x))//400)]>.9)*.35)*np.sin(np.pi*x/3.8)**.5
    if k=='creak': x=T(.8); f=130+90*x; return bp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(.5+.5*R.random(len(x))),350,2200)*np.sin(np.pi*x/.8)*.25
    if k=='crack':
        y=np.zeros(int(.7*SR))
        for a,g in((0,1),(.07,.7),(.17,.8),(.3,.4)): x=T(.3); i=int(a*SR); y[i:i+len(x)]+=(bp(nz(len(x)),500,4500)*np.exp(-x*55)+np.sin(2*np.pi*120*x)*np.exp(-x*25))*g*.9
        return y
    if k=='sink': x=T(4); return np.sin(2*np.pi*np.cumsum(92-34*(x/4))/SR)*np.sin(np.pi*x/4)*.34
    if k=='breath': x=T(2.1); return bp(nz(len(x)),900,3800)*np.where(x<.9,np.sin(np.pi*np.clip(x/.9,0,1)),0)*.10+lp(nz(len(x)),700)*np.where(x>1.1,np.sin(np.pi*np.clip((x-1.1)/1,0,1)),0)*(.6+.4*np.sin(2*np.pi*15*x))*.17
    if k=='pencil': x=T(1.2); return bp(nz(len(x)),1800,6500)*(np.sin(2*np.pi*3.4*x)**2)*np.sin(np.pi*x/1.2)**.4*.13
    if k=='erase': x=T(1.2); return bp(nz(len(x)),500,2400)*(np.sin(2*np.pi*4.6*x)**2)*np.sin(np.pi*x/1.2)**.4*.16
    if k=='pop': x=T(.2); return np.sin(2*np.pi*np.cumsum(260+1500*x)/SR)*np.exp(-x*18)*.4
    if k=='birds':
        y=np.zeros(int(2.5*SR))
        for i in range(7): x=T(.14); a=int((i*.31+.08*(i%2))*SR); y[a:a+len(x)]+=np.sin(2*np.pi*np.cumsum(2400+300*(i%3)+900*np.sin(np.pi*x/.14))/SR)*np.sin(np.pi*x/.14)*.07
        return y
    env=lambda x,d:np.sin(np.pi*np.clip(x/d,0,1)); swp=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
    if k=='clink': x=T(.4); return sum(np.sin(2*np.pi*f*x) for f in(2150+R.uniform(-150,150),3720,5210))*np.exp(-x*16)*.07
    if k=='wobble': x=T(2.4); return swp(260+90*np.sin(2*np.pi*3*x))*env(x,2.4)*.10
    if k=='crick': x=T(2.6); return np.sin(2*np.pi*4150*x)*np.clip(np.sin(2*np.pi*31*x),0,1)*(np.sin(2*np.pi*1.7*x)>.1)*env(x,2.6)*.05
    if k=='spook': x=T(1.6); return swp(420+180*np.sin(2*np.pi*.6*x)+9*np.sin(2*np.pi*6*x))*env(x,1.6)*.12
    if k=='thud': x=T(.35); return swp(70+70*np.exp(-x*40))*np.exp(-x*12)*.9
    if k=='ding':
        y=np.zeros(int(1.6*SR))
        for a,n in((0,88),(.32,84)): x=T(1.2); i=int(a*SR); y[i:i+len(x)]+=(np.sin(2*np.pi*nf(n)*x)+.3*np.sin(2*np.pi*nf(n)*2.01*x))*np.exp(-x*4)*.28
        return y
    if k=='boing': x=T(.7); return swp(200+130*np.sin(2*np.pi*10*x)*np.exp(-x*4))*np.exp(-x*5)*.42
    if k=='snore':
        y=np.zeros(int(1.5*SR)); x=T(.75); y[:len(x)]+=np.tanh(3*np.sin(2*np.pi*62*x+2*np.sin(2*np.pi*23*x)))*env(x,.75)*.16; w=T(.6); y[int(.8*SR):int(.8*SR)+len(w)]+=swp(900-300*w/.6)*env(w,.6)*.08; return y
    if k=='fly': x=T(1.3); return swp(300+900*x/1.3+60*np.sin(2*np.pi*7*x))*env(x,1.3)*.11+bp(nz(len(x)),500,3000)*env(x,1.3)*.2
    if k=='thwip': x=T(.22); return bp(nz(len(x)),1500,9000)*np.exp(-x*14)*.6+swp(1800-5200*x)*np.exp(-x*22)*.25
    if k=='sting': x=T(1.5); return sum(np.tanh(2*np.sin(2*np.pi*nf(n)*x*(1+.004*np.sin(2*np.pi*7*x)))) for n in(62,63,68,74,75))*np.exp(-x*2.6)*.13+np.pad(big(.8),(0,max(0,len(x)-len(big(.8)))))[:len(x)]
    if k=='scratch':
        y=np.zeros(int(1.2*SR))
        for i in range(4): x=T(.2); a=int(i*.28*SR); y[a:a+len(x)]+=bp(nz(len(x)),2200,8000)*env(x,.2)*.16
        return y
    if k=='slurp': x=T(.8); return bp(nz(len(x)),900+0,3800)*(.5+.5*np.sin(2*np.pi*26*x))*env(x,.8)*(x/.8)*.55
    if k=='paper': x=T(.8); return bp(nz(len(x)),2500,9000)*(R.random(400)[(x*400).astype(int)]>.5)*np.exp(-x*2.5)*.22
    if k=='bubble': x=T(1.4); return sum(np.where((x>a)&(x<a+.08),np.sin(2*np.pi*(500+400*h+3000*(x-a))*(x-a))*np.sin(np.pi*np.clip((x-a)/.08,0,1)),0) for a,h in zip(R.random(9)*1.25,R.random(9)))*.16
    if k=='horn': x=T(.42); return np.tanh(2*(np.sin(2*np.pi*349*x)+np.sin(2*np.pi*440*x)))*env(x,.42)**.3*.15
    if k=='bark':
        y=np.zeros(int(.5*SR))
        for a in(0,.22): x=T(.16); i=int(a*SR); y[i:i+len(x)]+=np.tanh(3*swp(520-1400*x)+.8*bp(nz(len(x)),500,2500))*env(x,.16)*.26
        return y
    if k=='crash': x=T(1); return bp(nz(len(x)),600,7000)*np.exp(-x*6)*.4+sum(np.sin(2*np.pi*f*x) for f in(713,1130,1890))*np.exp(-x*8)*.08
    if k=='meow': x=T(.75); return np.tanh(2.2*swp(520+330*np.sin(np.pi*np.clip(x/.6,0,1))+12*np.sin(2*np.pi*9*x)))*env(x,.75)*.13
    if k=='clap':
        y=np.zeros(int(.4*SR))
        for a in(0,.012,.026): x=T(.2); i=int(a*SR); y[i:i+len(x)]+=bp(nz(len(x)),900,4200)*np.exp(-x*32)*.55
        return y
    if k=='gurgle': x=T(1.3); return swp(95+45*np.sin(2*np.pi*5.3*x)+25*np.sin(2*np.pi*11*x))*(.5+.5*np.sin(2*np.pi*13*x+3*np.sin(2*np.pi*2*x)))*env(x,1.3)*.5
    if k=='burp':
        x=T(1.9); f=88+34*np.exp(-x*1.5)-20*x/1.9+9*np.sin(2*np.pi*21*x)+R.standard_normal(200)[(x*105).astype(int)]*5; b=np.tanh(3*swp(f)+2*swp(f*2.02))*(.6+.4*np.sin(2*np.pi*(27-6*x)*x)); return (bp(b,140,900)*1.1+bp(b,900,2300)*.6+lp(b,140)*.3)*np.minimum(1,x/.04)*np.clip((1.9-x)/.35,0,1)*.62
    raise KeyError(k)
for a,k in J["SFX"]: add(fx,a,S(k),1,0 if k in('bell','boom') else R.uniform(-.25,.25))
n=int(2.6*SR); ir=nz((n,2))*np.exp(-np.linspace(0,8,n))[:,None]; ir/=np.sqrt((ir**2).sum(0))
mus,fx=mus[:N],fx[:N]
def eqdip(x): return x-.42*sosfiltfilt(butter(1,[900,3800],'band',fs=SR,output='sos'),x,axis=0)   # leave room for speech
e=np.sqrt(sosfiltfilt(butter(2,4,fs=SR,output='sos'),(v**2).mean(1)).clip(0)); k=np.clip(e/.05,0,1)[:,None]
bus=eqdip(mus)*(1-DUCK[0]*k)*.62+fx*(1-DUCK[1]*k)*.62; bus=bus+fftconvolve(bus,ir,axes=0)[:N]*.24
m=v*1.25+bus*.62; g=int(.06*SR); m[-g:]*=np.linspace(1,0,g)[:,None]; m=np.tanh(m*1.2); sp=k[:,0]>.5
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print("speech over music while talking, dB:",round(db(v[sp]*1.25)-db(bus[sp]*.62),1),"peak",abs(m).max().round(2)); sf.write(sys.argv[2],m*.95,SR)
