/* The labs of the lesson Few-Shot Learning & N-Way K-Shot Setup. Drawings come from few-shot-signs.js, results from few-shot-results.js. */
import signs from './few-shot-signs.js';

export const SIDE = 20, SIGNS = signs.signs, WRITERS = signs.writers;
let bytes;
/** One drawing as 400 ink values, 0 to 15. */
export function drawing(sign, writer) {
  if (!bytes) { const text = atob(signs.ink); bytes = Uint8Array.from(text, c => c.charCodeAt(0)); }
  const from = (sign * WRITERS + writer) * 200;
  return Array.from({ length: 400 }, (_, i) => (i % 2 ? bytes[from + (i >> 1)] & 15 : bytes[from + (i >> 1)] >> 4));
}
const known = new Map();
/** The same drawing as a small bitmap address for an <image>. */
export function bitmap(sign, writer) {
  const name = sign * WRITERS + writer;
  if (known.has(name)) return known.get(name);
  const file = new Uint8Array(118 + 20 * 12), view = new DataView(file.buffer), ink = drawing(sign, writer);
  file[0] = 66; file[1] = 77; view.setUint32(2, file.length, true); view.setUint32(10, 118, true); view.setUint32(14, 40, true);
  view.setInt32(18, SIDE, true); view.setInt32(22, SIDE, true); view.setUint16(26, 1, true); view.setUint16(28, 4, true); view.setUint32(46, 16, true);
  for (let i = 0; i < 16; i += 1) { const v = i / 15; file.set([Math.round(22 + v * 206), Math.round(25 + v * 212), Math.round(26 + v * 215), 0], 54 + 4 * i); }
  for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 2) file[118 + (SIDE - 1 - y) * 12 + x / 2] = ink[y * SIDE + x] * 16 + ink[y * SIDE + x + 1];
  const address = `data:image/bmp;base64,${btoa(String.fromCharCode(...file))}`;
  known.set(name, address);
  return address;
}

const inks = new Map();
const inkOf = (sign, writer) => { const name = sign * WRITERS + writer; if (!inks.has(name)) inks.set(name, drawing(sign, writer)); return inks.get(name); };
export function squaredDistance([s, w], [t, v]) { const a = inkOf(s, w), b = inkOf(t, v); let sum = 0; for (let i = 0; i < 400; i += 1) sum += (a[i] - b[i]) ** 2; return sum; }

export const uniform = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function pick(n, count, random) { const all = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < count; i += 1) { const j = i + Math.floor(random() * (n - i)); [all[i], all[j]] = [all[j], all[i]]; } return all.slice(0, count); }

/** A card of 5 signs with 1 example each. `keep` holds signs, or signs and examples, of an earlier card. */
export function dealCard(random, queries, keep = {}) {
  const chosen = keep.signs ?? pick(SIGNS, 5, random);
  const examples = keep.examples ?? chosen.map(() => Math.floor(random() * WRITERS));
  const asked = chosen.map((_, n) => pick(WRITERS - 1, queries, random).map(w => (w >= examples[n] ? w + 1 : w)));
  return { signs: chosen, examples, asked };
}
/** Raw pixels, nearest example. For each query the label that it is given; a tie never counts as right. */
export function answers({ signs: chosen, examples, asked }) {
  return asked.map((writers, n) => writers.map(w => {
    const d = chosen.map((s, m) => squaredDistance([chosen[n], w], [s, examples[m]]));
    let best = n === 0 ? 1 : 0;
    d.forEach((v, m) => { if (m !== n && v < d[best]) best = m; });
    return d[n] < d[best] ? n : best;
  }));
}
export const accuracy = given => { let right = 0, all = 0; given.forEach((row, n) => row.forEach(m => { all += 1; right += m === n ? 1 : 0; })); return right / all; };
export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
export const spreadOf = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };

/** Variance of one card's score, by cause, and the 95% half-width of the mean of `cards` cards. */
export function plan([vClass, vSupport, vQuery], cards, queries) {
  const parts = [vClass, vSupport, vQuery / queries], total = parts[0] + parts[1] + parts[2];
  return { parts, spread: Math.sqrt(total), half: 1.96 * Math.sqrt(total / cards) };
}

/** Interval of one box after `cards` cards: the saved 600-card mean keeps its place in units of the standard error. */
export function boxInterval([exact, mean600, spread], cards) {
  const z = (mean600 - exact) / (spread / Math.sqrt(600)), error = spread / Math.sqrt(cards);
  return { middle: exact + z * error, half: 1.96 * error };
}
