"""Ramree Island, 1945. usage: film.py <first frame> <last frame> <out dir> [percent] [samples] [step]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import timing as TM, bmesh
LEAF = [('#1f4a2c', 3), ('#28583a', 2), ('#173a26', 3), ('#35683a', 1)]; MUD = [('#4a3a2c', 3), ('#574534', 2), ('#3c2f25', 2)]; WOOD = [('#6b4a2c', 3), ('#7a5735', 2), ('#5a3d24', 2)]
st_ = lambda sc: next(a for n, a, b in TM.SC if n == sc); dur = lambda sc: next(b - a for n, a, b in TM.SC if n == sc); at = lambda k, sc: TM.AT[k] - st_(sc)
bl = lambda t, s=0: max(clamp(1 - abs(((t * .9 + s) % 2.9) - 1.4) / .075), clamp(1 - abs(((t * .9 + s) % 7.3) - 3.2) / .075))
idle = lambda t, s=0: dict(bob=.02 * math.sin(t * 2.3 + s), roll=.03 * wob(t, s, .5), head=(.05 * wob(t, s + 1, .7), .06 * wob(t, s + 2, .6), .12 * wob(t, s + 3, .5)), blink=bl(t, s), tail=.12 * wob(t, s + 4, 1.2))
def mrg(*d):
    o = {}
    for x in d:
        for k, v in x.items():
            if k in o and k not in ('blink', 'feet', 'look', 'armL', 'armR'): v = tuple(a + b for a, b in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v
            o[k] = v
    return o
ME = dict(shirt='#efe6d2', skirt=('#1d4a52', '#d0a24a'), gcol='#4f9e7a')
def join(ms, mat, name='j'):
    b = bmesh.new(); [b.from_mesh(m) for m in ms]; me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); me.materials.append(mat); me.set_sharp_from_angle(angle=.8); return me
def soldier(i=0, **k):  # khaki field cap with neck flaps, no insignia
    c = ('#7d7347', '#857a4e', '#746a40')[i % 3]; f = Fig(hat='none', shirt=c, skirt=(c, c), skin=lin(('#d6a479', '#cf9a6c', '#dcae86')[i % 3]), brow=0, **k); fieldcap(f.hat, c); return f
def fieldcap(p, c='#7d7347'):
    m = plastic('cap' + c, lin(c), .55); hr = plastic('hair', lin('#17110f'), .34); new('hr', mesh('h', *lathe([(.655, -.14), (.68, -.08), (.68, .04)], 32), hr, smooth=.9), p); new('cp', mesh('c', *lathe([(.69, 0), (.715, .05), (.70, .32), (.62, .42), (.04, .46)], 36), m, smooth=.8), p); new('vz', rbox(1.05, .62, .10, .04, mat=plastic('visor', lin('#3f3a26'), .4)), p, (0, -.86, .02), (.22, 0, 0)); [new('fp', rbox(.36, .06, .82, .025, .30, mat=m), p, (math.sin(a) * .70, math.cos(a) * .70, -.80), (0, 0, -a)) for a in (-.62, 0, .62)]
def glow(name, c, e): return plastic(name, c, .4, emit=e, fog=False)
AMB = (1, .50, .07)
def eyes(loc, s=1., rz=0., c=AMB, e=7.):  # two lights just above the water that can blink
    r = new('eyes', None, None, loc, (0, 0, rz), s); m = mesh('e', *lathe([(.02, 0), (.15, 0), (.11, .05), (.02, .06)], 18), glow('eg%s' % e, c, e)); return r, [new('e', m, r, (x, 0, 0), (pi / 2, 0, 0)) for x in (-.42, .42)]
def moon(loc, r=9): new('moon', mesh('s', *lathe([(.1, 0), (r, .01)], 48), plastic('moon', (.80, .88, 1), .5, emit=3.2, fog=False)), None, loc, (pi / 2, 0, 0))
def water(col='#0b2328', rough=.07, bump=.5):  # glossy black water; the ripple pattern is driven by a moving empty
    E = new('wtex', None); m = plastic('water', lin(col), rough); N = m.node_tree.nodes
    for n in N:
        if n.type == 'TEX_COORD': n.object = E
        elif n.type == 'TEX_NOISE': n.inputs['Scale'].default_value = .55; n.inputs['Detail'].default_value = 3
        elif n.type == 'BUMP': n.inputs['Strength'].default_value = bump; n.inputs['Distance'].default_value = .22
    o = new('water', mesh('w', [(-300, -120, 0), (300, -120, 0), (300, 500, 0), (-300, 500, 0)], [(0, 1, 2, 3)], m)); return o, E
def flow(E, t, v=(.35, -.5, .35)): E.location = tuple(a * t for a in v)
def ring(loc=(0, 0, 0)): return new('ring', mesh('r', *lathe([(.90, -.05), (.95, .05), (1., .07), (1.05, .05), (1.10, -.05)], 48), bpy.data.materials['water'], smooth=1.), None, loc)
def rip(o, q, life=1.6, r0=.6, r1=5.): h = q < 0 or q > life; hid(o, h); u = clamp(q / life); r = lerp(r0, r1, 1 - (1 - u) ** 1.6); o.scale = (r, r, max(.01, 1.6 * (1 - u)))
class Splash:  # water thrown up as little blue bricks
    def __init__(s, loc, n=26, seed=0, p=1.):
        r = np.random.default_rng(seed); m = plastic('drop', lin('#7fb4c4'), .12); s.o = []; s.loc = loc
        for i in range(n): a = r.uniform(0, 2 * pi); v = r.uniform(1.5, 5.) * p; k = r.uniform(.12, .32); s.o.append((new('dr', rbox(k, k, k, .03, mat=m), None, loc), v * math.cos(a), v * math.sin(a), r.uniform(6, 15) * p, r.uniform(-6, 6)))
    def at(s, q):
        for o, vx, vy, vz, w in s.o: z = vz * q - 14 * q * q if q >= 0 else -1; hid(o, q < 0 or z < -.2); o.location = (s.loc[0] + vx * max(q, 0), s.loc[1] + vy * max(q, 0), s.loc[2] + z); o.rotation_euler = (w * q, w * .7 * q, 0)
_T = []
def trees(P, seed=0):  # mangroves: arching prop roots and a brick canopy; three shapes, instanced
    global _T; r = np.random.default_rng(seed); wd = plastic('bark', lin('#4a3a30'), .6); V = []
    for k in range(3):
        q = np.random.default_rng(40 + k); ms = [tube([(0, 0, 2.2), (.25 * (k - 1), .1, 5), (.5 * (k - 1), .2, 9.5)], [.42, .36, .28], wd, 9)]
        for i in range(8): a = i / 8 * 2 * pi + q.uniform(-.25, .25); R = q.uniform(1.8, 3.4); h = q.uniform(2.6, 4.6); ms.append(tube([(math.cos(a) * R * u, math.sin(a) * R * u, h * (1 - u ** 2.4) - 1.2 * u ** 3) for u in np.linspace(0, 1, 7)], [.24, .22, .2, .18, .17, .16, .15], wd, 7))
        for i in range(3): a = q.uniform(0, 6.3); ms.append(tube([(0, 0, 6), (math.cos(a) * 1.4, math.sin(a) * 1.4, 7.6), (math.cos(a) * 2.6, math.sin(a) * 2.6, 9)], [.22, .18, .12], wd, 7))
        Z, Y, X = np.mgrid[0:5, 0:11, 0:11]; vx = ((X - 5) / 5.2) ** 2 + ((Y - 5) / 5.2) ** 2 + ((Z - 1.6) / 2.7) ** 2 < 1 + .35 * (q.random((5, 11, 11)) - .7); lv = built('cn', masonry(vx, LEAF, k, nstud=7)); V.append((join(ms, wd), lv.data)); bpy.data.objects.remove(lv)
    for x, y in P: k = int(r.integers(3)); s = r.uniform(.85, 1.25); o = new('tree', V[k][0], None, (x, y, 0), (0, 0, r.uniform(0, 6)), s); new('leaf', V[k][1], o, (.5 * (k - 1), .2, 7.6))
def grove(n, seed, xr, yr, keep, dmin=5.2):
    r = np.random.default_rng(seed); P = []
    for _ in range(n * 40):
        x, y = r.uniform(*xr), r.uniform(*yr)
        if keep(x, y) and all((x - a) ** 2 + (y - b) ** 2 > dmin ** 2 for a, b in P): P.append((x, y))
        if len(P) >= n: break
    return P
def night(mx=(24, 170, 70), r=9, fog='#24405a', a=18, b=110): FOG.update(c=lin(fog), a=a, b=b, top=50)
def lights(mx=(24, 170, 70), r=9, sun=2.4, fill=700): moon(mx, r); sky(lin('#081022'), lin('#2a4a66'), .8); lamp('SUN', (mx[0] * .4, 60, 40), (0, 0, 0), sun, (.55, .72, 1), .03); return lamp('AREA', (-5, -24, 14), (0, 0, 2), fill, (.45, .62, 1), 8)
class Croc:
    """Brick crocodile, snout towards -y. Origin at the neck, about the waterline."""
    def __init__(s, loc=(0, 0, 0), rz=0., scale=1., tail=True, parent=None, glowing=5.):
        g = plastic('croc', lin('#4d5e33'), .42); d = plastic('crocd', lin('#36452a'), .45); b = plastic('crocb', lin('#a99c6a'), .5); w = plastic('tooth', lin('#efe8d0'), .3); mo = plastic('crocm', lin('#a8434a'), .5); f = (pi / 2, 0, 0); k = (-pi / 2, 0, 0); s.root = new('croc', None, parent, loc, (0, 0, rz), scale); s.neck = new('cn', None, s.root)
        s.up = new('cu', None, s.neck, (0, 0, .18)); new('u', rbox(2.1, .75, 4.1, .16, 1.15, .42, mat=g), s.up, (0, 0, .22), f); new('n', rbox(.75, .42, .34, .1, .6, .34, mat=g), s.up, (0, -3.7, .36)); [new('nh', rbox(.14, .14, .08, .03, mat=d), s.up, (x, -3.76, .66)) for x in (-.18, .18)]; new('um', rbox(1.7, .10, 3.6, .04, .85, .1, mat=mo), s.up, (0, -.1, -.13), f); [new('sn', rbox(.34, .34, .14, .05, .24, .24, mat=d), s.up, (x, y, z)) for y, z in ((-1.4, .5), (-2., .47), (-2.6, .42)) for x in (-.22, .22)]
        s.lo = new('cl', None, s.neck, (0, 0, .02)); new('l', rbox(1.95, .42, 3.95, .12, 1.0, .3, mat=g), s.lo, (0, 0, -.28), f); new('lb', rbox(1.6, .2, 3.6, .08, .8, .2, mat=b), s.lo, (0, 0, -.46), f); new('tg', rbox(1.1, .22, 2.7, .1, .6, .16, mat=mo), s.lo, (0, -.3, -.06), f)
        ct = mesh('t', *lathe([(.12, 0), (.09, .16), (.015, .4)], 8), w, smooth=1.)
        for i in range(8):
            y = -.7 - i * .44; hw = lerp(.98, .52, (-y) / 4.1)
            for x in (-1, 1): new('tu', ct, s.up, (x * hw * .92, y, -.08), (pi, 0, 0), 1 + .35 * (i % 3 == 0)); new('tl', ct, s.lo, (x * hw * .84, y - .2, -.12), scale=.9)
        ye = glow('croceye', AMB, glowing); ink = plastic('ink', INK, .4); s.lid = []
        for x in (-1, 1): e = new('ey', None, s.up, (x * .62, -.75, .62)); new('es', mesh('s', *lathe([(.38, -.2), (.42, 0), (.34, .24), (.18, .36), (.02, .4)], 20), g, smooth=1.), e); p = new('ep', None, e, (0, -.30, .10)); new('ew', mesh('w', *lathe([(.02, 0), (.22, 0), (.17, .09), (.02, .12)], 20), ye, smooth=1.), p, (0, 0, 0), f); new('es', rbox(.07, .06, .36, .02, mat=ink), p, (0, -.10, -.18)); s.lid.append(p)
        s.body = new('cb', None, s.root); s.seg = []
        if tail:
            new('b', rbox(2.2, 1.3, 1.6, .2, 2.9, 1.6, mat=g), s.body, (0, -.1, -.25), k); new('b', rbox(2.9, 1.6, 5., .25, 2.1, 1.3, mat=g), s.body, (0, 1.45, -.3), k); p = s.body; y = 6.2; W = 2.0
            for i in range(5): q = new('ts', None, p, (0, y, 0 if i else -.15)); n = W * .76; new('t', rbox(W, W * .62, 1.75, .14, n, n * .62, mat=g), q, (0, -.1, -.1), k); [new('sc', rbox(.16, .55, .5, .05, .1, .2, mat=d), q, (x, .3 + j * .75, W * .22)) for j in (0, 1) for x in ((-W * .25, W * .25) if i < 2 else (0,))]; s.seg.append(q); p = q; y = 1.6; W = n
            sc = rbox(.42, .55, .26, .06, .26, .34, mat=d); [new('sc', sc, s.body, (x, .2 + j * .72, .42 + .1 * math.sin(j / 8 * pi))) for j in range(9) for x in (-.8, -.27, .27, .8)]
            s.leg = [new('lg', rbox(.7, 1.1, .8, .2, .5, .7, mat=g), s.body, (x * 1.5, y, -1.), (0, 0, 0)) for x in (-1, 1) for y in (.9, 4.9)]
        s.pose(0)
    def pose(s, t, loc=None, rz=None, rx=0., open=0., sway=1., blink=0., neck=(0, 0, 0), f=1.):
        if loc is not None: s.root.location = loc
        if rz is not None: s.root.rotation_euler = (rx, 0, rz)
        w = t * 4.2 * f; s.neck.rotation_euler = (neck[0], neck[1], neck[2] - .10 * sway * math.sin(w)); s.up.rotation_euler = (-open * .72, 0, 0); s.lo.rotation_euler = (open * .5, 0, 0); s.body.rotation_euler = (0, 0, .07 * sway * math.sin(w - .6))
        for i, q in enumerate(s.seg): q.rotation_euler = (0, 0, sway * (.13 + .05 * i) * math.sin(w - 1.2 - i * .8))
        for p in s.lid: p.scale = (1, 1, max(.05, 1 - blink))
def lantern2(f, p=150): la, l, fl = lantern(f.arm[1][2], (0, 0, -.31)); l.data.energy = p; return la, l, fl
def boat(loc=(0, 0, 0), L=6.2):
    r = new('boat', None, None, loc); m = plastic('hull', lin('#5b3a22'), .5); m2 = plastic('hull2', lin('#8a2f22'), .45); V, F = [], []; U = np.linspace(-1, 1, 25)
    for u in U:
        a = abs(u); w = 1.95 * (1 - a ** 2.6) + .10; b = -.45 + 1.5 * a ** 3; h = 1.0 + 1.5 * a ** 2.6; V += [(x, u * L, z) for x, z in ((-w, h), (-w * .72, b + .2), (0, b), (w * .72, b + .2), (w, h), (w - .16, h), (w * .62, b + .5), (0, b + .4), (-w * .62, b + .5), (-w + .16, h))]
    F = [(i * 10 + k, i * 10 + (k + 1) % 10, i * 10 + 10 + (k + 1) % 10, i * 10 + 10 + k) for i in range(24) for k in range(10)]; new('h', mesh('h', V, F, m, smooth=.6), r)
    for x in (-1, 1): new('rl', tube([(x * (1.95 * (1 - abs(u) ** 2.6) + .10), u * L, 1.0 + 1.5 * abs(u) ** 2.6) for u in U], .13, m2, 8), r)
    [new('st', rbox(2 * (1.95 * (1 - abs(u) ** 2.6)), .8, .16, .05, mat=plastic('seat', lin('#7a5735'), .5)), r, (0, u * L, .62)) for u in (-.55, .0, .55)]; return r
def blinker(E, t, sd):  # shut to open, with an occasional blink
    k = 1 - clamp(1 - abs(((t + sd) % 2.3) - 1.1) / .08); return k
# ---------- scenes: each returns update(t) with t in seconds from the scene start ----------
def sc_boat():
    night(); w, E = water(); trees(grove(46, 3, (-34, 34), (-4, 74), lambda x, y: abs(x - 2 * math.sin(y * .1)) > 6.5 + .10 * max(0, y)), 1); fl = lights((9, 170, 62), 9, 2.4, 900); b = boat(); f = Fig(parent=b, loc=(0, -.4, -1.0), **ME); la, ll, ff = lantern2(f, 320); r = np.random.default_rng(5); c = Cam(33, 5.); D = dur('boat'); a2 = at('c2', 'boat'); S = []
    P = [(-1.5, -8.8, 1.15, .12), (3.1, -5.4, 1.1, .5), (-4.6, -2.0, 1.1, .8), (5.6, 1.5, 1.1, 1.), (-6., 5., 1.1, 1.2), (4.2, 9, 1.1, 1.35), (-3., 14, 1.2, 1.5)] + [(r.uniform(-9, 9), r.uniform(16, 44), 1.4, a2 + r.uniform(-.2, 1.6)) for _ in range(16)]
    for x, y, s, to in P: S.append((*eyes((x, y, .32), s, math.atan2(x + 1.5, -(y + 17)) * -1 + pi if 0 else 0), x, y, to, r.uniform(0, 5)))
    hd = [Croc((x, y, -.42), rz=z, tail=False, glowing=7.) for x, y, z in ((-1.5, -8.2, .1), (3.1, -4.7, -.25))]; R = [ring((x, y, 0)) for x, y in ((-1.5, -9.5), (3.1, -6.))]
    def up(t):
        flow(E, t); q = .035 * math.sin(t * 1.6); b.location = (0, 0, .05 * math.sin(t * 1.9)); b.rotation_euler = (.02 * math.sin(t * 1.3), q, .42 + .04 * math.sin(t * .5)); l = ss(t, .5, 1.2) - 2 * ss(t, 1.7, 2.4) + 1.4 * ss(t, a2 + .4, a2 + 1.2)
        f.pose(**mrg(idle(t, 2), dict(rz=-.42 - .35 * l, lean=.16, head=(.16, 0, -.35 * l), look=(-.8 * l, -.4), armR=(1.35, .35, .5), armL=(.5, .15, .7), talk=0, smile=0, brow=.9, roll=-q))); la.rotation_euler = (-.7 + .06 * math.sin(t * 1.8), .10 * math.sin(t * 1.5), 0); z = 1 + .15 * wob(t, 3, 6); ll.data.energy = 320 * z; ff.scale = (1, 1, z)
        for i, (e, bb, x, y, to, sd) in enumerate(S): o = clamp((t - to) / .12) * blinker(e, t, sd); hid(e, t < to or i < 2); [setattr(k, 'scale', (1, max(.05, o), 1)) for k in bb]
        for i, h in enumerate(hd): to = S[i][4]; e = ss(t, to - .35, to + .5); h.pose(t, (S[i][2] + .15 * math.sin(t + i), S[i][3] + .6 - .25 * t, lerp(-.95, -.40, e)), (.1, -.25)[i], sway=.6, blink=1 - clamp((t - to) / .12) * blinker(0, t, i + 1.)); rip(R[i], t - to + .2, 2.2)
        u = t / D; k = ss(t, a2 - .4, D + .6); c.at((lerp(-2.4, -.6, k), lerp(-16.8, -14.6, u), lerp(1.55, 5.4, k)), (.1, -1, lerp(4.5, 4.6, k)), focus=(0, -2 - 3 * (1 - k), 3), roll=.015 * math.sin(t))
    return up
def sc_flee():
    night(fog='#3a3440', a=14, b=90); w, E = water('#0d2024'); trees(grove(40, 8, (-30, 30), (-22, 60), lambda x, y: abs(x) > 6.8), 2); fl = lights((-20, 170, 76), 8, 1.8, 800); F = [soldier(i) for i in range(7)]; X = [(-3.4, 0), (3.2, 1.6), (.1, 3.4), (-4.2, 6.6), (4.3, 7.6), (-1.4, 9.8), (2.2, 12.2)]; gun = plastic('gun', lin('#3a2a1c'), .5); [new('gn', tube([(0, 0, -1.4), (0, 0, 2.2)], [.13, .07], gun, 8), f.arm[1][2], (0, 0, -.31), (-pi / 2, 0, .3)) for i, f in enumerate(F) if i % 2 == 0]
    fb = new('fb', mesh('f', *lathe([(.1, 0), (26, .01)], 40), plastic('fire', (1, .36, .08), .5, emit=1.6, fog=False)), None, (0, 120, -6), (pi / 2, 0, 0)); ol = lamp('AREA', (0, 34, 12), (0, 0, 3), 0, (1, .42, .14), 9); ff = lamp('AREA', (3, -14, 7), (0, 0, 2.5), 900, (.6, .74, 1), 4); ff.parent = None; c = Cam(33, 4.); D = dur('flee'); BO = [.12, 1.05, 1.9, 2.9]; SP = [Splash((x, y, 0), 20, i, 1.3) for i, (x, y) in enumerate(((6.4, -9), (-6.2, -15), (6.2, -20), (-6, -24)))]
    def up(t):
        flow(E, t); v = 4.6; fx = sum(math.exp(-(t - b) * 4.5) * (t >= b) for b in BO); ol.data.energy = 5000 + 26000 * fx; fb.scale = (1 + .25 * fx,) * 3
        for i, f in enumerate(F):
            x, y = X[i]; ph = t * 8.4 + i * 1.7; w_ = f.walk(ph, 1.1); trip = ss(t, 1.7, 2.0) * (1 - ss(t, 2.2, 2.7)) if i == 1 else 0; f.pose(**mrg(w_, dict(loc=(x + .3 * math.sin(t * 2 + i), y - v * t, -1.75 - .8 * trip + .12 * abs(math.sin(ph))), lean=.30 + .5 * trip, head=(-.12, .05 * math.sin(ph), (.8 if i % 3 == 0 else -.7) * (ss(t, .6 + .3 * i, .9 + .3 * i) - ss(t, 1.3 + .3 * i, 1.6 + .3 * i))), armL=(.9 * math.sin(ph) + .6, .5, 1.1), armR=(1.0, .75, 1.0) if i % 2 == 0 else (-.9 * math.sin(ph) + .6, .5, 1.1), talk=.55 + .4 * math.sin(t * 9 + i * 2), brow=1.1, smile=0, blink=0)))
        for i, s in enumerate(SP): s.at(t - BO[i])
        cy = -v * t - 11.5 - .8 * t / D; sh = .09 * fx; ff.location = (3.5, cy - 1.5, 7.5); c.at((.5 * math.sin(t * 1.2) + sh * math.sin(t * 83), cy, 3.3 + .1 * math.sin(t * 8.4) + sh * math.cos(t * 77)), (0, -v * t + 2, 3.5), focus=(0, -v * t, 2.5), roll=.03 * math.sin(t * 2.1))
    return up
def sc_mud():
    night(a=12, b=70); w, E = water('#1c1a14', .16, .7); trees(grove(34, 12, (-26, 26), (7, 60), lambda x, y: abs(x) > 1.5 or y > 26, 4.6), 3); fl = lights((13, 170, 74), 8, 2.4, 700); F = [soldier(i) for i in range(4)]; X = [(-.2, 0, 0), (-4.2, 3., .45), (3.9, 2.6, -.4), (.9, 7.2, .1)]; kl = lamp('AREA', (6, -9, 9), (0, 0, 2), 500, (.55, .72, 1), 3); ey, bb = eyes((-2.2, 13, .45), 1.5, e=9.); e2, b2 = eyes((3., 16, .45), 1.5, e=9.); R = [ring() for _ in range(3)]; c = Cam(38, 2.8); D = dur('mud')
    def up(t):
        flow(E, t, (.15, -.2, .2)); sk = lerp(-2.05, -3.0, ss(t, .2, D))
        for i, f in enumerate(F): x, y, r = X[i]; h = math.sin(t * (3.6 + .5 * i) + i * 2); f.pose(**mrg(idle(t, i * 5), dict(loc=(x, y, sk + .13 * h + (.35 if i else 0)), rz=r + .10 * h, lean=.22 + .10 * h, roll=.10 * math.sin(t * 2.7 + i), head=(-.25 if i == 0 else .1, .08 * h, .5 * wob(t, i, .9)), armL=(1.0 + .5 * h, .9, .7), armR=(1.0 - .5 * h, .9, .7), brow=1.1, smile=0, talk=.35 + .3 * h, blink=bl(t, i))))
        for i, r in enumerate(R): x, y, _ = X[i]; r.location = (x, y, 0); rip(r, (t + i * .5) % 1.5, 1.5, 1.2, 3.4)
        for e, b, to in ((ey, bb, D - 1.35), (e2, b2, D - .85)): hid(e, t < to); [setattr(k, 'scale', (1, max(.05, clamp((t - to) / .15)), 1)) for k in b]
        u = t / D; c.at((lerp(1.8, .5, u), lerp(-10.6, -8.8, u), lerp(4.3, 1.7, ss(u, 0, 1))), (-.1, 1, lerp(2.4, 2.35, u)), focus=(0, lerp(-.5, 12, ss(t, D - 1.25, D - .7)), 2), roll=-.03 * u)
    return up
def sc_tide():
    night(a=14, b=95); w, E = water('#0a2430', .06, .55); trees(grove(40, 21, (-34, 34), (-6, 80), lambda x, y: abs(x) > 6.2 + .12 * max(y, 0)), 4); fl = lights((0, 170, 52), 11, 2.8, 900); C = [Croc(scale=s) for s in (1.15, .95, 1., .9, 1.05)]; X = [(0, 9, 0), (-3.9, 15.5, 1.3), (3.8, 14.2, 2.1), (-1.8, 24, 3.), (3.2, 26, 4.2)]; bk = lamp('AREA', (0, 40, 14), (0, 0, 0), 5000, (.55, .75, 1), 8); fr = lamp('AREA', (3, -13, 6), (0, -3, 0), 600, (.62, .78, 1), 3); c = Cam(35, 4.); D = dur('tide'); R = [ring() for _ in range(4)]
    def up(t):
        flow(E, t, (.3, -.9, .35)); wz = lerp(-1.5, 0, ss(t, -.4, D * .8)); w.location = (0, 0, wz); k = ss(t, D - 1.25, D - .25)
        for i, q in enumerate(C): x, y, s = X[i]; v = 2.5 if i else 2.85; q.pose(t + s, (x + .5 * math.sin(t * .9 + s), y - v * t, wz - .36 + .05 * math.sin(t * 2 + s)), .12 * math.sin(t * .9 + s), open=(.62 * k if i == 0 else 0), blink=clamp(1 - abs(((t + s) % 2.6) - 1.3) / .09), neck=(-.12 * k * (i == 0), 0, 0))
        for i, r in enumerate(R): q = (t + i * .4) % 1.6; r.location = (.5 * math.sin((t - q) * .9), 9 - 2.85 * (t - q) - 4, wz); rip(r, q, 1.6, .8, 4.4)
        u = t / D; c.at((lerp(-3.2, -1.1, u), lerp(-9.5, -10.4, u), wz + lerp(3.4, 1.45, ss(u, 0, 1))), (lerp(.4, .2, u), 6 - 6 * u, wz + lerp(1.0, .9, u)), focus=(0, 6 - 2.85 * t, .5), roll=.03 * math.sin(t))
    return up
def sc_shots():
    night(a=14, b=80); w, E = water('#0a2028', .06, .5); trees(grove(36, 31, (-30, 30), (9, 70), lambda x, y: True, 5.), 5); fl = lights((-12, 170, 62), 9, .8, 420); tl = lamp('AREA', (2, -8, 12), (0, -1, 0), 0, (.6, .76, 1), 3); sun = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN'][0]; F = [soldier(i) for i in range(5)]; X = [(-3.6, 0), (3.3, .5), (.0, -1.3), (-1.9, 3.2), (2.2, 3.6)]; A = [.5, -.6, .1, 2.5, -2.4]; gun = plastic('gun', lin('#3a2a1c'), .5); [new('gn', tube([(0, 0, -1.4), (0, 0, 2.4)], [.14, .08], gun, 8), f.arm[1][2], (0, 0, -.31), (-pi / 2, 0, 0)) for f in F]; a = at('c6', 'shots'); L6 = TM.LEN['c6']; D = dur('shots')
    FL = [(a - .12, 2), (a + .16, 0), (a + .40, 1), (a + .62, 3), (a + .86, 2), (a + 1.12, 4), (a + 1.38, 1), (a + 1.6, 2)]; gl = [lamp('POINT', (X[i][0] + math.sin(A[i]) * 3.3, X[i][1] - math.cos(A[i]) * 3.3, 2.6), (0, 0, 0), 0, (1, .62, .25), .25) for i in range(5)]; mf = [new('mf', mesh('m', *lathe([(.05, 0), (.34, .35), (.12, .9), (.02, 1.6)], 9), plastic('muzzle', (1, .62, .2), .5, emit=26., fog=False), smooth=True), None, (X[i][0] + math.sin(A[i]) * 2.9, X[i][1] - math.cos(A[i]) * 2.9, 2.35), (pi / 2, 0, A[i])) for i in range(5)]
    G = {3: a + .75, 0: a + .92, 4: a + 1.22, 1: a + 1.45, 2: a + 1.68}; SP = {i: Splash((*X[i], 0), 24, i, .95) for i in G}; R = {i: ring((*X[i], 0)) for i in G}; C = [Croc(scale=1.05), Croc(scale=.95), Croc(scale=1.)]; CP = [(-9.5, -3.5, 1.0), (9, -4.5, -1.0), (1.5, -9.5, 2.7)]; cap = new('cap', None); fieldcap(cap); [o.__setattr__('hide_render', True) for o in cap.children if o.name.startswith(('hr', 'fp'))]; c = Cam(34, 4.); sil = a + 1.85
    def up(t):
        flow(E, t, (.25, -.3, .3)); fx = 0
        for i in range(5): v = max([math.exp(-(t - x) * 13) * (t >= x) for x, j in FL if j == i] + [0]); v *= t < G[i] + .05; gl[i].data.energy = 2600 * v; hid(mf[i], v < .25); mf[i].scale = (1, 1, .6 + .8 * v); fx = max(fx, v)
        for i, f in enumerate(F): x, y = X[i]; g = t - G[i]; dz = -6.5 * ss(g, 0, .42); hid(f.root, g > .45); re = max([math.exp(-(t - q) * 12) * (t >= q) for q, j in FL if j == i] + [0]); f.pose(**mrg(idle(t, i * 3), dict(loc=(x, y, -1.9 + dz), rz=A[i] + .25 * wob(t, i, 1.6), lean=.12 - .22 * re, armR=(1.5 + .2 * re, -.15, .15), armL=(1.45, -.35, .35), talk=.9 if g > -.3 else .3, brow=1., smile=0, blink=0, roll=.25 * ss(g, -.05, .3), head=(0, 0, .3 * wob(t, i + 4, 2)))))
        for i in G: SP[i].at(t - G[i]); rip(R[i], t - G[i], 2., .9, 5.5)
        for i, q in enumerate(C): x, y, r = CP[i]; k = ss(t, 0, a + 1.5); tx, ty = X[(0, 1, 2)[i]]; q.pose(t * 1.6, (lerp(x, tx, k * .8), lerp(y, ty, k * .8), -.38 - 2.2 * ss(t, a + 1.5, a + 1.9)), r, open=.55 * ss(t, a + .5, a + 1.2) * (1 - ss(t, a + 1.45, a + 1.6)), sway=1.4); hid(q.root, t > a + 1.95)
        m = ss(t, sil, sil + .8); sun.data.energy = .5 + 2.2 * m; fl.data.energy = 420 + 700 * m; tl.data.energy = 1500 * m; hid(cap, t < sil - .2); cap.location = (.3 * math.sin(t * .8), -1.3 - .3 * (t - sil), .16 + .05 * math.sin(t * 2)); cap.rotation_euler = (.08 * math.sin(t * 1.7), .08 * math.cos(t * 1.4), .4 * t)
        u = t / D; z = ss(t, sil - .1, D + .3); sh = .10 * fx; c.at((lerp(.8, 0, z) + sh * math.sin(t * 91), lerp(-14.5, -9.5, z), lerp(4.4, 3.4, z) + sh * math.cos(t * 79)), (0, lerp(1, -.6, z), lerp(3.0, 1.1, z)), focus=(0, -1.3, 1), roll=.03 * math.sin(t * 3) * (1 - z))
    return up
def sc_caps():
    night(a=30, b=130); w, E = water('#0b2834', .06, .45); fl = lights((0, 170, 60), 9, 2.4, 1500); r = np.random.default_rng(9); p = new('tmp', None); fieldcap(p); ms = [o.data for o in p.children if not o.name.startswith(('hr', 'fp'))]; tr = [tuple(o.location) + tuple(o.rotation_euler) for o in p.children if not o.name.startswith(('hr', 'fp'))]; [bpy.data.objects.remove(o) for o in list(p.children)]; C = []
    for j in range(13):
        for i in range(-4, 5): o = new('cap', None, None, (0, 0, 0), (0, 0, r.uniform(0, 6.3)), r.uniform(1.15, 1.35)); [new('k', m, o, q[:3], q[3:]) for m, q in zip(ms, tr)]; C.append((o, i * 3. + (j % 2) * 1.5 + r.uniform(-.6, .6), j * 3.1 - 2 + r.uniform(-.6, .6), r.uniform(0, 6.3), r.uniform(-.35, .35)))
    trees(grove(24, 41, (-34, 34), (42, 80), lambda x, y: True, 5.), 6); q = Croc(scale=1.35); c = Cam(35, 5.); D = dur('caps'); hero = min(C, key=lambda k: abs(k[1]) + abs(k[2] - 1)); rg = ring((hero[1], hero[2], 0)); g = D - .62; kl = lamp('AREA', (-9, -10, 14), (0, 4, 0), 1600, (.6, .75, 1), 5)
    def up(t):
        flow(E, t, (.3, -.35, .25))
        for o, x, y, s, v in C: d = -4 * ss(t, g, g + .16) if o is hero[0] else 0; o.location = (x + .25 * math.sin(t * .7 + s), y - .25 * t, .16 + .06 * math.sin(t * 1.9 + s) + d); o.rotation_euler = (-.10 + .12 * math.sin(t * 1.6 + s), .14 * math.cos(t * 1.3 + s) + .12 * math.sin(s * 3), s + v * t)
        rip(rg, t - g, 1.4, .5, 4.); q.pose(t, (lerp(-7, 6.5, t / D), lerp(17, 8, t / D), -.42), 1.05, sway=1.2); u = ss(t, 0, g); z = ss(t, g - .7, D + .2); c.at((lerp(-1.4, 0, u), lerp(-7.5, -11.5, u) + 2.2 * z, lerp(2.6, 11.5, u) - 3.8 * z), (0, lerp(4, 5.5, u) - 3.4 * z, 0), focus=(0, lerp(1, 6, u) * (1 - .8 * z), 0), roll=.02 * math.sin(t))
    return up
def sc_legend():
    FOG.update(c=lin('#c98a5c'), a=30, b=170, top=60); w, E = water('#1c3a40', .08, .5); w.location = (0, 0, -1.6); moon((26, 190, 40), .1); dk = [built('dk', masonry(np.ones((1, 16, 18), bool), WOOD, 3), loc=(0, 0, -BH)), built('sh', masonry(np.ones((1, 10, 60), bool), MUD, 4, nstud=8), loc=(0, 14, -BH - .3))]; [new('ps', tube([(x, y, -6), (x, y, -1.2)], .3, plastic('bark', lin('#4a3a30'), .6), 10)) for x in (-8, 0, 8) for y in (-7.4, 0)]
    v = np.zeros((6, 7, 13), bool); v[:, 0] = v[:, -1] = True; v[:, :, 0] = v[:, :, -1] = True; v[1:4, 0, 5:8] = False; built('hut', masonry(v, [('#b98a4a', 3), ('#c99a58', 2), ('#a5783c', 2)], 5), loc=(-3, 15, 1.2)); th = plastic('thatch', lin('#8a6a3a'), .8); [new('rf', rbox(16.5 - i * 2.6, 10 - i * 2., 1.0, .15, 15 - i * 2.6, 8.6 - i * 2., mat=th), None, (-3, 15, 8.3 + i * .95)) for i in range(4)]; new('in', rbox(3.4, .1, 3.8, .02, mat=plastic('warmin', (1, .55, .18), .5, emit=2.2)), None, (-3, 13., 2.2)); trees([(13, 18), (17, 25), (-17, 24), (-13, 32), (9, 31), (22, 34), (-24, 36), (2, 38)], 7)
    f = Fig(loc=(-.2, .6, 0), scale=1.05, **ME); K = [Fig(hat='worker', shirt='#d8553c', skirt=('#2f5a9a', '#e6d29a'), loc=(-2.55, -1.6, 0), rz=.9, scale=.74), Fig(hat='worker', shirt='#e8b23c', skirt=('#7a2f5a', '#e6c98a'), loc=(2.45, -1.8, 0), rz=-.9, scale=.66)]; toy = Croc(scale=.24, parent=K[1].arm[1][2], loc=(0, -.12, -.34), rz=0., glowing=1.2); toy.root.rotation_euler = (-pi / 2 + .5, 0, 0); la, ll, ff = lantern(None, (5.2, 2.2, 5.2)); new('pl', tube([(5.2, 2.9, -.2), (5.2, 2.9, 5.9), (5.2, 2.1, 6.)], .14, plastic('bark', lin('#4a3a30'), .6), 10)); ll.data.energy = 420
    sky(lin('#3a3f78'), lin('#f0a060'), 1., low=lin('#c56a6a')); lamp('SUN', (-30, -20, 22), (0, 0, 0), 3.2, (1, .68, .42), .04); lamp('AREA', (9, -13, 9), (0, 0, 3), 700, (.65, .7, 1), 6); c = Cam(37, 3.6); D = dur('legend'); a = at('c8', 'legend')
    def up(t):
        flow(E, t, (.3, -.3, .3)); b = abs(math.sin(clamp((t - a) * 5.2, 0, 99))); u = t / D; op = b * ss(t, a - .1, a + .2) * (1 - ss(t, D - .6, D - .3)); k = [f.walk(t * 9 + i * 1.6, .0) for i in range(2)]; sn = ss(t, D - .75, D - .5)
        f.pose(**mrg(idle(t, 3), dict(rz=.25 * math.sin(t * 1.4), lean=.22 - .1 * sn, squash=.03 * b, armR=(1.55 + .42 * op, -.32, .25), armL=(1.55 - .42 * op, -.32, .25), talk=env('c8', t - a), brow=.8 * op + .2, angry=.3 * op, smile=1, look=(.7 * math.sin(t * 1.4), -.3), tail=.3 * b)))
        for i, q in enumerate(K): j = max(0, math.sin(t * 8 + i * 1.7)) * ss(t, .9, 1.3); q.pose(**mrg(idle(t, i * 6 + 1), dict(hop=.28 * j, squash=.05 * (1 - j) * ss(t, .9, 1.3), rz=(.9, -.9)[i] - (.3, -.3)[i] + .1 * math.sin(t * 3), head=(-.24, .06 * math.sin(t * 5 + i), (1.0, -1.0)[i] * .55), armL=(2.2 * j + .4, .4, .5), armR=((1.6, .1, .5) if i else (2.2 * j + .4, .4, .5)), talk=.8 * j, brow=.9, smile=1, look=((.6, -.6)[i], .3))))
        toy.pose(t * 2, open=.8 * abs(math.sin(t * 7))); toy.root.rotation_euler = (-pi / 2 + .6, 0, .3 * math.sin(t * 5)); la.rotation_euler = (.06 * math.sin(t * 1.4), .08 * math.sin(t * 1.8), 0); c.at((lerp(2.6, .6, u), lerp(-15.2, -14., u), lerp(5.8, 5.2, u)), (0, 1, lerp(4.3, 4.5, u)), focus=(0, 0, 4), roll=.02 * math.sin(t * 1.3))
    return up
def sc_truth():
    night(fog='#1e3c58', a=30, b=190); w, E = water('#0a2632', .05, .4); path = lambda y: 7 * math.sin(y * .055); trees(grove(120, 51, (-60, 60), (-8, 130), lambda x, y: abs(x - path(y)) > 9 + .02 * y, 5.6), 8); fl = lights((4, 230, 60), 12, 2.8, 1600); r = np.random.default_rng(15); a = at('c9', 'truth') + TM.LEN['c9'] - .15; S = []; D = dur('truth'); c = Cam(33, 9.)
    for i in range(62):
        for _ in range(99):
            y = -4 + 108 * r.random() ** 1.5; x = path(y) + r.uniform(-7.4, 7.4)
            if all((x - s[2]) ** 2 + (y - s[3]) ** 2 > 7 for s in S): break
        S.append((*eyes((x, y, .4), 1.2 + .018 * y, 0, e=10.), x, y, a + .9 * clamp((y + 4) / 104) ** .6 + r.uniform(0, .1), r.uniform(0, 5)))
    def up(t):
        flow(E, t, (.4, -.6, .3)); u = ss(t, -.6, D + .3)
        for e, bb, x, y, to, sd in S: o = clamp((t - to) / .1) * blinker(0, t, sd); hid(e, t < to); [setattr(k, 'scale', (1, max(.05, o), 1)) for k in bb]
        c.at((lerp(-3, 0, u), lerp(-26, -19, u), lerp(17, 8.5, u)), (lerp(1, 2, u), 26, lerp(1, 2.6, u)), roll=.02 * math.sin(t * .8))
    return up
def sc_end():
    night(a=14, b=80); new('blk', mesh('bk', [(-9, -78, 40), (9, -78, 40), (9, -78, 60), (-9, -78, 60)], [(0, 1, 2, 3)], plastic('void', (0, 0, 0), 1., fog=False))).visible_glossy = False; w, E = water('#0a2028', .06, .5); trees(grove(34, 61, (-28, 28), (8, 64), lambda x, y: abs(x) > 3 + .05 * y), 9); fl = lights((-16, 170, 66), 8, 2., 600); b = boat((0, 1.5, 0)); f = Fig(parent=b, loc=(0, .3, -1.0), **ME); la, ll, ff = lantern2(f, 380); C = Croc(scale=1.5, glowing=9.); C.root.rotation_mode = 'XYZ'; c = Cam(35, 4.); D = dur('end'); a = at('c10', 'end'); z0 = a + TM.LEN['c10']; js = z0 + 1.15; end = js + .52; B = [.12, .5, z0 + .2]; R = [ring((-.6, -2.2, 0)) for _ in B]; SP = Splash((0, -2.4, 0), 60, 3, 1.7); jl = lamp('AREA', (0, -13, 5), (0, -4, 3), 0, (.75, .88, 1), 2.5); e1, b1 = eyes((3.6, 7.5, .4), 1.2, e=8.); e2, b2 = eyes((-4., 9.5, .4), 1.2, e=8.)
    def up(t):
        flow(E, t, (.2, -.25, .25)); j = t >= js; bk = t >= end; hit = sum(math.exp(-(t - x) * 3.2) * math.sin((t - x) * 13) * (t >= x) * p for x, p in zip(B, (1, .8, 1.5))); b.rotation_euler = (.05 * hit, .035 * math.sin(t * 1.5) + .16 * hit, 1.15 + .05 * hit); b.location = (.12 * hit, 1.5, .05 * math.sin(t * 1.8) + .10 * abs(hit)); lk = ss(t, z0 + .35, z0 + .95); g = ss(t, .35, .6) - ss(t, a + .5, a + 1.)
        f.pose(**mrg(idle(t, 4), dict(rz=-1.15 - .5 * g, roll=-.12 * hit, lean=.14 + .16 * lk, head=(.06 + .10 * lk, 0, -.5 * g), look=(-.9 * g, -.4 - .5 * lk), armR=(1.3 + .25 * lk, .30, .45), armL=(.6 + .5 * lk, .2, .8), talk=env('c10', t - a), smile=0, brow=.8 + .4 * lk, blink=bl(t, 1) * (1 - lk)))); la.rotation_euler = (-.7 + .18 * hit - .3 * lk, .12 * math.sin(t * 2) + .4 * hit, 0); z = 1 + .15 * wob(t, 3, 6) - .55 * (abs(math.sin(t * 29)) > .75) * (t > js - .45); ll.data.energy = 380 * z * (not bk); ff.scale = (1, 1, z)
        for r, x in zip(R, B): rip(r, t - x, 1.7, .6, 5.)
        for e, bb, to in ((e1, b1, a + .4), (e2, b2, a + 1.)): hid(e, t < to or bk); [setattr(k, 'scale', (1, max(.05, clamp((t - to) / .12) * blinker(0, t, to)), 1)) for k in bb]
        r = clamp((t - js) / .36); q = 1 - (1 - r) ** 2.2; hid(C.root, not j or bk); C.pose(t, (.0, lerp(.6, -1.6, q), lerp(-3.6, 3.5, q)), 0, rx=lerp(-.95, .42, q), open=lerp(.25, .78, ss(r, .05, .85)) * (1 - 1.0 * ss(t, js + .40, js + .50)) + .05, sway=.3); SP.at(t - js - .02) if not bk else [hid(o[0], True) for o in SP.o]; jl.data.energy = 1500 * (j and not bk); fl.data.energy = 600 * (not bk)
        if bk: hid(f.root, True); hid(b, True); hid(ff, True)
        u = t / js; sh = .10 * j * math.sin(t * 87); c.at((lerp(1.2, 0, ss(u, 0, 1)) + sh, lerp(-12.4, -10.6, ss(u, 0, 1)) - .5 * q * j, lerp(3.9, 3.5, u) + sh), (0, 1, lerp(3.7, 3.1, ss(t, z0, js)) + .15 * j), focus=(0, lerp(1, -8, clamp(r * 1.4)) if j else 1, 3.4), roll=.03 * math.sin(t * .8) + .05 * math.sin(t * 61) * j)
        if bk: c.at((0, -80, 50), (0, -70, 50))
    return up
FN = dict(boat=sc_boat, flee=sc_flee, mud=sc_mud, tide=sc_tide, shots=sc_shots, caps=sc_caps, legend=sc_legend, truth=sc_truth, end=sc_end)
if __name__ == '__main__':
    A = sys.argv[1:]; f0, f1, out = int(A[0]), int(A[1]), A[2]; pc = int(A[3]) if len(A) > 3 else 100; sp = int(A[4]) if len(A) > 4 else 4; st = int(A[5]) if len(A) > 5 else 1; os.makedirs(out, exist_ok=True)
    for name, a, b in TM.SC:
        a, b = round(a * 30), round(b * 30); todo = [f for f in range(f0, f1, st) if a <= f < b and not os.path.exists(f'{out}/{f:04d}.png')]
        if not todo: continue
        S = reset(720, 1280, sp); S.render.resolution_percentage = pc; FOG.update(c=(0, 0, 0), a=1e9, b=2e9, top=1e9); up = FN[name](); bake(up, todo[0] - a, todo[-1] - a + 1)
        for f in todo: S.frame_set(f - a); S.render.filepath = f'{out}/.{f:04d}.png'; bpy.ops.render.render(write_still=True); os.rename(f'{out}/.{f:04d}.png', f'{out}/{f:04d}.png')
