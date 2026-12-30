"""Horror soundtrack: a low drone, a broken music box, a distant palace orchestra, heartbeats, and the narrator."""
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

D = {n: T1[n] - T0[n] for n in T0}
def drone(d, m=26, v=1.):  # beating low strings
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m + k) * r * t + k) * a * (1 + .4 * np.sin(2 * np.pi * (.13 + .05 * k) * t + k)) for k, a in ((0, 1), (7, .4), (12, .5), (13, .28)) for r in (1, 1.006)); return x * np.clip(t / .5, 0, 1) * np.clip((d - t) / .4, 0, 1) * .16 * v
def heart(v=1.): x = np.zeros(int(SR * .8)); a = drum(46, 1., .1, .3); b = drum(42, .7, .1, .3); x[:len(a)] += a; i = int(SR * .24); n = min(len(b), len(x) - i); x[i:i + n] += b[:n]; return lp(x, 160) * 1.5 * v
def box(m, v=1.): t = tt(1.6); f = hz(m) * (1 + .004 * np.sin(2 * np.pi * 3.1 * t)); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .5) + .3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .08)) * v  # music box, slightly out of true
def cluster(d, lo=62, v=1., up=0.):  # strings scraping together
    t = tt(d); x = np.zeros(len(t))
    for i in range(12): f = hz(lo + i * .97) * (1 + up * (t / d) ** 2) * (1 + .012 * np.sin(2 * np.pi * (5 + i * .37) * t + i)); p = 2 * np.pi * np.cumsum(f) / SR; x += sum(np.sin(p * k + i) / k for k in (1, 2, 3, 4))
    return x / 12 * v
def sting(v=1.): t = tt(2.2); x = cluster(2.2, 70) * 1.5 + cluster(2.2, 83) + np.tanh(3 * bp(rnd.normal(0, 1, len(t)), 700, 4500)) * .5 * np.exp(-t / .22); return (x * np.exp(-t / .55) + drum(38, 2.4, .55, 1.4)[:len(t)] if len(drum(38, 1, .55)) >= len(t) else x * np.exp(-t / .55) + np.pad(drum(38, 2.4, .55, 1.4), (0, len(t) - len(drum(38, 1, .55))))) * np.minimum(t / .002, 1) * v
def slam(v=1.): x = np.zeros(int(SR * 1.6)); a = drum(44, 2., .4, 1.2)[:len(x)]; x[:len(a)] += a; t = tt(1.6); return (x + lp(rnd.normal(0, 1, len(t)), 300) * 6 * np.exp(-t / .1) + bp(rnd.normal(0, 1, len(t)), 900, 2600) * 1.2 * np.exp(-t / .03)) * v
def creak(d, f0=95, f1=150, v=1.):  # wood on wood: a slowed train of ticks through a resonance
    t = tt(d); f = f0 + (f1 - f0) * np.sin(np.pi * t / d) + 18 * np.sin(2 * np.pi * 2.3 * t); p = np.cumsum(f) / SR; k = np.diff(np.floor(p), prepend=0) * rnd.uniform(.5, 1, len(t)); return (bp(k, 420, 900) * 9 + bp(k, 1300, 2400) * 5) * np.sin(np.pi * t / d) ** .5 * v
def breath(d, v=1.): t = tt(d); return bp(rnd.normal(0, 1, len(t)), 500, 2600) * np.sin(np.pi * t / d) ** 2 * v
def rise(d, v=1.): t = tt(d); return (cluster(d, 58, 1., .5) * .8 + bp(rnd.normal(0, 1, len(t)), 300, 5000) * .8) * (t / d) ** 2.6 * v
def ens(t0, t1, g=1., dull=0., step=.25, drag=0., off=0):  # the palace orchestra; dull = heard through walls, drag = winding down
    global L, R, FX
    k, t = 0, t0; sv = (L, R, FX); L, R, FX = np.zeros_like(L), np.zeros_like(R), np.zeros_like(FX)
    MEL = [7, None, 8, 9, 10, None, 9, 8, 7, 8, 7, 5, 4, None, 5, None]
    while t < t1:
        p = k % 8; m = MEL[(k + off) % 16]; sl = drag * max(0, (t - t0) / (t1 - t0)); tr = -5 * sl
        for q, f, v in ((0, 98, 1), (3, 147, .6), (4, 110, .85), (6, 165, .6), (7, 196, .5)):
            if p == q: add(drum(f * 2 ** (tr / 12), v), t, .55, -.15, .2)
        if p % 4 == 0: add(si(), t, .3, .35, .5)
        if p % 4 == 2: add(wa(), t, .3, .3, .2)
        if p == 0: add(gong(36 + tr, .8), t, .5, 0, .4)
        if m is not None: add(pattala(deg(m) + 10 + tr), t, .4, .2, .3); add(hne(deg(m) + 10 + tr, step * 1.9, 1, deg(m - 1) + 10 + tr), t, .3, -.1, .5)
        t += step * (1 + 1.4 * sl); k += 1
    f = (lambda x: lp(lp(x, dull), dull) * 1.9) if dull else (lambda x: x); a, b, c = f(L), f(R), f(FX); L, R, FX = sv[0] + a * g, sv[1] + b * g, sv[2] + c * g
# --- one long bed of dread under everything, cut to silence before the scare
E = TM.AT['c14'] + TM.LEN['c14'] + .2; J = E + .62
add(drone(E, 26, 1.), 0, 1.5, 0, .3); add(noise_bed(E, 90, 380, .5), 0, .13); wn = tt(E); add(bp(rnd.normal(0, 1, len(wn)), 350, 900) * (.5 + .5 * np.sin(2 * np.pi * .19 * wn) * np.sin(2 * np.pi * .07 * wn + 1)) * .5, 0, .16, .3, .3)
# gate: boom, footsteps, the pair of eyes
add(slam(.6), 0., 1., 0, .8); add(gong(24, 1.4, 3.), .02, .9, 0, .8); add(cluster(1.4, 74, .5) * np.exp(-tt(1.4) / .5), 0, .3, .2, .9)
for i in range(26): t = .1 + i * np.pi / 7.4 / 2; t < T1['gate'] and add(clack(520 + 120 * (i % 3), .7), t, .22, .3 * (-1) ** i, .9)
for i, m in enumerate((81, 80, 76, 75)): add(box(m), .6 + i * .55, .16, -.4, 1.4)
add(cluster(1.1, 78, .6) * np.sin(np.pi * tt(1.1) / 1.1), T0['gate'] + 1.45, .28, 0, 1.); add(breath(1.1), TM.AT['c2'] + .1, .4, -.6, 1.)
# bed: failing heart, candle, the queen's motif
a = T0['bed']; aq = TM.AT['c4'] - .12; add(gong(27, 1.), a, .5, 0, .7)
for i, x in enumerate((.1, 1.25, 2.5, 3.95)): x < D['bed'] - .5 and add(heart(1.1 - .15 * i), a + x, 1.1)
add(breath(1.1), a + .5, .45, .3, .5); add(breath(1.3), a + 2., .35, .3, .5); [add(box(m), aq + .1 + i * .24, .26, .35, 1.4) for i, m in enumerate((76, 77, 73, 72))]; add(rise(1.2, .6), aq - 1.0, .3, 0, .4); add(sweep(210, 196, 1.6) + sweep(222, 209, 1.6), aq, .1, 0, .6)
# doors
a = T0['doors']; hit = TM.AT['c5'] + TM.LEN['c5'] + .06; add(creak(hit - a - .1, 60, 120), a + .05, .75, -.2, .7); add(creak(hit - a - .4, 85, 170), a + .3, .55, .3, .7); add(rise(hit - a, 1.), a, .55, 0, .4); add(slam(1.8), hit, 1.6, 0, 1.2); add(tink(900, 1.), hit + .16, .5, .2, .9); [add(heart(1.3), hit + .35 + i * .5, 1.2) for i in range(1)]
for i in range(9): add(clack(600), a + .75 + i * .13, .25, 0, .8)
# cell: water drips, chalk, a clock of heartbeats
a = T0['cell']
for x in (.2, 1.35, 2.3, 3.1): x < D['cell'] and add(sweep(1500, 700, .06) , a + x, .22, .6, 1.8)
for i in range(int(D['cell'] / .27)): add(bp(rnd.normal(0, 1, int(SR * .1)), 2500, 7000) * np.sin(np.pi * tt(.1)[:int(SR * .1)] / .1), a + .12 + i * .27, .26, -.4, .7)
for i in range(int(D['cell'] / .85)): add(heart(.9), a + .1 + i * .85, .9)
for i, m in enumerate((69, 68, 64)): add(box(m), a + .3 + i * 1.0, .18, 0, 1.5)
# stage: the orchestra is bright and near, then it winds down as the puppet stops
a = T0['stage']; add(whoosh(.7, 200, 3000), a - .35, .5); fz = T1['stage'] - 1.; ens(a, fz, 1.0); ens(fz, T1['stage'] - .1, .9, 0, .2, 1.6, 4); add(creak(.6, 50, 80), fz + .15, .6, 0, .9); add(rise(1., .8), fz, .5, 0, .4)
# run: the same music behind walls; panic up close
a = T0['run']; end = T1['run'] - .55; ens(a, T1['run'] - .05, .8, 520.); n = 7
for i in range(int((end - a) * 13.5 / np.pi)): add(clack(430 + 90 * (i % 2), 1.2) , a + i * np.pi / 13.5, .5, .2 * (-1) ** i, .6); 
x = 0.
while a + x < end: add(heart(1.4), a + x, 1.25); x += .46 - .05 * x / (end - a)
for i in range(int((end - a) / .42)): add(breath(.26), a + .1 + i * .42, .8, .1, .3)
for i in range(n): x = (.35 + (end - a - .35) * i / (n - 1)) if i else .25; add(whoosh(.22, 200, 1400), a + x - .05, .55, 0, .7); add(drum(55, 1.2, .2), a + x, .5, 0, .6)
add(rise(end - a, 1.), a, .75, 0, .4); add(slam(1.5), end + .06, 1.5, 0, 1.2)
# bags: hush, one soft landing, cloth, and something that is not still
a = T0['bags']; add(thud(.8), a + 1.6, .9, 0, .9); add(breath(1.4), a + .1, .25, .5, .9); add(cluster(3., 57, .5) * np.sin(np.pi * tt(3.) / 3.), TM.AT['c10'] - .2, .3, 0, .7); add(gong(25, 1.2, 3.), TM.AT['c10'] - .15, .8, 0, .8)
for i, m in enumerate((76, 75, 71, 70, 69)): add(box(m), a + .3 + i * .8, .17, -.3, 1.6)
for x, v in ((-.87, 1.), (-.54, .8)): add(bp(rnd.normal(0, 1, int(SR * .22)), 500, 3000) * np.sin(np.pi * tt(.22)[:int(SR * .22)] / .22), T1['bags'] + x, 1.1 * v, .1, .4); add(cluster(.4, 80, .8) * np.exp(-tt(.4) / .12), T1['bags'] + x, .4 * v, 0, .8)
# candles: snuffed in a wave
a = T0['candles']; q = TM.AT['c11'] + TM.LEN['c11'] - .65
for i in range(4): add(box((64, 67, 71, 72)[i]), a + .1 + i * .5, .2, 0, 1.6)
for i in range(30): add(breath(.16), q + i / 30 * 1.05, .45, rnd.uniform(-.7, .7), .9)
add(whoosh(1.2, 150, 900), q - .1, .8, 0, .7); add(heart(1.2), q + 1.15, 1.3); add(drone(1.6, 21, 1.), q, 1.2)
# throne: the crown falls, the dark opens its eyes
a = T0['throne']; tf = TM.AT['c12'] + TM.LEN['c12'] * .42; add(creak(.5, 120, 200), tf - .55, .3, 0, .8)
for i, (x, v) in enumerate(((.55, 1), (.86, .9), (1.06, .85), (1.3, .7), (1.45, .5), (1.58, .4), (1.7, .3))): add(tink(1250 + 110 * i, 1.2 * v), tf + x, 1., .1, 1.); add(clack(900), tf + x, .5 * v)
for i in range(23): add(clack(1900 + 40 * i, .5), tf + .55 + .75 * i / 23, .16, rnd.uniform(-.8, .8), 1.)
d = T1['throne'] - tf - .5; add(cluster(d, 66, 1., .12) * (tt(d) / d) ** 1.2, tf + .5, .75, 0, .8); add(gong(24, 1.2, 3.), tf + .62, .9, 0, .8)
# me: almost nothing. then everything.
a = T0['me']; add(slam(.5), a, .8, 0, 1.); [add(heart(1.), a + .3 + i * 1.0, 1.) for i in range(int((E - a - .4) / 1.0))]; [add(clack(700, .2), a + .2 + i * .9, .2, .5, 1.5) for i in range(5)]; add(creak(1.1, 70, 110), TM.AT['c13'] + TM.LEN['c13'] - .15, .5, 0, .9); [add(box(m), TM.AT['c13'] + TM.LEN['c13'] + i * .28, .2, .2, 1.6) for i, m in enumerate((76, 75, 71))]; add(rise(1.2, .8), E - 1.2, .5, 0, .3); add(whoosh(.12, 400, 2500), E, .7)
MU_END = int((E + .03) * SR); FD = int(.05 * SR); L[MU_END:] = 0; R[MU_END:] = 0; FX[MU_END:] = 0; L[MU_END - FD:MU_END] *= np.linspace(1, 0, FD); R[MU_END - FD:MU_END] *= np.linspace(1, 0, FD)
add(breath(.4), E + .14, .5, -.2, .2)
SL, SR_ = np.zeros_like(L), np.zeros_like(R); s = sting(1.); i = int(J * SR); s = s[:len(SL) - i]; SL[i:i + len(s)] = s; SR_[i:i + len(s)] = np.roll(s, 60)
# master
ir = lambda: lp(rnd.normal(0, 1, int(SR * 2.6)) * np.exp(-tt(2.6) / .6), 3800)
def conv(x, h): n = len(x) + len(h); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
hl, hr = ir(), ir(); wL, wR = conv(FX, hl) * .02, conv(FX, hr) * .02; cut = np.ones(len(L)); cut[MU_END:MU_END + int(.25 * SR)] = np.linspace(1, .05, int(.25 * SR)); cut[MU_END + int(.25 * SR):] = .05; L += wL * cut; R += wR * cut; vo = np.zeros(len(L))
for k, t in TM.AT.items(): w = wave.open(f'voice/{k}.wav'); v = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; n = int(len(v) * SR / 24000); v = np.interp(np.arange(n) * 24000 / SR, np.arange(len(v)), v); v = lp(v, 10000) + .3 * bp(v, 70, 220) + .25 * bp(v, 2500, 6000); v *= .17 / np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)); i = int(t * SR); vo[i:i + n] += v
act = np.convolve(np.abs(vo[::441]), np.ones(35) / 35, 'same'); act = np.clip(act / .03, 0, 1); act = np.convolve(act, np.hanning(31) / np.hanning(31).sum(), 'same'); duck = np.interp(np.arange(len(L)), np.arange(len(act)) * 441, 1 - .77 * act); P = np.sqrt(np.convolve((L ** 2 + R ** 2)[::441], np.ones(41) / 41, 'same')) + 1e-6; ref = np.percentile(P[:N // 441], 90); g = np.interp(np.arange(len(L)), np.arange(len(P)) * 441, np.clip((P / ref) ** -.45, .5, 3.2)); g[MU_END:] = 1; L *= g; R *= g; nm = np.percentile(np.abs(np.stack([L[:N], R[:N]])), 99.6); L = L / nm * .6 * duck; R = R / nm * .6 * duck
for k, t in TM.AT.items(): a, b = int(t * SR), int((t + TM.LEN[k]) * SR); print(k, round(20 * np.log10(np.sqrt(np.mean((vo[a:b] * 1.35) ** 2)) / np.sqrt(np.mean((L[a:b] ** 2 + R[a:b] ** 2) / 2))), 1), end='  ')
L += vo * 1.35 + conv(vo, hl) * .0035; R += vo * 1.35 + conv(vo, hr) * .0035; k = .95 / np.abs(SL).max(); L += SL * k; R += SR_ * k; M = np.stack([L[:N], R[:N]], 1); M = np.tanh(M * 1.05) * .86; M[:100] *= np.linspace(0, 1, 100)[:, None]; e = int(.12 * SR); M[-e:] *= np.linspace(1, 0, e)[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M * 32767).astype('<i2').tobytes())
