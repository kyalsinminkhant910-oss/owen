"""Bagan in bricks. usage: film.py <first frame> <last frame> <out dir> [percent] [samples] [step]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import timing as TM
RED = [('#a4502f', 4), ('#b55c36', 3), ('#8f4429', 2), ('#c0703f', 1.2), ('#7a3a26', .8)]; OLD = [('#6d3a26', 3), ('#7d4a30', 3), ('#5b3022', 2), ('#8a5a3a', 1)]; SAND = [('#c99a5e', 3), ('#d3a76c', 2), ('#bb8a50', 1.5)]
at = lambda k, sc: TM.AT[k] - TM.SC[[x[0] for x in TM.SC].index(sc)][1]
bl = lambda t, s=0: max(clamp(1 - abs(((t * .9 + s) % 2.9) - 1.4) / .075), clamp(1 - abs(((t * .9 + s) % 7.3) - 3.2) / .075))
idle = lambda t, s=0: dict(bob=.02 * math.sin(t * 2.3 + s), roll=.03 * wob(t, s, .5), head=(.05 * wob(t, s + 1, .7), .06 * wob(t, s + 2, .6), .12 * wob(t, s + 3, .5)), blink=bl(t, s), tail=.12 * wob(t, s + 4, 1.2))
def mrg(*d):
    o = {}
    for x in d:
        for k, v in x.items():
            if k in o and k not in ('blink', 'feet', 'look', 'armL', 'armR'): v = tuple(a + b for a, b in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v
            o[k] = v
    return o
tk = lambda k, t: dict(talk=env(k, t), head=(-.07 * env(k, t), 0, 0), brow=.25 * env(k, t))
# ---------- sets ----------
def hall(depth=40):
    Z, W = 13, 14; v = np.zeros((Z, depth, W), bool); v[:, :, :3] = v[:, :, -3:] = True
    for z in range(8, Z):  # corbelled vault closing step by step
        k = 3 + min(4, z - 7); v[z, :, :k] = True; v[z, :, -k:] = True
    for y in range(4, depth, 8):  # niches
        v[2:6, y:y + 3, 2] = False; v[2:6, y:y + 3, -3] = False
    built('walls', masonry(v, OLD, 2, stud=False), loc=(0, -depth / 2, 0)); f = np.ones((1, depth, 8), bool); built('floor', masonry(f, [('#5a4a3c', 2), ('#66533f', 1), ('#4d3f34', 1)], 3, nstud=12), loc=(0, -depth / 2, -BH))
    e = np.ones((Z, 1, 8), bool); arch = lambda x, z: z < 8 and abs(x - 4) < 3 and (z < 6 or abs(x - 4) < 3 - (z - 5) * .9); L1, L2 = [lin(c) for c in ('#d8a468', '#cb9150', '#e2b47c')], [lin(c) for c in ('#5b3022', '#6d3a26', '#64351f')]
    e[2, 0, 5] = False; built('seal', masonry(e, OLD, 4, stud=False, colf=lambda x, y, z, r: (L1 if arch(x, z) else L2)[r.integers(3)], long=2), loc=(0, .5, 0))
    P, D = boxes([(1.02, .02, 2 * BH + .02)], [(.96, 1.2, BH - .04)]); s = new('slide', quads('slide', P, D, plastic(), np.repeat([L1[0]], len(D), 0))); new('void', rbox(1.2, .1, 1.4, .02, mat=plastic('void', (.002, .002, .003), .9)), loc=(1.5, 1.3, 2.3)); T = []
    for i, y in enumerate((-9, -17, -25, -33)):
        for sd in (-1, 1): h = new('torch', None, None, (sd * 3.75, y, 6.2)); new('th', tube([(sd * .3, 0, -.7), (-sd * .1, 0, .3)], [.09, .15], plastic('wood', lin('#4a2d1a'), .6)), h); fl = new('fl', mesh('f', *lathe([(.02, 0), (.2, .16), (.17, .36), (.02, .75)], 14), plastic('flameT', (1., .36, .05), .5, emit=18., fog=False), smooth=True), h, (-sd * .12, 0, .3)); l = lamp('POINT', (sd * 3.2, y, 7.1), (0, 0, 0), 160, (1, .42, .14), .25); fl.visible_shadow = False; T.append((l, fl, i * 2 + sd))
    sky((.004, .005, .01), (.004, .005, .01), 1.)
    def tick(t):
        for l, f, s in T: q = 1 + .22 * wob(t, s, 5) + .14 * wob(t, s + 9, 11); l.data.energy = 170 * q; f.scale = (1 + .1 * wob(t, s + 3, 6), 1, q)
    return tick, s
def temple(kind, seed=0, col=None):
    r = np.random.default_rng(seed); col = col or RED; A = []
    if kind == 'gu':  # square temple with terraces and a corncob spire
        n = 13; Z = 15; v = np.zeros((Z, n, n), bool); c = n // 2; X = np.abs(np.arange(n) - c); mx = np.maximum(X[:, None], X[None])
        for z in range(Z): h = [5, 5, 5, 5, 4, 4, 3, 3, 2, 1, 1, 1, 0, 0, 0][z]; v[z] = mx <= h
        v[:3, 0:2, c - 1:c + 2] = True; v[0:2, 0:2, c] = False; v[4, :, :] |= (X[:, None] == 5) & (X[None] == 5); v[6, :, :] |= (X[:, None] == 4) & (X[None] == 4); top = 15
    else: v = np.zeros((4, 13, 13), bool); X = np.abs(np.arange(13) - 6); mx = np.maximum(X[:, None], X[None]); top = 4; [v.__setitem__(z, mx <= 6 - z) for z in range(4)]
    V, F, C = masonry(v, col, seed, nstud=8); parts = [(V, F, C)]; o = quads(kind, V, F, plastic(), C); extra = None
    if kind == 'zedi': extra = mesh('bell', *lathe([(3.1, 4.8), (3.2, 5.3), (2.9, 5.7), (2.7, 6.6), (2.4, 7.6), (1.7, 8.5), (1.25, 9.), (1.3, 9.3), (.95, 9.5), (1.0, 9.8), (.7, 10.1), (.74, 10.4), (.45, 11), (.3, 12), (.36, 12.2), (.05, 13.6)], 28), plastic('bellgold', lin('#e2a63a'), .25, metal=.8) if seed % 2 else plastic('bellw', lin('#eadfca'), .35), smooth=.6)
    else: extra = mesh('hti', *lathe([(.62, 18), (.7, 18.3), (.4, 18.8), (.45, 19.1), (.2, 19.8), (.04, 21.4)], 18), plastic('bellgold', lin('#e2a63a'), .25, metal=.8), smooth=.6)
    return o, extra
def dhamma(layers=True, cut=None, seed=5):
    n = 45; c = n // 2; Z = 20; v = np.zeros((Z, n, n), bool); X = np.abs(np.arange(n) - c); mx = np.maximum(X[:, None], X[None]); mn = np.minimum(X[:, None], X[None]); r = np.random.default_rng(seed)
    for z in range(Z):
        h = [16, 16, 16, 16, 16, 16, 16, 15, 13, 13, 11, 11, 9, 9, 7, 7, 5, 5, 4, 3][z]; v[z] = mx <= h
        if z < 8: v[z] |= (mx <= 21) & (mn <= 4 - (z == 7))
        if z in (7, 9, 11, 13): v[z] |= (mx == h + 1) & (mn % 3 == 0) & (mx <= 16)
    for z in range(5): w = 1 if z < 4 else 0; v[z, :5, c - w:c + w + 1] = False; v[z, -5:, c - w:c + w + 1] = False; v[z, c - w:c + w + 1, :5] = False; v[z, c - w:c + w + 1, -5:] = False
    for z in range(1, 5):  # blind windows
        for q in (8, 12): v[z, c - 16, [c - q, c + q]] = False
    v[17] &= r.random((n, n)) < .9; v[18] &= r.random((n, n)) < .6; v[19] &= r.random((n, n)) < .3
    if cut: v[cut:] = False; v[cut - 1] &= r.random((n, n)) < .55; v[cut - 2] &= r.random((n, n)) < .85
    return [built(f'L{z}', masonry(v, RED, seed + z, only=[z], nstud=8)) for z in range(cut or Z)]
def tree(seed): # palms and leafy brick trees
    r = np.random.default_rng(seed); g = [lin(c) for c in ('#4f7a35', '#5f8c3c', '#41682f', '#76993f')]; v = np.zeros((4, 7, 7), bool); X = np.arange(7) - 3
    for z in range(4): R = [2.3, 3.2, 2.7, 1.5][z]; v[z] = X[:, None] ** 2 + X[None] ** 2 <= R * R
    V, F, C = masonry(v, [('#4f7a35', 1), ('#5f8c3c', 1), ('#41682f', 1), ('#76993f', .5)], seed, nstud=8); V = V + [0, 0, 2.6]; B, G = boxes([(-.5, -.5, 0)], [(1, 1, 2.7)]); return quads('tree', np.concatenate([V, B]), np.concatenate([F, G + len(V)]), plastic(), np.concatenate([C, np.repeat([lin('#5e3d25')], len(G), 0)]))
def ground(size=160, cols=(('#a98a4e', 3), ('#93904a', 2), ('#7d8a42', 2), ('#b4965a', 2)), near=48):
    r = np.random.default_rng(1); P, D, C = [], [], []; cc = np.array([lin(c) for c, w in cols]); q = 8
    for i in range(-size // q, size // q):
        for j in range(-size // q, size // q): k = noise.noise(Vector((i * .13, j * .13, 3))) * 2.4 + 1.6 + r.normal(0, .4); P.append((i * q, j * q, -.4)); D.append((q - .03, q - .03, .4)); C.append(cc[int(clamp(k, 0, len(cc) - 1))] * r.uniform(.92, 1.06))
    V, F = boxes(P, D, .03); new('ground', quads('ground', V, F, plastic(), np.repeat(np.array(C), len(F) // len(P), 0))); g = np.stack(np.meshgrid(np.arange(-near, near) + .5, np.arange(-near, near) + .5), -1).reshape(-1, 2); ci = {(int(p[0] // q), int(p[1] // q)): c for p, c in zip(P, C)}; V, F, k = studs(np.c_[g, g[:, 0] * 0 - .01], 8); new('gst', quads('gst', V, F, plastic(), np.repeat(np.array([ci[(int(x // q), int(y // q))] for x, y in g]), k, 0)))
def balloon(col, col2, s=1.):
    o = new('bal', None); a, b = lin(col), lin(col2); V, F = lathe([(.7, 0), (1.5, 1.1), (2.9, 3.0), (3.7, 5.0), (3.7, 6.6), (3.0, 8.1), (1.7, 9.0), (.4, 9.3)], 32); C = [(a if ((i % 32) // 4) % 2 else b) for i in range(len(F))]; new('env', mesh('env', V, F, plastic(), C, smooth=True), o, (0, 0, 2.2)); new('bk', rbox(1.2, 1.2, .9, .08, mat=plastic('basket', lin('#7a4d28'), .6)), o); [new('rp', tube([(x, y, .8), (x * 1.05, y * 1.05, 2.4)], .03, plastic('rope', lin('#3a2a1c'), .7), 5), o) for x in (-.5, .5) for y in (-.5, .5)]; new('fl', mesh('f', *lathe([(.02, 0), (.2, .2), (.02, .9)], 10), plastic('flameB', (1., .45, .1), .5, emit=20., fog=False)), o, (0, 0, 1.4)); o.scale = (s,) * 3; return o
# ---------- scenes: each returns update(t) with t in seconds from the scene start ----------
def sc_hall():
    tick, sl = hall(); f = Fig(); la, ll, fl = lantern(f.arm[1][2], (0, 0, -.31)); c = Cam(33, 1.6); D = TM.SC[0][2]; hit = 2.35; y1 = -1.02
    lamp('AREA', (0, -26, 9), (0, 0, 3), 700, (.32, .5, 1), 5)
    def up(t):
        tick(t + 5); u = clamp(t / hit); y = lerp(-13.2, y1, u * .97 + .03 * u * u); w = f.walk(t * 8.2, 1 - ss(t, hit - .05, hit + .1)); b = t - hit; sq = .22 * math.exp(-b * 7) * math.cos(b * 22) if b > 0 else 0; rec = back((b - .1) / .45) if b > .1 else 0
        f.pose(**mrg(w, dict(loc=(.0, y - .75 * rec, 0), rz=pi, squash=sq, lean=.1 - (.32 * rec * math.exp(-max(0, b - .3) * 2.) if b > 0 else 0), head=(.05 + .1 * wob(t, 1), .05 * math.sin(t * 8.2), .2 * wob(t, 3, .9)), armR=(1.55 + .12 * math.sin(t * 8.2 - .8), .15, .55), armL=(.35 * math.sin(t * 8.2) if b < 0 else lerp(.2, 2.2, rec), .2 + .5 * rec, .4 + .6 * rec), tail=.5 * sq * 4)))
        la.rotation_euler = (-.55 + .25 * math.sin(t * 8.2 - 1.4) + (.7 * math.exp(-b * 2.5) * math.sin(b * 9) if b > 0 else 0), .1 * math.sin(t * 8.2), 0); ll.data.energy = 900 * (1 + .1 * wob(t, 2, 7)); fl.scale = (1, 1, 1 + .15 * wob(t, 6, 8)); sh = math.exp(-b * 8) * .12 if b > 0 else 0
        c.at((.9 - .5 * ss(t, 0, 3), y - lerp(10.5, 8.2, ss(t, 0, 2.6)) + sh * math.sin(b * 60), 4.9 + .5 * ss(t, 0, 3) + sh * math.cos(b * 70)), (0, y + 2.2, 4.5), focus=(0, y, 4))
    return up
def sc_ask():
    tick, sl = hall(); f = Fig(); la, ll, fl = lantern(f.arm[0][2], (0, 0, -.31)); c = Cam(52, 1.2); a = at('b2', 'ask')
    def up(t):
        tick(t + 9); tu = ss(t, -.25, .3); tl = t - a; q = ss(t, a + .35, a + .75)
        f.pose(**mrg(idle(t, 2), tk('b2', tl), dict(loc=(0, -6.2, 0), rz=pi * (1 - 0) + lerp(1.1, -.12, back(tu, 1.2)), head=(.02, .16 * q, lerp(-.5, .1, tu)), brow=1.0 * q, armL=(1.75, .42, 1.05 + .05 * math.sin(t * 2)), armR=(lerp(.3, 1.2, q), .45 * q + .15, lerp(.3, 1.5, q)), look=(0, 0), lean=.12 * q, smile=0 if t < a + TM.LEN['b2'] else 1)))
        la.rotation_euler = (-.7 + .2 * math.exp(-t * 1.5) * math.sin(t * 7), .1 * math.sin(t * 2), 0); ll.data.energy = 190 * (1 + .1 * wob(t, 2, 7)); c.at((-.15 + .25 * t / 2, -.65 - .55 * ss(t, 0, 2.2), 4.75), (.05, -6.2, 4.45), focus=(0, -5.6, 4.5))
    lamp('AREA', (-3, -2.5, 6.5), (0, -6, 4.4), 120, (1, .66, .38), 1.5); lamp('AREA', (1.5, -9.5, 7.5), (0, -6, 4.6), 200, (.45, .62, 1), 1.2); return up
def dawn(fogc='#f0b98a', a=45, b=210): FOG.update(c=lin(fogc), a=a, b=b, top=60)
def plain_field(seed=4, nT=150, clear=lambda x, y: False):
    M = [temple('gu', 1), temple('gu', 2, OLD), temple('zedi', 3), temple('zedi', 4, SAND), temple('gu', 5, SAND)]; T = [tree(i) for i in range(3)]; r = np.random.default_rng(seed); out, P = [], []
    for _ in range(6000):
        if len(out) >= nT: break
        x, y = r.uniform(-105, 105), r.uniform(-30, 185); s = r.choice([.55, .75, 1., 1.35], p=[.35, .35, .2, .1]) * (1 + max(0, y) / 400)
        if clear(x, y) or any((x - a) ** 2 + (y - b) ** 2 < (9.5 * (s + q)) ** 2 * .72 for a, b, q in P): continue
        P.append((x, y, s)); m = M[r.integers(5)]; o = new('T', m[0], None, (x, y, 0), (0, 0, r.integers(4) * pi / 2), s); new('Tx', m[1], o); out.append((o, x, y, s))
    tr = []
    for _ in range(5000):
        if len(tr) >= 330: break
        x, y = r.uniform(-90, 90), r.uniform(-34, 150)
        if clear(x, y) or any((x - a) ** 2 + (y - b) ** 2 < (7.6 * q + 1.5) ** 2 for a, b, q in P): continue
        tr.append(new('tr', T[r.integers(3)], None, (x, y, 0), (0, 0, r.uniform(0, 6)), r.uniform(.55, 1.05)))
    return out, tr
BALL = [('#d8452e', '#f2c14a'), ('#c23a4b', '#efe3cf'), ('#e58a2b', '#7a2230'), ('#2f8f83', '#f0d9a2'), ('#d8452e', '#efe3cf')]
def sc_plain():
    dawn(); T, tr = plain_field(clear=lambda x, y: abs(x + y * .1 - 2) < 6 and y < 60); ground(200, near=44); sky(lin('#6f8fc4'), lin('#ffc98f'), .75, low=lin('#f4b48c')); s = lamp('SUN', (60, 90, 34), (0, 0, 0), 4.2, (1, .66, .38), .02); new('sun', mesh('s', *lathe([(.1, 0), (9, 0.01)], 48), plastic('sun', (1, .72, .38), .5, emit=6., fog=False)), None, (40, 330, 46), (pi / 2, 0, 0)); B = [balloon(*BALL[i % 5], q) for i, q in enumerate([1.5, 1.2, 1.7, 1.3, 1.6, 1.2])]; pos = [(-13, 12, 17), (15, 38, 24), (-34, 70, 34), (33, 85, 27), (3, 105, 40), (-12, 140, 33)]; c = Cam(30); D = TM.SC[2][2] - TM.SC[2][1]
    def up(t):
        for o, x, y, s in T: k = t - .05 - (y + 30) / 105 - (abs(x) / 400); h = 23 * s; q = back(k / .55, 1.4) if k > 0 else 0; o.location.z = -h * (1 - q); o.scale = (s, s, s * (1 + .12 * math.sin(clamp(k / .8) * pi * 2) * (1 - clamp(k / .8))))
        for i, o in enumerate(B): x, y, z = pos[i]; o.location = (x + 1.2 * t * (.5 + .1 * i), y, z + 1.1 * t + .3 * math.sin(t + i)); o.rotation_euler = (.03 * math.sin(t * 1.1 + i), .04 * math.sin(t * .9 + i * 2), .1 * t + i)
        u = t / D; e = u * .82 + .18 * ss(u, 0, 1); c.at((-3 + 7 * e, -52 + 40 * e, 24 - 5 * e), (4 * e, 40 + 30 * e, 9 + 2.5 * e), roll=.05 * math.sin(u * pi))
    return up
def sc_build():
    dawn('#f3c497', 60, 260); T, tr = plain_field(9, 60, lambda x, y: (abs(x) < 40 and -40 < y < 40)); ground(200, near=46); sky(lin('#5f8fd0'), lin('#ffdcae'), .85, low=lin('#f8cfa0')); lamp('SUN', (-50, -60, 48), (0, 0, 0), 4.6, (1, .80, .56), .02); LY = dhamma(); f = Fig(loc=(-6, -41, 0), scale=.95); c = Cam(27); D = TM.SC[3][2] - TM.SC[3][1]; r = np.random.default_rng(3); jt = [(r.uniform(-.03, .03), r.uniform(-.02, .02)) for _ in LY]; land = [.05 + 1.9 * (i / len(LY)) ** .85 for i in range(len(LY))]
    def up(t):
        for i, o in enumerate(LY): k = t - land[i] + .38; o.location = (0, 0, drop(k, 46) if k > 0 else 60); o.hide_render = k <= 0; o.rotation_euler = (0, 0, jt[i][0] * 3 * (1 - clamp(k / .38)))
        sh = sum(math.exp(-(t - x) * 14) * .16 for x in land if t > x); a = ss(t, 1.7, 2.5); hop = abs(math.sin(clamp((t - 2.05) / .9) * 2 * pi)) * 1.1
        f.pose(**mrg(idle(t, 5), dict(rz=pi - .35 + .1 * wob(t, 3) + ss(t, 2.15, 2.6) * (pi + .55), hop=hop, head=(-.38 * (1 - ss(t, 2.1, 2.5)), 0, 0), armL=(lerp(.3, 2.7, a), .45, .5), armR=(lerp(.2, 2.8, a), .5, .4), talk=.9 * a, brow=a, squash=.12 * math.sin(hop * 3) * a)))
        u = t / D; c.at((-15 + 13 * ss(u, 0, 1), -62 + 3 * u, 5.5 + 1.5 * u + sh * math.sin(t * 90)), (-1.5, 0, 14.5 + sh * math.cos(t * 80)), roll=.02)
    return up
def sc_throne():
    v = np.zeros((16, 3, 26), bool); v[:, 1:] = True
    for x in (3, 9, 16, 22): v[:, 0, x:x + 2] = True
    built('w', masonry(v, [('#4a1f2a', 3), ('#5a2630', 2), ('#3a1822', 2)], 1, stud=False), loc=(0, 8, 0)); built('f', masonry(np.ones((1, 34, 30), bool), [('#2a1a20', 3), ('#35212a', 2)], 2, nstud=12), loc=(0, -6, -BH)); d = np.zeros((3, 9, 15), bool); d[0] = True; d[1, 2:, 2:-2] = True; d[2, 4:, 4:-4] = True; built('dais', masonry(d, [('#8d1f2c', 2), ('#a0283a', 1)], 3), loc=(0, 3, 0)); g = plastic('gold', lin('#e8a92c'), .22, metal=.85); rr = plastic('velvet', lin('#8d1426'), .6)
    th = new('throne', None, None, (0, 4.2, 3 * BH)); new('t', rbox(4.4, 2.4, 1.3, .15, mat=g), th); new('t', rbox(3.6, 2, .3, .1, mat=rr), th, (0, -.1, 1.3)); new('t', rbox(4.4, .6, 6.4, .2, 3.2, mat=g), th, (0, 1.1, 1)); new('t', rbox(3.2, .2, 4.4, .1, 2.6, mat=rr), th, (0, .75, 2)); [new('t', rbox(.7, 2.2, 1.7, .12, mat=g), th, (x, 0, 1.2)) for x in (-1.95, 1.95)]
    for x, z, s in [(-1.4, 7.2, .9), (0, 7.3, 1.5), (1.4, 7.2, .9)]: new('fl', mesh('f', *lathe([(.4 * s, 0), (.55 * s, .4 * s), (.2 * s, 1. * s), (.03, 1.7 * s)], 16), g, smooth=.6), th, (x, 1.1, z))
    sky((.01, .008, .02), (.02, .012, .03), 1.); key_ = lamp('SPOT', (3, -7, 17), (0, 1.5, 4), 42000, (1, .74, .5), .8); key_.data.spot_size = .8; key_.data.spot_blend = .7; rim = lamp('AREA', (-9, 5.5, 11), (0, 0, 4), 900, (.9, .12, .12), 3); lamp('AREA', (8, -9, 6), (0, 0, 3), 700, (.45, .5, 1), 4); fl = lamp('AREA', (-4, -12, 14), (0, 0, 4), 0, (.75, .82, 1), 5); k = Fig(hat='crown', shirt='#8e1f2a', skirt=('#5b1230', '#e0a93a'), beard='#1a1210', robe='#a31c2c', brow=0); cr = new('loose', None); crown(cr, plastic('gold', lin('#e8a92c'), .2, metal=.85)); c = Cam(40, 2.2); t1, t2 = 1.55, 2.35
    def up(t):
        # the old king's crown drops and wobbles to rest
        z = .1 + drop(t - .02, 9, .5) * 1.; w = clamp((t - .5) / .9); wb = (1 - w) ** 2 * .6 if t > .5 else .25; wk = ss(t, .75, 1.55); up_ = ss(t, t1 + .15, t2); y0 = -3.4; bend = ss(t, t1 - .2, t1 + .1) * (1 - ss(t, t1 + .15, t2)); ang = ss(t, t2 + .05, t2 + .4)
        ph = t * 8.5; pos = (lerp(5.2, 0, wk), lerp(-1.4, y0 + 1.75, wk), 0); fwd = lerp(-1.1, 0, ss(t, 1.25, 1.65)); W = k.walk(ph, clamp(min(wk, 1 - wk) * 8)); hold = ss(t, t1, t1 + .15) * (1 - ss(t, t2 + .05, t2 + .5)); hi = 2.5 * up_
        k.pose(**mrg(W, dict(loc=pos, rz=fwd, lean=.75 * bend + .1 * ang, head=(.25 * bend + .1 * ang, 0, .03 * wob(t, 2)), armL=(lerp(.1, .75 + hi, hold), .02 + .12 * hold, .35 + .1 * hold), armR=(lerp(.1, .75 + hi, hold), .02 + .12 * hold, .35 + .1 * hold), angry=.35 + .75 * ang, smile=0 if t < t2 + .6 else 1, cape=.25 * abs(W['bob']) + .15 * bend, blink=ss(t, t2 - .35, t2 - .1) * (1 - ss(t, t2 + .1, t2 + .3)))))
        k.crown.hide_render = t < t2; [setattr(o, 'hide_render', t < t2) for o in k.crown.children]; [setattr(o, 'hide_render', t >= t2) for o in cr.children]
        if t < t1: cr.location = (0, y0, z + .02); cr.rotation_euler = (wb * math.sin(t * 17), wb * math.cos(t * 17), 2.2 * w)
        else: h = ss(t, t1, t2); cr.location = (0, lerp(y0, y0 + 1.75 - .1, ss(h, .3, 1)), lerp(.12, 5.62, h) + .5 * math.sin(h * pi) * .6); cr.rotation_euler = (0, 0, 2.2)
        q = t - t2 - .12; fl.data.energy = (5200 * (math.exp(-q * 9) + .7 * math.exp(-(q - .22) * 12) * (q > .22))) if q > 0 else 0; rim.data.energy = 1800 + 2600 * ang; u = ss(t, 0, 3.9); lk = lerp(1.7, 4.9, ss(t, .9, 2.4)); c.at((-1.2 + 1.2 * u, lerp(-12.5, -11.2, u) + 1.6 * ss(t, 2.4, 4.1), lerp(1.3, 3.2, ss(t, .6, 2.4))), (0, -1.6, lk), focus=(0, lerp(y0, y0 + 1.2, wk), 2))
    return up
def sc_work():
    dawn('#e9a86c', 55, 230); T, tr = plain_field(11, 50, lambda x, y: (abs(x) < 34 and -44 < y < 34)); ground(200, near=46); sky(lin('#7a86b8'), lin('#ffc27a'), .7, low=lin('#f0a870')); lamp('SUN', (-60, -34, 30), (0, 0, 0), 4.8, (1, .68, .40), .02); dhamma(cut=9); built('pf', masonry(np.ones((5, 6, 7), bool), SAND, 1), loc=(2.2, -29.2, 0)); wd = plastic('wood2', lin('#8a5a30'), .6); K = Fig(hat='crown', shirt='#8e1f2a', skirt=('#5b1230', '#e0a93a'), beard='#1a1210', robe='#a31c2c', loc=(2.2, -30.4, 5 * BH), rz=-.25); W = []
    for x in (-13, -7.5): [new('po', tube([(x, y, 0), (x, y, 14)], .16, wd, 8)) for y in (-24, -21.5)]; 
    for z in (5, 10): new('pl', rbox(8, 3, .25, .05, mat=wd), None, (-10.2, -22.7, z))
    cols = [('#7d8b8f', '#7a4a2c'), ('#b98a4a', '#3f5d6e'), ('#8a9a6a', '#7a2f35'), ('#a8a196', '#4d5a34'), ('#c07a4a', '#38424f')]; r = np.random.default_rng(2)
    for i, (a, b) in enumerate(cols):
        f = Fig(hat='worker', shirt=a, skirt=(b, '#c9a06a')); st = new('stack', None, f.tor, (0, -1.15, 1.0)); n = 2 + i % 3
        for j in range(n): V, F = boxes([(-1, -.5, j * 1.0)], [(1.98, 1, .97)]); S2, F2, k = studs([(-.5, 0, j + .96), (.5, 0, j + .96)], 10); new('b', quads('b', np.concatenate([V, S2]), np.concatenate([F, F2 + len(V)]), plastic(), np.repeat([lin(RED[(i + j) % 4][0])], len(F) + len(F2), 0)), st, (r.uniform(-.12, .12), 0, 0), (0, 0, r.uniform(-.12, .12)))
        W.append((f, st, i))
    c = Cam(34, 6.); D = TM.SC[5][2] - TM.SC[5][1]
    def up(t):
        for f, st, i in W: ph = t * 8.6 + i * 1.9; w = f.walk(ph); x = -17 + i * 5.4 + t * 3.1; f.pose(**mrg(w, dict(loc=(x, -36.4 + .35 * math.sin(i * 2.2), 0), rz=pi / 2 - .32, lean=-.12, armL=(1.25, -.12, .55), armR=(1.25, -.12, .55), head=(.05, .06 * math.sin(ph), -.25), look=(.6 if i != 2 else -.6, .4), brow=.6, smile=0, blink=bl(t, i)))); st.rotation_euler = (.05 * math.sin(ph * 2 - 1), .07 * math.sin(ph - 1.2), 0)
        s = max(0, math.sin(t * 5.2)); pt = .5 + .5 * math.sin(t * 5.2); K.pose(**mrg(idle(t, 7), dict(hop=.35 * s, angry=1., talk=.55 + .45 * math.sin(t * 17), smile=0, armR=(1.35 + .5 * pt, .3, .12), armL=(.35, .75, 1.5), lean=.12, head=(.1 * pt, 0, -.2 + .2 * math.sin(t * 2.6)), cape=.2 * s, squash=.08 * math.sin(t * 5.2 + pi) * (s == 0))))
        u = t / D; c.at((-5.5 + 5.5 * ss(u, 0, 1), -53 + 1.5 * u, 6.2), (-.2 + 2.0 * ss(u, 0, 1), -30, 7.4), focus=(0, -35, 4))
    return up
def needle():
    m = plastic('steel', (.80, .82, .86), .25, metal=.55); o = new('needle', None); q = np.linspace(0, 2 * pi, 15); new('n', tube([(0, 0, 0), (.6, 0, 0), (3.4, 0, 0), (3.55, 0, 0)], [.008, .055, .085, .08], m, 16), o); new('e', tube([(3.86 + .34 * math.cos(a), 0, .085 * math.sin(a)) for a in q], .035, m, 8), o); return o
def sc_needle():
    v = np.ones((9, 2, 22), bool); built('w', masonry(v, RED, 12, stud=True), loc=(0, 1, 0)); built('f', masonry(np.ones((1, 26, 40), bool), SAND, 2, nstud=12), loc=(0, -8, -BH)); sky(lin('#5d7fb8'), lin('#f7c48e'), .55); lamp('SUN', (-7, -9, 9), (0, 0, 0), 4.2, (1, .76, .5), .015); n = needle(); K = Fig(hat='crown', shirt='#8e1f2a', skirt=('#5b1230', '#e0a93a'), beard='#1a1210', robe='#a31c2c'); M = Fig(hat='worker', shirt='#7d8b8f', skirt=('#7a4a2c', '#c9a06a')); c = Cam(60, 1.1); T0 = 2.15; pop = at('b7', 'needle') + TM.LEN['b7'] - 1.15; zc = 3 * BH; r = np.random.default_rng(8); sw = [new('sw', mesh('s', *lathe([(.01, -.09), (.075, 0), (.05, .07), (.01, .17)], 10), plastic('sweat', (.45, .75, 1.), .08), smooth=True), M.head) for _ in range(3)]; base = {}; J = [M.head, M.tor, M.skirt, M.arm[0][0], M.arm[1][0], M.hat]
    for o in J: base[o.name] = o.location.copy()
    vel = [(-.9, -2.3, 6.2), (0, -.4, 1.5), (0, 0, 0), (-2.2, -1.5, 5.), (1.5, -1.9, 4.6), (.5, -.3, 7.5)]; spin = [(2, 3, 5), (.5, .2, 0), (0, 0, 0), (5, 3, 2), (-4, 5, 2), (1, 2, 3)]
    def up(t):
        two = t >= T0; tip = key(t, [(0, -1.6), (.35, -.52), (.6, -.02), (.8, -.5), (1.05, -.02), (1.25, -.45), (1.5, -.02), (2.0, -.02)]); push = sum(1 for a in (.6, 1.05, 1.5) if abs(t - a) < .12)
        if not two: n.location = (.35 + .05 * wob(t, 3, 2), tip, zc + .015); n.rotation_euler = (0, .10 * math.sin(t * 26) * push * .5, -pi / 2 - .1); n.scale = (.8, .5, .5); c.at((-1.9 + .3 * t, -5.0 + .25 * t, zc + .95), (.35, -.45, zc + .02), focus=(.35, -.35, zc))
        inn = ss(t, pop - .75, pop - .35); e = t - pop
        if two: dd = lerp(1.2, .02, ss(t, T0, T0 + .5)) - 1.5 * inn; n.location = (-.35 - .58 * dd, -.81 * dd, zc + .015); n.rotation_euler = (0, 0, -pi / 2 - .62); n.scale = (.62,) * 3; c.at((lerp(-.5, .2, ss(t, T0, 5)), -14.2 + .8 * ss(t, T0, pop), 4.6), (-.05, 0, 4.1), focus=(0, -2, 4), lens=39)
        rub = math.sin(t * 5); K.pose(**mrg(idle(t, 3), dict(loc=(-2.45, -2.6, 0) if two else (-30, 0, 0), rz=1.9 - 1.55 * ss(t, pop + .25, pop + .6), angry=.9 - .6 * (e > .2), smile=1 if e > -.3 else 0, lean=.1, armR=(1.5 + .1 * inn, -.25, .1), armL=(.3, .4, .9), head=(.05, 0, .1 + .12 * inn), look=(.3, 0)))); jit = .05 * math.sin(t * 41) * (1 - (e > 0)); f = e > 0
        M.pose(**mrg(idle(t, 9), dict(loc=(1.75 + jit, -2.7, 0) if two else (30, 0, 0), rz=-.62, brow=1. + .4 * inn, smile=0, look=(lerp(-.9, -1.1, inn), -.2), talk=.95 * ss(t, pop - .45, pop - .3) if not f else 1., armL=(1.35 + .1 * rub, -.2, 1.9), armR=(1.35 - .1 * rub, -.2, 1.9), head=(.08, 0, -.2), blink=0)))
        for i, o in enumerate(J):
            if not f: o.location = base[o.name]; continue
            vx, vy, vz = vel[i]; g = 17.; fl = {0: -1.75, 1: -1.35, 2: 0, 3: -1.8, 4: -1.8, 5: .15}[i]; zt = vz * e - g * e * e / 2; x = min(e, 1.)
            if zt < fl: zt = fl + abs(math.sin((e - .6) * 9)) * .3 * math.exp(-max(0, e - .6) * 6)
            o.location = base[o.name] + Vector((vx * x, vy * x, zt)); o.rotation_euler = tuple(s * x for s in spin[i])
        for i, s in enumerate(sw): p = (t * 1.7 + i / 3) % 1; s.location = ((-.55, .6, .2)[i], -.42, 1.05 - p * .9); s.scale = (1 - p * .5,) * 3; s.hide_render = f or not two or inn < .02
    return up
def sc_fall():
    FOG.update(c=lin('#2a3350'), a=40, b=190, top=70); T, tr = plain_field(15, 45, lambda x, y: (abs(x) < 34 and -60 < y < 34)); ground(200, cols=(('#4f5a46', 2), ('#5d6248', 2), ('#66604a', 1)), near=46); sky(lin('#141a30'), lin('#5a6890'), 1.5); L = dhamma(cut=14); mn = lamp('SUN', (40, 50, 50), (0, 0, 0), 3.4, (.55, .68, 1), .03); fl = lamp('SUN', (-40, -45, 60), (0, 0, 0), 0, (.8, .87, 1), .01); lamp('AREA', (-16, -38, 12), (0, -25, 8), 6500, (1, .5, .24), 5); K = Fig(hat='crown', shirt='#8e1f2a', skirt=('#5b1230', '#e0a93a'), beard='#1a1210', robe='#a31c2c', scale=1.25); cr = new('loose', None, scale=1.25); crown(cr, plastic('gold', lin('#e8a92c'), .2, metal=.85)); c = Cam(32, 5.); tf = at('b8', 'fall') + 1.95; zt = 8 * BH; Y0 = -18.6; r = np.random.default_rng(5); rain = [(new('r', tube([(0, 0, 0), (.05, 0, .9)], .012, plastic('rain', (.6, .7, .9), .2, emit=.35), 4)), r.uniform(-14, 14), r.uniform(-46, -26), r.uniform(0, 1)) for _ in range(150)]
    path = [(0, zt + 6.4, Y0), (.42, zt + .3, Y0 - 1.6), (.72, zt + .1, Y0 - 3.6), (1.12, .75, -27.8), (1.5, .8, -33.5), (1.95, .9, -37.6)]
    def up(t):
        q = t - tf; g = q > .06; e = lambda a, k: math.exp(-(t - a) * k) if t > a else 0; F = e(.35, 10) * .6 + e(.55, 14) * .5 + e(tf, 7) * 1.5 + e(tf + .2, 9); fl.data.energy = 7 * F; pa = ss(t, .9, 1.7) - ss(t, 1.7, 2.3) * 2
        K.pose(**mrg(idle(t, 4), dict(loc=(0, Y0, zt) if not g else (0, 0, -40), rz=.55 * pa, brow=1., smile=0, head=(0, 0, .5 * pa), look=(pa, 0), armL=(.7 + .1 * wob(t, 2, 6), .15, 1.6), armR=(.7 + .1 * wob(t, 5, 6), .15, 1.6), talk=.9 if q > -.35 else 0, lean=-.12 * (q > -.35), cape=.45 + .3 * wob(t, 8, 2.)))); 
        [setattr(o, 'hide_render', not g) for o in cr.children]
        if g:
            u = q - .06; i = max(j for j in range(len(path)) if path[j][0] <= u); a = path[i]; b = path[min(i + 1, len(path) - 1)]; k = (u - a[0]) / (b[0] - a[0]) if b is not a else 0; arc = [0, 1.0, .5, 1.4, .5, 0][i]; k2 = k * k if i in (0, 2) else k; cr.location = (.5 * u, lerp(a[2], b[2], k), lerp(a[1], b[1], k2) + arc * 4 * k * (1 - k) * .5); ro = min(u, 1.95); cr.rotation_euler = (1.5 * ss(u, 0, .3) + ro * 5.2 * 0, ro * 7 + (.12 * math.sin((u - 1.95) * 13) * math.exp(-(u - 1.95) * 3) if u > 1.95 else 0), .3)
        for o, x, y, s in rain: o.location = (x + 1.2 * ((t * 1.6 + s) % 1), y, 20 * (1 - (t * 1.6 + s) % 1))
        w = ss(q, .1, 1.2); c.at((lerp(1.5, 1.1, w), lerp(-41, -45.5, w), lerp(6., 2.2, w)), (lerp(0, .7, w), lerp(Y0, -30, w), lerp(12.6, 3.4, w)), focus=(0, lerp(Y0, -36, w), 6))
    return up
def sc_listen():
    tick, sl = hall(); f = Fig(); la, ll, fl = lantern(None); la.location = (-2.3, -3., .97); c = Cam(40, 1.5); a = at('b9', 'listen'); wh = plastic('eyeglow', (1, .85, .4), .4, emit=5., fog=False); E = [new('e', mesh('e', *lathe([(.02, 0), (.13, .0), (.1, .05), (.02, .06)], 20), wh), None, (1.5 + s * .22, .95, 2 * BH + .62), (pi / 2, 0, 0)) for s in (-1, 1)]; P = [new('p', mesh('p', *lathe([(.02, 0), (.055, 0), (.02, .02)], 14), plastic('ink', INK, .4)), o, (0, 0, .062)) for o in E]; D = TM.SC[8][2] - TM.SC[8][1]
    lamp('AREA', (-4, -9, 9), (.3, -1, 3), 420, (1, .6, .33), 2); lamp('AREA', (3, -7, 6), (.5, -1, 3.5), 150, (.4, .55, 1), 2)
    def up(t):
        tick(t + 3); ll.data.energy = 330 * (1 + .1 * wob(t, 2, 7)); o1, o2 = ss(t, 1.35, 1.95), ss(t, 3.15, 3.4); op = o1 - o2; sl.location = (1.15 * 0 + 1.25 * ss(t, 1.65, 2.05) * (1 - ss(t, 2.95, 3.15)), -1.35 * (ss(t, 1.35, 1.65) - ss(t, 3.15, 3.4)), 0); b = clamp(1 - abs(t - 2.45) / .08)
        for i, o in enumerate(E): o.scale = (1, max(.03, 1 - b), 1); o.hide_render = t < 1.6 or t > 3.3; P[i].location = (.045 * key(t, [(2., 0), (2.2, -1), (2.55, -1), (2.7, .3)]), .0, .062)
        turn = ss(t, 2.55, 2.95); knock = max(0, math.sin(t * 17)) * (.3 < t < 1.1); j = max(0, math.sin(clamp((t - 3.1) / .4) * pi)) * .5
        f.pose(**mrg(idle(t, 6), dict(loc=(-.75, -1.25, 0), rz=pi / 2 + .35 - 1.5 * turn * 1.0 + .25, roll=-.14 * (1 - turn), hop=j, head=(0, -.1 * (1 - turn), -.15 + .2 * turn), look=(lerp(.2, .0, turn), 0), brow=.4 + .8 * turn, smile=0, talk=.9 * ss(t, 3.05, 3.15), armR=(.5, .25, .8), armL=(1.6 + .3 * knock, .1, .55 + .35 * knock), blink=0 if turn > .3 else bl(t, 6))))
        u = ss(t, 0, D); c.at((2.4 - .9 * u, -9.6 + .8 * u, 4.2), (.45, -.3, 3.45), focus=(.2, -.8, 3.6))
    return up
def sc_dusk():
    dawn('#f09a62', 50, 230); T, tr = plain_field(4, 130, lambda x, y: y < 24 or abs(x) < 5 and y < 50); ground(200, near=40); sky(lin('#4c5a9c'), lin('#ff9d55'), .8, low=lin('#f07f58')); lamp('SUN', (26, 90, 22), (0, 0, 0), 4.2, (1, .55, .28), .02); new('sun', mesh('s', *lathe([(.1, 0), (17, 0.01)], 64), plastic('sun', (1, .50, .18), .5, emit=5., fog=False)), None, (20, 330, 52), (pi / 2, 0, 0)); v = np.zeros((3, 2, 30), bool); v[:2] = True; v[2, :, 0:9] = v[2, :, 21:] = True; built('par', masonry(v, RED, 3), loc=(0, -1.6, 9)); built('ter', masonry(np.ones((1, 10, 30), bool), SAND, 4), loc=(0, 3, 9 - BH)); f = Fig(loc=(0, .4, 9)); B = [balloon(*BALL[i % 5], q) for i, q in enumerate([1.5, 1.3, 1.7, 1.4])]; pos = [(-13, 46, 21), (17, 66, 31), (-24, 104, 42), (36, 120, 30)]; c = Cam(40, 2.8); a, b = at('b10', 'dusk'), at('b11', 'dusk'); D = TM.SC[9][2] - TM.SC[9][1]
    V, F = boxes([(-1, -.5, 0)], [(2, 1, 1.18)]); S2, F2, k = studs([(-.5, 0, 1.17), (.5, 0, 1.17)], 14); br = new('brick', quads('b', np.concatenate([V, S2]), np.concatenate([F, F2 + len(V)]), plastic(), np.repeat([lin('#b55c36')], len(F) + len(F2), 0)), None, scale=.5); n = needle(); n.scale = (.36,) * 3
    lamp('AREA', (-7, -9, 16), (0, 0, 12.5), 900, (1, .74, .52), 4); lamp('AREA', (5, 6, 17), (0, 0, 13), 900, (1, .5, .25), 2); from bpy import context as cx
    def up(t):
        for i, o in enumerate(B): x, y, z = pos[i]; o.location = (x + .5 * t, y, z + .8 * t + .3 * math.sin(t + i)); o.rotation_euler = (.03 * math.sin(t * 1.1 + i), .04 * math.sin(t * .9 + i * 2), .1 * t + i)
        lo = ss(t, b - .35, b + .1); en = ss(t, b + TM.LEN['b11'], b + TM.LEN['b11'] + .8); tp = sum(clamp(1 - abs(t - x) / .1) for x in (a + .45, a + .85, a + 1.25)); f.pose(**mrg(idle(t, 8), tk('b10', t - a), tk('b11', t - b), dict(rz=.12 + .35 * en, brow=.3 * (1 - lo) + .5 * lo, armL=(.62 - .2 * lo, -.05, 1.15 - .3 * lo), armR=(.62 - .2 * lo, .05, 1.15 - .3 * lo), head=(-.02 + .1 * lo * (1 - en) - .12 * en, .08 * lo, .1 * math.sin(t * .9) + .5 * en), look=(.4 * en, .2 * en), tail=.3 * wob(t, 3, 1.4))))
        cx.view_layer.update(); h = f.arm[0][2].matrix_world @ Vector((0, 0, -.3)); h2 = f.arm[1][2].matrix_world @ Vector((0, 0, -.3)); br.location = h + Vector((0, -.1, -.12)); br.rotation_euler = (.15, .1, .25); n.location = h2 + Vector((-.72 + .26 * (1 - tp), -.1, .16)); n.rotation_euler = (0, -.12, 0)
        u = ss(t, 0, D); up_ = ss(t, D - 1.5, D + .5); c.at((-1.6 + 2.0 * u, -9.4 - .6 * u, 13.4 + .4 * u + 1.2 * up_), (.15, 4, 13.3 + .2 * u + 3.2 * up_), focus=(0, 0, 13))
    return up
FN = dict(hall=sc_hall, ask=sc_ask, plain=sc_plain, build=sc_build, throne=sc_throne, work=sc_work, needle=sc_needle, fall=sc_fall, listen=sc_listen, dusk=sc_dusk)
if __name__ == '__main__':
    A = [x for x in sys.argv[1:]]; f0, f1, out = int(A[0]), int(A[1]), A[2]; pc = int(A[3]) if len(A) > 3 else 100; sp = int(A[4]) if len(A) > 4 else 8; st = int(A[5]) if len(A) > 5 else 1; os.makedirs(out, exist_ok=True)
    for name, a, b in TM.SC:
        a, b = round(a * 30), round(b * 30); todo = [f for f in range(f0, f1, st) if a <= f < b and not os.path.exists(f'{out}/{f:04d}.png')]
        if not todo: continue
        S = reset(720, 1280, sp); S.render.resolution_percentage = pc; FOG.update(c=(0, 0, 0), a=1e9, b=2e9, top=1e9); up = FN[name](); bake(up, todo[0] - a, todo[-1] - a + 1)
        for f in todo: S.frame_set(f - a); S.render.filepath = f'{out}/.{f:04d}.png'; bpy.ops.render.render(write_still=True); os.rename(f'{out}/.{f:04d}.png', f'{out}/{f:04d}.png')
