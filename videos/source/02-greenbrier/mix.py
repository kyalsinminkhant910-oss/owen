import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
SR=48000;segs=json.load(open('ep2/segs.json'));rng=np.random.default_rng(3)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
gap={'hook':.12,'hook2':.55,'cem2':.45,'bones':.3,'cling':.6,'count2':.55,'heavy':.6,'calm':.7,'dream':.45,'dream2':.8,'car':.5,'push':.5,'monk':.7,'end':.45,'end2':1.1,'green':.5,'angry':.5,'face':.5,'ten':.3,'off':.35,'self':.6,'cat':.6,'mpw':.25,'mpw2':.9}
clips=[];tl=[];t=0
for i,s in enumerate(segs):
    w,sr=sf.read(f'ep2/voice/{s[0]}.wav');w=w if w.ndim==1 else w.mean(1)
    if sr!=SR:w=resample_poly(w,SR,sr)
    e=np.convolve(np.abs(w),np.ones(480)/480,'same');k=np.where(e>.02*e.max()+1e-4)[0];w=w[max(0,k[0]-1500):k[-1]+4000]
    f=600;w[:f]*=np.linspace(0,1,f);w[-f:]*=np.linspace(1,0,f)
    act=w[np.abs(w)>.02];w=w*(.13/np.sqrt((act**2).mean()));lead=0.12
    d=lead+len(w)/SR+s[5];tl.append(dict(start=round(t,3),end=round(t+d,3),name=s[0]));clips.append((t+lead,w));t+=d
N=int(t*SR);T=np.arange(N)/SR;st={x['name']:x['start'] for x in tl};en={x['name']:x['end'] for x in tl}
voc=np.zeros(N+SR*2)
for a,w in clips:
    i=int(a*SR);voc[i:i+len(w)]+=w
ir=np.exp(-np.arange(int(.9*SR))/SR*7)*rng.normal(size=int(.9*SR));ir=bp(ir,250,3500);ir/=np.sqrt((ir**2).sum())
from scipy.signal import fftconvolve
v=voc[:N]+.10*fftconvolve(voc[:N],ir)[:N]
m=np.zeros(N)
# drone: detuned low minor cluster
for f,a in((55,.5),(55.4,.45),(82.2,.22),(65.5,.2),(110.7,.1),(116.8,.07)):m+=a*np.sin(2*np.pi*f*T+2*np.sin(2*np.pi*.07*T+f))*(.7+.3*np.sin(2*np.pi*.11*T+f))
m*=.075
wind=bp(rng.normal(size=N),220,900)*(.5+.5*np.sin(2*np.pi*.09*T+1))**2;m+=wind*.05
def add(x,a,g=1):
    i=int(a*SR);
    if i<0 or i>=N:return
    x=x[:N-i];m[i:i+len(x)]+=x*g
def env(n,a,d):e=np.exp(-np.arange(n)/SR*d);k=int(a*SR);e[:k]*=np.linspace(0,1,k);return e
def boom():n=int(1.8*SR);q=np.arange(n)/SR;return np.sin(2*np.pi*(38*q+22*(1-np.exp(-q*9))/9*2.2))*env(n,.004,2.6)+.25*lp(rng.normal(size=n),500)*env(n,.002,14)
def riser(d):n=int(d*SR);q=np.linspace(0,1,n);return bp(rng.normal(size=n),500,3500)*q**3
def bell(f=523):n=int(3*SR);q=np.arange(n)/SR;return sum(a*np.sin(2*np.pi*f*r*q)*np.exp(-q*d) for r,a,d in((1,.5,1.3),(2.76,.3,2),(5.4,.15,3.5),(.5,.3,1)))*env(n,.003,.1)
def sting():n=int(1.6*SR);q=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*q*(1+.004*np.sin(2*np.pi*7*q))) for f in(622,659,698,740,1244,1318))*env(n,.01,2.6)/6
def eng(d,f=34):n=int(d*SR);q=np.arange(n)/SR;x=np.sign(np.sin(2*np.pi*f*q+.6*np.sin(2*np.pi*3*q)))+.6*rng.normal(size=n);e=np.minimum(1,np.minimum(q/.25,(d-q)/.35)).clip(0);return lp(x,190)*e

def crack():
    n=int(.35*SR);x=np.zeros(n)
    for d,g in((0,1),(.035,.7),(.06,.9),(.11,.5),(.13,.8)):
        k=int(d*SR);l=int(.02*SR);x[k:k+l]+=g*bp(rng.normal(size=l),900,5200)*np.exp(-np.arange(l)/SR*260)
    return x
def knock(f=120):n=int(.3*SR);q=np.arange(n)/SR;return np.sin(2*np.pi*f*q)*np.exp(-q*26)+.5*lp(rng.normal(size=n),900)*np.exp(-q*60)
def at(n,f=0):return st[n]+(en[n]-st[n])*f
for n in('hook2','came','neck','guilty','why'):add(boom(),st[n],.42)
for n in('hook2','came'):add(sting(),st[n],.13)
for n in('hook2','came','neck'):add(riser(.9),st[n]-.9,.10)
add(boom(),0,.16);add(bell(311),.05,.05)
add(bp(rng.normal(size=int((en['year']-st['year'])*SR)),300,1400),st['year'],.05)
for a,b in(('asleep','natural'),('light','light'),('four','broke')):
    t0=st[a];i=0
    while t0<en[b]:add(knock(900 if i%2 else 700)[:2500]*np.linspace(1,0,2500),t0,.05);t0+=.5;i+=1
add(boom(),at('asleep',.55),.35);add(sting(),at('doctor',.35),.07)
for i in range(4):add(bell(196),at('funeral',0)+i*1.15,.11)
add(knock(90),at('natural',.55),.35)
t0=st['mother']
while t0<en['light']:
    for o,g in((0,.3),(.24,.2)):add(boom()[:7000]*np.linspace(1,0,7000),t0+o,g)
    t0+=1.0
n=int((en['light']-st['light']+.3)*SR);q=np.arange(n)/SR
add(sum(np.sin(2*np.pi*f*q*(1+.002*np.sin(2*np.pi*3*q))) for f in(880,932,1318))*(q/q[-1])**2*np.minimum(1,(q[-1]-q)/.1),st['light'],.02)
for i in range(4):add(boom(),at('four',i*.18),.25)
add(crack(),at('broke',.5),.5)
for i in range(9):add(crack()[:6000],at('turn',.2+i*.05),.45)
add(riser(1.2),at('turn',.76)-1.2,.16);add(boom(),at('turn',.76),.6);add(sting(),at('turn',.76),.26)
for i in range(4):add(bp(rng.normal(size=int(.35*SR)),700,3000)*env(int(.35*SR),.05,9),at('dig',i*.23),.13)
add(crack(),at('neck',.2),.6)
for i in range(2):add(boom(),at('wives',.4+i*.22),.3)
for i in range(7):add(knock(1500)[:1800]*np.linspace(1,0,1800),at('seven',(i+1)/9),.07)
for i in range(2):add(knock(150),at('guilty',.15)+i*.45,.6)
add(boom(),at('end',.78),.55);add(sting(),at('end',.78),.24);add(riser(.8),at('end',.78)-.8,.12)
vv=np.convolve(np.abs(voc[:N]),np.ones(7200)/7200,'same');duck=1-.45*np.minimum(1,vv/.05)
x=v+m*duck*1.25;x=np.tanh(x*1.5)/1.5;x*=.89/np.abs(x).max();f=int(.25*SR);x[-f:]*=np.linspace(1,0,f)
sf.write('ep2/mix.wav',np.stack([x,x],1),SR);json.dump(tl,open('ep2/tl.json','w'));print('total',round(t,2));print([(a['name'],round(a['end']-a['start'],1)) for a in tl])
