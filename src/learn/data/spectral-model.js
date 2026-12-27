/* Arithmetic behind the labs of Spectral and Time-Frequency Analysis of Neural Signals.
 * Lab A (bursts or a hum) and lab D (coherence in nothing) draw fresh simulated data here, with a
 * fixed seed; lab C runs the readings of public/learn-code/spectral/world.py on the exact density
 * (check_labs.mjs compares readings() with the program's numbers). */

/* ---------------------------------------------------------------- random numbers */
export function rng(seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let spare = null;
  const normal = () => {
    if (spare !== null) { const v = spare; spare = null; return v; }
    let u = 0, v = 0;
    while (u === 0) u = uniform();
    v = uniform();
    const r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  };
  return { uniform, normal };
}

/* ---------------------------------------------------------------- FFT (radix 2, in place) */
export function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (inverse ? 2 : -2) * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k + len / 2] = re[i + k] - ar; im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar; im[i + k] += ai;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i += 1) { re[i] /= n; im[i] /= n; }
}
const pow2 = n => 1 << Math.ceil(Math.log2(n));

/* ---------------------------------------------------------------- lab A: bursts or a hum */
export const A_FS = 250, A_SECONDS = 10, A_F0 = 20;
export const A_FREQS = Array.from({ length: 37 }, (_, i) => 4 + i);

function pinkNoise(r, n) {
  const m = pow2(n), re = new Float64Array(m), im = new Float64Array(m);
  for (let k = 1; k < m / 2; k += 1) {
    const f = k * A_FS / m, a = 1 / f;
    re[k] = a * r.normal(); im[k] = a * r.normal();
    re[m - k] = re[k]; im[m - k] = -im[k];
  }
  fft(re, im, true);
  return Array.from(re.slice(0, n));
}

/** Mean Welch density (2 s Hann segments, half overlap) over 15-29 Hz: the same reading lab A shows. */
export function bandPower(x) {
  const s = welchDensity(x);
  let sum = 0, k = 0;
  s.f.forEach((f, i) => { if (f >= 15 && f <= 29) { sum += s.p[i]; k += 1; } });
  return sum / k;
}


/** One 10 s trace: a 20 Hz rhythm with fixed 15-29 Hz power, plus 1/f^2 background at the given
 *  ratio. kind 'bursts': bursts of the given FWHM at 1 per s; 'gauss': the same 150 ms shape driven
 *  by continuous noise; durationMs null: a steady rhythm. */
export function burstTrace(durationMs, ratio, seed = 26, kind = 'bursts') {
  const n = A_FS * A_SECONDS, r = rng(seed), t = Array.from({ length: n }, (_, i) => i / A_FS);
  let rhythm;
  if (durationMs === null) {
    const ph = r.uniform() * 2 * Math.PI;
    rhythm = t.map(s => Math.cos(2 * Math.PI * A_F0 * s + ph));
  } else {
    const sig = durationMs / 1000 / (2 * Math.sqrt(2 * Math.log(2)));
    rhythm = new Array(n).fill(0);
    for (let i = 0; i < n; i += 1) {
      if (kind === 'gauss' || r.uniform() < 1 / A_FS) {
        const sign = kind === 'gauss' ? r.normal() : (r.uniform() < 0.5 ? -1 : 1), half = Math.ceil(4 * sig * A_FS);
        for (let j = Math.max(0, i - half); j < Math.min(n, i + half); j += 1) {
          const d = (j - i) / A_FS;
          rhythm[j] += sign * Math.exp(-d * d / (2 * sig * sig)) * Math.cos(2 * Math.PI * A_F0 * d);
        }
      }
    }
  }
  const bg = pinkNoise(r, n);
  const er = bandPower(rhythm) || 1, eb = bandPower(bg);
  const kr = Math.sqrt(ratio / er), kb = Math.sqrt(1 / eb);
  return { t, rhythm: rhythm.map(v => v * kr), x: rhythm.map((v, i) => v * kr + bg[i] * kb) };
}

/** Morlet power (unit-energy wavelets, sigma = cycles / (2 pi f)) at A_FREQS, over time. */
export function morletMap(x, cycles) {
  const n = x.length, m = pow2(n + Math.ceil(10 * cycles / (2 * Math.PI * 4) * A_FS) + 2);
  const xr = new Float64Array(m), xi = new Float64Array(m);
  x.forEach((v, i) => { xr[i] = v; });
  fft(xr, xi);
  return A_FREQS.map(f => {
    const sig = cycles / (2 * Math.PI * f), half = Math.ceil(5 * sig * A_FS), wr = new Float64Array(m), wi = new Float64Array(m);
    let e = 0;
    for (let j = -half; j <= half; j += 1) {
      const d = j / A_FS, g = Math.exp(-d * d / (2 * sig * sig));
      wr[j + half] = g * Math.cos(2 * Math.PI * f * d); wi[j + half] = g * Math.sin(2 * Math.PI * f * d);
      e += g * g;
    }
    const s = Math.sqrt(e);
    for (let k = 0; k < m; k += 1) { wr[k] /= s; wi[k] /= s; }
    fft(wr, wi);
    const yr = new Float64Array(m), yi = new Float64Array(m);
    for (let k = 0; k < m; k += 1) { yr[k] = xr[k] * wr[k] - xi[k] * wi[k]; yi[k] = xr[k] * wi[k] + xi[k] * wr[k]; }
    fft(yr, yi, true);
    return Array.from({ length: n }, (_, i) => yr[i + half] ** 2 + yi[i + half] ** 2);
  });
}

/** Welch density (2 s Hann segments, half overlap) on 0..fs/2. */
export function welchDensity(x, seg = 2 * A_FS) {
  const w = Array.from({ length: seg }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / seg));
  const ww = w.reduce((s, v) => s + v * v, 0), out = new Array(seg / 2 + 1).fill(0);
  let count = 0;
  for (let start = 0; start + seg <= x.length; start += seg / 2) {
    const re = new Float64Array(seg), im = new Float64Array(seg);
    for (let i = 0; i < seg; i += 1) re[i] = x[start + i] * w[i];
    fft(re, im);
    for (let k = 0; k <= seg / 2; k += 1) out[k] += (re[k] ** 2 + im[k] ** 2) / (A_FS * ww) * (k && k < seg / 2 ? 2 : 1);
    count += 1;
  }
  return { f: out.map((_, k) => k * A_FS / seg), p: out.map(v => v / count) };
}

/** The share of time above 6 x the median at 20 Hz, and the event rule's count, on a map whose
 *  edges (one wavelet half-width at 4 Hz) are left out. */
export function burstReadings(map, cycles) {
  const edge = Math.ceil(3 * cycles / (2 * Math.PI * 4) * A_FS), n = map[0].length;
  const cut = row => row.slice(edge, n - edge);
  const band = map.map((row, i) => (A_FREQS[i] >= 15 && A_FREQS[i] <= 29 ? cut(row) : null));
  const median = arr => { const s = [...arr].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const med = band.map(r => (r ? median(r) : null));
  const i20 = A_FREQS.indexOf(20), p20 = band[i20];
  const share = p20.filter(v => v > 6 * med[i20]).length / p20.length;
  let events = 0;
  for (let i = 0; i < A_FREQS.length; i += 1) {
    if (!band[i] || !band[i - 1] || !band[i + 1]) continue;
    for (let j = 1; j < band[i].length - 1; j += 1) {
      const z = band[i][j] / med[i];
      if (z <= 6) continue;
      let top = true;
      for (let di = -1; di <= 1 && top; di += 1) for (let dj = -1; dj <= 1; dj += 1) {
        if ((di || dj) && band[i + di][j + dj] / med[i + di] > z) { top = false; break; }
      }
      if (top) events += 1;
    }
  }
  return { share, events, seconds: (n - 2 * edge) / A_FS, edge };
}

/* ---------------------------------------------------------------- lab C: rhythm or background */
export const C_FS = 500, C_SEG = 1000;
export const cFreqs = Array.from({ length: C_SEG / 2 + 1 }, (_, k) => k * C_FS / C_SEG);

/** The exact density of world.aperiodic_target (offset in dB, peak height in log10 units). */
export function target(f, chi, offDb, h, sd = 1.2, pivot = 20) {
  const ap = f > 0 ? (f / pivot) ** (-chi) : 0;
  return ap * 10 ** (offDb / 10) * 10 ** (h * Math.exp(-((f - 10) ** 2) / (2 * sd * sd)));
}

function polyfit1(x, y) {
  const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0;
  for (let i = 0; i < n; i += 1) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  const b = sxy / sxx;
  return [b, my - b * mx];
}

/** world.readings on a density p over cFreqs (all in dB, exponent as a number). */
export function readings(p, f = cFreqs) {
  const mean = (lo, hi) => { let s = 0, k = 0; f.forEach((v, i) => { if (v >= lo && v <= hi) { s += p[i]; k += 1; } }); return s / k; };
  const tot = mean(1, 45), out = {};
  [['theta 4-8', 4, 8], ['alpha 8-12', 8, 12], ['beta 13-30', 13, 30], ['gamma 30-45', 30, 45]].forEach(([k, a, b]) => {
    const bp = mean(a, b);
    out[`band ${k}`] = 10 * Math.log10(bp);
    out[`relative ${k}`] = 10 * Math.log10(bp / tot);
  });
  const lf = [], lp = [];
  f.forEach((v, i) => { if (i > 0) { lf.push(Math.log10(v)); lp.push(Math.log10(p[i])); } });
  const ff = f.slice(1);
  const pick = test => { const xs = [], ys = []; ff.forEach((v, i) => { if (test(v)) { xs.push(lf[i]); ys.push(lp[i]); } }); return [xs, ys]; };
  const [fx, fy] = pick(v => (v >= 5 && v <= 7) || (v >= 13 && v <= 15));
  const [b1, a1] = polyfit1(fx, fy);
  const al = []; ff.forEach((v, i) => { if (v >= 8 && v <= 12) al.push(i); });
  out['flank alpha'] = 10 * al.reduce((s, i) => s + lp[i] - (a1 + b1 * lf[i]), 0) / al.length;
  const [gx, gy] = pick(v => v >= 2 && v <= 45 && !(v >= 6 && v <= 14));
  const [b2, a2] = polyfit1(gx, gy);
  out['fit alpha'] = 10 * Math.max(...al.map(i => lp[i] - (a2 + b2 * lf[i])));
  out['fit exponent'] = -b2;
  return out;
}

/* ---------------------------------------------------------------- lab D: coherence in nothing */
/** Per-trial Fourier coefficients at one frequency: a shared source of share `mix` in both. */
export function coherenceTrials(nTrials, mix, seed) {
  const r = rng(seed), a = Math.sqrt(mix), b = Math.sqrt(1 - mix), out = [];
  for (let i = 0; i < nTrials; i += 1) {
    const sr = r.normal(), si = r.normal();
    out.push({ xr: a * sr + b * r.normal(), xi: a * si + b * r.normal(), yr: a * sr + b * r.normal(), yi: a * si + b * r.normal() });
  }
  return out;
}

export function coherency(trials, order = null) {
  let cr = 0, ci = 0, px = 0, py = 0;
  trials.forEach((t, i) => {
    const u = order ? trials[order[i]] : t;
    cr += t.xr * u.yr + t.xi * u.yi; ci += t.xi * u.yr - t.xr * u.yi;
    px += t.xr ** 2 + t.xi ** 2; py += u.yr ** 2 + u.yi ** 2;
  });
  const d = Math.sqrt(px * py);
  return { re: cr / d, im: ci / d, abs: Math.hypot(cr, ci) / d };
}

/** The trial-shuffled level: the mean |C| over shuffles of one channel's trial order. */
export function shuffledLevel(trials, seed, shuffles = 50) {
  const r = rng(seed), n = trials.length;
  let s = 0;
  for (let k = 0; k < shuffles; k += 1) {
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i -= 1) { const j = Math.floor(r.uniform() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    s += coherency(trials, order).abs;
  }
  return s / shuffles;
}
