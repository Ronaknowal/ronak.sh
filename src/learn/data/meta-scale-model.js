/* The rules of "Meta-Learning at Scale & Scaling Laws", written again in
 * JavaScript so the labs can run them live.
 *
 * These are the same rules as public/learn-code/meta-scale/tables.py, and
 * check_claims.py compares the two on a few hundred random tables and on the
 * readings each lab opens with. If they ever disagree, the Python file is right.
 *
 * The second half holds what the two data labs say in every one of their
 * states, as plain functions of the data module, so that the same check can
 * read every state without a browser.
 */

export const world = {
  muPace: 58, sdPace: 5, nap: 60, sdNap: 6, sigma: 20, notches: [1, 2, 3, 4, 5, 6],
};

export const gram = world.notches.reduce((s, x) => s + x * x, 0) / world.notches.length;
export const xbar = world.notches.reduce((s, x) => s + x, 0) / world.notches.length;
export const varPace = world.sdPace ** 2;
export const varSet = world.sdNap ** 2 + world.nap ** 2;   // both clouds together

/** Root of the mean squared gap between two lines over the six notches. */
export const typicalMiss = (guess, truth) => {
  const a = guess[0] - truth[0], c = guess[1] - truth[1];
  return Math.sqrt(gram * a * a + 2 * xbar * a * c + c * c);
};

/** A = Xᵀ X and b = Xᵀ y for readings [[notch, place], ...]. */
export const summary = readings => {
  let xx = 0, x = 0, xy = 0, y = 0;
  readings.forEach(([n, place]) => { xx += n * n; x += n; xy += n * place; y += place; });
  return { A: [[xx, x], [x, readings.length]], b: [xy, y] };
};

const solve2 = (A, b) => {
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (Math.abs(det) < 1e-12) return null;
  return [(A[1][1] * b[0] - A[0][1] * b[1]) / det, (A[0][0] * b[1] - A[1][0] * b[0]) / det];
};
const logdet2 = A => Math.log(Math.max(A[0][0] * A[1][1] - A[0][1] * A[1][0], 1e-300));

/** Least squares on this table's readings: told nothing about the past. */
export const readingsAlone = s => solve2(s.A, s.b);

/** One bell for the whole trade: shrink the readings towards its average. */
export const pullTowards = (s, mean, spread, sigma = world.sigma) => {
  const p0 = 1 / spread[0], p1 = 1 / spread[1], q = sigma * sigma;
  const M = [[p0 + s.A[0][0] / q, s.A[0][1] / q], [s.A[1][0] / q, p1 + s.A[1][1] / q]];
  const rhs = [p0 * mean[0] + s.b[0] / q, p1 * mean[1] + s.b[1] / q];
  return solve2(M, rhs);
};

/** Posterior mean under a mixture of bells: the shape of every two-sorts rule. */
export const mixture = (s, parts, sigma = world.sigma) => {
  const q = sigma * sigma;
  const terms = parts.map(({ mean, spread, share }) => {
    const p0 = 1 / spread[0], p1 = 1 / spread[1];
    const M = [[p0 + s.A[0][0] / q, s.A[0][1] / q], [s.A[1][0] / q, p1 + s.A[1][1] / q]];
    const rhs = [p0 * mean[0] + s.b[0] / q, p1 * mean[1] + s.b[1] / q];
    const z = solve2(M, rhs);
    const log = Math.log(Math.max(share, 1e-300)) - 0.5 * logdet2(M)
      - 0.5 * Math.log(spread[0] * spread[1])
      - 0.5 * (mean[0] * p0 * mean[0] + mean[1] * p1 * mean[1])
      + 0.5 * (rhs[0] * z[0] + rhs[1] * z[1]);
    return { z, log };
  });
  const top = Math.max(...terms.map(t => t.log));
  let total = 0, out = [0, 0];
  terms.forEach(t => { const w = Math.exp(t.log - top); total += w; out[0] += w * t.z[0]; out[1] += w * t.z[1]; });
  return [out[0] / total, out[1] / total];
};

/** The lowest any rule can reach: told the trade range itself. */
export const exactBest = (s, sigma = world.sigma) => mixture(s, [
  { mean: [world.muPace, world.nap], spread: [varPace, world.sdNap ** 2], share: 0.5 },
  { mean: [world.muPace, -world.nap], spread: [varPace, world.sdNap ** 2], share: 0.5 },
], sigma);

/** Weigh the notebook's own fitted lines by how well each explains the readings. */
export const listRule = (s, lines, sigma = world.sigma) => {
  const q = sigma * sigma;
  const logs = lines.map(([a, c]) => (
    (s.b[0] * a + s.b[1] * c
      - 0.5 * (s.A[0][0] * a * a + 2 * s.A[0][1] * a * c + s.A[1][1] * c * c)) / q));
  const top = Math.max(...logs);
  let total = 0, out = [0, 0];
  logs.forEach((l, i) => {
    const w = Math.exp(l - top);
    total += w; out[0] += w * lines[i][0]; out[1] += w * lines[i][1];
  });
  return [out[0] / total, out[1] / total];
};

/* ------------------------------------------------------------ lab one */

/** Lab "One table, three pushes": the cloths, and the readings it opens with. */
export const OPENING = {
  cloths: [
    { name: 'nap up the table', pace: 58, set: 60 },
    { name: 'nap down the table', pace: 58, set: -60 },
    { name: 'nap up, a fast cloth', pace: 66, set: 58 },
    { name: 'nap down, a slow cloth', pace: 50, set: -62 },
  ],
  notches: [1, 3, 6],
  wobble: [14, -9, 21],     // a fixed pattern of measuring error, so the lab opens the same way every time
  low: -80, top: 520,       // the range a reading can be dragged over, centimetres
};

/* ------------------------------------------------------------ lab sentences */

const one = v => v.toFixed(1), two = v => v.toFixed(2);
const listed = names => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);
const thousands = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const KIND_RULES = ['the careful pull', 'the pull', 'the list rule', 'two pulls'];

/** A sentence as [text, bold] pairs; `plain` joins them. */
export const plain = parts => parts.map(([text]) => text).join('');

/** Lab "Turn the bolts down": the numbers shown at V kinds. */
export const kindsState = (results, V) => {
  const cell = results.variety['two clouds'][V];
  return {
    V, n: cell.n, alone: results.aloneAt3, limit: results.limitAt3,
    careful: cell['the careful pull'].mean,
    lost: cell['the careful pull'].nWorse, lostLimit: cell['the careful pull'].nWorseLimit,
    behind: KIND_RULES.filter(rule => cell[rule].mean > results.aloneAt3),
    behindLimit: KIND_RULES.filter(rule => cell[rule].mean > results.limitAt3),
  };
};

export const kindsSentence = s => [
  [`${s.V} kinds`, true], [': the careful pull averages '], [`${one(s.careful)} cm`, true],
  ['. It lost to plain readings alone in '], [`${s.lost} of ${s.n}`, true],
  [' notebooks and to the limit in '], [`${s.lostLimit} of ${s.n}`, true], ['.'],
  [s.behind.length === 0 ? '' : ` Worse than plain readings alone on average: ${listed(s.behind)}.`],
  [s.behindLimit.length === 0 ? '' : ` Worse than the limit on average: ${listed(s.behindLimit)}.`],
];

/** Lab "Spend the evening": a notebook of `tables` past tables, and the most
 *  readings the rest of the bill pays for at each of `future` tables to come. */
export const moneyState = (results, future, tables) => {
  const { grid, bestBuy } = results.money.bill;
  const budget = results.money.budget, pastCost = results.money.pastReadings * tables;
  const left = budget - pastCost, k = Math.floor(left / future);
  return { future, tables, budget, pastCost, left, k, best: bestBuy[future],
    miss: k >= 1 ? grid[`${k},${tables}`] : null, noRule: tables === 0 && k === 1 };
};

export const moneySentence = s => {
  const best = [[' Best split: '],
    [`${s.best.k} each and ${s.best.tables ? `${s.best.tables} past tables` : 'no notebook'}, ${two(s.best.miss)} cm`, true], ['.']];
  let head;
  if (s.k < 1) {
    head = [[`${s.tables} past tables cost ${thousands(s.pastCost)} of the ${thousands(s.budget)} readings: `],
      [s.left === 0 ? 'nothing is left' : 'less than one reading each is left', true],
      [` for ${thousands(s.future)} tables to come.`]];
  } else if (s.noRule) {
    head = [[`No notebook, and one reading on each of ${thousands(s.future)} tables to come: `],
      ['no rule can fit a line to one push', true], ['.']];
  } else {
    head = [[`${s.tables ? `${s.tables} past tables` : 'No notebook'}, and ${s.k} ${s.k === 1 ? 'reading' : 'readings'} on each of ${thousands(s.future)} tables to come: `],
      [`${two(s.miss)} cm`, true], ['.']];
  }
  return [...head, ...best];
};

/** Every state of the two data labs, as plain sentences. */
export const labStates = results => {
  const kinds = Object.keys(results.variety['two clouds']).map(Number).sort((a, b) => a - b);
  const { futures, sizes } = results.money.bill;
  return {
    kinds: kinds.map(V => [V, plain(kindsSentence(kindsState(results, V)))]),
    money: futures.flatMap(future => sizes.map(tables => [future, tables, plain(moneySentence(moneyState(results, future, tables)))])),
    openingReadings: OPENING.cloths.map(cloth => OPENING.notches.map((n, i) => [n, cloth.pace * n + cloth.set + OPENING.wobble[i]])),
  };
};
