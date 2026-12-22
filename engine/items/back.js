// Capes, wings and bags. Slot: back.
import { tile } from '../kit.js';

// ----- helpers for the drawings below -----
const flip = g => g.map(r => [...r].reverse().join(''));                                   // left to right
const turn = g => [...g[0]].map((_, i) => g.map(r => r[i]).join(''));                       // rows become columns
const thin = (g, w) => g.map(r => Array.from({ length: w }, (_, i) => r[r.length - 1 - Math.floor(i * r.length / w)]).reverse().join('')); // narrower, keeps the right edge
const low = (g, h) => Array.from({ length: h }, (_, j) => g[g.length - 1 - Math.floor((h - 1 - j) * g.length / h)]);  // flatter, keeps the bottom edge
const sink = (g, n) => [...Array(n).fill('.'.repeat(g[0].length)), ...g];                    // empty rows on top
const round = (w, h, f) => Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => { // a disc, f(x, y, r) picks the letter
  const x = i - (w - 1) / 2, y = j - (h - 1) / 2, r = Math.hypot(x / (w / 2), y / (h / 2)); return r > 1.02 ? '.' : f(x, y, r); }).join(''));

// column on the cloth of a cape. The cape is cut on a slant from the side, so q.s alone would shear a pattern
const col = q => q.view === 'side' ? 40 - (q.n - 1 - q.s) - Math.round(q.t * .45) : q.view === 'front' ? 40 + q.s - (q.n >> 1) : q.s;

// ----- wings: each is drawn once, joint at the right, tip to the upper left -----
const FEATHER_UP = ['www.........', 'wwwww.......', '.wwwwww.....', 'wwwwwwwww...', '.wwwdwwwww..', '..wwwdwwwww.', 'wwwwwwwwwww.', '..wwwwwwwwww', '....dwwwwwww', '......ddddww'];
const FEATHER_DOWN = ['............', '............', 'wwwww.......', 'wwwwwwww....', '.wwwwdwwwww.', 'wwwwwwwwwww.', '.wwwwwdwwwww', '...wwwwwwwww', '..dwwwwwwwww', '....ddddddww'];
const BUTTERFLY = [
  '..mmmm.........',
  '.mmwwmmm.......',
  'mmwwaaammm.....',
  'mwaaaaaaamm....',
  'mwaabbaaaaamm..',
  'mmabbbbaaaaamm.',
  '.mabbbbaaaaaam.',
  '.mmabbaaaaaaamm',
  '..mmaaaaaaaammm',
  '...mmmmmmmmmmmm',
  '..mmbbbbbbbmmm.',
  '.mmbbaabbbbmm..',
  '.mwbaaaabbmm...',
  '.mwbbaabbmm....',
  '.mmwbbbbmm.....',
  '..mmmmmmm......'];
const BUTTERFLY_SMALL = [
  '.mmmm......',
  'mwwaamm....',
  'mwaaaaam...',
  'maabbaaam..',
  'maabbaaaam.',
  '.maaaaaaamm',
  '..mmmmmmmmm',
  '.mbbbbbbm..',
  '.mbwabbm...',
  '.mbbbbm....',
  '..mmmm.....'];
const BAT = [
  '....b...........',
  '...bbb..........',
  '..bbmbbb........',
  '.bbmmbmmbbb.....',
  '.bmmmbmmmmmbbb..',
  'bbmmmbmmmmbmmbbb',
  'bmmmmbmmmmbmmmbb',
  'bmmmmbmmmmmbmmmb',
  'bmm.mmbmm.mbmmmb',
  'bm...mbm...mbmm.',
  'b.....b.....mm..'];
const BAT_SMALL = [
  '...b.......',
  '..bbb......',
  '.bbmbbb....',
  'bbmmbmmbb..',
  'bmmmbmmmbbb',
  'bmmmmbmmmbb',
  'bm.mmbm.mmb',
  'b...mb...m.'];
const GEARWING = [
  'pp..............',
  'pppp............',
  'qppppp..........',
  '.qqppppp........',
  'pp.qqppppp......',
  'ppppqqppppp.....',
  'qqppppqqpppp....',
  '..qqppppqqpp.gg.',
  'pppqqppppqqggggg',
  'qpppppqpppqggoGg',
  '.qqppppppppgoOGG',
  '...qqqppppqgGGGG',
  '......qqqqq.GG..'];
const GEARWING_SMALL = [
  'pp.........',
  'pppp.......',
  'qqpppp.....',
  'pp.qppp....',
  'ppppqqpp.g.',
  'qqppppqggGg',
  '..qqpppgoOG',
  '....qqqgGGG',
  '........GG.'];
// both wings in all three views; the far one is the same drawing, darker, behind the cat
const wings = (up, down, upS, downS, o = {}) => {
  const W = up[0].length, H = up.length, w = upS[0].length, h = upS.length, j = o.joint ?? H - 1, js = o.jointS ?? h - 1;
  const side = { type: 'sprite', view: 'side', at: 'back', origin: { big: [W - 1, j], small: [w - 1, js] }, frames: [up, down], small: [upS, downS] };
  const front = { type: 'sprite', view: 'front', at: 'withers', mirror: true, dx: o.dx || { big: 6, small: 5 }, origin: { big: [0, j], small: [0, js] }, frames: [flip(up), flip(down)], small: [flip(upS), flip(downS)] };
  return [
    { ...side, z: 'behind', tone: -1, dx: { big: 5, small: 2 }, dy: { big: -2, small: -2 } },
    { ...side, dx: { big: 1, small: -1 }, dy: { big: 1, small: 1 } },
    { ...front, poses: ['sit', 'petted', 'groom', 'nibble'], dy: { big: 3, small: 1 } },
    { ...front, poses: ['loaf'], dy: { big: -2, small: -2 } }]; // lying down the shoulders are lower, the wings must not touch the floor
};

// ----- shells -----
// the open end of a snail shell: the lowest rows run straight out to the left
const lip = g => g.map((r, j) => { const up = g.length - 1 - j; return up > 3 ? r : r.replace(/^\.+/, d => (up === 3 ? '.' : '') + (up ? 'c' : 'd').repeat(d.length - (up === 3 ? 1 : 0))).replace(/^./, c => up && c !== '.' ? 'l' : c); });
const spiral = (w, h, pitch) => lip(round(w, h, (x, y, r) => { const a = Math.atan2(y, x) / (2 * Math.PI), f = Math.hypot(x, y) / pitch - a, k = f - Math.floor(f); return r > .3 && k < .4 ? 's' : x + y * 1.4 < -w * .28 ? 'l' : x + y * 1.4 > w * .42 ? 'd' : 'c'; }));
const TURTLE = [
  '.....lllll.....',
  '...llslllscc...',
  '..lllsssssccsc.',
  '.lllscccccsccd.',
  '.ssscccccccsssd',
  'lcccscccccsccdd',
  'lccccsssssccccd',
  'lcccscccccscccd',
  'rrrrrrrrrrrrrrr',
  'rrRrrrRrrrRrrrR',
  '.RRRRRRRRRRRRR.'];
const TURTLE_SMALL = [
  '...lllll...',
  '..llsssccc.',
  '.llscccsccd',
  '.sslcccsssd',
  'lccscccsccd',
  'lcccssscccd',
  'rrrrrrrrrrr',
  '.RRRRRRRRR.'];

// ----- things that stick up from the back -----
const KEY = [
  ['.lkkk...lkkk.', 'lkkkkk.kkkkkd', 'kk..kkkkk..kd', 'kk..kkkkk..kd', 'kkkkkk.kkkkkd', '.kkkd...kkdd.', '.....kkd.....', '.....kkd.....', '.....kkd.....', '....dddddd...'],
  ['...lkk.lkk...', '..lkkkkkkkd..', '..kk.kkk.kd..', '..kk.kkk.kd..', '..kkkkkkkkd..', '...kkd.kdd...', '.....kkd.....', '.....kkd.....', '.....kkd.....', '....dddddd...'],
  ['.....lkd.....', '.....lkd.....', '.....lkd.....', '.....lkd.....', '.....lkd.....', '.....kkd.....', '.....kkd.....', '.....kkd.....', '.....kkd.....', '....dddddd...']];
const KEY_TURN = [KEY[0], KEY[1], KEY[2], KEY[1]];
const KEY_TURN_S = [
  ['.lkk...lkk.', 'lkkkk.kkkkd', 'kk.kkkkk.kd', 'kkkkk.kkkkd', '.kkd...kdd.', '....kkd....', '....kkd....', '...ddddd...'],
  ['...lk.kk...', '..lkkkkkd..', '..k.kkk.d..', '..kkkkkkd..', '...kk.kd...', '....kkd....', '....kkd....', '...ddddd...'],
  ['....lkd....', '....lkd....', '....lkd....', '....lkd....', '....kkd....', '....kkd....', '....kkd....', '...ddddd...']];
KEY_TURN_S.push(KEY_TURN_S[1]);
// from the front the cat is resting: the key waits, then makes half a turn
const REST = [0, 0, 0, 0, 1, 1, 2, 2, 1, 1, 0, 0];
const KEY_SIDEWAYS = REST.map(i => turn(KEY[i])), KEY_SIDEWAYS_S = REST.map(i => turn(KEY_TURN_S[i]));

const GUITAR = [
  '...hhhh....', '...hHHh....', '...hhhh....',
  '....nn.....', '....nn.....', '....nn.....', '....NN.....', '....nn.....', '....nn.....', '....NN.....', '....nn.....', '....nn.....',
  '..lwnnwww..', '.lwwnnwwwd.', '.lwwnnwwwd.', '..wwnnwwd..', '.lwooooowd.', 'lwwooooowwd', 'lwwwooowwwd', 'lwwwwwwwwwd', 'lwwhhhhhwwd', '.wwwwwwwdd.', '..ddddddd..'];
const GUITAR_SMALL = [
  '..hhh....', '..hhh....', '...n.....', '...n.....', '...N.....', '...n.....', '...n.....',
  '.lwnwww..', '.wwnwwd..', '..wnwd...', '.lwooowd.', 'lwwooowwd', 'lwwwwwwwd', '.wwhhhwd.', '..ddddd..'];

const CANOPY = [
  '..........h..........',
  '........aabbb........',
  '.....aaaabbbbaaa.....',
  '...bbaaaabbbbaaaab...',
  '..bbbaaabbbbbbaaaBB..',
  '.bbbbaaabbbbbbaaaBBB.',
  'bbbbaaaabbbbbbaaaaBBB',
  'BBBBAAAABBBBBBAAAABBB',
  '.BB...AA..BBBB..AA...'];
const CANOPY_SMALL = [
  '........h........',
  '......aabbb......',
  '...aaaabbbbaaa...',
  '.bbaaaabbbbaaabb.',
  'bbbaaabbbbbbaaaBB',
  'BBBAAABBBBBBAAABB',
  '.B...A..BB..A..B.'];
const onPole = (g, n) => { const w = g[0].length, c = w >> 1, bar = '.'.repeat(c) + 'h' + '.'.repeat(w - c - 1); return [...g, ...Array(n).fill(bar)]; };

// three balloons on strings, blown back by the wind and nodding with every step
const BALLOON = ['..aaa..', '.awwaa.', 'awwaaaa', 'awaaaaa', 'aaaaaaA', '.aaaaA.', '..aAA..', '...A...'];
const BALLOON_SMALL = ['.aaaa.', 'awwaaa', 'awaaaa', 'aaaaaA', '.aaaA.', '..AA..'];
const bunch = strings => function (g) {
  const G = g.big ? BALLOON : BALLOON_SMALL, w = G[0].length, h = G.length, up = g.big ? -16 : -13, wind = g.motion.wind * (g.big ? 1.6 : 1.2) + (g.motion.flap ? 1 : 0), lean = g.view === 'front' ? -4 : g.view === 'curl' ? 1 : -1;
  const spots = g.big ? [[-5, -2, 'two'], [4, -4, 'three'], [0, 3, 'one']] : [[-4, -1, 'two'], [3, -3, 'three'], [0, 3, 'one']];
  const kx = Math.round((lean - wind) * .6), ky = g.big ? -9 : -7; // the strings are tied together here
  for (const [dx, dy, c] of spots) {
    const cx = lean + dx - wind, y = up + dy + (g.motion.flap ? 1 : 0);
    if (strings) { g.line(0, 0, kx, ky, 'string'); g.line(kx, ky, cx, y, 'string'); continue; }
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { // its own dark edge, so that the three stay apart
      const at = (a, b) => G[b]?.[a] && G[b][a] !== '.', ch = G[j]?.[i];
      if (at(i, j)) g.px(cx + i - (w >> 1), y - h + j + 1, ch === 'w' ? c + '++' : ch === 'A' ? c + '-' : c);
      else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) g.px(cx + i - (w >> 1), y - h + j + 1, c + '!'); }
  }
};

const FLAME = [['....oo..', '.oooyyo.', 'ooyyywww', '.ooyywww', '...ooyy.'], ['........', '..ooyyo.', '.oooywww', 'oooyywww', '..oooyy.']];

export default [
  // ---------- capes and cloaks ----------
  { id: 'acc_cape', name: 'Hero cape', slot: 'back', price: 450, note: 'Flaps heroically, at rest',
    colorways: { hero: { cloth: '#e23e5f', clasp: '#ffd24a' }, royal: { cloth: '#6a4fc4', clasp: '#ffd24a' }, night: { cloth: '#38406e', clasp: '#dfe6f5' }, leaf: { cloth: '#4a9a5c', clasp: '#f3e0a0' } },
    parts: [
      { type: 'cape', len: .85, flare: 1, paint: 'cloth', hem: 'cloth--' },
      { type: 'band', h: 1, paint: q => Math.abs(q.u - .5) < .12 ? 'clasp' : 'cloth' }] },

  { id: 'acc_star_cape', name: 'Starry cape', slot: 'back', price: 780, note: 'Night, but wearable',
    colorways: { night: { cloth: '#38406e', star: '#ffe27a' }, plum: { cloth: '#6b3f8f', star: '#ffd0f0' }, wine: { cloth: '#8a2f55', star: '#ffd0a0' }, pine: { cloth: '#2f6f5a', star: '#fff0b0' }, dawn: { cloth: '#f0a0b8', star: '#fff6ea' } },
    parts: [
      { type: 'cape', len: 1, flare: 1.3, folds: false, hem: 'star', paint: q => tile(col(q), q.t, ['..x.........', '.xxx........', '..x.....x...', '............', '........x...', '..x....xxx..', '........x...', '............'], { x: 'star' }) || 'cloth' },
      { type: 'band', h: 1, paint: q => Math.abs(q.u - .5) < .12 ? 'star+' : 'star' }] },

  { id: 'acc_royal_cloak', name: 'Royal cloak', slot: 'back', price: 1400, note: 'The sofa is now a throne',
    colorways: { ruby: { velvet: '#b8283f', fur: '#fff6ea', spot: '#4a4058' }, violet: { velvet: '#6a3fa0', fur: '#fff6ea', spot: '#4a4058' }, sapphire: { velvet: '#2f5fae', fur: '#f4f0ff', spot: '#3a4468' }, forest: { velvet: '#2f7a52', fur: '#fff0d0', spot: '#5a4632' } },
    parts: [
      { type: 'cape', len: 1, flare: 1.3, paint: q => { const h = q.big ? 3 : 2; return q.t >= q.len - h ? (q.s % 4 === 1 && q.t === q.len - 2 ? 'spot' : q.t === q.len - 1 ? 'fur-' : 'fur+') : 'velvet'; } },
      { type: 'band', h: { big: 3, small: 2 }, paint: q => q.s % 4 === 1 && q.t === 1 ? 'spot' : q.t === 0 ? 'fur+' : 'fur' }] },

  { id: 'acc_leaf_cloak', name: 'Leaf cloak', slot: 'back', price: 620, note: 'Rustles during ambushes',
    colorways: { summer: { leaf: '#6fae4a', stem: '#3f7a3c' }, autumn: { leaf: '#e08a3a', stem: '#a8482a' }, berry: { leaf: '#b8506a', stem: '#74304f' }, frost: { leaf: '#8cc4c0', stem: '#4a8490' } },
    parts: [
      { type: 'cape', len: 1, flare: 1.1, folds: false, shade: false, paint: q => { // tiers of pointed leaves, each lying over the next
        const H = q.big ? 5 : 4, up = q.len - 1 - q.t, tier = Math.floor(up / H), y = up % H, x = (col(q) + (tier % 2 ? 3 : 0)) % 6, edge = Math.min(x, 6 - x); // edge: 0 between two leaves, 3 in the middle of one
        if (y < 3 - edge) return tier ? 'stem' : null;
        return x === 3 && y < 3 ? 'leaf-' : tier % 2 ? 'leaf' : 'leaf+'; } },
      { type: 'band', h: { big: 2, small: 1 }, shade: false, paint: q => q.s % 3 === 0 ? 'stem' : 'leaf+' }] },

  { id: 'acc_picnic_blanket', name: 'Picnic blanket', slot: 'back', price: 240, note: 'Crumbs included',
    colorways: { red: { cloth: '#fff6ea', check: '#e0485f' }, blue: { cloth: '#fff6ea', check: '#4a86d0' }, green: { cloth: '#fff8dc', check: '#5fa05a' }, plum: { cloth: '#ffe6f0', check: '#9a5fb0' }, honey: { cloth: '#fff6ea', check: '#e0a030' } },
    parts: [
      { type: 'wrap', view: 'side', puff: 1, shade: false, cover: { body: p => p.u > .1 && p.u < .9 && p.v < .86 }, paint: p => gingham(p.a, p.b) },
      { type: 'wrap', view: 'front', puff: 1, shade: false, cover: { body: p => p.c > (p.big ? 3 : 2) + p.u * 2 && p.u < .86 }, paint: p => gingham(p.c, p.a) },
      { type: 'wrap', view: 'curl', puff: 1, shade: false, cover: { body: p => p.u < .93 && p.v < .85 }, paint: p => gingham(p.a, p.b) }] },

  // ---------- wings ----------
  { id: 'acc_wings', name: 'Little wings', slot: 'back', price: 1800, note: 'For a 30-day streak',
    colorways: { dove: { feather: '#fdf8f2' }, raven: { feather: '#4a4562' }, gold: { feather: '#ffd86a' }, rose: { feather: '#ffb6cb' }, sky: { feather: '#a8d4f5' } },
    key: { w: 'feather', d: 'feather-', D: 'feather--' },
    parts: [
      { type: 'sprite', view: 'side', at: 'withers', z: 'behind', tone: -1, dx: 3, dy: 0, origin: [11, 9], frames: [FEATHER_UP, FEATHER_DOWN] },
      { type: 'sprite', view: 'side', at: 'withers', dy: 3, origin: [11, 9], frames: [FEATHER_UP, FEATHER_DOWN] },
      { type: 'sprite', view: 'front', at: 'back', mirror: true, dx: { big: 6, small: 4 }, dy: 3, origin: [0, 10], frames: [
        ['........www.', '......wwwww.', '....wwwwwwww', '..wwwwwwwww.', 'wwwwwwdwwwww', 'wwwwwdwwwww.', 'wwwwwwwwww..', 'wwwwwwwwwd..', 'wwwwwwdd....', 'wwwwdd......', 'ddd.........'],
        ['............', '............', '......wwwww.', '...wwwwwwwww', 'wwwwwwwwwwww', 'wwwwwwdwwwww', 'wwwwwdwwwwww', 'wwwwwwwwwww.', 'wwwwwwwwwdd.', 'wwwwwwddd...', 'dddddd......']] },
      { type: 'sprite', view: 'curl', at: 'back', dy: 6, dx: 1, grid: ['..wwwww......', '.wwwwwwwww...', 'wwwwwwwwwwww.', 'wwwwdwwwwwwww', 'wwwwwddwwwww.', '.wwwwwwddwwww', '..dwwwwwwwd..', '....dddwwwww.'], small: ['.wwwww...', 'wwwwwwww.', 'wwwdwwwww', 'wwwwddww.', '.ddwwwwww'] }] },

  { id: 'acc_bat_wings', name: 'Bat wings', slot: 'back', price: 950, note: 'Hangs upside down in theory only',
    colorways: { dusk: { bone: '#5a4a86', skin: '#9a7fd0' }, coal: { bone: '#3f3a52', skin: '#7a7290' }, ruby: { bone: '#8a2f4a', skin: '#e0607a' }, moss: { bone: '#3f6a4a', skin: '#8abf6a' } },
    key: { b: 'bone', m: 'skin', d: 'skin-' },
    parts: [...wings(BAT, sink(low(BAT, 8), 3), BAT_SMALL, sink(low(BAT_SMALL, 6), 2), { joint: 7, jointS: 6 }),
      { type: 'sprite', view: 'curl', at: 'back', dx: { big: 1, small: 0 }, dy: { big: 7, small: 5 }, grid: ['..bbbbbbbb...', '.bbmmmbmmbbb.', 'bbmmmbmmmmbmb', 'bmmmmbmmmmbmm', 'bmm.mmbmm.mbm', 'bm...mb....mb'], small: ['.bbbbbb..', 'bbmmbmmbb', 'bmmmbmmmb', 'bm.mmb.mm'] }] },

  { id: 'acc_butterfly_wings', name: 'Butterfly wings', slot: 'back', price: 1200, note: 'Was never a caterpillar',
    colorways: { morpho: { edge: '#2f3f7a', wing: '#4aa0f0', spot: '#a0e4ff' }, monarch: { edge: '#6a3a3f', wing: '#ff9a3f', spot: '#ffd86a' }, rose: { edge: '#8a3a6a', wing: '#ff8ab4', spot: '#ffd6e4' }, lime: { edge: '#3a6a4a', wing: '#8fd06a', spot: '#f0f0a0' }, violet: { edge: '#4f3a86', wing: '#a884ee', spot: '#ffc8f0' } },
    key: { m: 'edge', a: 'wing', b: 'spot', w: 'spot++' },
    parts: [...wings(BUTTERFLY, thin(BUTTERFLY, 11).map(r => '....' + r), BUTTERFLY_SMALL, thin(BUTTERFLY_SMALL, 8).map(r => '...' + r), { joint: 9, jointS: 6 }),
      { type: 'sprite', view: 'curl', at: 'back', dx: { big: 1, small: 1 }, dy: { big: 2, small: 2 }, grid: low(BUTTERFLY, 13), small: low(BUTTERFLY_SMALL, 9) }] },

  { id: 'acc_clockwork_wings', name: 'Clockwork wings', slot: 'back', price: 2600, note: 'Ticks softly. So does the cat',
    colorways: { steel: { plate: '#b8c4d8', gear: '#d9963f', hub: '#6a5a7a' }, brass: { plate: '#f0cc6a', gear: '#a85a48', hub: '#fff0c0' }, copper: { plate: '#e8946a', gear: '#4a8a86', hub: '#ffe6c8' }, rosegold: { plate: '#f4b8b0', gear: '#a8607a', hub: '#fff6ea' } },
    key: { p: 'plate', q: 'plate--', g: 'gear+', G: 'gear', o: 'hub', O: 'hub-' },
    parts: [...wings(GEARWING, sink(low(GEARWING, 10), 3), GEARWING_SMALL, sink(low(GEARWING_SMALL, 7), 2), { joint: 10, jointS: 7, dx: { big: 9, small: 7 } }),
      { type: 'sprite', view: 'curl', at: 'back', dx: { big: 2, small: 1 }, dy: { big: 7, small: 5 }, grid: flip(low(GEARWING, 9)), small: flip(low(GEARWING_SMALL, 7)) }] },

  // ---------- bags ----------
  { id: 'acc_backpack', name: 'School backpack', slot: 'back', price: 480, note: 'Holds one snack and all your notes',
    colorways: { red: { canvas: '#e0523f', strap: '#7a3b33', flap: '#ffcf5a' }, teal: { canvas: '#2f9a94', strap: '#235a5c', flap: '#ffe3a8' }, lilac: { canvas: '#9c7fe0', strap: '#5a4592', flap: '#ffd0e4' }, navy: { canvas: '#4a62a8', strap: '#2f3a66', flap: '#ff9a7a' } },
    key: { c: 'canvas', l: 'canvas+', d: 'canvas-', f: 'flap', F: 'flap-', s: 'strap' },
    parts: [
      { type: 'wrap', edge: false, shade: false, cover: p => p.view === 'front' ? p.c === 5 && p.u < .7 : p.view === 'side' && Math.abs(p.u - .55) < .04, parts: ['body'], paint: 'strap' },
      { type: 'sprite', view: ['side', 'curl'], at: 'back', dx: { big: -3, small: -4 }, dy: { big: 3, small: 2 },
        grid: ['....ssss...', '...s....s..', '..lllllcc..', '.lcccccccd.', 'lcccccccccd', 'lcccccccccd', 'cffffffffcd', 'cfffFFfffcd', 'cFFFFFFFFcd', 'ccccccccddd', '.dddddddd..'],
        small: ['...sss...', '..lllcc..', '.lcccccd.', 'lcccccccd', 'cffffffcd', 'cffFFffcd', 'cccccccdd', '.ddddddd.'] },
      { type: 'sprite', view: 'front', at: 'ground', dy: -2,
        grid: ['...lllllllllllllllll...', '.lllccccccccccccccccdd.', 'llcccccccccccccccccccdd', 'lcccccccccccccccccccccd', 'lcccccccccccccccccccccd', 'cccccccccccccccccccccccd'.slice(1), 'fffcccccccccccccccccfff', 'fffcccccccccccccccccfFF', 'fFFcccccccccccccccccFFF', 'ccccccccccccccccccccccd', 'cccccccccccccccccccccdd', '.ddddddddddddddddddddd.'],
        small: ['..lllllllllllllllll..', 'llcccccccccccccccccdd', 'lcccccccccccccccccccd', 'cccccccccccccccccccccd'.slice(1), 'ffcccccccccccccccccff', 'fFcccccccccccccccccFF', 'cccccccccccccccccccdd', '.ddddddddddddddddddd.'] }] },

  { id: 'acc_first_aid', name: 'First-aid bag', slot: 'back', price: 380, note: 'Mostly plasters and one biscuit',
    colorways: { mint: { bag: '#fff6ea', cross: '#3fa585', strap: '#5a8f80' }, teal: { bag: '#3f9aa8', cross: '#fff6ea', strap: '#2a6472' }, sand: { bag: '#e8d0a0', cross: '#8a6a4a', strap: '#8a6a4a' }, lilac: { bag: '#c8b4f0', cross: '#fff6ea', strap: '#6f58a8' } },
    key: { b: 'bag', l: 'bag+', d: 'bag-', x: 'cross', s: 'strap' },
    parts: [
      { type: 'wrap', edge: false, shade: false, parts: ['body'], paint: 'strap', cover: p => p.view === 'front' ? Math.abs(p.side * p.c - ((p.big ? 6 : 4) - p.a * 1.3)) < 1.3 : p.view === 'side' && Math.abs(p.u - .62) < .05 },
      { type: 'sprite', at: 'back', dx: { big: -3, small: -5 }, dy: { big: 6, small: 4 }, view: 'side', grid: FIRST_AID(), small: FIRST_AID(1) },
      { type: 'sprite', at: 'back', dx: 1, dy: { big: 6, small: 5 }, view: 'curl', grid: FIRST_AID(), small: FIRST_AID(1) },
      { type: 'sprite', at: 'ground', dx: { big: -13, small: -10 }, dy: { big: -3, small: -1 }, view: 'front', grid: FIRST_AID(), small: FIRST_AID(1) }] },

  { id: 'acc_textbooks', name: 'Stack of textbooks', slot: 'back', price: 320, note: 'Knowledge is heavy. Worth it',
    colorways: { classic: { one: '#e0523f', two: '#3f86c9', three: '#4a9a5c', page: '#fff0d0', strap: '#7a4a33' }, sweet: { one: '#ff9ab4', two: '#8fd0c0', three: '#b49cf0', page: '#fff6ea', strap: '#7a5a86' }, library: { one: '#8a3f3a', two: '#c9963f', three: '#3f5f6a', page: '#f6e2ae', strap: '#4a342e' }, night: { one: '#6a5fc4', two: '#3a4a86', three: '#d06a9a', page: '#e8ecf5', strap: '#2e2a4c' } },
    key: { a: 'one', A: 'one-', b: 'two', B: 'two-', c: 'three', C: 'three-', l: 'one+', m: 'two+', n: 'three+', p: 'page', P: 'page-', s: 'strap' },
    parts: [
      { type: 'wrap', edge: false, shade: false, parts: ['body'], paint: 'strap', cover: p => p.view === 'front' ? p.c === (p.big ? 5 : 4) && p.u < .75 : p.view === 'side' && Math.abs(p.a - Math.round(p.n * .68)) < 1 },
      { type: 'sprite', view: ['side', 'curl'], at: 'back', dx: { big: -3, small: -4 }, dy: 1, grid: BOOKS(), small: BOOKS(1) },
      { type: 'sprite', view: 'front', at: 'ground', dy: -2, grid: BOOKS_BEHIND(29, 4), small: BOOKS_BEHIND(23, 3) }] },

  { id: 'acc_guitar', name: 'Travel guitar', slot: 'back', price: 720, note: 'Knows three chords and a purr',
    colorways: { honey: { wood: '#e8a850', dark: '#7a4632', neck: '#b07a4a' }, cherry: { wood: '#d9484f', dark: '#5f2a38', neck: '#c08a5a' }, teal: { wood: '#4ab0b0', dark: '#2a5a6a', neck: '#d0a070' }, cream: { wood: '#f6e2b8', dark: '#8a5a4a', neck: '#a87a5a' } },
    key: { w: 'wood', l: 'wood+', d: 'wood-', o: 'dark', h: 'dark+', H: 'neck++', n: 'neck', N: 'neck++' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', dx: { big: -4, small: -4 }, dy: { big: 6, small: 4 }, grid: GUITAR, small: GUITAR_SMALL },
      { type: 'sprite', view: 'front', at: 'ground', dx: { big: -13, small: -10 }, dy: -1, grid: GUITAR, small: GUITAR_SMALL },
      { type: 'sprite', view: 'curl', at: 'back', dx: { big: 5, small: 3 }, dy: { big: 6, small: 5 }, grid: flip(turn(GUITAR)), small: flip(turn(GUITAR_SMALL)) }] },

  // ---------- odd and lovely ----------
  { id: 'acc_turtle_shell', name: 'Turtle shell', slot: 'back', price: 560, note: 'Home is where the nap is',
    colorways: { moss: { shell: '#6fae5a', seam: '#3f7a4a', rim: '#f0d89a' }, amber: { shell: '#d99a4a', seam: '#8a5230', rim: '#ffe6b0' }, sea: { shell: '#4aa8b8', seam: '#2a6a86', rim: '#d8f0e0' }, plum: { shell: '#a878c8', seam: '#6a4592', rim: '#ffe0ec' } },
    key: { c: 'shell', l: 'shell+', d: 'shell-', s: 'seam', r: 'rim', R: 'rim-' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', dx: { big: -4, small: -4 }, dy: { big: 3, small: 2 }, grid: TURTLE, small: TURTLE_SMALL },
      { type: 'sprite', view: 'curl', at: 'back', dx: 1, dy: { big: 5, small: 4 }, grid: TURTLE, small: TURTLE_SMALL },
      { type: 'sprite', view: 'front', at: 'ground', dy: -2, grid: SHELL_BEHIND(31, 17), small: SHELL_BEHIND(25, 12) }] },

  { id: 'acc_snail_shell', name: 'Snail shell', slot: 'back', price: 540, note: 'No hurry at all',
    colorways: { garden: { shell: '#f0dca8', swirl: '#94704a' }, rose: { shell: '#ffc4c0', swirl: '#c0567a' }, mint: { shell: '#b8ecd0', swirl: '#3f8a80' }, dusk: { shell: '#b8a4f0', swirl: '#6450a8' } },
    key: { c: 'shell', l: 'shell+', d: 'shell-', s: 'swirl' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', dx: { big: -5, small: -5 }, dy: { big: 3, small: 2 }, grid: spiral(15, 15, 4.2), small: spiral(11, 11, 3.7) },
      { type: 'sprite', view: 'curl', at: 'back', dx: 1, dy: { big: 4, small: 4 }, grid: spiral(15, 15, 4.2), small: spiral(11, 11, 3.7) },
      { type: 'sprite', view: 'front', at: 'ground', dx: { big: -12, small: -9 }, dy: { big: -3, small: -2 }, grid: spiral(17, 17, 4.4), small: spiral(13, 13, 3.9) }] },

  { id: 'acc_windup_key', name: 'Wind-up key', slot: 'back', price: 680, note: 'Do not overwind before bedtime',
    colorways: { gold: { metal: '#ffcf4a' }, silver: { metal: '#c4d0e4' }, copper: { metal: '#e88a5f' }, mint: { metal: '#7fd8b0' }, rose: { metal: '#ff9ab8' } },
    key: { k: 'metal', l: 'metal++', d: 'metal-' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', anim: 'step', dx: { big: -5, small: -5 }, dy: 1, frames: KEY_TURN, small: KEY_TURN_S },
      { type: 'sprite', view: 'curl', at: 'back', dx: 1, dy: 1, grid: KEY[0], small: KEY_TURN_S[0] },
      { type: 'sprite', view: 'front', at: 'ground', anim: 'step', origin: { big: [9, 6], small: [7, 5] }, dx: { big: -8, small: -6 }, dy: { big: -9, small: -7 }, frames: KEY_SIDEWAYS, small: KEY_SIDEWAYS_S }] },

  { id: 'acc_jetpack', name: 'Jetpack', slot: 'back', price: 3200, note: 'Range: one sofa',
    colorways: { retro: { tank: '#e8ecf5', nose: '#e0483f', metal: '#7a86a8', fire: '#ff8a3a', glow: '#ffe27a' }, mint: { tank: '#7fd0b8', nose: '#fff0c8', metal: '#4a7a86', fire: '#ff8a3a', glow: '#ffe27a' }, plum: { tank: '#9a7fd8', nose: '#ffd24a', metal: '#54488a', fire: '#4ac0ff', glow: '#d8fbff' }, sunny: { tank: '#ffcf4a', nose: '#4a86d0', metal: '#8a6a5a', fire: '#ff7a6a', glow: '#fff0b0' } },
    key: { t: 'tank', l: 'tank+', T: 'tank-', r: 'nose', R: 'nose-', n: 'metal', N: 'metal-', o: 'fire', y: 'glow', w: 'glow++' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', anim: 'step', dx: { big: -14, small: -10 }, dy: { big: -1, small: -1 }, frames: FLAME, small: FLAME.map(g => thin(g, 6).slice(1)) },
      { type: 'sprite', sep: true, view: 'side', at: 'back', dx: { big: -4, small: -3 }, dy: { big: 1, small: 1 }, grid: ['...rrr.......', '..rrrrr......', 'n.llllnnlllrr', 'nnttttnnttttr', 'NnttttnnttttR', 'NNttttNNttttR', 'N.TTTTTTTTTRR'], small: ['..rrr....', 'n.llllllr', 'nnttnnttr', 'NnttNNttR', 'N.TTTTTTR'] },
      { type: 'sprite', view: 'curl', at: 'back', dx: { big: 1, small: 0 }, dy: { big: 3, small: 3 }, grid: ['.......rrr...', '......rrrrr..', 'rrlllllllll.n', 'rttttnntttlnn', 'rttttnnttttnN', 'RTttTNNtttTNN', 'RRTTTTTTTTT.N'], small: ['....rrr..', 'rllllll.n', 'rttnnttnn', 'RttNNttnN', 'RTTTTTT.N'] },
      { type: 'sprite', view: 'front', at: 'ground', mirror: true, anim: 'step', dx: { big: 13, small: 10 }, dy: -1, frames: [['wyyyw', 'oyyyo', '.oyo.', '..o..'], ['wyyyw', 'oyyyo', 'ooyo.', '.oo..']], small: [['yyy', 'oyo'], ['yyy', '.oo']] },
      { type: 'sprite', view: 'front', at: 'ground', mirror: true, sep: true, dx: { big: 13, small: 10 }, dy: { big: -5, small: -3 }, grid: ['...r...', '..rrr..', '.rrrrR.', '.rrrRR.', 'ltttttT', 'ltttttT', 'lttttTT', 'nnnnnnN', 'nnnnnnN', 'ltttttT', 'ltttttT', 'lttttTT', '.TTTTT.', '..nnn..', '.nnnNN.'], small: ['..r..', '.rrr.', 'rrrrR', 'ltttT', 'ltttT', 'nnnnN', 'ltttT', '.TTT.', '.nnN.'] }] },

  { id: 'acc_balloons', name: 'Three balloons', slot: 'back', price: 350, note: 'Lifts the mood, not the cat',
    colorways: { party: { one: '#ff6a7a', two: '#ffd24a', three: '#5ab4f0', string: '#8a7aa0' }, sweet: { one: '#ffa8c8', two: '#b8a4f8', three: '#a0e8d0', string: '#8a7aa0' }, sunset: { one: '#ff9a5a', two: '#e0567a', three: '#8a5fc0', string: '#8a6a80' }, meadow: { one: '#8ad06a', two: '#fff0a0', three: '#4ab0a0', string: '#8a7aa0' } },
    parts: [
      { type: 'draw', view: 'side', at: 'back', outline: false, draw: shifted(bunch(true), -4, 0) },
      { type: 'draw', view: 'side', at: 'back', outline: false, draw: shifted(bunch(false), -4, 0) },
      { type: 'draw', view: 'curl', at: 'back', outline: false, draw: shifted(bunch(true), 2, 0) },
      { type: 'draw', view: 'curl', at: 'back', outline: false, draw: shifted(bunch(false), 2, 0) },
      { type: 'draw', view: 'front', at: 'withers', outline: false, draw: shifted(bunch(true), -8, 1) },
      { type: 'draw', view: 'front', at: 'withers', outline: false, draw: shifted(bunch(false), -8, 1) }] },

  { id: 'acc_chick', name: 'Small passenger', slot: 'back', price: 900, note: 'Pays the fare in peeps',
    colorways: { chick: { down: '#ffd84a', beak: '#f08030', eye: '#3a2e44' }, bluebird: { down: '#7fc0f4', beak: '#ffb84a', eye: '#2e3050' }, robin: { down: '#f08a7a', beak: '#ffd24a', eye: '#4a2838' }, snowy: { down: '#fff6ea', beak: '#ff9a4a', eye: '#3a3a50' }, sage: { down: '#a4cf80', beak: '#ff9a5a', eye: '#2f3f38' } },
    key: { y: 'down', l: 'down+', d: 'down-', D: 'down--', o: 'beak', e: 'eye' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', dx: { big: -5, small: -5 }, dy: { big: 0, small: 0 },
        frames: [['....lyy...', '...lyyyy..', '...yyeyyoo', '...yyyyyo.', 'l.lyyyyyy.', 'lyyyyyyyy.', 'yyDyyyyyd.', '.yyDDyydd.', '..yyyydd..', '...o..o...'], ['..........', '....lyy...', '...lyyyy..', '...yyeyyoo', '...yyyyyo.', 'l.lyyyyyy.', 'yyyDyyyyy.', 'yyDyyyyyd.', '.yyyyyydd.', '...o..o...']],
        small: [['...ly...', '..lyyy..', '..yyeyoo', 'l.yyyyy.', 'yyDyyyd.', '.yyDyyd.', '..yydd..'], ['........', '...ly...', '..lyyy..', 'l.yyeyoo', 'yyyyyyy.', '.yDDyyd.', '..yydd..']] },
      { type: 'sprite', view: 'curl', at: 'back', dx: 1, dy: 1, grid: ['...lyyy...', '..lyyyyy..', '..yeeyeey.', '..yyyooyy.', '.lyyyyyyyd', '.yDyyyyyDd', '.yyyyyyydd', '..yyyyydd.'], small: ['..lyy..', '.lyyyy.', '.eeyee.', 'lyyoyyd', 'yyyyyyd', '.yyydd.'] },
      { type: 'sprite', view: 'front', at: 'ground', dx: { big: -14, small: -11 }, dy: -1, grid: ['...lyyy..', '..lyyyyy.', '..yeyyey.', '..yyooyy.', '.lyyyyyyd', '.yyyyyyyd', 'yDyyyyyDd', '.yyyyyydd', '..yyyydd.', '...o..o..'], small: ['..lyy..', '.lyyyy.', '.eyyey.', '.yyoyy.', 'lyyyyyd', 'yyyyydd', '.yyydd.'] }] },

  { id: 'acc_parasol', name: 'Garden parasol', slot: 'back', price: 640, note: 'Carries its own shade',
    colorways: { lobster: { one: '#fff6ea', two: '#f0605a', pole: '#b07a4a' }, lagoon: { one: '#fff6ea', two: '#3fa8b8', pole: '#d0a070' }, plum: { one: '#ffd9ec', two: '#9a5fc0', pole: '#7a5a86' }, lemon: { one: '#fff6ea', two: '#f4c23f', pole: '#8a6a4a' }, sakura: { one: '#fff0f4', two: '#ff9ab8', pole: '#8a4f5f' } },
    key: { a: 'one', A: 'one-', b: 'two', B: 'two-', h: 'pole' },
    parts: [
      { type: 'sprite', view: 'side', at: 'back', dx: { big: -4, small: -4 }, dy: 1, grid: onPole(CANOPY, 16), small: onPole(CANOPY_SMALL, 13) },
      { type: 'sprite', view: 'curl', at: 'back', dx: { big: 1, small: 1 }, dy: 1, grid: onPole(CANOPY, 9), small: onPole(CANOPY_SMALL, 8) },
      { type: 'sprite', view: 'front', at: 'withers', dy: 1, grid: onPole(CANOPY, 19), small: onPole(CANOPY_SMALL, 16) }] },
];

// ----- the longer drawing functions -----
function gingham(x, y) { x = Math.round(x); y = Math.round(y) + 2; const a = Math.floor(x / 2) % 2, b = Math.floor(y / 2) % 2; return a && b ? 'check' : a || b ? 'check++' : 'cloth'; }
function shifted(f, x, y) { return g => f({ ...g, px: (a, b, n) => g.px(a + x, b + y, n), line: (a, b, c, d, n) => g.line(a + x, b + y, c + x, d + y, n) }); }
function FIRST_AID(small) {
  return small ? ['...sss...', 'lllllllll', 'lbbbxbbbd', 'lbbbxbbbd', 'lbxxxxxbd', 'bbbbxbbbd', 'bbbbxbbbd', 'ddddddddd']
    : ['....ssss....', '...ss..ss...', 'llllllllllll', 'lbbbbxxbbbbd', 'lbbbbxxbbbbd', 'lbbxxxxxxbbd', 'lbbxxxxxxbbd', 'bbbbbxxbbbbd', 'bbbbbxxbbbbd', 'dddddddddddd'];
}
function BOOKS(small) {
  return small ? ['..lllslll.', '..pppsppp.', '..AAAsAAA.', '.mmmmsmmm.', '.pppPsppp.', '.BBBBsBBB.', 'nnnnnsnnnn', 'ppPppspppp', 'CCCCCsCCCC']
    : ['...lllllslll.', '...ppPppsppp.', '...ppppPsppP.', '...AAAAAsAAA.', '.mmmmmmmsmmm.', '.pppPpppspPp.', '.BBBBBBBsBBB.', '..llllllslll.', '..pppPppsppP.', '..AAAAAAsAAA.', 'nnnnnnnnsnnnn', 'ppPpppppsppPp', 'pppppPppspppp', 'CCCCCCCCsCCCC'];
}
function BOOKS_BEHIND(w, n) {
  const row = (ch, inset) => '.'.repeat(inset) + ch.repeat(w - inset * 2) + '.'.repeat(inset), B = [['l', 'a', 'A', 2], ['m', 'b', 'B', 0], ['n', 'c', 'C', 1], ['l', 'a', 'A', 0]].slice(0, n);
  return B.flatMap(([l, m, d, i]) => [row(l, i), row('p', i + 1).replace(/^\.+/, s => s.slice(1) + m), row(d, i)]);
}
function SHELL_BEHIND(w, h) { return round(w, h, (x, y, r) => { const a = (Math.atan2(y, Math.abs(x)) / Math.PI + .5) * 6; return r > .87 ? (y > h * .22 || Math.abs(a - Math.round(a)) < .12 ? 'R' : 'r') : Math.abs(a - Math.round(a)) < .16 ? 's' : y < -h * .12 ? 'l' : 'c'; }); }
