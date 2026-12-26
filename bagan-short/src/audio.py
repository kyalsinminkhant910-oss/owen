"""Soundtrack: synthesised Burmese-style ensemble, toy-brick sound effects, and the narrator on top."""
import sys, os, wave, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import timing as TM
SR = 44100; DUR = TM.DUR; N = int(SR * DUR); rnd = np.random.default_rng(7); B = .5
L = np.zeros(N + SR * 4); R = np.zeros_like(L); FX = np.zeros_like(L)
def tt(d): return np.arange(int(SR * d)) / SR
def add(sig, t, g=1.0, pan=0.0, wet=0.2):
    i = int(t * SR)
    if i < 0 or i >= N: return
    n = min(len(sig), len(L) - i); s = sig[:n] * g
    L[i:i+n] += s * np.cos((pan + 1) * np.pi / 4); R[i:i+n] += s * np.sin((pan + 1) * np.pi / 4); FX[i:i+n] += s * wet
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def ad(t, a, d): return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, k):  # one-pole via FFT, fine for short sounds
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / k) ** 4), len(x))
def bp(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) * (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)), len(x))
# instruments ------------------------------------------------------------
def pattala(m, v=1):  # bamboo xylophone
    t = tt(.7); f = hz(m); x = np.sin(2*np.pi*f*t) * ad(t, .002, .16) + .32*np.sin(2*np.pi*f*3.93*t) * ad(t, .001, .045) + .1*np.sin(2*np.pi*f*9.2*t) * ad(t, .001, .015)
    x[:300] += rnd.normal(0, .12, 300) * np.linspace(1, 0, 300); return x * v
def chime(m, v=1):  # kyi waing gong circle
    t = tt(1.6); f = hz(m); x = sum(a*np.sin(2*np.pi*f*r*t + p) * ad(t, .003, d) for r, a, d, p in [(1, 1, .5, 0), (1.004, .5, .55, 1), (2.01, .5, .28, 0), (2.74, .3, .2, 0), (4.1, .14, .1, 0)]); return x * .55 * v
def harp(m, v=1):
    t = tt(1.4); f = hz(m); x = sum(np.sin(2*np.pi*f*k*t) / k ** 1.5 * np.exp(-t * (2.4 + k * 1.5)) for k in range(1, 9)); return x * np.minimum(t / .002, 1) * .7 * v
def hne(m, d, v=1, m0=None):  # double-reed lead with slide and vibrato
    t = tt(d + .08); f1 = hz(m); f0 = hz(m0) if m0 else f1 * .97; f = f1 + (f0 - f1) * np.exp(-t / .03); f = f * (1 + .008 * np.sin(2*np.pi*5.6*t) * np.minimum(t / .22, 1)); ph = 2*np.pi*np.cumsum(f)/SR
    x = sum(np.sin(ph * k) * a for k, a in enumerate([.5, .8, 1, .55, .5, .28, .2, .12], 1)); env = np.minimum(t / .02, 1) * np.clip((d + .08 - t) / .07, 0, 1); return lp(x * env, 4200) * .22 * v
def drum(f, v=1, d=.2, sl=.5):  # pat waing: tuned, slightly bending
    t = tt(d * 3); ph = 2*np.pi*np.cumsum(f * (1 + sl * np.exp(-t / .018)))/SR; x = np.sin(ph) * ad(t, .001, d) + .3*np.sin(1.59*ph) * ad(t, .001, d*.4); n = rnd.normal(0, .3, len(t)) * np.exp(-t/.006); return (x + n) * v
def si(v=1):
    t = tt(.9); return sum(np.sin(2*np.pi*f*t) for f in (2630, 3910, 5220)) * ad(t, .001, .22) * .16 * v
def wa(v=1):
    t = tt(.1); return bp(rnd.normal(0, 1, len(t)), 900, 2600) * np.exp(-t/.014) * 1.1 * v
def shaker(v=1):
    t = tt(.09); return bp(rnd.normal(0, 1, len(t)), 5000, 12000) * np.exp(-((t-.02)/.02)**2) * .5 * v
def gong(m=36, v=1, d=2.2):
    t = tt(d*2); f = hz(m); return sum(a*np.sin(2*np.pi*f*r*t*(1+.002*np.sin(5*t))+r) * np.exp(-t/(d*q)) for r, a, q in [(1,1,1),(1.51,.5,.7),(2.02,.6,.6),(2.73,.35,.4),(3.9,.2,.25)]) * np.minimum(t/.008,1) * .55 * v
def bass(m, d, v=1):
    t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t)) * np.minimum(t/.006,1) * np.exp(-t/(d*.8)) * np.clip((d-t)/.03,0,1) * .6 * v
def pad(ms, d, v=1):
    t = tt(d); x = sum(np.sin(2*np.pi*hz(m)*t*k + k) / k**2 for m in ms for k in (1, 1.003, 2)); return x * np.clip(t/.8,0,1) * np.clip((d-t)/.8,0,1) * .1 * v
def sweep(f0, f1, d, v=1, tri=False):
    t = tt(d); f = f0 * (f1/f0) ** (t/d); ph = 2*np.pi*np.cumsum(f)/SR; x = np.sin(ph) + (.25*np.sin(3*ph) if tri else 0); return x * np.minimum(t/.005,1) * np.clip((d-t)/(d*.4),0,1) * v
def boing(d=.45, f=170):
    t = tt(d); ph = 2*np.pi*np.cumsum(f*(1 + .9*t/d + .28*np.sin(2*np.pi*17*t)*np.exp(-t*6)))/SR; return (np.sin(ph) + .3*np.sin(2*ph)) * ad(t, .004, .16)
def whoosh(d, lo=300, hi=3000, v=1):
    t = tt(d); n = rnd.normal(0, 1, len(t)); a = bp(n, lo, lo*3); b = bp(n, hi/3, hi); k = np.sin(np.pi*t/d); return (a*(1-k) + b*k) * k**1.6 * v

T0 = {n: a for n, a, b in TM.SC}; T1 = {n: b for n, a, b in TM.SC}; SC = [60, 62, 64, 67, 69]; deg = lambda n: SC[n % 5] + 12 * (n // 5)
clack = lambda f=1500, v=1.: bp(rnd.normal(0, 1, int(SR * .07)), f * .7, f * 2.2) * np.exp(-tt(.07) / .009)[:int(SR * .07)] * 1.6 * v + sweep(f * .8, f * .5, .07, .35 * v)[:int(SR * .07)]
thud = lambda v=1.: drum(58, v, .22) + np.pad(lp(rnd.normal(0, 1, int(SR * .12)), 500) * np.linspace(1, 0, int(SR * .12)) ** 2, (0, len(drum(58, v, .22)) - int(SR * .12))) * v
def tink(f=3400, v=1.): t = tt(.7); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, d in ((1, .16), (1.51, .09), (2.33, .05))) * .3 * v
def thunder(v=1.): t = tt(3.); n = lp(rnd.normal(0, 1, len(t)), 190) * 5; return n * (np.exp(-t / .7) * (1 + .7 * np.sin(2 * np.pi * 3.1 * t) * np.exp(-t))) * np.minimum(t / .01, 1) * v
def noise_bed(d, lo, hi, v): x = bp(rnd.normal(0, 1, int(SR * d)), lo, hi); e = np.minimum(1, np.minimum(np.arange(len(x)) / SR / .15, (len(x) - np.arange(len(x))) / SR / .2)); return x * e * v
def grid(n, step):
    k = 0
    while T0[n] + k * step < T1[n] - .03: yield k, T0[n] + k * step; k += 1
MEL = [7, None, 8, 9, 10, None, 9, 8, 7, 8, 7, 5, 4, None, 5, None]
# hall and listen: a low drone, crackling torches, single notes far away
for n in ('hall', 'ask', 'listen'):
    d = T1[n] - T0[n]; add(pad([33, 45, 52], d + .3), T0[n], 1.5, 0, .5); add(noise_bed(d, 60, 240, .5), T0[n], .16); cr = bp(rnd.normal(0, 1, int(SR * d)) * (rnd.random(int(SR * d)) > .9985), 1200, 7000) * 5; add(cr, T0[n], .30, .3)
    for k, t in grid(n, .5):
        if k % 2 == 0: add(harp([57, 60, 64, 62][k // 2 % 4]), t, .30, -.3, 1.2)
add(gong(33, 1.2), .02, .6, 0, .7)
for i in range(6): add(clack(900 + 200 * (i % 2)), .16 + i * np.pi / 8.2, .5, .15 * (-1) ** i, .9)
h = 2.35; add(thud(1.4), h, 1.1, 0, .6); add(clack(1300, 1.3), h, .9, 0, .5); add(boing(.45, 180), h + .03, .55); add(tink(2100, .7), h + .12, .4, -.3, .6)
add(whoosh(.35, 400, 3000), T0['ask'] - .1, .35); add(sweep(500, 1150, .12), TM.AT['b2'] + TM.LEN['b2'] + .05, .16)
# plain: the ensemble opens up; temples pop out of the ground
def band(n, step=.25, lead=True, tr=0, g=1.):
    for k, t in grid(n, step):
        p = k % 8; m = MEL[k % 16]; root = [48, 45, 41, 43][k // 8 % 4] + tr
        for q, f, v in ((0, 98, 1), (3, 147, .6), (4, 110, .85), (6, 165, .6), (7, 196, .5)):
            if p == q: add(drum(f, v), t, .5 * g, -.15, .2)
        if p % 4 == 0: add(si(), t, .3 * g, .35, .5)
        if p % 4 == 2: add(wa(), t, .32 * g, .3, .2)
        add(shaker(), t, .22 * g, -.4); add(bass(root if p in (0, 3, 4) else root + 12, .24, 1 if p in (0, 3, 4, 6) else 0), t, .5 * g)
        if m is not None:
            add(pattala(deg(m) + 12 + tr), t, .36 * g, .2, .3)
            if lead: add(hne(deg(m) + 12 + tr, step * 1.9, 1, deg(m - 1) + 12 + tr), t, .27 * g, -.1, .5)
        if p == 0: add(chime(root + 24), t, .3 * g, -.5, .5)
add(whoosh(1., 200, 4500), T0['plain'] - .5, .55); add(gong(36, 1.3), T0['plain'], .7, 0, .6); band('plain'); add(pad([60, 64, 67, 72], T1['plain'] - T0['plain']), T0['plain'], 1., 0, .6)
for i in range(46): t = T0['plain'] + .15 + 1.9 * (i / 46) ** .9 + rnd.uniform(-.03, .03); add(sweep(280 + rnd.uniform(0, 300), 700 + rnd.uniform(0, 500), .07), t, .12, rnd.uniform(-.7, .7), .3); add(clack(rnd.uniform(900, 2200)), t + .1, .13, rnd.uniform(-.7, .7), .3)
# build: every layer lands
band('build', lead=False, g=.8)
for i in range(20): t = T0['build'] + .05 + 1.9 * (i / 20) ** .85; add(thud(.9), t, .42, 0, .25); add(clack(700 + 70 * i, 1.2), t, .55, .3 * (-1) ** i, .35); add(pattala(deg(i % 15 + 2) + 12), t, .2, 0, .4)
add(gong(36, 1.3), T0['build'] + 2.0, .8, 0, .6); add(hne(79, .5, 1, 74), T0['build'] + 2.05, .35, 0, .6); [add(boing(.25, 260), T0['build'] + 2.1 + .45 * i, .3, -.4) for i in range(2)]
# throne: low gongs, the falling crown, thunder on the coronation
a = T0['throne']; add(pad([29, 41, 44, 48], T1['throne'] - a), a, 2., 0, .6)
for k, t in grid('throne', 1.): add(gong(29, 1.), t, .55, 0, .6); add(drum(62, 1, .3), t + .5, .5, 0, .4)
for i, x in enumerate((.52, .74, .88, .98, 1.05, 1.11)): add(tink(1500 + 130 * i, 1 - i * .12), a + x, .8, .1, .6); add(clack(1100, 1 - i * .13), a + x, .4)
for i in range(4): add(clack(700), a + .85 + i * .19, .4, .4 - .1 * i, .6)
add(whoosh(.7, 200, 2000), a + 1.7, .3); add(thud(1.2), a + 2.36, .8, 0, .5); add(thunder(1.3), a + 2.47, .8, -.2, .5); add(chime(56), a + 2.4, .5, 0, .9)
# work: marching percussion
for k, t in grid('work', .25):
    p = k % 8; add(clack(800 + 300 * (k % 3)), t + .02, .35, .5 * (-1) ** k, .2); add(drum([98, 0, 131, 0, 98, 131, 165, 0][p] or 80, 1 if p % 2 == 0 else .4), t, .5, 0, .2); add(wa(), t, .3 * (p % 2 == 0), .3); m = MEL[(k + 4) % 16]
    if m is not None: add(hne(deg(m) + 7, .22, 1, deg(m + 1) + 7), t, .22, .1, .3); add(pattala(deg(m) + 7), t, .32)
    if p % 4 == 0: add(bass(40 if p else 45, .3), t, .6)
# needle: tiptoe, tink, tink, plink... clatter
a = T0['needle']; pop = TM.AT['b7'] + TM.LEN['b7'] - 1.15
for k, t in grid('needle', .25):
    if t < pop - .7: add(harp([57, 0, 58, 0, 57, 0, 53, 52][k % 8] or 45, .8 if k % 2 == 0 else .25), t, .42, -.2, .4)
    if t < pop - .7 and k % 4 == 2: add(wa(.7), t, .3, .4)
for x in (.6, 1.05, 1.5): add(tink(3300, 1.2), a + x, 1., .1, .6); add(clack(2600), a + x, .35)
t = tt(.55); add(sweep(900, 2600, .4), pop - .75, .13); add(tink(4200, 1.4), pop - .36, 1.1, 0, .9); add(sweep(700, 1500, .25), pop - .3, .12, .4)
add(sweep(1400, 320, .5), pop + .05, .16, .3); add(boing(.4, 210), pop, .5, .3)
for i in range(13): add(clack(rnd.uniform(800, 2400), rnd.uniform(.5, 1.2)), pop + .5 + .75 * (i / 13) ** 1.3 + rnd.uniform(0, .03), .55, rnd.uniform(0, .6), .35)
[add(sweep(420 + 90 * (i % 2), 330, .09), pop + .95 + i * .11, .12, -.4) for i in range(4)]
# fall: storm, silence, a crown on the stones
a = T0['fall']; tf = TM.AT['b8'] + 1.95; d = T1['fall'] - a; add(noise_bed(d, 1500, 9000, .5), a, .16); add(noise_bed(d, 80, 400, .8), a, .16); add(thunder(1.), a + .38, .9, -.3, .5); add(thunder(1.7), tf + .02, 1.1, .2, .6); add(gong(29, 1.4), tf, .9, 0, .7); add(pad([29, 41, 44, 51], d), a, 1.6, 0, .6)
for i, x in enumerate((.48, .78, 1.18, 1.56, 2.01, 2.12, 2.2)): add(tink(1500 + 90 * i, 1.1 - .1 * i), tf + x, .9, .3 - .1 * i, .8); add(clack(900), tf + x, .4)
# listen: knock, knock... something slides
a = T0['listen']; [add(clack(520, 1.3), a + .37 + i * 2 * np.pi / 17, .8, .2, 1.) for i in range(3)]
for x, dd in ((1.35, .6), (2.95, .45)): add(noise_bed(dd, 250, 1100, 1.) * (1 + .5 * np.sin(2 * np.pi * 23 * tt(dd))), a + x, .42, .4, .5)
add(chime(75), a + 1.95, .28, .4, 1.); add(chime(76), a + 2.05, .28, .4, 1.); add(sweep(620, 880, .09), a + 2.2, .12, .4); add(sweep(620, 880, .09), a + 2.45, .12, .4); add(thud(.8), a + 3.4, .7, .4, .6); add(boing(.4, 260), a + 3.12, .5); add(sweep(500, 1250, .22), a + 3.1, .15)
# dusk: harp, gold light
a = T0['dusk']; ARP = [[48, 60, 64, 67, 72, 67, 64, 60], [45, 57, 60, 64, 69, 64, 60, 57], [41, 57, 60, 65, 69, 65, 60, 57], [43, 55, 62, 67, 71, 67, 62, 55]]
for k, t in grid('dusk', .25):
    c = ARP[k // 8 % 4]; add(harp(c[k % 8] + (12 if k % 8 else 0)), t, .42, -.25, .8)
    if MEL[k % 16] is not None and k % 2 == 0: add(harp(deg(MEL[k % 16]) + 12), t + .01, .34, .2, .9)
    if k % 8 == 0: add(pad([c[0], c[0] + 12, c[2], c[3]], 2.7), t, .9, 0, .7); add(gong(c[0] - 12 if c[0] > 44 else c[0], .6), t, .3, 0, .6)
for x in (.45, .85, 1.25): add(tink(3000, .8), TM.AT['b10'] + x, .5, .2, .6)
# master
ir = lambda: lp(rnd.normal(0, 1, int(SR * 1.8)) * np.exp(-tt(1.8) / .4), 5000)
def conv(x, h): n = len(x) + len(h); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
hl, hr = ir(), ir(); L += conv(FX, hl) * .018; R += conv(FX, hr) * .018; vo = np.zeros(len(L))
for k, t in TM.AT.items(): w = wave.open(f'voice/{k}.wav'); v = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; n = int(len(v) * SR / 24000); v = np.interp(np.arange(n) * 24000 / SR, np.arange(len(v)), v); v = lp(v, 10000) + .2 * bp(v, 90, 260); v *= .17 / np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)); i = int(t * SR); vo[i:i + n] += v
act = np.convolve(np.abs(vo[::441]), np.ones(35) / 35, 'same'); act = np.clip(act / .03, 0, 1); act = np.convolve(act, np.hanning(31) / np.hanning(31).sum(), 'same'); duck = np.interp(np.arange(len(L)), np.arange(len(act)) * 441, 1 - .91 * act); nm = np.percentile(np.abs(np.stack([L[:N], R[:N]])), 99.6); L = L / nm * .6 * duck; R = R / nm * .6 * duck
for k, t in TM.AT.items(): a, b = int(t * SR), int((t + TM.LEN[k]) * SR); print(k, round(20 * np.log10(np.sqrt(np.mean((vo[a:b] * 1.35) ** 2)) / np.sqrt(np.mean((L[a:b] ** 2 + R[a:b] ** 2) / 2))), 1), end='  ')
room = np.zeros(len(vo)); 
for n in ('hall', 'ask', 'listen'): a, b = int(T0[n] * SR), int(T1[n] * SR); room[a:b] = vo[a:b]
L += vo * 1.35 + conv(room, hl) * .006; R += vo * 1.35 + conv(room, hr) * .006; M = np.stack([L[:N], R[:N]], 1); M = np.tanh(M * 1.05) * .86; M[:200] *= np.linspace(0, 1, 200)[:, None]; M[-9000:] *= np.linspace(1, 0, 9000)[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M * 32767).astype('<i2').tobytes())
