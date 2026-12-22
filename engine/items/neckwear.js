// Collars, scarves and ties. Slot: neck. A band is the ring round the neck; strips and sprites hang from the throat.
import { stripes, noise } from '../kit.js';
import { GROUND } from '../core/pixels.js';

// ---------- helpers ----------
const UPRIGHT = ['walk', 'run', 'sit', 'loaf', 'play', 'jump', 'petted', 'groom', 'stretch', 'nibble'];
const mid = g => (g[0].length - 1) >> 1;
// A drawing whose TOP row starts at the throat. When the cat eats or sleeps the neck shows beside the head,
// so the drawing moves out sideways (e = eat, c = curled up) until it is no longer behind the head. alt: another drawing there.
const hang = ({ grid, small = grid, e, c, alt, altSmall, ...o }) => {
  const part = (g, s, more) => ({ type: 'sprite', at: 'throat', sep: true, ...o, grid: g, small: s, origin: { big: [mid(g), 0], small: [mid(s), 0] }, ...more });
  const G = alt || grid, S = altSmall || alt || small, out = k => k ?? { big: mid(G), small: mid(S) }, neg = k => typeof k === 'number' ? -k : { big: -k.big, small: -k.small };
  return [part(grid, small, { poses: UPRIGHT }), part(G, S, { poses: ['eat'], dx: neg(out(e)) }), part(G, S, { view: 'curl', dx: out(c) })];
};
// The visible neck line in every view. at(s, d): s along the neck, d away from it (down when upright, sideways when eating or asleep)
const neckLine = g => {
  const eat = g.pose === 'eat', curl = g.view === 'curl', m = g.big ? 7 : 6, floor = GROUND - 1 - g.spot.y;
  const lo = eat ? (g.big ? -5 : -4) : curl ? (g.big ? -3 : -2) : -m, hi = eat ? 1 : curl ? 3 : m;
  const at = eat ? (s, d) => [(s >= 1 ? 1 : 0) - d, s] : curl ? (s, d) => [d - (s >= 3 ? 1 : 0), s] : (s, d) => [s, d - (Math.abs(s) >= m ? 1 : 0)];
  const dot = (s, d, name) => { const [x, y] = at(s, d); if (y <= floor) g.px(x, y, name); };
  const xy = (x, y, name) => { if (y <= floor) g.px(x, y, name); };
  return { eat, curl, up: !eat && !curl, lo, hi, m, floor, at, dot, xy };
};
// how far a hanging thing is blown aside, f = 0 at the neck, 1 at the end
const blow = (g, f, amp = 1) => g.view !== 'side' || g.pose === 'eat' ? 0 : Math.round((g.motion.sway * .6 - g.motion.wind * .8) * amp * f ** 1.4);

const tie = q => { // knot, then a widening blade with a pointed end
  const half = q.t < 2 ? 1 : q.t === 2 ? 1 : q.t === q.len - 1 ? 0 : q.t === q.len - 2 ? 1 : 2; if (Math.abs(q.s - 2) > half) return null;
  return q.t === 0 ? 'silk++' : q.t === 1 ? 'silk-' : (q.s + q.t) % 4 === 0 ? 'stripe' : q.s > 2 ? 'silk-' : 'silk';
};
const fan = q => q.t === q.len - 1 ? (q.s % 2 ? null : 'two') : (q.t >> 1) % 2 ? 'two' : 'one';

export default [
  { id: 'acc_red_collar', name: 'Red collar', slot: 'neck', price: 70, note: 'The classic with a tag',
    colorways: { red: { strap: '#d93a4a', tag: '#ffd24a' }, green: { strap: '#3f9a5f', tag: '#e8ecf5' }, violet: { strap: '#7d56b8', tag: '#ffd24a' }, teal: { strap: '#2f9fa8', tag: '#ffb7c8' } },
    key: { y: 'tag', l: 'tag++', d: 'tag-', o: 'tag--' },
    parts: [
      { type: 'band', h: { big: 2, small: 1 }, paint: q => q.s % 4 === 1 && q.t === 0 ? 'strap++' : 'strap' },
      ...hang({ dy: 1, sway: 1, grid: ['.lyy.', 'lyyyd', 'yyoyd', 'yyyyd', '.ydd.'], small: ['lyy', 'yyd', '.d.'] })] },

  { id: 'acc_blue_collar', name: 'Blue bell collar', slot: 'neck', price: 90, note: 'You will hear them coming',
    colorways: { blue: { strap: '#3f74d9', bell: '#ffcf3f' }, red: { strap: '#d93a4a', bell: '#ffcf3f' }, lilac: { strap: '#a07be0', bell: '#e8ecf5' }, moss: { strap: '#6f9a45', bell: '#ff9f6a' } },
    key: { y: 'bell', h: 'bell++', d: 'bell-', o: 'bell!' },
    parts: [
      { type: 'band', h: { big: 2, small: 1 }, paint: 'strap' },
      ...hang({ dy: 1, sway: 1, grid: ['.hyy.', 'hyyyd', 'yyyyd', 'ooooo', 'yyoyd', '.ydd.'], small: ['.y.', 'hyy', 'yod'] })] },

  { id: 'acc_bow_tie', name: 'Bow tie', slot: 'neck', price: 140, note: 'For formal naps',
    colorways: { blue: { silk: '#5a86f0', dot: '#fff6ea' }, wine: { silk: '#a8324f', dot: '#ffc9b8' }, black: { silk: '#3a3648', dot: '#c9c4dc' }, gold: { silk: '#e6b43c', dot: '#a8432f' }, mint: { silk: '#3fae93', dot: '#fff0b0' } },
    key: { b: 'silk', l: 'silk++', d: 'silk-', D: 'silk--', o: 'dot' },
    parts: [
      { type: 'band', h: 1, paint: 'silk--' },
      ...hang({ grid: ['bb.......bb', 'bobb...bobb', 'bbbbDlDbbbb', 'bbobDbDbbob', 'bbbd...dbbb', 'dd.......dd'], small: ['bb...bb', 'bobDbob', 'dd...dd'], e: { big: 4, small: 3 }, c: { big: 5, small: 3 } })] },

  { id: 'acc_scarf', name: 'Knitted scarf', slot: 'neck', price: 230, note: 'Hand-knitted, slightly too long',
    colorways: { berry: { wool: '#e8485f', trim: '#fff0e0' }, forest: { wool: '#3f8f6a', trim: '#f3e6b8' }, night: { wool: '#4a5cab', trim: '#b9d4ff' }, honey: { wool: '#e89a34', trim: '#7a4636' } },
    parts: [
      { type: 'strip', at: 'throat', dx: { big: -3, small: -2 }, dy: 1, w: { big: 4, small: 3 }, len: { big: 8, small: 4 }, paint: q => q.t === q.len - 1 ? (q.s % 2 ? null : 'wool-') : stripes(q.t, ['wool', 'wool', 'trim']) + (q.s === q.n - 1 ? '-' : '') },
      { type: 'band', h: { big: 3, small: 2 }, sep: true, paint: q => stripes(q.s, ['wool', 'wool', 'trim', 'trim']) }] },

  { id: 'acc_stethoscope', name: 'Stethoscope', slot: 'neck', price: 480, note: 'Diagnosis: needs a treat',
    colorways: { teal: { tube: '#1f9e97', metal: '#c3cede', tip: '#3a3f58' }, navy: { tube: '#4460b8', metal: '#c3cede', tip: '#2f3350' }, burgundy: { tube: '#b03058', metal: '#d3cbd8', tip: '#4a2f45' }, rose: { tube: '#f07fa6', metal: '#e9c65e', tip: '#6a4152' }, plum: { tube: '#8a5cc8', metal: '#c3cede', tip: '#3a3058' } },
    parts: [
      { type: 'draw', at: 'throat', draw(g) {
        const N = neckLine(g), B = g.big, T = (x, y, n) => N.xy(x, y, n);
        const disc = (cx, top) => { const D = B ? ['.mmm.', 'mwwwd', 'mwwld', 'mwlld', '.ddd.'] : ['.hm.', 'hwld', 'mldd', '.dd.'], K = { h: 'metal+', m: 'metal', d: 'metal--', w: 'metal++', l: 'metal+' }; const y0 = N.up ? Math.min(top, N.floor - D.length + 1) : top; D.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && T(cx - 2 + i, y0 + j, K[c]))); };
        for (let s = N.lo; s <= N.hi; s++) { N.dot(s, 0, 'tube+'); if (B) N.dot(s, 1, 'tube'); }
        if (N.up) {
          const H = B ? 8 : 6, o = y => blow(g, y / H), v = (x, y, n) => T(x + o(y), y, n);
          for (let y = 1; y <= (B ? 3 : 2); y++) for (const x of B ? [-5, 4] : [-4, 3]) { v(x, y, 'tube+'); if (B) v(x + 1, y, 'tube-'); }
          for (const [x, y, n] of B ? [[-6, 4, 'metal+'], [-5, 4, 'metal+'], [-4, 4, 'metal'], [-3, 4, 'metal'], [-7, 5, 'metal++'], [-2, 5, 'metal'], [-7, 6, 'metal+'], [-2, 6, 'metal'], [-7, 7, 'tip+'], [-2, 7, 'tip']] : [[-5, 3, 'metal+'], [-4, 3, 'metal+'], [-3, 3, 'metal'], [-6, 4, 'metal++'], [-2, 4, 'metal'], [-6, 5, 'tip+'], [-2, 5, 'tip']]) v(x, y, n);
          disc((B ? 5 : 3) + o(B ? 6 : 4), B ? 4 : 3);
        } else if (N.eat) {
          for (let y = -1; y <= 3; y++) { T(B ? -4 : -3, y, 'tube+'); if (B) T(-3, y, 'tube-'); }
          T(-2, -1, 'tube'); disc(B ? -4 : -3, B ? 4 : 3);
        } else {
          for (let x = 1; x <= (B ? 9 : 5); x++) { T(x, B ? -3 : -2, 'tube+'); if (B) T(x, -2, 'tube'); }
          disc(B ? 10 : 6, B ? -1 : 0);
        }
      } }] },

  { id: 'acc_necktie', name: 'Office tie', slot: 'neck', price: 260, note: 'Has a meeting at nap o\'clock',
    colorways: { red: { silk: '#c9384f', stripe: '#ffd9a0', shirt: '#fff6ea' }, navy: { silk: '#3f569e', stripe: '#a9c8ff', shirt: '#fff6ea' }, green: { silk: '#2f8a68', stripe: '#f3d96a', shirt: '#e6f0ff' }, plum: { silk: '#7f4a9a', stripe: '#ffb3cf', shirt: '#fff6ea' } },
    key: { w: 'shirt', e: 'shirt-', k: 'silk', l: 'silk+', d: 'silk-', o: 'stripe' },
    parts: [
      { type: 'band', h: { big: 2, small: 1 }, paint: 'shirt' },
      ...hang({ dy: { big: 1, small: 0 }, grid: ['wwww...wwwe', '.wwww.wwwe.', '..www.wwe..'], small: ['wwww.wwwe', '.www.wwe.'], alt: ['wwwe', '.wwe', '..we'], altSmall: ['wwe', '.we'] }),
      { type: 'strip', at: 'throat', sep: true, w: 5, len: { big: 9, small: 7 }, loose: .8, poses: UPRIGHT, paint: tie },
      { type: 'strip', at: 'throat', dx: -3, sep: true, w: 5, len: { big: 8, small: 6 }, loose: .3, poses: ['eat'], paint: tie },
      ...hang({ alt: ['lk.kkkkokd.', 'lkkokkokkkd', 'lk.okkokkd.'], altSmall: ['l.kokk.', 'lkkokkd', 'l.okkd.'], grid: ['l'], dy: { big: 0, small: 0 } }).slice(2)] },

  { id: 'acc_bandana', name: 'Dotted bandana', slot: 'neck', price: 180, note: 'Rides at dawn, naps at noon',
    colorways: { red: { cloth: '#d8394a', dot: '#fff6ea' }, blue: { cloth: '#3f72c9', dot: '#fff6ea' }, mustard: { cloth: '#e2ab35', dot: '#7a3f35' }, mint: { cloth: '#4cb89a', dot: '#fff6ea' }, violet: { cloth: '#7f5cc0', dot: '#ffd86a' } },
    key: { c: 'cloth', l: 'cloth+', d: 'cloth-', o: 'dot' },
    parts: [
      ...hang({ dy: 1, sway: 1, grid: ['ccccccccccccc', '.cocccocccod.', '..cccccccdd..', '...cocccod...', '....ccccd....', '.....cod.....', '......d......'], small: ['ccccccccccc', '.cocccccod.', '..cccoccd..', '...cccdd...', '....cod....', '.....d.....'], alt: ['ccccccc', 'cocccod', 'ccccccd', '.cocod.', '..ccd..', '...d...'], altSmall: ['ccccc', 'cocod', '.ccd.', '..d..'] }),
      { type: 'band', h: 2, sep: true, paint: q => q.t === 1 && q.s % 4 === 2 ? 'dot' : q.t === 0 ? 'cloth+' : 'cloth' }] },

  { id: 'acc_snood', name: 'Chunky snood', slot: 'neck', price: 310, note: 'A hug that goes all the way round',
    colorways: { teal: { wool: '#3f9fa6' }, oat: { wool: '#ead9b8' }, plum: { wool: '#96588f' }, moss: { wool: '#7d9a4c' }, coral: { wool: '#f0776a' } },
    parts: [{ type: 'band', h: { big: 6, small: 3 }, wide: 1, shade: false, paint: q => {
      const fold = q.big ? 2 : 1; if (q.t === fold) return 'wool!';
      const row = q.t > fold ? q.t - fold - 1 : q.t, k = (q.s + (q.t > fold ? 4 - row : row)) % 4; return k === 3 ? 'wool-' : k === 0 ? 'wool++' : q.t === q.len - 1 ? 'wool' : 'wool+'; } }] },

  { id: 'acc_boa', name: 'Feather boa', slot: 'neck', price: 640, note: 'Sheds more than the cat',
    colorways: { pink: { plume: '#ff7fb4' }, violet: { plume: '#a274e6' }, lagoon: { plume: '#3fb8c4' }, cream: { plume: '#fff0d8' }, scarlet: { plume: '#e2405a' } },
    parts: [{ type: 'draw', at: 'throat', draw(g) {
      const N = neckLine(g), B = g.big, r = B ? 2 : 1, fluff = (x, y) => { const n = noise(x, y); return n > .72 ? 'plume++' : n > .45 ? 'plume+' : n > .2 ? 'plume' : 'plume-'; };
      const ball = (cx, cy, R) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.abs(x) + Math.abs(y) <= R + (R > 1 ? 1 : 0)) N.xy(cx + x, cy + y, y === R || x === R ? 'plume-' : fluff(x + cx * 3, y + cy)); };
      const tuft = (x, y, n) => N.xy(x, y, n);
      for (let s = N.lo; s <= N.hi; s += 2) { const [x, y] = N.at(s, 1); ball(x, y, r); }
      for (let s = N.lo; s <= N.hi; s += 3) { const [x, y] = N.at(s, r + 2); tuft(x, y, 'plume'); }
      if (N.curl) return;
      const L = B ? 9 : 6; for (const sx of N.eat ? [-3] : B ? [-5, 5] : [-4, 4]) for (let y = 2; y <= L; y += 1) { const x = sx + blow(g, y / L, 1.3), w = (y + (sx > 0 ? 1 : 0)) % 2 ? r : r - 1; for (let i = -w; i <= w; i++) N.xy(x + i, y, i === w ? 'plume-' : fluff(i + sx, y)); }
    } }] },

  { id: 'acc_pearls', name: 'Pearl necklace', slot: 'neck', price: 880, note: 'From an oyster who approved',
    colorways: { white: { pearl: '#f4ecf0', gem: '#3f9fe0' }, pink: { pearl: '#ffc4d2', gem: '#e0487a' }, dusk: { pearl: '#9aa3c8', gem: '#ffd24a' }, gold: { pearl: '#f5d67a', gem: '#3fae7f' } },
    key: { g: 'gem', h: 'gem++', G: 'gem-' },
    parts: [{ type: 'draw', at: 'throat', draw(g) {
      const N = neckLine(g), B = g.big, pearl = (x, y) => { N.xy(x, y, 'pearl++'); N.xy(x + 1, y, 'pearl'); N.xy(x, y + 1, 'pearl'); N.xy(x + 1, y + 1, 'pearl--'); };
      const list = N.up ? (B ? [[-8, -1], [-6, 1], [-4, 3], [-1, 4], [2, 3], [5, 1], [7, -1]] : [[-6, -1], [-4, 1], [-1, 2], [2, 1], [4, -1]])
        : N.eat ? (B ? [[-1, -6], [-3, -3], [-5, 0], [-3, 3]] : [[-1, -4], [-3, -1], [-2, 2]]) : B ? [[1, -6], [3, -3], [4, 0], [2, 2]] : [[1, -4], [3, -1], [1, 2]];
      for (const [x, y] of list) pearl(x + (N.up ? blow(g, Math.max(0, y) / 6, .4) : 0), y);
      if (!N.up) { const [x, y] = N.eat ? (B ? [-8, 2] : [-6, 0]) : B ? [7, 0] : [6, -1]; if (B) ['ghg', 'ggG', '.G.'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && N.xy(x + i, y + j, { g: 'gem', h: 'gem++', G: 'gem-' }[c]))); }
    } },
      { ...hang({ dy: 6, sway: .3, grid: ['ghg', 'ggG', '.G.'], small: ['.'] })[0], ages: ['adult', 'senior'] }] },

  { id: 'acc_medal', name: 'Gold medal', slot: 'neck', price: 750, note: 'First place in sitting',
    colorways: { gold: { gold: '#ffc93a', ribbon: '#3f6fd0', edge: '#fff6ea' }, silver: { gold: '#cfd8e8', ribbon: '#d8405a', edge: '#fff6ea' }, bronze: { gold: '#d98a52', ribbon: '#3f9a6a', edge: '#ffe9a8' }, royal: { gold: '#ffc93a', ribbon: '#8a4fb0', edge: '#ffd0e4' } },
    key: { r: 'ribbon', R: 'ribbon-', e: 'edge', g: 'gold', h: 'gold++', d: 'gold-', D: 'gold--' },
    parts: [
      ...hang({ sway: .6, grid: ['.rer.......reR.', '..rer.....reR..', '...rer...reR...', '.....hhhgg.....', '....hgDgDgd....', '....hDgggDd....', '....ggDDDgd....', '....ggDDDdd....', '.....ddddd.....'], small: ['rer.....reR', '.rer...reR.', '....hgg....', '...hDgDd...', '...ggDgd...', '....ddd....'],
        alt: ['..reR..', '..reR..', '.hhggg.', 'hgDgDgd', 'hDgggDd', 'ggDDDgd', 'ggDDDdd', '.ddddd.'], altSmall: ['..R..', '.hgg.', 'hDgDd', 'ggDgd', '.ddd.'] }),
      { type: 'band', h: 1, paint: 'ribbon' }] },

  { id: 'acc_garland', name: 'Flower garland', slot: 'neck', price: 290, note: 'Bees may follow',
    colorways: { meadow: { rose: '#ff7fa0', daisy: '#fff6ea', heart: '#ffc93a', leaf: '#4f9f55' }, sunset: { rose: '#ff9a4a', daisy: '#ffe27a', heart: '#c9405a', leaf: '#5f8f4a' }, lagoon: { rose: '#6fa8ff', daisy: '#e6dcff', heart: '#ffe27a', leaf: '#3f9a85' }, orchid: { rose: '#b06fe0', daisy: '#ffc9e4', heart: '#fff0a0', leaf: '#5f9f4a' } },
    parts: [{ type: 'draw', at: 'throat', draw(g) {
      const N = neckLine(g), B = g.big;
      for (let s = N.lo; s <= N.hi; s++) for (let d = 0; d < 2; d++) N.dot(s, d, (s + d) & 1 ? 'leaf+' : 'leaf-');
      const small = ['.p.', 'php', '.P.'], large = ['pp.pp', 'ppPpp', '.PhP.', 'ppPpp', 'pp.pp'];
      const flower = (s, d, n, bloom) => { const [x, y] = N.at(s, d), r = bloom.length >> 1; bloom.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && N.xy(x + i - r, y + j - r, c === 'h' ? 'heart' : n + (c === 'P' ? '-' : i + j < r ? '+' : '')))); };
      if (!B) for (const [i, s] of (N.up ? [-5, -1, 3] : N.eat ? [-4, 0] : [-1, 2]).entries()) flower(s, 1, i % 2 ? 'daisy' : 'rose', small);
      else if (N.up) { flower(-7, 1, 'rose', small); flower(7, 1, 'rose', small); flower(-4, 2, 'daisy', small); flower(4, 2, 'daisy', small); flower(0, 3, 'rose', large); }
      else { flower(N.lo, 1, 'daisy', small); flower(N.hi, 1, 'daisy', small); flower(N.eat ? -2 : 0, 3, 'rose', large); }
    } }] },

  { id: 'acc_spiked_collar', name: 'Spiked collar', slot: 'neck', price: 340, note: 'Tough outside, purrs inside',
    colorways: { night: { strap: '#4a4560', spike: '#dfe6f2' }, red: { strap: '#c03048', spike: '#e8e4ee' }, pink: { strap: '#f070a8', spike: '#fff0c0' }, toxic: { strap: '#5f9f3f', spike: '#ffe27a' } },
    parts: [{ type: 'draw', at: 'throat', draw(g) {
      const N = neckLine(g), B = g.big, h = B ? 2 : 1;
      for (let s = N.lo; s <= N.hi; s++) for (let d = 0; d < h; d++) N.dot(s, d, d ? 'strap' : 'strap+');
      const list = N.up ? (B ? [-6, -2, 2, 6] : [-5, -1, 3]) : N.eat ? [-4, 0] : [-2, 2];
      for (const s of list) { N.dot(s - 1, h, 'spike+'); N.dot(s, h, 'spike'); N.dot(s + 1, h, 'spike--'); N.dot(s, h + 1, 'spike++'); if (B) N.dot(s, h + 2, 'spike'); }
    } }] },

  { id: 'acc_jester', name: 'Jester ruff', slot: 'neck', price: 520, note: 'Laughs at its own jokes',
    colorways: { carnival: { one: '#d9405a', two: '#ffd24a', bell: '#fff0a0' }, royal: { one: '#7a4fc0', two: '#4fc0a8', bell: '#ffd24a' }, berry: { one: '#e060a0', two: '#5a7fe0', bell: '#ffe27a' }, forest: { one: '#3f8f5a', two: '#f2e6c0', bell: '#ff9f5a' } },
    parts: [{ type: 'draw', at: 'throat', draw(g) {
      const N = neckLine(g), B = g.big, w = B ? 2 : 1, list = N.up ? (B ? [-5, 0, 5] : [-5, -2, 1, 4]) : N.eat ? (B ? [-4, 1] : [-3, 0]) : B ? [-2, 3] : [-1, 2];
      list.forEach((s, i) => { const c = i % 2 ? 'two' : 'one', L = B ? 5 : 2; for (let d = 0; d < L; d++) { const k = Math.max(0, w - (d >> 1)); for (let e = -k; e <= k; e++) N.dot(s + e, d, c + (d === 0 ? '--' : e === k ? '-' : e === -k ? '+' : '')); } N.dot(s, L, 'bell'); if (B) { N.dot(s - 1, L, 'bell++'); N.dot(s + 1, L, 'bell-'); N.dot(s, L + 1, 'bell-'); } });
    } }] },

  { id: 'acc_camera', name: 'Little camera', slot: 'neck', price: 690, note: 'Four thousand photos of one sunbeam',
    colorways: { slate: { body: '#cdd4e4', grip: '#5a6796', lens: '#6fd0f0', strap: '#d9485a' }, cream: { body: '#f6e8cc', grip: '#b0694a', lens: '#5fb0e0', strap: '#a8654a' }, mint: { body: '#c9f0e2', grip: '#3f9f8a', lens: '#ffd86a', strap: '#3f8f7a' }, rose: { body: '#ffdce4', grip: '#d9608a', lens: '#8a9ff0', strap: '#c0486a' } },
    key: { b: 'body', B: 'body-', g: 'grip', G: 'grip-', k: 'grip!', l: 'lens', h: 'lens++', L: 'lens-', s: 'strap', S: 'strap-', w: 'body++', f: 'strap+' },
    parts: [
      ...hang({ sway: .6, grid: ['.ss.......sS.', '..ss.....sS..', '....wwww..f..', '.wwwwkkkwwbB.', '.gggklllkggG.', '.ggkhhllLkgG.', '.ggkhllLLkgG.', '.bbbkLLLkbBB.'], small: ['.s.....S.', '.wwkkkwB.', '.gkhllkG.', '.gklLLkG.', '.bbkkkBB.'],
        alt: ['...wwww..f.', 'wwwwkkkwwbB', 'gggklllkggG', 'ggkhhllLkgG', 'ggkhllLLkgG', 'bbbkLLLkbBB'], altSmall: ['wwkkkwB', 'gkhllkG', 'gklLLkG', 'bbkkkBB'] }),
      { type: 'band', h: 1, paint: 'strap' }] },

  { id: 'acc_lanyard', name: 'Name badge', slot: 'neck', price: 160, note: 'Staff only. Hello, staff',
    colorways: { clinic: { cord: '#3f9fd0', card: '#fff6ea', photo: '#f09a4a', ink: '#8a93b0' }, coral: { cord: '#ef6f6a', card: '#fff6ea', photo: '#5fb8a8', ink: '#b08a93' }, leaf: { cord: '#5fa85a', card: '#fffbe0', photo: '#b070d0', ink: '#93a88a' }, night: { cord: '#5a5fae', card: '#e6ecff', photo: '#e0a030', ink: '#8088b8' } },
    key: { c: 'cord', C: 'cord-', w: 'card', W: 'card-', p: 'photo', P: 'photo--', i: 'ink', m: 'ink+' },
    parts: [
      ...hang({ sway: .6, grid: ['..cc.....cC..', '...cc...cC...', '.....cmC.....', '..ccccccccC..', '..wpwpwwwwW..', '..wpppwiiiW..', '..wpppwwwwW..', '..wpppwiiwW..', '..wwwwwwwWW..'], small: ['.c.....C.', '.ccccccC.', '.pwpwiiW.', '.pppwwwW.', '.pppwiwW.'],
        alt: ['....m....', 'ccccccccC', 'wpwpwwwwW', 'wpppwiiiW', 'wpppwwwwW', 'wpppwiiwW', 'wwwwwwwWW'], altSmall: ['ccccccC', 'pwpwiiW', 'pppwwwW', 'pppwiwW'] }),
      { type: 'band', h: 1, paint: 'cord' }] },

  { id: 'acc_team_scarf', name: 'Fan scarf', slot: 'neck', price: 270, note: 'Supports whoever has snacks',
    colorways: { blue: { one: '#3f62c4', two: '#ffd24a' }, red: { one: '#d8394a', two: '#eaf2ff' }, green: { one: '#2f8f5f', two: '#fff0d0' }, violet: { one: '#7a4fb8', two: '#8fe0d0' } },
    parts: [
      { type: 'strip', at: 'throat', dx: { big: 4, small: 3 }, dy: 1, w: { big: 4, small: 3 }, len: { big: 13, small: 9 }, loose: 1.4, view: 'side', poses: UPRIGHT, paint: fan },
      { type: 'strip', at: 'throat', dx: { big: -4, small: -3 }, dy: 1, sep: true, w: { big: 4, small: 3 }, len: { big: 15, small: 10 }, loose: 1.1, view: 'side', poses: UPRIGHT, paint: fan },
      { type: 'strip', at: 'throat', dx: { big: 4, small: 3 }, dy: 1, w: { big: 5, small: 3 }, len: { big: 7, small: 5 }, view: 'front', paint: fan },
      { type: 'strip', at: 'throat', dx: { big: -4, small: -3 }, dy: 1, sep: true, w: { big: 5, small: 3 }, len: { big: 8, small: 6 }, view: 'front', paint: fan },
      { type: 'strip', at: 'throat', dx: -3, dy: 0, w: { big: 4, small: 3 }, len: { big: 9, small: 7 }, poses: ['eat'], paint: fan },
      ...hang({ alt: ['oottoott', 'oottootT', 'oottoott'], altSmall: ['oottoo', 'oottoo'], grid: ['o'], dy: { big: 0, small: 1 } }).slice(2),
      { type: 'band', h: { big: 3, small: 2 }, sep: true, paint: q => q.t === (q.big ? 1 : 0) ? 'two' : 'one' }],
    key: { o: 'one', t: 'two', T: 'two-' } },

  { id: 'acc_ribbon_bow', name: 'Giant ribbon bow', slot: 'neck', price: 360, note: 'The cat is the present',
    colorways: { rose: { satin: '#ff7f9f' }, sky: { satin: '#6fb4f2' }, cherry: { satin: '#d0304a' }, lilac: { satin: '#b48ae8' }, lemon: { satin: '#f7d04f' } },
    key: { s: 'satin', l: 'satin++', p: 'satin+', d: 'satin-', D: 'satin--', o: 'satin!' },
    parts: [
      ...hang({ dy: { big: 4, small: 2 }, sway: 1, grid: ['...sss.ssd...', '..sss...ssd..', '.sss.....ssd.', '.s.s.....s.d.'], small: ['.ss.sd.', 'ss...sd', 's.....d'], alt: ['sss.ssd', 'ss...sd', 's.....d'] }),
      ...hang({ dy: { big: -1, small: -1 }, grid: ['.ll.........pp.', 'llppp.....ppsss', 'lppsssD.DDsssss', 'ppssDDo.oDDsssd', 'psssssD.DDssssd', 'sssdd.....ddssd', '.dd.........dd.'], small: ['pp.......pp', 'ppss...sssd', 'psDDs.sDDsd', 'ssd.....dsd'], altSmall: ['pp...ss', 'psD.Dsd', 'sd...dd'], e: { big: 6, small: 4 }, c: { big: 7, small: 3 } }),
      ...hang({ dy: { big: 1, small: 0 }, grid: ['.p.', 'lps', 'pss', 'sdd'], small: ['lps', 'sdd'], altSmall: ['l', 's'], e: { big: 6, small: 4 }, c: { big: 7, small: 3 } })] },

  { id: 'acc_sailor', name: 'Sailor collar', slot: 'neck', price: 380, note: 'Captain of the bathtub, from outside',
    colorways: { navy: { cloth: '#3f569e', line: '#fff6ea', tie: '#e0455a' }, white: { cloth: '#f4f2f0', line: '#4f7fd0', tie: '#4f7fd0' }, sea: { cloth: '#3f9f98', line: '#fff6ea', tie: '#ffc24a' }, plum: { cloth: '#7f4a8a', line: '#ffd9ec', tie: '#ff8fb0' } },
    key: { c: 'cloth', C: 'cloth-', w: 'line', t: 'tie', T: 'tie-', l: 'tie++' },
    parts: [
      ...hang({ dy: 0, grid: ['ccccccccccccccC', 'cwccccccccccCwC', 'cwccccccccccCwC', 'cwwwwwc.cwwwwwC', 'cccccc...cccccC'], small: ['ccccccccccccC', 'cwcccccccccwC', 'cwwwwc.cwwwwC', 'ccccc...ccccC'], alt: ['ccccccc', 'cccccwC', 'cccccwC', 'cccccwC', 'wwwwwwC', 'ccccccC'], altSmall: ['ccccc', 'cccwC', 'wwwwC', 'ccccC'] }),
      ...hang({ dy: { big: 2, small: 1 }, sway: 1, grid: ['.ltT.', '.ttT.', 'tt.tT', 'tt.tT', 't...T'], small: ['ltT', 't.T', 't.T'], e: 3, c: 3 })] },

  { id: 'acc_fairy_lights', name: 'Fairy lights', slot: 'neck', price: 1200, note: 'Runs on purring',
    colorways: { party: { wire: '#3f8f5a', a: '#ff5a6a', b: '#ffd23f', c: '#5ab4ff', d: '#c07fff' }, candle: { wire: '#7a5a48', a: '#ffb43f', b: '#ffd98a', c: '#ffb43f', d: '#ffd98a' }, ice: { wire: '#5a6a9a', a: '#7fd8ff', b: '#e0f4ff', c: '#8fa8ff', d: '#d0c8ff' }, candy: { wire: '#d06a9a', a: '#ff8fc0', b: '#8ff0d0', c: '#ffe07a', d: '#b8a0ff' } },
    parts: [{ type: 'draw', at: 'throat', draw(g) {
      const N = neckLine(g), B = g.big, beat = g.view === 'side' ? g.frame >> 1 : g.view === 'curl' ? g.frame >> 1 : g.frame >> 2;
      for (let s = N.lo; s <= N.hi; s++) N.dot(s, 0, s & 1 ? 'wire' : 'wire-');
      const list = N.up ? (B ? [-6, -3, 0, 3, 6] : [-5, -2, 1, 4]) : N.eat ? [-4, -1] : [-2, 1];
      list.forEach((s, i) => { const n = 'abcd'[i % 4], on = (i + beat) % 2 === 0, d = B && i % 2 ? 2 : 1; for (let k = 1; k < d; k++) N.dot(s, k, 'wire');
        for (let j = 0; j < (B ? 3 : 2); j++) for (let e = 0; e < 2; e++) N.dot(s + e, d + j, n + (on ? (j === 1 || !e ? '++' : '') : e ? '--' : '-')); });
    } }] },
];
