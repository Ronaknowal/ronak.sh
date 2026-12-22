/* Browser models for the flow-matching lesson. Plain functions, no React, so a Node script can
 * run them and print every value the lesson quotes from a lab.
 *
 * One-dimensional data: the two bumps of the DDPM lesson (public/learn-code/flow-matching/fm_1d.py),
 * 35% near -1 (sd 0.12) and 65% near 0.8 (sd 0.2). Noise z ~ N(0, 1).
 * Time runs from t = 0 (noise) to t = 1 (data); a pair (z, x) moves on x_t = (1 - t) z + t x
 * with velocity x - z. The marginal velocity u_t(x) = E[x - z | x_t = x] is exact because the
 * data are a mixture of normals.
 * Two-dimensional data: eight clusters (sd 0.25) on a circle of radius 2.5, as in fm_2d.py. */

export const mixture = { weights: [0.35, 0.65], means: [-1.0, 0.8], sds: [0.12, 0.2] };
export const dataMean = mixture.weights[0] * mixture.means[0] + mixture.weights[1] * mixture.means[1];

const normal = (x, mean, variance) => Math.exp(-0.5 * (x - mean) ** 2 / variance) / Math.sqrt(2 * Math.PI * variance);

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

/** n draws from the one-dimensional data. */
export function drawData(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const k = r.uniform() < mixture.weights[0] ? 0 : 1;
    return mixture.means[k] + mixture.sds[k] * r.gauss();
  });
}
export const drawNoise = (n, seed) => { const r = rng(seed); return Array.from({ length: n }, () => r.gauss()); };

/* ------------------------------------------------------------------ the straight-line path (sections 1-2) */

/** Within bump k: x_t ~ N(t m_k, v_k), Cov(x - z, x_t) = c_k. */
function pathParts(t) {
  return mixture.means.map((m, k) => {
    const s2 = mixture.sds[k] ** 2;
    return { mean: t * m, v: (1 - t) ** 2 + t * t * s2, c: t * s2 - (1 - t), s2 };
  });
}

/** P(bump k | x_t = x), computed in log space. */
function responsibilities(parts, x) {
  const logs = parts.map(({ mean, v }, k) => Math.log(mixture.weights[k]) - 0.5 * Math.log(v) - 0.5 * (x - mean) ** 2 / v);
  const top = Math.max(...logs), e = logs.map(l => Math.exp(l - top)), sum = e[0] + e[1];
  return e.map(value => value / sum);
}

/** The exact marginal velocity u_t(x). */
export function velocity(x, t) {
  const parts = pathParts(t), r = responsibilities(parts, x);
  return parts.reduce((sum, { mean, v, c }, k) => sum + r[k] * (mixture.means[k] + c / v * (x - mean)), 0);
}

/** The velocities x - z of the pairs passing through x at time t: one normal per bump. */
export function pairVelocities(x, t) {
  const parts = pathParts(t), r = responsibilities(parts, x);
  return parts.map(({ mean, v, c, s2 }, k) => ({ share: r[k], mean: mixture.means[k] + c / v * (x - mean), sd: Math.sqrt(s2 + 1 - c * c / v) }));
}

/** The density p_t of x_t. */
export const pathDensity = (x, t) => pathParts(t).reduce((sum, { mean, v }, k) => sum + mixture.weights[k] * normal(x, mean, v), 0);
export const dataDensity = x => pathDensity(x, 1);

/* ------------------------------------------------------------------ distribution functions */

export function erf(x) {
  const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}
export const normalCdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
export const dataCdf = x => mixture.means.reduce((sum, m, k) => sum + mixture.weights[k] * 0.5 * (1 + erf((x - m) / (Math.SQRT2 * mixture.sds[k]))), 0);

/** The data value with a share u of the data below it (bisection). */
export function dataQuantile(u) {
  let lo = -4, hi = 4;
  for (let i = 0; i < 60; i += 1) { const mid = (lo + hi) / 2; if (dataCdf(mid) < u) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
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

/* ------------------------------------------------------------------ the rectified pairs (section 6) */

/** Where the exact flow sends z: on a line a flow keeps order, so it is the quantile map,
 * tabulated on a grid of z and interpolated. */
const grid = (() => {
  const zs = Array.from({ length: 2401 }, (_, i) => -6 + 12 * i / 2400);
  return { zs, ends: zs.map(z => dataQuantile(normalCdf(z))) };
})();
export function rectifiedEnd(z) {
  const { zs, ends } = grid, f = (z + 6) / 12 * 2400, i = Math.max(0, Math.min(2399, Math.floor(f))), w = f - i;
  return ends[i] * (1 - w) + ends[i + 1] * w;
}

/** The velocity field of the rectified pairs: the straight line from z to its end point that
 * passes through x at time t is unique (the lines do not cross), and its velocity is end - z. */
export function rectifiedVelocity(x, t) {
  const { zs, ends } = grid, at = i => (1 - t) * zs[i] + t * ends[i];
  let lo = 0, hi = zs.length - 1;
  if (x <= at(lo)) return ends[lo] - zs[lo];
  if (x >= at(hi)) return ends[hi] - zs[hi];
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at(mid) <= x) lo = mid; else hi = mid; }
  const w = (x - at(lo)) / (at(hi) - at(lo));
  return (ends[lo] - zs[lo]) * (1 - w) + (ends[hi] - zs[hi]) * w;
}

/* ------------------------------------------------------------------ sampling (sections 4 and 6) */

/** n equal Euler steps of dx/dt = field(x, t) from t = 0; with keep, every state as well. */
export function euler(field, starts, n, keep = false) {
  let x = starts.slice();
  const path = keep ? [x.slice()] : null, h = 1 / n;
  for (let i = 0; i < n; i += 1) {
    const t = i * h;
    x = x.map(value => value + h * field(value, t));
    if (keep) path.push(x.slice());
  }
  return keep ? { end: x, path } : x;
}

/** A fine RK4 path of the exact flow from z (for drawings). */
export function flowPath(field, z, n = 200) {
  const out = [[0, z]];
  let x = z;
  for (let i = 0; i < n; i += 1) {
    const t = i / n, h = 1 / n;
    const k1 = field(x, t), k2 = field(x + 0.5 * h * k1, t + 0.5 * h), k3 = field(x + 0.5 * h * k2, t + 0.5 * h), k4 = field(x + h * k3, t + h);
    x += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
    out.push([t + h, x]);
  }
  return out;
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

/* ------------------------------------------------------------------ two dimensions: pairing (section 7) */

export const ring = { radius: 2.5, sd: 0.25, clusters: 8 };

/** n noise points and n data points in the plane. */
export function drawPlane(n, seed) {
  const r = rng(seed);
  const noise = Array.from({ length: n }, () => [r.gauss(), r.gauss()]);
  const data = Array.from({ length: n }, () => {
    const k = Math.floor(r.uniform() * ring.clusters), angle = 2 * Math.PI * k / ring.clusters;
    return [ring.radius * Math.cos(angle) + ring.sd * r.gauss(), ring.radius * Math.sin(angle) + ring.sd * r.gauss()];
  });
  return { noise, data };
}

const sq = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** Exact least-cost assignment (Hungarian method, O(n^3)): column chosen for every row. */
export function assignment(cost) {
  const n = cost.length, INF = 1e18, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0);
  const p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i += 1) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(n + 1).fill(INF), used = new Array(n + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = INF, j1 = 0;
      for (let j = 1; j <= n; j += 1) if (!used[j]) {
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j += 1) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const rowToCol = new Array(n);
  for (let j = 1; j <= n; j += 1) rowToCol[p[j] - 1] = j - 1;
  return rowToCol;
}

/** Pairs noise[i] with a data point: independently (as drawn), or by least total squared length
 * within consecutive batches of `batch` points. Returns the data index for every noise index. */
export function pairing(noise, data, mode, batch) {
  const n = noise.length, match = Array.from({ length: n }, (_, i) => i);
  if (mode !== 'ot') return match;
  for (let s = 0; s < n; s += batch) {
    const idx = match.slice(s, Math.min(n, s + batch));
    const cols = assignment(idx.map(i => idx.map(j => sq(noise[i], data[j]))));
    idx.forEach((i, r) => { match[i] = idx[cols[r]]; });
  }
  return match;
}

/** Mean squared length |x - z|^2 of the pairs. */
export const pairCost = (noise, data, match) => match.reduce((sum, j, i) => sum + sq(noise[i], data[j]), 0) / noise.length;
