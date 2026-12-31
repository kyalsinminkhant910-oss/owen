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
c=C; hook=[5,None,7,8,9,None,8,7,10,None,9,7,8,None,5,None]; walk=[5,None,None,7,None,8,None,7,5,None,None,4,None,5,None,None]; low=[0,None,2,None,0,None,3,2]; hope=[7,8,9,10,12,None,10,9,10,None,12,14,12,10,9,10]
groove(0,c['dagon'],.155,hook,1,[38,43],1,0,[(50,57,62),(55,59,62)])
groove(c['dagon'],c['brito'],.24,walk,.95,[38,43,45],.35,0,[(50,57,66),(55,59,67),(57,64,69)])
groove(c['brito'],c['raft'],.19,low,.8,[38,37],.9,0,[(38,50,53),(37,49,56)])
groove(c['raft'],c['snap'],.17,low,.9,[38,41],1,0,[(50,53,57),(49,53,58)])
for t0,t1 in((c['snap'],c['sky']),): add(mus,t0,strings(38,t1-t0+.2,.05),.3); add(mus,t0,strings(49,t1-t0+.2,.05,.3,2600),.12); add(mus,t0,strings(50,t1-t0+.2,.05,.3,2600),.12)
groove(c['sky']+.05,c['dive'],.16,hope,1.0,[43,45],1,0,[(55,62,67,71),(57,61,64,69)])
groove(c['dive'],c['burst'],.145,hook,1.0,[38,41,43],1.2,0,[(50,57,62),(53,57,65),(55,59,67)])
groove(c['burst'],c['hit1'],.145,hope,.9,[45],1,0,[(57,61,64,69)])
groove(c['hit1']+.9,c['nobody'],.29,[12,None,10,None,9,10,None,7],.8,[43,38,45],0,0,[(55,62,67,71),(50,57,62,66),(57,61,64,69)])
def sparse(a,b,seq,step,g,ch):
    t=a;k=0
    while t<b-.3:
        n=seq[k%len(seq)]
        if n is not None: add(mus,t,harp(dg(n)+12,3.2,.45),.26*g,.2)
        if k%8==0:
            for m in ch[(k//8)%len(ch)]: add(mus,t,strings(m,min(step*9,b-t+.6),1.0,1.0,1100),.10*g)
        t+=step;k+=1
sparse(c['nobody']+.5,c['sketch'],[9,None,7,None,5,None,4,None,5,None,None,None,2,None,None,None],.42,1,[(47,54,59),(43,50,59),(40,47,55)])
groove(c['sketch'],c['ask'],.21,[5,None,None,6,None,None,3,None],.6,[45],.25,0,[(57,64),])
groove(c['ask'],D,.155,hook,1,[38,43],1,0,[(50,57,62),(55,59,62)])
# ---- effects
def S(k):
    if k=='hit': return big(.8)
    if k=='boom': return big(1.3)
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
    raise KeyError(k)
for a,k in J["SFX"]: add(fx,a,S(k),1,0 if k in('bell','boom') else R.uniform(-.25,.25))
n=int(2.6*SR); ir=nz((n,2))*np.exp(-np.linspace(0,8,n))[:,None]; ir/=np.sqrt((ir**2).sum(0))
mus,fx=mus[:N],fx[:N]
def eqdip(x): return x-.42*sosfiltfilt(butter(1,[900,3800],'band',fs=SR,output='sos'),x,axis=0)   # leave room for speech
e=np.sqrt(sosfiltfilt(butter(2,4,fs=SR,output='sos'),(v**2).mean(1)).clip(0)); k=np.clip(e/.05,0,1)[:,None]
bus=eqdip(mus)*(1-.58*k)*.62+fx*(1-.45*k)*.62; bus=bus+fftconvolve(bus,ir,axes=0)[:N]*.24
m=v*1.25+bus*.62; g=int(.06*SR); m[-g:]*=np.linspace(1,0,g)[:,None]; m=np.tanh(m*1.2); sp=k[:,0]>.5
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print("speech over music while talking, dB:",round(db(v[sp]*1.25)-db(bus[sp]*.62),1),"peak",abs(m).max().round(2)); sf.write(sys.argv[2],m*.95,SR)
