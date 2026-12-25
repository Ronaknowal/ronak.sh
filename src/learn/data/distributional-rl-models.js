/* The potter's kiln in the browser. The same rules as kiln.py, backup_and_project.py and tail_choice.py
 * in public/learn-code/distributional-rl. A law is { x: atoms in rising order, p: their chances }. */

export const CRACK = 0.4, GAMMA = 0.9, PRICE = 3;

export function law(pairs) {
  const sorted = pairs.filter(([, p]) => p > 0).sort((a, b) => a[0] - b[0]), x = [], p = [];
  for (const [value, chance] of sorted) {
    if (x.length && Math.abs(value - x[x.length - 1]) < 1e-9) p[p.length - 1] += chance;
    else { x.push(value); p.push(chance); }
  }
  return { x, p };
}
export const sale = (glaze, price = PRICE) => (glaze === 'bold' ? law([[0, 0.5], [10, 0.5]]) : law([[price, 1]]));

/** Return from raw when glaze(cracks) names the glaze. */
export function kilnLaw(glaze, price = PRICE, most = 40) {
  const pairs = [];
  let fuel = 0;
  for (let k = 0; k <= most; k += 1) {
    fuel -= GAMMA ** k;
    const { x, p } = sale(glaze(k), price);
    x.forEach((value, i) => pairs.push([fuel + GAMMA ** (k + 1) * value, (1 - CRACK) * CRACK ** k * p[i]]));
  }
  return law(pairs);
}
export const mean = z => z.x.reduce((sum, v, i) => sum + v * z.p[i], 0);
/** Chance of a value below v. */
export const below = (z, v) => z.x.reduce((sum, value, i) => sum + (value < v ? z.p[i] : 0), 0);
export const atOrBelow = (z, v) => z.x.reduce((sum, value, i) => sum + (value <= v + 1e-9 ? z.p[i] : 0), 0);

export function w1(a, b) {
  const marks = [...new Set([...a.x, ...b.x])].sort((u, v) => u - v);
  let area = 0;
  for (let i = 0; i + 1 < marks.length; i += 1) area += Math.abs(atOrBelow(a, marks[i]) - atOrBelow(b, marks[i])) * (marks[i + 1] - marks[i]);
  return area;
}
/** Average of the worst share c. */
export function worstShare(z, c) {
  let left = c, sum = 0;
  for (let i = 0; i < z.x.length && left > 1e-12; i += 1) { const part = Math.min(left, z.p[i]); sum += part * z.x[i]; left -= part; }
  return sum / c;
}

/** One distributional backup at raw. */
export const backup = (fired, raw) => law([
  ...fired.x.map((v, i) => [-1 + GAMMA * v, (1 - CRACK) * fired.p[i]]),
  ...raw.x.map((v, i) => [-1 + GAMMA * v, CRACK * raw.p[i]])]);

/** C51's projection onto m evenly spaced places from low to high. */
export function projectC51(z, low, high, m) {
  const gap = (high - low) / (m - 1), p = Array(m).fill(0);
  z.x.forEach((v, i) => {
    const place = (Math.min(Math.max(v, low), high) - low) / gap, j = Math.min(Math.floor(place + 1e-9), m - 2);
    p[j] += z.p[i] * (j + 1 - place); p[j + 1] += z.p[i] * (place - j);
  });
  return { x: p.map((_, j) => low + j * gap), p };
}
export function settledC51(low, high, m) {
  const fired = projectC51(sale('bold'), low, high, m);
  let raw = projectC51(law([[0, 1]]), low, high, m);
  for (let i = 0; i < 40; i += 1) raw = projectC51(backup(fired, raw), low, high, m);
  return { fired, raw };
}

/** The best glaze after 0, 1, ... 5 or more cracks for the worst share c; 'either' where both are equally good. */
export function bestPlan(c, price, longest = 6) {
  const score = bits => worstShare(kilnLaw(k => ((bits >> Math.min(k, longest - 1)) & 1 ? 'bold' : 'plain'), price), c);
  const all = Array.from({ length: 2 ** longest }, (_, bits) => score(bits)), top = Math.max(...all);
  const good = all.map((v, bits) => [v, bits]).filter(([v]) => v > top - 1e-9).map(([, bits]) => bits);
  return { value: top, glazes: Array.from({ length: longest }, (_, k) => { const set = new Set(good.map(bits => (bits >> k) & 1)); return set.size === 2 ? 'either' : set.has(1) ? 'bold' : 'plain'; }) };
}
export function freshAnswer(c, price) {
  const bold = worstShare(sale('bold'), c), gap = bold - price;
  return { bold, glaze: Math.abs(gap) < 1e-9 ? 'either' : gap > 0 ? 'bold' : 'plain' };
}

/** A small repeatable random number generator (mulberry32). */
export function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function draw(z, u) {
  let sum = 0;
  for (let i = 0; i < z.x.length; i += 1) { sum += z.p[i]; if (u < sum) return z.x[i]; }
  return z.x[z.x.length - 1];
}
