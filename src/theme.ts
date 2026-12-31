/** Colours and timings for the whole site. */
export const colours = {
  ink: '#111114',
  paper: '#FBF8F1',
  red: '#E5262B',
  orange: '#F7672C',
  gold: '#FFD23F',
  wine: '#7A1430',
  teal: '#1F9AA0',
};
export type Colour = keyof typeof colours;

/** Seconds. */
export const time = {
  loadMax: 1.2,
  select: 0.2,
  dive: 0.17,
  slam: 0.15,
  slamGap: 0.055,
  back: 0.3,
  freeze: 0.08,
  expand: 0.26,
  reduced: 0.15,
  musicFade: 1.5,
};
export const ease = { out: 'expo.out', overshoot: 'back.out(1.7)', in: 'power3.in' };
export const music = { file: 'audio/theme.mp3', volume: 0.35, songMenu: 45, songPage: 25, menuHz: 20000, pageHz: 1700 };

export function applyTheme() {
  for (const [k, v] of Object.entries(colours)) document.documentElement.style.setProperty(`--${k}`, v);
}
