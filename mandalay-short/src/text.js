'use strict';
const path = require('path'); const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const { C, Buf, comp, outElastic, outBack, clamp, FW, mix } = require('./engine');
GlobalFonts.registerFromPath(path.join(__dirname, '../fonts/Jersey10.ttf'), 'Pix'); GlobalFonts.registerFromPath(path.join(__dirname, '../fonts/Padauk-Bold.ttf'), 'Bur');
const cache = new Map();
// text -> outlined pixel buffer (1 text px = `s` output px chosen at draw time)
function label(str, size, col, o = {}) {
  const k = JSON.stringify([str, size, col, o]); if (cache.has(k)) return cache.get(k);
  const font = `${size}px ${/[\u1000-\u109f]/.test(str) ? 'Bur' : 'Pix'}`; const m = createCanvas(8, 8).getContext('2d'); m.font = font; const mt = m.measureText(str), w = Math.ceil(mt.width) + 12, h = Math.ceil(size * (o.lh || 1.5)) + 10;
  const cv = createCanvas(w, h), g = cv.getContext('2d'); g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(str, 5, Math.round(size * 1.05) + 3);
  const im = g.getImageData(0, 0, w, h).data, b = new Buf(w, h), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && im[(y * w + x) * 4 + 3] > 115;
  const ol = C(o.outline || '#2a1430'), top = C(o.top || col), bot = C(col), R = o.r || 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (on(x, y)) { b.d[y * w + x] = y < size * .72 + 3 ? top : bot; continue; }
    let hit = false; if (!o.flat) for (let j = -R - 2; j <= R && !hit; j++) for (let i = -R; i <= R; i++) if (Math.abs(i) + Math.abs(j < -R ? j + 2 : j) <= R + 1 && on(x + i, y + j)) { hit = true; break; }
    if (hit) b.d[y * w + x] = ol;
  }
  b.adv = mt.width; cache.set(k, b); return b;
}
// letters bounce in one after another, centred on cx (output px)
function pop(F, str, cx, y, s, size, col, t, o = {}) {
  if (t < 0) return; const out = o.out === undefined ? 1 : clamp(1 - (t - o.out) / .28); if (out <= 0) return;
  if (/[\u1000-\u109f]/.test(str) || o.whole) { const b = label(str, size, col, o), k = outBack(clamp(t / .4), 2.2) * (out < 1 ? out : 1), q = s * Math.max(.02, k); if (k < .05) return; comp(F, b, cx - b.w * q / 2, y + b.h * s / 2 - b.h * q / 2, { s: q === s ? s : q }); return; }
  const N = 56 / 3, s0 = s; s = Math.max(1, Math.round(size * s / N)); size = N; y -= 3 * (s - s0); if (s > 6) o = { ...o, r: 1 }; // the font's native pixel size
  const parts = []; let W = 0, hl = o.hl || ''; const g = createCanvas(8, 8).getContext('2d'); g.font = `${size}px Pix`;
  for (let i = 0; i < str.length; i++) parts.push([str[i], g.measureText(str.slice(0, i)).width]); W = g.measureText(str).width;
  const hi = hl ? str.indexOf(hl) : -1;
  for (let pass = 0; pass < 1; pass++) parts.forEach(([ch, x], i) => {
    if (ch === ' ') return; const tt = t - i * .022; if (tt <= 0) return; const isH = hi >= 0 && i >= hi && i < hi + hl.length;
    const b = label(ch, size, isH ? '#ffb52e' : col, { ...o, hl: 0, out: 0, top: isH ? '#ffe36b' : (o.top || col) }); const e = outElastic(clamp(tt / .75)), dy = (1 - e) * 46 - (1 - out) * 60 + Math.sin(t * 3.4 - i * .32) * (o.wave === undefined ? 3 : o.wave);
    comp(F, b, cx + (x - W / 2 - 5) * s, y + dy, { s, alpha: Math.min(1, tt / .08) * out });
  });
}
// calm narration subtitles: words fade in with the voice, the current word glows
const NS = 56 / 3, wrap = new Map();
function say(F, text, t, dur, y = 250, s = 5) {
  if (t < 0) return; const out = clamp(1 - (t - dur - .55) / .35); if (out <= 0) return;
  if (!wrap.has(text)) { const g = createCanvas(8, 8).getContext('2d'); g.font = `${NS}px Pix`; const sp = g.measureText(' ').width, words = text.split(' '), tot = words.reduce((a, w) => a + w.length + (/[.,!?]$/.test(w) ? 6 : 1), 0); let k = 0; const L = [[]]; let w = 0; words.forEach(q => { const m = g.measureText(q).width; if (w + m > 166) { L.push([]); w = 0; } L[L.length - 1].push({ q, x: w, w: m, a: k / tot, b: (k + q.length + 1) / tot }); w += m + sp; k += q.length + (/[.,!?]$/.test(q) ? 6 : 1); }); wrap.set(text, L); }
  wrap.get(text).forEach((l, j) => { const e = l[l.length - 1], W = e.x + e.w; for (const w of l) { const a = clamp((t - w.a * dur + .06) / .22); if (a <= 0) continue; const now = t >= w.a * dur && t < w.b * dur + .12; comp(F, label(w.q, NS, now ? '#ffc94a' : '#fff4dc', { r: 1, top: now ? '#ffe9a0' : '#ffffff' }), 540 + (w.x - W / 2 - 5) * s, y + j * 21 * s + (1 - outBack(a, 1)) * 14, { s, alpha: a * out }); } });
}
// Burmese subtitles, phrase by phrase, with a small translation underneath
const wrapB = new Map(), BS = 27;
function sayB(F, [my, en], t, dur, y = 215, s = 4) {
  if (t < 0) return; const out = clamp(1 - (t - dur - .3) / .25); if (out <= 0) return;
  if (!wrapB.has(my)) { const words = my.split(' '), n = w => w.length + (w.endsWith('\u104b') ? 3 : 0), tot = words.reduce((a, w) => a + n(w), 0), L = [[]]; let k = 0, x = 0; for (const q of words) { const w = label(q, BS, '#fff4dc').adv; if (x && x + w > 236) { L.push([]); x = 0; } L[L.length - 1].push({ q, x, w, a: k / tot, b: (k + n(q)) / tot }); x += w + 7; k += n(q); } wrapB.set(my, L); }
  const L = wrapB.get(my); L.forEach((l, j) => { const e = l[l.length - 1], W = e.x + e.w; for (const w of l) { const a = clamp((t - w.a * dur + .08) / .16); if (a <= 0) continue; const now = t >= w.a * dur && t < w.b * dur, b = label(w.q, BS, now ? '#ffb52e' : '#fff4dc', { top: now ? '#ffe36b' : '#ffffff' }), z = s * (.8 + .2 * outBack(a, 3)); comp(F, b, 540 + (w.x - W / 2 - 5) * s - b.w * (z - s) / 2, y + j * 41 * s - b.h * (z - s) / 2, { s: Math.abs(z - s) < .02 ? s : z, alpha: a * out }); } });
  const b = label(en, NS, '#ffe9b0', { r: 1 }); comp(F, b, 540 - b.w * 1.5, y + L.length * 41 * s + 22, { s: 3, alpha: clamp(t / .3) * out });
}
module.exports = { label, pop, say, sayB };
