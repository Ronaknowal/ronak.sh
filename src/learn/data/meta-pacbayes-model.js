/* The formulas of public/learn-code/meta-pacbayes/bounds.py for the labs. Both are compared in check_claims.py. */

const DELTA = 0.05;
export const LEARNERS = 174;
export const FAMILY = [0, 0.1, 0.25, 0.4, 0.15, 0.05, 0.05];
export const TRUTH_LIMIT_3 = 0.1775;
export const HAND_ERRORS = [4, 3, 1, 0, 1, 3, 4];

const sum = values => values.reduce((total, value) => total + value, 0);
const term = (a, b) => (a > 0 ? a * Math.log(a / b) : 0);

export const trueError = (rule, dog) => 0.05 + 0.15 * Math.abs(rule - dog);

export function sharesBefore(place, sharpness) {
  const weights = HAND_ERRORS.map((_, limit) => Math.exp(-sharpness * Math.abs(limit - place)));
  const total = sum(weights);
  return weights.map(weight => weight / total);
}

export function adapt(before, trust, errors) {
  const weights = before.map((share, limit) => share * Math.exp(-trust * errors[limit]));
  const total = sum(weights);
  return weights.map(weight => weight / total);
}

export const priceOf = (after, before) => Math.max(0, sum(after.map((share, i) => term(share, before[i]))));

/** The largest true error whose coin divergence from `seen` stays within the budget. */
export function largestError(seen, budget) {
  let low = seen, high = 1;
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    const allowed = term(seen, middle) + term(1 - seen, 1 - middle) <= budget;
    if (allowed) low = middle;
    else high = middle;
  }
  return high;
}

export function oneTask(seen, paid, n) {
  const budget = (paid + Math.log(2 * Math.sqrt(n) / DELTA)) / n;
  return { root: seen + Math.sqrt(budget / 2), sharp: largestError(seen, budget) };
}

export function newTask(seen, paid, tasks, walks) {
  const examples = tasks * walks;
  const budgetOne = (tasks * paid + Math.log(LEARNERS) + Math.log(4 * Math.sqrt(examples) / DELTA)) / examples;
  const budgetTwo = (Math.log(LEARNERS) + Math.log(4 * Math.sqrt(tasks) / DELTA)) / tasks;
  const gapOne = Math.sqrt(budgetOne / 2), gapTwo = Math.sqrt(budgetTwo / 2);
  return { gapOne, gapTwo, root: seen + gapOne + gapTwo, sharp: largestError(largestError(seen, budgetOne), budgetTwo) };
}

/** Chance of at most `wrong` errors in n independent trials with chance p. */
function atMost(wrong, n, p) {
  let logTerm = n * Math.log(1 - p), total = Math.exp(logTerm);
  for (let k = 1; k <= wrong; k += 1) {
    logTerm += Math.log((n - k + 1) / k) + Math.log(p / (1 - p));
    total += Math.exp(logTerm);
  }
  return total;
}

/** Exact upper limit for a chance after `wrong` errors in n independent trials. */
export function exactLimit(wrong, n) {
  if (wrong >= n) return 1;
  let low = wrong / n, high = 1 - 1e-12;
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (atMost(wrong, n, middle) > DELTA) low = middle;
    else high = middle;
  }
  return high;
}

export function wilson(count, n) {
  const z = 1.96, p = count / n, d = 1 + z * z / n;
  const centre = (p + z * z / (2 * n)) / d;
  const half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.max(0, centre - half), centre + half];
}

/** A small seeded generator (mulberry32), so that a lab shows the same kennels to every reader. */
export function generator(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One kennel that uses limit 3 for every dog, and the promise that it signs. */
export function signedPromise(way, dogs, random) {
  let wrong = 0;
  const walks = way === 'dog' ? 1 : 8;
  for (let i = 0; i < dogs; i += 1) {
    let u = random(), limit = 0;
    while (limit < 6 && u >= FAMILY[limit]) { u -= FAMILY[limit]; limit += 1; }
    for (let k = 0; k < walks; k += 1) wrong += random() < trueError(3, limit) ? 1 : 0;
  }
  const n = dogs * walks;
  return way === 'bound' ? newTask(wrong / n, 0, dogs, 8).sharp : exactLimit(wrong, n);
}
