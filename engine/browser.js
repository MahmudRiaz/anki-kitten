// The only file that touches the page: finished frames as canvases, ready for drawImage or CSS scaling.
import { render, frameKey, FW, FH } from './engine.js';
const kept = new Map(), alike = new Map();
// Many frames of a pose look the same. They share one canvas, so the room can tell that nothing changed.
function hash(pixels) {
  let a = 1, b = 2;
  for (const v of new Uint32Array(pixels.buffer)) { a = Math.imul(a ^ v, 2654435761); a ^= a >>> 15; b = Math.imul(b ^ v, 1597334677); b ^= b >>> 13; }
  return `${a} ${b}`;
}
export function frameCanvas(recipe, opts = {}) {
  const key = frameKey(recipe, opts); let c = kept.get(key); if (c) return c;
  const f = render(recipe, opts), id = hash(f.pixels);
  if (kept.size > 900) { kept.clear(); alike.clear(); }
  c = alike.get(id);
  if (!c) {
    c = document.createElement('canvas'); c.width = FW; c.height = FH;
    c.getContext('2d').putImageData(new ImageData(f.pixels, FW, FH), 0, 0);
    alike.set(id, c);
  }
  kept.set(key, c); return c;
}
