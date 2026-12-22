/* Browser models for the DDPM lesson. Plain functions, no React, so a Node script can
 * run them and print every value the lesson quotes from a lab.
 *
 * Steps are numbered as in the paper and in public/learn-code/ddpm/ddpm_core.py:
 * t = 1..T, and every per-step array has T + 1 entries with entry 0 for clean data. */

/* ------------------------------------------------------------------ schedules */

export function linearBetas(T = 1000, first = 1e-4, last = 0.02) {
  return Array.from({ length: T }, (_, i) => (T === 1 ? first : first + (last - first) * i / (T - 1)));
}

export function cosineBetas(T = 1000, s = 0.008, maxBeta = 0.999) {
  const f = u => Math.cos((u + s) / (1 + s) * Math.PI / 2) ** 2;
  const out = [];
  for (let t = 1; t <= T; t += 1) out.push(Math.min(maxBeta, 1 - (f(t / T) / f(0)) / (f((t - 1) / T) / f(0))));
  return out;
}

export function schedule(betas) {
  const T = betas.length;
  const beta = [0, ...betas], alpha = beta.map(b => 1 - b);
  const alphaBar = [1];
  for (let t = 1; t <= T; t += 1) alphaBar.push(alphaBar[t - 1] * alpha[t]);
  const betaTilde = [0];
  for (let t = 1; t <= T; t += 1) betaTilde.push((1 - alphaBar[t - 1]) / (1 - alphaBar[t]) * beta[t]);
  return { T, beta, alpha, alphaBar, betaTilde };
}

const cache = new Map();
/** The two schedules of the lesson, built once. kind: 'linear' | 'cosine'. */
export function named(kind, T = 1000) {
  const key = `${kind}:${T}`;
  if (!cache.has(key)) cache.set(key, schedule(kind === 'linear' ? linearBetas(T) : cosineBetas(T)));
  return cache.get(key);
}

/* ------------------------------------------------------------------ the two-bump data (mixture_1d.py) */

export const mixture = { weights: [0.35, 0.65], means: [-1.0, 0.8], sds: [0.12, 0.2] };

const normal = (x, mean, variance) => Math.exp(-0.5 * (x - mean) ** 2 / variance) / Math.sqrt(2 * Math.PI * variance);

/** q(x_t) = sum_k w_k N(sqrt(ab) m_k, ab s_k^2 + 1 - ab). */
export function noisyParts(alphaBar) {
  return mixture.means.map((m, k) => [Math.sqrt(alphaBar) * m, alphaBar * mixture.sds[k] ** 2 + 1 - alphaBar]);
}

export function density(x, alphaBar = 1) {
  return noisyParts(alphaBar).reduce((sum, [m, v], k) => sum + mixture.weights[k] * normal(x, m, v), 0);
}

export function score(x, alphaBar) {
  const parts = noisyParts(alphaBar);
  const own = parts.map(([m, v], k) => mixture.weights[k] * normal(x, m, v));
  const total = own[0] + own[1];
  if (!(total > 0)) {
    /* far from both bumps the nearer one owns x completely */
    const k = Math.abs(x - parts[0][0]) / Math.sqrt(parts[0][1]) < Math.abs(x - parts[1][0]) / Math.sqrt(parts[1][1]) ? 0 : 1;
    return (parts[k][0] - x) / parts[k][1];
  }
  return parts.reduce((sum, [m, v], k) => sum + own[k] / total * (m - x) / v, 0);
}

/** E[eps | x_t = x]: the noise prediction no network can beat in squared error. */
export const bestEps = (x, alphaBar) => -Math.sqrt(1 - alphaBar) * score(x, alphaBar);

/** q(x_{t-1} | x_t) for the two-bump data: two normal parts, [{ w, mean, variance }, ...]. */
export function trueReverse(xt, alphaT, alphaBarPrev) {
  const beta = 1 - alphaT;
  const parts = noisyParts(alphaBarPrev).map(([a, v], k) => {
    const precision = 1 / v + alphaT / beta;
    return { w: Math.log(mixture.weights[k]) - 0.5 * (xt - Math.sqrt(alphaT) * a) ** 2 / (alphaT * v + beta) - 0.5 * Math.log(alphaT * v + beta),
      mean: (a / v + Math.sqrt(alphaT) * xt / beta) / precision, variance: 1 / precision };
  });
  const top = Math.max(parts[0].w, parts[1].w);
  const e = parts.map(p => Math.exp(p.w - top)), sum = e[0] + e[1];
  return parts.map((p, k) => ({ ...p, w: e[k] / sum }));
}

/* ------------------------------------------------------------------ random numbers */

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

/** n data points x_0 from the two bumps. */
export function drawData(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const k = r.uniform() < mixture.weights[0] ? 0 : 1;
    return mixture.means[k] + mixture.sds[k] * r.gauss();
  });
}

/* ------------------------------------------------------------------ forward and reverse chains in 1-D */

/** Push points through the forward steps one at a time; returns states at every step in `keep`. */
export function forwardChain(s, x0, seed, keep) {
  const r = rng(seed), out = new Map();
  let x = x0.slice();
  if (keep.has(0)) out.set(0, x.slice());
  for (let t = 1; t <= s.T; t += 1) {
    const a = Math.sqrt(1 - s.beta[t]), b = Math.sqrt(s.beta[t]);
    x = x.map(v => a * v + b * r.gauss());
    if (keep.has(t)) out.set(t, x.slice());
  }
  return out;
}

/** mu = (x_t - beta_t / sqrt(1 - alpha_bar_t) * eps_hat) / sqrt(alpha_t). */
export const reverseMean = (s, x, t, epsHat) => (x - s.beta[t] / Math.sqrt(1 - s.alphaBar[t]) * epsHat) / Math.sqrt(s.alpha[t]);

/** Ancestral sampling with the best possible noise prediction.
 * variance: 'beta' | 'betaTilde' | 'none'. Returns the states at every step in `keep`. */
export function reverseChain(s, n, seed, variance, keep) {
  const r = rng(seed), out = new Map();
  let x = Array.from({ length: n }, () => r.gauss());
  if (keep.has(s.T)) out.set(s.T, x.slice());
  for (let t = s.T; t >= 1; t -= 1) {
    const sd = t > 1 && variance !== 'none' ? Math.sqrt(variance === 'beta' ? s.beta[t] : s.betaTilde[t]) : 0;
    x = x.map(v => reverseMean(s, v, t, bestEps(v, s.alphaBar[t])) + (sd ? sd * r.gauss() : 0));
    if (keep.has(t - 1)) out.set(t - 1, x.slice());
  }
  return out;
}

/* ------------------------------------------------------------------ comparing samples with the data */

let cdfTable = null;
/** Mean distance between the sorted samples and the data's quantiles (1-D Wasserstein-1). */
export function wasserstein(samples) {
  if (!cdfTable) {
    const n = 16001, lo = -4, hi = 4, dx = (hi - lo) / (n - 1), grid = [], cdf = [];
    let acc = 0;
    for (let i = 0; i < n; i += 1) { const x = lo + i * dx; acc += density(x) * dx; grid.push(x); cdf.push(acc); }
    cdfTable = { grid, cdf: cdf.map(c => c / acc) };
  }
  const { grid, cdf } = cdfTable, sorted = samples.slice().sort((a, b) => a - b);
  let j = 0, total = 0;
  sorted.forEach((value, i) => {
    const q = (i + 0.5) / sorted.length;
    while (j < cdf.length - 2 && cdf[j + 1] < q) j += 1;
    const span = cdf[j + 1] - cdf[j], f = span > 0 ? (q - cdf[j]) / span : 0;
    total += Math.abs(value - (grid[j] + f * (grid[j + 1] - grid[j])));
  });
  return total / sorted.length;
}

export const shareBelow = (values, cut = 0) => values.filter(v => v < cut).length / values.length;

/** Share of q(x_t) below zero, exactly. */
export function exactShareBelow(alphaBar, cut = 0) {
  const erf = z => {
    const s = Math.sign(z), a = Math.abs(z), t = 1 / (1 + 0.3275911 * a);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a));
  };
  return noisyParts(alphaBar).reduce((sum, [m, v], k) => sum + mixture.weights[k] * 0.5 * (1 + erf((cut - m) / Math.sqrt(2 * v))), 0);
}

/** For a T-step cosine chain: the step and point x_t where the true reverse step is most two-peaked. */
export function mostTwoPeaked(T) {
  const s = named('cosine', T);
  let best = { gap: -1, t: 1, x: 0 };
  for (let t = 1; t <= s.T; t += 1) {
    /* coarse search every 0.005, then refine on the 0.001 grid of steps_experiment.py */
    let bi = 0, bd = Infinity;
    const off = k => Math.abs(trueReverse(-4 + k * 0.001, s.alpha[t], s.alphaBar[t - 1])[0].w - 0.5);
    for (let k = 0; k <= 8000; k += 5) { const d = off(k); if (d < bd) { bd = d; bi = k; } }
    for (let k = Math.max(0, bi - 5); k <= Math.min(8000, bi + 5); k += 1) { const d = off(k); if (d < bd || (d === bd && k < bi)) { bd = d; bi = k; } }
    const bx = -4 + bi * 0.001;
    const parts = trueReverse(bx, s.alpha[t], s.alphaBar[t - 1]);
    const gap = Math.abs(parts[1].mean - parts[0].mean) / Math.sqrt(parts[0].variance);
    if (gap > best.gap) best = { gap, t, x: bx };
  }
  return best;
}

/* ------------------------------------------------------------------ the trained networks (ddpm_core.EpsNet) */

export function timeFeatures(t, T, n = 8) {
  const out = new Array(2 * n);
  for (let k = 0; k < n; k += 1) {
    const angle = t * Math.exp(-Math.log(1000) * k / n) * (1000 / T);
    out[k] = Math.sin(angle);
    out[n + k] = Math.cos(angle);
  }
  return out;
}

const silu = z => z / (1 + Math.exp(-z));

/** eps_theta(x_t, t) for one point x (an array) with saved layers [{ w, b }, ...]. */
export function epsNet(model, x, t) {
  let h = [...x, ...timeFeatures(t, model.T, model.n_freq)];
  model.layers.forEach(({ w, b }, i) => {
    const next = b.map((bias, j) => {
      let z = bias;
      const row = w[j];
      for (let k = 0; k < row.length; k += 1) z += row[k] * h[k];
      return z;
    });
    h = i < model.layers.length - 1 ? next.map(silu) : next;
  });
  return h;
}

/* ------------------------------------------------------------ computations of the labs, shared with the checks */

/** One reverse step with the best possible noise prediction, for a whole array, without allocating per point.
 *  Same arithmetic as reverseMean(s, x, t, bestEps(x, alphaBar)); sd is the fresh-noise standard deviation. */
function bestStep(s, t, x, sd, r) {
  const ab = s.alphaBar[t], [[m0, v0], [m1, v1]] = noisyParts(ab);
  const lw0 = Math.log(mixture.weights[0]) - 0.5 * Math.log(v0), lw1 = Math.log(mixture.weights[1]) - 0.5 * Math.log(v1);
  const c = s.beta[t] / Math.sqrt(1 - ab), keep = 1 / Math.sqrt(s.alpha[t]), root = Math.sqrt(1 - ab);
  for (let i = 0; i < x.length; i += 1) {
    const v = x[i], a0 = lw0 - 0.5 * (v - m0) ** 2 / v0, a1 = lw1 - 0.5 * (v - m1) ** 2 / v1;
    const top = Math.max(a0, a1), e0 = Math.exp(a0 - top), e1 = Math.exp(a1 - top);
    const sc = (e0 * (m0 - v) / v0 + e1 * (m1 - v) / v1) / (e0 + e1);
    x[i] = (v - c * (-root * sc)) * keep + (sd ? sd * r.gauss() : 0);
  }
}

/** A T-step cosine chain of DDPM's normal reverse steps (sigma^2 = beta), with the best noise prediction. */
export function gaussianChain(T, n, seed) {
  const s = named('cosine', T), r = rng(seed);
  const x = Array.from({ length: n }, () => r.gauss());
  for (let t = s.T; t >= 1; t -= 1) bestStep(s, t, x, t > 1 ? Math.sqrt(s.beta[t]) : 0, r);
  return x;
}

/** The trained network against the exact score at step t, on 121 points of [-3, 3]:
 *  rows of { x, exact: sqrt(1 - ab) * score, net: -eps_hat, d: density } and the density-weighted RMS gap. */
export function scoreRows(model, t) {
  const ab = named('linear').alphaBar[t];
  const rows = Array.from({ length: 121 }, (_, i) => {
    const x = -3 + 6 * i / 120;
    return { x, exact: Math.sqrt(1 - ab) * score(x, ab), net: -epsNet(model, [x], t)[0], d: density(x, ab) };
  });
  let num = 0, den = 0;
  rows.forEach(r => { num += r.d * (r.exact - r.net) ** 2; den += r.d; });
  return { rows, gap: Math.sqrt(num / den) };
}
