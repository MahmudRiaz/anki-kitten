// The cat itself: proportions per age, one drawing function per view, and the anchors items hang from.
// Every body pixel stores where it sits on the body surface, so coats and garments can be painted on it in any pose.
import { Buf, FW, FH, GROUND, CX, PART, TAG } from './pixels.js';

export const AGES = {
  kitten: { bw: 13, bh: 8, leg: 3, tail: 7, tw: 2, big: false, sw: 11, sh: 8 },
  young:  { bw: 16, bh: 8, leg: 6, tail: 12, tw: 2, big: false, sw: 13, sh: 13 },
  adult:  { bw: 21, bh: 11, leg: 5, tail: 14, tw: 3, big: true, sw: 17, sh: 14 },
  senior: { bw: 22, bh: 12, leg: 4, tail: 12, tw: 3, big: true, sw: 19, sh: 13, old: true },
};
// The head always faces the viewer. b fur, m muzzle, n nose, y mouth. Ears are separate (see items/coats.js).
export const HEADS = {
  small: { W: 15, H: 12, mid: 7, sky: 3, eyeY: 6, eyeX: [2, 10], nose: 9, rows: [
    '...............', '...............', '...............',
    '..bbbbbbbbbbb..',
    '.bbbbbbbbbbbbb.',
    'bbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbb',
    'bbbbbbmnmbbbbbb',
    '.bbbbymmmybbbb.',
    '..bbbmymymbbb..'] },
  big: { W: 17, H: 14, mid: 8, sky: 4, eyeY: 7, eyeX: [3, 11], nose: 10, rows: [
    '.................', '.................', '.................', '.................',
    '..bbbbbbbbbbbbb..',
    '.bbbbbbbbbbbbbbb.',
    'bbbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbbb',
    'bbbbbbbmnmbbbbbbb',
    'bbbbbbymmmybbbbbb',
    '.bbbbbmymymbbbbb.',
    '..bbbbbmmmbbbbb..'] },
};
const INK = 0x221a2e, PINK = 0xff9fb0, MOUTH = 0x8a4a4e, TONGUE = 0xd9506e;
const CUT = [[], [1], [2, 1], [3, 1, 1], [4, 2, 1, 1], [5, 3, 2, 1, 1]];
const R = Math.round;

// Buffers are reused between frames, so a render allocates almost nothing
const pool = []; let used = 0;
export const take = () => (pool[used] || (pool[used] = new Buf()), pool[used++].clear());
export const release = () => { used = 0; };

// ---------- surface probe: what a painter is told about one pixel ----------
const p = { part: '', view: '', u: 0, v: 0, a: 0, b: 0, c: 0, d: 0, n: 1, w: 0, side: 1, near: true, hx: 0, hy: 0, hw: 8, x: 0, y: 0, big: true, age: '', chest: false, belly: false, paw: false, inner: false };
const NAMES = ['', 'body', 'front', 'hind', 'tail', 'head', 'ear'];
export function probe(X, l, i, x, y) {
  const part = l.part[i], a = l.a[i], b = l.b[i], m = l.m[i], D = X.dim;
  p.part = NAMES[part]; p.view = X.view; p.x = x; p.y = y; p.big = X.A.big; p.age = X.age; p.near = !l.far[i]; p.chest = p.belly = p.paw = p.inner = false; p.side = 1;
  p.a = a; p.b = b; p.c = 0; p.d = 0; p.hx = 0; p.hy = 0; p.w = 0;
  if (part === PART.body) {
    p.n = D.n; p.u = a / Math.max(1, D.n - 1);
    if (X.view === 'front') { if (X.o.loaf) p.u *= .86; p.c = Math.abs(m); p.side = m < 0 ? -1 : 1; p.v = 1 - .6 * p.c / D.half; p.w = D.half; p.chest = m > -100 && a >= 1 && a < D.chestH && p.c <= D.half * .5 * (1 - (a / D.chestH) ** 2) + .8; p.belly = p.c < 3; }
    else { p.v = b / Math.max(1, D.m - 1); p.c = D.m - 1 - b; p.w = D.m; p.belly = p.c < 2 && a > 3 && a < D.n - 4; p.chest = b > 1 && a < 4 + (b >> 1); }
  } else if (part === PART.front || part === PART.hind) { p.n = X.legN; p.u = Math.min(1, a / Math.max(1, X.legN - 1)); p.d = b; p.b = b; p.w = m; p.v = .5; p.paw = b < X.pawH; p.side = m < 0 ? -1 : 1; }
  else if (part === PART.tail) { p.n = D.tail; p.u = a / 26; p.a = R(p.u * D.tail); p.v = b / Math.max(1, X.A.tw - 1); }
  else if (part === PART.head) { p.hy = a; p.hx = b; p.hw = X.H.mid; p.n = X.H.H - X.H.sky; p.u = a / (p.n - 1); p.v = .5; p.side = b < 0 ? -1 : 1; p.c = Math.abs(b); }
  else if (part === PART.ear) { p.hy = a; p.hx = b; p.hw = X.H.mid; p.n = 5; p.u = 0; p.side = b < 0 ? -1 : 1; p.inner = !!m; p.c = Math.abs(b); }
  return p;
}

// ---------- coat ----------
// Paint fur on every body pixel: pattern first, then white areas, then soft light and shade
export function coat(X, l) {
  const { P, pattern, white } = X, { x0, x1, y0, y1 } = l;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * FW + x, part = l.part[i]; if (!part) continue;
    const q = probe(X, l, i, x, y);
    let s = X.guard('pattern', pattern, q) || 'b';
    const isWhite = X.guard('white', white, q); if (isWhite) s = 'w';
    if (part === PART.ear && q.inner) s = isWhite ? 'i' : s === 'b' || s === 'l' ? 'i' : 'i';
    if (s === 'b') {
      if (part === PART.body && X.view !== 'front') { if (q.b === 0) s = 'l'; else if (q.belly) s = 'd'; }
      if (part === PART.body && X.view === 'front' && q.chest) s = 'l';
      if (part === PART.head && q.hy === (X.A.big ? 0 : 0) && q.c < q.hw - 3) s = 'l';
      if (part === PART.head && q.hy === q.n - 1) s = 'd';
    }
    if (part === PART.body && l.far[i] === 2 && s !== 'w') s = s === 'b' || s === 'l' ? 'd' : s + '-';   // thigh line in the sitting view
    let e = P.t[s] || P.t.b;
    if (l.far[i] === 1) e = P.dn[s] || e;
    l.c[i] = e.c; l.o[i] = P.o; l.k[i] = e.k; l.tag[i] = TAG.fur;
  }
}

// ---------- pieces ----------
const CURVE = 26;
function tail(X, x0, y0, pts, l = take()) {
  const { A, shape } = X, [a0, b0, c0, d0] = pts, k = shape.len ?? 1, sc = q => [a0[0] + (q[0] - a0[0]) * k, a0[1] + (q[1] - a0[1]) * k], b = sc(b0), c = sc(c0), d = sc(d0), fat = shape.fat || [0, 0, 0];
  let lx = 0, ly = 0; X.dim.tail = Math.max(4, R(A.tail * k * 1.35));
  for (let i = 0; i <= CURVE; i++) {
    const t = i / CURVE, u = 1 - t, q = shape.curl ? shape.curl(t, A) : null;
    const x = u * u * u * a0[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0] + (q ? q[0] : 0), y = u * u * u * a0[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1] + (q ? q[1] : 0);
    const extra = R((t < .5 ? fat[0] + (fat[1] - fat[0]) * t * 2 : fat[1] + (fat[2] - fat[1]) * (t - .5) * 2) * (A.big ? 1 : .7)), w = A.tw + extra + (t > .5 ? 0 : 0);
    lx = R(x0 + x) - (extra >> 1); ly = R(y0 + y) - (extra >> 1);
    for (let j = 0; j < w; j++) for (let n = 0; n < w; n++) { if (w > 3 && (j === 0 || j === w - 1) && (n === 0 || n === w - 1)) continue; if (ly + j < GROUND) l.skin(lx + n, ly + j, PART.tail, i, j, 0); }
  }
  X.an.tail = { x: R(x0), y: R(y0) }; X.an.tailTip = { x: lx + 1, y: ly + 1 };
  return l;
}
// A leg from the belly to the ground. Pixels that already belong to the body stay body.
function leg(X, l, x0, bottom, dx, up, part, far, paws) {
  const { A } = X, top = bottom - 3, end = GROUND - up, w = 3, wide = far ? 3 : 4;
  const put = (x, y, a, d, m) => { if (l.at(x, y) >= 0 && l.part[y * FW + x] === PART.body && y < bottom) return; l.skin(x, y, part, Math.max(0, a), d, m, far ? 1 : 0); };
  if (Math.abs(dx) > Math.max(5, end - bottom + 2)) { // reaching: drawn along its length instead of row by row
    const n = Math.abs(dx) + 2, s = Math.sign(dx);
    for (let i = 0; i <= n; i++) { const y = R(top + 1 + (end - 3 - top - 1) * Math.min(1, i / (n - 2))); for (let j = 0; j < 3; j++) put(x0 + (s > 0 ? 1 : 1) + i * s, y + j, i - 1, n - i, j); }
    paws.push({ x: x0 + 1 + (n - 1) * s, y: end - 1, near: !far, part: NAMES[part] });
    return;
  }
  for (let y = top; y < end; y++) {
    const f = (y - top) / Math.max(1, end - 1 - top), d = end - 1 - y, sx = x0 + R(dx * f), ww = d < X.pawH ? wide : w;
    for (let i = 0; i < ww; i++) put(sx + i, y, y - bottom, d, i);
  }
  paws.push({ x: x0 + dx + 1, y: end - 1, near: !far, part: NAMES[part] });
}

function eyes(X, l, ox, oy) {
  const { P, H, A, o } = X, look = o.look || 0, wideEye = P.dark || X.eyeSlim;
  let mode = o.eyes || 'open'; if (A.old && mode === 'open') mode = 'half';
  const T = (x, y, c, tag = TAG.eye) => { const i = (oy + y) * FW + ox + x; if (l.c[i] >= 0) { l.c[i] = c; l.tag[i] = tag; } };
  H.eyeX.forEach((ex, n) => {
    const ey = H.eyeY, line = X.lidColor(l, ox + ex + 1, oy + ey + 1);
    if (mode === 'shut') { T(ex, ey + 2, line); T(ex + 1, ey + 3, line); T(ex + 2, ey + 2, line); return; }
    if (mode === 'happy') { T(ex, ey + 2, line); T(ex + 1, ey + 1, line); T(ex + 2, ey + 2, line); return; }
    const E = X.eye[n], K = INK, W = 0xffffff;
    let rows = look > 0 ? [[E, E, E], [E, W, K], [E, K, K], [E, E, E]] : look < 0 ? [[E, E, E], [W, K, E], [K, K, E], [E, E, E]] : [[E, K, E], [W, K, K], [K, K, K], [E, K, E]];
    if (wideEye) rows = look > 0 ? [[E, E, E], [E, W, K], [E, E, K], [E, E, E]] : [[E, E, E], [W, K, E], [E, K, E], [E, E, E]];
    if (!A.big) rows = rows.slice(0, 3);
    if (mode === 'half') { const i = (oy + ey) * FW + ox + ex + 1, lid = l.k[i]; rows = rows.slice(); rows[0] = [lid, lid, lid]; }
    rows.forEach((q, y) => q.forEach((c, x) => T(ex + x, ey + y, c)));
  });
}

function head(X, hx, hy) {
  const { P, H, A, o, D, ears, fluff } = X, l = take(), an = X.an, cx = hx + H.mid, sky = hy + H.sky;
  Object.assign(an, { head: { x: cx, y: hy }, headTop: { x: cx, y: sky - 2 }, brow: { x: cx, y: hy + H.eyeY - 2 }, eyes: { x: cx, y: hy + H.eyeY + 1 }, nose: { x: cx, y: hy + H.nose }, mouth: { x: cx, y: hy + H.nose + 2 }, chin: { x: cx, y: hy + H.H - 1 },
    earL: { x: hx + 2, y: hy + 1 }, earR: { x: hx + H.W - 3, y: hy + 1 }, cheekL: { x: hx + 1, y: hy + H.H - 3 }, cheekR: { x: hx + H.W - 2, y: hy + H.H - 3 } });
  const earBuf = b => {
    const g = A.big ? ears.big : ears.small || ears.big, wd = g[0].length, base = H.sky + (A.big ? 0 : 0) + 1 + (ears.dy || 0);
    g.forEach((r, j) => { for (let i = 0; i < wd; i++) { const ch = r[i]; if (ch === '.') continue; const y = hy + base - g.length + j; for (const s of [0, 1]) { const rel = i + (ears.dx || 0), x = s ? hx + H.W - 1 - rel : hx + rel;
      if (ch === 'b' || ch === 'i') b.skin(x, y, PART.ear, j, x - cx, ch === 'i' ? 1 : 0); else { b.skin(x, y, PART.ear, j, x - cx, 0); const e = P.t[ch] || P.t.l, q = y * FW + x; b.c[q] = -2 - (ch.charCodeAt(0)); } } } });
    return b;
  };
  H.rows.forEach((r, j) => { for (let i = 0; i < H.W; i++) if (r[i] !== '.') l.skin(hx + i, hy + j, PART.head, j - H.sky, i - H.mid, 0); });
  if (!D.hooded) for (const [dx, dy] of (fluff.cheek || [])) for (const s of [0, 1]) l.skin(s ? hx + H.W - 1 - dx : hx + dx, hy + H.H - 1 + dy, PART.head, H.H - 1 + dy - H.sky, s ? H.mid - dx : dx - H.mid, 0);
  const mark = b => { const m = []; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { const i = y * FW + x; if (b.c[i] < -1) { m.push(i, String.fromCharCode(-2 - b.c[i])); b.c[i] = 0; } } return m; };
  const marks = (b, m) => { for (let i = 0; i < m.length; i += 2) { const e = P.t[m[i + 1]] || P.t.l; b.c[m[i]] = e.c; b.k[m[i]] = e.k; } };
  if (D.ears !== 'hide') { earBuf(l); const m = mark(l); coat(X, l); marks(l, m); } else coat(X, l);
  // muzzle
  const T = (x, y, c, tag = TAG.face) => { const i = (hy + y) * FW + hx + x; if (l.c[i] >= 0) { l.c[i] = c; l.tag[i] = tag; } };
  const muz = X.muzzle, mouth = P.dark && !X.whiteMuzzle ? P.o : MOUTH;
  H.rows.forEach((r, j) => { for (let i = 0; i < H.W; i++) { const ch = r[i]; if (ch === 'm') T(i, j, muz); else if (ch === 'n') T(i, j, P.nose); else if (ch === 'y') T(i, j, mouth); } });
  if (A.old) { T(H.mid - 2, H.H - 1, X.greyHair); T(H.mid + 2, H.H - 1, X.greyHair); T(4, 5, X.greyHair); T(H.W - 5, 5, X.greyHair); }
  if (o.mouth === 'open') { const m = H.mid, h = H.H; T(m, h - 2, TONGUE); T(m, h - 1, TONGUE); T(m - 1, h - 2, P.o); T(m + 1, h - 2, P.o); T(m, h - 3, P.nose); }
  if (o.eyes === 'happy' || !A.big) for (const x of [1, H.W - 2]) T(x, A.big ? 11 : 9, PINK);
  D.wrap(l, true);
  eyes(X, l, hx, hy);
  l.outline();
  let over = null;
  if (D.ears === 'over') { over = earBuf(take()); const m = mark(over); coat(X, over); marks(over, m); over.outline(); for (let y = sky; y <= over.y1; y++) for (let x = over.x0; x <= over.x1; x++) over.del(x, y); }
  return { l, over };
}
// Neck wear, head, face, hat, ears on top if the hat asks for that
function putHead(X, hx, hy, neck) {
  const { out, D, H } = X;
  X.skull = { x: hx, y: hy, H }; X.neck = neck;
  const h = head(X, hx, hy); X.an.throat = neck.throat(hx, hy, H);
  D.zone('neck'); D.zone('overNeck');
  out.over(h.l);
  D.zone('face'); D.zone('hat');
  if (h.over) out.over(h.over);
  D.zone('overHat');
}
const NECK = {
  stand: { dir: [-.3, 1], throat: (x, y, H) => ({ x: x + H.mid - 1, y: y + H.H + 1 }) },
  front: { dir: [0, 1], throat: (x, y, H) => ({ x: x + H.mid, y: y + H.H + 1 }) },
  low: { dir: [-1, -.35], throat: (x, y, H) => ({ x: x - 2, y: y + H.H - 4 }) },
  curl: { dir: [1, -.1], throat: (x, y, H) => ({ x: x + H.W + 1, y: y + H.H - 5 }) },
};

// ---------- side view ----------
function side(X) {
  const { A, o, D, out, fluff } = X, an = X.an, st = o.stretch || 0, { bh } = A, W = A.bw + st, slope = o.slope || 0;
  const bx = CX - R(A.bw / 2) - 3 - (st >> 1), by = GROUND - A.leg - bh + (o.bob || 0) + (o.crouch || 0), top = i => by + R(slope * (i / (W - 1) - .5));
  X.dim = { n: W, m: bh }; X.legN = Math.max(2, A.leg); X.pawH = A.leg > 4 ? 2 : 1;
  const tl = A.tail, tw = o.tail || 0, paws = [], mid = R(W * .45);
  Object.assign(an, { back: { x: bx + mid, y: top(mid) }, withers: { x: bx + R(W * .62), y: top(R(W * .62)) }, rump: { x: bx + 2, y: top(2) }, chest: { x: bx + W - 3, y: top(W - 3) + bh - 3 }, belly: { x: bx + mid, y: top(mid) + bh - 1 }, ground: { x: CX, y: GROUND } });
  const HW = X.H.W, hx = bx + W - R(HW * .52) + (o.hx || 0), hy = top(W - 1) - R(X.H.H * .62) + (o.hy || 0);
  X.body = { bx, by, W, bh, top, view: 'side' };
  an.head = { x: hx + X.H.mid, y: hy };
  const t = tail(X, bx, top(0) + 1, o.tailPts ? o.tailPts(tl) : [[0, 0], [-5, 1], [-tl * .75, -tl * .2], [-tl * .45 + tw * 2, -tl]]); coat(X, t); t.outline();
  const legs = o.legs || [[0, 0], [0, 0], [0, 0], [0, 0]], lx = [3, W - 6, 1, W - 4], short = A.leg < 4 ? .5 : 1, bot = i => top(Math.min(W - 1, i + 1)) + bh;
  const L = (l, i) => leg(X, l, bx + lx[i], bot(lx[i]), Math.abs(legs[i][0]) > 6 ? legs[i][0] : R(legs[i][0] * (i < 2 ? .5 : short)), legs[i][1], i % 2 ? PART.front : PART.hind, i < 2, paws);
  const far = take(); L(far, 0); L(far, 1); coat(X, far); D.wrap(far); far.outline();
  const l = take(), cut = CUT[bh > 9 ? 4 : 3];
  for (let j = 0; j < bh; j++) { const k = cut[Math.min(j, bh - 1 - j)] || 0; for (let i = k; i < W - k; i++) l.skin(bx + i, top(i) + j, PART.body, W - 1 - i, j, 0); }
  if (fluff.body && !D.dressed) for (let i = 3; i < W - 3; i++) if (i % 4 !== 3) l.skin(bx + i, top(i) + bh, PART.body, W - 1 - i, bh - 1, 0);
  L(l, 2); L(l, 3); an.paws = paws;
  D.zone('behind'); out.over(t); out.over(far);
  coat(X, l); D.wrap(l); out.over(l.outline());
  D.zone('onBody');
  an.food = { x: hx + X.H.mid + (A.big ? 7 : 6), y: GROUND };
  putHead(X, hx, hy, o.low ? NECK.low : NECK.stand);
  D.zone('front');
}

// ---------- front view: sitting, or resting like a loaf ----------
function front(X) {
  const { A, o, D, out, fluff } = X, an = X.an, loaf = !!o.loaf, sw = A.sw + (loaf ? 6 : 0), sh = loaf ? R(A.sh * .5) + 2 : A.sh, half = sw >> 1, m = CX, bx = m - half, by = GROUND - sh, br = o.breathe || 0, H = X.H;
  X.dim = { n: sh, half, chestH: sh * .6 + 2 }; const ph = X.legN = R(sh * .45), pw = A.sw > 13 ? 3 : 2; X.pawH = 2;
  const tl = A.tail, wag = o.tail || 0, hx = m - H.mid, hy = by - H.H + 4 + (o.hy || 0) - br;
  X.body = { bx, by, W: sw, bh: sh, half, view: 'front' };
  Object.assign(an, { back: { x: m, y: by + R(sh * .35) }, withers: { x: m, y: by + 1 }, rump: { x: m, y: GROUND - 3 }, chest: { x: m, y: by + R(sh * .5) }, belly: { x: m, y: by + R(sh * .7) }, ground: { x: CX, y: GROUND }, food: { x: m, y: GROUND }, head: { x: m, y: hy } });
  an.paws = loaf ? [] : [{ x: m - pw + (pw >> 1), y: GROUND - 1, near: true, part: 'front' }, { x: m + 1 + (pw >> 1), y: GROUND - 1, near: true, part: 'front' }];
  const t = tail(X, bx + sw - 3, GROUND - A.tw - 1, loaf ? [[0, 0], [5, 1], [6, 0], [3, 1]] : [[0, 0], [tl * .5, 1], [tl * .75, -1], [tl * .55, -tl * .45 - wag]]); coat(X, t); t.outline();
  const l = take(), q = R(sw * (loaf ? .22 : .16));
  for (let j = 0; j < sh; j++) {
    const k = Math.max(0, R(q * (1 - j / (sh * .6)))) + (j === sh - 1 ? 1 : 0);
    for (let x = bx + k; x < bx + sw - k; x++) l.skin(x, by + j, PART.body, j, 0, x - m, !loaf && j > sh - 7 && j < sh - 2 && (Math.abs(x - m) === half - (j === sh - 6 ? 2 : 1)) && sw > 12 ? 2 : 0);
  }
  if (fluff.body && !D.dressed) for (const s of [-1, 1]) for (const j of [R(sh * .55), R(sh * .55) + 3]) if (j < sh - 1) l.skin(m + s * (half + 1), by + j, PART.body, j, 0, s * half);
  if (!loaf && A.sw > 12) for (const s of [-1, 1]) { for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) if (half - i + (j ? 1 : 0) > pw + 1) l.skin(m + s * (half - i + 1 - (j ? 1 : 1)), GROUND - 1 - j, PART.hind, 1 - j, j, s); an.paws.push({ x: m + s * (half - 1), y: GROUND - 1, near: true, part: 'hind' }); }
  D.zone('behind'); out.over(t);
  coat(X, l); D.wrap(l); out.over(l.outline());
  if (!loaf) {
    const f = take();
    for (let j = 0; j < ph; j++) for (let i = 1; i <= pw; i++) { f.skin(m - i, GROUND - ph + j, PART.front, j, ph - 1 - j, -i); if (!o.paw && !o.hold) f.skin(m + i, GROUND - ph + j, PART.front, j, ph - 1 - j, i); else if (o.hold && i) {} }
    if (o.hold) { f.clear(); an.paws = an.paws.filter(q => q.part === 'hind'); }
    else if (o.paw) an.paws.splice(1, 1);
    if (f.x1 >= 0) {
      coat(X, f); D.wrap(f, false, true); out.over(f);
      const put = (x, y, c) => { const i = y * FW + x; if (out.c[i] >= 0) out.c[i] = c; };
      for (let j = 0; j < ph; j++) { const y = GROUND - 1 - j, i = y * FW + m; const src = f.at(m - 1, y) >= 0 ? i - 1 : i + 1; put(m, y, j < ph - 1 ? f.o[src] : f.k[src]); if (j < 3) { put(m - pw - 1, y, f.o[i - 1] === X.P.o ? out.k[i - pw - 1] : f.o[i - 1]); put(m + pw + 1, y, f.at(m + 1, y) >= 0 && f.o[i + 1] !== X.P.o ? f.o[i + 1] : out.k[i + pw + 1]); } }
      for (let x = m - pw; x <= m + pw; x++) { const i = (GROUND - 1) * FW + x; out.put(x, GROUND, f.at(x, GROUND - 1) >= 0 ? f.o[i] : X.P.o, X.P.o, X.P.o, TAG.outline); }
    }
  } else { const y = GROUND - 2; for (const s of [-1, 1]) for (let i = 1; i < 4; i++) { const x = m + s * (i + 1), q = (y - (i === 3 ? 0 : 1)) * FW + x; if (out.c[q] >= 0) out.c[q] = out.k[q]; } }
  D.zone('onBody');
  putHead(X, hx, hy, NECK.front);
  if (o.paw) { // washing: a front paw held to the mouth
    const a = take(), ax = m + 1, ay = by + 3 - o.paw, len = o.paw + 5; X.legN = len;
    for (let j = 0; j < len; j++) for (let i = 0; i < pw; i++) if (!(j === 0 && pw > 2 && i === pw - 1)) a.skin(ax + i, ay + j, PART.front, len - 1 - j, j, i);
    an.paws.push({ x: ax + (pw >> 1), y: ay, near: true, part: 'front', up: true });
    coat(X, a); D.wrap(a); out.over(a.outline());
  }
  an.hand = { x: m, y: hy + H.H - 1 };
  if (o.hold) {
    D.zone('front');
    const a = take(), y0 = Math.min(GROUND - 5, an.hand.y + 1); X.legN = 6;
    for (const s of [-1, 1]) { for (let j = 0; j < 5; j++) for (let i = 0; i < pw; i++) a.skin(m + s * (5 + i) - (j < 1 ? s : 0), y0 + j, PART.front, 5 - j, j, i); an.paws.push({ x: m + s * 5, y: y0, near: true, part: 'front', up: true }); }
    coat(X, a); D.wrap(a); out.over(a.outline());
  } else D.zone('front');
}

// ---------- curled up asleep ----------
function curl(X) {
  const { A, o, D, out, fluff } = X, an = X.an, H = X.H, w = R(A.bw * 1.18) + 3, h = R(A.bh * .95) + (o.breathe || 0), bx = CX - (w >> 1) + 3, by = GROUND - h, cut = CUT[h > 9 ? 5 : 4];
  X.dim = { n: w, m: h }; X.legN = 5; X.pawH = 2; X.body = { bx, by, W: w, bh: h, top: () => by, view: 'curl' };
  const hx = bx - 6, hy = GROUND - H.H + 1, free = hx + H.W, mid = R((free + bx + w) / 2) - 1;
  Object.assign(an, { back: { x: mid, y: by }, withers: { x: free + 2, y: by }, rump: { x: bx + w - 5, y: by + 2 }, chest: { x: free + 1, y: GROUND - 3 }, belly: { x: mid, y: GROUND - 2 }, ground: { x: CX, y: GROUND }, food: { x: hx - 6, y: GROUND }, head: { x: hx + H.mid, y: hy } });
  const l = take();
  for (let j = 0; j < h; j++) { const k = j >= h - 2 ? 2 : cut[Math.min(j, h - 1 - j)] || 0; for (let i = Math.max(k, free - bx - 2); i < w - k; i++) l.skin(bx + i, by + j, PART.body, i, j, 0); }
  if (fluff.body && !D.dressed) for (let i = free - bx + 1; i < w - 6; i++) if (i % 4 !== 1) l.skin(bx + i, by - 1, PART.body, i, 0, 0);
  D.zone('behind');
  coat(X, l); D.wrap(l); out.over(l.outline());
  const t = tail(X, bx + w - 4, GROUND - A.tw - 2, [[0, -2], [3, 3], [-6, 2], [-w * .46, 1]]); coat(X, t); out.over(t.outline());
  D.zone('onBody');
  // one front paw peeks out beside the chin, so socks and boots show here too
  const f = take(); for (let i = 0; i < 5; i++) for (let j = 0; j < 2 + (A.big ? 1 : 0); j++) if (!(i === 4 && j === 0)) f.skin(free - 1 + i, GROUND - 1 - j, PART.front, i, 4 - i, j);
  an.paws = [{ x: free + 2, y: GROUND - 1, near: true, part: 'front' }];
  coat(X, f); D.wrap(f); out.over(f.outline());
  putHead(X, hx, hy, NECK.curl);
  D.zone('front');
}

// ---------- poses ----------
// draw(frame, age) returns what the skeleton does; m is the motion that loose parts follow:
// sway -1..1 side to side, wind 0..3 blown backwards, flap which wing frame
const WALK = [[[2, 0], [-2, 0], [-2, 0], [2, 0]], [[0, 1], [0, 0], [0, 0], [0, 1]], [[-2, 0], [2, 0], [2, 0], [-2, 0]], [[0, 0], [0, 1], [0, 1], [0, 0]]];
const RUN = [
  { stretch: 3, bob: -2, slope: 0, legs: [[-4, 2], [4, 3], [-6, 2], [5, 3]] },
  { stretch: 1, bob: -1, slope: 2, legs: [[-3, 3], [2, 0], [-4, 3], [3, 0]] },
  { stretch: -1, bob: 0, slope: 1, legs: [[3, 1], [-3, 0], [3, 1], [-3, 0]] },
  { stretch: 0, bob: -1, slope: -2, legs: [[-2, 0], [1, 3], [-2, 0], [2, 3]] }];
const none = { sway: 0, wind: 0, flap: 0 };
export const POSES = {
  walk: { view: 'side', frames: 4, fps: 7, draw: f => ({ legs: WALK[f], bob: f % 2 ? -1 : 0, tail: f % 2, m: { sway: f % 2 ? 1 : -1, wind: 1, flap: f % 2 } }) },
  run: { view: 'side', frames: 4, fps: 11, draw: f => ({ ...RUN[f], hy: f === 1 ? -1 : 0, tailPts: t => [[0, 0], [-5, -1], [-t * .7, f % 2 ? 0 : -3], [-t, f % 2 ? -4 : -2]], m: { sway: f % 2 ? 1 : -1, wind: 3, flap: f % 2 } }) },
  sit: { view: 'front', frames: 24, fps: 6, draw: f => ({ breathe: f % 12 > 5 ? 1 : 0, tail: f % 8 > 5 ? 2 : 0, eyes: f === 20 ? 'shut' : 'open', look: f > 7 && f < 12 ? 1 : 0, m: { sway: 0, wind: 0, flap: f % 12 > 5 ? 1 : 0 } }) },
  loaf: { view: 'front', frames: 12, fps: 3, draw: f => ({ loaf: true, breathe: f % 6 > 2 ? 1 : 0, eyes: f % 12 > 5 ? 'shut' : 'open', m: { sway: 0, wind: 0, flap: 0 } }) },
  sleep: { view: 'curl', frames: 10, fps: 4, draw: f => ({ breathe: f > 4 ? 1 : 0, eyes: 'shut', m: none }) },
  eat: { view: 'side', frames: 4, fps: 6, draw: (f, A) => ({ low: true, hx: 3, hy: A.leg + (A.big ? 1 : -1) + (f % 2), eyes: 'shut', tail: f > 1 ? 1 : 0, chew: f, m: { sway: f % 2 ? 1 : 0, wind: 0, flap: 0 } }) },
  nibble: { view: 'front', frames: 4, fps: 6, hidden: true, draw: f => ({ hold: true, hy: f % 2, eyes: 'happy', tail: f > 1 ? 2 : 0, chew: f, m: none }) },
  play: { view: 'side', frames: 8, fps: 9, draw: (f, A) => ({ crouch: Math.max(0, A.leg - 3), slope: 1, legs: [[0, 0], [2, 0], [-1, 0], f % 4 > 1 ? [8, 3] : [4, 0]], tail: f % 2 ? 3 : -1, look: 1, hy: 1, m: { sway: f % 4 > 1 ? 1 : -1, wind: f % 4 > 1 ? 1 : 0, flap: f >> 1 & 1 } }) },
  jump: { view: 'side', frames: 1, fps: 1, draw: () => ({ stretch: 3, slope: -2, legs: [[-4, 2], [4, 3], [-5, 1], [5, 4]], hy: 0, tailPts: t => [[0, 0], [-6, 2], [-t * .7, 3], [-t, 0]], m: { sway: 0, wind: 3, flap: 1 } }) },
  petted: { view: 'front', frames: 8, fps: 6, draw: f => ({ eyes: 'happy', hy: f % 8 > 3 ? 1 : 0, tail: f % 4 > 1 ? 3 : 0, m: { sway: 0, wind: 0, flap: f >> 2 } }) },
  groom: { view: 'front', frames: 8, fps: 5, draw: f => ({ eyes: 'shut', mouth: f % 2 ? 'open' : '', paw: f % 2 ? 4 : 2, hy: 1, m: none }) },
  stretch: { view: 'side', frames: 6, fps: 4, draw: (f, A) => ({ crouch: A.leg > 4 ? 0 : -1, slope: A.leg + 1, stretch: 1, legs: [[0, 0], [7, 0], [-1, 0], [8, 0]], hy: 1 + (f > 2 ? 1 : 0), hx: 1, eyes: f > 0 && f < 5 ? 'shut' : 'open', tail: f > 2 ? 2 : 0, m: { sway: f > 2 ? 1 : 0, wind: 0, flap: 0 } }) },
};
export const VIEWS = { side, front, curl };
