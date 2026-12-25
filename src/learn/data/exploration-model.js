/* The models behind the labs of the exploration lesson. Python twins: public/learn-code/exploration/bandits.py. */

export const routes = ['Hill', 'Canal', 'Market'];
export const chances = [0.5, 0.6, 0.7];
export const gaps = [0.2, 0.1, 0];
export const UCB1 = Math.SQRT2;

/** A small random-number generator with a fixed start, so that a lab repeats itself exactly. */
export function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------- lab 1: epsilon-greedy on the three routes */

export const LAB_RUNS = 1000, LAB_PULLS = 1000;
let tables;
/** The n-th try of a route gives the same result at every setting of the lab. */
function luck() {
  if (!tables) {
    const next = generator(41);
    tables = new Uint8Array(LAB_RUNS * 3 * LAB_PULLS);
    for (let run = 0, i = 0; run < LAB_RUNS; run++) for (let a = 0; a < 3; a++) for (let n = 0; n < LAB_PULLS; n++, i++) tables[i] = next() < chances[a] ? 1 : 0;
  }
  return tables;
}

/** `epsilonAt(t)` is the exploration chance when t pulls have been made. */
export function epsilonRuns(epsilonAt) {
  const reward = luck(), next = generator(42), total = [0, 0, 0];
  let stuck = 0;
  for (let run = 0; run < LAB_RUNS; run++) {
    const good = [0, 0, 0], pulls = [0, 0, 0], q = [Infinity, Infinity, Infinity];      // never tried: first
    for (let t = 0; t < LAB_PULLS; t++) {
      let a;
      if (next() < epsilonAt(t)) a = Math.floor(next() * 3);
      else {
        const top = Math.max(q[0], q[1], q[2]), ties = (q[0] === top) + (q[1] === top) + (q[2] === top);
        let skip = ties === 1 ? 0 : Math.floor(next() * ties);
        for (a = 0; q[a] !== top || skip-- > 0;) a++;
      }
      good[a] += reward[(run * 3 + a) * LAB_PULLS + pulls[a]];
      pulls[a]++;
      q[a] = good[a] / pulls[a];
    }
    for (let a = 0; a < 3; a++) total[a] += pulls[a];
    if (pulls[2] < LAB_PULLS / 2) stuck++;
  }
  const pulls = total.map(n => n / LAB_RUNS);
  return { pulls, regret: pulls.reduce((sum, n, a) => sum + n * gaps[a], 0), stuck: stuck / LAB_RUNS };
}
export const constantEpsilon = epsilon => () => epsilon;
export const decayingEpsilon = c => t => Math.min(1, (c * 3) / (t + 1));

/* ---------------------------------------------- lab 2: one table of counts, three rules */

/** Average, bonus and total of every route. A route never tried has no average and comes first. */
export function bonusTable(good, late, cBonus) {
  const pulls = good.map((g, a) => g + late[a]), t = pulls.reduce((x, y) => x + y, 0);
  return pulls.map((n, a) => (n ? { n, average: good[a] / n, bonus: cBonus * Math.sqrt(Math.log(Math.max(t, 1)) / n) } : { n, average: null, bonus: Infinity }));
}
export const totalOf = row => (row.n ? row.average + row.bonus : Infinity);
/** Every arm with the largest score (ties within 1e-12). */
export function winners(scores) {
  const top = Math.max(...scores);
  return scores.flatMap((s, a) => (s === top || Math.abs(s - top) < 1e-12 ? [a] : []));
}

const GRID = 1000;
const logFactorial = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
/** Density of Beta(x, y) for whole x, y ≥ 1. */
export function betaDensity(p, x, y) {
  const c = logFactorial(x + y - 1) - logFactorial(x - 1) - logFactorial(y - 1);
  return Math.exp(c + (x === 1 ? 0 : (x - 1) * Math.log(p)) + (y === 1 ? 0 : (y - 1) * Math.log(1 - p)));
}
/** Chance that a draw from each belief is the largest: a sum over small steps of p. */
export function chanceBest(beliefs) {
  const below = beliefs.map(() => 0), chance = beliefs.map(() => 0);
  for (let i = 0; i < GRID; i++) {
    const p = (i + 0.5) / GRID, d = beliefs.map(([x, y]) => betaDensity(p, x, y) / GRID);
    d.forEach((v, a) => { chance[a] += v * below.reduce((m, b, j) => (j === a ? m : m * (b + d[j] / 2)), 1); });
    d.forEach((v, a) => { below[a] += v; });
  }
  return chance;
}
