// CatSystem: all roaming cats and what they share: the bowl, beds and toys, the clock, small effects.
// Contract: docs/contracts.md §6.
import { CX, render, get } from '../engine/engine.js';
import { HEART, ZED } from '../room/art.js';
import { Cat } from './cat.js';
import { foodId } from './recipe.js';

const MAX_CATS = 3;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** 0 = wide awake, 1 = the middle of the night. */
export function sleepinessAt(hour) {
  if (hour >= 22 || hour < 6) return 0.9;
  if (hour >= 20 || hour < 8) return 0.5;
  if (hour >= 13 && hour < 15) return 0.4;
  return 0.18;
}

export class CatSystem {
  constructor({ room }) {
    this.room = room;
    this.cats = new Map();
    this.list = [];
    this.fx = [];
    this.minute = 0;
    this.sleepiness = sleepinessAt(new Date().getHours());
    // Reduced motion: cats hold still and move only when asked to.
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.still = !!motion?.matches;
    motion?.addEventListener('change', (e) => (this.still = e.matches));
    room.painters.add((push) => this.#paint(push));
    room.onResize((was) => this.#resized(was));
    room.rests.add(() => (this.fx.length ? 0 : Math.min(this.minute, ...this.list.map((c) => c.rest()))));
  }

  // -------------------------------------------------------------- contract

  /** Match the roaming cats in the view: add, update, remove. */
  sync(view) {
    const ids = view.roamingCatIds.slice(0, MAX_CATS);
    for (const [id, cat] of this.cats) if (!ids.includes(id)) this.#remove(cat);
    for (const data of view.cats) {
      if (!ids.includes(data.id)) continue;
      const cat = this.cats.get(data.id);
      if (cat) cat.setData(data);
      else this.#add(data);
    }
    this.activeId = view.activeCatId;
    this.room.wake();
  }

  #add(data) {
    const cat = new Cat(this, data);
    Object.assign(cat, this.freeSpot(cat));
    this.cats.set(cat.id, cat);
    this.list = [...this.cats.values()];
    cat.start('sit', [{ pose: 'sit', time: rnd(2, 6), dir: pick([-1, 1]) }]);
  }

  #remove(cat) {
    this.#clearMeals(cat);
    this.cats.delete(cat.id);
    this.list = [...this.cats.values()];
  }

  update(dt) {
    this.minute -= dt;
    if (this.minute <= 0) {
      this.minute = 60;
      this.sleepiness = sleepinessAt(new Date().getHours());
    }
    for (const cat of this.list) {
      if (cat.on && !this.room.affordances.has(cat.on)) {
        // Its bed or perch was put away.
        cat.on = null;
        cat.start('hop', [{ jump: this.freeSpot(cat) }]);
      }
      cat.update(dt);
      if (cat.asleep && !this.still && Math.random() < dt * 0.6) this.#float(ZED, cat.x - cat.dir * -8, cat.y - cat.z - 16, -7, 1.7);
    }
    this.fx = this.fx.filter((f) => (f.left -= dt) > 0);
    for (const f of this.fx) {
      f.y += f.vy * dt;
      f.x += Math.sin(f.left * 6) * dt * 5;
    }
  }

  /** Eat at the bowl. Resolves when the food is gone, the cat is gone, or something went wrong. */
  feed(catId, item) {
    const cat = this.cats.get(catId);
    if (!cat) return Promise.resolve();
    return new Promise((resolve) => {
      // Also when the page is paused halfway through the meal.
      const timer = setTimeout(resolve, 20000 + 6000 * cat.meals.length);
      cat.meals.push({ id: foodId(item), done: () => (clearTimeout(timer), resolve()) });
      if (cat.meals.length === 1) this.#serve(cat);
      this.room.wake();
    });
  }

  #serve(cat) {
    const meal = cat.meals[0];
    const { bowl } = this.room;
    const side = this.list.some((c) => c !== cat && c.act === 'eat') ? -1 : 1; // a second guest eats from the right
    const held = !!get('food', meal.id).held;
    // The engine draws the dish itself: stand so that it lands exactly on the bowl.
    const reach = render(cat.recipe, { pose: 'eat', props: { food: meal.id } }).anchors.food.x - CX;
    const at = { x: bowl.x - side * (held ? 26 : reach), y: bowl.y };
    let shown = false;
    const show = (on) => {
      if (shown === on) return;
      shown = on;
      bowl.busy += (on ? 1 : -1) * (held ? 0 : 1);
    };
    meal.clear = () => show(false);
    const end = () => {
      show(false);
      cat.dish = null;
      cat.meals.shift();
      meal.done();
      if (cat.meals.length) this.#serve(cat);
      else cat.start('groom', [{ pose: 'groom', time: 3 }]);
    };
    const fast = this.still ? [{ run: () => Object.assign(cat, at, { on: null, z: 0 }) }] : [...cat.down(), { walk: at, pace: 1.7, limit: 12 }];
    const air = cat.jumping && !this.still ? [{ jump: this.#onFloor(cat.x, cat.y) }] : []; // land first
    cat.air = null;
    cat.start('eat', [
      ...air,
      ...fast,
      { run: () => { Object.assign(cat, at); cat.dish = { id: meal.id, progress: 0 }; show(true); } },
      { pose: 'eat', time: held ? 3.4 : 4.6, dir: side, tick: (p) => cat.dish && (cat.dish.progress = p) },
      { run: end },
    ]);
  }

  #clearMeals(cat) {
    for (const m of cat.meals.splice(0)) {
      m.clear?.();
      m.done();
    }
  }

  react(catId, reaction) {
    const cat = this.cats.get(catId);
    if (!cat || cat.act === 'eat' || cat.jumping) return;
    this.room.wake();
    if (reaction === 'pet') cat.petted();
    else if (cat.asleep || this.still) return; // let it sleep
    else if (reaction === 'toy') {
      const toy = pick(this.#free('play', cat));
      if (toy) this.#play(cat, toy);
    } else if (!cat.on) {
      cat.start('hop', [{ jump: true, high: 10 }, { jump: true, high: 7 }, { pose: 'petted', time: 1.2 }]);
    }
  }

  /** Call the main cat to a spot on the floor. */
  call(x, y) {
    const cat = this.cats.get(this.activeId);
    if (!cat || cat.act === 'eat' || cat.jumping || cat.pause) return;
    this.room.wake();
    const to = this.#onFloor(x, y);
    if (this.still) Object.assign(cat, to, { on: null, z: 0 });
    else cat.start('come', [...cat.down(), { walk: to, pace: 1.2 }, { pose: 'sit', time: rnd(4, 7) }]);
  }

  /** Which cat is at this art pixel? The nearest one wins. */
  pick(x, y) {
    let best = null;
    for (const c of this.list) if (c.hit(x, y) && (!best || c.y > best.y)) best = c;
    return best?.id ?? null;
  }

  hearts(catId, n) {
    const cat = this.cats.get(catId);
    if (!cat) return;
    for (let i = 0; i < n; i++) this.#float(HEART, cat.x + rnd(-11, 11), cat.y - cat.z - cat.height + 6 - i * 4, -11, 1.3 + i * 0.22);
  }

  #float(img, x, y, vy, left) {
    if (this.fx.length < 40) this.fx.push({ img, x, y, vy, left });
    this.room.wake();
  }

  /** True when every cat is asleep: the room may be drawn at a lower rate. */
  isCalm() {
    return this.still || (this.list.length > 0 && this.list.every((c) => c.asleep && !c.meals.length));
  }

  snapshot() {
    return this.list.map((c) => ({
      id: c.id,
      ...this.room.fromFloor(c),
      dir: c.dir,
      pose: ['sleep', 'loaf', 'sit'].includes(c.pose) ? c.pose : 'sit',
      left: Math.round(c.steps[0]?.left ?? 3),
      on: c.on?.id,
    }));
  }

  restore(list) {
    for (const s of Array.isArray(list) ? list : []) {
      const cat = this.cats.get(s?.id);
      if (!cat || !Number.isFinite(s.u) || !Number.isFinite(s.v)) continue;
      const place = s.on && [...this.room.affordances].find((a) => a.id === s.on && a.seat);
      const p = this.room.toFloor(s.u, s.v);
      if (place) {
        if (!this.#canSee(place, cat)) continue;
        cat.on = cat.claim = place;
        Object.assign(cat, seat(place));
      } else if (this.room.isFree(p.x, p.y, cat.height)) Object.assign(cat, p); // else keep the free spot
      cat.dir = s.dir === -1 ? -1 : 1;
      const pose = ['sleep', 'loaf'].includes(s.pose) ? s.pose : 'sit';
      cat.pose = pose;
      cat.act = pose;
      cat.steps = [{ pose, time: clamp(Number(s.left) || 3, 1, 400) }];
    }
  }

  // -------------------------------------------------- deciding what to do

  decide(cat) {
    const { mood, stage } = cat;
    const kitten = stage === 'kitten' ? 1 : 0;
    const senior = stage === 'senior' ? 1 : 0;
    if (this.still) {
      cat.start('sit', [{ pose: this.sleepiness > 0.6 ? 'sleep' : pick(['sit', 'loaf']), time: 60 }]);
      return;
    }
    if (cat.on ? !this.#canSee(cat.on, cat) : this.#misplaced(cat)) return this.#wander(cat);
    const tired = this.sleepiness * (1 + 0.4 * senior);
    const sick = mood === 'sick';
    const low = sick || mood === 'hungry' || mood === 'sad';
    const beds = this.#free('sleep', cat);
    const toys = this.#free('play', cat);
    const perches = this.#free('perch', cat);
    const sights = this.#free('look', cat);
    const rest = (pose, time) => () => cat.start(pose, [{ pose, time }], cat.on);
    const options = [
      ['sit', 2 + (mood === 'sad' ? 2 : 0), rest('sit', rnd(4, 10))],
      ['loaf', 0.8 + 2 * tired + senior, rest('loaf', rnd(6, 16))],
      ['wander', (2.4 + 1.2 * kitten - senior) * (1 - 0.6 * tired), () => this.#wander(cat)],
      ['groom', low ? 0.4 : 1, rest('groom', rnd(3, 5))],
      ['stretch', cat.on ? 0 : 0.45, rest('stretch', 1.6)],
      ['sleep', (tired > 0.6 ? 5 : 1.1 * tired) * (mood === 'hungry' ? 0.4 : 1) * (sick ? 4 : 1) * (beds.length ? 1.5 : 1),
        () => this.#settle(cat, pick(beds), 'sleep', tired > 0.6 ? rnd(150, 400) : rnd(35, 90))],
      ['play', toys.length && !sick ? (low ? 0.3 : 2 + 2 * kitten + (mood === 'happy' ? 1 : 0)) * (1 - 0.7 * tired) * (1 - 0.6 * senior) : 0,
        () => this.#play(cat, pick(toys))],
      ['perch', perches.length ? 1.6 - kitten * 0.6 : 0, () => this.#settle(cat, pick(perches), pick(['sit', 'loaf', 'groom']), rnd(14, 40))],
      ['look', sights.length ? 1.2 : 0, () => this.#look(cat, pick(sights))],
      ['beg', mood === 'hungry' ? 4 : 0, () => this.#beg(cat)],
      ['hop', mood === 'happy' && !cat.on ? 0.5 * (1 - senior) : 0, () => this.react(cat.id, 'happy')],
    ];
    let sum = 0;
    for (const o of options) {
      if (cat.recent.includes(o[0])) o[1] *= 0.15; // variety
      sum += Math.max(0, o[1]);
    }
    let r = Math.random() * sum;
    for (const [act, weight, go] of options) {
      r -= Math.max(0, weight);
      if (r > 0 || weight <= 0) continue;
      cat.recent = [act, ...cat.recent].slice(0, 2);
      go();
      if (cat.steps.length) return;
      break;
    }
    cat.start('sit', [{ pose: 'sit', time: 3 }], cat.on);
  }

  #wander(cat) {
    cat.start('wander', [...cat.down(), { walk: this.freeSpot(cat) }, { pose: pick(['sit', 'sit', 'groom', 'loaf']), time: rnd(3, 7) }]);
  }

  #beg(cat) {
    const { bowl } = this.room;
    const side = pick([-1, 1]);
    cat.start('beg', [...cat.down(), { walk: this.#onFloor(bowl.x - side * 26, bowl.y - 3) }, { pose: 'sit', time: rnd(6, 11), dir: side }]);
  }

  /** Jump into or onto something and stay there. */
  #settle(cat, a, pose, time) {
    if (!a) return cat.start(pose, [{ pose, time }], cat.on);
    if (cat.on === a) return cat.start(pose, [{ pose, time }], a);
    cat.start(pose, [...cat.down(), { walk: () => this.footOf(a, cat) }, this.#hopOn(a), { pose, time }], a);
  }

  #hopOn(a) {
    return { get jump() { return (this.to ??= seat(a)); }, on: a };
  }

  #look(cat, a) {
    const foot = () => this.footOf(a, cat);
    cat.start('look', [...cat.down(), { walk: foot }, { pose: 'sit', time: rnd(7, 14), face: () => a.at() }], a);
  }

  #play(cat, a) {
    if (!a) return;
    const toy = a.toy;
    const begin = { run: () => a.onUse?.(cat) };
    const near = (gap = 14) => () => {
      const p = a.at();
      return this.#onFloor(p.x - (cat.x < p.x ? 1 : -1) * gap, p.y + 1);
    };
    const face = () => a.at();
    let steps;
    if (a.seat) {
      steps = [{ walk: () => this.footOf(a, cat) }, this.#hopOn(a), begin, { pose: 'petted', time: 1.4 }, { pose: 'sit', time: rnd(3, 6) }, { pose: 'loaf', time: rnd(4, 9) }];
    } else if (toy === 'scratch') {
      steps = [{ walk: near(17) }, begin, { pose: 'stretch', time: 1.6, face }, { pose: 'play', time: 2.2, face }, { pose: 'stretch', time: 1.4, face }];
    } else if (toy === 'swing') {
      const swat = () => ({ pose: 'play', time: rnd(1.6, 2.6), face, tick: () => a.excite() });
      steps = [{ walk: near(12) }, begin, swat(), { jump: true, high: 14 }, swat(), { pose: 'sit', time: 2 }];
    } else {
      const round = () => [{ pose: 'play', time: rnd(0.8, 1.5), face }, { run: () => a.kick(cat) }, { walk: near(12), pace: 1.8, limit: 4 }];
      steps = [{ walk: near(), pace: 1.3 }, begin, ...round(), ...round(), ...round(), { pose: 'play', time: 1, face }, { pose: 'sit', time: 2 }];
    }
    cat.start('play', [...cat.down(), ...steps], a);
  }

  /** Free to use: nobody else is on it, and the player can see it. */
  #free(type, cat) {
    return this.room.findAffordances(type).filter((a) => {
      if (this.list.some((c) => c !== cat && (c.on === a || c.claim === a))) return false;
      return this.#canSee(a, cat);
    });
  }

  /** A cat using this is not behind the deck list or a panel. */
  #canSee(a, cat) {
    if (a.seat) {
      const s = seat(a);
      return this.room.isFree(s.x, s.y - s.z, cat.height * 0.8);
    }
    const p = a.at();
    return this.room.isFree(p.x, a.wall ? this.room.floor.y0 + 4 : p.y, 10);
  }

  // --------------------------------------------------------------- places

  seatOf(a) {
    return seat(a);
  }

  /** Where to stand before jumping on something, or to look at it. */
  footOf(a, cat) {
    const p = a.at();
    if (a.wall) return this.#onFloor(p.x, this.room.floor.y0 + 6);
    if (a.beside) return this.#onFloor(p.x + (cat.x < p.x ? -1 : 1) * a.beside, p.y + 2);
    const x = p.x + (a.seat?.[0] ?? 0);
    return this.#onFloor(x + clamp(cat.x - x, -8, 8), p.y + 4);
  }

  #onFloor(x, y) {
    const { x0, x1, y0, y1 } = this.room.floor;
    return { x: clamp(x, x0 + 6, x1 - 6), y: clamp(y, y0, y1) };
  }

  /** 0 = perfect. Counts what would hide this cat or stand in it. */
  #crowding(cat, x, y) {
    let bad = 0;
    for (const c of this.list) if (c !== cat) bad += Math.max(0, 1 - Math.hypot(x - c.x, (y - c.y) * 2) / 34);
    const { bowl } = this.room;
    bad += Math.max(0, 1 - Math.hypot(x - bowl.x, (y - bowl.y) * 2) / 24);
    for (const o of this.solids?.() ?? []) {
      if (Math.abs(x - o.x) < o.half + 12 && o.y >= y - 5 && o.y - o.h < y - 4) bad += o.y > y ? 1 : 0.6;
    }
    return bad;
  }

  #misplaced(cat) {
    const { x0, x1, y0, y1 } = this.room.floor;
    return cat.x < x0 || cat.x > x1 || cat.y < y0 - 1 || cat.y > y1 + 1 || !this.room.isFree(cat.x, cat.y, cat.height) || this.#crowding(cat, cat.x, cat.y) > 0.75;
  }

  /** A visible floor point away from things and other cats. */
  freeSpot(cat) {
    let best = null;
    for (let i = 0; i < 40; i++) {
      const p = this.room.toFloor(rnd(-0.94, 0.94), rnd(0.05, 1));
      const { room } = this;
      const bad = (room.isFree(p.x, p.y, cat.height) ? 0 : 6) + (room.isFree(p.x - 14, p.y, cat.height * 0.7) ? 0 : 1) + (room.isFree(p.x + 14, p.y, cat.height * 0.7) ? 0 : 1) + this.#crowding(cat, p.x, p.y);
      if (!best || bad < best.bad) best = { ...p, bad };
      if (!bad) break;
    }
    return { x: best.x, y: best.y };
  }

  #resized(was) {
    for (const c of this.list) {
      if (c.on && !this.#canSee(c.on, c)) {
        c.on = null;
        c.z = 0;
        Object.assign(c, this.freeSpot(c));
        c.start('sit', [{ pose: 'sit', time: rnd(3, 8) }]);
        continue;
      }
      if (c.on || c.act === 'eat') {
        if (c.act === 'eat' && !c.on) {
          // The bowl moved: walk to it again.
          const meal = c.meals[0];
          meal?.clear?.();
          c.dish = null;
          c.air = null;
          c.z = 0;
          Object.assign(c, this.#onFloor(c.x, c.y));
          if (meal) this.#serve(c);
        }
        continue;
      }
      c.air = null;
      c.z = 0;
      // The same place in the new room, if it can still be seen there.
      const { u, v } = this.room.fromFloor(c, was);
      const p = this.room.toFloor(u, v);
      Object.assign(c, this.room.isFree(p.x, p.y, c.height) ? p : this.freeSpot(c));
      c.start('sit', [{ pose: c.asleep ? 'sleep' : 'sit', time: rnd(3, 8) }]);
    }
  }

  // -------------------------------------------------------------- drawing

  #paint(push) {
    for (const c of this.list) {
      const look = c.look();
      push(c.on ? c.on.at().y + 0.5 : c.air ? Math.max(c.y, c.air.y, c.air.to.y) + 1 : c.y, (g) => c.paint(g, this.room, look), ...look);
    }
    push(1e6, (g) => {
      for (const f of this.fx) {
        g.globalAlpha = Math.min(1, f.left * 3);
        g.drawImage(f.img, Math.round(f.x) - 4, Math.round(f.y));
      }
      g.globalAlpha = 1;
    }, 'fx', ...this.fx.flatMap((f) => [f.img, Math.round(f.x), Math.round(f.y), Math.min(1, f.left * 3)]));
  }

  /** For checks in the console: make every cat do something now. */
  debugAct(act, id) {
    for (const c of this.list) {
      const a = [...this.room.affordances].find((k) => k.id === id || k.itemId === id);
      if (act === 'play') this.#play(c, a);
      else if (act === 'look') this.#look(c, a);
      else this.#settle(c, a, act, 60);
    }
  }
}

function seat(a) {
  const p = a.at();
  return { x: p.x + (a.seat?.[0] ?? 0), y: p.y, z: a.seat?.[1] ?? 0 };
}
