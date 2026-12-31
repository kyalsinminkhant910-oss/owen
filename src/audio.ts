import { backgroundSong } from './content';
import { Radio } from './radio';
import { music } from './theme';
import { time } from './theme';

/**
 * Music and paper sounds. Nothing is created or downloaded until the visitor
 * chooses ENTER WITH MUSIC (or switches the music on later).
 */
const KEY = 'paper-crane-sound';
type Listener = (on: boolean) => void;

class Sound {
  on = false;
  private ctx?: AudioContext;
  private gain?: GainNode;
  private filter?: BiquadFilterNode;
  private loading?: Promise<void>;
  private ducked = false;
  private soft = false;
  private radio = backgroundSong ? new Radio(() => { this.radio = null; if (this.on) { this.file(); this.level(time.musicFade); } }) : null;
  private noise?: AudioBuffer;
  private listeners: Listener[] = [];

  /** What the visitor picked last time (used to highlight a button). */
  get remembered() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }
  onChange(fn: Listener) { this.listeners.push(fn); fn(this.on); }

  /** Must be called from a click or key press. */
  set(on: boolean) {
    this.on = on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
    if (on) this.start();
    this.level(on ? time.musicFade : 0.25);
    this.listeners.forEach((f) => f(on));
  }
  toggle() { this.set(!this.on); }

  private start() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.filter = new BiquadFilterNode(this.ctx, { type: 'lowpass', frequency: this.soft ? music.pageHz : music.menuHz, Q: 0.3 });
      this.gain = new GainNode(this.ctx, { gain: 0 });
      this.filter.connect(this.gain).connect(this.ctx.destination);
      document.addEventListener('visibilitychange', () => {
        this.tune();
        if (document.hidden) void this.ctx!.suspend();
        else if (this.on) void this.ctx!.resume();
      });
    }
    void this.ctx.resume();
    if (this.radio) this.radio.start();
    else this.file();
  }
  private tune() { this.radio?.set(this.on, this.on && !this.ducked && !document.hidden, this.soft ? music.songPage : music.songMenu); }
  private file() {
    this.loading ??= fetch(music.file)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
      .then((b) => this.ctx!.decodeAudioData(b))
      .then((buffer) => {
        const src = new AudioBufferSourceNode(this.ctx!, { buffer, loop: true });
        src.connect(this.filter!);
        src.start();
        this.level(time.musicFade);
      })
      .catch(() => { this.loading = undefined; /* offline: the site simply stays quiet */ });
  }
  private level(fade: number) {
    this.tune();
    if (!this.ctx || !this.gain) return;
    const target = !this.on ? 0 : this.ducked ? 0 : music.volume;
    const now = this.ctx.currentTime, g = this.gain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(target, now + fade);
  }
  /** Quiet while a video or the favourite song plays. */
  duck(on: boolean) { this.ducked = on; this.level(0.6); }
  /** Full on the menu, softer on the other pages. */
  mood(menu: boolean) {
    this.soft = !menu;
    this.tune();
    if (this.ctx && this.filter) this.filter.frequency.setTargetAtTime(menu ? music.menuHz : music.pageHz, this.ctx.currentTime, 0.25);
  }

  /* ---- paper sounds ---- */
  private hiss(o: { type?: BiquadFilterType; from: number; to: number; len: number; vol: number; q?: number }) {
    const c = this.ctx;
    if (!this.on || !c || c.state !== 'running') return;
    if (!this.noise) {
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = c.currentTime;
    const s = new AudioBufferSourceNode(c, { buffer: this.noise });
    const f = new BiquadFilterNode(c, { type: o.type ?? 'bandpass', frequency: o.from, Q: o.q ?? 1 });
    const g = new GainNode(c, { gain: 0 });
    f.frequency.setValueAtTime(o.from, t);
    f.frequency.exponentialRampToValueAtTime(o.to, t + o.len);
    g.gain.linearRampToValueAtTime(o.vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + o.len);
    s.connect(f).connect(g).connect(c.destination);
    s.start(t, Math.random() * 0.5, o.len + 0.02);
  }
  snap() { this.hiss({ from: 3800, to: 1500, len: 0.06, vol: 0.2, q: 0.8 }); }
  wing() { this.hiss({ from: 350, to: 1300, len: 0.24, vol: 0.16, q: 1.4 }); }
  brush() { this.hiss({ from: 2200, to: 5200, len: 0.17, vol: 0.08, q: 0.7 }); }
  thud() {
    const c = this.ctx;
    if (!this.on || !c || c.state !== 'running') return;
    const t = c.currentTime;
    const o = new OscillatorNode(c, { type: 'sine', frequency: 120 });
    const g = new GainNode(c, { gain: 0.5 });
    o.frequency.exponentialRampToValueAtTime(38, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.4);
    this.hiss({ type: 'lowpass', from: 900, to: 160, len: 0.14, vol: 0.25 });
  }
}
export const sound = new Sound();
