"""Trim and level the voices, add sound effects and a light plucked score, write mix.wav and timing.json (line times + 25 fps mouth envelope).
usage: python mix.py WAVDIR OUTDIR"""
import json,sys,os,numpy as np,soundfile as sf
D=os.path.dirname(os.path.abspath(__file__));src=open(D+'/../../mee-lar-pyi/src/mix.py').read();W,O=sys.argv[1:3];SR=48000
exec(src[src.index('T=lambda'):src.index("beep=")])
E=json.load(open(D+'/script.json'));t=.1;TT={};EE={};V=np.zeros(SR*120);F=np.zeros(SR*120);M=np.zeros(SR*120);quiet=[]
for l in E['lines']:
    if not l['w']:quiet.append((t,t+l['d']));TT_s1=(t,t+l['d']);t+=l['d'];continue
    f=f"{W}/{E['id']}-{l['k']}.wav"
    if os.path.exists(f):x,_=sf.read(f)
    else:print('PLACEHOLDER',l['k']);x=noise(2.6)*.1*(np.sin(T(2.6)*20)>0)
    x=trim(x);r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x/r*.16);d=len(x)/SR;h=SR//25
    en=np.array([np.sqrt((x[j:j+h]**2).mean()) for j in range(0,len(x),h)]);en=np.clip((en/np.percentile(en,92))**.8,0,1);en[en<.13]=0
    TT[l['k']]=dict(s=round(t,3),e=round(t+d,3),w=l['w'],my=l['my'],en=l['en'],cap=l.get('cap'));EE[l['k']]=''.join(str(int(v*9)) for v in en);add(V,t,x)
    if l['gap']>=.45:quiet.append((t+d,t+d+l['gap']))
    t+=d+l['gap']
end=TT[19]['e']+1.0;N=int(end*SR);S=lambda k:TT[k]['s'];Z=lambda k:TT[k]['e'];U=lambda k,u:S(k)+(Z(k)-S(k))*u
rng=np.random.default_rng(3);noise=lambda d:rng.normal(size=int(d*SR))
def tick(a,b,v=.05):
    for i,q in enumerate(np.arange(a,b,.5)):add(F,q,ding(2300 if i%2 else 1850,.05,v))
def whoosh(at,d=.35,v=.5):q=T(d);add(F,at,lp(noise(d),12)*np.sin(np.pi*q/d)**2*v)
def water(a,b,v=.16):
    d=b-a;q=T(d);n=noise(d);n=n-lp(n,40);n=lp(n,4)*(1+.35*np.sin(tau*3.1*q)*np.sin(tau*1.7*q));add(F,a,n*v*np.minimum(1,np.minimum(q*6,(d-q)*8)))
    for s in np.arange(a,b-.1,.11):z=T(.06);f=rng.uniform(500,1500);add(F,s+rng.uniform(0,.08),np.sin(tau*(f*z+f*6*z*z))*np.exp(-z*70)*.09)
def drip(at):z=T(.16);add(F,at,np.sin(tau*(900*z+3600*z*z))*np.exp(-z*30)*.28)
add(F,0,sfx('hit')*.8);add(F,S(2)-.12,sfx('boom')*.8);add(F,Z(2)+.02,sfx('hit')*1.6);tick(Z(2)+.55,S(4)-.2)
whoosh(U(3,.85),.3,.35)
for q in np.arange(S(4)+.25,Z(4)+.4,.62):z=T(.16);add(F,q,lp(noise(.16),50)*np.exp(-z*28)*1.5)
for q in np.arange(S(4)+.1,Z(4)+.3,.37):z=T(.07);n=noise(.07);add(F,q,(n-lp(n,7))*np.sin(np.pi*z/.07)*.05)
add(F,S(5)-.1,sfx('hit')*.9);add(F,S(7)-.1,sfx('boom')*.5)
for i,q in enumerate(np.arange(S(8),U(8,.33),.07)):add(F,q,ding(2300 if i%2 else 1850,.04,.07))
add(F,U(8,.33)-.05,sfx('ding')*.6);water(U(8,.33),S(9)-.08,.12);water(S(9)-.06,S(10)-.08,.03);water(S(10)-.06,Z(10)+.3,.15);add(F,S(9)-.1,sfx('hit')*.8)
add(F,S(11)+.1,sfx('ding')*.0);add(F,S(12)-.15,sfx('boom')*.7);add(F,Z(12)+.05,sfx('off')*.5)
a,b=TT_s1;[drip(q) for q in (a+.35,a+1.15,a+1.8)]
z=T(.5)
for q in np.arange(U(21,.62),Z(21),.23):n=noise(.2);add(F,q,(n-lp(n,5))*np.sin(np.pi*T(.2)/.2)*.05)
add(F,Z(22)+.08,sfx('hit')*1.2);add(F,S(14)-.1,sfx('drone')*.8);whoosh(U(14,.42)-.2,.35,.6);add(F,U(14,.42)+.05,sfx('boing')*.8)
for q in np.arange(S(15),S(16)-.08,.24):add(F,q,ding(3100+rng.uniform(-150,150),.18,.10))
whoosh(U(15,.66),.6,.5);add(F,Z(15)+.12,sfx('scratch')*1.0);add(F,S(17)-.1,sfx('boom')*.6);add(F,Z(18)+.1,sfx('off')*.35)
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
