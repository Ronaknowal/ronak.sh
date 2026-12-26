import { DISTANCE } from './ssl-theory-results.js';

/* The archipelago and the large island, computed in the page. Compared with public/learn-code/ssl-theory/*.py by check_claims.py. */

export const N = 12;
export const ISLAND = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2];
export const POSITION = [[60, 56], [40, 76], [20, 56], [40, 36], [118, 54], [98, 34], [118, 14], [138, 34], [176, 56], [196, 76], [216, 56], [196, 36]];
export const FERRIES = [[0, 4], [4, 8], [8, 0]];
export const PASS = [[9, 10], [11, 8]];
export const ROADS = [0, 1, 2].flatMap(k => [0, 1, 2, 3].map(i => [4 * k + i, 4 * k + (i + 1) % 4]));
const all = f => Array.from({ length: N }, (_, i) => f(i));
export const QUESTIONS = {
  A: { name: 'island A?', yes: all(i => i < 4) },
  C: { name: 'island C?', yes: all(i => i > 7) },
  far: { name: 'far side of C?', yes: all(i => i === 10 || i === 11) },
  other: { name: 'every other place?', yes: all(i => i % 2 === 0) },
};

const multiply = (A, B) => A.map(row => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));

/** T[i][j]: share of the partners of place i that show place j. */
export function pairTable({ road = 0.2, ferry = 0.02, pass = road } = {}) {
  const S = all(() => Array(N).fill(0));
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  for (const e of ROADS) S[e[0]][e[1]] = S[e[1]][e[0]] = PASS.some(p => same(p, e)) ? pass : road;
  for (const [a, b] of FERRIES) S[a][b] = S[b][a] = ferry;
  S.forEach((row, i) => { row[i] = 1 - row.reduce((s, v) => s + v, 0); });
  return multiply(S, S);
}

/** Rates in falling order with their questions (mean square 1), by Jacobi turns. */
export function slowQuestions(T) {
  const A = T.map(r => [...r]), n = A.length, V = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      off += A[p][q] ** 2;
      if (Math.abs(A[p][q]) < 1e-17) continue;
      const theta = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
    }
    if (off < 1e-28) break;
  }
  const order = [...A.keys()].sort((i, j) => A[j][j] - A[i][i]);
  return { rates: order.map(i => A[i][i]), questions: order.map(i => V.map(row => row[i] * Math.sqrt(n))) };
}

export const disagreement = (T, yes) => T.reduce((s, row, i) => s + row.reduce((u, v, j) => u + (yes[i] !== yes[j] ? v : 0), 0), 0) / N;

/** What k slow questions promise and leave. `tie`: the k-th and the next rate are equal, so which one is kept is open. */
export function judge(T, yes, k) {
  const { rates, questions } = slowQuestions(T), y = yes.map(v => (v ? 1 : -1)), a = disagreement(T, yes);
  const next = k < N ? rates[k] : -Infinity, tie = k < N && Math.abs(rates[k - 1] - next) < 1e-7;
  const promise = k === N ? 0 : 1 - next < 1e-9 ? null : 2 * a / (1 - next);
  const fit = Array(N).fill(0);
  for (let i = 0; i < k; i++) { const c = questions[i].reduce((s, v, j) => s + v * y[j], 0) / N; questions[i].forEach((v, j) => { fit[j] += c * v; }); }
  const found = y.reduce((s, v, j) => s + (v - fit[j]) ** 2, 0) / N, sure = fit.map(v => Math.abs(v) > 1e-7);
  const mean = y.reduce((s, v) => s + v, 0) / N;
  return { a, rates, next, tie, promise, found, average: 1 - mean ** 2, wrong: y.map((v, j) => !sure[j] || (fit[j] > 0) !== (v > 0)), noIdea: sure.every(v => !v) };
}

/** Shared information of the codes of two partners, in bits. */
export function sharedBits(T, code) {
  const kinds = [...new Set(code)], P = kinds.map(a => kinds.map(b => { let s = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (code[i] === a && code[j] === b) s += T[i][j] / N; return s; }));
  const m = P.map(r => r.reduce((s, v) => s + v, 0));
  return P.reduce((s, r, i) => s + r.reduce((u, v, j) => u + (v > 0 ? v * Math.log2(v / (m[i] * m[j])) : 0), 0), 0);
}

/** Best answer to "island k?" with one cut through a number line. `number[i]` is the number of place i. */
export function bestCut(number, island) {
  const line = all(p => ISLAND[number.indexOf(p)] === island);
  let best = 0, at = 0;
  for (let cut = 0; cut <= N; cut++) {
    const right = line.filter((yes, p) => yes === (p < cut)).length;
    for (const v of [right, N - right]) if (v > best) { best = v; at = cut; }
  }
  return { right: best, cut: at };
}

export function generator(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function numbering(kind, seed) {
  const r = generator(seed), shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  if (kind === 'order') return all(i => i);
  if (kind === 'inside') return [0, 4, 8].flatMap(s => shuffle([s, s + 1, s + 2, s + 3]));
  return shuffle(all(i => i));
}

/* ---------------------------------------------------------------- the bell test */

export const WAVES = Array.from({ length: 17 }, (_, i) => -5 + i * 0.625);
const bell = t => Math.exp(-t * t / 2);
/** The test for one side: `seen` are the outputs as they look from there. */
export function bellTest(seen) {
  let total = 0;
  WAVES.forEach((t, i) => {
    let c = 0, s = 0;
    for (const u of seen) { c += Math.cos(t * u); s += Math.sin(t * u); }
    total += ((c / seen.length - bell(t)) ** 2 + (s / seen.length) ** 2) * bell(t) * 0.625 * (i % 16 ? 1 : 0.5);
  });
  return total;
}

/** Bell-shaped value with the share p below it, by halving an interval. */
export function bellValue(p) {
  const q = Math.min(1 - 1e-12, Math.max(1e-12, p));
  let lo = -8, hi = 8;
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (share(mid) < q) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
function share(x) { // area of the bell below x: a series near the middle, a continued fraction in the tails
  const z = Math.abs(x);
  let upper;
  if (z < 3) { let term = z, sum = z; for (let k = 1; k < 80; k++) { term *= z * z / (2 * k + 1); sum += term; } upper = 0.5 - sum * bell(z) / Math.sqrt(2 * Math.PI); }
  else { let f = 0; for (let k = 40; k > 0; k--) f = k / (z + f); upper = bell(z) / Math.sqrt(2 * Math.PI) / (z + f); }
  return x > 0 ? 1 - upper : upper;
}
/** Evenly spread pairs of independent bell-shaped numbers. */
const PAIRS = Array.from({ length: 1200 }, (_, i) => [bellValue((i + 0.5) / 1200), bellValue((0.5 + (i + 1) * 0.6180339887498949) % 1)]);
export const foldOf = ([north, height]) => [bellValue(2 * share(Math.abs(north)) - 1), Math.sign(north) * Math.abs(height)];
export const CLOUDS = {
  truth: { name: 'round bell', points: PAIRS },
  square: { name: 'bent line', points: PAIRS.map(([a]) => [a, (a * a - 1) / Math.SQRT2]) },
  islands: { name: 'three clumps', points: PAIRS.map(([a, b], i) => { const w = 2 * Math.PI * (i % 3) / 3 + Math.PI / 2; return [Math.SQRT2 * Math.cos(w) + 0.06 * a, Math.SQRT2 * Math.sin(w) + 0.06 * b]; }) },
  fold: { name: 'the fold of section 7', points: PAIRS.map(foldOf) },
};
/** Which points are drawn: 300 of the 1,200, picked at random. */
export const FEW = (() => { const r = generator(7), a = [...PAIRS.keys()]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 300); })();
export const fromSide = (points, degrees) => { const w = degrees * Math.PI / 180, c = Math.cos(w), s = Math.sin(w); return points.map(([x, y]) => c * x + s * y); };

/* ---------------------------------------------------------------- two rates */

export const sizeOfHeight = r => 2 / Math.PI * (Math.sqrt(1 - r * r) + r * Math.asin(r));
export function agreements(r1, r2) {
  const distance = DISTANCE[Math.round(r1 * 100) - 50], side = 2 / Math.PI * Math.asin(r1);
  return { truth: r1 + r2, square: r1 + r1 * r1, fold: distance + side * sizeOfHeight(r2) };
}
