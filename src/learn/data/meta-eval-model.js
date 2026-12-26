/* The kiosk world and its learned habit for the labs and drawings of
   Meta-Learning Evaluation, Task Shift & Adaptation Baselines. Same formulas as kiosks.py. */
import results from './meta-eval-results.js';

export const GRID = Array.from({ length: 41 }, (_, i) => i / 40);
export const DEGREES = 30;
const bump = (x, place, wide) => Math.exp(-0.5 * ((x - place) / wide) ** 2);
const sCurve = (x, middle) => 1 / (1 + Math.exp(-(x - middle) / 0.09));
const shapes = {
  busier: (k, x) => sCurve(x, k.middle),
  cold: (k, x) => Math.max(0, (0.4 - x) / 0.4),
  hot: (k, x) => Math.max(0, (x - 0.6) / 0.4),
};
/** What a changed kiosk uses above its park curve; the typical height over all temperatures is `size`. */
export function added(kiosk, kind, size) {
  if (!size || !shapes[kind]) return () => 0;
  const f = shapes[kind], typical = Math.sqrt(GRID.reduce((s, x) => s + f(kiosk, x) ** 2, 0) / GRID.length);
  return x => size * f(kiosk, x) / typical;
}
/** Boxes used at temperature x. */
export function boxes(kiosk, kind = 'parks', size = 0) {
  const more = added(kiosk, kind, size);
  return x => kiosk.base + kiosk.height * sCurve(x, kiosk.middle) + more(x);
}

const describe = (x, width) => [1, ...Array.from({ length: 12 }, (_, i) => bump(x, i / 11, width))];
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
/** Solves A z = b for a positive definite A (Cholesky). */
export function solver(A) {
  const n = A.length, L = A.map(row => row.map(() => 0));
  for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) {
    let s = A[i][j]; for (let k = 0; k < j; k += 1) s -= L[i][k] * L[j][k];
    L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
  }
  return b => {
    const z = [...b];
    for (let i = 0; i < n; i += 1) { for (let k = 0; k < i; k += 1) z[i] -= L[i][k] * z[k]; z[i] /= L[i][i]; }
    for (let i = n - 1; i >= 0; i -= 1) { for (let k = i + 1; k < n; k += 1) z[i] -= L[k][i] * z[k]; z[i] /= L[i][i]; }
    return z;
  };
}
const even = v => results.habit.m.map((_, i) => results.habit.m.map((__, j) => (i === j ? v : 0)));
const plus = (S, v) => S.map((row, i) => row.map((s, j) => (i === j ? s + v : s)));

/** Belief (m, S, s2) and noted days: everything that does not depend on the boxes noted. */
function prepare(days, width, m, S, s2) {
  const P = days.map(x => describe(x, width)), SP = P.map(p => S.map(row => dot(row, p)));
  const C = P.map((p, i) => P.map((_, j) => dot(p, SP[j]) + (i === j ? s2 : 0))), solve = solver(C), usual = P.map(p => dot(p, m));
  return { usual, solve, SP };
}
function adapt(days, notes, width, m, S, s2) {
  if (!days.length) return { curve: x => dot(describe(x, width), m), surprise: 0 };
  const { usual, solve, SP } = prepare(days, width, m, S, s2), r = notes.map((y, i) => y - usual[i]), a = solve(r);
  const w = m.map((v, i) => v + a.reduce((s, q, n) => s + q * SP[n][i], 0));
  return { curve: x => dot(describe(x, width), w), surprise: dot(r, a) };
}
const { habit } = results;
/** Curves of the methods for one kiosk; `days` and `notes` may hold 0 to 10 entries. */
export const averageCurve = x => dot(describe(x, 0.2), habit.m);
export const habitCurve = (days, notes, freedom) => adapt(days, notes, 0.2, habit.m, plus(habit.S, freedom), habit.s2).curve;
export const pullCurve = (days, notes, dial) => adapt(days, notes, 0.2, habit.m, even(dial), 2.25).curve;
export function ownCurve(days, notes, width, dial) {
  if (!days.length) return null;
  const middle = notes.reduce((s, v) => s + v, 0) / notes.length, zero = habit.m.map(() => 0);
  const { curve } = adapt(days, notes.map(v => v - middle), width, zero, even(dial), 2.25);
  return x => curve(x) + middle;
}
export const typicalMiss = (f, g) => Math.sqrt(GRID.reduce((s, x) => s + (f(x) - g(x)) ** 2, 0) / GRID.length);

const many = results.many.map(([base, height, middle, ...chance]) => ({ base, height, middle, chance }));
/** Six noted days, the same for everybody. Limit: 95% of 400 park kiosks stay below it. Then the share of the same kiosks above it when they stand at the hill. */
export function alarm(days, size = 3) {
  const { usual, solve } = prepare(days, 0.2, habit.m, habit.S, habit.s2);
  const surprise = (k, kind) => { const f = boxes(k, kind, size), r = days.map((x, i) => f(x) + k.chance[i] - usual[i]); return dot(r, solve(r)); };
  const park = many.map(k => surprise(k, 'parks')).sort((a, b) => a - b), limit = park[379];
  const hill = many.map(k => surprise(k, 'cold'));
  return { limit, hill, one: surprise(results.kiosk, 'cold'), share: hill.filter(v => v > limit).length / hill.length };
}
