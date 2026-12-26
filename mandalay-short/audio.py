"""Original soundtrack: a small synthesised hsaing-waing (Burmese percussion ensemble) plus SFX."""
import sys, wave, json, subprocess
import numpy as np
SR = 44100; TM = json.loads(subprocess.check_output(['node', 'src/timing.js'])); AT, LEN = TM['at'], TM['len']  # the cut follows the voice
CUT = TM['CUT'][1:]; NEW = [CUT[0] + .2] + CUT[1:]; OLD = [0, 7, 14.5, 21.5, 30.5, 38, 45, 52.5, 60]
DUR = TM['DUR']; N = int(SR * DUR); BPM = 120; B = 60 / BPM; SNAP = AT['h1'] + LEN['h1'] * .8; HIT = SNAP + .5; ASK = AT['h2'] - .22
L = np.zeros(N + SR * 4); R = np.zeros_like(L); FX = np.zeros_like(L)
rnd = np.random.default_rng(7)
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
# composition: pentatonic C D E G A, 8th-note grid, 2s bars --------------
SC = [60, 62, 64, 67, 69]; deg = lambda n: SC[n % 5] + 12 * (n // 5)
ROOT = [48, 45, 41, 43]  # C Am F G
MEL = [[7,None,8,9, 10,None,9,8],[7,8,7,5, 4,None,5,None],[5,None,7,8, 9,8,7,5],[7,None,None,8, 7,5,4,2],
       [10,None,10,9, 10,12,10,9],[8,None,7,8, 9,None,7,None],[5,7,8,7, 9,8,7,5],[7,None,5,4, 5,None,None,None]]
#          start end  style
VO = {k: AT[k] for k in TM['voiced']}
SECT = [(AT[f's{i+1}b'] - .6, CUT[i+1] - .1, 'tale') for i in range(7)] + [(0, SNAP, 'party'), (SNAP, ASK, 'hush'), (ASK, CUT[0], 'tale'), (CUT[0], CUT[0] + 1, 'fall'), (CUT[8], DUR, 'tale')] + [(CUT[i], CUT[i+1], s) for i, s in enumerate(['main','royal','plucky','party','night','news','sneak','finale'])]
def style(t): return next((s for a, b, s in SECT if a <= t < b), 'finale')
for e in range(int(DUR / (B/2))):  # eighth notes, .25s
    t = e * B / 2; st = style(t); bar = int(t // 2); pos = e % 8; n = MEL[bar % 8][pos]; root = ROOT[bar % 4]; sw = 0.0
    if st == 'hush': continue
    if st == 'fall':
        if e % 2 == 0: add(harp(deg(14 - (e - CUT[0] * 4))), t, .35, .2, .5)
        add(shaker(.6), t, .3, .4); continue
    beat = pos % 2 == 0
    if st == 'tale':  # just Thiri's harp, a breath of pad, and one low gong
        third = 27 if root == 45 else 28; arp = [12, 19, 24, third, 31, third, 24, 19][pos]
        add(harp(root + arp), t, .42 if pos in (0, 3) else .3, -.25, .7)
        if n is not None and pos % 2 == 0: add(harp(deg(n) + 12), t + .012, .38, .15, .8)
        if pos == 0: add(pad([root+12, root+19, root+24], 2.6), t, .5, 0, .6); add(bass(root, 1.7), t, .3, 0, .1); add(chime(root + 24), t, .12, -.5, .8)
        continue
    if st != 'night':
        if pos % 4 == 0: add(si(), t, .34, .35, .5)
        if pos % 4 == 2: add(wa(), t, .34, .3, .2)
    if st in ('main', 'royal', 'party', 'finale'):
        add(shaker(), t, .3 if beat else .2, -.4); add(shaker(), t + B/4, .13, -.4)
        for p, f, v in [(0, 98, 1), (3, 147, .6), (4, 110, .85), (6, 165, .6), (7, 196, .5)]:
            if pos == p: add(drum(f, v), t, .55, -.15 + f/900, .15)
        if st == 'party' or (bar % 4 == 3 and pos >= 4):
            for q in range(2): add(drum([131, 165, 196, 220, 262][(e*3+q) % 5], .5, .1), t + q*B/4, .42, .4*np.sin(e), .2)
        add(bass(root if pos in (0,3,4) else root + (7 if pos == 6 else 12), .24, 1 if pos in (0,3,4,6) else 0), t, .5, 0, 0)
        if n is not None:
            nx = 1
            while pos + nx < 8 and MEL[bar % 8][pos+nx] is None: nx += 1
            if st in ('party', 'finale', 'royal'): add(hne(deg(n) + 12, nx*.25 - .02, 1, deg(n-1) + 12), t, .30 if st == 'royal' else .34, -.1, .35)
            add(pattala(deg(n) + 12), t, .42, .15, .25)
            if st != 'royal': add(pattala(deg(n) + 24), t + B/4, .13, .4, .3)
        elif st in ('main', 'party'): add(pattala(deg((e*2) % 5 + 5)), t, .16, .5, .2)
        if pos == 0: add(chime(root + 24), t, .28, -.5, .4)
        if pos == 0 and bar % 2 == 0: add(gong(root - 12 if root > 44 else root), t, .3, 0, .3)
    elif st == 'plucky':
        add(harp(deg([0,2,4,2,5,4,2,1][pos] + 5) if root != 41 else 65 + [0,4,7,4,12,7,4,2][pos]), t, .42, -.25, .35)
        if n is not None: add(pattala(deg(n) + 12), t, .4, .2, .25)
        if pos in (0, 4): add(bass(root, .45), t, .5, 0, 0)
        if pos in (3, 6): add(drum(165, .5), t, .4, .2)
        if pos == 0: add(chime(root + 24), t, .25, -.5, .4)
    elif st == 'night':
        if n is not None and bar % 2 == 0 or beat: add(chime(deg((n if n is not None else 5)) + 12), t, .27, .3*np.sin(e*1.3), .8)
        add(harp(root + [12,19,24,28 if root in (48,41,43) else 27,31,28 if root in (48,41,43) else 27,24,19][pos]), t, .34, -.3, .6)
        if pos == 0: add(pad([root+12, root+19, root+24], 2.6), t, .5, 0, .6); add(bass(root, 1.6), t, .4, 0, .1); add(gong(root), t, .14, 0, .5)
        if pos == 4 and n is not None: add(hne(deg(n), .9, .7), t, .2, .1, .8)
    elif st == 'news':
        for q in range(2): add(wa(.5), t + q*B/4, .25 if q else .4, .5, .1); add(pattala(72 if (e+q) % 4 else 79, .5), t + q*B/4, .2, -.4, .1)
        if pos in (0, 3, 6): add(chime([72, 76, 79][pos//3]), t, .4, 0, .3); add(chime([60, 64, 67][pos//3]), t, .3, 0, .3)
        if pos in (0, 3, 6): add(drum(98), t, .55); add(bass(root, .3), t, .5, 0, 0)
    elif st == 'sneak':
        sn = [0, None, 3, None, 2, None, 0, 1][pos]
        if t < CUT[6] + 3.5:
            if sn is not None: add(pattala(57 + [0, 2, 3, 7][sn], .8), t, .5, .2*(-1)**e, .35)
            if beat: add(bass(45 if pos < 4 else 40, .14), t, .55, 0, 0)
            if pos in (3, 7): add(wa(.7), t, .3, .4)
        else:
            add(harp(root + [12,19,24,28 if root != 45 else 27,31,28 if root != 45 else 27,24,19][pos]), t, .42, -.3, .5)
            if n is not None: add(chime(deg(n) + 12), t, .3, .3, .6)
            if pos == 0: add(pad([root+12, root+19, root+24], 2.4), t, .5, 0, .6); add(bass(root, 1.2), t, .45)
# sound effects ----------------------------------------------------------
def sweep(f0, f1, d, v=1, tri=False):
    t = tt(d); f = f0 * (f1/f0) ** (t/d); ph = 2*np.pi*np.cumsum(f)/SR; x = np.sin(ph) + (.25*np.sin(3*ph) if tri else 0); return x * np.minimum(t/.005,1) * np.clip((d-t)/(d*.4),0,1) * v
def boing(d=.45, f=170):
    t = tt(d); ph = 2*np.pi*np.cumsum(f*(1 + .9*t/d + .28*np.sin(2*np.pi*17*t)*np.exp(-t*6)))/SR; return (np.sin(ph) + .3*np.sin(2*ph)) * ad(t, .004, .16)
def whoosh(d, lo=300, hi=3000, v=1):
    t = tt(d); n = rnd.normal(0, 1, len(t)); a = bp(n, lo, lo*3); b = bp(n, hi/3, hi); k = np.sin(np.pi*t/d); return (a*(1-k) + b*k) * k**1.6 * v
def splash(d=1.0, v=1):
    t = tt(d); x = bp(rnd.normal(0, 1, len(t)), 500, 7000) * np.exp(-t/(d*.28)) * np.minimum(t/.006, 1)
    for _ in range(int(26*d)):
        p = rnd.uniform(0, d*.8); b = sweep(rnd.uniform(500, 1400), rnd.uniform(1500, 3000), .05); i = int(p*SR); x[i:i+len(b)] += b[:len(x)-i] * .25 * (1-p/d)
    return x * v
def remap(x):  # sounds were timed to the first cut; follow their scene, or the cut they belong to
    i = max(k for k in range(8) if OLD[k] <= x); y = NEW[i] + x - OLD[i]; return CUT[i+1] + x - OLD[i+1] if x > OLD[i+1] - 1.35 else y if y < CUT[i+1] - .8 else -1  # -1: the shorter scene has moved on
pop = lambda f=500: sweep(f, f*2.2, .07)
def babble(t0, n, base, g=.16, pan=0, rate=.085):  # gibberish character voices
    t0 = remap(t0)
    for i in range(n):
        if rnd.random() < .14: continue
        d = rate*.85; t = tt(d); f = base * 2 ** (rnd.choice([-3, 0, 2, 4, 7]) / 12) * (1 + .1*np.sin(np.pi*t/d)); ph = 2*np.pi*np.cumsum(f)/SR; fm = rnd.uniform(500, 1300)
        x = np.tanh(2.2*np.sin(ph) + .8*np.sin(2*ph)); x = bp(x, fm*.5, fm*2.4) * np.sin(np.pi*t/d)**.6; add(x, t0 + i*rate, g*2.2, pan, .1)
S = lambda x, t, g=.5, p=0, w=.25: add(x, remap(t), g, p, w)
# hook: heave, heave, snap, splat, and a sudden hush
def creak(d=.3): t = tt(d); return np.tanh(3 * np.sin(2*np.pi*np.cumsum(150 + 60*t/d + 25*np.sin(2*np.pi*31*t))/SR)) * np.sin(np.pi*t/d) * .5
for q in np.arange(.1, SNAP - .2, 2*np.pi/9): add(creak(), q, .28, -.5, .15); add(drum(92, 1), q, .5, 0, .2); add(sweep(330, 520, .24), q + .02, .16, -.6, .2)
add(sweep(1900, 300, .16), SNAP, .4); add(whoosh(.5, 500, 6000), SNAP, .7); add(sweep(400, 1700, .5, tri=True), SNAP, .14)
add(drum(62, 1.3, .32), HIT, 1.1); add(boing(.6, 150), HIT, .7); add(gong(43), HIT, .3, 0, .4); add(sweep(900, 260, .7), HIT + .2, .16)
add(gong(36), ASK, .5, 0, .7); add(whoosh(1.3, 300, 4500), CUT[0] - .65, .45); add(whoosh(1.3, 300, 4500), CUT[8] - .65, .3)
S(sweep(1500, 330, 1.85, tri=True), .05, .13); S(whoosh(1.9, 200, 1500), 0, .22)
S(drum(70, 1.2, .3), 1.95, .8); S(boing(), 1.97, .5); S(gong(43), 1.95, .4); S(whoosh(.5, 800, 5000), 2.4, .2, .4); S(pop(420), 2.5, .4, .4); S(boing(.35, 230), 3.1, .35, .4)
for i in range(4): S(pop(330 + 40*i), 3.0 + i*.29, .22, -.4)
babble(3.2, 9, 300, pan=-.5); babble(3.5, 8, 420, pan=.5); babble(4.4, 9, 170, pan=0); babble(5.2, 8, 520, pan=.3)
S(whoosh(1.5, 300, 4000), 6.3, .5); S(sweep(300, 1200, 1.0), 6.35, .08)                                     # parasol
S(gong(36, 1.2), 7.5, .5)
def trumpet():
    t = tt(.8); f = 330*(1 + .55*np.sin(np.pi*t/.8)) * (1+.03*np.sin(2*np.pi*28*t)); ph = 2*np.pi*np.cumsum(f)/SR; return np.tanh(3*np.sin(ph)+np.sin(2*ph)) * np.sin(np.pi*t/.8)**.5
S(trumpet(), 10.3, .2, .1, .4); S(boing(.5, 260), 10.68, .5, .5); babble(10.8, 6, 330, pan=.5); babble(8.3, 8, 420, pan=-.5)
S(whoosh(1.3, 400, 5000), 13.85, .5)                                                                       # clouds
for i in range(26): S(sweep(900 + i*28, 1000 + i*28, .03), 14.7 + 1.7*(1 - (1 - i/26)**.45), .13, .1)         # counter
S(chime(84), 16.4, .5); S(chime(88), 16.5, .4)
for i in range(6): S(sweep(700 + 180*(i % 2), 500 + 180*(i % 2), .22), 17.6 + i*.24, .1, .3)                  # dizzy
babble(18.2, 10, 420, pan=.5); babble(15.2, 7, 310, pan=0)
S(splash(1.7), 20.85, .6); S(whoosh(1.4, 200, 2500), 20.8, .5)                                             # water wall
stream = bp(rnd.normal(0, 1, int(SR*8.6)), 1800, 7000); e = np.linspace(0, 8.6, len(stream)); S(stream * np.clip(e/.6,0,1) * np.clip((8.6-e)/1,0,1), 21.9, .07, 0, .1)
S(splash(1.1), 23.95, .6, .5); S(splash(.9), 24.4, .35, .5); babble(24.1, 12, 380, .2, .5); S(boing(.4, 200), 24.0, .35, .5); S(splash(.8), 27.1, .5, .2); babble(27.3, 8, 440, pan=-.5); babble(28.4, 8, 520, pan=0)
for i in range(4): babble(22.3 + i*1.0, 3, 175, .13, 0, .11)
S(whoosh(1.4, 150, 1500), 29.8, .4); S(np.concatenate([sweep(400, 1600, .9)]), 30.0, .06); S(gong(36), 30.5, .4)
def firework():
    t = tt(1.3); x = bp(rnd.normal(0, 1, len(t)), 60, 900) * np.exp(-t/.16) * 1.8; c = bp(rnd.normal(0, 1, len(t)) * (rnd.random(len(t)) > .985), 2000, 9000) * np.exp(-((t-.45)/.3)**2) * 3; return x + c
for i, x in enumerate([31.4, 32.5, 33.6, 34.9, 36.0, 37.0]): S(sweep(700, 1900, .35), x - .4, .03, .3*(-1)**i, .5); S(firework(), x, .2, .5*(-1)**i, .6)
S(sweep(300, 900, .6), 32.9, .12); babble(33.3, 13, 360, .19); S(boing(.3, 300), 33.4, .25, .3); S(boing(.3, 320), 34.15, .25, .3); S(boing(.3, 300), 34.9, .25, .3); babble(34.9, 7, 430, pan=.5)
for i in range(7): S(whoosh(.13, 500, 3500), 37.45 + i*.075, .5, .5*(-1)**i)
S(drum(85, 1.1, .2), 37.98, .6); S(whoosh(.6, 300, 3000), 38.0, .35)                                       # newspaper
babble(38.8, 15, 500, .2); babble(40.5, 12, 500, .2); babble(41.8, 12, 480, .2); babble(43.2, 9, 520, .2); S(boing(.3, 260), 38.8, .3, .5); S(pop(600), 39.45, .4, -.5); S(boing(.4, 180), 41.9, .4, .4)
rs = lambda d: bp(rnd.normal(0, 1, int(SR*d)), 2500, 9000) * np.abs(np.sin(np.linspace(0, d*38, int(SR*d)))) * np.sin(np.linspace(0, np.pi, int(SR*d)))
S(rs(1.4), 44.3, .4); S(whoosh(1.3, 300, 2500), 44.35, .4); S(rs(1.2), 46.9, .3, .6)                          # leaves
for i in range(10): S(pop(240 + 40*(i % 2)), 45.4 + i*.3, .13, -.4 + i*.06)
for x in (45.9, 50.9):
    for q in (0, .28): S(sweep(420, 360, .2), x + q, .13, -.7, .6)
S(boing(.45, 220), 48.15, .5, .6); S(chime(84), 48.7, .4); S(chime(91), 48.85, .35); babble(48.7, 10, 430, pan=-.2); babble(49.8, 8, 320, pan=.3)
S(whoosh(1.2, 300, 4500), 51.9, .55)
babble(53.6, 9, 310, pan=.4); babble(54.7, 9, 430, pan=-.2); babble(56.2, 7, 520, pan=.1); babble(57.0, 9, 170, pan=-.5)
for i in range(6): S(splash(.35), 53 + i*1.05, .07, .6*(-1)**i)
S(whoosh(1.2, 400, 5000), 58.85, .45); S(gong(36), 58, .3)
# master -----------------------------------------------------------------
ir_t = tt(1.5); irL = rnd.normal(0, 1, len(ir_t)) * np.exp(-ir_t/.32); irR = rnd.normal(0, 1, len(ir_t)) * np.exp(-ir_t/.32)
def conv(x, h): n = len(x) + len(h); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(lp(h, 5000), n), n)[:len(x)]
L += conv(FX, irL) * .02; R += conv(FX, irR) * .02
# narration: warm it slightly, then dip everything else beneath it
vo = np.zeros(len(L)); 
for k, at in VO.items():
    w = wave.open(f'voice/{k}.wav'); v = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; n = int(len(v) * SR / 24000)
    v = np.interp(np.arange(n) * 24000 / SR, np.arange(len(v)), v); v = lp(v, 9500) + .25 * bp(v, 110, 320); v *= .17 / np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)); i = int(at * SR); vo[i:i+n] += v
act = np.convolve(np.abs(vo[::441]), np.ones(45) / 45, 'same'); act = np.clip(act / .03, 0, 1); act = np.convolve(act, np.hanning(41) / np.hanning(41).sum(), 'same')
duck = np.interp(np.arange(len(L)), np.arange(len(act)) * 441, 1 - .91 * act); rv = conv(vo, irL) * .012; norm = np.percentile(np.abs(np.stack([L[:N], R[:N]])), 99.7)
L = L / norm * .62 * duck; R = R / norm * .62 * duck
for k, at in VO.items():  # speech-to-background level, in dB
    a, b = int(at * SR), int((at + LEN[k]) * SR); print(k, round(20 * np.log10(np.sqrt(np.mean((vo[a:b] * 1.3) ** 2)) / np.sqrt(np.mean((L[a:b] ** 2 + R[a:b] ** 2) / 2))), 1), end='  ')
L += vo * 1.3 + rv; R += vo * 1.3 + conv(vo, irR) * .012
# wrap the tail onto the start so the short loops cleanly
for c in (L, R): c[:SR*2] += c[N:N+SR*2] * np.linspace(.6, 0, SR*2)
M = np.stack([L[:N], R[:N]], 1); M = np.tanh(M * 1.05) * .86
M[:200] *= np.linspace(0, 1, 200)[:, None]; M[-200:] *= np.linspace(1, 0, 200)[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M * 32767).astype('<i2').tobytes())
