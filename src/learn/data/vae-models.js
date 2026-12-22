/* Models of the VAE lesson, run in the browser.
 *
 * The traffic model is the one of the generative-modelling lesson: z ~ N(0, 1) and
 * x | z ~ N(30 exp(0.3 z), 2^2). Its exact posterior and marginal come from a grid over z,
 * as in vae_common.py. The ring and digit models evaluate weights saved by the lesson's
 * programmes (vae_torch.py, vae_digits.py). */

const LOG_2PI = Math.log(2 * Math.PI);
export const TRAFFIC = { A: 30, B: 0.3, NOISE: 2 };

export const normalLogPdf = (x, mean, sd) => -0.5 * LOG_2PI - Math.log(sd) - 0.5 * ((x - mean) / sd) ** 2;
export const trafficMean = z => TRAFFIC.A * Math.exp(TRAFFIC.B * z);
export const logLik = (x, z) => normalLogPdf(x, trafficMean(z), TRAFFIC.NOISE);
export const logJoint = (x, z) => normalLogPdf(z, 0, 1) + logLik(x, z);

/* A grid over z fine enough for the narrow posteriors of long commutes (sd about 0.06). */
const Z0 = -6, Z1 = 6, NZ = 24001, DZ = (Z1 - Z0) / (NZ - 1);
const zAt = i => Z0 + i * DZ;

export function logMarginal(x) {
  let top = -Infinity;
  for (let i = 0; i < NZ; i += 1) top = Math.max(top, logJoint(x, zAt(i)));
  let sum = 0;
  for (let i = 0; i < NZ; i += 1) sum += Math.exp(logJoint(x, zAt(i)) - top);
  return top + Math.log(sum * DZ);
}

/** Exact posterior density p(z | x) at z. */
export const posteriorDensity = (x, z, logPx) => Math.exp(logJoint(x, z) - logPx);

/** KL(N(m, s^2) || N(0, 1)), the closed form. */
export const klToStandard = (m, s) => 0.5 * (m * m + s * s - 1 - 2 * Math.log(s));

/**
 * The parts of the ELBO for q = N(m, s^2), by quadrature over q's own standard-normal variable:
 * reconstruction E_q log p(x | z), KL to the prior (closed form), ELBO, and the gap
 * log p(x) - ELBO, which equals KL(q || p(z | x)).
 */
export function elboParts(x, m, s, logPx) {
  const n = 801, e0 = -8, de = 16 / (n - 1);
  let recon = 0, mass = 0;
  for (let i = 0; i < n; i += 1) {
    const e = e0 + i * de, w = Math.exp(-0.5 * e * e);
    recon += w * logLik(x, m + s * e);
    mass += w;
  }
  recon /= mass;
  const kl = klToStandard(m, s), elbo = recon - kl;
  return { recon, kl, elbo, gap: logPx - elbo };
}

/* ---------------------------------------------------------------- seeded random numbers */

/** A small seeded generator (mulberry32) and standard normal draws by Box-Muller. */
export function seeded(seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => {
    let u = uniform();
    while (u <= 1e-12) u = uniform();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * uniform());
  };
  return { uniform, normal };
}

/** d log p(x, z) / dz for the traffic model. */
export const dLogJointDz = (x, z) => {
  const mean = trafficMean(z);
  return -z + (x - mean) / TRAFFIC.NOISE ** 2 * TRAFFIC.B * mean;
};

/**
 * Single-draw estimates of dELBO/dm for q = N(m, s^2) at commute x, from the same noise draws:
 * score function  log p(x, z) (z - m) / s^2   and pathwise  d log p(x, z)/dz at z = m + s eps.
 * With `copies` > 1, log p sums that many independent commutes of the same length (each with its
 * own traffic level, all with the same q), and the estimate is for the first level's mean only.
 */
export function gradientDraws(x, m, s, count, copies = 1, seed = 1) {
  const rng = seeded(seed), score = [], pathwise = [];
  for (let n = 0; n < count; n += 1) {
    const e = rng.normal(), z = m + s * e;
    let total = logJoint(x, z);
    for (let c = 1; c < copies; c += 1) total += logJoint(x, m + s * rng.normal());
    score.push(total * (z - m) / (s * s));
    pathwise.push(dLogJointDz(x, z));
  }
  return { score, pathwise };
}

/** The derivative itself, dELBO/dm = E_q[d log p(x, z)/dz], by quadrature over q's noise. */
export function exactGradient(x, m, s) {
  const n = 801, e0 = -8, de = 16 / (n - 1);
  let sum = 0, mass = 0;
  for (let i = 0; i < n; i += 1) {
    const e = e0 + i * de, w = Math.exp(-0.5 * e * e);
    sum += w * dLogJointDz(x, m + s * e);
    mass += w;
  }
  return sum / mass;
}

export const meanOf = values => values.reduce((a, b) => a + b, 0) / values.length;
export const sdOf = values => {
  const m = meanOf(values);
  return Math.sqrt(values.reduce((a, b) => a + (b - m) ** 2, 0) / values.length);
};

/* ---------------------------------------------------------------- saved networks */

const tanhLayer = (input, W, b) => b.map((bias, j) => Math.tanh(input.reduce((sum, v, i) => sum + v * W[i][j], bias)));
const linear = (input, W, b) => b.map((bias, j) => input.reduce((sum, v, i) => sum + v * W[i][j], bias));

/** Ring model: decoder mean r(z) for a one-number code. */
export const ringDecode = (w, z) => linear(tanhLayer([z], w.W3, w.b3), w.W4, w.b4);
/** Ring model: encoder mean and spread for a point. */
export function ringEncode(w, x) {
  const [mu, lv] = linear(tanhLayer(x, w.W1, w.b1), w.W2, w.b2);
  return [mu, Math.exp(0.5 * lv)];
}

/**
 * The ring model's density p(x) on a grid of points, by integrating over the one-number code:
 * p(x) = sum over z of N(z; 0, 1) N(x; r(z), s_x^2 I) dz. Returns log densities.
 */
export function ringLogDensity(w, points) {
  const zs = [], rs = [], nz = 601, z0 = -5, dz = 10 / (nz - 1);
  for (let i = 0; i < nz; i += 1) { const z = z0 + i * dz; zs.push(z); rs.push(ringDecode(w, z)); }
  const sx = Math.exp(w.log_sx), v = sx * sx;
  return points.map(([a, b]) => {
    let top = -Infinity;
    const terms = zs.map((z, i) => {
      const t = -0.5 * z * z - 0.5 * LOG_2PI - LOG_2PI - 2 * Math.log(sx) - ((a - rs[i][0]) ** 2 + (b - rs[i][1]) ** 2) / (2 * v);
      if (t > top) top = t;
      return t;
    });
    return top + Math.log(terms.reduce((sum, t) => sum + Math.exp(t - top), 0) * dz);
  });
}

/** Digit model: decoder means (64 pixels in [0, 1]) for a two-number code. */
export function digitDecode(decoder, z) {
  const [W1, b1, W2, b2] = decoder;
  return linear(tanhLayer(z, W1, b1), W2, b2).map(v => 1 / (1 + Math.exp(-v)));
}

/**
 * The aggregate posterior q(z) = average over training images of N(z; mu_n, diag sigma_n^2),
 * at one point of the code plane.
 */
export function aggregateDensity(mus, sigmas, z) {
  let sum = 0;
  for (let n = 0; n < mus.length; n += 1) {
    const [m1, m2] = mus[n], [s1, s2] = sigmas[n];
    const a = (z[0] - m1) / s1, b = (z[1] - m2) / s2;
    sum += Math.exp(-0.5 * (a * a + b * b)) / (2 * Math.PI * s1 * s2);
  }
  return sum / mus.length;
}
export const priorDensity2 = z => Math.exp(-0.5 * (z[0] * z[0] + z[1] * z[1])) / (2 * Math.PI);

/** Root-mean-square pixel distance from an image to its nearest image in a list; and which. */
export function nearest(image, references) {
  let best = Infinity, index = -1;
  references.forEach((ref, i) => {
    let d = 0;
    for (let j = 0; j < image.length; j += 1) d += (image[j] - ref[j]) ** 2;
    if (d < best) { best = d; index = i; }
  });
  return { distance: Math.sqrt(best / image.length), index };
}
