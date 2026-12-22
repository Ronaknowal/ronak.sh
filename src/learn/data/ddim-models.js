/* Browser models for the DDIM lesson. Plain functions, no React, so a Node script can run
 * them and print every value the lesson quotes from a lab. They reuse the DDPM lesson's
 * models (schedules, the two-bump data and its best possible noise prediction).
 *
 * Steps are numbered as in public/learn-code/ddim/ddim_core.py: t = 1..T, alphaBar[0] = 1. */

import { bestEps, drawData, exactShareBelow, named, rng, shareBelow, wasserstein } from './ddpm-models.js';

export { density, exactShareBelow, shareBelow, wasserstein } from './ddpm-models.js';

export const linear = () => named('linear');

/** sigma_t(eta) for a step from t down to prev: eta * sqrt((1 - ab_prev)/(1 - ab_t)) * sqrt(1 - ab_t/ab_prev). */
export function sigmaEta(abT, abPrev, eta) {
  return eta * Math.sqrt((1 - abPrev) / (1 - abT) * (1 - abT / abPrev));
}

/** The S steps a sampler visits, from last to first: T, T - T/S, ..., T/S (rounded), as timesteps(T, S) in ddim_core.py. */
export function timesteps(T, S) {
  return Array.from({ length: S }, (_, k) => Math.round(T - k * T / S));
}

/* ------------------------------------------------------------ section 1: the forward family */

/** The non-Markovian forward process built downwards from x_T. Returns the states at the steps in `keep`
 *  and the starting values x_0, so that the noise in each state can be read back. */
export function forwardFamily(eta, n = 2000, seed = 11, keep = null) {
  const s = linear(), r = rng(seed + Math.round(eta * 100)), x0 = drawData(n, seed);
  const out = new Map();
  let x = x0.map(v => Math.sqrt(s.alphaBar[s.T]) * v + Math.sqrt(1 - s.alphaBar[s.T]) * r.gauss());
  if (!keep || keep.has(s.T)) out.set(s.T, x.slice());
  for (let t = s.T; t >= 1; t -= 1) {
    const prev = t - 1;
    if (prev === 0) { x = x0.slice(); } else {
      const sd = sigmaEta(s.alphaBar[t], s.alphaBar[prev], eta), keepNoise = Math.sqrt(1 - s.alphaBar[prev] - sd * sd);
      const a = Math.sqrt(s.alphaBar[t]), b = Math.sqrt(1 - s.alphaBar[t]), c = Math.sqrt(s.alphaBar[prev]);
      x = x.map((v, i) => c * x0[i] + keepNoise * (v - a * x0[i]) / b + (sd ? sd * r.gauss() : 0));
    }
    if (!keep || keep.has(prev)) out.set(prev, x.slice());
  }
  return { states: out, x0 };
}

/** Correlation between the noise a path carries at step t and at step t2 (eps = (x - sqrt(ab) x0)/sqrt(1 - ab)). */
export function noiseCorrelation(family, t, t2) {
  const s = linear(), { states, x0 } = family;
  const read = k => states.get(k).map((v, i) => (v - Math.sqrt(s.alphaBar[k]) * x0[i]) / Math.sqrt(1 - s.alphaBar[k]));
  const a = read(t), b = read(t2), n = a.length;
  const ma = a.reduce((p, v) => p + v, 0) / n, mb = b.reduce((p, v) => p + v, 0) / n;
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < n; i += 1) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
  return sab / Math.sqrt(saa * sbb);
}

/* ------------------------------------------------------------ sampling with the best possible noise prediction */

/** One generalised step for a whole array with the best possible noise prediction, in place. */
function stepAll(x, t, prev, eta, r) {
  const s = linear(), abT = s.alphaBar[t], abP = s.alphaBar[prev];
  const sd = prev > 0 ? sigmaEta(abT, abP, eta) : 0, keepNoise = Math.sqrt(1 - abP - sd * sd);
  for (let i = 0; i < x.length; i += 1) {
    const e = bestEps(x[i], abT), x0 = (x[i] - Math.sqrt(1 - abT) * e) / Math.sqrt(abT);
    x[i] = Math.sqrt(abP) * x0 + keepNoise * e + (sd ? sd * r.gauss() : 0);
  }
}

/** The n starting values of the sampler lab: the quantiles (k + 0.5) / n of N(0, 1), so that the
 *  start is spread exactly like a standard normal and differences come from the sampler alone. */
const startCache = new Map();
export function evenStarts(n) {
  if (!startCache.has(n)) {
    const cdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
    startCache.set(n, Array.from({ length: n }, (_, k) => {
      const p = (k + 0.5) / n;
      let lo = -7, hi = 7;
      for (let i = 0; i < 50; i += 1) { const mid = (lo + hi) / 2; if (cdf(mid) < p) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }));
  }
  return startCache.get(n);
}
function erf(z) {
  const sign = Math.sign(z), a = Math.abs(z), t = 1 / (1 + 0.3275911 * a);
  return sign * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a));
}

/** S evenly spaced steps with fresh noise eta, from the n starting values of evenStarts(n).
 *  Returns the final samples and, for `traced` samples spread over the start, their value at every visited step. */
export function ddimChain(S, eta, n = 8000, seed = 5, traced = 12) {
  const s = linear(), steps = timesteps(s.T, S), r = rng(seed);
  const x = evenStarts(n).slice();
  const pick = Array.from({ length: traced }, (_, i) => Math.floor((i + 0.5) * n / traced));
  const paths = pick.map(i => [[s.T, x[i]]]);
  steps.forEach((t, k) => {
    const prev = k + 1 < steps.length ? steps[k + 1] : 0;
    stepAll(x, t, prev, eta, r);
    paths.forEach((p, i) => p.push([prev, x[pick[i]]]));
  });
  return { samples: x, paths, steps };
}

/** The deterministic sampler (eta = 0, S steps) applied to given starting values. */
export function ddimMap(starts, S) {
  const s = linear(), steps = timesteps(s.T, S), x = starts.slice();
  steps.forEach((t, k) => stepAll(x, t, k + 1 < steps.length ? steps[k + 1] : 0, 0, null));
  return x;
}

/** The stochastic sampler with eta = 1 from each given start, one fresh-noise draw each. */
export function ddimNoisy(starts, S, seed = 9) {
  const s = linear(), steps = timesteps(s.T, S), x = starts.slice(), r = rng(seed);
  steps.forEach((t, k) => stepAll(x, t, k + 1 < steps.length ? steps[k + 1] : 0, 1, r));
  return x;
}

/** x_0 = F_data^-1(F_T(x_T)): where an order-keeping map from q(x_T) to the data must send x_T. */
export function quantileMap(xT) {
  const p = exactShareBelow(linear().alphaBar[1000], xT);
  let lo = -4, hi = 4;
  for (let i = 0; i < 60; i += 1) { const mid = (lo + hi) / 2; if (exactShareBelow(1, mid) < p) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/* ------------------------------------------------------------ the scaled coordinates of the ODE view */

/** rho_t = sqrt((1 - ab_t) / ab_t), the noise-to-signal ratio of standard deviations. */
export const rhoAt = t => { const ab = linear().alphaBar[t]; return Math.sqrt((1 - ab) / ab); };

/** Paths in (rho, xbar = x / sqrt(ab)) for the given starts: every step of an S-step deterministic run. */
export function scaledPaths(starts, S) {
  const s = linear(), steps = timesteps(s.T, S), x = starts.slice();
  const paths = starts.map(v => [[rhoAt(s.T), v / Math.sqrt(s.alphaBar[s.T])]]);
  steps.forEach((t, k) => {
    const prev = k + 1 < steps.length ? steps[k + 1] : 0;
    stepAll(x, t, prev, 0, null);
    paths.forEach((p, i) => p.push([prev ? rhoAt(prev) : 0, x[i] / Math.sqrt(s.alphaBar[prev])]));
  });
  return paths;
}

/** Starting values at the quantiles (k + 0.5) / n of q(x_T), so the traced paths spread over the data. */
export function spreadStarts(n) {
  const ab = linear().alphaBar[1000];
  return Array.from({ length: n }, (_, k) => {
    const p = (k + 0.5) / n;
    let lo = -5, hi = 5;
    for (let i = 0; i < 60; i += 1) { const mid = (lo + hi) / 2; if (exactShareBelow(ab, mid) < p) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  });
}

export const summary = samples => ({ share: shareBelow(samples), w1: wasserstein(samples) });
