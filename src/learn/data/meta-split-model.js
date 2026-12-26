/* The labs of the lesson Meta-Train / Meta-Test Split. Drawings come from meta-split-signs.js, results from meta-split-results.js. */
import signs from './meta-split-signs.js';

export const SIDE = 20;
let bytes;
/** One saved drawing as 400 ink values, 0 to 15. `sign` and `writer` are the numbers of the world. */
function drawing(sign, writer) {
  if (!bytes) { const text = atob(signs.ink); bytes = Uint8Array.from(text, c => c.charCodeAt(0)); }
  const place = signs.pairs.indexOf(`${sign}-${writer}`);
  if (place < 0) throw new Error(`drawing ${sign}-${writer} was not saved`);
  const from = place * 200;
  return Array.from({ length: 400 }, (_, i) => (i % 2 ? bytes[from + (i >> 1)] & 15 : bytes[from + (i >> 1)] >> 4));
}
const known = new Map();
/** The same drawing as a small bitmap address for an <image>. */
export function bitmap(sign, writer) {
  const name = `${sign}-${writer}`;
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

export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

/* ---------------------------------------------------------------- lab "Two writers or twenty": two numbers per drawing */

export const uniform = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const normal = random => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
/** Habits are strong along one slanted direction and weak across it; the wobble of single drawings is the same in both numbers. */
export const HABIT = { along: 2.2, across: 0.7, angle: Math.PI / 5, wobble: 0.45, signs: 2.6, most: 20 };
const habit = random => { const a = HABIT.along * normal(random), b = HABIT.across * normal(random), c = Math.cos(HABIT.angle), s = Math.sin(HABIT.angle); return [a * c - b * s, a * s + b * c]; };

/** The two examined writers never change with `count`; the past holds them, or two others, beside the same companions. */
export function dealWriters(seed) {
  const random = uniform(seed), examined = [habit(random), habit(random)], others = [habit(random), habit(random)];
  return { examined, others, companions: Array.from({ length: HABIT.most - 2 }, () => habit(random)) };
}
export const pastWriters = (deal, count, shared) => [...(shared ? deal.examined : deal.others), ...deal.companions.slice(0, count - 2)];

/** W, the spread of drawings around their own sign's mean, as from very many past signs: habits plus wobble. */
export function spreadOf(writers) {
  const p = writers.length, m = [0, 1].map(j => mean(writers.map(h => h[j]))), W = [[0, 0], [0, 0]];
  writers.forEach(h => [0, 1].forEach(i => [0, 1].forEach(j => { W[i][j] += (h[i] - m[i]) * (h[j] - m[j]) / (p - 1); })));
  W[0][0] += HABIT.wobble ** 2; W[1][1] += HABIT.wobble ** 2;
  return W;
}
export const inverse = ([[a, b], [c, d]]) => { const t = a * d - b * c; return [[d / t, -b / t], [-c / t, a / t]]; };
const plainRuler = [[1, 0], [0, 1]];

/** Share of right answers on `cards` cards of five signs: one examined writer draws the examples, the other the queries. */
export function shareRight(deal, ruler, cards = 400, seed = 5) {
  const random = uniform(seed), G = ruler ?? plainRuler, wobble = () => HABIT.wobble * normal(random);
  let right = 0;
  for (let c = 0; c < cards; c += 1) {
    const by = c % 2, centres = Array.from({ length: 5 }, () => [HABIT.signs * normal(random), HABIT.signs * normal(random)]);
    const examples = centres.map(s => s.map((v, j) => v + deal.examined[by][j] + wobble())), query = centres[0].map((v, j) => v + deal.examined[1 - by][j] + wobble());
    const d = examples.map(e => { const x = query[0] - e[0], y = query[1] - e[1]; return x * x * G[0][0] + 2 * x * y * G[0][1] + y * y * G[1][1]; });
    if (d.slice(1).every(v => v > d[0])) right += 1;
  }
  return right / cards;
}
const DEALS = 60, averages = new Map();
/** The same three scores averaged over 60 deals of writers. */
export function averageRight(count) {
  if (!averages.has(count)) {
    const rows = Array.from({ length: DEALS }, (_, i) => { const deal = dealWriters(1000 + i); return [null, true, false].map(shared => shareRight(deal, shared === null ? null : inverse(spreadOf(pastWriters(deal, count, shared))), 120, 77 + i)); });
    averages.set(count, [0, 1, 2].map(k => mean(rows.map(r => r[k]))));
  }
  return averages.get(count);
}
/** Outline of the usual difference: all steps that the ruler counts as length 1. */
export function outline(W, points = 48) {
  const a = Math.sqrt(W[0][0]), b = W[0][1] / a, c = Math.sqrt(Math.max(W[1][1] - b * b, 0));
  return Array.from({ length: points }, (_, i) => { const t = 2 * Math.PI * i / points; return [a * Math.cos(t), b * Math.cos(t) + c * Math.sin(t)]; });
}

/* ---------------------------------------------------------------- lab "Split the archive" */

export const ARCHIVE = { scripts: 12, writers: 12, signs: 20 };
/** Counts of drawings in each part. `sizes` = [choosing, exam] in groups of scripts and writers; the rest is the past. */
export function countParts(newScript, newWriter, [chooseScripts, examScripts], [chooseWriters, examWriters]) {
  const total = ARCHIVE.scripts * ARCHIVE.writers * ARCHIVE.signs, s = [ARCHIVE.scripts - chooseScripts - examScripts, chooseScripts, examScripts], w = [ARCHIVE.writers - chooseWriters - examWriters, chooseWriters, examWriters];
  const parts = [0, 1, 2].map(i => ARCHIVE.signs * (newScript ? s[i] : ARCHIVE.scripts) * (newWriter ? w[i] : ARCHIVE.writers));
  if (!newScript && !newWriter) return { parts: [total, 0, 0], unused: 0 };
  return { parts, unused: total - parts[0] - parts[1] - parts[2] };
}
