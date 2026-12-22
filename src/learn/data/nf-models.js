/* Browser versions of the normalizing-flows lesson's models. The programmes under
 * public/learn-code/normalizing-flows/ do the training; these functions only evaluate. */

export const normalPdf = (x, mean = 0, sd = 1) => Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

/** 1 - Phi(x) for x >= 0, relative error about 1e-7 (a Chebyshev fit of erfc). */
function upperTail(x) {
  const z = x / Math.SQRT2, t = 1 / (1 + 0.5 * z);
  const c = [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
  let p = 0;
  for (let i = c.length - 1; i >= 0; i -= 1) p = p * t + c[i];
  return 0.5 * t * Math.exp(-z * z + p);
}
export const normalCdf = x => (x >= 0 ? 1 - upperTail(x) : upperTail(-x));

/* ---- one dimension: three increasing maps x = g(z) with their slopes ---- */
export const MAPS = {
  exp: { g: Math.exp, slope: Math.exp, inverse: Math.log, low: 0 },
  line: { g: z => 1 + 2 * z, slope: () => 2, inverse: x => (x - 1) / 2, low: -Infinity },
  bend: { g: z => z + 0.8 * Math.tanh(3 * z), slope: z => 1 + 2.4 / Math.cosh(3 * z) ** 2, inverse: null, low: -Infinity },
};
/** z with g(z) = x, by bisection. */
export function solveIncreasing(g, x, lo, hi) {
  for (let i = 0; i < 70; i += 1) { const mid = (lo + hi) / 2; if (g(mid) < x) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/* ---- two peaks at -m and m, each with spread sd ---- */
export const PEAK_SD = 0.3;
export const twoPeaks = (x, m, sd = PEAK_SD) => 0.5 * normalPdf(x, -m, sd) + 0.5 * normalPdf(x, m, sd);
const twoPeaksCdf = (x, m, sd = PEAK_SD) => 0.5 * normalCdf((x + m) / sd) + 0.5 * normalCdf((x - m) / sd);
/** The increasing map from N(0, 1) to the two peaks. Odd, so only z >= 0 is solved. */
export function toTwoPeaks(z, m, sd = PEAK_SD) {
  if (z === 0) return 0;
  return Math.sign(z) * solveIncreasing(x => twoPeaksCdf(x, m, sd), normalCdf(Math.abs(z)), 0, m + 8 * sd);
}
export const middleSlope = (m, sd = PEAK_SD) => normalPdf(0) / twoPeaks(0, m, sd);

/* ---- the trained coupling flow on the plane (plane_flow.json) ---- */
const affine = (W, b, v) => W.map((row, i) => row.reduce((sum, w, j) => sum + w * v[j], b[i]));
/** The scale s and shift t a layer applies to its changed coordinate, from the kept one. */
function scaleShift(layer, kept) {
  const input = layer.keep === 0 ? [kept, 0] : [0, kept], i = 1 - layer.keep;
  const h1 = affine(layer.W[0], layer.b[0], input).map(Math.tanh), h2 = affine(layer.W[1], layer.b[1], h1).map(Math.tanh);
  const out = affine(layer.W[2], layer.b[2], h2);
  return [layer.scale[i] * Math.tanh(out[i]), out[2 + i]];
}
/** x -> the state after the first `count` layers, with the summed log-determinant. */
export function towardsNoise(layers, x, count = layers.length) {
  const v = [...x];
  let logdet = 0;
  for (let k = 0; k < count; k += 1) {
    const [s, t] = scaleShift(layers[k], v[layers[k].keep]), i = 1 - layers[k].keep;
    v[i] = v[i] * Math.exp(s) + t;
    logdet += s;
  }
  return { v, logdet };
}
export function towardsData(layers, z) {
  const v = [...z];
  for (let k = layers.length - 1; k >= 0; k -= 1) {
    const [s, t] = scaleShift(layers[k], v[layers[k].keep]), i = 1 - layers[k].keep;
    v[i] = (v[i] - t) * Math.exp(-s);
  }
  return v;
}
export const logNormal2 = z => -0.5 * (z[0] ** 2 + z[1] ** 2) - Math.log(2 * Math.PI);
export function flowDensity(layers, x) {
  const { v, logdet } = towardsNoise(layers, x);
  return Math.exp(logNormal2(v) + logdet);
}

/** The two crescents' true density: normal bumps averaged along both arcs. */
const ARC = Array.from({ length: 160 }, (_, i) => { const a = (i + 0.5) * Math.PI / 160; return [Math.cos(a) - 0.5, Math.sin(a) - 0.25]; });
export function crescentDensity([x, y], sd) {
  let sum = 0;
  for (const [a, b] of ARC) sum += Math.exp(-0.5 * ((x - a) ** 2 + (y - b) ** 2) / sd ** 2) + Math.exp(-0.5 * ((x + a) ** 2 + (y + b) ** 2) / sd ** 2);
  return sum / (2 * ARC.length * 2 * Math.PI * sd ** 2);
}
