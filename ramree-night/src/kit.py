"""Toy-brick kit for Blender: plastic, brick masonry from voxel grids, figures with full acting controls."""
import bpy, math, os, sys, wave, numpy as np
from mathutils import Matrix, Vector, Euler, noise
pi = math.pi; BH = 1.2  # one stud = 1 unit, one brick = 1.2 high
def lin(h): h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
clamp = lambda x, a=0., b=1.: max(a, min(b, x)); lerp = lambda a, b, t: a + (b - a) * t
def ss(t, a, b): t = clamp((t - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10)
def back(t, s=1.7): t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1
def key(t, ks):
    if t <= ks[0][0]: return ks[0][1]
    for (a, x), (b, y) in zip(ks, ks[1:]):
        if t < b: return lerp(x, y, ss(t, a, b))
    return ks[-1][1]
def wob(t, seed, f=1.): return noise.noise(Vector((t * f, seed * 7.31, 1.7)))
def drop(t, h, dur=.38):  # fall with a small settling bounce
    if t <= 0: return h
    x = t / dur
    if x < 1: return h * (1 - x * x)
    x = t - dur; return h * .035 * math.exp(-x * 9) * abs(math.sin(x * 16))
def reset(w, h, samples=16):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.blur_glossy = 1.
    S.render.resolution_x, S.render.resolution_y = w, h; S.render.fps = 30; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .45; S.render.motion_blur_position = 'START'; S.render.use_persistent_data = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('T', 4)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.compression = 15; _m.clear(); _g.clear(); LIVE.clear(); return S
_m, _g, FOG, LIVE = {}, {}, dict(c=(0, 0, 0), a=1e9, b=2e9, top=1e9), []
def plastic(name='brick', col=None, rough=.28, emit=0., metal=0., fog=True, trans=0.):
    k = (name, col, rough, emit, metal, trans)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; N = t.nodes; p = N['Principled BSDF']; Lk = t.links.new; p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; p.inputs['Specular IOR Level'].default_value = .5
    if col is None: a = N.new('ShaderNodeAttribute'); a.attribute_name = 'col'; cs = a.outputs['Color']; Lk(cs, p.inputs['Base Color'])
    else: p.inputs['Base Color'].default_value = (*col, 1); cs = None
    if emit: p.inputs['Emission Strength'].default_value = emit; p.inputs['Emission Color'].default_value = (*col, 1)
    # faint moulded unevenness and micro-scratches keep it from looking computer-perfect
    tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 2; Lk(tc.outputs['Object'], n.inputs['Vector']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .06; Lk(n.outputs[0], b.inputs['Height']); Lk(b.outputs[0], p.inputs['Normal'])
    out = N['Material Output']
    if fog and FOG['a'] < 1e8:
        cd = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = FOG['a']; mr.inputs[2].default_value = FOG['b']; mr.interpolation_type = 'SMOOTHSTEP'; Lk(cd.outputs['View Distance'], mr.inputs[0]); g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); Lk(g.outputs['Position'], s.inputs[0]); hr = N.new('ShaderNodeMapRange'); hr.inputs[1].default_value = 0; hr.inputs[2].default_value = FOG['top']; hr.inputs[3].default_value = 1; hr.inputs[4].default_value = .35; Lk(s.outputs[2], hr.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; Lk(mr.outputs[0], mu.inputs[0]); Lk(hr.outputs[0], mu.inputs[1]); lp = N.new('ShaderNodeLightPath'); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; Lk(mu.outputs[0], m2.inputs[0]); Lk(lp.outputs['Is Camera Ray'], m2.inputs[1]); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*FOG['c'], 1); x = N.new('ShaderNodeMixShader'); Lk(m2.outputs[0], x.inputs[0]); Lk(p.outputs[0], x.inputs[1]); Lk(e.outputs[0], x.inputs[2]); Lk(x.outputs[0], out.inputs[0])
    _m[k] = m; return m
def new(name, data=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); o.parent = parent; o.location = loc; o.rotation_euler = rot; o.scale = scale if hasattr(scale, '__len__') else (scale,) * 3; return o
def mesh(name, v, f, mat, col=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(v, float).tolist(), [], [list(map(int, q)) for q in f]); me.materials.append(mat)
    if col is not None: a = me.attributes.new('col', 'FLOAT_COLOR', 'FACE'); a.data.foreach_set('color', np.c_[np.asarray(col), np.ones(len(col))].astype('f4').ravel())
    if smooth: me.shade_smooth() if smooth is True else me.set_sharp_from_angle(angle=smooth)
    me.update(); return me
def quads(name, V, Q, mat, C=None):  # fast path for big all-quad meshes
    me = bpy.data.meshes.new(name); V = np.asarray(V, 'f4'); Q = np.asarray(Q, 'i4'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(Q.size); me.loops.foreach_set('vertex_index', Q.ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start', np.arange(0, Q.size, 4, dtype='i4')); me.materials.append(mat)
    if C is not None: a = me.attributes.new('col', 'FLOAT_COLOR', 'FACE'); a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype('f4').ravel())
    me.shade_flat(); me.update(calc_edges=True); return me
# ---- chamfered brick template (all quads; corner triangles are degenerate quads folded in) ----
def _boxT():
    V, idx = [], {}
    for sx in (0, 1):
        for sy in (0, 1):
            for sz in (0, 1):
                for ax in range(3): idx[(sx, sy, sz, ax)] = len(V); V.append(((sx, sy, sz), ax))
    F = []; g = lambda *a: idx[a]
    for ax in range(3):
        for s in (0, 1):
            o = [(0, 0), (1, 0), (1, 1), (0, 1)]; q = []
            for a, b in o: c = [0, 0, 0]; c[ax] = s; c[(ax + 1) % 3] = a; c[(ax + 2) % 3] = b; q.append(g(*c, ax))
            F.append(q if s else q[::-1])
    for ax in range(3):  # edges running along ax
        b, c = (ax + 1) % 3, (ax + 2) % 3
        for i in (0, 1):
            for j in (0, 1):
                p = [0, 0, 0]; p[b] = i; p[c] = j; r = list(p); r[ax] = 1; q = [g(*p, b), g(*r, b), g(*r, c), g(*p, c)]; F.append(q[::-1] if (i == j) else q)
    return V, np.array(F)
_BV, _BF = _boxT(); _S = np.array([c for c, a in _BV], float); _A = np.array([a for c, a in _BV]); _BF = np.concatenate([_BF, [[3 * i, 3 * i + 1, 3 * i + 2, 24 + i] if (np.prod(1 - 2 * _S[3 * i]) < 0) else [3 * i + 2, 3 * i + 1, 3 * i, 24 + i] for i in range(8)]])  # corners close with a midpoint so every face stays a quad
def boxes(P, D, ch=.05):  # P min corner, D size -> chamfered boxes
    P, D = np.asarray(P, float), np.asarray(D, float); ins = np.where(np.arange(3)[None] == _A[:, None], 0, 1)[None] * ch; V = P[:, None] + _S[None] * D[:, None] + ins * (1 - 2 * _S[None]); V = np.concatenate([V, (V[:, 0:24:3] + V[:, 2:24:3]) / 2], 1); F = _BF[None] + 32 * np.arange(len(P))[:, None, None]; return V.reshape(-1, 3), F.reshape(-1, 4)
def studs(P, n=10, r=.3, h=.2):
    P = np.asarray(P, float).reshape(-1, 3); a = np.arange(n) / n * 2 * pi; c = np.stack([np.cos(a), np.sin(a), a * 0], 1); R = np.concatenate([c * r, c * r + [0, 0, h * .8], c * (r - .045) + [0, 0, h]]); k = np.arange(n); j = (k + 1) % n; F = [np.stack([k + n * l, j + n * l, j + n * (l + 1), k + n * (l + 1)], 1) for l in (0, 1)]; m = n // 2 - 1; cap = np.stack([2 * n + np.arange(m), 2 * n + 1 + np.arange(m), 3 * n - 2 - np.arange(m), 3 * n - 1 - np.arange(m)], 1); F = np.concatenate(F + [cap]); return (P[:, None] + R[None]).reshape(-1, 3), (F[None] + 3 * n * np.arange(len(P))[:, None, None]).reshape(-1, 4), len(F)
def masonry(vox, pal, seed=0, stud=True, h=BH, colf=None, nstud=10, only=None, long=4):
    """vox[z,y,x] -> bricks laid in alternating courses, shell only. Returns arrays (V,F,C) centred on x,y."""
    r = np.random.default_rng(seed); Z, Y, X = vox.shape; pad = np.pad(vox, 1); inner = pad[:-2, 1:-1, 1:-1] | (np.arange(Z)[:, None, None] == 0); inner = inner & pad[2:, 1:-1, 1:-1] & pad[1:-1, :-2, 1:-1] & pad[1:-1, 2:, 1:-1] & pad[1:-1, 1:-1, :-2] & pad[1:-1, 1:-1, 2:]; sh = vox & ~inner; P, D, C, ST, SC = [], [], [], [], []
    pc = np.array([lin(c) for c, w in pal]); pw = np.array([w for c, w in pal], float); pw /= pw.sum()
    for z in (range(Z) if only is None else only):
        m = sh[z].copy(); al = z % 2
        for y, x in ([(y, x) for y in range(Y) for x in range(X)] if not al else [(y, x) for x in range(X) for y in range(Y)]):
            if not m[y, x]: continue
            want = int(r.integers(1, long + 1)); w = d = 1
            if not al:
                while w < want and x + w < X and m[y, x + w]: w += 1
                m[y, x:x + w] = False
            else:
                while d < want and y + d < Y and m[y + d, x]: d += 1
                m[y:y + d, x] = False
            c = pc[r.choice(len(pc), p=pw)] if colf is None else np.array(colf(x + w / 2, y + d / 2, z, r)); c = c * r.uniform(.86, 1.1); P.append((x - X / 2 + .012, y - Y / 2 + .012, z * h + .01)); D.append((w - .024, d - .024, h - .02)); C.append(c)
            if stud:
                for i in range(w):
                    for j in range(d):
                        if z == Z - 1 or not vox[z + 1, y + j, x + i]: ST.append((x + i + .5 - X / 2, y + j + .5 - Y / 2, (z + 1) * h - .012)); SC.append(c)
    V, F = boxes(P, D); Cc = np.repeat(np.array(C), len(_BF), 0)
    if ST: V2, F2, k = studs(ST, nstud); F = np.concatenate([F, F2 + len(V)]); V = np.concatenate([V, V2]); Cc = np.concatenate([Cc, np.repeat(np.array(SC), k, 0)])
    return V, F, Cc
def built(name, arr, mat=None, parent=None, **k): return new(name, quads(name, *arr[:2], mat or plastic(), arr[2]), parent, **k)
# ---- shapes ----
def lathe(prof, n=32, sx=1., sy=1.): P = np.array(prof, float); a = np.arange(n) / n * 2 * pi; V = np.stack([np.outer(P[:, 0], np.cos(a)) * sx, np.outer(P[:, 0], np.sin(a)) * sy, np.repeat(P[:, 1:2], n, 1)], -1).reshape(-1, 3); k = np.arange(n); j = (k + 1) % n; F = [list(q) for l in range(len(P) - 1) for q in np.stack([k + n * l, j + n * l, j + n * (l + 1), k + n * (l + 1)], 1)]; F += [list(range(n))[::-1], list(range(n * (len(P) - 1), n * len(P)))]; return V, F
def rbox(w, d, h, r=.08, tw=None, td=None, bev=3, name='b', mat=None):  # rounded (tapered) box, base at z=0
    tw, td = tw or w, td or d; V = [(-w/2, -d/2, 0), (w/2, -d/2, 0), (w/2, d/2, 0), (-w/2, d/2, 0), (-tw/2, -td/2, h), (tw/2, -td/2, h), (tw/2, td/2, h), (-tw/2, td/2, h)]; F = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]; me = mesh(name, V, F, mat); import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=bev, profile=.5, affect='EDGES', clamp_overlap=True); b.to_mesh(me); b.free(); me.set_sharp_from_angle(angle=.7); return me
def tube(pts, r, mat, n=14, name='t'):
    P = [Vector(p) for p in pts]; r = r if hasattr(r, '__len__') else [r] * len(P); V, F = [], []; up = Vector((0, 1, 0))
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = d.cross(up); a = a.normalized() if a.length > .01 else Vector((1, 0, 0)); b = d.cross(a)
        for k in range(n): q = k / n * 2 * pi; V.append(p + (a * math.cos(q) + b * math.sin(q)) * r[i])
    for i in range(len(P) - 1):
        for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    F += [tuple(range(n)), tuple(range((len(P) - 1) * n, len(P) * n))[::-1]]; return mesh(name, V, F, mat, smooth=.9)
def decal(poly, R, z0, mat, off=.006, name='d'):  # a printed shape wrapped on the front of the head (poly in x,z)
    from mathutils.geometry import tessellate_polygon as tp
    P = np.array(poly, float); c = P.mean(0); rings = [c + (P - c) * k for k in (1, .75, .5, .25)]; n = len(P); A = np.concatenate(rings + [c[None]]); th = A[:, 0] / R; V = np.stack([np.sin(th) * (R + off), -np.cos(th) * (R + off), A[:, 1]], 1); F = [(l * n + i, l * n + (i + 1) % n, (l + 1) * n + (i + 1) % n, (l + 1) * n + i) for l in range(3) for i in range(n)] + [(3 * n + i, 3 * n + (i + 1) % n, 4 * n) for i in range(n)]; me = mesh(name, V, F, mat, smooth=True); return me
ell = lambda x, z, a, b, n=28: [(x + math.cos(i / n * 2 * pi) * a, z + math.sin(i / n * 2 * pi) * b) for i in range(n)]
def strip(f, w, n=16):  # stroke along f(u)->(x,z), width w(u)
    u = np.linspace(0, 1, n); p = np.array([f(x) for x in u]); d = np.gradient(p, axis=0); m = np.stack([-d[:, 1], d[:, 0]], 1); m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9; ww = np.array([w(x) for x in u])[:, None]; return p, m * ww
def sdecal(f, w, R, mat, off=.007, n=18): p, m = strip(f, w, n); A = np.concatenate([p + m, p - m]); th = A[:, 0] / R; V = np.stack([np.sin(th) * (R + off), -np.cos(th) * (R + off), A[:, 1]], 1); return mesh('s', V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mat, smooth=True)
VO = {}
def env(k, t):  # mouth opening from the recorded voice
    if k not in VO: w = wave.open(os.path.dirname(os.path.abspath(__file__)) + f'/../voice/{k}.wav'); x = np.abs(np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768.); h = np.convolve(x, np.ones(1300) / 1300, 'same')[::240]; VO[k] = np.clip(h / np.percentile(h, 92), 0, 1)
    e = VO[k]; i = t * 100
    if i < 0 or i >= len(e) - 1: return 0.
    j = int(i); return float(lerp(e[j], e[j + 1], i - j))
SKIN, INK = lin('#c98a5a'), lin('#1c1210')
def hid(o, b):
    for c in [o, *o.children_recursive]: c.hide_render = b
class Fig:
    """A brick figure. pose() takes named controls; every joint is a parented object."""
    HR, HZ = .64, .56
    def __init__(s, skin=SKIN, shirt='#efe6d2', skirt=('#1f6b58', '#d9a53a'), hat='gaung', brow=0, beard=None, robe=None, loc=(0, 0, 0), rz=0., scale=1., gcol='#e58a8f', parent=None):
        s.brow0 = brow; sk = plastic('skin', skin, .36); sh = plastic('shirt', lin(shirt), .34); ink = plastic('ink', INK, .4); s.root = new('fig', None, parent, loc, (0, 0, rz), scale); s.body = new('body', None, s.root); s.hip = new('hip', None, s.body, (0, 0, 2.25)); c0, c1 = lin(skirt[0]), lin(skirt[1])
        s.feet = [new('foot', rbox(.72, 1.15, .42, .1, mat=sk), s.root, (x, -.08, 0)) for x in (-.43, .43)]
        # longyi: tapered, with a printed check
        k = plastic('longyi' + skirt[0] + skirt[1], c0, .38); t = k.node_tree; N = t.nodes; tc = N.new('ShaderNodeTexCoord'); se = N.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Object'], se.inputs[0]); acc = None
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; t.links.new(se.outputs[0], ad.inputs[0]); t.links.new(se.outputs[1], ad.inputs[1])
        for src, sc in ((ad.outputs[0], 3.1), (se.outputs[2], 3.1)):
            m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.inputs[1].default_value = sc; t.links.new(src, m.inputs[0]); p = N.new('ShaderNodeMath'); p.operation = 'PINGPONG'; p.inputs[1].default_value = .5; t.links.new(m.outputs[0], p.inputs[0]); l = N.new('ShaderNodeMath'); l.operation = 'LESS_THAN'; l.inputs[1].default_value = .06; t.links.new(p.outputs[0], l.inputs[0]); mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = 0; t.links.new(l.outputs[0], mx.inputs[0])
            if acc: t.links.new(acc, mx.inputs[1])
            acc = mx.outputs[0]
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*c0, 1); x.inputs[7].default_value = (*c1, 1); t.links.new(acc, x.inputs[0]); t.links.new(x.outputs[2], N['Principled BSDF'].inputs['Base Color'])
        s.skirt = new('skirt', None, s.hip); new('sk', rbox(2.0, 1.3, 1.95, .12, 1.72, 1.02, mat=k), s.skirt, (0, 0, -1.95)); new('kn', rbox(.42, .26, .5, .1, .56, .3, mat=k), s.skirt, (0, -.56, -.42))
        s.tor = new('tor', None, s.hip); new('to', rbox(1.74, 1.0, 1.5, .1, 1.32, .94, mat=sh), s.tor); trim = plastic('trim', tuple(x * .55 for x in lin(shirt)), .4)
        new('pl', rbox(.035, .02, 1.3, .004, mat=trim, bev=1), s.tor, (0, -.497, .1)); [new('bt', rbox(.2, .05, .07, .02, mat=trim, bev=2), s.tor, (0, -.5, .28 + .3 * i)) for i in range(4)]
        if robe: rb = plastic('robe', lin(robe), .42); s.cape = new('cape', None, s.tor, (0, .5, 1.45)); new('cp', rbox(2.5, .14, 3.3, .06, 1.5, .14, mat=rb), s.cape, (0, .1, -3.3)); gd = plastic('gold', lin('#e8a92c'), .22, metal=.85); new('col', rbox(1.75, 1.2, .2, .08, 1.5, 1.05, mat=gd), s.tor, (0, 0, 1.38)); new('belt', rbox(1.84, 1.1, .24, .06, mat=gd), s.tor, (0, 0, 0)); new('med', mesh('m', *lathe([(0.02, 0), (.24, 0), (.24, .06), (.16, .1), (.02, .12)]), gd, smooth=.6), s.tor, (0, -.5, .85), (pi / 2, 0, 0))
        s.arm = []
        for sd in (-1, 1):
            a = new('arm', None, s.tor, (sd * .72, 0, 1.24)); new('ua', tube([(0, 0, .04), (sd * .16, 0, -.08), (sd * .24, 0, -.36), (sd * .25, 0, -.62)], [.23, .27, .25, .23], sh), a); e = new('elb', None, a, (sd * .25, 0, -.62)); new('fa', tube([(0, 0, .1), (0, 0, -.1), (0, 0, -.5)], [.2, .235, .215], sh), e); h = new('hand', None, e, (0, 0, -.52)); new('wr', tube([(0, 0, .08), (0, 0, -.12)], .13, sk), h); q = np.linspace(-.72 * pi, .72 * pi, 15); new('cl', tube([(0, -math.sin(x) * .2 * 1.0, -.31 + math.cos(x) * .2) for x in q], .1, sk, 10), h, scale=(1.9, 1, 1)); s.arm.append((a, e, h))
        s.neck = new('neck', None, s.tor, (0, 0, 1.5)); new('nk', mesh('n', *lathe([(.34, -.05), (.34, .2)]), sk, smooth=.6), s.neck); s.head = new('head', None, s.neck, (0, 0, .12)); R = s.HR
        new('hd', mesh('h', *lathe([(.40, 0), (.55, .03), (.62, .1), (R, .2), (R, .92), (.62, 1.04), (.54, 1.12), (.40, 1.15)], 48), sk, smooth=.9), s.head); wh = plastic('white', (.9, .9, .88), .2); s.eyes = []; s.brows = []
        for sd in (-1, 1):
            piv = new('eye', None, s.head, (0, 0, s.HZ + .06)); new('w', decal(ell(sd * .235, 0, .135, .16), R, 0, wh, .004), piv); pu = new('pup', None, piv); new('p', decal(ell(sd * .235, -.005, .088, .108), R, 0, ink, .009), pu); new('g', decal(ell(sd * .235 - .03, .045, .028, .034, 14), R, 0, wh, .013), pu); lid = new('lid', None, s.head, (0, 0, s.HZ + .23)); new('l', decal([(sd * .235 + x, z) for x, z in [(-.165, 0), (.165, 0), (.165, -.36), (-.165, -.36)] for _ in (0,)], R, 0, sk, .015), lid); s.eyes.append((piv, pu, lid))
            b = new('brow', None, s.head, (0, 0, s.HZ + .30)); g = new('br', sdecal(lambda u, sd=sd: (sd * (.10 + .27 * u), .035 * math.sin(u * 2.4)), lambda u: .034 * (1 - .45 * u), R, ink, .018), b); s.brows.append(b)
        s.mouth = new('mouth', None, s.head, (0, 0, .30)); red = plastic('mouthin', lin('#5a1214'), .5); tg = plastic('tongue', lin('#d0564e'), .45); s.mo = new('mo', None, s.mouth); new('m1', decal(ell(0, 0, .15, .115), R, 0, red, .008), s.mo); new('m2', decal(ell(0, -.055, .085, .045), R, 0, tg, .012), s.mo); new('m3', decal(ell(0, .072, .10, .026), R, 0, wh, .012), s.mo); s.smile = new('sm', None, s.mouth); new('s1', sdecal(lambda u: ((u - .5) * .36, .10 * (2 * u - 1) ** 2 - .05), lambda u: .02 + .008 * math.sin(u * pi), R, ink, .012), s.smile); s.frown = new('fr', None, s.mouth); new('s2', sdecal(lambda u: ((u - .5) * .30, -.08 * (2 * u - 1) ** 2 + .04), lambda u: .021, R, ink, .012), s.frown)
        if beard: bm = plastic('beard', lin(beard), .5); new('mu', sdecal(lambda u: ((u - .5) * .56, .43 - .10 * abs(2 * u - 1) ** 1.6), lambda u: .045 * (1 - .75 * abs(2 * u - 1)), R, bm, .022), s.head); new('go', rbox(.26, .16, .34, .07, .34, .2, mat=bm), s.head, (0, -.60, -.10))
        s.hat = new('hat', None, s.head, (0, 0, .86)); hr = plastic('hair', lin('#17110f'), .34)
        if hat == 'gaung':  # gaung baung: wrapped headscarf with a flying knot
            g = plastic('gaung', lin(gcol), .4); new('ha', mesh('h', *lathe([(.66, -.02), (.70, .03), (.70, .10), (.4, .14)], 40), hr, smooth=.8), s.hat)
            for i, (r0, z) in enumerate([(.70, .08), (.67, .22), (.58, .34)]): new('g', tube([(math.cos(q) * r0, math.sin(q) * r0, z + .035 * math.sin(q * 2 + i)) for q in np.linspace(0, 2 * pi, 33)], .115, g, 12), s.hat)
            new('gt', mesh('g', *lathe([(.62, .2), (.52, .42), (.3, .5), (.05, .52)], 32), g, smooth=1.), s.hat); s.tail = new('tl', None, s.hat, (.62, -.1, .26)); new('k', tube([(0, 0, 0), (.13, 0, .02), (.2, 0, .02)], [.08, .15, .08], g), s.tail); new('t1', rbox(.13, .34, .62, .05, .05, .46, mat=g), s.tail, (.12, 0, .05), (0, .62, 0)); new('t2', rbox(.12, .26, .42, .05, .05, .36, mat=g), s.tail, (.14, .04, 0), (0, 1.35, .2))
        elif hat == 'crown': gd = plastic('gold', lin('#e8a92c'), .2, metal=.85); s.crown = new('crown', None, s.hat, (0, 0, .02)); crown(s.crown, gd); new('ha', mesh('h', *lathe([(.655, -.12), (.69, -.06), (.68, .14), (.58, .28), (.4, .37), (.2, .41), (.04, .42)], 40), plastic('hairm', lin('#17110f'), .6), smooth=1.2), s.hat)
        elif hat == 'worker': new('ha', mesh('h', *lathe([(.66, -.02), (.70, .05), (.69, .2), (.55, .36), (.3, .44), (.04, .46)], 40), hr, smooth=1.), s.hat); g = plastic('band', lin('#c8452f'), .45); new('bd', tube([(math.cos(q) * .70, math.sin(q) * .70, .06) for q in np.linspace(0, 2 * pi, 33)], .075, g, 10), s.hat)
        s.pose()
    def pose(s, loc=None, rz=None, bob=0, lean=0, roll=0, twist=0, sway=(0, 0), head=(0, 0, 0), look=(0, 0), blink=0, brow=0, angry=0, talk=0, smile=1, armL=(0, 0, 0), armR=(0, 0, 0), handL=0, handR=0, feet=((0, 0, 0), (0, 0, 0)), squash=0, tail=0, cape=0, hop=0):
        """arms: (forward swing, outward, elbow bend) in radians. feet: (forward, lift, pitch)."""
        if loc is not None: s.root.location = loc
        if rz is not None: s.root.rotation_euler = (0, 0, rz)
        s.body.location = (0, 0, bob + hop); s.body.scale = (1 + squash * .5, 1 + squash * .5, 1 - squash); s.hip.rotation_euler = (lean * .35, roll, twist * .4); s.skirt.rotation_euler = (sway[0] - lean * .3, sway[1] - roll * .8, -twist * .3); s.tor.rotation_euler = (lean * .65, roll * .3, twist * .6); s.neck.rotation_euler = (0, 0, 0); s.head.rotation_euler = (head[0], head[1], head[2])
        for i, (a, e, h) in enumerate(s.arm): f, o, b = (armL, armR)[i]; sd = (-1, 1)[i]; a.rotation_euler = Euler((-f, -sd * o * 1. , 0), 'XYZ'); e.rotation_euler = (-b, 0, 0); h.rotation_euler = (0, 0, (handL, handR)[i])
        for i, (f, z, p) in enumerate(feet): s.feet[i].location = ((-.43, .43)[i], -.08 - f, z + hop); s.feet[i].rotation_euler = (p, 0, 0)
        for i, (p, pu, lid) in enumerate(s.eyes): pu.rotation_euler = (0, 0, look[0] * .1); pu.location = (0, 0, look[1] * .05); b = clamp(max(blink, .12 + .22 * angry if angry > 0 else 0)); lid.scale = (1, 1, max(.001, b)); hid(lid, b < .02)
        for i, b in enumerate(s.brows): sd = (-1, 1)[i]; b.location = (0, 0, s.HZ + .30 + brow * .09 - angry * .07); b.rotation_euler = (0, -sd * angry * .32 + sd * .05, 0); b.location.x = 0
        m = clamp(talk); s.mo.scale = (1, 1, max(.001, m)); hid(s.mo, m < .1); hid(s.smile, not (m < .1 and smile > 0)); hid(s.frown, not (m < .1 and smile <= 0))
        if hasattr(s, 'tail'): s.tail.rotation_euler = (tail * .5, tail, 0)
        if hasattr(s, 'cape'): s.cape.rotation_euler = (.05 + cape, 0, 0)
    def walk(s, ph, amt=1., speed=1.):  # returns a natural little toddle; ph in steps*pi
        c, sn = math.cos(ph), math.sin(ph); lift = lambda q: max(0, math.sin(q)) ** 1.0 * .42 * amt; return dict(bob=(.10 + .11 * abs(sn)) * amt, roll=.075 * c * amt, twist=.16 * math.cos(ph) * amt, sway=(.03 * math.cos(2 * ph - .6) * amt, .05 * math.cos(ph - .7) * amt), feet=((.52 * c * amt, lift(-ph) if 0 else max(0, -sn) * .3 * amt, .35 * max(0, -sn) * amt), (-.52 * c * amt, max(0, sn) * .3 * amt, .35 * max(0, sn) * amt)), tail=.25 * math.sin(2 * ph - .9) * amt)
def crown(p, gd):  # tiered crown with a spire
    new('c1', mesh('c', *lathe([(.72, -.08), (.76, -.05), (.76, .12), (.70, .16), (.70, .24), (.60, .27)], 40), gd, smooth=.5), p); new('c2', mesh('c', *lathe([(.62, .24), (.62, .40), (.50, .44), (.48, .56), (.36, .60), (.33, .72), (.22, .76), (.18, .9), (.07, 1.15), (.10, 1.2), (.02, 1.42)], 32), gd, smooth=.5), p); r = plastic('ruby', lin('#c3182b'), .08)
    for i in range(8): a = i * pi / 4 - pi / 2; new('pt', rbox(.26, .07, .34, .05, .05, .05, mat=gd), p, (math.cos(a) * .74, math.sin(a) * .74, .1), (0, 0, a + pi / 2)); new('rb', mesh('r', *lathe([(.01, -.06), (.065, 0), (.01, .06)], 10), r), p, (math.cos(a) * .785, math.sin(a) * .785, .03))
def lantern(parent=None, loc=(0, 0, 0)):
    o = new('lan', None, parent, loc); br = plastic('brass', lin('#b07a2a'), .3, metal=.7); new('l1', mesh('l', *lathe([(.26, 0), (.28, .05), (.28, .12), (.2, .16)], 20), br, smooth=.6), o, (0, 0, -.95)); new('l2', mesh('l', *lathe([(.22, 0), (.27, .04), (.12, .22), (.04, .3)], 20), br, smooth=.6), o, (0, 0, -.38)); [new('pt', tube([(math.cos(a) * .2, math.sin(a) * .2, -.82), (math.cos(a) * .2, math.sin(a) * .2, -.36)], .022, br, 6), o) for a in np.arange(4) * pi / 2 + .78]; new('hd', tube([(math.sin(q) * .17, 0, -.03 - .1 + math.cos(q) * .13) for q in np.linspace(-2.6, 2.6, 13)], .025, br, 6), o); fl = new('fl', mesh('f', *lathe([(.02, 0), (.085, .08), (.075, .17), (.02, .33)], 12), plastic('flame', (1., .42, .08), .5, emit=30., fog=False), smooth=True), o, (0, 0, -.8)); L = bpy.data.lights.new('lamp', 'POINT'); L.color = (1, .50, .18); L.shadow_soft_size = .12; l = new('lamp', L, o, (0, 0, -.6)); fl.visible_shadow = False; o['l'] = 1; return o, l, fl
def sky(top, hor, strength=1., sun=None, low=None):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; N = t.nodes; bg = N['Background']; g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); t.links.new(s.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*hor, 1); e[1].position = .55; e[1].color = (*top, 1)
    if low: x = e.new(.14); x.color = (*low, 1)
    t.links.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; return w
def lamp(kind, loc, look, power, col, size=1.):
    l = bpy.data.lights.new('L', kind); l.energy = power; l.color = col; o = new('L', l, None, loc); o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'AREA': l.size = size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    return o
class Cam:
    def __init__(s, lens=45, fstop=None): c = bpy.data.cameras.new('cam'); s.c = c; s.o = new('cam', c); bpy.context.scene.camera = s.o; s.o.rotation_mode = 'QUATERNION'; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.lens = lens; c.clip_end = 5000; c.clip_start = .05; s.fs = fstop; c.dof.use_dof = bool(fstop); c.dof.aperture_fstop = fstop or 8
    def at(s, loc, look, roll=0, focus=None, lens=None):
        d = Vector(look) - Vector(loc); s.o.location = loc; q = d.to_track_quat('-Z', 'Y'); s.o.rotation_quaternion = q @ Euler((0, 0, roll)).to_quaternion(); s.c.dof.focus_distance = (Vector(focus) - Vector(loc)).length if focus is not None else d.length
        if lens: s.c.lens = lens
def bake(update, f0, f1, fps=30):
    """Sample update(t) on every frame and key only what moves, so motion blur sees real movement."""
    obs = [o for o in bpy.data.objects]; rec = {}; sc = bpy.context.scene; lts = [o for o in obs if o.type == 'LIGHT']; cams = [o for o in obs if o.type == 'CAMERA']; fr = list(range(f0 - 1, f1 + 1)); q0 = {}
    get = lambda o: (*o.location, *(o.rotation_quaternion if o.rotation_mode == 'QUATERNION' else o.rotation_euler), *o.scale, float(o.hide_render), o.data.energy if o.type == 'LIGHT' else 0, *((o.data.dof.focus_distance, o.data.lens) if o.type == 'CAMERA' else (0, 0)))
    for f in fr:
        update(max(0, f / fps))
        for o in obs: rec.setdefault(o.name, []).append(get(o))
    CJ = np.zeros(len(fr), bool)
    for o in cams: CJ[:-1] |= np.linalg.norm(np.diff(np.array(rec[o.name])[:, :3], axis=0), axis=1) > 3
    for o in obs:
        A = np.array(rec[o.name]); mv = np.ptp(A, 0) > 1e-7; q = o.rotation_mode == 'QUATERNION'; nr = 4 if q else 3
        if not mv.any(): continue
        J = np.append(np.linalg.norm(np.diff(A[:, :3], axis=0), axis=1) > 12, False) | CJ  # cuts and teleports hold, so blur never smears across them
        def put(bl, path, idx, col, const=False):
            bl.keyframe_insert(path, index=idx, frame=fr[0]) if idx >= 0 else bl.keyframe_insert(path, frame=fr[0]); ac = bl.animation_data.action; bag = ac.layers[0].strips[0].channelbag(bl.animation_data.action_slot); fc = next(c for c in bag.fcurves if c.data_path == path and c.array_index == max(0, idx)); fc.keyframe_points.add(len(fr) - 1); co = np.stack([np.array(fr, 'f4'), col.astype('f4')], 1); fc.keyframe_points.foreach_set('co', co.ravel()); fc.keyframe_points.foreach_set('interpolation', [0 if const or j else 1 for j in J]); fc.update()
        if q:
            for i in range(1, len(A)):
                if (A[i, 3:7] * A[i - 1, 3:7]).sum() < 0: A[i, 3:7] *= -1
        for i in range(3):
            if mv[i]: put(o, 'location', i, A[:, i])
        for i in range(nr):
            if mv[3 + i]: put(o, 'rotation_quaternion' if q else 'rotation_euler', i, A[:, 3 + i])
        for i in range(3):
            if mv[3 + nr + i]: put(o, 'scale', i, A[:, 3 + nr + i])
        b = 6 + nr
        if mv[b]: put(o, 'hide_render', -1, A[:, b], True)
        if mv[b + 1]: put(o.data, 'energy', -1, A[:, b + 1])
        if mv[b + 2]: put(o.data, 'dof.focus_distance', -1, A[:, b + 2])
        if mv[b + 3]: put(o.data, 'lens', -1, A[:, b + 3])
