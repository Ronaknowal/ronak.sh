/* The ferry world and the predictive-coding settle, in JavaScript, for the labs of the lesson Predictive Coding &
 * Free Energy Principle.  Same formulas as public/learn-code/predcode/pclib.py: loudness 16/chi^2, a Gaussian plan,
 * Gaussian gusts, a value node that climbs ln p(y, chi), steps at most 0.5 / curvature. */

export const K_HORN = 16, CHI_MIN = 0.3, CHI_MAX = 12;
export const yPred = chi => K_HORN / (chi * chi);
const dyPred = chi => -2 * K_HORN / chi ** 3;
const d2yPred = chi => 6 * K_HORN / chi ** 4;

export const logJoint = (chi, y, chiP, vChi, vY) =>
  -0.5 * (chi - chiP) ** 2 / vChi - 0.5 * Math.log(2 * Math.PI * vChi) - 0.5 * (y - yPred(chi)) ** 2 / vY - 0.5 * Math.log(2 * Math.PI * vY);

export const curvature = (chi, y, chiP, vChi, vY) => 1 / vChi + (dyPred(chi) ** 2 - (y - yPred(chi)) * d2yPred(chi)) / vY;

/** Exact answer on a grid: densities (prior, likelihood shape, posterior), mean, sd, mode, Laplace sd. */
export function posterior(y, chiP, vChi, vY, n = 2301) {
  const xs = [], lj = [];
  for (let i = 0; i < n; i++) { const x = CHI_MIN + (CHI_MAX - CHI_MIN) * i / (n - 1); xs.push(x); lj.push(logJoint(x, y, chiP, vChi, vY)); }
  const d = xs[1] - xs[0], top = Math.max(...lj);
  const w = lj.map(v => Math.exp(v - top)), z = w.reduce((s, v) => s + v, 0) * d;
  const post = w.map(v => v / z);
  const mean = post.reduce((s, p, i) => s + p * xs[i], 0) * d;
  const sd = Math.sqrt(post.reduce((s, p, i) => s + p * (xs[i] - mean) ** 2, 0) * d);
  let mode = xs[lj.indexOf(top)];
  for (let k = 0; k < 30; k++) {
    const g = -(mode - chiP) / vChi + (y - yPred(mode)) / vY * dyPred(mode);
    mode = Math.min(CHI_MAX, Math.max(CHI_MIN, mode + g / Math.max(curvature(mode, y, chiP, vChi, vY), 1e-9)));
  }
  const prior = xs.map(x => Math.exp(-0.5 * (x - chiP) ** 2 / vChi) / Math.sqrt(2 * Math.PI * vChi));
  const lik = xs.map(x => Math.exp(-0.5 * (y - yPred(x)) ** 2 / vY));
  const c = curvature(mode, y, chiP, vChi, vY);
  return { xs, post, prior, lik, mean, sd, mode, laplaceSd: c > 0 ? 1 / Math.sqrt(c) : null, logPy: Math.log(z) + top };
}

/** Settle from the plan; returns samples every `every` steps: [t, chi_hat, eps_y, eps_chi]. */
export function settle(y, chiP, vChi, vY, steps = 600, dt = 0.01, every = 5) {
  let chi = chiP;
  const rows = [];
  let hit = false;
  for (let s = 0; s <= steps; s++) {
    const eY = (y - yPred(chi)) / vY, eC = (chi - chiP) / vChi;
    if (s % every === 0) rows.push([s * dt, chi, eY, eC]);
    const lim = 0.5 / Math.max(Math.abs(curvature(chi, y, chiP, vChi, vY)), 1e-9);
    if (lim < dt) hit = true;
    chi = Math.min(CHI_MAX, Math.max(CHI_MIN, chi + Math.min(dt, lim) * (eY * dyPred(chi) - eC)));
  }
  return { rows, final: chi, hit };
}

/** Two levels, linear: plan ~ N(4, vPlan), distance ~ N(plan, 1), two readings y with variance vY each.
 *  Returns the settle over time after the readings arrive, and the exact answer. */
export function chainSettle(ys, vPlan, vY, tEnd = 10, dt = 0.01) {
  const vDist = 1, mean = 4;
  let plan = mean, dist = mean;
  const rows = [];
  const steps = Math.round(tEnd / dt);
  for (let s = 0; s <= steps; s++) {
    const ePlan = (plan - mean) / vPlan, eDist = (dist - plan) / vDist, eY = ys.map(y => (y - dist) / vY);
    if (s % 5 === 0) rows.push({ t: s * dt, plan, dist, ePlan, eDist, eY: eY.reduce((a, b) => a + b, 0) });
    const sumY = eY.reduce((a, b) => a + b, 0);
    [plan, dist] = [plan + dt * (eDist - ePlan), dist + dt * (sumY - eDist)];
  }
  // exact (Gaussian conditioning, by precision): solve the 2x2 system of the settled state
  const a11 = 1 / vPlan + 1 / vDist, a12 = -1 / vDist, a22 = 1 / vDist + ys.length / vY;
  const b1 = mean / vPlan, b2 = ys.reduce((s, y) => s + y, 0) / vY;
  const det = a11 * a22 - a12 * a12;
  return { rows, exact: { plan: (b1 * a22 - a12 * b2) / det, dist: (a11 * b2 - a12 * b1) / det } };
}
