# Score for this episode. Run inside studio/mix.py, which provides the instruments.
c=C
DUCK=(.78,.72)
for a,b,g in((c['bed'],c['witch'],1.3),(c['braid'],c['pretty'],1.3),(c['catch'],c['tug'],1.15)): v[int(a*SR):int(b*SR)]*=g   # quieter takes
def organ(m,d): t=T(d); return sum(np.sin(2*np.pi*nf(m)*h*t)*a for h,a in((1,1),(2,.5),(3,.28),(4,.12)))*np.minimum(1,t/.006)*np.exp(-t/(d*.45))*np.clip((d-t)/.02,0,1)
def sub(m,d): t=T(d); return (np.sin(2*np.pi*nf(m)*t)+.35*np.sin(4*np.pi*nf(m)*t)+.12*np.sin(6*np.pi*nf(m)*t))*np.minimum(1,t/.01)*np.exp(-t/(d*.9))*np.clip((d-t)/.03,0,1)
def woozy(m,d): t=T(d); f=nf(m)*(1+.018*np.sin(2*np.pi*4.3*t)); p=2*np.pi*np.cumsum(f)/SR; return lp(np.tanh(1.6*np.sin(p+.6*np.sin(2*p))),2200)*np.minimum(1,t/.05)*np.clip((d-t)/.08,0,1)
def rim(): t=T(.12); return (np.sin(2*np.pi*1700*t)*np.exp(-t/.012)+.5*np.sin(2*np.pi*820*t)*np.exp(-t/.02))
CH=[(57,60,64),(55,59,62),(53,57,60),(55,59,62)]; BS=[45,43,41,43]; ML=[(0,69),(3,72),(4,71),(6,67),(10,64),(12,67),(14,69),None,(16,69),(19,74),(20,72),(22,71),(26,67),(28,64),(30,62)]
def dub(a,b,step=.2,g=1.,lead=1):   # lazy off-beat groove for three very relaxed heroes
    k=0;t=a
    while t<b-.03:
        i=k%8; h=CH[(k//8)%4]; r=BS[(k//8)%4]; f=min(1,(b-t)/.5)*g; sw=.035*(k%2)
        if i in(2,6):
            for n in h: add(mus,t+sw,organ(n,.16),.11*f,.35); add(mus,t+step*1.5+sw,organ(n,.10),.035*f,-.5)
        for q,n,d in((0,0,.32),(3,7,.2),(4,12,.22),(6,7,.18),(7,3,.16)):
            if i==q: add(mus,t+sw,sub(r-12+n,d*1.5),.42*f)
        if i==4: add(mus,t,pat(62,.75*f)); add(mus,t,rim(),.16*f,.1)
        add(mus,t+sw,tick(.10*f*(1 if i%2 else .55)),1,-.3)
        if lead:
            for e in ML:
                if e and e[0]==k%32: add(mus,t,woozy(e[1],step*1.8),.13*f,-.15)
        t+=step;k+=1
def sneak(a,b,root,step=.2,g=1.):   # tip-toe plucks for the ghosts
    k=0;t=a;P=[0,None,3,None,6,None,3,7,0,None,8,None,7,6,3,None]
    while t<b-.03:
        n=P[k%16];f=min(1,(b-t)/.3)*g
        if n is not None: add(mus,t,harp(root+n,.5,.9),.34*f,-.2); add(mus,t,harp(root+12+n,.4,1),.16*f,.3)
        if k%8==0: add(mus,t,strings(root-12,step*8.5,.4,.4,900),.13*f)
        if k%16==14: add(mus,t,rim(),.13*f,.4)
        t+=step;k+=1
dub(0,c['maph']-.1,.19)
sneak(c['maph'],c['order'],50); dub(c['order']+.55,c['yell'],.2,.8,0); add(mus,c['yell'],strings(38,c['bed']-c['yell'],.02,.1),.3); dub(c['bed'],c['witch']-.1,.24,.9)
sneak(c['witch'],c['catch'],52,.17); dub(c['catch'],c['tug'],.2); sneak(c['tug'],c['tree']-.1,52,.12,1.1)
sneak(c['tree'],c['scare']-.1,49,.23,1.2); dub(c['braid'],c['pretty'],.22,.8,1)
for i,n in enumerate((72,76,79,84,79,76,81,84,88,84,79,76,72)): add(mus,c['pretty']+.05+i*.17,harp(n,1.6,.8),.42,.2-.03*i)
for m in(60,64,67,71): add(mus,c['pretty'],strings(m,c['dawn']-c['pretty'],.3,.4,1800),.17)
hope=[7,8,9,10,12,None,10,9,10,None,12,14,12,10,9,10]; groove(c['dawn'],c['bill'],.17,hope,.95,[43,45],.8,0,[(55,62,67,71),(57,61,64,69)])
for i,m in enumerate((69,68,69,64,60,57,52,45)): add(mus,c['bill']+.05+i*.3,harp(m,.6,.9),.34); add(mus,c['bill']+.05+i*.3,harp(m-12,.6,.7),.26)
k=0;t=c['fear']+.5
while t<c['ask']-.3: add(mus,t,harp([50,51,50,56][k%4],.35,1),.32); add(mus,t,pat(72,.5)); t+=.15;k+=1
dub(c['ask'],D,.18,1.05)
