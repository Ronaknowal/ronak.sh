/* The small calculations of the RAE lesson's labs, and the numbers quoted from the paper's tables.
 * The same calculations are in public/learn-code/rae/ (noise_and_width.py, width_floor.py). */

/** Standard normal distribution function (Abramowitz and Stegun 7.1.26, error below 2e-7). */
export function normalCdf(x) {
  const z = Math.abs(x) / Math.SQRT2, k = 1 / (1 + 0.3275911 * z);
  const erf = 1 - k * (0.254829592 + k * (-0.284496736 + k * (1.421413741 + k * (-1.453152027 + k * 1.061405429)))) * Math.exp(-z * z);
  return x >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

/** Chance of reading a bit written as +1 or -1 into m numbers, at noise level t. */
export const rightBit = (t, m) => (t <= 0 ? 1 : normalCdf(((1 - t) * Math.sqrt(m)) / t));

/** The shifted noise level. */
export const shiftLevel = (t, alpha) => (alpha * t) / (1 + (alpha - 1) * t);

/** Loss per number that a last layer of width d cannot avoid: the smallest eigenvalues, over n. */
export function widthFloor(eigenvalues, d) {
  return eigenvalues.slice(d).reduce((a, b) => a + b, 0) / eigenvalues.length;
}

/* FID on ImageNet 256 x 256 as printed in Table 8 of the RAE paper (arXiv 2510.11690v1): epochs of
 * training, FID without guidance, FID with guidance. SiT's two values use random labels; Table 14 gives
 * 8.54 and 1.95 with balanced ones. */
export const paperRuns = [
  { name: 'DiT-XL', latent: 'vae', points: [[1400, 9.62]], guided: 2.27 },
  { name: 'SiT-XL', latent: 'vae', points: [[1400, 8.61]], guided: 2.06 },
  { name: 'REPA', latent: 'aligned', points: [[80, 7.90], [800, 5.78]], guided: 1.29 },
  { name: 'DDT-XL', latent: 'aligned', points: [[80, 6.62], [400, 6.27]], guided: 1.26 },
  { name: 'VA-VAE', latent: 'aligned', points: [[80, 4.29], [800, 2.17]], guided: 1.35 },
  { name: 'REPA-E', latent: 'aligned', points: [[80, 3.46], [800, 1.70]], guided: 1.15 },
  { name: 'RAE, DiT-XL', latent: 'rae', points: [[800, 1.87]], guided: 1.41 },
  { name: 'RAE, wide head', latent: 'rae', points: [[20, 3.71], [80, 2.16], [800, 1.51]], guided: 1.13 },
];
