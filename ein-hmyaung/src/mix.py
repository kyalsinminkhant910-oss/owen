"""Trim and level the voices, add sound effects and a light plucked score, write mix.wav and timing.json (line times + 25 fps mouth envelope).
usage: python mix.py WAVDIR OUTDIR [ep1|ep2]"""
import json,sys,os,numpy as np,soundfile as sf
D=os.path.dirname(os.path.abspath(__file__));src=open(D+'/../../mee-lar-pyi/src/mix.py').read();W,O=sys.argv[1:3];EP=(sys.argv+['ep1'])[3];SR=48000
exec(src[src.index('T=lambda'):src.index("beep=")])
def mouth(x):
    # mouth shape 50 times a second from the sound: how open, how wide, how round
    h=SR//50;o=[];w=np.hanning(2048);fr=np.fft.rfftfreq(2048,1/SR);y=np.pad(x,(1024,2048));B=lambda P,a,b:P[(fr>=a)&(fr<b)].sum()
    for j in range(0,len(x),h):
        P=np.abs(np.fft.rfft(y[j:j+2048]*w))**2;e=P[fr<5000].sum();o.append([e**.5,B(P,600,1300)/(B(P,150,600)+1e-9),B(P,1800,3200)/(B(P,300,1300)+1e-9)])
    o=np.array(o);L=np.clip(o[:,0]/np.percentile(o[:,0],90),0,1)**.7;L[L<.14]=0;a=np.clip(o[:,1]*1.3,0,1);b=np.clip(o[:,2]*5,0,1)
    op=L*(.38+.72*a);wd=L*b*(1-.5*a);ro=L*np.clip(1-a*1.6-b*1.5,0,1);k=np.array([.25,.5,.25]);return np.round(np.stack([np.convolve(q,k,'same') for q in(op,wd,ro)],1),2).tolist()
E=json.load(open(D+'/../'+EP+'/script.json'));t=.1;TT={};EE={};V=np.zeros(SR*150);F=np.zeros(SR*150);M=np.zeros(SR*150);quiet=[]
for l in E['lines']:
    if not l['w']:quiet.append((t,t+l['d']));TT[l['k']]=dict(s=round(t,3),e=round(t+l['d'],3));t+=l['d'];continue
    f=f"{W}/{E['id']}-{l['k']}.wav"
    if os.path.exists(f):x,_=sf.read(f)
    else:print('PLACEHOLDER',l['k']);x=noise(2.6)*.1*(np.sin(T(2.6)*20)>0)
    x=trim(x);r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x/r*.16);d=len(x)/SR;h=SR//25
    en=np.array([np.sqrt((x[j:j+h]**2).mean()) for j in range(0,len(x),h)]);en=np.clip((en/np.percentile(en,92))**.8,0,1);en[en<.13]=0
    TT[l['k']]=dict(s=round(t,3),e=round(t+d,3),w=l['w'],my=l['my'],en=l['en'],cap=l.get('cap'));EE[l['k']]=''.join(str(int(v*9)) for v in en);add(V,t,x);EE['v%s'%l['k']]=mouth(x)
    if l['gap']>=.45:quiet.append((t+d,t+d+l['gap']))
    t+=d+l['gap']
end=max(v['e'] for v in TT.values())+E.get('tail',1.0);N=int(end*SR);S=lambda k:TT[k]['s'];Z=lambda k:TT[k]['e'];U=lambda k,u:S(k)+(Z(k)-S(k))*u
rng=np.random.default_rng(3);noise=lambda d:rng.normal(size=int(d*SR))
def tick(a,b,v=.05):
    for i,q in enumerate(np.arange(a,b,.5)):add(F,q,ding(2300 if i%2 else 1850,.05,v))
def whoosh(at,d=.35,v=.5):q=T(d);add(F,at,lp(noise(d),12)*np.sin(np.pi*q/d)**2*v)
def water(a,b,v=.16):
    d=b-a;q=T(d);n=noise(d);n=n-lp(n,40);n=lp(n,4)*(1+.35*np.sin(tau*3.1*q)*np.sin(tau*1.7*q));add(F,a,n*v*np.minimum(1,np.minimum(q*6,(d-q)*8)))
    for s in np.arange(a,b-.1,.11):z=T(.06);f=rng.uniform(500,1500);add(F,s+rng.uniform(0,.08),np.sin(tau*(f*z+f*6*z*z))*np.exp(-z*70)*.09)
def drip(at):z=T(.16);add(F,at,np.sin(tau*(900*z+3600*z*z))*np.exp(-z*30)*.28)
exec(open(D+'/../'+EP+'/sfx.py').read())
# plucks: a sneaky two-bar line, silent whenever a joke needs room
def pluck(f,v,d=.5):q=T(d);return (np.sin(tau*f*q)+.5*np.sin(tau*2*f*q)*np.exp(-q*9)+.25*np.sin(tau*3*f*q)*np.exp(-q*16))*np.exp(-q*8)*v
b=60/104/2;R=[1,0,1.5,0,1.189,0,1.5,1.335, 1,0,1.782,0,1.5,1.335,1.189,0]
for i,q in enumerate(np.arange(0,end-1.2,b)):
    m=R[i%16]
    if m:add(M,q,pluck(110*m*(1 if (i//32)%2==0 else .891),.13))
    if i%4==2:add(M,q,pluck(440*(1.189 if i%8==2 else 1.5),.035,.3))
gate=np.ones(len(M))
for a,b in quiet:gate[int(max(0,a-.03)*SR):int((b-.05)*SR)]=0
gate=lp(gate,900);voice=lp(np.abs(V),4800);duck=1-.45*np.clip(voice/.05,0,1)
m=V[:N]+F[:N]*.8+(M*gate*duck)[:N]*.75+lp(noise(N/SR)[:N],90)*.02;m*=.89/np.abs(m).max();sf.write(O+'/mix.wav',m,SR);EE['end']=round(end,3)
json.dump({'T':TT,'E':EE,'end':end},open(O+'/timing.json','w'),ensure_ascii=False);print({k:(v['s'],v['e']) for k,v in TT.items()},'END',round(end,2))
