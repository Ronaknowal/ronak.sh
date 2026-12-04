// Exact calculations behind the Gaussian-process lesson's drawings and labs.
// Everything here is computed in the browser from small fixed inputs; nothing is fitted.
import { createConditioner, initialObservations, spatialKernel } from './gaussian-process-model.js';

export { initialObservations };

/** 81 evenly spaced positions from −1 to 4, step 1/16 (the lesson's plotting grid). */
export const grid = Array.from({ length: 81 }, (_, i) => -1 + i / 16);

/** A seeded uniform generator (mulberry32), so every draw is reproducible. */
function uniform(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `count` vectors of `length` standard normals from a fixed seed (Box–Muller). */
export function baseNormals(count, length, seed = 23) {
  const next = uniform(seed);
  return Array.from({ length: count }, () => Array.from({ length }, () => {
    const u = Math.max(next(), 1e-12);
    const v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }));
}

/** Lower Cholesky factor of a positive semidefinite matrix. A pivot at round-off level
 * contributes a zero column instead of failing. */
export function semidefiniteFactor(matrix, jitter = 1e-9) {
  const n = matrix.length;
  const lower = Array.from({ length: n }, () => Array(n).fill(0));
  for (let j = 0; j < n; j++) {
    let diagonal = matrix[j][j] + jitter;
    for (let k = 0; k < j; k++) diagonal -= lower[j][k] ** 2;
    if (diagonal <= 1e-12) continue;
    const pivot = Math.sqrt(diagonal);
    lower[j][j] = pivot;
    for (let i = j + 1; i < n; i++) {
      let value = matrix[i][j];
      for (let k = 0; k < j; k++) value -= lower[i][k] * lower[j][k];
      lower[i][j] = value / pivot;
    }
  }
  return lower;
}

const draw = (mean, lower, z) => mean.map((m, i) => m + lower[i].reduce((sum, l, k) => sum + l * z[k], 0));

/** Prior and posterior function draws on the grid, from the same base normals.
 * RBF length `length`, unit variance, noise variance 0.25, readings (0, 1) and (2, −1). */
export function priorPosteriorDraws({ count = 5, length = 1, seed = 23 } = {}) {
  const kernel = spatialKernel('rbf', length);
  const priorCov = grid.map(a => grid.map(b => kernel(a, b)));
  const priorLower = semidefiniteFactor(priorCov);
  const posterior = createConditioner().predict({
    x: initialObservations.map(row => row.x), y: initialObservations.map(row => row.y),
    targets: grid, noise: 0.25, kernel, kernelKey: `rbf:${length}`,
  });
  const postLower = semidefiniteFactor(posterior.covariance);
  const normals = baseNormals(count, grid.length, seed);
  return {
    prior: normals.map(z => draw(grid.map(() => 0), priorLower, z)),
    posterior: normals.map(z => draw(posterior.mean, postLower, z)),
    mean: posterior.mean, latentSD: posterior.latentSD, observationSD: posterior.observationSD,
  };
}

/** Posterior on the grid plus the exact values at chosen targets. */
export function posteriorOnGrid({ observations, length = 1, noise = 0.25, targets = [] }) {
  const kernel = spatialKernel('rbf', length);
  const result = createConditioner().predict({
    x: observations.map(row => row.x), y: observations.map(row => row.y),
    targets: [...targets, ...grid], noise, kernel, kernelKey: `rbf:${length}`,
  });
  const q = targets.length;
  return {
    targetMean: result.mean.slice(0, q), targetVariance: result.variance.slice(0, q),
    mean: result.mean.slice(q), latentSD: result.latentSD.slice(q), observationSD: result.observationSD.slice(q),
    weights: result.weights, cross: result.cross.slice(0, q), observationMatrix: result.observationMatrix,
  };
}

/* ------------------------------------------------------------ kernel families */

const sq3 = Math.sqrt(3);
const sq5 = Math.sqrt(5);
export const kernelFamilies = [
  { id: 'rbf', name: 'RBF, ℓ = 1', k: (x, z) => Math.exp(-0.5 * (x - z) ** 2) },
  { id: 'matern32', name: 'Matérn 3/2, ℓ = 1', k: (x, z) => { const r = Math.abs(x - z); return (1 + sq3 * r) * Math.exp(-sq3 * r); } },
  { id: 'matern52', name: 'Matérn 5/2, ℓ = 1', k: (x, z) => { const r = Math.abs(x - z); return (1 + sq5 * r + 5 * r * r / 3) * Math.exp(-sq5 * r); } },
  { id: 'periodic', name: 'periodic, p = 2, ℓ = 1', k: (x, z) => Math.exp(-2 * Math.sin(Math.PI * Math.abs(x - z) / 2) ** 2) },
  { id: 'linear', name: 'linear, 0.25 + 0.25xz', k: (x, z) => 0.25 + 0.25 * x * z },
  { id: 'rq', name: 'rational quadratic, a = 0.5, ℓ = 1', k: (x, z) => (1 + (x - z) ** 2 / (2 * 0.5)) ** -0.5 },
];

/** For each family: its covariance with f(1) across the grid and one prior draw that
 * uses the same base normal vector for every family. */
export function familyRows(seed = 21) {
  const [z] = baseNormals(1, grid.length, seed);
  return kernelFamilies.map(family => {
    const cov = grid.map(a => grid.map(b => family.k(a, b)));
    const lower = semidefiniteFactor(cov, 1e-9);
    return { ...family, withOne: grid.map(x => family.k(x, 1)), sample: draw(grid.map(() => 0), lower, z) };
  });
}

/* ------------------------------------------------------------ evidence */

/** Log marginal likelihood of y = [1, −1] at inputs [0, 2], noise 0.25, split into its
 * data-fit and complexity terms. */
export function evidenceTerms(length) {
  const c = Math.exp(-2 / length ** 2);
  const a = 1.25;
  const det = a * a - c * c;
  // r = [1, −1]; rᵀC⁻¹r = (a + a + 2c) / det
  const quadratic = (2 * a + 2 * c) / det;
  const fit = -0.5 * quadratic;
  const complexity = -0.5 * Math.log(det);
  return { fit, complexity, total: fit + complexity - Math.log(2 * Math.PI) };
}

/* ------------------------------------------------------------ acquisition and links */

export const normalPdf = z => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
export function normalCdf(z) {
  const x = z / Math.SQRT2;
  if (Math.abs(x) < 3) {
    // Maclaurin series of erf: accurate to about 10⁻¹² for |x| < 3.
    let term = x;
    let sum = x;
    for (let n = 1; n < 80; n++) {
      term *= -x * x / n;
      sum += term / (2 * n + 1);
    }
    return 0.5 * (1 + 2 / Math.sqrt(Math.PI) * sum);
  }
  // Far tails: Abramowitz–Stegun 7.1.26, |error| < 1.5 × 10⁻⁷.
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
export const expectedImprovement = (b, mu, s) => (s <= 0 ? Math.max(b - mu, 0) : (b - mu) * normalCdf((b - mu) / s) + s * normalPdf((b - mu) / s));
export const sigmoid = v => 1 / (1 + Math.exp(-v));
