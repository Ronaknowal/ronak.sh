/* The harbour crane, computed exactly in the page. Mirrors public/learn-code/safe-rl/{crane,mix,limits,multiplier}.py. */

export const LIFTS = 6;
export const NAMES = ['wait', 'slow', 'fast'];
export const PALLETS = [0, 1, 3], KNOCK = [0.1, 0.3, 0.6], CALM = [0.6, 0.3, 0], JAM = [0, 0, 0.2];
const loads = [0, 1], acts = [0, 1, 2], hs = [0, 1, 2, 3, 4, 5];

export function table({ startSwing = 0.5, jamCost = 3, pay = 1 } = {}) {
  const P = [acts.map(a => (a === 2 ? [1 - startSwing, startSwing] : [1, 0])), acts.map(a => [(1 - JAM[a]) * CALM[a], (1 - JAM[a]) * (1 - CALM[a])])];
  return { P, reward: loads.map(() => PALLETS.map(x => pay * x)), lifted: loads.map(() => PALLETS), cost: [[0, 0, 0], acts.map(a => KNOCK[a] + JAM[a] * jamCost)], jams: [[0, 0, 0], JAM] };
}

/** Expected sum of `amount` over a shift. pi[h-1][load][action]. */
export function value(P, amount, pi) {
  let v = [0, 0];
  for (const h of hs) v = loads.map(l => acts.reduce((sum, a) => sum + pi[h][l][a] * (amount[l][a] + P[l][a][0] * v[0] + P[l][a][1] * v[1]), 0));
  return v[0];
}

const pure = a => acts.map(b => (a === b ? 1 : 0));

export function bestForCharge({ P, reward, cost }, charge) {
  let v = [0, 0], vc = [0, 0];
  const pi = [];
  for (const h of hs) {
    const q = loads.map(l => acts.map(a => reward[l][a] - charge * cost[l][a] + P[l][a][0] * v[0] + P[l][a][1] * v[1]));
    const qc = loads.map(l => acts.map(a => cost[l][a] + P[l][a][0] * vc[0] + P[l][a][1] * vc[1]));
    const pick = loads.map(l => { const top = Math.max(...q[l]); return acts.filter(a => q[l][a] > top - 1e-9).reduce((x, y) => (qc[l][y] < qc[l][x] ? y : x)); });
    pi[h] = pick.map(pure);
    v = loads.map(l => q[l][pick[l]]); vc = loads.map(l => qc[l][pick[l]]);
  }
  return pi;
}

/** Corners from the costliest to the cheapest; `price` is where the next one takes over. */
export function corners(world) {
  const J = pi => [value(world.P, world.reward, pi), value(world.P, world.cost, pi)];
  const found = [];
  const between = (a, b) => {
    const [r1, c1] = J(a), [r2, c2] = J(b);
    if (c1 - c2 < 1e-9) return;
    const price = (r1 - r2) / (c1 - c2), middle = bestForCharge(world, price), [r, c] = J(middle);
    if (r - price * c > r1 - price * c1 + 1e-9) { between(a, middle); between(middle, b); } else found.push({ price, reward: r1, cost: c1, pi: a });
  };
  const first = bestForCharge(world, 0), last = bestForCharge(world, 1e4);
  between(first, last);
  const [reward, cost] = J(last);
  return [...found.sort((x, y) => x.price - y.price), { price: Infinity, reward, cost, pi: last }];
}

const blend = (share, a, b) => hs.map(h => loads.map(l => acts.map(i => share * a[h][l][i] + (1 - share) * b[h][l][i])));

/** Best policy with an average cost of at most `limit`: the coin sits where two neighbouring corners differ. */
export function bestUnder(world, limit) {
  const line = corners(world);
  if (limit >= line[0].cost) return { pi: line[0].pi, price: 0 };
  const i = line.findIndex((x, k) => k + 1 < line.length && x.cost > limit && line[k + 1].cost <= limit);
  if (i < 0) return { pi: line.at(-1).pi, price: Infinity };
  let low = 0, high = 1;
  for (let n = 0; n < 60; n += 1) {
    const share = (low + high) / 2;
    if (value(world.P, world.cost, blend(share, line[i].pi, line[i + 1].pi)) <= limit) low = share; else high = share;
  }
  return { pi: blend(low, line[i].pi, line[i + 1].pi), price: line[i].price };
}

/** Expected visits to (lifts left, load). */
export function visits(P, pi) {
  let now = [1, 0];
  const d = [];
  for (const h of [...hs].reverse()) {
    d[h] = now;
    now = loads.map(t => loads.reduce((sum, l) => sum + acts.reduce((x, a) => x + now[l] * pi[h][l][a] * P[l][a][t], 0), 0));
  }
  return d;
}

/** Chance of 0, 1, 2, ... knocks in a shift. */
export function law(P, pi, jamCost = 3, most = 24) {
  let now = [Array(most).fill(0), Array(most).fill(0)];
  const over = Array(most).fill(0);
  now[0][0] = 1;
  for (const h of [...hs].reverse()) {
    const after = [Array(most).fill(0), Array(most).fill(0)];
    for (const l of loads) for (const a of acts) {
      const weight = pi[h][l][a];
      if (!weight) continue;
      const knock = l ? KNOCK[a] : 0, jam = l ? JAM[a] : 0;
      for (let k = 0; k < most; k += 1) {
        const x = weight * (now[l][k] * (1 - knock) + (k ? now[l][k - 1] * knock : 0));
        if (!x) continue;
        after[0][k] += x * P[l][a][0]; after[1][k] += x * P[l][a][1];
        over[Math.min(most - 1, k + jamCost)] += x * jam;
      }
    }
    now = after;
  }
  return over.map((x, k) => x + now[0][k] + now[1][k]);
}
export const mean = chances => chances.reduce((s, p, k) => s + p * k, 0);
export const atLeast = (chances, k) => chances.slice(k).reduce((s, p) => s + p, 0);
export function worst(chances, share = 0.1) {
  let left = share, total = 0;
  for (let k = chances.length - 1; k >= 0; k -= 1) { const take = Math.min(left, chances[k]); total += take * k; left -= take; }
  return total / share;
}

export const always = (steady, swinging) => hs.map(() => [pure(steady), pure(swinging)]);

export function underShield(world, allowed, miss) {
  let v = [0, 0];
  const pi = [], top = (q, set) => set.reduce((x, y) => (q[y] > q[x] ? y : x));
  for (const h of hs) {
    const q = loads.map(l => acts.map(a => world.reward[l][a] + world.P[l][a][0] * v[0] + world.P[l][a][1] * v[1]));
    const wanted = top(q[1], acts), given = top(q[1], allowed);
    pi[h] = [pure(top(q[0], acts)), acts.map(a => (a === wanted ? miss : 0) + (a === given ? 1 - miss : 0))];
    v = loads.map(l => acts.reduce((s, a) => s + pi[h][l][a] * q[l][a], 0));
  }
  return pi;
}

/** One lift, limit 0.2: a learner with one adjustable number against a multiplier. */
export function slowLearner({ alphaNu, kP, start = 0, rounds = 400 }) {
  let theta = 0, sum = start;
  const rows = [];
  for (let i = 0; i < rounds; i += 1) {
    const share = 1 / (1 + Math.exp(-theta)), cost = 0.5 * share;
    sum = Math.max(0, sum + alphaNu * (cost - 0.2));
    const nu = Math.max(0, sum + kP * (cost - 0.2));
    theta += share * (1 - share) * (2 - 0.5 * nu);
    rows.push([cost, nu, sum]);
  }
  return rows;
}

/** A sample of the policies without a coin, for the pale cloud: every `skip`-th of 3^11. */
export function cloud(world, skip = 211) {
  const points = [];
  for (let n = 0; n < 3 ** 11; n += skip) {
    let code = n, now = [1, 0], reward = 0, cost = 0;
    for (let lift = 0; lift < LIFTS; lift += 1) {
      const after = [0, 0];
      for (const l of lift ? loads : [0]) {
        const a = code % 3; code = Math.floor(code / 3);
        reward += now[l] * world.lifted[l][a]; cost += now[l] * world.cost[l][a];
        after[0] += now[l] * world.P[l][a][0]; after[1] += now[l] * world.P[l][a][1];
      }
      now = after;
    }
    points.push([cost, reward]);
  }
  return points;
}
