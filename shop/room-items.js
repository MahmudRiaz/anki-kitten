// Keeps the room in step with the save: placed furniture and toys, and the room styles.
import { artOf } from '../room/art.js';

const PLACEABLE = ['furniture', 'toy'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** The save keeps an angle; a flat picture has two sides. */
const flipped = (rot) => Math.cos(rot || 0) < 0;

export class RoomItems {
  constructor(app) {
    this.app = app;
    this.room = app.room;
    this.byId = new Map(app.catalog.map((i) => [i.id, i]));
    this.entries = new Map(); // uid → {uid, item, u, v, rot, x, y, …motion}
    this.held = null; // uid being dragged; sync leaves it alone
    const themes = app.catalog.filter((i) => i.kind === 'theme');
    this.room.registerThemes(Object.fromEntries(themes.map((i) => [i.themeId, i])));
    this.room.painters.add((push) => this.#paint(push));
    this.room.rests.add(() => this.#rest());
    this.offResize = this.room.onResize(() => this.entries.forEach((e) => this.#position(e)));
    if (app.cats) app.cats.solids = () => this.#solids();
  }

  /** What stands in the room. Starter items are implied until the player first moves something. */
  static placed(app, view = app.view) {
    const { placed, startersPlaced } = view.room;
    if (startersPlaced) return placed;
    const starters = app.catalog.filter((i) => i.starter && PLACEABLE.includes(i.kind));
    return [...starters.map((i) => ({ uid: `s-${i.id}`, itemId: i.id, rot: 0, ...i.starter })), ...placed];
  }

  sync(view) {
    const want = new Map(RoomItems.placed(this.app, view).map((p) => [p.uid, p]));
    for (const [uid, e] of this.entries) if (want.get(uid)?.itemId !== e.item.id) this.#remove(e);
    for (const [uid, p] of want) {
      const item = this.byId.get(p.itemId);
      if (!item || !PLACEABLE.includes(item.kind)) continue; // an item from another version
      let e = this.entries.get(uid);
      if (!e) this.entries.set(uid, (e = this.#add(uid, item)));
      else if (uid === this.held || (e.u === p.u && e.v === p.v && e.rot === p.rot)) continue;
      this.move(e, p.u, p.v, p.rot);
    }
  }

  art(e) {
    return artOf(e.item, this.room.dark);
  }

  #add(uid, item) {
    const e = { uid, item, u: 0, v: 0, rot: 0, x: 0, y: 0, ox: 0, z: 0, vx: 0, vz: 0, spin: 0, excited: 0 };
    const art = this.art(e);
    if (!art.use) return e;
    const a = {
      id: uid,
      type: art.use,
      itemId: item.id,
      toy: art.play,
      wall: item.mount === 'wall',
      beside: art.beside,
      at: () => ({ x: e.x + e.ox, y: e.y }),
      get seat() {
        return art.seat && (flipped(e.rot) ? [-art.seat[0], art.seat[1]] : art.seat);
      },
      kick: (cat) => this.#kick(e, cat),
      excite: () => (e.excited = 1),
      // Once per session; the cooldown lives in Python.
      onUse: (cat) => this.app.send('play', { itemId: item.id, catId: cat.id }),
    };
    e.remove = this.room.addAffordance(a);
    return e;
  }

  #remove(e) {
    e.remove?.();
    this.entries.delete(e.uid);
    this.room.wake();
  }

  move(e, u, v, rot = e.rot) {
    Object.assign(e, { u, v, rot, ox: 0, z: 0, vx: 0, vz: 0 });
    this.#position(e);
  }

  #position(e) {
    Object.assign(e, this.toRoom(e.item, e.u, e.v));
    this.room.wake();
  }

  // ---------------------------------------------------------------- places
  // For wall pieces v is the height: 0 = top, 1 = just above the skirting.

  toRoom(item, u, v) {
    const { room } = this;
    const { w, h } = artOf(item, room.dark);
    const side = Math.min(room.W / 2 - 2, w / 2 + 1);
    const p = room.toFloor(u, v);
    const x = Math.round(clamp(p.x, side, room.W - side));
    if (item.mount !== 'wall') return { x, y: Math.round(p.y) };
    const { top, low } = this.#wall(h);
    return { x, y: Math.round(top + v * (low - top)) };
  }

  fromRoom(item, p) {
    const at = this.room.fromFloor(p);
    if (item.mount !== 'wall') return at;
    const { top, low } = this.#wall(artOf(item, this.room.dark).h);
    return { u: at.u, v: low > top ? clamp((p.y - top) / (low - top), 0, 1) : 0 };
  }

  #wall(h) {
    const { room } = this;
    const from = room.strip ? room.H - Math.round(room.strip / room.S) : 12;
    const low = room.horizon - 6;
    return { top: Math.min(low, from + h), low };
  }

  /** Is the spot on screen and not behind the deck list or a panel? */
  isVisible(p) {
    const { S } = this.room;
    return this.room.isClear(p.x * S, p.y * S - 2);
  }

  /** A good place for a new item: visible, away from other things, tall things at the back. */
  freeSpot(item) {
    const art = artOf(item, this.room.dark);
    const wall = item.mount === 'wall';
    const wantV = wall ? 0.45 : art.flat ? 0.6 : item.kind === 'toy' ? 0.75 : art.use === 'sleep' ? 0.4 : 0.05;
    let best = null;
    for (let i = -10; i <= 10; i++) {
      for (let j = 0; j <= 10; j++) {
        const u = i / 10;
        const v = j / 10;
        const p = this.toRoom(item, u, v);
        const clear = (x, y) => this.room.isClear(x * this.room.S, y * this.room.S);
        let score = -Math.abs(v - wantV) * 2 - Math.abs(Math.abs(u) - 0.55) * 0.4;
        if (!clear(p.x, p.y - 2)) score -= 20;
        if (!art.flat && !clear(p.x, p.y - art.h + 4)) score -= 6;
        if (!clear(p.x - art.w / 3, p.y - 4) || !clear(p.x + art.w / 3, p.y - 4)) score -= 3;
        const near = (x, y, w) => Math.max(0, 1 - Math.abs(x - p.x) / ((art.w + w) / 2 + 2)) * Math.max(0, 1 - Math.abs(y - p.y) / 22);
        for (const e of this.entries.values()) {
          const other = this.art(e);
          if (!!other.flat !== !!art.flat) continue;
          if ((e.item.mount === 'wall') === wall) score -= near(e.x, e.y, other.w) * 5;
          else {
            // Don't put a tall thing in front of a wall piece, or hang one behind it.
            const [low, high] = wall ? [e, p] : [p, e];
            const tall = wall ? other.h : art.h;
            if (low.y - tall < high.y) score -= Math.max(0, 1 - Math.abs(e.x - p.x) / ((art.w + other.w) / 2)) * 4;
          }
        }
        if (!wall) score -= near(this.room.bowl.x, this.room.bowl.y, 60) * 5;
        if (!best || score > best.score) best = { u, v, score };
      }
    }
    return { u: best.u, v: best.v };
  }

  #solids() {
    const out = [];
    for (const e of this.entries.values()) {
      const a = this.art(e);
      if (e.item.mount !== 'wall' && !a.flat && a.play !== 'roll' && a.play !== 'dart') out.push({ x: e.x, y: e.y, half: a.half, h: a.h });
    }
    return out;
  }

  /** The item drawn at this art pixel, the nearest one first; small ones get some room. */
  at(x, y) {
    let best = null;
    for (const e of this.entries.values()) {
      const a = this.art(e);
      const pad = a.w < 24 ? 6 : 0;
      const inside = Math.abs(x - e.x - e.ox) <= a.w / 2 + pad && y <= e.y + 2 + pad && y >= e.y - a.h - pad;
      const depth = e.item.mount === 'wall' ? -1e4 : a.flat ? -1e3 : e.y;
      if (inside && (!best || depth > best.depth)) best = { e, depth };
    }
    return best?.e ?? null;
  }

  // ---------------------------------------------------------------- motion

  #kick(e, cat) {
    const art = this.art(e);
    const x = e.x + e.ox;
    if (Math.abs(x - cat.x) > 30) return;
    if (art.play === 'dart') {
      // The dot jumps away before the paw lands.
      const { x0, x1 } = this.room.floor;
      const to = clamp(x + (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 45), x0 + 14, x1 - 14);
      e.dart = to - e.x;
      return;
    }
    let dir = x >= cat.x ? 1 : -1;
    if (x > this.room.W - 40) dir = -1;
    if (x < 40) dir = 1;
    e.vx = dir * (45 + Math.random() * 40);
    e.vz = 40;
  }

  update(dt) {
    const { x0, x1 } = this.room.floor;
    for (const e of this.entries.values()) {
      const art = this.art(e);
      if (art.play === 'roll' && (e.vx || e.z || e.vz)) {
        e.ox += e.vx * dt;
        e.spin += e.vx * dt;
        e.vx *= Math.exp(-1.6 * dt);
        if (Math.abs(e.vx) < 1.5) e.vx = 0;
        e.z = Math.max(0, e.z + e.vz * dt);
        e.vz -= 170 * dt;
        if (!e.z && e.vz < 0) e.vz = e.vz < -30 ? -e.vz * (art.bounce ?? 0.4) : 0;
        const x = clamp(e.x + e.ox, x0, x1);
        if (x !== e.x + e.ox) {
          e.vx *= -0.8;
          e.ox = x - e.x;
        }
      } else if (e.dart !== undefined) {
        e.ox += clamp(e.dart - e.ox, -170 * dt, 170 * dt);
        if (Math.abs(e.dart - e.ox) < 0.5) e.dart = undefined;
      }
      e.excited = Math.max(0, e.excited - dt * 1.5);
    }
    this.t = (this.t ?? 0) + dt;
  }

  /** Seconds until a piece looks different. 0 = something moves. */
  #rest() {
    let rest = Infinity;
    for (const e of this.entries.values()) {
      if (e.vx || e.z || e.vz || e.dart !== undefined || e.excited) return 0;
      const { frames, play, fps = 4 } = this.art(e);
      if (!frames || play === 'roll' || play === 'swing' || this.app.cats?.still) continue;
      const t = this.t ?? 0;
      rest = Math.min(rest, (Math.floor(t * fps) + 1) / fps - t);
    }
    return rest;
  }

  #frame(e, art) {
    if (!art.frames) return art.back;
    const n = art.frames.length;
    const still = this.app.cats?.still;
    if (art.play === 'roll') return art.frames[Math.abs(Math.floor(e.spin / 5)) % n];
    if (art.play === 'swing') return art.frames[e.excited > 0 && !still ? Math.floor(this.t * 14) % n : Math.min(2, n - 1)];
    return art.frames[still ? 0 : Math.floor((this.t ?? 0) * (art.fps ?? 4)) % n];
  }

  #paint(push) {
    for (const e of this.entries.values()) {
      const art = this.art(e);
      const x = Math.round(e.x + e.ox);
      const y = Math.round(e.y - e.z);
      const put = (g, img) => {
        g.save();
        g.translate(x, y - art.h + 1);
        if (flipped(e.rot)) g.scale(-1, 1);
        g.drawImage(img, -(art.w >> 1), 0);
        g.restore();
      };
      const wall = e.item.mount === 'wall';
      const img = this.#frame(e, art);
      const looks = [img, x, y, e.y, flipped(e.rot)];
      push(wall ? -1e4 : art.flat ? -1e3 + e.y : e.y, (g) => {
        if (art.half) this.room.shadow(x, e.y, art.half);
        put(g, img);
      }, ...looks);
      if (art.front) push(e.y + 1, (g) => put(g, art.front), ...looks);
      if (art.glow) {
        push(9e5, (g) => {
          for (const [r, a] of [[40, 0.07], [28, 0.09], [17, 0.12]]) {
            g.fillStyle = `rgba(255,217,138,${a})`;
            for (let j = -r; j <= r; j++) {
              const w = Math.round(Math.sqrt(r * r - j * j));
              g.fillRect(x - w, y - art.glow + j, w * 2, 1);
            }
          }
        }, ...looks);
      }
    }
  }
}
