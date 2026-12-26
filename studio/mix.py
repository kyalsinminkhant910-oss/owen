"""Original score + sound effects, all synthesised here (nothing to license). usage: mix.py <episode_dir> <out.wav>
Reads cues.json (written by render.cjs) so sound always lands on the picture."""
import sys,json,pathlib,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
ep=pathlib.Path(sys.argv[1]); C=json.load(open(ep/"cues.json")); SR=48000; D=C["DUR"]; N=int(D*SR); R=np.random.default_rng(5)
v,_=sf.read(ep/"voice_track.wav"); v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f): return sosfilt(butter(2,f,fs=SR,output='sos'),x)
def add(b,t,x,g=1,pan=0):
    i=int(max(0,t)*SR); x=x[:max(0,len(b)-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.41; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.41
_c={}
def harp(f,d=2.6,b=.5):   # plucked string (Karplus-Strong), voiced like a saung-gauk
    if (f,d,b) in _c: return _c[f,d,b]
    p=int(SR/f); y=np.zeros(int(d*SR)); ex=lp(R.uniform(-1,1,p),900+f*4*b*2); y[:p]=ex/abs(ex).max()
    k=.9965 if f<300 else .994
    for i in range(p,len(y),p):
        prev=y[i-p:i]; q=k*(.5*prev+.5*np.roll(prev,1)); m=min(p,len(y)-i); y[i:i+m]=q[:m]
    r=f*(p+.5)/SR; y=np.interp(np.arange(int(len(y)/r)-2)*r,np.arange(len(y)),y)  # exact tuning
    y*=np.minimum(1,(len(y)-np.arange(len(y)))/4000); _c[f,d,b]=y; return y
def pad(f,d,br=.3): t=T(d); return sum(np.sin(2*np.pi*f*h*t*(1+.0015*s)+s)/h**1.6 for h in(1,2,3) for s in(-1,0,1))/4*np.minimum(1,t/(d*.35))*np.minimum(1,(d-t)/(d*.35))
curve_=lambda p:(lambda t:np.convolve(np.pad(np.select([t>=x[0] for x in p[::-1]],[x[1] for x in p[::-1]],0.),(400,400),'edge'),np.ones(801)/801,'valid'))(np.arange(int(D*1000)+1)/1000)
cv=lambda k:np.interp(np.arange(N)/SR,np.arange(int(D*1000)+1)/1000,curve_(C["CUES"][k]))[:,None]
nf=lambda m:440*2**((m-69)/12)
dread=np.zeros((N,2)); silly=np.zeros((N,2)); sad=np.zeros((N,2)); fx=np.zeros((N,2))
t=np.arange(N)/SR
for f,p in((49,-.3),(51.9,.3),(73.4,0)): add(dread,0,np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*.11*t))*(.6+.4*np.sin(2*np.pi*.07*t+f)),.10,p)
wind=bp(R.standard_normal(N),180,700)*(.5+.5*np.sin(2*np.pi*.09*t)); add(dread,0,wind,.045)
for i in range(int(D/2.8)): add(dread,i*2.8+.4,harp(nf([50,56,49,57,51][i%5]),2.6,.3),.13,[-.5,.5][i%2])
b=60/132
for i in range(int(D/b)):
    m=[45,57,52,57,48,60,51,56][i%8]; add(silly,i*b,harp(nf(m),.32,.9),.26 if i%2==0 else .17,-.2)
    k=[69,None,72,71,69,None,64,66,69,72,76,None,75,72,None,None][i%16]
    if k: add(silly,i*b,harp(nf(k),.55,1),.17,.35)
q=60/66; mel=[74,None,78,81,None,78,76,None,74,None,71,74,None,None,69,None,71,None,74,78,None,76,74,None,71,69,None,66,69,None,None,None]; ch=[(38,50,57,62),(35,47,54,62),(43,50,55,59),(45,52,57,61)]
t0=C["CUES"]["sad"][0][0]
for i in range(int((D-t0)/(q/2))+1):
    a=t0+i*q/2+R.uniform(-.012,.012); k=mel[i%32]
    if k: add(sad,a,harp(nf(k),2.6,.6),.24,.25)
    c=ch[(i//8)%4]; add(sad,a,harp(nf(c[i%4]+(12 if i%8>3 and i%4==0 else 0)),2.6,.35),.13,-.3)
    if i%8==0:
        for n in c[1:]: add(sad,a,pad(nf(n),q*4.6),.055,0)
def S(k):
    if k=='knock': x=T(.35); return (np.sin(2*np.pi*(115+70*np.exp(-x*60))*x)*np.exp(-x*22)+.5*bp(R.standard_normal(len(x)),300,1600)*np.exp(-x*70))*.95
    if k=='creak': x=T(1.3); f=170+90*np.sin(x*3.1)+30*np.sin(x*17); return bp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(R.random(len(x))*.5+.5),400,2400)*np.sin(np.pi*x/1.3)*.16
    if k in('whoosh','whoosh2'): d=.75 if k=='whoosh' else 1.3; x=T(d); n=R.standard_normal(len(x)); e=np.sin(np.pi*x/d)**2; return (bp(n,200,900)*(1-x/d)+bp(n,700,3200)*(x/d))*e*.32
    if k=='flicker': x=T(.8); return np.sin(2*np.pi*100*x)*(R.random(20)[(x*25).astype(int)]>.5)*.10+bp(R.standard_normal(len(x)),2500,7000)*(R.random(80)[(x*100).astype(int)]>.86)*.12
    if k=='slither': x=T(1.8); return bp(R.standard_normal(len(x)),500,2600)*(.5+.5*np.sin(2*np.pi*6*x))*np.sin(np.pi*x/1.8)*.13
    if k=='thud': x=T(.3); return np.sin(2*np.pi*(70+60*np.exp(-x*40))*x)*np.exp(-x*14)*.7
    if k=='clatter':
        y=np.zeros(int(1.4*SR))
        for i in range(9): a=int((.02+1.0*(1-.78**i))*SR); x=T(.25); z=sum(np.sin(2*np.pi*f*(1+.02*i)*x) for f in(1830,2760,4120))*np.exp(-x*28)*.16*.8**i; y[a:a+len(z)]+=z[:len(y)-a]
        return y
    if k=='pop': x=T(.55); return np.sin(2*np.pi*np.cumsum(140+900*(x/.55)**2)/SR)*np.sin(np.pi*x/.55)*.30
    if k=='sizzle': x=T(3.4); return bp(R.standard_normal(len(x)),3000,9000)*(.6+.4*R.random(341)[(x*100).astype(int)])*np.minimum(1,x*3)*np.minimum(1,(3.4-x))*.10
    if k=='salt':
        y=np.zeros(int(.75*SR))
        for i in range(4): x=T(.12); a=int(i*.17*SR); y[a:a+len(x)]+=bp(R.standard_normal(len(x)),4000,11000)*np.exp(-x*30)*.4
        return y
    if k=='clink': x=T(.9); return sum(np.sin(2*np.pi*f*x) for f in(2350,3920,5480))*np.exp(-x*9)*.09
    if k=='boing': x=T(.8); return np.sin(2*np.pi*np.cumsum(210+110*np.sin(2*np.pi*9*x)*np.exp(-x*3))/SR)*np.exp(-x*4.5)*.36
    if k=='buzz': x=T(.5); return np.tanh(3*np.sin(2*np.pi*150*x))*np.sin(np.pi*x/.5)**.5*.13
    if k=='swell': x=T(1.6); return sum(np.sin(2*np.pi*nf(n)*x) for n in(62,66,69,74))*(x/1.6)**2*np.minimum(1,(1.6-x)*4)*.07
    if k=='chime':
        y=np.zeros(int(2.6*SR))
        for i,n in enumerate((86,90,93,98,102)): x=T(1.9); a=int(i*.11*SR); y[a:a+len(x)]+=np.sin(2*np.pi*nf(n)*x)*np.exp(-x*3)*.09
        return y
    if k=='hop': x=T(.22); return np.sin(2*np.pi*(95+120*np.exp(-x*45))*x)*np.exp(-x*20)*.5+bp(R.standard_normal(len(x)),900,3500)*np.exp(-x*45)*.18
    if k=='squeak': x=T(.28); return np.sin(2*np.pi*np.cumsum(620+520*np.sin(np.pi*x/.28))/SR)*np.sin(np.pi*x/.28)*.17
    if k=='cough': x=T(.5); return bp(R.standard_normal(len(x)),500,1900)*(np.exp(-x*16)+(x>.24)*np.exp(-abs(x-.24)*18)*.8)*.3
    if k=='cricket': x=T(5); return np.sin(2*np.pi*4150*x)*np.clip(np.sin(2*np.pi*31*x),0,1)*(np.sin(2*np.pi*1.7*x)>.1)*np.sin(np.pi*x/5)*.035
    if k=='birds':
        y=np.zeros(int(2.5*SR))
        for i in range(7): x=T(.14); a=int((i*.31+.08*(i%2))*SR); y[a:a+len(x)]+=np.sin(2*np.pi*np.cumsum(2500+300*(i%3)+900*np.sin(np.pi*x/.14))/SR)*np.sin(np.pi*x/.14)*.09
        return y
    if k=='wind': x=T(6); return bp(R.standard_normal(len(x)),200,800)*np.sin(np.pi*x/6)*.13
for a,k in C["SFX"]: add(fx,a,S(k),1,R.uniform(-.25,.25))
n=int(2.2*SR); ir=R.standard_normal((n,2))*np.exp(-np.linspace(0,8,n))[:,None]; ir/=np.sqrt((ir**2).sum(0))
music=dread*cv("dread")+silly*cv("silly")*.8+sad*cv("sad")
e=np.sqrt(lp((v**2).mean(1),4).clip(0)); duck=1-.6*np.clip(e/.05,0,1)
bus=(music*duck[:,None]+fx*.75); bus=bus+fftconvolve(bus,ir,axes=0)[:N]*.28
m=v+bus*.36; m[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]
sf.write(sys.argv[2],np.tanh(m*1.15),SR); print("speech/music ratio dB",round(20*np.log10(np.sqrt((v**2).mean())/np.sqrt((bus**2).mean())),1))
