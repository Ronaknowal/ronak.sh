/* Browser model of the sampler-error lesson: the two bumps, the noise grids and the solvers of
 * public/learn-code/sampler-error/two_bumps.py, net.py and samplers.py. */

const W = [0.35, 0.65], M = [-1, 0.8], SD = [0.12, 0.2];
export const SIGMA_MIN = 0.002, SIGMA_MAX = 80, SIGMA_DATA = 0.87;

/** The exact best guess of x_0. */
export function denoiser(x, s) {
  const v = SD.map(sd => sd * sd + s * s);
  const lp = W.map((w, k) => Math.log(w) - 0.5 * Math.log(v[k]) - 0.5 * (x - M[k]) ** 2 / v[k]);
  const top = Math.max(...lp), r = lp.map(l => Math.exp(l - top)), total = r[0] + r[1];
  return r.reduce((sum, rk, k) => sum + rk / total * (M[k] + SD[k] ** 2 / v[k] * (x - M[k])), 0);
}
const rightBump = (x, s) => M[1] + SD[1] ** 2 / (SD[1] ** 2 + s * s) * (x - M[1]);
/** Classifier-free guidance towards the right bump with exact predictions. */
export const guided = w => (x, s) => { const d = denoiser(x, s); return d + w * (rightBump(x, s) - d); };

/** The frozen network saved by train_net.py. */
export function network(layers) {
  const flat = layers.map(([w, b]) => ({ rows: b.length, cols: w[0].length, w: Float64Array.from(w.flat()), b: Float64Array.from(b) }));
  return (x, s) => {
    const root = Math.sqrt(s * s + SIGMA_DATA ** 2);
    let h = [x / root, Math.log(s) / 4];
    flat.forEach(({ rows, cols, w, b }, l) => {
      const out = new Float64Array(rows);
      for (let i = 0; i < rows; i++) {
        let a = b[i];
        for (let j = 0; j < cols; j++) a += w[i * cols + j] * h[j];
        out[i] = l < flat.length - 1 ? a / (1 + Math.exp(-a)) : a;
      }
      h = out;
    });
    return SIGMA_DATA ** 2 / (root * root) * x + s * SIGMA_DATA / root * h[0];
  };
}

const B0 = 0.1, B1 = 20;
const vpTime = s => { const b = Math.log1p(s * s); return 2 * b / (B0 + Math.sqrt(B0 * B0 + 2 * (B1 - B0) * b)); };
const vpSigma = t => Math.sqrt(Math.expm1(B0 * t + 0.5 * (B1 - B0) * t * t));
const maps = {
  sigma: [s => s, u => u], t: [vpTime, vpSigma], log: [Math.log, Math.exp], karras: [s => s ** (1 / 7), u => u ** 7],
};
/** n levels from 80 to 0.002, then 0. */
export function grid(name, n, smax = SIGMA_MAX, smin = SIGMA_MIN) {
  const [f, inv] = maps[name], a = f(smax), b = f(smin);
  return [...Array.from({ length: n }, (_, i) => (i === 0 ? smax : i === n - 1 ? smin : inv(a + (b - a) * i / (n - 1)))), 0];
}
export const stepsFor = (solver, calls) => (solver === 'heun' || solver === '2S' ? (calls + 1) / 2 : calls);

/** The states x at every level of the grid, for one start. */
export function solve(solver, D, x0, levels) {
  const path = [x0];
  let x = x0, old = null, hOld = null;
  for (let i = 0; i < levels.length - 1; i++) {
    const s = levels[i], s1 = levels[i + 1], r = s1 / s, d = D(x, s);
    let use = d;
    if (s1 > 0 && solver === 'heun') {
      const slope = (x - d) / s, y = x + (s1 - s) * slope;
      x += (s1 - s) * 0.5 * (slope + (y - D(y, s1)) / s1);
      path.push(x);
      continue;
    }
    if (s1 > 0 && solver === '2S') { const m = Math.sqrt(s * s1); use = D(m / s * x + (1 - m / s) * d, m); }
    if (s1 > 0 && solver === '2M') { const h = -Math.log(r); if (old !== null) use = d + 0.5 * h / hOld * (d - old); hOld = h; old = d; }
    x = r * x + (1 - r) * use;
    path.push(x);
  }
  return path;
}

/** One ancestral or Euler-Maruyama step per level, with the noise given. */
export function stochastic(x0, levels, noise) {
  const path = [x0];
  let x = x0;
  for (let i = 0; i < levels.length - 1; i++) {
    const r = (levels[i + 1] / levels[i]) ** 2;
    x = r * x + (1 - r) * denoiser(x, levels[i]) + noise[i];
    path.push(x);
  }
  return path;
}
/** A small seeded generator of standard normal numbers. */
export function normals(seed, n) {
  let a = seed >>> 0;
  const uniform = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()));
}
/** Ancestral noise of each fine step, and the noise of steps that each cover k fine steps. */
export const fineNoise = (levels, z) => z.map((v, i) => v * levels[i + 1] * Math.sqrt(1 - (levels[i + 1] / levels[i]) ** 2));
export const groupNoise = (levels, noise, k) => Array.from({ length: noise.length / k }, (_, i) => {
  let sum = 0;
  for (let j = i * k; j < (i + 1) * k; j++) sum += (levels[(i + 1) * k] / levels[j + 1]) ** 2 * noise[j];
  return sum;
});
export const meanGap = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
export const scaled = (x, s) => x / Math.sqrt(1 + s * s);
