# sound effects for the bill scene, run inside mix.py
def thud(at,v=1.):z=T(.35);add(F,at,(np.sin(tau*(70*z-40*z*z))*np.exp(-z*16)*.9+lp(noise(.35),14)*np.exp(-z*38)*2)*v)
def rattle(at,n=6):
    for i in range(n):add(F,at+.02+i*.045+rng.uniform(0,.02),ding(rng.uniform(2100,3600),.10,.09*(1-i/n)))
def rustle(a,b,v=.10):
    d=b-a;n=noise(d);n=n-lp(n,5);g=np.repeat(rng.random(int(d*22)+2)**3,SR//22)[:len(n)];add(F,a,n[:len(g)]*g*v)
def creak(at,d=.3):z=T(d);f=180+90*np.sin(z*20);add(F,at,np.sign(np.sin(tau*np.cumsum(f)/SR))*np.sin(np.pi*z/d)*.02)
thud(.2,1.2);rattle(.2,8);thud(S(2)+.22,1.3);rattle(S(2)+.22,8);whoosh(S(3)-.02,.25,.4);rustle(S(3),S(5)-.03)
for q in(S(3)+.7,S(4)+.05,S(4)+.5,S(4)+.9,S(4)+1.35):creak(q);whoosh(q-.05,.2,.25)
whoosh(S(5)-.22,.25,.7);add(F,S(5)-.03,sfx('hit')*1.2)
a=S('s1');d=a+1.05
for j in range(3):
    for i in range(3):z=T(.035);add(F,a+.25+j*.42+i*.045,np.sin(tau*4300*z)*np.sin(np.pi*z/.035)*.045)
rustle(d,d+.95,.05);z=T(.1);add(F,d+.95,lp(noise(.1),30)*np.exp(-z*50)*.5)
def scrape(at,D=.35):z=T(D);n=noise(D);add(F,at,(n-lp(n,8))*np.sin(np.pi*z/D)*.07)
scrape(S(6)+.25);scrape(S(7)+.25);b=S('s2');scrape(b+.4,.42)
for q in np.arange(b+.02,b+.55,.2):z=T(.07);n=noise(.07);add(F,q,(n-lp(n,9))*np.sin(np.pi*z/.07)*.07)
add(F,b+1.02,sfx('hit')*1.4);add(F,b+1.02,sfx('boom')*.6)
