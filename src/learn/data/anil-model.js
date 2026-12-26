/* A pool with two numbers: p swimmers (in tens) arrive each hour after the doors open at hour h. Computed in the page. */

export const START = [2, 2], COUNT_AT = 10;
/** Past pools as [p, h]. */
export const REGIONS = {
  later: [[1, 1], [2, 2], [3, 3]],
  earlier: [[1, 3], [2, 2], [3, 1]],
  none: [1, 2, 3].flatMap(p => [1, 2, 3].map(h => [p, h])),
};
export const count = ([p, h], x) => p * Math.max(0, x - h);
/** One gradient step on half the squared error of one count; a = [step for p, step for h]. */
export function step([p, h], pool, a, x = COUNT_AT) {
  const e = count([p, h], x) - count(pool, x), on = x > h ? 1 : 0;
  return [p - a[0] * e * (x - h) * on, h + a[1] * e * p * on];
}
const HOURS = Array.from({ length: 1001 }, (_, i) => i / 100);
/** Mean squared error over the day. */
export const miss = (guess, pool) => HOURS.reduce((s, x) => s + (count(guess, x) - count(pool, x)) ** 2, 0) / HOURS.length;
export const meanMiss = (pools, a) => pools.reduce((s, pool) => s + miss(step(START, pool, a), pool), 0) / pools.length;

/* The days of the experiment: bells of width 0.6 hours at 12:00 and 16:00. */
export const bell = (x, centre) => Math.exp(-0.5 * ((x - centre) / 0.6) ** 2);
export const day = {
  same: ([p, r], x) => p * bell(x, 3) + r * bell(x, 7),
  own: ([p, u], x) => p * (bell(x - u, 3) + 0.6 * bell(x - u, 7)),
};
