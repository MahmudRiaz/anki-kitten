// The only file that touches the page: finished frames as canvases, ready for drawImage or CSS scaling.
import { render, frameKey, FW, FH } from './engine.js';
const kept = new Map();
export function frameCanvas(recipe, opts = {}) {
  const key = frameKey(recipe, opts); let c = kept.get(key); if (c) return c;
  const f = render(recipe, opts); c = document.createElement('canvas'); c.width = FW; c.height = FH;
  c.getContext('2d').putImageData(new ImageData(f.pixels, FW, FH), 0, 0);
  if (kept.size > 900) for (const k of [...kept.keys()].slice(0, 225)) kept.delete(k);
  kept.set(key, c); return c;
}
