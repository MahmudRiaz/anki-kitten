// Recipes: plain JSON in, cleaned JSON out; random cats, short codes and counting.
import { COAT_KINDS, WEAR_SLOTS, get, list, first, waysOf } from './registry.js';
import { AGES } from './body.js';
const COAT = ['fur', 'pattern', 'white', 'eyes', 'ears', 'tail', 'fluff'];
const isHex = c => /^#[0-9a-f]{6}$/i.test(c);

// Returns a complete recipe whose ids all exist. Unknown coat parts fall back to the first one, unknown items are left off.
export function normalize(r) {
  r = r && typeof r === 'object' ? r : {};
  let coat = r.coat || {}; if (typeof coat === 'string') coat = { breed: coat };
  const base = get('breed', coat.breed)?.coat || (coat.fur ? {} : first('breed')?.coat) || {}, c = {};
  for (const k of COAT) { const id = coat[k] ?? base[k]; c[k] = get(k, id) ? id : (get(k, base[k]) ? base[k] : first(k)?.id); }
  const e2 = coat.eyes2 ?? (coat.eyes ? undefined : base.eyes2); if (e2 && e2 !== c.eyes && get('eyes', e2)) c.eyes2 = e2;
  const wear = {};
  for (const s of WEAR_SLOTS) {
    let w = r.wear?.[s]; if (!w) continue; if (typeof w === 'string') w = { id: w };
    const it = get(s, w.id); if (!it) continue;
    const out = { id: w.id };
    if (typeof w.c === 'string' && it.colorways?.[w.c] && w.c !== waysOf(it)[0]) out.c = w.c;
    else if (w.c && typeof w.c === 'object') { const names = it.colorways ? Object.values(it.colorways)[0] : it.colors || {}, o = {}; for (const k of Object.keys(names).sort()) if (isHex(w.c[k])) o[k] = w.c[k].toLowerCase(); if (Object.keys(o).length) out.c = o; }
    wear[s] = out;
  }
  return { age: AGES[r.age] ? r.age : 'adult', coat: c, wear };
}

export function rng(seed) {
  let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let a = h >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// The same seed always gives the same cat (as long as the same items are installed). dress 0..1: how likely each slot is filled.
export function randomCat(seed, { dress = .5, age, breeds = .5 } = {}) {
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], coat = {};
  if (r() < breeds && list('breed').length) coat.breed = pick(list('breed')).id;
  else { for (const k of COAT) { const all = list(k), plain = all[0]; if (all.length) coat[k] = (k === 'ears' || k === 'tail' ? r() < .55 : k === 'white' && r() < .3) ? plain.id : pick(all).id; } if (r() < .08) coat.eyes2 = pick(list('eyes'))?.id; }
  const wear = {};
  for (const s of WEAR_SLOTS) { const all = list(s), on = r() < dress, it = pick(all), c = it && pick(waysOf(it)); if (on && it) wear[s] = { id: it.id, c }; }
  return normalize({ age: age || pick(Object.keys(AGES)), coat, wear });
}

// ---------- short text codes ----------
const B = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export const shortHash = (s, n) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h = (h ^ h >>> 15) >>> 0; let o = ''; for (let i = 0; i < n; i++) { o += B[h % 62]; h = Math.floor(h / 62); } return o; };
const byHash = (kind, code) => list(kind).find(d => shortHash(d.id, 3) === code)?.id;
const AGE_KEYS = Object.keys(AGES), PRE = 'K1';
// K1 + age + seven coat parts + optional second eye, then one piece per worn item: slot, item, colourway or custom colours
export function encode(recipe) {
  const r = normalize(recipe); let s = PRE + AGE_KEYS.indexOf(r.age) + COAT.map(k => shortHash(r.coat[k] || '', 3)).join('') + (r.coat.eyes2 ? '-' + shortHash(r.coat.eyes2, 3) : '');
  for (const slot in r.wear) { const w = r.wear[slot]; s += '.' + WEAR_SLOTS.indexOf(slot) + shortHash(w.id, 3); if (typeof w.c === 'string') s += shortHash(w.c, 2); else if (w.c) s += '_' + Object.entries(w.c).map(([k, v]) => shortHash(k, 1) + shortHash(k + '~', 1) + v.slice(1)).join(''); }
  return s;
}
// Returns null when the text is not a cat code; items that are not installed are left off
export function decode(code) {
  const m = /^K1([0-9])((?:[0-9A-Za-z]{3}){7})(?:-([0-9A-Za-z]{3}))?((?:\.[0-9A-Za-z_]+)*)$/.exec(String(code || '').trim()); if (!m) return null;
  const coat = {}; COAT.forEach((k, i) => { coat[k] = byHash(k, m[2].slice(i * 3, i * 3 + 3)); }); if (m[3]) coat.eyes2 = byHash('eyes', m[3]);
  const wear = {};
  for (const t of m[4].split('.').filter(Boolean)) {
    const slot = WEAR_SLOTS[+t[0]], id = slot && byHash(slot, t.slice(1, 4)); if (!id) continue; const it = get(slot, id), rest = t.slice(4), w = { id };
    if (rest[0] === '_') { w.c = {}; const names = Object.keys(it.colorways ? Object.values(it.colorways)[0] : it.colors || {}); for (const [, k, v] of rest.slice(1).matchAll(/(..)([0-9a-f]{6})/g)) { const n = names.find(n => shortHash(n, 1) + shortHash(n + '~', 1) === k); if (n) w.c[n] = '#' + v; } }
    else if (rest) w.c = waysOf(it).find(c => shortHash(c, 2) === rest);
    wear[slot] = w;
  }
  return normalize({ age: AGE_KEYS[+m[1]], coat, wear });
}

// How many different cats the installed parts allow, counting only the ready-made colourways
export function countCombinations() {
  const coat = COAT.reduce((n, k) => n * BigInt(Math.max(1, list(k).length)), 1n) * BigInt(Math.max(1, list('eyes').length));
  const slots = Object.fromEntries(WEAR_SLOTS.map(s => [s, list(s).reduce((n, i) => n + waysOf(i).length, 0)]));
  const outfits = Object.values(slots).reduce((n, k) => n * BigInt(k + 1), 1n);
  return { coats: coat, outfits, ages: AGE_KEYS.length, total: coat * outfits * BigInt(AGE_KEYS.length), perSlot: slots };
}
