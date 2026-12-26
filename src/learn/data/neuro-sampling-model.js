/* The arithmetic behind the labs of the lesson Sampling, Aliasing and Quantization in Neural
 * Recordings, written again in JavaScript from the programs in public/learn-code/neuro-sampling/:
 * fold.py (folding, the filter's gain), spike_sampling.py (one spike, its samples, interpolation)
 * and quantize.py (rounding error and averaging, exact expectations over Gaussian noise).
 * check_labs.mjs compares these functions with the programs' saved results. */

export const FS = 240000;

/** A component at f sampled fs times a second is seen at its distance from the nearest multiple of fs. */
export function seen(f, fs) {
  const r = ((f % fs) + fs) % fs;
  return Math.min(r, fs - r);
}
export const fromAbove = (f, fs) => ((f % fs) + fs) % fs > fs / 2;
export const butter3Gain = (f, fc) => 1 / Math.sqrt(1 + (f / fc) ** 6);

/** The spike shape of the module (template() of the programs) at FS, from -0.8 ms to 1.4 ms. */
export function template(width) {
  const n = Math.round((1.4e-3 + 0.8e-3) * FS - 1e-9 * FS);
  const w = width * 1e-3, y = new Float64Array(n);
  let big = 0;
  for (let i = 0; i < n; i += 1) {
    const t = -0.8e-3 + i / FS;
    y[i] = -Math.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * Math.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2));
    big = Math.max(big, Math.abs(y[i]));
  }
  for (let i = 0; i < n; i += 1) y[i] /= big;
  return y;
}
export function troughToPeak(width) {
  const y = template(width);
  let i = 0;
  for (let k = 1; k < y.length; k += 1) if (y[k] < y[i]) i = k;
  let j = i;
  for (let k = i; k < y.length; k += 1) if (y[k] > y[j]) j = k;
  return (j - i) / FS * 1e3;
}

/** Third-order Butterworth low-pass at fc for rate fs, as scipy.signal.butter makes it (bilinear,
 *  pre-warped), run causally from rest like scipy.signal.sosfilt. */
export function butter3(x, fc, fs) {
  const warped = 4 * Math.tan(Math.PI * (2 * fc / fs) / 2);
  const poles = [-2, 0, 2].map(m => [-Math.cos(Math.PI * m / 6) * warped, -Math.sin(Math.PI * m / 6) * warped]);   // -exp(i pi m / 6), as scipy's buttap
  const div = ([a, b], [c, d]) => { const q = c * c + d * d; return [(a * c + b * d) / q, (b * c - a * d) / q]; };
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const zp = poles.map(p => div([4 + p[0], p[1]], [4 - p[0], -p[1]]));
  let prod = [1, 0];
  poles.forEach(p => { prod = mul(prod, [4 - p[0], -p[1]]); });
  const gain = div([warped ** 3, 0], prod)[0];
  const real = zp.find(p => Math.abs(p[1]) < 1e-12) ?? zp[1];
  const pair = zp.find(p => p[1] > 1e-12);
  const a1 = -2 * pair[0], a2 = pair[0] ** 2 + pair[1] ** 2, r = real[0];
  const y = new Float64Array(x.length);
  let s1x = 0, s1y = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i += 1) {
    const u = gain * (x[i] + s1x) + r * s1y;      // (1 + z^-1) / (1 - r z^-1)
    s1x = x[i]; s1y = u;
    const v = u + 2 * x1 + x2 - a1 * y1 - a2 * y2; // (1 + z^-1)^2 / (1 + a1 z^-1 + a2 z^-2)
    x2 = x1; x1 = u; y2 = y1; y1 = v;
    y[i] = v;
  }
  return y;
}

/** scipy.signal.resample for a real, even-length segment raised to `num` points (num > length). */
export function resample(seg, num) {
  const n = seg.length, half = n / 2, re = new Float64Array(half + 1), im = new Float64Array(half + 1);
  for (let k = 0; k <= half; k += 1) for (let j = 0; j < n; j += 1) { re[k] += seg[j] * Math.cos(2 * Math.PI * k * j / n); im[k] -= seg[j] * Math.sin(2 * Math.PI * k * j / n); }
  const out = new Float64Array(num);
  for (let m = 0; m < num; m += 1) {
    let s = re[0];
    for (let k = 1; k < half; k += 1) s += 2 * (re[k] * Math.cos(2 * Math.PI * k * m / num) - im[k] * Math.sin(2 * Math.PI * k * m / num));
    s += re[half] * Math.cos(2 * Math.PI * half * m / num) - im[half] * Math.sin(2 * Math.PI * half * m / num);
    out[m] = s / n;
  }
  return out;
}

const argmin = y => { let i = 0; for (let k = 1; k < y.length; k += 1) if (y[k] < y[i]) i = k; return i; };

/** One spike through the filter (corner = share of fs, or null for none) and sampled at fs, as in
 *  spike_sampling.one(): trough kept, worst sampled trough and timing, the same after interpolation.
 *  Also returns what the lab draws: the spike, the filtered spike and the worst phase's samples. */
export function spike(width, fs, corner) {
  const t = template(width), pad = 4000, y0 = new Float64Array(t.length + 2 * pad);
  y0.set(t, pad);
  const y = corner === null ? y0 : butter3(y0, corner * fs, FS);
  const k = FS / fs, deep = y[argmin(y)], where = argmin(y), base = y0[argmin(y0)];
  const phases = [...new Set(Array.from({ length: 24 }, (_, i) => Math.trunc(i * (k - 1) / 23)))];
  let raw = Infinity, rawUs = 0, interp = Infinity, interpUs = 0, worst = null;
  phases.forEach(ph => {
    const s = []; for (let i = ph; i < y.length; i += k) s.push(y[i]);
    const i = argmin(s), lo = Math.max(i - 32, 0), seg = s.slice(lo, lo + 64);
    const share = s[i] / deep;
    if (share < raw) { raw = share; worst = { ph, s }; }
    rawUs = Math.max(rawUs, Math.abs(ph + i * k - where) / FS * 1e6);
    const up = resample(seg, 64 * k), j = argmin(up);
    interp = Math.min(interp, up[j] / deep);
    interpUs = Math.max(interpUs, Math.abs(ph + lo * k + j - where) / FS * 1e6);
  });
  return { kept: deep / base, raw, rawUs, interp, interpUs, y0, y, pad, worst, k };
}

/* ---------------------------------------------------------------- the step (quantize.py) */

function erf(x) {                       // Abramowitz and Stegun 7.1.26 is not enough here: use a series / continued fraction
  const z = Math.abs(x);
  let r;
  if (z < 3) {                          // Taylor series, exact to double precision for |x| < 3 with enough terms
    let term = z, sum = z;
    for (let n = 1; n < 80; n += 1) { term *= -z * z / n; sum += term / (2 * n + 1); }
    r = 2 / Math.sqrt(Math.PI) * sum;
  } else {                              // continued fraction for erfc
    let f = 0;
    for (let n = 60; n >= 1; n -= 1) f = n / 2 / (z + f);
    r = 1 - Math.exp(-z * z) / Math.sqrt(Math.PI) / (z + f);
  }
  return x < 0 ? -r : r;
}
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const phi = z => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

function cellsAround(mu, sigma, reach = 8) {
  const out = [];
  for (let k = Math.floor(mu - reach * sigma) - 1; k <= Math.ceil(mu + reach * sigma) + 1; k += 1) out.push([k, (k - 0.5 - mu) / sigma, (k + 0.5 - mu) / sigma]);
  return out;
}
/** E[e], E[e^2] for e = round(y) - y, y = mu + sigma z. */
export function moments(mu, sigma) {
  if (sigma === 0) { const e = Math.round(mu) - mu; return [e, e * e]; }
  let m1 = 0, m2 = 0;
  cellsAround(mu, sigma).forEach(([k, a, b]) => {
    const P = Phi(b) - Phi(a), M1 = phi(a) - phi(b), M2 = P + a * phi(a) - b * phi(b), d = k - mu;
    m1 += d * P - sigma * M1; m2 += d * d * P - 2 * d * sigma * M1 + sigma * sigma * M2;
  });
  return [m1, m2];
}
const sine = (amplitude, points) => Array.from({ length: points }, (_, i) => amplitude * Math.sin(2 * Math.PI * (i + 0.5) / points + 0.3));
/** r.m.s. error over 1/sqrt(12) and the error's correlation with a slow sine of 3 steps. */
export function slowSine(sigma, amplitude = 3, points = 2000) {
  const v = sine(amplitude, points);
  let e2 = 0, ev = 0, vv = 0;
  v.forEach(x => { const [m1, m2] = moments(x, sigma); e2 += m2; ev += m1 * x; vv += x * x; });
  e2 /= points; ev /= points; vv /= points;
  return [Math.sqrt(e2 * 12), ev / Math.sqrt(e2 * vv)];
}
/** Share of samples in each of `bins` error bins from -1/2 to +1/2. */
export function errorHistogram(sigma, bins = 20, amplitude = 3, points = 400, sub = 8) {
  const v = sine(amplitude, points), h = new Array(bins).fill(0);
  if (sigma === 0) {
    v.forEach(x => { const e = Math.round(x) - x; h[Math.min(bins - 1, Math.floor((e + 0.5) * bins))] += 1 / points; });
    return h;
  }
  const kmax = Math.trunc(amplitude + 10 * sigma) + 2;
  for (let b = 0; b < bins; b += 1) {
    let acc = 0;
    for (let s = 0; s < sub; s += 1) {
      const u = -0.5 + b / bins + (s + 0.5) / (sub * bins);
      let d = 0;
      v.forEach(x => { for (let k = -kmax; k <= kmax; k += 1) d += phi((k - u - x) / sigma) / sigma; });
      acc += d / points;
    }
    h[b] = acc / sub / bins;
  }
  return h;
}
export const bump = () => Array.from({ length: 200 }, (_, t) => 0.3 * Math.exp(-0.5 * ((t - 100) / 20) ** 2));
/** Expected average of the rounded bump over `trials`, its spread, and the r.m.s. error over the bump's size. */
export function averaged(sigma, trials) {
  const g = bump(), mean = [], sd = [];
  g.forEach(x => {
    if (sigma === 0) { mean.push(Math.round(x)); sd.push(0); return; }
    let m = 0, m2 = 0;
    cellsAround(x, sigma).forEach(([k, a, b]) => { const P = Phi(b) - Phi(a); m += k * P; m2 += k * k * P; });
    mean.push(m); sd.push(Math.sqrt(Math.max(0, m2 - m * m)));
  });
  let num = 0, den = 0;
  g.forEach((x, i) => { num += (mean[i] - x) ** 2 + sd[i] ** 2 / trials; den += x * x; });
  return { mean, spread: sd.map(s => s / Math.sqrt(trials)), error: Math.sqrt(num / den), bump: g };
}
