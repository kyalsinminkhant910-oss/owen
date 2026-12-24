'use strict';
const E = require('./engine'), A = require('./art'), K = require('./chars'), T = require('./text');
const { W, H, S, FW, FH, C, P, mix, alpha, dith, rng, hash, clamp, lerp, smooth, prog, ss, outBack, outElastic, outCubic, inCubic, key, Buf, comp, glow, water } = E;
const { GOLD, WHITE, TEAK, RED, LEAF, TRUNK } = A, { cast, draw, blink, human, chinthe } = K;
const memo = {}, once = (k, f) => memo[k] || (memo[k] = f());
const L = (F, b, x, y, o) => comp(F, b, x * S, y * S, o);
const mk = (w, h, f) => { const b = new Buf(w, h); f(b); return b; };
const fxb = new Buf(W, H); const fx = (F, f, o) => { fxb.clear(); f(fxb); comp(F, fxb, 0, 0, o); };
const swayTree = (t, ph, h, amp = 5) => ({ sway: y => Math.sin(t * 1.5 + ph + y * .012) * amp * Math.pow(1 - y / h, 1.6) + Math.sin(t * 3.7 + ph * 2 + y * .09) * .9 * (1 - y / h) });
const PADAUK = [C('#ffd53d'), C('#ffea7a'), C('#f5a91c')];
const birds = (F, t, n, x0, y0, col) => fx(F, b => { for (let i = 0; i < n; i++) { const x = ((x0 + t * 14 + i * 19 + hash(i) * 12) % 420) - 30, y = y0 + Math.sin(i * 2.1) * 12 + Math.sin(t * 1.1 + i) * 4, f = Math.sin(t * 8 + i * 1.3) * 3; b.line(x - 4, y - f, x, y, col); b.line(x, y, x + 4, y - f, col); } });
const petals = (F, t, n, cols, seed = 0, wind = 14) => fx(F, b => { for (let i = 0; i < n; i++) { const sp = 22 + hash(i, seed) * 26, y = ((hash(i, seed + 1) * 700 + t * sp) % 700) - 30, x = (((hash(i, seed + 2) * 420 + t * wind + Math.sin(t * 1.4 + i) * 16) % 420) + 420) % 420 - 30, q = Math.sin(t * 4 + i * 2) * 2; b.push(); b.tr(x, y); b.rot(t * 1.5 + i); b.ell(0, 0, 2.6, .8 + Math.abs(q) * .6, cols[i % cols.length]); b.pop(); } });
const sparkle = (b, x, y, r, c) => { b.line(x - r, y, x + r, y, c); b.line(x, y - r, x, y + r, c); b.rect(x - 1, y - 1, 2, 2, C('#ffffff')); };
const splash = (b, x, y, t, n, sp, seed, cols) => { if (t < 0 || t > 1) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (.12 + .76 * hash(i, seed)), v = sp * (.5 + hash(i, seed + 3) * .7), X = x + Math.cos(a) * v * t, Y = y + Math.sin(a) * v * t + 210 * t * t, r = (1 - t) * (1.4 + hash(i, seed + 5) * 2.2); b.ell(X, Y, r, r * 1.2, cols[i % cols.length]); } };
const WAT = [C('#ffffff'), C('#c4f1ff'), C('#7fd6f7'), C('#4fb4ea')];
const DAYC = P('#8fb9e6', '#b9d8f3', '#dff0fb', '#ffffff', '#ffffff'), DAWNC = P('#c98bb5', '#f0a9b4', '#ffc9b8', '#ffe6cc', '#fffaf0');
const bushRow = (w, seed, pal, fl) => mk(w, 90, b => { const r = rng(seed); for (let x = -10; x < w + 10; x += 26) A.foliage(b, x + r() * 10, 62 + r() * 14, 26 + r() * 8, 24 + r() * 10, seed + x, pal, fl); });

// ---------- 1. Moat at dawn: a dramatic entrance ----------
function s1(F, t) {
  const cam = key(t, [[0, 330], [1.9, 0]], k => k * k * (3 - 2 * k)); // world rises as we fall
  const sky = once('s1sky', () => A.sky([[0, '#4a7fd0'], [.35, '#86bdf0'], [.62, '#ffd9c0'], [.8, '#ffc58f'], [1, '#ffae86']], 760));
  L(F, sky, 0, -120 + cam * .35 - 0);
  const cl = once('s1cl', () => [A.cloud(190, 62, 3, DAWNC), A.cloud(130, 44, 8, DAWNC), A.cloud(230, 74, 14, DAWNC), A.cloud(110, 36, 21, DAWNC)]);
  glow(F, 262, 250 + cam * .4, 120, C('#ffdf9a'), .55); fx(F, b => { b.ell(262, 250 + cam * .4, 21, 21, C('#fff3c0')); b.ell(262, 250 + cam * .4, 18, 18, C('#ffffff')); });
  L(F, cl[0], -40 + t * 4, 150 + cam * .7 - 30); L(F, cl[1], 226 + t * 3, 92 + cam * .75); L(F, cl[3], 120 + t * 5, 205 + cam * .6);
  const Y = cam * 1.0;
  const hill = once('s1hill', () => mk(420, 220, b => {
    const h = A.hills(420, 220, 4, P('#3f5f86', '#4f7b8f', '#62979a', '#85b59c', '#b4d3a0'), 105, 170); for (let x = 0; x < 420; x++) for (let y = 0; y < 220; y++) { }
    // hump of Mandalay Hill
    b.shape(60, 20, 370, 220, (x, y) => y > 212 - 150 * Math.exp(-(((x - 205) / 82) ** 2)) + 3 * Math.sin(x * .4), (x, y, X, Y) => dith(P('#2f4f74', '#3f6b80', '#4f8a80', '#76ad82', '#a9cf8a'), .72 - (y - 60) / 260 - (x - 205) / 420 + (hash(X >> 2, Y >> 2) - .5) * .3, X, Y, .6)); b.blit(h, 0, 45);
    for (const [x, y, hh, w] of [[205, 66, 48, 34], [178, 82, 26, 18], [232, 82, 28, 18], [252, 104, 20, 13], [158, 102, 22, 14], [140, 128, 18, 11]]) A.stupa(b, x, y, hh, w);
    for (let i = 0; i < 26; i++) { const k = i / 26; b.rect(206 + Math.sin(k * 7) * 15 - 2, 72 + k * 92, 5, 2, C('#f5efe0')); }
  }));
  L(F, hill, -36, 196 + Y * .72);
  const far = once('s1far', () => mk(460, 130, b => { for (let i = 0; i < 17; i++) b.blit(i % 4 === 1 ? A.palm(70, 96, i + 3) : A.tree(74, 80, i + 40), i * 27 - 24, i % 4 === 1 ? 18 : 40 + (i % 3) * 5); }));
  L(F, far, -40, 282 + Y * .85);
  const pal = once('s1wall', () => mk(420, 190, b => { A.wall(b, 0, 420, 188, 44); for (const [x, n, w] of [[30, 3, 50], [128, 3, 50], [212, 5, 84], [300, 3, 50], [392, 3, 50]]) { A.wall(b, x - w * .42, x + w * .42, 188, 56, P('#5a1830', '#8d2730', '#bb3b34', '#de5c3b', '#f58a52')); A.pyatthat(b, x, 134, w, n, { wh: 12 }); } b.rect(200, 156, 24, 32, C('#3a1428')); b.ell(212, 157, 12, 10, C('#3a1428')); b.rect(203, 160, 2, 28, GOLD[2]); b.rect(219, 160, 2, 28, GOLD[2]); for (let x = 0; x < 420; x++) for (let y = 184; y < 190; y++) b.px(x, y, dith(P('#6d6a7f', '#a8a2ac', '#e0d6cc'), hash(x >> 2, y), x, y)); }));
  L(F, pal, -32, 228 + Y);
  water(F, 416 + Y, 470 + Y, t, C('#6fc3d8'), C('#2f7fae'), .3, C('#fff6dc'));
  fx(F, b => { for (let i = 0; i < 9; i++) { const x = 18 + i * 42 + Math.sin(t + i) * 2, y = 430 + (i * 17 % 30) + Y; b.ell(x, y, 8, 2.6, C('#2f8f5a')); b.ell(x - 1, y - .6, 6, 1.6, C('#6cc46a')); if (i % 2) { b.ell(x, y - 4, 4, 3, C('#ff8fb8')); b.ell(x, y - 5, 2.2, 3, C('#ffd0e0')); } } });
  const gr = once('s1gr', () => mk(400, 260, b => { for (let x = 0; x < 400; x++) for (let y = 0; y < 8; y++) b.px(x, y, dith(P('#7d6a78', '#b5a4a0', '#e8d9c4', '#fff3dc'), .8 - y / 9 + (hash(x >> 3, 2) - .5) * .3 - (x % 14 === 0 ? .4 : 0), x, y)); A.grass(b, 0, 400, 8, 26, 3, LEAF.slice(1), PADAUK); const pv = new Buf(400, 150); A.paving(pv, 0, 90, P('#8a5a5a', '#b9806a', '#dca985', '#f3cda0', '#ffe6bd'), 2); b.blit(pv, 0, 26); A.grass(b, 0, 400, 104, 260, 9, LEAF, [C('#ff8fb0'), C('#ffffff'), PADAUK[0]]); }));
  L(F, gr, -20, 466 + Y);
  const tr = once('s1tr', () => [A.tree(190, 250, 61, LEAF, PADAUK), A.tree(170, 230, 77, LEAF, PADAUK)]);
  L(F, tr[0], -98, 256 + Y * 1.05, swayTree(t, 0, 250, 9)); L(F, tr[1], 282, 278 + Y * 1.05, swayTree(t, 2, 230, 9));
  birds(F, t, 7, 40, 130 + cam * .6, C('#4a3a6a'));
  // cast
  const G = 540 + Y, hop = (a, n = 3) => { const k = t - a; return k > 0 && k < n * .42 ? Math.abs(Math.sin(k / .42 * Math.PI)) * 16 : 0; };
  const land = 1.95, sq = t > land ? .34 * Math.exp(-(t - land) * 7) * Math.cos((t - land) * 22) : 0, quake = t > land ? Math.exp(-(t - land) * 6) : 0;
  const cel = t > 3.1, h1 = hop(3.2, 5), h2 = hop(3.35, 5), h3 = hop(3.25, 5), jolt = t > land && t < land + .35 ? Math.sin((t - land) / .35 * Math.PI) * 18 : 0;
  const lookUp = t < land ? -1 : 0;
  draw(F, human, { ...cast.padauk, t, look: t < land ? [-.6, lookUp] : [-.3, 0], blink: blink(t, 1), eye: t < land + .4 ? 'wow' : cel ? 'happy' : 'big', mouth: t < land + .3 ? 'o' : cel ? 'open' : 'smile', talk: Math.abs(Math.sin(t * 9)), armL: [key(t, [[land, 12], [land + .2, 70], [3, 20]]), 20], armR: cel ? [150 + Math.sin(t * 10) * 14, 10] : [20, 20], armsUp: cel, squash: -h2 * .006 }, 322, G - h2 - jolt, { air: h2 + jolt });
  draw(F, human, { ...cast.pauk, t, look: t < land ? [.6, lookUp] : [.2, 0], blink: blink(t), eye: t < land + .3 ? 'wow' : 'big', mouth: t < land + .2 ? 'o' : cel ? 'open' : 'tooth', tooth: 1, talk: Math.abs(Math.sin(t * 9 + 1)), armL: cel ? [150 + Math.sin(t * 10 + 1) * 14, 10] : [16, 14], armR: cel ? [140 - Math.sin(t * 10) * 14, 10] : [16, 14], armsUp: cel, lean: -quake * .15 }, 52, G + 4 - h1 - jolt * 1.1, { air: h1 + jolt });
  // Shwe Yoe parachutes in
  const wob = Math.sin(t * 4.2) * (t < land ? 1 : 0), sx = 180 + wob * 24 * (1 - prog(t, 1, land)), sy = t < land ? key(t, [[0, 330], [land, 546]], k => k) - 0 : G + 6, dance = t > 2.6 ? Math.sin(t * Math.PI * 2) : 0, spin = t * 7 + key(t, [[5.4, 0], [7.5, 26]], inCubic);
  draw(F, human, { ...cast.shwe, t, lean: t < land ? wob * .16 : dance * .1, squash: sq, feet: t < land ? [6 + Math.sin(t * 22) * 7, 6 - Math.sin(t * 22) * 7] : [Math.max(0, dance) * 9, Math.max(0, -dance) * 9], armL: t < land ? [120 + Math.sin(t * 20) * 25, 10] : [60 + dance * 40, 50], armR: [152, 14], armsUp: true, handR: b => { b.rot(-wob * .1); K.parasol(b, spin, 40, 34); } }, sx, sy + (t > land ? -Math.abs(dance) * 3 : 0), { w: 240, h: 270, air: t < land ? G + 6 - sy : 0, shadow: t < 1.2 ? 0 : 1, oy: 246 });
  // Chin-Chin peeks from bushes then bounces out
  const cc = ss(t, 2.5, 3.1), cy = Math.sin(clamp((t - 2.5) / .6) * Math.PI) * 40;
  if (t > 2.45) draw(F, chinthe, { t, blink: blink(t, 2), mouth: cel ? 'open' : 'tongue', talk: Math.abs(Math.sin(t * 10)), squash: t > 3.1 ? .25 * Math.exp(-(t - 3.1) * 7) * Math.cos((t - 3.1) * 20) : -.12 * Math.sin(cc * Math.PI) }, lerp(210, 238, cc), lerp(660, 604, cc) + Y - cy - h3 * .6, { air: cy + h3 * .6, sw: 36 });
  if (t > 3.0) { const r = Math.sin((t - 3) * 5.4) * .55 * Math.exp(-(t - 3) * .35); draw(F, K.doll, { t, roll: r }, lerp(-40, 116, outCubic((t - 3) / .9)), 606 + Y); }
  fx(F, b => { if (t > land) splash(b, 180, G + 4, (t - land) / .55, 18, 95, 4, [C('#f3cda0'), C('#fff0d0'), C('#dca985')]); });
  const bu = once('s1bu', () => bushRow(420, 5, P('#0b2430', '#103a3e', '#1a5a40', '#2f8444', '#62ad48', '#a8d65c'), [C('#ff6f91'), C('#ffd0dc')]));
  L(F, bu, -30, 592 + Y * 1.2, { sway: y => Math.sin(t * 2 + y * .05) * 4 * (1 - y / 90) });
  petals(F, t, 26, PADAUK);
}
// ---------- 2. 1857: royal procession ----------
function s2(F, t) {
  L(F, once('s2sky', () => A.sky([[0, '#3f6fc0'], [.3, '#7db4e6'], [.55, '#ffe2ae'], [.72, '#ffc873'], [1, '#ff9f5c']])), 0, 0);
  glow(F, 86, 215, 130, C('#ffd27a'), .5);
  const cl = once('s2cl', () => [A.cloud(200, 60, 31, P('#d99a9a', '#ffc4a0', '#ffe0b0', '#fff6dc', '#ffffff')), A.cloud(140, 46, 37, P('#d99a9a', '#ffc4a0', '#ffe0b0', '#fff6dc', '#ffffff'))]);
  L(F, cl[0], 170 - t * 6, 156); L(F, cl[1], -10 - t * 4, 200);
  const cx = t * 34;
  L(F, once('s2h', () => A.hills(560, 170, 11, P('#7a6a9a', '#9a80a4', '#c09aa6', '#e2b9a0', '#ffd9a0'), 70, 90)), -20 - cx * .1, 262);
  // palace under construction
  const pal = once('s2pal', () => mk(760, 280, b => {
    for (let i = 0; i < 20; i++) b.blit(i % 3 ? A.tree(84, 90, i + 90, P('#2a3a3a', '#3a5a40', '#5a8044', '#8aa84a', '#c8cf62', '#ffe88a')) : A.palm(80, 120, i + 7, P('#2a3a3a', '#3a5a40', '#5a8044', '#8aa84a', '#c8cf62', '#ffe88a')), i * 40 - 20, i % 3 ? 150 : 122);
    A.wall(b, 0, 760, 280, 40); A.pyatthat(b, 90, 222, 80, 3, { wh: 22 }); A.pyatthat(b, 470, 222, 96, 4, { wh: 24 }); A.pyatthat(b, 250, 236, 150, 7, { wh: 34 }); A.pyatthat(b, 650, 222, 84, 3, { wh: 22 });
    // bamboo scaffolding and tiny builders
    const BM = P('#7a5a2a', '#c0953f', '#ecd07a'); for (let i = 0; i < 6; i++) { b.cap(412 + i * 23, 246, 412 + i * 23, 108, 1.5, 1.5, BM[1]); b.line(411 + i * 23, 246, 411 + i * 23, 108, BM[2]); } for (let i = 0; i < 6; i++) { b.cap(406, 118 + i * 24, 534, 118 + i * 24, 1.3, 1.3, BM[1]); b.line(406, 117 + i * 24, 534, 117 + i * 24, BM[2]); } for (let i = 0; i < 5; i++) b.cap(412 + i * 23, 214, 435 + i * 23, 166, 1, 1, BM[0]);
  }));
  const px = -30 - cx * .45; L(F, pal, px, 210);
  fx(F, b => { for (let i = 0; i < 4; i++) { const x = px + 424 + i * 29, y = 210 + 117 + (i % 3) * 24, h = Math.abs(Math.sin(t * 6 + i)); b.rect(x - 3, y - 12, 7, 8, [C('#3f86cf'), C('#d6453d'), C('#58a852'), C('#e08b20')][i]); b.ell(x, y - 16, 4, 4, C('#f0b077')); b.rect(x - 4, y - 21, 8, 3, C('#ff6f91')); b.rect(x - 3, y - 4, 2, 4, C('#b5653f')); b.rect(x + 2, y - 4, 2, 4, C('#b5653f')); b.cap(x + 3, y - 10, x + 9, y - 10 - h * 8, 1, 1, C('#f0b077')); b.rect(x + 7, y - 15 - h * 8, 6, 4, C('#5a5a7a')); } });
  const gr = once('s2gr', () => mk(1000, 170, b => { A.grass(b, 0, 1000, 0, 30, 5, P('#3a5a40', '#5a8044', '#8aa84a', '#c8cf62', '#ffe88a'), [C('#ff8f5a'), C('#ffffff')]); for (let y = 26; y < 120; y++) for (let x = 0; x < 1000; x++) { const e = y < 30 || y > 116, n = Math.sin(x * .03 + y * .4) * .06 + (hash(x >> 2, y >> 1) - .5) * .2; b.px(x, y, dith(P('#9a5a48', '#c98058', '#e8ab72', '#fbd096', '#ffe9bd'), e ? .25 : .62 + n - Math.abs(y - 72) / 260, x, y, .6)); } const r = rng(4); for (let i = 0; i < 64; i++) b.ball(r() * 1000, 34 + r() * 80, 2 + r() * 3, 1.5 + r() * 2, P('#8a5a5a', '#c99a80', '#f3d9b0')); A.grass(b, 0, 1000, 118, 170, 15, P('#2a3a3a', '#3a5a40', '#5a8044', '#8aa84a', '#c8cf62'), [C('#ff6f91'), PADAUK[0]]); }));
  L(F, gr, -cx, 484);
  // onlookers
  for (let i = 0; i < 14; i++) { const x = 80 + i * 62 - cx; if (x > -60 && x < 420) draw(F, human, { ...K.extra(i + 1), t: t + i, armL: [150 + Math.sin(t * 8 + i) * 18, 10], armR: i % 2 ? [140 - Math.sin(t * 8 + i) * 18, 10] : [14, 14], armsUp: true }, x, 518, { s: .72, air: 0 }); }
  const w = t * 5, tr = key(t, [[3.6, 0], [4.3, 1], [5.6, 1], [6.2, .2]]), ey = 584;
  // flag bearer
  draw(F, human, { ...cast.padauk, t, walk: w * 1.2, blink: blink(t), look: [.3, 0], mouth: 'cat', armR: [140, 20], armsUp: true, armL: [30 + Math.sin(w) * 10, 20], handR: b => { b.cap(0, 20, 0, -62, 1.4, 1.4, C('#7a4730')); b.shape(0, -62, 34, -36, (x, y) => { const f = Math.sin(x * .2 - t * 8) * 2.4; return y > -60 + f && y < -40 + f && x < 34 - Math.abs(y + 50 - f) * .5; }, (x, y, X, Y) => { const f = Math.sin(x * .2 - t * 8) * 2.4; return Math.abs(y + 58.5 - f) < 1 || Math.abs(y + 41.5 - f) < 1 ? GOLD[4] : dith(P('#8f2338', '#d6453d', '#ff6f4a'), .55 + Math.cos(x * .2 - t * 8) * .3, X, Y); }); b.ell(0, -63, 2.4, 2.4, GOLD[4]); } }, 44, 560, { w: 240, h: 230 });
  // the king aboard (drawn first so the howdah hides his legs)
  const ex = 150 + Math.sin(t * .8) * 4, eb = Math.sin(w * 2) * 1.4;
  draw(F, human, { ...cast.king, t, blink: blink(t, 1.4), look: [.4, .1], armR: [115 + Math.sin(t * 5) * 14, 40], armL: [20, 30], armsUp: true }, ex - 8, ey - 82 + eb, { s: .86, h: 230, shadow: 0 });
  fx(F, b => { b.tr(ex - 38, ey - 100 + eb); b.rot(Math.sin(t * 2.4) * .05); b.sc(.92); K.parasol(b, t * 1.5, 34, 88, [C('#ffffff'), C('#f7efe0'), GOLD[4]]); b.finish({}); });
  draw(F, K.elephant, { t, walk: w, trunk: tr, blink: blink(t, .6) }, ex, ey, { w: 300, h: 250, sw: 62, ox: 130 });
  // Ko Pauk leads, then the trunk boops him
  const boop = t > 4.2 ? outElastic(clamp((t - 4.2) / 1.1)) : 0, up = boop ? Math.sin(clamp((t - 4.2) / .8) * Math.PI) * 34 : 0;
  draw(F, human, { ...cast.pauk, t, walk: boop && up > 1 ? undefined : w * 1.25, blink: blink(t, .3), look: t > 3.5 ? [-.9, -.2] : [.4, 0], eye: t > 4.15 && t < 5.4 ? 'wow' : 'big', mouth: t > 4.15 && t < 5.4 ? 'o' : 'tooth', armL: up > 1 ? [130 + Math.sin(t * 30) * 20, 10] : [30 - Math.sin(w * 1.25) * 24, 20], armR: up > 1 ? [130 - Math.sin(t * 30) * 20, 10] : [30 + Math.sin(w * 1.25) * 24, 20], feet: [Math.max(0, Math.sin(t * 25)) * 8, Math.max(0, -Math.sin(t * 25)) * 8], lean: up * .006 }, 300 + boop * 18, 600 - up, { air: up });
  draw(F, chinthe, { t, walk: w * 1.7, blink: blink(t, 2.1), look: [.5, 0] }, 92 + Math.sin(t * 1.3) * 10, 618, { s: .82, sw: 34 });
  fx(F, b => { for (let i = 0; i < 22; i++) { const q = (t * .9 + i / 22) % 1, k = Math.floor(t * .9 + i / 22); const x = ex - 60 + hash(i, k) * 170 - q * 60, y = 588 - q * 18 + hash(i, 3) * 18, r = (1 - q) * 4; b.ell(x, y, r * 1.3, r, C('#ffe9bd', 150)); } });
  petals(F, t, 30, [C('#ff8fb0'), C('#ffffff'), PADAUK[0]], 4, -26);
}
// ---------- 3. Kuthodaw: the biggest book ----------
function s3(F, t) {
  L(F, once('s3sky', () => A.sky([[0, '#2f6fd0'], [.35, '#5fa8ee'], [.7, '#b5e2fb'], [1, '#f0fbff']])), 0, 0);
  const cl = once('s3cl', () => [A.cloud(230, 80, 41, DAYC), A.cloud(150, 50, 47, DAYC), A.cloud(180, 60, 53, DAYC)]);
  L(F, cl[0], -60 - t * 5, 206); L(F, cl[1], 210 - t * 7, 176); L(F, cl[2], 190 - t * 4, 250);
  const cx = t * 46;
  L(F, once('s3t', () => mk(560, 120, b => { for (let i = 0; i < 21; i++) b.blit(A.tree(84, 90, i + 130), i * 28 - 20, 20 + (i % 3) * 6); })), -20 - cx * .14, 304);
  L(F, once('s3g', () => mk(200, 220, b => A.stupa(b, 100, 216, 206, 150))), 96 - cx * .16, 186);
  const row = (k, s, n, gap) => once(k, () => mk(n * gap, Math.ceil(112 * s), b => { for (let i = 0; i < n; i++) A.shrine(b, gap * (i + .5), Math.ceil(110 * s), s); }));
  const r1 = row('s3a', .62, 18, 38), r2 = row('s3b', .95, 14, 58), r3 = row('s3c', 1.42, 13, 92);
  L(F, r1, -20 - cx * .3, 402 - 69); L(F, once('s3l1', () => mk(420, 40, b => A.grass(b, 0, 420, 0, 40, 8, LEAF.slice(1)))), -10, 400);
  L(F, r2, -30 - cx * .55, 440 - 104); L(F, once('s3l2', () => mk(420, 60, b => A.grass(b, 0, 420, 0, 60, 9, LEAF.slice(1), [C('#ffffff'), C('#ff8fb0')]))), -10, 436);
  L(F, r3, -50 - cx * .95, 492 - 156);
  const fl = once('s3f', () => mk(720, 160, b => { for (let y = 0; y < 160; y++) { const d = 1 + y / 40; for (let x = 0; x < 720; x++) { const c = Math.floor(x / 24), r = Math.floor(Math.sqrt(y) * 1.5), e = x % 24 === 0 || Math.floor(Math.sqrt(y + 1) * 1.5) !== r; b.px(x, y, dith(P('#8a86b0', '#b7b4d3', '#dcdaea', '#f5f2f5', '#ffffff'), ((c + r) & 1 ? .82 : .58) - (e ? .22 : 0) - (y < 4 ? .3 : 0) + (hash(x, y) - .5) * .05, x, y, .5)); } } }));
  L(F, fl, -(cx * 1.15 % 336), 490);
  birds(F, t, 6, 90, 190, C('#ffffff'));
  const w = t * 6.5, tow = Math.sin(t * 2.6) * .1 + Math.sin(t * 5.1) * .03, tip = ss(t, 5.3, 6.3) * 0;
  // Shwe Yoe dusts, Padauk points
  draw(F, human, { ...cast.shwe, t, walk: w * .9, armL: [40 + Math.sin(w) * 30, 30], armR: [100 + Math.sin(t * 14) * 30, 30], armsUp: true, handR: b => { b.rot(Math.sin(t * 14) * .4 + .5); b.cap(0, 6, 0, -16, 1.4, 1.4, TEAK[3]); for (let i = -4; i <= 4; i++) b.cap(0, -16, i * 2.4, -31 + Math.abs(i), 1.6, 2, i % 2 ? C('#ff8fb0') : C('#ffc0d0')); } }, 56, 552, { h: 230 });
  draw(F, human, { ...cast.padauk, t, walk: w, look: [-.6, -.2], blink: blink(t, .4), mouth: 'open', talk: Math.abs(Math.sin(t * 8)), armL: [105 + Math.sin(t * 4) * 8, 20], armsUp: true, armR: [25, 30] }, 306, 556);
  // Ko Pauk with a teetering tower of books
  draw(F, human, { ...cast.pauk, t, walk: w * 1.1, look: [0, -1], eye: 'wow', mouth: 'wavy', lean: -tow * .5, reach: 1.75, armL: [150, 22], armR: [150, 22], handL: null, headX: 0 }, 180, 566, { h: 200 });
  fx(F, b => {
    b.tr(180 + tow * 40, 566 - 96 + -Math.abs(Math.cos(w * 1.1)) * 2.6); let x = 0; const cs = ['#d6453d', '#3f86cf', '#ffc23d', '#58a852', '#b04a9a', '#ff8a4a', '#2aa79a'];
    for (let i = 0; i < 7; i++) { const lag = Math.sin(t * 2.6 - i * .28) * .1 + Math.sin(t * 5.1 - i * .3) * .03, W2 = 21 - (i % 3) * 2, c = C(cs[i]); x += lag * i * 3.4; b.push(); b.tr(x, -i * 10 - 10); b.rot(lag * 1.1); b.rect(-W2, -9.4, W2 * 2, 9.4, c); b.rect(-W2 + 3, -7.4, W2 * 2 - 3, 5.4, C('#fff6dc')); b.rect(-W2 + 3, -5.2, W2 * 2 - 3, 1, C('#d9c69a')); b.rect(-W2, -9.4, 5, 9.4, mix(c, C('#2a1430'), .25)); b.rect(-W2 + 1, -6, 3, 3, GOLD[4]); b.pop(); } b.finish({});
  });
  const dz = t > 3.6; draw(F, chinthe, { t, walk: w * 1.6, dizzy: dz, tilt: dz ? Math.sin(t * 5) * .16 : 0, mouth: dz ? 'tongue' : 'open', talk: Math.abs(Math.sin(t * 13)), hat: b => { if (!dz) for (const q of [-1, 1]) { b.shape(q * 10.5 - 9, -7, q * 10.5 + 9, 11, (x, y) => { const d = Math.hypot(x - q * 10.5, y - 2); return d < 9 && d > 7; }, C('#2a1430')); } if (!dz) b.cap(-2, 1, 2, 1, 1, 1, C('#2a1430')); } }, 238, 618, { sw: 34, s: .92 });
  if (dz) fx(F, b => { for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; sparkle(b, 250 + Math.cos(a) * 32, 526 + Math.sin(a) * 9, 3, C('#ffd34f')); } });
  petals(F, t, 14, [C('#ffffff'), C('#ffd0dc')], 9, -20);
  const n = Math.round(1 + 728 * outCubic((t - .7) / 1.7));
  if (t > .65 && t < 5) { const b = T.label(String(n), 56 / 3, '#ffb52e', { top: '#ffe36b', r: 1 }), k = outBack(clamp((t - .65) / .35)) * clamp((4.95 - t) / .2), s = 12 * Math.max(.05, k); comp(F, b, 540 - b.w * s / 2, 905 - b.h * s / 2, { s }); }
}
// ---------- 4. Thingyan ----------
function s4(F, t) {
  L(F, once('s4sky', () => A.sky([[0, '#1f86d8'], [.35, '#4fb8f2'], [.7, '#aee9fb'], [1, '#fff6d8']])), 0, 0);
  const cl = once('s4cl', () => [A.cloud(210, 70, 61, DAYC), A.cloud(160, 54, 67, DAYC)]); L(F, cl[0], -70 + t * 5, 190); L(F, cl[1], 230 + t * 4, 220);
  L(F, once('s4bk', () => mk(420, 190, b => { for (let i = 0; i < 15; i++) b.blit(i % 4 === 2 ? A.palm(84, 130, i + 60) : A.tree(90, 110, i + 160, LEAF, i % 2 ? PADAUK : null), i * 28 - 30, i % 4 === 2 ? 26 : 56); A.wall(b, 0, 420, 190, 34); A.pyatthat(b, 36, 156, 56, 3, { wh: 12 }); A.pyatthat(b, 384, 156, 56, 3, { wh: 12 }); })), -30, 240);
  L(F, once('s4hd', () => bushRow(420, 33, LEAF, PADAUK)), -30, 412);
  // pandal stage
  L(F, once('s4st', () => mk(340, 340, b => { b.tr(0, 80); const oy = 80;
    b.rect(18, 60, 304, 128, (x, y, X, Y) => dith(P('#8f1f5a', '#c4337a', '#ee5a92', '#ff8fb0'), .5 + Math.sin(x * .24) * .32 - (y - 60) / 500, X, Y));
    for (const [x, y, r] of [[170, 118, 44]]) { for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; b.poly([[x + Math.cos(a - .13) * r * .9, y + Math.sin(a - .13) * r * .9], [x + Math.cos(a) * r * 1.42, y + Math.sin(a) * r * 1.42], [x + Math.cos(a + .13) * r * .9, y + Math.sin(a + .13) * r * .9]], GOLD[i % 2 ? 4 : 3]); } b.ell(x, y, r, r, C('#fff3c0')); b.ell(x, y, r - 4, r - 4, C('#ff9a3c')); b.ell(x, y, r - 9, r - 9, C('#ffd34f')); }
    for (const x of [18, 100, 240, 322]) { b.rect(x - 6, 40, 12, 150, (a, y, X, Y) => ((Math.floor((y + a * .8) / 9)) & 1) ? dith(GOLD, .75 - (a - x) / 26, X, Y) : dith(P('#0f5a6a', '#1f8f86', '#4fc4a8'), .6 - (a - x) / 20, X, Y)); b.rect(x - 9, 184, 18, 7, GOLD[3]); b.rect(x - 8, 40, 16, 6, GOLD[4]); }
    for (let i = 0; i < 60; i++) { const u = i / 59 * 2 - 1, x = 170 + u * 164, y = 46 - 26 * Math.cos(u * 1.4) + Math.pow(Math.abs(u), 6) * -12; b.cap(x, y, x, y + 14, 3.4, 3.4, C(i % 6 < 3 ? '#177a80' : '#2aa79a')); b.ell(x, y - 3, 3, 3, GOLD[4]); b.ell(x, y + 17, 2.6, 3.6, GOLD[3]); } for (const [x, y, r] of [[170, 4, 20], [96, 14, 12], [244, 14, 12], [30, 26, 10], [310, 26, 10]]) { b.poly([[x - r, y + 12], [x - r * .62, y - r * .4], [x - r * .3, y], [x, y - r * 1.9], [x + r * .3, y], [x + r * .62, y - r * .4], [x + r, y + 12]], (a, c, X, Y) => dith(GOLD, .85 - (c - y + r) / r * .22 - (a - x) / r * .16, X, Y)); b.ell(x, y + 3, r * .32, r * .32, C('#d6453d')); b.ell(x - 1, y + 2, r * .14, r * .14, C('#ffb0b8')); }
    b.rect(4, 190, 332, 68, (x, y, X, Y) => { const u = ((x + 200) % 34) - 17, v = y - 224, d = Math.abs(u) * 1.1 + Math.abs(v); return y < 195 ? GOLD[(X % 6 < 3) ? 4 : 3] : d < 12 ? GOLD[4] : d < 16 ? C('#fff3dc') : dith(P('#0f4a7a', '#1f6fb0', '#3f9ad8'), .7 - (y - 190) / 90, X, Y); });
    for (let i = 0; i < 22; i++) { const x = 24 + i * 14; for (let j = 0; j < 3; j++) { b.ell(x + (j - 1) * 4, 62 + (j === 1 ? 5 : 0), 3.6, 3.4, PADAUK[j]); } b.line(x, 66, x, 74, LEAF[3]); }
  })), 10, 156);
  fx(F, b => { A.bunting(b, -6, 236, 180, 246, 26, t, [C('#ff5a7a'), C('#ffd34f'), C('#4fc4a8'), C('#ffffff'), C('#7d5ae0')], 10); A.bunting(b, 180, 246, 368, 232, 28, t + 1, [C('#ffd34f'), C('#4fb4ea'), C('#ff5a7a'), C('#8ad45a'), C('#ffffff')], 10); });
  // stage dancers
  for (let i = 0; i < 4; i++) { const s = Math.sin(t * Math.PI * 2 + i * .5); draw(F, human, { ...K.extra(i * 2 + 1), t: t + i, lean: s * .1, armL: [95 + s * 45, 50], armR: [95 - s * 45, 50], armsUp: true, feet: [Math.max(0, s) * 6, Math.max(0, -s) * 6] }, 62 + i * 78, 432 - Math.abs(s) * 3, { s: .68 }); }
  L(F, once('s4gr', () => mk(360, 170, b => { A.paving(b, 0, 170, P('#4a7a9a', '#6fa6bd', '#9accd4', '#c9eae4', '#f2fff5'), 7); })), 0, 486);
  // wet street reflections
  { const Y0 = 494; for (let y = Y0; y < 640; y++) { const sy = Math.round(2 * Y0 - y * 1 + 0); const off = Math.round(Math.sin(y * .5 - t * 4) * 2); for (let x = 0; x < W; x++) { const n = Math.sin(x * .045 + 1.7) + Math.sin(y * .11 + x * .021); if (n < .15) continue; const sx = clamp(x + off, 0, W - 1), c = F[sy * FW * S + sx * S + 1]; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = (y * S + j) * FW + x * S + i; F[q] = mix(F[q], c, .36); } } } }
  const hit = 3.0, slide = t > hit ? outCubic((t - hit) / 1.6) : 0, wet = t > hit && t < 5.2, D = Math.sin(t * Math.PI * 2), D2 = Math.cos(t * Math.PI * 2);
  // Shwe Yoe dance: the star of every parade
  draw(F, human, { ...cast.shwe, t, lean: D * .14, tilt: -D * .2, feet: [Math.max(0, D) * 13, Math.max(0, -D) * 13], armL: [80 + D2 * 40, 60], armR: [140 + D * 14, 20], armsUp: true, handR: b => { b.rot(-D * .2); K.parasol(b, t * 6, 34, 34); } }, 176 + D2 * 9, 552 - Math.abs(D) * 6, { w: 240, h: 280, air: Math.abs(D) * 6 });
  // Padauk with silver bowl
  const th = t < 2.4 ? 0 : key(t, [[2.4, 0], [2.75, -.6], [3.02, 1], [3.7, 0], [5.6, 0], [5.9, -.6], [6.15, 1], [6.8, 0]]);
  draw(F, human, { ...cast.padauk, t, blink: blink(t), look: [.6, 0], eye: th > .4 ? 'happy' : 'big', mouth: 'open', talk: .5 + th * .5, lean: th * .16, armL: [30, 60], armR: [70 + th * 38, 24 - th * 10], armsUp: true, handR: b => { b.rot(th * .8 + .1); b.shape(-13, -6, 13, 9, (x, y) => y > -5 && (x / 13) ** 2 + ((y + 5) / 13) ** 2 < 1, (x, y, X, Y) => dith(P('#5d6a8a', '#9fb0c8', '#dbe6f0', '#ffffff'), .55 - x / 26 + (Math.sin(x) > .6 ? .2 : 0), X, Y)); b.rect(-14, -7, 28, 3, C('#ffffff')); if (th < .3) b.ell(0, -7, 11, 2, WAT[2]); } }, 50, 566, { w: 230 });
  // Ko Pauk: soaked
  draw(F, human, { ...cast.pauk, t, look: [-.4, 0], blink: blink(t, 1), eye: wet ? 'squeeze' : 'big', mouth: wet ? 'open' : 'tooth', tooth: 1, talk: 1, lean: wet ? .3 * (1 - slide * .5) + Math.sin(t * 30) * .02 : D * .05, armL: wet ? [130 + Math.sin(t * 24) * 15, 10] : [70 + D * 30, 60], armR: wet ? [130 - Math.sin(t * 24) * 15, 10] : [70 - D * 30, 60], armsUp: true, flop: wet ? 6 : 0 }, 270 + slide * 34 - ss(t, 5.4, 6.2) * 24, 572, {});
  // Chin-Chin with rubber ring
  const ch = Math.abs(D) * 10; draw(F, chinthe, { t, blink: blink(t, 2), eye: 'big', mouth: 'open', talk: Math.abs(D2), wag: 12, squash: -.04 * Math.abs(D), hat: b => { b.cap(-20, -8, 20, -8, 2, 2, C('#1f6fb0')); for (const q of [-1, 1]) { b.ell(q * 9, -11, 8, 6, C('#1f6fb0')); b.ell(q * 9, -11, 6, 4.2, C('#9ff0ff')); b.line(q * 9 - 3, -13, q * 9, -13, C('#ffffff')); } } }, 128 + Math.sin(t * 1.7) * 14, 622 - ch, { air: ch, sw: 34, s: .95 });
  fx(F, b => {
    const jet = (x0, y0, vx, vy, seed, a = 0, z = 99) => { for (let i = 0; i < 120; i++) { const age = ((t * 1 + i / 120 * 1.3) % 1.3), born = t - age; if (born < a || born > z) continue; const j = hash(i, seed) - .5, g = 230, x = x0 + (vx + j * 26) * age, y = y0 + (vy + (hash(i, seed + 2) - .5) * 26) * age + g * age * age / 2; if (y > 600) continue; const r = .8 + age * 1.1 + hash(i, 8) * .9, vy2 = vy + g * age; b.cap(x, y, x - (vx + j * 26) * .022, y - vy2 * .022, r, r * .5, WAT[i % 4]); } };
    jet(-6, 330, 150 + Math.sin(t * 1.3) * 26, -170, 1); jet(366, 330, -150 + Math.sin(t * 1.1) * 26, -170, 4);
    jet(-10, 470, 330, -95, 7, hit - .35, hit + 1.1);
    for (const h of [3.02, 6.15]) { const q = t - h; if (q > 0 && q < .5) for (let i = 0; i < 40; i++) { const j = hash(i, 11), x = 96 + (180 + j * 190) * q, y = 488 + (-120 + hash(i, 12) * 90) * q + 300 * q * q; b.ell(x, y, 3.4 - q * 4 + j, 3 - q * 3 + j, WAT[i % 4]); } }
    if (t > hit && t < hit + 1.6) for (let i = 0; i < 3; i++) splash(b, 262 + slide * 34, 505, ((t - hit) * 2.2 + i / 3) % 1, 12, 130, i + 20, WAT);
    for (let i = 0; i < 16; i++) { const q = (t * 1.7 + hash(i)) % 1, k = Math.floor(t * 1.7 + hash(i)), x = hash(i, k) * 360, y = 520 + hash(i, k + 9) * 100; if (q < .6) { b.shape(x - 9, y - 4, x + 9, y + 4, (a, c) => { const d = Math.hypot((a - x) / 2.4, c - y), r = q * 6; return d < r && d > r - 1; }, WAT[1]); } b.line(x, y - 60 * (1 - q) - 8, x, y - 60 * (1 - q), WAT[2]); }
  });
  petals(F, t, 24, PADAUK, 14, 20);
}
// ---------- 5. Thadingyut ----------
const NIGHT = { tint: C('#8f86d8'), tintK: .5, rim: C('#ffcf7a') };
function s5(F, t) {
  L(F, once('s5sky', () => { const b = A.sky([[0, '#0c0b2e'], [.35, '#1e1a5a'], [.62, '#4a2c7c'], [.8, '#8a3f86'], [1, '#d8687a']]); const r = rng(9); for (let i = 0; i < 230; i++) { const x = r() * 360 | 0, y = Math.pow(r(), 1.4) * 400 | 0; b.px(x, y, r() > .6 ? C('#ffffff') : C('#9f9af0')); if (r() > .92) { b.px(x + 1, y, C('#c8c4ff')); b.px(x - 1, y, C('#c8c4ff')); b.px(x, y + 1, C('#c8c4ff')); b.px(x, y - 1, C('#c8c4ff')); } } return b; }), 0, 0);
  fx(F, b => { for (let i = 0; i < 16; i++) { const k = Math.sin(t * 3 + i * 1.9); if (k > .3) sparkle(b, hash(i, 3) * 360, 40 + hash(i, 4) * 240, k > .8 ? 3 : 1, C('#e8e4ff')); } b.ball(306, 176, 22, 22, P('#d8b870', '#ffe9a8', '#fff8dc', '#ffffff'), .3); b.ell(300, 170, 4, 3, C('#efd08a')); b.ell(312, 182, 5, 4, C('#efd08a')); });
  glow(F, 306, 176, 70, C('#ffe9a8'), .5);
  const cl = once('s5cl', () => [A.cloud(200, 50, 71, P('#2a2264', '#3f2f7e', '#5f4096', '#8a5aa8')), A.cloud(160, 44, 77, P('#2a2264', '#3f2f7e', '#5f4096', '#8a5aa8'))]); L(F, cl[0], -50 + t * 3, 232); L(F, cl[1], 220 + t * 4, 206);
  // fireworks
  fx(F, b => { const cs = [['#ff6f91', '#ffd0dc'], ['#ffd34f', '#fff6c0'], ['#6fe0d0', '#e0fff6'], ['#b98aff', '#efe0ff']]; for (let i = 0; i < 5; i++) { const per = 2.6, q = ((t + i * .55) % per) / 1.5, k = Math.floor((t + i * .55) / per); if (q > 1) continue; const x = 50 + hash(i, k + 2) * 260, y = 180 + hash(i, k + 5) * 90, c = cs[(i + k) % 4]; if (q < .25) { b.line(x, 400 - (400 - y) * q * 4, x, 408 - (400 - y) * q * 4, C('#fff6c0')); continue; } const z = (q - .25) / .75, R = 48 * outCubic(z * 1.2); for (let j = 0; j < 22; j++) { const a = j / 22 * 6.283, rr = R * (j % 2 ? 1 : .66), X = x + Math.cos(a) * rr, Y = y + Math.sin(a) * rr + z * z * 16; if (z > .7 && hash(j, Math.floor(t * 20)) > .5) continue; b.line(X, Y, X - Math.cos(a) * 6 * (1 - z), Y - Math.sin(a) * 6 * (1 - z), C(c[0])); b.rect(X - 1, Y - 1, 2, 2, C(c[1])); } } });
  const N = P('#120f34', '#1c1a4a', '#2a2a5e', '#3f3f72', '#5f5a80');
  L(F, once('s5tr', () => mk(420, 170, b => { for (let i = 0; i < 16; i++) b.blit(i % 3 ? A.tree(90, 110, i + 210, P('#0d0d2c', '#14183e', '#1e2c50', '#2f4460', '#5a5a70', '#a07a6a')) : A.palm(90, 140, i + 80, P('#0d0d2c', '#14183e', '#1e2c50', '#2f4460', '#5a5a70')), i * 27 - 30, i % 3 ? 60 : 30); })), -30, 270);
  glow(F, 180, 360, 170, C('#ff9a3c'), .42);
  L(F, once('s5p', () => mk(340, 250, b => { for (const [x, h, w] of [[40, 90, 52], [300, 90, 52], [88, 124, 70], [252, 124, 70]]) A.stupa(b, x, 236, h, w); A.stupa(b, 170, 244, 232, 176); b.rect(0, 234, 340, 14, (x, y, X, Y) => dith(WHITE, .5 + (X % 12 < 2 ? .3 : 0) - (y - 234) / 30, X, Y)); })), 10, 206);
  fx(F, b => { for (let i = 0; i < 40; i++) { const f = Math.sin(t * 11 + i * 2.3) * .8, x = 14 + i * 8.6; b.rect(x - 1, 438, 2, 5, C('#fff3dc')); b.ell(x, 435 + f * .3, 1.6, 3 + f * .6, C('#ffb52e')); b.ell(x, 436, 1, 1.6, C('#ffffff')); } for (let j = 0; j < 4; j++) for (let i = 0; i < 18 - j * 4; i++) { const w = 74 - j * 13, x = 180 + (i / (17 - j * 4) - .5) * 2 * w, y = 442 - 16 - j * 15; if (Math.sin(t * 6 + i * 2 + j) > -.6) b.rect(x, y, 2, 2, C('#fff6c0')); } });
  water(F, 454, 506, t, C('#3a2c78'), C('#1a1550'), .18, C('#ffd98a'), 1.2);
  L(F, once('s5gr', () => mk(360, 150, b => { for (let x = 0; x < 360; x++) for (let y = 0; y < 8; y++) b.px(x, y, dith(P('#3a2c5e', '#6a4a7e', '#b07a80', '#ffc890'), .7 - y / 12 - (x % 16 === 0 ? .3 : 0), x, y)); const p = new Buf(360, 142); A.paving(p, 0, 142, P('#2a2054', '#40306a', '#5f4480', '#8a5a88', '#c07f86'), 4); b.blit(p, 0, 8); })), 0, 500);
  glow(F, 180, 570, 150, C('#ff9a4a'), .3);
  // drifting sky lanterns
  const LP = [P('#a03a20', '#e8662a', '#ff9a3c', '#ffd070', '#fff3c0'), P('#8f1f4a', '#d83a6a', '#ff6f91', '#ffb0b8', '#fff0e8'), P('#7a5a10', '#d09a20', '#ffd34f', '#ffeb95', '#ffffff')];
  const sky = []; for (let i = 0; i < 15; i++) { const d = .35 + hash(i, 6) * .65, y = 520 - ((t * (13 + d * 16) + hash(i, 7) * 460) % 470), x = hash(i, 8) * 340 + 10 + Math.sin(t * .8 + i) * 10; sky.push([x, y, d, i]); } sky.sort((a, b) => a[2] - b[2]);
  for (const [x, y, d] of sky) if (y < 440 && y > 20) glow(F, x, y, 26 * d + 8, C('#ff9a3c'), .5 * clamp((440 - y) / 40));
  fx(F, b => { for (const [x, y, d, i] of sky) if (y < 440) { const r = 11 * d; b.push(); b.tr(x, y); b.rot(Math.sin(t * 1.4 + i) * .12); b.shape(-r, -r * 1.3, r, r * 1.2, (a, c) => { const w = c < -r * .4 ? Math.sqrt(Math.max(0, 1 - ((c + r * .4) / (r * .9)) ** 2)) : 1 - (c + r * .4) * .16 / r; return Math.abs(a) < r * w; }, (a, c, X, Y) => dith(LP[i % 3], .45 + (c / r) * .34 - Math.abs(a) / r * .2, X, Y)); b.rect(-r * .7, r * 1.1, r * 1.4, 1.6, C('#7a3020')); b.pop(); } });
  // hanging lantern garlands
  fx(F, b => { for (let i = 0; i < 6; i++) { const x = 12 + i * 67, y = 232 + Math.sin(i * 2.2) * 8 - (i === 2 || i === 3 ? 400 : 0), s = Math.sin(t * 1.8 + i) * .1; b.push(); b.tr(x, y - 60); b.rot(s); b.line(0, -240, 0, 40, C('#2a1a4a')); A.lantern(b, 0, 60, 13, LP[i % 3], .96 + Math.sin(t * 9 + i) * .04); b.pop(); } });
  for (const i of [0, 1, 4, 5]) glow(F, 12 + i * 67, 232, 38, C('#ff8a3c'), .4);
  const fl = Math.sin(t * 13) * .05 + .5;
  const candle = b => { b.rect(-2, -14, 4, 12, C('#fff3dc')); b.ell(0, -18 + Math.sin(t * 12) * .5, 2.4, 4.6, C('#ffb52e')); b.ell(0, -17, 1.3, 2.6, C('#ffffff')); };
  draw(F, human, { ...cast.shwe, t, tilt: Math.sin(t * 2) * .08, look: [0, -.4], eye: t > 3.8 ? 'wow' : 'derp', armL: [30, 80], armR: [40, 100], armsUp: true, handR: candle }, 58, 556, { h: 230, fin: NIGHT });
  draw(F, human, { ...cast.padauk, t, blink: blink(t), look: t > 3.4 ? [-.7, -1] : [-.2, 0], eye: t > 3.7 && t < 5.2 ? 'wow' : 'big', mouth: t > 3.7 ? 'o' : 'smile', armL: t > 3.7 ? [140 + Math.sin(t * 9) * 10, 10] : [35, 90], armR: [35, 90], armsUp: true, handR: candle }, 312, 562, { fin: NIGHT });
  // Ko Pauk is carried off by his lantern
  const lift = key(t, [[2.9, 0], [8.6, 178]], k => k * k * (3 - 2 * k)) + (t > 8.6 ? Math.sin((t - 8.6) * 1.4) * 4 : 0), kick = lift > 1 ? 1 : 0, kx = 186 + Math.sin(t * 1.6) * 12 * kick, ky = 570 - lift;
  glow(F, kx + 4, ky - 146, 74, C('#ff9a3c'), .5);
  draw(F, human, { ...cast.pauk, t, look: kick ? [0, 1] : [0, -.8], blink: kick ? 0 : blink(t, 2), eye: kick ? 'wow' : 'big', mouth: kick ? 'wavy' : 'tooth', feet: kick ? [Math.max(0, Math.sin(t * 16)) * 11, Math.max(0, -Math.sin(t * 16)) * 11] : 0, reach: 1.75, armL: [150, 24], armR: [150, 24], lean: Math.sin(t * 2.6) * .13 * kick, tilt: Math.sin(t * 2.6 - .6) * .1 * kick, backHand: b => { b.push(); b.tr(0, -74 + Math.sin(t * 2) * 1.5); b.shape(-32, -44, 32, 36, (a, c) => { const w = c < -6 ? Math.sqrt(Math.max(0, 1 - ((c + 6) / 37) ** 2)) * 31 : 31 - (c + 6) * .3; return Math.abs(a) < w; }, (a, c, X, Y) => { const r = Math.abs(((a / 12) % 1)) < .1; const m = Math.hypot(a, (c + 4)); return m < 11 && m > 8 ? C('#d83a3a') : m < 5 ? C('#d83a3a') : dith(LP[2], .55 + c * .009 - Math.abs(a) * .009 - (r ? .14 : 0) + Math.sin(t * 13) * .02, X, Y); }); b.rect(-20, 34, 40, 3, C('#7a3020')); b.ell(0, 33 + Math.sin(t * 14), 5, 7, C('#ffffff')); b.pop(); } }, kx, ky, { w: 220, h: 260, air: lift, oy: 236, fin: { ...NIGHT, tintK: .28 } });
  // Chin-Chin tries to hold on
  const jump = kick && t < 6.4 ? Math.abs(Math.sin((t - 3) * 4.2)) * 26 : 0; draw(F, chinthe, { t, look: [0, kick ? -1 : 0], eye: kick ? 'wow' : 'big', mouth: 'open', talk: Math.abs(Math.sin(t * 8)), tilt: kick ? -.18 : 0, squash: -jump * .004 }, 236, 620 - jump, { air: jump, sw: 34, s: .92, fin: NIGHT });
  draw(F, K.doll, { t, roll: Math.sin(t * 2.2) * .28 }, 112, 616, { fin: NIGHT, s: .9 });
  for (const [x, y] of [[90, 470], [334, 492]]) glow(F, x, y, 34, C('#ffb04a'), fl);
  fx(F, b => { for (let i = 0; i < 9; i++) { const x = 8 + i * 43, y = 632 - (i % 2) * 5; b.ell(x, y + 3, 7, 3, C('#7a3a2a')); b.ell(x, y + 1.6, 5.4, 1.8, C('#ffb52e')); b.ell(x, y - 3 + Math.sin(t * 12 + i) * .5, 1.8, 4, C('#ffd34f')); b.ell(x, y - 2, 1, 2, C('#ffffff')); } });
  for (let i = 0; i < 9; i++) glow(F, 8 + i * 43, 628, 20, C('#ff9a3c'), .4);
}
// ---------- 6. Chin-Chin news ----------
function s6(F, t) {
  L(F, once('s6bg', () => mk(360, 640, b => {
    for (let y = 0; y < 640; y++) for (let x = 0; x < 360; x++) { const d = Math.hypot(x - 180, y - 330) / 420, r = Math.floor(Math.atan2(y - 330, x - 180) / 6.2832 * 28) & 1; b.d[y * 360 + x] = dith(P('#15205a', '#1f3380', '#2b4ca8', '#3f74cc', '#62a4e4'), .82 - d * .8 + r * .1, x, y, .8); }
    // lattice shelves with crafts
    for (const x0 of [0, 304]) { b.rect(x0, 190, 56, 290, (x, y, X, Y) => dith(TEAK, .5 + (hash(X >> 3, Y) - .5) * .2, X, Y)); for (let i = 0; i < 4; i++) { b.rect(x0 + 5, 198 + i * 70, 46, 60, C('#24123a')); b.rect(x0 + 2, 256 + i * 70, 52, 5, TEAK[4]); } }
    A.stupa(b, 28, 256, 50, 34); b.push(); b.tr(28, 326); b.sc(.8); K.doll(b, {}); b.pop(); b.ball(28, 384, 13, 12, P('#7a2a1a', '#b84a2a', '#e8783a')); b.rect(23, 364, 10, 10, C('#b84a2a')); b.push(); b.tr(332, 256); b.sc(.8); K.doll(b, { roll: .2 }); b.pop(); A.stupa(b, 332, 326, 50, 34); A.lantern(b, 332, 366, 14, P('#a03a20', '#e8662a', '#ff9a3c', '#ffd070')); b.push(); b.tr(28, 466); b.sc(.62); K.parasol(b, .4, 26, 38); b.pop(); b.push(); b.tr(332, 466); b.sc(.62); K.parasol(b, 1, 26, 38, [C('#3f9ad8'), C('#ffffff'), C('#ffd34f')]); b.pop();
  })), 0, 0);
  const pal = [C('#62a4e4', 120)]; fx(F, b => { for (let i = 0; i < 12; i++) { const y = ((i * 60 - t * 24) % 720 + 720) % 720 - 40, x = hash(i, 2) * 360; b.push(); b.tr(x, y); b.rot(t * .4 + i); b.rect(-5, -5, 10, 10, pal[0]); b.pop(); } });
  // the big screen
  const scr = memo.scr || (memo.scr = new Buf(240, 176)); scr.clear(); scr.blit(once('s6scr', () => mk(240, 176, b => { const s = A.sky([[0, '#4fa0e8'], [.6, '#bfe6fa'], [1, '#fff0c8']], 176, 240); b.blit(s, 0, 0); b.blit(A.cloud(100, 34, 5, DAYC), 6, 18); b.blit(A.cloud(80, 30, 9, DAYC), 160, 30); for (let i = 0; i < 8; i++) b.blit(A.tree(60, 70, i + 300), i * 32 - 20, 84); A.pyatthat(b, 120, 150, 120, 5, { wh: 40, roof: GOLD.slice(1), wall: GOLD.slice(1), trim: P('#94481a', '#cf7a1e', '#ffd34f', '#fff2a8', '#fff2a8', '#ffffff') }); A.wall(b, 0, 240, 158, 12, WHITE); b.rect(0, 156, 240, 20, (x, y, X, Y) => dith(P('#b9806a', '#dca985', '#f3cda0'), hash(X >> 2, Y), X, Y)); const BM = P('#7a5a2a', '#c0953f', '#ecd07a'); for (let i = 0; i < 9; i++) { b.cap(56 + i * 16, 156, 56 + i * 16, 60 + Math.abs(i - 4) * 9, 1.2, 1.2, BM[1]); } for (let i = 0; i < 5; i++) { const w = 66 - Math.max(0, 1 - i) * 24; b.cap(120 - w, 74 + i * 18, 120 + w, 74 + i * 18, 1.2, 1.2, BM[2]); } })), 0, 0);
  for (let i = 0; i < 4; i++) { const x = 76 + i * 28 + Math.sin(t * .7 + i * 2) * 6, y = 92 + (i % 3) * 18, a = Math.sin(t * 7 + i * 1.4); scr.rect(x - 4, y - 10, 8, 10, [C('#ff8a4a'), C('#3f9ad8'), C('#58a852'), C('#e8488a')][i]); scr.ell(x, y - 14, 5, 5, C('#f0b077')); scr.rect(x - 5, y - 20, 10, 4, C('#ffd34f')); scr.cap(x + 3, y - 8, x + 9, y - 9 - a * 5, 1.2, 1.2, C('#f0b077')); scr.rect(x + 8, y - 13 - a * 5, 5, 5, C('#fff2a8')); }
  for (let y = 0; y < 176; y += 4) for (let x = 0; x < 240; x++) scr.d[y * 240 + x] = mix(scr.d[y * 240 + x], C('#10204a'), .1);
  const fr = once('s6fr', () => mk(260, 196, b => { b.rect(0, 0, 260, 196, GOLD[2]); b.rect(2, 2, 256, 192, GOLD[4]); b.rect(6, 6, 248, 184, C('#2a1430')); for (let i = 0; i < 26; i++) b.rect(4 + i * 10, 2, 4, 3, GOLD[5]); })); L(F, fr, 50, 226); L(F, scr, 60, 236); glow(F, 180, 330, 180, C('#7fc4ff'), .1);
  // Chin-Chin, serious journalist
  const talk = Math.abs(Math.sin(t * 11)) * Math.abs(Math.sin(t * 2.3 + .5)), nod = Math.sin(t * 5) * 1.5, slip = t > 4.4 && t < 5.2 ? Math.sin((t - 4.4) / .8 * Math.PI) : 0;
  draw(F, chinthe, { t, blink: blink(t), eye: slip ? 'wow' : 'big', brow: Math.sin(t * 3) * 1.2, mouth: 'open', talk, headY: nod, tilt: Math.sin(t * 1.9) * .07 + slip * .2, tie: 0 }, 166, 562, { s: 1.35, w: 260, h: 230, shadow: 0 });
  // desk
  L(F, once('s6dk', () => mk(360, 150, b => { b.rect(0, 0, 360, 10, (x, y, X, Y) => dith(TEAK, .8 - y / 16 + (hash(X >> 4, Y) - .5) * .2, X, Y)); b.rect(8, 10, 344, 140, (x, y, X, Y) => dith(TEAK, .52 - (y - 10) / 300 + (hash(X >> 4, Y) - .5) * .16 - ((X % 48) < 2 ? .3 : 0), X, Y)); for (let i = 0; i < 7; i++) { const x = 32 + i * 49.3; b.ell(x, 46, 16, 16, TEAK[1]); for (let k = 0; k < 8; k++) b.ell(x + Math.cos(k * .785) * 9, 46 + Math.sin(k * .785) * 9, 4.6, 4.6, GOLD[2 + (k & 1)]); b.ell(x, 46, 5, 5, GOLD[4]); } b.rect(8, 10, 344, 3, GOLD[3]); })), 0, 528);
  fx(F, b => { // papers, mug, paws
    b.poly([[60, 530], [110, 526], [116, 534], [62, 538]], C('#ffffff')); b.line(68, 531, 104, 529, C('#9f9ab8')); b.line(70, 534, 106, 532, C('#9f9ab8'));
    b.rect(264, 512, 17, 19, C('#ff6f91')); b.rect(264, 512, 4, 19, C('#ffb0b8')); b.shape(279, 514, 290, 528, (x, y) => { const d = Math.hypot(x - 281, y - 521); return d < 7 && d > 4 && x > 280; }, C('#cf3f6f')); for (let i = 0; i < 3; i++) for (let y = 0; y < 14; y++) b.dot(268 + i * 4 + Math.sin(y * .5 + t * 4 + i) * 2, 508 - y, C('#ffffff', 170 - y * 11));
    for (const q of [-1, 1]) { const px = 172 + q * 34, py = 526 - (q > 0 ? Math.max(0, Math.sin(t * 5)) * 14 : 0); b.ball(px, py, 13, 8, P('#d9b9bf', '#f7e6d6', '#fffaf0', '#ffffff')); for (let i = 0; i < 3; i++) b.ell(px - 5 + i * 5, py + 4, 2, 2.4, GOLD[3]); }
    b.finish({});
  });
  // Ko Pauk pops up with the wrong prop: a boom mic made from a fish
  const up = outBack(clamp((t - 1.3) / .5)) * (1 - ss(t, 6.4, 6.9)); draw(F, human, { ...cast.pauk, t, look: [-.8, 0], blink: blink(t, 1), mouth: slip ? 'o' : 'tooth', armL: [118 + Math.sin(t * 3) * 4 - slip * 30, 10], armR: [40, 60], armsUp: true, handL: b => { b.rot(-1.05 - slip * .5); b.cap(0, 12, 0, -52, 1.5, 1.5, C('#4a4a6a')); b.ball(0, -58, 8, 11, P('#3a3a5a', '#6a6a8a', '#a0a0b8')); } }, 326, 650 - up * 72, { w: 280, shadow: 0, y1: 0 || undefined });
  const p2 = outBack(clamp((t - 2) / .5)); draw(F, human, { ...cast.padauk, t, blink: blink(t, .7), look: [.6, -.3], mouth: 'cat', armR: [120, 30], armsUp: true, armL: [20, 20], handR: b => { b.rot(.4); b.rect(-15, -30, 30, 20, C('#ffffff')); b.rect(-13, -28, 26, 16, C('#d83a3a')); b.rect(-9, -22, 5, 5, WAT[0]); b.rect(-1, -24, 10, 2, WAT[0]); b.rect(-1, -20, 10, 2, WAT[0]); } }, 34, 660 - p2 * 72, { shadow: 0 });
  // ticker
  const tk = once('s6tk', () => mk(360, 34, b => { b.rect(0, 0, 360, 34, C('#2a1430')); b.rect(0, 2, 360, 30, C('#c62f4a')); b.rect(0, 2, 360, 3, C('#ff6f7a')); })); L(F, tk, 0, 588);
  const tt = T.label('MAHAMUNI PAGODA REPAIRS CONTINUE   *   ARTISTS HELP SAVE HERITAGE   *   THANK YOU TO EVERY HELPER   *   ', 56 / 3, '#ffffff', { flat: 1 }); for (let i = 0; i < 3; i++) comp(F, tt, 330 - t * 190 + i * tt.w * 4, 588 * 3 - 6, { s: 4 }); fx(F, b => { b.rect(0, 588, 74, 34, C('#ffd34f')); b.rect(74, 588, 3, 34, C('#2a1430')); }); const nw = T.label('NEWS', 56 / 3, '#2a1430', { flat: 1 }); comp(F, nw, 26, 588 * 3 - 6, { s: 4 });
}
// ---------- 7. Hidden teak monastery ----------
function s7(F, t) {
  const cam = key(t, [[0, 0], [7.6, 46]], k => k), FP = P('#0b2e36', '#134a48', '#1f6e52', '#3f9a58', '#86c868', '#d8ee8a');
  L(F, once('s7sky', () => A.sky([[0, '#1f6a6a'], [.3, '#4fae8a'], [.55, '#b9e89a'], [.75, '#fff3b0'], [1, '#d8ee8a']])), 0, 0);
  const lay = (k, seed, pal, h, n, gap) => once(k, () => mk(480, 420, b => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = i * gap - 30 + r() * 14; b.curve(x + 45, 420, x + 38 + r() * 14, 250, x + 45, 60, 6, 4, pal[0]); A.foliage(b, x + 45, 70 + r() * 60, 52, 58, seed + i, pal); A.foliage(b, x + 20 + r() * 50, 180 + r() * 50, 34, 30, seed + i + 50, pal); } }));
  L(F, lay('s7a', 5, P('#5fae88', '#7cc494', '#9bd8a0', '#bce8ac', '#dcf5bc'), 0, 8, 58), -20 - cam * .3, 60);
  L(F, lay('s7b', 15, P('#2a7a68', '#3b9270', '#55ab76', '#7cc67e', '#aee08c'), 0, 7, 72), -30 - cam * .6, 70);
  L(F, once('s7m', () => mk(340, 330, b => { // Shwe In Bin
    const cx = 170, gy = 318; for (let i = 0; i < 13; i++) b.rect(26 + i * 24 - 3, gy - 42, 7, 42, (x, y, X, Y) => dith(TEAK, .5 - ((x - 26) % 24) / 40 + (hash(Y) - .5) * .1, X, Y)); b.rect(30, gy - 40, 290, 38, C('#1f0f16', 150));
    b.rect(12, gy - 52, 316, 12, (x, y, X, Y) => dith(TEAK, .82 - (y - gy + 52) / 18 + (hash(X >> 4, Y) - .5) * .2, X, Y)); for (let i = 0; i < 40; i++) b.ell(16 + i * 8, gy - 41, 3, 3.4, TEAK[3]);
    // balustrade
    b.rect(12, gy - 72, 316, 4, TEAK[4]); for (let i = 0; i < 53; i++) b.rect(13 + i * 6, gy - 69, 3, 18, TEAK[i % 2 ? 3 : 2]); for (let i = 0; i < 7; i++) { b.rect(12 + i * 52, gy - 84, 6, 33, TEAK[4]); b.ball(15 + i * 52, gy - 86, 4.5, 5, TEAK.slice(2)); }
    // hall with carved panels
    b.rect(48, gy - 134, 244, 66, (x, y, X, Y) => { const u = (x - 48) % 30, v = y - gy + 134; if (u < 3) return TEAK[4]; const q = Math.sin((u - 16) * .8) * Math.cos(v * .7) + Math.cos(Math.hypot(u - 16, (v % 22) - 11) * 1.2); return dith(TEAK, .42 + q * .16 + (v < 4 ? .3 : 0), X, Y, .5); });
    for (const x of [80, 260]) { b.rect(x - 11, gy - 116, 22, 48, GOLD[2]); b.rect(x - 8, gy - 112, 16, 44, C('#1f0f16')); b.poly([[x - 14, gy - 114], [x, gy - 132], [x + 14, gy - 114]], GOLD[3]); } b.rect(152, gy - 124, 36, 56, GOLD[2]); b.rect(156, gy - 120, 28, 52, C('#3a1b1c')); b.ell(170, gy - 92, 9, 14, C('#ffb52e', 120)); b.poly([[146, gy - 122], [170, gy - 146], [194, gy - 122]], GOLD[3]); b.poly([[154, gy - 123], [170, gy - 138], [186, gy - 123]], TEAK[2]);
    A.pyatthat(b, cx, gy - 134, 290, 3, { wh: 0, roof: TEAK.slice(1), wall: TEAK, trim: P('#5b2b20', '#824224', '#ab622e', '#d58f48', '#f0b86a', '#ffdf9a') });
    // stairs with white balustrade
    for (let i = 0; i < 8; i++) b.rect(cx - 20 - i * 1.5, gy - 52 + i * 6.6, 40 + i * 3, 7, (x, y, X, Y) => dith(TEAK, .9 - ((y - gy + 52) % 6.6) / 8, X, Y)); for (const q of [-1, 1]) { b.curve(cx + q * 24, gy - 56, cx + q * 28, gy - 14, cx + q * 44, gy - 4, 5, 6, WHITE[4]); b.curve(cx + q * 24, gy - 58, cx + q * 28, gy - 17, cx + q * 44, gy - 7, 2, 2, WHITE[5]); b.ball(cx + q * 46, gy - 7, 8, 8, WHITE.slice(1)); }
  })), 12 - cam * .8, 208);
  const g = once('s7g', () => mk(460, 140, b => { A.grass(b, 0, 460, 0, 140, 23, FP.slice(1), [C('#ffffff'), C('#ffb0d0'), PADAUK[0]]); for (let y = 0; y < 140; y++) { const w = 26 + y * .9, x0 = 196 + Math.sin(y * .04) * 14; for (let x = x0 - w; x < x0 + w; x++) if (hash(x >> 1, y >> 1) > .08) b.px(x, y, dith(P('#8a6a4a', '#b9946a', '#dcbf8a', '#f7e6b0'), .6 + (hash(x >> 2, y >> 1) - .5) * .3 - Math.abs(x - x0) / w * .3, x | 0, y, .6)); } })); L(F, g, -20 - cam, 516);
  // sun shafts
  for (let y = 100; y < 600; y++) for (let x = 0; x < W; x++) { const u = x + y * .42 + Math.sin(t * .4) * 8, k = Math.sin(u * .045 + 1) + Math.sin(u * .021 + t * .25); if (k > .95) { const a = Math.min(.26, (k - .95) * .4) * (1 - (y - 100) / 560); if (a + E.BAYER[(y & 3) * 4 + (x & 3)] * .05 < .035) continue; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = (y * S + j) * FW + x * S + i; F[q] = mix(F[q], C('#fff9c8'), a); } } }
  // sneaking in
  const st = t * 3.6, sneak = clamp((t - .3) / 3.6), hx = lerp(-150, 0, outCubic(sneak)), mv = sneak < .93, w = mv ? st : undefined, wow = t > 4.2;
  draw(F, human, { ...cast.shwe, t, walk: w && w * 1.2, squash: mv ? .08 + Math.sin(st) * .05 : 0, armL: wow ? [150, 0] : [90, 70], armR: wow ? [150, 0] : [90, 70], armsUp: true, eye: 'wow', look: [Math.sin(t * 3), 0] }, 70 + hx, 552, { h: 230 });
  draw(F, human, { ...cast.padauk, t, walk: w && w * 1.2 + 1, blink: blink(t), look: wow ? [0, -.6] : [.6, 0], eye: wow ? 'happy' : 'big', mouth: wow ? 'open' : 'cat', armL: wow ? [140 + Math.sin(t * 9) * 10, 10] : [60, 90], armR: wow ? [140 - Math.sin(t * 9) * 10, 10] : [20, 110], armsUp: true }, 152 + hx, 572);
  draw(F, human, { ...cast.pauk, t, walk: w && w * 1.2 + 2, squash: mv ? .1 + Math.sin(st + 1) * .06 : 0, blink: blink(t, 2), look: [.5, -.3], eye: wow ? 'wow' : 'big', mouth: wow ? 'open' : 'tooth', tooth: 1, armL: wow ? [40, 20] : [70, 80], armR: wow ? [125, 10] : [70, 80], armsUp: true, lean: mv ? .1 : 0 }, 242 + hx, 584);
  // Chin-Chin is the bush
  const pop = outBack(clamp((t - 3.7) / .45), 2.4), by = 634; if (t > 3.6) draw(F, chinthe, { t, eye: 'big', mouth: 'open', talk: Math.abs(Math.sin(t * 9)), hat: b => { for (let i = 0; i < 5; i++) b.push().tr(-8 + i * 4, -20).rot(-.8 + i * .4).ell(0, -8, 3, 9, FP[3 + (i & 1)]).pop(); } }, 316, by + 60 - pop * 58, { sw: 0.1, shadow: 0 });
  const rus = Math.sin(t * 26) * (t > 2.4 && t < 3.8 ? 5 : .6); const bs = once('s7bs', () => mk(150, 90, b => { A.foliage(b, 75, 48, 66, 36, 91, FP, [C('#ff8fb0'), C('#ffe0ea')]); })); L(F, bs, 242, 574, { sway: y => rus * (1 - y / 90) });
  if (t < 3.7) fx(F, b => { const o = blink(t * 1.4); for (const q of [-1, 1]) { b.ell(316 + q * 7, 612, 4.4, 5 * (1 - o), C('#ffffff')); b.ell(316 + q * 7 - 1.6, 612, 2, 3 * (1 - o), C('#2a1430')); } });
  // owl on a branch
  fx(F, b => { b.curve(-6, 262, 26, 268, 62, 256, 5, 2.5, TRUNK[1]); for (const [x, s] of [[24, 1], [44, .84]]) { b.push(); b.tr(x, 262); b.sc(s); b.ball(0, -12, 11, 13, P('#8a5a1a', '#d09a30', '#ffd34f', '#fff0a0')); b.ell(0, -8, 6, 8, C('#fff6dc')); for (const q of [-1, 1]) { b.ell(q * 5, -18, 5, 5, C('#ffffff')); b.ell(q * 5 + Math.sin(t * 1.3) * 1.6, -18, 2.3, 2.6 * (1 - blink(t, x)), C('#2a1430')); b.poly([[q * 4, -23], [q * 11, -29], [q * 10, -21]], C('#d09a30')); } b.poly([[-2, -14], [2, -14], [0, -10]], C('#ff8a2a')); b.pop(); } });
  fx(F, b => { for (let i = 0; i < 34; i++) { const x = (hash(i, 1) * 380 + Math.sin(t * .7 + i) * 18 + t * 5) % 370, y = 260 + hash(i, 2) * 340 + Math.cos(t * .9 + i * 2) * 12, k = Math.sin(t * 2.4 + i * 1.7); if (k > 0) { b.rect(x, y, 2, 2, C('#fffbd0')); if (k > .7) { b.px(x - 1, y, C('#ffe98a')); b.px(x + 2, y + 1, C('#ffe98a')); } } } });
  L(F, once('s7fg', () => mk(440, 90, b => { const r = rng(3); for (let i = 0; i < 30; i++) { const x = i * 15 - 6, a = -1.57 + (r() - .5) * 1.2, l = 36 + r() * 26; if (x > 60 && x < 330 && i % 3) continue; b.push(); b.tr(x, 92); b.rot(a); b.shape(0, -9, l * 1.4, 9, (X, Y) => Math.abs(Y) < 9 * Math.sin(Math.pow(clamp(X / l / 1.4), .7) * Math.PI), (X, Y) => Math.abs(Y) < .8 ? FP[3] : Math.floor(X - Math.abs(Y)) % 7 === 0 ? FP[0] : FP[1 + (i & 1)]); b.pop(); } })), -30 - cam * 1.4, 556, { sway: y => Math.sin(t * 2 + y * .04) * 6 * (1 - y / 90) });
}
// ---------- 8. Sunset ----------
function s8(F, t) {
  L(F, once('s8sky', () => A.sky([[0, '#3a2a7a'], [.2, '#7a3f96'], [.4, '#d8567e'], [.55, '#ff8a5a'], [.68, '#ffc45a'], [1, '#ffe89a']])), 0, 0);
  const sy = 340 + t * 3; glow(F, 180, sy, 190, C('#ffb04a'), .55); fx(F, b => b.ball(180, sy, 56, 56, P('#ff9a3c', '#ffb84a', '#ffd86a', '#fff0a0', '#fffbe0'), .22)); 
  const SC = P('#8a3f8a', '#c0508a', '#f0757a', '#ffa56a', '#ffd98a'), cl = once('s8cl', () => [A.cloud(220, 50, 81, SC), A.cloud(170, 38, 85, SC), A.cloud(200, 34, 89, SC)]); L(F, cl[0], -80 + t * 4, 206); L(F, cl[1], 220 + t * 3, 236); L(F, cl[2], 200 + t * 5, 282);
  L(F, once('s8h', () => mk(420, 90, b => { b.blit(A.hills(420, 90, 21, P('#7a3f7e', '#96508a', '#b8648a', '#e08a80'), 34, 50), 0, 0); for (const [x, h, w] of [[70, 34, 22], [110, 24, 15], [330, 40, 26], [366, 24, 15]]) A.stupa(b, x, 46, h, w, P('#5a2a5e', '#7e3f74', '#a8587e', '#e08a70', '#ffc07a', '#ffe8a0')); })), -30 - t * 1.5, 364);
  // teak bridge
  const BR = P('#1f1034', '#33184a', '#4f2458', '#7a3a5e', '#b8605a'); L(F, once('s8b', () => mk(440, 90, b => { for (let i = 0; i < 38; i++) { const x = i * 12 + 2; b.cap(x, 20, x + (i % 2 ? 1 : -1), 90, 1.7, 1.9, BR[1]); b.line(x + 1, 20, x + 1, 90, BR[3]); if (i % 3 === 0) b.rect(x - 1.5, 4, 3, 16, BR[1]); } b.rect(0, 16, 440, 5, BR[2]); b.rect(0, 15, 440, 1.5, BR[4]); b.rect(0, 44, 440, 2, BR[2]); b.rect(0, 5, 440, 2, BR[2]); })), -30 - t * 3, 354);
  fx(F, b => { for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, x = (((i * 47 + d * t * 9) % 420) + 420) % 420 - 30, y = 369 + Math.abs(Math.sin(t * 5 + i)) * -1.4; b.ell(x, y - 15, 3.2, 3.4, BR[0]); b.rect(x - 2.6, y - 12, 5.4, 12, BR[0]); if (i % 3 === 0) { b.push(); b.tr(x + 3, y - 10); b.sc(.4); b.shape(-20, -40, 20, -18, (a, c) => (a / 20) ** 2 + ((c + 18) / 20) ** 2 < 1, BR[1]); b.rect(-1, -20, 2, 20, BR[1]); b.pop(); } if (i === 4) { b.cap(x + 8, y - 5, x + 18, y - 5, 1, 1, BR[0]); b.ell(x + 9, y - 3, 3, 3, BR[0]); b.ell(x + 18, y - 3, 3, 3, BR[0]); } } });
  birds(F, t, 9, 60, 250, C('#4a1f5a'));
  water(F, 440, 640, t, C('#ff9a6a'), C('#6a2f82'), .22, C('#fff0b0'), 1.1);
  for (let y = 446; y < 640; y += 1) { const k = (y - 446) / 194, w = (22 + k * 30) * (.6 + .4 * Math.sin(y * 1.1 - t * 5)); if ((y + (t * 6 | 0)) % 3 === 0) continue; for (let x = Math.floor(180 - w); x < 180 + w; x++) if (hash(x >> 2, y) > .35 + k * .3) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = (y * S + j) * FW + x * S + i; F[q] = mix(F[q], C('#ffe89a'), .5 * (1 - k * .6)); } }
  // boat
  const by = 588 + Math.sin(t * 1.7) * 3, r = Math.sin(t * 1.7 - .8) * .025, FN = { tint: C('#ffb0a0'), tintK: .4, rim: C('#fff0a0') }, wave = (q, p) => [145 + Math.sin(t * 9 + p) * 18, 14]; const yo = x => by + (x - 180) * Math.sin(r);
  const hopp = t > 3.4 ? Math.abs(Math.sin((t - 3.4) * 4)) * 5 : 0;
  draw(F, human, { ...cast.shwe, t, armL: [30, 40], armR: [150, 14], armsUp: true, tilt: Math.sin(t * 3) * .1, handR: b => { b.rot(Math.sin(t * 2) * .08); K.parasol(b, t * 3, 36, 32); } }, 62, yo(62) + 12, { w: 240, h: 280, shadow: 0, fin: FN });
  draw(F, human, { ...cast.padauk, t, blink: blink(t), eye: 'happy', mouth: 'open', talk: Math.abs(Math.sin(t * 8)), armL: [20, 30], armR: wave(1, 1), armsUp: true }, 140, yo(140) + 18 - hopp, { shadow: 0, fin: FN });
  draw(F, chinthe, { t, blink: blink(t, 2), mouth: 'open', talk: Math.abs(Math.sin(t * 7)), wag: 11 }, 206, yo(206) + 14 - hopp * .6, { shadow: 0, s: .92, fin: FN });
  draw(F, human, { ...cast.pauk, t, blink: blink(t, 1), eye: 'big', mouth: 'open', tooth: 1, talk: Math.abs(Math.sin(t * 8 + 1)), armL: wave(-1, 0), armR: wave(1, 2), armsUp: true }, 286, yo(286) + 16 - hopp, { shadow: 0, fin: FN });
  const boat = memo.boat || (memo.boat = new Buf(360, 90)); boat.clear(); boat.tr(180, 40); boat.rot(r); boat.shape(-176, -34, 176, 30, (x, y) => { const u = x / 176, top = -30 * Math.pow(Math.abs(u), 3.2) - 4, bot = 26 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 4))) - 30 * Math.pow(Math.abs(u), 5); return y > top && y < bot; }, (x, y, X, Y) => { const u = x / 176, top = -30 * Math.pow(Math.abs(u), 3.2) - 4, v = y - top; if (v < 3) return GOLD[4]; if (v < 5) return TEAK[1]; if (v > 8 && v < 15) return ((Math.floor((x + 400) / 7)) & 1) ? C('#d6453d') : GOLD[4]; return dith(TEAK, .72 - v / 52 + (hash(X >> 4, Y) - .5) * .16 - (Y % 7 === 0 ? .15 : 0), X, Y); }); boat.finish({ rim: C('#ffe89a') }); L(F, boat, 0, by - 14);
  fx(F, b => { for (let i = 0; i < 26; i++) { const x = i * 14.6 - 4, y = by + 42 - Math.pow(Math.abs(x - 180) / 176, 4) * 26 + Math.sin(t * 4 + i) * 1.5; b.cap(x, y, x + 9, y, 1, 1, i % 2 ? C('#fff0c8') : C('#ffb08a')); } for (let i = 0; i < 7; i++) { const q = (t * .5 + i / 7) % 1, x = 230 + i * 9 + Math.sin(t * 2 + i) * 6, y = 470 - q * 90, s = (1 - q) * 4 + 1; b.push(); b.tr(x, y); b.sc(s / 4); b.ell(-2, -2, 2.8, 2.8, C('#ff5a7a')); b.ell(2, -2, 2.8, 2.8, C('#ff5a7a')); b.poly([[-4.6, -1], [4.6, -1], [0, 5]], C('#ff5a7a')); b.pop(); } });
  petals(F, t, 22, [PADAUK[0], C('#ffb0c0')], 21, 16);
}
// ---------- Thiri ----------
const TH = require('./thiri'), { LINES } = require('./script'), TM = require('./timing');
const DUSK = { outline: TH.INK, rim: C('#ffd9a0'), tint: C('#ffd8e0'), tintK: .18 };
function s9(F, t) { // closing: the harp at dusk
  L(F, once('s0sky', () => { const b = A.sky([[0, '#17184a'], [.22, '#3a2a72'], [.42, '#8a4290'], [.56, '#dc6a7e'], [.66, '#ffab74'], [1, '#ffd79a']]); const r = rng(77); for (let i = 0; i < 120; i++) { const x = r() * 360 | 0, y = Math.pow(r(), 1.6) * 230 | 0; b.px(x, y, r() > .5 ? C('#ffffff') : C('#c8b8ff')); } return b; }), 0, 0);
  fx(F, b => { for (let i = 0; i < 12; i++) if (Math.sin(t * 2 + i * 1.9) > .4) sparkle(b, hash(i, 31) * 360, 20 + hash(i, 32) * 170, 2, C('#e8e4ff')); });
  const SC = P('#5a2f7e', '#94487f', '#d06a80', '#ff9d7a', '#ffd0a0'), cl = once('s0cl', () => [A.cloud(210, 46, 201, SC), A.cloud(160, 36, 207, SC)]); L(F, cl[0], -50 + t * 3, 250); L(F, cl[1], 210 + t * 2.4, 286);
  glow(F, 180, 372, 170, C('#ffb06a'), .5);
  L(F, once('s0h', () => mk(440, 200, b => { const HP = P('#3a2a62', '#543672', '#774a80', '#a0647f'); b.shape(150, 10, 440, 200, (x, y) => y > 190 - 130 * Math.exp(-(((x - 300) / 78) ** 2)) + 3 * Math.sin(x * .4), (x, y, X, Y) => dith(HP, .85 - (y - 60) / 200 + (hash(X >> 2, Y >> 2) - .5) * .25, X, Y)); for (const [x, y, h, w] of [[300, 64, 40, 28], [276, 78, 22, 15], [326, 78, 24, 16], [346, 100, 16, 11]]) A.stupa(b, x, y, h, w, P('#5a2a4e', '#8e4a5a', '#c87a5a', '#ffb05a', '#ffdf8a', '#fff6cc')); A.wall(b, 0, 440, 196, 30, P('#2a1230', '#4a1c3a', '#742c44', '#9c4048', '#c8605a')); for (const [x, n, w] of [[60, 3, 46], [180, 5, 70], [396, 3, 46]]) A.pyatthat(b, x, 170, w, n, { wh: 10, roof: P('#3a1430', '#5e2038', '#8a3340', '#b04c48'), wall: P('#3a1430', '#5e2038', '#8a3340'), trim: P('#5a2a2e', '#8e4a34', '#c87a3a', '#ffb05a', '#ffd98a', '#fff6cc') }); })), -40 - t * .8, 220);
  water(F, 414, 520, t, C('#d8788a'), C('#3a2a72'), .22, C('#ffe6b0'), 1.1);
  fx(F, b => { for (let i = 0; i < 13; i++) { const x = (i * 61 % 380) - 8 + Math.sin(t * .8 + i) * 2, y = 440 + (i * 23 % 66), s = .7 + (y - 440) / 90; b.ell(x, y, 11 * s, 3.4 * s, C('#1c5a5a')); b.ell(x - 1, y - .8, 9 * s, 2.2 * s, C('#3f9a78')); if (i % 2) { for (let k = -2; k <= 2; k++) b.poly([[x + k * 1.5 * s, y], [x + k * 3.4 * s, y - (10 - Math.abs(k) * 2) * s], [x + k * 4.6 * s, y - (3 + Math.abs(k)) * s]], k % 2 ? C('#ffc2d2') : C('#ff94b0')); b.ell(x, y - 3 * s, 1.8 * s, 1.6 * s, C('#ffe08a')); } } });
  // pavilion floor, railing, pillars
  L(F, once('s0fl', () => mk(360, 170, b => { for (let y = 26; y < 170; y++) { const d = 1 + (y - 26) / 60; for (let x = 0; x < 360; x++) { const u = (x - 180) / d, k = Math.floor(u / 26), e = ((u / 26) - k) < .04; b.px(x, y, dith(A.TEAK, .66 - (e ? .35 : 0) + (hash(k, 3) - .5) * .16 + (hash(Math.floor(u / 2), k * 9 + (y >> 4)) - .5) * .12 - Math.abs(x - 180) / 700, x, y, .5)); } }
    b.shape(20, 66, 340, 160, (x, y) => ((x - 180) / 152) ** 2 + ((y - 112) / 43) ** 2 < 1, (x, y, X, Y) => { const r = Math.sqrt(((x - 180) / 152) ** 2 + ((y - 112) / 43) ** 2), a = Math.atan2((y - 112) / 43, (x - 180) / 152); if (r > .94) return GOLD[X & 1 ? 4 : 2]; if (r > .8) return Math.sin(a * 40) > 0 ? C('#12605a') : GOLD[4]; if (r > .75) return GOLD[3]; return dith(P('#4a0f2c', '#7a1b3e', '#a82c50'), .5 + .3 * Math.sin(a * 12) * Math.sin(r * 14), X, Y); });
    b.rect(0, 4, 360, 4, A.TEAK[4]); b.rect(0, 26, 360, 4, A.TEAK[4]); for (let i = 0; i < 37; i++) { const x = i * 10; b.rect(x, 8, 3, 18, A.TEAK[i % 2 ? 3 : 2]); b.ell(x + 1.5, 17, 3, 3, A.TEAK[4]); } })), 0, 470);
  const tr = once('s0tr', () => mk(360, 210, b => { b.curve(-10, 60, 60, 30, 150, 46, 9, 3, TRUNK[1]); b.curve(370, 40, 310, 20, 236, 40, 8, 3, TRUNK[1]); const p = P('#1a1a3e', '#24344e', '#33584e', '#5a8450', '#a0b45a', '#ffe08a'); for (const [x, y, r, s] of [[20, 40, 52, 1], [84, 22, 44, 2], [140, 30, 30, 3], [340, 30, 52, 4], [280, 18, 42, 5], [226, 22, 26, 6], [6, 110, 34, 7], [356, 96, 34, 8]]) A.foliage(b, x, y, r, r * .74, 400 + s, p, PADAUK); })); L(F, tr, 0, -14, { sway: y => Math.sin(t * 1.2 + y * .02) * 5 * (y / 210) });
  L(F, once('s0pl', () => mk(360, 640, b => { for (const x of [16, 344]) { b.rect(x - 11, 0, 22, 560, (a, y, X, Y) => { const v = (y + a * .5) % 46; return v < 3 ? GOLD[3] : dith(P('#3a0c18', '#6e1a22', '#a83028', '#d95a38'), .66 - (a - x) / 26, X, Y); }); b.rect(x - 15, 548, 30, 12, GOLD[3]); b.rect(x - 15, 548, 30, 3, GOLD[5]); } })), 0, 0);
  for (const x of [66, 294]) { glow(F, x, 268, 60, C('#ff9a3c'), .5 + Math.sin(t * 9 + x) * .04); fx(F, b => { b.push(); b.tr(x, 200); b.rot(Math.sin(t * 1.3 + x) * .06); b.line(0, -220, 0, 48, C('#2a1a3a')); A.lantern(b, 0, 68, 17, P('#a03a20', '#e8662a', '#ff9a3c', '#ffd070', '#fff3c0')); b.pop(); }); }
  const t0 = TM.at.s8b - TM.CUT[9] + .55, tk = TH.talk('s8b', t - t0), pl = t < t0 || t > t0 + TM.len.s8b ? 1 : .35, hx = Math.sin(t * 4) * 4;
  draw(F, TH.thiri, { t, seated: true, talk: tk, blink: blink(t, .6), look: [key(t, [[0, -.5], [1.1, 0], [5.6, 0], [6, .5], [7.4, .4], [8, 0]]), key(t, [[0, .8], [1, 0]])], soft: t < 1 || t > 6, tilt: key(t, [[0, .1], [1.2, -.02], [6, .06], [8.4, -.03]]), prop: (b, q) => { b.push(); b.tr(4, -16); TH.harp(b, q, pl); b.pop(); }, handL: { x: -36, y: -30, pose: 'grip', wrist: .5 }, handR: { x: 14 + hx, y: -23 + Math.abs(Math.sin(t * 4)) * 3, pose: 'grip', wrist: .5 } }, 180, 586, { s: 1.62, w: 360, h: 340, oy: 262, shadow: 0, fin: DUSK });
  fx(F, b => { for (const x of [44, 316]) { b.ball(x, 610, 13, 7, GOLD); b.rect(x - 12, 604, 24, 3, GOLD[5]); b.ell(x, 598 + Math.sin(t * 11 + x) * .7, 2.6, 6, C('#ffb52e')); b.ell(x, 600, 1.4, 3, C('#ffffff')); } for (let i = 0; i < 9; i++) { const q = (t * .32 + i / 9) % 1, x = 150 + i * 9 + Math.sin(t + i) * 12 - q * 40, y = 540 - q * 200; if (q > .05) b.push().tr(x, y).ell(0, 3, 2.6, 2, C('#ffe9a0', 230 * (1 - q))).rect(1.6, -6, 1.2, 9, C('#ffe9a0', 230 * (1 - q))).pop(); } }); for (const x of [44, 316]) glow(F, x, 600, 46, C('#ff9a3c'), .5);
  petals(F, t, 22, PADAUK, 51, 10);
  T.sayB(F, LINES.s8b, t - t0, TM.len.s8b + .6);
}
// each comic scene ends with Thiri stepping in to say what it means
const lamp = b => { b.push(); b.tr(2, -32); b.ball(0, 6, 13, 7, GOLD); b.rect(-13, 1, 26, 2.4, GOLD[5]); b.ell(0, -3, 3, 7, C('#ffb52e')); b.ell(0, -1, 1.6, 3.6, C('#ffffff')); b.pop(); };
const leafbook = b => { b.push(); b.tr(4, -26); b.rot(-.08); for (let i = 0; i < 4; i++) { b.rect(-30, -5 + i * 3.4, 60, 3, i % 2 ? C('#e8c98a') : C('#fbe9b6')); } b.rect(-30, -8, 60, 4, C('#a82c50')); b.rect(-30, -8, 60, 1, GOLD[5]); b.rect(-16, -8, 2, 17, GOLD[4]); b.rect(14, -8, 2, 17, GOLD[4]); b.pop(); };
const bowl = (b, t) => { b.push(); b.tr(2, -28); b.shape(-19, -8, 19, 13, (x, y) => y > -7 && (x / 18) ** 2 + ((y + 7) / 18) ** 2 < 1, (x, y, X, Y) => dith(P('#5d6a8a', '#9fb0c8', '#dbe6f0', '#ffffff'), .6 - x / 36 + (Math.sin(x * .8) * Math.cos(y) > .5 ? .2 : 0), X, Y)); b.rect(-19, -9, 38, 3, C('#ffffff')); for (let i = 0; i < 5; i++) { b.curve(-6 + i * 3, -9, -8 + i * 4, -18, -12 + i * 6 + Math.sin(t * 2 + i), -26, .8, .6, LEAF[2]); b.ell(-12 + i * 6 + Math.sin(t * 2 + i), -27, 3, 2.6, C('#ffd53d')); } b.pop(); };
const brush = b => { b.push(); b.tr(26, -48); b.rot(.35); b.cap(0, 14, 0, -10, 1.2, 1.2, TEAK[4]); b.cap(0, -10, 0, -14, 1.8, 1.8, GOLD[4]); b.cap(0, -15, 0, -21, 2.4, .6, C('#d95a38')); b.pop(); };
const HEART = { handL: { x: -22, y: 4, pose: 'grip' }, handR: { x: 2, y: -36, pose: 'grip', wrist: .4 } };
const POSE = [null,
  t => ({ handL: { x: -24, y: 2, pose: 'grip' }, handR: { x: 48, y: -40 + Math.sin(t * 1.6) * 2, pose: 'open', wrist: 1.1 }, look: [.6, 0] }),
  () => HEART, () => ({ front: leafbook, handL: { x: -25, y: -15, pose: 'grip', wrist: -.6 }, handR: { x: 31, y: -17, pose: 'grip', wrist: .6 }, dn: 1 }),
  () => ({ front: bowl, handL: { x: -17, y: -16, pose: 'grip', wrist: -.5 }, handR: { x: 20, y: -16, pose: 'grip', wrist: .5 } }),
  () => ({ front: lamp, handL: { x: -9, y: -20, pose: 'grip', wrist: -.6 }, handR: { x: 14, y: -20, pose: 'grip', wrist: .6 }, dn: 1, lamp: 1 }),
  () => ({ prop: brush, handL: { x: -24, y: 2, pose: 'grip' }, handR: { x: 27, y: -44, pose: 'grip' } }),
  t => ({ handL: { x: -24, y: 2, pose: 'grip' }, handR: t < 1.7 ? { x: 9, y: -61, pose: 'point', wrist: .15 } : { x: 46, y: -42, pose: 'open', wrist: 1.1 } }),
  t => t < 2.6 ? { handL: { x: -24, y: 2, pose: 'grip' }, handR: { x: 48, y: -38, pose: 'open', wrist: 1.1 }, look: [.7, 0] } : HEART];
function narrate(F, i, now) { // first line is voice-over; she steps in for the second
  const a = `s${i}a`, b = `s${i}b`, t = now - TM.at[b], d = TM.len[b], k = i === 8 ? 0 : ss(t, -.5, .1) * (1 - ss(t, d + .2, d + .75));
  if (k > 0) {
    E.grade(F, C(i === 5 ? '#0c0b2e' : '#2a1440'), .3 * k); glow(F, 110, 470, 190, C('#ff9a5a'), .2 * k); const q = POSE[i](t), x = lerp(-90, 112, k); if (q.lamp) glow(F, x + 4, 552, 90, C('#ffb04a'), .55 * k);
    draw(F, TH.thiri, { t: t + 3, talk: TH.talk(b, t), blink: blink(t + 3, .5), look: q.look || [key(t, [[0, .5], [.6, 0]]), 0], soft: t > d * .5, tilt: key(t, [[0, .06], [.8, -.03], [d, .04]]), lean: (1 - k) * -.08, ...q }, x, 612, { s: 1.72, w: 300, h: 420, oy: 262, shadow: 0, fin: { outline: TH.INK, rim: C('#ffe0a8'), rimDir: 1 } });
  }
  T.sayB(F, LINES[a], now - TM.at[a], TM.len[a]); if (i < 8) T.sayB(F, LINES[b], t, d);
}
// ---------- 0. Hook: a book nobody can open ----------
const book = () => once('hkbook', () => mk(250, 270, b => {
  const M = P('#4c4a6e', '#77759a', '#a5a4c0', '#cfcede', '#efedf2', '#ffffff');
  b.poly([[206, 18], [240, 4], [240, 238], [206, 258]], (x, y, X, Y) => dith(M, .42 + ((Y + (X >> 1)) % 7 < 2 ? -.22 : 0), X, Y)); b.poly([[14, 18], [48, 4], [240, 4], [206, 18]], (x, y, X, Y) => dith(M, .86, X, Y));
  b.rect(14, 18, 192, 240, (x, y, X, Y) => dith(M, .7 - (x - 14) / 700 - (y - 18) / 900 + (hash(X >> 2, Y >> 2) - .5) * .1 + (Math.abs(Math.sin(x * .05 + Math.sin(y * .06) * 2)) < .05 ? -.16 : 0), X, Y));
  b.rect(14, 18, 16, 240, (x, y, X, Y) => dith(GOLD, .55 + (Y % 24 < 3 ? .3 : 0) - (x - 14) / 40, X, Y)); for (const [x, y, w, h] of [[38, 28, 160, 4], [38, 244, 160, 4], [38, 28, 4, 220], [194, 28, 4, 220]]) b.rect(x, y, w, h, GOLD[3]);
  for (const [x, y] of [[44, 34], [192, 34], [44, 242], [192, 242]]) { b.ball(x, y, 9, 9, GOLD); b.ell(x, y, 3, 3, C('#d6453d')); }
  // carved round script
  for (let r = 0; r < 11; r++) { if (r > 2 && r < 8) continue; for (let i = 0; i < 13; i++) { const x = 54 + i * 10.6, y = 52 + r * 17, q = hash(i, r + 3); if (q < .1) continue; b.shape(x - 5, y - 5, x + 5, y + 5, (a, c) => { const d = Math.hypot(a - x, c - y), g = Math.atan2(c - y, a - x) + q * 6; return d < 4.4 && d > 2.6 && (q > .6 || g % 6.28 > .9); }, M[1]); if (q > .7) b.rect(x - 1, y + 4, 2, 4, M[1]); if (q < .4) b.rect(x - 3, y - 7, 6, 1.4, M[1]); } }
  for (let i = 0; i < 16; i++) { const a = i * .3927; b.poly([[118 + Math.cos(a - .2) * 22, 137 + Math.sin(a - .2) * 22], [118 + Math.cos(a) * 40, 137 + Math.sin(a) * 40], [118 + Math.cos(a + .2) * 22, 137 + Math.sin(a + .2) * 22]], GOLD[i % 2 ? 4 : 3]); } b.ball(118, 137, 25, 25, GOLD); b.ball(118, 137, 14, 14, P('#7d1f2c', '#c23338', '#ec5145', '#ffb0a0')); b.finish({});
}));
const rays = (F, t, c0, c1, cy = 300) => fx(F, b => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.atan2(y - cy, x - 180) / 6.2832 * 24 + t * .8, d = Math.hypot(x - 180, y - cy) / 420, on = ((Math.floor(a) % 2) + 2) % 2; b.d[y * W + x] = dith(on ? c0 : c1, clamp(1 - d), x, y, .9); } });
function s0(F, t) {
  const snap = TM.at.h1 + TM.len.h1 * .8, hit = snap + .5, cutB = TM.at.h2 - .22;
  if (t < cutB) {
    rays(F, t, P('#d9702a', '#f29a35', '#ffc650', '#ffe68a'), P('#c4502e', '#e67a30', '#fbb040', '#ffd86a'));
    L(F, once('hkfl', () => mk(400, 130, b => { for (let y = 0; y < 130; y++) for (let x = 0; x < 400; x++) { const d = 1 + y / 40, c = Math.floor((x - 200) / d / 22), r = Math.floor(Math.sqrt(y) * 1.5); b.px(x, y, dith(P('#6a3a52', '#96566a', '#c88a80', '#f0c09a', '#ffe2b8'), ((c + r) & 1 ? .78 : .56) - (y < 3 ? .3 : 0), x, y, .5)); } })), -20, 520);
    const pull = t < snap ? Math.max(0, Math.sin(t * 9)) : 0, jol = t > snap ? Math.exp(-(t - snap) * 7) * Math.sin((t - snap) * 60) * 4 : pull * 1.2 * Math.sin(t * 70), quake = t > hit ? Math.exp(-(t - hit) * 9) * Math.sin(t * 95) * 14 : 0;
    fx(F, b => b.ell(188, 566, 128, 13, C('#2a1430', 120))); L(F, book(), 62 + jol + quake / 3, 306);
    fx(F, b => { for (let i = 0; i < 16; i++) { const q = (t * 1.8 + hash(i)) % 1, s = i % 2; b.ell((s ? 276 : 74) + (hash(i, 2) - .5) * 40 + (s ? 14 : -14) * q, 564 - q * 26, (1 - q) * 6, (1 - q) * 5, C('#ffe9c8', 200)); } });
    draw(F, human, { ...cast.shwe, t, lean: -.22 - pull * .1, squash: pull * .06, armL: [100, 10], armR: [40, 50], armsUp: true, eye: 'derp', feet: [pull * 3, 0] }, 322 - pull * 3, 588, { h: 230 });
    draw(F, human, { ...cast.padauk, t, lean: -.2 - pull * .1, eye: pull > .3 ? 'squeeze' : 'big', mouth: 'wavy', armL: [95, 0], armR: [70, 60], armsUp: true, look: [-.6, 0] }, 268 - pull * 2, 606);
    draw(F, chinthe, { t, eye: pull > .3 ? 'squeeze' : 'big', mouth: 'open', talk: pull, lean: .06 + pull * .08, wag: 14 }, 78 + pull * 4, 618, { sw: 34 });
    if (t < snap) { fx(F, b => { b.curve(76, 444, 58, 478 - pull * 10, 44 - pull * 8, 520, 2.4, 2.4, C('#5b2b20')); b.curve(76, 443, 58, 477 - pull * 10, 44 - pull * 8, 519, 1.1, 1.1, C('#e8c98a')); });
      draw(F, human, { ...cast.pauk, t, lean: -.26 - pull * .16, eye: 'squeeze', mouth: 'open', tooth: 1, talk: .4 + pull * .6, armL: [60, 40], armR: [120, 20], armsUp: true, feet: [0, pull * 5] }, 44 - pull * 6, 588);
      fx(F, b => { for (let i = 0; i < 6; i++) { const q = (t * 2.2 + i / 6) % 1; b.ell(30 + (i % 3) * 14 - 10 * q, 486 - q * 26 + q * q * 40, 2 * (1 - q) + .6, 3 * (1 - q) + .6, WAT[i % 3]); } }); }
    else { const q = clamp((t - snap) / (hit - snap)), z = lerp(1, 4.2, inCubic(q) * .7 + q * .3), sl = t > hit ? (t - hit) * (t - hit) * 60 + (t - hit) * 10 : 0, sp = t > hit ? .3 * Math.exp(-(t - hit) * 6) : 0; // straight into the lens
      draw(F, human, { ...cast.pauk, t, eye: t > hit ? 'dizzy' : 'wow', dizzy: t > hit ? 1 : 0, mouth: t > hit ? 'wavy' : 'o', armL: [120, 0], armR: [120, 0], armsUp: true, lean: q * 6.283, squash: sp }, lerp(44, 180, q), lerp(588, 560, q) - Math.sin(q * 3.14) * 120 + (z - 1) * 34 + sl, { s: z, w: 520, h: 760, oy: 560, shadow: 0 });
      if (t > hit) fx(F, b => { const r = (t - hit) * 420; for (let i = 0; i < 18; i++) { const a = i * .349; b.cap(180 + Math.cos(a) * (60 + r), 330 + Math.sin(a) * (60 + r), 180 + Math.cos(a) * (90 + r * 1.3), 330 + Math.sin(a) * (90 + r * 1.3), 3, 1, C('#ffffff')); } }); }
    T.sayB(F, LINES.h1, t - TM.at.h1, TM.len.h1 * .9, 150, 4);
  } else {
    const q = t - cutB; rays(F, t * .5, P('#14102e', '#241a4c', '#3a2470', '#5a3590'), P('#100c26', '#1c143e', '#2c1b5a', '#472a78'), 380); L(F, book(), 60, 250, { alpha: .22 }); glow(F, 180, 400, 210, C('#ff9a5a'), .32);
    const z = 3.1 + .9 * Math.exp(-q * 6) + q * .05; draw(F, TH.thiri, { t: t + 2, talk: TH.talk('h2', t - TM.at.h2), blink: q > TM.len.h2 + .5 ? 0 : blink(t, .4), look: [0, 0], brow: ss(q, .3, .7) * 2.4, tilt: key(q, [[0, -.05], [.7, .08]]), soft: q > TM.len.h2 * .8, handL: { x: -24, y: 2, pose: 'grip' }, handR: { x: -22, y: 6, pose: 'grip' } }, 180, 402 + 82 * z, { s: z, w: 420, h: 800, oy: 480, shadow: 0, fin: { outline: TH.INK, rim: C('#ffcf8a'), rimDir: 1 } });
    fx(F, b => { for (let i = 0; i < 26; i++) { const k = (t * .16 + hash(i)) % 1; b.rect(hash(i, 4) * 360 + Math.sin(t + i) * 8, 640 - k * 640, 2, 2, C('#ffd98a')); } }); if (q < .09) E.grade(F, C('#ffffff'), .8 * (1 - q / .09));
    T.sayB(F, LINES.h2, t - TM.at.h2, TM.len.h2 + .7, 170, 5);
  }
}
module.exports = { list: [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9], narrate, fx, L, mk, once, WAT };
