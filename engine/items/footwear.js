// Boots, socks, skates and slippers, always on all four paws. Slot: feet. p.d counts pixels up from the sole.
// A shoe is a wrap (the paw takes the colour in every pose, also a raised one) plus pictures from shoe():
//   side   walking and running, toe to the right. Column `heel` (default 1) sits on the middle of the leg, which is 3 wide
//   front  sitting: the cat's left shoe, column 0 is the inner side. The right one is mirrored
//   hind   sitting, the two outer feet. Default: the lowest 3 rows of `front`
//   sleep  the one paw that peeks out. Default: the lowest 3 rows of `side`
// Every picture may be { big, small } or a single grid. `side` may be { frames: [a, b], small: [a, b] } to blink while moving.
import { stripes } from '../kit.js';

const two = v => Array.isArray(v) ? { big: v, small: v } : v, low = (g, n) => g.slice(-n);
function shoe(key, { side, front, hind, sleep, heel = 1 }) {
  const s = two(side), A = s.frames ? s.frames[0] : s.big, a = s.frames ? s.small[0] : s.small, f = two(front), h = two(hind || { big: low(f.big, 3), small: low(f.small, 3) }), z = two(sleep || { big: low(A, 3), small: low(a, 3) });
  const H = typeof heel === 'number' ? { big: heel, small: heel } : heel, stand = (b, c) => ({ big: [H.big, b.length - 1], small: [H.small, c.length - 1] });
  return [
    { type: 'sprite', at: 'paws', view: 'side', anim: 'step', origin: stand(A, a), ...(s.frames ? { frames: s.frames } : { grid: A }), small: s.small },
    { type: 'sprite', at: 'paws', view: 'curl', z: 'neck', dx: -1, origin: stand(z.big, z.small), grid: z.big, small: z.small },
    { type: 'draw', at: 'paws', view: 'front', draw(g) {
      const mid = g.to('ground')[0], dir = mid < 0 ? 1 : -1, k = g.big ? 'big' : 'small', outer = g.spot.part === 'hind', grid = outer ? h[k] : f[k];
      const start = outer ? Math.max(g.size.half - 2, f[k].at(-1).length + 2) : 1; // the outer feet make room for wide shoes
      grid.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') g.px(mid + dir * (start + i), j - grid.length + 1, key[ch]); }));
    } },
  ];
}
// The paw itself in the colour of the shoe, with the sole in another
const paw = (big, small, top, sole) => ({ type: 'wrap', cover: { paw: { big, small } }, paint: p => sole && (p.view === 'curl' ? p.w === 0 : p.d === 0) ? sole : top });
const make = (head, key, parts) => ({ ...head, key, parts });

const K = {
  rain: { r: 'rubber', l: 'rubber+', h: 'rubber++', d: 'rubber-', s: 'sole' },
  bunny: { w: 'fluff', d: 'fluff-', p: 'pink', e: 'fluff!' },
  sneak: { u: 'shoe', l: 'shoe+', d: 'shoe-', s: 'sole', S: 'sole-', w: 'lace' },
  light: { u: 'shoe', l: 'shoe+', d: 'shoe-', t: 'strap', a: 'lamp++', b: 'lamp-', s: 'sole' },
  cow: { b: 'boot', l: 'boot+', d: 'boot-', s: 'stitch', h: 'heel' },
  snow: { f: 'fur', F: 'fur-', b: 'boot', l: 'boot+', d: 'boot-', s: 'sole' },
  roll: { b: 'boot', l: 'boot+', d: 'boot-', t: 'trim', w: 'wheel', W: 'wheel-' },
  ice: { b: 'boot', l: 'boot+', d: 'boot-', t: 'trim', i: 'blade', I: 'blade-' },
  flip: { f: 'fin', l: 'fin+', d: 'fin-', D: 'fin--', s: 'strap' },
  elf: { g: 'felt', l: 'felt+', d: 'felt-', c: 'cuff', y: 'bell', Y: 'bell-' },
  astro: { w: 'suit', l: 'suit+', d: 'suit-', r: 'ring', g: 'sole' },
  duck: { y: 'down', l: 'down+', d: 'down-', o: 'bill', O: 'bill-', e: 'eye' },
  mon: { f: 'fur', l: 'fur+', d: 'fur-', c: 'claw' },
};

const BUNNY = { big: ['.w.w.', '.p.p.', 'wwwww', 'wewew', 'ddddd'], small: ['.w.w.', 'wwwww', 'wewew'] };

const warm = p => p.d >= (p.big ? 2 : 1) && p.d < (p.view === 'front' ? 5 : 6);

export default [
  make({ id: 'acc_rain_boots', name: 'Rain boots', slot: 'feet', price: 260, note: 'Puddles: solved',
    colorways: { red: { rubber: '#e2473f', sole: '#fff0dc' }, yellow: { rubber: '#ffc93a', sole: '#8a5a34' }, blue: { rubber: '#3f7fd9', sole: '#e6f1ff' }, frog: { rubber: '#69b34c', sole: '#f6f0c0' } } },
    K.rain, [paw(4, 3, 'rubber', 'sole'), ...shoe(K.rain, {
      side: { big: ['llll.', 'rhrd.', 'rhrd.', 'rrrrr', 'sssss'], small: ['llll', 'rhrr', 'ssss'] },
      front: { big: ['lll', 'hrd', 'hrd', 'rrd', 'sss'], small: ['lll', 'hrd', 'sss'] } })]),

  { id: 'acc_striped_socks', name: 'Striped socks', slot: 'feet', price: 110, note: 'Four of them, for once',
    colorways: { candy: { yarn: '#ff7f9f', stripe: '#fff4ea' }, bee: { yarn: '#f6bf3a', stripe: '#4a3a4a' }, mint: { yarn: '#58c0a0', stripe: '#f2fff4' }, grape: { yarn: '#8a62c8', stripe: '#ffd76a' } },
    parts: [{ type: 'wrap', cover: { paw: { big: 4, small: 3 } }, paint: p => stripes(p.d, ['yarn', 'stripe']) }] },

  make({ id: 'acc_bunny_slippers', name: 'Bunny slippers', slot: 'feet', price: 420, note: 'Eight more ears than usual',
    colorways: { white: { fluff: '#fff6f2', pink: '#ff9fb8' }, grey: { fluff: '#b4b2c4', pink: '#ffb0c4' }, choc: { fluff: '#9a6a4c', pink: '#ffc0b0' } } },
    K.bunny, [paw(2, 1, 'fluff'), ...shoe(K.bunny, { heel: { big: 2, small: 1 },
      side: { big: ['.w.w.', '.p.p.', 'wwwww', 'wewew', 'ddddd'], small: ['w.w.', 'www.', 'ewew', 'dddd'] },
      front: BUNNY, hind: BUNNY })]),

  make({ id: 'acc_sneakers', name: 'Sneakers', slot: 'feet', price: 300, note: 'Not faster. Louder',
    colorways: { red: { shoe: '#e0483f', sole: '#fff6ea', lace: '#ffe3d0' }, blue: { shoe: '#3f7fd9', sole: '#fff6ea', lace: '#ffd84a' }, lime: { shoe: '#8fc93f', sole: '#fff6ea', lace: '#4a4a66' }, night: { shoe: '#4a4668', sole: '#ffb0c8', lace: '#fff6ea' } } },
    K.sneak, [paw(3, 2, 'shoe', 'sole'), ...shoe(K.sneak, {
      side: { big: ['luw...', 'uuuw..', 'uuuuss', 'ssssss'], small: ['luw..', 'uuuss', 'sssss'] },
      front: { big: ['lul', 'uwu', 'sss', 'SSS'], small: ['uwu', 'sss'] } })]),

  make({ id: 'acc_light_sneakers', name: 'Light-up high-tops', slot: 'feet', price: 680, note: 'Seen from space, probably',
    colorways: { violet: { shoe: '#7a5bd0', strap: '#ffd84a', lamp: '#4fd8f0', sole: '#fff6ea' }, black: { shoe: '#4c4a66', strap: '#ff6f91', lamp: '#8be04a', sole: '#fff6ea' }, pink: { shoe: '#ff8fb5', strap: '#fff6ea', lamp: '#ffc93a', sole: '#fff6ea' }, teal: { shoe: '#2fa59a', strap: '#fff6ea', lamp: '#ff6a5a', sole: '#fff6ea' } } },
    K.light, [paw(5, 3, 'shoe', 'lamp+'), ...shoe(K.light, {
      side: { frames: [['luu..', 'ttt..', 'uuuu.', 'uuuss', 'aabba'], ['luu..', 'ttt..', 'uuuu.', 'uuuss', 'bbaab']], small: [['ttt.', 'uuus', 'abba'], ['ttt.', 'uuus', 'baab']] },
      front: { big: ['luu', 'ttt', 'uuu', 'sss', 'aba'], small: ['ttt', 'sss', 'aba'] } })]),

  make({ id: 'acc_cowboy_boots', name: 'Cowboy boots', slot: 'feet', price: 540, note: 'This sofa is big enough for one',
    colorways: { red: { boot: '#b8343f', stitch: '#ffe9c4', heel: '#c98a5a' }, tan: { boot: '#a86238', stitch: '#ffe3a6', heel: '#5e3a34' }, sky: { boot: '#4f9ac0', stitch: '#fff0c0', heel: '#a8683f' }, cream: { boot: '#f0dcb8', stitch: '#d0604a', heel: '#8a5a44' } } },
    K.cow, [paw(4, 3, 'boot', 'heel'), ...shoe(K.cow, {
      side: { big: ['b.b...', 'bsb...', 'bsbl..', 'bbbbbb', 'h..hhh'], small: ['bsb..', 'bbbbb', 'h.hhh'] },
      front: { big: ['b.b', 'bsb', 'bsb', 'bbd', 'hhh'], small: ['bsb', 'bbd', 'hhh'] } })]),

  make({ id: 'acc_snow_boots', name: 'Snow boots', slot: 'feet', price: 480, note: 'For looking at snow from indoors',
    colorways: { plum: { boot: '#8a4f8f', fur: '#fff3e4', sole: '#4c3a58' }, pine: { boot: '#3f8f6f', fur: '#fff3e4', sole: '#34444c' }, cocoa: { boot: '#8f5f44', fur: '#ffe6c4', sole: '#4c3634' }, ice: { boot: '#6fb4e0', fur: '#ffffff', sole: '#4a5a86' } } },
    K.snow, [paw(4, 3, 'boot', 'sole'), ...shoe(K.snow, { heel: 2,
      side: { big: ['.fff..', 'fffff.', 'FfFfF.', '.bbbbl', '.sssss'], small: ['.fff.', 'fffff', '.bbbb', '.ssss'] },
      front: { big: ['fff.', 'ffff', 'fFfF', 'bbd.', 'sss.'], small: ['fff', 'fFf', 'bbd', 'sss'] }, hind: { big: ['ffff', 'fFfF', 'bbd.', 'sss.'], small: ['fff', 'bbd', 'sss'] } })]),

  { id: 'acc_ballet_shoes', name: 'Ballet shoes', slot: 'feet', price: 380, note: 'Always lands on pointe',
    colorways: { rose: { satin: '#ff8fae', ribbon: '#e85f8a' }, violet: { satin: '#a884e0', ribbon: '#7a55c0' }, mint: { satin: '#6fd0b4', ribbon: '#2f9f86' }, scarlet: { satin: '#e2473f', ribbon: '#b52c3f' } },
    parts: [{ type: 'wrap', edge: false, cover: { paw: { big: 5, small: 4 } }, paint: p => {
      if (p.view === 'curl') return p.d < 2 ? p.w === 0 ? 'satin-' : 'satin' : p.d === 3 ? 'ribbon' : null;
      if (p.d < 2) return p.d ? 'satin' : 'satin-';
      const c = p.view === 'front' ? Math.abs(p.w) - 1 : p.w; return (c + p.d) % 3 === (p.big ? 1 : 0) ? 'ribbon' : null; // winds up the leg
    } }] },

  make({ id: 'acc_roller_skates', name: 'Roller skates', slot: 'feet', price: 620, note: 'Brakes sold separately',
    colorways: { white: { boot: '#fff3ec', trim: '#ff7fa0', wheel: '#ff9f3a' }, aqua: { boot: '#58c4d0', trim: '#fff3dc', wheel: '#ff6f91' }, sun: { boot: '#ffd05a', trim: '#e2574a', wheel: '#6a8fe8' }, plum: { boot: '#8f5fc0', trim: '#ffe07a', wheel: '#6fdca0' } } },
    K.roll, [paw(4, 3, 'boot', 'wheel'), ...shoe(K.roll, {
      side: { big: ['ttb..', 'bbbb.', 'bbbbb', 'ww.ww', 'WW.WW'], small: ['ttb..', 'bbbbb', 'ww.ww'] },
      front: { big: ['ttt', 'btb', 'bbd', 'w.w', 'W.W'], small: ['ttt', 'bbb', 'w.w'] } })]),

  make({ id: 'acc_ice_skates', name: 'Ice skates', slot: 'feet', price: 560, note: 'The water is finally behaving',
    colorways: { white: { boot: '#fff6f0', trim: '#6fa8e8', blade: '#b8cbe6' }, red: { boot: '#d9404f', trim: '#fff3e4', blade: '#c8d6ec' }, navy: { boot: '#4a5fa0', trim: '#ffd84a', blade: '#c8d6ec' }, mint: { boot: '#7fd6b8', trim: '#fff6ea', blade: '#b8cbe6' } } },
    K.ice, [paw(4, 3, 'boot', 'blade'), ...shoe(K.ice, {
      side: { big: ['ttt....', 'bbb....', 'bbbbb..', '.I..I.i', 'iiiiii.'], small: ['tbb...', 'bbbb.i', 'iiiii.'] },
      front: { big: ['ttt', 'bbd', 'bbd', '.i.', '.i.'], small: ['ttt', 'bbd', '.i.'] } })]),

  make({ id: 'acc_flippers', name: 'Flippers', slot: 'feet', price: 340, note: 'Bath time stays cancelled',
    colorways: { lagoon: { fin: '#2fb0c8', strap: '#ffd84a' }, coral: { fin: '#ff7a6a', strap: '#fff0dc' }, lime: { fin: '#8fd04a', strap: '#4a5a6a' }, sun: { fin: '#ffc93a', strap: '#e2574a' } } },
    K.flip, [paw(3, 2, 'fin'), ...shoe(K.flip, {
      side: { big: ['ss.....', 'fflf...', 'fdfdfll', 'ddddddd'], small: ['sll..', 'fdfdll', 'dddddd'].map(r => r.padEnd(6, '.')) },
      front: { big: ['sss..', 'fff..', 'fdfd.', 'fdfdf'], small: ['ss..', 'fff.', 'fdfd'] }, hind: { big: ['fff..', 'fdfd.', 'fdfdf'], small: ['fff.', 'fdfd'] } })]),

  make({ id: 'acc_elf_shoes', name: 'Elf shoes', slot: 'feet', price: 460, note: 'Impossible to sneak in',
    colorways: { green: { felt: '#4fa84f', cuff: '#e2473f', bell: '#ffd24a' }, red: { felt: '#d9404a', cuff: '#fff3e4', bell: '#ffd24a' }, violet: { felt: '#8a5fc8', cuff: '#ffd76a', bell: '#ffe9a0' }, frost: { felt: '#5fa8e0', cuff: '#fff6ea', bell: '#ffd24a' } } },
    K.elf, [paw(3, 3, 'felt'), ...shoe(K.elf, {
      side: { big: ['....yy.', 'ccc.yY.', 'ggg..gg', 'gggggg.'], small: ['cc..y', 'ggg.g', 'dddd.'] },
      front: { big: ['ccc', 'gyy', 'gyY', 'ddd'], small: ['ccc', 'gyg', 'ddd'] } })]),

  { id: 'acc_leg_warmers', name: 'Leg warmers', slot: 'feet', price: 190, note: 'Paws stay free for crimes',
    colorways: { berry: { wool: '#e0508a', cuff: '#ffd45a' }, teal: { wool: '#2f9fa0', cuff: '#ff9a86' }, violet: { wool: '#8a66d0', cuff: '#8fe6b8' }, sky: { wool: '#5f9fe6', cuff: '#e2506a' } },
    parts: [{ type: 'wrap', edge: false, puff: 1, cover: { front: warm, hind: warm }, paint: p => p.d === (p.big ? 2 : 1) ? 'cuff' : Math.abs(p.w) % 2 ? 'wool' : 'wool-' }] },

  { id: 'acc_odd_socks', name: 'Odd socks', slot: 'feet', price: 130, note: 'The dryer has the other two',
    colorways: { party: { red: '#e8505a', cream: '#fff3dc', blue: '#4f8fe0', dot: '#ffe07a' }, garden: { red: '#5fb060', cream: '#fff6d0', blue: '#ff8fb0', dot: '#fff6ea' }, dusk: { red: '#7a5bc8', cream: '#ffc9a0', blue: '#2f9f98', dot: '#fff0c0' } },
    parts: [{ type: 'wrap', cover: { paw: 6 }, paint: p => {
      const tall = p.view === 'front' ? (p.part === 'front') === (p.side < 0) : (p.part === 'hind') === p.near;
      return tall ? stripes(p.d, ['red', 'cream']) : p.d > 2 ? null : p.d === 1 && Math.abs(p.w) % 2 ? 'dot' : 'blue';
    } }] },

  { id: 'acc_winged_sandals', name: 'Winged sandals', slot: 'feet', price: 1200, note: 'Express delivery of nothing',
    colorways: { gold: { strap: '#f0b93a', wing: '#fff6ea' }, silver: { strap: '#a8b4d0', wing: '#bfe6ff' }, rose: { strap: '#d9707a', wing: '#ffd9e6' } },
    parts: [
      { type: 'wrap', edge: false, cover: { paw: { big: 4, small: 3 } }, paint: p => p.d === 0 ? 'strap-' : p.d === (p.big ? 3 : 2) ? 'strap' : p.d === 1 && Math.abs(p.w) === 2 ? 'strap' : null },
      { type: 'draw', at: 'paws', view: ['side', 'front'], draw(g) {
        const side = g.view === 'side', mid = g.to('ground')[0], dir = side ? -1 : mid < 0 ? 1 : -1;
        if (side ? !g.spot.near : g.spot.part === 'front' && g.age !== 'kitten') return; // only where there is room
        const up = g.big ? ['...ww', '..www', 'wwwW.', 'wwW..', '.W...'] : ['..w', 'www', 'WW.'], down = g.big ? ['.wwww', 'wwwW.', 'wWw..', '.W...'] : ['ww.', 'www', '.WW'], w = g.motion.flap ? down : up;
        w.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') g.px((side ? -2 : dir * 2) + dir * i, j - w.length - (g.big ? 1 : 0) + 1, ch === 'w' ? 'wing' : 'wing--'); }));
      } }] },

  make({ id: 'acc_astronaut_boots', name: 'Moon boots', slot: 'feet', price: 850, note: 'One small step, four times',
    colorways: { classic: { suit: '#eef0f8', ring: '#f0603f', sole: '#7a86a8' }, sun: { suit: '#ffd05a', ring: '#5a78d0', sole: '#7a5a6a' }, mint: { suit: '#c4f0dc', ring: '#8a62c8', sole: '#5a8a8a' }, dusk: { suit: '#8a8fc0', ring: '#ffe07a', sole: '#4a4a70' } } },
    K.astro, [paw(4, 3, 'suit', 'sole'), ...shoe(K.astro, { heel: 2,
      side: { big: ['lwwwd..', 'rrrrr..', 'lwwwww.', 'wwwwwwd', 'ggggggg'], small: ['rrrrr.', 'lwwwww', 'gggggg'] },
      front: { big: ['lwwd', 'rrrr', 'lwwd', 'wwwd', 'gggg'], small: ['rrr', 'lwd', 'ggg'] } })]),

  make({ id: 'acc_duck_slippers', name: 'Duck slippers', slot: 'feet', price: 440, note: 'In a row at last',
    colorways: { yellow: { down: '#ffd84a', bill: '#ff8a2f', eye: '#4a3a4a' }, white: { down: '#fff6ea', bill: '#ffa53a', eye: '#4a3a4a' }, mallard: { down: '#3f9f78', bill: '#ffd24a', eye: '#24344a' }, rose: { down: '#ffb0c8', bill: '#ff7a4a', eye: '#5a3a5a' } } },
    K.duck, [paw(3, 2, 'down'), ...shoe(K.duck, { heel: { big: 2, small: 1 },
      side: { big: ['.lyy...', 'yyyey..', 'yyyyooo', 'yyyyoo.', 'ddddd..'], small: ['lyy..', 'yeyoo', 'ddd..'] },
      sleep: { big: ['yyyey..', 'yyyyooo', 'ddddoo.'], small: ['lyy..', 'yeyoo', 'ddd..'] },
      front: { big: ['.lyy.', 'yeyey', 'yoooy', 'ddddd'], small: ['.lyy.', 'yeyey', 'yoooy'] }, hind: { big: ['.lyy.', 'yeyey', 'yoooy', 'ddddd'], small: ['.lyy.', 'yeyey', 'yoooy'] } })]),

  make({ id: 'acc_monster_feet', name: 'Monster feet', slot: 'feet', price: 520, note: 'Stomp quietly, please',
    colorways: { green: { fur: '#6fc04a', claw: '#fff6dc' }, blue: { fur: '#4f9ae0', claw: '#fff6dc' }, violet: { fur: '#9a66d8', claw: '#ffe07a' }, pink: { fur: '#ff7fb0', claw: '#fff6dc' } } },
    K.mon, [paw(3, 2, 'fur'), ...shoe(K.mon, { heel: 2,
      side: { big: ['.l.l...', 'lffff..', 'fffffl.', 'fdfdfff', 'dfcfcfc'], small: ['l.l...', 'ffffl.', 'fcfcfc'] },
      front: { big: ['l.l..', 'ffff.', 'fdfff', 'cfcfc'], small: ['l.l.', 'ffff', 'cfcf'] }, hind: { big: ['l.l..', 'ffff.', 'fdfff', 'cfcfc'], small: ['l.l.', 'ffff', 'cfcf'] } })]),
];
