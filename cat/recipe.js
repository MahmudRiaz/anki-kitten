// From save data to a pixel engine recipe, and small pictures for the panels.
import '../engine/items/index.js';
import { CX, GROUND, get } from '../engine/engine.js';
import { registerExtra } from '../engine/extra.js';
import { frameCanvas } from '../engine/browser.js';

export const SLOTS = ['head', 'face', 'neck', 'torso', 'back', 'feet'];

/** Items that came from the web page bring their own drawing. */
export const learnItems = (catalog) => catalog.forEach((item) => {
  try {
    if (item.art) registerExtra(item);
  } catch (err) {
    console.error(`Anki Kitten: ${item.id} can not be drawn`, err);
  }
});

export const coatOf = (look) => {
  const id = `cat_${look?.breed}`;
  return get('breed', id) ? id : 'cat_orange_tabby';
};

/** A cat from the view → what the engine draws. */
export function recipeOf(cat) {
  const wear = {};
  for (const slot of SLOTS) {
    const id = cat.equipped?.[slot];
    if (id) wear[slot] = { id, c: cat.colors?.[id] };
  }
  return { age: cat.view?.stage ?? 'adult', coat: coatOf(cat.look), wear };
}

/** The engine names every edible thing food_…; the shop also has treats. */
export const foodId = (item) => {
  const id = String(item?.id ?? '').replace(/^treat_/, 'food_');
  return get('food', id) ? id : 'food_kibble';
};

/** Colourways of a wearable: [{id, colors}], first one is the default. */
export const waysOfItem = (item) =>
  Object.entries(get(item.slot, item.id)?.colorways ?? {}).map(([id, c]) => ({ id, colors: Object.values(c).slice(0, 2) }));

/** One frame of a cat, cut to `size` art pixels. dx, dy move the cut away from the feet. */
function picture(recipe, opts, dx, dy, size = 32) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  c.getContext('2d').drawImage(frameCanvas(recipe, { pose: 'sit', ...opts }), -(CX - (size >> 1) + dx), -(GROUND - size + 3 + dy));
  return c;
}

export const portrait = (look) => picture({ age: 'adult', coat: coatOf(look) }, {}, 0, -2);

// Where to look for each kind of clothing.
const CUT = { head: [0, -9], face: [0, -4], neck: [0, -2], torso: [0, 0], back: [-4, -4], feet: [0, 0] };

/** A wearable or a meal, close up, on this cat. */
export function itemPicture(item, cat, color) {
  const coat = coatOf(cat.look);
  if (item.kind === 'accessory') {
    const recipe = { age: 'adult', coat, wear: { [item.slot]: { id: item.id, c: color } } };
    return picture(recipe, { pose: item.slot === 'back' ? 'walk' : 'sit' }, ...CUT[item.slot]);
  }
  const id = foodId(item);
  const held = get('food', id).held;
  return picture({ age: 'adult', coat }, { pose: 'eat', props: { food: id, progress: 0 } }, held ? 0 : 18, held ? -4 : 0);
}
