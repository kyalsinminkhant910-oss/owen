import { skills, work } from './content';

export type ScreenId = 'menu' | 'work' | 'skills' | 'about' | 'contact';
export interface Route { screen: ScreenId | 'quick'; item?: string }

const items: Partial<Record<ScreenId, string[]>> = {
  work: work.map((w) => w.id),
  skills: skills.map((s) => s.id),
  about: ['timeline'],
};
export function parse(hash = location.hash): Route {
  const [a, b] = hash.replace(/^#\/?/, '').split('/');
  if (a === 'quick') return { screen: 'quick' };
  if (a === 'work' || a === 'skills' || a === 'about' || a === 'contact')
    return { screen: a, item: b && items[a]?.includes(b) ? b : undefined };
  return { screen: 'menu' };
}
export const address = (r: Route) => `#${r.screen}${r.item ? `/${r.item}` : ''}`;
const same = (a: Route, b: Route) => address(a) === address(b);

let listener: (r: Route) => void = () => {};
let shown: Route = parse();
/** Set while the browser is stepping back, with the newest thing the visitor asked for since. */
let stepping = false;
let queued: Route | null = null;

function emit() {
  shown = parse();
  listener(shown);
}
export function listen(fn: (r: Route) => void) {
  listener = fn;
  addEventListener('popstate', () => {
    stepping = false;
    emit();
    if (queued) { const q = queued; queued = null; open(q); }
  });
}
export function open(r: Route) {
  if (stepping) { queued = r; return; }
  if (same(r, shown)) return;
  history.pushState({ from: address(shown) }, '', address(r));
  emit();
}
export const parent = (r: Route): Route => (r.item ? { screen: r.screen } : { screen: 'menu' });
/** Esc: one level up. Uses real browser history when it can, so Back never loops. */
export function up() {
  if (stepping) return;
  const p = parent(shown);
  if (same(p, shown)) return;
  if (history.state?.from === address(p)) { stepping = true; history.back(); }
  else { history.replaceState(null, '', address(p)); emit(); }
}
export const current = () => shown;
