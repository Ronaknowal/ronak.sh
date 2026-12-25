/* Exact calculations for the labs and drawings of the baselines and GAE lesson.
   The same numbers come from public/learn-code/gae/ (rope_trail.py, lambda_error.py, gae.py). */

const dayVariance = 4.75;            // ridge 6 or 0, valley 2, with chances 1/4, 1/4, 1/2
export const truth = 0.5625;         // slope of the expected points, at chance 1/4
export const creditTruth = 3;        // carrying minus leaving

/** (return - base) x score at the hut, for a policy that carries with chance p. */
export function baselineMoments(p, base) {
  const kinds = [
    { chance: p, score: 1 - p, mean: 15.5, variance: 3 * dayVariance },
    { chance: 1 - p, score: -p, mean: 12.5, variance: 3 * dayVariance + 25 },
  ];
  const push = kinds.map(k => k.score * (k.mean - base));
  const mean = kinds.reduce((s, k, i) => s + k.chance * push[i], 0);
  const square = kinds.reduce((s, k) => s + k.chance * k.score ** 2 * ((k.mean - base) ** 2 + k.variance), 0);
  return { push, mean, variance: square - mean ** 2, value: 12.5 + 3 * p, best: (1 - p) * 15.5 + p * 12.5 };
}

/** One walk's GAE estimate at the hut (3 days, chance 1/4). sees: 0 knows only the morning, 1 is exact. */
export function gradientMoments(sees, lam) {
  const p = 0.25, days = 3, v0 = 13.25;
  let mean = 0, square = 0;
  const advantage = {};
  for (const [rope, chance] of [[1, p], [0, 1 - p]]) {
    const river = 5 + 5 * rope, seen = 6.25 + sees * (river - 6.25), first = 13.75 + sees * (12.5 + 5 * rope - 13.75);
    const average = -2 * rope + first - v0 + lam ** (days + 1) * (river - seen);
    let variance = lam ** (2 * days + 2) * (rope ? 0 : 25);
    for (let t = 1; t <= days; t++) variance += lam ** (2 * t) * dayVariance;
    advantage[rope] = average;
    mean += chance * (rope - p) * average;
    square += chance * (rope - p) ** 2 * (average ** 2 + variance);
  }
  return { mean, variance: square - mean ** 2, credit: advantage[1] - advantage[0] };
}

export const lambdaGrid = Array.from({ length: 21 }, (_, i) => i / 20);
export function squaredError(sees, lam, walks) {
  const { mean, variance } = gradientMoments(sees, lam);
  return { bias2: (mean - truth) ** 2, noise: variance / walks };
}
export function bestLambda(sees, walks) {
  let best = 0, least = Infinity;
  for (const lam of lambdaGrid) {
    const { bias2, noise } = squaredError(sees, lam, walks);
    if (bias2 + noise < least - 1e-12) { least = bias2 + noise; best = lam; }
  }
  return best;
}

/** Six rows of a rollout. kinds[t]: 'on', 'ended' or 'cut'; after the last row the piece runs out. */
export const rollout = {
  reward: [2, 1, 4, 6, 1, 0], value: [5, 6, 3, 4, 5, 7],
  cutValue: [4, 8, 6, 5, 9, 6],      // V of the last observation if the walk is cut after this row
  kinds: ['on', 'cut', 'on', 'ended', 'on', 'on'],
};
export function backwardPass(kinds, lam, gamma = 1) {
  const { reward, value, cutValue } = rollout, last = reward.length - 1;
  const after = kinds.map((k, t) => (k === 'ended' ? 0 : k === 'cut' || t === last ? cutValue[t] : value[t + 1]));
  const delta = reward.map((r, t) => r + gamma * after[t] - value[t]);
  const advantage = [];
  let later = 0;
  for (let t = last; t >= 0; t--) advantage[t] = later = delta[t] + (kinds[t] === 'on' ? gamma * lam * later : 0);
  return { after, delta, advantage };
}
