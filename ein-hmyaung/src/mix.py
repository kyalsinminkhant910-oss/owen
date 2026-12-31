"""Trim and level the voices, add comic sound effects, write mix.wav and timing.json (line times + 25 fps mouth envelope).
usage: python mix.py WAVDIR OUTDIR FIRST LAST"""
import json,sys,os,re,numpy as np,soundfile as sf
D=os.path.dirname(os.path.abspath(__file__));src=open(D+'/../../mee-lar-pyi/src/mix.py').read()
W,O,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
SR=48000;exec(src[src.index('T=lambda'):src.index("beep=")])
E=json.load(open(D+'/script.json'));t=.12;TT={};EE={};V=np.zeros(SR*90);F=np.zeros(SR*90)
for l in E['lines']:
    if not a<=l['k']<=b if isinstance(l['k'],int) else True:continue
    x,_=sf.read(f"{W}/{E['id']}-{l['k']}.wav");x=trim(x);r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x/r*.16);d=len(x)/SR;h=SR//25
    en=np.array([np.sqrt((x[j:j+h]**2).mean()) for j in range(0,len(x),h)]);en=np.clip((en/np.percentile(en,92))**.8,0,1);en[en<.13]=0
    TT[l['k']]=dict(s=round(t,3),e=round(t+d,3),w=l['w'],my=l['my'],en=l['en'],cap=l.get('cap'));EE[l['k']]=''.join(str(int(v*9)) for v in en);add(V,t,x);t+=d+l['gap']
end=max(q['e'] for q in TT.values())+.7;N=int(end*SR)
rng=np.random.default_rng(3)
if a==1:
    add(F,0,sfx('hit')*.8);add(F,TT[2]['s']-.12,sfx('boom')*.8);add(F,TT[2]['e']+.02,sfx('hit')*1.6);add(F,TT[2]['e']+.02,sfx('ding')*.0)
    for i in range(20):add(F,TT[2]['e']+.55+i*.5,ding(2300 if i%2 else 1850,.05,.05))   # the clock on the wall
    lk=TT[3]['s']+(TT[3]['e']-TT[3]['s'])*.83;q=T(.34);add(F,lk,lp(noise(.34),14)*np.sin(np.pi*q/.34)*.35*(1+.6*np.sin(tau*24*q)))   # tongue
    for s in np.arange(TT[4]['s']+.25,TT[4]['e']+.5,.62):q=T(.16);add(F,s,lp(noise(.16),50)*np.exp(-q*28)*1.5)   # bare feet
    for s in np.arange(TT[4]['s']+.1,TT[4]['e']+.4,.37):q=T(.07);n=noise(.07);add(F,s,(n-lp(n,7))*np.sin(np.pi*q/.07)*.05)   # scratching
room=lp(rng.normal(size=N),90)*.02;m=V[:N]+F[:N]*.8+room;m*=.89/np.abs(m).max();sf.write(O+'/mix.wav',m,SR);json.dump({'T':TT,'E':EE,'end':end},open(O+'/timing.json','w'),ensure_ascii=False);print({k:(v['s'],v['e']) for k,v in TT.items()},round(end,2))
