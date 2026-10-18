// Pure models for the Itô reading-flow lesson. Analytic laws are exact for the stated
// SDEs; seeded paths are synthetic examples from the browser generator `normalSource`,
// whose stream differs from Python's random module.
import { normalSource } from './ito-sde-models.js';

const freeze = value => Object.freeze(value);

// Seeded Brownian increments on a grid of any length (the retained helper stops at 512).
export function gridIncrements(seed, steps, horizon) {
  const normal = normalSource(seed), sd = Math.sqrt(horizon / steps);
  return Array.from({ length: steps }, () => sd * normal());
}
export function cumulative(increments, start = 0) {
  const out = [start];
  for (const dw of increments) out.push(out.at(-1) + dw);
  return out;
}
export function groupSums(increments, size) {
  const out = [];
  for (let i = 0; i < increments.length; i += size) {
    let s = 0;
    for (let j = i; j < i + size; j += 1) s += increments[j];
    out.push(s);
  }
  return out;
}

// §1 D01–D03: one step and a four-step trace of X += a h + b dW.
export function eulerTrace({ x0 = 1, a = 0.3, b = 0.8, h = 0.25, increments = [0.5, -0.25, 0.75, -0.5] } = {}) {
  const states = [x0];
  for (const dw of increments) states.push(states.at(-1) + a * h + b * dw);
  return freeze({ states, drift: a * h, noise: increments.map(dw => b * dw) });
}

// §1 D59: an ensemble of histories for constant coefficients, plus the 1.96 envelope.
export function ensembleFan({ seed = 21, count = 24, steps = 64, a = 0.3, b = 0.8, x0 = 1, horizon = 1 } = {}) {
  const normal = normalSource(seed), h = horizon / steps;
  const paths = Array.from({ length: count }, () => {
    const path = [x0];
    for (let k = 0; k < steps; k += 1) path.push(path.at(-1) + a * h + b * Math.sqrt(h) * normal());
    return path;
  });
  const times = Array.from({ length: steps + 1 }, (_, k) => k * h);
  let lo = Infinity, hi = -Infinity;
  for (const path of paths) for (const v of path) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const bandLo = x0 + a * horizon - 1.96 * b * Math.sqrt(horizon), bandHi = x0 + a * horizon + 1.96 * b * Math.sqrt(horizon);
  const window = [Math.floor(Math.min(lo, bandLo) * 2) / 2, Math.ceil(Math.max(hi, bandHi) * 2) / 2];
  return freeze({ paths, times, window, meanAtEnd: x0 + a * horizon, bandLo, bandHi });
}

// §2 D09 / C15: Brownian value at the middle of an interval, given both endpoints.
export function conditionalMidpoint(left, right, h, z) {
  const mean = (left + right) / 2, sd = Math.sqrt(h) / 2;
  return freeze({ mean, sd, value: mean + sd * z, first: (right - left) / 2 + sd * z, second: (right - left) / 2 - sd * z });
}

// §2 D06: realized quadratic variation on nested grids of one fine path.
export function nestedQuadratic(seed = 5, finest = 256, horizon = 1) {
  const fine = gridIncrements(seed, finest, horizon);
  return freeze([4, 16, 64, 256].filter(n => n <= finest).map(n => {
    const coarse = groupSums(fine, finest / n);
    return { n, q: coarse.reduce((s, d) => s + d * d, 0), sd: Math.sqrt(2 / n) * horizon };
  }));
}

// §6 D58 / L17: one path, three readings of dX = a X dt + s X dW.
export function wongZakai({ seed = 7, finest = 4096, horizon = 2, a = 0.1, s = 0.8, x0 = 1, n = 64 } = {}) {
  const fine = gridIncrements(seed, finest, horizon);
  const coarse = groupSums(fine, finest / n), h = horizon / n;
  let em = x0, heun = x0, w = 0;
  const rows = [{ t: 0, w: 0, em, heun, ito: x0, strat: x0 }];
  coarse.forEach((dw, k) => {
    em = em + a * em * h + s * em * dw;
    const predicted = heun + a * heun * h + s * heun * dw;
    heun = heun + 0.5 * a * (heun + predicted) * h + 0.5 * s * (heun + predicted) * dw;
    w += dw;
    const t = (k + 1) * h;
    rows.push({ t, w, em, heun, ito: x0 * Math.exp((a - s * s / 2) * t + s * w), strat: x0 * Math.exp(a * t + s * w) });
  });
  const fineRows = cumulative(fine).map((value, k) => ({ t: k * horizon / finest, w: value }));
  const last = rows.at(-1);
  return freeze({ rows, fineRows, n, emError: last.em - last.ito, heunError: last.heun - last.strat });
}

// §8 D44 / L11: mean-square factors for dX = -lam X dt + sig X dW (lam >= 0).
export function emMeanSquareFactor(lam, sig, h) { return (1 - lam * h) ** 2 + sig * sig * h; }

// §9 D55–D56 / L15: Langevin and the unadjusted Langevin algorithm.
export function ulaVariance(h, s2 = 1) {
  // 2h/(1 − (1 − h/s2)²) simplifies to 2·s2/(2 − h/s2), which also gives the limit s2 as h → 0.
  const u = h / s2;
  return u < 0 || u >= 2 ? Infinity : 2 * s2 / (2 - u);
}
export function normalDensity(x, mean, variance) {
  return Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);
}
export const DOUBLE_WELL_Z = 1.9737321500898237;
export function doubleWellDensity(x) { return Math.exp(-((x * x - 1) ** 2)) / DOUBLE_WELL_Z; }

// §10 D57 / D60 / L16: VP SDE dX = -beta X/2 dt + sqrt(beta) dW from data N(m0, s0^2).
export const VP = freeze({ m0: 2, s0: 0.5, beta: 2, horizon: 2 });
export function vpMarginal(t, { m0, s0, beta } = VP) {
  const decay = Math.exp(-beta * t);
  return freeze({ mean: m0 * Math.exp(-beta * t / 2), variance: s0 * s0 * decay + 1 - decay });
}
export function vpScore(x, t, params = VP) {
  const { mean, variance } = vpMarginal(t, params);
  return -(x - mean) / variance;
}
// Velocity of the continuity form, f - g^2/2 * score, in forward-time notation.
export function flowVelocity(x, t, params = VP) { return -params.beta * x / 2 - params.beta / 2 * vpScore(x, t, params); }
export function reverseTargets(start, params = VP) {
  const { m0, s0, beta, horizon } = params, end = vpMarginal(horizon, params);
  const g = Math.exp(-beta * horizon / 2) * s0 * s0 / end.variance, f = s0 / Math.sqrt(end.variance);
  return freeze({
    sde: { mean: m0 + g * (start.mean - end.mean), variance: s0 * s0 + g * g * (start.variance - end.variance), factor: g },
    ode: { mean: m0 + f * (start.mean - end.mean), variance: s0 * s0 * start.variance / end.variance, factor: f },
  });
}
// One reverse trajectory from a given terminal value (fixed fine step), for drawing.
export function reverseTrajectory(xT, process, { seed = 3, steps = 512 } = {}, params = VP) {
  const { beta, horizon } = params, h = horizon / steps, normal = normalSource(seed);
  let x = xT;
  const rows = [{ t: horizon, x }];
  for (let k = 0; k < steps; k += 1) {
    const t = horizon - k * h, weight = process === 'sde' ? 1 : 0.5;
    x = x + h * (beta * x / 2 + weight * beta * vpScore(x, t, params));   // moving from t to t - h
    if (process === 'sde') x += Math.sqrt(beta * h) * normal();
    rows.push({ t: t - h, x });
  }
  return freeze(rows);
}
// Bounded Monte Carlo check for one (process, start law) pair.
export function reverseSample({ process = 'ode', start = 'exact', samples = 2000, steps = 512, seed = 13 } = {}, params = VP) {
  const { beta, horizon } = params, end = vpMarginal(horizon, params);
  const law = start === 'exact' ? { mean: end.mean, variance: end.variance } : { mean: 0, variance: 1 };
  const normal = normalSource(seed), h = horizon / steps, weight = process === 'sde' ? 1 : 0.5;
  let mean = 0, m2 = 0;
  for (let i = 1; i <= samples; i += 1) {
    let x = law.mean + Math.sqrt(law.variance) * normal();
    for (let k = 0; k < steps; k += 1) {
      const t = horizon - k * h;
      x = x + h * (beta * x / 2 + weight * beta * vpScore(x, t, params));
      if (process === 'sde') x += Math.sqrt(beta * h) * normal();
    }
    const d = x - mean;
    mean += d / i;
    m2 += d * (x - mean);
  }
  const variance = m2 / (samples - 1), target = reverseTargets(law, params)[process];
  return freeze({ mean, variance, meanSE: Math.sqrt(variance / samples), varianceSE: variance * Math.sqrt(2 / (samples - 1)), target, law });
}

// §9 D49 / L12: backward answer u = E[X_T^2 | X_t = x] for OU with theta = eta = 1, m = 0.
export function ouBackwardSquare(x, tau) {
  const mean = Math.exp(-tau) * x, variance = (1 - Math.exp(-2 * tau)) / 2;
  return freeze({ mean, variance, value: mean * mean + variance });
}

// §9 D50 / L13: constant-drift probability tilt on a horizon T.
export function tiltWeight(w, c, horizon) { return Math.exp(c * w - c * c * horizon / 2); }
