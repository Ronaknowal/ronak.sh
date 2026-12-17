// Browser model for "Generative Modelling: Density, Likelihood & Sampling".
// It mirrors commute_common.py (public/learn-code/generative-foundations/): the same
// formulas for the normal and mixture densities, ancestral sampling from fixed noise,
// k-nearest-neighbour fidelity and coverage, and the two KL objectives on a grid.
import { GENFOUND_DATA } from './genfound-data.js';

export const ROUTES = ['bike', 'bus', 'train'];
export const TRUE_WEIGHTS = [0.5, 0.3, 0.2];
export const TRUE_MEANS = [18, 34, 52];
export const TRUE_SDS = [3, 4, 5];
const LOG_2PI = Math.log(2 * Math.PI);

export const normalLogpdf = (x, mean, sd) => {
  const z = (x - mean) / sd;
  return -0.5 * z * z - Math.log(sd) - 0.5 * LOG_2PI;
};

export function logSumExp(values) {
  let m = -Infinity;
  for (const v of values) if (v > m) m = v;
  if (!Number.isFinite(m)) return m;
  let s = 0;
  for (const v of values) s += Math.exp(v - m);
  return m + Math.log(s);
}

/** log p(x) for a normal mixture; weights may contain zeros. */
export const mixtureLogpdf = (x, weights, means, sds) =>
  logSumExp(weights.map((w, k) => (w > 0 ? Math.log(w) + normalLogpdf(x, means[k], sds[k]) : -Infinity)));

export const mixturePdf = (x, weights, means, sds) => Math.exp(mixtureLogpdf(x, weights, means, sds));

/** p(route | x) by Bayes' rule. */
export function routePosterior(x, weights, means, sds) {
  const joint = weights.map((w, k) => (w > 0 ? Math.log(w) + normalLogpdf(x, means[k], sds[k]) : -Infinity));
  const total = logSumExp(joint);
  return joint.map(j => Math.exp(j - total));
}

/** Ancestral sampling of the fixed noise pairs: u picks the route, eps sets the minutes. */
export function sampleMixture(weights, means, sds, u = GENFOUND_DATA.noiseU, eps = GENFOUND_DATA.noiseEps) {
  const edges = [];
  let c = 0;
  for (let k = 0; k < weights.length - 1; k += 1) { c += weights[k]; edges.push(c); }
  return u.map((ui, i) => {
    let z = 0;
    while (z < edges.length && ui >= edges[z]) z += 1;
    return { route: z, x: means[z] + sds[z] * eps[i] };
  });
}

/** Normalise non-negative weights; all zeros falls back to equal weights. */
export function normalise(raw) {
  const s = raw.reduce((a, b) => a + b, 0);
  return s > 0 ? raw.map(v => v / s) : raw.map(() => 1 / raw.length);
}

export const meanLogLik = (points, logp) => points.reduce((a, x) => a + logp(x), 0) / points.length;

function kthRadius(points, k) {
  return points.map(p => {
    const d = points.map(q => Math.abs(p - q)).sort((a, b) => a - b);
    return d[k];
  });
}

/** Improved precision (fidelity) and recall (coverage), Kynkäänniemi et al. 2019, in 1-D. */
export function fidelityCoverage(real, generated, k = 3) {
  const rr = kthRadius(real, k), rg = kthRadius(generated, k);
  const fid = generated.filter(g => real.some((r, i) => Math.abs(g - r) <= rr[i])).length / generated.length;
  const cov = real.filter(r => generated.some((g, i) => Math.abs(r - g) <= rg[i])).length / real.length;
  return { fidelity: fid, coverage: cov, realRadius: rr, generatedRadius: rg };
}

/** Everything the weights and spread labs show for one model. */
export function evaluateModel(weights, spread = 1) {
  const sds = TRUE_SDS.map(s => s * spread);
  const logp = x => mixtureLogpdf(x, weights, TRUE_MEANS, sds);
  const samples = sampleMixture(weights, TRUE_MEANS, sds);
  const fc = fidelityCoverage(GENFOUND_DATA.heldOut, samples.map(s => s.x));
  return { weights, sds, logp, samples, heldOutLogLik: meanLogLik(GENFOUND_DATA.heldOut, logp), ...fc };
}

// The two objectives for one normal q(x) = N(mu, sd^2) against the commute distribution p.
const GRID_LO = -40, GRID_HI = 140, GRID_N = 3601;
const GRID_STEP = (GRID_HI - GRID_LO) / (GRID_N - 1);
let gridCache = null;
function grid() {
  if (!gridCache) {
    const x = Array.from({ length: GRID_N }, (_, i) => GRID_LO + i * GRID_STEP);
    const logP = x.map(v => mixtureLogpdf(v, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS));
    gridCache = { x, logP, p: logP.map(Math.exp) };
  }
  return gridCache;
}

export function forwardKl(mu, sd) {
  const { x, logP, p } = grid();
  let s = 0;
  for (let i = 0; i < x.length; i += 1) if (p[i] > 0) s += p[i] * (logP[i] - normalLogpdf(x[i], mu, sd));
  return s * GRID_STEP;
}

export function reverseKl(mu, sd) {
  const { x, logP } = grid();
  let s = 0;
  for (let i = 0; i < x.length; i += 1) {
    const lq = normalLogpdf(x[i], mu, sd);
    const q = Math.exp(lq);
    if (q > 0) s += q * (lq - logP[i]);
  }
  return s * GRID_STEP;
}
