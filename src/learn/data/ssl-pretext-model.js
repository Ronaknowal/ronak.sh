/* What the labs of the lesson on pretext tasks compute in the browser. */
import { ANSWERS, LAYERS, PUZZLE } from './ssl-pretext-data.js';

const N = 32;
const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const layers = LAYERS.map(l => ({ things: bytes(l.things), blank: bytes(l.blank), date: l.date }));
const ORANGE = [1, 0.55, 0.1];

/** Where does pixel (r, c) of a picture turned by k quarters against the clock come from? */
const from = (r, c, k) => (k === 0 ? [r, c] : k === 1 ? [c, N - 1 - r] : k === 2 ? [N - 1 - r, N - 1 - c] : [N - 1 - c, r]);

/** Colours 0..1, row by row. Each cue is null (not there) or its number of quarter turns. */
export function compose(which, { thing, light, date }) {
  const l = layers[which], base = thing === null ? l.blank : l.things, out = new Float64Array(3 * N * N);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const [a, b] = from(r, c, thing ?? 0), shine = light === null ? 0 : 0.2 - 0.4 * from(r, c, light)[0] / (N - 1);
    const [u, v] = date === null ? [0, 0] : from(r, c, date), on = date !== null && u >= 25 && u < 30 && v >= 19 && v < 30 && l.date[(u - 25) * 11 + v - 19] === '1';
    for (let q = 0; q < 3; q++) out[3 * (r * N + c) + q] = on ? ORANGE[q] : Math.min(1, Math.max(0, base[q * N * N + a * N + b] / 255 * 2 - 0.5 + shine));
  }
  return out;
}

/** The same as an address that an image element can show (a plain bitmap). */
export function picture(colours) {
  const file = new Uint8Array(54 + 3 * N * N), view = new DataView(file.buffer);
  file[0] = 66; file[1] = 77; view.setUint32(2, file.length, true); view.setUint32(10, 54, true); view.setUint32(14, 40, true);
  view.setInt32(18, N, true); view.setInt32(22, -N, true); view.setUint16(26, 1, true); view.setUint16(28, 24, true);
  for (let i = 0; i < N * N; i++) for (let q = 0; q < 3; q++) file[54 + 3 * i + q] = Math.round(255 * colours[3 * i + 2 - q]);
  return `data:image/bmp;base64,${btoa(String.fromCharCode(...file))}`;
}

/** Stored answers of the two trained networks: four shares in percent. */
export function answer(network, which, { thing, light, date }) {
  const code = v => (v === null ? 0 : v + 1), at = 4 * (25 * code(thing) + 5 * code(light) + code(date));
  return ANSWERS[network][which].slice(at, at + 4);
}
export const top = shares => shares.indexOf(Math.max(...shares));

/** Puzzles: the 24 orders in the order of Python's permutations, and the order that the seam rule chooses. */
export const ORDERS = [];
for (const a of [0, 1, 2, 3]) for (const b of [0, 1, 2, 3]) for (const c of [0, 1, 2, 3]) for (const d of [0, 1, 2, 3]) if (new Set([a, b, c, d]).size === 4) ORDERS.push([a, b, c, d]);
export const seamOrder = (print, light, even, gap) => ORDERS[PUZZLE[`${light ? 1 : 0}${even ? 1 : 0}${gap}`][print]];

/** Two paints that make the same grey. */
export const AMBER = [0.75, 0.53, 0.22], BLUE = [0.25, 0.47, 0.78];
export function paints(share) {
  const mean = AMBER.map((v, i) => share * v + (1 - share) * BLUE[i]), gap = AMBER.reduce((t, v, i) => t + (v - BLUE[i]) ** 2, 0);
  const cost = q => (q > 0 ? -q * Math.log(q) : 0);
  return { mean, error: share * (1 - share) * gap, loss: cost(share) + cost(1 - share) };
}
export const css = colour => `rgb(${colour.map(v => Math.round(255 * v)).join(' ')})`;
