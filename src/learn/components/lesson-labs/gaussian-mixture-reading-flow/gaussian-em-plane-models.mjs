// Full-covariance EM on the six-row toy of section 9, exactly as gaussian_em.py runs
// it: equal starting weights, means (-1,0)/(1,0), identity covariances, and 0.05
// added to each new covariance diagonal. Every stored state keeps its parameters,
// the shares those parameters give each row, and its mean log likelihood.
export const PLANE_TOY_ROWS = Object.freeze([[-2, -1], [-2, 1], [-1, 0], [1, 0], [2, -1], [2, 1]]);
export const PLANE_TOY_IDS = Object.freeze(['P1', 'P2', 'P3', 'P4', 'P5', 'P6']);

function logGaussian2(point, mean, covariance) {
  const [[a, b], [c, d]] = covariance;
  const determinant = a * d - b * c;
  if (!(determinant > 0) || !(a > 0)) throw new RangeError('positive-definite covariance required');
  const dx = point[0] - mean[0], dy = point[1] - mean[1];
  const quadratic = (d * dx * dx - (b + c) * dx * dy + a * dy * dy) / determinant;
  return -Math.log(2 * Math.PI) - 0.5 * Math.log(determinant) - 0.5 * quadratic;
}

export function planeExpectation(rows, state) {
  const shares = [], logDensities = [];
  for (const point of rows) {
    const terms = state.means.map((mean, k) => Math.log(state.weights[k]) + logGaussian2(point, mean, state.covariances[k]));
    const maximum = Math.max(...terms);
    const logDensity = maximum + Math.log(terms.reduce((sum, term) => sum + Math.exp(term - maximum), 0));
    logDensities.push(logDensity);
    shares.push(terms.map(term => Math.exp(term - logDensity)));
  }
  const total = logDensities.reduce((sum, value) => sum + value, 0);
  return { shares, logDensities, total, mean: total / rows.length };
}

export function planeMaximization(rows, shares, regularization = 0.05) {
  const n = rows.length, K = shares[0].length;
  const counts = Array.from({ length: K }, (_, k) => shares.reduce((sum, row) => sum + row[k], 0));
  const means = counts.map((count, k) => [0, 1].map(j => rows.reduce((sum, point, i) => sum + shares[i][k] * point[j], 0) / count));
  const covariances = counts.map((count, k) => {
    const cell = (p, q) => rows.reduce((sum, point, i) => sum + shares[i][k] * (point[p] - means[k][p]) * (point[q] - means[k][q]), 0) / count;
    const cross = cell(0, 1);
    return [[cell(0, 0) + regularization, cross], [cross, cell(1, 1) + regularization]];
  });
  return { weights: counts.map(count => count / n), means, covariances, counts };
}

export function planeEmTrace(steps = 5, rows = PLANE_TOY_ROWS) {
  let state = { weights: [0.5, 0.5], means: [[-1, 0], [1, 0]], covariances: [[[1, 0], [0, 1]], [[1, 0], [0, 1]]] };
  const states = [];
  for (let iteration = 0; iteration <= steps; iteration++) {
    const expectation = planeExpectation(rows, state);
    states.push({ iteration, ...state, shares: expectation.shares, meanLogLikelihood: expectation.mean, totalLogLikelihood: expectation.total });
    if (iteration < steps) state = planeMaximization(rows, expectation.shares);
  }
  return states;
}

// Points on the D² = 1 contour of a 2 × 2 covariance around its mean.
export function planeContour(mean, covariance, radius = 1, count = 73) {
  const [[a, b], [, d]] = covariance;
  const trace = a + d, root = Math.sqrt(((a - d) / 2) ** 2 + b * b);
  const large = trace / 2 + root, small = trace / 2 - root;
  const angle = Math.abs(b) < 1e-15 ? (a >= d ? 0 : Math.PI / 2) : Math.atan2(large - a, b);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return Array.from({ length: count }, (_, index) => {
    const t = 2 * Math.PI * index / (count - 1);
    const u = radius * Math.sqrt(large) * Math.cos(t), v = radius * Math.sqrt(small) * Math.sin(t);
    return [mean[0] + u * cos - v * sin, mean[1] + u * sin + v * cos];
  });
}
