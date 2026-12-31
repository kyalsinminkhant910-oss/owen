import gsap from 'gsap';
import { box, clip, inset, mid, type Poly, type View } from './lib/geom';
import { colours, ease, time, type Colour } from './theme';
import { crane } from './lib/crane';
import { burst } from './lib/fx';
import { $$, el, reduced } from './lib/util';
import { sound } from './audio';
import type { Screen } from './screens/screen';

/**
 * Every move between pages goes through here. Only one timeline runs at a time;
 * finish() jumps it to its end, so a new key press can never break the page.
 */
let active: gsap.core.Timeline | null = null;
export function finish() {
  const t = active;
  active = null;
  // A dive adds the new page's moves half-way, so keep going until nothing is left.
  for (let i = 0; t && i < 4; i++) { t.progress(1); if (t.progress() === 1 && i) break; }
}
function run(build: (tl: gsap.core.Timeline) => void) {
  finish();
  const tl = gsap.timeline({ onComplete: () => { if (active === tl) active = null; } });
  active = tl;
  build(tl);
  return tl;
}

const flood = el('<div class="flood" aria-hidden="true"></div>');
const sweep = el(`<div class="sweep" aria-hidden="true">${crane()}<div class="flock">${crane('', 'mini')}${crane('', 'mini')}${crane('', 'mini')}</div></div>`);
const lines = el(`<div class="flash" aria-hidden="true">${burst({ r: 330, n: 70, w: 0.02 })}</div>`);
export const layers = [flood, sweep, lines];

const full = (v: View): Poly => [[-20, -20], [v.w + 20, -20], [v.w + 20, v.h + 20], [-20, v.h + 20]];
const fade = (node: HTMLElement) => run((tl) => tl.fromTo(node, { opacity: 0 }, { opacity: 1, duration: time.reduced, ease: 'none', clearProps: 'opacity' }));

/** Panels slam into their frames, then the title and the list follow. */
export function slam(tl: gsap.core.Timeline, s: Screen, v: View, at: number) {
  if (!v.flow) {
    const frames = el(`<svg class="frames" viewBox="0 0 ${v.w} ${v.h}" aria-hidden="true">${s.panels.map((p) => `<path pathLength="1" d="M${inset(p.poly, p.border / 2).map((q) => q.join(' ')).join('L')}Z"/>`).join('')}</svg>`);
    s.el.append(frames);
    tl.fromTo(frames.children, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.12, ease: 'none' }, at);
    tl.call(() => frames.remove(), [], at + 0.12 + time.slam + time.slamGap * s.panels.length);
  }
  const visible = v.flow ? s.panels.slice(0, 4) : s.panels;
  visible.forEach((p, i) => {
    const [cx, cy] = v.flow ? [p.el.offsetWidth / 2, p.el.offsetHeight / 2] : mid(p.poly);
    const dir = i % 2 ? 1 : -1, t = at + 0.06 + i * time.slamGap;
    tl.fromTo(p.el, { x: dir * v.w * 0.16, y: -dir * 30, scale: 1.18, opacity: 0, transformOrigin: `${cx}px ${cy}px` }, { x: 0, y: 0, scale: 1, opacity: 1, duration: time.slam, ease: ease.out, clearProps: 'transform,opacity,transformOrigin' }, t);
    tl.call(() => sound.snap(), [], t);
  });
  const end = at + 0.06 + visible.length * time.slamGap + 0.04;
  s.after?.(tl, end);
  $$(s.el, '.over .ttl').forEach((t) => tl.fromTo(t, { x: -140, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: ease.out, clearProps: 'transform,opacity' }, end));
  const notes = $$(s.el, '.panel .note, .panel .cap, .panel .btn');
  if (notes.length) tl.fromTo(notes, { x: -22, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24, stagger: 0.03, ease: ease.out, clearProps: 'transform,opacity' }, end);
  return end;
}

/** The camera dives into a panel until its colour fills the screen. */
export function dive(from: Poly | null, colour: Colour, v: View, swap: () => Screen) {
  if (reduced()) { finish(); fade(swap().el); return; }
  run((tl) => {
    const start = from ?? ([[v.w * 0.46, v.h * 0.4], [v.w * 0.58, v.h * 0.4], [v.w * 0.54, v.h * 0.6], [v.w * 0.42, v.h * 0.6]] as Poly);
    const b = box(start);
    let screen: Screen;
    sound.wing();
    gsap.set(flood, { display: 'block', backgroundColor: colours[colour], opacity: 1 });
    tl.fromTo(flood, { clipPath: clip(start) }, { clipPath: clip(full(v)), duration: time.dive, ease: ease.in });
    tl.set(sweep, { display: 'block' }, 0);
    tl.fromTo(sweep, { x: v.portrait ? v.w * 0.2 : Math.max(b.x, v.w * 0.52), y: b.y + b.h * 0.3, scale: 0.6, transformOrigin: '0 50%' }, { x: v.w * 1.15, y: -v.h * 0.3, scale: 1.4, duration: 0.42, ease: 'power1.in' }, 0);
    tl.set(sweep, { display: 'none' }, 0.44);
    tl.call(() => {
      screen = swap();
      gsap.set(flood, { display: 'none' });
      // Built now, because the new page can only be measured once it is visible.
      const inner = gsap.timeline();
      slam(inner, screen, v, 0);
      tl.add(inner, time.dive);
    }, [], time.dive);
    tl.to({}, { duration: 0.02 }, time.dive + 0.01);
  });
}

/** The page shrinks back into its panel on the menu. */
export function shrink(page: HTMLElement, to: Poly, v: View, swap: () => void) {
  if (reduced()) { finish(); page.classList.remove('live'); swap(); return; }
  finish();
  swap(); // menu is already live underneath
  page.classList.add('leaving');
  const b = box(to);
  sound.wing();
  run((tl) => {
    tl.fromTo(page, { x: 0, y: 0, scaleX: 1, scaleY: 1, clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
      { x: b.x, y: b.y, scaleX: b.w / v.w, scaleY: b.h / v.h, clipPath: v.portrait ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' : 'polygon(4% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: time.back, ease: 'expo.inOut', transformOrigin: '0 0' });
    tl.to(page, { opacity: 0, duration: 0.08 }, time.back - 0.07);
    tl.call(() => { page.classList.remove('leaving'); gsap.set(page, { clearProps: 'all' }); sound.snap(); });
  });
}

/** A short freeze with speed lines, then the panel opens up to fill the page. */
export function expand(node: HTMLElement, from: Poly, v: View) {
  if (reduced()) { fade(node); return; }
  run((tl) => {
    const [cx, cy] = mid(from);
    gsap.set(lines, { display: 'block', clipPath: clip(from) });
    gsap.set(lines.firstElementChild, { x: cx - v.w / 2, y: cy - v.h / 2 });
    gsap.set(node, { visibility: 'hidden' });
    tl.set(lines, { display: 'none' }, time.freeze);
    tl.set(node, { visibility: 'visible' }, time.freeze);
    tl.call(() => sound.wing(), [], time.freeze);
    tl.fromTo(node, { clipPath: clip(from) }, { clipPath: clip(full(v)), duration: time.expand, ease: ease.out, clearProps: 'clipPath,visibility' }, time.freeze);
    const li = $$(node, '.li').slice(0, 12), t = time.freeze + 0.12;
    tl.fromTo($$(node, '.ttl'), { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: ease.out, clearProps: 'transform,opacity' }, t);
    if (li.length) tl.fromTo(li, { x: -26, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24, stagger: 0.06, ease: ease.out, clearProps: 'transform,opacity' }, t);
  });
}
export function collapse(node: HTMLElement, to: Poly, v: View, mark: HTMLElement) {
  const done = () => node.remove();
  if (reduced()) { finish(); done(); return; }
  run((tl) => {
    tl.fromTo(node, { clipPath: clip(full(v)) }, { clipPath: clip(to), duration: 0.2, ease: ease.out });
    tl.to(node, { opacity: 0, duration: 0.06 }, 0.17);
    tl.call(done);
  });
  // The red teacher's tick is only decoration, so it never holds anything up.
  const [x, y] = mid(to);
  gsap.set(mark, { x: x - 60, y: y - 50 });
  document.querySelector('#stage')!.append(mark);
  sound.brush();
  gsap.timeline({ onComplete: () => mark.remove() })
    .fromTo(mark, { scale: 0.2, rotation: -24, opacity: 0 }, { scale: 1, rotation: -4, opacity: 1, duration: 0.18, ease: ease.overshoot }, 0.12)
    .to(mark, { opacity: 0, duration: 0.15 }, 0.65);
}
export const isBusy = () => !!active;
export const adopt = (tl: gsap.core.Timeline) => { finish(); active = tl; tl.eventCallback('onComplete', () => { if (active === tl) active = null; }); };
