"""Mandalay Palace, February 1879. usage: film.py <first frame> <last frame> <out dir> [percent] [samples] [step]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import timing as TM
WALL = [('#6b4a3c', 3), ('#7a5747', 2), ('#5a3d33', 2)]; TEAK = [('#5a2a1c', 3), ('#6a3422', 2), ('#48201a', 2)]; LACQ = [('#7a1820', 3), ('#8d1f28', 2), ('#641219', 2)]; STONE = [('#4b4f5c', 3), ('#565b69', 2), ('#40434f', 2)]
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
ME = dict(shirt='#efe6d2', skirt=('#4a2350', '#c99a3a')); PR = [dict(shirt=a, skirt=(b, '#c9a04a'), gcol='#e9e2d2') for a, b in (('#e9e4d8', '#6d1f2c'), ('#dfe3e2', '#1f4a5a'), ('#efe6d2', '#24523c'), ('#e2dccb', '#6b4a1e'), ('#e6e6ea', '#3a2a5e'))]; KING = dict(hat='crown', shirt='#8e1f2a', skirt=('#5b1230', '#e0a93a'), beard='#1a1210', robe='#a31c2c'); GUARD = dict(shirt='#16161c', skirt=('#15151b', '#2a2a34'), hat='worker', skin=lin('#6a4a38'))
gold = lambda: plastic('gold', lin('#e8a92c'), .22, metal=.85)
def glow(name='eyeglow', c=(1, .93, .75), e=6.): return plastic(name, c, .4, emit=e, fog=False)
def eyes(loc, s=1., rz=0., c=(1, .93, .75), e=6.):  # two lights in the dark that can blink
    r = new('eyes', None, None, loc, (pi / 2, 0, 0), s); m = mesh('e', *lathe([(.02, 0), (.15, 0), (.11, .05), (.02, .06)], 20), glow('eg%s' % e, c, e)); return r, [new('e', m, r, (x, 0, 0)) for x in (-.26, .26)]
def flame(loc, s=1., power=60, parent=None, col=(1, .45, .15), light=True):
    f = new('fl', mesh('f', *lathe([(.02, 0), (.2, .16), (.17, .36), (.02, .75)], 14), plastic('flameT', (1., .36, .05), .5, emit=18., fog=False), smooth=True), parent, loc, scale=s); f.visible_shadow = False; l = None
    if light: l = lamp('POINT', (loc[0], loc[1], loc[2] + .5 * s), (0, 0, 0), power, col, .15); l.parent = parent
    return f, l
def candle(loc, h=1.4, s=1., power=60, light=True): o = new('cn', mesh('c', *lathe([(.02, 0), (.24, 0), (.22, h * .8), (.24, h * .92), (.14, h), (.02, h - .04)], 16), plastic('wax', lin('#e8dcc0'), .5), smooth=.8), None, loc, scale=s); f, l = flame((loc[0], loc[1], loc[2] + h * s), .55 * s, power, None, light=light); return o, f, l
def moon(loc, r=9): new('moon', mesh('s', *lathe([(.1, 0), (r, .01)], 48), plastic('moon', (.80, .88, 1), .5, emit=3.2, fog=False)), None, loc, (pi / 2, 0, 0))
def floor(col, w=40, d=60, seed=3, ns=12, loc=(0, 0, -BH)): return built('floor', masonry(np.ones((1, d, w), bool), col, seed, nstud=ns), loc=loc)
def spire(x, y, z, w, n=4, s=1.):  # tiered palace roof
    r = plastic('roof', lin('#5a1c1c'), .4); g = gold(); q = z
    for i in range(n):
        k = 1 - i / (n + .6); a = w * k; new('rf', rbox(a, a * .8, .9 * s, .1, a * .66, a * .5, mat=r), None, (x, y, q)); new('ev', rbox(a * 1.04, a * .84, .2 * s, .06, mat=g), None, (x, y, q - .12)); [new('hn', mesh('h', *lathe([(.16 * s, 0), (.12 * s, .4 * s), (.02, 1.1 * s)], 8), g), None, (x + i1 * a * .5, y + j1 * a * .4, q)) for i1 in (-1, 1) for j1 in (-1, 1)]; new('nk', rbox(a * .6, a * .45, .7 * s, .05, mat=plastic('teak', lin('#4a2018'), .5)), None, (x, y, q + .85 * s)); q += 1.5 * s
    new('sp', mesh('s', *lathe([(.5 * s, 0), (.55 * s, .3 * s), (.28 * s, .9 * s), (.3 * s, 1.1 * s), (.12 * s, 2.2 * s), (.02, 4 * s)], 16), g, smooth=.6), None, (x, y, q - .3))
def doors(y, h=9.4, w=3.4):  # a pair of studded teak doors on hinges
    t = plastic('door', lin('#6a2a1a'), .42); g = gold(); H = []
    for sd in (-1, 1):
        p = new('hinge', None, None, (sd * w, y, 0)); new('d', rbox(w - .03, .5, h, .08, mat=t), p, (-sd * w / 2, 0, 0)); [new('b', rbox(w - .2, .62, .3, .06, mat=g), p, (-sd * w / 2, 0, z)) for z in (1.2, 4.6, 8.)]
        kn = mesh('k', *lathe([(.2, 0), (.17, .1), (.02, .17)], 14), g, smooth=1.); [new('k', kn, p, (-sd * (.7 + i * .95), -.24 if q < 0 else .24, 2.2 + j * 1.05), (pi / 2 if q < 0 else -pi / 2, 0, 0)) for i in range(3) for j in (0, 1, 3, 4) for q in (-1, 1)]; H.append(p)
    return H
def swing(H, a): H[0].rotation_euler = (0, 0, a); H[1].rotation_euler = (0, 0, -a)
def queen(**k):
    q = Fig(hat=None, shirt='#7a1f4a', skirt=('#3a1030', '#e0a93a'), robe='#4a1238', **k); hr = plastic('hair', lin('#17110f'), .34); new('h', mesh('h', *lathe([(.655, -.02), (.70, .04), (.69, .2), (.56, .34), (.3, .42), (.04, .44)], 40), hr, smooth=1.), q.hat); new('bn', mesh('b', *lathe([(.3, 0), (.42, .2), (.40, .5), (.25, .72), (.03, .8)], 28), hr, smooth=1.), q.hat, (0, .1, .34)); new('rg', mesh('b', *lathe([(.36, 0), (.42, .06), (.36, .13)], 28), gold(), smooth=.6), q.hat, (0, .1, .40)); new('lg', rbox(1.2, .3, 1.5, .12, 1.28, .3, mat=hr), q.head, (0, .52, -.55)); new('lp', sdecal(lambda u: ((u - .5) * .24, .32), lambda u: .035 * math.sin(u * pi), .64, plastic('lips', lin('#b0182c'), .3), .010), q.head)
    for x in (-.35, 0, .35): new('pn', mesh('p', *lathe([(.02, 0), (.05, .1), (.12, .5), (.02, .62)], 10), gold(), smooth=.7), q.hat, (x, -.35, .3), (.25, x * .8, 0))
    return q
# ---------- scenes: each returns update(t) with t in seconds from the scene start ----------
def sc_gate():
    FOG.update(c=lin('#2b3f66'), a=22, b=120, top=60); W = 44; v = np.zeros((12, 5, W), bool); v[:10] = True; v[10:, :, ::3] = True; v[10:, :, 1::3] = True; v[10:, 1:4] = False; c = W // 2; v[:8, :, c - 4:c + 4] = False
    built('wall', masonry(v, WALL, 2, nstud=8), loc=(0, 2.5, 0)); floor(STONE, 60, 70, loc=(0, -20, -BH)); spire(0, 2.5, 12, 13, 5, 1.15); [spire(x, 3, 12.3, 6.5, 3, .8) for x in (-15, 15)]; [new('vd', rbox(9, .2, 11, .02, mat=plastic('void', (.002, .002, .003), .9, fog=False)), None, (0, 9.5, 0))]; H = doors(5.6, 9.4, 4.); swing(H, 1.5); moon((37, 160, 84), 8); sky(lin('#0a1026'), lin('#2c4470'), .85); lamp('SUN', (26, 34, 46), (0, 0, 0), 2.6, (.55, .70, 1), .02); lamp('SUN', (-20, -50, 30), (0, 0, 0), .8, (.45, .6, 1), .05); lamp('AREA', (0, -26, 14), (0, 0, 4), 900, (.5, .65, 1), 8)
    for sd in (-1, 1): flame((sd * 5.2, -.7, 6.), 1.5, 900)
    F = []
    for i in range(6):
        for sd in ((-1, 1) if i < 5 else (0,)): k = (i * 2 + (sd > 0)) % 5; f = Fig(**(ME if i == 5 else PR[k])); la, ll, fl = lantern(f.arm[1][2], (0, 0, -.31)); ll.data.energy = 130; F.append((f, la, ll, fl, sd * 1.7, i))
    E, es = eyes((0, 8.6, 7.4), 1.7, c=(1, .25, .1), e=9.); cm = Cam(33, 4.); D = dur('gate'); a2 = at('c2', 'gate')
    def up(t):
        for f, la, ll, fl, x, i in F:
            y = 4.2 - i * 4.0 + t * 2.35; ph = t * 7.4 + i * 1.3 + x; stop = i == 5; y = y - (2.35 * (t - a2 + .1) if stop and t > a2 - .1 else 0); mv = 1 - ss(t, a2 - .35, a2) if stop else 1.; look = ss(t, a2 + .1, a2 + .7) if stop else 0
            f.pose(**mrg(f.walk(ph, mv), idle(t, i * 3 + x), dict(loc=(x, y, 0), rz=pi + 1.45 * look, head=(0, 0, 1.15 * look), armR=(1.2 + .1 * math.sin(ph), .15, .5), armL=(.3 * math.sin(ph) * mv, .1, .3), smile=0, brow=.7 * look, look=(.4 * look, 0)))); la.rotation_euler = (-.6 + .2 * math.sin(ph - 1) * mv, .08 * math.sin(ph), 0); o = 1 - ss(y, 3.2, 4.4); ll.data.energy = 130 * o * (1 + .15 * wob(t, i, 6)); hid(fl, o < .5); q = y > 7.5; hid(f.root, q) if q else None
        b = clamp((t - 1.5) / .2) * (1 - clamp(1 - abs(t - a2 - .95) / .09)); [setattr(e, 'scale', (1, max(.03, b), 1)) for e in es]; hid(E, t < 1.5)
        u = t / D; cm.at((lerp(-2.2, -.9, u), lerp(-33, -26, ss(u, -.2, 1.1)), lerp(3.4, 4.6, u)), (.2, 2, lerp(8.4, 7.2, u)), focus=(0, -4, 4), roll=.02 * math.sin(t))
    return up
def sc_bed():
    v = np.zeros((14, 3, 34), bool); v[:, 1:] = True; v[:, 0, 2::6] = True; v[:, 0, 3::6] = True; built('w', masonry(v, LACQ, 1, stud=False), loc=(0, 8, 0)); floor(TEAK, 34, 34, loc=(0, -6, -BH)); g = gold(); red = plastic('velvet', lin('#7d1020'), .7); wh = plastic('sheet', lin('#d8cdb8'), .7)
    new('bd', rbox(9.4, 4.8, 1.5, .15, mat=g), None, (0, 3, 0)); new('mt', rbox(9, 4.4, .6, .2, mat=wh), None, (0, 3, 1.5)); [new('po', tube([(x, y, 1), (x, y, 10.5)], .2, g, 12), None) for x in (-4.5, 4.5) for y in (.8, 5.2)]; new('cp', rbox(10, 5.4, .8, .15, mat=red), None, (0, 3, 10.4)); new('cg', rbox(10.2, 5.6, .25, .06, mat=g), None, (0, 3, 10.3)); new('pl', rbox(1.7, 3, .8, .3, mat=red), None, (3.4, 3, 2.05)); cur = [new('cu', rbox(1.3, .25, 8.4, .1, .7, .2, mat=red), None, (x, .8, 2.1)) for x in (-4.1, 4.1)]
    lie = new('lie', None, None, (-2.2, 3, 2.75), (-pi / 2, 0, -pi / 2)); K = Fig(hat='none', shirt='#e8dcc4', skirt=('#7a5a20', '#e0a93a'), beard='#cfcac2', skin=lin('#a5836a'), parent=lie); bk = new('bl', rbox(4.6, 3.4, 1., .35, 4.4, 2.6, mat=red), None, (-1.5, 3, 2.05)); nh = plastic('greyhair', lin('#b9b4ac'), .6); new('gh', mesh('h', *lathe([(.655, -.02), (.69, .05), (.66, .2), (.5, .32), (.04, .4)], 32), nh, smooth=1.), K.hat)
    C = [candle((x, y, 0), 2.6, 1.3, 260) for x, y in ((-6.6, 1.6), (6.4, 1.3))] + [candle((x, 4.6, 0), 3.2, 1.3, 160) for x in (-7.6, 7.6)]; F = [Fig(**(ME if i == 2 else PR[i])) for i in range(5)]; Q = queen(loc=(6.6, 5.4, 0), scale=1.08); sky((.006, .007, .015), (.006, .007, .015), 1.); lamp('AREA', (-13, -8, 14), (0, 0, 4), 700, (.4, .55, 1), 5); ql = lamp('SPOT', (3.2, -1.5, 1.2), (6.6, 5.4, 6), 0, (1, .32, .16), .3); ql.data.spot_size = .6; kl = lamp('AREA', (1.5, .2, 9.8), (1, 3, 2.5), 420, (1, .72, .45), 2.); rim = lamp('AREA', (10.5, 7.5, 9), (6.6, 5.4, 5.5), 260, (.35, .5, 1), 1.5); c = Cam(33, 4.); a4 = at('c4', 'bed') - .12; D = dur('bed')
    def up(t):
        for i, (o, f, l) in enumerate(C): q = 1 + .2 * wob(t, i, 5) + .1 * wob(t, i + 9, 11); f.scale = (.7, .7, .7 * q); l.data.energy = 240 * q * (1 - .45 * ss(t, a4 - .1, a4 + .3))
        br = math.sin(t * 1.7); bk.scale = (1, 1, 1 + .05 * br); K.pose(blink=.75 + .25 * bl(t, 2), talk=.25 + .12 * br, smile=0, head=(.05 * br - .25, 0, .12 * wob(t, 2)), brow=.6)
        for i, f in enumerate(F): bow = .28 * ss(t, .3 + i * .16, 1. + i * .16); f.pose(**mrg(idle(t, i * 5), dict(loc=((i - 2) * 2.45 - .8, -3.4 - .7 * abs(i - 2) * (-1) ** i * .4, 0), rz=pi + (2 - i) * .16, lean=bow, head=(bow * .7, 0, .3 * wob(t, i, .8)), armL=(1.0 * bow / .28, -.28, 1.5 * bow / .28), armR=(1.0 * bow / .28, -.28, 1.5 * bow / .28), smile=0)))
        for i, o in enumerate(cur): o.rotation_euler = (.03 * wob(t, i, .9), .03 * wob(t, i + 4, .7), 0)
        s = ss(t, a4 + .1, a4 + 1.3); Q.pose(**mrg(idle(t, 21), dict(rz=-.55 - .15 * s, lean=.18 * s, head=(.10 * s, .16 * s, -.1), look=(lerp(-.9, .9, ss(t, a4 + .7, a4 + 1.0)), -.1), angry=.75, smile=1, armL=(.9, -.3, 1.6), armR=(.9, -.3, 1.6), blink=0))); ql.data.energy = 2600 * s + 30
        if t < a4: u = t / a4; c.at((-1.6 + 1.6 * u, -14.5 + 2.2 * u, 10.4 - .3 * u), (.7 * u, 2, 4.9), focus=(0, 2, 3))
        else: u = (t - a4) / (D - a4); c.at((4.1 + .3 * u, -2.6 + 1.1 * u, 5.7), (6.6, 5.4, 5.8), focus=(6.5, 4.8, 6), lens=50, roll=-.05 * u)
    return up
def sc_doors():
    v = np.zeros((14, 3, 30), bool); v[:] = True; v[:8, :, 11:19] = False; built('w', masonry(v, TEAK, 1, stud=False), loc=(0, 8, 0)); floor(TEAK, 30, 40, loc=(0, -8, -BH)); H = doors(6.2, 9.4, 4.); [built('sw', masonry(np.ones((14, 26, 1), bool), LACQ, 3 + s, stud=False), loc=(s * 9, -6, 0)) for s in (-1, 1)]; f = Fig(**ME); o1, o2 = Fig(**PR[1]), Fig(**PR[0]); sky((.012, .016, .03), (.012, .016, .03), 1.); new('fog', rbox(40, .2, 30, .02, mat=plastic('mist', (.30, .44, .78), .9, emit=1.1)), None, (0, 26, -2)); key_ = lamp('AREA', (0, 22, 11), (0, -4, 2), 15000, (.55, .72, 1), 6); amb = lamp('AREA', (-4, -14, 9), (0, 0, 4), 120, (.4, .5, .9), 5); E, es = eyes((0, -30, 0), .93, c=(1, .95, .85), e=2.2); c = Cam(36, 3.); D = dur('doors'); hit = at('c5', 'doors') + TM.LEN['c5'] + .06
    def up(t):
        a = lerp(1.45, 0, clamp((t - .15) / (hit - .15)) ** 2.3); swing(H, a); sh = math.exp(-(t - hit) * 6) * .22 if t > hit else 0; r = ss(t, .35, .95); g = clamp((t - .7) / 1.); w = f.walk(t * 9, r * (1 - ss(t, hit - .2, hit)))
        f.pose(**mrg(w, idle(t, 2), dict(loc=(0, lerp(-3.4, 1.6, ss(t, .6, hit)), 0), rz=pi * (1 - 0) + lerp(pi, 0, r), head=(0, 0, 0), armL=(1.9 * ss(t, .8, hit), .2, .3), armR=(1.9 * ss(t, .9, hit), .2, .3), smile=0, brow=1., hop=.25 * max(0, math.sin(clamp((t - hit) / .3) * pi)) if t > hit else 0)))
        for q, x, s in ((o1, -4.2, 5), (o2, 4.3, 9)): q.pose(**mrg(idle(t, s), dict(loc=(x, -.6, 0), rz=pi * r - .3 * (1 if x > 0 else -1), smile=0, brow=1., head=(0, 0, .2 * wob(t, s, 2)))))
        key_.data.energy = 15000 * clamp(a / 1.2 + .0) ** .6 if t < hit else 0; amb.data.energy = 420 if t < hit else 230; hid(E, True); u = t / D; c.at((.5 + sh * math.sin(t * 80), -13.5 + 1.6 * u, 4.2 + sh * math.cos(t * 71)), (0, 2, 5.6), focus=(0, 0, 4))
    return up
def sc_cell():
    v = np.ones((18, 2, 30), bool); v[8:11, :, 13:18] = False; built('w', masonry(v, STONE, 6, stud=False), loc=(0, 6, 0)); floor(STONE, 30, 30, loc=(0, -6, -BH)); [new('br', tube([(x, 6, 9.4), (x, 6, 13.4)], .13, plastic('iron', (.05, .05, .06), .5, metal=.6), 8)) for x in (-1.4, -.5, .4, 1.3)]; F = [Fig(**(ME if i == 2 else PR[(i * 2) % 5])) for i in range(5)]; X = [(-6.0, 2.9, .5), (-3.0, 3.6, .2), (.2, .2, 0), (3.4, 3.5, -.25), (6.1, 2.7, -.6)]; T = []; ch = plastic('chalk', lin('#c9c4b4'), .8)
    for i in range(40): g, k = divmod(i, 5); x = -6.6 + (g % 4) * 1.75 + (9.1 if g % 4 > 1 else 0) * 1. - (0 if g % 4 < 2 else 1.4); z = 9.0 + (g // 4) * 1.6; T.append(new('t', rbox(.09, .04, 1.05, .01, mat=ch, bev=1), None, (x + k * .26, 4.98, z)) if k < 4 else new('t', rbox(.09, .05, 1.5, .01, mat=ch, bev=1), None, (x - .15, 4.96, z + .15), (0, .95, 0)))
    sky((.006, .01, .022), (.02, .035, .07), 1.); sp = lamp('SPOT', (0, 16, 21), (0, 0, 0), 60000, (.55, .72, 1), .25); sp.data.spot_size = .5; cd, fl, l = candle((-1.9, -1.7, 0), 2.2, 1.2, 330); amb = lamp('AREA', (6, -12, 10), (0, 0, 4), 420, (.35, .48, .95), 6); c = Cam(33, 4.); D = dur('cell')
    def up(t):
        u = t / D; day = u * 4.; ph = day % 1; x = lerp(-15, 15, ph); sp.location = (x, 17, 21); sp.rotation_euler = (Vector((-x * .55, -2, 2)) - Vector((x, 17, 21))).to_track_quat('-Z', 'Y').to_euler(); warm = .5 + .5 * math.cos(day * 2 * pi); sp.data.energy = 60000 * math.sin(ph * pi) ** .7
        for i, o in enumerate(T): o.hide_render = i > 2 + 40 * u
        cd.scale = (1.2, 1.2, 1.2 * lerp(1, .22, u)); h = 2.2 * 1.2 * lerp(1, .22, u); fl.location.z = h; l.location.z = h + .4; q = 1 + .25 * wob(t, 1, 6); fl.scale = (.66, .66, .66 * q); l.data.energy = 330 * q * lerp(1, .55, u)
        for i, f in enumerate(F): x, y, r = X[i]; s = lerp(.0, 1., ss(u, .1, .9)); f.pose(**mrg(idle(t * 1.4, i * 7), dict(loc=(x, y, 0), rz=r + (.5 * wob(day, i, .9) if i != 2 else 0), lean=.12 + .22 * s, head=(.1 + .35 * s * (i != 2), 0, .25 * wob(day, i + 3, 1.1)), armL=(.35 + .5 * s, -.2, 1.2 * s + .2), armR=(.35 + .5 * s, -.2, 1.2 * s + .2), smile=0, brow=.8, blink=max(bl(t, i), .35 * s))))
        c.at((lerp(-2.4, 1.6, u), -15.5 + 2 * u, 5.4), (lerp(-.6, .3, u), 2, 5.9), focus=(0, 1, 4))
    return up
def sc_stage():
    floor(TEAK, 36, 40, loc=(0, -10, -BH)); built('st', masonry(np.ones((2, 9, 20), bool), LACQ, 2, nstud=12), loc=(0, 6, 0)); g = gold(); red = plastic('velvet', lin('#8d1022'), .65); built('w', masonry(np.ones((16, 1, 34), bool), [('#2a1420', 1), ('#331a28', 1)], 3, stud=False), loc=(0, 11, 0))
    [new('po', tube([(x, 1.8, 2.4), (x, 1.8, 13)], .35, g, 14)) for x in (-8.6, 8.6)]; new('bm', rbox(19, 1.2, 1.3, .15, mat=g), None, (0, 1.8, 12.6)); new('pel', rbox(17.5, .5, 1.9, .2, mat=red), None, (0, 2., 11)); C = [new('cu', tube([(x + .1 * math.sin(q * 3), 2.4 + .25 * (i % 2), 2.4 + q * 9.4) for q in np.linspace(0, 1, 8)], [.55 + .1 * math.sin(q * 5 + i) for q in range(8)], red, 14)) for i, x in enumerate((-8, -7.1, -6.2, 6.2, 7.1, 8))]; ft = [candle((x, 2.1, 2.4), .5, .9, 150) for x in np.linspace(-5.5, 5.5, 6)]
    d = Fig(hat='crown', shirt='#f0dfb0', skirt=('#b01e3a', '#f0c040'), robe='#e0b040', skin=lin('#ecdcc8')); d.root.location = (0, 5.5, 2.4); ck = plastic('cheek', lin('#d0304a'), .5); [new('ck', decal(ell(s * .38, -.12, .09, .07), .64, 0, ck, .01), d.head, (0, 0, .56)) for s in (-1, 1)]; sm = plastic('string', lin('#d8d0c0'), .6, emit=.25); S = [new('s', tube([(0, 0, 0), (0, 0, 12)], .018, sm, 5)) for _ in range(4)]; [setattr(o, 'visible_shadow', False) for o in S]; K = Fig(loc=(-2., -6.4, 0), rz=pi, **KING); Q = queen(loc=(2., -6.4, 0), rz=pi); A = [Fig(**dict(GUARD, hat='worker'), loc=(x, -10. + .3 * (i % 2), 0), rz=pi) for i, x in enumerate((-7.2, -4.6, 4.6, 7.2))]
    sky((.008, .006, .012), (.008, .006, .012), 1.); k = lamp('SPOT', (0, -9, 17), (0, 5.5, 5), 15000, (1, .72, .4), .4); k.data.spot_size = .55; k.data.spot_blend = .6; lamp('AREA', (0, 9.8, 12), (0, 4, 4), 900, (1, .25, .2), 4); lamp('AREA', (-10, -16, 10), (0, -6, 4), 500, (.4, .5, 1), 5); c = Cam(36, 3.2); D = dur('stage'); from bpy import context as cx; fz = D - 1.0
    def up(t):
        q = min(t, fz); b = q * 2 * pi / 1.0; s = math.sin(b); s2 = math.sin(b / 2); sn = lambda x: math.tanh(2.2 * math.sin(x)) ; f = ss(t, fz, fz + .3)
        d.pose(**mrg(d.walk(b, .9 * (1 - f)), dict(loc=(1.2 * sn(b / 4) * (1 - f), 5.5, 2.4), rz=.45 * sn(b / 4 + .5) * (1 - f), hop=.25 * abs(s) * (1 - f), roll=.16 * sn(b / 2) * (1 - f), head=(.35 * f, .22 * sn(b / 2) * (1 - f) + .5 * f, .3 * sn(b / 2 + 1) * (1 - f)), armL=(lerp(.9 + .6 * sn(b / 2), .1, f), lerp(1.1, .9, f), lerp(1.3 + .5 * sn(b / 2 + 1), .9, f)), armR=(lerp(.9 - .6 * sn(b / 2), .1, f), lerp(1.1, .9, f), lerp(1.3 - .5 * sn(b / 2 + 1), .9, f)), smile=1, brow=.6, blink=0, look=(0, 0), cape=.2 * abs(s) * (1 - f))))
        cx.view_layer.update(); P = [d.arm[0][2].matrix_world @ Vector((0, 0, -.1)), d.arm[1][2].matrix_world @ Vector((0, 0, -.1)), d.head.matrix_world @ Vector((-.5, 0, 1.)), d.head.matrix_world @ Vector((.5, 0, 1.))]
        for o, p in zip(S, P): o.location = p
        K.pose(**mrg(idle(t, 1), dict(head=(0, .06 * s2, 0), lean=.05))); Q.pose(**mrg(idle(t, 5), dict(head=(0, -.06 * s2, .75 * ss(t, 1.2, 1.9)), smile=1, angry=.6, look=(.6, 0)))); [a.pose(**mrg(idle(t, 9 + i), dict(head=(0, .05 * s2, 0)))) for i, a in enumerate(A)]
        for i, (o, fl, l) in enumerate(ft): z = 1 + .2 * wob(t, i, 6); fl.scale = (.5, .5, .5 * z); l.data.energy = 150 * z
        u = t / D; e = ss(t, fz - .3, D + .3); c.at((lerp(-.8, 0, u), lerp(-20, -16.5, u) + 9.5 * e, lerp(7.6, 7.4, u)), (0, 5, lerp(7.2, 7.0, u)), focus=(0, 5, 6), roll=.05 * e)
    return up
def corridor(L=56):
    Z, W = 12, 12; v = np.zeros((Z, L, W), bool); v[:, :, :2] = v[:, :, -2:] = True; v[Z - 1] = True
    for y in range(2, L, 7): v[:, y:y + 2, 2] = v[:, y:y + 2, -3] = True
    built('w', masonry(v, LACQ, 2, stud=False), loc=(0, -L / 2 + 6, 0)); floor(TEAK, 10, L, loc=(0, -L / 2 + 6, -BH)); T = []
    for i, y in enumerate(np.arange(1, -L + 8, -7)): T.append([(*flame((sd * 3.1, y, 6.6), 1.05, 420), i * 3 + sd) for sd in (-1, 1)]); g = gold(); [new('sc', mesh('s', *lathe([(.05, -.6), (.12, -.5), (.32, 0), (.26, .05), (.02, 0)], 14), g, smooth=.7), None, (sd * 3.1, y, 6.6)) for sd in (-1, 1)]
    sky((.004, .004, .008), (.004, .004, .008), 1.); return T
def sc_run():
    T = corridor(); pg = new('pg', rbox(7.8, .1, 13, .01, mat=plastic('partyglow', (1, .42, .12), .5, emit=1.3)), None, (0, 6.3, 0)); f = Fig(**ME); G = [Fig(**GUARD, loc=(x, -2., 0), scale=1.25) for x in (-2., 0, 2.)]; bam = plastic('bamboo', lin('#b59a4a'), .4); [new('pole', tube([(0, 0, -2.6), (0, 0, 3.6)], .13, bam, 10), g.arm[1][2], (0, -.0, -.31), (-pi / 2, 0, 0)) for g in G]; a = lamp('AREA', (0, -44, 9), (0, -20, 4), 260, (.35, .48, 1), 4); fr = lamp('AREA', (0, -30, 5.5), (0, -20, 4), 60, (.5, .6, 1), 2); c = Cam(32, 3.); D = dur('run'); n = len(T); end = D - .55; E, es = eyes((0, 0, 0), 1., e=3.)
    def up(t):
        y = lerp(-6, -29.5, clamp(t / end) ** .94); ph = t * 13.5; tr = ss(t, end - .5, end - .15); cy = y - lerp(10.5, 6.2, ss(t, 0, end))
        for i, row in enumerate(T):
            to = lerp(.35, end, i / (n - 1.)) if i else .25
            for fl, l, s in row: o = 1 - clamp((t - to) / .1); q = o * (1 + .25 * wob(t, s, 6)); hid(fl, o < .1); fl.scale = (1.05, 1.05, 1.05 * max(.05, q)); l.data.energy = 420 * q
        f.pose(**mrg(f.walk(ph, 1.25), dict(loc=(.35 * math.sin(t * 2.2), y, 0), lean=.30, head=(-.15, .06 * math.sin(ph), .9 * (ss(t, .9, 1.2) - ss(t, 1.5, 1.8))), armL=(1.0 * math.sin(ph) + .3, .3, 1.3), armR=(-1.0 * math.sin(ph) + .3, .3, 1.3), talk=.95, brow=1.2, smile=0, tail=.6)))
        for i, g in enumerate(G): w = g.walk(t * 6 + i, .8); g.pose(**mrg(w, dict(loc=((i - 1) * 2.3, -2. - t * 4.6 - (i == 1) * 1.3, 0), armR=(1.0, .1, .5), armL=(.2 * math.sin(t * 6), .1, .3), angry=1., smile=0)))
        dk = clamp((t - end) / .1); hid(pg, dk >= 1); a.data.energy = 260 * (1 - dk); fr.location = (0, cy + 1.5, 6.); fr.data.energy = 240 * (1 - dk); hid(E, True); c.at((.25 * math.sin(t * 3), cy, 3.6 + .12 * math.sin(ph)), (0, y, 4.6), focus=(0, y, 4), roll=.05 * math.sin(t * 5))
    return up
def sack(seed, s=1.):
    r = np.random.default_rng(seed); n = 40; prof = [(.02, .02), (1.0, .0), (1.42, .3), (1.55, .9), (1.45, 1.7), (1.15, 2.4), (.62, 2.9), (.34, 3.1), (.36, 3.25), (.72, 3.7), (.80, 3.85), (.5, 3.6), (.02, 3.2)]; V, F = lathe(prof, n); V = np.array(V, float); a = np.arctan2(V[:, 1], V[:, 0]); k = np.clip((V[:, 2] - .5) / 2.5, 0, 1); V[:, :2] *= (1 + (.05 + .13 * k) * np.sin(a * 9 + r.uniform(0, 6) + V[:, 2]) * (V[:, 2] > .1))[:, None]; V += np.array([noise.noise_vector(Vector(p * .9 + seed * 3.3)) for p in V]) * .16 * (V[:, 2:3] > .1); o = new('sack', mesh('s', V, F, plastic('sackv', lin('#a30f22'), .75), smooth=True), None, scale=s); q = np.linspace(0, 2 * pi, 25); new('rp', tube([(math.cos(x) * .40, math.sin(x) * .40, 3.13) for x in q], .1, gold(), 8), o); [new('ts', tube([(x, -.42, 3.1), (x * 1.6, -.62, 2.6), (x * 1.8, -.72, 2.1)], [.05, .05, .1], gold(), 8), o) for x in (-.12, .12)]; return o
def sc_bags():
    FOG.update(c=lin('#1c2b4c'), a=16, b=80, top=40); floor(STONE, 60, 60, loc=(0, 0, -BH)); cl = plastic('cloth', lin('#a30f22'), .7); q = np.linspace(-1, 1, 36); V = [(x * 3.3, y * 3.3, .23 + .10 * math.sin(x * 9 + y * 3) * abs(x) + .08 * math.sin(y * 11) + .22) for y in q for x in q]; new('cloth', mesh('cl', V, [(j * 36 + i, j * 36 + i + 1, j * 36 + 37 + i, j * 36 + 36 + i) for j in range(35) for i in range(35)], cl, smooth=True), None, (0, -9, 0)); g = plastic('gaungw', lin('#e9e2d2'), .5); hat = new('hatr', None)
    for i, (r0, z) in enumerate([(.70, .08), (.67, .22), (.58, .34)]): new('g', tube([(math.cos(a) * r0, math.sin(a) * r0, z + .035 * math.sin(a * 2 + i)) for a in np.linspace(0, 2 * pi, 33)], .115, g, 12), hat)
    new('gt', mesh('g', *lathe([(.62, .2), (.52, .42), (.3, .5), (.05, .52)], 32), g, smooth=1.), hat); r = np.random.default_rng(4); S = []
    for j in range(5):
        for i in range(-4, 5): o = sack(j * 9 + i + 5, r.uniform(.92, 1.1)) if len(S) < 6 else new('sk', None); (setattr(o, 'location', (i * 3.7 + (j % 2) * 1.8, 1.5 + j * 4.2, 0)), S.append(o))
    for k, o in enumerate(S):
        if k >= 6: b = S[k % 6]; o2 = bpy.data.objects.new('sk', b.data); bpy.context.scene.collection.objects.link(o2); o2.parent = o; [new('c', c.data, o2) for c in b.children]; o.rotation_euler = (0, 0, r.uniform(0, 6))
    G = [Fig(**GUARD, loc=(x, 23, 0), scale=1.2) for x in (-9, 0, 9)]; L = [lantern(f.arm[1][2], (0, 0, -.31)) for f in G]; built('w', masonry(np.ones((12, 2, 50), bool), WALL, 2, stud=True, nstud=8), loc=(0, 28, 0)); moon((-14, 120, 62), 7); sky(lin('#070b1c'), lin('#22365e'), .8); lamp('SUN', (-18, 26, 30), (0, 0, 0), 3.0, (.55, .70, 1), .02); lamp('AREA', (8, -16, 12), (0, -4, 1), 1100, (.5, .62, 1), 4); w = lamp('AREA', (-7, -12, 7), (0, -8, 0), 260, (1, .55, .3), 2); c = Cam(38, 3.); a2 = at('c10', 'bags') - .15; D = dur('bags'); tw = S[4]
    def up(t):
        k = clamp((t - .1) / 1.5); z = lerp(8.5, .48, k ** 1.3) if k < 1 else .48 + .12 * abs(math.sin((t - 1.6) * 9)) * math.exp(-(t - 1.6) * 5); hat.location = (.7 * math.sin(k * 5) * (1 - k), -9 + .3 * math.cos(k * 4) * (1 - k), z); hat.rotation_euler = (.5 * math.sin(k * 6) * (1 - k), .5 * math.cos(k * 5) * (1 - k) + .1, 2.5 * k); jt = max(0, 1 - abs(t - (D - .75)) / .12) + .8 * max(0, 1 - abs(t - (D - .42)) / .1); tw.rotation_euler = (0, .16 * jt, .1 * jt); tw.scale = (1 + .06 * jt, 1, 1 - .05 * jt)
        for i, f in enumerate(G): f.pose(**mrg(idle(t, i * 4), dict(armR=(1.2, .2, .5), smile=0, angry=1.))); L[i][1].data.energy = 500 * (1 + .15 * wob(t, i, 6))
        if t < a2: c.at((-1.6 + .5 * t, -16.5 + .5 * t, 5.4), (0, -9, lerp(3.0, 1.2, ss(t, .2, 1.6))), focus=(0, -9, 1))
        else: u = (t - a2) / (D - a2); c.at((lerp(-3.2, 0, ss(u, 0, 1)), lerp(-6.5, -10.5, u), lerp(2.6, 7.2, ss(u, 0, .9))), (0, 7, lerp(2.4, 3.0, u)), focus=(0, 2, 2), lens=32)
    return up
def sc_candles():
    floor([('#2a2a34', 3), ('#33333f', 2), ('#23232c', 2)], 50, 70, ns=10, loc=(0, 10, -BH)); g = plastic('gaungw', lin('#e9e2d2'), .5); m1 = [tube([(math.cos(a) * r0, math.sin(a) * r0, z + .035 * math.sin(a * 2 + i)) for a in np.linspace(0, 2 * pi, 25)], .115, g, 8) for i, (r0, z) in enumerate([(.70, .08), (.67, .22), (.58, .34)])] + [mesh('g', *lathe([(.62, .2), (.52, .42), (.3, .5), (.05, .52)], 24), g, smooth=1.)]; pk = plastic('gaung', lin('#e58a8f'), .4); C = []; r = np.random.default_rng(6)
    for j in range(7):
        for i in range(6):
            x, y = (i - 2.5) * 2.9 + (j % 2) * .5 - .25 + r.uniform(-.15, .15), j * 3.6; me = i == 2 and j == 0; h = new('hat', None, None, (x, y, .2), (0, 0, r.uniform(0, 6))); [new('p', m, h) for m in m1]; C.append((candle((x + .0, y - 1.35, .15), .9 + .5 * r.random(), .95, 55), x, y, me, h))
            if me: [setattr(q, 'data', q.data.copy()) or q.data.materials.clear() or q.data.materials.append(pk) for q in h.children]
    sky((.01, .014, .03), (.01, .014, .03), 1.); amb = lamp('AREA', (0, 30, 24), (0, 8, 0), 2600, (.38, .5, 1), 10); c = Cam(35, 5.); D = dur('candles'); a = TM.LEN['c11'] + at('c11', 'candles')
    def up(t):
        for (o, f, l), x, y, me, h in C: to = a - .65 + (22 - y) / 22 * 1.0 + .04 * (x % 1.3); to = 1e9 if me else to; q = (1 - clamp((t - to) / .12)) * (1 + .22 * wob(t, x * 3 + y, 6)); f.hide_render = q < .05; f.scale = (.52, .52, .52 * max(q, .05)); l.data.energy = 55 * q * (3 if me and t > a else 1)
        u = t / D; amb.data.energy = 2600 * (1 - .75 * ss(t, a - .3, a + .5)); k = ss(t, 0, a - .2); z = ss(t, a - .1, D); c.at((lerp(-1.2, 0, k) - 1.4 * z, lerp(-8.5, -13, k) + 5.8 * z, lerp(3.2, 15, k) - 10.5 * z), (-1.3 * (1 - k) - 1.7 * z, lerp(3, 9, k) - 9.2 * z, .6), focus=(-1.7 * z, lerp(4, 9, k) * (1 - z), .6))
    return up
def sc_throne():
    v = np.zeros((22, 3, 26), bool); v[:, 1:] = True; [v[:, 0].__setitem__((slice(None), slice(x, x + 2)), True) for x in (3, 9, 16, 22)]; built('w', masonry(v, [('#3a1a24', 3), ('#47202a', 2), ('#2e1420', 2)], 1, stud=False), loc=(0, 12, 0)); floor([('#2a1a20', 3), ('#35212a', 2)], 30, 38, loc=(0, -6, -BH)); d = np.zeros((3, 9, 15), bool); d[0] = True; d[1, 2:, 2:-2] = True; d[2, 4:, 4:-4] = True; built('dais', masonry(d, [('#701722', 2), ('#7f1f2e', 1)], 3), loc=(0, 3, 0)); g = gold(); rr = plastic('velvet', lin('#8d1426'), .6); th = new('throne', None, None, (0, 4.2, 3 * BH), (0, 0, .0))
    new('t', rbox(4.4, 2.4, 1.3, .15, mat=g), th); new('t', rbox(3.6, 2, .3, .1, mat=rr), th, (0, -.1, 1.3)); new('t', rbox(4.4, .6, 6.4, .2, 3.2, mat=g), th, (0, 1.1, 1)); new('t', rbox(3.2, .2, 4.4, .1, 2.6, mat=rr), th, (0, .75, 2)); [new('t', rbox(.7, 2.2, 1.7, .12, mat=g), th, (x, 0, 1.2)) for x in (-1.95, 1.95)]; [new('fl', mesh('f', *lathe([(.4 * s, 0), (.55 * s, .4 * s), (.2 * s, 1. * s), (.03, 1.7 * s)], 16), g, smooth=.6), th, (x, 1.1, z)) for x, z, s in [(-1.4, 7.2, .9), (0, 7.3, 1.5), (1.4, 7.2, .9)]]
    cr = new('cr', None); crown(cr, g); sky((.008, .008, .018), (.012, .012, .026), 1.); k = lamp('SPOT', (-8, -7, 18), (0, 3, 4), 48000, (.62, .76, 1), .5); k.data.spot_size = .55; k.data.spot_blend = .7; lamp('AREA', (9, -9, 5), (0, 2, 4), 420, (1, .45, .25), 3); rl = lamp('AREA', (0, 10.5, 12), (0, 3, 5), 0, (1, .1, .08), 5); c = Cam(36, 3.); D = dur('throne'); tf = at('c12', 'throne') + TM.LEN['c12'] * .42; r = np.random.default_rng(12); E = []
    for i in range(23):
        for _ in range(200):
            x, z = r.uniform(-7.6, 7.6), r.uniform(1.6, 14.5)
            if (abs(x) > 3.2 or z > 12.8) and all((x - e[2]) ** 2 + ((z - e[3]) * 1.5) ** 2 > 2.6 for e in E): break
        a, b = eyes((x, 9.3 if abs(x) > 3.2 else 8.6, z), r.uniform(.8, 1.15), c=(1, .9, .72), e=5.); E.append((a, b, x, z, tf + .55 + .75 * i / 23 + r.uniform(0, .1), r.uniform(0, 6)))
    path = [(0, 5.45, 3.5), (.3, 5.5, 2.3), (.55, 3.75, .7), (.62, 3.75, .55), (.86, 2.55, -1.0), (1.06, 1.35, -2.2), (1.3, .75, -3.4), (1.9, .75, -4.6)]
    def up(t):
        q = t - tf; u = max(0, q); i = max(j for j in range(len(path)) if path[j][0] <= u); a = path[i]; b = path[min(i + 1, len(path) - 1)]; kk = (u - a[0]) / (b[0] - a[0]) if b is not a else 0; trem = .06 * math.sin(t * 38) * ss(t, tf - .6, tf) * (q < 0); cr.location = (.15 * u, lerp(a[2], b[2], kk), lerp(a[1], b[1], kk ** 1.6) + .45 * 4 * kk * (1 - kk) * (i not in (0, 7))); s = 1 - (1 - clamp(u / 1.9)) ** 1.6; cr.rotation_euler = (1.62 * ss(u, 0, .5) + trem, trem + 0, 3.1 * s) if u < 1e-6 else (1.62 * ss(u, 0, .45), 5.4 * s, 0)
        for a_, bb, x, z, to, sd in E: o = clamp((t - to) / .09) * (1 - clamp(1 - abs(((t + sd) % 1.7) - .8) / .07)); [setattr(e, 'scale', (1, max(.02, o), 1)) for e in bb]; hid(a_, t < to)
        rl.data.energy = 1800 * ss(t, tf + .7, tf + 1.5); k.data.energy = 48000 * (1 - .55 * ss(t, tf + .6, tf + 1.4)); w = t / D; c.at((lerp(1.8, .2, w), lerp(-15.5, -13.5, w), lerp(4.8, 4.2, w)), (0, 3, lerp(7.2, 6.6, w)), focus=(0, 3, 6), roll=.03 * w)
    return up
def sc_me():
    T = corridor(); f = Fig(skin=lin('#93a3a8'), shirt='#aeb0a8', skirt=('#2f2238', '#7d6a40'), gcol='#a87a7e'); la, ll, fl = lantern(f.arm[1][2], (0, 0, -.31)); w = glow('ghosteye', (.88, .96, 1), 5.); m = f.eyes; [setattr(o, 'data', o.data.copy()) or o.data.materials.clear() or o.data.materials.append(w) for p, pu, lid in m for o in p.children if o.type == 'MESH']; dk = plastic('sock', (.001, .001, .002), 1.); dk.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0; [new('so', decal(ell(sd * .235, 0, .19, .215), .64, 0, dk, .003), f.head, (0, 0, .62)) for sd in (-1, 1)]; mc = f.mo.children; mc[0].data.materials.clear(); mc[0].data.materials.append(dk); [bpy.data.objects.remove(o) for o in list(f.mo.children)[1:]]; rim = lamp('AREA', (3.4, -10.5, 9), (0, -14, 4.5), 700, (.4, .56, 1), 2); fil = lamp('AREA', (-3, -22, 5.), (0, -14, 5), 90, (.5, .65, 1), 2); up_l = lamp('POINT', (0, 0, 0), (0, 0, 0), 0, (.7, .85, 1), .3); c = Cam(38, 4.5); D = dur('me'); a1, a2 = at('c13', 'me'), at('c14', 'me'); out = a2 + TM.LEN['c14'] + .2; js = out + .62; end = js + .5
    def up(t):
        for i, row in enumerate(T):
            for fl2, l, s in row: on = i in (1, 2) and t < out; q = (1 + .3 * wob(t, s, 6)) if on else 0; hid(fl2, not on); fl2.scale = (1.05, 1.05, max(.05, q)); l.data.energy = 200 * q
        tn = ss(t, a1 + TM.LEN['c13'] - .1, a2 + .35); j = t >= js; r = clamp((t - js) / .2); hs = ss(t, a1 + TM.LEN['c13'] - .35, a2 + .15); L = t < out; bk = t >= end
        jy = lerp(-14, -18.7, 1 - (1 - r) ** 3) if j else -14; sk = .05 * math.sin(t * 90) * j
        f.pose(**mrg(dict(bob=.015 * math.sin(t * 1.5)), dict(loc=(sk, jy, 0), rz=pi * (1 - tn), head=(.10 * (1 - j) - .1 * j, .24 * ss(t, a2 + .5, a2 + 1.9) * (1 - j) + .6 * sk, -.85 * (hs - tn) * 1.), armR=(1.25, .2, .55) if not j else (1.2, .95, .25), armL=(.05, .05, .1) if not j else (1.2, .95, .25), talk=max(env('c14', t - a2), 1.0 * j), smile=1, blink=0, brow=.0, angry=.0, tail=.05 * wob(t, 1))))
        if j: f.mo.scale = (1.35, 1.2, 1.3 + .3 * r); f.mo.location = (0, 0, -.08)
        la.rotation_euler = (-.62 + .05 * math.sin(t * 1.5), 0, 0); hid(la, False) if L else [hid(fl, True)]; ll.data.energy = 420 * (1 + .2 * wob(t, 3, 8)) * (1 - .7 * (abs(math.sin(t * 31)) > .8) * (t > out - .5)) if L else 0; rim.data.energy = 700 if L else 0; fil.data.energy = 90 if L else (0 if not j or bk else 420); up_l.location = (0, jy - 2.4, 2.6); up_l.data.energy = 420 * (j and not bk); [hid(p, bk or (not L and not j and t < out + .16)) for p, pu, lid in m]; [hid(pu, True) for p, pu, lid in m]
        if j: hid(la, True)
        if bk: hid(f.root, True)
        u = ss(t, 0, out); c.at((.0, lerp(-24.5, -21.2, u) + .06 * math.sin(t * 77) * j, lerp(4.6, 5.0, u) - .45 * j), (0, -14, lerp(4.7, 5.05, u) - .15 * j), focus=(0, jy - .6, 4.6), roll=.03 * math.sin(t * .7) + .06 * math.sin(t * 60) * j)
    return up
FN = dict(gate=sc_gate, bed=sc_bed, doors=sc_doors, cell=sc_cell, stage=sc_stage, run=sc_run, bags=sc_bags, candles=sc_candles, throne=sc_throne, me=sc_me)
if __name__ == '__main__':
    A = sys.argv[1:]; f0, f1, out = int(A[0]), int(A[1]), A[2]; pc = int(A[3]) if len(A) > 3 else 100; sp = int(A[4]) if len(A) > 4 else 4; st = int(A[5]) if len(A) > 5 else 1; os.makedirs(out, exist_ok=True)
    for name, a, b in TM.SC:
        a, b = round(a * 30), round(b * 30); todo = [f for f in range(f0, f1, st) if a <= f < b and not os.path.exists(f'{out}/{f:04d}.png')]
        if not todo: continue
        S = reset(720, 1280, sp); S.render.resolution_percentage = pc; FOG.update(c=(0, 0, 0), a=1e9, b=2e9, top=1e9); up = FN[name](); bake(up, todo[0] - a, todo[-1] - a + 1)
        for f in todo: S.frame_set(f - a); S.render.filepath = f'{out}/.{f:04d}.png'; bpy.ops.render.render(write_still=True); os.rename(f'{out}/.{f:04d}.png', f'{out}/{f:04d}.png')
