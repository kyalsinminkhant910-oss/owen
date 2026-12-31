import type { View } from '../lib/geom';
import type { Panel } from '../lib/panel';
import type { Colour } from '../theme';

export interface Screen {
  el: HTMLElement;
  panels: Panel[];
  /** Colour that fills the screen when the camera dives in. */
  colour: Colour;
  layout(v: View): void;
  /** Things you can reach with the arrow keys, in order. */
  items(): HTMLElement[];
  /** Which item gets the focus when the page opens. */
  first?(): HTMLElement | undefined;
  /** Extra moves after the panels have slammed in. */
  after?(tl: gsap.core.Timeline, at: number): void;
  /** Panels that can expand to a full page, by item id. */
  open?(id: string): { panel: Panel; colour: Colour; html: string; ready?: (root: HTMLElement) => void } | null;
}
