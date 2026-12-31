import gsap from 'gsap';
import { contact, hasFile } from '../content';
import { scale, xAt, type Poly, type View } from '../lib/geom';
import { market, photo } from '../lib/art';
import { burst, tick } from '../lib/fx';
import { crane } from '../lib/crane';
import { Panel } from '../lib/panel';
import { $, copyText, el, esc, reduced } from '../lib/util';
import { sound } from '../audio';
import type { Screen } from './screen';

const POLY: Record<string, Poly> = {
  gold: [[20, 20], [645, 20], [545, 880], [20, 880]],
  street: [[659, 20], [1420, 20], [1420, 333], [620, 354]],
  message: [[618, 369], [1420, 348], [1420, 644], [584, 664]],
  email: [[583, 679], [855, 671], [832, 880], [559, 880]],
  linkedin: [[868, 671], [1135, 663], [1112, 880], [845, 880]],
  resume: [[1149, 663], [1420, 655], [1420, 880], [1125, 880]],
};
const letter = '<g class="letter"><path d="M4 44L-14 84" stroke-width="4"/><path d="M-52 78L26 70L32 114L-46 122Z" fill="#fff"/><path d="M-52 78L-8 102L26 70" fill="none"/><circle cx="-9" cy="101" r="8" fill="#E5262B" stroke-width="3"/></g>';

export class Contact implements Screen {
  el: HTMLElement;
  colour = 'gold' as const;
  panels: Panel[];

  constructor() {
    const button = (t: string, sub: string, b: string) => `<div class="dots"></div><span class="ttl small">${t}</span>${sub}<span class="btn gold">${b}</span>`;
    this.panels = [
      new Panel({ id: 'gold', cls: 'goldme c-gold', art: `<div class="dots"></div>${burst({ colour: '#fff', cx: 560, cy: 420, r: 330, n: 64, w: 0.014, seed: 100 })}<div class="sticker"><div class="breathe">${photo('hoodie')}</div></div><p class="cap">${esc(contact.caption)}</p>` }),
      new Panel({ id: 'street', cls: 'street', art: market() }),
      new Panel({ id: 'message', cls: 'message c-red', art: `<div class="dots"></div>${burst({ r: 290, n: 54, w: 0.016, seed: 110 })}<div class="card note"><h2>${esc(contact.heading)}</h2><p>${esc(contact.text)}</p></div>` }),
      new Panel({ id: 'email', cls: 'cta email c-teal', hit: { label: `Copy my email address: ${contact.email}` }, art: button('Email', `<span class="addr">${esc(contact.email)}</span>`, '<span class="say-copy">Tap to copy</span>') }),
      new Panel({ id: 'linkedin', cls: 'cta c-wine', hit: { label: 'Open my LinkedIn profile (new tab)', href: contact.linkedin, attrs: 'target="_blank" rel="noopener"' }, art: button('LinkedIn', '', 'Open profile') }),
      ...(hasFile(contact.resume) ? [new Panel({ id: 'resume', cls: 'cta c-orange', hit: { label: 'Download resume, PDF', href: contact.resume, attrs: 'download="Kyal-Sin-Min-Khant-resume.pdf"' }, art: button('Resume', '', 'Download PDF') })] : []),
    ];
    this.el = el('<main class="screen contact" aria-label="Contact"><p class="sr" role="status"></p></main>');
    this.panels.forEach((p) => this.el.append(p.el));
    this.panels[1].el.append(el(`<div class="over"><h1 class="ttl big gold">Contact</h1><div class="cross">${crane('', '', letter)}</div><div class="flock">${crane('', 'mini')}${crane('', 'mini')}</div></div>`));
    const p = this.panels[3], say = $(p.el, '.say-copy');
    let timer = 0;
    p.hit!.addEventListener('click', async () => {
      const ok = await copyText(contact.email);
      say.textContent = ok ? 'Copied' : 'Press and hold to copy';
      $(this.el, '[role=status]').textContent = ok ? 'Copied' : contact.email;
      if (ok) {
        sound.brush();
        p.pc.querySelector('.tick')?.remove();
        const t = el(tick);
        p.pc.append(t);
        if (!reduced()) gsap.from(t, { scale: 0, rotation: -30, duration: 0.3, ease: 'back.out(2.4)' });
      }
      clearTimeout(timer);
      timer = window.setTimeout(() => { say.textContent = 'Tap to copy'; p.pc.querySelector('.tick')?.remove(); $(this.el, '[role=status]').textContent = ''; }, 2200);
    });
  }
  items() { return this.panels.slice(3).map((p) => p.hit!); }
  layout(v: View) {
    this.panels.forEach((p, i) => {
      const last = i === this.panels.length - 1;
      if (v.flow) { p.flow(i === 0 ? 0 : i % 2 ? -10 : 10, last ? 0 : i % 2 ? 10 : -10); return; }
      p.shape(scale(v, POLY[p.id]), 8 * Math.max(v.u, 0.75));
      p.place();
      if (p.id === 'gold') {
        // The cut side of the photo stays hidden behind the slanted border.
        const y = 500 * v.uy;
        p.el.style.setProperty('--stx', `${(xAt(p.poly[1], p.poly[2], y) - 20 * v.ux + 6 * v.u).toFixed(1)}px`);
      }
      if (p.id === 'street') {
        const o = $(p.el, '.over').style, s = p.pc.style;
        o.left = s.left; o.top = s.top; o.width = s.width; o.height = s.height;
      }
    });
  }
}
