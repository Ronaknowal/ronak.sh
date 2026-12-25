/* The exact parts of the PPO lesson, as in public/learn-code/ppo/request_hour.py. */

export const STYLES = ['jazz', 'pop', 'folk'];
export const OLD = [0.5, 0.3, 0.2];
export const TRUE_CALLS = [6, 5, 4];
export const SONGS = [[0, 6], [1, 4], [0, 5], [2, 9], [0, 7], [1, 6], [0, 4], [1, 5], [2, 7], [0, 6]];
export const MEAN = 5.9;
export const ADVANTAGE = SONGS.map(([, calls]) => calls - MEAN);

export const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
export const kl = (old, next) => old.reduce((sum, p, i) => sum + p * Math.log(p / next[i]), 0);
export const softmax = theta => {
  const top = Math.max(...theta), e = theta.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0);
  return e.map(v => v / sum);
};
/** Moved past the edge in the direction this sample wants. */
export const silent = (ratio, advantage, clip) => (advantage > 0 ? ratio > 1 + clip : advantage < 0 && ratio < 1 - clip);

/** The mix after 0, 1, ..., `looks` looks at the evening's notes, plain steps of 0.1. */
export function climb(looks, brake, strength, step = 0.1) {
  let theta = OLD.map(Math.log);
  const path = [softmax(theta)];
  for (let look = 0; look < looks; look += 1) {
    const next = path[look], g = [0, 0, 0];
    let mean = 0;
    SONGS.forEach(([style], i) => {
      const ratio = next[style] / OLD[style];
      if (brake === 'clip' && silent(ratio, ADVANTAGE[i], strength)) return;
      const pull = ratio * ADVANTAGE[i] / SONGS.length;
      g[style] += pull;
      mean += pull;
    });
    theta = theta.map((v, a) => v + step * (g[a] - mean * next[a] - (brake === 'penalty' ? strength * (next[a] - OLD[a]) : 0)));
    path.push(softmax(theta));
  }
  return path;
}

/** Where one good action of old chance p comes to rest; every other action is bad.
 *  `never` marks an edge that the ratio cannot reach. */
export function rest(p, clip) {
  if (p > 1 / (1 + clip) - 1e-12) return { never: true, good: 1 / p, others: 0, kl: Infinity };
  const good = Math.max(1 + clip, 1 + clip * (1 - p) / p), others = (1 - p * good) / (1 - p);
  return { never: false, good, others, kl: -p * Math.log(good) - (1 - p) * Math.log(others) };
}

/** Ratio of the good one of two even actions, step by step, clip 0.2. */
export function coast(kind, step, looks = 40) {
  let theta = 0, m = 0, v = 0;
  const path = [];
  for (let t = 1; t <= looks; t += 1) {
    const next = 1 / (1 + Math.exp(-theta)), pull = 0.5 * (next / 0.5 <= 1.2) + 0.5 * ((1 - next) / 0.5 >= 0.8);
    path.push({ ratio: next / 0.5, pulls: pull > 0 });
    let g = next * (1 - next) * pull;
    if (kind === 'adam') { m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g; g = m / (1 - 0.9 ** t) / (Math.sqrt(v / (1 - 0.999 ** t)) + 1e-8); }
    theta += step * g;
  }
  return path;
}
