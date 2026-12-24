// Tiny software renderer for pixel art. Art is rasterised on a chunky grid
// (360x640) and composited at 1080x1920, so motion is smooth while pixels stay crisp.
'use strict';
const W = 360, H = 640, S = 3, FW = W * S, FH = H * S;

const C = (hex, a = 255) => {
  const n = parseInt(hex.slice(1), 16);
  return ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
const mix = (a, b, k) => {
  const f = (s) => { const x = (a >>> s) & 255, y = (b >>> s) & 255; return Math.round(x + (y - x) * k); };
  return ((255 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
};
const alpha = (c, a) => ((c & 0xffffff) | (Math.round(Math.max(0, Math.min(1, a)) * 255) << 24)) >>> 0;
const over = (dst, src) => {
  const a = src >>> 24;
  if (a === 255) return src;
  if (a === 0) return dst;
  const ia = 255 - a, da = dst >>> 24;
  if (da === 0) return src;
  const r = ((src & 255) * a + (dst & 255) * ia) / 255 | 0;
  const g = (((src >> 8) & 255) * a + ((dst >> 8) & 255) * ia) / 255 | 0;
  const b = (((src >> 16) & 255) * a + ((dst >> 16) & 255) * ia) / 255 | 0;
  return ((Math.max(a, da) << 24) | (b << 16) | (g << 8) | r) >>> 0;
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
// pick a palette entry for brightness v (0..1) with ordered dithering
const dith = (pal, v, x, y, amt = 0.8) => {
  const i = Math.floor(v * pal.length + BAYER[(y & 3) * 4 + (x & 3)] * amt);
  return pal[i < 0 ? 0 : i >= pal.length ? pal.length - 1 : i];
};
const P = (...h) => h.map(x => C(x));

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (n, k = 0) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ss = (t, a, b) => smooth(prog(t, a, b));
const outBack = (k, s = 1.7) => { k = clamp(k) - 1; return k * k * ((s + 1) * k + s) + 1; };
const outElastic = k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -9 * k) * Math.sin((k * 9 - 0.75) * 2.0944) + 1;
const outCubic = k => 1 - Math.pow(1 - clamp(k), 3);
const inCubic = k => Math.pow(clamp(k), 3);
// smooth keyframes: [[t,v],...]
const key = (t, ks, e = smooth) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], e((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
};

class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.m = [1, 0, 0, 1, 0, 0]; this.st = []; }
  clear() { this.d.fill(0); this.m = [1, 0, 0, 1, 0, 0]; this.st.length = 0; return this; }
  push() { this.st.push(this.m.slice()); return this; }
  pop() { this.m = this.st.pop(); return this; }
  tr(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; return this; }
  rot(a) { const [p, q, r, s] = this.m, c = Math.cos(a), n = Math.sin(a); this.m[0] = p * c + r * n; this.m[1] = q * c + s * n; this.m[2] = r * c - p * n; this.m[3] = s * c - q * n; return this; }
  sc(x, y = x) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; return this; }
  px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.d[i] = over(this.d[i], c); }
  dot(x, y, c) { const m = this.m; this.px(Math.floor(m[0] * x + m[2] * y + m[4]), Math.floor(m[1] * x + m[3] * y + m[5]), c); }
  // generic shape: local bbox, inside(lx,ly), colour (value or fn(lx,ly,px,py))
  shape(x0, y0, x1, y1, inside, col) {
    const m = this.m, det = m[0] * m[3] - m[1] * m[2]; if (Math.abs(det) < 1e-6) return;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
      const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5];
      if (X < ax) ax = X; if (X > bx) bx = X; if (Y < ay) ay = Y; if (Y > by) by = Y;
    }
    ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); bx = Math.min(this.w - 1, Math.ceil(bx)); by = Math.min(this.h - 1, Math.ceil(by));
    const ia = m[3] / det, ib = -m[1] / det, ic = -m[2] / det, id = m[0] / det, fn = typeof col === 'function';
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const dx = x + 0.5 - m[4], dy = y + 0.5 - m[5], lx = ia * dx + ic * dy, ly = ib * dx + id * dy;
      if (inside(lx, ly)) { const c = fn ? col(lx, ly, x, y) : col; if (c) { const i = y * this.w + x; this.d[i] = over(this.d[i], c); } }
    }
  }
  rect(x, y, w, h, c) { this.shape(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, c); return this; }
  ell(cx, cy, rx, ry, c) { this.shape(cx - rx, cy - ry, cx + rx, cy + ry, (a, b) => { a = (a - cx) / rx; b = (b - cy) / ry; return a * a + b * b <= 1; }, c); return this; }
  // lit ellipse: palette dark->light, light from upper left
  ball(cx, cy, rx, ry, pal, bias = 0) {
    return this.ell(cx, cy, rx, ry, (a, b, x, y) => {
      const u = (a - cx) / rx, v = (b - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(pal, 0.12 + bias + 0.62 * z - 0.24 * u - 0.36 * v, x, y, 0.5);
    });
  }
  poly(pts, c) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const n = pts.length;
    this.shape(x0, y0, x1, y1, (a, b) => {
      let r = false;
      for (let i = 0, j = n - 1; i < n; j = i++) { const p = pts[i], q = pts[j]; if ((p[1] > b) !== (q[1] > b) && a < (q[0] - p[0]) * (b - p[1]) / (q[1] - p[1]) + p[0]) r = !r; }
      return r;
    }, c); return this;
  }
  // tapered capsule
  cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6, R = Math.max(r0, r1);
    this.shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (a, b) => {
      const k = clamp(((a - x0) * dx + (b - y0) * dy) / L), ex = a - x0 - dx * k, ey = b - y0 - dy * k, r = r0 + (r1 - r0) * k; return ex * ex + ey * ey <= r * r;
    }, c); return this;
  }
  line(x0, y0, x1, y1, c) { // 1px
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); return this;
  }
  curve(x0, y0, cx, cy, x1, y1, r0, r1, c, n = 10) {
    let px = x0, py = y0;
    for (let i = 1; i <= n; i++) { const k = i / n, q = 1 - k, x = q * q * x0 + 2 * q * k * cx + k * k * x1, y = q * q * y0 + 2 * q * k * cy + k * k * y1; this.cap(px, py, x, y, lerp(r0, r1, (i - 1) / n), lerp(r0, r1, k), c); px = x; py = y; }
    return this;
  }
  blit(b, X, Y, flip = false) {
    X = Math.round(X); Y = Math.round(Y);
    for (let y = 0; y < b.h; y++) { const yy = y + Y; if (yy < 0 || yy >= this.h) continue; for (let x = 0; x < b.w; x++) { const xx = x + X; if (xx < 0 || xx >= this.w) continue; const c = b.d[y * b.w + (flip ? b.w - 1 - x : x)]; if (c >>> 24) { const i = yy * this.w + xx; this.d[i] = over(this.d[i], c); } } }
    return this;
  }
  // rim light + tint + outline
  finish({ outline = C('#2a1430'), rim = 0, rimDir = -1, tint = 0, tintK = 0 } = {}) {
    const { w, h, d } = this;
    if (tintK) for (let i = 0; i < d.length; i++) if (d[i] >>> 24) d[i] = ((mix(d[i], mul(d[i], tint), tintK) & 0xffffff) | (d[i] & 0xff000000)) >>> 0;
    if (rim) {
      const s = d.slice();
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (s[i] >>> 24 > 200 && !(s[i + rimDir] >>> 24 && s[i - w] >>> 24)) d[i] = mix(d[i], rim, 0.6); }
    }
    if (outline) {
      const s = d.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (s[i] >>> 24) continue; if ((x && s[i - 1] >>> 24 > 200) || (x < w - 1 && s[i + 1] >>> 24 > 200) || (y && s[i - w] >>> 24 > 200) || (y < h - 1 && s[i + w] >>> 24 > 200)) d[i] = outline; }
    }
    return this;
  }
}
const mul = (a, b) => ((255 << 24) | ((((a >> 16) & 255) * ((b >> 16) & 255) / 255) << 16) | ((((a >> 8) & 255) * ((b >> 8) & 255) / 255) << 8) | ((a & 255) * (b & 255) / 255)) >>> 0;

// composite a pixel buffer onto the full-res frame. hx,hy in OUTPUT pixels.
function comp(F, b, hx, hy, o = {}) {
  const sx = o.sx || o.s || S, sy = o.sy || o.s || S, al = o.alpha === undefined ? 1 : o.alpha; if (al <= 0) return;
  hx = Math.round(hx); hy = Math.round(hy);
  const w = Math.round(b.w * sx), h = Math.round(b.h * sy);
  const y0 = Math.max(0, hy, o.y0 || 0), y1 = Math.min(FH, hy + h, o.y1 === undefined ? FH : o.y1), d = b.d, bw = b.w;
  for (let y = y0; y < y1; y++) {
    const by = Math.min(b.h - 1, ((y - hy) / sy) | 0), off = o.sway ? Math.round(o.sway(by)) : 0, L = hx + off;
    const xa = Math.max(0, L), xb = Math.min(FW, L + w), row = by * bw;
    let i = y * FW + xa;
    if (sx === 3) {
      for (let x = xa; x < xb; x++, i++) { const c = d[row + (((x - L) * 21846) >>> 16)], a = c >>> 24; if (a === 0) continue; if (a === 255 && al === 1) F[i] = c; else F[i] = over(F[i], al === 1 ? c : (c & 0xffffff | ((a * al) << 24)) >>> 0); }
    } else for (let x = xa; x < xb; x++, i++) { const c = d[row + Math.min(bw - 1, ((x - L) / sx) | 0)], a = c >>> 24; if (a === 0) continue; F[i] = over(F[i], al === 1 ? c : (c & 0xffffff | ((a * al) << 24)) >>> 0); }
  }
}
// additive glow in banded pixel rings. centre/radius in art pixels
function glow(F, cx, cy, r, col, k = 1, bands = 7) {
  const R = col & 255, G = (col >> 8) & 255, B = (col >> 16) & 255;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const q = 1 - Math.hypot(x + .5 - cx, y + .5 - cy) / r; if (q <= 0) continue;
    const v = Math.max(0, Math.floor(q * q * bands + BAYER[(y & 3) * 4 + (x & 3)] * 0.9 + 0.5) / bands) * k; if (v <= 0) continue;
    const ar = R * v, ag = G * v, ab = B * v;
    for (let j = 0; j < S; j++) { let i = (y * S + j) * FW + x * S; for (let n = 0; n < S; n++, i++) { const c = F[i], r2 = (c & 255) + ar, g2 = ((c >> 8) & 255) + ag, b2 = ((c >> 16) & 255) + ab; F[i] = ((255 << 24) | ((b2 > 255 ? 255 : b2) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (r2 > 255 ? 255 : r2)) >>> 0; } }
  }
}
// reflective water: mirrors the frame above yTop (art px)
function water(F, yTop, yBot, t, tint, deep, k = 0.5, spark = C('#ffffff'), wob = 1) {
  const Y0 = Math.round(yTop * S), rowsrc = new Uint32Array(W);
  for (let Y = Math.max(0, Y0); Y < Math.min(FH, yBot * S); Y += S) {
    const j = (Y - Y0) / S, dep = j / (yBot - yTop), sy = Math.round(Y0 - 2 - j * S * 1.1);
    const off = Math.sin(j * 0.55 - t * 3.1) * (1 + dep * 5) * wob + Math.sin(j * 0.21 + t * 1.7) * 2 * wob;
    const kk = clamp(k + dep * 0.32), base = mix(tint, deep, dep);
    for (let x = 0; x < W; x++) {
      let c = base;
      if (sy >= 0) { const sx = clamp(Math.round(x + off), 0, W - 1); c = mix(F[sy * FW + sx * S + 1], base, kk); }
      const n = Math.sin(x * (0.16 - dep * 0.07) + j * 1.9 + t * 1.3) + Math.sin(x * 0.053 - j * 0.83 - t * 1.9);
      if (n > 1.72 - dep * .1 && (j | 0) % 3 !== 1) c = mix(c, spark, 0.55); else if (n < -1.66) c = mix(c, deep, 0.4);
      rowsrc[x] = c;
    }
    for (let q = 0; q < S && Y + q < FH; q++) { let i = (Y + q) * FW; for (let x = 0; x < W; x++) { const c = rowsrc[x]; F[i++] = c; F[i++] = c; F[i++] = c; } }
  }
}
function grade(F, col, k) { if (k <= 0) return; for (let i = 0; i < F.length; i++) F[i] = mix(F[i], col, k); }

module.exports = { W, H, S, FW, FH, C, P, mix, mul, alpha, over, dith, BAYER, rng, hash, clamp, lerp, smooth, prog, ss, outBack, outElastic, outCubic, inCubic, key, Buf, comp, glow, water, grade };
