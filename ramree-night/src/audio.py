"""Swamp soundtrack: drone, frogs, crickets, water, rifles, a low crocodile motif, and the narrator."""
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
# --- swamp bed: drone, frogs, crickets, lapping water; all of it stops before the scare
Z0 = TM.AT['c10'] + TM.LEN['c10']; J = Z0 + 1.15; E = J - .5; at = TM.AT; W = np.arange(int(SR * E)) / SR
def water(d, v=1.): t = tt(d); return bp(rnd.normal(0, 1, len(t)), 250, 1100) * (.35 + .65 * np.sin(2 * np.pi * .45 * t + np.sin(t * .9)) ** 2) * np.clip(t / .2, 0, 1) * np.clip((d - t) / .3, 0, 1) * v
def splash(v=1., d=.9): t = tt(d); return (bp(rnd.normal(0, 1, len(t)), 500, 5000) * np.exp(-t / .16) + lp(rnd.normal(0, 1, len(t)), 260) * 4 * np.exp(-t / .09) + bp(rnd.normal(0, 1, len(t)), 1500, 7000) * .5 * np.exp(-((t - .3) / .16) ** 2)) * np.minimum(t / .004, 1) * v
def frog(f=130, v=1.): t = tt(.34); return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f * (1 + .25 * t / .34)) / SR)) * (np.sin(2 * np.pi * 27 * t) > -.2) * np.sin(np.pi * t / .34) * v
def growl(d, v=1., f=38): t = tt(d); p = 2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * t / d)) * (1 + .05 * np.sin(2 * np.pi * 7 * t))) / SR; return lp(np.tanh(3 * (np.sin(p) + .6 * np.sin(2 * p + 1) + .4 * np.sin(3.02 * p))) * (1 + .7 * np.sign(np.sin(2 * np.pi * 21 * t))) + .5 * rnd.normal(0, 1, len(t)), 700) * np.sin(np.pi * t / d) ** .7 * v
def shot(v=1.): t = tt(1.3); return (np.tanh(4 * bp(rnd.normal(0, 1, len(t)), 200, 6000) * np.exp(-t / .035)) + lp(rnd.normal(0, 1, len(t)), 220) * 5 * np.exp(-t / .13)) * v
def cry(d=.5, f=330, v=1.): t = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * t / d)) * (1 + .02 * np.sin(2 * np.pi * 8 * t))) / SR; x = sum(np.sin(ph * k) / k ** .7 for k in range(1, 10)); return (bp(x, 600, 1300) + .6 * bp(x, 2100, 2900)) * np.sin(np.pi * t / d) ** .6 * v
def chomp(v=1.): return clack(700, 2. * v)[:int(SR * .07)]
night = np.ones(len(W)); a, b = T0['legend'], T1['legend']; sil = at['c6'] + 1.6; hush = lambda t, x0, x1: 1 - np.clip((t - x0) / .15, 0, 1) * np.clip((x1 - t) / .4, 0, 1)
cr = bp(rnd.normal(0, 1, len(W)), 4200, 5200) * (np.sin(2 * np.pi * 24 * W) > 0) * (np.sin(2 * np.pi * 1.3 * W) > -.3) * hush(W, T0['shots'], T1['caps']) * hush(W, Z0, E + 9); add(lp(cr, 7000), 0, .10, .5, .3); add(drone(E, 26, 1.), 0, 1.3, 0, .3); add(water(E, .5), 0, .30, -.2, .3)
for i in range(60):
    t = rnd.uniform(0, E - .4)
    if T0["shots"] - .3 < t < T1["caps"] or t > Z0 - .3 or any(at[k] - .3 < t < at[k] + TM.LEN[k] for k in at): continue
    add(frog(rnd.uniform(95, 190)), t, .05, rnd.uniform(-.9, .9), .8)
# boat: eyes open
add(gong(24, 1.4, 1.2), .0, .8, 0, .3); add(splash(.6), .0, .5, -.2, .6)
for q in (.12, .5, .8, 1., 1.2, 1.35, 1.5): add(clack(1900, .5), q, .3 if q < .3 else .08, rnd.uniform(-.7, .7), 1.)
add(cluster(.8, 76, .6) * np.exp(-tt(.8) / .14), .02, .5, .2, .4); add(growl(.6, .6), 2.1, .5, .3, .4); [add(box(m), at['c2'] - .1 + i * .42, .13, -.3, .8) for i, m in enumerate((81, 80, 76, 75, 71, 69))]; add(creak(.9, 70, 120), 2., .3, .4, .7); add(rise(1., .7), T1['boat'] - 1., .45, 0, .4)
# flee: explosions behind, wading, breath, drums
a = T0['flee']; e = T1['flee']
for q, v in ((.12, 1.), (1.05, .8), (1.9, 1.), (2.9, .9)): add(thunder(1.2 * v), a + q, 1.1, rnd.uniform(-.4, .4), .7); add(splash(v), a + q + .1, .6, rnd.uniform(-.7, .7), .4)
for i in range(int((e - a) / .187)): add(splash(.35, .3), a + i * .187, .5, .4 * (-1) ** i, .3); i % 2 == 0 and add(drum(62 if i % 8 else 48, 1.2, .16), a + i * .187, .7, 0, .3)
for i in range(int((e - a) / .45)): add(breath(.28), a + .1 + i * .45, .6, .2, .3)
add(cluster(e - a, 57, .6, .2), a, .4, 0, .6)
# mud: sucking sounds, a slow heart
a = T0['mud']; e = T1['mud']
for q in np.arange(.2, e - a - .4, .62): add(lp(sweep(70, 260, .28, 1.) + bp(rnd.normal(0, 1, int(SR * .28)), 200, 900) * .8, 900) * np.sin(np.pi * tt(.28) / .28), a + q, .6, rnd.uniform(-.5, .5), .4)
for q in np.arange(.1, e - a - .3, .8): add(heart(1.1), a + q, 1.1)
[add(clack(1900, .6), e - x, .4, p, 1.) for x, p in ((1.35, -.4), (.85, .4))]; add(growl(1.1, .8), e - 1.2, .6, 0, .6)
# tide: the low motif of the crocodiles, coming nearer
a = T0['tide']; e = T1['tide']; q = 0.; g = .56; i = 0
while a + q < e - .3: add(bass(26 + (i % 2), .34, 1.) + bass(38 + (i % 2), .34, .5), a + q, 1.2, 0, .3); add(cluster(.22, 45 + i % 2, .7), a + q, .5, 0, .3); q += g; g = max(.17, g * .87); i += 1
add(water(e - a, 1.), a, .6, 0, .3); add(rise(e - a, 1.), a, .55, 0, .4); add(growl(1.3, 1.2), e - 1.3, 1.2, 0, .5)
# shots: rifles, short cries swallowed by the water, then nothing at all
a = at['c6']
for x in (-.12, .16, .40, .62, .86, 1.12, 1.38, 1.6): add(shot(1.), a + x, .9, rnd.uniform(-.6, .6), 1.)
for x, f in ((.75, 330), (.92, 390), (1.22, 300), (1.45, 360), (1.68, 320)): add(cry(.36, f, .9), a + x - .24, .35, rnd.uniform(-.6, .6), 1.2); add(splash(1.1), a + x + .08, .9, rnd.uniform(-.5, .5), .6)
add(chomp(), a + 1.5, .8, .3, .5); add(rise(1.6, 1.), a - .1, .5, 0, .3); add(gong(23, 1.2, 3.), a + 2.05, .8, 0, 1.); [add(sweep(1500, 700, .06), a + x, .25, p, 1.8) for x, p in ((2.3, .4), (2.9, -.5), (3.4, .2))]
# caps: a music box over still water; one is pulled under
a = T0['caps']; e = T1['caps']; [add(box(m), a + .1 + i * .5, .28, -.2, 1.6) for i, m in enumerate((69, 72, 71, 68, 69, 64, 63))]; add(cluster(e - a, 57, .5) * (tt(e - a) / (e - a)), a, .35, 0, .8); add(splash(1.4, .6), e - .62, 1.2, 0, .6); add(growl(.6, 1.), e - .6, .9, 0, .5)
# legend: warm and playful for a moment
a = T0['legend']; e = T1['legend']; ens(a, e - .05, .75, 0., .22); [add(chomp(), at['c8'] + q, .55, 0, .4) for q in np.arange(.3, 1.9, .604)]
for i in range(6): add(sweep(620 + 90 * (i % 3), 820 + 60 * (i % 2), .09, .5, True), a + 1.2 + i * .19, .28, .5 * (-1) ** i, .5)
# truth: the swamp opens its eyes
a = T0['truth']; e = T1['truth']; o = at['c9'] + TM.LEN['c9'] - .15; add(gong(24, 1.2, 3.), a, .7, 0, .9)
for i in range(62): add(clack(1700 + 25 * i, .5), o + .9 * (i / 62) ** .8, .2, rnd.uniform(-.8, .8), 1.)
add(cluster(e - o, 62, 1., .15) * (tt(e - o) / (e - o)), o, .8, 0, .8); add(gong(22, 1.3, 3.), o + .1, .9, 0, .8)
# end: three knocks under the hull, a flickering lamp, silence, teeth
a = T0['end']
for q, v in ((a + .12, 1.), (a + .5, .8), (Z0 + .2, 1.5)): add(thud(1.1 * v), q, 1.1, 0, .8); add(creak(.32 if q < Z0 else .7, 60, 110), q + .05, .5 * v, .2, .7); add(splash(.4 * v), q + .08, .4, -.3, .5)
add(heart(1.2), Z0 + .1, 1.2); 
MU_END = int((E + .03) * SR); FD = int(.05 * SR); L[MU_END:] = 0; R[MU_END:] = 0; FX[MU_END:] = 0; L[MU_END - FD:MU_END] *= np.linspace(1, 0, FD); R[MU_END - FD:MU_END] *= np.linspace(1, 0, FD)
add(sweep(300, 900, .07), E + .22, .22, -.1, .2)
SL, SR_ = np.zeros_like(L), np.zeros_like(R); s = sting(.9)
for x, q, v in ((growl(.7, 1.6, 55), .02, 1.), (splash(2., .9), 0, 1.), (np.pad(slam(1.5), 0), .44, 1.2), (clack(900, 5.), .43, 1.)): i = int(q * SR); n = min(len(x), len(s) - i); s[i:i + n] += x[:n] * v
i = int(J * SR); s = s[:len(SL) - i]; SL[i:i + len(s)] = s; SR_[i:i + len(s)] = np.roll(s, 60)
# master
ir = lambda: lp(rnd.normal(0, 1, int(SR * 2.6)) * np.exp(-tt(2.6) / .6), 3800)
def conv(x, h): n = len(x) + len(h); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
hl, hr = ir(), ir(); wL, wR = conv(FX, hl) * .02, conv(FX, hr) * .02; cut = np.ones(len(L)); cut[MU_END:MU_END + int(.25 * SR)] = np.linspace(1, .05, int(.25 * SR)); cut[MU_END + int(.25 * SR):] = .05; L += wL * cut; R += wR * cut; vo = np.zeros(len(L))
for k, t in TM.AT.items(): w = wave.open(f'voice/{k}.wav'); v = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; n = int(len(v) * SR / 24000); v = np.interp(np.arange(n) * 24000 / SR, np.arange(len(v)), v); v = lp(v, 10000) + .3 * bp(v, 70, 220) + .25 * bp(v, 2500, 6000); v *= .17 / np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)); i = int(t * SR); vo[i:i + n] += v
act = np.convolve(np.abs(vo[::441]), np.ones(35) / 35, 'same'); act = np.clip(act / .03, 0, 1); act = np.convolve(act, np.hanning(31) / np.hanning(31).sum(), 'same'); duck = np.interp(np.arange(len(L)), np.arange(len(act)) * 441, 1 - .84 * act); P = np.sqrt(np.convolve((L ** 2 + R ** 2)[::441], np.ones(41) / 41, 'same')) + 1e-6; ref = np.percentile(P[:N // 441], 90); g = np.interp(np.arange(len(L)), np.arange(len(P)) * 441, np.clip((P / ref) ** -.45, .5, 3.2)); g[MU_END:] = 1; L *= g; R *= g; [duck.__setitem__(slice(int((TM.AT[k] - .1) * SR), int((TM.AT[k] + TM.LEN[k]) * SR)), duck[int((TM.AT[k] - .1) * SR):int((TM.AT[k] + TM.LEN[k]) * SR)] * .5) for k in ('c5', 'c10')]; nm = np.percentile(np.abs(np.stack([L[:N], R[:N]])), 99.6); L = L / nm * .6 * duck; R = R / nm * .6 * duck
for k, t in TM.AT.items(): a, b = int(t * SR), int((t + TM.LEN[k]) * SR); print(k, round(20 * np.log10(np.sqrt(np.mean((vo[a:b] * 1.35) ** 2)) / np.sqrt(np.mean((L[a:b] ** 2 + R[a:b] ** 2) / 2))), 1), end='  ')
L += vo * 1.35 + conv(vo, hl) * .0035; R += vo * 1.35 + conv(vo, hr) * .0035; k = .95 / np.abs(SL).max(); L += SL * k; R += SR_ * k; M = np.stack([L[:N], R[:N]], 1); M = np.tanh(M * 1.05) * .86; M[:100] *= np.linspace(0, 1, 100)[:, None]; e = int(.12 * SR); M[-e:] *= np.linspace(1, 0, e)[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M * 32767).astype('<i2').tobytes())
