// Models behind the GAN fundamentals figures and labs. They mirror museum_common.py,
// optimal_discriminator.py and dirac_game.py in public/learn-code/gan-fundamentals/.

export const WEIGHTS = [0.6, 0.4];
export const MEANS = [0.75, 2.0];
export const SDS = [0.15, 0.3];
export const LOG2 = Math.log(2);
export const LOG4 = Math.log(4);

const LOG_SQRT_2PI = 0.5 * Math.log(2 * Math.PI);
export const normalPdf = (x, mean, sd) => Math.exp(-0.5 * ((x - mean) / sd) ** 2 - LOG_SQRT_2PI) / sd;
/** Density of the visit process, per hour. */
export const visitPdf = x => WEIGHTS[0] * normalPdf(x, MEANS[0], SDS[0]) + WEIGHTS[1] * normalPdf(x, MEANS[1], SDS[1]);
export const sigmoid = t => 0.5 * (1 + Math.tanh(0.5 * t));

/** The best discriminator for densities p and q at one point; 0.5 where both vanish. */
export const dStar = (p, q) => (p + q > 0 ? p / (p + q) : 0.5);

// The midpoint grid of museum_common.py: -1 to 4 hours in 5000 steps.
const N = 5001, X0 = -1, X1 = 4, DX = (X1 - X0) / (N - 1);
const GRID = Float64Array.from({ length: N }, (_, i) => X0 + i * DX);
const P = Float64Array.from(GRID, visitPdf);
const xlogy = (a, b) => (a > 0 ? a * Math.log(b) : 0);

/** JS(p, q) and max_D V for the visit process against a normal generator q. */
export function gameAgainstNormal(mean, sd) {
  let kp = 0, kq = 0, value = 0;
  for (let i = 0; i < N; i += 1) {
    const p = P[i], q = normalPdf(GRID[i], mean, sd), mid = 0.5 * (p + q);
    kp += xlogy(p, p / mid); kq += xlogy(q, q / mid);
    // p log D* + q log(1 - D*), written with q / (p + q) so that 1 - D* never rounds to 0.
    if (p + q > 0) value += xlogy(p, p / (p + q)) + xlogy(q, q / (p + q));
  }
  const js = 0.5 * (kp + kq) * DX;
  return { js, value: value * DX };
}

/** JS between two normals with equal spread, on the same grid (for the overlap figure). */
export function jsNormals(m1, m2, sd) {
  let k = 0;
  for (let i = 0; i < N; i += 1) {
    const p = normalPdf(GRID[i], m1, sd), q = normalPdf(GRID[i], m2, sd), mid = 0.5 * (p + q);
    k += xlogy(p, p / mid) + xlogy(q, q / mid);
  }
  return 0.5 * k * DX;
}

// The Dirac game: real data at 0, generator at theta, D(x) = sigmoid(psi x).
const gradPsi = (theta, psi) => -theta * sigmoid(psi * theta);
const gradTheta = (theta, psi) => -psi * sigmoid(psi * theta);

/** Positions (theta, psi) after each of `steps` updates, starting at (1, 0). */
export function diracPath(rule, lr, steps, start = [1, 0]) {
  let [theta, psi] = start;
  const path = [[theta, psi]];
  for (let s = 0; s < steps; s += 1) {
    if (rule === 'simultaneous') {
      const t = theta - lr * gradTheta(theta, psi), p = psi + lr * gradPsi(theta, psi);
      theta = t; psi = p;
    } else {
      psi += lr * gradPsi(theta, psi);
      theta -= lr * gradTheta(theta, psi);
    }
    path.push([theta, psi]);
  }
  return path;
}

/** Losses for one generated sample with D(G(z)) = d, and their slopes in the logit. */
export const generatorLosses = d => ({
  minimax: Math.log(1 - d), minimaxSlope: -d,
  nonSaturating: -Math.log(d), nonSaturatingSlope: d - 1,
});
