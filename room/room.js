// The room behind the deck list: one small canvas, scaled up by whole numbers so pixels stay sharp.
// Positions are art pixels: x to the right, y down the floor (bigger = nearer), z up from the floor.
import { BOWL } from './art.js';
import { paintRoom } from './backdrop.js';

const FALLBACK = { wall: '#a8dccb', floor: '#eec28d', trim: '#fff6e6', rug: '#d9546e', pattern: 'paws' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Room {
  constructor(canvas, { maxFps = 30, sleepFps = 8 } = {}) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    if (!this.g) throw new Error('no 2D canvas');
    this.back = document.createElement('canvas');
    this.maxFps = maxFps;
    this.sleepFps = sleepFps;
    this.calm = false; // true → draw at sleepFps
    this.affordances = new Set();
    this.tickers = new Set();
    this.resizers = new Set();
    this.painters = new Set(); // fn(push): push(depth, draw) for everything that stands in the room
    this.isClear = () => true; // set by main.js from Layout
    this.themes = {};
    this.themeId = 'cozy';
    this.dark = false;
    this.strip = 0;
    this.bowl = { x: 0, y: 0, busy: 0 }; // busy: how many cats show their own dish here
    this.resize();
  }

  // ---------------------------------------------------------------- places

  /** Saved coordinates (u −1…1 left→right, v 0…1 back→front) → art pixels. */
  toFloor(u, v) {
    const { x0, x1, y0, y1 } = this.floor;
    return { x: x0 + ((u + 1) / 2) * (x1 - x0), y: y0 + v * (y1 - y0) };
  }

  fromFloor({ x, y }, floor = this.floor) {
    const { x0, x1, y0, y1 } = floor;
    return { u: clamp(((x - x0) / (x1 - x0)) * 2 - 1, -1, 1), v: clamp((y - y0) / (y1 - y0), 0, 1) };
  }

  /** CSS pixels → art pixels. */
  fromScreen(x, y) {
    return { x: x / this.S, y: y / this.S };
  }

  /** Can something this tall stand here and be seen? */
  isFree(x, y, height = 24) {
    const { S } = this;
    return this.isClear(x * S, y * S) && this.isClear(x * S, (y - height) * S);
  }

  /** Register something a cat can use. Returns a function that removes it. */
  addAffordance(a) {
    this.affordances.add(a);
    return () => this.affordances.delete(a);
  }

  findAffordances(type) {
    return [...this.affordances].filter((a) => a.type === type);
  }

  // ----------------------------------------------------------------- looks

  registerThemes(themes) {
    Object.assign(this.themes, themes);
    this.applyTheme();
  }

  applyTheme(id = this.themeId, dark = this.dark) {
    const same = id === this.themeId && dark === this.dark && this.painted === this.themes[id];
    this.themeId = id;
    this.dark = dark;
    if (!same) this.#paintBack();
  }

  resize() {
    const w = innerWidth;
    const h = innerHeight;
    const S = (this.S = w < 760 || h < 560 ? 2 : w >= 1200 && h >= 780 ? 4 : 3);
    const W = (this.W = Math.ceil(w / S));
    const H = (this.H = Math.ceil(h / S));
    for (const c of [this.canvas, this.back]) {
      c.width = W;
      c.height = H;
    }
    this.canvas.style.width = `${W * S}px`;
    this.canvas.style.height = `${H * S}px`;
    // With space beside the deck list the room fills the window; otherwise it sits in the strip below.
    const floor = this.strip ? Math.round((this.strip / S) * 0.62) : clamp(Math.round(H * 0.32), 40, 96);
    this.horizon = Math.max(8, H - floor);
    const was = this.floor;
    this.floor = { x0: 14, x1: W - 14, y0: this.horizon + 5, y1: H - 4 };
    this.#placeBowl();
    this.#paintBack();
    for (const fn of this.resizers) fn(was ?? this.floor);
    this.render();
  }

  /** On the right, where a cat eating from its left side can be seen too. */
  #placeBowl() {
    let best = null;
    for (const v of [0.55, 0.35, 0.75, 0.15]) {
      for (let u = 0.86; u > -0.5; u -= 0.08) {
        const p = this.toFloor(u, v);
        const score = (this.isFree(p.x, p.y, 8) ? 2 : 0) + (this.isFree(p.x - 34, p.y, 26) ? 2 : 0) + (this.isFree(p.x + 10, p.y, 4) ? 1 : 0);
        if (!best || score > best.score) best = { ...p, score };
      }
    }
    this.bowl.x = Math.round(best.x);
    this.bowl.y = Math.round(best.y);
  }

  #paintBack() {
    const theme = this.themes[this.themeId] ?? this.themes.cozy;
    this.painted = theme;
    const { W, H, horizon } = this;
    const depth = H - horizon;
    const ry = clamp(Math.round(depth * 0.3), 5, 17);
    const colors = theme ? { ...theme[this.dark ? 'dark' : 'light'], pattern: theme.pattern } : FALLBACK;
    paintRoom(this.back.getContext('2d'), {
      W,
      H,
      horizon,
      theme: colors,
      night: this.dark,
      rug: { x: W >> 1, y: horizon + Math.round(depth * 0.56), rx: Math.round(Math.min(W * 0.3, 92)), ry },
      lights: !this.strip,
    });
  }

  shadow(x, y, w) {
    const { g } = this;
    g.fillStyle = this.dark ? 'rgba(16,8,32,.42)' : 'rgba(110,60,50,.28)';
    g.fillRect(Math.round(x - w), Math.round(y - 1), w * 2, 3);
    g.fillRect(Math.round(x - w + 2), Math.round(y - 2), Math.max(0, w * 2 - 4), 5);
  }

  render() {
    const { g } = this;
    g.drawImage(this.back, 0, 0);
    const list = [];
    const push = (depth, draw) => list.push([depth, draw]);
    if (!this.bowl.busy) {
      push(this.bowl.y, () => {
        this.shadow(this.bowl.x, this.bowl.y, 9);
        g.drawImage(BOWL, this.bowl.x - 11, this.bowl.y - 11);
      });
    }
    for (const fn of this.painters) fn(push, g);
    list.sort((a, b) => a[0] - b[0]);
    for (const [, draw] of list) draw(g);
  }

  /** No space beside the deck list: the cats live in the bottom `px` pixels. 0 = whole window. */
  setStrip(px) {
    if (px === this.strip) return;
    this.strip = px;
    this.resize();
  }

  // ------------------------------------------------------------------ loop

  /** fn(dt, t) before every drawn frame. Returns a function that removes it. */
  onTick(fn) {
    this.tickers.add(fn);
    return () => this.tickers.delete(fn);
  }

  onResize(fn) {
    this.resizers.add(fn);
    return () => this.resizers.delete(fn);
  }

  start() {
    if (this.raf) return;
    let last = performance.now();
    this.t ??= 0;
    const frame = (now) => {
      this.raf = requestAnimationFrame(frame);
      const elapsed = now - last;
      // The slack stops jitter from skipping every other frame.
      if (elapsed < 1000 / (this.calm ? this.sleepFps : this.maxFps) - 3) return;
      last = now;
      const dt = Math.min(elapsed / 1000, 0.15);
      this.t += dt;
      for (const fn of this.tickers) fn(dt, this.t);
      this.render();
      this.frames = (this.frames || 0) + 1;
    };
    this.raf = requestAnimationFrame(frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
}
