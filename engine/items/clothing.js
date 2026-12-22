// Things worn on the body. Slot: torso. Garments are painted on the body surface, so they fit every age and pose.
import { stripes, tile } from '../kit.js';
const R = Math.round;

// ---------- small helpers for this file ----------
// vis(p): pixels behind the head, 0 is the first column of the back that can be seen (side and curl). out(p): pixels to the tail end.
const vis = p => p.a - (p.view === 'curl' ? (p.big ? 12 : 10) : p.big ? 9 : 8);
const out = p => p.n - 1 - p.a;
const front = p => p.view === 'front';
// From the front the head hides the top five rows; row(p) 0 is the first one that can be seen.
const row = p => p.a - 5;
const vee = (p, w) => front(p) && p.part === 'body' && p.c <= w - row(p);
// Whole suits: everything but a hole for the tail
const suit = p => front(p) || !(out(p) < 2 && p.b < (p.big ? 5 : 4));

// Free drawings hang from the ground anchor. geo() finds the body from there: x(a) and y(a, b) use the same a and b as p.
function geo(g) {
  const { n, m, half } = g.size;
  if (g.view === 'front') { const q = R((half * 2 + 1) * (g.pose === 'loaf' ? .22 : .16)); return { n, half, loaf: g.pose === 'loaf', legs: g.pose === 'loaf' ? 99 : n - R(n * .45), pw: half > 6 ? 3 : 2, w: j => half - Math.max(0, R(q * (1 - j / (n * .6)))), y: j => j - n }; }
  const [rx, ry] = g.to('rump'), [wx, wy] = g.to('withers');
  if (g.view === 'curl') return { n, m, x: a => rx + 5 - n + a, y: (a, b) => b - m };
  return { n, m, x: a => rx + n - 3 - a, y: (a, b) => ry + R((wy - ry) * (n - 3 - a) / (wx - rx)) + b };
}
// Cloth over the side of the body, from column a0 to a1 and row b0 to b1. Below the belly it swings. paint(a, b) names the colour.
function drape(g, a0, a1, b0, b1, paint) {
  const o = geo(g);
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= (typeof b1 === 'function' ? b1(a) : b1); b++) {
    const f = Math.max(0, b - o.m + 2), c = paint(a, b, o);
    if (c && o.y(a, b) < 0) g.px(o.x(a) - R(f * (g.motion.wind * .3 + g.motion.sway * .12)), o.y(a, b), c);
  }
}
// Cloth over the front, rows j0 to j1, half as wide as w(j). legs: false leaves the front legs free.
function apron(g, j0, j1, w, paint, legs = true) {
  const o = geo(g);
  for (let j = j0; j <= Math.min(j1, o.n - 1); j++) { const h = w(j, o); for (let x = -h; x <= h; x++) { if (!legs && j >= o.legs - 1 && Math.abs(x) <= o.pw + 1) continue; const c = paint(x, j, o, h); if (c) g.px(x, o.y(j), c); } }
}
const SIDE = ['side', 'curl'];
// Hibiscus print: big flowers with a heart, leaves between them. x, y from the heart of the first flower.
const flower = (x, y, base) => tile(x + 2, y + 2, ['..p...l.', '.ppp....', 'pphpp...', '.ppp..l.', '..p..ll.', 'l.......'], { '.': base, p: 'petal', h: 'heart', l: 'leaf' });
const bloom = p => front(p) ? (vee(p, 2) ? 'cloth--' : p.c === 0 ? 'cloth-' : flower(p.c - 6, row(p) - 1, 'cloth')) : flower(p.a - p.n + (p.big ? 8 : 6), p.b - 2, 'cloth');
// Crescent moons and small stars
const moons = (x, y) => tile(x, y, ['.mm.....', 'mm....s.', 'mm......', '.mm.....', '.....mm.', '..s.mm..', '....mm..', '.....mm.'], { '.': 'cloth', m: 'moon', s: 'moon+' });
const spot = (x, y, base) => tile(x, y, ['....', '.o..', '....', '...o'], { '.': base, o: 'dot' });
const petals = (x, y, base) => tile(x, y, ['.......', '..p....', '.ppp...', '..p....', '.....p.', '.......'], { '.': base, p: 'bloom' });
// Ribs of a pumpkin: u from -1 to 1 across, closer together at the sides
const rib = (u, light) => { const k = Math.asin(Math.max(-1, Math.min(1, u))) / 1.571 * 3.5, f = k - Math.floor(k); return f < .22 ? 'rind--' : light < 0 ? 'rind-' : light > 0 && f > .3 && f < .75 ? 'rind++' : u > .6 ? 'rind-' : 'rind'; };

export default [
  { id: 'acc_sweater', name: 'Striped sweater', slot: 'torso', price: 380, note: 'Warm at both ends, almost',
    colorways: { cherry: { wool: '#d9405a', stripe: '#fff0dc' }, sea: { wool: '#2f8fa8', stripe: '#d8f5ee' }, bee: { wool: '#f0b52e', stripe: '#4a3a4a' }, grape: { wool: '#7d56b8', stripe: '#f0c8e8' } },
    parts: [{ type: 'wrap', puff: 1, cover: { body: [0, .8], front: .6 },
      paint: p => p.part === 'front' ? (p.u > .4 ? 'stripe' : 'wool') : p.u > .72 ? 'wool-' : stripes(p.a, ['wool', 'wool', 'stripe', 'stripe']) }] },

  // open coat with lapels over a shirt and tie; the skirt of the coat hangs over the hind legs
  { id: 'acc_lab_coat', name: 'Lab coat', slot: 'torso', price: 620, note: 'Peer reviewed',
    colorways: { white: { cloth: '#f4f7fb', shirt: '#7fb4ea', tie: '#d9405a', pen: '#3f74d9' }, mint: { cloth: '#cdeee0', shirt: '#fff6ea', tie: '#2f8f7a', pen: '#e0556a' }, blush: { cloth: '#f9d9df', shirt: '#fff6ea', tie: '#7a57b8', pen: '#6a57b8' }, night: { cloth: '#f4f7fb', shirt: '#4a4a68', tie: '#ffcb3a', pen: '#e0556a' } },
    parts: [
      { type: 'wrap', cover: { body: p => front(p) || p.u < .9, front: .7 },
        paint: p => {
          if (p.part === 'front') return p.u > .5 ? 'cloth-' : 'cloth';
          if (front(p)) {
            const o = 4 - row(p) * .4; if (p.c === 0) return row(p) > 3 ? 'shirt-' : 'tie'; if (p.c < o - 1) return 'shirt'; if (p.c < o) return 'cloth--';
            return p.side > 0 && p.c > 5 && p.c < 8 && row(p) === 1 ? (p.c === 6 ? 'pen' : 'tie') : p.side > 0 && p.c > 4 && row(p) === 2 ? 'cloth--' : 'cloth';
          }
          const i = p.a - p.n + (p.big ? 11 : 7), w = p.big ? 5 : 3; if (p.view === 'curl' && i >= 0 && i < w) { if (p.b === 3) return 'cloth--'; if (p.b === 2 && i === 1) return 'pen'; if (p.b === 2 && i === 3) return 'tie'; }
          return 'cloth'; } },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const o = geo(g), n = o.n, m = o.m, b = g.big;
        drape(g, R(n * .28), n - 2, 0, m + (b ? 2 : 0), (a, y) => y >= m + (b ? 2 : 0) || a === n - 2 ? 'cloth-' : y === 0 ? 'cloth+' : 'cloth');
        const a0 = n - (b ? 10 : 6), w = b ? 5 : 3, y0 = b ? 5 : 4; for (let i = 0; i < w; i++) g.px(o.x(a0 + i), o.y(a0, y0), 'cloth--'); g.px(o.x(a0 + 1), o.y(a0, y0 - 1), 'pen'); g.px(o.x(a0 + 1), o.y(a0, y0 - 2), 'pen+'); if (b) g.px(o.x(a0 + 3), o.y(a0, y0 - 1), 'tie'); } },
    ] },

  { id: 'acc_raincoat', name: 'Raincoat', slot: 'torso', price: 520, note: 'The hood comes down under a hat',
    ears: 'hide',
    colorways: { yellow: { rubber: '#ffcb3a', button: '#7a4a2a' }, red: { rubber: '#e2473f', button: '#fff0dc' }, frog: { rubber: '#7cc04f', button: '#2f5a3a' }, sky: { rubber: '#6fb8e8', button: '#fff0dc' }, blossom: { rubber: '#f59ab8', button: '#8a3f6a' } },
    parts: [
      { type: 'wrap', puff: 1, cover: { body: [0, .9], front: .5 }, paint: p => p.view === 'front' && p.c === 0 && p.a % 3 === 2 ? 'button' : p.part === 'body' && p.u > .84 ? 'rubber-' : 'rubber' },
      { type: 'wrap', hood: true, puff: 1, edge: false, cover: { head: p => p.hy < 2 || p.c >= p.hw - (p.hy > 6 ? 1 : 0) }, paint: p => p.hy === 1 && p.c < p.hw - 1 ? 'rubber-' : 'rubber' }] },

  { id: 'acc_scrubs', name: 'Scrubs', slot: 'torso', price: 450, note: 'For long shifts and short naps',
    colorways: { teal: { cloth: '#2fa8a0', tee: '#fff6ea', badge: '#ffd24a' }, navy: { cloth: '#46609f', tee: '#fff6ea', badge: '#ff8f7a' }, plum: { cloth: '#a0568f', tee: '#ffe3ef', badge: '#ffd24a' }, sage: { cloth: '#7fae72', tee: '#fff6ea', badge: '#f07f6a' }, sky: { cloth: '#74b8ea', tee: '#fff6ea', badge: '#ffcb3a' } },
    parts: [{ type: 'wrap', cover: { body: suit, front: .4, hind: .7 },
      paint: p => {
        if (p.part === 'front') return p.u > .2 ? 'cloth--' : 'cloth';
        if (p.part === 'hind') return p.u > .5 ? 'cloth-' : 'cloth';
        if (front(p)) {
          if (vee(p, 2)) return 'tee'; if (vee(p, 4)) return 'cloth--';
          if (p.side > 0 && p.c > 4 && p.c < 8 && row(p) > 0 && row(p) < 4) return row(p) === 1 ? 'tee' : row(p) === 2 ? 'badge' : 'cloth--';
          return 'cloth';
        }
        const e = out(p), b = p.big; if (e === (b ? 4 : 3)) return 'cloth--';               // hem of the top, then trousers
        if (e > (b ? 5 : 4) && e < (b ? 10 : 7) && p.b > (b ? 3 : 2) && p.b < (b ? 8 : 6)) return p.b === (b ? 4 : 3) ? 'cloth--' : p.b === (b ? 5 : 4) && e < (b ? 9 : 7) ? 'badge' : p.b === (b ? 6 : 9) && e < 9 ? 'tee' : 'cloth-';
        return e < 4 ? 'cloth-' : 'cloth'; } }] },

  { id: 'acc_cable_jumper', name: 'Cable jumper', slot: 'torso', price: 540, note: 'Knitted by someone patient',
    colorways: { cream: { wool: '#f3e2c0' }, moss: { wool: '#7f9f5a' }, rust: { wool: '#c9603f' }, fjord: { wool: '#5f86b0' }, rose: { wool: '#e59aa8' } },
    parts: [
      { type: 'wrap', puff: 1, cover: { body: [0, .86], front: .75 },
        paint: p => {
          if (p.part === 'front') return p.u > .5 ? 'wool--' : 'wool';
          const x = front(p) ? p.c + 1 : p.b, y = front(p) ? p.a : p.a + p.b, e = front(p) ? 9 : (p.u - .74) * p.n;
          if (e >= 0 && !front(p)) return p.b % 2 ? 'wool--' : 'wool';
          const k = x % 5; if (k === 0) return 'wool--'; if (k === 4) return 'wool-';
          return ['wool-', 'wool++', 'wool+', 'wool'][(y + (front(p) ? p.c * p.side + 9 : 0)) % 4]; } },
      { type: 'band', h: { big: 3, small: 2 }, paint: q => q.s % 2 ? 'wool-' : 'wool+' }] },

  { id: 'acc_argyle_vest', name: 'Argyle vest', slot: 'torso', price: 360, note: 'Knows a lot about birds',
    colorways: { library: { wool: '#4f7a5a', dia: '#f0c95a', trim: '#fff0dc' }, berry: { wool: '#a83f5f', dia: '#ffc4cf', trim: '#fff0dc' }, sky: { wool: '#5f8fd0', dia: '#fff0dc', trim: '#2f4f8a' }, plum: { wool: '#6f559a', dia: '#f0a56a', trim: '#ffe3c4' } },
    parts: [{ type: 'wrap', cover: { body: [0, .84] },
      paint: p => {
        if (vee(p, 1)) return; if (vee(p, 3)) return 'trim';
        if (!front(p) && p.u > .75) return p.b % 2 ? 'trim-' : 'trim';
        const x = front(p) ? p.c - 5 : (vis(p) + 1) % 8 - 4, y = front(p) ? (row(p) + 6) % 8 - 4 : (p.b + 7) % 8 - 3, d = Math.abs(x) + Math.abs(y);
        return d < 3 ? 'dia' : d === 3 ? 'dia-' : 'wool'; } }] },

  // ribs of down: the outline bulges between the seams, no sleeves, high collar
  { id: 'acc_puffer_vest', name: 'Puffer vest', slot: 'torso', price: 480, note: 'Nine parts air, one part cat',
    colorways: { tomato: { down: '#e8503f', lining: '#ffd24a' }, lemon: { down: '#ffcf3f', lining: '#4a5a8a' }, ice: { down: '#8fd0ea', lining: '#f07f9a' }, pine: { down: '#3f8f6a', lining: '#ffb35a' }, violet: { down: '#8f6fd6', lining: '#8fe0d0' } },
    parts: [
      { type: 'wrap', view: ['side', 'front'], cover: { body: [0, .8] }, paint: 'down' },
      { type: 'wrap', view: 'curl', puff: 1, cover: { body: [0, .84] }, paint: p => { const per = p.big ? 4 : 3, k = (R(p.n * .84) - p.a + per) % per; return k === per - 1 ? 'down--' : p.b === 0 ? 'down++' : p.b === 1 ? 'down+' : k === 0 ? 'down-' : 'down'; } },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const n = geo(g).n, per = g.big ? 4 : 3, end = R(n * .84);
        for (let a = end; a > n * .2; a--) { const k = (end - a) % per, seam = k === per - 1; drape(g, a, a, seam ? 0 : -1, g.size.m - (seam ? 1 : 0), (_, b) => seam ? 'down--' : b < 1 ? 'down++' : b < 2 ? 'down+' : k === 0 || b > g.size.m - 3 ? 'down-' : 'down'); } } },
      { type: 'draw', at: 'ground', view: 'front', draw(g) { apron(g, 3, geo(g).n - (g.pose === 'loaf' ? 1 : 2), (j, o) => o.w(j) + ((o.n - j) % 3 === 1 ? 0 : 1), (x, j, o, h) => x === 0 ? 'lining' : (o.n - j) % 3 === 1 ? 'down--' : (o.n - j) % 3 === 0 && Math.abs(x) < h ? 'down++' : x > h - 2 ? 'down-' : 'down', false); } },
      { type: 'band', h: { big: 2, small: 1 }, paint: q => q.t ? 'down' : 'lining' }] },

  // hood lying on the shoulders, pouch pocket, ribbed cuffs, two strings
  { id: 'acc_hoodie', name: 'Hoodie', slot: 'torso', price: 420, note: 'Owner of the good corner of the sofa',
    colorways: { mint: { knit: '#7fcfb0', lining: '#3f6f8f', cord: '#fff6ea' }, grey: { knit: '#a9b0c4', lining: '#e8617a', cord: '#fff6ea' }, mustard: { knit: '#e8b23f', lining: '#6a4a3a', cord: '#fff6ea' }, lilac: { knit: '#b59be0', lining: '#ffd9ec', cord: '#fff6ea' }, ink: { knit: '#4f5478', lining: '#ffb35a', cord: '#ffe9c9' } },
    parts: [
      { type: 'wrap', puff: 1, cover: { body: [0, .86], front: .75 },
        paint: p => {
          if (p.part === 'front') return p.u > .5 ? 'knit--' : 'knit';
          if (!front(p)) { const e = (p.u - .76) * p.n; if (e >= 0) return p.b % 2 ? 'knit--' : 'knit-'; return p.view === 'side' && p.c > 0 && p.c < 5 && p.a > p.n * .3 && p.a < p.n * .3 + (p.big ? 7 : 4) + p.c * .5 - 2 ? 'knit-' : 'knit'; }
          return p.age !== 'kitten' && row(p) > 1 && p.c < 6 && p.c >= 6 - (row(p) - 1) ? 'knit-' : 'knit'; } },
      { type: 'draw', at: 'ground', view: SIDE, draw(g) { const o = geo(g), a = g.view === 'curl' ? (g.big ? 11 : 9) : g.big ? 8 : 7, w = g.big ? 5 : 3, top = g.big ? -3 : -2;
        for (let i = 0; i <= w; i++) for (let b = top + (i > w - 2 ? i - w + 2 : 0); b < (g.big ? 5 : 3) - (i > w - 2 ? i - w + 2 : 0); b++) g.px(o.x(a + i), o.y(a + i, b), i < 2 && b > top ? 'lining' : b === top ? 'knit++' : b > (g.big ? 2 : 1) ? 'knit-' : 'knit+'); } },
      { type: 'band', h: { big: 3, small: 2 }, wide: { big: 1, small: 1 }, view: 'front', paint: q => q.t === 0 ? 'lining' : q.t === q.len - 1 ? 'knit' : 'knit+' },
      { type: 'strip', at: 'throat', view: 'front', z: 'neck', ages: ['young', 'adult', 'senior'], dx: 2, dy: 1, w: 1, len: { big: 4, small: 4 }, loose: 0, mirror: true, paint: 'cord' }] },

  // bib, straps with brass buttons, hip pocket and rolled hems over a striped shirt
  { id: 'acc_dungarees', name: 'Dungarees', slot: 'torso', price: 560, note: 'Room for a tool, or a biscuit',
    colorways: { denim: { denim: '#5484c4', tee: '#fff0dc', stripe: '#e0505a', brass: '#ffd24a' }, brick: { denim: '#c9604a', tee: '#fff0dc', stripe: '#4f8f8a', brass: '#ffe3a0' }, forest: { denim: '#5a8a5f', tee: '#ffe9c0', stripe: '#e8a03f', brass: '#ffe3a0' }, coal: { denim: '#5a5f7a', tee: '#fff0dc', stripe: '#f0b52e', brass: '#e8ecf5' }, rose: { denim: '#e58aa0', tee: '#fff6ea', stripe: '#8fc4d8', brass: '#ffd24a' } },
    parts: [{ type: 'wrap', cover: { body: suit, front: .5, hind: .85 },
      paint: p => {
        const b = p.big;
        if (p.part === 'front') return p.a % 2 ? 'stripe' : 'tee';
        if (p.part === 'hind') return p.u > .6 ? 'denim++' : 'denim';
        const tee = stripes(p.a, ['tee', 'tee', 'stripe']);
        if (front(p)) {
          const r = row(p); if (r >= (p.n > 12 ? 4 : 2)) return p.c === (b ? 6 : 5) ? 'denim--' : 'denim';
          if (p.c === 4) return r === 1 ? 'brass' : 'denim'; return r > 0 && p.c < 4 ? (r === 1 ? 'denim++' : 'denim') : p.c > 4 ? stripes(p.a, ['tee', 'stripe']) : 'tee';
        }
        const w = p.n - (b ? 9 : 6) - (p.view === 'curl' ? 1 : 0), e = out(p);
        if (p.a < w) return p.b === 2 || p.b === 1 ? (p.a === w - 1 ? 'brass' : 'denim') : p.b === 3 && b ? 'denim--' : tee;
        if (p.a === w) return 'denim++';
        if (p.view !== 'side' && !b) return 'denim';
        if (e > 1 && e < (b ? 7 : 4) && p.b > (b ? 3 : 2) && p.b < (b ? 8 : 6)) return p.b === (b ? 4 : 3) ? 'brass-' : e === 2 || e === 6 || p.b === 7 ? 'denim--' : 'denim+';
        return 'denim'; } }] },

  // white shirt front, bow tie and two long swallow tails
  { id: 'acc_tailcoat', name: 'Tailcoat', slot: 'torso', price: 1400, note: 'The bow tie is real. We checked',
    colorways: { black: { cloth: '#454066', satin: '#a59cd6', shirt: '#fff6ea', tie: '#d9405a' }, white: { cloth: '#f6efe2', satin: '#d9c9a8', shirt: '#4a4a68', tie: '#e0b040' }, wine: { cloth: '#8a2f4a', satin: '#c9607a', shirt: '#fff6ea', tie: '#3a3650' }, blue: { cloth: '#3f5fa8', satin: '#7f9fe0', shirt: '#fff6ea', tie: '#ffcb3a' } },
    key: { t: 'tie', T: 'tie+' },
    parts: [
      { type: 'wrap', cover: { body: [0, .86], front: .8 },
        paint: p => {
          if (p.part === 'front') return p.d < (p.big ? 3 : 2) ? 'shirt' : 'cloth';
          if (front(p)) { const w = 4 - row(p) * .34; return p.c === 0 && row(p) % 2 ? 'tie' : p.c < w ? 'shirt' : p.c < w + 1.4 ? 'satin' : 'cloth'; }
          return p.c < (p.big ? 3 : 2) && p.a < p.n * .5 && p.view === 'side' ? 'shirt' : p.view === 'curl' && (vis(p) === 0 || p.a === R(p.n * .86) - 1) ? 'satin' : p.view === 'curl' && p.a === p.n - (p.big ? 8 : 6) && (p.b === 2 || p.b === 4) ? 'tie' : 'cloth'; } },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const o = geo(g), n = o.n, m = o.m, b = g.big, a0 = R(n * .55);
        drape(g, a0, n - 1, b ? 2 : 1, a => a < a0 + 2 ? m - (b ? 4 : 3) + (a - a0) * 2 : m + (b ? 3 : 1) - Math.abs(a - (n - (b ? 4 : 3))), (a, y) => a === n - 1 || a === a0 || y >= m + 1 ? 'satin' : a === n - (b ? 4 : 3) && y > 4 ? 'cloth--' : 'cloth');
        g.px(o.x(a0 + 2), o.y(a0 + 2, b ? 4 : 3), 'tie'); if (b) g.px(o.x(a0 + 2), o.y(a0 + 2, 6), 'tie'); } },
      { type: 'sprite', at: 'throat', z: 'neck', dy: { big: 0, small: -1 }, view: ['front', 'side'], grid: ['t...t', 'tTtTt', 't...t'] }] },

  // loose short shirt with big flowers, open at the neck
  { id: 'acc_holiday_shirt', name: 'Holiday shirt', slot: 'torso', price: 380, note: 'Out of office since Tuesday',
    colorways: { lagoon: { cloth: '#2f9fc0', petal: '#ffd9e4', heart: '#ffc93a', leaf: '#8fe0a0' }, sunset: { cloth: '#f0705a', petal: '#fff0c0', heart: '#e0457f', leaf: '#ffb35a' }, jungle: { cloth: '#3f8a5a', petal: '#ff9a7a', heart: '#fff0a0', leaf: '#8fcf5a' }, night: { cloth: '#4a4f8a', petal: '#ffcf5a', heart: '#f0705a', leaf: '#6fc0b0' } },
    parts: [
      { type: 'wrap', cover: { body: [0, .84], front: .45 }, paint: p => p.part === 'front' ? (p.u > .3 ? 'cloth-' : 'cloth') : bloom(p) },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const o = geo(g), n = o.n, b = g.big; drape(g, R(n * .3), n - 3, 0, o.m + (b ? 1 : 0), (a, y) => y >= o.m + (b ? 1 : 0) || a === n - 3 ? 'cloth--' : flower(a - n + (b ? 8 : 6), y - (b ? 3 : 2), y === 0 ? 'cloth+' : 'cloth')); } }] },

  // plaid, worn open over a white shirt, sleeves rolled up
  { id: 'acc_flannel_shirt', name: 'Flannel shirt', slot: 'torso', price: 340, note: 'Has never met a tree it did not climb',
    colorways: { red: { cloth: '#d9473f', dark: '#5a2f45', line: '#ffd9a0', tee: '#fff6ea' }, green: { cloth: '#5a9a62', dark: '#2f4f5a', line: '#ffe9a0', tee: '#fff6ea' }, blue: { cloth: '#5f8fd6', dark: '#2f3f7a', line: '#fff0dc', tee: '#ffcf5a' }, honey: { cloth: '#eeb040', dark: '#8a4a3a', line: '#fff6d9', tee: '#5a5f7a' } },
    parts: [{ type: 'wrap', cover: { body: [0, .86], front: .55 },
      paint: p => {
        if (p.part === 'front') return p.u > .3 ? 'cloth--' : 'cloth';
        if (front(p)) { const w = p.big ? 4 - (row(p) >> 2) : 3; if (p.c < w) return 'tee'; if (p.c === w) return 'dark-'; }
        else if (p.view === 'side' && p.c < 2 && p.a < p.n * .6) return 'tee-';
        const x = front(p) ? p.c + 1 : out(p) + 1, y = front(p) ? row(p) : p.b, i = (x % 6 + 6) % 6, j = (y % 6 + 6) % 6, v = i < 2, h = j < 2;
        return v && h ? 'dark' : v || h ? 'cloth--' : i === 4 || j === 4 ? 'line-' : 'cloth'; } }] },

  // the big square collar on the shoulders and a knotted scarf
  { id: 'acc_sailor_suit', name: 'Sailor suit', slot: 'torso', price: 460, note: 'Afraid of water, dressed for it',
    colorways: { navy: { cloth: '#fff6ea', collar: '#3f5fae', knot: '#e0485f' }, red: { cloth: '#fff6ea', collar: '#d9485a', knot: '#ffcb3a' }, mint: { cloth: '#f6fff6', collar: '#3fa585', knot: '#ff9a7a' }, deck: { cloth: '#5f86d0', collar: '#fff6ea', knot: '#e0485f' }, plum: { cloth: '#ffeaf2', collar: '#8a5ab0', knot: '#ffcb3a' } }, key: { k: 'knot', K: 'knot-', l: 'knot+' },
    parts: [
      { type: 'wrap', cover: { body: [0, .86], front: .8 },
        paint: p => {
          if (p.part === 'front') return p.d === (p.big ? 2 : 1) ? 'collar' : 'cloth';
          if (front(p)) { const e = p.c + row(p) * 1.1; return p.c < 2 - row(p) ? 'cloth' : e < 8 && e >= 6.6 ? 'cloth' : e < 9.4 ? 'collar' : p.a === p.n - 3 ? 'collar' : 'cloth'; }
          const w = p.big ? 6 : 3, h = p.big ? 6 : 4, z = vis(p); if (z < w && p.b < h) return z === w - 2 && p.b < h - 1 || p.b === h - 2 && z < w - 1 ? 'cloth' : 'collar';
          return p.a === R(p.n * .78) ? 'collar' : 'cloth'; } },
      { type: 'sprite', at: 'throat', z: 'neck', dy: { big: 1, small: 0 }, view: ['front', 'side'], grid: ['ll.kk', '.lkK.', '.k.K.', 'kk.KK'], small: ['l.k', '.k.', 'k.K'] }] },

  // moons and stars, piped cuffs on all four legs
  { id: 'acc_pyjamas', name: 'Moon pyjamas', slot: 'torso', price: 430, note: 'Dress code for sixteen hours a day',
    colorways: { night: { cloth: '#5a6cc0', moon: '#ffe27a', trim: '#fff6ea' }, peach: { cloth: '#ffb59a', moon: '#fff6ea', trim: '#e0607a' }, mint: { cloth: '#9adcc4', moon: '#fff6ea', trim: '#3f7f8a' }, plum: { cloth: '#8a5f9f', moon: '#ffd0a0', trim: '#ffe3ef' }, cloud: { cloth: '#dfe9fa', moon: '#f0b52e', trim: '#7f9fe0' } },
    parts: [{ type: 'wrap', puff: { big: 1, small: 0 }, cover: { body: suit, front: .85, hind: .85 },
      paint: p => {
        if (p.part !== 'body') return p.u > (p.view === 'front' ? .6 : .55) ? 'trim' : 'cloth';
        if (front(p)) { if (p.c === 0) return row(p) % 2 ? 'cloth--' : 'trim'; if (p.c === 1) return 'trim'; return moons(p.c - 5, row(p) + (p.side > 0 ? 3 : 0)); }
        return moons(out(p) - (p.big ? 2 : 1), p.b - (p.big ? 1 : 1)); } },
      { type: 'band', h: 1, paint: 'trim' }] },

  // bodice and a stiff skirt that stands out all round
  { id: 'acc_tutu', name: 'Tutu', slot: 'torso', price: 640, note: 'Lands on all fours, on purpose',
    colorways: { rose: { satin: '#ef6f9c', tulle: '#ffc4d9', gem: '#fff0a8' }, swan: { satin: '#d9dff2', tulle: '#fffaf4', gem: '#8fc4f0' }, lilac: { satin: '#8f6fd0', tulle: '#d9c4f8', gem: '#ffe27a' }, mint: { satin: '#3fae94', tulle: '#bff0dc', gem: '#ffd0a0' }, raven: { satin: '#4a4468', tulle: '#8a80b0', gem: '#ff8fae' } },
    parts: [
      { type: 'wrap', cover: { body: p => front(p) || p.u < .62 }, paint: p => front(p) ? (p.c === 0 && row(p) % 2 === 0 ? 'gem' : 'satin') : p.b % 4 === 2 && p.a % 4 === 1 ? 'gem' : 'satin' },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const o = geo(g), b = g.big, a0 = R(o.n * .56), k = b ? 7 : 4, up = b ? 4 : 3, dn = b ? 3 : 2, f = g.motion.sway > 0 ? 1 : 0;
        for (let i = 0; i <= k; i++) for (let y = -R(up * Math.min(1, (i + 1) / (k - 1))); y < o.m + R(dn * Math.min(1, (i + 1) / (k - 1))); y++) { const a = a0 + i, z = (y + 40 + (i >> 1)) % 4;
          if (i === k && (y + 40 + f) % 3 === 0) continue; g.px(o.x(a), o.y(a, y), i === 0 ? 'satin-' : i >= k - 1 ? 'tulle++' : z === 0 ? 'tulle-' : z === 2 ? 'tulle+' : 'tulle'); } } },
      { type: 'draw', at: 'ground', view: 'curl', draw(g) { const o = geo(g), b = g.big, a0 = R(o.n * .58), k = b ? 6 : 4;
        for (let i = 0; i <= k; i++) for (let y = -Math.min(i + 1, b ? 4 : 3); y < o.m - 4; y++) { const a = a0 + i, z = (y + 40 + (i >> 1)) % 4; if (i === k && (y + 40) % 3 === 0) continue; g.px(o.x(a), o.y(a, y), i === 0 ? 'satin-' : i >= k - 1 ? 'tulle++' : z === 0 ? 'tulle-' : z === 2 ? 'tulle+' : 'tulle'); } } },
      { type: 'draw', at: 'ground', view: 'front', draw(g) { const o = geo(g), b = g.big, top = o.n - (o.loaf ? 4 : b ? 6 : o.half > 5 && o.n > 9 ? 6 : 3), h = o.loaf ? 3 : b ? 4 : 3;
        for (let j = 0; j < h; j++) { const w = o.half + (o.loaf ? 0 : 1) + Math.min(j + 1, b ? 4 : 3); for (let x = -w; x <= w; x++) { if (j === h - 1 && (x + 60) % 3 === 0) continue; const z = (x + 60 - Math.sign(x) * j) % 4; g.px(x, o.y(top + j), j === 0 && Math.abs(x) < o.half ? 'satin-' : j === h - 1 ? 'tulle++' : z === 0 ? 'tulle-' : z === 2 ? 'tulle+' : 'tulle'); } } } }] },

  // light dress with a ribbon and a long swinging skirt
  { id: 'acc_summer_dress', name: 'Summer dress', slot: 'torso', price: 520, note: 'Has pockets. Everyone will hear about it',
    colorways: { lemon: { cloth: '#ffd95a', dot: '#fff8e4', bow: '#f07a5a' }, cherry: { cloth: '#e84f64', dot: '#fff0e4', bow: '#fff0e4' }, sky: { cloth: '#7fc0ee', dot: '#fffaf0', bow: '#ffd24a' }, meadow: { cloth: '#8fcf7a', dot: '#fffbe0', bow: '#f58ab0' }, dusk: { cloth: '#7d62b8', dot: '#ffd9ec', bow: '#ffc06a' } },
    parts: [
      { type: 'wrap', cover: { body: p => front(p) ? !(row(p) < 1 && p.c > 5) : p.u < .84 }, paint: p => spot(front(p) ? p.c + 2 : out(p), p.b + (front(p) ? row(p) : 0), 'cloth') },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const o = geo(g), b = g.big, a0 = R(o.n * .48), a1 = o.n - 2, H = o.m + (b ? 3 : 1);
        for (let y = 0; y <= H; y++) { const ex = y > 4 ? (y - 3) >> 1 : 0; for (let a = a0 - (y > o.m - 3 ? 1 : 0); a <= a1 + Math.min(ex, b ? 4 : 2); a++) { const c = Math.min(a, o.n - 1), yy = o.y(c, y); if (yy >= -1) continue; if (y === H && (a + 30) % 4 === 0) continue;
          g.px(o.x(a) - R(Math.max(0, y - 5) * (g.motion.wind * .2 + g.motion.sway * .1)), yy, a < a0 + 2 && y < o.m ? (y % 4 === 3 ? 'bow-' : 'bow') : y >= H - 1 ? 'dot' : (a * 2 + y) % 9 === 0 && y > 4 ? 'cloth-' : spot(o.n - a, y, y === 0 ? 'cloth+' : 'cloth')); } }
        const bx = o.x(a0 + 1), by = o.y(a0 + 1, 0); if (b) for (const [x, y] of [[-3, -3], [-2, -3], [-3, -2], [-2, -2], [-1, -1], [0, -1], [1, -2], [2, -2], [1, -3], [2, -3]]) g.px(bx + x - 1, by + y, y === -3 ? 'bow+' : 'bow'); } },
      { type: 'draw', at: 'ground', view: 'front', draw(g) { const o = geo(g), top = o.n - (o.loaf ? 4 : g.big ? 7 : o.n > 9 ? 6 : 3), end = o.n - 2;
        for (let j = top; j <= end; j++) { const w = o.half - 1 + Math.min(R((j - top) * .8), g.big ? 4 : 2); for (let x = -w; x <= w; x++) { if (j === end && (x + 60) % 4 === 0) continue; g.px(x, o.y(j), j === top ? (Math.abs(x) < 2 ? 'bow+' : 'bow') : j >= end - (g.big ? 1 : 0) ? 'dot' : Math.abs(x) % 6 === 4 && j > top + 1 ? 'cloth-' : spot(x + 60, j - top + 1, 'cloth')); } } } }] },

  // crossed collar, wide sleeves, broad sash with a flat bow
  { id: 'acc_kimono', name: 'Kimono', slot: 'torso', price: 980, note: 'Best worn slowly',
    colorways: { plum: { silk: '#7a4f9a', bloom: '#ffc4d9', sash: '#ffcf5a', edge: '#fff6ea' }, wave: { silk: '#3f6fb0', bloom: '#d9f0ff', sash: '#f0705a', edge: '#fff6ea' }, maple: { silk: '#c9453f', bloom: '#ffd98a', sash: '#4a4a78', edge: '#fff0dc' }, bamboo: { silk: '#6fa56a', bloom: '#f4ffd0', sash: '#e8708a', edge: '#fff6ea' } },
    parts: [
      { type: 'wrap', cover: { body: p => front(p) || p.u < .92, front: .6 },
        paint: p => {
          if (p.part === 'front') return 'silk-';
          if (front(p)) { const x = p.c * p.side, r = row(p); if (r > 3 && r < 7 && p.n > 12) return 'sash'; if (x === 3 - r || x === 4 - r || x === r - 4 && r < 3 || x === r - 3 && r < 2) return 'edge'; if (p.c < 3 - r) return 'edge-'; return petals(p.c + 3, r, 'silk'); }
          const z = vis(p); if (p.view === 'curl') return z > 1 && z < (p.big ? 6 : 4) ? (p.b % 4 === 3 ? 'sash-' : 'sash') : petals(out(p), p.b, 'silk');
          return petals(out(p), p.b, 'silk'); } },
      { type: 'draw', at: 'ground', view: SIDE, draw(g) { const o = geo(g), b = g.big, side = g.view === 'side', n = o.n, a0 = side ? R(n * .46) : b ? 14 : 12, w = b ? 5 : 3;
        if (side) drape(g, R(n * .3), n - 2, 0, o.m + (b ? 2 : 0), (a, y) => a >= a0 && a < a0 + w ? (y === (b ? 5 : 4) ? 'edge' : y === 0 ? 'sash+' : y > o.m - 3 ? 'sash-' : 'sash') : y >= o.m + (b ? 2 : 0) ? 'edge' : petals(n - 1 - a, y, y === 0 ? 'silk+' : y > o.m ? 'silk-' : 'silk'));
        for (let i = 0; i < w + 1; i++) for (let y = 1; y <= (b ? 3 : 2); y++) if (!(y === (b ? 3 : 2) && (i === 0 || i === w))) g.px(o.x(a0 + i) , o.y(a0 + i, -y), i === R(w / 2) ? 'edge' : y === 1 ? 'sash-' : 'sash+');
        if (side) { const x = o.x(b ? 4 : 3), y = o.y(3, b ? o.m - 4 : o.m - 3); for (let j = 0; j < (b ? 7 : 4); j++) for (let i = 0; i < (b ? 6 : 4); i++) g.px(x + i - (j >> 1) - (g.motion.wind > 2 ? j >> 1 : 0), y + j, j === (b ? 6 : 3) ? 'edge' : i === 0 ? 'silk-' : petals(i, j + 4, 'silk+')); } } },
      { type: 'draw', at: 'ground', view: 'front', draw(g) { const o = geo(g), b = g.big; if (!o.loaf) for (let j = b ? 8 : o.n > 9 ? 8 : 6, k = 0; k < (b ? 3 : 2); j++, k++) for (let x = 3 - o.half; x <= o.half - 3; x++) g.px(x, o.y(j), k === 1 ? (b ? 'edge' : 'sash-') : k ? 'sash-' : 'sash');
        const w = b ? 5 : 3, top = o.loaf ? o.n - 4 : b ? 7 : o.n > 9 ? 7 : 5; for (const s of [-1, 1]) for (let j = top; j < o.n - 1; j++) for (let i = 0; i < w; i++) g.px(s * (o.half + 2 - i), o.y(j), j === o.n - 2 ? 'edge' : i === w - 1 ? 'silk-' : petals(i + 5, j - top + 4, 'silk+')); } }] },

  // shirt with one broad stripe, shorts behind
  { id: 'acc_football_kit', name: 'Football kit', slot: 'torso', price: 400, note: 'Plays every position, mostly lying down',
    colorways: { red: { shirt: '#e0453f', stripe: '#fff6ea', shorts: '#46568f' }, blue: { shirt: '#3f7fe0', stripe: '#ffd24a', shorts: '#2f4f9a' }, green: { shirt: '#3fa55f', stripe: '#ffe27a', shorts: '#fff6ea' }, amber: { shirt: '#ffc53a', stripe: '#4a4a78', shorts: '#4a4a78' }, sky: { shirt: '#8fd0f0', stripe: '#fff6ea', shorts: '#4a4a78' } },
    parts: [{ type: 'wrap', cover: { body: suit, front: .3, hind: .4 },
      paint: p => {
        const b = p.big;
        if (p.part === 'front') return p.a > 0 ? 'shirt--' : 'shirt';
        if (p.part === 'hind') return 'shorts';
        if (front(p)) { if (vee(p, 2)) return 'stripe'; if (p.n > 12 && p.a >= p.n - 3) return 'shorts'; if (p.n > 12 && p.a === p.n - 4) return 'shirt--'; return row(p) === 1 || row(p) === 2 ? 'stripe' : 'shirt'; }
        const e = out(p), s = b ? 6 : 3; if (e < s) return p.b > 4 && p.b < 7 && b || !b && p.b === 4 ? 'shirt' : 'shorts';
        if (e === s) return 'shirt--';
        return p.b >= (b ? 3 : 2) && p.b < (b ? 7 : 5) ? 'stripe' : 'shirt'; } }] },

  // overlapping plates with a gold rim, round shoulder pieces, a red sash
  { id: 'acc_knight_armour', name: 'Knight armour', slot: 'torso', price: 2200, note: 'Squeaks a little on stairs',
    colorways: { steel: { plate: '#a9b8d0', gold: '#ffcb4a', cloth: '#d9404f' }, bronze: { plate: '#d99a5a', gold: '#ffe7a0', cloth: '#3f8f8a' }, night: { plate: '#5f668f', gold: '#e8ecf8', cloth: '#8f5fd0' }, rose: { plate: '#e8aebb', gold: '#fff0c0', cloth: '#7a5ab0' } },
    parts: [
      { type: 'wrap', puff: { big: 1, small: 0 }, cover: { body: p => front(p) || p.u < .9, front: .85, hind: .5 },
        paint: p => {
          if (p.part !== 'body') return p.part === 'hind' ? (p.a % 2 ? 'plate-' : 'cloth') : p.a % 3 === 2 ? 'plate--' : p.m === 0 ? 'plate++' : 'plate';
          if (front(p)) { if (p.c === 0) return 'plate++'; const r = row(p); if (p.n > 12 && r === 4) return 'gold'; return r > 4 ? (r % 2 ? 'cloth-' : 'cloth') : p.c < 5 ? 'plate' : 'plate-'; }
          const e = out(p), k = p.big ? 4 : 3, i = e % k; return i === k - 1 ? 'plate--' : i === k - 2 ? 'plate++' : p.b === (p.big ? 5 : 4) && i === 0 ? 'gold' : 'plate'; } },
      { type: 'draw', at: 'ground', view: 'side', draw(g) { const o = geo(g), b = g.big, n = o.n;
        drape(g, R(n * .42), n - 3, o.m - (b ? 4 : 3), a => o.m + (b ? 1 : 0) - ((n - a) % 4 === 0 ? 1 : 0), (a, y) => y === o.m - (b ? 4 : 3) ? 'gold' : (n - a) % 4 === 0 ? 'cloth--' : 'cloth');
        const x = o.x(b ? 4 : 3), y = o.y(3, b ? 6 : 5), r = b ? 3 : 2; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) g.px(x + i, y + j, j === r || i * i + j * j > r * r && j > 0 ? 'gold' : j < 0 && i < 1 ? 'plate++' : i > 1 ? 'plate-' : 'plate+'); } },
      { type: 'draw', at: 'ground', view: 'front', draw(g) { const o = geo(g), b = g.big, r = b ? 3 : 2, y = o.y(o.loaf ? o.n - 3 : b ? 7 : 6); for (const s of [-1, 1]) for (let j = -r; j <= Math.min(r, -1 - y); j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) g.px(s * (o.half - 1) + i, y + j, j === r || i * i + j * j > r * r && j > 0 ? 'gold' : j < 0 && i < 1 ? 'plate++' : i > 1 ? 'plate-' : 'plate+'); } },
      { type: 'band', h: { big: 2, small: 1 }, paint: q => q.t ? 'plate' : 'gold' }] },

  // fat striped body, small wings, a sting and two feelers
  { id: 'acc_bee_costume', name: 'Bee costume', slot: 'torso', price: 880, note: 'Hums when it thinks nobody listens',
    colorways: { honey: { fuzz: '#ffc92f', dark: '#4a3548', wing: '#dff4ff' }, berry: { fuzz: '#ff9fc0', dark: '#6a3560', wing: '#fff0dc' }, lime: { fuzz: '#c4e04a', dark: '#2f5a4f', wing: '#eafaff' }, ice: { fuzz: '#a8dcf4', dark: '#3f4f8a', wing: '#fff6fb' } }, key: { d: 'dark', o: 'fuzz', w: 'wing', W: 'wing-' },
    parts: [
      { type: 'sprite', at: 'back', z: 'behind', view: 'front', mirror: true, dx: { big: 11, small: 9 }, dy: { big: 3, small: 3 }, grid: ['..www.', '.wwwww', 'wwwwwW', 'wwwwW.', '.WWW..'], small: ['.www', 'wwwW', 'wWW.'] },
      { type: 'draw', at: 'rump', view: 'side', draw(g) { const b = g.big; for (let i = 0; i < (b ? 4 : 3); i++) for (let j = -(b ? 1 : 0); j <= 1; j++) if (Math.abs(j) + i < (b ? 4 : 3)) g.px(-3 - i, (b ? 6 : 4) + j, 'dark'); } },
      { type: 'wrap', puff: 1, cover: { body: suit, front: .7, hind: .55 },
        paint: p => p.part !== 'body' ? 'dark' : (front(p) ? (p.a + 1) % 4 < 2 : out(p) % (p.big ? 6 : 4) < (p.big ? 3 : 2)) ? 'dark' : 'fuzz' },
      { type: 'draw', at: 'ground', view: SIDE, draw(g) { const o = geo(g), b = g.big, a = g.view === 'curl' ? (b ? 16 : 13) : b ? 11 : 9, x = o.x(a), y = o.y(a, 0), f = g.motion.flap ? 1 : 0;
        for (const [cx, cy, rx, ry, c] of b ? [[3, -4 + f, 2.4, 3.4, 'wing-'], [-1, -4 - f * 0 + f, 3, 4, 'wing']] : [[2, -3 + f, 1.6, 2.4, 'wing-'], [-1, -3 + f, 2, 2.8, 'wing']]) for (let j = -5; j < 5; j++) for (let i = -4; i < 5; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) g.px(x + cx + i - R(j * .4), y + cy + j, i < 0 && j < 0 && c === 'wing' ? 'wing++' : c); } },
      { type: 'sprite', at: 'headTop', z: 'hat', hood: true, dy: 1, grid: ['oo.....oo', 'oo.....oo', '.d.....d.', '..d...d..', '..d...d..', '...d.d...'], small: ['o...o', 'o...o', 'd...d', '.d.d.', '.d.d.'] }] },

  // green suit with a hood and a row of plates down the back
  { id: 'acc_dino_suit', name: 'Dinosaur suit', slot: 'torso', price: 960, note: 'Extinct? This one is asleep', ears: 'hide',
    colorways: { fern: { skin: '#6fbf5a', belly: '#f4eea0', spike: '#ff8f4a' }, lava: { skin: '#e8604a', belly: '#ffd98a', spike: '#6a3f6a' }, lagoon: { skin: '#4fb0c4', belly: '#dff6d9', spike: '#ffcf4a' }, plum: { skin: '#9a72d0', belly: '#ffd9ec', spike: '#6fd0b0' } }, key: { s: 'spike', S: 'spike-', l: 'spike+' },
    parts: [
      { type: 'wrap', puff: 1, cover: { body: suit, front: .8, hind: .8 },
        paint: p => {
          if (p.part !== 'body') return p.u > .6 ? 'skin--' : 'skin';
          if (front(p)) return p.c < 5 ? (row(p) % 2 ? 'belly-' : 'belly') : (p.a + p.c) % 5 === 0 ? 'skin-' : 'skin';
          if (p.c < (p.big ? 3 : 2) && p.view === 'side') return p.a % 3 === 0 ? 'belly--' : 'belly';
          const x = out(p) % 5, y = p.b; return (x === 2 && y === 5) || (x === 3 && y === 5) || (x === 2 && y === 6) || (x === 4 && y === 3) ? 'skin--' : 'skin'; } },
      { type: 'wrap', hood: true, puff: 1, edge: false, cover: { head: p => p.hy < 2 || p.c >= p.hw - (p.hy > 6 ? 1 : 0) }, paint: p => p.hy === 1 && p.c < p.hw - 1 ? 'belly' : 'skin' },
      { type: 'draw', at: 'ground', view: SIDE, draw(g) { const o = geo(g), b = g.big, h = b ? 4 : 3, step = b ? 5 : 4, from = g.view === 'curl' ? (b ? 12 : 10) : b ? 8 : 6; for (let a = o.n - (g.view === 'curl' ? 6 : 4), k = 0; a > from; a -= step, k++) for (let j = 0; j < h; j++) for (let i = -j; i <= (j >> 1); i++) g.px(o.x(a) - i - (h - 1 - j >> 1), o.y(a, 0) - 2 - h + 1 + j, i === -j ? 'spike-' : i === (j >> 1) ? 'spike+' : 'spike'); } },
      { type: 'sprite', at: 'headTop', z: 'hat', hood: true, dy: 0, grid: ['......l......', '.....lss.....', '.l...lssS..S.', 'lss.lssssS.sS'], small: ['....l....', '....ss...', 'l..lssS.S'] }] },

  // a big round pumpkin with the cat's legs under it
  { id: 'acc_pumpkin_costume', name: 'Pumpkin costume', slot: 'torso', price: 820, note: 'Doors are now a matter of planning',
    colorways: { orange: { rind: '#ff8f2f', leaf: '#5fa04a' }, ghost: { rind: '#f6ead0', leaf: '#8a9f6a' }, jade: { rind: '#6fae8a', leaf: '#c9a04a' }, plum: { rind: '#9a5fb8', leaf: '#8fcf5a' } }, key: { g: 'leaf', G: 'leaf-', l: 'leaf+' },
    parts: [
      { type: 'wrap', cover: { body: [0, .86] }, paint: 'rind' },
      { type: 'draw', at: 'ground', view: SIDE, draw(g) { const o = geo(g), b = g.big, curl = g.view === 'curl', c = curl ? (g.big ? o.n * .62 : o.n * .66) : o.n * .55, rx = curl ? o.n * .32 : o.n * .44, cy = curl ? o.m * .5 : o.m * .52, ry = o.m * .5 + (b ? 3 : 2);
        for (let i = -R(rx); i <= R(rx); i++) for (let y = -6; y < o.m + 5; y++) { if ((i / (rx + .4)) ** 2 + ((y - cy) / ry) ** 2 > 1) continue; const a = R(c + i), yy = o.y(R(c), y); if (yy >= (curl ? 0 : -1)) continue; g.px(o.x(a), yy, rib(-i / (rx + .5), y < cy - ry * .55 ? 1 : y > cy + ry * .5 ? -1 : 0)); } } },
      { type: 'draw', at: 'ground', view: 'front', draw(g) { const o = geo(g), b = g.big, top = o.loaf ? 2 : 3, end = o.n - (o.loaf ? 1 : b ? 3 : 2), cy = (top + end) / 2 + (b ? 1 : .5), rx = o.half + (o.loaf ? 1 : b ? 4 : 3), ry = (end - top) / 2 + 1;
        for (let j = top; j <= end; j++) for (let x = -rx; x <= rx; x++) if (Math.abs(x / (rx + .4)) ** 2.6 + Math.abs((j - cy) / ry) ** 2.6 <= 1) g.px(x, o.y(j), rib(x / (rx + .5), j < cy ? 1 : j > cy + ry * .5 ? -1 : 0)); } },
      { type: 'band', h: { big: 2, small: 1 }, paint: q => q.t === 0 ? 'leaf' : q.s % 4 < 2 ? 'leaf-' : null },
      { type: 'sprite', at: 'headTop', z: 'hat', hood: true, dy: 1, grid: ['...gG..', '...g...', '.llggG.', 'lg.g.gG'], small: ['..gG.', '..g..', 'lgggG'] }] },

  // puffy white suit with coloured rings, a chest panel and a glass bowl round the head
  { id: 'acc_space_suit', name: 'Space suit', slot: 'torso', price: 3200, note: 'One small nap for a cat',
    colorways: { white: { suit: '#eef2fa', ring: '#ff8a3f', panel: '#4f86d9', glass: '#d9f4ff' }, orange: { suit: '#ff9a4a', ring: '#fff6ea', panel: '#4f86d9', glass: '#d9f4ff' }, mint: { suit: '#c4efdf', ring: '#e8607f', panel: '#6a5fb8', glass: '#fff4d9' }, night: { suit: '#6a72a8', ring: '#ffd24a', panel: '#f0705a', glass: '#e4e0ff' } },
    parts: [
      { type: 'wrap', puff: 1, cover: { body: suit, front: .9, hind: .9 },
        paint: p => {
          if (p.part !== 'body') return p.u > .3 && p.u < .65 ? 'ring' : p.u >= .65 ? 'suit-' : 'suit';
          const b = p.big, r = row(p);
          if (front(p)) { if (p.c < 5 && r > 0 && r < 4) return r === 2 && p.c * p.side === -2 ? 'ring' : r === 2 && p.c * p.side === 1 ? 'glass' : p.c === 4 ? 'panel-' : 'panel'; return p.c === 7 ? 'suit--' : 'suit'; }
          const e = out(p); if (e === (b ? 6 : 4)) return 'ring'; if (b ? e > 1 && e < 5 && p.b > 3 && p.b < 7 : e > 0 && e < 3 && p.b > 2 && p.b < 5) return p.b === 4 ? 'panel+' : p.b === 5 && b ? 'glass' : 'panel';
          return p.b === (b ? 7 : 5) ? 'suit-' : 'suit'; } },
      { type: 'draw', at: 'ground', view: SIDE, draw(g) { const o = geo(g), b = g.big, a0 = g.view === 'curl' ? (b ? 13 : 11) : b ? 9 : 7, w = b ? 5 : 3, h = b ? 4 : 3; for (let i = 0; i < w; i++) for (let y = -h; y < (b ? 3 : 1); y++) g.px(o.x(a0 + i), o.y(a0 + 1, y), y === -h ? 'suit+' : y === -1 ? 'ring' : i === w - 1 ? 'suit-' : 'suit'); } },
      { type: 'band', h: { big: 2, small: 1 }, paint: q => q.t ? 'ring-' : 'ring' },
      { type: 'draw', at: 'eyes', z: 'overHat', hood: true, outline: false, draw(g) { const rx = g.big ? 11 : 10, ry = g.big ? 10.5 : 9.5, cy = g.big ? -1 : -1;
        for (let y = -13; y < 13; y++) for (let x = -13; x <= 13; x++) { const d = (x / rx) ** 2 + ((y - cy) / ry) ** 2, e = ((Math.abs(x) + 1) / rx) ** 2 + ((Math.abs(y - cy) + 1) / ry) ** 2; if (d <= 1 && e > 1.03 && y < (g.big ? 5 : 4)) g.px(x, y, x < 0 && y < 0 ? 'glass+' : 'glass-'); }
        for (const [x, y] of g.big ? [[-8, -5], [-7, -6], [-6, -7], [-8, -4]] : [[-7, -4], [-6, -5], [-7, -3]]) g.px(x, y, 'glass++'); } }] },
];
