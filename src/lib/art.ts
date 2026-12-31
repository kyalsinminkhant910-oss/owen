import { esc } from './util';
import { photos } from '../content';

/** d = how far a layer moves with the mouse, in pixels. */
const layer = (file: string, d: number, cls = '') =>
  `<div class="ly" data-d="${d}"><img class="${cls}" src="art/${file}.svg" alt="" draggable="false" decoding="async"></div>`;

export const city = (cls = '') => `<div class="scene city ${cls}">
  ${layer('sky', 2)}${layer('clouds-far', 5, 'drift')}${layer('clouds-near', 8, 'drift slow')}
  ${layer('city-back', 10)}<div class="ly" data-d="13"><img src="art/city-front.svg" alt="" draggable="false"><img class="lights" src="art/city-lights-a.svg" alt=""><img class="lights b" src="art/city-lights-b.svg" alt=""></div>
  <div class="ly" data-d="16">${wires}</div></div>`;

const wires = `<svg class="wires" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g fill="none" stroke="#111114" stroke-linecap="round">
  <path d="M690 900V340" stroke-width="13"/><path d="M628 374h124M644 412h92" stroke-width="8"/><path d="M636 374v-14M690 374v-14M744 374v-14" stroke-width="7"/>
  <g class="sway" stroke-width="3.4"><path d="M-20 300Q335 420 690 360"/><path d="M690 360Q1075 400 1460 250"/></g>
  <g class="sway two" stroke-width="2.6"><path d="M-20 350Q335 443 690 376"/><path d="M690 376Q1075 418 1460 300"/></g></g></svg>`;

export const classroom = (cls = '') => `<div class="scene classroom ${cls}">
  ${layer('classroom-view', 4, 'view')}<div class="papers">${'<i></i>'.repeat(6)}</div>${layer('classroom-room', 11)}${layer('classroom-curtain', 13, 'curtain')}</div>`;
export const corridor = (cls = '') => `<div class="scene corridor ${cls}">${layer('corridor-base', 7)}${layer('corridor-light', 11, 'sign')}</div>`;
export const market = (cls = '') => `<div class="scene market ${cls}">${layer('market-back', 4)}${layer('market-stalls', 9)}${layer('market-lanterns', 15, 'lanterns')}</div>`;

export const photo = (key: keyof typeof photos, cls = '') =>
  `<img class="photo ${cls}" src="${photos[key].src}" alt="${esc(photos[key].alt)}" draggable="false" decoding="async">`;
