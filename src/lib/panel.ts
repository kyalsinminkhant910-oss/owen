import { box, clip, inset, type Poly } from './geom';
import { el, esc } from './util';

export interface PanelOptions {
  id: string;
  /** Extra class, also used for the colour of the panel. */
  cls?: string;
  /** Everything clipped by the panel frame. */
  art: string;
  /** Makes the whole panel one big button or link. */
  hit?: { label: string; href?: string; attrs?: string };
}

/** One slanted comic panel: an ink frame, clipped art, and an optional button on top. */
export class Panel {
  el: HTMLElement;
  frame: HTMLElement;
  art: HTMLElement;
  /** Box around the panel that its contents are positioned in. */
  pc: HTMLElement;
  hit: HTMLElement | null;
  poly: Poly = [];
  border = 8;
  private o: PanelOptions;

  constructor(o: PanelOptions) {
    this.o = o;
    const tag = o.hit?.href ? 'a' : 'button';
    const hit = o.hit
      ? `<${tag} class="hit" ${o.hit.href ? `href="${o.hit.href}"` : 'type="button"'} ${o.hit.attrs ?? ''} aria-label="${esc(o.hit.label)}"></${tag}>`
      : '';
    this.el = el(`<div class="panel ${o.cls ?? ''}" data-id="${o.id}">
      <div class="frame"></div><div class="art"><div class="pc">${o.art}</div></div>${hit}</div>`);
    this.frame = this.el.querySelector('.frame')!;
    this.art = this.el.querySelector('.art')!;
    this.pc = this.el.querySelector('.pc')!;
    this.hit = this.el.querySelector('.hit');
  }
  get id() { return this.o.id; }

  shape(poly: Poly, border = this.border) {
    this.poly = poly;
    this.border = border;
    const outer = clip(poly);
    this.frame.style.clipPath = outer;
    this.art.style.clipPath = clip(inset(poly, border));
    if (this.hit) {
      // The button is only as big as its panel, so screen readers point at the right place.
      const b = box(poly), s = this.hit.style;
      s.left = `${b.x}px`; s.top = `${b.y}px`; s.width = `${b.w}px`; s.height = `${b.h}px`;
      s.clipPath = clip(poly.map(([x, y]) => [x - b.x, y - b.y]));
    }
  }
  /** Fits the content box to the panel, or to a given box. */
  place(b = box(this.poly)) {
    const s = this.pc.style;
    s.left = `${b.x}px`; s.top = `${b.y}px`; s.width = `${b.w}px`; s.height = `${b.h}px`;
  }
  /** Phone layout: the panel sits in the page and only its edges slant. */
  flow(slantTop: number, slantBottom: number, border = 6) {
    this.pc.removeAttribute('style');
    const w = this.el.offsetWidth, h = this.el.offsetHeight;
    const t = Math.abs(slantTop), b = Math.abs(slantBottom);
    this.shape([
      [0, slantTop > 0 ? t : 0], [w, slantTop < 0 ? t : 0],
      [w, h - (slantBottom < 0 ? 0 : b)], [0, h - (slantBottom < 0 ? b : 0)],
    ], border);
  }
}
