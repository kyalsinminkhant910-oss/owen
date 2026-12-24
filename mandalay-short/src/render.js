'use strict';
// node render.js still <time> <out.png> | node render.js seg <from> <to> (raw RGBA on stdout)
const E = require('./engine'), A = require('./art'), K = require('./chars'), Sc = require('./scenes');
const { W, H, S, FW, FH, C, P, mix, clamp, lerp, hash, smooth, prog, outCubic, inCubic, Buf, comp, glow, rng } = E;
const FPS = 60, DUR = 112, START = [0, 11, 23, 35.5, 47.5, 61, 73.5, 85.5, 98], NARR = [0, 6.7, 6.9, 6.9, 8.4, 7.4, 6.9, 7.4, 6.9], TD = 1.1; // transition length, centred on each cut
const F1 = new Uint32Array(FW * FH), F2 = new Uint32Array(FW * FH), OUT = new Uint32Array(FW * FH);
const { fx, once, mk, L } = Sc;
const scene = (i, F, T) => { if (i === 0) return Sc.list[0](F, T); const t = T - START[i]; Sc.list[i](F, i === 1 ? Math.max(0, t - .2) : t + TD / 2); Sc.narrate(F, i, t - NARR[i]); };
const cells = (O, A0, B0, f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = f(x, y) ? B0 : A0; for (let j = 0; j < S; j++) { const q = (y * S + j) * FW + x * S; O[q] = s[q]; O[q + 1] = s[q + 1]; O[q + 2] = s[q + 2]; } } };
const slide = (O, A0, B0, dx, dy) => { // integer output px offsets; B sits opposite the travel direction
  for (let y = 0; y < FH; y++) { let sy = y - dy, src = A0; if (dy > 0 && sy < 0) { sy += FH; src = B0; } if (dx === 0) { O.set(src.subarray(sy * FW, sy * FW + FW), y * FW); continue; } const d = -dx; O.set(A0.subarray(y * FW + d, y * FW + FW), y * FW); O.set(B0.subarray(y * FW, y * FW + d), y * FW + FW - d); }
};
const ease = k => k < .5 ? 8 * k ** 4 : 1 - 8 * (1 - k) ** 4;
const TR = {
  1(O, k) { TR[9](O, k); },
  // spinning parasol swallows the screen, then flies off
  2(O, k) { const r = k < .5 ? lerp(0, 440, inCubic(k * 2) * .6 + k * .8) : 440; const cx = lerp(214, 180, smooth(k * 2)), cy = lerp(400, 320, smooth(k * 2)); if (k < .5) { O.set(F1); fx(O, b => K.parasolTop(b, cx, cy, r, k * 9)); } else { const q = (k - .5) * 2, hole = 440 * (inCubic(q) * .5 + q * .5); O.set(F2); fxb2.clear(); K.parasolTop(fxb2, 180, 320, 440, k * 9); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - 180, y - 320) < hole * (1 - .05 * Math.abs(Math.sin((Math.atan2(y - 320, x - 180) + k * 9) * 8)))) fxb2.d[y * W + x] = 0; comp(O, fxb2, 0, 0); } },
  // camera rises through a bank of cloud
  3(O, k) { const dy = Math.round(ease(k) * FH); slide(O, F1, F2, 0, dy); clouds(O, dy); },
  // a wall of Thingyan water
  4(O, k) { const up = 1 - ease(clamp(k / .52)), dn = ease(clamp((k - .48) / .52)); const t = k * 6; const top = x => lerp(-60, H + 60, up) + Math.sin(x * .035 + t * 2) * 16 + Math.sin(x * .09 - t * 3) * 6, bot = x => lerp(H + 90, -90, dn) + Math.sin(x * .04 - t * 2) * 18 + Math.sin(x * .11 + t * 3) * 6;
    cells(O, F1, F2, (x, y) => y > bot(x)); const pal = P('#1f7fd0', '#3aa4ea', '#62c6f7', '#9fe6ff', '#dcf8ff'); fx(O, b => { for (let x = 0; x < W; x++) { const a = Math.max(0, Math.floor(top(x))), z = Math.min(H, Math.floor(bot(x))); for (let y = a; y < z; y++) { const d = Math.min(y - top(x), bot(x) - y), v = d < 5 ? 1 : d < 9 ? .78 : .35 + .22 * Math.sin(x * .06 + y * .05 + t * 3 + Math.sin(y * .09 + t) * 2) + .16 * Math.sin(y * .16 - x * .03 - t * 4); b.d[y * W + x] = d < 3 ? C('#ffffff') : E.dith(pal, clamp(v), x, y, .7); } } for (let i = 0; i < 60; i++) { const x = hash(i, 3) * W, e = i % 2 ? top(x) - 6 - hash(i, 5) * 40 : bot(x) + 6 + hash(i, 5) * 50, r = 1 + hash(i, 6) * 4; b.ell(x, e, r, r * 1.3, Sc.WAT[i % 4]); } for (let i = 0; i < 34; i++) { const x = hash(i, 8) * W, y = H - ((hash(i, 9) + k * 1.6) % 1.1) * H; if (y > top(x) + 14 && y < bot(x) - 14) { const r = 2 + hash(i, 7) * 6; b.shape(x - r, y - r, x + r, y + r, (a, c) => { const d = Math.hypot(a - x, c - y); return d < r && d > r - 1.4; }, C('#e8fbff')); b.px(x - r / 2, y - r / 2, C('#ffffff')); } } }); },
  // sunset sweeps to night behind a rising golden lantern
  5(O, k) { const e = ease(k), cy = lerp(700, 330, smooth(k * 1.5)), R = Math.pow(clamp((k - .12) / .88), 2.2) * 560; const n = 18; const rr = (x, y) => { const a = Math.atan2(y - cy, x - 180) + k * 1.5; return R * (1 - .06 * Math.abs(Math.sin(a * n / 2))); };
    if (k < .5) E.grade(F1, C('#ff8a4a'), .5 * smooth(k * 2)); cells(O, F1, F2, (x, y) => Math.hypot(x - 180, y - cy) < rr(x, y)); fx(O, b => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - 180, y - cy) - rr(x, y); if (R > 1 && d > -14 && d < 0) b.d[y * W + x] = d > -4 ? C('#fff2a8') : d > -10 ? E.dith(A.GOLD, .75, x, y) : C('#8f2338'); } }); glow(O, 180, cy, 60 + R, C('#ff9a3c'), .5 * (1 - k)); },
  // newspaper spins in and we dive into its photo
  6(O, k) { const pw = 200, ph = 340, z0 = 5.4, q = smooth(k), z = S * (k < .45 ? lerp(.04, .92, outCubic(k / .45)) : Math.exp(lerp(Math.log(.92), Math.log(W / 112.5), smooth((k - .45) / .55)))); const a = -(1 - outCubic(clamp(k / .5))) * 9; // photo rect is 112.5x200 at (43.75,96)
    const pap = once('paper', () => mk(pw, ph, b => { b.rect(0, 0, pw, ph, (x, y, X, Y) => E.dith(P('#d9c69a', '#efe0b8', '#fbf1d4'), .8 + (hash(X >> 1, Y >> 1) - .5) * .3 - (x < 3 || y < 3 || x > pw - 3 || y > ph - 3 ? .5 : 0), X, Y, .5)); const l = require('./text').label('Mandalay Times', 56 / 3, '#2a1430', { flat: 1 }); b.blit(l, pw / 2 - l.w / 2 + 2, 14); b.rect(12, 54, 176, 2, C('#2a1430')); b.rect(12, 58, 176, 1, C('#2a1430')); for (let i = 0; i < 3; i++) b.rect(20 + i * 4, 66 + i * 7, 160 - i * 8, 4, C('#5a4a5e')); b.rect(41, 93, 118, 206, C('#2a1430')); for (let i = 0; i < 26; i++) { b.rect(12, 98 + i * 8, 22 + (i * 7 % 5), 2, C('#8a7a80')); b.rect(166, 98 + i * 8, 20 + (i * 5 % 5), 2, C('#8a7a80')); } for (let i = 0; i < 4; i++) b.rect(20, 306 + i * 7, 160 - (i * 23 % 40), 2, C('#8a7a80')); }));
    O.set(F1); const c = Math.cos(-a), s = Math.sin(-a), fxp = lerp(100, 100, q), fyp = lerp(170, 196, smooth((k - .4) / .6)); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const dx = (x + .5 - FW / 2) / z, dy = (y + .5 - FH / 2) / z, u = dx * c - dy * s + fxp, v = dx * s + dy * c + fyp; if (u < 0 || v < 0 || u >= pw || v >= ph) continue; const pu = (u - 43.75) / 112.5, pv = (v - 96) / 200; const i = y * FW + x; O[i] = pu >= 0 && pu < 1 && pv >= 0 && pv < 1 ? F2[Math.floor(pv * FH) * FW + Math.floor(pu * FW)] : pap.d[(v | 0) * pw + (u | 0)]; } },
  // jungle leaves close, then part
  7(O, k) { const e = k < .5 ? ease(k * 2) : 1 - ease(k * 2 - 1); O.set(k < .5 ? F1 : F2); const lf = once('leaf', () => [0, 1].map(j => mk(330, 700, b => { const r = rng(5 + j), pal = P('#0b2e36', '#134a48', '#1f6e52', '#3f9a58', '#86c868'); b.rect(0, 0, 190, 700, pal[0]); for (let i = 0; i < 90; i++) { const d = i / 90, y = r() * 740 - 20, x = lerp(210, 30, d) + r() * 30, l = 74 + r() * 40, a = (r() - .5) * 1.3; b.push(); b.tr(x, y); b.rot(a); b.shape(-10, -17, l, 17, (X, Y) => X > 0 && Math.abs(Y) < 17 * Math.sin(Math.pow(X / l, .7) * Math.PI), (X, Y, px, py) => Math.abs(Y) < 1 ? pal[4] : (Math.floor(X - Math.abs(Y) * 1.2) % 9 === 0) ? pal[1] : E.dith(pal.slice(1), .28 + (1 - d) * .1 + (i % 4) * .13 - Y / 60, px, py, .5)); b.pop(); } }))); const x = lerp(-340, -70, e); comp(O, lf[0], x * S, -30 * S, { sway: y => Math.sin(k * 9 + y * .02) * 8 }); const m = once('leafm', () => mk(330, 700, b => b.blit(lf[1], 0, 0, true))); comp(O, m, (W - 330 - x) * S, -30 * S, { sway: y => Math.sin(k * 9 + y * .02 + 2) * 8 }); },
  // whip pan past a palm trunk
  8(O, k) { const dx = -Math.round(ease(k) * FW); slide(O, F1, F2, dx, 0); const p = once('trunk', () => mk(90, 660, b => { for (let y = 0; y < 660; y++) { const w = 26 + Math.sin(y * .02) * 3 + (y % 22 < 4 ? 3 : 0); for (let x = 45 - w; x < 45 + w; x++) b.px(x, y, E.dith(P('#1a1026', '#33203a', '#5a3448', '#8a5450', '#c4825a'), .6 - (x - 45) / w * .4 - (y % 22 < 3 ? .3 : 0) + (hash(x >> 1, y >> 3) - .5) * .2, x | 0, y)); } })); comp(O, p, (W * 1 - 45) * S + dx * 1, -10 * S); },
  // loop back up into the opening sky
  9(O, k) { const dy = Math.round(ease(k) * FH); slide(O, F1, F2, 0, dy); clouds(O, dy); },
};
const fxb2 = new Buf(W, H);
const clouds = (O, dy) => { const c = once('trc', () => [1, 2, 3, 4, 5].map(i => A.cloud(300, 110, 100 + i, P('#a9c9ee', '#cfe4f8', '#eef7ff', '#ffffff', '#ffffff')))); [[-90, -70], [120, -40], [10, -20], [-130, 30], [170, 50], [20, -110]].forEach(([x, y], i) => comp(O, c[i % 5], x * S, dy / FH * (FH + 1020) - 510 + (y - 40) * S)); };

function frame(T) {
  let i = START.length - 1; while (i > 0 && T < START[i]) i--;
  for (let c = 1; c <= 9; c++) { const at = c === 9 ? DUR - TD / 2 : START[c], k = (T - at) / TD + .5; if (k > 0 && k < 1) { scene(c - 1, F1, T); if (c === 9) scene(0, F2, 0); else scene(c, F2, T); OUT.fill(0xff000000); TR[c](OUT, k); return OUT; } }
  scene(i, OUT, T); return OUT;
}
module.exports = { frame, START, NARR, TD };
if (require.main === module) {
  const [, , mode, a, b] = process.argv, fs = require('fs');
  if (mode === 'still') { const { createCanvas } = require('@napi-rs/canvas'); const ts = a.split(','), n = ts.length, cols = Math.min(n, 5), k = n > 1 ? 1 / 3 : 1, cv = createCanvas(FW * k * cols, FH * k * Math.ceil(n / cols)), g = cv.getContext('2d'); ts.forEach((t, i) => { const c = createCanvas(FW, FH), h = c.getContext('2d'), im = h.createImageData(FW, FH); const t0 = Date.now(); new Uint32Array(im.data.buffer).set(frame(+t)); console.error(t, Date.now() - t0, 'ms'); h.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, (i % cols) * FW * k, Math.floor(i / cols) * FH * k, FW * k, FH * k); }); fs.writeFileSync(b, cv.toBuffer('image/png')); }
  else for (let f = +a; f < +b; f++) { const u = Buffer.from(frame(f / FPS).buffer); let o = 0; while (o < u.length) { try { o += fs.writeSync(1, u, o); } catch (e) { if (e.code !== 'EAGAIN') throw e; } } }
}
