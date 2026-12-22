// Coat parts. The first entry of every list is the plain default that broken recipes fall back to.
import { stripes, ellipse, tile } from '../kit.js';

// base is the main fur. Optional: shade, light, mark (stripes, points), mark2 (third colour), white, muzzle, outline, nose, ear.
// mark and mark2 must both stand out from the base: every pattern uses them on every fur. On dark furs they are lighter than the base.
const furs = [
  { id: 'fur_ginger', name: 'Ginger', base: '#f2a04e', shade: '#dc8238', light: '#ffbf73', mark: '#cf6a26', mark2: '#8a4a2a', white: '#fff3e0', outline: '#5a2a22' },
  { id: 'fur_silver', name: 'Silver', base: '#a6abba', shade: '#888da0', light: '#c4c8d4', mark: '#5f6478', mark2: '#3d4054', white: '#f6f3f4', outline: '#2f2f44' },
  { id: 'fur_ink', name: 'Ink black', base: '#3d3852', shade: '#2d2940', light: '#5a5375', mark: '#6f678f', mark2: '#e0914e', white: '#fff6ee', outline: '#15121f' },
  { id: 'fur_slate', name: 'Slate blue', base: '#8492b0', shade: '#6b7797', light: '#a3b0ca', mark: '#4a5479', mark2: '#d9b48f', white: '#f4f6fb', outline: '#2a2f4a' },
  { id: 'fur_snow', name: 'Snow', base: '#fff8f0', shade: '#e3d5d6', light: '#ffffff', mark: '#f0964a', mark2: '#4a4056', white: '#ffffff', outline: '#54404f' },
  { id: 'fur_cream', name: 'Cream', base: '#f6e4c8', shade: '#dcc2a2', light: '#fff5e2', mark: '#6b4a42', mark2: '#c98f5a', white: '#fffaf2', outline: '#3a2428' },
  { id: 'fur_red', name: 'Fox red', base: '#d96a34', shade: '#bb5129', light: '#f08c50', mark: '#93361f', mark2: '#ffcf94', white: '#fff1e2', outline: '#4a1c1e' },
  { id: 'fur_golden', name: 'Golden', base: '#e8b85f', shade: '#cc9343', light: '#fbd78a', mark: '#8c5528', mark2: '#4f3124', white: '#fff6e0', outline: '#472a20' },
  { id: 'fur_apricot', name: 'Apricot', base: '#ffd2a4', shade: '#efb07e', light: '#ffe6c6', mark: '#e58f56', mark2: '#a85c44', white: '#fffaf0', outline: '#683a34' },
  { id: 'fur_cinnamon', name: 'Cinnamon', base: '#c98259', shade: '#ad6746', light: '#e3a378', mark: '#874630', mark2: '#f5d3a6', white: '#fff3e6', outline: '#43211f' },
  { id: 'fur_brown', name: 'Forest brown', base: '#a88361', shade: '#8a674b', light: '#c5a17c', mark: '#553c30', mark2: '#e8ad68', white: '#faf0e2', outline: '#33211f' },
  { id: 'fur_chocolate', name: 'Chocolate', base: '#744d3f', shade: '#5c3a32', light: '#936655', mark: '#b07f60', mark2: '#f0c08c', white: '#fff2e4', outline: '#2c1719' },
  { id: 'fur_fawn', name: 'Fawn', base: '#dfc3a8', shade: '#c5a287', light: '#f1dbc4', mark: '#a47a62', mark2: '#6f4f48', white: '#fff9f0', outline: '#4a3233' },
  { id: 'fur_lilac', name: 'Lilac', base: '#cdbcc6', shade: '#b19ead', light: '#e3d6dd', mark: '#8d7590', mark2: '#fff0da', white: '#fffafa', outline: '#41334a' },
  { id: 'fur_smoke', name: 'Smoke', base: '#77718a', shade: '#5f5973', light: '#9791a9', mark: '#46405a', mark2: '#d9b48f', white: '#f5f1f3', outline: '#262238' },
  { id: 'fur_ivory', name: 'Ivory', base: '#f4ede4', shade: '#d8cdcb', light: '#fffaf2', mark: '#7482a6', mark2: '#e6ad84', white: '#ffffff', outline: '#3c3a55' },
  // dreamy ones
  { id: 'fur_mint', name: 'Mint dream', base: '#abe6c8', shade: '#82cbac', light: '#cdf6de', mark: '#46a58a', mark2: '#fff0a0', white: '#fbfff4', outline: '#235048' },
  { id: 'fur_candy', name: 'Candy pink', base: '#ffbdd2', shade: '#ee97b8', light: '#ffd9e4', mark: '#e0628f', mark2: '#a072d8', white: '#fff9f6', outline: '#6e2f56', nose: '#d94a7a', ear: '#ff86a9' },
  { id: 'fur_lavender', name: 'Lavender', base: '#cbb8f4', shade: '#ab95df', light: '#e2d5ff', mark: '#8464cc', mark2: '#ff9fcb', white: '#fdf9ff', outline: '#3d2c6a' },
  { id: 'fur_night', name: 'Starry night', base: '#39427f', shade: '#2a3164', light: '#5561a6', mark: '#6474cb', mark2: '#ffe08a', white: '#f4f3ff', outline: '#131632' },
];

// ---------- helpers for patterns ----------
// A symmetric face as text: one row per row of the skull, first letter is the middle, the last the cheek. Eyes are columns 3 to 5, rows 3 to 6 (small: 3 to 5).
const face = (p, big, small) => { const ch = (p.big ? big : small)[p.hy]?.[Math.min(p.c, p.hw)]; return ch && ch !== '.' ? ch : 'b'; };
const leg = p => p.part === 'front' || p.part === 'hind';
const round = p => p.view === 'curl';
// Bars around legs that are long enough for them
const bars = (p, k = 's') => p.n > 3 ? (p.d === 3 || p.d === 5 ? k : 'b') : p.d === 2 ? k : 'b';
// Flank coordinates that work in every view: x runs from the shoulder to the rump, y from the spine down
const flank = p => p.view === 'front' ? [p.c * p.side, p.a] : [p.a, p.b];
const blot = (x, y) => Math.sin(x * .83 + 1.3) * Math.cos(y * .9 - .4) + .55 * Math.sin(x * .47 - y * .71 + 2.1);

// The swirl on the flank of a classic tabby, shoulder on the left, rump on the right
const SWIRL = ['..ssssss..', '.ssssssss.', 'ss......ss', 's..sss..ss', 's.ss.ss.ss', 's.ss....ss', '...sssss..'];
const SWIRL_S = ['.sssss.', 's.....s', 's.ss..s', 's..s..s', '...sss.'];
// Small pictures for the chest side of a sitting cat: columns 5 to 7 from the middle, starting at row 7
const badge = (p, rows, k) => p.big && !p.chest && rows[p.a - Math.round(p.n * .52)]?.[p.c - 5] === 's' ? k : 'b';

// One small picture on the hip, for kittens and young cats whose head covers the rest of the back
const one = (p, rows, k) => rows[p.b - (round(p) ? 1 : p.n > 14 ? 2 : 3)]?.[p.a - p.n + (round(p) ? (p.n > 20 ? 9 : 7) : p.n > 14 ? 6 : 5)] === 's' ? k : 'b';

// paint(p) answers a colour letter: b base, l light, d shade, s mark, t second mark (or nothing for base)
const patterns = [
  { id: 'pat_solid', name: 'Solid', paint: () => 'b' },
  { id: 'pat_tabby', name: 'Tabby', paint(p) {
    if (p.part === 'head') return (p.c === 0 && p.hy < 3) || (p.c === 3 && p.hy < 2) || (p.c >= p.hw - 1 && (p.hy === 4 || p.hy === 6)) ? 's' : 'b';
    if (p.part === 'tail') return Math.floor(p.u * 6) % 2 ? 's' : 'b';
    if (p.part === 'body') return p.view === 'front' ? (p.c > 4 && p.a % 4 > 1 && !p.chest ? 's' : 'b') : (stripes(p.a, 'ssbbb') === 's' && p.v < (Math.floor(p.a / 5) % 2 ? .64 : .5) ? 's' : 'b');
  } },
  { id: 'pat_calico', name: 'Calico', paint(p) {
    if (p.part === 'head' || p.part === 'ear') return p.hy > 3 && p.part === 'head' ? 'b' : p.hx < -1 - Math.max(0, p.hy - 1) ? 's' : p.hx > 1 + Math.max(0, p.hy) || (p.part === 'ear' && p.hx > 0) ? 't' : 'b';
    if (p.part === 'tail') return p.u > .5 ? 't' : 's';
    if (p.part === 'body' && p.view === 'front') return p.side < 0 && ellipse(p.c, p.u, 8, .45, 5, .3) ? 's' : p.side > 0 && ellipse(p.c, p.u, 8, .7, 4, .24) ? 't' : 'b';
    if (p.part === 'body') return ellipse(p.u, p.v, .72, .2, .24, .5) ? 's' : ellipse(p.u, p.v, .26, .1, .17, .42) ? 't' : 'b';
  } },
  { id: 'pat_points', name: 'Points', slimEyes: true, muzzle: 's+', paint(p) {
    if (p.part === 'ear' || p.part === 'tail') return 's';
    if (p.part === 'head') return ellipse(p.hx, p.hy, 0, 5.8, p.big ? 6.4 : 5.6, 4.2) ? 's' : 'b';
    if (p.part === 'front' || p.part === 'hind') return p.u > .25 ? 's' : 'b';
  } },
  { id: 'pat_mackerel', name: 'Tiger stripes', paint(p) {
    if (p.part === 'ear') return 'b';
    if (p.part === 'head') return face(p, ['s.s..s...', 's.s..s...', '.s.......', '.........', '.......ss', '.........', '......sss', '.........', '......ss.'], ['s.s..s..', 's..s....', '........', '......ss', '........', '.....sss', '........', '.....ss.']);
    if (p.part === 'tail') return p.u > .88 || p.a % 3 === 0 ? 's' : 'b';
    if (leg(p)) return bars(p);
    if (p.view === 'front') return p.c > 3 && p.a % 3 === 1 && !p.chest ? 's' : 'b';
    if (p.b === 0) return 's';
    return (p.a + (p.b > p.n * .22 ? 1 : 0)) % 3 === 0 && p.c > (p.a % 2 ? 1 : 2) ? 's' : 'b';
  } },
  { id: 'pat_classic', name: 'Swirled tabby', paint(p) {
    if (p.part === 'ear') return 'b';
    if (p.part === 'head') return face(p, ['ss.ss....', 's..ss....', 's...s....', '.........', '.......ss', '........s', '.........', '......sss', '......s..'], ['ss.ss...', 's...s...', '........', '......ss', '.......s', '........', '.....sss', '.....s..']);
    if (p.part === 'tail') return p.u > .82 || p.u > .2 && p.u < .38 || p.u > .52 && p.u < .7 ? 's' : 'b';
    if (leg(p)) return bars(p);
    if (p.view === 'front') { const r = Math.hypot(p.c - (p.w + 1), (p.a - p.n * .62) * 1.1); return p.chest ? 'b' : r < 1.6 || r > 3 && r < 5 && p.c > 3 ? 's' : 'b'; }
    const x = p.a - Math.round(p.n * (round(p) ? .56 : p.big ? .5 : .55)), y = p.b - (p.big ? 2 : 1);
    if (p.b === 0) return 's';
    if (x < -1) return p.a > 2 && p.a % 4 < 2 && p.c > 2 ? 's' : 'b';
    return (p.big ? SWIRL : SWIRL_S)[y]?.[x] === 's' ? 's' : 'b';
  } },
  { id: 'pat_spots', name: 'Spotted', paint(p) {
    if (p.part === 'ear') return p.hy === 0 ? 's' : 'b';
    if (p.part === 'head') return face(p, ['s..s.....', 's..s..s..', '.........', '.........', '.......ss', '.........', '.......s.', '......s..'], ['s..s....', 's..s....', '........', '......ss', '........', '......s.', '.....s..']);
    if (p.part === 'tail') return p.u > .84 || p.a % 4 < 2 && p.a > 1 ? 's' : 'b';
    if (leg(p)) return bars(p);
    if (p.view === 'front') return !p.chest && p.c > 3 && p.a % 3 < 2 && (p.c + (Math.floor(p.a / 3) % 2 ? 1 : 0)) % 4 < 2 ? 's' : 'b';
    const row = Math.floor((p.b - 1) / 3); return p.b > 0 && p.c > 1 && (p.b - 1) % 3 < 2 && (p.a + [1, 4, 2, 0][row]) % 5 < 2 ? 's' : 'b';
  } },
  { id: 'pat_rosette', name: 'Rosettes', paint(p) {
    const T = ['.ss...', 'sdds..', 'sdd...', '.ss...'], key = { '.': 'b', s: 's', d: 'd' };
    if (p.part === 'ear') return p.hy === 0 ? 's' : 'b';
    if (p.part === 'head') return face(p, ['s.s..s...', 's..s.s...', '.........', '.........', '.......ss', '........s', '.........', '......sss', '......s..'], ['s.s..s..', 's..s....', '........', '......ss', '........', '........', '.....sss']);
    if (p.part === 'tail') return p.u > .84 || p.a % 4 < 2 && p.a > 1 ? 's' : 'b';
    if (leg(p)) return bars(p);
    const [x, y] = flank(p), row = Math.floor(y / 4);
    if (p.view === 'front') return p.chest || p.c < 4 ? 'b' : tile(p.c + 2 + (row % 2 ? 1 : 0), y, T, key);
    return tile(x + (row % 2 ? 3 : 0), y, T, key);
  } },
  { id: 'pat_ticked', name: 'Ticked', paint(p) {
    const speck = (x, y) => { const k = (x * 2 + y * 3) % 7; return k === 0 ? 'd' : k === 3 ? 'l' : 'b'; };
    if (p.part === 'ear') return p.hy < 2 ? 's' : 'b';
    if (p.part === 'head') { const f = face(p, ['d.d......', 'd.d......', '.........', '.........', '.......d.', '.........', '......d..'], ['d.d.....', 'd.......', '........', '......d.', '........', '.....d..']); return f !== 'b' ? f : p.hy < 3 ? speck(p.hx + 20, p.hy) : 'b'; }
    if (p.part === 'tail') return p.u > .8 ? 's' : speck(p.a, p.v > .5 ? 1 : 0);
    if (leg(p)) return p.d === 0 ? 'l' : 'b';
    if (p.view === 'front') return p.c < 4 ? 'b' : speck(p.c + (p.side > 0 ? 3 : 0), p.a);
    return p.b === 0 ? (p.a % 2 ? 's' : 'd') : p.belly ? 'l' : speck(p.a, p.b);
  } },
  { id: 'pat_tortie', name: 'Tortoiseshell', paint(p) {
    const f = (x, y) => { const v = blot(x, y); return v > .42 ? 't' : v < -.72 ? 's' : 'b'; };
    if (p.part === 'ear') return p.side < 0 ? 't' : 'b';
    if (p.part === 'head') return p.hx < 0 ? (p.hy < 3 && p.hx > -7 || p.hy === 3 && p.hx > -3 ? 't' : p.hy > 5 && p.hx < -5 ? 's' : 'b') : p.hx === 0 ? (p.hy < 2 ? 't' : 'b') : p.hy > 4 && p.hx > 2 && p.hx < p.hw + 9 ? (p.hy > 5 || p.hx > 5 ? 't' : 'b') : p.hy < 2 && p.hx > 3 && p.hx < 6 ? 's' : 'b';
    if (p.part === 'tail') return [0, 't', 0, 's', 't', 0, 0, 't'][Math.floor(p.u * 7.9)] || 'b';
    if (leg(p)) return (p.side < 0 || p.part === 'hind') && p.d < 2 ? 't' : 'b';
    const [x, y] = flank(p); return f(x + (p.view === 'front' ? 11 : 0), y);
  } },
  { id: 'pat_harlequin', name: 'Harlequin patches', slimEyes: true, paint(p) {
    if (p.part === 'ear') return p.side < 0 ? 't' : 's';
    if (p.part === 'head') return ellipse(p.hx, p.hy, 5.5, 3.5, 4.2, 5) ? 's' : p.hx < -2 && p.hy < 2 ? 't' : 'b';
    if (p.part === 'tail') return p.u < .4 ? 't' : p.u < .75 ? 's' : 'b';
    if (p.part === 'hind') return p.view === 'side' && p.near && p.d > 1 ? 't' : 'b';
    if (leg(p)) return 'b';
    if (p.view === 'front') return p.side > 0 ? (ellipse(p.c, p.u, 8, .75, 4.6, .34) ? 't' : 'b') : ellipse(p.c, p.u, 8, .4, 4.6, .24) ? 's' : 'b';
    return p.u > .74 && p.v < .9 ? 't' : ellipse(p.u, p.v, .48, .25, .2, .62) ? 's' : 'b';
  } },
  { id: 'pat_mitted', name: 'Mitted points', slimEyes: true, muzzle: 'w', paint(p) {
    if (p.part === 'ear' || p.part === 'tail') return 's';
    if (p.part === 'head') return p.hy > 6 - (p.big ? 0 : 1) && p.c < 4 || p.c === 0 && p.hy > 0 ? 'w' : ellipse(p.hx, p.hy, 0, 5, p.big ? 6.6 : 5.8, 4.4) ? 's' : 'b';
    if (leg(p)) return p.d < 2 ? 'w' : 's';
    if (p.chest) return 'w';
    if (p.view !== 'front') return p.belly ? 'w' : p.u > .8 && p.b < 3 ? 'd' : 'b';
  } },
  { id: 'pat_saddle', name: 'Saddle', paint(p) {
    if (p.part === 'ear' || p.part === 'tail') return 's';
    if (p.part === 'head') return p.hy < 3 - (p.c < 2 ? 2 - p.c : 0) || p.c > p.hw - 2 && p.hy < 5 ? 's' : 'b';
    if (leg(p)) return 'b';
    if (p.view === 'front') return p.c > 5 && p.u > .3 && p.u < .82 ? 's' : 'b';
    return p.b < p.w * .58 - (p.u < .3 ? (.3 - p.u) * 14 : 0) - (p.u > .9 ? 1 : 0) ? 's' : 'b';
  } },
  { id: 'pat_mask', name: 'Little mask', slimEyes: true, paint(p) {
    if (p.part === 'ear') return 's';
    if (p.part === 'head') return p.hy < (p.big ? 7 : 6) - (p.c < 2 ? 2 : p.c > 6 ? 1 : 0) ? 's' : 'b';
    if (p.part === 'tail') return p.u < .82 ? 's' : 'b';
    if (leg(p)) return p.d > 2 ? 's' : 'b';
    if (p.view === 'front') return p.c > 3 && p.a < p.n * .8 ? 's' : 'b';
    return p.c > 2 ? 's' : 'b';
  } },
  { id: 'pat_split', name: 'Two faces', slimEyes: true, paint(p) {
    if (p.part === 'ear' || p.part === 'head') return p.hx < 0 ? 't' : 'b';
    if (p.part === 'tail') return p.u > .45 ? 'b' : 't';
    if (leg(p)) return (p.view === 'side' ? p.part === 'hind' : p.side < 0) ? 't' : 'b';
    if (p.view === 'front') return p.side < 0 ? 't' : 'b';
    return p.u + (p.b % 4 < 2 ? 0 : .06) > .64 ? 't' : 'b';
  } },
  { id: 'pat_hearts', name: 'Hearts', paint(p) {
    const H = ['.s.s..', 'sssss.', '.sss..', '..s...', '......'], key = { '.': 'b', s: 's' };
    if (p.part === 'ear') return 'b';
    if (p.part === 'head') return face(p, ['.ss......', 'sss......', 'ss.......', 's........'], ['.s......', 'ss......', 's.......']);
    if (p.part === 'tail') return p.u > .8 || p.u > .4 && p.u < .52 ? 's' : 'b';
    if (leg(p)) return 'b';
    if (p.view === 'front') return badge(p, ['s.s', 'sss', '.s.'], 's');
    if (!p.big) return one(p, ['.s.s.', 'sssss', '.sss.', '..s..'], 's');
    const row = Math.floor((p.b - 1) / 5); return p.b < 1 || p.c < 1 ? 'b' : tile(p.a + (row ? 3 : 0), p.b - 1, H, key);
  } },
  { id: 'pat_stars', name: 'Stars', paint(p) {
    const T = ['.t....', 'ttt...', '.t....', '....t.', '......'], key = { '.': 'b', t: 't' };
    if (p.part === 'ear') return 'b';
    if (p.part === 'head') return face(p, ['t........', 'tt.......', 't........', '.........', '.........', '.........', '.........', '.......t.'], ['t.......', 'tt......', 't.......']);
    if (p.part === 'tail') return p.u > .8 || p.a % 5 === 2 && p.v < .4 ? 't' : 'b';
    if (leg(p)) return 'b';
    if (p.view === 'front') return badge(p, ['.s.', 'sss', '.s.'], 't');
    if (!p.big) return one(p, ['..s..', '.sss.', '..s..', '....s', 's....'], 't');
    return p.b < 1 ? 'b' : tile(p.a + (p.b > 5 ? 3 : 0), p.b - 1, T, key);
  } },
];

// paint(p) answers true where the fur is white. muzzle: true makes the muzzle white too.
const paws = p => (p.part === 'front' || p.part === 'hind') && p.d < 2;
const bib = p => p.part === 'body' && p.chest;
const blaze = p => p.part === 'head' && (p.hy >= 3 ? p.c <= (p.hy - 3) * .8 : p.c === 0);
const under = p => p.part === 'body' && (p.view === 'front' ? p.c < 5 && p.a > 2 : p.v > .62 && p.u < .92);
const whites = [
  { id: 'white_none', name: 'No white', paint: () => false },
  { id: 'white_socks', name: 'White belly and socks', muzzle: true, paint: p => paws(p) || p.belly && p.view !== 'front' || p.part === 'body' && p.view === 'front' && p.chest },
  { id: 'white_tuxedo', name: 'Tuxedo', muzzle: true, paint: p => paws(p) || p.part === 'body' && p.chest || p.part === 'head' && p.hy >= 3 && p.c <= (p.hy - 3) * .8 || p.part === 'tail' && p.u > .8 },
  { id: 'white_chest', name: 'White chest', paint: bib },
  { id: 'white_paws', name: 'White paws', paint: paws },
  { id: 'white_blaze', name: 'White blaze', muzzle: true, paint: blaze },
  { id: 'white_tip', name: 'White tail tip', paint: p => p.part === 'tail' && p.u > .74 },
  { id: 'white_belly', name: 'White tummy', muzzle: true, paint: p => under(p) || p.part === 'head' && p.hy > p.n - 3 && p.c < 5 },
  { id: 'white_bib', name: 'Full bib and stockings', muzzle: true, paint: p => leg(p) || bib(p) || under(p) || blaze(p) || p.part === 'head' && p.hy > 5 },
  { id: 'white_van', name: 'Van', muzzle: true, paint: p => leg(p) || p.part === 'body' || p.part === 'head' && (p.hy > 2 || p.c < 2) },
];

const eyes = [
  { id: 'eye_green', name: 'Green', color: '#7ed957' }, { id: 'eye_amber', name: 'Amber', color: '#f4c04a' }, { id: 'eye_blue', name: 'Blue', color: '#4fb4ff' },
  { id: 'eye_copper', name: 'Copper', color: '#e8823c' }, { id: 'eye_lemon', name: 'Lemon', color: '#f6ea62' }, { id: 'eye_hazel', name: 'Hazel', color: '#b8a04a' },
  { id: 'eye_emerald', name: 'Emerald', color: '#2fc48a' }, { id: 'eye_aqua', name: 'Aqua', color: '#5fe0dc' }, { id: 'eye_ice', name: 'Ice blue', color: '#b4e4ff' },
  { id: 'eye_sapphire', name: 'Sapphire', color: '#4f7cf0' }, { id: 'eye_violet', name: 'Violet', color: '#a77be8' }, { id: 'eye_rose', name: 'Rose', color: '#ff86ae' },
];

// The left ear; the right one is its mirror image. b fur, i inner ear, l light tuft, d shade.
// The bottom row lies on the top row of the skull. big is for adult and senior, small for kitten and young. dx, dy shift it.
const ears = [
  { id: 'ear_upright', name: 'Upright', big: ['..b...', '.bbb..', '.bibb.', '.biibb', '.biibb'], small: ['..b..', '.bbb.', '.bibb', '.biib'] },
  { id: 'ear_fold', name: 'Folded', big: ['..bbb.', '.bbbbb', '.dddbb'], small: ['.bbb.', '.ddbb'] },
  { id: 'ear_curl', name: 'Curled back', big: ['bb....', 'bbb...', '.bib..', '.biib.', '.biibb'], small: ['bb...', '.bb..', '.bib.', '.biib'] },
  { id: 'ear_tuft', name: 'Tufted', big: ['.l....', '.lb...', '.bbb..', '.bilb.', '.bilbb', '.biibb'], small: ['.l...', '.lb..', '.bbb.', '.bilb', '.biib'] },
  { id: 'ear_large', name: 'Large', dx: -1, big: ['.b.....', '.bbb...', '.bibb..', '.biibb.', '.biiibb', '.biiibb'], small: ['.b....', '.bbb..', '.biib.', '.biibb', '.biibb'] },
  { id: 'ear_round', name: 'Small and round', big: ['..bb..', '.bibb.', '.biibb'], small: ['.bb..', '.bib.', '.bibb'] },
];

// len stretches the tail, fat is extra thickness in pixels at [root, middle, tip]
// curl(t) moves the line of the tail: t runs from 0 at the root to 1 at the tip, the answer is [right, down] in pixels
const hook = (t, A) => { const s = Math.max(0, (t - .5) * 2), k = A.big ? 1 : .7; return [6 * k * s * s, -7 * k * Math.sin(s * 1.5)]; };
const kink = (t, A) => { const s = Math.min(1, Math.max(0, (t - .5) * 9)) * (A.big ? 4 : 3); return [s, -s * .7]; };
const tails = [
  { id: 'tail_long', name: 'Long', len: 1 },
  { id: 'tail_plume', name: 'Plume', len: 1, fat: [0, 2, 2] },
  { id: 'tail_bob', name: 'Bobtail', len: .32, fat: [1, 1, 1] },
  { id: 'tail_curl', name: 'Curly', len: .85, curl: hook },
  { id: 'tail_kink', name: 'Kinked', len: .95, curl: kink },
  { id: 'tail_thin', name: 'Slender', len: 1.15, fat: [0, -.7, -.7] },
  { id: 'tail_pom', name: 'Pompom', len: .6, fat: [0, -1, 3] },
  { id: 'tail_stub', name: 'Tiny stub', len: .08, fat: [1, 1, 1] },
];

// cheek: extra pixels beside the head as [x, y] (x negative is outwards, y 0 is the chin row). body: true makes a shaggy belly and sides.
const fluffs = [
  { id: 'fluff_short', name: 'Short hair' },
  { id: 'fluff_long', name: 'Long hair', body: true, cheek: [[-1, -5], [-1, -3], [-1, -4], [-2, -4], [0, -1]] },
  { id: 'fluff_cheeks', name: 'Fluffy cheeks', cheek: [[-1, -4], [-1, -3], [-2, -3], [0, -1], [-1, -2]] },
  { id: 'fluff_ruff', name: 'Neck ruff', body: true, cheek: [[-1, -3], [-1, -2], [0, -1], [-1, -1], [-2, -1], [0, 0], [1, 0]] },
  { id: 'fluff_mane', name: 'Lion mane', body: true, cheek: [[-1, -7], [-1, -6], [-2, -5], [-1, -5], [-1, -4], [-2, -4], [-1, -3], [-2, -2], [-1, -2], [-2, -1], [-1, -1], [0, -1], [0, 0], [1, 0]] },
];

// Ready-made cats. Anything left out uses the first entry of its list.
const cat = (id, name, price, note, coat) => ({ id, name, price, note, coat });
const breeds = [
  cat('cat_orange_tabby', 'Orange tabby', 0, 'Everyone starts somewhere', { fur: 'fur_ginger', pattern: 'pat_tabby', white: 'white_socks', eyes: 'eye_green' }),
  cat('cat_grey_tabby', 'Grey tabby', 1200, 'Stripes, but in silver', { fur: 'fur_silver', pattern: 'pat_tabby', white: 'white_socks', eyes: 'eye_amber' }),
  cat('cat_black', 'Black cat', 1500, 'A small shadow', { fur: 'fur_ink', pattern: 'pat_solid', eyes: 'eye_amber' }),
  cat('cat_white', 'Fluffy white', 1900, 'More fluff than cat', { fur: 'fur_snow', pattern: 'pat_solid', eyes: 'eye_blue', tail: 'tail_plume', fluff: 'fluff_long' }),
  cat('cat_tuxedo', 'Tuxedo', 2400, 'Always dressed for dinner', { fur: 'fur_ink', pattern: 'pat_solid', white: 'white_tuxedo', eyes: 'eye_green' }),
  cat('cat_grey', 'Blue-grey', 2800, 'Big, calm and velvety', { fur: 'fur_slate', pattern: 'pat_solid', eyes: 'eye_amber' }),
  cat('cat_calico', 'Calico', 3400, 'Three colours, one opinion', { fur: 'fur_snow', pattern: 'pat_calico', white: 'white_none', eyes: 'eye_amber' }),
  cat('cat_siamese', 'Siamese', 4200, 'Blue eyes, lots to say', { fur: 'fur_cream', pattern: 'pat_points', eyes: 'eye_blue' }),
  cat('cat_tortie', 'Tortoiseshell', 1300, 'Painted with every brush at once', { fur: 'fur_ink', pattern: 'pat_tortie', eyes: 'eye_amber' }),
  cat('cat_manx', 'Manx', 1400, 'Left the tail at home', { fur: 'fur_brown', pattern: 'pat_mackerel', white: 'white_socks', eyes: 'eye_lemon', ears: 'ear_round', tail: 'tail_stub', fluff: 'fluff_cheeks' }),
  cat('cat_havana', 'Havana brown', 1600, 'Warm as a cup of cocoa', { fur: 'fur_chocolate', pattern: 'pat_solid', eyes: 'eye_green', ears: 'ear_large', tail: 'tail_thin' }),
  cat('cat_bobtail', 'Japanese bobtail', 1800, 'Brings luck and a pompom', { fur: 'fur_snow', pattern: 'pat_harlequin', eyes: 'eye_blue', tail: 'tail_pom' }),
  cat('cat_mau', 'Egyptian Mau', 2000, 'Born with polka dots', { fur: 'fur_silver', pattern: 'pat_spots', eyes: 'eye_emerald', tail: 'tail_thin' }),
  cat('cat_abyssinian', 'Abyssinian', 2200, 'Must see what is up there', { fur: 'fur_cinnamon', pattern: 'pat_ticked', white: 'white_none', eyes: 'eye_lemon', ears: 'ear_large', tail: 'tail_thin' }),
  cat('cat_curl', 'American Curl', 2300, 'Ears like little question marks', { fur: 'fur_fawn', pattern: 'pat_saddle', white: 'white_blaze', eyes: 'eye_aqua', ears: 'ear_curl', tail: 'tail_plume' }),
  cat('cat_russian_blue', 'Russian Blue', 2500, 'Quiet, polite, softly silver', { fur: 'fur_slate', pattern: 'pat_ticked', eyes: 'eye_emerald', ears: 'ear_large', tail: 'tail_thin' }),
  cat('cat_persian', 'Persian', 2700, 'Brushed twice, napped thrice', { fur: 'fur_apricot', pattern: 'pat_solid', white: 'white_chest', eyes: 'eye_copper', ears: 'ear_round', tail: 'tail_plume', fluff: 'fluff_mane' }),
  cat('cat_scottish_fold', 'Scottish Fold', 2900, 'A kind owl in a cat suit', { fur: 'fur_silver', pattern: 'pat_classic', white: 'white_chest', eyes: 'eye_copper', ears: 'ear_fold', fluff: 'fluff_cheeks' }),
  cat('cat_turkish_van', 'Turkish Van', 3100, 'Actually likes a swim', { fur: 'fur_red', pattern: 'pat_tabby', white: 'white_van', eyes: 'eye_amber', eyes2: 'eye_blue', tail: 'tail_plume', fluff: 'fluff_cheeks' }),
  cat('cat_birman', 'Birman', 3300, 'Four white gloves, always clean', { fur: 'fur_cream', pattern: 'pat_points', white: 'white_paws', eyes: 'eye_sapphire', tail: 'tail_plume', fluff: 'fluff_long' }),
  cat('cat_bengal', 'Bengal', 3500, 'Small leopard, large plans', { fur: 'fur_golden', pattern: 'pat_rosette', eyes: 'eye_green' }),
  cat('cat_maine_coon', 'Maine Coon', 3700, 'Gentle giant with ear tufts', { fur: 'fur_brown', pattern: 'pat_classic', white: 'white_chest', eyes: 'eye_amber', ears: 'ear_tuft', tail: 'tail_plume', fluff: 'fluff_ruff' }),
  cat('cat_ragdoll', 'Ragdoll', 3800, 'Melts when picked up', { fur: 'fur_ivory', pattern: 'pat_mitted', eyes: 'eye_blue', tail: 'tail_plume', fluff: 'fluff_long' }),
  cat('cat_two_face', 'Two-face', 3900, 'Two cats for the price of one', { fur: 'fur_ink', pattern: 'pat_split', eyes: 'eye_amber', eyes2: 'eye_blue' }),
  cat('cat_candy', 'Candy heart', 4000, 'Sweet right down to the tail', { fur: 'fur_candy', pattern: 'pat_hearts', white: 'white_chest', eyes: 'eye_violet', tail: 'tail_curl' }),
  cat('cat_starry', 'Starry night', 4200, 'Make a wish, then a cuddle', { fur: 'fur_night', pattern: 'pat_stars', eyes: 'eye_ice', tail: 'tail_plume', fluff: 'fluff_cheeks' }),
];

export default { furs, patterns, whites, eyes, ears, tails, fluffs, breeds };
