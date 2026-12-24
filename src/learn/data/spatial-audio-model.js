/* The numbers behind the spatial audio lesson, computed in the page.
 * Angles: 0 ahead, positive to the LEFT, in degrees. The head is a hard ball without outer ears.
 * The same rules are in public/learn-code/spatial-audio/ (Python). */

export const HEAD = 0.0875, SOUND = 343, RATE = 16000;
export const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ------------------------------------------------------------ two ears */

/** Delay between the ears in seconds, by the path round the head. Positive: left ear first. */
export const pathDelay = azimuth => HEAD / SOUND * (rad(azimuth) + Math.sin(rad(azimuth)));

/** Complex pressure [re, im] at a point on the ball; angle between source and ear in degrees. */
export function atEar(frequency, angle) {
  const x = 2 * Math.PI * frequency * HEAD / SOUND, c = -Math.cos(rad(angle));
  let before = [Math.cos(x) / x, Math.sin(x) / x], h = [Math.sin(x) / x, -Math.cos(x) / x];
  let pBefore = 0, p = 1, re = 0, im = 0;
  const terms = Math.floor(x + 12 + 4 * Math.cbrt(x));
  for (let m = 0; m < terms; m++) {
    const sr = before[0] - (m + 1) / x * h[0], si = before[1] - (m + 1) / x * h[1], size = sr * sr + si * si, k = (2 * m + 1) * p / size;
    /* k * conj(slope), times i^(m+1) */
    const a = k * sr, b = -k * si, turn = (m + 1) % 4;
    re += [a, -b, -a, b][turn]; im += [b, a, -b, -a][turn];
    const next = [(2 * m + 1) / x * h[0] - before[0], (2 * m + 1) / x * h[1] - before[1]];
    before = h; h = next;
    const pNext = ((2 * m + 1) * c * p - m * pBefore) / (m + 1); pBefore = p; p = pNext;
  }
  return [re / (x * x), im / (x * x)];
}
const decibels = ([re, im]) => 20 * Math.log10(Math.hypot(re, im));
/** Left ear minus right ear, in decibels. */
export const levelDifference = (frequency, azimuth) => decibels(atEar(frequency, 90 - azimuth)) - decibels(atEar(frequency, 90 + azimuth));

/** The two head filters at a given rate, about 5 ms long. */
export function headFilters(azimuth, rate) {
  const length = 2 * Math.round(rate / 375), half = length / 2, lead = Math.round(rate / 1000);
  return [90 - azimuth, 90 + azimuth].map(angle => {
    const bins = list(half + 1, k => {
      if (!k) return [1, 0];
      const [re, im] = atEar(k * rate / length, angle), t = -2 * Math.PI * k * lead / length, c = Math.cos(t), s = Math.sin(t);
      return [re * c + im * s, re * s - im * c];
    });
    return list(length, n => {
      let sum = bins[0][0] + bins[half][0] * (n % 2 ? -1 : 1);
      for (let k = 1; k < half; k++) { const t = 2 * Math.PI * (k * n % length) / length; sum += 2 * (bins[k][0] * Math.cos(t) - bins[k][1] * Math.sin(t)); }
      return sum / length;
    });
  });
}
export function convolve(x, g) {
  const y = new Float64Array(x.length + g.length - 1);
  for (let n = 0; n < x.length; n++) if (x[n]) for (let j = 0; j < g.length; j++) y[n + j] += x[n] * g[j];
  return y;
}

/* ------------------------------------------------------------ sounds, built at the device's own rate */

export const PEAK = 0.15;
const fade = (n, count, rate) => { const edge = 0.02 * rate; return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, n / edge, (count - 1 - n) / edge))); };
/** Noise from a fixed seed, smooth at both ends. */
export function noise(rate, seconds, seed = 7) {
  let a = seed >>> 0;
  const random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const count = Math.round(rate * seconds);
  return list(count, n => (2 * random() - 1) * fade(n, count, rate));
}
const scaled = (channels, peak = PEAK) => { let most = 0; for (const c of channels) for (const v of c) most = Math.max(most, Math.abs(v)); return channels.map(c => Float32Array.from(c, v => v * peak / most)); };

/** A tone with a given delay (seconds) and level difference (dB) between the ears. */
export function earTone(rate, pitch, delay, level) {
  const count = Math.round(0.8 * rate), spare = Math.ceil(0.001 * rate), body = 0.79 * rate;
  const ear = (late, gain) => list(count + spare, n => { const s = n - late * rate; return s <= 0 || s >= body ? 0 : gain * Math.sin(2 * Math.PI * pitch * s / rate) * fade(s, body, rate); });
  return scaled([ear(Math.max(0, -delay), 10 ** (level / 40)), ear(Math.max(0, delay), 10 ** (-level / 40))]);
}
/** Three short bursts of noise through the round-head filters. */
export function filteredNoise(rate, azimuth) {
  const burst = noise(rate, 0.18), gap = Math.round(0.12 * rate), x = [];
  for (let i = 0; i < 3; i++) { x.push(...burst); if (i < 2) for (let n = 0; n < gap; n++) x.push(0); }
  return scaled(headFilters(azimuth, rate).map(g => convolve(x, g)));
}
/** A tone in one ear only: 0 left, 1 right. */
export function oneEar(rate, ear) {
  const count = Math.round(0.6 * rate), tone = list(count, n => Math.sin(2 * Math.PI * 440 * n / rate) * fade(n, count, rate));
  return scaled([0, 1].map(c => (c === ear ? tone : new Array(count).fill(0))));
}
/** Noise with or without one later, weaker copy. The direct part has the same level in both. */
export function withReflection(rate, late, gain) {
  const x = noise(rate, 0.25), shift = late * rate, whole = Math.floor(shift), part = shift - whole, y = new Float32Array(x.length + whole + 2);
  for (let n = 0; n < x.length; n++) { y[n] += x[n]; y[n + whole] += gain * (1 - part) * x[n]; y[n + whole + 1] += gain * part * x[n]; }
  return [y.map(v => v * PEAK / 2)];
}
/** Delay (right after left, seconds) at which the two signals match best, and left minus right level in dB. */
export function measure([left, right], rate) {
  const reach = Math.ceil(0.001 * rate), at = lag => { let s = 0; for (let n = Math.max(0, -lag); n < Math.min(left.length, right.length - lag); n++) s += left[n] * right[n + lag]; return s; };
  const r = list(2 * reach + 1, i => at(i - reach));
  let best = 1; for (let i = 1; i < r.length - 1; i++) if (r[i] > r[best]) best = i;
  const [a, b, c] = [r[best - 1], r[best], r[best + 1]], bend = a - 2 * b + c, power = x => x.reduce((s, v) => s + v * v, 0);
  return { delay: (best - reach + (bend ? 0.5 * (a - c) / bend : 0)) / rate, level: 10 * Math.log10(power(left) / power(right)) };
}

/* ------------------------------------------------------------ one reflection from the floor */

/** Source and listener at the same height, `distance` apart, in metres; `keep` is the share of pressure the floor returns. */
export function reflection(distance, height, keep) {
  const path = Math.hypot(distance, 2 * height), gain = keep * distance / path;
  return { path, direct: distance / SOUND, bounced: path / SOUND, late: (path - distance) / SOUND, gain, level: 20 * Math.log10(gain) };
}

/* ------------------------------------------------------------ first-order ambisonics: W, Y, Z, X */

export const encode = azimuth => [1, Math.sin(rad(azimuth)), 0, Math.cos(rad(azimuth))];
export const turnHead = ([W, Y, Z, X], left) => { const c = Math.cos(rad(left)), s = Math.sin(rad(left)); return [W, c * Y - s * X, Z, s * Y + c * X]; };
/** Loudness factor towards a direction `away` degrees from the source, 1 at the source. */
export const lobe = (away, order) => { let s = 1; for (let n = 1; n <= order; n++) s += 2 * Math.cos(n * rad(away)); return s / (2 * order + 1); };
export const lobeWidth = order => { let a = 0; while (lobe(a, order) > Math.SQRT1_2) a += 0.01; return 2 * a; };
export const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;

/* ------------------------------------------------------------ a line of microphones */

export function response(angle, steer, spacing, pitch, microphones) {
  const step = 2 * Math.PI * pitch * spacing / SOUND * (Math.sin(rad(angle)) - Math.sin(rad(steer)));
  let re = 0, im = 0;
  for (let m = 0; m < microphones; m++) { re += Math.cos(m * step); im += Math.sin(m * step); }
  return Math.hypot(re, im) / microphones;
}
export function falseDirections(steer, spacing, pitch) {
  const shift = SOUND / (pitch * spacing), found = [];
  for (let k = -50; k <= 50; k++) { const s = Math.sin(rad(steer)) + k * shift; if (k && Math.abs(s) <= 1) found.push(deg(Math.asin(s))); }
  return found;
}
export const correlate = (a, b, lag) => a.reduce((s, v, n) => s + v * (b[n + lag] ?? 0), 0);
