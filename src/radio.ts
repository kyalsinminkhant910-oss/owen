import { backgroundSong } from './content';
import { el } from './lib/util';

/**
 * Loops one part of a song in YouTube's own player. The player has to stay visible
 * (YouTube's rule), so it gets a strip of its own and the comic page shrinks to fit.
 */
interface Player {
  playVideo(): void; pauseVideo(): void; destroy(): void;
  seekTo(s: number, ahead: boolean): void; getCurrentTime(): number; setVolume(v: number): void;
}
interface YTApi { Player: new (node: HTMLElement, o: unknown) => Player }
declare global { interface Window { YT?: YTApi; onYouTubeIframeAPIReady?: () => void } }

/** Same size as the strip in comic.css. */
const STRIP = 216;
const root = document.documentElement;

/** Space left for the comic page. */
export function room() {
  const w = innerWidth, h = innerHeight;
  if (!root.classList.contains('radio')) return { w, h };
  return w > h ? { w: w - STRIP, h } : { w, h: h - STRIP };
}

let api: Promise<YTApi> | undefined;
const load = () => (api ??= new Promise<YTApi>((ok, no) => {
  window.onYouTubeIframeAPIReady = () => ok(window.YT!);
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = no;
  setTimeout(no, 8000);
  document.head.append(s);
}));

export class Radio {
  private node?: HTMLElement;
  private player?: Player;
  private ready = false;
  private playing = false;
  private volume = 0;
  private goal = 0;
  private timer = 0;

  constructor(private failed: () => void) {}

  private show(on: boolean) {
    if (root.classList.contains('radio') === on) return;
    root.classList.toggle('radio', on);
    dispatchEvent(new Event('resize'));
  }
  start() {
    if (this.node) return;
    const s = backgroundSong!;
    this.node = el(`<aside id="radio" aria-label="Now playing"><div class="tv"><div></div></div><p><b>Now playing</b><span></span></p></aside>`);
    this.node.querySelector('span')!.textContent = `${s.title} · ${s.artists}`;
    document.body.append(this.node);
    const late = setTimeout(() => this.fail(), 12000);
    load().then((YT) => {
      if (!this.node) return;
      const p = new YT.Player(this.node.querySelector<HTMLElement>('.tv div')!, {
        host: 'https://www.youtube-nocookie.com', width: 200, height: 200, videoId: s.youtube,
        playerVars: { start: Math.floor(s.from), playsinline: 1, rel: 0, disablekb: 1 },
        events: {
          onReady: () => {
            clearTimeout(late);
            if (!this.node) return;
            this.player = p;
            this.ready = true;
            p.setVolume(0);
            p.seekTo(s.from, true);
            this.apply();
          },
          onStateChange: (e: { data: number }) => { if (e.data === 0 && this.playing) { p.seekTo(s.from, true); p.playVideo(); } },
          onError: () => { clearTimeout(late); this.fail(); },
        },
      });
    }).catch(() => { clearTimeout(late); this.fail(); });
  }
  /** Blocked, offline or not allowed on other sites: the kit's own track plays instead. */
  private fail() {
    if (!this.node) return;
    clearInterval(this.timer);
    try { this.player?.destroy(); } catch { /* already gone */ }
    this.node.remove();
    this.node = this.player = undefined;
    this.ready = false;
    this.show(false);
    this.failed();
  }
  /** `on` shows the strip, `play` runs the song, `volume` is 0 to 100. */
  set(on: boolean, play: boolean, volume: number) {
    if (!this.node) return;
    this.show(on);
    this.goal = volume;
    if (this.playing === play) return;
    this.playing = play;
    this.apply();
  }
  private apply() {
    if (!this.ready) return;
    clearInterval(this.timer);
    if (!this.playing) { this.player!.pauseVideo(); this.volume = 0; return; }
    this.player!.setVolume(0);
    this.player!.playVideo();
    this.timer = window.setInterval(() => {
      if (this.volume !== this.goal) {
        this.volume += Math.sign(this.goal - this.volume) * Math.min(3, Math.abs(this.goal - this.volume));
        this.player!.setVolume(this.volume);
      }
      const t = this.player!.getCurrentTime();
      if (t >= backgroundSong!.to || t < backgroundSong!.from - 1) this.player!.seekTo(backgroundSong!.from, true);
    }, 100);
  }
}
