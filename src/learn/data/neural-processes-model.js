/* The van for the drawings and labs of Conditional Neural Processes (CNP) & Neural Processes.
 * Mirrors public/learn-code/neural-processes/van.py and networks.py. Temperatures are degrees minus 5 inside this file. */
import { networks } from './neural-processes-networks.js';

export const G = 41, NOISE = 0.2, LIMIT = 1;
export const HOURS = Array.from({ length: G }, (_, i) => i / 4);
const wave = (swing, length) => (i, j) => swing * swing * Math.exp(-0.5 * ((HOURS[i] - HOURS[j]) / length) ** 2) + (i === j ? NOISE * NOISE : 0);
const MOMENTS = Array.from({ length: 200 }, (_, i) => (i + 0.5) / 20);
export const WORLDS = {
  steady: { together: wave(1.5, 1.5), kinds: [HOURS.map(() => 0)] },
  fault: { together: wave(1, 1.5), kinds: MOMENTS.map(m => HOURS.map(t => (t < m ? -1 : 2))) },
};

/** A repeatable stream of random numbers. */
export function stream(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, normal: () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()) };
}
function cholesky(A) {
  const n = A.length, L = A.map(() => new Array(n).fill(0));
  for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) {
    let v = A[i][j];
    for (let k = 0; k < j; k += 1) v -= L[i][k] * L[j][k];
    L[i][j] = i === j ? Math.sqrt(Math.max(v, 1e-9)) : v / L[j][j];
  }
  return L;
}
const forward = (L, b) => { const z = []; for (let i = 0; i < L.length; i += 1) { let v = b[i]; for (let k = 0; k < i; k += 1) v -= L[i][k] * z[k]; z.push(v / L[i][i]); } return z; };

/** Exact belief after readings [{ i: place, y }]: shares and average nights of every kind, and how places vary together. */
export function exact(readings, world) {
  const { together, kinds } = WORLDS[world], at = readings.map(r => r.i);
  const L = cholesky(at.map(i => at.map(j => together(i, j))));
  const pull = HOURS.map((_, g) => forward(L, at.map(i => together(i, g))));   // one short column per place
  const logs = [], means = kinds.map(mean => {
    const z = forward(L, readings.map(r => r.y - mean[r.i]));
    logs.push(-0.5 * z.reduce((s, v) => s + v * v, 0));
    return mean.map((m, g) => m + pull[g].reduce((s, v, k) => s + v * z[k], 0));
  });
  const top = Math.max(...logs), raw = logs.map(v => Math.exp(v - top)), total = raw.reduce((a, b) => a + b, 0);
  const share = raw.map(v => v / total);
  const covariance = HOURS.map((_, a) => HOURS.map((__, b) => together(a, b) - pull[a].reduce((s, v, k) => s + v * pull[b][k], 0)));
  return { share, means, covariance };
}
/** The best single bell for every place. */
export function oneBell({ share, means, covariance }) {
  const middle = HOURS.map((_, g) => share.reduce((s, w, j) => s + w * means[j][g], 0));
  return { middle, spread: HOURS.map((_, g) => Math.sqrt(Math.max(covariance[g][g], 0) + share.reduce((s, w, j) => s + w * (means[j][g] - middle[g]) ** 2, 0))) };
}
/** Complete nights, in which the places move together. */
export function wholeNights(belief, count, seed) {
  const random = stream(seed), L = cholesky(belief.covariance.map((row, i) => row.map((v, j) => v + (i === j ? 1e-6 : 0))));
  return Array.from({ length: count }, () => {
    let u = random.next(), j = 0;
    while (j < belief.share.length - 1 && u > belief.share[j]) { u -= belief.share[j]; j += 1; }
    const z = HOURS.map(() => random.normal());
    return belief.means[j].map((m, g) => { let v = m; for (let k = 0; k <= g; k += 1) v += L[g][k] * z[k]; return v; });
  });
}
/** Nights drawn place by place: every place from its own bell. */
export function placeByPlace({ middle, spread }, count, seed) {
  const random = stream(seed);
  return Array.from({ length: count }, () => middle.map((m, g) => m + spread[g] * random.normal()));
}
export const hoursAbove = night => night.filter(v => v > LIMIT).length / 4;

/* ---------------------------------------------------------------- trained networks */
const cache = {};
function weights(name) {
  if (cache[name]) return cache[name];
  const { scale, sizes, data } = networks[name], bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0)), whole = new Int16Array(bytes.buffer);
  let from = 0;
  const parts = {};
  sizes.forEach(([part, rows, cols], n) => {
    const w = Float64Array.from(whole.subarray(from, from + rows * cols), v => v * scale[n][0]); from += rows * cols;
    const b = Float64Array.from(whole.subarray(from, from + cols), v => v * scale[n][1]); from += cols;
    (parts[part] ??= []).push({ w, b, rows, cols });
  });
  return (cache[name] = parts);
}
function run(layers, x) {
  layers.forEach(({ w, b, rows, cols }, n) => {
    const out = Array.from(b);
    for (let i = 0; i < rows; i += 1) if (x[i] !== 0) for (let j = 0; j < cols; j += 1) out[j] += x[i] * w[i * cols + j];
    x = n < layers.length - 1 ? out.map(v => Math.max(0, v)) : out;
  });
  return x;
}
const place = i => (HOURS[i] - 5) / 5, HEADS = 4;
/** name: 'cnp-steady', 'attentive-fault' ... Returns middle and spread for every place. */
export function network(name, readings) {
  const W = weights(name), r_j = readings.map(r => run(W.encoder, [place(r.i), r.y])), d = r_j[0].length, size = d / HEADS;
  const average = r_j[0].map((_, c) => r_j.reduce((s, r) => s + r[c], 0) / r_j.length);
  const keys = W.key && readings.map(r => run(W.key, [place(r.i)]));
  const bells = HOURS.map((_, g) => {
    let r = average;
    if (keys) {
      const q = run(W.key, [place(g)]), mixed = new Array(d).fill(0);
      for (let h = 0; h < HEADS; h += 1) {
        const logs = keys.map(k => { let s = 0; for (let c = h * size; c < (h + 1) * size; c += 1) s += k[c] * q[c]; return s / Math.sqrt(size); });
        const top = Math.max(...logs), e = logs.map(v => Math.exp(v - top)), total = e.reduce((a, b) => a + b, 0);
        r_j.forEach((v, j) => { for (let c = h * size; c < (h + 1) * size; c += 1) mixed[c] += e[j] / total * v[c]; });
      }
      r = run(W.out, mixed);
    }
    const [m, s] = run(W.decoder, [...r, place(g)]);
    return [m, 0.05 + 0.95 * Math.log1p(Math.exp(s))];
  });
  return { middle: bells.map(b => b[0]), spread: bells.map(b => b[1]) };
}
