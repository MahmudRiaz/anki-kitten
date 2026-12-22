// Collects every item file for the app. Item authors never edit this.
import { registerItems, registerCoats } from '../engine.js';
import coats from './coats.js';
import headwear from './headwear.js';
import eyewear from './eyewear.js';
import neckwear from './neckwear.js';
import clothing from './clothing.js';
import back from './back.js';
import footwear from './footwear.js';
import food from './food.js';
registerCoats(coats);
for (const list of [headwear, eyewear, neckwear, clothing, back, footwear, food]) registerItems(list);
