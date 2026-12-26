// The henhouse for the labs: same formulas as public/learn-code/learned-data/henhouse.py, own random numbers.
import results from './learned-data-results.js';

const { xx, best, floor } = results.world;
const F = 8, RIDGE = 0.003, NOISE = 0.12, BASKET = 0.5;
const GAIN = Array.from({ length: F }, (_, j) => 1 - 0.45 * ((j - 3.5) / 3.5) ** 2);
export const PULL = i => (i < F ? 1 : 1e-6);

/** Small seeded generator (mulberry32) with a normal draw. */
export function random(seed) {
  let a = seed >>> 0;
  const uniform = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { uniform, normal: () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()) };
}

/** Readings without noise for a hen of `weight` kilos whose feet stand at the two places. */
export const readings = (weight, feet, share) => GAIN.map((g, j) => weight * g * feet.reduce((sum, c, k) => sum + (k ? 1 - share : share) * Math.exp(-0.5 * ((j - c) / 0.6) ** 2), 0));

export function hens(rng, n) {
  const x = [], m = [];
  for (let i = 0; i < n; i += 1) {
    const weight = 2.2 + 0.4 * rng.normal(), place = 3.5 + 1.1 * rng.normal(), apart = 1.2 + rng.uniform(), share = 0.3 + 0.4 * rng.uniform();
    x.push([...readings(weight, [place - apart / 2, place + apart / 2], share).map(v => v + 0.06 * rng.normal()), 1]); m.push(weight);
  }
  return [x, m];
}

export function slips(rng, n, wrong) {
  const [x, m] = hens(rng, n), other = hens(rng, n)[1], y = [], bad = [];
  m.forEach((v, i) => { const u = rng.uniform(); bad.push(u < wrong); y.push((u < wrong && u >= wrong / 2 ? other[i] : v) + (u < wrong / 2 ? BASKET : 0) + NOISE * rng.normal()); });
  return { x, y, bad };
}
export function checked(rng, n) { const [x, m] = hens(rng, n); return { x, y: m.map(v => v + NOISE * rng.normal()) }; }

/** Solve a small linear system by elimination. */
export function solve(a, b) {
  const n = b.length, m = a.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c += 1) {
    let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = c + 1; r < n; r += 1) { const f = m[r][c] / m[c][c]; for (let k = c; k <= n; k += 1) m[r][k] -= f * m[c][k]; }
  }
  const out = Array(n).fill(0);
  for (let r = n - 1; r >= 0; r -= 1) out[r] = (m[r][n] - out.reduce((s, v, k) => (k > r ? s + v * m[r][k] : s), 0)) / m[r][r];
  return out;
}
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/** A and b of a weighted heap, divided by the sum of the weights. */
export function averages(x, y, w) {
  const n = x[0].length, a = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0); let total = 0;
  x.forEach((row, i) => { const v = w ? w[i] : 1; total += v; for (let j = 0; j < n; j += 1) { b[j] += v * row[j] * y[i]; for (let k = 0; k < n; k += 1) a[j][k] += v * row[j] * row[k]; } });
  return { a: a.map(r => r.map(v => v / total)), b: b.map(v => v / total) };
}
export const ridged = a => a.map((r, i) => r.map((v, k) => (i === k ? v + RIDGE * PULL(i) : v)));
export const fit = (x, y, w) => { const { a, b } = averages(x, y, w); return solve(ridged(a), b); };
export const together = (slip, w, judge, count) => { const mean = w.reduce((s, v) => s + v, 0) / w.length; return fit([...slip.x, ...judge.x], [...slip.y, ...judge.y], [...w.map(v => v / mean), ...judge.y.map(() => count)]); };

/** Typical miss on new hens, grams, exact for this world. */
export function miss(rule) { const d = rule.map((v, i) => v - best[i]); return 1000 * Math.sqrt(floor + d.reduce((s, v, i) => s + v * dot(xx[i], d), 0)); }
/** Typical miss on the given checked hens, grams, with the weighing noise taken off. */
export function says(rule, judge) { const e = judge.y.reduce((s, v, i) => s + (dot(judge.x[i], rule) - v) ** 2, 0) / judge.y.length; return 1000 * Math.sqrt(Math.max(e - NOISE ** 2, 0)); }

/** One weight per slip, learned through the solved fit; judge(step) gives the checked hens of that step. */
export function learned(slip, judge, steps, rate = 0.1) {
  const { x, y } = slip, n = y.length, a = Array(n).fill(0), m = Array(n).fill(0), v = Array(n).fill(0), out = [Array(n).fill(1)];
  const weights = () => { const e = a.map(Math.exp), s = e.reduce((p, q) => p + q, 0); return e.map(q => q * n / s); };
  for (let t = 1; t <= steps; t += 1) {
    const c = judge(t), w = weights(), av = averages(x, y, w), A = ridged(av.a), rule = solve(A, av.b);
    const gv = Array(F + 1).fill(0); c.x.forEach((row, i) => { const e = 2 * (dot(row, rule) - c.y[i]) / c.y.length; row.forEach((q, j) => { gv[j] += e * q; }); });
    const back = solve(A, gv), g = x.map((row, i) => dot(row, back) * (y[i] - dot(row, rule)) / n), mean = dot(w, g) / n;
    g.forEach((q, i) => { const s = w[i] * (q - mean); m[i] = 0.9 * m[i] + 0.1 * s; v[i] = 0.99 * v[i] + 0.01 * s * s; a[i] -= rate * (m[i] / (1 - 0.9 ** t)) / (Math.sqrt(v[i] / (1 - 0.99 ** t)) + 1e-8); });
    out.push(weights());
  }
  return out;
}

/* ---- the hand step: y = phi x, half the squared miss ---- */
export function oneStep(slip, judge, phi, step) {
  const g = slip.map(([x, y]) => (phi * x - y) * x), gv = (phi * judge[0] - judge[1]) * judge[0], h = g.map(v => v * gv), up = h.map(v => Math.max(v, 0)), sum = up.reduce((a, b) => a + b, 0);
  const w = up.map(v => (sum > 0 ? v / sum : 0)), loss = p => 0.5 * (p * judge[0] - judge[1]) ** 2, next = phi - step * dot(w, g), equal = phi - step * g.reduce((a, b) => a + b, 0) / g.length;
  return { g, gv, h, w, next, equal, before: loss(phi), after: loss(next), afterEqual: loss(equal) };
}

/* ---- copies: turn round, step aside, louder ---- */
const eye = f => Array.from({ length: F + 1 }, (_, i) => Array.from({ length: F + 1 }, (_, j) => (i === F || j === F ? Number(i === j) : f(i, j))));
const turned = eye((i, j) => Number(j === F - 1 - i)), aside = (s, d) => eye((i, j) => (i === j ? 1 - s : 0) + (j === i + d ? s : 0)), louder = s => eye((i, j) => (i === j ? 1 + 0.4 * s : 0));
const carry = (t, { a, b }) => { const ta = t.map(r => a[0].map((_, k) => r.reduce((s, v, i) => s + v * a[i][k], 0))); return { a: ta.map(r => t.map(q => dot(r, q))), b: t.map(r => dot(r, b)) }; };
/** Endless copies: turn, step, loud are copies for each slip; far and gain are strengths from 0 to 1. */
export function copies(av, { turn, step, far, loud, gain }) {
  const parts = [[1, av], [turn, carry(turned, av)], [step / 2, carry(aside(far, 1), av)], [step / 2, carry(aside(far, -1), av)], [loud, carry(louder(gain), av)]];
  const a = av.a.map((r, i) => r.map((_, k) => parts.reduce((s, [h, p]) => s + h * p.a[i][k], 0))), b = av.b.map((_, i) => parts.reduce((s, [h, p]) => s + h * p.b[i], 0));
  return solve(ridged(a), b);
}
