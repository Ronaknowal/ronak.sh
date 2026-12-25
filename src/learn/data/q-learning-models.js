/* Models behind the drawings and labs of the Q-learning and SARSA lesson.
 * The same rules as public/learn-code/q-learning/*.py; the two are compared on every lab input. */

export const ROWS = 4, COLUMNS = 12, K = 4, ACTIONS = ['up', 'down', 'left', 'right'];
export const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
export const START = 36, GOAL = 47;
const isCliff = (row, column) => row === 3 && column >= 1 && column <= 10;
export const LIVE = Array.from({ length: 48 }, (_, s) => s).filter(s => s < 37);

/** Tables of the world: after[4 s + a], reward[4 s + a], ends[4 s + a]. */
export function buildCliff(fall = -100) {
  const after = new Int32Array(192), reward = new Float64Array(192).fill(-1), ends = new Uint8Array(192);
  for (let s = 0; s < 48; s++) MOVES.forEach(([down, right], a) => {
    const row = Math.min(3, Math.max(0, Math.floor(s / 12) + down)), column = Math.min(11, Math.max(0, s % 12 + right)), i = 4 * s + a;
    if (isCliff(row, column)) { after[i] = START; reward[i] = fall; } else { after[i] = 12 * row + column; ends[i] = after[i] === GOAL ? 1 : 0; }
  });
  return { after, reward, ends };
}

/** (1 − ε) max + ε mean of the four values that start at index i. */
export function readBoth(Q, i, epsilon) {
  const [a, b, c, d] = [Q[i], Q[i + 1], Q[i + 2], Q[i + 3]];
  return (1 - epsilon) * Math.max(a, b, c, d) + epsilon * (a + b + c + d) / 4;
}

/** The best values among policies that keep exploring with chance ε. */
export function bestQ(epsilon, world) {
  const { after, reward, ends } = world, Q = new Float64Array(192), v = new Float64Array(48);
  for (let round = 0; round < 100000; round++) {
    for (let s = 0; s < 48; s++) v[s] = readBoth(Q, 4 * s, epsilon);
    let change = 0;
    for (let i = 0; i < 192; i++) { const next = reward[i] + (ends[i] ? 0 : v[after[i]]); change = Math.max(change, Math.abs(next - Q[i])); Q[i] = next; }
    if (change < 1e-10) break;
  }
  return Q;
}

/** All best actions of a cell, up to rounding. */
export const bestActions = (Q, s) => { const top = Math.max(Q[4 * s], Q[4 * s + 1], Q[4 * s + 2], Q[4 * s + 3]); return [0, 1, 2, 3].filter(a => Q[4 * s + a] > top - 1e-7); };

/** Drive the best action of every cell. score is null when the cart runs in a circle. */
export function follow(Q, world) {
  const cells = [START];
  let s = START, score = 0;
  for (let t = 0; t < 48; t++) {
    const four = Q.subarray(4 * s, 4 * s + 4), i = 4 * s + four.indexOf(Math.max(...four));
    score += world.reward[i]; s = world.after[i]; cells.push(s);
    if (world.ends[i]) return { cells, score };
  }
  return { cells, score: null };
}

/** The hand-made policy that drives along one row. */
export function roadAction(row, s) {
  const r = Math.floor(s / 12), c = s % 12;
  return c === 11 ? 1 : r === row ? 3 : r > row ? 0 : 1;
}
export const ROADS = [{ name: 'edge', row: 2, off: -13 }, { name: 'middle', row: 1, off: -15 }, { name: 'top', row: 0, off: -17 }];

/** Exact expected return of driving along a row with a random move of chance ε. */
export function roadReturn(row, epsilon, world) {
  const n = LIVE.length, A = Array.from({ length: n }, (_, i) => { const line = new Float64Array(n + 1); line[i] = 1; return line; });
  for (const s of LIVE) for (let a = 0; a < 4; a++) {
    const p = epsilon / 4 + (a === roadAction(row, s) ? 1 - epsilon : 0), i = 4 * s + a;
    if (!p) continue;
    A[s][n] += p * world.reward[i];
    if (!world.ends[i]) A[s][world.after[i]] -= p;
  }
  for (let k = 0; k < n; k++) {
    let best = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[best][k])) best = i;
    [A[k], A[best]] = [A[best], A[k]];
    for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; if (f) for (let j = k; j <= n; j++) A[i][j] -= f * A[k][j]; }
  }
  const x = new Float64Array(n);
  for (let k = n - 1; k >= 0; k--) { let t = A[k][n]; for (let j = k + 1; j < n; j++) t -= A[k][j] * x[j]; x[k] = t / A[k][k]; }
  return x[START];
}

/* ------------------------------------------------ one learner, one run */

/** A small seeded random number generator (mulberry32). */
export function dice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const LEARNERS = ['SARSA', 'expected SARSA', 'Q-learning'];
export const EPISODES = 500, STEP_LIMIT = 400000;

/** The loop of td_control.py. Stops early if the run needs more than STEP_LIMIT moves. */
export function trainRun(learner, alpha, epsilon, seed, world) {
  const { after, reward, ends } = world, Q = new Float64Array(192), random = dice(seed), returns = [];
  const choose = s => {
    if (random() < epsilon) return Math.floor(random() * 4);
    const i = 4 * s, top = Math.max(Q[i], Q[i + 1], Q[i + 2], Q[i + 3]), best = [0, 1, 2, 3].filter(a => Q[i + a] === top);
    return best.length === 1 ? best[0] : best[Math.floor(random() * best.length)];
  };
  let steps = 0;
  while (returns.length < EPISODES && steps < STEP_LIMIT) {
    let s = START, a = choose(s), total = 0, done = false;
    while (!done && steps < STEP_LIMIT) {
      const i = 4 * s + a, next = after[i];
      let drawn = learner === 'SARSA' ? choose(next) : 0;
      const value = ends[i] ? 0 : learner === 'SARSA' ? Q[4 * next + drawn] : readBoth(Q, 4 * next, learner === 'Q-learning' ? 0 : epsilon);
      Q[i] += alpha * (reward[i] + value - Q[i]);
      if (learner !== 'SARSA') drawn = choose(next);
      total += reward[i]; steps += 1; done = ends[i] === 1; s = next; a = drawn;
    }
    if (done) returns.push(total);
  }
  return { Q, returns, steps, complete: returns.length === EPISODES };
}

/* ------------------------------------------------ the largest of several guesses */

const density = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
const TABLE = (() => { // the normal distribution function on a fine grid, by Simpson's rule
  const h = 0.005, n = 3600, out = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) { const x = -9 + (i - 1) * h; out[i] = out[i - 1] + h / 6 * (density(x) + 4 * density(x + h / 2) + density(x + h)); }
  return out;
})();
/** Chance that a standard normal number lies below z. */
export function below(z) {
  if (z <= -9) return 0;
  if (z >= 9) return 1;
  const x = (z + 9) / 0.005, i = Math.floor(x), f = x - i;
  return f < 1e-9 ? TABLE[i] : TABLE[i] + (TABLE[i + 1] - TABLE[i]) * f;
}
const integrate = (f, low, high) => { const n = 1200, h = (high - low) / n; let sum = f(low) + f(high); for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(low + i * h); return sum * h / 3; };

/** Average error of the value given to the chosen option, with all samples in one table. */
export function oneTable(options, samples, lead) {
  const sd = 1 / Math.sqrt(samples), d = lead / sd, m = options - 1;
  const f = z => z * (density(z - d) * below(z) ** m + (m ? m * density(z) * below(z - d) * below(z) ** (m - 1) : 0));
  return sd * integrate(f, -8.5, d + 8.5) - lead;
}
/** The same with half of the samples naming the option and the other half valuing it. */
export function twoTables(options, samples, lead) {
  if (options === 1) return 0;
  const d = lead * Math.sqrt(samples / 2);
  return lead * (integrate(z => density(z - d) * below(z) ** (options - 1), d - 8.5, d + 8.5) - 1);
}

/** The one-state guess after k updates, for steps 1/k and k^-0.7 (reward 0, discount 0.9, first guess 1). */
export function slowGuess(power, marks) {
  const out = []; let guess = 1, m = 0;
  for (let k = 1; m < marks.length; k++) { guess *= 1 - 0.1 * k ** -power; if (k === marks[m]) { out.push(guess); m += 1; } }
  return out;
}
