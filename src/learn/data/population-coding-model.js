/* The lantern and the ring of light meters, as the page's labs and drawings compute it.
 * The same model as public/learn-code/population-coding/world.py: rates, slopes, Fisher
 * information J, the vector sum, the likelihood readout on a 720-point grid, the brightest meter.
 * Random numbers come from a small seeded generator, so a numbered trial is the same every time. */

export const DEG = Math.PI / 180;
export const R0 = 2, RMAX = 40;
export const GRID = Array.from({ length: 720 }, (_, i) => -Math.PI + (2 * Math.PI * i) / 720);

export const wrap = x => {
  const t = (x + Math.PI) % (2 * Math.PI);
  return (t < 0 ? t + 2 * Math.PI : t) - Math.PI;
};

/** Facing directions at even quantiles of a density proportional to 1 + uneven*cos(phi). */
export function faces(N, uneven = 0) {
  const q = Array.from({ length: N }, (_, i) => (i + 0.5) / N);
  if (uneven === 0) return q.map(v => wrap(2 * Math.PI * v - Math.PI));
  // invert the distribution function F(x) = (x + pi + uneven*sin x) / (2 pi) by bisection
  return q.map(v => {
    let lo = -Math.PI, hi = Math.PI;
    for (let k = 0; k < 60; k += 1) {
      const mid = (lo + hi) / 2;
      if ((mid + Math.PI + uneven * Math.sin(mid)) / (2 * Math.PI) < v) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  });
}
export const density = (phi, uneven) => 1 + uneven * Math.cos(phi);

export const rate = (xi, phi, nu = 1, peak = RMAX) => R0 + peak * Math.exp(nu * (Math.cos(xi - phi) - 1));
export const slope = (xi, phi, nu = 1, peak = RMAX) => -peak * nu * Math.sin(xi - phi) * Math.exp(nu * (Math.cos(xi - phi) - 1));
/** One meter's Fisher information (rad^-2) for a window of dt seconds. */
export const meterJ = (xi, phi, dt, nu = 1, peak = RMAX) => (dt * slope(xi, phi, nu, peak) ** 2) / rate(xi, phi, nu, peak);
export const ringJ = (xi, phis, dt, nu = 1) => phis.reduce((s, p) => s + meterJ(xi, p, dt, nu), 0);
/** Bound 1/sqrt(J) in degrees, J averaged over 360 lantern directions. */
export function boundDeg(phis, dt, nu = 1) {
  let s = 0;
  for (let i = 0; i < 360; i += 1) s += ringJ(-Math.PI + (2 * Math.PI * (i + 0.5)) / 360, phis, dt, nu);
  return 1 / Math.sqrt(s / 360) / DEG;
}

/* ---------------------------------------------------------------- random numbers */
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => {
    const u = Math.max(next(), 1e-12), v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const poisson = lam => {
    if (lam < 30) {
      const L = Math.exp(-lam);
      let k = 0, p = 1;
      do { k += 1; p *= next(); } while (p > L);
      return k - 1;
    }
    return Math.max(0, Math.round(lam + Math.sqrt(lam) * normal()));
  };
  return { next, normal, poisson };
}

/** One trial: counts of every meter. noise: 'own' | 'mist' | 'sway'. */
export function trial({ xi, phis, dt, nu = 1, noise = 'own', sigMist = 0.3, sigSway = 3 * DEG, r }) {
  const turn = noise === 'sway' ? r.normal() * sigSway : 0;
  const gain = noise === 'mist' ? Math.exp(-sigMist * sigMist / 2 + sigMist * r.normal()) : 1;
  return { counts: phis.map(p => r.poisson(rate(xi + turn, p, nu) * gain * dt)), turn, gain };
}

/* ---------------------------------------------------------------- readouts */
export function brightest(counts, phis) {
  let best = 0;
  counts.forEach((k, i) => { if (k > counts[best]) best = i; }); // ties: the first in the list
  return phis[best];
}
export function vectorSum(counts, phis, dt, weights = null) {
  let x = 0, y = 0;
  counts.forEach((k, i) => {
    const w = (k - R0 * dt) * (weights ? weights[i] : 1);
    x += w * Math.cos(phis[i]); y += w * Math.sin(phis[i]);
  });
  return Math.atan2(y, x);
}
/** Log posterior over GRID (flat prior, up to a constant) and its peak. */
export function posterior(counts, phis, dt, nu = 1) {
  const L = GRID.map(g => phis.reduce((s, p, i) => {
    const lam = rate(g, p, nu) * dt;
    return s + counts[i] * Math.log(lam) - lam;
  }, 0));
  let best = 0;
  L.forEach((v, i) => { if (v > L[best]) best = i; });
  return { L, peak: GRID[best] };
}
export const errDeg = (est, xi) => Math.abs(wrap(est - xi)) / DEG;

/* ---------------------------------------------------------------- shared noise */
/** Correlation of two meters' counts at lantern direction xi under a shared factor (exact for the
 * mist; the sway by a 60-point rule over its normal angle, as in finals.py). */
export function pairCorrelation(xi, phiA, phiB, dt, noise, size) {
  if (noise === 'own' || size === 0) return 0;
  const la = rate(xi, phiA) * dt, lb = rate(xi, phiB) * dt;
  if (noise === 'mist') {
    const v = Math.exp(size * size) - 1;
    return (v * la * lb) / Math.sqrt((v * la * la + la) * (v * lb * lb + lb));
  }
  const n = 60;
  let ma = 0, mb = 0, saa = 0, sbb = 0, sab = 0, ws = 0;
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const z = -4 + (8 * (i + 0.5)) / n, w = Math.exp(-z * z / 2);
    const a = rate(xi + z * size, phiA) * dt, b = rate(xi + z * size, phiB) * dt;
    pts.push([w, a, b]); ma += w * a; mb += w * b; ws += w;
  }
  ma /= ws; mb /= ws;
  pts.forEach(([w, a, b]) => { saa += w * (a - ma) ** 2; sbb += w * (b - mb) ** 2; sab += w * (a - ma) * (b - mb); });
  saa /= ws; sbb /= ws; sab /= ws;
  return sab / Math.sqrt((saa + ma) * (sbb + mb));
}
/** Error of the likelihood readout under sway, by 6.7: sqrt(1/J + sway^2), degrees. */
export const swayLimitDeg = (phis, dt, swayDeg) => Math.sqrt(boundDeg(phis, dt) ** 2 + swayDeg ** 2);
