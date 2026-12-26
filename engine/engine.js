// Pixel cat engine. No DOM here: render() returns raw pixels, browser.js turns them into canvases.
import { Buf, FW, FH, GROUND, CX, Palette, hex, ramp, lum, TAG } from './core/pixels.js';
import { AGES, HEADS, POSES, VIEWS, release } from './core/body.js';
import { Dresser, SLOTS, ZONES, ANCHORS } from './core/dress.js';
import { get, first, list, find, paletteOf, revision, register, registerItems, registerCoats, waysOf, colorsOf, WEAR_SLOTS } from './core/registry.js';
import { normalize, randomCat, encode, decode, countCombinations } from './core/recipe.js';

export { FW, FH, GROUND, CX, TAG, AGES, POSES, SLOTS, ZONES, ANCHORS, WEAR_SLOTS, normalize, randomCat, encode, decode, countCombinations, register, registerItems, registerCoats, get, list, find, waysOf, colorsOf };

// ---------- coat resolving ----------
const furCache = new WeakMap();
function furPalette(f) {
  let P = furCache.get(f); if (P) return P;
  const c = k => f[k] !== undefined ? hex(f[k]) : undefined, r = ramp(hex(f.base));
  const cols = { b: hex(f.base), d: c('shade') ?? r['-'], l: c('light') ?? r['+'], s: c('mark') ?? r['--'], t: c('mark2') ?? c('mark') ?? r['--'], w: c('white') ?? 0xfff6ec, i: c('ear') ?? 0xff9fb0 };
  P = new Palette(cols); P.o = c('outline') ?? r['!']; P.nose = c('nose') ?? 0xf0708a; P.dark = lum(cols.b) < .46;
  P.muzzle = c('muzzle') ?? (P.dark ? cols.l : lum(cols.b) > .9 ? 0xffffff : ramp(cols.b)['++']);
  for (const n of P.names) P.t[n].o = P.o;
  furCache.set(f, P); return P;
}

let errors = [];
export const lastErrors = () => errors;
const NO = () => false;
function build(recipe, pose, f, props) {
  const r = recipe, A = AGES[r.age], PO = POSES[pose], c = r.coat, pat = get('pattern', c.pattern) || {}, white = get('white', c.white) || {}, P = furPalette(get('fur', c.fur) || { base: '#f2a04e' });
  const X = {
    age: r.age, A, pose, f, H: A.big ? HEADS.big : HEADS.small, view: PO.view, P, an: {}, dim: { n: 1, m: 1, tail: 10, half: 8, chestH: 8 }, legN: 5, pawH: 2, out: null,
    pattern: pat.paint || NO, white: white.paint || NO, muzzle: white.muzzle ? P.t.w.c : pat.muzzle ? P.t[pat.muzzle].c : P.muzzle, whiteMuzzle: !!white.muzzle, eyeSlim: !!pat.slimEyes, greyHair: P.dark ? P.t['l+'].c : 0xffffff,
    ears: get('ears', c.ears) || first('ears'), shape: get('tail', c.tail) || {}, fluff: get('fluff', c.fluff) || {},
    eye: [c.eyes, c.eyes2 || c.eyes].map(e => hex(get('eyes', e)?.color || '#7ed957')),
    fail(id, msg) { if (errors.length < 50) errors.push({ id, msg, pose, age: r.age, frame: f }); },
    guard(id, fn, p) { try { return fn(p); } catch (e) { X.fail(id, e.message); return null; } },
    lidColor(l, x, y) { return lum(l.c[y * FW + x]) < .5 ? (P.dark ? P.t['l+'].c : P.t.b.c) : P.o; },
  };
  X.o = { ...PO.draw(f, A) }; X.m = X.o.m; if (props.eyes) X.o.eyes = props.eyes; if (props.look !== undefined) X.o.look = props.look;
  const worn = SLOTS.map(slot => { const w = r.wear[slot]; if (!w) return null; const item = get(slot, w.id); return item && { slot, item, pal: paletteOf(item, w.c) }; }).filter(Boolean);
  X.D = new Dresser(X, worn);
  return X;
}

const out = new Buf();
// Draw one frame into the shared buffer. Returns { buf, X }: used by render() and by the tools, valid until the next draw.
export function draw(recipe, { pose = 'sit', frame = 0, props = {} } = {}) {
  errors = []; const r = normalize(recipe);
  if (!POSES[pose]) pose = 'sit';
  const f = props.food; let food = null;
  if (f && (pose === 'eat' || pose === 'nibble')) { const id = typeof f === 'string' ? f : f.id, item = get('food', id); if (item) { food = { item, pal: paletteOf(item, f.c), progress: Math.max(0, Math.min(1, +props.progress || 0)) }; pose = item.held ? 'nibble' : 'eat'; } }
  const n = POSES[pose].frames; frame = ((Math.floor(+frame || 0) % n) + n) % n;
  release(); out.clear();
  const X = build(r, pose, frame, props); X.out = out; X.food = food;
  VIEWS[X.view](X);
  return { buf: out, X };
}

const cache = new Map(), MAX = 200; // 30 KB each; browser.js keeps the finished canvases
export const frameKey = (recipe, { pose = 'sit', frame = 0, props, facing } = {}) => JSON.stringify([revision(), recipe, pose, POSES[pose] ? ((Math.floor(+frame || 0) % POSES[pose].frames) + POSES[pose].frames) % POSES[pose].frames : 0, props || 0, facing === 'left' ? 1 : 0]);
// recipe -> { width, height, pixels (RGBA bytes), anchors, view, frames, fps }. Finished frames are kept.
export function render(recipe, opts = {}) {
  const key = frameKey(recipe, opts); let r = cache.get(key); if (r) return r;
  const { buf, X } = draw(recipe, opts), px = new Uint8ClampedArray(FW * FH * 4), left = opts.facing === 'left', mx = x => left ? 2 * CX - x : x;
  for (let y = Math.max(0, buf.y0); y <= buf.y1; y++) for (let x = buf.x0; x <= buf.x1; x++) { const c = buf.c[y * FW + x]; if (c < 0) continue; const x2 = mx(x); if (x2 < 0 || x2 >= FW) continue; const i = (y * FW + x2) * 4; px[i] = c >> 16; px[i + 1] = c >> 8 & 255; px[i + 2] = c & 255; px[i + 3] = 255; }
  const anchors = {}; for (const k in X.an) { const a = X.an[k]; anchors[k] = Array.isArray(a) ? a.map(q => ({ ...q, x: mx(q.x) })) : { x: mx(a.x), y: a.y }; }
  r = { width: FW, height: FH, ground: GROUND, centre: CX, pixels: px, anchors, view: X.view, pose: X.pose, frames: POSES[X.pose].frames, fps: POSES[X.pose].fps };
  if (cache.size >= MAX) for (const k of [...cache.keys()].slice(0, MAX >> 2)) cache.delete(k);
  cache.set(key, r); return r;
}
