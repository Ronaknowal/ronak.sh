/* Models behind the drawings and labs of the environment-contracts lesson.
 * The dock follows public/learn-code/rl-contracts/dock.py; both are compared on every lab input. */

export const PLANKS = 5, FERRY = 5, LEFT = 0, STAY = 1, RIGHT = 2, ACTIONS = ['left', 'stay', 'right'];
export const PILE_PAY = 3, FERRY_PAY = 30, GAMMA = 0.95;

/** The world's rule: [next observation, reward, whether the task ended]. */
export function move(plank, action, ferryPay = FERRY_PAY) {
  if (action === LEFT) return [Math.max(plank - 1, 0), 0, false];
  if (action === STAY) return [plank, plank === PLANKS - 1 ? PILE_PAY : 0, false];
  return plank === PLANKS - 1 ? [FERRY, ferryPay, true] : [plank + 1, 0, false];
}

const grid = () => Array.from({ length: PLANKS }, () => [0, 0, 0]);

/** Share of visits to (plank, action) that fall on the last step before a cut, for random actions. */
export function cutShare(limit) {
  const visits = grid(), last = grid();
  let where = Array(PLANKS).fill(1 / PLANKS);
  for (let t = 0; t < limit; t++) {
    const after = Array(PLANKS).fill(0);
    for (let plank = 0; plank < PLANKS; plank++) for (let action = 0; action < 3; action++) {
      const mass = where[plank] / 3, [obs, , terminated] = move(plank, action);
      visits[plank][action] += mass;
      if (!terminated) { after[obs] += mass; if (t === limit - 1) last[plank][action] += mass; }
    }
    where = after;
  }
  return last.map((row, plank) => row.map((value, action) => value / visits[plank][action]));
}

/** Best action values. With a limit: what a learner heads for when it counts a cut as an ending. */
export function exactValues({ limit = null, ferryPay = FERRY_PAY, gamma = GAMMA } = {}) {
  const c = limit === null ? grid() : cutShare(limit);
  let Q = grid();
  for (let round = 0; round < 100000; round++) {
    const best = Q.map(row => Math.max(...row));
    let change = 0;
    Q = Q.map((row, plank) => row.map((old, action) => {
      const [obs, reward, terminated] = move(plank, action, ferryPay);
      const value = reward + gamma * (1 - c[plank][action]) * (terminated ? 0 : best[obs]);
      change = Math.max(change, Math.abs(value - old));
      return value;
    }));
    if (change < 1e-12) break;
  }
  return Q;
}

/** The four-row rule, and what the faulty half line gives. */
export const target = (reward, noFuture, nextValue, gamma = GAMMA) => reward + (noFuture ? 0 : gamma * nextValue);

/** V[h][plank] and best[h][plank] (all best actions) with h steps left, no discount. */
export function planWithClock(length) {
  const V = [Array(PLANKS).fill(0)], best = [Array(PLANKS).fill([0, 1, 2])];
  for (let h = 1; h <= length; h++) {
    const rows = Array.from({ length: PLANKS }, (_, plank) => [0, 1, 2].map(action => {
      const [obs, reward, terminated] = move(plank, action);
      return reward + (terminated ? 0 : V[h - 1][obs]);
    }));
    V.push(rows.map(row => Math.max(...row)));
    best.push(rows.map(row => [0, 1, 2].filter(action => row[action] === Math.max(...row))));
  }
  return { V, best };
}

/* ---------------------------------------------------------------- scores and small studies */

/** Mean score over the five starts of a plan that always walks right, then loads or boards. */
export const planScore = (plan, length) => [0, 1, 2, 3, 4].reduce((sum, s) => sum + (plan === 'load' ? PILE_PAY * Math.max(0, length - (4 - s)) : length >= 5 - s ? FERRY_PAY : 0), 0) / PLANKS;

/** Interquartile mean: drop the lowest and highest quarter (rounded down), average the rest. */
export function iqm(scores) {
  const x = Float64Array.from(scores).sort(), cut = Math.floor(x.length / 4);
  let sum = 0;
  for (let i = cut; i < x.length - cut; i++) sum += x[i];
  return sum / (x.length - 2 * cut);
}
export const mean = scores => scores.reduce((a, b) => a + b, 0) / scores.length;

/** A small seeded generator of numbers in [0, 1). */
export function makeRandom(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const draw = (from, size, random) => Array.from({ length: size }, () => from[Math.floor(random() * from.length)]);
export function percentile(values, share) {
  const x = Float64Array.from(values).sort(), at = share * (x.length - 1), i = Math.floor(at);
  return i + 1 < x.length ? x[i] + (at - i) * (x[i + 1] - x[i]) : x[i];
}

/** `count` studies with `size` runs per learner: [gap, low, high] of the IQM difference, 95% interval over runs. */
export function smallStudies(a, b, size, seed, count = 100, times = 400) {
  const random = makeRandom(seed);
  return Array.from({ length: count }, () => {
    const x = draw(a, size, random), y = draw(b, size, random);
    const gaps = Array.from({ length: times }, () => iqm(draw(x, size, random)) - iqm(draw(y, size, random)));
    return [iqm(x) - iqm(y), percentile(gaps, 0.025), percentile(gaps, 0.975)];
  });
}
