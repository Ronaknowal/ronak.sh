/* Browser models for the score-based models lesson. Plain functions, no React, so a Node
 * script can run them and print every value the lesson quotes from a lab.
 *
 * The data are the two bumps of the DDPM lesson (public/learn-code/score-sde/sde_1d.py):
 * 35% near -1 (sd 0.12) and 65% near 0.8 (sd 0.2). Time runs from t = 0 (data) to
 * t = 1 (noise). Every blurred version of the data is a mixture of normals, so its
 * density and score are exact. */

export const mixture = { weights: [0.35, 0.65], means: [-1.0, 0.8], sds: [0.12, 0.2] };

/* ------------------------------------------------------------------ the two forward SDEs */

export function ve(sigmaMin = 0.01, sigmaMax = 4) {
  const logRatio = Math.log(sigmaMax / sigmaMin);
  const sigma = t => sigmaMin * (sigmaMax / sigmaMin) ** t;
  return {
    name: 've', sigmaMin, sigmaMax, sigma, priorSd: sigmaMax,
    f: () => 0,
    g: t => sigma(t) * Math.sqrt(2 * logRatio),
    kernel: t => [1, sigma(t) ** 2 - sigmaMin ** 2],
  };
}

export function vp(betaMin = 0.1, betaMax = 20) {
  const beta = t => betaMin + t * (betaMax - betaMin);
  const integral = t => betaMin * t + 0.5 * (betaMax - betaMin) * t * t;
  return {
    name: 'vp', beta, integral, priorSd: 1,
    f: (x, t) => -0.5 * beta(t) * x,
    g: t => Math.sqrt(beta(t)),
    kernel: t => [Math.exp(-0.5 * integral(t)), 1 - Math.exp(-integral(t))],
  };
}

/** p_t as mixture parts [[mean, variance], ...]. */
export function parts(sde, t) {
  const [scale, v] = sde.kernel(t);
  return mixture.means.map((m, k) => [scale * m, scale * scale * mixture.sds[k] ** 2 + v]);
}

/** Parts of the data blurred by N(0, sigma^2): q_sigma of Song and Ermon. */
export const blurredParts = sigma => mixture.means.map((m, k) => [m, mixture.sds[k] ** 2 + sigma * sigma]);

const normal = (x, mean, variance) => Math.exp(-0.5 * (x - mean) ** 2 / variance) / Math.sqrt(2 * Math.PI * variance);

export const mixDensity = (p, x) => p.reduce((sum, [m, v], k) => sum + mixture.weights[k] * normal(x, m, v), 0);

/** d/dx log of a two-part mixture as a fast function of x, computed in log space so it never
 * divides 0 by 0 far from both parts. */
export function scoreOf(p) {
  const [[m0, v0], [m1, v1]] = p;
  const c0 = Math.log(mixture.weights[0]) - 0.5 * Math.log(v0), c1 = Math.log(mixture.weights[1]) - 0.5 * Math.log(v1);
  return x => {
    const a = c0 - 0.5 * (x - m0) * (x - m0) / v0, b = c1 - 0.5 * (x - m1) * (x - m1) / v1;
    const s0 = (m0 - x) / v0, s1 = (m1 - x) / v1;
    if (a >= b) { const e = Math.exp(b - a); return (s0 + e * s1) / (1 + e); }
    const e = Math.exp(a - b);
    return (e * s0 + s1) / (1 + e);
  };
}
export const mixScore = (p, x) => scoreOf(p)(x);

export const density = (sde, x, t) => mixDensity(parts(sde, t), x);
export const dataDensity = x => mixDensity(blurredParts(0), x);
export const dataMean = mixture.weights.reduce((a, w, k) => a + w * mixture.means[k], 0);
export const dataVariance = mixture.weights.reduce((a, w, k) => a + w * (mixture.sds[k] ** 2 + mixture.means[k] ** 2), 0) - dataMean ** 2;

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

/** n draws from the data. */
export function drawData(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const k = r.uniform() < mixture.weights[0] ? 0 : 1;
    return mixture.means[k] + mixture.sds[k] * r.gauss();
  });
}

/* ------------------------------------------------------------------ Langevin dynamics (section 3) */

export const ncsnSigmas = Array.from({ length: 10 }, (_, i) => 4 * (0.01 / 4) ** (i / 9));

/** The three runs of the Langevin lab, each ten blocks of `steps` steps from the same uniform start.
 * 'data': the data's own score, step 0.001. 'one': the score of q_4 only, step 3.2.
 * 'annealed': Algorithm 1, one block per noise level. Returns { blocks: [{ sigma, step }], after }. */
export function langevinRun(mode, steps = 100, n = 4000, seed = 3) {
  const last = ncsnSigmas[ncsnSigmas.length - 1];
  const blocks = ncsnSigmas.map(sigma => (mode === 'data' ? { sigma: 0, step: 1e-3 }
    : mode === 'one' ? { sigma: ncsnSigmas[0], step: 2e-5 * ncsnSigmas[0] ** 2 / last ** 2 }
      : { sigma, step: 2e-5 * sigma * sigma / (last * last) }));
  const r = rng(seed);
  const x = Array.from({ length: n }, () => -3 + 6 * r.uniform());
  const after = [x.slice()];
  for (const { sigma, step } of blocks) {
    const score = scoreOf(blurredParts(sigma)), root = Math.sqrt(step);
    for (let s = 0; s < steps; s += 1) for (let j = 0; j < n; j += 1) x[j] += 0.5 * step * score(x[j]) + root * r.gauss();
    after.push(x.slice());
  }
  return { blocks, after };
}

/** Forward SDE: n data points pushed through Euler-Maruyama with `steps` steps; states every `every` steps. */
export function forwardRun(sde, n, seed, steps = 500, every = 10) {
  const g = rng(seed + 100);
  const x = drawData(n, seed), out = [x.slice()];
  const h = 1 / steps;
  for (let k = 0; k < steps; k += 1) {
    const t = k * h, root = sde.g(t) * Math.sqrt(h);
    for (let j = 0; j < n; j += 1) x[j] += sde.f(x[j], t) * h + root * g.gauss();
    if ((k + 1) % every === 0) out.push(x.slice());
  }
  return out;
}

/* ------------------------------------------------------------------ reverse-time samplers (sections 6 and 8) */

/** One run from t = 1 to 0 in n steps. kind: 'sde' | 'pc' | 'ode'.
 * start: 'prior' (N(0, priorSd^2)) or 'exact' (the true p_1). Keeps the states at every step in `keepEvery`. */
export function sampler(sde, kind, n, count, seed, { start = 'prior', r = 0.16, keep = 12, stratified = false } = {}) {
  const g = rng(seed);
  let x;
  if (stratified) {
    /* evenly spaced quantiles of the starting distribution, so that the start carries no sampling noise */
    const p1 = parts(sde, 1);
    x = Array.from({ length: count }, (_, j) => {
      const u = (j + 0.5) / count;
      if (start !== 'exact') return sde.priorSd * normalQuantile(u);
      let a = -60, b = 60;
      for (let k = 0; k < 60; k += 1) { const c = (a + b) / 2; if (mixCdf(p1, c) < u) a = c; else b = c; }
      return (a + b) / 2;
    });
  } else if (start === 'exact') {
    const [scale, v] = sde.kernel(1);
    x = drawData(count, seed + 1).map(d => scale * d + Math.sqrt(v) * g.gauss());
  } else x = Array.from({ length: count }, () => sde.priorSd * g.gauss());
  const paths = [x.slice(0, keep)], times = [1], count2 = x.length;
  for (let i = 0; i < n; i += 1) {
    const t = 1 - i / n, h = 1 / n, next = 1 - (i + 1) / n, score = scoreOf(parts(sde, t)), gt = sde.g(t);
    const pull = kind === 'ode' ? 0.5 * gt * gt : gt * gt;
    for (let j = 0; j < count2; j += 1) x[j] -= (sde.f(x[j], t) - pull * score(x[j])) * h;
    if (kind !== 'ode' && i < n - 1) {
      const root = gt * Math.sqrt(h);
      for (let j = 0; j < count2; j += 1) x[j] += root * g.gauss();
      if (kind === 'pc') {
        const nextScore = scoreOf(parts(sde, next)), z = new Float64Array(count2), s = new Float64Array(count2);
        let zAbs = 0, sAbs = 0;
        for (let j = 0; j < count2; j += 1) { z[j] = g.gauss(); s[j] = nextScore(x[j]); zAbs += Math.abs(z[j]); sAbs += Math.abs(s[j]); }
        /* Song et al.'s step size 2 (r |z| / |s|)^2, with the norms averaged over the batch */
        const eps = 2 * (r * zAbs / sAbs) ** 2, root2 = Math.sqrt(2 * eps);
        for (let j = 0; j < count2; j += 1) x[j] += eps * s[j] + root2 * z[j];
      }
    }
    paths.push(x.slice(0, keep));
    times.push(next);
  }
  return { samples: x, paths, times };
}

/* ------------------------------------------------------------------ yardsticks */

/** erf to about 1e-7 (Abramowitz and Stegun 7.1.26). */
export function erf(x) {
  const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

export const mixCdf = (p, x) => p.reduce((sum, [m, v], k) => sum + mixture.weights[k] * 0.5 * (1 + erf((x - m) / Math.sqrt(2 * v))), 0);

export function dataCdf(x) {
  return mixture.means.reduce((sum, m, k) => sum + mixture.weights[k] * 0.5 * (1 + erf((x - m) / (Math.SQRT2 * mixture.sds[k]))), 0);
}

export const shareBelow = values => values.filter(v => v < 0).length / values.length;
export const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

/** Wasserstein-1 distance from the samples to the data: area between the two CDFs on [-4, 4]. */
export function wasserstein(values) {
  if (values.some(v => !Number.isFinite(v))) return Infinity;
  const sorted = values.slice().sort((a, b) => a - b), n = sorted.length;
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
export function histogram(values, lo = -3, hi = 3, bin = 0.1) {
  const n = Math.round((hi - lo) / bin), counts = new Array(n).fill(0);
  values.forEach(v => { const i = Math.floor((v - lo) / bin); if (i >= 0 && i < n) counts[i] += 1; });
  return counts.map((c, i) => [lo + i * bin, c / values.length / bin]);
}

/** The probability-flow ODE's trajectory from x(1) = x1, by RK4 with `n` steps (for drawings). */
export function flowPath(sde, x1, n = 200) {
  const v = (x, t) => sde.f(x, t) - 0.5 * sde.g(t) ** 2 * mixScore(parts(sde, t), x);
  const out = [[1, x1]];
  let x = x1;
  for (let i = 0; i < n; i += 1) {
    const t = 1 - i / n, h = -1 / n;
    const k1 = v(x, t), k2 = v(x + 0.5 * h * k1, t + 0.5 * h), k3 = v(x + 0.5 * h * k2, t + 0.5 * h), k4 = v(x + h * k3, t + h);
    x += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
    out.push([t + h, x]);
  }
  return out;
}

/** Standard normal quantile (Acklam's rational approximation, about 1e-9). */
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
