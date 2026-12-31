import { room } from '../radio';
export type Pt = [number, number];
export type Poly = Pt[];

/** Moves every edge of a clockwise convex polygon inward by b pixels. */
export function inset(poly: Poly, b: number): Poly {
  const n = poly.length;
  const lines = poly.map((p, i) => {
    const q = poly[(i + 1) % n];
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    return { x: p[0] - (dy / l) * b, y: p[1] + (dx / l) * b, dx, dy };
  });
  return lines.map((b2, i) => {
    const a = lines[(i + n - 1) % n];
    const d = a.dx * b2.dy - a.dy * b2.dx;
    if (Math.abs(d) < 1e-6) return [b2.x, b2.y] as Pt;
    const t = ((b2.x - a.x) * b2.dy - (b2.y - a.y) * b2.dx) / d;
    return [a.x + a.dx * t, a.y + a.dy * t] as Pt;
  });
}
export const clip = (poly: Poly) => `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
export function box(poly: Poly) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
export const mid = (poly: Poly): Pt => [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
/** x on the line a–b at height y. */
export const xAt = (a: Pt, b: Pt, y: number) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
/** y on the line a–b at position x. */
export const yAt = (a: Pt, b: Pt, x: number) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);

/** Screen measurements. Panels are drawn on a 1440 × 900 page and stretched to fit. */
export interface View {
  w: number; h: number;
  /** Stretch in each direction, and the size unit for everything inside a panel. */
  ux: number; uy: number; u: number;
  /** Panels stack in one scrolling column. */
  flow: boolean;
  /** Art above, menu below. */
  portrait: boolean;
}
export function measure(): View {
  const { w, h } = room();
  const ux = w / 1440, uy = h / 900;
  return { w, h, ux, uy, u: Math.min(ux, uy), flow: w < 820 || h < 560 || w < h, portrait: w < h };
}
export const scale = (v: View, pts: Poly): Poly => pts.map(([x, y]) => [x * v.ux, y * v.uy]);
