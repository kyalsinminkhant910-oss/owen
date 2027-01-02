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
def drift(a,b,g=1,st=.30,sw=.5):   # Nga Lwint's theme: slow, floating, always a little late and a little flat
    k=0;t=a;H_=[7,None,5,None,4,None,2,4,None,0,None,2,None,None,4,None];SC=[0,2,4,6,7,9,11,12]
    while t<b-.05:
        i=k%16;f=min(1,(b-t)/.5)*g;late=.05+.03*np.sin(k)
        if i%8==0: [add(mus,t,strings(m+.12*np.sin(k),min(st*9,b-t+.3),.5,.6,1300),.10*f,.3*(-1)**j) for j,m in enumerate((53,57,60,64) if (k//8)%2==0 else (50,53,57,60))]; add(mus,t,sub(29 if (k//8)%2==0 else 26,st*5),.30*f)
        n=H_[i]
        if n is not None: d=T(.9); add(mus,t+late,np.sin(2*np.pi*np.cumsum(nf(65+SC[n])*(1+.012*np.sin(2*np.pi*4.5*d)-.02*d))/SR)*np.exp(-d*2.6)*np.minimum(1,d/.02),.16*f,.4*np.sin(k))
        if i%4==2: add(mus,t+late,tick(.10*f),1,.3)
        t+=st;k+=1
court=lambda a,b:clean(a,b,.8,.26)
def eerie(a,b,g=1,st=.42):   # a music box in a minor key: scary for about two seconds
    k=0;t=a;H_=[0,3,7,8,7,3,2,-1]
    while t<b-.05:
        f=min(1,(b-t)/.4)*g;n=74+H_[k%8]
        add(mus,t,bar(n,1.1),.20*f,.3);add(mus,t+.03,bar(n-12,1.1),.12*f,-.3)
        if k%4==0: [add(mus,t,strings(m+.1*np.sin(k),min(st*4.6,b-t+.3),.3,.5,1100),.11*f) for m in((38,45,53) if (k//4)%2==0 else (37,44,52))]
        t+=st;k+=1
court=lambda a,b,g=.8:clean(a,b,g,.26)
def heartp(a,b,g=1,st=.36):   # the one honest moment: a slow music box and strings
    k=0;t=a;H_=[72,79,76,81,79,76,74,71]
    while t<b-.05:
        f=min(1,(b-t)/.6)*g;n=H_[k%8]
        add(mus,t,bar(n,1.3),.18*f,.2);add(mus,t,harp(n-24,1.4,.4),.16*f,-.2)
        if k%4==0: [add(mus,t,strings(m,min(st*4.8,b-t+.4),.4,.6,1300),.11*f) for m in((48,55,64) if (k//4)%2==0 else (45,52,60))]
        t+=st;k+=1
def lofi(a,b,g=1,st=.20):   # Ko Kwe's theme: slow, sad, stoned
    k=0;t=a;CH=[(45,55,60,64),(41,57,60,64),(38,53,57,60),(43,53,59,62)];M_=[76,None,None,72,None,71,None,None,69,None,72,None,71,None,None,67]
    while t<b-.05:
        i=k%16;h=CH[(k//16)%4];f=min(1,(b-t)/.35)*g
        if i in(0,7,10): add(mus,t,kick(),.44*f)
        if i in(4,12): add(mus,t,snap(),.20*f,.1)
        if i%2==0: add(mus,t+(.04 if i%4==2 else 0),tick(.07*f),1,-.3)
        if i in(0,8): [add(mus,t+.025*j,key(n,1.5),.11*f,.3-.2*j) for j,n in enumerate(h[1:])]; add(mus,t,sub(h[0]-12,st*6),.30*f)
        n=M_[i]
        if n: add(mus,t+.02,harp(n,1.2,.4),.13*f,.25)
        t+=st;k+=1
pop(0,c['n02']-.15,.65); march(c['n02']-.05,c['p01']-.2,.6,.19,.2); lofi(c['p01']-.1,c['d01']-.2,.55); drift(c['d01']-.1,c['p02']-.2,.5); geek(c['p02']-.1,c['d02']-.2,.55); drift(c['d02']-.1,c['n03']-.2,.5); geek(c['n03']-.05,c['q01']-.3,.6)
lofi(c['q01']-.15,c['m01']-.3,.55); geek(c['m01']-.1,c['n04']-.2,.55); court(c['n04']-.05,c['n05']-.2,.55); pop(c['n05']-.05,c['d06']-.2,.6); drift(c['d06']-.1,c['h02']-.25,.5); geek(c['h02']-.15,c['n11']-.2,.55); court(c['n11']-.05,c['h06']-.25,.55); lofi(c['h06']-.1,c['d10']-.2,.5); drift(c['d10']-.1,c['s04']-.25,.5); geek(c['s04']-.1,c['n12']-.2,.55); pop(c['n12']-.05,c['n06']-.2,.6); geek(c['n06']-.05,c['n07']-.2,.55); lofi(c['n07']-.05,c['n09']-.2,.5)
geek(c['n09']-.05,c['n10']-.2,.6); pop(c['n10']-.05,c['d08']-.25,.55); drift(c['d08']-.1,c['h04']-.25,.5); geek(c['h04']+1.25,c['n15']-.2,.7); pop(c['n15']-.05,D,.7)
