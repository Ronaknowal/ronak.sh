/* Closed rules behind the drawings and labs of Meta-Overfitting & When Meta-Learning Helps.
 * The same world as public/learn-code/meta-overfit/scales.py: a scale's error is zero + stretch * load,
 * the zero spreads by 40 g between scales, the stretch by 30 g, one photo reads with 30 g of noise.
 * check_labs.mjs prints what these functions give, and check_claims.py compares it with the Python programs. */

export const S = [1600, 900];          // variance between scales: zero, stretch
export const V = [300, 450];           // variance of a line fitted to one photo of each of three packets
const WEIGHT = [1, 2 / 3];             // mean squared gap over the loads -1, 0, 1

/** Typical miss in grams from the variances of (zero, stretch). */
export const size = ([zero, stretch]) => Math.sqrt(WEIGHT[0] * zero + WEIGHT[1] * stretch);
const both = f => [0, 1].map(f);

export const exact = {
  average: size(S), alone: size(V), pull: size(both(k => S[k] * V[k] / (S[k] + V[k]))), trust: both(k => S[k] / (S[k] + V[k])),
};
/** A plain model that reads the look perfectly, and the best use of look and examples together. */
export const perfectPlain = share => size(both(k => (1 - share) * S[k]));
export const bestPossible = share => size(both(k => { const left = (1 - share) * S[k]; return left * V[k] / (left + V[k]); }));

/* ---- imagined scales: a start that knows its past scales by heart, n reused photos of each packet */

/** The share of the way to the examples that training prefers: (T - V/n) / (T + (n-1)V/n), T = tau^2 S. */
export const imaginedShare = (tau, n = 4) => both(k => { const T = tau * tau * S[k]; return (T - V[k] / n) / (T + (n - 1) * V[k] / n); });
/** Typical miss on a new scale when the start is as good as the look allows: the average if the look
 *  tells nothing, the truth if it tells everything. */
export const imaginedMiss = (tau, tellsAll, n = 4) => {
  const a = imaginedShare(tau, n);
  return size(both(k => (tellsAll ? 0 : (1 - a[k]) ** 2 * S[k]) + a[k] ** 2 * V[k]));
};

/* ---- learners for the lab "exchange the examples": they answer with a line, the picture shows its zero */

function generator(seed) {              // mulberry32, then Box and Muller: the same numbers on every machine
  let a = seed >>> 0;
  const uniform = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}
const STORED = both(k => V[k] / 4);     // a stored line is fitted to four photos of each packet
const normal = generator(6);
const draw = variance => both(k => Math.sqrt(variance[k]) * normal());
const add = (a, b) => both(k => a[k] + b[k]);
/** 200 past scales: the true line and the line stored from their photos. The list of 10 is the first ten. */
export const pastScales = Array.from({ length: 200 }, () => { const line = draw(S); return { line, stored: add(line, draw(STORED)) }; });
const TESTS = Array.from({ length: 4000 }, () => ({ line: draw(S), noise: draw(V) }));

export const TRUTH = [35, 20];          // the new scale in the picture: 35 g too much, and 20 g more per half kilo
export const LOOKS_LIKE = [-28, 15];    // stored line of the past scale that looks most like it
export const learners = ['heart', 'list10', 'list200', 'plain', 'pull'];
export const learnerNames = { heart: 'by heart', list10: 'list 10', list200: 'list 200', plain: 'average', pull: 'pull' };

const listAnswer = (n, own) => {
  const gaps = pastScales.slice(0, n).map(p => both(k => (own[k] - p.stored[k]) ** 2 / (2 * V[k])).reduce((a, b) => a + b));
  const least = Math.min(...gaps), weights = gaps.map(g => Math.exp(least - g)), total = weights.reduce((a, b) => a + b);
  return both(k => weights.reduce((sum, w, i) => sum + w * pastScales[i].stored[k], 0) / total);
};
/** The answer (zero, stretch) when the examples' own line is `own`. `start` is used by the by-heart learner only. */
export function answer(kind, own, start = LOOKS_LIKE) {
  if (kind === 'heart') return both(k => start[k] - (own[k] - start[k]) / 3);
  if (kind === 'plain') return [0, 0];
  if (kind === 'pull') return both(k => exact.trust[k] * own[k]);
  return listAnswer(kind === 'list10' ? 10 : 200, own);
}
const miss = gaps => Math.sqrt(gaps.reduce((s, g) => s + WEIGHT[0] * g[0] ** 2 + WEIGHT[1] * g[1] ** 2, 0) / gaps.length);
const sub = (a, b) => both(k => a[k] - b[k]);
/** Typical miss on fresh photos of past scales and on new scales, and the reaction of zero and stretch. */
export function record(kind) {
  if (kind === 'heart') return { past: size(both(k => STORED[k] * 16 / 9 + V[k] / 9)), fresh: size(both(k => 16 / 9 * (S[k] + STORED[k]) + 16 / 9 * S[k] + V[k] / 9)), reaction: [-1 / 3, -1 / 3] };
  if (kind === 'plain') return { past: exact.average, fresh: exact.average, reaction: [0, 0] };
  if (kind === 'pull') return { past: exact.pull, fresh: exact.pull, reaction: exact.trust };
  const n = kind === 'list10' ? 10 : 200;
  const fresh = TESTS.map(t => sub(answer(kind, add(t.line, t.noise)), t.line));
  const past = TESTS.map((t, i) => sub(answer(kind, add(pastScales[i % n].line, t.noise)), pastScales[i % n].line));
  const up = [0, 0], down = [0, 0];     // exchange the examples of neighbouring scales
  TESTS.forEach((t, i) => { const other = TESTS[(i + 1) % TESTS.length], own = add(t.line, t.noise), theirs = add(other.line, other.noise), moved = sub(answer(kind, theirs), answer(kind, own));
    [0, 1].forEach(k => { up[k] += moved[k] * (theirs[k] - own[k]); down[k] += (theirs[k] - own[k]) ** 2; }); });
  return { past: miss(past), fresh: miss(fresh), reaction: both(k => up[k] / down[k]) };
}
