/* Calculations for the labs of the lesson Meta-Learned Loss Functions & Regularizers. The Python programs do the same; check_claims.py compares them. */
import data from './learned-loss-results.js';

export const AVERAGE = 1.4, KNOTS = [-12, -8, -5, -3, -1.5, -0.5, 0.5, 1.5, 3, 5, 8, 12, 18];
export const freePull = (u, p) => { if (u <= KNOTS[0]) return p[0]; if (u >= KNOTS[12]) return p[12]; let i = 0; while (u > KNOTS[i + 1]) i += 1; return p[i] + (p[i + 1] - p[i]) * (u - KNOTS[i]) / (KNOTS[i + 1] - KNOTS[i]); };
/** Pulls of one trip as functions of its surprise u; d = dials without the pull to the average. */
export const PULLS = {
  squared: () => u => u,
  judged: () => u => (u > 0 ? 3 : -1),
  'squared + extra': d => u => u + d[0],
  'rounded corner': d => u => Math.max(-1, Math.min(3, 1 + 4 * u / Math.exp(d[0]))),
  'extra + two caps': d => u => Math.max(-Math.exp(d[1]), Math.min(Math.exp(d[2]), u)) + d[0],
  'free loss': d => u => freePull(u, d),
};
const mean = v => v.reduce((a, b) => a + b, 0) / v.length;

/** Where all pulls balance, by halving. */
export function rest(pull, trips, back) {
  let low = Math.min(AVERAGE, ...trips) - 25, high = Math.max(AVERAGE, ...trips) + 25;
  for (let i = 0; i < 40; i += 1) { const m = (low + high) / 2; if (mean(trips.map(y => pull(y - m))) > back * (m - AVERAGE)) low = m; else high = m; }
  return (low + high) / 2;
}
/** Error function complement, relative error below 1.2e-7. */
const erfc = x => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; };
const Phi = z => erfc(-z / Math.SQRT2) / 2, bell = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
/** Exact expected cost of an advice for a commuter [usual, spread, chance]. */
export function cost(advice, [usual, s, q], hold = 8) {
  const g = advice - usual, z = g / s, beyond = 1 - Phi(z) + Math.exp(Math.min(s * s / (2 * hold * hold) - g / hold, 50)) * Phi(z - s / hold);
  const over = s * (bell(z) - z * (1 - Phi(z))) + q * hold * beyond;
  return 3 * over + g - q * hold + over;
}
/** Average over the page's 600 commuters. */
export const average = (pull, back) => mean(data.lab.trips.map((y, i) => cost(rest(pull, y, back), data.lab.who[i])));
/** The advice with the least cost if the commuter's true numbers were known. */
export function known(who) { let best = [Infinity, 0]; for (let a = who[0] - 5; a < who[0] + 30; a += 0.02) { const c = cost(a, who); if (c < best[0]) best = [c, a]; } return best[1]; }

/** One training step with pulls p·u above the advice and q·u below, and its slopes. */
export function oneStep(p, q, later, start = 20, trips = [18, 26], step = 0.5) {
  const up = mean(trips.map(y => Math.max(y - start, 0))), down = mean(trips.map(y => Math.max(start - y, 0)));
  const advice = start + step * (p * up - q * down), late = later > advice, k = late ? -3 : 1;
  return { advice, cost: late ? 3 * (later - advice) : advice - later, slopeAdvice: k, slopeP: k * step * up, slopeQ: -k * step * down, up, down };
}

/** Ridge towards a centre: seven weights from eight trips. */
export function ridge(X, y, strength, centre) {
  const n = 7, A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (j === n
    ? X.reduce((a, x, k) => a + x[i] * y[k], 0) + strength[i] * centre[i] : X.reduce((a, x) => a + x[i] * x[j], 0) + (i === j ? strength[i] : 0))));
  for (let i = 0; i < n; i += 1) { let b = i; for (let r = i + 1; r < n; r += 1) if (Math.abs(A[r][i]) > Math.abs(A[b][i])) b = r; [A[i], A[b]] = [A[b], A[i]];
    for (let r = 0; r < n; r += 1) if (r !== i) { const f = A[r][i] / A[i][i]; for (let j = i; j <= n; j += 1) A[r][j] -= f * A[i][j]; } }
  return A.map((row, i) => row[n] / row[i]);
}
/** Typical miss on a random day, day noise left out. */
export function miss(w, truth) { const d = w.map((v, i) => v - truth[i]); let s = d[0] * d[0]; for (let i = 1; i < 7; i += 1) { s += d[0] * d[i]; for (let j = 1; j < 7; j += 1) s += (i === j ? 0.5 : 0.25) * d[i] * d[j]; } return Math.sqrt(s); }
