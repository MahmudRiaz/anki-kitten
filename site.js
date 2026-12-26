// The landing page. The rooms run the add-on's own code: engine/ draws the cats, cat/ moves them,
// room/ and shop/room-items.js draw and move the furniture and toys.
import './engine/items/index.js';
import { CX, GROUND, POSES, countCombinations, get, list, normalize, waysOf } from './engine/engine.js';
import { frameCanvas } from './engine/browser.js';
import { CatSystem } from './cat/index.js';
import { Room } from './room/room.js';
import { RoomItems } from './shop/room-items.js';
import { paintRoom } from './room/backdrop.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const press = (b, on) => b.setAttribute('aria-pressed', String(!!on));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = (a, b) => a + Math.random() * (b - a);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } },
};

const still = matchMedia('(prefers-reduced-motion: reduce)');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;
const dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);

const catalog = (await fetch('catalog.json').then((r) => r.json())).items;
root.classList.remove('small'); // floors need their real size to start; fit() decides again before anything is painted
const shop = new Map(catalog.map((i) => [i.id, i]));
const themes = catalog.filter((i) => i.kind === 'theme');

// ---------------------------------------------------------------- your cat

const SLOTS = ['head', 'face', 'neck', 'torso', 'back', 'feet'];
const FIRST = { coat: 'cat_orange_tabby', wear: { head: { id: 'acc_grad' }, neck: { id: 'acc_scarf' } } };
const mine = { age: 'adult', ...FIRST };
try {
  const old = JSON.parse(store.get('kitten-cat'));
  if (get('breed', old?.coat)) Object.assign(mine, { coat: old.coat, wear: normalize(old).wear });
} catch { /* start with the first one */ }

const YOURS = () => mine;
const dressed = (coat, wear = {}, age = 'adult') => {
  const cat = { age, coat, wear: Object.fromEntries(Object.entries(wear).map(([k, id]) => [k, { id }])) };
  return () => cat;
};

// ---------------------------------------------------------------- floors
// Everything that moves is the add-on's own code: CatSystem decides what cats do, RoomItems rolls the
// yarn and swings the feather, Room draws it. A Floor only fits a Room to one section of the page.

// The height of one storey. Not innerHeight: on phones that changes while the address bar slides away.
const ruler = el('div', { style: 'position:absolute;visibility:hidden;height:100vh;height:100svh' });
document.body.append(ruler);
const storey = () => ruler.offsetHeight;
// Pixels per art pixel. The floor takes a bit more than a quarter of the storey.
const scaleFor = (w) => (storey() < 560 ? 2 : Math.min(w >= 1700 ? 6 : w >= 1000 ? 5 : w >= 640 ? 4 : 3, Math.round(storey() / 185)));
const PAD = 12;

class FloorRoom extends Room {
  constructor(section, canvas, { deep, bowl, lights }) {
    super(canvas); // calls resize(), which waits until there is a section
    Object.assign(this, { section, deep, bowlAt: bowl, lights, rects: [] });
    this.isClear = (x, y) =>
      x >= PAD && y >= PAD && x <= this.W * this.S - PAD && y <= this.H * this.S - PAD &&
      !this.rects.some((r) => x > r.left - PAD && x < r.right + PAD && y > r.top - PAD && y < r.bottom + PAD);
    this.resize();
  }

  /** Room.resize() fits the window; this one fits the section. */
  resize() {
    const { section, deep } = this;
    if (!section) return;
    const S = scaleFor(innerWidth);
    section.style.setProperty('--deep', `${deep * S}px`);
    const box = section.getBoundingClientRect();
    if (!box.width) return; // the small page hides this storey
    const W = Math.ceil(box.width / S);
    const H = Math.ceil(box.height / S);
    this.rects = [...section.querySelectorAll('.box, .intro, .hero > *, .top, .ages')].map((e) => {
      const r = e.getBoundingClientRect();
      return { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top };
    });
    if (W === this.W && H === this.H && S === this.S) return;
    Object.assign(this, { S, W, H, horizon: H - deep, strip: this.lights ? 0 : (deep + 90) * S });
    for (const c of [this.canvas, this.back]) Object.assign(c, { width: W, height: H });
    this.canvas.style.width = `${W * S}px`;
    this.canvas.style.height = `${H * S}px`;
    const was = this.floor;
    this.floor = { x0: 14, x1: W - 14, y0: this.horizon + 5, y1: H - 4 };
    const p = this.toFloor(this.bowlAt, 0.55);
    this.bowl.x = Math.round(p.x);
    this.bowl.y = Math.round(p.y);
    this.painted = null; // makes applyTheme() paint the wall and floor again
    this.applyTheme();
    for (const fn of this.resizers) fn(was ?? this.floor);
    this.render();
  }
}

class Floor {
  constructor(id, { theme, deep = 50, lights = false, bowl = 0.5, things = [], cats }) {
    this.section = $(id);
    this.plan = things;
    this.who = cats;
    const canvas = el('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    this.section.prepend(canvas);
    const room = (this.room = new FloorRoom(this.section, canvas, { deep, bowl, lights }));
    const app = { room, catalog, cats: null, view: this.view(), send() {} };
    this.cats = app.cats = new CatSystem({ room });
    this.items = new RoomItems(app);
    this.setTheme(theme);
    this.items.sync(app.view);
    this.cats.minute = Infinity; // bedtime follows the light switch here, not the visitor's clock
    this.cats.sync(app.view);
    this.cats.restore(cats.map((c) => ({ id: c.name, left: between(2, 6), ...c.start })));
    room.onTick((dt) => {
      this.items.update(dt);
      this.cats.update(dt);
      room.calm = this.cats.isCalm();
    });
    room.render();
    new ResizeObserver(() => { room.resize(); this.sync(); }).observe(this.section);
    this.section.addEventListener('pointermove', (e) => this.section.classList.toggle('petting', !!this.catAt(e)));
    this.section.addEventListener('click', (e) => {
      const p = this.point(e);
      if (!p) return;
      const cat = this.cats.pick(p.x, p.y);
      if (cat) {
        this.cats.react(cat, 'pet');
        this.cats.hearts(cat, 3);
      } else if (p.y >= room.floor.y0 - 3) this.cats.call(p.x, p.y);
    });
  }

  /** The part of the add-on's save data that cats and furniture look at. */
  view() {
    return {
      activeCatId: this.who[0].name,
      roamingCatIds: this.who.map((c) => c.name),
      cats: this.who.map(({ name, look }) => {
        const { age, coat, wear } = look();
        return {
          id: name, name,
          look: { breed: coat.replace(/^cat_/, '') },
          equipped: Object.fromEntries(Object.entries(wear).map(([slot, w]) => [slot, w.id])),
          colors: Object.fromEntries(Object.values(wear).map((w) => [w.id, w.c])),
          view: { stage: age, mood: 'happy' },
        };
      }),
      room: {
        startersPlaced: true,
        placed: this.plan.filter((t) => innerWidth >= (t.from ?? 0)).map((t) => ({ uid: t.id, itemId: t.id, u: t.u, v: t.v, rot: 0 })),
      },
    };
  }

  /** After a new outfit or a new window size. */
  sync() {
    const view = this.view();
    this.items.sync(view);
    this.cats.sync(view);
    if (!this.room.raf) this.room.render();
  }

  setTheme(id = this.room.themeId) {
    const night = dark();
    this.room.applyTheme(id, night);
    this.cats.sleepiness = night ? 0.4 : 0.18;
    this.section.style.setProperty('--wall', this.room.themes[id][night ? 'dark' : 'light'].wall);
    // The one bright style with a dark wall needs light text.
    this.section.classList.toggle('pale', id === 'starry' && !night);
    this.room.render();
  }

  point(e) {
    if (e.target.closest('a, button, .box')) return null;
    const r = this.section.getBoundingClientRect();
    return this.room.fromScreen(e.clientX - r.left, e.clientY - r.top);
  }

  catAt(e) {
    const p = this.point(e);
    return p && this.cats.pick(p.x, p.y);
  }
}

// Places are the add-on's own: u -1 to 1 from left to right, v 0 to 1 from back to front.
export const floors = {
  top: new Floor('top', {
    theme: 'cozy', deep: 48, lights: true, bowl: 0.3,
    things: [
      { id: 'furn_window', u: 0.44, v: 0.62, from: 1000 },
      { id: 'furn_tree', u: 0.88, v: 0.12, from: 640 },
      { id: 'furn_cushion', u: -0.8, v: 0.3 },
      { id: 'toy_yarn', u: 0.6, v: 0.85 },
    ],
    cats: [
      { name: 'Shay', look: YOURS, start: { u: 0, v: 0.55 } },
      { name: 'Bean', look: dressed('cat_black', { head: 'acc_frog' }, 'kitten'), start: { u: -0.32, v: 0.85 } },
      { name: 'Snow', look: dressed('cat_white', { neck: 'acc_blue_collar' }), start: { u: 0.8, v: 0.6, on: 'furn_tree', pose: 'loaf' } },
    ],
  }),
  dress: new Floor('dress', {
    theme: 'blossom', bowl: -0.35,
    things: [{ id: 'furn_bed', u: -0.8, v: 0.35 }, { id: 'toy_mouse', u: 0.4, v: 0.8 }, { id: 'furn_post', u: 0.86, v: 0.12, from: 640 }],
    cats: [
      { name: 'Patch', look: dressed('cat_calico', { torso: 'acc_tutu', head: 'acc_bow' }), start: { u: -0.1, v: 0.6 } },
      { name: 'Duke', look: dressed('cat_tuxedo', { torso: 'acc_tailcoat', head: 'acc_top_hat', face: 'acc_monocle' }), start: { u: 0.55, v: 0.3 } },
    ],
  }),
  feed: new Floor('feed', {
    theme: 'mint', bowl: 0.12,
    things: [{ id: 'furn_cactus', u: -0.9, v: 0.1 }, { id: 'furn_aquarium', u: 0.8, v: 0.1, from: 640 }, { id: 'toy_ball', u: -0.4, v: 0.85 }],
    cats: [
      { name: 'Shay', look: YOURS, start: { u: -0.3, v: 0.6 } },
      { name: 'Chef', look: dressed('cat_siamese', { head: 'acc_chef', neck: 'acc_bandana' }), start: { u: 0.45, v: 0.2 } },
    ],
  }),
  room: new Floor('room', {
    theme: 'seaside', deep: 56, bowl: 0.62,
    things: [
      { id: 'furn_basket', u: -0.8, v: 0.25 }, { id: 'toy_box', u: -0.3, v: 0.15, from: 640 },
      { id: 'furn_bed', u: 0.84, v: 0.25, from: 640 }, { id: 'toy_yarn', u: 0.1, v: 0.9 },
    ],
    cats: [
      { name: 'Skipper', look: dressed('cat_bengal', { torso: 'acc_sailor_suit' }), start: { u: -0.45, v: 0.75 } },
      { name: 'Willow', look: dressed('cat_ragdoll', { back: 'acc_butterfly_wings' }, 'young'), start: { u: 0.35, v: 0.6 } },
      { name: 'King', look: dressed('cat_scottish_fold', { head: 'acc_crown' }), start: { u: 0.8, v: 0.4, on: 'furn_bed', pose: 'sleep' } },
    ],
  }),
  grow: new Floor('grow', {
    theme: 'cabin', bowl: 0.35,
    things: [{ id: 'furn_books', u: -0.9, v: 0.15 }, { id: 'furn_cushion', u: -0.45, v: 0.3 }, { id: 'toy_feather', u: 0.55, v: 0.1, from: 1000 }, { id: 'furn_post', u: 0.88, v: 0.25, from: 640 }, { id: 'toy_mouse', u: 0.15, v: 0.85 }],
    cats: [
      { name: 'Scout', look: dressed('cat_grey_tabby', { head: 'acc_straw_hat', back: 'acc_backpack' }), start: { u: 0.2, v: 0.5 } },
      { name: 'Grandpa', look: dressed('cat_maine_coon', { head: 'acc_sleep_cap' }, 'senior'), start: { u: -0.45, v: 0.4, on: 'furn_cushion', pose: 'sleep' } },
    ],
  }),
  install: new Floor('install', {
    theme: 'starry', deep: 56, lights: true, bowl: -0.7,
    things: [{ id: 'furn_bed', u: 0.7, v: 0.3 }, { id: 'toy_laser', u: 0.05, v: 0.75, from: 640 }, { id: 'toy_yarn', u: -0.1, v: 0.9 }],
    cats: [
      { name: 'Shay', look: YOURS, start: { u: -0.45, v: 0.4 } },
      { name: 'Star', look: dressed('cat_starry', { torso: 'acc_pyjamas' }, 'kitten'), start: { u: 0.2, v: 0.6 } },
      { name: 'Peach', look: dressed('cat_persian', { back: 'acc_star_cape' }), start: { u: 0.7, v: 0.4, on: 'furn_bed', pose: 'sleep' } },
    ],
  }),
};
const allFloors = Object.values(floors);

// ---------------------------------------------------------------- the dressing room

/** A cat cut to a square, close around it. */
function picture(recipe, size, opts = {}, dx = 0, dy = 0) {
  const c = el('canvas', { width: size, height: size });
  c.getContext('2d').drawImage(frameCanvas(recipe, { pose: 'sit', ...opts }), -(CX - (size >> 1) + dx), -(GROUND - size + 3 + dy));
  return c;
}

const TABS = [['coat', 'Cats'], ['head', 'Hats'], ['face', 'Faces'], ['neck', 'Neck'], ['torso', 'Clothes'], ['back', 'Back'], ['feet', 'Shoes']];
const MOVES = [['sit', 'Sit'], ['walk', 'Walk'], ['play', 'Play'], ['stretch', 'Stretch'], ['sleep', 'Sleep']];
let tab = 'head';
let pose = 'walk';

const tabButtons = TABS.map(([id, name]) => {
  const b = el('button', { type: 'button', textContent: name, onclick() { tab = id; showWardrobe(true); } });
  $('tabs').append(b);
  return [id, b];
});
const poseButtons = MOVES.map(([id, name]) => {
  const b = el('button', { type: 'button', textContent: name, onclick() { pose = id; changed(false); } });
  $('poses').append(b);
  return [id, b];
});

function showWardrobe(fresh) {
  tabButtons.forEach(([id, b]) => press(b, id === tab));
  const grid = $('grid');
  const at = fresh ? 0 : grid.scrollTop;
  const focused = [...grid.children].indexOf(document.activeElement);
  grid.textContent = '';
  const cell = (canvas, name, on, onclick) => {
    const b = el('button', { type: 'button', onclick }, canvas, name);
    press(b, on);
    grid.append(b);
  };
  if (tab === 'coat') {
    for (const d of list('breed')) cell(picture({ coat: d.id }, 52, {}, 0, -2), d.name, d.id === mine.coat, () => { mine.coat = d.id; changed(); });
  } else {
    for (const d of list(tab)) {
      const on = mine.wear[tab]?.id === d.id;
      const wear = on ? mine.wear[tab] : { id: d.id };
      const back = tab === 'back';
      cell(picture({ coat: mine.coat, wear: { [tab]: wear } }, 52, back ? { pose: 'walk' } : {}, back ? -6 : 0, back ? -2 : 0), shop.get(d.id)?.name ?? d.name, on, () => {
        const w = { ...mine.wear };
        if (on) delete w[tab];
        else w[tab] = { id: d.id };
        mine.wear = w;
        changed();
      });
    }
  }
  grid.scrollTop = at;
  if (!fresh && focused >= 0) grid.children[focused]?.focus({ preventScroll: true });
  showWays();
}

function showWays() {
  const box = $('ways');
  box.textContent = '';
  const worn = mine.wear[tab];
  if (!worn) {
    box.append(tab === 'coat' ? 'All 26 cats.' : 'Pick something to see its colours.');
    return;
  }
  const item = get(tab, worn.id);
  const names = waysOf(item);
  for (const name of names) {
    const b = el('button', { type: 'button', title: name, onclick() { mine.wear = { ...mine.wear, [tab]: { id: item.id, c: name } }; changed(); [...box.children][names.indexOf(name)]?.focus(); } });
    for (const c of Object.values(item.colorways?.[name] ?? {}).slice(0, 2)) b.append(Object.assign(el('i'), { style: `background:${c}` }));
    b.setAttribute('aria-label', `Colour: ${name.replaceAll('_', ' ')}`);
    press(b, name === (worn.c ?? names[0]));
    box.append(b);
  }
}

let mirrorClock = 0;
function drawMirror() {
  const c = $('mirror');
  const box = c.parentElement;
  if (!box.clientHeight) return;
  const S = Math.max(3, Math.min(8, Math.floor(box.clientWidth / 48), Math.floor(box.clientHeight / 46)));
  const W = Math.ceil(box.clientWidth / S) + 1;
  const H = Math.ceil(box.clientHeight / S);
  const night = dark();
  const key = `${W} ${H} ${S} ${night}`;
  if (drawMirror.key !== key) {
    drawMirror.key = key;
    c.width = W;
    c.height = H;
    c.style.width = `${W * S}px`;
    c.style.height = `${H * S}px`;
    const t = shop.get('theme_blossom');
    drawMirror.bg = el('canvas', { width: W, height: H });
    paintRoom(drawMirror.bg.getContext('2d'), { W, H, horizon: H - 15, night, lights: false, theme: { ...t[night ? 'dark' : 'light'], pattern: t.pattern }, rug: { x: W >> 1, y: H - 6, rx: 25, ry: 4 } });
  }
  const g = c.getContext('2d');
  g.drawImage(drawMirror.bg, 0, 0);
  floors.dress.room.shadow.call({ g, dark: night }, W >> 1, H - 6, pose === 'sit' ? 9 : 13);
  g.drawImage(frameCanvas(mine, { pose, frame: still.matches ? 0 : Math.floor(mirrorClock * POSES[pose].fps) }), (W >> 1) - CX, H - 6 - GROUND);
}

const AGES = [['kitten', 'Kitten'], ['young', 'Young'], ['adult', 'Adult'], ['senior', 'Senior']];
const ageCanvases = AGES.map(([age, name], i) => {
  const c = el('canvas', { width: 48, height: 44 });
  $('ages').append(el('li', {}, name, c));
  return [age, c, i];
});
function drawAges(t) {
  const S = innerWidth < 640 ? 1.75 : Math.max(2, Math.min(innerWidth < 1000 ? 3 : 5, Math.floor(storey() / 175)));
  for (const [age, c, i] of ageCanvases) {
    if (c.S !== S) {
      c.S = S;
      c.style.width = `${48 * S}px`;
      c.style.height = `${44 * S}px`;
    }
    const g = c.getContext('2d');
    g.clearRect(0, 0, 48, 44);
    g.drawImage(frameCanvas({ ...mine, age }, { pose: 'sit', frame: still.matches ? 0 : Math.floor((t + i * 1.7) * POSES.sit.fps) }), 24 - CX, 44 - GROUND);
  }
}

/** The outfit or the light changed: redraw everything that shows it. */
function changed(wardrobe = true) {
  poseButtons.forEach(([id, b]) => press(b, id === pose));
  if (wardrobe) showWardrobe();
  store.set('kitten-cat', JSON.stringify({ coat: mine.coat, wear: mine.wear }));
  drawMirror();
  drawAges(0);
  if (wardrobe) allFloors.forEach((f) => f.sync());
}

function surprise() {
  mine.coat = pick(list('breed')).id;
  mine.wear = {};
  for (const slot of SLOTS) {
    if (Math.random() > 0.62) continue;
    const item = pick(list(slot));
    mine.wear[slot] = { id: item.id, c: pick(waysOf(item)) };
  }
  if (!Object.keys(mine.wear).length) mine.wear = { head: { id: 'acc_frog' } };
  changed();
}
$('lucky').onclick = surprise;
// The button at the top starts the download and goes on to the steps. Tablets only get the steps.
$('get').onclick = () => { if (matchMedia('(hover: hover)').matches) $('download').click(); };
$('dressup').onclick = () => { surprise(); floors.top.cats.hearts('Shay', 2); };
$('undress').onclick = () => { mine.wear = {}; changed(); };
$('count').textContent = (countCombinations().outfits * BigInt(list('breed').length)).toLocaleString('en-US');

// ---------------------------------------------------------------- cards and dinner

const CARDS = [
  ['What do you call a group of cats?', 'A clowder.'],
  ['Which taste can cats not detect?', 'Sweetness. They only want your cake for the butter.'],
  ['How many toes does a cat usually have?', '18: five on each front paw, four on each back paw.'],
  ['What is it called when a cat tucks its paws in and sits like bread?', 'Loafing.'],
  ['What is the shiny layer behind a cat’s retina called?', 'The tapetum lucidum. It helps cats see in dim light.'],
];
const MEALS = ['food_ramen', 'food_sushi', 'food_pancakes', 'food_salmon', 'food_cake', 'food_dumplings', 'food_feast', 'food_ice_cream'];
let cardNo = 0;
let mealNo = Math.floor(Math.random() * MEALS.length);
const cardBar = (...b) => $('cardbar').replaceChildren(...b);
const button = (textContent, onclick, main) => el('button', { type: 'button', className: main ? 'btn main' : 'btn', textContent, onclick });

function ask() {
  $('q').textContent = CARDS[cardNo % CARDS.length][0];
  $('a').hidden = true;
  cardBar(button('Show answer', answer, true));
}
function answer() {
  $('a').textContent = CARDS[cardNo % CARDS.length][1];
  $('a').hidden = false;
  cardBar(...['Again', 'Hard', 'Good', 'Easy'].map((g) => button(g, () => serve(g))));
  $('cardbar').firstChild.focus({ preventScroll: true });
}
function serve(grade) {
  const id = MEALS[mealNo++ % MEALS.length];
  const name = get('food', id).name.toLowerCase();
  cardNo++;
  $('q').textContent = grade === 'Again' ? 'Forgetting is fine. You still get coins.' : 'Coins earned.';
  $('a').textContent = `Your cat is having: ${name}.`;
  const next = button('Next card', ask, true);
  cardBar(next);
  next.focus({ preventScroll: true });
  const { cats } = floors.feed;
  cats.feed('Shay', { id }).then(() => cats.hearts('Shay', 2));
}
$('show').onclick = answer;

// ---------------------------------------------------------------- room styles

const styleButtons = themes.map((t) => {
  const swatch = el('i');
  const b = el('button', { type: 'button', onclick() { floors.room.setTheme(t.themeId); showStyles(); } }, swatch, t.name);
  $('styles').append(b);
  return [t, b, swatch];
});
function showStyles() {
  for (const [t, b, swatch] of styleButtons) {
    press(b, t.themeId === floors.room.room.themeId);
    swatch.style.background = t[dark() ? 'dark' : 'light'].wall;
  }
}

// ---------------------------------------------------------------- day and night

function relight() {
  $('light').textContent = dark() ? 'Lights on' : 'Lights off';
  allFloors.forEach((f) => f.setTheme());
  showStyles();
  drawMirror();
}
$('light').onclick = () => {
  root.dataset.theme = dark() ? 'light' : 'dark';
  store.set('kitten-light', root.dataset.theme);
  relight();
};
systemDark.addEventListener('change', relight);

// ---------------------------------------------------------------- go

const face = picture({ coat: 'cat_orange_tabby' }, 32, {}, 0, 0);
$('logo').getContext('2d').drawImage(face, -1, -3);
document.head.append(el('link', { rel: 'icon', href: face.toDataURL() }));

showWardrobe(true);
changed(false);
relight();
new ResizeObserver(drawMirror).observe($('mirror').parentElement);
addEventListener('resize', () => drawAges(0));

// ---------------------------------------------------------------- one storey at a time

const storeys = allFloors.map((f) => f.section);
const NAMES = { top: 'Start', dress: 'Outfits', feed: 'Reviews', room: 'Room', grow: 'Growing up', install: 'Download' };
const steps = storeys.map((s) => {
  const a = el('a', { href: `#${s.id}`, title: NAMES[s.id] }, el('i'));
  a.setAttribute('aria-label', NAMES[s.id]);
  $('stairs').append(a);
  return a;
});
const here = () => storeys.reduce((best, s, i) => (Math.abs(s.getBoundingClientRect().top) < Math.abs(storeys[best].getBoundingClientRect().top) ? i : best), 0);
const mark = () => steps.forEach((a, i) => (i === here() ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
addEventListener('scroll', mark, { passive: true });
mark();

/** The storeys if they all fit this window, otherwise the small page: one storey, made for phones and small windows. */
const paged = () => root.classList.contains('paged');
function fit() {
  const at = here();
  const was = root.classList.contains('small');
  root.classList.remove('small');
  allFloors.forEach((f) => f.room.resize());
  const small = innerWidth <= 760 || storeys.some((s) => s.offsetHeight > storey() + 1);
  root.classList.toggle('small', small);
  root.classList.toggle('paged', !small);
  if (small !== was) scrollTo({ top: small ? 0 : storeys[at].offsetTop, behavior: 'instant' });
  if (small) floors.top.room.resize();
  mark();
}
addEventListener('resize', fit);
document.fonts.ready.then(fit);
fit();
if (location.hash && paged()) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' });

// Phones can't run add-ons, so there the page offers to pass itself on.
$('send').onclick = async () => {
  const url = 'https://mahmudriaz.github.io/anki-kitten/';
  try {
    if (navigator.share) return void (await navigator.share({ title: 'Deck Cat: a kitten that grows up as you review', url }));
    await navigator.clipboard.writeText(url);
    $('send').textContent = 'Link copied';
  } catch (e) {
    if (e.name !== 'AbortError') $('send').textContent = 'mahmudriaz.github.io/anki-kitten';
  }
};

let busyUntil = 0;
let goal = 0;
function go(to) {
  const now = performance.now();
  goal = Math.max(0, Math.min(storeys.length - 1, to));
  if (goal === here()) return;
  busyUntil = now + 750;
  storeys[goal].scrollIntoView({ behavior: still.matches ? 'instant' : 'smooth' });
}

// One swipe or one click of the wheel is one storey, however hard it was and however long a trackpad keeps gliding.
let lastWheel = 0;
let lastSize = 0;
let used = false;
let pushed = 0;
addEventListener('wheel', (e) => {
  if (!paged() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
  const now = performance.now();
  const size = Math.abs(d);
  const fresh = now - lastWheel > 160 || (now > busyUntil && (size > lastSize * 1.6 + 8 || (size >= 100 && size >= lastSize)));
  lastWheel = now;
  lastSize = size;
  if (fresh) [used, pushed] = [now < busyUntil, 0];
  // The wardrobe scrolls by itself. At its end, only a new swipe leaves the storey.
  const list = e.target.closest?.('.grid');
  if (list && list.scrollHeight > list.clientHeight + 1) {
    const room = d > 0 ? list.scrollTop + list.clientHeight < list.scrollHeight - 1 : list.scrollTop > 0;
    if (room) { used = true; return; }
  }
  e.preventDefault();
  pushed += d;
  if (used || now < busyUntil || Math.abs(pushed) < 12) return;
  used = true;
  go(here() + Math.sign(pushed));
}, { passive: false });

addEventListener('keydown', (e) => {
  if (!paged() || e.altKey || e.ctrlKey || e.metaKey) return;
  const onControl = e.target.closest?.('a, button');
  if (e.target.closest?.('.grid') && e.key.startsWith('Arrow')) return;
  const at = performance.now() < busyUntil ? goal : here();
  const to = { ArrowDown: at + 1, PageDown: at + 1, ArrowUp: at - 1, PageUp: at - 1, Home: 0, End: storeys.length - 1, ' ': onControl ? null : at + (e.shiftKey ? -1 : 1) }[e.key];
  if (to == null) return;
  e.preventDefault();
  go(to);
});

// Only what is on screen moves.
const seen = new Set();
const eye = new IntersectionObserver((entries) => entries.forEach((e) => {
  seen[e.isIntersecting ? 'add' : 'delete'](e.target.id);
  floors[e.target.id]?.room[e.isIntersecting ? 'start' : 'stop']();
}));
[...allFloors.map((f) => f.section), $('mirror'), $('ages')].forEach((e) => eye.observe(e));

let last = performance.now();
let time = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (still.matches || now - last < 30) return;
  const dt = Math.min((now - last) / 1000, 0.12);
  last = now;
  time += dt;
  mirrorClock += dt;
  if (seen.has('mirror')) drawMirror();
  if (seen.has('ages')) drawAges(time);
}
requestAnimationFrame(loop);
