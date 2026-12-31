/**
 * The Paper Crane, redrawn as a set of flapping frames.
 * Body, neck, beak and tail are one drawing; the two wings get their own
 * shape in every frame, so it moves like hand-drawn animation.
 */
type P = [number, number];
const pt = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Wing positions, 0 = fully up, 1 = fully down. */
const POSES = [0, 0.06, 0.3, 0.66, 1, 0.8, 0.46, 0.16];

/** A fold line that is thicker in the middle, like a brush pen. */
function brush(a: P, b: P, w: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  const nx = (-dy / l) * w, ny = (dx / l) * w, m = mix(a, b, 0.45);
  return `<path d="M${pt(a)}Q${(m[0] + nx).toFixed(1)} ${(m[1] + ny).toFixed(1)} ${pt(b)}Q${(m[0] - nx).toFixed(1)} ${(m[1] - ny).toFixed(1)} ${pt(a)}Z" fill="#111114" stroke="none"/>`;
}

function frame(t: number, i: number, lines: boolean) {
  const farTip = mix([-26, -112], [-34, 84], t);
  const tip = mix([74, -132], [34, 112], t);
  const m = mix([6, 44], [4, -34], Math.min(1, t * 1.35));
  const L: P = [-32, -24], R: P = [46, -28];
  const rule = (k: number) => {
    const a = mix(mix(L, tip, k), mix(m, tip, k), 0.12), b = mix(mix(L, tip, k), mix(m, tip, k), 0.88);
    return `M${pt(a)}L${pt(b)}`;
  };
  return `<g class="f f${i}">
    <path d="M0 0L${pt(farTip)}L46 -28Z" fill="#dfe5ee"/>
    <path d="M${pt(mix([0, 0], farTip, 0.05))}L${pt(farTip)}L${pt(mix([0, 0], [46, -28], 0.4))}Z" fill="#c3cddc" stroke="none"/>
    <path d="M-6 10L-118 38L-30 -22Z" fill="#fff"/><path d="M-30 -22L-118 38L-52 8Z" fill="#b9c4d6" stroke-width="3"/>
    <path d="M-32 -24L46 -28L62 14L6 44Z" fill="#fff"/><path d="M6 44L46 -28L62 14Z" fill="#c9d2e0" stroke-width="3.4"/>
    <path d="M50 0L122 -58L62 16Z" fill="#fff"/><path d="M62 16L122 -58L58 4Z" fill="#c9d2e0" stroke="none"/>
    <path d="M122 -58L104 -44L148 -30Z" fill="#E5262B"/>
    <path d="M${pt(L)}L${pt(m)}L${pt(tip)}Z" fill="#fffdf6"/>
    <path d="M${pt(m)}L${pt(tip)}L${pt(R)}Z" fill="#c9d2e0"/>
    ${lines ? `<path d="${rule(0.22)}${rule(0.38)}${rule(0.54)}${rule(0.7)}" stroke="#9fb0c8" stroke-width="2" fill="none"/>${brush(m, tip, 3.4)}` : ''}
  </g>`;
}

/** kind: "" full crane, "mini" two-frame crane for flocks. */
export function crane(cls = '', kind: '' | 'mini' = '', extra = '') {
  const poses = kind === 'mini' ? [0, 0.75] : POSES;
  return `<svg class="crane ${kind} ${cls}" viewBox="-130 -140 290 270" aria-hidden="true" focusable="false">
    <g stroke="#111114" stroke-width="${kind === 'mini' ? 9 : 5.4}" stroke-linejoin="round" stroke-linecap="round">${extra}${poses.map((p, i) => frame(p, i, kind !== 'mini')).join('')}</g></svg>`;
}

/** The line that folds itself into a crane while the site loads. */
export const craneLine =
  '<path pathLength="1" d="M-118 38L-30 -22L-6 10L-118 38L6 44L-32 -24L74 -132L6 44L62 14L46 -28L-32 -24L0 -25L-26 -112L22 -27L46 -28L74 -132L46 -28L62 16L122 -58L50 0L122 -58L148 -30L104 -44"/>';
