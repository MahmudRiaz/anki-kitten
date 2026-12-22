// Puts worn items on the cat. The body calls wrap() on each piece of itself (conforming garments)
// and zone() at each step of the layer order (rigid drawings, bands, strips, capes).
import { FW, FH, GROUND, PART, TAG, shiftTone, splitTone, lum } from './pixels.js';
import { take, probe } from './body.js';

export const SLOTS = ['torso', 'feet', 'back', 'neck', 'face', 'head'];           // also the order in which they are put on
export const ZONES = ['behind', 'onBody', 'neck', 'overNeck', 'face', 'hat', 'overHat', 'front'];
export const ANCHORS = ['headTop', 'brow', 'eyes', 'nose', 'mouth', 'chin', 'earL', 'earR', 'cheekL', 'cheekR', 'throat', 'back', 'withers', 'rump', 'chest', 'belly', 'tail', 'tailTip', 'paws', 'food', 'hand', 'ground'];
export const PART_TYPES = ['sprite', 'wrap', 'band', 'strip', 'cape', 'draw'];
const FEET_BOTTOM = new Set(['headTop', 'brow', 'back', 'withers', 'ground', 'food', 'paws']); // sprites stand on these anchors, elsewhere they are centred
const R = Math.round;
export const size = (v, big) => v && typeof v === 'object' && !Array.isArray(v) && ('big' in v || 'small' in v) ? (big ? v.big ?? v.small : v.small ?? v.big) : v;

// A 17 wide hat on a 15 wide head: drop one column on each side
export function squeeze(g) { const w = g[0].length, a = R(w * .28), b = w - 1 - a; return g.map(r => [...r].filter((_, i) => i !== a && i !== b).join('')); }
export function gridsOf(part, big) {
  const main = part.frames || (part.grid ? [part.grid] : []);
  if (big) return main;
  if (part.small) return Array.isArray(part.small[0]) ? part.small : [part.small];
  const at = part.at || '';
  return main.map(g => g[0].length > 13 && /^(headTop|brow)$/.test(at) ? squeeze(g) : g);
}
const gridCache = new WeakMap();
const grids = (part, big) => { let e = gridCache.get(part); if (!e) gridCache.set(part, e = {}); return e[big] || (e[big] = gridsOf(part, big)); };

export const DISHES = {
  bowl:  ['ddddddddddddddd', '.ddddddddddddd.', '.dddddwwwddddd.', '..DDDDDDDDDDD..'],
  plate: ['ddddddddddddddddd', '..DDDDDDDDDDDDD..'],
  can:   ['wwwwwwwwwww', 'ddddddddddd', 'ddlddddddDd', 'ddlddddddDd', 'WWWWWWWWWWW'],
  cup:   ['.ddddddd.', '.dlddddD.', '.dlddddD.', '..ddddD..'],
  mat:   ['ddddddddddddddddd'],
};

const q = { s: 0, t: 0, n: 1, len: 1, u: 0, v: 0, view: '', big: true, x: 0, y: 0 };

export class Dresser {
  constructor(X, worn) {
    this.X = X; this.worn = worn; this.ears = 'under'; this.hatOn = worn.some(w => w.slot === 'head'); this.dressed = worn.some(w => w.slot === 'torso'); this.hooded = !this.hatOn && worn.some(w => (w.item.parts || []).some(q => q.hood));
    for (const w of worn) { if (this.hatOn && w.slot !== 'head' && w.slot !== 'face') continue; if (w.item.ears === 'hide') this.ears = 'hide'; else if (w.item.ears === 'over' && this.ears !== 'hide') this.ears = 'over'; }
  }
  tone(w, name) { const e = w.pal.t[name]; if (!e && name) this.X.fail(w.item.id, `unknown colour "${name}"`); return e; }
  shows(w, part) { const v = part.view; if (v && !(Array.isArray(v) ? v.includes(this.X.view) : v === this.X.view)) return false; if (part.hood && this.hatOn) return false; if (part.poses && !part.poses.includes(this.X.pose)) return false; return !(part.ages && !part.ages.includes(this.X.age)); }

  // ----- conforming garments -----
  wrap(l, isHead, legs) {
    for (const w of this.worn) for (const part of w.item.parts || []) {
      const cape = part.type === 'cape' && this.X.view === 'curl';
      if ((part.type !== 'wrap' && !cape) || !this.shows(w, part)) continue;
      if (cape) this.paintWrap(l, w, { cover: { body: (p) => p.u > .3 && p.u < .82 && p.v < .72 }, puff: 0, paint: p => this.capePaint(part, p.u, p.v / .72, R(p.a), p.b, R(this.X.dim.n * .5), R(this.X.dim.m * .72)) });
      else this.paintWrap(l, w, part, legs);
    }
  }
  paintWrap(l, w, part, legs) {
    const X = this.X, big = X.A.big, cover = typeof part.cover === 'function' ? null : part.cover || {}, tag = TAG.item + SLOTS.indexOf(w.slot), names = part.parts || ['body', 'front', 'hind'];
    const pawH = cover && size(cover.paw, big), hit = [];
    for (let y = l.y0; y <= l.y1; y++) for (let x = l.x0; x <= l.x1; x++) {
      const i = y * FW + x; if (!l.part[i] || l.c[i] < 0) continue;
      const p = probe(X, l, i, x, y);
      let on;
      if (!cover) on = names.includes(p.part) && X.guard(w.item.id, part.cover, p);
      else {
        const r = size(cover[p.part], big); on = false;
        if (typeof r === 'function') on = X.guard(w.item.id, r, p); else if (Array.isArray(r)) on = p.u >= r[0] && p.u <= r[1]; else if (typeof r === 'number') on = r > 0 && p.u <= r; else if (r === true) on = true;
        if (!on && pawH && (p.part === 'front' || p.part === 'hind')) on = p.d < pawH;
      }
      if (!on) continue;
      let name = typeof part.paint === 'function' ? X.guard(w.item.id, part.paint, p) : part.paint; if (!name) continue;
      if (part.shade !== false && !splitTone(name)[1]) {
        if (p.part === 'body') { if (X.view === 'front') { if (p.c >= p.w - .5) name += '-'; } else if (p.b === 0) name += '+'; else if (p.c < (big ? 2 : 1)) name += '-'; }
        if (p.part === 'head' && p.hy === 0 && p.c < p.hw - 2) name += '+';
      }
      let e = this.tone(w, name); if (!e) continue; if (!p.near) e = w.pal.dn[name] || e;
      l.c[i] = e.c; l.o[i] = e.o; l.k[i] = e.k; l.tag[i] = tag; hit.push(x, y);
    }
    if (!hit.length) return;
    const set = this.mark || (this.mark = new Uint8Array(FW * FH)); set.fill(0);
    for (let n = 0; n < hit.length; n += 2) set[hit[n + 1] * FW + hit[n]] = 1;
    const N4 = [[0, -1], [-1, 0], [1, 0], [0, 1]], grown = [];
    const puff = size(part.puff, big);
    if (puff && !legs) for (let n = 0; n < hit.length; n += 2) for (const [dx, dy] of N4) {
      const x = hit[n] + dx, y = hit[n + 1] + dy; if (y >= GROUND || l.at(x, y) >= 0) continue;
      const i = hit[n + 1] * FW + hit[n], j = y * FW + x; if (dy > 0 || l.far[i] === 1) continue; // thickness grows up and sideways, and not between far legs
      l.put(x, y, l.c[i], l.o[i], l.k[i], tag); l.part[j] = l.part[i]; l.a[j] = l.a[i]; l.b[j] = l.b[i]; l.m[j] = l.m[i]; l.far[j] = l.far[i]; grown.push(j);
    }
    for (const j of grown) set[j] = 1;
    if (part.edge === false) return;
    for (let y = l.y0; y <= l.y1; y++) for (let x = l.x0; x <= l.x1; x++) {
      const i = y * FW + x; if (set[i] || l.c[i] < 0 || l.tag[i] >= TAG.eye && l.tag[i] < TAG.item) continue;
      for (const [dx, dy] of N4) { const j = (y + dy) * FW + x + dx; if (!set[j]) continue;
        const line = Math.abs(lum(l.o[j]) - lum(l.c[i])) < .13 && l.tag[i] < TAG.item ? w.pal.t[w.pal.names[0] + '++'].c : l.o[j];
        l.c[i] = line; l.tag[i] = tag; l.o[i] = l.o[i]; break; }
    }
  }

  // ----- everything drawn at a step of the layer order -----
  zoneOf(w, part) {
    if (part.z) return typeof part.z === 'object' ? part.z[this.X.view] || 'onBody' : part.z;
    if (part.type === 'cape') return this.X.view === 'front' ? 'behind' : 'onBody';
    return { head: 'hat', face: 'face', neck: 'neck', back: part.type === 'band' || part.type === 'strip' ? 'neck' : this.X.view === 'front' ? 'behind' : 'onBody', torso: part.type === 'band' ? 'neck' : 'onBody', feet: 'onBody' }[w.slot];
  }
  zone(z) {
    const X = this.X;
    if (z === 'front' && X.food) this.food(X.food);
    // asleep, a cape lies over everything that stands out from the clothes
    const covered = z === 'onBody' && X.view === 'curl' && this.worn.some(w => (w.item.parts || []).some(p => p.type === 'cape' && this.shows(w, p)));
    for (const w of this.worn) {
      if (covered && w.slot === 'torso') continue;
      let l = null; const tag = TAG.item + SLOTS.indexOf(w.slot), flush = () => { if (l) X.out.over(l.outline()); l = null; };
      for (const part of w.item.parts || []) {
        if (part.type === 'wrap' || this.zoneOf(w, part) !== z || !this.shows(w, part)) continue;
        if (part.type === 'cape' && X.view === 'curl') continue;
        if (part.sep || part.outline === false) flush();
        const each = part.at === 'paws' && Array.isArray(X.an.paws) ? X.an.paws.length : 0; // every paw gets its own outline
        if (each) { flush(); for (let n = 0; n < each; n++) { l = take(); this.only = n; this.guardDraw(w, part, l, tag); if (part.outline === false) { X.out.over(l); l = null; } else flush(); } this.only = -1; continue; }
        if (!l) l = take();
        this.guardDraw(w, part, l, tag);
        if (part.outline === false) { X.out.over(l); l = null; }
      }
      flush();
    }
  }
  guardDraw(w, part, l, tag) {
    try { this[part.type || 'sprite'] ? this[part.type || 'sprite'](w, part, l, tag) : this.X.fail(w.item.id, `unknown part type "${part.type}"`); } catch (e) { this.X.fail(w.item.id, e.message); }
  }
  spots(part, def) { const a = this.X.an[part.at || def]; if (!a) return []; return Array.isArray(a) ? a.filter((s, n) => (!(this.only >= 0) || n === this.only) && (!part.which || part.which === s.part)) : [a]; }
  dot(l, w, x, y, name, tag, tone = 0) { if (!name) return; let e = this.tone(w, name); if (!e) return; if (tone < 0) e = w.pal.dn[name] || e; if (y < GROUND + (this.X.view === 'curl' ? 1 : 6)) l.put(x, y, e.c, e.o, e.k, tag); }

  sprite(w, part, l, tag) {
    const X = this.X, big = X.A.big, gs = grids(part, big); if (!gs.length) return;
    const fr = part.anim === 'step' ? X.f : X.m.flap, g = gs[fr % gs.length], W = g[0].length, H = g.length, at = part.at || { head: 'headTop', face: 'eyes', neck: 'throat', back: 'back', torso: 'chest', feet: 'paws' }[w.slot];
    const [ox, oy] = size(part.origin, big) || [(W - 1) >> 1, FEET_BOTTOM.has(at) ? H - 1 : H >> 1], dx = size(part.dx, big) || 0, dy = size(part.dy, big) || 0, amp = part.sway || 0;
    const a = X.an[at]; if (!a) { if (!ANCHORS.includes(at)) X.fail(w.item.id, `unknown anchor "${at}"`); return; }
    const low = at === 'throat' && !part.dangle ? Math.max(0, a.y + dy + H - 1 - oy - (GROUND - 1)) : 0; // never through the floor
    for (const s of this.spots(part, at)) for (const flip of part.mirror ? [1, -1] : [1]) for (let j = 0; j < H; j++) {
      const f = H > 1 ? j / (H - 1) : 0, off = amp ? R((X.m.sway - (X.view === 'side' ? X.m.wind * .8 : 0)) * amp * f ** 1.5) : 0;
      for (let i = 0; i < W; i++) { const ch = g[j][i]; if (ch === '.') continue; const name = w.item.key?.[ch]; if (!name) { X.fail(w.item.id, `letter "${ch}" is not in key`); continue; }
        this.dot(l, w, s.x + flip * (dx + i - ox) + off, s.y + dy + j - oy - low, name, tag, part.tone || (s.near === false ? -1 : 0)); }
    }
  }
  // The visible crescent of something wrapped round the neck: the head's own shape, moved a few pixels towards the body.
  // The step k = 1 lies under the outline of the head, so h counts rows that can be seen
  band(w, part, l, tag) {
    const X = this.X, { skull, neck, H } = X, big = X.A.big, h = size(part.h, big) || 2, inset = 1 - (size(part.wide, big) || 0), [dx, dy] = neck.dir, sideways = Math.abs(dx) > Math.abs(dy), first = H.sky + 2;
    const put = []; let lo = 99, hi = -99;
    for (let k = h + 1; k >= 2; k--) for (let j = first; j < H.H; j++) for (let i = 0; i < H.W; i++) {
      if (H.rows[j][i] === '.' ) continue; if (!sideways && (i < inset || i >= H.W - inset)) continue; if (sideways && j > H.H - 1 - (k > 1 ? 1 : 0)) continue;
      const x = skull.x + i + R(dx * k), y = skull.y + j + R(dy * k); if (y >= GROUND) continue;
      const a = x - skull.x, b = y - skull.y; if (b >= 0 && b < H.H && a >= 0 && a < H.W && H.rows[b][a] !== '.') continue; // behind the head
      const s = sideways ? y - skull.y : x - skull.x; if (s < lo) lo = s; if (s > hi) hi = s; put.push(x, y, s, k - 2);
    }
    q.n = hi - lo + 1; q.len = h; q.view = X.view; q.big = big;
    for (let i = 0; i < put.length; i += 4) { q.x = put[i]; q.y = put[i + 1]; q.s = put[i + 2] - lo; q.t = put[i + 3]; q.u = q.s / Math.max(1, q.n - 1); q.v = q.t / Math.max(1, h - 1);
      let name = typeof part.paint === 'function' ? part.paint(q) : part.paint; if (name && part.shade !== false && !splitTone(name)[1] && (q.s === 0 || q.s === q.n - 1)) name += '-';
      this.dot(l, w, q.x, q.y, name, tag); }
  }
  // Something long and loose hanging from an anchor: scarf ends, ribbons, ties, tassels
  strip(w, part, l, tag) {
    const X = this.X, big = X.A.big, W = size(part.w, big) || 3, len = size(part.len, big) || 5, ox = size(part.dx, big) || 0, oy = size(part.dy, big) || 0, loose = part.loose ?? 1;
    for (const s of this.spots(part, 'throat')) for (const flip of part.mirror ? [1, -1] : [1]) {
      let x = s.x + flip * ox, y = s.y + oy; q.n = W; q.len = len; q.view = X.view; q.big = big;
      for (let t = 0; t < len; t++) {
        const f = t / Math.max(1, len - 1), th = Math.max(-1.35, Math.min(1.35, loose * f * ((X.view === 'side' ? X.m.wind * .5 : 0) - X.m.sway * .35 - flip * (part.splay || 0)))), flat = Math.abs(th) > .85;
        for (let i = 0; i < W; i++) { q.s = i; q.t = t; q.u = i / Math.max(1, W - 1); q.v = f; q.x = R(x) + (flat ? 0 : i - (W >> 1)); q.y = R(y) + (flat ? i - 1 : 0);
          const name = typeof part.paint === 'function' ? part.paint(q) : part.paint; if (q.y < GROUND) this.dot(l, w, q.x, q.y, name, tag); }
        if (t < len - 1) { x -= Math.sin(th); y += flat ? .4 : 1; }
      }
      if (part.end) { const g = part.end, gw = g[0].length; g.forEach((r, j) => { for (let i = 0; i < gw; i++) if (r[i] !== '.' && R(y) + 1 + j < GROUND) this.dot(l, w, R(x) + i - (gw >> 1), R(y) + 1 + j, w.item.key?.[r[i]], tag); }); }
    }
  }
  capePaint(part, u, v, s, t, n, len) {
    q.u = Math.max(0, Math.min(1, u)); q.v = Math.max(0, Math.min(1, v)); q.s = s; q.t = t; q.n = n; q.len = len; q.view = this.X.view; q.big = this.X.A.big;
    let name = typeof part.paint === 'function' ? part.paint(q) : part.paint; const hem = size(part.hemH, q.big) || 1;
    if (part.hem && t >= len - hem) name = part.hem;
    if (name && part.shade !== false && !splitTone(name)[1]) { if (t === 0) name += '+'; else if (part.folds !== false && !(this.X.m.wind > 1) && q.v > .3 && (s + (t >> 2)) % 5 === 0) name += '-'; }
    return name;
  }
  cape(w, part, l, tag) {
    const X = this.X, B = X.body, m = X.m, flare = part.flare ?? 1, reach = size(part.len, X.A.big) ?? .9;
    if (X.view === 'front') {
      const top = B.by + 2, H = Math.max(4, Math.min(GROUND - top, R(B.bh * Math.min(1, reach + .05))));
      for (let j = 0; j < H; j++) { const half = B.half + 1 + R((j / 4) * flare), n = half * 2 + 1; for (let x = -half; x <= half; x++) this.dot(l, w, X.an.back.x + x, top + j, this.capePaint(part, (x + half) / (n - 1), j / (H - 1), x + half, j, n, H), tag); }
      return;
    }
    const H = Math.max(5, R(reach * (B.bh + X.A.leg))), W = B.W, right0 = W - (X.A.big ? 5 : 4);
    for (let j = 0; j < H; j++) {
      const f = j / (H - 1), back = R(j * .5 * flare + m.wind * f * f * 3 + (m.sway > 0 ? f * 1.4 : 0)), right = right0 - R(j * .45), left = 1 - back, n = right - left + 1;
      for (let i = left; i <= right; i++) { const lift = m.wind * f * (i < W * .4 ? .3 + (W * .4 - i) * .035 : .12) * 2.2, y = B.top(Math.max(0, Math.min(W - 1, i))) - 1 + j - R(lift); if (y < GROUND) this.dot(l, w, B.bx + i, y, this.capePaint(part, 1 - (i - left) / Math.max(1, n - 1), f, i - left, j, n, H), tag); }
    }
  }
  draw(w, part, l, tag) {
    const X = this.X, dx = size(part.dx, X.A.big) || 0, dy = size(part.dy, X.A.big) || 0;
    for (const s of this.spots(part, 'throat')) {
      const dot = (x, y, name) => this.dot(l, w, s.x + dx + R(x), s.y + dy + R(y), name, tag);
      part.draw({ px: dot, rect: (x, y, a, b, n) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) dot(x + i, y + j, n); }, big: X.A.big, age: X.age, view: X.view, pose: X.pose, frame: X.f, motion: X.m, size: X.dim, spot: s,
        line: (x0, y0, x1, y1, n) => { const k = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= k; i++) dot(x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, n); },
        to: name => { const a = X.an[name]; return a && !Array.isArray(a) ? [a.x - s.x, a.y - s.y] : null; } });
    }
  }

  // ----- food -----
  food({ item, pal, progress }) {
    const X = this.X, w = { item, pal, slot: 'food' }, tag = TAG.item + 9, st = item.stages, n = Math.min(st.length - 1, Math.floor(progress * st.length)), g = st[n], held = item.held && X.view === 'front', a = held ? X.an.hand : X.an.food;
    const l = take(), dish = held ? null : typeof item.dish === 'string' ? DISHES[item.dish] : item.dish, dh = dish ? dish.length : 0, W = g[0].length;
    const y0 = held ? a.y - (g.length >> 1) + 2 : GROUND - dh - g.length - (dish ? 1 : 0), x0 = a.x - ((W - 1) >> 1);
    g.forEach((r, j) => { for (let i = 0; i < W; i++) if (r[i] !== '.') { const name = item.key?.[r[i]]; if (!name) X.fail(item.id, `letter "${r[i]}" is not in key`); this.dot(l, w, x0 + i, y0 + j, name, tag); } });
    if (l.x1 >= 0) X.out.over(l.outline());
    if (dish) {
      const d = take(), dw = dish[0].length, dk = { d: 'dish', D: 'dish-', l: 'dish+', w: 'mark', W: 'mark-' };
      dish.forEach((r, j) => { for (let i = 0; i < dw; i++) if (r[i] !== '.') this.dot(d, w, a.x - ((dw - 1) >> 1) + i, GROUND - dh + j, typeof item.dish === 'string' ? dk[r[i]] : item.key?.[r[i]], tag); });
      X.out.over(d.outline());
    }
    if (X.o.chew !== undefined && n < st.length - 1) { // crumbs fly on every other bite
      const c = item.crumb || pal.names[0], f = X.o.chew, e = pal.t[c]; if (e) for (const [x, y] of [[[-9, -5], [8, -4]], [[-9, -3], [9, -6]], [[-8, -1], [9, -1]], []][f % 4]) X.out.put(a.x + x, (held ? a.y + 6 : GROUND - 2) + y, e.c, e.o, e.k, tag);
    }
  }
}
