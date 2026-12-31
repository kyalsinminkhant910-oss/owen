import { rng } from './util';

/** Hand-drawn speed lines around a centre, in a 1000 × 1000 box. Three versions flick at 8 fps. */
export function burst(o: { cx?: number; cy?: number; r?: number; n?: number; colour?: string; cls?: string; seed?: number; w?: number } = {}) {
  const { cx = 500, cy = 500, r = 260, n = 60, colour = '#111114', cls = '', seed = 3, w = 0.011 } = o;
  const path = (s: number) => {
    const rand = rng(s);
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = ((i + rand() * 0.8) / n) * Math.PI * 2;
      const r0 = r * (0.95 + rand() * 0.65), half = w * (0.35 + rand());
      const p = (rad: number, ang: number) => `${(cx + Math.cos(ang) * rad).toFixed(0)} ${(cy + Math.sin(ang) * rad).toFixed(0)}`;
      d += `M${p(r0, a)}L${p(1500, a - half)}L${p(1500, a + half)}Z`;
    }
    return d;
  };
  return `<svg class="burst ${cls}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${[0, 1, 2]
    .map((k) => `<path class="b b${k}" fill="${colour}" d="${path(seed + k * 17)}"/>`).join('')}</svg>`;
}

/** Jagged red brush slash behind a selected title. */
export const slash = (fill = '#E5262B', cls = '') =>
  `<svg class="slash ${cls}" viewBox="0 0 560 230" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M8 98L532 8L512 62L552 94L506 128L522 192L300 200L136 222L44 210L62 134Z" fill="${fill}" stroke="#111114" stroke-width="9" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;

/** Spiky ink splash. It also hides the flat cut side of the menu photo. */
export const splash = `<svg class="splash" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M300 0L262 44L226 4L200 50L150 12L146 62L92 38L104 86L44 78L70 124L6 134L54 168L2 200L46 226L10 262L40 276L22 300H300Z" fill="#111114"/></svg>`;

export const tick = `<svg class="tick" viewBox="0 0 120 100" aria-hidden="true" focusable="false"><path d="M8 54C20 60 32 72 42 90C58 54 80 26 114 6C84 34 62 64 46 98C36 84 22 68 8 54Z" fill="#E5262B" stroke="#E5262B" stroke-width="7" stroke-linejoin="round"/></svg>`;

/** Ink stroke that draws itself under a row on hover. */
export const stroke = `<svg class="stroke" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 8C60 2 140 4 298 5C200 8 90 9 2 8Z"/></svg>`;
