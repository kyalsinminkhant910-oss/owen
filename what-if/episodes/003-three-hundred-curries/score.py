# Score for this episode, all original. Run inside studio/mix.py, which provides the instruments.
c=C; DUCK=(.80,.70)
def sub(m,d): t=T(d); return np.tanh(1.5*np.sin(2*np.pi*nf(m)*t)+.4*np.sin(4*np.pi*nf(m)*t))*np.minimum(1,t/.008)*np.exp(-t/(d*.9))*np.clip((d-t)/.03,0,1)
def key(m,d=.5): t=T(d); return (np.sin(2*np.pi*nf(m)*t+1.6*np.exp(-t*7)*np.sin(2*np.pi*nf(m)*2*t))+.25*np.sin(2*np.pi*nf(m)*3*t))*np.exp(-t*5)*np.minimum(1,t/.004)*np.clip((d-t)/.03,0,1)
def bar(m,d=.7): t=T(d); return (np.sin(2*np.pi*nf(m)*t)+.35*np.sin(2*np.pi*nf(m)*3.9*t)*np.exp(-t*22))*np.exp(-t*7)   # bamboo xylophone
def kick(): t=T(.28); return np.sin(2*np.pi*np.cumsum(46+110*np.exp(-t*38))/SR)*np.exp(-t*13)
def snap(): t=T(.16); return bp(nz(len(t)),1300,6500)*np.exp(-t*38)
def geek(a,b,g=1,st=.165):     # slouchy half-time groove
    k=0;t=a;R_=[45,45,41,43]
    while t<b-.05:
        i=k%16;r=R_[(k//16)%4];f=min(1,(b-t)/.3)*g
        if i in(0,7,10): add(mus,t,kick(),.62*f); add(mus,t,sub(r-12+(7 if i==10 else 0),st*3),.34*f)
        if i in(4,12): add(mus,t,snap(),.30*f,.1)
        if i%2==0: add(mus,t+(.03 if i%4==2 else 0),tick(.10*f),1,-.35)
        if i in(0,3,6,11): [add(mus,t+.01*j,key(n+r-45,.55),.10*f,.35-.25*j) for j,n in enumerate((60,64,67,71))]
        t+=st;k+=1
PEN=[0,2,4,7,9]
def court(a,b,g=1,st=.14,seq=(0,2,4,5,4,2,3,1,0,2,4,7,6,4,2,1),root=60,drum=1):   # palace: bamboo xylophone and small drums
    k=0;t=a
    while t<b-.04:
        n=seq[k%len(seq)];f=min(1,(b-t)/.25)*g;m=root+12*(n//5)+PEN[n%5];add(mus,t,bar(m+12),.26*f,.25);
        if k%2==0: add(mus,t,harp(m,.9,.7),.20*f,-.25)
        if drum and k%8 in(0,3,6): add(mus,t,pat([72,98,72][k%3],.6*f))
        if k%8==4: add(mus,t,snap(),.12*f)
        if k%16==0: add(mus,t,sub(root-24,st*6),.30*f)
        t+=st;k+=1
geek(0,c['n02'],1.05); 
for i in range(26): add(mus,c['n02']+.1+i*.095,bar(60+[0,3,6,9,12,9,6,3][i%8]+i//4,.4),.20,.5*np.sin(i))
court(c['n03']-.1,c['s01'],.9); court(c['s01'],c['n04'],.8,.14,(4,6,7,6),60); add(mus,c['n04'],big(.8),.7)
for m in(48,55,60,64,67): add(mus,c['n04']+.2,strings(m,c['h01']-c['n04']-.3,.25,.5,1500),.11)
court(c['n04']+1.2,c['h01']-.1,.55,.21,(0,4,2,4,5,4,2,1),60,0)
court(c['h01e']+.1,c['n06'],1,.10); court(c['n06'],c['n06']+(c['n06e']-c['n06'])*.55,1.1,.075,(0,2,4,5,7,5,4,2,1,3,5,6,8,6,5,3),62)
for i,m in enumerate((64,62,60,55)): add(mus,c['n06e']-.7+i*.17,bar(m,.8),.3)
k=0;t=c['k01']
while t<c['b01']-.25: add(mus,t,strings([50,51,50,56][k%4],.2,.01,.05,2600),.09); add(mus,t,pat(66,.3)); t+=.15;k+=1
add(mus,c['b01e']+.2,bar(84,.9),.22); add(mus,c['b01e']+.42,bar(79,.9),.22)
def pop(a,b,g=1,st=.128,four=1):   # live-shop and dance beat
    k=0;t=a;H_=[4,None,5,4,None,2,4,None,7,None,5,4,2,None,1,2];CH=[(48,60,64,67),(45,57,60,64),(41,57,60,65),(43,55,59,62)]
    while t<b-.04:
        i=k%16;h=CH[(k//16)%4];f=min(1,(b-t)/.25)*g
        if i%4==0: add(mus,t,kick(),.66*f)
        if i in(4,12): add(mus,t,snap(),.36*f)
        if i%4==2: add(mus,t,tick(.20*f),1,.3); [add(mus,t,key(n+12,.3),.10*f,.3*(-1)**j) for j,n in enumerate(h[1:])]
        if i%2==0: add(mus,t,sub(h[0]-12+(12 if i%4==2 else 0),st*1.8),.28*f)
        n=H_[i]
        if n is not None: add(mus,t,bar(72+12*(n//5)+PEN[n%5],.5),.22*f,-.2)
        t+=st;k+=1
pop(c['n07']-.05,c['k02']-.1,.9); court(c['k03']-.2,c['n08']-.1,.6,.2,(0,None or 1,2,1),57,0) if 0 else None
for i,m in enumerate((57,60,63,62)): add(mus,c['k03']-.1+i*.3,harp(m,.7,.8),.30)
pop(c['drip'],c['n09']-.12,1.2)
t=c['n09']-.05;k=0
while t<c['h02']-.35:   # the army stops dead when the ogre asks for curry
    q=1
    if k%4!=3: add(mus,t,pat(58,1.1*q),.8); add(mus,t,big(.35*q),.6)
    if k%8==0: add(mus,t,strings(38,1.5,.05,.3,900),.24*q); add(mus,t,strings(45,1.5,.05,.3,900),.18*q)
    t+=.21;k+=1
for i in range(int((c['burp']-c['n10']-.1)/.09)): add(mus,c['n10']+i*.09,strings(50+i//3,.11,.01,.03,1800),.05+.006*i)
court(c['k04']-.1,c['k04e'],.5,.09,(0,3,1,4,2,5,3,6),62); court(c['k04e'],c['n11']-.05,1.1,.09,(0,3,1,4,2,5,3,6),62)
court(c['n11'],c['n12']-.1,.85,.12,(0,2,4,5,7,5,4,2,1,3,5,6,8,6,5,3),60)
geek(c['n12'],c['n13']+(c['n13e']-c['n13'])*.7,.95); geek(c['k05']-.1,c['ring'],.85)
pop(c['n14']-.05,D,1.0,.132)
