import gsap from 'gsap';
import { sound } from './audio';
import { photos } from './content';
import { craneLine, crane } from './lib/crane';
import { clip, type Poly, type View } from './lib/geom';
import { $, $$, el, reduced } from './lib/util';
import { ease, time } from './theme';
import { adopt } from './transition';

const ASSETS = [photos.menu.src, ...['sky', 'clouds-near', 'clouds-far', 'city-back', 'city-front', 'classroom-view', 'classroom-room', 'classroom-curtain', 'corridor-base', 'market-back', 'market-stalls', 'market-lanterns'].map((f) => `art/${f}.svg`)];

/** Black screen: one white line folds into a crane while files load, then two buttons. */
export async function loading(host: HTMLElement): Promise<void> {
  const node = el(`<div class="entry"><svg viewBox="-130 -140 290 200" aria-hidden="true">${craneLine}</svg><p class="pc-load" role="status"><span>0</span>%</p>
    <div class="choice" hidden><button type="button" class="btn gold" data-m="1">Enter with music</button><button type="button" class="btn" data-m="0">Enter quiet</button><a href="#quick">Or open the quick view</a></div></div>`);
  host.append(node);
  const line = $<SVGPathElement>(node, 'path'), num = $(node, '.pc-load span');
  let done = 0;
  const o = { p: 0 };
  const draw = () => { line.style.strokeDashoffset = String(1 - o.p); num.textContent = String(Math.round(o.p * 100)); };
  const move = (p: number, d = 0.35) => gsap.to(o, { p, duration: reduced() ? 0 : d, ease: 'power2.out', overwrite: true, onUpdate: draw, onComplete: draw });
  draw();
  const all = [
    ...ASSETS.map((src) => new Promise<void>((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = src; })),
    ...['800 italic 40px "Barlow Condensed"', '400 16px Barlow'].map((f) => document.fonts.load(f).then(() => {}, () => {})),
    document.fonts.load('900 40px "Noto Sans Myanmar"', 'ဒ').then(() => {}, () => {}),
  ].map((p) => p.then(() => { done++; move(done / all.length); }));
  await Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, time.loadMax * 1000))]);
  await move(1, 0.22);
  o.p = 1;
  draw();
  const choice = $(node, '.choice');
  choice.hidden = false;
  $(node, '.pc-load').hidden = true;
  if (!reduced()) gsap.from(choice.children, { x: -30, opacity: 0, duration: 0.25, stagger: 0.06, ease: ease.out });
  const btns = $$<HTMLButtonElement>(choice, 'button');
  (sound.remembered === 'off' ? btns[1] : btns[0]).focus({ preventScroll: true });
  const keys = (e: KeyboardEvent) => {
    if (!/^Arrow|^[wasd]$/i.test(e.key)) return;
    e.preventDefault();
    btns[btns.indexOf(document.activeElement as HTMLButtonElement) === 0 ? 1 : 0].focus();
  };
  node.addEventListener('keydown', keys);
  await new Promise<void>((ok) => btns.forEach((b) => b.addEventListener('click', () => { sound.set(b.dataset.m === '1'); ok(); }, { once: true })));
  node.remove();
}

/** Three quick manga panels, then the comic page builds itself. */
export function opening(host: HTMLElement, menuEl: HTMLElement, v: View) {
  if (reduced()) { gsap.fromTo(menuEl, { opacity: 0 }, { opacity: 1, duration: time.reduced, clearProps: 'opacity' }); return; }
  const cuts: Poly[] = v.portrait
    ? [[[0, 0], [v.w, 0], [v.w, v.h * 0.3], [0, v.h * 0.36]], [[0, v.h * 0.37], [v.w, v.h * 0.31], [v.w, v.h * 0.64], [0, v.h * 0.7]], [[0, v.h * 0.71], [v.w, v.h * 0.65], [v.w, v.h], [0, v.h]]]
    : [[[0, 0], [v.w * 0.52, 0], [v.w * 0.4, v.h], [0, v.h]], [[v.w * 0.53, 0], [v.w, 0], [v.w, v.h * 0.46], [v.w * 0.47, v.h * 0.52]], [[v.w * 0.467, v.h * 0.54], [v.w, v.h * 0.48], [v.w, v.h], [v.w * 0.41, v.h]]];
  const node = el(`<div class="opening" aria-hidden="true">
    <div class="cut a"><div class="crop"><img src="${photos.menu.src}" alt=""></div></div><div class="cut b"><div class="crop"><img src="${photos.menu.src}" alt=""></div></div><div class="cut c">${crane()}</div></div>`);
  host.append(node);
  const cut = $$(node, '.cut');
  // Crop the photo around a point: my glasses, then my raised finger.
  const crop = (i: number, px: number, py: number, width: number) => {
    const xs = cuts[i].map((p) => p[0]), ys = cuts[i].map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const s = Math.max(w, h * 0.8) / width, img = $(cut[i], 'img');
    img.style.width = `${1000 * s}px`;
    img.style.transform = `translate(${Math.min(...xs) + w / 2 - px * s}px,${Math.min(...ys) + h / 2 - py * s}px)`;
  };
  cuts.forEach((p, i) => (cut[i].style.clipPath = clip(p)));
  crop(0, 520, 610, 640);
  crop(1, 200, 905, 560);
  const c = $(cut[2], '.crane'), b = cuts[2];
  c.style.width = `${v.w * (v.portrait ? 1.3 : 0.72)}px`;
  c.style.left = `${b[3][0] - v.w * 0.02}px`; c.style.top = `${b[0][1] - v.h * 0.12}px`;

  const me = $(menuEl, '.panel.me'), rows = $$(menuEl, '.panel.row');
  const layers = $$(me, '.scene .ly'), hidden = [...$$(me, '.bubble, .cap'), $(me, '.orbit.front'), $(me, '.flock')];
  const tl = gsap.timeline();
  const from = [[-0.6, 0], [0.5, -0.5], [0.5, 0.6]];
  cut.forEach((n, i) => {
    tl.fromTo(n, { x: from[i][0] * v.w, y: from[i][1] * v.h }, { x: 0, y: 0, duration: 0.15, ease: ease.out }, i * 0.18);
    tl.call(() => sound.snap(), [], i * 0.18);
  });
  const t = 0.36 + 0.15 + 0.1;
  cut.forEach((n, i) => tl.to(n, { x: from[i][0] * v.w * 1.8, y: from[i][1] * v.h * 1.8, duration: 0.24, ease: ease.in }, t));
  tl.set(node, { backgroundColor: 'transparent' }, t);
  tl.fromTo(layers, { y: (i: number) => 60 + i * 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.035, ease: ease.out, clearProps: 'opacity,transform' }, t + 0.06);
  tl.fromTo($(me, '.sticker'), { yPercent: 105 }, { yPercent: 0, duration: 0.36, ease: 'back.out(1.25)', clearProps: 'transform' }, t + 0.2);
  tl.fromTo($(me, '.corner'), { opacity: 0 }, { opacity: 1, duration: 0.05, clearProps: 'opacity' }, t + 0.32);
  tl.fromTo($(me, '.burst'), { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: ease.out, clearProps: 'transform,opacity' }, t + 0.36);
  tl.fromTo($(me, '.sfx'), { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.14, ease: ease.out, clearProps: 'transform,opacity' }, t + 0.44);
  tl.call(() => { sound.thud(); node.style.zIndex = '40'; }, [], t + 0.46);
  tl.fromTo(menuEl, { y: 7 }, { y: 0, duration: 0.16, ease: 'elastic.out(1,.3)', clearProps: 'transform' }, t + 0.47);
  // The giant crane sweeps past the camera and the menu panels follow it in.
  const big = el(`<div class="giant">${crane()}</div>`);
  node.append(big);
  // It crosses the menu side only, never my face.
  tl.set(big, { visibility: 'visible' }, t + 0.42);
  tl.fromTo(big, v.portrait ? { x: -v.w * 0.8, y: v.h * 0.72 } : { x: v.w * 0.5, y: v.h * 1.02 }, { x: v.w * 1.1, y: v.portrait ? v.h * 0.47 : -v.h * 0.35, duration: 0.5, ease: 'none' }, t + 0.42);
  tl.call(() => sound.wing(), [], t + 0.44);
  tl.fromTo(rows, { x: v.w * 0.7, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24, stagger: 0.07, ease: ease.out, clearProps: 'transform,opacity' }, t + 0.56);
  tl.fromTo(hidden, { opacity: 0 }, { opacity: 1, duration: 0.12, clearProps: 'opacity' }, t + 0.8);
  tl.call(() => node.remove());
  adopt(tl);
  if (import.meta.env.DEV) Object.assign(window, { opening: tl }); // lets you scrub the opening from the dev console
  return tl;
}
