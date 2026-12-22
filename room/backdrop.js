// The empty room in one theme: wall with its pattern, skirting, floor, rug and string lights.
import { hex, ramp } from '../engine/core/pixels.js';

const css = (c) => `#${c.toString(16).padStart(6, '0')}`;
const tones = (c) => {
  const b = hex(c);
  const r = ramp(b);
  return { b: css(b), d: css(r['-']), dd: css(r['--']), l: css(r['+']) };
};
const mix = (a, b, t) => css([16, 8, 0].reduce((n, s) => n | (Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s), 0));

const WALLS = {
  paws(box, W, y1, soft) {
    for (let y = 6, r = 0; y < y1; y += 12, r++) {
      for (let x = (r % 2) * 12 + 5; x < W; x += 24) {
        box(x, y + 2, 3, 2, soft);
        for (const [i, j] of [[-1, 0], [1, -1], [3, 0]]) box(x + i, y + j, 1, 1, soft);
      }
    }
  },
  tiles(box, W, y1, soft) {
    for (let y = 8; y < y1; y += 9) box(0, y, W, 1, soft);
    for (let y = 0, r = 0; y < y1; y += 9, r++) for (let x = (r % 2) * 7; x < W; x += 14) box(x, y, 1, 9, soft);
  },
  waves(box, W, y1, soft) {
    for (let y = 8, r = 0; y < y1; y += 13, r++) for (let x = r % 2 ? -5 : 0; x < W; x++) if (((x + r * 8) >> 3) % 3) box(x, y - Math.round(1.5 * Math.sin(x / 2.6)), 1, 1, soft);
  },
  planks(box, W, y1, soft) {
    for (let x = 0; x < W; x += 13) box(x, 0, 1, y1, soft);
    for (let x = 5, i = 0; x < W; x += 13, i++) for (let y = 10 + ((i * 17) % 31); y < y1; y += 44) box(x, y, 3, 2, soft);
  },
  petals(box, W, y1, soft) {
    for (let y = 7, r = 0; y < y1; y += 14, r++) {
      for (let x = (r % 2) * 14 + 6; x < W; x += 28) {
        for (const [i, j] of [[0, -2], [-2, 0], [2, 0], [-1, 2], [1, 2]]) box(x + i, y + j, 2, 2, soft);
      }
    }
  },
  stars(box, W, y1, soft) {
    for (let y = 7, r = 0; y < y1; y += 13, r++) {
      for (let x = (r * 19) % 31; x < W; x += 31) {
        box(x, y - 1, 1, 3, soft);
        box(x - 1, y, 3, 1, soft);
        box(x + 14, y + 5, 1, 1, soft);
      }
    }
  },
};

/**
 * Paint the room into a 2D context, one canvas pixel per art pixel.
 * `horizon` is the row where wall and floor meet. `rug` = {x, y, rx, ry} or null.
 */
export function paintRoom(g, { W, H, horizon, theme, night, rug, lights = true }) {
  const box = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const wall = tones(theme.wall);
  const floor = tones(theme.floor);
  const trim = tones(theme.trim);
  const soft = mix(hex(theme.wall), hex(wall.d), 0.6);
  const panelled = horizon > 40;
  box(0, 0, W, horizon, wall.b);
  (WALLS[theme.pattern] ?? WALLS.paws)(box, W, horizon - (panelled ? 24 : 4), soft);
  if (panelled) {
    box(0, horizon - 20, W, 20, soft);
    for (let x = 3; x < W; x += 10) box(x, horizon - 17, 1, 14, wall.b);
    box(0, horizon - 22, W, 2, trim.b);
    box(0, horizon - 20, W, 1, trim.dd);
  }
  box(0, horizon - 4, W, 4, trim.b);
  box(0, horizon - 1, W, 1, trim.dd);

  box(0, horizon, W, H - horizon, floor.b);
  for (let y = horizon, r = 0; y < H; r++) {
    const h = 7 + (r >> 1); // boards look taller towards the front
    if (theme.pattern === 'tiles') {
      const w = 16 + r * 2;
      for (let x = (W / 2) % (w * 2) - w * 2 - (r % 2) * w; x < W; x += w * 2) box(x, y, w, h, floor.l);
    } else {
      box(0, y, W, 1, floor.d);
      for (let x = ((r * 37) % 58) - 10; x < W; x += 58) box(x, y, 1, h, floor.dd);
    }
    y += h;
  }
  g.globalAlpha = 0.25;
  box(0, horizon, W, 2, night ? '#100820' : '#6e3c32');
  g.globalAlpha = 1;

  if (rug) {
    const c = tones(theme.rug);
    const pale = mix(hex(theme.rug), hex(theme.trim), 0.7);
    const ellipse = (a, b, f) => {
      for (let y = -b; y <= b; y++) {
        const w = Math.round(a * Math.sqrt(Math.max(0, 1 - (y / (b + 0.5)) ** 2)));
        box(rug.x - w, rug.y + y, w * 2, 1, f);
      }
    };
    ellipse(rug.rx, rug.ry, c.dd);
    ellipse(rug.rx - 1, rug.ry - 1, c.b);
    if (rug.ry > 6) {
      ellipse(rug.rx - 6, rug.ry - 3, pale);
      ellipse(rug.rx - 8, rug.ry - 4, c.b);
      ellipse(Math.round(rug.rx * 0.45), Math.round(rug.ry * 0.4), c.d);
    }
  }
  if (lights) {
    const lamps = ['#ffd84a', '#ff7f8f', '#7fd6ff', '#b9f08a'];
    const sag = (x) => Math.abs(Math.round(5 * Math.sin((x / 40) * Math.PI)));
    for (let x = 0; x < W; x++) box(x, 1 + sag(x), 1, 1, night ? '#1c1a40' : wall.dd);
    for (let x = 10, i = 0; x < W; x += 13, i++) {
      const y = 2 + sag(x);
      if (night) {
        g.globalAlpha = 0.22;
        box(x - 3, y - 2, 8, 8, lamps[i % 4]);
        g.globalAlpha = 1;
      }
      box(x, y, 2, 1, '#4a2a35');
      box(x, y + 1, 2, 3, lamps[i % 4]);
    }
  }
}
