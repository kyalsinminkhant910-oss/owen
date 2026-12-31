import { languages, skills, type SkillId } from '../content';
import { scale, type Poly, type View } from '../lib/geom';
import { burst, slash, stroke } from '../lib/fx';
import { crane } from '../lib/crane';
import { skillIcons } from '../lib/icons';
import { Panel } from '../lib/panel';
import { el, esc } from '../lib/util';
import { sound } from '../audio';
import type { Colour } from '../theme';
import type { Screen } from './screen';

const POLY: Record<SkillId, Poly> = {
  teaching: [[20, 20], [795, 20], [709, 441], [20, 474]],
  language: [[809, 20], [1420, 20], [1420, 411], [723, 440]],
  support: [[20, 488], [705, 456], [613, 880], [20, 880]],
  tools: [[719, 455], [1420, 426], [1420, 880], [627, 880]],
};
const COLOUR: Record<SkillId, Colour> = { teaching: 'red', language: 'gold', support: 'teal', tools: 'orange' };
const CENTRE: Record<SkillId, [number, number]> = { teaching: [720, 420], language: [760, 330], support: [660, 480], tools: [780, 480] };

export class Skills implements Screen {
  el: HTMLElement;
  colour = 'teal' as const;
  panels: Panel[];
  private title: HTMLElement;

  constructor(go: (id: string) => void) {
    this.panels = skills.map((s, i) => {
      const [cx, cy] = CENTRE[s.id];
      return new Panel({
        id: s.id,
        cls: `skill s-${s.id} c-${COLOUR[s.id]}`,
        hit: { label: `${s.title.join(' ')}: ${s.short}` },
        art: `<div class="dots"></div>${burst({ cx, cy, r: 170, n: 80, w: 0.017, seed: 60 + i, colour: s.id === 'language' || s.id === 'support' ? '#fff' : '#111114' })}
          <div class="ic">${skillIcons[s.id]}</div>
          <span class="ttl small">${s.title.map((t) => `<span>${esc(t)}</span>`).join('')}</span>
          <p class="note">${esc(s.short)}</p><span class="more" aria-hidden="true">See all</span>
          ${s.id === 'language' ? `<p class="cap langs">${languages.map(([l, d]) => `<span>${esc(l)} <i>${esc(d)}</i></span>`).join('')}</p>` : ''}`,
      });
    });
    this.el = el('<main class="screen skills" aria-label="Skills"></main>');
    this.title = el(`<div class="centre">${slash('#111114')}<h1 class="ttl big gold">Skills</h1><div class="cross">${crane('', 'mini')}</div></div>`);
    this.panels.forEach((p, i) => {
      this.el.append(p.el);
      p.hit!.addEventListener('click', () => go(skills[i].id));
      p.hit!.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && sound.brush());
    });
    this.el.prepend(this.title);
  }
  items() { return this.panels.map((p) => p.hit!); }
  layout(v: View) {
    this.panels.forEach((p, i) => {
      if (v.flow) p.flow(i % 2 ? -12 : 12, i === 3 ? 0 : i % 2 ? 12 : -12);
      else { p.shape(scale(v, POLY[p.id as SkillId]), 8 * Math.max(v.u, 0.75)); p.place(); }
    });
  }
  after(tl: gsap.core.Timeline, at: number) {
    tl.fromTo(this.title, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.16, ease: 'expo.out', clearProps: 'transform,opacity' }, at);
    tl.call(() => sound.thud(), [], at + 0.02);
  }
  open(id: string) {
    const i = skills.findIndex((s) => s.id === id);
    if (i < 0) return null;
    const s = skills[i];
    return {
      panel: this.panels[i],
      colour: COLOUR[s.id],
      html: `<div class="side"><h1 class="ttl mid" tabindex="-1">${s.title.map((t) => `<span>${esc(t)}</span>`).join('')}</h1><div class="ic large">${skillIcons[s.id]}</div></div>
        <div class="read" tabindex="0" role="region" aria-label="${esc(s.title.join(' '))} skills"><ul class="rows">${s.rows.map(([a, b]) => `<li class="li"><b>${esc(a)}</b><span>${esc(b)}</span>${stroke}</li>`).join('')}</ul>
        ${s.id === 'language' ? `<h2 class="h3">Languages</h2><p class="langline li">${languages.map(([l, d]) => `<span><b>${esc(l)}</b> ${esc(d)}</span>`).join('')}</p>` : ''}</div>`,
    };
  }
}
