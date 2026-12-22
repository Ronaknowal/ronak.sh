/* Browser models for the classifier-free guidance lesson. Plain functions, no React, so a
 * Node script can run them and print every value the lesson quotes from a lab.
 *
 * The data are the three labelled blobs of public/learn-code/cfg/mixture_2d.py; every
 * noisy version of them has a closed form, so the labs sample with the exact
 * (best possible) noise predictions. Steps are numbered t = 1..T, alphaBar[0] = 1,
 * as in the DDPM and DDIM lessons, whose schedule and step lists are reused. */

import { named, rng } from './ddpm-models.js';
import { sigmaEta, timesteps } from './ddim-models.js';

export { timesteps } from './ddim-models.js';

export const linear = () => named('linear');

export const CENTRES = [[0, 1], [-0.866, -0.5], [0.866, -0.5]];
export const SD = 0.55;
export const CLASS_NAMES = ['top', 'left', 'right'];

/** q_t(c | x) for the three classes at signal share ab: a softmax that is linear in x. */
export function posterior(x, y, ab) {
  const r = Math.sqrt(ab), v = ab * SD * SD + 1 - ab;
  const logit = CENTRES.map(([a, b]) => -((x - r * a) ** 2 + (y - r * b) ** 2) / (2 * v));
  const top = Math.max(...logit), e = logit.map(l => Math.exp(l - top)), sum = e[0] + e[1] + e[2];
  return e.map(u => u / sum);
}

/** The exact noise prediction, conditional on class c, or unconditional when c is null. */
export function bestEps(x, y, ab, c = null) {
  const r = Math.sqrt(ab), v = ab * SD * SD + 1 - ab;
  let tx, ty;
  if (c === null) {
    const p = posterior(x, y, ab);
    tx = r * (p[0] * CENTRES[0][0] + p[1] * CENTRES[1][0] + p[2] * CENTRES[2][0]);
    ty = r * (p[0] * CENTRES[0][1] + p[1] * CENTRES[1][1] + p[2] * CENTRES[2][1]);
  } else { tx = r * CENTRES[c][0]; ty = r * CENTRES[c][1]; }
  const k = -Math.sqrt(1 - ab) / v;
  return [k * (tx - x), k * (ty - y)];
}

/** eps_null + s (eps_c - eps_null). */
export function guidedEps(x, y, ab, c, s) {
  const e0 = bestEps(x, y, ab), e1 = bestEps(x, y, ab, c);
  return [e0[0] + s * (e1[0] - e0[0]), e0[1] + s * (e1[1] - e0[1])];
}

/** Seeded standard-normal starting points in the plane. */
export function starts(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => [r.gauss(), r.gauss()]);
}

/** Guided sampling with S evenly spaced steps; eta = 0 is DDIM, eta = 1 adds DDPM's fresh noise. */
export function guidedSample(points, c, s, S = 50, eta = 0, seed = 7) {
  const sch = linear(), steps = timesteps(sch.T, S), r = eta > 0 ? rng(seed) : null;
  return points.map(([x0, y0]) => {
    let x = x0, y = y0;
    steps.forEach((t, i) => {
      const prev = i + 1 < steps.length ? steps[i + 1] : 0, a = sch.alphaBar[t], b = sch.alphaBar[prev];
      const [ex, ey] = guidedEps(x, y, a, c, s);
      const gx = (x - Math.sqrt(1 - a) * ex) / Math.sqrt(a), gy = (y - Math.sqrt(1 - a) * ey) / Math.sqrt(a);
      const sd = eta > 0 && prev > 0 ? sigmaEta(a, b, eta) : 0, keep = Math.sqrt(1 - b - sd * sd);
      x = Math.sqrt(b) * gx + keep * ex + (sd ? sd * r.gauss() : 0);
      y = Math.sqrt(b) * gy + keep * ey + (sd ? sd * r.gauss() : 0);
    });
    return [x, y];
  });
}

/** Labelled data points of the three blobs. */
export function drawData(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const c = i % 3;
    return [CENTRES[c][0] + SD * r.gauss(), CENTRES[c][1] + SD * r.gauss(), c];
  });
}

/** How the exact classifier of the clean data judges samples meant for class c. */
export function judge(points, c) {
  let hit = 0, conf = 0, mx = 0, my = 0;
  points.forEach(([x, y]) => {
    const p = posterior(x, y, 1);
    if (p[c] >= Math.max(...p)) hit += 1;
    conf += p[c]; mx += x; my += y;
  });
  const n = points.length;
  mx /= n; my /= n;
  const spread = Math.sqrt(points.reduce((sum, [x, y]) => sum + (x - mx) ** 2 + (y - my) ** 2, 0) / n);
  return { inClass: hit / n, confidence: conf / n, spread, centre: [mx, my],
    offset: Math.hypot(mx - CENTRES[c][0], my - CENTRES[c][1]) };
}

/** Height along the direction of class c's centre (a unit vector from the origin). */
export const height = ([x, y], c) => {
  const [a, b] = CENTRES[c], n = Math.hypot(a, b);
  return (x * a + y * b) / n;
};

/** The tilted distribution p(x) p(c | x)^s of the clean data, as a density of the height
 *  along class c's direction: integrated over the other coordinate on a grid. */
export function tiltedHeight(c, s, lo = -2, hi = 4.4, bins = 64) {
  const [a, b] = CENTRES[c], n = Math.hypot(a, b), u = [a / n, b / n], w = [-u[1], u[0]];
  const width = (hi - lo) / bins, cols = 161, span = 4, dv = 2 * span / (cols - 1);
  const out = [];
  for (let i = 0; i < bins; i += 1) {
    const h = lo + (i + 0.5) * width;
    let mass = 0;
    for (let j = 0; j < cols; j += 1) {
      const v = -span + j * dv, x = h * u[0] + v * w[0], y = h * u[1] + v * w[1];
      let dens = 0;
      CENTRES.forEach(([p, q]) => { dens += Math.exp(-((x - p) ** 2 + (y - q) ** 2) / (2 * SD * SD)); });
      mass += dens * posterior(x, y, 1)[c] ** s;
    }
    out.push([h, mass]);
  }
  const total = out.reduce((sum, [, m]) => sum + m, 0) * width;
  return out.map(([h, m]) => [h, m / total]);
}

export const mean = values => values.reduce((sum, v) => sum + v, 0) / values.length;
