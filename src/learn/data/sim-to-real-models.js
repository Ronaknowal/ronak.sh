// The icing slide in JavaScript: the same formulas as public/learn-code/sim-to-real/ (slide.py, hand_rules.py, ranges.py, fit.py).
// A machine is { strength, delay, lag, stick }; distances in cm, times in s.

export const DT = 0.1, STEPS = 40, FULL = 40, TOL = 1, HOLD = 10, NOISE = 0.1;
export const DRAWING = { strength: 1, delay: 0, lag: 0.05, stick: 0 };
const clip = (x, m = 1) => Math.max(-m, Math.min(m, x));

/** One step of 0.1 s under a constant push: exact, or 100 small steps when the machine sticks. */
export function move(d, v, push, m) {
  const goal = FULL * m.strength * push;
  if (!m.stick) {
    const fade = Math.exp(-DT / m.lag);
    return [d - goal * DT - (v - goal) * m.lag * (1 - fade), goal + (v - goal) * fade];
  }
  const h = 0.001, brake = h * FULL * m.strength * m.stick / m.lag;
  for (let i = 0; i < 100; i++) {
    const pulled = v + h * (goal - v) / m.lag;
    v = Math.sign(pulled) * Math.max(Math.abs(pulled) - brake, 0);
    d -= h * v;
  }
  return [d, v];
}

/** policy(t, look) gives a push; noise is a list of 40 draws (or nothing). */
export function playTray(policy, m, start, { steps = STEPS, noise, pushLimit = 1 } = {}) {
  let d = start, v = 0;
  const way = Array(m.delay).fill(0), path = [d], pushes = [];
  for (let t = 0; t < steps; t++) {
    const push = clip(policy(t, d + (noise ? NOISE * noise[t] : 0)));
    pushes.push(push); way.push(clip(push, pushLimit));
    [d, v] = move(d, v, way.shift(), m);
    path.push(d);
  }
  return { path, pushes };
}
export const stepRule = share => (t, look) => share * look / 4;
export const isGood = path => path.slice(-HOLD).every(d => Math.abs(d) < TOL);
export const meanDistance = path => path.reduce((s, d) => s + Math.abs(d), 0) / path.length;
/** Share of good trays over 100 starts from 8 to 30 cm (the other side is the mirror image). */
export function goodShare(share, m, options) {
  let good = 0;
  for (let i = 0; i < 100; i++) good += isGood(playTray(stepRule(share), m, 8 + 22 * i / 99, options).path);
  return good / 100;
}

/** Largest step share whose swings die out, found on a long run without a push limit. */
export function largestStable(m) {
  const grows = share => {
    let d = 1, v = 0, early = 0, late = 0;
    const way = Array(m.delay).fill(0);
    for (let t = 0; t < 2400; t++) {
      way.push(share * d / 4);
      [d, v] = move(d, v, way.shift(), m);
      if (t >= 800 && t < 1200) early = Math.max(early, Math.abs(d));
      if (t >= 2000) late = Math.max(late, Math.abs(d));
      if (!(Math.abs(d) < 1e12)) return true;
      if (Math.abs(d) + Math.abs(v) < 1e-14) return false;
    }
    return late >= early;
  };
  let low = 0, high = 16;
  for (let i = 0; i < 30; i++) { const mid = (low + high) / 2; if (grows(mid)) high = mid; else low = mid; }
  return low;
}

/* ---------------------------------------------------------------- recordings and twins */

/** force N, grease N s/m, mass and load kg. */
export const fromParts = ({ force, grease, mass }, load = 0) => ({ strength: force / grease * 100 / 40, delay: 0, lag: (mass + load) / grease, stick: 0 });
export const TWINS = [{ name: 'A', force: 8, grease: 20, mass: 1 }, { name: 'B', force: 24, grease: 60, mass: 3 }];
/** Eight test pushes between -1 and 1, each held for five steps, scaled to the largest push. */
export const TEST = [0.6, -0.9, 1, -0.3, -1, 0.8, 0.2, -0.7];
export const record = (m, largest, pushLimit = 1) => playTray(t => largest * TEST[Math.floor(t / 5)], m, 0, { pushLimit }).path;
export const apart = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));

/* ---------------------------------------------------------------- one step share for a range */

export const LADDER = Array.from({ length: 9 }, (_, i) => 0.4 * (2.5 / 0.4) ** (i / 8));
export const SHARES = Array.from({ length: 59 }, (_, i) => Math.round((0.04 + 0.02 * i) * 100) / 100);
/** Mean distance of one tray from 20 cm over 4 s: no noise, no lag time. */
export function slideCost(share, strength, delay) {
  let d = 20, total = 0;
  const way = Array(delay).fill(0);
  for (let t = 0; t < STEPS; t++) { way.push(clip(share * d / 4)); d -= 4 * strength * way.shift(); total += Math.abs(d); }
  return total / STEPS;
}
let table;
/** cost[share][strength step][delay] for the 36 machines. */
export const costTable = () => (table ??= SHARES.map(k => LADDER.map(s => [0, 1, 2, 3].map(n => slideCost(k, s, n)))));
/** low and high are places on the ladder (0 to 8); rule is 'average' or 'worst'. */
export function chooseShare(low, high, longest, rule) {
  const costs = costTable();
  const summary = rows => {
    const v = rows.slice(low, high + 1).flatMap(r => r.slice(0, longest + 1));
    return rule === 'worst' ? Math.max(...v) : v.reduce((a, b) => a + b, 0) / v.length;
  };
  let best = 0;
  costs.forEach((rows, i) => { if (summary(rows) < summary(costs[best]) - 1e-12) best = i; });
  const all = costs[best].flat();
  return { share: SHARES[best], costs: costs[best], drawing: costs[best][4][0], average: all.reduce((a, b) => a + b, 0) / 36, worst: Math.max(...all) };
}
export const bestEach = () => LADDER.map((_, i) => [0, 1, 2, 3].map(n => Math.min(...costTable().map(rows => rows[i][n]))));

/* ---------------------------------------------------------------- the sorting rule */

const between = (a, b, n) => Array.from({ length: n }, (_, i) => a * (b / a) ** (i / (n - 1)));
export const G_STRENGTH = between(0.4, 2.5, 15), G_DELAY = [0, 1, 2, 3], G_LAG = between(0.02, 0.2, 5);
const GRID = G_STRENGTH.flatMap(strength => G_DELAY.flatMap(delay => G_LAG.map(lag => ({ strength, delay, lag }))));

/** Plays one tray with the sorting rule and keeps what it believed after every look. */
export function sortingRun(m, start, noise, stepShare = 0.9) {
  const n = GRID.length, moved = new Float64Array(n), speed = new Float64Array(n), total = new Float64Array(n), squares = new Float64Array(n);
  const fade = GRID.map(g => Math.exp(-DT / g.lag)), sent = Array(9).fill(0), beliefs = [];
  const policy = (t, look) => {
    const looks = t + 1, misfit = new Float64Array(n);
    let least = Infinity;
    for (let i = 0; i < n; i++) {
      const s = look + moved[i];
      total[i] += s; squares[i] += s * s;
      misfit[i] = (squares[i] - total[i] ** 2 / looks) / NOISE ** 2;
      if (misfit[i] < least) least = misfit[i];
    }
    let sum = 0, push = 0, logStrength = 0;
    const weight = misfit.map(x => Math.exp(-0.5 * (x - least)));
    for (const w of weight) sum += w;
    GRID.forEach((g, i) => {
      weight[i] /= sum;
      let coming = speed[i] * g.lag;
      for (let k = 0; k < g.delay; k++) coming += sent[k] * 4 * g.strength;
      push += weight[i] * stepShare * (total[i] / looks - moved[i] - coming) / (4 * g.strength);
      logStrength += weight[i] * Math.log(g.strength);
    });
    push = clip(push);
    sent.unshift(push); sent.pop();
    GRID.forEach((g, i) => {
      const goal = FULL * g.strength * sent[g.delay];
      moved[i] += goal * DT + (speed[i] - goal) * g.lag * (1 - fade[i]);
      speed[i] = goal + (speed[i] - goal) * fade[i];
    });
    beliefs.push({ map: G_STRENGTH.map((_, a) => G_DELAY.map((_, b) => { let w = 0; for (let c = 0; c < 5; c++) w += weight[a * 20 + b * 5 + c]; return w; })), strength: Math.exp(logStrength), misfit: least, push });
    return push;
  };
  return { ...playTray(policy, m, start, { noise }), beliefs };
}

/* ---------------------------------------------------------------- a few trials */

const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };
export function exactInterval(k, n) {
  const atMost = (j, p) => { let s = 0; for (let i = 0; i <= j; i++) s += choose(n, i) * p ** i * (1 - p) ** (n - i); return s; };
  const solve = f => { let a = 0, b = 1; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return a; };
  return [k === 0 ? 0 : solve(p => 1 - atMost(k - 1, p) < 0.025), k === n ? 1 : solve(p => atMost(k, p) > 0.025)];
}

/** Forty stored sensor errors (standard normal), so that a lab state always gives the same picture. */
export const STORED_NOISE = [0.54, -0.31, 1.12, -0.87, 0.08, 0.63, -1.44, 0.29, -0.12, 0.95, -0.58, 0.17, 1.61, -0.73, -0.22, 0.41, -1.05, 0.76, 0.03, -0.49, 0.88, -0.15, -1.27, 0.35, 0.59, -0.66, 0.21, 1.02, -0.38, -0.94, 0.47, 0.11, -0.81, 1.33, -0.05, 0.26, -0.52, 0.69, -1.16, 0.32];
