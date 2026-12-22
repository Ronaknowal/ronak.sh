/** Small exact models behind the live labs of the generative metrics lesson. */

/** Inception Score when every image gives probability `sure` to its own class, shares the rest
 *  equally among the other classes, and `made` of the `classes` classes appear equally often. */
export function inceptionToy(sure, made, classes = 10) {
  const rest = (1 - sure) / (classes - 1);
  const one = Array.from({ length: classes }, (_, i) => (i === 0 ? sure : rest));
  const average = Array.from({ length: classes }, (_, i) => (i < made ? sure / made + rest * (made - 1) / made : rest));
  const kl = one.reduce((sum, p, i) => sum + (p > 0 ? p * Math.log(p / average[i]) : 0), 0);
  return { one, average, kl, score: Math.exp(kl) };
}

/** Squared Frechet distance between two 2-D Gaussians; covariances as [xx, xy, yy].
 *  For 2 x 2 matrices tr sqrt(M) = sqrt(tr M + 2 sqrt(det M)). */
export function frechet2d(m1, C1, m2, C2) {
  const mean = (m1[0] - m2[0]) ** 2 + (m1[1] - m2[1]) ** 2;
  const trace = C1[0] * C2[0] + 2 * C1[1] * C2[1] + C1[2] * C2[2];
  const det = (C1[0] * C1[2] - C1[1] ** 2) * (C2[0] * C2[2] - C2[1] ** 2);
  const root = Math.sqrt(Math.max(0, trace + 2 * Math.sqrt(Math.max(0, det))));
  const cov = Math.max(0, C1[0] + C1[2] + C2[0] + C2[2] - 2 * root);
  return { mean, cov, total: mean + cov };
}

/** Points of the ellipse that holds the values within `r` standard deviations. */
export function ellipse(m, C, r = 1, n = 64) {
  const a = Math.sqrt(C[0]), b = C[1] / a, c = Math.sqrt(Math.max(0, C[2] - b * b));
  return Array.from({ length: n }, (_, i) => {
    const t = 2 * Math.PI * i / n, u = r * Math.cos(t), v = r * Math.sin(t);
    return [m[0] + a * u, m[1] + b * u + c * v];
  });
}

/** Reproducible standard normal draws (mulberry32 + Box-Muller). */
export function normals(n, seed) {
  let a = seed >>> 0;
  const uniform = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()));
}

const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** Distance from every point to its k-th nearest neighbour in the same set. */
export const radii = (points, k) => points.map((p, i) => points.filter((_, j) => j !== i).map(q => distance(p, q)).sort((x, y) => x - y)[k - 1]);

/** Precision, recall, density and coverage of 2-D points, with the ball radii. */
export function neighbourScores(real, fake, k) {
  const R = radii(real, k), F = radii(fake, k);
  const inReal = fake.map(y => real.filter((x, i) => distance(x, y) <= R[i]).length);
  const inFake = real.map(x => fake.some((y, j) => distance(x, y) <= F[j]));
  const covered = real.map((x, i) => fake.some(y => distance(x, y) <= R[i]));
  const share = list => list.filter(Boolean).length / list.length;
  return { R, F, inReal, inFake, covered, precision: share(inReal), recall: share(inFake),
    density: inReal.reduce((a, b) => a + b, 0) / (k * fake.length), coverage: share(covered) };
}

/** Wilson score interval for a share p observed in n independent trials. */
export function wilson(p, n, z = 1.96) {
  const centre = (p + z * z / (2 * n)) / (1 + z * z / n);
  const half = z / (1 + z * z / n) * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [centre - half, centre + half];
}
/** Judgements worth of information when each of the raters gives m answers with correlation rho. */
export const effective = (n, m, rho) => n / (1 + (m - 1) * rho);
