/* The exact and simulated parts of the A3C and IMPALA lesson, as in public/learn-code/impala/
   (van.py, vtrace.py, workers.py, old_gradient.py). */

export const STOPS = ['beach', 'market', 'depot'];
export const GAMMA = 0.9;
const NEXT = [[[0.5, 0, 0.5], [0, 1, 0]], [[0, 0.5, 0.5], [0, 0, 1]], [[0, 0, 1], [0.5, 0.5, 0]]];
const REWARD = [[2, -1], [8, -1], [0, -1]];
/** Chance to sell at the beach, the market and the depot. */
export const OLD_SELL = [0.5, 0.4, 0.25];
export const newSell = market => [0.5, market, 0.25];
const plan = sell => sell.map(p => [p, 1 - p]);

function solve(A, b) {
  const m = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < 3; i += 1) {
    const pivot = m.slice(i).reduce((best, row, k) => (Math.abs(row[i]) > Math.abs(m[best][i]) ? i + k : best), i);
    [m[i], m[pivot]] = [m[pivot], m[i]];
    for (let j = 0; j < 3; j += 1) if (j !== i) { const f = m[j][i] / m[i][i]; m[j] = m[j].map((v, k) => v - f * m[i][k]); }
  }
  return m.map((row, i) => row[3] / row[i]);
}
const eye = (i, j) => (i === j ? 1 : 0);
export function values(sell) {
  const p = plan(sell);
  return solve(NEXT.map((rows, s) => [0, 1, 2].map(x => eye(s, x) - GAMMA * (p[s][0] * rows[0][x] + p[s][1] * rows[1][x]))),
    REWARD.map((r, s) => p[s][0] * r[0] + p[s][1] * r[1]));
}
/** At the beach: worth of selling minus worth of driving, for given stop values. */
export function sellMinusDrive(v) {
  const q = [0, 1].map(a => REWARD[0][a] + GAMMA * NEXT[0][a].reduce((sum, p, x) => sum + p * v[x], 0));
  return q[0] - q[1];
}
/** Chance to sell in the plan that the clipped target measures. */
export const clipSell = (rhoMax, sell) => sell.map((p, s) => {
  const a = Math.min(rhoMax * OLD_SELL[s], p), b = Math.min(rhoMax * (1 - OLD_SELL[s]), 1 - p);
  return a / (a + b);
});
/** Number of exact V-trace sweeps, from V = 0, until every value is within 0.01 of its end. */
export function sweeps(rhoMax, cMax, sell) {
  const beta = plan(OLD_SELL), pi = plan(sell), end = values(clipSell(rhoMax, sell));
  const rho = beta.map((row, s) => row.map((b, a) => pi[s][a] / b));
  const I_C = [0, 1, 2].map(s => [0, 1, 2].map(x => eye(s, x) - GAMMA * [0, 1].reduce((sum, a) => sum + beta[s][a] * Math.min(cMax, rho[s][a]) * NEXT[s][a][x], 0)));
  let v = [0, 0, 0], count = 0;
  while (Math.max(...v.map((x, i) => Math.abs(x - end[i]))) > 0.01 && count < 1000) {
    const now = v, first = [0, 1, 2].map(s => [0, 1].reduce((sum, a) => sum + beta[s][a] * Math.min(rhoMax, rho[s][a])
      * (REWARD[s][a] + GAMMA * NEXT[s][a].reduce((t, p, x) => t + p * now[x], 0) - now[s]), 0));
    const move = solve(I_C, first);
    v = v.map((x, i) => x + move[i]);
    count += 1;
  }
  return count;
}

/** Downhill on x*x/2 with the slope read `lag` updates ago. */
export function walk(alpha, lag, steps) {
  const x = Array(lag + 1).fill(1);
  for (let i = 0; i < steps; i += 1) x.push(x.at(-1) - alpha * x.at(-1 - lag));
  return x.slice(lag);
}
export const largestStep = lag => 2 * Math.cos(lag * Math.PI / (2 * lag + 1));

/* ---------------------------------------------------------------- simulated workers (made-up milliseconds) */

export const PIECE = 20, BATCH = 8, CHOOSE = 0.2, QUEUE = 16;
function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Nobody waits: actors with a queue in front of one learner. */
export function overlap(actors, step, learn, updates = 1500, seed = 1) {
  const next = random(seed), events = [], waiting = [], held = [];
  let version = 0, clock = 0, busy = 0, filled = 0, learning = false, lagSum = 0, lagCount = 0;
  const push = event => { let i = events.length; events.push(event); while (i && events[(i - 1) >> 1][0] > event[0]) { events[i] = events[(i - 1) >> 1]; i = (i - 1) >> 1; } events[i] = event; };
  const pop = () => { const top = events[0], last = events.pop(); if (events.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= events.length) break; if (c + 1 < events.length && events[c + 1][0] < events[c][0]) c += 1; if (events[c][0] >= last[0]) break; events[i] = events[c]; i = c; } events[i] = last; } return top; };
  const play = (actor, start) => { let length = PIECE * CHOOSE; for (let i = 0; i < PIECE; i += 1) length -= step * Math.log(1 - next()); push([start + length, actor, version]); };
  for (let a = 0; a < actors; a += 1) play(a, next() * PIECE * step);
  while (version < updates) {
    const [now, actor, madeBy] = pop();
    filled += waiting.length * (now - clock); clock = now;
    if (actor < 0) { version += 1; learning = false; }
    else if (waiting.length < QUEUE) { waiting.push(madeBy); play(actor, clock); }
    else held.push([actor, madeBy]);
    if (!learning && waiting.length >= BATCH) {
      const taken = waiting.splice(0, BATCH);
      if (version >= updates / 5) taken.forEach(v => { lagSum += version - v; lagCount += 1; });
      learning = true; busy += learn; push([clock + learn, -1, version]);
      while (held.length && waiting.length < QUEUE) { const [a, v] = held.shift(); waiting.push(v); play(a, clock); }
    }
  }
  return { speed: updates * BATCH * PIECE / clock, busy: Math.min(1, busy / clock), queue: filled / clock, lag: lagSum / lagCount };
}
