/* Browser models for the consistency-models lesson. Plain functions, no React, so a Node
 * script can run them and print every value the lesson quotes from a figure or lab.
 *
 * The data are the two bumps of the diffusion lessons (public/learn-code/consistency/two_bumps.py):
 * 35% near -1 (sd 0.12) and 65% near 0.8 (sd 0.2). Noise is added as x_sigma = x_0 + sigma z,
 * with sigma from 0.002 to 80 as in the consistency-model paper. Every blurred version of the
 * data is a mixture of two normals, so its distribution function, quantiles, best denoiser and
 * the exact probability-flow ODE map are known. */

export const mixture = { weights: [0.35, 0.65], means: [-1.0, 0.8], sds: [0.12, 0.2] };
export const SIGMA_MIN = 0.002, SIGMA_MAX = 80, SIGMA_DATA = 0.5;

/** erf to about 1e-7 (Abramowitz and Stegun 7.1.26). */
export function erf(x) {
  const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

/** Share of p_sigma (the data blurred by noise of size sigma) below x. */
export function cdf(x, sigma) {
  let total = 0;
  for (let k = 0; k < 2; k += 1) {
    const sd = Math.sqrt(mixture.sds[k] ** 2 + sigma * sigma);
    total += mixture.weights[k] * 0.5 * (1 + erf((x - mixture.means[k]) / (Math.SQRT2 * sd)));
  }
  return total;
}

/** The x with cdf(x, sigma) = u, by bisection. */
export function quantile(u, sigma) {
  const reach = 12 * Math.sqrt(1 + sigma * sigma);
  let lo = -reach, hi = reach;
  for (let i = 0; i < 70; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (cdf(mid, sigma) < u) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/** Where the probability-flow ODE carries x from noise level `from` to `to` (the same quantile). */
export const exactMap = (x, from, to = SIGMA_MIN) => quantile(cdf(x, from), to);

/** Density of the data (sigma = 0). */
export function dataDensity(x) {
  let total = 0;
  for (let k = 0; k < 2; k += 1) {
    const v = mixture.sds[k] ** 2;
    total += mixture.weights[k] * Math.exp(-0.5 * (x - mixture.means[k]) ** 2 / v) / Math.sqrt(2 * Math.PI * v);
  }
  return total;
}

/** E[x_0 | x_sigma = x]: the best guess of the clean value. */
export function denoiser(x, sigma) {
  const logs = [], posts = [];
  for (let k = 0; k < 2; k += 1) {
    const m = mixture.means[k], v = mixture.sds[k] ** 2 + sigma * sigma;
    logs.push(Math.log(mixture.weights[k]) - 0.5 * Math.log(v) - 0.5 * (x - m) ** 2 / v);
    posts.push(m + mixture.sds[k] ** 2 / v * (x - m));
  }
  const top = Math.max(...logs), w = logs.map(l => Math.exp(l - top)), sum = w[0] + w[1];
  return (w[0] * posts[0] + w[1] * posts[1]) / sum;
}

/** One Euler (DDIM) step of the ODE from noise level s down to s2. */
export const eulerStep = (x, s, s2) => x + (s2 - s) * (x - denoiser(x, s)) / s;

/** The Karras grid of n noise levels from SIGMA_MIN to SIGMA_MAX (ascending). */
export function karras(n, smin = SIGMA_MIN, smax = SIGMA_MAX) {
  return Array.from({ length: n }, (_, i) => (smin ** (1 / 7) + i / (n - 1) * (smax ** (1 / 7) - smin ** (1 / 7))) ** 7);
}

export const cSkip = (sigma, smin = SIGMA_MIN, sd = SIGMA_DATA) => sd * sd / ((sigma - smin) ** 2 + sd * sd);
export const cOut = (sigma, smin = SIGMA_MIN, sd = SIGMA_DATA) => sd * (sigma - smin) / Math.sqrt(sd * sd + sigma * sigma);

/* ------------------------------------------------------------------ trained students */

const silu = v => v / (1 + Math.exp(-v));

/** A consistency network saved by cd_1d.py: f(x, sigma) = c_skip x + c_out F(features).
 * Weights are copied into flat typed arrays so that thousands of evaluations stay fast. */
export function student(saved, nFreq = 4) {
  const layers = saved.layers.map(({ w, b }) => ({ rows: w.length, cols: w[0].length, w: Float64Array.from(w.flat()), b: Float64Array.from(b) }));
  const width = Math.max(...layers.map(l => Math.max(l.rows, l.cols)));
  let h = new Float64Array(width), next = new Float64Array(width);
  return (x, sigma) => {
    const angle = 0.25 * Math.log(sigma);
    h[0] = x / Math.sqrt(sigma * sigma + SIGMA_DATA * SIGMA_DATA);
    for (let k = 0; k < nFreq; k += 1) { h[1 + k] = Math.sin(angle * 2 ** k); h[1 + nFreq + k] = Math.cos(angle * 2 ** k); }
    for (let i = 0; i < layers.length; i += 1) {
      const { rows, cols, w, b } = layers[i], last = i === layers.length - 1;
      for (let r = 0; r < rows; r += 1) {
        let sum = b[r];
        for (let c = 0; c < cols; c += 1) sum += w[r * cols + c] * h[c];
        next[r] = last ? sum : silu(sum);
      }
      [h, next] = [next, h];
    }
    return cSkip(sigma) * x + cOut(sigma) * h[0];
  };
}

/* ------------------------------------------------------------------ random numbers and yardsticks */

/** A small seeded generator (mulberry32) with normal draws by Box-Muller. */
export function rng(seed) {
  let a = seed >>> 0, spare = null;
  const uniform = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let u = 0;
    while (u === 0) u = uniform();
    const r = Math.sqrt(-2 * Math.log(u)), angle = 2 * Math.PI * uniform();
    spare = r * Math.sin(angle);
    return r * Math.cos(angle);
  };
  return { uniform, gauss };
}

/** Inverse of the standard normal distribution function (Acklam's approximation). */
export function normalQuantile(p) {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - lo) return -normalQuantile(1 - p);
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

function dataCdf(x) { return cdf(x, 0); }

/** Wasserstein-1 distance from samples to the data: area between the two distribution functions on [-4, 4]. */
export function wasserstein(values) {
  if (values.some(v => !Number.isFinite(v))) return Infinity;
  const sorted = values.slice().sort((p, q) => p - q), n = sorted.length;
  const lo = -4, hi = 4, cells = 4000, h = (hi - lo) / cells;
  let j = 0, total = 0;
  for (let i = 0; i <= cells; i += 1) {
    const x = lo + i * h;
    while (j < n && sorted[j] <= x) j += 1;
    const w = i === 0 || i === cells ? 0.5 : 1;
    total += w * Math.abs(j / n - dataCdf(x)) * h;
  }
  return total;
}

/** Histogram heights (a density estimate) of values over [lo, hi] in bins of width `bin`. */
export function histogram(values, lo = -2, hi = 2, bin = 0.08) {
  const n = Math.round((hi - lo) / bin), counts = new Array(n).fill(0);
  values.forEach(v => { const i = Math.floor((v - lo) / bin); if (i >= 0 && i < n) counts[i] += 1; });
  return counts.map((c, i) => [lo + i * bin, c / values.length / bin]);
}

/* ------------------------------------------------------------------ the lab's runs */

export const COUNT = 4000;
let starts = null;
/** COUNT starts at evenly spaced quantiles of N(0, 80^2), and where the exact ODE map sends each. */
export function evenStarts() {
  if (!starts) {
    const u = Array.from({ length: COUNT }, (_, i) => (i + 0.5) / COUNT);
    const x = u.map(p => SIGMA_MAX * normalQuantile(p));
    starts = { u, x, exact: x.map(v => exactMap(v, SIGMA_MAX)) };
  }
  return starts;
}

/** Multistep consistency sampling (Algorithm 1) with a student f and re-noising levels taus. */
export function multistep(f, taus, seed = 5) {
  const { x } = evenStarts(), g = rng(seed);
  let out = x.map(v => f(v, SIGMA_MAX));
  for (const tau of taus) {
    const scale = Math.sqrt(tau * tau - SIGMA_MIN * SIGMA_MIN);
    out = out.map(v => f(v + scale * g.gauss(), tau));
  }
  return out;
}

/** Mean |f(x_T, sigma_max) - exact end point| over the even starts. */
export function oneStepError(f) {
  const { x, exact } = evenStarts();
  let total = 0;
  for (let i = 0; i < x.length; i += 1) total += Math.abs(f(x[i], SIGMA_MAX) - exact[i]);
  return total / x.length;
}

/** The trajectory of the exact ODE through the start at quantile u of N(0, 80^2), at the given levels. */
export function trajectory(u, levels) {
  const p = cdf(SIGMA_MAX * normalQuantile(u), SIGMA_MAX);
  return levels.map(s => quantile(p, s));
}

/* ------------------------------------------------------------------ spiral */

/** Mean distance from each point of a to its nearest point of b (2-D, brute force). */
export function nearestMean(a, b) {
  let total = 0;
  for (const [x, y] of a) {
    let best = Infinity;
    for (const [u, v] of b) { const d = (x - u) ** 2 + (y - v) ** 2; if (d < best) best = d; }
    total += Math.sqrt(best);
  }
  return total / a.length;
}
