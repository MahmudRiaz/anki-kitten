// Small helpers for item files. Import only what you need: import { stripes } from '../kit.js';
const mod = (n, k) => ((n % k) + k) % k;
// stripes(p.a, ['wool', 'wool', 'trim'])  one entry per pixel, repeating
export const stripes = (n, names) => names[mod(Math.round(n), names.length)];
// checks(p.a, p.b, 2, 'red', 'cream')  squares of the given size
export const checks = (x, y, size, a, b) => (Math.floor(x / size) + Math.floor(y / size)) % 2 ? b : a;
// dots(p.a, p.b, 4, 'dot', 'base')  single pixels in a staggered grid
export const dots = (x, y, gap, dot, base) => mod(x, gap) === 0 && mod(y + (mod(Math.floor(x / gap), 2) ? gap >> 1 : 0), gap) === 0 ? dot : base;
// tile(p.a, p.b, ['ab','ba'], { a: 'red', b: 'blue' })  any small repeating picture
export const tile = (x, y, rows, key) => { const r = rows[mod(Math.round(y), rows.length)]; return key[r[mod(Math.round(x), r.length)]]; };
// noise(x, y) 0..1, always the same for the same pixel: for speckles and wool texture
export const noise = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
// ellipse(x, y, cx, cy, rx, ry)  is this point inside?
export const ellipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
