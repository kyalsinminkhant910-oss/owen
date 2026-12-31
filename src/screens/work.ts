import gsap from 'gsap';
import { work } from '../content';
import { ease, time } from '../theme';
import { box, xAt, yAt, type Pt, type View } from '../lib/geom';
import { classroom } from '../lib/art';
import { burst } from '../lib/fx';
import { crane } from '../lib/crane';
import { workIcons } from '../lib/icons';
import { Panel } from '../lib/panel';
import { el, esc, reduced } from '../lib/util';
import { sound } from '../audio';
import { sampleHtml, sampleReady } from './samples';
import type { Screen } from './screen';

const COLOURS = ['red', 'teal', 'orange', 'wine', 'gold'] as const;

export class Work implements Screen {
  el: HTMLElement;
  colour = 'red' as const;
  top: Panel;
  cols: Panel[];
  panels: Panel[];
  sel = 0;
  private weights: number[];
  private v!: View;
  private tween?: gsap.core.Tween;

  constructor(go: (id: string) => void) {
    this.top = new Panel({ id: 'top', cls: 'banner', art: classroom() });
    this.cols = work.map(
      (w, i) =>
        new Panel({
          id: w.id,
          cls: `col c-${COLOURS[i % 5]}`,
          hit: { label: `${String(i + 1).padStart(2, '0')}. ${w.title.join(' ')}. ${w.summary}` },
          art: `<div class="dots"></div>${burst({ colour: '#fff', r: 300, n: 44, cls: 'white-lines', seed: 40 + i })}
            <span class="cap num">${String(i + 1).padStart(2, '0')}</span><div class="ic">${workIcons[w.id]}</div>
            <div class="foot"><p class="note sum">${esc(w.summary)}</p><span class="ttl small">${w.title.map((t) => `<span>${esc(t)}</span>`).join('')}</span></div>`,
        }),
    );
    this.panels = [this.top, ...this.cols];
    this.weights = work.map((_, i) => (i ? 1 : 1.5));
    this.el = el('<main class="screen work' + (work.length > 4 ? ' five' : '') + '" aria-label="Work"></main>');
    this.panels.forEach((p) => this.el.append(p.el));
    this.top.el.append(el(`<div class="over"><h1 class="ttl big">Work</h1><div class="cross">${crane()}</div></div>`));
    this.cols.forEach((p, i) => {
      let last = '';
      p.hit!.addEventListener('pointermove', (e) => {
        const at = `${e.screenX},${e.screenY}`;
        if (e.pointerType === 'mouse' && last && last !== at && this.sel !== i) { this.select(i); p.hit!.focus({ preventScroll: true }); }
        last = at;
      });
      p.hit!.addEventListener('pointerleave', () => (last = ''));
      p.hit!.addEventListener('focus', () => this.select(i));
      p.hit!.addEventListener('click', () => { this.select(i); go(work[i].id); });
    });
    this.mark();
  }
  items() { return this.cols.map((c) => c.hit!); }
  first() { return this.cols[this.sel]?.hit ?? undefined; }
  private mark() { this.cols.forEach((c, k) => c.el.classList.toggle('on', k === this.sel)); }

  select(i: number) {
    if (i === this.sel) return;
    this.sel = i;
    this.mark();
    sound.snap();
    const goal = this.cols.map((_, k) => (k === i ? 1.5 : 1));
    this.tween?.kill();
    if (!this.v || this.v.flow || reduced()) { this.weights = goal; if (this.v) this.layout(this.v); return; }
    const from = [...this.weights], p = { t: 0 };
    this.tween = gsap.to(p, { t: 1, duration: time.select * 1.3, ease: ease.overshoot, onUpdate: () => { this.weights = from.map((f, k) => f + (goal[k] - f) * p.t); this.shapeCols(); } });
  }

  layout(v: View) {
    this.v = v;
    if (v.flow) {
      this.top.flow(0, 12);
      this.cols.forEach((c, i) => c.flow(i % 2 ? -12 : 12, i === this.cols.length - 1 ? 0 : i % 2 ? 12 : -12, i === this.sel ? 8 : 6));
      return;
    }
    const X = v.ux, Y = v.uy, b = 8 * Math.max(v.u, 0.75);
    this.top.shape([[20 * X, 20 * Y], [1420 * X, 20 * Y], [1420 * X, 303 * Y], [20 * X, 343 * Y]], b);
    this.top.place();
    const o = this.top.el.querySelector<HTMLElement>('.over')!.style;
    o.left = `${20 * X}px`; o.top = `${20 * Y}px`; o.width = `${1400 * X}px`; o.height = `${323 * Y}px`;
    this.shapeCols();
  }
  private shapeCols() {
    const v = this.v, X = v.ux, Y = v.uy;
    const T1: Pt = [20 * X, 356 * Y], T2: Pt = [1420 * X, 317 * Y], base = 880 * Y;
    const n = this.cols.length, gap = 13 * X, total = this.weights.reduce((a, b) => a + b, 0), room = 1400 * X - gap * (n - 1);
    const lean = 50 * X, b = 8 * Math.max(v.u, 0.75);
    let x = 20 * X;
    this.cols.forEach((p, i) => {
      const w = (room * this.weights[i]) / total, x1 = x + w;
      const l = i ? lean : 0, r = i < n - 1 ? lean : 0;
      const shift = lean / 2;
      const tl = x + l - (i ? shift : 0), tr = x1 + r - (i < n - 1 ? shift : 0), bl = x - (i ? shift : 0), br = x1 - (i < n - 1 ? shift : 0);
      p.shape([[tl, yAt(T1, T2, tl)], [tr, yAt(T1, T2, tr)], [br, base], [bl, base]], b * (i === this.sel ? 1.45 : 1));
      const bx = box(p.poly);
      const s = p.pc.style;
      s.left = `${bx.x}px`; s.top = `${bx.y}px`; s.width = `${bx.w}px`; s.height = `${bx.h}px`;
      const st = p.el.style, La = p.poly[0], Lb = p.poly[3];
      const at = (y: number) => xAt(La, Lb, y) - bx.x;
      st.setProperty('--nx', `${(at(400 * Y) + 26 * v.u).toFixed(1)}px`);
      st.setProperty('--fx', `${(at(820 * Y) + 24 * v.u).toFixed(1)}px`);
      st.setProperty('--fw', `${((room * 1.5) / (n + 0.5) - 76 * v.u).toFixed(1)}px`);
      st.setProperty('--mx', `${((at(600 * Y) + xAt(p.poly[1], p.poly[2], 600 * Y) - bx.x) / 2).toFixed(1)}px`);
      x = x1 + gap;
    });
  }
  open(id: string) {
    const i = work.findIndex((w) => w.id === id);
    if (i < 0) return null;
    this.select(i);
    return { panel: this.cols[i], colour: COLOURS[i % 5], html: sampleHtml(work[i], i), ready: (root: HTMLElement) => sampleReady(work[i].id, root) };
  }
}
