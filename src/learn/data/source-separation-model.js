import { FS, clip, dft, hann, picture, scaled } from './audio-sampling-model.js';

/* The source separation lesson's model: the same steps as public/learn-code/source-separation, run in the page.
 * A table is an array of frames, each with real parts re and imaginary parts im. Every frame is tapered. */

export { FS, picture, scaled };
export const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sum = (x, f = v => v) => { let s = 0; for (let i = 0; i < x.length; i++) s += f(x[i], i); return s; };
export const dB = v => 10 * Math.log10(v);
export const peak = x => { let top = 0; for (const v of x) top = Math.max(top, Math.abs(v)); return top; };
export const levelDb = x => dB(sum(x, v => v * v) / x.length);

/* ------------------------------------------------------------ table and way back */

const waves = new Map();
const wave = N => { if (!waves.has(N)) waves.set(N, [Float64Array.from({ length: N }, (_, i) => Math.cos(2 * Math.PI * i / N)), Float64Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * i / N))]); return waves.get(N); };
/** Sum over k of (re + i im)[k] e^(2 pi i k n / N), split by the smallest factor of N. */
function turnBack(re, im) {
  const N = re.length;
  if (N === 1) return [re, im];
  let p = 2; while (N % p) p++;
  const M = N / p, [c, s] = wave(N), a = new Float64Array(N), b = new Float64Array(N);
  for (let r = 0; r < p; r++) {
    const [u, v] = turnBack(Float64Array.from({ length: M }, (_, k) => re[k * p + r]), Float64Array.from({ length: M }, (_, k) => im[k * p + r]));
    for (let n = 0; n < N; n++) { const j = r * n % N, q = n % M; a[n] += u[q] * c[j] - v[q] * s[j]; b[n] += u[q] * s[j] + v[q] * c[j]; }
  }
  return [a, b];
}
/** Two real lists of N samples from their N/2 + 1 stored coefficients, in one transform: the second travels as the imaginary part. */
function inverse(A, B) {
  const K = A.re.length, N = 2 * (K - 1), re = new Float64Array(N), im = new Float64Array(N);
  for (let k = 0; k < N; k++) { const j = k < K ? k : N - k, sign = k < K ? 1 : -1; re[k] = (A.re[j] - sign * B.im[j]) / N; im[k] = (sign * A.im[j] + B.re[j]) / N; }
  return turnBack(re, im);
}
export function table(x, N = 400, H = N / 4) {
  const w = hann(N), T = 1 + Math.floor((x.length + N + H) / H);
  return list(T, m => { const f = new Float64Array(N); for (let j = 0; j < N; j++) { const n = m * H - N + j; if (n >= 0 && n < x.length) f[j] = x[n] * w[j]; } const [re, im] = turnBack(f, new Float64Array(N)); return { re: re.slice(0, N / 2 + 1), im: im.slice(0, N / 2 + 1).map(v => -v) }; });
}
export function back(Z, length, N = 400, H = N / 4) {
  const w = hann(N), out = new Float64Array(length), weight = new Float64Array(length);
  for (let first = 0; first < Z.length; first += 2) inverse(Z[first], Z[first + 1] ?? Z[first]).forEach((f, i) => {
    if (first + i < Z.length) for (let j = 0; j < N; j++) { const n = (first + i) * H - N + j; if (n >= 0 && n < length) { out[n] += f[j] * w[j]; weight[n] += w[j] * w[j]; } }
  });
  return out.map((v, n) => v / weight[n]);
}
export const powers = Z => Z.map(({ re, im }) => re.map((v, k) => v * v + im[k] * im[k]));
export const masked = (M, Z) => Z.map(({ re, im }, m) => ({ re: re.map((v, k) => v * M[m][k]), im: im.map((v, k) => v * M[m][k]) }));
/** Magnitude ratio mask from the two true parts' powers. */
export const ratioMask = (P, Q) => P.map((p, m) => p.map((v, k) => { const a = Math.sqrt(v), b = Math.sqrt(Q[m][k]); return a / (a + b + 1e-12); }));

/* ------------------------------------------------------------ scores: null where the score has no meaning */

export function sdr(s, y) { const wanted = sum(s, v => v * v); if (!wanted) return null; const error = sum(s, (v, n) => (v - y[n]) ** 2); return error < 1e-24 * wanted ? Infinity : dB(wanted / error); }
export function siSdr(s, y) {
  const wanted = sum(s, v => v * v), size = sum(y, v => v * v);
  if (!wanted || !size) return null;
  const a = sum(s, (v, n) => v * y[n]) / wanted, error = sum(s, (v, n) => (y[n] - a * v) ** 2);
  return error <= 1e-24 * size ? Infinity : a === 0 ? -Infinity : dB(a * a * wanted / error);
}

/* ------------------------------------------------------------ section 4: two stacks of harmonics */

const LOW = 200, starts = [[0.3, 1.9, 4.4, 2.2, 5.6, 0.9, 3.5, 5.1, 1.2, 2.9, 4.9, 0.1, 3.8, 1.6, 6.0], [2.6, 5.3, 0.7, 4.0, 1.5, 3.3, 5.9, 0.4, 4.6, 2.0, 3.0, 5.5, 1.0, 4.2, 2.4]];
/** Half a second of harmonics up to 3,000 Hz, with 20 ms fades and mean power 1. */
function stack(pitch, phases, fall) {
  const L = 8000, x = new Float64Array(L), r = 320;
  for (let h = 1; h <= 15 && h * pitch <= 3000; h++) for (let n = 0; n < L; n++) x[n] += h ** -fall * Math.cos(2 * Math.PI * h * pitch * n / FS + phases[h - 1]);
  for (let n = 0; n < r; n++) { const u = 0.5 - 0.5 * Math.cos(Math.PI * n / r); x[n] *= u; x[L - 1 - n] *= u; }
  const g = Math.sqrt(L / sum(x, v => v * v));
  return x.map(v => v * g);
}
export const secondPitch = semitones => LOW * 2 ** (semitones / 12);
export function overlap(semitones, N) {
  const one = stack(LOW, starts[0], 1), two = stack(secondPitch(semitones), starts[1], 0.6), x = one.map((v, n) => v + two[n]);
  const Z1 = table(one, N), Z2 = table(two, N), P = powers(Z1), Q = powers(Z2), Z = table(x, N);
  let small = 0, all = 0; P.forEach((p, m) => p.forEach((v, k) => { small += Math.min(v, Q[m][k]); all += v + Q[m][k]; }));
  const y = back(masked(ratioMask(P, Q), Z), x.length, N), middle = Math.round((4000 + N / 2) / (N / 4));
  return { one, two, x, y, shared: 200 * small / all, score: siSdr(one, y), before: siSdr(one, x), columns: [P[middle], Q[middle]] };
}

/* ------------------------------------------------------------ section 5: subtraction on the see-two clip */

function random(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Steady noise of mean power 1. "low" falls with frequency above 50 Hz. */
export function steadyNoise(kind, length, seed) {
  const N = 32768, draw = random(seed), g = Float64Array.from({ length: N }, () => Math.sqrt(-2 * Math.log(1 - draw())) * Math.cos(2 * Math.PI * draw())), [re, im] = dft(g);
  if (kind === 'low') for (let k = 0; k < re.length; k++) { const f = k * FS / N, c = f < 30 ? 0 : 1 / Math.max(50, f); re[k] *= c; im[k] *= c; }
  const x = inverse({ re, im }, { re, im })[0].slice(4000, 4000 + length), s = Math.sqrt(length / sum(x, v => v * v));
  return x.map(v => v * s);
}
const cases = new Map(), QUIET = [6, 30], HIGH = [75, 190];   // frames 6 to 29 lie in the first 0.2 s; rows 3,000 to 7,560 Hz
/** The see-two clip with one kind of noise, 5 dB below it. */
export function noisy(kind) {
  if (!cases.has(kind)) {
    const n = steadyNoise(kind, clip.length, kind === 'white' ? 11 : 12), g = Math.sqrt(sum(clip, v => v * v) / clip.length / 10 ** 0.5), other = n.map(v => v * g), x = clip.map((v, i) => v + other[i]);
    const Z = table(x), P = powers(Z), S = powers(table(clip)), E = list(201, k => sum(P.slice(...QUIET), row => row[k]) / (QUIET[1] - QUIET[0]));
    cases.set(kind, { x, other, Z, P, S, E, before: sdr(clip, x) });
  }
  return cases.get(kind);
}
/** The quiet end of the clip, 1.05 to 1.17 s: noise alone. */
const END = [172, 192];
export function subtract(kind, alpha, floor) {
  const { x, Z, P, S, E, before } = noisy(kind), M = P.map(p => p.map((v, k) => Math.min(1, Math.sqrt(Math.max(v - alpha * E[k], floor * E[k]) / Math.max(v, 1e-20)))));
  const y = back(masked(M, Z), x.length); let kept = 0, all = 0, left = 0, cells = 0;
  S.forEach((s, m) => { for (let k = HIGH[0]; k < HIGH[1]; k++) { all += s[k]; kept += M[m][k] ** 2 * s[k]; } });
  for (let m = END[0]; m < END[1]; m++) for (let k = 5; k < 196; k++) { cells++; if (P[m][k] > alpha * E[k]) left++; }
  return { x, y, P, R: P.map((p, m) => p.map((v, k) => v * M[m][k] ** 2)), S, before, score: sdr(clip, y), kept: kept / all, left, cells };
}
export { clip };

/* ------------------------------------------------------------ section 3: twelve values */

const target = [3, 3, -3, -3, 3, 3, -3, -3, 0.3, 0.3, -0.3, -0.3], other = list(12, i => (i % 2 ? -1 : 1));
export function twelve(share, level, state) {
  const s = state === 'silent' ? target.map(() => 0) : target, x = s.map((v, i) => v + other[i]);
  const y = s.map((v, i) => level * ((state === 'missing' && i > 7 ? 0 : v) + share * other[i])), rest = y.map((v, i) => v - (state === 'missing' && i > 7 ? 0 : level * s[i]));
  return { s, x, y, sdr: sdr(s, y), si: siSdr(s, y), before: sdr(s, x), quiet: sdr(s.slice(8), y.slice(8)), leftover: sum(rest, v => v * v) / 12 };
}
