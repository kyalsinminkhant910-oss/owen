// The cast. Every pose is a pure function of its options, so frames render in any order.
'use strict';
const { C, P, mix, dith, clamp, lerp, hash, Buf, comp, S } = require('./engine');
const { GOLD, WHITE } = require('./art');
const INK = C('#2a1430'), WH = C('#ffffff');
const SKIN = P('#7d3f2c', '#b5653f', '#dc9059', '#f0b077', '#fac995');
const THAN = P('#d9b872', '#f3dfa0', '#fff3c4');
const D = Math.PI / 180;

// woven longyi patterns, (u,v) in cloth space
const cloth = {
  check: (a, b, c) => (u, v) => { const p = ((u + 200) % 8) < 2, q = ((v + 200) % 8) < 2; return p && q ? c : p || q ? b : a; },
  acheik: (a, b, c, d) => (u, v) => { const w = Math.sin(u * .55) * 2.6, r = ((v + w + 200) % 12); return r < 2 ? b : r < 3 ? d : r < 6 ? a : r < 8 ? c : r < 9 ? d : a; },
  plain: a => () => a,
};
const shade = (c, k) => k < 0 ? mix(c, C('#2b1040'), -k) : mix(c, C('#fff0c8'), k);

function face(b, o) {
  const { look = [0, 0], blink = 0, mouth = 'smile', eye = 'big', girl, brow = 0, dizzy = 0, t = 0 } = o, lx = look[0] * 2.4, ly = look[1] * 2;
  const E = girl ? 10 : 10.5, ey = 2;
  for (const q of [-1, 1]) {
    const x = q * E + lx, y = ey + ly;
    if (dizzy) { for (let i = 0; i < 16; i++) { const a = i * .75 + t * 9 * q, r = i * .36; b.cap(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + .7) * (r + .3), y + Math.sin(a + .7) * (r + .3), .7, .7, INK); } }
    else if (eye === 'happy') { b.curve(x - 4, y + 2, x, y - 5, x + 4, y + 2, 1.1, 1.1, INK); }
    else if (eye === 'squeeze') { b.cap(x - q * -3, y - 3, x - q * 2.5, y, 1.1, 1.1, INK); b.cap(x - q * 2.5, y, x - q * -3, y + 3, 1.1, 1.1, INK); }
    else if (blink > .75) b.curve(x - 4, y + 1, x, y + 3, x + 4, y + 1, 1, 1, INK);
    else {
      const h = 6.2 * (1 - blink * .9), s = eye === 'wow' ? 1.25 : 1;
      if (eye === 'wow' || eye === 'derp') { b.ell(x, y, 6.4 * s, 6.8 * s * (1 - blink), INK); b.ell(x, y, 5.4 * s, 5.8 * s * (1 - blink), WH); const dx = eye === 'derp' ? q * -1.5 + Math.sin(t * 3 + q) * 1.5 : look[0] * 2, dy = eye === 'derp' ? Math.cos(t * 3 + q * 2) * 2 : look[1] * 2; b.ell(x + dx, y + dy, 2.8, 3 * (1 - blink), INK); b.dot(x + dx - 1, y + dy - 1, WH); }
      else { b.ell(x, y, 4.6, h, INK); b.ell(x + .4, y + h * .42, 3, h * .42, C('#6b3a2a')); b.ell(x - 1.3 + look[0], y - h * .38, 1.9, h * .3, WH); b.ell(x + 1.8, y + h * .35, 1, h * .16, WH); }
      if (girl) { b.cap(x + q * 3.6, y - h * .5, x + q * 7, y - h * .9, 1, .5, INK); b.cap(x + q * 4, y - h * .1, x + q * 7, y - h * .25, .8, .5, INK); }
    }
    if (o.brows !== 0) { const w = o.brows || 1, yy = y - 9.5 - brow * 2.5 - (o.browWig ? Math.sin(t * 11 + q) * 1.5 : 0); b.curve(x - 4, yy + (q < 0 ? 0 : 1) + 1, x, yy - 1.6, x + 4, yy + (q > 0 ? 0 : 1) + 1, w, w, o.browC || INK); }
  }
  const mx = lx * 1.1, my = 11.5 + ly;
  const open = (w, h) => { b.ell(mx, my + 1, w + 1, h + 1, INK); b.ell(mx, my + 1, w, h, C('#a32a3e')); b.ell(mx, my + 1 + h * .55, w * .7, h * .45, C('#ff8a8f')); };
  if (mouth === 'smile') b.curve(mx - 4, my - 1, mx, my + 3.4, mx + 4, my - 1, 1, 1, INK);
  if (mouth === 'tooth') { b.curve(mx - 6, my - 1.5, mx, my + 5, mx + 6, my - 1.5, 1.1, 1.1, INK); b.rect(mx - 1.2, my + 1.6, 4, 4.6, INK); b.rect(mx - .4, my + 1.4, 2.6, 4, WH); }
  if (mouth === 'open') { const h = 2.2 + 3.4 * (o.talk === undefined ? 1 : o.talk); open(5.2, h); if (o.tooth) { b.rect(mx - .5, my + 1 - h, 3, 3, WH); } }
  if (mouth === 'o') open(2.6, 3.4);
  if (mouth === 'wavy') for (let i = -6; i < 6; i++) b.cap(mx + i, my + 1 + Math.sin(i * 1.3 + t * 12) * 1.4, mx + i + 1, my + 1 + Math.sin(i * 1.3 + 1.3 + t * 12) * 1.4, .9, .9, INK);
  if (mouth === 'cat') { b.curve(mx - 5, my - 1, mx - 2.5, my + 3, mx, my - .5, .9, .9, INK); b.curve(mx, my - .5, mx + 2.5, my + 3, mx + 5, my - 1, .9, .9, INK); }
}

// o.kind: pauk | padauk | shwe | king | extra
function human(b, o) {
  const t = o.t || 0, k = o.kind, girl = o.girl, tall = o.tall || 0, sq = o.squash || 0;
  b.push(); b.sc(1 + sq * .5, 1 - sq); b.rot(o.lean || 0);
  const walk = o.walk, wa = walk === undefined ? 0 : Math.sin(walk), wb = walk === undefined ? 0 : Math.cos(walk);
  const bob = walk === undefined ? Math.sin(t * 3.2 + (o.ph || 0)) * .8 : -Math.abs(wb) * 2.6 + 1;
  const skin = o.skin || SKIN, sway = o.sway === undefined ? Math.sin(t * 3.2 - .7) * 1 + wa * 2.5 : o.sway;
  // feet
  for (const q of [-1, 1]) {
    const lift = walk === undefined ? (o.feet ? o.feet[q < 0 ? 0 : 1] : 0) : Math.max(0, wb * q) * 6, fx = q * 6.5 + (walk === undefined ? 0 : wa * q * 8);
    b.cap(q * 5.5, -16 - tall * .4, fx, -4 - lift, 3.6, 3, skin[2]); b.ell(fx + 1.5, -2.4 - lift, 5.6, 2.6, skin[3]); b.cap(fx - 3, -.8 - lift, fx + 6, -.8 - lift, 1, 1, C('#5b2330')); b.cap(fx - 1, -4.4 - lift, fx + 4, -2.2 - lift, .8, .8, C('#b02a45'));
  }
  b.tr(0, bob);
  // longyi
  const hemY = (o.short ? -17 : -7) - tall * (o.short ? .4 : 0), wy = -40 - tall * .5, hw = o.hem || 15.5, pat = o.cloth;
  b.poly([[-11.5, wy], [11.5, wy], [14.5 + sway * .3, lerp(wy, hemY, .5)], [hw + sway, hemY], [sway * .8, hemY + 2], [-hw + sway, hemY], [-14.5 + sway * .3, lerp(wy, hemY, .5)]], (x, y, X, Y) => {
    const q = (y - wy) / (hemY - wy), sx = x - sway * q, f = Math.sin(sx * .55 + q * 1.4); const c = pat(Math.round(sx), Math.round(y)); const v = f * .1 - sx / 15 * .2 - .04 + (q > .93 ? -.15 : 0);
    return shade(c, v + (((X + Y) & 1) ? .03 : -.03));
  });
  if (!girl && !o.robe) { b.ball(0, wy + 2.5, 5, 3.6, [shade(pat(1, 3), -.35), pat(1, 4), shade(pat(3, 5), .25)]); b.poly([[-3, wy + 4], [3, wy + 4], [1 + sway * .5, wy + 16], [-3 + sway * .5, wy + 13]], shade(pat(4, 4), -.18)); }
  // torso
  const j = o.top, sy = -59 - tall;
  const back = (o.armBack !== undefined);
  const arm = (q, a, e, hand) => {
    const m = o.reach || 1, over = Math.max(0, a - (o.reach ? 150 : 108)); a -= over; e += over; const x0 = q * 10.5, y0 = sy + 4, a1 = a * D, x1 = x0 + q * Math.sin(a1) * 13.5 * m, y1 = y0 + Math.cos(a1) * 13.5 * m, a2 = (a + e) * D, x2 = x1 + q * Math.sin(a2) * 13 * m, y2 = y1 + Math.cos(a2) * 13 * m;
    const lit = q < 0 ? j[j.length - 2] : j[Math.max(0, j.length - 3)];
    b.cap(x0, y0, x1, y1, 6.1, 5.7, INK); b.cap(x1, y1, x2, y2, 5.6, 5.4, INK); b.ell(x2, y2, 5.8, 5.6, INK);
    b.cap(x1, y1, x2, y2, 4.4, 4.2, girl || o.bare ? skin[3] : lit); b.cap(x0, y0, x1, y1, 5, 4.6, lit); if (!girl && !o.bare) b.cap(lerp(x1, x2, .72), lerp(y1, y2, .72), lerp(x1, x2, .8), lerp(y1, y2, .8), 4.6, 4.6, j[1]);
    b.ball(x2, y2, 4.7, 4.5, skin.slice(1)); if (girl) b.cap(lerp(x1, x2, .7) - 3, lerp(y1, y2, .7), lerp(x1, x2, .7) + 3, lerp(y1, y2, .7), 1, 1, GOLD[4]);
    if (hand) { b.push(); b.tr(x2, y2); hand(b, a + e); b.pop(); }
  };
  const L = o.armL || [12, 8], R = o.armR || [12, 8];
  if (o.backHand) { b.push(); b.tr(0, sy); o.backHand(b); b.pop(); }
  b.poly([[-10, sy], [10, sy], [13, sy + 6], [12, wy + 2], [-12, wy + 2], [-13, sy + 6]], (x, y, X, Y) => dith(j, .74 - x / 13 * .22 - (y - sy) / 30 * .22, X, Y, .5));
  if (girl) { b.curve(-4, sy + 1, 6, sy + 9, 9, wy + 1, .8, .8, j[0]); for (let i = 0; i < 3; i++) b.ell(5 + i * 1.5, sy + 8 + i * 5, 1.2, 1.2, GOLD[4]); b.rect(-12, wy, 24, 2, C('#2a1430')); }
  else if (o.robe) { for (let i = -2; i <= 2; i++) b.ell(i * 4.6, sy + 7 + (2 - Math.abs(i)) * 2, 2.4, 2.4, GOLD[3]); b.rect(-1.5, sy + 9, 3, 16, GOLD[4]); b.rect(-12, wy - 1, 24, 3, GOLD[3]); }
  else { b.line(0, sy + 2, 0, wy, j[0]); for (let i = 0; i < 3; i++) b.cap(-3, sy + 6 + i * 5, 3, sy + 6 + i * 5, .8, .8, j[1]); b.poly([[-4, sy], [4, sy], [0, sy + 4]], skin[2]); }
  if (o.sash) b.curve(-10, sy + 1, 4, sy + 10, 12, wy, 1.8, 1.8, o.sash);
  if (!o.armsUp) { arm(-1, L[0], L[1], o.handL); arm(1, R[0], R[1], o.handR); }
  // head
  b.push(); b.tr((o.headX || 0), sy - 18); b.rot((o.tilt || 0) + Math.sin(t * 3.2 - .5 + (o.ph || 0)) * .025);
  const hr = o.headR || [24, 21];
  if (girl) { b.ball(0, -2, hr[0] + 2.5, hr[1] + 3, P('#170c1f', '#2a1730', '#48304f')); b.ball(3, -26, 10, 9, P('#170c1f', '#2a1730', '#5a3d62')); }
  for (const q of [-1, 1]) { b.ball(q * hr[0] * .97, 4, 5, 5.5, skin.slice(1)); if (girl) { b.ell(q * hr[0], 10.5, 2, 2, GOLD[4]); b.ell(q * hr[0], 13.5 + Math.sin(t * 5 + q) * .5, 1.5, 2.2, C('#e8415a')); } }
  b.ball(0, 0, hr[0], hr[1], skin, .16);
  if (!girl && !o.bald) b.shape(-hr[0], -hr[1], hr[0], 0, (x, y) => { const e = (x / hr[0]) ** 2 + (y / hr[1]) ** 2; return e <= 1 && y < -8 - Math.cos(x * .6) * 1.6 + Math.abs(x) * .18 ; }, (x, y, X, Y) => dith(P('#170c1f', '#2a1730', '#48304f'), .5 - x / 50 - y / 60, X, Y));
  if (girl) b.shape(-hr[0], -hr[1], hr[0], 2, (x, y) => (x / hr[0]) ** 2 + (y / hr[1]) ** 2 <= 1 && y < -13 + Math.pow(Math.abs(x + 5) / 8.2, 2) * 1.5 && y < 3, (x, y, X, Y) => dith(P('#170c1f', '#2a1730', '#48304f', '#6a4a72'), .7 - x / 45 + (Math.abs(y + 14) < 2 ? .25 : 0), X, Y));
  // blush + thanaka
  for (const q of [-1, 1]) {
    const cx = q * 14.5 + (o.look ? o.look[0] * 1.6 : 0), cy = 10;
    b.ell(cx, cy, 5, 3.4, C('#ff7f78', 150));
    if (k === 'pauk' || o.than === 'sq') { b.rect(cx - 4, cy - 4, 8, 7, (x, y, X, Y) => (((x + 50) | 0) % 3 === 0) ? THAN[0] : THAN[2]); }
    else if (girl) { b.ell(cx, cy - 1, 5, 4.4, (x, y) => { const r = Math.hypot(x - cx, y - cy + 1), a = Math.atan2(y - cy + 1, x - cx); return (Math.sin(r * 2.1 + a) > .55) ? THAN[0] : THAN[2]; }); }
  }
  if (girl) b.ell((o.look ? o.look[0] * 2 : 0), 6, 1.6, 2.2, THAN[2]); else b.ball((o.look ? o.look[0] * 3 : 0), 6.5, k === 'shwe' ? 4.4 : 2.6, k === 'shwe' ? 3.8 : 2, k === 'shwe' ? P('#c4553f', '#ea7a5c', '#ffa98a') : skin.slice(1, 4), -.1);
  face(b, { ...o });
  if (k === 'shwe') { // glorious moustache
    const w = Math.sin(t * 9) * 2 * (o.stache === undefined ? 1 : o.stache), x = o.look ? o.look[0] * 3 : 0; for (const q of [-1, 1]) { b.curve(x + q, 10.5, x + q * 9, 7, x + q * 15, 13 + w * q, 3.2, 1.6, INK); b.curve(x + q * 15, 13 + w * q, x + q * 20, 14 + w * q, x + q * 20, 7 + w * q, 1.6, .8, INK); b.curve(x + q * 2, 9.4, x + q * 8, 6.4, x + q * 13, 11 + w * q, .7, .7, C('#6a4a72')); }
  }
  if (k === 'king') { b.curve(-6, 10, 0, 7, 6, 10, 1.3, 1.3, INK); b.cap(0, 18, 0, 22, 2, .8, INK); }
  // hats
  const f = Math.sin(t * 3.2 - 1.4) * 2 + wa * 3 + (o.flop || 0);
  if (o.wrap) { // gaung baung
    const w = o.wrap; b.shape(-26, -27, 26, -6, (x, y) => { const e = (x / 25) ** 2 + ((y + 10) / 14) ** 2; return e <= 1 && y < -8.5 + (x / 25) ** 2 * 5; }, (x, y, X, Y) => dith(w, .62 - x / 60 - (y + 12) / 40 - ((Math.round(y * .9 + x * .28) % 4 === 0) ? .22 : 0), X, Y, .5));
    b.curve(20, -13, 29, -22 - f * .5, 33 + f, -17 - f, 4.6, 2, w[2]); b.curve(20, -13, 27, -9, 31 + f, -4 + f, 3.6, 1.6, w[1]); b.ball(20, -13, 4.6, 4.6, w);
  }
  if (o.flowers) { for (let i = 0; i < 7; i++) { const a = -2.7 + i * .42, x = 3 + Math.cos(a) * 11, y = -21 + Math.sin(a) * 8; b.ell(x, y, 3.2, 3.1, C('#d98a10')); b.ell(x - .4, y - .5, 2.6, 2.4, C('#ffd53d')); b.dot(x, y, C('#fff6c0')); } b.curve(15, -20, 22, -13, 21 + f * .4, -3 + f * .5, 1.6, 1, WH); for (let i = 0; i < 4; i++) b.ell(17 + i * 1.3, -15 + i * 4, 1.9, 1.7, WH); }
  if (k === 'king') { b.poly([[-19, -11], [19, -11], [15, -20], [-15, -20]], GOLD[3]); b.rect(-20, -13, 40, 3, GOLD[4]); for (let i = 0; i < 4; i++) { const w = 13 - i * 3.2; b.poly([[-w, -19 - i * 6], [w, -19 - i * 6], [w * .62, -26 - i * 6], [-w * .62, -26 - i * 6]], (x, y, X, Y) => dith(GOLD, .7 - x / 28, X, Y)); } b.cap(0, -42, 0, -52, 2, .5, GOLD[5]); for (const q of [-1, 0, 1]) b.ell(q * 10, -12, 2, 2, C('#e8415a')); }
  if (o.hat) o.hat(b, t);
  b.pop();
  if (o.armsUp) { arm(-1, L[0], L[1], o.handL); arm(1, R[0], R[1], o.handR); }
  b.pop();
}
const WRAPP = P('#8a2352', '#cf3f6f', '#ff6f91', '#ffb0b8'), WRAPY = P('#a4561a', '#e08b20', '#ffc23d', '#ffeb95');
const COT = P('#8c86b8', '#c6c2e0', '#efeaf2', '#ffffff');
const cast = {
  pauk: { kind: 'pauk', cloth: cloth.check(C('#1f8f86'), C('#13635f'), C('#ffd34f')), top: COT, wrap: WRAPP, mouth: 'tooth', eye: 'big' },
  padauk: { kind: 'padauk', girl: true, cloth: cloth.acheik(C('#7d3bb0'), C('#ff8fb0'), C('#e8488a'), C('#ffd76a')), top: P('#a82c62', '#e8548a', '#ff86a8', '#ffc0cb'), flowers: true, hem: 13.5, headR: [23, 20.5] },
  shwe: { kind: 'shwe', tall: 16, short: true, cloth: cloth.check(C('#d6453d'), C('#8f2338'), C('#ffd34f')), top: P('#2b5aa0', '#3f86cf', '#6fb8ee', '#b9e4ff'), wrap: WRAPY, mouth: 'none', brows: 2.4, browWig: true, eye: 'derp', sash: C('#ffd34f'), headR: [21, 21] },
  king: { kind: 'king', robe: true, cloth: cloth.acheik(C('#f7efe0'), GOLD[3], C('#fff8e8'), GOLD[4]), top: P('#a89a90', '#dccfba', '#f7efe0', '#ffffff'), mouth: 'none', eye: 'big' },
};
const EX = [['#3f86cf', '#24528f', '#b9e4ff'], ['#e08b20', '#a4561a', '#fff0a0'], ['#58a852', '#2c6a4a', '#d8f08a'], ['#b04a9a', '#6f2a6f', '#ffc0e0'], ['#d6453d', '#8f2338', '#ffd34f']];
const extra = i => { const e = EX[i % 5], g = i % 2; return g ? { kind: 'x', girl: true, flowers: i % 3 === 0, cloth: cloth.acheik(...[e[0], e[2], e[1], '#ffd76a'].map(x => C(x))), top: P(e[1], e[0], e[2], '#ffffff'), mouth: 'smile', eye: 'happy' } : { kind: 'x', than: 'sq', cloth: cloth.check(C(e[0]), C(e[1]), C(e[2])), top: COT, wrap: i % 4 ? WRAPY : null, mouth: 'open', eye: 'happy' }; };

// Chin-Chin, a baby chinthe (lion guardian). Faces right.
function chinthe(b, o) {
  const t = o.t || 0, sq = o.squash || 0, w = o.walk, sit = o.sit; const BODY = P('#a07898', '#d9b9bf', '#f7e6d6', '#fffaf0', '#ffffff'), MANE = P('#8f2338', '#d6453d', '#f2742f', '#ffb03a', '#ffdf6a');
  b.push(); b.sc(1 + sq * .5, 1 - sq); b.rot(o.lean || 0);
  const bob = w === undefined ? Math.sin(t * 3.4) * .8 : -Math.abs(Math.sin(w)) * 3;
  const wag = Math.sin(t * (o.wag || 7)) * 5;
  // tail
  b.curve(-22, -24 + bob, -38, -26, -36 + wag * .5, -44, 4, 3, BODY[2]); for (let i = 0; i < 4; i++) b.ball(-36 + wag * (.5 + i * .15) + (i % 2 ? 4 : -4), -44 - i * 5, 6.5 - i * 1.1, 6 - i, MANE, .1); b.cap(-36 + wag, -60, -34 + wag * 1.3, -68, 3, .6, MANE[4]);
  const leg = (x, ph, front) => { const s = w === undefined ? 0 : Math.sin(w + ph), l = w === undefined ? 0 : Math.max(0, Math.cos(w + ph)) * 5; b.cap(x, -18, x + s * 6, -5 - l, 7, 6, front ? BODY[3] : BODY[1]); b.ball(x + s * 6 + 2, -4 - l, 8, 4.6, front ? BODY : BODY.slice(0, 3)); for (let i = 0; i < 3; i++) b.ell(x + s * 6 + 4 + i * 2.6, -2.4 - l, 1.2, 1.6, GOLD[3]); };
  leg(-15, 3.14, false); leg(13, 0, false);
  b.push(); b.tr(0, bob);
  b.ball(-3, -24, 25, 15.5, BODY); for (let i = 0; i < 4; i++) b.curve(-20 + i * 7, -33 + Math.abs(i - 1.5), -17 + i * 7, -28, -20 + i * 7, -24, 1.1, .8, GOLD[3]);
  b.pop(); leg(-19, 0, true); leg(9, 3.14, true);
  b.push(); b.tr(12, -48 + bob + (o.headY || 0)); b.rot((o.tilt || 0) + Math.sin(t * 3.4 - .6) * .03);
  for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .2, r = 24 + Math.sin(t * 4 + i * 1.7) * .9; b.ball(Math.cos(a) * r, Math.sin(a) * r * .88 + 1, 8.2, 7.6, MANE, .02); }
  for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .2, x = Math.cos(a) * 24, y = Math.sin(a) * 21 + 1; b.curve(x - 3, y + 1, x, y - 4, x + 3, y, .7, .7, MANE[4]); }
  for (const q of [-1, 1]) { b.poly([[q * 13, -16], [q * 24, -31 - Math.sin(t * 6 + q)], [q * 25, -12]], BODY[2]); b.poly([[q * 16, -17], [q * 22.5, -26], [q * 23, -14]], C('#ff9d9a')); }
  b.ball(0, 0, 23, 20, BODY, .12);
  b.poly([[-7, -17], [0, -36], [7, -17]], GOLD[2]); b.poly([[-4.5, -17], [0, -31], [4.5, -17]], GOLD[4]); b.ell(0, -16, 3.4, 3.2, C('#e8415a')); b.dot(-1, -17, WH);
  for (const q of [-1, 1]) b.ell(q * 15, 7, 5, 3.4, C('#ff8f88', 170));
  const lk = o.look || [0, 0]; b.push(); face(b, { t, look: lk, blink: o.blink, eye: o.eye || 'big', mouth: 'none', dizzy: o.dizzy, brows: 1.7, browC: GOLD[2], brow: o.brow || 0 }); b.pop();
  const mx = lk[0] * 3; b.ball(mx - 4.4, 10, 6.4, 5.2, BODY.slice(2)); b.ball(mx + 4.4, 10, 6.4, 5.2, BODY.slice(2)); b.ball(mx, 6, 4.2, 3, P('#7d1f2c', '#d6453d', '#ff8a70')); 
  const m = o.mouth || 'tongue';
  if (m === 'open') { const h = 3 + 4 * (o.talk === undefined ? 1 : o.talk); b.ell(mx, 14 + h * .5, 7, h + 1, INK); b.ell(mx, 14 + h * .5, 6, h, C('#a32a3e')); b.ell(mx, 15 + h, 4, h * .5, C('#ff8a8f')); b.poly([[mx - 5, 13], [mx - 2.6, 13], [mx - 3.8, 17]], WH); b.poly([[mx + 5, 13], [mx + 2.6, 13], [mx + 3.8, 17]], WH); }
  else { b.curve(mx - 7, 12, mx - 3, 16, mx, 12, .9, .9, INK); b.curve(mx, 12, mx + 3, 16, mx + 7, 12, .9, .9, INK); if (m === 'tongue') { const l = 5 + Math.sin(t * 8) * 1.2; b.cap(mx + 2, 15, mx + 2.6, 15 + l, 3.6, 3.4, INK); b.cap(mx + 2, 15, mx + 2.6, 15 + l, 2.7, 2.5, C('#ff7f92')); } }
  if (o.hat) o.hat(b, t);
  b.pop();
  if (o.tie) { b.poly([[8, -27], [17, -27], [14, -22], [16, -9], [12, -4], [8, -9], [11, -22]], C('#c62f4a')); b.line(10, -14, 15, -11, GOLD[4]); }
  b.pop();
}
// Pyit Taing Htaung: the papier-mache doll that always rights itself
function doll(b, o) {
  const t = o.t || 0; b.push(); b.tr(0, -4); b.rot(o.roll || 0); b.tr(0, 4);
  b.ball(0, -20, 20, 20, P('#7d1f2c', '#c23338', '#ec5145', '#ff8a5e')); b.ball(0, -36, 14, 13, P('#7d1f2c', '#c23338', '#ec5145', '#ff8a5e')); b.cap(0, -46, 0, -54, 3, 1, GOLD[4]); b.ell(0, -34, 11, 10, C('#fff3dc'));
  for (const q of [-1, 1]) { b.ell(q * 4.4, -36, 2, 3, INK); b.dot(q * 4.4 - 1, -37, WH); b.ell(q * 7, -31, 2.4, 1.6, C('#ff8f88')); b.curve(q * 2.6, -41, q * 5, -43, q * 7.6, -41, .8, .8, INK); } b.curve(-3, -31, 0, -27, 3, -31, .9, .9, C('#c23338'));
  for (let i = 0; i < 8; i++) { const a = i * .785; b.ell(Math.cos(a) * 6, -13 + Math.sin(a) * 5, 2.6, 2.4, GOLD[4]); } b.ell(0, -13, 3.4, 3, C('#3f9142')); b.curve(-18, -20, 0, -10, 18, -20, .9, .9, GOLD[3]); b.pop();
}
function elephant(b, o) { // faces right, origin at feet
  const t = o.t || 0, w = o.walk || 0, G = P('#6f6a92', '#a39cbf', '#cfc8dd', '#f0ebf2', '#ffffff'), bob = Math.sin(w * 2) * 1.4;
  const leg = (x, ph, d) => { const s = Math.sin(w + ph) * 8, l = Math.max(0, Math.cos(w + ph)) * 5; b.cap(x, -40, x + s * .5, -22, 12, 10.5, G[d]); b.cap(x + s * .5, -22, x + s, -9 - l, 10.5, 10.5, G[d]); b.ell(x + s + 1, -4 - l, 12, 4.6, G[d]); for (let i = 0; i < 3; i++) b.ell(x + s + 3 + i * 4, -2.5 - l, 1.9, 2, WH); b.cap(x + s - 9, -12 - l, x + s + 10, -12 - l, 1.5, 1.5, GOLD[3]); };
  b.curve(-60, -76, -76, -60, -70 + Math.sin(t * 4) * 5, -38, 3, 2, G[1]); b.ell(-70 + Math.sin(t * 4) * 5, -36, 3, 6, INK);
  leg(-36, 3.14, 1); leg(30, 0, 1); b.push(); b.tr(0, bob); b.ball(-6, -68, 56, 38, G); b.pop(); leg(-44, 0, 2); leg(20, 3.14, 2); b.push(); b.tr(0, bob);
  b.poly([[-38, -102], [22, -102], [32, -52], [24, -46], [-42, -46], [-48, -56]], (x, y, X, Y) => { const e = y > -53 || x < -42 + (y + 100) * -.1 || x > 23 + (y + 60) * .12, d = (Math.abs((x + 200) % 14 - 7) + Math.abs((y + 200) % 14 - 7)); return e ? GOLD[(X & 3) ? 4 : 2] : dith(d < 3.5 ? GOLD : P('#7d1f3c', '#b32a4a', '#d6405a'), .62 + Math.sin(x * .1) * .08, X, Y, .5); });
  for (let i = 0; i < 10; i++) b.cap(-44 + i * 7.6, -46, -44 + i * 7.6 + Math.sin(t * 5 + i) * 1, -40, 1.5, 1.8, i % 2 ? GOLD[4] : C('#ff8fb0'));
  // head
  b.push(); b.tr(52, -84); b.rot(Math.sin(w * 2 - .6) * .035);
  const u = o.trunk || 0; b.curve(20, 4, 40 + u * 6, 18 - u * 10, 27 + u * 20, 48 - u * 62, 11, 5, G[2]); for (let i = 0; i < 6; i++) { const k = .2 + i * .12, q = 1 - k, x = q * q * 20 + 2 * q * k * (40 + u * 6) + k * k * (27 + u * 20), y = q * q * 4 + 2 * q * k * (18 - u * 10) + k * k * (48 - u * 62); b.cap(x - 4, y - 1, x + 3, y + 1, .7, .7, G[1]); }
  b.ball(4, -2, 27, 27, G); b.curve(14, 14, 24, 28, 36, 22, 3.4, 1, C('#fff3dc'));
  b.push(); b.tr(-8, -4); b.rot(Math.sin(t * 3) * .12 + .08); b.ball(-6, 6, 17, 22, G.slice(0, 4), -.04); b.ell(-5, 7, 10, 15, C('#e9b7c0')); b.pop();
  b.ell(17, -3, 3.4, 4.6 * (1 - (o.blink || 0) * .9), INK); b.dot(16, -5, WH); b.ell(18, 7, 4.4, 2.8, C('#ff9d9a', 160)); b.poly([[-6, -27], [20, -23], [28, -8], [18, -12], [8, -16]], GOLD[3]); b.ball(15, -17, 4, 4, P('#7d1f2c', '#e8415a', '#ff9db0')); b.cap(4, -28, 6, -40, 4, .8, GOLD[4]);
  b.pop();
  // howdah
  b.rect(-32, -112, 48, 11, (x, y, X, Y) => (X % 5 < 2) ? GOLD[2] : GOLD[4]); b.rect(-34, -114, 52, 3, GOLD[5]); b.pop();
}
const PAR = P('#8f2338', '#d6453d', '#ff6f4a', '#ffa25e');
// side-on parasol, pivot at handle bottom
function parasol(b, spin, r = 26, L = 40, cols = [C('#ff6f4a'), C('#ffd34f'), C('#ffffff')], open = 1) {
  b.cap(0, 0, 0, -L, 1.3, 1.3, C('#5b2b20')); const h = r * .62; r *= open;
  b.shape(-r, -L - h, r, -L + 5, (x, y) => { const u = x / r, sc = 3 * Math.abs(Math.sin((Math.asin(clamp(u, -1, 1)) + spin) * 4)); return u * u + Math.min(0, (y + L) / h) ** 2 <= 1 && y < -L + sc - 1 + (1 - u * u) * 1; }, (x, y, X, Y) => {
    const q = Math.sqrt(Math.max(0, 1 - ((y + L) / h) ** 2)) || .01, a = Math.asin(clamp(x / r / q, -1, 1)) + spin, i = Math.floor(a / .3927), f = a / .3927 - i, v = -(y + L) / h; let c = cols[((i % 2) + 2) % 2]; if (v > .3 && v < .42) c = cols[2]; if (f < .1) c = mix(c, C('#7d1f2c'), .45); return shade(c, clamp(-.12 - x / r * .2 + v * .22, -.4, .3) + (((X + Y) & 1) ? .025 : -.025)); });
  b.cap(0, -L - h + 1, 0, -L - h - 5, 1.8, .8, GOLD[4]);
}
// parasol seen from above, used for the wipe
function parasolTop(b, cx, cy, r, spin) {
  const n = 16; b.shape(cx - r, cy - r, cx + r, cy + r, (x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) + spin; return d < r * (1 - .035 * Math.abs(Math.sin(a * n / 2))); }, (x, y, X, Y) => {
    const d = Math.hypot(x - cx, y - cy) / r, a = Math.atan2(y - cy, x - cx) + spin, s = (a / 6.2832 * n) + 64, i = Math.floor(s), f = s - i; let c = i % 2 ? C('#ff6f4a') : C('#ffd34f');
    if (d > .9) c = C('#8f2338'); else if (d > .86) c = C('#fff3dc'); else if (d > .52 && d < .74) { const p = Math.hypot((f - .5) * d * 6.28 * r / n, (d - .63) * r) / (r * .07); if (p < 1) c = p < .4 ? C('#ffd34f') : C('#fff3dc'); } else if (d > .34 && d < .38) c = C('#fff3dc'); else if (d < .1) c = GOLD[p5(d)];
    if (f < .05 / Math.max(.2, d)) c = mix(c, C('#7d1f2c'), .5); return shade(c, .12 - d * .2 - (f - .5) * .3 + (((X + Y) & 1) ? .02 : -.02)); });
}
const p5 = d => d < .03 ? 5 : d < .07 ? 4 : 2;

const pool = {};
// draw a character sprite onto the frame. x,y = feet, in art px (fractional ok)
function draw(F, fn, o, x, y, opt = {}) {
  const w = opt.w || 200, h = opt.h || 190, ox = opt.ox || w / 2, oy = opt.oy || h - 24, b = pool[w + 'x' + h] || (pool[w + 'x' + h] = new Buf(w, h)); b.clear();
  b.tr(ox, oy); const s = opt.s || 1; b.sc((opt.flip ? -1 : 1) * s, s); fn(b, o); b.finish(opt.fin);
  if (opt.shadow !== 0) { const sw = Math.round((opt.sw || 26) * s * (1 - clamp((opt.air || 0) / 120) * .6)), sb = new Buf(sw * 2, 10); sb.ell(sw, 5, sw - 1, 4, C('#1b0c2e', opt.shA || 95)); comp(F, sb, (x - sw) * S, (y + (opt.air || 0) - 5) * S); }
  comp(F, b, (x - ox) * S, (y - oy) * S, { alpha: opt.alpha, y1: opt.y1 });
}
const blink = (t, ph = 0) => { const q = (t + ph) % 2.9; return q < .16 ? Math.sin(q / .16 * Math.PI) : 0; };
module.exports = { human, chinthe, doll, elephant, parasol, parasolTop, cast, extra, draw, blink, cloth, SKIN, INK, WH, COT };
