/* Exact numbers and small simulations behind the policy gradient lesson.
   The same formulas are in public/learn-code/policy-gradients (Python). */

/** The look-alike corridors. p: chance of going east in a corridor; share: starts in the west. */
export function corridors(p, gamma = 1, share = 0.8) {
  const right = [p, 1 - p], start = [share, 1 - share], side = [1, -1];
  const again = right.map(r => 1 - gamma * gamma * (1 - r));
  const v = again.map(a => -(1 + gamma) / a);
  const qRight = -(1 + gamma), qWrong = v.map(x => -(1 + gamma) + gamma * gamma * x);
  const visits = start.map((s, i) => s / again[i]), plainVisits = start.map((s, i) => s / right[i]);
  const push = side.map((s, i) => p * (1 - p) * s * (qRight - qWrong[i]));
  return { v, qRight, qWrong, visits, plainVisits, push,
    J: start[0] * v[0] + start[1] * v[1],
    gradient: visits[0] * push[0] + visits[1] * push[1],
    without: plainVisits[0] * push[0] + plainVisits[1] * push[1] };
}

/** Where a climb along `key` ('gradient' or 'without' gamma^t) comes to rest; 1 means at the edge. */
export function restPoint(key, gamma, share) {
  let low = 1e-9, high = 1 - 1e-9;
  if (corridors(high, gamma, share)[key] > 0) return 1;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (corridors(mid, gamma, share)[key] > 0) low = mid; else high = mid;
  }
  return (low + high) / 2;
}

/** A small seeded generator (mulberry32), so that a lab state always shows the same draws. */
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

export const patterns = [0.6, 0.3, 0.1];
export const rewardSets = { basic: [1, 2, 6], raised: [11, 12, 16], equal: [2, 2, 2] };

export const softmax = theta => {
  const top = Math.max(...theta), e = theta.map(t => Math.exp(t - top)), sum = e[0] + e[1] + e[2];
  return e.map(x => x / sum);
};
const drawFrom = (pi, u) => (u < pi[0] ? 0 : u < pi[0] + pi[1] ? 1 : 2);

/** Exact slope of J for the three logits, and the spread of a single draw. */
export function patternSlope(rewards, pi = patterns) {
  const J = pi.reduce((s, x, i) => s + x * rewards[i], 0);
  const slope = pi.map((x, i) => x * (rewards[i] - J));
  const spread = pi.map((_, k) => Math.sqrt(Math.max(0, pi.reduce((s, x, a) => s + x * (rewards[a] * ((a === k ? 1 : 0) - pi[k])) ** 2, 0) - slope[k] ** 2)));
  return { J, slope, spread };
}

/** `count` estimates, each the average of `draws` single draws. */
export function patternEstimates(rewards, draws, seed, count = 200, pi = patterns) {
  const next = generator(seed);
  return Array.from({ length: count }, () => {
    const seen = [0, 0, 0];
    for (let i = 0; i < draws; i++) seen[drawFrom(pi, next())]++;
    return pi.map((x, k) => seen.reduce((s, n, a) => s + n * rewards[a] * ((a === k ? 1 : 0) - x), 0) / draws);
  });
}

/** Learn the three chances from single draws, with an entropy bonus. Final chances of every run. */
export function bonusRuns(alpha, cEnt, seed, runs = 200, updates = 2000) {
  const next = generator(seed), [r0, r1, r2] = rewardSets.basic, [s0, s1, s2] = patterns.map(Math.log);
  return Array.from({ length: runs }, () => {
    let t0 = s0, t1 = s1, t2 = s2, p0, p1, p2;
    const chances = () => {
      const top = Math.max(t0, t1, t2), a = Math.exp(t0 - top), b = Math.exp(t1 - top), c = Math.exp(t2 - top), sum = a + b + c;
      p0 = a / sum; p1 = b / sum; p2 = c / sum;
    };
    for (let u = 0; u < updates; u++) {
      chances();
      const x = next(), a = x < p0 ? 0 : x < p0 + p1 ? 1 : 2, r = a === 0 ? r0 : a === 1 ? r1 : r2;
      let h0 = 0, h1 = 0, h2 = 0;
      if (cEnt > 0) {
        const l0 = Math.log(p0 + 1e-300), l1 = Math.log(p1 + 1e-300), l2 = Math.log(p2 + 1e-300), H = -(p0 * l0 + p1 * l1 + p2 * l2);
        h0 = -p0 * (l0 + H); h1 = -p1 * (l1 + H); h2 = -p2 * (l2 + H);      // slope of the entropy
      }
      t0 += alpha * (r * ((a === 0 ? 1 : 0) - p0) + cEnt * h0);
      t1 += alpha * (r * ((a === 1 ? 1 : 0) - p1) + cEnt * h1);
      t2 += alpha * (r * ((a === 2 ? 1 : 0) - p2) + cEnt * h2);
    }
    chances();
    return [p0, p1, p2];
  });
}
