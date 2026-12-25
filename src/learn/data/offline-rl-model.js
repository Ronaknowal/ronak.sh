/* The two small worlds of the offline RL lesson, computed in the page.
   The same rules as sail_cart.py, coverage.py, yard_run.py and penalty.py. */

export const MILES = 8, WINDS = 5, SAILS = 5, STATES = 40, GAMMA = 0.95;
const TIP = [0, 0, 0, 0, 0, 0.15, 0.35, 0.6, 0.9];
export const stateIndex = (miles, wind) => (miles - 1) * WINDS + wind;
export const tipChance = (wind, sail) => TIP[wind + sail];
export const gainChance = (wind, sail) => Math.min(1, (1 + sail * (wind + 1)) / 9);

/** Reward and next states [index, chance] of every pair; what is missing has ended. */
export function world(calm = false) {
  const R = [], next = [];
  for (let s = 0; s < STATES; s++) {
    const miles = Math.floor(s / WINDS) + 1, wind = s % WINDS;
    R.push([]); next.push([]);
    for (let a = 0; a < SAILS; a++) {
      const tip = calm ? 0 : tipChance(wind, a), gain = gainChance(wind, a), list = [];
      for (const [change, chance] of [[-1, 0.25], [0, 0.5], [1, 0.25]]) {
        const after = Math.min(WINDS - 1, Math.max(0, wind + change));
        list.push([stateIndex(miles, after), (1 - tip) * chance * (1 - gain)]);
        if (miles > 1) list.push([stateIndex(miles - 1, after), (1 - tip) * chance * gain]);
      }
      R[s].push(-1 - 20 * tip + (miles === 1 ? 10 * (1 - tip) * gain : 0));
      next[s].push(list.filter(([, p]) => p > 0));
    }
  }
  return { R, next };
}
const storm = world(), calmTwin = world(true);
const ahead = (list, v) => list.reduce((sum, [t, p]) => sum + p * v[t], 0);
export const atStart = v => { let sum = 0; for (let wind = 0; wind < WINDS; wind++) sum += v[stateIndex(MILES, wind)] / WINDS; return sum; };

/** Exact value at the start of a policy with one sail for each state. */
export function trueValue(sails, calm = false) {
  const { R, next } = calm ? calmTwin : storm;
  let v = Array(STATES).fill(0);
  for (let pass = 0; pass < 2000; pass++) {
    const after = sails.map((a, s) => R[s][a] + GAMMA * ahead(next[s][a], v));
    const change = Math.max(...after.map((x, s) => Math.abs(x - v[s])));
    v = after;
    if (change < 1e-10) break;
  }
  return atStart(v);
}
export const RANDOM_VALUE = -16.983184249501047, BEST_VALUE = -5.4392891891178685;
export const score = value => 100 * (value - RANDOM_VALUE) / (BEST_VALUE - RANDOM_VALUE);

/** Q-learning in a table on a whole notebook until it stands still.
 *  Pairs with fewer than `least` tries keep the number `start`, or are left out when start is null. */
export function tableQ({ N, r, next }, start, least = 1) {
  const used = N.map(row => row.map(n => n >= least));
  if (start === null) used.forEach((row, s) => { if (!row.some(Boolean)) { const top = Math.max(...N[s]); N[s].forEach((n, a) => { row[a] = n === top; }); } });
  let v = Array(STATES).fill(0), q;
  for (let pass = 0; pass < 5000; pass++) {
    q = N.map((row, s) => row.map((_, a) => (used[s][a] ? r[s][a] + GAMMA * ahead(next[s][a], v) : start === null ? -Infinity : start)));
    const after = q.map(row => Math.max(...row)), change = Math.max(...after.map((x, s) => Math.abs(x - v[s])));
    v = after;
    if (change < 1e-9) break;
  }
  const sails = q.map(row => row.indexOf(Math.max(...row)));
  return { q, sails, promise: atStart(v) };
}

/** Shares of the visited hours in which the policy takes a sail with no try, and with one to four tries. */
export function visitedShares(N, sails) {
  let flow = Array(STATES).fill(0); const total = Array(STATES).fill(0);
  for (let wind = 0; wind < WINDS; wind++) flow[stateIndex(MILES, wind)] = 1 / WINDS;
  for (let hour = 0; hour < 2000; hour++) {
    const after = Array(STATES).fill(0);
    flow.forEach((f, s) => { total[s] += f; storm.next[s][sails[s]].forEach(([t, p]) => { after[t] += GAMMA * f * p; }); });
    flow = after;
    if (flow.reduce((a, b) => a + b, 0) < 1e-12) break;
  }
  const all = total.reduce((a, b) => a + b, 0), part = test => total.reduce((sum, f, s) => sum + (test(N[s][sails[s]]) ? f : 0), 0) / all;
  return { untried: part(n => n === 0), rare: part(n => n > 0 && n < 5) };
}

/** Unpack a stored notebook: rows of [state, sail, tries, sum of rewards, next state, count, ...]. */
export function unpack(rows) {
  const N = Array.from({ length: STATES }, () => Array(SAILS).fill(0)), r = N.map(row => [...row]), next = N.map(row => row.map(() => []));
  for (const [s, a, n, sum, ...pairs] of rows) {
    N[s][a] = n; r[s][a] = sum / n;
    for (let i = 0; i < pairs.length; i += 2) next[s][a].push([pairs[i], pairs[i + 1] / n]);
  }
  return { N, r, next };
}

/* ------------------------------------------------ the yard run: sails 0, 1 and 2 earn 0, 1 and -5 */

/** critic: 'line' (sail 2 is read off the line), 'table' (sail 2 keeps 0), 'logged' (sail 2 is left out). */
export function yard(passes, gamma, critic) {
  let q = [0, 0, critic === 'logged' ? null : 0];
  for (let i = 0; i < passes; i++) {
    const top = Math.max(...q.filter(x => x !== null)), zero = gamma * top, one = 1 + gamma * top;
    q = [zero, one, critic === 'line' ? 2 * one - zero : q[2]];
  }
  return q;
}

/* ------------------------------------------------ one decision with the CQL penalty */

export const softmax = q => { const top = Math.max(...q), e = q.map(x => Math.exp(x - top)), sum = e.reduce((a, b) => a + b, 0); return e.map(x => x / sum); };
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

/** Q(a) = target - c (p_push / share - 1), and the averages under the policy. */
export function pushed(target, shares, policy, c) {
  const q = target.map((t, a) => t - c * (policy[a] / shares[a] - 1));
  return { q, learned: dot(policy, q), truth: dot(policy, target) };
}

/** The log-sum-exp form for two actions. */
export function logSumForm(target, shares, c) {
  const middle = dot(shares, target);
  let low = -60, high = 60, q;
  for (let i = 0; i < 100; i++) {
    const gap = (low + high) / 2;
    q = [middle - shares[1] * gap, middle + shares[0] * gap];
    if (c * (softmax(q)[1] - shares[1]) + shares[1] * (q[1] - target[1]) > 0) high = gap; else low = gap;
  }
  return q;
}
