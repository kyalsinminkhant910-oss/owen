import gsap from 'gsap';
import { sound } from './audio';
import { measure, type Poly, type View } from './lib/geom';
import { tick } from './lib/fx';
import { $, $$, clamp, el, reduced } from './lib/util';
import * as router from './router';
import type { Route, ScreenId } from './router';
import { Menu } from './screens/menu';
import type { Screen } from './screens/screen';
import * as go from './transition';

type SubId = Exclude<ScreenId, 'menu'>;
const NAMES: Record<ScreenId, string> = { menu: 'Menu', work: 'Work', skills: 'Skills', about: 'About', contact: 'Contact' };

export class Stage {
  root: HTMLElement;
  v: View = measure();
  menu: Menu;
  private pages = new Map<SubId, Screen>();
  private route: Route = { screen: 'menu' };
  private detail: { el: HTMLElement; screen: Screen; from: () => Poly } | null = null;
  private back: HTMLButtonElement;
  /** Keys and clicks only count after the entry screen. */
  live = false;

  constructor(host: HTMLElement) {
    this.root = el('<div id="stage"></div>');
    host.append(this.root);
    this.menu = new Menu((id) => router.open({ screen: id }));
    this.root.append(this.menu.el, ...go.layers);
    const hud = el(`<nav class="hud" aria-label="Site controls"><a class="tool quick" href="#quick">Quick view</a><button type="button" class="tool music" aria-pressed="false"></button><button type="button" class="tool back">Menu</button></nav>`);
    this.root.append(hud, el('<p class="keys" aria-hidden="true"><span class="k-open"><b>Enter</b> Open</span><span class="k-back"><b>Esc</b> Back</span></p>'));
    this.back = $(hud, '.back');
    this.back.addEventListener('click', () => router.up());
    $(hud, '.quick').addEventListener('click', (e) => { e.preventDefault(); router.open({ screen: 'quick' }); });
    const m = $<HTMLButtonElement>(hud, '.music');
    m.addEventListener('click', () => sound.toggle());
    sound.onChange((on) => { m.textContent = `Music ${on ? 'on' : 'off'}`; m.setAttribute('aria-pressed', String(on)); });

    addEventListener('resize', () => this.resize());
    void document.fonts.ready.then(() => this.resize(false));
    addEventListener('keydown', (e) => this.key(e));
    document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('paused', document.hidden));
    this.resize(false);
    this.parallax();
    this.cursor();
  }

  /** Pages are built the first time they are needed. */
  async page(id: SubId): Promise<Screen> {
    let p = this.pages.get(id);
    if (!p) {
      const item = (x: string) => router.open({ screen: id, item: x });
      if (id === 'work') { const { Work } = await import('./screens/work'); p = new Work(item); }
      else if (id === 'skills') { const { Skills } = await import('./screens/skills'); p = new Skills(item); }
      else if (id === 'about') { const { About } = await import('./screens/about'); p = new About(item); }
      else { const { Contact } = await import('./screens/contact'); p = new Contact(); }
      if (this.pages.has(id)) return this.pages.get(id)!;
      this.pages.set(id, p);
      this.menu.el.after(p.el);
    }
    return p;
  }
  /** Builds the other pages while the visitor looks at the menu. */
  async warm() { for (const id of ['work', 'skills', 'about', 'contact'] as const) await this.page(id); }

  private resize(settle = true) {
    this.v = measure();
    const c = document.documentElement;
    c.style.setProperty('--u', `${this.v.u}px`);
    c.classList.toggle('flow', this.v.flow);
    c.classList.toggle('portrait', this.v.portrait);
    if (settle) go.finish();
    this.menu.layout(this.v);
    this.pages.forEach((p) => { if (p.el.classList.contains('live')) p.layout(this.v); });
  }
  private current(): Screen { return (this.route.screen !== 'menu' && this.pages.get(this.route.screen as SubId)) || this.menu; }

  /** Makes one page the visible one, without animation. */
  private reveal(s: Screen, id: ScreenId) {
    [this.menu, ...this.pages.values()].forEach((p) => p.el.classList.toggle('live', p === s));
    s.el.scrollTop = 0;
    s.layout(this.v);
    this.menu.idle(id === 'menu');
    this.root.dataset.screen = id;
    sound.mood(id === 'menu');
    document.title = `${id === 'menu' ? '' : `${NAMES[id]} · `}Kyal Sin Min Khant (Owen)`;
  }
  private labelBack() {
    this.back.hidden = this.route.screen === 'menu';
    this.back.textContent = this.route.item ? 'Back' : 'Menu';
  }
  private focus(s: Screen) { (s.first?.() ?? s.items()[0])?.focus({ preventScroll: true }); }

  private ticket = 0;
  /** Shows a route. The newest call always wins. */
  async show(r: Route, how: 'move' | 'cut' = 'move') {
    if (r.screen === 'quick') return;
    const id: ScreenId = r.screen;
    const mine = ++this.ticket;
    const next = r.screen === 'menu' ? this.menu : await this.page(r.screen);
    if (mine !== this.ticket) return;
    go.finish();
    const was = this.route, prev = this.current();
    this.route = r;
    this.labelBack();
    const samePage = was.screen === r.screen && prev.el.classList.contains('live');

    if (samePage && was.item !== r.item) {
      if (was.item) this.closeDetail(!r.item);
      if (r.item) this.openDetail(next, r.item, true);
      else (this.menuOrItem(next, was.item))?.focus({ preventScroll: true });
      return;
    }
    if (samePage && how === 'move') return;
    this.dropDetail();
    if (how === 'cut') {
      this.reveal(next, id);
      if (r.item) this.openDetail(next, r.item, false);
      else this.focus(next);
      return;
    }
    if (r.screen === 'menu') {
      const target = this.menu.panelFor(was.screen);
      const page = prev.el;
      go.shrink(page, target.poly, this.v, () => { this.reveal(this.menu, 'menu'); this.menu.select(['work', 'skills', 'about', 'contact'].indexOf(was.screen), true); });
      this.focus(this.menu);
      return;
    }
    const from = was.screen === 'menu' ? this.menu.panelFor(r.screen).poly : null;
    go.dive(from, next.colour, this.v, () => {
      this.reveal(next, id);
      if (r.item) this.openDetail(next, r.item, false);
      else this.focus(next);
      return next;
    });
  }
  private menuOrItem(s: Screen, id?: string) { return s.panels.find((p) => p.id === id)?.hit ?? s.items()[0]; }

  /* ---- a panel opened up to a full page ---- */
  private openDetail(s: Screen, id: string, animate: boolean) {
    const d = s.open?.(id);
    if (!d) return;
    const node = el(`<section class="detail c-${d.colour} d-${id}">${d.html}</section>`);
    this.root.insertBefore(node, $(this.root, '.hud'));
    d.ready?.(node);
    const from = () => this.onScreen(d.panel.poly, d.panel.el);
    this.detail = { el: node, screen: s, from };
    this.root.classList.add('has-detail');
    s.el.inert = true;
    if (animate) go.expand(node, from(), this.v);
    $(node, 'h1').focus({ preventScroll: true });
  }
  /** Phone panels scroll, so their shape is moved to where it is on screen right now. */
  private onScreen(poly: Poly, node: HTMLElement): Poly {
    if (!this.v.flow) return poly;
    const r = node.getBoundingClientRect();
    return poly.map(([x, y]) => [x + r.left, y + r.top]);
  }
  private closeDetail(animate: boolean) {
    const d = this.detail;
    if (!d) return;
    this.release();
    sound.duck(false);
    $$<HTMLVideoElement>(d.el, 'video').forEach((v) => v.pause());
    d.el.inert = true;
    if (animate) go.collapse(d.el, d.from(), this.v, el(tick.replace('class="tick"', 'class="tick stamp"')));
    else d.el.remove();
  }
  private dropDetail() { if (this.detail) { this.detail.el.remove(); this.release(); sound.duck(false); } }
  private release() {
    if (this.detail) this.detail.screen.el.inert = false;
    this.detail = null;
    this.root.classList.remove('has-detail');
  }

  /* ---- keyboard ---- */
  private key(e: KeyboardEvent) {
    if (!this.live || this.root.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = (e.target as HTMLElement).matches?.('input[type=text]');
    if (e.key === 'Escape') { e.preventDefault(); router.up(); return; }
    if (typing) return;
    const k = e.key.toLowerCase();
    const dir = k === 'arrowdown' || k === 'arrowright' || k === 's' || k === 'd' ? 1 : k === 'arrowup' || k === 'arrowleft' || k === 'w' || k === 'a' ? -1 : 0;
    if (this.detail) {
      const read = $(this.detail.el, '.read');
      if (dir && !(e.target as HTMLElement).matches('input')) {
        e.preventDefault();
        (this.v.flow ? this.detail.el : read).scrollBy({ top: dir * 120, behavior: reduced() ? 'auto' : 'smooth' });
      }
      return;
    }
    const s = this.current(), items = s.items();
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (dir) {
      e.preventDefault();
      go.finish();
      const n = at < 0 ? (dir > 0 ? 0 : items.length - 1) : (at + dir + items.length) % items.length;
      items[n].focus({ preventScroll: !this.v.flow });
    } else if (e.key === 'Enter' && document.activeElement === document.body) {
      e.preventDefault();
      (s.first?.() ?? items[0])?.click();
    }
  }

  /* ---- layers follow the mouse at different depths ---- */
  private parallax() {
    let tx = 0, ty = 0, x = 0, y = 0, moving = false;
    const step = () => {
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      $$(this.root, '.screen.live [data-d]').forEach((n) => {
        const d = clamp(Number(n.dataset.d), 0, 18);
        n.style.transform = `translate3d(${(-x * d).toFixed(2)}px,${(-y * d * 0.6).toFixed(2)}px,0)`;
      });
      if (Math.abs(tx - x) + Math.abs(ty - y) < 0.002) { gsap.ticker.remove(step); moving = false; }
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || reduced() || !this.live || this.root.hidden) return;
      tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1;
      if (!moving) { moving = true; gsap.ticker.add(step); }
    });
  }
  /** A tiny crane trails the pointer. It folds away over my face. */
  private cursor() {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || reduced()) return;
    void import('./lib/crane').then(({ crane }) => {
      const c = el(`<div class="trail" aria-hidden="true">${crane('', 'mini')}</div>`);
      this.root.append(c);
      const qx = gsap.quickTo(c, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(c, 'y', { duration: 0.6, ease: 'power3' });
      addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        qx(e.clientX + 20); qy(e.clientY + 18);
        const faces = $$(this.root, '.screen.live .photo:not([src*=beach])').some((f) => {
          const r = f.getBoundingClientRect();
          return e.clientX > r.left - 60 && e.clientX < r.right + 10 && e.clientY > r.top - 50 && e.clientY < r.bottom;
        });
        c.classList.toggle('on', this.live && !this.detail && !faces);
      });
    });
  }
}
