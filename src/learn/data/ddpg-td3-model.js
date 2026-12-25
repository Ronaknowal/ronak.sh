// Models behind the drawings and labs of the DDPG and TD3 lesson.
// They repeat greenhouse.py, promise.py and limits.py; the check script compares them.

/* ---------------------------------------------------------------- one temperature */

const KEEP = 0.9, EFFORT = 0.5, GAMMA = 0.9;
export const costFactor = k => (1 + EFFORT * k * k) / (1 - GAMMA * (KEEP - k) ** 2);
export const expectedReturn = k => -10 * costFactor(k);            // starts +4 and −2, equal chance
export const slopeInA = (k, s, a) => -2 * EFFORT * a - 2 * GAMMA * costFactor(k) * (KEEP * s + a);
export const qValue = (k, s, a) => -(s * s + EFFORT * a * a) - GAMMA * costFactor(k) * (KEEP * s + a) ** 2;
export function walk(k, start, steps = 200) {
  const rows = [];
  for (let t = 0, s = start; t < steps; t++) {
    const a = -k * s, up = slopeInA(k, s, a), fade = GAMMA ** t;
    rows.push({ t, s, a, up, turn: -s, fade, product: fade * -s * up });
    s = KEEP * s + a;
  }
  return rows;
}
export const journeySlope = (k, start) => walk(k, start).reduce((sum, row) => sum + row.product, 0);

/* ---------------------------------------------------------------- noisy answers */

export function generator(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const normal = random => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

export const settings = Array.from({ length: 401 }, (_, i) => -2 + i / 100);
export const comfort = a => 1 - 0.5 * (a - 0.5) ** 2;
export function askVisitors(random, n, noise) {
  const a = Array.from({ length: n }, () => 4 * random() - 2);
  return { a, y: a.map(x => comfort(x) + noise * normal(random)) };
}

// Ridge fit of `size` features to the answers. `fill(x, f)` writes the features of x into f.
function ridge(fill, size, { a, y }, weight) {
  const mean = y.reduce((s, v) => s + v, 0) / y.length, f = new Float64Array(size), w = size + 1;
  const M = new Float64Array(size * w);
  a.forEach((x, n) => {
    fill(x, f);
    for (let i = 0; i < size; i++) {
      const fi = f[i];
      if (fi) { for (let j = i; j < size; j++) M[i * w + j] += fi * f[j]; M[i * w + size] += fi * (y[n] - mean); }
    }
  });
  for (let i = 0; i < size; i++) { M[i * w + i] += weight; for (let j = 0; j < i; j++) M[i * w + j] = M[j * w + i]; }
  // Elimination without row swaps is safe: the matrix is symmetric and positive definite.
  for (let i = 0; i < size; i++) for (let r = i + 1; r < size; r++) {
    const g = M[r * w + i] / M[i * w + i];
    if (g) for (let c = i; c < w; c++) M[r * w + c] -= g * M[i * w + c];
  }
  const out = new Float64Array(size);
  for (let i = size - 1; i >= 0; i--) { let t = M[i * w + size]; for (let c = i + 1; c < size; c++) t -= M[i * w + c] * out[c]; out[i] = t / M[i * w + i]; }
  return x => { fill(x, f); let t = mean; for (let i = 0; i < size; i++) t += f[i] * out[i]; return t; };
}
const centres = Array.from({ length: 13 }, (_, i) => -2.4 + 0.4 * i);
export const bumpFit = data => ridge((x, f) => { for (let i = 0; i < 13; i++) f[i] = Math.exp(-((x - centres[i]) ** 2) / 0.32); }, 13, data, 0.3);
export const bumpCurve = data => settings.map(bumpFit(data));
export const drawUnits = random => Array.from({ length: 30 }, () => [2 * normal(random), 8 * random() - 4]);
export const networkFit = (units, data) => ridge((x, f) => { for (let i = 0; i < units.length; i++) f[i] = Math.max(0, units[i][0] * x + units[i][1]) / Math.sqrt(units.length); }, units.length, data, 0.03);
export const smallNetwork = (units, data) => settings.map(networkFit(units, data));
/** Walk uphill to the nearest top. */
export function climb(curve, start) {
  let i = start;
  for (;;) {
    if (i + 1 < curve.length && curve[i + 1] > curve[i]) i++;
    else if (i > 0 && curve[i - 1] > curve[i]) i--;
    else return i;
  }
}

const climbFit = (fit, start) => {
  let i = start, here = fit(settings[i]);
  for (;;) {
    const right = i + 1 < settings.length ? fit(settings[i + 1]) : -Infinity, left = i > 0 ? fit(settings[i - 1]) : -Infinity;
    if (right > here) { i++; here = right; } else if (left > here) { i--; here = left; } else return i;
  }
};

/** Promise minus truth at the actor's stop and at a random setting, for many fresh sets of answers. */
export function promiseErrors(n, noise, seed, sets) {
  const random = generator(seed), stop = [], anywhere = [], error = (fit, i) => fit(settings[i]) - comfort(settings[i]);
  for (let i = 0; i < sets; i++) {
    const fit = bumpFit(askVisitors(random, n, noise)), start = Math.floor(random() * settings.length);
    stop.push(error(fit, climbFit(fit, start)));
    anywhere.push(error(fit, start));
  }
  return { stop, anywhere };
}

/** Two small networks. Mean errors where the actor of the first one stops, and the first pair to draw. */
export function twoCritics(shared, noise, seed, sets, n = 30) {
  const random = generator(seed), sum = [0, 0, 0];
  let shown = null;
  for (let i = 0; i < sets; i++) {
    const data = askVisitors(random, n, noise), other = askVisitors(random, n, noise);
    const one = networkFit(drawUnits(random), data), two = networkFit(drawUnits(random), shared ? data : other);
    const end = climbFit(one, Math.floor(random() * settings.length)), x = settings[end], t = comfort(x);
    [one(x) - t, two(x) - t, Math.min(one(x), two(x)) - t].forEach((v, k) => { sum[k] += v / sets; });
    if (!i) shown = { one: settings.map(one), two: settings.map(two), end, data, other };
  }
  return { ...shown, mean: sum };
}

/* ---------------------------------------------------------------- limits */

/** Actions after each update, from the one that belongs to u, until |a| ≤ 0.5. The critic prefers 0. */
export function wayBack(start, rule, step = 0.1) {
  let u = start, a = Math.tanh(u);
  const path = [a];
  while (Math.abs(a) > 0.5) {
    if (rule === 'tanh') { u -= step * a * (1 - Math.tanh(u) ** 2); a = Math.tanh(u); }
    else a -= step * a * (a > 0 ? (a + 1) / 2 : (1 - a) / 2);
    path.push(a);
  }
  return path;
}

/* ---------------------------------------------------------------- other drawings */

export const twoWays = a => Math.exp(-((a - 1) ** 2) / 0.18) + 0.7 * Math.exp(-((a + 1) ** 2) / 0.18);
/** A gentle hill with a false spike (height 2, width 0.05), averaged with noise of spread `s`. */
export const spike = (a, s) => { const w = Math.hypot(0.05, s); return (2 * 0.05 / w) * Math.exp(-((a - 0.4) ** 2) / (2 * w * w)); };
