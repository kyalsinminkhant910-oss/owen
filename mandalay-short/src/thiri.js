// Thiri, 20, the storyteller. Taller, calmer proportions than the comic cast. Origin = waist.
'use strict';
const fs = require('fs'), path = require('path');
const { C, P, mix, dith, clamp, lerp, smooth, Buf, comp, S, ss } = require('./engine'), { GOLD } = require('./art'), TM = require('./timing');
const SK = P('#8a4a35', '#bd7350', '#e0a070', '#f2bd8c', '#fbd6a8'), HAIR = P('#0f0a18', '#1d1326', '#33213c', '#54395c'), INK = C('#24112c');
const SILK = P('#a58f98', '#d6c3bd', '#f1e5d6', '#fdf7ea', '#ffffff'), JADE = P('#0c3b40', '#12605a', '#1c8a78', '#43b397'), WINE = P('#4a0f2c', '#7a1b3e', '#a82c50', '#cf5068'), ROSE = P('#b0567a', '#dc7f9a', '#f5a9b4', '#ffd2d0');

// voice envelopes, one value per video frame
const env = {}; for (const k in TM.len) { if (!TM.has(k)) { env[k] = Array.from({ length: Math.round(TM.len[k] * 60) }, (_, i) => .09 * Math.abs(Math.sin(i * .21) * Math.sin(i * .067 + 1))); continue; } const b = fs.readFileSync(path.join(__dirname, '../voice', k + '.wav')), n = (b.length - 44) / 2, a = []; for (let i = 0; i < n; i += 400) { let s = 0, m = 0; for (let j = i; j < Math.min(n, i + 400); j++) { s += (b.readInt16LE(44 + j * 2) / 32768) ** 2; m++; } a.push(Math.sqrt(s / m)); } env[k] = a; }
const dur = k => env[k].length / 60;
const talk = (k, t) => { const a = env[k], i = Math.floor(t * 60); if (i < 0 || i >= a.length) return 0; let s = 0; for (let j = -3; j <= 3; j++) s += a[clamp(i + j, 0, a.length - 1)]; return clamp(s / 7 * 9); };

const acheik = (x, y, X, Y, sx) => { const w = Math.sin(sx * .3) * 4 + Math.sin(sx * .6) * 1.2, r = (((y + w) % 26) + 26) % 26, l = .56 - Math.sin(sx * .16) * .16 - x * .003; if (r < 2 || (r > 13 && r < 15)) return GOLD[dith([3, 4, 4, 5], l, X, Y)]; if (r > 5 && r < 7) return dith(ROSE, l, X, Y); if (r > 18 && r < 20) return dith(JADE.slice(1), l, X, Y); return dith(WINE, l, X, Y); };
function hand(b, x, y, a, pose, flip = 1) { b.push(); b.tr(x, y); b.rot(a); b.sc(flip, 1); b.ell(0, 3, 4.2, 5, SK[3]); if (pose === 'open') { for (let i = 0; i < 4; i++) b.cap(-2.6 + i * 1.8, 6, -4.4 + i * 3, 13 - Math.abs(i - 1.4), 1.3, 1, SK[3]); b.cap(3, 2, 7.5, 5, 1.4, 1, SK[3]); } else if (pose === 'point') { b.cap(-1, 6, -1, 15, 1.4, 1, SK[3]); for (let i = 0; i < 3; i++) b.ell(1 + i * 1.4, 7, 1.5, 2, SK[2]); b.cap(3, 3, 1, 7, 1.4, 1.2, SK[2]); } else { for (let i = 0; i < 4; i++) b.cap(-2.8 + i * 1.7, 5, -2.4 + i * 1.5, 10 - (i % 3), 1.2, 1, SK[i % 2 ? 2 : 3]); } b.cap(-4.6, -1.4, 4.6, -1.4, 1.5, 1.5, GOLD[4]); b.pop(); }
function arm(b, q, tx, ty, o) { // two-bone IK, slim fitted sleeve
  const x0 = q * 17, y0 = -50, l1 = 25, l2 = 25; let dx = tx - x0, dy = ty - y0, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .2); const base = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a = Math.sin(base + k) > Math.sin(base - k) ? base + k : base - k, x1 = x0 + Math.cos(a) * l1, y1 = y0 + Math.sin(a) * l1, e = Math.atan2(ty - y1, tx - x1), x2 = x1 + Math.cos(e) * l2, y2 = y1 + Math.sin(e) * l2;
  const f = (l, h) => (x, y, X, Y) => dith(SILK, l + (h - (x * .6 + y * .8)) * .02, X, Y, .5), c = q < 0 ? 3 : 2;
  hand(b, x2, y2, e - Math.PI / 2 + (o.wrist || 0), o.pose, o.flip || 1);
  b.cap(x0, y0, x1, y1, 7.6, 6.4, INK); b.cap(x1, y1, x2, y2, 6.2, 7.4, INK); b.cap(x0, y0, x1, y1, 6.6, 5.4, SILK[c]); b.cap(x1, y1, x2, y2, 5.2, 6.4, SILK[c]); b.cap(x0 - 1.5, y0, x1 - 1.5, y1, 2.4, 1.6, SILK[c + 1]); b.cap(x1 - 1.2, y1 - 1, lerp(x1, x2, .7) - 1.2, lerp(y1, y2, .7) - 1, 1.6, 1.6, SILK[c + 1]);
  const p = r => [lerp(x1, x2, r), lerp(y1, y2, r)], n = [-Math.sin(e) * 6, Math.cos(e) * 6]; for (const [r, col] of [[.86, GOLD[3]], [.97, GOLD[4]]]) { const [x, y] = p(r); b.cap(x - n[0], y - n[1], x + n[0], y + n[1], 1, 1, col); } for (let i = -1; i <= 1; i++) { const [x, y] = p(.915); b.ell(x + n[0] * i * .55, y + n[1] * i * .55, 1, 1, C('#cf5068')); }
}
function head(b, o) {
  const t = o.t, lk = o.look || [0, 0], bl = o.blink || 0, X0 = lk[0] * 1.8, Y0 = lk[1] * 1.4, f = Math.sin(t * 1.6);
  // coiled court bun, comb, flowers and the falling lock behind the shoulder
  b.ball(2, -31, 14, 13, HAIR, .02); b.curve(-9, -31, 2, -44, 14, -30, 1, 1, HAIR[3]); b.curve(-7, -27, 2, -37, 12, -26, .9, .9, HAIR[3]); b.ball(4, -43, 7.5, 6.5, HAIR, .06);
  b.shape(-24, -28, 24, 10, (x, y) => (x / 23.5) ** 2 + ((y + 3) / 24.5) ** 2 < 1, (x, y, X, Y) => dith(HAIR, .5 - x * .012 - y * .012, X, Y));
  const jaw = (x, y) => { if (y < 0) return (x / 19.5) ** 2 + (y / 22) ** 2 < 1; const v = y / 24; return v < 1 && Math.abs(x) < 19.5 * Math.pow(1 - Math.pow(v, 2.5), .62); };
  for (const q of [-1, 1]) { b.ball(q * 19.5, 4, 3.2, 5, SK.slice(1)); b.ell(q * 20, 10, 1.8, 1.8, GOLD[4]); b.cap(q * 20, 12, q * 20 + f * .8, 18, 1, 1.5, GOLD[4]); b.ell(q * 20 + f * .8, 19.5, 1.7, 2, C('#1c8a78')); }
  b.shape(-20, -22, 20, 24, jaw, (x, y, X, Y) => dith(SK, .8 - x * .011 - Math.max(0, y - 6) * .012 - (Math.abs(x) > 15 ? .1 : 0), X, Y, .45));
  // swept, centre-parted hair
  b.shape(-22, -25, 22, 8, (x, y) => (x / 21.5) ** 2 + ((y + 1) / 24) ** 2 < 1 && y < -15 + Math.pow(Math.abs(x) / 20, 1.9) * 21, (x, y, X, Y) => dith(HAIR, .5 - x * .012 + (Math.abs(Math.sin(Math.atan2(y + 24, x) * 9)) < .22 ? .3 : 0) - (y + 14) * .008, X, Y, .5));
  // thanaka: soft leaf-shaped sweeps
  for (const q of [-1, 1]) b.shape(q * 11 + X0 - 6, 3, q * 11 + X0 + 6, 13, (x, y) => { const u = (x - q * 11 - X0) * q, v = y - 8 + u * .35; return (u / 5.6) ** 2 + (v / 3.5) ** 2 < 1; }, (x, y) => { const u = (x - q * 11 - X0) * q, v = y - 8 + u * .35; return Math.abs(v) < .55 || Math.abs((u * 1.1 + Math.abs(v)) % 3) < .7 ? C('#d9b872', 190) : C('#fbe9b6', 225); });
  // eyes
  for (const q of [-1, 1]) {
    const x = q * 8.3 + X0, y = -1 + Y0, h = 4.3 * (1 - bl) * (o.soft ? .84 : 1);
    if (bl > .8 || o.shut) { b.curve(x - 4.6, y + .5, x, y + 3.4, x + 4.6, y, .9, .9, INK); b.line(x + q * 4, y + 1, x + q * 6, y - .5, INK); }
    else { b.shape(x - 5.4, y - 4.8, x + 5.4, y + 4, (a, c) => ((a - x) / 5.1) ** 2 + ((c - y) / h) ** 2 < 1, C('#fffaf2')); b.shape(x - 5, y - 4.4, x + 5, y + 4, (a, c) => ((a - x) / 5.1) ** 2 + ((c - y) / h) ** 2 < 1 && ((a - x - lk[0] * 1.3) / 3.3) ** 2 + ((c - y - lk[1]) / 4) ** 2 < 1, (a, c) => c - y - lk[1] > 1 ? C('#8a5230') : C('#2b1420')); b.rect(x - 1.8 + lk[0], y - 2.4, 2, 2, C('#ffffff')); b.curve(x - 5.4, y - h * .3, x, y - h * 1.5 - .4, x + 5.4, y - h * .5, 1, 1, INK); b.cap(x + q * 5, y - h * .4, x + q * 7.4, y - h * .9, .9, .5, INK); }
    b.curve(x - q * 4.4, y - 9.6 - (o.brow || 0), x + q * 1.5, y - 11 - (o.brow || 0), x + q * 6.8, y - 7.4 - (o.brow || 0) * .4, .75, .5, HAIR[2]);
  }
  b.line(X0 * 1.3 + 1.2, 3 + Y0, X0 * 1.3 + 2, 6.4 + Y0, SK[1]); b.line(X0 * 1.3 - .6, 7.4 + Y0, X0 * 1.3 + 1.6, 7.4 + Y0, SK[1]);
  const m = o.talk || 0, mx = X0 * 1.2, my = 14 + Y0, lip = C('#b83a50'); if (m > .12) { const h = 1 + m * 3.2, w = 4.4 - m * .7; b.ell(mx, my + h * .3, w + .9, h + .9, lip); b.ell(mx, my + h * .3, w - .4, h * .72, C('#5a1428')); if (m > .4) b.rect(mx - 2.4, my - h * .35, 4.8, 1, C('#ffffff')); b.ell(mx, my + h * 1.05, w * .6, .8, C('#e0707a')); } else { b.curve(mx - 5.4, my - 1.6, mx, my + 3, mx + 5.4, my - 1.6, .9, .9, lip); b.cap(mx - 1.6, my + 1.9, mx + 1.6, my + 1.9, .7, .7, C('#e0707a')); }
  // gold comb, padauk spray, jasmine rope
  b.curve(-10, -24, 2, -31, 14, -23, 1.8, 1.8, GOLD[3]); for (let i = 0; i < 6; i++) { const a = -9 + i * 4.4, y = -27.5 - Math.sin(i / 5 * Math.PI) * 3; b.cap(a, y, a, y - 3.6, 1.2, .6, GOLD[4]); b.ell(a, y + 1, .9, .9, i % 2 ? C('#cf5068') : C('#43b397')); }
  for (let i = 0; i < 7; i++) { const x = 15 + Math.sin(i * 2.2) * 5, y = -27 + i * 2.6; b.ell(x, y, 2.9, 2.7, C('#d98a10')); b.ell(x - .5, y - .5, 2.2, 2, C('#ffd53d')); b.dot(x, y, C('#fff6c0')); } for (let i = 0; i < 8; i++) b.ell(20 + Math.sin(i * .5 + t) * 1 + i * .3, -12 + i * 4, 2, 1.8, i % 3 === 2 ? C('#cf5068') : C('#fffaf0'));
}
// o: t, talk, look, blink, tilt, handL/handR {x,y,pose,wrist,bend}, seated, prop(b)
function thiri(b, o) {
  const t = o.t, br = Math.sin(t * 1.5) * .8, sw = Math.sin(t * 1.1);
  b.rot((o.lean || 0) + Math.sin(t * .8) * .008);
  // shawl behind
  b.curve(-19, -46, -34, -14, -31 + sw * 1.5, 34, 5, 6, ROSE[1]); b.curve(19, -46, 34, -14, 31 + sw * 1.5, 34, 5, 6, ROSE[0]);
  if (o.seated) {
    b.shape(-66, -2, 72, 40, (x, y) => { const u = (x - 3) / 68, top = -4 + 26 * Math.pow(Math.abs(u), 2.2); return Math.abs(u) < 1 && y > top && y < 38 - 8 * Math.pow(Math.abs(u), 4); }, (x, y, X, Y) => acheik(x, y - Math.abs(x) * .3, X, Y, x)); b.curve(-46, 34, 0, 24, 62, 33, 1.2, 1.2, WINE[0]); b.curve(-20, 6, 16, 12, 50, 24, 1, 1, WINE[0]); b.curve(20, 6, -14, 14, -48, 26, 1, 1, WINE[0]);
    b.curve(-62, 37, 0, 41, 68, 36, 1.8, 1.8, GOLD[4]);
  } else b.poly([[-14, -4], [14, -4], [21, 26], [21, 60], [17 + sw, 104], [-17 + sw, 104], [-21, 60], [-21, 26]], (x, y, X, Y) => acheik(x, y, X, Y, x + y * .06));
  // neck + bodice
  b.poly([[-5.5, -72], [5.5, -72], [6.5, -55], [-6.5, -55]], (x, y, X, Y) => dith(SK, .42 - (y + 72 < 6 ? .2 : 0) - x * .02, X, Y));
  b.push(); b.tr(0, br * .5);
  b.poly([[-8, -58], [8, -58], [20, -53], [21, -44], [15, -22], [13, 0], [-13, 0], [-15, -22], [-21, -44], [-20, -53]], (x, y, X, Y) => dith(JADE, .62 - x * .018 - (y + 50) * .004 + ((((X + Y) % 8) === 0 || ((X - Y + 800) % 8) === 0) ? .22 : 0), X, Y, .5)); // jade bodice
  b.shape(-9, -62, 9, -48, (x, y) => (x / 8.4) ** 2 + ((y + 59) / 8) ** 2 < 1 && y > -61, (x, y, X, Y) => dith(SK, .66 - x * .015, X, Y));
  // gold collar
  for (let r = 0; r < 3; r++) for (let i = -5; i <= 5; i++) { const a = i / 5 * 1.25, R = 9 + r * 3.4; b.ell(Math.sin(a) * R * 1.12, -59 + Math.cos(a) * R, 1.6, 1.6, r === 1 && i % 2 ? C('#cf5068') : GOLD[4 - (r === 2 ? 1 : 0)]); } b.ball(0, -43, 3, 3.6, P('#7a1b3e', '#cf5068', '#ffb0b8'));
  // htaingmathein jacket: ivory, open, flared and wired at the hem
  for (const q of [-1, 1]) {
    b.poly([[q * 9, -57], [q * 20, -54], [q * 22, -44], [q * 16, -20], [q * 17, -4], [q * 30, 3 + sw * .5], [q * 27, 9], [q * 11, 5], [q * 9, -20], [q * 12, -42]], (x, y, X, Y) => dith(SILK, .72 - x * .012 - (y > -4 ? -.05 : 0) + ((((X * 3 + Y * 5) % 23) === 0) ? -.3 : 0), X, Y, .5));
    for (const [w, c] of [[1.5, GOLD[3]], [.7, GOLD[5]]]) { b.curve(q * 9, -57, q * 14, -42, q * 9.5, -20, w, w, c); b.curve(q * 9.5, -20, q * 9, -6, q * 11, 5, w, w, c); b.curve(q * 11, 6, q * 20, 10, q * 29, 5 + sw * .5, w, w, c); }
    for (let i = 0; i < 5; i++) b.ell(q * (13.6 - i * .6), -45 + i * 9, 1.3, 1.3, i % 2 ? C('#cf5068') : C('#43b397'));
  }
  b.rect(-13, -3, 26, 4, GOLD[3]); b.rect(-13, -3, 26, 1.3, GOLD[5]); b.ball(0, -1, 3.4, 3.4, GOLD.slice(1));
  // shawl front
  b.curve(-19, -52, -27, -34, -26, -10, 4.4, 4.8, ROSE[2]); b.curve(-26, -10, -27, 12, -30 + sw * 2, 42, 4.8, 5.4, ROSE[2]); b.curve(-20, -52, -29, -34, -28, -10, 1.2, 1.2, ROSE[3]); b.curve(-28, -8, -29, 14, -32 + sw * 2, 40, 1.4, 1.4, ROSE[3]); b.curve(20, -52, 27, -36, 26, -14, 4, 4.6, ROSE[1]); if (!o.seated) { b.curve(26, -14, 27, 10, 30 + sw * 2, 40, 4.6, 5.2, ROSE[1]); for (let i = -2; i <= 2; i++) { b.cap(-30 + sw * 2 + i * 2, 46, -30 + sw * 2.6 + i * 2.2, 53, .7, .6, GOLD[4]); b.cap(30 + sw * 2 + i * 2, 44, 30 + sw * 2.6 + i * 2.2, 51, .7, .6, GOLD[4]); } }
  if (o.behind) o.behind(b, t);
  b.push(); b.tr(o.headX || 0, -82); b.rot((o.tilt || 0) + Math.sin(t * .9) * .02); b.sc(.87); head(b, o); b.pop();
  if (o.prop) o.prop(b, t);
  if (o.handL) arm(b, -1, o.handL.x, o.handL.y, o.handL); if (o.handR) arm(b, 1, o.handR.x, o.handR.y, o.handR);
  if (o.front) o.front(b, t); b.pop();
}
// saung gauk, the Burmese arched harp
function harp(b, t, pluck = 0) {
  const RED = P('#3a0c18', '#6e1a22', '#a83028', '#d95a38'); const nk = k => { const q = 1 - k; return [q * q * -26 + 2 * q * k * -74 + k * k * -50, q * q * 8 + 2 * q * k * 6 + k * k * -58]; };
  for (let i = 0; i < 11; i++) { const [x, y] = nk(.42 + i * .052), ex = -14 + i * 4.6, v = Math.sin(t * 60 + i) * pluck * (i % 3 === Math.floor(t * 4) % 3 ? 1.4 : .2); b.curve(x, y, (x + ex) / 2 + v, (y + 2) / 2 + v, ex, 2, .55, .55, i % 2 ? C('#fff2c8') : C('#ffd98a')); }
  let p = nk(0); for (let i = 1; i <= 16; i++) { const n = nk(i / 16); b.cap(p[0], p[1], n[0], n[1], 5.4 - i * .17, 5.2 - i * .17, INK); p = n; } p = nk(0); for (let i = 1; i <= 16; i++) { const n = nk(i / 16); b.cap(p[0], p[1], n[0], n[1], 4.2 - i * .17, 4 - i * .17, i % 5 === 4 ? GOLD[4] : RED[2]); b.cap(p[0] - 1, p[1] - 1, n[0] - 1, n[1] - 1, .8, .8, RED[3]); p = n; }
  for (let i = 0; i < 6; i++) { const [x, y] = nk(.45 + i * .1), s = Math.sin(t * 2 + i) * 1.4; b.cap(x - 2, y + 1, x - 7 + s, y + 12, 1.2, 1.7, C('#cf5068')); b.cap(x - 7 + s, y + 12, x - 8 + s * 1.4, y + 17, .8, 1.6, C('#ffd34f')); } b.ball(-50, -61, 4, 4, GOLD);
  b.shape(-32, -3, 48, 22, (x, y) => { const u = (x - 8) / 39; return Math.abs(u) < 1 && y > -1 + u * u * 1.5 && y < 19 * Math.pow(1 - u * u, .55); }, (x, y, X, Y) => { if (y < 3) return GOLD[(X % 4 < 2) ? 4 : 3]; if (y > 6 && y < 9) return ((X >> 1) % 3) ? GOLD[4] : RED[0]; const d = Math.hypot(((x + 400) % 13) - 6.5, y - 12.5); return d < 2.4 ? GOLD[4] : dith(RED, .8 - y / 30 - x * .004, X, Y); });
}
module.exports = { thiri, harp, talk, dur, INK };
