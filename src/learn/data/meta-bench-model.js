/* The labs and drawings of the lesson Meta-Learning Benchmarks. Drawings come from meta-bench-signs.js. */
import signs from './meta-bench-signs.js';

const SIDE = 20;
let bytes;
const known = new Map();
/** Drawing number `index` as a small bitmap address for an <image>. */
export function bitmap(index) {
  if (known.has(index)) return known.get(index);
  if (!bytes) { const text = atob(signs.ink); bytes = Uint8Array.from(text, c => c.charCodeAt(0)); }
  const at = i => { const b = bytes[index * 200 + (i >> 1)]; return i % 2 ? b & 15 : b >> 4; };
  const file = new Uint8Array(118 + 20 * 12), view = new DataView(file.buffer);
  file[0] = 66; file[1] = 77; view.setUint32(2, file.length, true); view.setUint32(10, 118, true); view.setUint32(14, 40, true);
  view.setInt32(18, SIDE, true); view.setInt32(22, SIDE, true); view.setUint16(26, 1, true); view.setUint16(28, 4, true); view.setUint32(46, 16, true);
  for (let i = 0; i < 16; i += 1) { const v = i / 15; file.set([Math.round(22 + v * 206), Math.round(25 + v * 212), Math.round(26 + v * 215), 0], 54 + 4 * i); }
  for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 2) file[118 + (SIDE - 1 - y) * 12 + x / 2] = at(y * SIDE + x) * 16 + at(y * SIDE + x + 1);
  const address = `data:image/bmp;base64,${btoa(String.fromCharCode(...file))}`;
  known.set(index, address);
  return address;
}

/** Chance that a reader of skill s names the right one of `ways` signs on a line of hardness b. */
export const chance = (s, b, ways) => 1 / ways + (1 - 1 / ways) / (1 + Math.exp(b - s));
/** Two readers, `gap` apart in skill, on one line; `answers` from each. */
export function line(b, ways, gap, answers) {
  const weak = chance(-gap / 2, b, ways), strong = chance(gap / 2, b, ways), noise = weak * (1 - weak) + strong * (1 - strong);
  return { weak, strong, lead: strong - weak, wobble: Math.sqrt(noise / answers), needed: 1.96 ** 2 * noise / (strong - weak) ** 2 };
}
/** The score on which an answer tells most about a small difference in skill. */
export const bestScore = ways => (1 + Math.sqrt(1 + 8 / ways)) / 4;
export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
export const deviation = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
