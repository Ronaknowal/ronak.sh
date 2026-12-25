/* Exact calculations of the TRPO lesson: the ski run with snow and ice.
 * The same rules as public/learn-code/trpo/snow_ice.py, promise_and_result.py, budget.py
 * and step_and_check.py. States: 0 snow, 1 ice. Actions: 0 with care, 1 fast. */

export const GAMMA = 0.9;
const REWARD = [[1, 3], [0, -2]], TO_ICE = [[0, 0.2], [0, 1]];

/** Value v, advantage table A and expected visits d of a policy given by two chances of riding fast. */
export function exact(onSnow, onIce = onSnow) {
  const pi = [[1 - onSnow, onSnow], [1 - onIce, onIce]];
  const ice = pi.map((row, s) => row[0] * TO_ICE[s][0] + row[1] * TO_ICE[s][1]);
  const r = pi.map((row, s) => row[0] * REWARD[s][0] + row[1] * REWARD[s][1]);
  const a = 1 - GAMMA * (1 - ice[0]), b = -GAMMA * ice[0], c = -GAMMA * (1 - ice[1]), e = 1 - GAMMA * ice[1], det = a * e - b * c;
  const v = [(e * r[0] - b * r[1]) / det, (a * r[1] - c * r[0]) / det];
  const d = [e / det, -b / det];
  const A = [0, 1].map(s => [0, 1].map(k => REWARD[s][k] + GAMMA * ((1 - TO_ICE[s][k]) * v[0] + TO_ICE[s][k] * v[1]) - v[s]));
  return { v, A, d };
}
export const J = (onSnow, onIce = onSnow) => exact(onSnow, onIce).v[0];
export const chance = theta => 1 / (1 + Math.exp(-theta));
export const logit = p => Math.log(p / (1 - p));
const part = (x, y) => (x > 0 ? x * Math.log(x / y) : 0);
/** KL(old || new) for two chances of riding fast. */
export const kl = (old, next) => part(old, next) + part(1 - old, 1 - next);

/** Expected old advantage of the new choices, in each state. */
export const newChoices = (A, next) => A.map((row, s) => (1 - next[s]) * row[0] + next[s] * row[1]);
export const surrogateGain = (old, next) => { const { A, d } = exact(old), bar = newChoices(A, [next, next]); return d[0] * bar[0] + d[1] * bar[1]; };
export const slope = p => { const { A, d } = exact(p); return p * (1 - p) * (d[0] * (A[0][1] - A[0][0]) + d[1] * (A[1][1] - A[1][0])); };

/* ------------------------------------------------ one budget, two states */

/** The chance furthest from `old` in one direction with KL(old || new) = limit. */
export function reach(old, limit, sign) {
  let low = 0, high = 40;
  for (let i = 0; i < 60; i += 1) { const middle = (low + high) / 2; if (kl(old, chance(logit(old) + sign * middle)) < limit) low = middle; else high = middle; }
  return chance(logit(old) + sign * low);
}
export function bestPair(limit, wrongOnIce = false, everyState = false, old = 0.2, shares = 1000) {
  const { A, d } = exact(old), total = d[0] + d[1], share = d.map(x => x / total);
  const gain = A.map((row, s) => (row[1] - row[0]) * (s === 1 && wrongOnIce ? -1 : 1)), sign = gain.map(Math.sign);
  if (everyState) return [0, 1].map(s => reach(old, limit, sign[s]));
  let best = null, top = -Infinity;
  for (let i = 0; i <= shares; i += 1) {
    const f = i / shares, pair = [reach(old, (1 - f) * limit / share[0], sign[0]), reach(old, f * limit / share[1], sign[1])];
    const value = d[0] * gain[0] * (pair[0] - old) + d[1] * gain[1] * (pair[1] - old);
    if (value > top) { top = value; best = pair; }
  }
  return best;
}
/** Outline of all pairs of chances whose average KL is `limit`. */
export function averageOutline(limit, old = 0.2, n = 24) {
  const { d } = exact(old), total = d[0] + d[1], points = [];
  for (let q = 0; q < 4; q += 1) for (let i = 0; i < n; i += 1) {
    const angle = (q + i / n) * Math.PI / 2, f = Math.sin(angle) ** 2, sx = Math.cos(angle) >= 0 ? 1 : -1, sy = Math.sin(angle) >= 0 ? 1 : -1;
    points.push([reach(old, (1 - f) * limit * total / d[0], sx), reach(old, f * limit * total / d[1], sy)]);
  }
  return points;
}

/* ------------------------------------------------ the quadratic step and the check */

export const fullStep = (old, limit) => Math.sqrt(2 * limit / (old * (1 - old)));
/** Every try of the line search for one habit used in both states; the last one is kept if ok. */
export function search(old, limit, direction, { shrink = 0.8, tries = 10 } = {}) {
  const full = direction * fullStep(old, limit), rows = [];
  for (let k = 0; k < tries; k += 1) {
    const step = shrink ** k * full, next = chance(logit(old) + step), size = kl(old, next), ok = size <= limit;
    rows.push({ k, step, next, kl: size, ok });
    if (ok) break;
  }
  return rows;
}
