// Pixel pictures of everything that stands in the room. Each factory answers
//   { back, front?, frames?, use?, seat?, flat?, half, play?, glow? }
// All canvases of one piece have the same size; the middle of the bottom row is where it touches
// the floor. `front` is drawn over a cat that sits in it. `seat` is [right, up] from that point.
// use: 'sleep' | 'perch' | 'look' | 'play'. play: 'roll' | 'dart' | 'swing' | 'scratch' | 'sit'.
import { hex, ramp, splitTone } from '../engine/core/pixels.js';

const O = 0x4a2a35;

export class Layer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.c = new Int32Array(w * h).fill(-1);
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.c[y * this.w + x];
  }
  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c;
    return this;
  }
  /** Only where something is drawn already. */
  tint(x, y, c) {
    if (this.get(Math.round(x), Math.round(y)) >= 0) this.set(x, y, c);
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2)));
      this.rect(cx - w, cy + y, w * 2 + 1, 1, c);
    }
    return this;
  }
  stamp(rows, x, y, map) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => map[ch] !== undefined && this.set(x + i, y + j, map[ch])));
    return this;
  }
  outline(o = O) {
    const add = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y) < 0 && (this.get(x - 1, y) >= 0 || this.get(x + 1, y) >= 0 || this.get(x, y - 1) >= 0 || this.get(x, y + 1) >= 0)) add.push(y * this.w + x);
      }
    }
    for (const i of add) this.c[i] = o;
    return this;
  }
  /** Keep only the pixels for which test(x, y) is true. */
  keep(test) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!test(x, y)) this.c[y * this.w + x] = -1;
    return this;
  }
  copy() {
    const l = new Layer(this.w, this.h);
    l.c.set(this.c);
    return l;
  }
  canvas() {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const g = c.getContext('2d');
    const im = g.createImageData(this.w, this.h);
    this.c.forEach((v, i) => v >= 0 && im.data.set([v >> 16, (v >> 8) & 255, v & 255, 255], i * 4));
    g.putImageData(im, 0, 0);
    return c;
  }
}

/** Base colour with its darker and lighter tones. */
const tones = (c) => {
  const b = hex(c);
  const r = ramp(b);
  return { b, d: r['-'], dd: r['--'], l: r['+'], ll: r['++'], o: r['!'] };
};
const one = (l, extra) => ({ back: l.canvas(), half: Math.round(l.w * 0.4), ...extra });

/** A round bed: a rim you see over the cat's back, and a rim in front of it. */
function nest(rim, inside, deco, wicker) {
  const W = 50;
  const H = 23;
  const make = () => {
    const l = new Layer(W, H).disc(25, 12, 23, 9, rim.b);
    if (wicker) {
      for (let y = 3; y < H; y++) for (let x = 0; x < W; x++) if ((x + (y >> 1) * 3) % 6 < 1 || y % 4 === 3) l.tint(x, y, (x + y) % 2 ? rim.d : rim.dd);
    } else for (let x = 0; x < W; x++) for (let y = 17; y < H; y++) l.tint(x, y, rim.d);
    return l;
  };
  const back = make().outline(rim.o);
  back.disc(25, 10, 16, 5, inside.d).disc(25, 11, 15, 4, inside.b);
  const hole = new Layer(W, H).disc(25, 10, 16, 5, 1);
  const front = make().outline(rim.o).keep((x, y) => y > 11 && hole.get(x, y) < 0);
  deco?.(front);
  return { back: back.canvas(), front: front.canvas(), half: 22, use: 'sleep', seat: [0, 6] };
}

function pot(l, x, y, w, h, c) {
  l.rect(x - 2, y, w + 4, 3, c.l).rect(x, y + 3, w, h, c.b).rect(x + w - 4, y + 3, 4, h, c.d);
}

const BOOKS = [0xe8485f, 0x4f86d9, 0xf3c14b, 0x4fae8b, 0x8d6fd1, 0xfff0d8, 0xf08a4b];

function ball(c, mark, frames = 2) {
  return Array.from({ length: frames }, (_, f) => {
    const l = new Layer(13, 13).disc(6, 6, 4, 4, c.b);
    l.disc(5, 4, 1, 1, c.ll);
    mark(l, f);
    return l.outline(c.o).canvas();
  });
}

export const ART = {
  // ---------- toys ----------
  yarn(n, [a = '#43b592'] = []) {
    const c = tones(a);
    // Two bundles of thread, wound around opposite corners.
    const wound = (turn) => {
      const l = new Layer(20, 17).disc(8, 8, 6, 6, c.b);
      for (let y = 1; y < 16; y++) {
        for (let x = 1; x < 16; x++) {
          const [i, j] = turn ? [y, 16 - x] : [x, y];
          const first = i + j < 17;
          const d = Math.round(first ? Math.hypot(i - 1, j - 1) : Math.hypot(i - 17, j - 11)) % 3;
          l.tint(x, y, d === 0 ? c.d : d === 1 ? c.b : first ? c.ll : c.l);
        }
      }
      l.outline(c.o);
      for (const [x, y] of [[14, 14], [15, 14], [16, 15], [17, 15], [18, 14]]) l.set(x, y, c.d);
      return l.canvas();
    };
    const frames = [wound(0), wound(1)];
    return { back: frames[0], frames, half: 6, use: 'play', play: 'roll', bounce: 0.45 };
  },
  ball() {
    const c = tones('#f3c14b');
    const frames = ball(c, (l, f) => {
      if (f) l.rect(6, 2, 1, 9, c.dd).set(4, 8, c.o).set(8, 8, c.o);
      else l.rect(2, 6, 9, 1, c.dd).rect(5, 8, 3, 2, c.o);
    });
    return { back: frames[0], frames, half: 5, use: 'play', play: 'roll', bounce: 0.7 };
  },
  mouse() {
    const l = new Layer(22, 12);
    l.disc(12, 7, 6, 3, 0xa9adc0).rect(8, 9, 9, 1, 0x82869c);
    l.disc(9, 3, 1, 1, 0xf59ab0).disc(13, 3, 1, 1, 0xf59ab0);
    l.rect(1, 8, 5, 1, 0xf59ab0).set(1, 7, 0xf59ab0);
    l.outline(0x3c3b52).set(16, 6, 0x24222f).set(18, 8, 0xf0708a);
    return one(l, { half: 8, use: 'play', play: 'roll', bounce: 0.2 });
  },
  feather() {
    const frames = [-2, -1, 0, 1, 2, 1, 0, -1].map((s) => {
      const l = new Layer(38, 54);
      l.disc(8, 51, 6, 1, 0xa8653f).rect(7, 8, 2, 43, 0xd9a878);
      l.rect(8, 6, 10, 2, 0xd9a878);
      l.outline(O);
      for (let i = 0; i < 16; i++) l.set(18 + (s * i * i) / 90, 8 + i, 0xfff0d8);
      const x = 18 + s * 3;
      const f = new Layer(38, 54);
      for (let i = 0; i < 13; i++) {
        const w = i < 2 ? 1 : i > 10 ? 1 : 3;
        f.rect(x - w + (s * i) / 6, 24 + i, w * 2 + 1, 1, i % 4 === 3 ? 0x3f9fc9 : i > 8 ? 0xffd84a : 0x5fc6e8);
        f.set(x + (s * i) / 6, 24 + i, 0xffffff);
      }
      f.outline(0x1f4a66);
      f.c.forEach((v, i) => v >= 0 && (l.c[i] = v));
      return l.canvas();
    });
    return { back: frames[2], frames, half: 8, use: 'play', play: 'swing', reach: 16 };
  },
  box() {
    const c = tones('#d9a468');
    const back = new Layer(46, 30);
    back.rect(4, 9, 38, 19, c.dd).rect(1, 6, 9, 4, c.l).rect(36, 6, 9, 4, c.l).rect(6, 7, 34, 3, c.d);
    back.outline(O);
    const front = new Layer(46, 30).rect(4, 15, 38, 13, c.b).rect(4, 15, 38, 1, c.ll).rect(4, 26, 38, 2, c.d);
    front.rect(20, 15, 6, 13, c.l).outline(O);
    front.stamp(['a.a.', '....', '.aa.', 'aaaa', '.aa.'], 32, 18, { a: c.dd });
    return { back: back.canvas(), front: front.canvas(), half: 20, use: 'play', play: 'sit', seat: [0, 6] };
  },
  tunnel() {
    const back = new Layer(72, 34).disc(56, 18, 11, 14, 0x3b3556).outline(0x25203c);
    const front = new Layer(72, 34);
    for (let x = 6; x < 56; x++) {
      const k = Math.round(14 * Math.sqrt(1 - ((x - 56) / 70) ** 2) - ((x >> 2) % 2 ? 1 : 0));
      const c = [0x4fb4d9, 0xffd84a][((x - 6) / 10 | 0) % 2];
      const t = tones(c);
      front.rect(x, 18 - k, 1, k * 2 + 1, x % 10 === 5 ? t.d : t.b).rect(x, 18 - k, 1, 3, t.l).rect(x, 28, 1, k - 9, t.d);
    }
    // the near rim of the opening stays open so the cat can look out
    const hole = new Layer(72, 34).disc(56, 18, 10, 13, 1);
    front.outline(0x25203c).keep((x, y) => y < 33 && hole.get(x, y) < 0);
    return { back: back.canvas(), front: front.canvas(), half: 32, use: 'play', play: 'sit', seat: [15, 2] };
  },
  laser() {
    const frames = [0, 1].map((f) => {
      const l = new Layer(9, 7).disc(4, 3, 3 + (f ? 0 : 1), 2, 0xff9aa8).disc(4, 3, 2, 1, 0xff2f4f);
      return l.set(4, 3, 0xffffff).canvas();
    });
    return { back: frames[0], frames, half: 0, use: 'play', play: 'dart', small: true };
  },

  // ---------- beds ----------
  cushion(n, [a = '#f7a8c0', b = '#e98aa8'] = []) {
    const c = tones(a);
    const l = new Layer(44, 18).disc(21, 9, 19, 7, c.b).rect(2, 6, 4, 8, c.b).rect(37, 6, 4, 8, c.b);
    for (let x = 0; x < 44; x++) for (let y = 12; y < 18; y++) l.tint(x, y, hex(b));
    l.disc(21, 6, 14, 3, c.l).rect(20, 6, 3, 1, hex(b)).rect(1, 5, 2, 2, c.ll).rect(40, 5, 2, 2, c.ll);
    return one(l.outline(c.o), { half: 20, use: 'sleep', seat: [0, 7] });
  },
  basket: (n, [a = '#c8955a', b = '#fff3e3'] = []) => nest(tones(a), tones(b), null, true),
  donut_bed: (n, [a = '#b9a3dc', b = '#f1e9fb'] = []) => nest(tones(a), tones(b), (l) => {
    for (const [x, y, c] of [[7, 14, 0xffd84a], [13, 18, 0xff8fb0], [23, 18, 0x8fe0c0], [32, 19, 0xffd84a], [40, 15, 0xff8fb0]]) l.rect(x, y, 2, 1, c);
  }),

  // ---------- furniture ----------
  cactus() {
    const l = new Layer(26, 34);
    const g = tones('#4fae6b');
    l.rect(9, 5, 8, 20, g.b).rect(10, 4, 6, 1, g.b).rect(4, 11, 3, 7, g.b).rect(4, 17, 6, 3, g.b).rect(19, 8, 3, 7, g.b).rect(16, 13, 6, 3, g.b);
    l.rect(14, 5, 3, 20, g.d).rect(10, 6, 1, 18, g.l);
    for (const [x, y] of [[12, 8], [15, 11], [12, 15], [15, 19], [5, 13], [20, 10]]) l.set(x, y, 0xffffff);
    pot(l, 7, 23, 12, 7, tones('#e0714f'));
    l.disc(12, 3, 2, 1, 0xff7fa8).set(12, 3, 0xffd84a);
    return one(l.outline());
  },
  snake_plant() {
    const l = new Layer(30, 46);
    const g = tones('#3f9a63');
    for (const [x, h, k] of [[6, 24, -3], [10, 31, -1], [14, 37, 0], [18, 33, 1], [22, 25, 3]]) {
      for (let i = 0; i < h; i++) {
        const t = i / h;
        const at = Math.round(x + k * t * t * 2);
        l.rect(at, 33 - i, t < 0.85 ? 4 : 2, 1, g.b).set(at, 33 - i, g.ll);
        if (i % 5 === 2) l.set(at + 2, 33 - i, g.ll);
      }
    }
    pot(l, 7, 33, 16, 9, tones('#f28f6b'));
    return one(l.outline());
  },
  books() {
    const l = new Layer(32, 28);
    [[4, 24, 0x4f86d9], [2, 26, 0xe8485f], [6, 21, 0x4fae8b], [3, 24, 0xf3c14b], [7, 18, 0x8d6fd1]].forEach(([x, w, c], i) => {
      const y = 22 - i * 5;
      const t = tones(c);
      l.rect(x, y, w, 5, t.b).rect(x, y + 4, w, 1, t.d).rect(x + w - 3, y + 1, 3, 3, 0xfff6e0).rect(x + 4, y + 1, 1, 3, t.ll);
    });
    return one(l.outline());
  },
  post() {
    const l = new Layer(30, 46);
    l.disc(14, 41, 12, 2, 0xb79df0).rect(3, 42, 24, 2, 0x8f76cc);
    for (let y = 9; y < 41; y++) l.rect(11, y, 8, 1, y % 3 ? 0xe3b98a : 0xb98556).rect(17, y, 2, 1, 0xb98556);
    l.disc(14, 7, 9, 3, 0xb79df0).disc(14, 5, 7, 1, 0xd5c4f7);
    return one(l.outline(), { half: 13, use: 'play', play: 'scratch', reach: 17 });
  },
  rug_daisy(n, [a = '#fff8ec', b = '#f7cf5c'] = []) {
    const c = tones(a);
    const l = new Layer(84, 26);
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * Math.PI * 2;
      l.disc(42 + Math.round(Math.cos(t) * 28), 13 + Math.round(Math.sin(t) * 8), 12, 3, c.b);
    }
    l.disc(42, 13, 26, 7, c.b);
    for (let i = 0; i < 10; i++) {
      const t = ((i + 0.5) / 10) * Math.PI * 2;
      for (let k = 14; k < 36; k++) l.tint(42 + Math.cos(t) * k, 13 + Math.sin(t) * k * 0.3, c.d);
    }
    l.disc(42, 13, 12, 4, tones(b).d).disc(42, 12, 12, 4, hex(b)).disc(39, 11, 5, 1, tones(b).l);
    return one(l.outline(c.dd), { flat: true, half: 0 });
  },
  rug_stripe(n, [a = '#7fb0c9', b = '#fff3e3', d = '#e8873a'] = []) {
    const cols = [a, b, d, b].map(hex);
    const l = new Layer(108, 18);
    for (let y = 1; y < 16; y++) {
      const s = Math.round((16 - y) * 0.5);
      l.rect(4 + s, y, 100 - s * 2, 1, 0);
      for (let x = 4 + s; x < 104 - s; x++) l.set(x, y, cols[Math.floor((((x - 54) / (50 - s) + 1) * 50) / 7) % 4]);
      if (y % 2) l.set(2 + s, y, 0xfff3e3).set(3 + s, y, 0xfff3e3).set(104 - s, y, 0xfff3e3).set(105 - s, y, 0xfff3e3);
    }
    for (let x = 0; x < 108; x++) l.tint(x, 15, tones(a).dd);
    return one(l, { flat: true, half: 0 });
  },
  lamp(n, [a = '#f7d58a', b = '#8a5a3c'] = []) {
    const l = new Layer(26, 74);
    const c = tones(a);
    l.rect(12, 20, 2, 50, tones(b).l).rect(6, 70, 14, 2, hex(b));
    for (let j = 0; j < 17; j++) {
      const w = 10 + Math.round(j * 0.7);
      l.rect(13 - (w >> 1), 3 + j, w, 1, n ? (j % 6 ? 0xffe08a : 0xffc65c) : j % 6 ? c.ll : c.b);
    }
    return one(l.outline(), { half: 8, glow: n ? 61 : 0 });
  },
  shelf() {
    const l = new Layer(50, 34);
    const w = tones('#c98557');
    l.rect(1, 23, 48, 4, w.b).rect(1, 23, 48, 1, w.l).rect(7, 27, 3, 4, w.dd).rect(40, 27, 3, 4, w.dd);
    let x = 4;
    for (let i = 0; x < 27; i++) {
      const bw = 3 + ((i * 7) % 3);
      const h = 13 + ((i * 5) % 5);
      l.rect(x, 23 - h, bw, h, BOOKS[i % 7]).rect(x, 25 - h, bw, 1, 0xfff6e0);
      x += bw;
    }
    l.rect(34, 17, 9, 6, 0xf28f6b).rect(40, 17, 3, 6, 0xc45a40);
    const g = [0x3f9a63, 0x67bd76];
    l.disc(38, 13, 6, 4, g[0]).disc(36, 11, 2, 1, g[1]);
    for (const [a, h] of [[32, 13], [45, 17], [43, 9]]) for (let i = 0; i < h; i++) l.set(a + (i % 4 < 2 ? 0 : 1), 14 + i, g[i % 3 ? 0 : 1]);
    return one(l.outline(), { half: 0 });
  },
  monstera() {
    const l = new Layer(54, 60);
    const g = tones('#37a06a');
    const leaf = (cx, cy, r, from) => {
      for (let i = 0; i <= 12; i++) l.set(27 + ((cx - 27) * i) / 12, 44 + ((cy - 44) * i) / 12, g.dd);
      const f = new Layer(54, 60).disc(cx, cy, r, Math.round(r * 0.8), g.b);
      for (let i = -r; i <= r; i++) f.tint(cx + i, cy + Math.round(i * 0.25 * from), g.ll);
      for (const s of [-1, 1]) for (const k of [-0.45, 0.15, 0.7]) f.rect(cx + Math.round(r * k), cy + (s < 0 ? -r : Math.round(r * 0.4)), 2, Math.round(r * 0.6), -1);
      f.outline(g.o);
      f.c.forEach((v, i) => v >= 0 && (l.c[i] = v));
    };
    leaf(12, 25, 9, 1);
    leaf(42, 22, 10, -1);
    leaf(27, 12, 10, 1);
    leaf(16, 40, 7, -1);
    leaf(40, 39, 7, 1);
    const p = new Layer(54, 60);
    pot(p, 18, 44, 18, 11, tones('#fff0d8'));
    p.rect(18, 50, 18, 2, 0x5fb0c9).outline();
    p.c.forEach((v, i) => v >= 0 && (l.c[i] = v));
    return one(l, { half: 13 });
  },
  window(n) {
    const l = new Layer(56, 50);
    const p = n
      ? { sky: [0x151640, 0x1f2258, 0x2d3273], hill: 0x2a4a5e, hill2: 0x203a50, orb: 0xfff3c4, frame: 0xc9b8e6, frameD: 0x8f7fbc, curtain: 0xa8456b, curtainD: 0x86325a }
      : { sky: [0x7fd0f5, 0xa5e2fa, 0xd3f3fb], hill: 0x7cc46a, hill2: 0x5aa95c, orb: 0xffe27a, frame: 0xfff8ec, frameD: 0xdcc8b4, curtain: 0xf2795f, curtainD: 0xd25a4a };
    l.rect(8, 4, 40, 40, p.frame);
    for (let y = 0; y < 34; y++) l.rect(11, 7 + y, 34, 1, p.sky[y < 12 ? 0 : y < 22 ? 1 : 2]);
    l.disc(36, 14, 4, 4, p.orb);
    if (n) {
      l.disc(38, 13, 3, 3, p.sky[0]);
      for (const [x, y] of [[15, 10], [22, 16], [29, 9], [18, 22], [41, 22], [33, 24], [13, 27]]) l.set(x, y, 0xffffff);
    } else l.rect(14, 17, 11, 3, 0xffffff).rect(17, 15, 6, 2, 0xffffff).rect(30, 23, 8, 2, 0xffffff);
    for (let x = 11; x < 45; x++) {
      const a = 33 - Math.round(4 * Math.sin((x - 9) / 9));
      const b = 36 - Math.round(3 * Math.sin((x - 24) / 7));
      l.rect(x, a, 1, 41 - a, p.hill).rect(x, b, 1, 41 - b, p.hill2);
    }
    l.rect(27, 7, 2, 34, p.frame).rect(11, 23, 34, 2, p.frame).rect(5, 43, 46, 3, p.frame).rect(5, 45, 46, 1, p.frameD);
    for (const [x, s] of [[4, 1], [43, -1]]) for (let i = 0; i < 9; i++) l.rect(x + i, 3, 1, 34 - (s > 0 ? i : 8 - i), i % 3 === 1 ? p.curtainD : p.curtain);
    l.rect(1, 1, 54, 2, 0x9a6242);
    return one(l.outline(), { half: 0, use: 'look' });
  },
  cat_tree(n, [a = '#f4e3cc', b = '#d9a878'] = []) {
    const l = new Layer(44, 82);
    const f = tones(a);
    const r = tones(b);
    l.rect(4, 76, 36, 4, f.b).rect(4, 79, 36, 1, f.d);
    l.rect(7, 52, 20, 24, f.b).rect(7, 52, 20, 2, f.ll).rect(23, 54, 4, 22, f.d);
    l.disc(16, 65, 6, 6, 0x5a3a44);
    for (let y = 14; y < 76; y++) {
      if (y < 52) l.rect(13, y, 6, 1, y % 3 ? r.b : r.d);
      l.rect(30, y, 6, 1, y % 3 ? r.b : r.d);
    }
    l.rect(5, 49, 24, 4, f.b).rect(5, 52, 24, 1, f.d);
    l.rect(3, 9, 38, 6, f.b).rect(3, 13, 38, 2, f.d).rect(3, 9, 38, 1, f.ll);
    l.outline();
    l.rect(38, 16, 1, 12, O).disc(38, 30, 2, 2, 0xe8485f);
    return one(l, { half: 18, use: 'perch', seat: [0, 72] });
  },
  aquarium() {
    const frames = Array.from({ length: 8 }, (_, f) => {
      const l = new Layer(56, 52);
      const w = tones('#a8653f');
      l.rect(4, 36, 48, 14, w.b).rect(4, 36, 48, 1, w.l).rect(27, 38, 1, 11, w.dd).rect(24, 42, 2, 2, w.ll).rect(29, 42, 2, 2, w.ll);
      l.rect(5, 6, 46, 30, 0x4f9fdc).rect(5, 6, 46, 3, 0xc5ecfb).rect(5, 9, 46, 8, 0x66b7ea);
      l.rect(5, 32, 46, 4, 0xf0d9a0);
      for (let x = 7; x < 50; x += 5) l.set(x, 33 + (x % 2), 0xc9a565);
      for (const [x, h] of [[9, 14], [12, 9], [44, 16], [47, 10]]) for (let i = 0; i < h; i++) l.set(x + ((i + (f >> 1)) % 4 < 2 ? 0 : 1), 31 - i, i % 3 ? 0x3fae72 : 0x7fdc95);
      l.rect(24, 26, 9, 6, 0x8d6fd1).rect(24, 24, 2, 2, 0x8d6fd1).rect(28, 24, 2, 2, 0x8d6fd1).rect(31, 24, 2, 2, 0x8d6fd1).rect(27, 29, 3, 3, 0x4b3a7a);
      const fish = (x, y, c, dir) => {
        l.rect(x, y, 5, 3, c).rect(x + 1, y - 1, 3, 1, c).set(dir > 0 ? x + 4 : x, y, 0x24222f);
        l.rect(dir > 0 ? x - 2 : x + 5, y - 1 + (f % 2), 2, 3, c);
      };
      fish(14 + f * 2, 13, 0xff8a3d, 1);
      fish(38 - f * 2, 20, 0xffe05a, -1);
      l.set(20, 28 - f * 2, 0xffffff).set(36, 24 - ((f * 2 + 5) % 14), 0xffffff);
      l.rect(4, 4, 48, 3, 0x57578c).rect(7, 10, 1, 9, 0xffffff);
      return l.outline().canvas();
    });
    return { back: frames[0], frames, fps: 3, half: 24, use: 'look', beside: 30 };
  },
  castle(n, [a = '#cdbfe6', b = '#8d74bd'] = []) {
    const l = new Layer(76, 88);
    const s = tones(a);
    const r = tones(b);
    const tower = (x, y, w) => {
      l.rect(x, y, w, 86 - y, s.b).rect(x + w - 4, y, 4, 86 - y, s.d).rect(x, y, 1, 86 - y, s.l);
      for (let j = y + 6; j < 84; j += 8) for (let i = x + ((j >> 3) % 2 ? 3 : 7); i < x + w - 5; i += 9) l.rect(i, j, 4, 1, s.d);
    };
    l.rect(16, 46, 44, 40, s.b);
    for (let j = 52; j < 84; j += 8) for (let i = 20 + ((j >> 3) % 2) * 5; i < 56; i += 10) l.rect(i, j, 4, 1, s.d);
    l.rect(16, 46, 44, 2, s.l);
    tower(4, 34, 16);
    tower(56, 34, 16);
    for (const x of [4, 56]) {
      for (let j = 0; j < 20; j++) l.rect(x + 8 - Math.round(j * 0.5) - 1, 14 + j, Math.round(j * 0.5) * 2 + 2, 1, j % 5 === 4 ? r.d : r.b);
      l.rect(x + 7, 6, 1, 8, O).rect(x + 8, 6, 5, 3, 0xffd84a).rect(x + 6, 44, 4, 6, 0x4b3a5e);
    }
    l.disc(38, 70, 9, 8, 0x4b3a5e).rect(29, 70, 19, 16, 0x4b3a5e).rect(29, 84, 19, 2, r.b);
    l.disc(38, 54, 3, 2, 0xff7fa8);
    return one(l.outline(), { half: 32, use: 'perch', seat: [0, 41] });
  },
};

/**
 * A piece from the web page (site/new.json, explained in docs/online.md): the picture is rows of letters, each letter
 * a colour, and what cats do with it is chosen by name. online.py has checked it. One pixel is added for the outline.
 */
function drawn({ art, mount }, night) {
  const colors = { ...art.colors, ...(night ? art.night : null) };
  const key = {};
  for (const [letter, paint] of Object.entries(art.key)) {
    const [name, tone] = splitTone(paint);
    key[letter] = ramp(hex(colors[name]))[tone];
  }
  const picture = (rows) => {
    const l = new Layer(rows[0].length + 2, rows.length + 2).stamp(rows, 1, 1, key);
    return (art.outline === false ? l : l.outline(art.outline ? hex(art.outline) : O)).canvas();
  };
  const frames = art.frames?.map(picture);
  const { flat, use, play, seat, beside, bounce, fps } = art;
  const back = frames?.[0] ?? picture(art.grid);
  return {
    back, frames, fps, flat, use, play, seat, beside, bounce,
    front: art.front && picture(art.front),
    half: art.half ?? (flat || mount === 'wall' ? 0 : Math.round(back.width * 0.4)),
    glow: night ? art.glow : 0,
  };
}

/** Something for an item this version has no picture for. */
const UNKNOWN = () => one(new Layer(20, 20).rect(2, 4, 16, 14, 0xc9b8a4).rect(2, 4, 16, 2, 0xe6d9c8).outline());

const cache = new Map();
/** The picture of a furniture or toy item. */
export function artOf(item, night) {
  const key = `${item.id} ${night ? 1 : 0}`;
  let a = cache.get(key);
  if (!a) {
    try {
      a = item.art ? drawn(item, night) : ART[item.model](night, item.colors);
    } catch (err) {
      console.warn('Deck Cat: no picture for', item.id, err);
      a = UNKNOWN();
    }
    cache.set(key, a);
    a.w = a.back.width;
    a.h = a.back.height;
  }
  return a;
}

export const BOWL = new Layer(22, 12)
  .rect(3, 3, 16, 2, 0x3f6fae).rect(2, 5, 18, 3, 0x5f9be0).rect(3, 8, 16, 2, 0x4a83cc).rect(9, 6, 4, 2, 0xffffff)
  .outline(0x20335e).canvas();
export const HEART = new Layer(9, 8)
  .stamp(['.rr.rr.', 'rprrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], 1, 1, { r: 0xff5c7f, p: 0xffd0da })
  .outline(0x6b1734).canvas();
export const ZED = new Layer(7, 7)
  .stamp(['zzzzz', '...z.', '..z..', '.z...', 'zzzzz'], 1, 1, { z: 0xffffff })
  .outline(0x3b2a5a).canvas();
