// One cat: where it is, what it is doing, and the frame that shows it.
// An act is a list of steps; when the list is empty the CatSystem picks the next act.
import { CX, GROUND, POSES } from '../engine/engine.js';
import { frameCanvas } from '../engine/browser.js';
import { recipeOf } from './recipe.js';

const SPEED = { kitten: 30, young: 34, adult: 26, senior: 15 };
const HEIGHT = { kitten: 18, young: 25, adult: 29, senior: 28 };
const FRONT = new Set(['sit', 'loaf', 'petted', 'groom', 'nibble']);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Cat {
  constructor(sys, data) {
    this.sys = sys;
    this.id = data.id;
    this.x = 0;
    this.y = 0;
    this.z = 0; // height above the floor
    this.dir = 1;
    this.pose = 'sit';
    this.clock = Math.random() * 4;
    this.act = 'sit';
    this.steps = [];
    this.on = null; // the affordance it sits in or on
    this.claim = null; // the affordance it is heading for or using
    this.meals = [];
    this.recent = [];
    this.setData(data);
  }

  setData(data) {
    this.name = data.name;
    this.stage = data.view.stage;
    this.mood = data.view.mood;
    this.recipe = recipeOf(data);
    this.speed = SPEED[this.stage] ?? 26;
    this.height = HEIGHT[this.stage] ?? 36;
  }

  get asleep() {
    return this.pose === 'sleep';
  }

  get jumping() {
    return !!this.air;
  }

  start(act, steps, claim = null) {
    this.act = act;
    this.steps = steps;
    this.claim = claim;
    if (this.act !== 'eat') this.dish = null;
  }

  /** Steps that bring it down from a perch or out of a bed. */
  down() {
    if (!this.on) return [];
    const foot = this.sys.footOf(this.on, this);
    return [{ jump: foot }];
  }

  update(dt) {
    this.clock += dt;
    if (this.pause) {
      // Being petted interrupts whatever it was doing.
      this.pause.left -= dt;
      if (this.pause.left > 0) return;
      this.pose = this.pause.pose;
      this.pause = null;
    }
    if (this.on) {
      const p = this.sys.seatOf(this.on);
      Object.assign(this, p);
    }
    const s = this.steps[0];
    if (!s) {
      this.sys.decide(this);
      return;
    }
    if (this.#step(s, dt)) this.steps.shift();
  }

  /** Returns true when the step is over. */
  #step(s, dt) {
    if (s.walk) {
      if (this.on) Object.assign(this, { on: null, z: 0 });
      const to = typeof s.walk === 'function' ? s.walk() : s.walk;
      if (!to) return true;
      const y = to.y ?? this.y;
      const dx = to.x - this.x;
      const dy = y - this.y;
      const d = Math.hypot(dx, dy);
      const v = this.speed * (s.pace ?? 1) * dt;
      this.pose = (s.pace ?? 1) > 1.4 ? 'run' : 'walk';
      if (Math.abs(dx) > 1) this.dir = Math.sign(dx);
      s.spent = (s.spent ?? 0) + dt;
      if (d <= v || s.spent > (s.limit ?? 40)) {
        if (d <= v) Object.assign(this, { x: to.x, y });
        this.pose = 'sit';
        return true;
      }
      this.x += (dx / d) * v;
      this.y += (dy / d) * v;
      return false;
    }
    if (s.jump) {
      if (!this.air) {
        this.on = null;
        const to = { z: 0, ...(s.jump === true ? { x: this.x, y: this.y } : s.jump) }; // true: on the spot
        this.air = { x: this.x, y: this.y, z: this.z, to, t: 0, long: 0.36 + Math.hypot(to.x - this.x, to.y - this.y + to.z - this.z) / 260 };
        if (Math.abs(to.x - this.x) > 2) this.dir = Math.sign(to.x - this.x);
      }
      const a = this.air;
      a.t = Math.min(1, a.t + dt / a.long);
      this.pose = 'jump';
      this.x = a.x + (a.to.x - a.x) * a.t;
      this.y = a.y + (a.to.y - a.y) * a.t;
      this.z = a.z + (a.to.z - a.z) * a.t + Math.sin(a.t * Math.PI) * (s.high ?? 12);
      if (a.t < 1) return false;
      this.air = null;
      this.z = a.to.z;
      this.on = s.on ?? null;
      this.pose = 'sit';
      return true;
    }
    if (s.pose) {
      if (s.left === undefined) {
        s.left = s.time;
        this.clock = 0;
        if (s.dir) this.dir = s.dir;
        if (s.face) this.dir = s.face().x >= this.x ? 1 : -1;
      }
      this.pose = s.pose;
      s.left -= dt;
      s.tick?.(1 - Math.max(0, s.left) / s.time, dt);
      return s.left <= 0;
    }
    s.run?.();
    return true;
  }

  /** Seconds until it looks or does something different. 0 = it is moving. */
  rest() {
    const s = this.steps[0];
    if (!this.pause && (!s?.pose || s.left === undefined || s.tick)) return 0;
    const { fps } = POSES[this.pose] ?? POSES.sit;
    const next = this.sys.still ? Infinity : (Math.floor(this.clock * fps) + 1) / fps - this.clock;
    return Math.min(next, (this.pause ?? s).left);
  }

  /** Purr for a moment, then go on. */
  petted() {
    if (this.air || this.pose === 'eat') return;
    this.pause ??= { pose: this.pose, left: 0 };
    this.pause.left = 2;
    this.pose = 'petted';
  }

  /** The current frame, for drawing and for hit tests. */
  frame() {
    const pose = POSES[this.pose] ? this.pose : 'sit';
    const left = pose === 'sleep' ? this.dir > 0 : this.dir < 0;
    const frame = this.sys.still ? 0 : Math.floor(this.clock * POSES[pose].fps) % POSES[pose].frames;
    return frameCanvas(this.recipe, {
      pose,
      frame,
      facing: left ? 'left' : 'right',
      props: pose === 'eat' && this.dish ? { food: this.dish.id, progress: Math.floor(this.dish.progress * 8) / 8 } : undefined,
    });
  }

  /** Everything paint() depends on: the picture, where it goes, and its shadow. */
  look() {
    const shade = this.on ? 0 : Math.round((FRONT.has(this.pose) ? 9 : 13) * (this.stage === 'kitten' ? 0.7 : 1) * clamp(1 - this.z / 80, 0.5, 1));
    return [this.frame(), Math.round(this.x), Math.round(this.y - this.z), Math.round(this.y), shade];
  }

  paint(g, room, [img, x, y, floor, shade]) {
    if (shade) room.shadow(x, floor, shade);
    g.drawImage(img, x - CX, y - GROUND);
  }

  /** Is this art pixel on the cat? A little generous, so a moving cat is easy to pet. */
  hit(x, y) {
    const dy = this.y - this.z - y;
    return Math.abs(x - this.x) < (FRONT.has(this.pose) ? 15 : 21) && dy > -3 && dy < (this.asleep ? 20 : this.height + 6);
  }
}
