# sound effects for episode 2, run inside mix.py
clink=lambda at,v=.10:add(F,at,ding(2600+rng.uniform(-300,300),.16,v))
def murmur(a,b,v=.03):
    d=b-a;q=T(d);n=lp(noise(d),40);n=n-lp(n,300);add(F,a,n*v*(1+.5*np.sin(tau*2.3*q)*np.sin(tau*.7*q))*np.minimum(1,np.minimum(q*3,(d-q)*5)))
def steps(a,b,r=.13,v=1.3):
    for q in np.arange(a,b,r):z=T(.12);add(F,q,lp(noise(.12),45)*np.exp(-z*34)*v)
def munch(a,b,r=.2):
    for q in np.arange(a,b,r):z=T(.07);n=noise(.07);add(F,q,(n-lp(n,9))*np.sin(np.pi*z/.07)*.06)
def slide(at,f0,f1,d,v=.13):z=T(d);p=tau*np.cumsum(f0+(f1-f0)*z/d)/SR;add(F,at,np.sin(p)*np.sin(np.pi*z/d)**.5*v)
murmur(0,S(2)-.1,.07);add(F,0,sfx('hit')*.8);whoosh(U(1,.45)-.15,.3,.5)
for q in np.arange(U(1,.5),Z(1)+.25,.21):clink(q)
add(F,S(2)-.12,sfx('boom')*.8);add(F,Z(2)+.02,sfx('hit')*1.6)
whoosh(U(3,.27)-.15,.3,.5);add(F,U(3,.27)+.12,sfx('scratch')*.5);add(F,Z(3)+.02,sfx('off')*.3)
for q in np.arange(S(4)+.1,Z(4)+.3,.42):z=T(.14);add(F,q,np.sin(tau*95*z*(1-z))*np.exp(-z*26)*.5)
munch(S(5),U(5,.62),.17);whoosh(U(5,.25)-.12,.25,.35);add(F,Z(5)+.05,sfx('hit')*.8)
whoosh(U(7,.62)-.12,.25,.5);slide(U(8,.45),900,380,.35);add(F,Z(8)+.05,sfx('hit')*.7)
add(F,S(9)-.1,sfx('ding')*.6)
for q in np.arange(U(9,.40),Z(9)+.05,.045):z=T(.04);n=noise(.04);add(F,q,(n-lp(n,6))*np.sin(np.pi*z/.04)*.09)
add(F,Z(9)+.05,sfx('boom')*.9)
a,b=S('s1'),Z('s1')
for i in range(6):
    for j in range(3):z=T(.035);add(F,a+.35+i*.27*1.0+j*.045,np.sin(tau*4300*z)*np.sin(np.pi*z/.035)*.05)
whoosh(U(10,.45)-.1,.3,.3);add(F,S(11)-.08,sfx('hit')*1.0);whoosh(U(11,.42)-.15,.35,.6);add(F,U(11,.42),sfx('drone')*.5)
add(F,U(12,.22),sfx('ding')*.9);add(F,Z(12)+.03,sfx('hit')*1.3)
for q in(S(13)-.32,):add(F,q,ding(1300,.12,.14));add(F,q+.13,ding(1700,.14,.14))
add(F,U(14,.30),sfx('ding')*.9);add(F,Z(14)+.03,sfx('hit')*1.3)
munch(S(16)+.05,Z(16),.23);[clink(S(16)+.08+i*.13,.12) for i in range(7)];add(F,Z(16)+.05,sfx('boing')*.5)
add(F,S(17)-.05,sfx('hit')*1.2)
for i,l in enumerate((18,19,20,21)):whoosh(S(l)-.16,.22,.6);add(F,S(l)-.02,sfx('hit')*(.6+.1*i))
add(F,Z(21)+.02,sfx('boom')*1.1);[clink(Z('s2')-.75,.12)]
for i in range(4):add(F,U(22,.12)+.1+i*.28,ding(700*(1.122**(i*2)),.18,.13))
[add(F,U(22,.58)+i*.09,ding(1050*r,.35,.13)) for i,r in enumerate((1,1.26,1.5,2))]
add(F,Z(23)+.03,sfx('off')*.35)
steps(S(24),Z(24));q=U(24,.35);slide(q,1500,500,.62,.09);z=T(.15);[add(F,q+.63+i*.3,lp(noise(.15),40)*np.exp(-z*30)*(1.8-i*.8)) for i in(0,1)]
steps(S(25)-.05,Z(25));steps(S(26)-.05,Z(26)+.2,.12)
add(F,S(27)-.05,sfx('hit')*.8);add(F,Z(27)+.35,sfx('boing')*.5)
[add(F,S(28)-.25+i*.08,ding(1200*r,.4,.11)) for i,r in enumerate((1,1.26,1.5,2,2.52))]
add(F,S(29)-.12,sfx('boom')*.9);add(F,S(29)-.1,sfx('drone')*.4);add(F,Z(30)+.05,sfx('hit')*1.0);whoosh(Z(30)+.5,.25,.6)
