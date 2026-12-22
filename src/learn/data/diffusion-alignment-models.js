/* Calculations behind the drawings and labs of the diffusion alignment lesson.
 * The two-bump reference is the exact data density of the DDPM lesson: weights 0.35 and 0.65,
 * means -1 and 0.8, standard deviations 0.12 and 0.2. The reward is r(x) = -x. */

export const bumps = { weights: [0.35, 0.65], means: [-1, 0.8], sds: [0.12, 0.2] };
export const sigmoid = x => 1 / (1 + Math.exp(-x));
export const softplus = x => (x > 30 ? x : Math.log1p(Math.exp(x)));
const bell = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

/** Density of a mixture of normals. */
export const mixture = ({ weights, means, sds }, x) => weights.reduce((sum, w, k) => sum + w * bell(x, means[k], sds[k]), 0);

/** The reference reweighted by exp(-x / lam) and rescaled: again two bumps. */
export function tilted(lam, base = bumps) {
  const raw = base.weights.map((w, k) => w * Math.exp(-base.means[k] / lam + base.sds[k] ** 2 / (2 * lam ** 2)));
  const Z = raw.reduce((a, b) => a + b, 0);
  const weights = raw.map(w => w / Z), means = base.means.map((m, k) => m - base.sds[k] ** 2 / lam);
  const reward = -weights.reduce((sum, w, k) => sum + w * means[k], 0);
  return { weights, means, sds: base.sds, reward, kl: reward / lam - Math.log(Z) };
}

/** Normalised weights exp(r / lam) and how many equally weighted samples they are worth. */
export function rewardWeights(rewards, lam) {
  const top = Math.max(...rewards), raw = rewards.map(r => Math.exp((r - top) / lam)), total = raw.reduce((a, b) => a + b, 0);
  const weights = raw.map(w => w / total);
  return { weights, effective: 1 / weights.reduce((sum, w) => sum + w * w, 0) };
}

/** A fixed stream of standard normal draws. */
export function normals(n, seed = 1) {
  let a = seed >>> 0;
  const uniform = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()));
}

/** One random step x = mu + sigma z with reward -(x - 1)^2: three estimates of the slope in mu. */
export const step = { mu: 0.3, sigma: 0.5, exact: 1.4 };
export function gradientEstimates(kind, size, z) {
  const estimates = [];
  for (let start = 0; start + size <= z.length; start += size) {
    const x = z.slice(start, start + size).map(v => step.mu + step.sigma * v), r = x.map(v => -((v - 1) ** 2)), total = r.reduce((a, b) => a + b, 0);
    const parts = x.map((v, i) => {
      if (kind === 'slope') return -2 * (v - 1);
      const base = kind === 'baseline' && size > 1 ? (total - r[i]) / (size - 1) : 0;
      return (r[i] - base) * (v - step.mu) / step.sigma ** 2;
    });
    estimates.push(parts.reduce((a, b) => a + b, 0) / size);
  }
  const mean = estimates.reduce((a, b) => a + b, 0) / estimates.length;
  return { estimates, mean, spread: Math.sqrt(estimates.reduce((s, v) => s + (v - mean) ** 2, 0) / estimates.length) };
}

/** Diffusion-DPO on one pair at one step: noise-prediction errors of the two images under both models. */
export function pairLoss({ winner, winnerRef, loser, loserRef, strength }) {
  const gainWinner = winnerRef - winner, gainLoser = loserRef - loser, margin = strength / 2 * (gainWinner - gainLoser);
  return { gainWinner, gainLoser, margin, chance: sigmoid(margin), loss: softplus(-margin) };
}
