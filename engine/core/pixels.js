// Pixel buffers and colour maths. No DOM.
export const FW = 96, FH = 80, GROUND = 70, CX = 48;

// Body part numbers, kept per pixel so garments and coats know what they are painting
export const PART = { none: 0, body: 1, front: 2, hind: 3, tail: 4, head: 5, ear: 6 };
export const PART_NAME = [null, 'body', 'front', 'hind', 'tail', 'head', 'ear'];
// Owner tags in the finished frame: 1..9 are the cat, 20+slot are items
export const TAG = { fur: 1, outline: 2, eye: 3, face: 4, item: 20 };

const N = FW * FH;
export class Buf {
  constructor() {
    this.c = new Int32Array(N).fill(-1); // colour
    this.o = new Int32Array(N);          // outline colour this pixel asks for
    this.k = new Int32Array(N);          // darker tone of the same material
    this.tag = new Uint8Array(N); this.part = new Uint8Array(N); this.far = new Uint8Array(N);
    this.a = new Int16Array(N); this.b = new Int16Array(N); this.m = new Int16Array(N); // surface coordinates, meaning depends on part
    this.x0 = FW; this.y0 = FH; this.x1 = -1; this.y1 = -1; this.clipped = false;
  }
  clear() {
    for (let y = this.y0; y <= this.y1; y++) { const i = y * FW + this.x0, j = y * FW + this.x1 + 1; this.c.fill(-1, i, j); this.tag.fill(0, i, j); this.part.fill(0, i, j); this.far.fill(0, i, j); }
    this.x0 = FW; this.y0 = FH; this.x1 = -1; this.y1 = -1; this.clipped = false; return this;
  }
  at(x, y) { return x < 0 || y < 0 || x >= FW || y >= FH ? -1 : this.c[y * FW + x]; }
  put(x, y, c, o, k, tag) {
    if (x < 0 || y < 0 || x >= FW || y >= FH) { this.clipped = true; return -1; }
    const i = y * FW + x; this.c[i] = c; this.o[i] = o; this.k[i] = k; this.tag[i] = tag; this.part[i] = 0; this.far[i] = 0;
    if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y;
    return i;
  }
  // body pixel: colour is decided later by the coat, only the surface coordinates are stored now
  skin(x, y, part, a, b, m, far = 0) { const i = this.put(x, y, 0, 0, 0, TAG.fur); if (i >= 0) { this.part[i] = part; this.a[i] = a; this.b[i] = b; this.m[i] = m; this.far[i] = far; } }
  del(x, y) { if (x >= 0 && y >= 0 && x < FW && y < FH) { const i = y * FW + x; this.c[i] = -1; this.tag[i] = 0; this.part[i] = 0; } }
  // One dark pixel around everything, in the outline colour of whatever it touches
  outline() {
    const add = [], { c, o } = this;
    for (let y = Math.max(0, this.y0 - 1); y <= Math.min(FH - 1, this.y1 + 1); y++) for (let x = Math.max(0, this.x0 - 1); x <= Math.min(FW - 1, this.x1 + 1); x++) {
      const i = y * FW + x; if (c[i] >= 0) continue;
      const n = y < FH - 1 && c[i + FW] >= 0 ? i + FW : y > 0 && c[i - FW] >= 0 ? i - FW : x > 0 && c[i - 1] >= 0 ? i - 1 : x < FW - 1 && c[i + 1] >= 0 ? i + 1 : -1;
      if (n >= 0) add.push(x, y, o[n], this.tag[n]);
    }
    if (this.x0 <= 0 || this.y0 <= 0 || this.x1 >= FW - 1 || this.y1 >= FH - 1) this.clipped = this.x1 >= 0;
    for (let i = 0; i < add.length; i += 4) this.put(add[i], add[i + 1], add[i + 2], add[i + 2], add[i + 2], add[i + 3] >= TAG.item ? add[i + 3] : TAG.outline);
    return this;
  }
  over(l) {
    for (let y = l.y0; y <= l.y1; y++) for (let x = l.x0; x <= l.x1; x++) { const i = y * FW + x; if (l.c[i] >= 0) { this.put(x, y, l.c[i], l.o[i], l.k[i], l.tag[i]); } }
    if (l.clipped) this.clipped = true;
    return this;
  }
}

// ---------- colour ----------
export const hex = c => typeof c === 'number' ? c : typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? parseInt(c.slice(1), 16) : 0xff00ff;
const toLin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const toByte = v => Math.max(0, Math.min(255, Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - .055))));
export function toLch(c) {
  const r = toLin(c >> 16), g = toLin(c >> 8 & 255), b = toLin(c & 255);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
}
export function fromLch(L, C, H) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return toByte(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s) << 16 | toByte(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s) << 8 | toByte(-.0041960863 * l - .7034186147 * m + 1.707614701 * s);
}
export const lum = c => toLch(c)[0];
const turn = (h, to, by) => { const d = ((to - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), by); };
// Five tones and an outline from one colour. Shadows lean towards violet, lights towards yellow.
const rampCache = new Map();
export function ramp(c) {
  let r = rampCache.get(c); if (r) return r;
  const [L, C, H] = toLch(c), grey = C < .03;
  const dark = n => fromLch(L - (.085 + .02 * L) * n, grey ? C + .012 * n : C * (1 - .03 * n), grey ? turn(H, 300, 60) : turn(H, 300, 9 * n));
  const light = n => fromLch(Math.min(.995, L + (.075 + .05 * (1 - L)) * n), C * (1 - .14 * n), turn(H, 95, 8 * n));
  r = { '--': dark(2), '-': dark(1), '': c, '+': light(1), '++': light(2), '!': fromLch(.165 + .2 * L, Math.min(.1, grey ? C + .02 : C * .62), grey ? turn(H, 300, 60) : turn(H, 320, 10)) };
  rampCache.set(c, r); return r;
}
const TONES = ['--', '-', '', '+', '++'];
export const splitTone = s => { const m = /^(.*?)(--|-|\+\+|\+|!)?$/.exec(s); return [m[1], m[2] || '']; };
export const shiftTone = (s, by) => { const [n, t] = splitTone(s); if (t === '!') return s; return n + TONES[Math.max(0, Math.min(4, TONES.indexOf(t) + by))]; };

// A palette answers "wool", "wool-", "wool+", "wool!" … ; built once per item and colourway
export class Palette {
  constructor(colors) {
    this.t = Object.create(null); this.names = Object.keys(colors);
    for (const n of this.names) { const r = ramp(hex(colors[n])); for (const k in r) this.t[n + k] = { c: r[k], o: r['!'], k: k === '!' ? r['!'] : k === '--' ? r['--'] : r['-'] }; }
    
    const up = Object.create(null), dn = Object.create(null); for (const s in this.t) { up[s] = this.t[shiftTone(s, 1)]; dn[s] = this.t[shiftTone(s, -1)]; } this.up = up; this.dn = dn;
  }
}
