// Models behind the drawings and labs of the off-policy lesson. The Python programs in
// public/learn-code/off-policy/ compute the same quantities; both are compared before release.

export const STATES = ['good', 'worn'];
const NEXT = { good: { run: { good: 0.5, worn: 0.5 }, service: { good: 1 } }, worn: { run: { worn: 1 }, service: { good: 1 } } };
const REWARD = { good: { run: 4, service: -1 }, worn: { run: 1, service: -1 } };
const LOGGED = { good: { run: 0.5, service: 0.5 }, worn: { run: 0.75, service: 0.25 } };
const ASKED = { good: { run: 0.8, service: 0.2 }, worn: { run: 0.25, service: 0.75 } };
export const TRUTH = 6.41, LOG_AVERAGE = 3.875;

/** The sixteen episodes the logged rule can produce: { chance, ratio, total }. */
export const EPISODES = (() => {
  const found = [];
  const walk = (state, day, chance, ratio, total) => {
    if (day === 3) { found.push({ chance, ratio, total }); return; }
    for (const action of ['run', 'service']) {
      const ahead = day === 2 ? { [state]: 1 } : NEXT[state][action]; // after the last morning the state no longer matters
      for (const [to, p] of Object.entries(ahead)) walk(to, day + 1, chance * LOGGED[state][action] * p,
        ratio * ASKED[state][action] / LOGGED[state][action], total + REWARD[state][action]);
    }
  };
  walk('good', 0, 1, 1, 0);
  return found;
})();

const average = f => EPISODES.reduce((sum, e) => sum + e.chance * f(e), 0);

/** Average and spread of the ordinary estimate for a log of N episodes. */
export const ordinaryExact = N => {
  const mean = average(e => e.ratio * e.total);
  return { mean, spread: Math.sqrt((average(e => (e.ratio * e.total) ** 2) - mean ** 2) / N) };
};

/** The same for the weighted estimate, by the integral of exp(-u x) over u; u = exp(x). */
export const weightedExact = N => {
  const step = 0.02;
  let mean = 0, square = 0;
  for (let i = 0; i <= 1850; i += 1) {
    const u = Math.exp(-25 + i * step);
    const one = average(e => Math.exp(-u * e.ratio));
    const first = average(e => Math.exp(-u * e.ratio) * e.ratio * e.total);
    const second = average(e => Math.exp(-u * e.ratio) * (e.ratio * e.total) ** 2);
    mean += step * u * N * first * one ** (N - 1);
    square += step * u * u * (N * second * one ** (N - 1) + (N > 1 ? N * (N - 1) * first ** 2 * one ** (N - 2) : 0));
  }
  return { mean, spread: Math.sqrt(square - mean ** 2) };
};

const randomFrom = seed => { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const drawEpisode = random => {
  let left = random(), k = 0;
  while (k < EPISODES.length - 1 && left >= EPISODES[k].chance) { left -= EPISODES[k].chance; k += 1; }
  return EPISODES[k];
};

/** The episode ratios of one log of N episodes. */
export const oneLog = (N, seed) => {
  const random = randomFrom(seed);
  return Array.from({ length: N }, () => drawEpisode(random).ratio);
};

/** Both estimates for each of `logs` separate logs of N episodes. */
export function repeatedLogs(N, seed, logs = 1000) {
  const random = randomFrom(seed * 1000 + N), ordinary = [], weighted = [];
  for (let i = 0; i < logs; i += 1) {
    let sum = 0, ratios = 0;
    for (let j = 0; j < N; j += 1) {
      const { ratio, total } = drawEpisode(random);
      sum += ratio * total;
      ratios += ratio;
    }
    ordinary.push(sum / N);
    weighted.push(sum / ratios);
  }
  return { ordinary, weighted };
}

/** A rule on the way from the logged one (distance 0) through the bolder one (1) and beyond. */
export const ruleAt = distance => ({ good: 0.5 + 0.3 * distance, worn: 0.75 - 0.5 * distance });

/** Average squared episode ratio after 1, 2, ... `mornings` mornings, backwards over the two states. */
export function squaredRatio(distance, mornings) {
  const run = ruleAt(distance), out = [];
  let good = 1, worn = 1;
  const part = (state, action) => {
    const p = action === 'run' ? run[state] : 1 - run[state];
    return p * p / LOGGED[state][action];
  };
  for (let t = 0; t < mornings; t += 1) {
    [good, worn] = [part('good', 'run') * (good + worn) / 2 + part('good', 'service') * good, part('worn', 'run') * worn + part('worn', 'service') * good];
    out.push(good);
  }
  return out;
}

/** The pump that is run until it fails; it survives a day with chance 0.8. */
export const SURVIVE = 0.8;
export const secondMomentTerm = (pRun, day) => (1 - SURVIVE) / SURVIVE * (SURVIVE / pRun) ** day * day * day;
export const secondMomentSum = pRun => {
  const r = SURVIVE / pRun;
  return r < 1 - 1e-9 ? (1 - SURVIVE) / SURVIVE * r * (1 + r) / (1 - r) ** 3 : Infinity;
};
export const secondMomentUpTo = (pRun, days) => {
  let sum = 0;
  for (let day = 1; day <= days; day += 1) sum += secondMomentTerm(pRun, day);
  return sum;
};

/** infinite_variance.py: ordinary estimates from 400 logs, [5%, median, 95%] for each log size. */
export const LONG_LOGS = {
  sizes: [100, 1000, 10000, 100000],
  0.9: [[3.29, 4.82, 7.90], [4.38, 4.98, 5.85], [4.76, 4.99, 5.27], [4.92, 5.00, 5.10]],
  0.5: [[0.56, 1.72, 10.45], [1.51, 2.53, 11.82], [2.50, 3.40, 8.22], [3.26, 3.99, 8.65]],
};
