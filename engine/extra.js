// Turns a shop item from the web page (site/new.json) into engine definitions. Plain data only: a new cat
// is a choice of existing patterns, eyes, ears and tails plus its own fur colours.
import { registerItems, registerCoats, get } from './engine.js';

export function extraDefs(item) {
  const { id, name, price, note, art } = item;
  if (item.kind === 'cat') {
    const own = typeof art.fur === 'object';
    const fur = own ? { ...art.fur, id: id.replace('cat_', 'fur_'), name } : null;
    return { coats: { furs: own ? [fur] : [], breeds: [{ id, name, price, note, coat: { ...art, fur: own ? fur.id : art.fur } }] } };
  }
  if (item.kind === 'accessory' || item.kind === 'food') return { items: [{ ...art, id, name, price, note, slot: item.kind === 'food' ? 'food' : item.slot }] };
  return {};
}

export function registerExtra(item) {
  const { coats, items } = extraDefs(item);
  if (coats && !get('breed', item.id)) registerCoats(coats);
  if (items && !get(items[0].slot, item.id)) registerItems(items);
}
