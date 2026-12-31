import { about, favouriteSong, hasFile, identity, photos } from '../content';
import { scale, type Poly, type View } from '../lib/geom';
import { city, classroom, photo } from '../lib/art';
import { burst, stroke } from '../lib/fx';
import { crane } from '../lib/crane';
import { Panel } from '../lib/panel';
import { $, el, esc } from '../lib/util';
import { sound } from '../audio';
import type { Screen } from './screen';

const PLAY = 'Play my favourite song';
const POLY: Record<string, Poly> = {
  face: [[20, 20], [705, 20], [612, 524], [20, 483]],
  town: [[719, 20], [1420, 20], [1420, 404], [648, 404]],
  beach: [[20, 498], [610, 540], [550, 880], [20, 880]],
  red: [[643, 418], [1420, 418], [1420, 880], [561, 880]],
};

/** Turns a Spotify or YouTube link into the official embedded player. */
export function player(link: string): string | null {
  try {
    const u = new URL(link);
    if (/(^|\.)spotify\.com$/.test(u.hostname)) {
      const m = u.pathname.match(/\/(track|album|playlist|episode)\/(\w+)/);
      return m && `https://open.spotify.com/embed/${m[1]}/${m[2]}`;
    }
    const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') : null;
    return id && /^[\w-]+$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : null;
  } catch { return null; }
}

export class About implements Screen {
  el: HTMLElement;
  colour = 'wine' as const;
  panels: Panel[];

  constructor(go: (id: string) => void) {
    const song = player(favouriteSong);
    this.panels = [
      new Panel({ id: 'face', cls: 'face', art: `${hasFile(photos.closeUp.src) ? `<div class="ly" data-d="7">${photo('closeUp')}</div>` : classroom()}${burst({ colour: '#fff', r: 455, n: 60, w: 0.01, cls: 'edge-lines', seed: 80 })}` }),
      new Panel({ id: 'town', cls: 'town', art: city() }),
      new Panel({ id: 'beach', cls: 'beach', hit: { label: `My timeline. ${about.caption}` }, art: `<div class="ly" data-d="9">${photo('childhood')}</div><p class="cap">${esc(about.caption)}</p><span class="more" aria-hidden="true">See my timeline</span>` }),
      new Panel({ id: 'red', cls: 'redme c-red', art: `<div class="dots"></div>${burst({ cx: 640, cy: 480, r: 250, n: 60, w: 0.02, seed: 90 })}<div class="sticker"><div class="breathe">${photo('hoodie')}</div></div>
        <div class="card note"><p>${esc(about.text)}</p><p class="small">${esc(about.manga)}</p>${song ? `<div class="song"><button type="button" class="btn gold">${PLAY}</button></div>` : ''}</div>` }),
    ];
    this.el = el('<main class="screen about" aria-label="About"></main>');
    this.panels.forEach((p) => this.el.append(p.el));
    this.panels[1].el.append(el(`<div class="over"><h1 class="ttl big">About</h1><p class="bubble"><span>${esc(identity.line)}</span></p><div class="cross">${crane()}</div></div>`));
    this.panels[2].hit!.addEventListener('click', () => go('timeline'));
    if (song) {
      const box = $(this.el, '.song'), card = $(this.el, '.redme .card'), btn = $(box, 'button');
      // The player takes the place of the text, so it always fits inside the panel.
      btn.addEventListener('click', () => {
        const on = card.classList.toggle('playing');
        sound.duck(on);
        btn.textContent = on ? 'Close the player' : PLAY;
        if (on) box.append(el(`<iframe src="${esc(song)}" title="Favourite song" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`));
        else $(box, 'iframe').remove();
      });
    }
  }
  items() { return [this.panels[2].hit!]; }
  layout(v: View) {
    this.panels.forEach((p, i) => {
      if (v.flow) { p.flow(i === 0 ? 0 : i % 2 ? -12 : 12, i === 3 ? 0 : i % 2 ? 12 : -12); return; }
      p.shape(scale(v, POLY[p.id]), 8 * Math.max(v.u, 0.75));
      p.place();
      if (p.id === 'town') {
        const o = $(p.el, '.over').style, s = p.pc.style;
        o.left = s.left; o.top = s.top; o.width = s.width; o.height = s.height;
      }
    });
  }
  open(id: string) {
    if (id !== 'timeline') return null;
    return {
      panel: this.panels[2],
      colour: 'orange' as const,
      html: `<div class="side sunset">${photo('childhood')}<h1 class="ttl mid" tabindex="-1"><span>My</span><span>timeline</span></h1></div>
        <div class="read" tabindex="0" role="region" aria-label="Timeline"><ol class="rows time">${about.timeline.map(([a, b]) => `<li class="li"><b>${esc(a)}</b><span>${esc(b)}</span>${stroke}</li>`).join('')}</ol>
        <h2 class="h3">My GED scores <small>out of 200</small></h2><dl class="scores">${about.scores.map(([a, b]) => `<div class="li"><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`,
    };
  }
}
