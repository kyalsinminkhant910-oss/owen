import gsap from 'gsap';
import { identity, menuCaptions, soundEffect } from '../content';
import { ease, time } from '../theme';
import { box, inset, xAt, yAt, scale, type Poly, type Pt, type View } from '../lib/geom';
import { city, classroom, corridor, market, photo } from '../lib/art';
import { burst, slash, splash } from '../lib/fx';
import { crane } from '../lib/crane';
import { Panel } from '../lib/panel';
import { $, el, esc, reduced } from '../lib/util';
import { sound } from '../audio';
import type { ScreenId } from '../router';
import type { Screen } from './screen';

type MenuId = Exclude<ScreenId, 'menu'>;
const IDS: MenuId[] = ['work', 'skills', 'about', 'contact'];
const scenes: Record<MenuId, string> = {
  work: classroom(),
  skills: corridor(),
  about: city() + `<div class="mini-crane">${crane()}</div>`,
  contact: market(),
};

export class Menu implements Screen {
  el: HTMLElement;
  colour = 'paper' as const;
  panels: Panel[];
  me: Panel;
  rows: Panel[];
  sel = 0;
  private weights = [1.95, 1, 1, 1];
  private v!: View;
  private orbit?: gsap.core.Tween;
  private tween?: gsap.core.Tween;

  constructor(private go: (id: MenuId) => void) {
    this.me = new Panel({
      id: 'me',
      cls: 'me',
      art: `${city('dusk')}${burst({ cx: 420, cy: 500, r: 330, n: 74, cls: 'ink-lines', seed: 5 })}
        <div class="flock" aria-hidden="true">${crane('', 'mini')}${crane('', 'mini')}${crane('', 'mini')}</div>
        <div class="orbit back"></div>
        <div class="sticker"><div class="breathe">${photo('menu')}</div></div>
        <div class="orbit front"><div class="flyer">${crane()}</div></div>
        <div class="corner">${splash}</div>
        <div class="sfx" aria-hidden="true"><span lang="my">${soundEffect}</span></div>
        <p class="bubble"><span>${esc(identity.line)}</span></p>
        <p class="cap name">${esc(identity.name)} <i>·</i> ${esc(identity.city)}</p>`,
    });
    this.rows = IDS.map(
      (id) =>
        new Panel({
          id,
          cls: `row ${id}`,
          hit: { label: `${id[0].toUpperCase() + id.slice(1)}: ${menuCaptions[id]}`, attrs: `data-row="${id}"` },
          art: `<div class="grey">${scenes[id].replace(/data-d/g, 'data-still')}</div><div class="full">${scenes[id]}${burst({ colour: '#fff', r: 420, n: 46, cls: 'white-lines', seed: 21 })}</div>
            <div class="label"><div class="slashwrap">${slash()}</div><span class="ttl">${id}</span></div>
            <p class="cap" aria-hidden="true">${esc(menuCaptions[id])}</p>`,
        }),
    );
    this.panels = [this.me, ...this.rows];
    this.el = el(`<main class="screen menu" aria-label="Main menu"><h1 class="sr">${esc(identity.name)} (${esc(identity.nickname)}). ${esc(identity.headline)}</h1></main>`);
    this.panels.forEach((p) => this.el.append(p.el));
    this.rows.forEach((p, i) => {
      const hit = p.hit!;
      let last = '';
      // Only a real mouse move selects. Panels growing under a still pointer must not.
      hit.addEventListener('pointermove', (e) => {
        const at = `${e.screenX},${e.screenY}`;
        if (e.pointerType === 'mouse' && last && last !== at && this.sel !== i) { this.select(i); hit.focus({ preventScroll: true }); }
        last = at;
      });
      hit.addEventListener('pointerleave', () => (last = ''));
      hit.addEventListener('focus', () => this.select(i));
      hit.addEventListener('click', () => { this.select(i); this.go(IDS[i]); });
    });
    this.mark();
  }

  items() { return this.rows.map((r) => r.hit!); }
  first() { return this.rows[this.sel].hit!; }
  panelFor(id: string) { return this.rows[IDS.indexOf(id as MenuId)]; }

  select(i: number, quiet = false) {
    if (i === this.sel) return;
    this.sel = i;
    this.mark();
    if (!quiet) { sound.snap(); }
    const goal = IDS.map((_, k) => (k === i ? 1.95 : 1));
    this.tween?.kill();
    if (reduced() || quiet || !this.v) { this.weights = goal; this.shapeRows(); return; }
    const from = [...this.weights], p = { t: 0 };
    this.tween = gsap.to(p, {
      t: 1, duration: time.select * 1.3, ease: ease.overshoot,
      onUpdate: () => { this.weights = from.map((f, k) => f + (goal[k] - f) * p.t); this.shapeRows(); },
    });
    const r = this.rows[i].el;
    gsap.fromTo($(r, '.slashwrap'), { scale: 0.3, rotation: -14, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: time.select, ease: ease.overshoot });
    gsap.fromTo($(r, '.full'), { x: 34 }, { x: 0, duration: 0.7, ease: ease.out });
    gsap.fromTo($(r, '.cap'), { x: -50 }, { x: 0, duration: 0.3, ease: ease.out });
  }
  private mark() { this.rows.forEach((r, k) => r.el.classList.toggle('on', k === this.sel)); }

  layout(v: View) {
    this.v = v;
    const { w, h, u } = v;
    const mePoly: Poly = v.portrait
      ? [[8, 56], [w - 8, 56], [w - 8, h * 0.45], [8, h * 0.47]]
      : scale(v, [[20, 20], [807, 20], [665, 880], [20, 880]]);
    const b = v.portrait || v.flow ? 6 : 8 * Math.max(u, 0.75);
    this.me.shape(mePoly, b);
    this.me.place();
    this.placeMe(box(inset(mePoly, b)), mePoly);
    this.shapeRows();
  }

  /** Fits photo, speech bubble, sound effect and crane around my face and hand. */
  private placeMe(p: { w: number; h: number }, poly: Poly) {
    const { u, portrait } = this.v;
    const s = portrait ? Math.min((p.w * 0.7) / 986, (p.h * 0.79) / 966) : 0.59 * u; // screen px per photo px
    const left = -16 * u - 6 * s; // the cut left side sits behind the panel border
    const top = portrait ? p.h * 0.95 - 1080 * s : p.h - 735 * u;
    const st = this.me.el.style;
    const set = (k: string, n: number) => st.setProperty(k, `${n.toFixed(1)}px`);
    const bx = this.me.border;
    set('--sw', 1000 * s); set('--sl', left + bx); set('--st', top);
    const right = left + bx + 992 * s; // where the cut right side is
    const shoulder = top + 1080 * s;
    const H = box(poly).h, W = box(poly).w;
    const edge = (y: number) => xAt(poly[1], poly[2], y + poly[0][1]) - poly[0][0];
    // Ink splash covers the cut right side.
    const cl = right - (portrait ? 36 : 104 * u);
    set('--cl', cl); set('--ct', shoulder - (portrait ? 34 : 120 * u)); set('--cw', W - cl); set('--ch', H - shoulder + (portrait ? 60 : 160 * u));
    // Sound effect sits on the splash.
    const fs = portrait ? Math.min(44, p.w * 0.115) : 84 * u;
    set('--sfx', fs);
    const sy = portrait ? H - fs * 2.3 : shoulder - 92 * u;
    set('--sfy', sy);
    set('--sfl', (Math.max(cl + 14 * u, 0) + edge(sy + fs)) / 2);
    // Speech bubble between my hair and the panel edge.
    const by = portrait ? H * 0.3 : top + 250 * s;
    const hair = left + 925 * s + bx;
    const bw = portrait ? Math.min(176, Math.max(104, W - hair - 14)) : Math.max(118, 176 * u);
    set('--bw', bw); set('--bt', by);
    set('--bl', Math.min(edge(by + 90 * u) - bw - 14, hair + 8 * u));
    // The crane circles my head: in front above it, behind me below.
    const cw = portrait ? p.w * 0.3 : 300 * u;
    set('--cr', cw);
    const cx = left + 540 * s + bx, headTop = top + 114 * s;
    this.fly(cx, headTop + (portrait ? 26 : 52 * u), portrait ? p.w * 0.36 : 300 * u, portrait ? 52 : 118 * u, cw);
  }

  private fly(cx: number, cy: number, rx: number, ry: number, size: number) {
    this.orbit?.kill();
    const flyer = $(this.me.el, '.flyer'), front = $(this.me.el, '.orbit.front'), back = $(this.me.el, '.orbit.back');
    const shift = 0.42 * rx;
    const pose = (a: number) => {
      const behind = Math.sin(a) > 0.02;
      const host = behind ? back : front;
      if (flyer.parentElement !== host) host.append(flyer);
      const depth = behind ? 1 - Math.sin(a) * 0.35 : 1;
      const face = gsap.utils.clamp(-1, 1, -Math.sin(a) * 4); // folds over at each end
      gsap.set(flyer, {
        x: cx + shift + Math.cos(a) * rx - size / 2,
        y: cy + Math.sin(a) * ry * (behind ? 1.6 : 1) - size * 0.52,
        scaleX: (Math.abs(face) < 0.12 ? 0.12 * Math.sign(face || 1) : face) * depth, scaleY: depth,
        rotation: Math.cos(a) * 6,
      });
    };
    pose(-Math.PI * 0.32);
    if (reduced()) return;
    const o = { a: -Math.PI * 0.32 };
    this.orbit = gsap.to(o, { a: o.a + Math.PI * 2, duration: 15, repeat: -1, ease: 'sine.inOut', onUpdate: () => pose(o.a % (Math.PI * 2)), delay: 2.5 });
  }
  idle(on: boolean) { if (on) this.orbit?.resume(); else this.orbit?.pause(); }

  private shapeRows() {
    const v = this.v;
    if (!v) return;
    const { w, h, portrait } = v;
    const top = portrait ? h * 0.47 + 8 : 20 * v.uy, bottom = portrait ? h - 8 : 880 * v.uy;
    const R = portrait ? w - 8 : 1420 * v.ux;
    const La: Pt = portrait ? [8, top] : [821 * v.ux, top], Lb: Pt = portrait ? [8, bottom] : [677 * v.ux, bottom];
    const gap = portrait ? 7 : 12 * v.uy;
    const slant = [0, -7, 9, -7, 0].map((s) => s * (portrait ? 0.7 : v.uy));
    if (portrait) slant[0] = -h * 0.02 / 2;
    const total = this.weights.reduce((a, b) => a + b, 0), room = bottom - top - gap * 3;
    const small = room / 4.95, big = (room * 1.95) / 4.95;
    const L = box([La, [R, top], [R, bottom], Lb]);
    let y = top;
    const border = portrait || v.flow ? 5 : 8 * Math.max(v.u, 0.75);
    this.rows.forEach((p, i) => {
      const hh = (room * this.weights[i]) / total;
      const y0 = y, y1 = y + hh;
      y = y1 + gap;
      // Upper and lower edges tilt; the left edge follows one long diagonal.
      const a: Pt = [R, y0 + slant[i]], a2: Pt = [L.x - 60, y0 - slant[i]];
      const b: Pt = [R, y1 + slant[i + 1]], b2: Pt = [L.x - 60, y1 - slant[i + 1]];
      const meet = (p1: Pt, p2: Pt): Pt => { let yy = p1[1]; for (let k = 0; k < 3; k++) yy = yAt(p2, p1, xAt(La, Lb, yy)); return [xAt(La, Lb, yy), yy]; };
      const on = Math.max(0, (this.weights[i] - 1) / 0.95);
      p.shape([meet(a, a2), a, b, meet(b, b2)], border + (on > 0.5 ? border * 0.45 : 0));
      const s = p.pc.style;
      s.left = `${L.x}px`; s.top = '0px'; s.width = `${R - L.x}px`; s.height = `${big + 24}px`;
      p.pc.style.transform = `translateY(${((y0 + y1) / 2 - big / 2 - 12).toFixed(1)}px)`;
      const cy = (y0 + y1) / 2;
      const st = p.el.style;
      st.setProperty('--fs', `${Math.min(small * 0.82, (R - L.x) * 0.2).toFixed(1)}px`);
      st.setProperty('--lx', `${(xAt(La, Lb, cy) - L.x + (portrait ? 22 : 52 * v.u)).toFixed(1)}px`);
      st.setProperty('--grow', on.toFixed(3));
      st.setProperty('--capx', `${(xAt(La, Lb, y0 + 30) - L.x + (portrait ? 12 : 8 * v.u)).toFixed(1)}px`);
      st.setProperty('--capy', `${(big / 2 + 12 - hh / 2 + (portrait ? 10 : 24 * v.u)).toFixed(1)}px`);
    });
  }
}
