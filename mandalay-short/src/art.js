// Background building blocks: skies, clouds, trees, stupas, palaces, props.
'use strict';
const { W, H, C, P, mix, alpha, dith, rng, hash, clamp, lerp, Buf } = require('./engine');

const GOLD = P('#5e2a16', '#94481a', '#cf7a1e', '#f0a92e', '#ffd34f', '#fff2a8');
const WHITE = P('#5d5a86', '#8d8bb4', '#bcbcda', '#e2e2f0', '#fbf8f4', '#ffffff');
const TEAK = P('#1f0f16', '#3a1b1c', '#5b2b20', '#824224', '#ab622e', '#d58f48');
const RED = P('#4a1226', '#7d1f2c', '#ab3030', '#d14a35', '#ea7046');
const LEAF = P('#0f2b33', '#15463f', '#21683f', '#3f9142', '#7dbb45', '#c8e25c');
const TRUNK = P('#2c1720', '#4f2b28', '#7a4730', '#a56b40');

function sky(stops, h = H, w = W) { // stops: [[v,hex],...] many small bands
  const b = new Buf(w, h), cs = stops.map(s => [s[0], C(s[1])]), N = 26, pal = [];
  for (let i = 0; i < N; i++) { const v = i / (N - 1); let j = 1; while (j < cs.length - 1 && cs[j][0] < v) j++; pal.push(mix(cs[j - 1][1], cs[j][1], clamp((v - cs[j - 1][0]) / (cs[j][0] - cs[j - 1][0])))); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.d[y * w + x] = dith(pal, y / h, x, y, 1);
  return b;
}
function cloud(w, h, seed, pal) {
  const b = new Buf(w, h), r = rng(seed), cs = [];
  const n = 7 + (w / 14 | 0);
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, e = Math.sin(u * Math.PI), R = h * (0.16 + 0.3 * e * (0.6 + r() * .6)); cs.push([lerp(R + 1, w - R - 1, u), Math.max(R + 1, h - R * (0.7 + r() * 1.1) - 2), R]); }
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) {
    let best = -1; for (const [cx, cy, R] of cs) { const dx = (x - cx) / R, dy = (y - cy) / R, q = dx * dx + dy * dy; if (q < 1) { const v = 0.5 - dy * 0.42 - dx * 0.16 + (1 - q) * .1; if (v > best) best = v; } }
    if (best < 0 && y > h * 0.72) { const u = x / w, e = Math.sin(u * Math.PI); if (y > h - 2 - h * .2 * e && u > .05 && u < .95) best = 0.12; }
    if (best >= 0) b.d[y * w + x] = dith(pal, clamp(best * (1.15 - 0.45 * y / h)), x, y, 0.7);
  }
  return b;
}
function foliage(b, cx, cy, rx, ry, seed, pal, flowers) {
  const r = rng(seed), cl = [], n = Math.round(9 + rx * ry / 130);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()); const R = Math.min(rx, ry) * (0.26 + r() * 0.2); cl.push([cx + Math.cos(a) * q * (rx - R * .7), cy + Math.sin(a) * q * (ry - R * .7), R]); }
  cl.sort((a, c) => c[1] - a[1] + (r() - .5) * 8); cl.reverse();
  for (const [x, y, R] of cl) {
    const hi = clamp(0.62 - (y - cy) / ry * 0.34 - (x - cx) / rx * 0.14);
    b.ell(x, y, R, R * .85, (a, c, X, Y) => { const u = (a - x) / R, v = (c - y) / R, e = u * u + v * v; if (e > .66 && hash(X * 3 + Y * 91, 7) > .55) return 0; const nz = (hash(X >> 1, Y >> 1) - .5) * .22; return dith(pal, clamp(hi - v * 0.38 - u * .16 + nz - .1), X, Y, .5); });
    if (flowers) for (let i = 0; i < R * 1.3; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * R * .85, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * .8 - 1; b.dot(X, Y, flowers[r() * flowers.length | 0]); b.dot(X + 1, Y, flowers[0]); }
  }
}
function tree(w, h, seed, pal = LEAF, flowers) {
  const b = new Buf(w, h), r = rng(seed), cx = w / 2, tw = Math.max(3, w * .05);
  b.curve(cx + (r() - .5) * 8, h, cx - 4, h * .72, cx, h * .42, tw * 1.3, tw * .7, (a, c, x, y) => dith(TRUNK, .55 - (a - cx) / tw * .28 + (hash(x, y >> 2) - .5) * .3, x, y));
  b.curve(cx, h * .68, cx - w * .1, h * .55, cx - w * .24, h * .45, tw * .6, tw * .3, TRUNK[1]); b.curve(cx, h * .62, cx + w * .1, h * .5, cx + w * .24, h * .4, tw * .6, tw * .3, TRUNK[2]);
  foliage(b, cx, h * .34, w * .47, h * .31, seed + 5, pal, flowers);
  return b;
}
function palm(w, h, seed, pal = LEAF) {
  const b = new Buf(w, h), r = rng(seed), tx = w * .5, ty = h * .3, bx = w * (.42 + r() * .16);
  b.curve(bx, h, bx, h * .6, tx, ty, 4.5, 2.6, (a, c, x, y) => (y % 5 === 0) ? TRUNK[0] : dith(TRUNK, .5 - (x % 7) * .03 + (hash(y >> 2) - .5) * .3, x, y));
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI * (0.02 + 0.96 * (i / 14)) + (r() - .5) * .2, L = w * (.4 + r() * .09), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + L * .38, mx = tx + Math.cos(a) * L * .55, my = ty + Math.sin(a) * L * .9 - 5;
    for (let k = 0; k <= 1; k += .022) {
      const q = 1 - k, x = q * q * tx + 2 * q * k * mx + k * k * ex, y = q * q * ty + 2 * q * k * my + k * k * ey, l = (1 - k * .75) * 12 * Math.min(1, k * 6);
      const c = dith(pal, .32 + .45 * Math.sin(-a) + (i % 3) * .08, x | 0, y | 0);
      b.line(x, y, x + Math.cos(a) * 4 - 1, y + l, c); if (k > .1) b.line(x, y, x + Math.cos(a) * 4, y - l * .22, pal[4]);
    }
  }
  for (let i = 0; i < 4; i++) b.ball(tx - 5 + i * 3.6, ty + 5 + (i % 2) * 3, 3.2, 3.6, P('#3a1b1c', '#6d3a22', '#a9682e'));
  return b;
}
// golden bell stupa drawn with a lathe profile
function stupa(b, cx, base, h, w, pal = GOLD, detail = true) {
  const prof = v => { // v 0 bottom ..1 top -> radius
    if (v < .06) return 1; if (v < .11) return .9; if (v < .17) return .8; if (v < .22) return .7; if (v < .25) return .74;
    if (v < .5) { const k = (v - .25) / .25; return lerp(.62, .27, Math.pow(k, .62)) + (k > .42 && k < .52 ? .03 : 0); }
    if (v < .74) { const k = (v - .5) / .24; return lerp(.25, .1, k) + ((Math.floor(k * 7) % 2) ? .025 : 0); }
    if (v < .83) { const k = (v - .74) / .09; return .07 + .045 * Math.sin(k * Math.PI); }
    if (v < .91) { const k = (v - .83) / .08; return .1 * (1 - k) + .02; } return .014;
  };
  for (let y = 0; y < h; y++) {
    const v = y / h, r = Math.max(.5, prof(v) * w / 2), Y = base - 1 - y;
    for (let x = Math.ceil(-r); x <= r; x++) {
      const u = x / (r + .01); let L = .56 - u * .42 - Math.max(0, u - .4) * .3 + Math.sqrt(1 - u * u) * .12;
      if (prof(v + 1.5 / h) < prof(v) - .03) L += .22; if (prof(v - 1.5 / h) > prof(v) + .03 || (detail && v > .22 && v < .25)) L -= .2;
      if (detail && v < .2 && v > .02 && (x + 300) % 6 === 0) L -= .16;
      if (detail && v > .27 && v < .31 && (x + 300) % 4 < 2) L += .16;
      b.px(cx + x, Y, dith(pal, clamp(L, 0, .999), Math.round(cx + x), Y, .7));
    }
  }
  if (h > 50) { b.px(cx, base - h - 1, pal[5]); b.px(cx, base - h - 2, pal[5]); }
}
// Kuthodaw-style white shrine sheltering one marble slab
function shrine(b, cx, base, s, pal = WHITE) {
  const w = 44 * s, L = Math.round(cx - w / 2), h1 = 34 * s;
  const face = (a, c, x, y) => dith(pal, .74 - (a - L) / w * .36 - (c > base - 6 * s ? .12 : 0), x, y, .6);
  b.rect(L - 3 * s, base - 6 * s, w + 6 * s, 6 * s, face); b.rect(L, base - h1, w, h1, face);
  b.rect(L - 2 * s, base - h1 - 3 * s, w + 4 * s, 4 * s, pal[4]); b.rect(L - 1 * s, base - h1 + s, w + 2 * s, 1.4 * s, pal[1]);
  // doorway + slab
  const dw = 16 * s, dh = 23 * s;
  b.ell(cx, base - 6 * s - dh + dw / 2, dw / 2 + 2.4 * s, dw / 2 + 2.4 * s, pal[1]); b.rect(cx - dw / 2 - 2.4 * s, base - 6 * s - dh + dw / 2, dw + 4.8 * s, dh - dw / 2, pal[1]);
  b.poly([[cx - 5 * s, base - dh - 4 * s], [cx, base - dh - 17 * s], [cx + 5 * s, base - dh - 4 * s]], pal[3]);
  b.ell(cx, base - 6 * s - dh + dw / 2, dw / 2, dw / 2, C('#2b2547')); b.rect(cx - dw / 2, base - 6 * s - dh + dw / 2, dw, dh - dw / 2, C('#2b2547'));
  b.rect(cx - 5 * s, base - 22 * s, 10 * s, 16 * s, C('#a9a6cf')); b.ell(cx, base - 22 * s, 5 * s, 4 * s, C('#c3c1e2'));
  for (let i = 0; i < 6; i++) b.rect(cx - 3.6 * s, base - (21 - i * 2.4) * s, 7 * s, Math.max(1, .8 * s), C('#6b6799'));
  // tiers
  let y = base - h1 - 3 * s, ww = w * .86;
  for (let i = 0; i < 3; i++) { b.rect(cx - ww / 2, y - 5 * s, ww, 5 * s, (a, c, X, Y) => dith(pal, .78 - (a - cx + ww / 2) / ww * .4, X, Y, .6)); b.rect(cx - ww / 2 - s, y - 5 * s, ww + 2 * s, Math.max(1, 1.2 * s), pal[5]); for (const q of [-1, 1]) b.poly([[cx + q * ww / 2 - 2 * s, y - 5 * s], [cx + q * ww / 2, y - 12 * s], [cx + q * ww / 2 + 2 * s, y - 5 * s]], pal[4]); y -= 5 * s; ww *= .76; }
  stupa(b, Math.round(cx), Math.round(y + 3 * s), Math.round(44 * s), ww * 1.3, pal, false);
  const top = Math.round(y + 3 * s - 44 * s); b.poly([[cx - 3 * s, top + 6 * s], [cx, top - 5 * s], [cx + 3 * s, top + 6 * s]], GOLD[4]); b.rect(cx - 3.4 * s, top + 5 * s, 7 * s, Math.max(1, s), GOLD[2]);
}
// tiered pyatthat roof
function pyatthat(b, cx, base, w, tiers, o = {}) {
  const roof = o.roof || RED, trim = o.trim || GOLD, wall = o.wall || RED, wh = o.wh || w * .22; let y = base, ww = w;
  if (wh > 0) {
    b.rect(cx - w * .36, y - wh, w * .72, wh, (a, c, X, Y) => dith(wall, .7 - Math.abs(a - cx) / w * .7, X, Y));
    const n = Math.max(3, Math.round(w / 12)); for (let i = 0; i <= n; i++) { const x = cx - w * .36 + w * .72 * i / n; b.rect(x - 1, y - wh, 2.4, wh, trim[3]); b.rect(x + 1, y - wh, 1, wh, trim[1]); }
    b.rect(cx - w * .06, y - wh * .8, w * .12, wh * .8, C('#2a1024')); y -= wh;
  }
  for (let i = 0; i < tiers; i++) {
    const rh = Math.max(4, ww * .15), top = ww * .52;
    b.shape(cx - ww / 2 - 3, y - rh - 5, cx + ww / 2 + 3, y + 2, (a, c) => { const u = Math.abs(a - cx) / (ww / 2); if (u > 1) return false; const v = (y - c) / rh; const lim = u < .52 ? 1 : 1 - (u - .52) / .48; return v <= lim + (u > .86 ? (u - .86) * 3 : 0) && v >= -.05 + Math.pow(u, 6) * .35; },
      (a, c, X, Y) => { const v = (y - c) / rh, u = (a - cx) / ww; if (v < .14 + Math.pow(Math.abs(u) * 2, 6) * .35) return trim[(X & 3) ? 4 : 2]; return dith(roof, .42 + v * .38 - u * .45 - ((Y % 3 === 0) ? .14 : 0) - (((X + (Y / 3 | 0) * 2) & 3) === 0 ? .08 : 0), X, Y, .6); });
    for (const q of [-1, 1]) { const x = cx + q * ww / 2; b.poly([[x - q * 5, y - rh * .2], [x + q * 2, y - rh * .75 - 3], [x, y]], trim[4]); }
    b.poly([[cx - ww * .1, y - 1], [cx, y - rh * 1.25], [cx + ww * .1, y - 1]], trim[3]); b.poly([[cx - ww * .055, y - 1], [cx, y - rh * .85], [cx + ww * .055, y - 1]], roof[1]);
    y -= rh; const nh = Math.max(2, rh * .42);
    b.rect(cx - top * .42, y - nh, top * .84, nh + 1, (a, c, X, Y) => (X & 3) === 0 ? trim[3] : wall[1]); y -= nh; ww *= .74;
  }
  stupa(b, Math.round(cx), Math.round(y + 2), Math.round(w * .42), ww * .8, trim, false);
  return y;
}
function wall(b, x0, x1, base, h, pal = RED) {
  for (let x = x0; x < x1; x++) for (let y = 0; y < h; y++) {
    const Y = base - 1 - y, mer = y > h - 7; if (mer && ((x % 13) + 13) % 13 > 7) continue;
    const row = Y / 4 | 0, m = Y % 4 === 0 || (x + (row & 1) * 4) % 8 === 0;
    let v = .5 + y / h * .22 + (hash((x + (row & 1) * 4) / 8 | 0, row) - .5) * .22 - (m ? .2 : 0); if (y === h - 1 || (!mer && y === h - 8)) v = .95;
    b.px(x, Y, dith(pal, v, x, Y, .4));
  }
  b.rect(x0, base - 3, x1 - x0, 3, pal[0]);
}
function hills(w, h, seed, pal, amp, base, dens = .8) {
  const b = new Buf(w, h), a = hash(seed) * 9, f = x => base - amp * (.5 + .3 * Math.sin(x * .013 + a) + .2 * Math.sin(x * .034 + a * 2)) - 3 * Math.abs(Math.sin(x * .17 + a)) - 2 * hash(x >> 2, seed);
  for (let x = 0; x < w; x++) { const y0 = f(x) | 0; for (let y = Math.max(0, y0); y < h; y++) { const k = (y - y0) / (h - y0), n = hash((x + (y >> 2)) >> 2, y >> 2); b.d[y * w + x] = dith(pal, clamp(.75 - k * .8 + (n - .5) * .5 * dens), x, y, .6); } }
  b.top = f; return b;
}
function grass(b, x0, x1, y0, y1, seed, pal, flowers) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const n = hash(x >> 1, (y >> 1) + seed), m = Math.sin(x * .05 + y * .11 + seed) * .12; b.px(x, y, dith(pal, clamp(.55 - (y - y0) / (y1 - y0) * .3 + (n - .5) * .3 + m), x, y, .6)); }
  const r = rng(seed); for (let i = 0; i < (x1 - x0) * (y1 - y0) / 130; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), c = pal[pal.length - 1 - (r() * 2 | 0)]; b.line(x, y, x - 1, y - 3, c); b.line(x + 2, y, x + 3, y - 4, c); if (flowers && r() > .72) { const f = flowers[r() * flowers.length | 0]; b.rect(x - 1, y - 5, 3, 1, f); b.rect(x, y - 6, 1, 3, f); b.px(x, y - 5, C('#fff6c0')); } }
}
function paving(b, y0, y1, pal, seed = 1) { // perspective flagstones
  for (let y = y0; y < y1; y++) { const d = (y - y0 + 6) / 6, row = Math.floor(Math.log(d) * 5.2), rn = Math.floor(Math.log((y - y0 + 5) / 6) * 5.2); for (let x = 0; x < b.w; x++) { const u = (x - b.w / 2) / (d * 5 + 9) + (row & 1) * .5, c = Math.floor(u), e = u - c < .04; b.px(x, y, dith(pal, clamp(.6 + (hash(c, row + seed) - .5) * .28 + (hash(x, y) - .5) * .1 - (e || row !== rn ? .3 : 0)), x, y, .5)); } }
}
function lantern(b, x, y, r, pal, lit = 1) {
  b.line(x, y - r * 1.6, x, y - r, C('#4a2a2a')); b.rect(x - r * .5, y - r * 1.12, r, 2, GOLD[3]);
  b.ell(x, y, r, r * .95, (a, c, X, Y) => { const u = (a - x) / r, v = (c - y) / r; const rib = Math.abs(((Math.asin(clamp(u, -1, 1)) * 3.2) % 1)) < .16; return dith(pal, .95 * lit - Math.abs(u) * .35 - v * v * .3 - (rib ? .2 : 0), X, Y, .5); });
  b.rect(x - r * .5, y + r * .85, r, 2, GOLD[2]); for (let i = -1; i <= 1; i++) b.line(x + i * 2, y + r + 1, x + i * 2.4, y + r * 1.8, i ? pal[2] : GOLD[4]);
}
function bunting(b, x0, y0, x1, y1, sag, t, cols, n = 14) {
  const p = k => [lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag]; let q = p(0);
  for (let i = 1; i <= 40; i++) { const r = p(i / 40); b.line(q[0], q[1], r[0], r[1], C('#5a3040')); q = r; }
  for (let i = 0; i < n; i++) { const [x, y] = p((i + .5) / n), w = Math.sin(t * 5 + i * .9) * 2.4, c = cols[i % cols.length]; b.poly([[x - 4.5, y], [x + 4.5, y], [x + w, y + 12]], c); b.line(x - 4, y + 1, x + 4, y + 1, mix(c, C('#ffffff'), .4)); }
}
module.exports = { GOLD, WHITE, TEAK, RED, LEAF, TRUNK, sky, cloud, foliage, tree, palm, stupa, shrine, pyatthat, wall, hills, grass, paving, lantern, bunting };
