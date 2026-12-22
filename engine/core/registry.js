// Everything a cat can be or wear is data registered here. Nothing else in the engine names an item.
import { Palette } from './pixels.js';
export const COAT_KINDS = { fur: 'furs', pattern: 'patterns', white: 'whites', eyes: 'eyes', ears: 'ears', tail: 'tails', fluff: 'fluffs', breed: 'breeds' };
export const WEAR_SLOTS = ['head', 'face', 'neck', 'torso', 'back', 'feet'];
export const ITEM_SLOTS = [...WEAR_SLOTS, 'food'];
const kinds = new Map(); let version = 0;
const bucket = k => kinds.get(k) || (kinds.set(k, new Map()), kinds.get(k));
export function register(kind, def) { if (!def || !def.id) return; bucket(kind).set(def.id, def); version++; }
export const registerItems = list => { for (const it of Array.isArray(list) ? list : []) if (ITEM_SLOTS.includes(it?.slot)) register(it.slot, it); };
export const registerCoats = sets => { for (const k in COAT_KINDS) for (const d of sets?.[COAT_KINDS[k]] || []) register(k, d); };
export const get = (kind, id) => bucket(kind).get(id);
export const list = kind => [...bucket(kind).values()];
export const first = kind => bucket(kind).values().next().value;
export const revision = () => version;
// Which slot is this id for?
export const find = id => { for (const s of ITEM_SLOTS) { const d = get(s, id); if (d) return d; } return get('breed', id); };

// Colourways: the first one is the default. A choice is a colourway name, or an object of colours that changes only what it names.
export const waysOf = item => item.colorways ? Object.keys(item.colorways) : ['default'];
export const colorsOf = (item, c) => {
  const ways = item.colorways, base = { ...(item.colors || {}), ...(ways ? Object.values(ways)[0] : {}) };
  if (typeof c === 'string' && ways && ways[c]) return { ...base, ...ways[c] };
  if (c && typeof c === 'object') { const out = { ...base }; for (const k in c) if (k in base && /^#[0-9a-f]{6}$/i.test(c[k])) out[k] = c[k]; return out; }
  return base;
};
const pals = new WeakMap();
export function paletteOf(item, c) {
  let m = pals.get(item); if (!m) pals.set(item, m = new Map());
  const key = typeof c === 'object' && c ? JSON.stringify(c) : String(c || ''); let e = m.get(key);
  if (!e) { if (m.size > 60) m.clear(); m.set(key, e = new Palette(item.slot === 'food' ? { dish: '#5f9be0', mark: '#ffffff', ...colorsOf(item, c) } : colorsOf(item, c))); }
  return e;
}
