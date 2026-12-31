# Score for this episode, all original. Run inside studio/mix.py, which provides the instruments.
c=C; DUCK=(.80,.70)
def sub(m,d): t=T(d); return np.tanh(1.5*np.sin(2*np.pi*nf(m)*t)+.4*np.sin(4*np.pi*nf(m)*t))*np.minimum(1,t/.008)*np.exp(-t/(d*.9))*np.clip((d-t)/.03,0,1)
def key(m,d=.5): t=T(d); return (np.sin(2*np.pi*nf(m)*t+1.6*np.exp(-t*7)*np.sin(2*np.pi*nf(m)*2*t))+.25*np.sin(2*np.pi*nf(m)*3*t))*np.exp(-t*5)*np.minimum(1,t/.004)*np.clip((d-t)/.03,0,1)
def bar(m,d=.7): t=T(d); return (np.sin(2*np.pi*nf(m)*t)+.35*np.sin(2*np.pi*nf(m)*3.9*t)*np.exp(-t*22))*np.exp(-t*7)
def tuba(m,d=.3): t=T(d); return np.tanh(2.2*(np.sin(2*np.pi*nf(m)*t)+.5*np.sin(4*np.pi*nf(m)*t)+.25*np.sin(6*np.pi*nf(m)*t)))*np.minimum(1,t/.02)*np.clip((d-t)/.06,0,1)
def kick(): t=T(.28); return np.sin(2*np.pi*np.cumsum(46+110*np.exp(-t*38))/SR)*np.exp(-t*13)
def snap(): t=T(.16); return bp(nz(len(t)),1300,6500)*np.exp(-t*38)
def geek(a,b,g=1,st=.165):
    k=0;t=a;R_=[43,43,48,46]
    while t<b-.05:
        i=k%16;r=R_[(k//16)%4];f=min(1,(b-t)/.3)*g
        if i in(0,6,10): add(mus,t,kick(),.62*f); add(mus,t,sub(r-12+(7 if i==10 else 0),st*3),.34*f)
        if i in(4,12): add(mus,t,snap(),.30*f,.1)
        if i%2==0: add(mus,t+(.03 if i%4==2 else 0),tick(.10*f),1,-.35)
        if i in(0,3,7,11): [add(mus,t+.01*j,key(n+r-43,.55),.10*f,.35-.25*j) for j,n in enumerate((58,62,65,69))]
        t+=st;k+=1
def march(a,b,g=1,st=.19,wob=0):   # a drunk toy march: oom-pah tuba that slides out of tune
    k=0;t=a;L_=[7,None,5,3,2,None,3,5,0,None,2,3,5,3,2,None];SC=[0,2,3,5,7,8,10,12]
    while t<b-.05:
        i=k%16;f=min(1,(b-t)/.25)*g;r=[41,41,46,43][(k//8)%4]
        if i%4==0: add(mus,t,tuba(r-5+wob*np.sin(k),.26),.17*f,-.2); add(mus,t,kick(),.4*f)
        if i%4==2: add(mus,t,tuba(r+2+wob*np.cos(k),.2),.12*f,-.2); add(mus,t,snap(),.26*f)
        if i in(13,14,15): add(mus,t,snap(),.14*f)
        n=L_[i]
        if n is not None: add(mus,t+.02*np.sin(k*1.7),bar(65+SC[n]+wob*.5*np.sin(k*2),.5),.20*f,.3)
        t+=st;k+=1
def pop(a,b,g=1,st=.13):
    k=0;t=a;H_=[2,None,4,5,None,4,2,None,1,None,2,4,None,5,4,None];PEN=[0,2,4,7,9];CH=[(46,58,62,65),(43,55,58,62),(39,58,63,67),(41,57,60,65)]
    while t<b-.04:
        i=k%16;h=CH[(k//16)%4];f=min(1,(b-t)/.25)*g
        if i%4==0: add(mus,t,kick(),.66*f)
        if i in(4,12): add(mus,t,snap(),.36*f)
        if i%4==2: add(mus,t,tick(.20*f),1,.3); [add(mus,t,key(n+12,.3),.10*f,.3*(-1)**j) for j,n in enumerate(h[1:])]
        if i%2==0: add(mus,t,sub(h[0]-12+(12 if i%4==2 else 0),st*1.8),.28*f)
        n=H_[i]
        if n is not None: add(mus,t,bar(70+12*(n//5)+PEN[n%5],.5),.22*f,-.2)
        t+=st;k+=1
def drums(a,b,g=1,st=.13):
    k=0;t=a
    while t<b-.04:
        f=min(1,(b-t)/.25)*g
        if k%8 in(0,3,6): add(mus,t,big(.5),.6*f)
        add(mus,t,pat([72,96,84,110][k%4],.45*f))
        if k%8==0: [add(mus,t,strings(m,st*8,.03,.2,1300),.12*f) for m in(38,45,50+(k//8)%3)]
        if k%2==0: add(mus,t,harp([62,65,69,67,65,62,60,57][(k//2)%8],.8,.8),.22*f,.25)
        t+=st;k+=1
def clean(a,b,g=1,st=.24):   # the sober world: a tidy little music box, perfectly in time
    k=0;t=a
    while t<b-.05:
        f=min(1,(b-t)/.3)*g;n=[72,76,79,76,74,77,81,77][k%8]
        add(mus,t,bar(n,.8),.20*f,.2);add(mus,t,harp(n-24 if k%2==0 else n-12,1.2,.4),.20*f,-.2)
        t+=st;k+=1
march(0,c['zap']-.05,.8,.18,.3)
drums(c['zap']+.1,c['v01']-.12,.8,.12); geek(c['v01'],c['n02']-.1,.8)
for i in range(int((c['n03']-c['n02']-.15)/.12)): add(mus,c['n02']+i*.12,strings(43+(i%2)+i//10,.15,.01,.05,1400),.12); i%6==0 and add(mus,c['n02']+i*.12,big(.6),.5)
clean(c['n03'],c['s02']-.12,1.0); geek(c['s02'],c['h01']-.1,.9)
clean(c['h01'],c['n04']-.1,.7,.34); clean(c['n04']-.02,c['v02']-.1,.9,.2)
march(c['v02']-.05,c['n05']-.1,1.1,.13,.1); geek(c['n05'],c['n06']-.1,1.0,.18)
drums(c['n06'],c['s03']-.1,.75,.17); pop(c['s03']-.05,c['n07']-.1,1.1,.12)
drums(c['n07']-.05,c['n08']-.05,1.1,.095)
for i in range(int((c['n08e']-c['n08'])/.36)): add(mus,c['n08']+.05+i*.36,bar([67,64,67,60][i%4],.4),.18); add(mus,c['n08']+.05+i*.36,sub(36,.2),.2)
geek(c['b02']-.05,c['n09']-.1,.9); clean(c['n09'],c['n09']+(c['n09e']-c['n09'])*.4,.9)
for i,m in enumerate((55,54,53,48)): add(mus,c['n09']+(c['n09e']-c['n09'])*.42+i*.42,tuba(m-12,.4),.17)
geek(c['s04']-.05,c['n10']-.1,.85)
pop(c['n10']-.05,D,1.0)
