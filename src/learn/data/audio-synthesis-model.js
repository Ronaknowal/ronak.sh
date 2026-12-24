import { clip, dft, hann, spectrogram } from './audio-sampling-model.js';
import { packedBooks, packedRebuilt, packedSecond } from './audio-synthesis-sounds.js';

/* The audio synthesis lesson's model: the same steps as the programmes in public/learn-code/audio-synthesis, run in the page. */

export const FS = 16000;
const TAU = 2 * Math.PI;
export const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sum = x => { let s = 0; for (const v of x) s += v * v; return s; };

function codes16(text) {
  const bytes = atob(text), out = new Float64Array(bytes.length / 2);
  for (let n = 0; n < out.length; n++) { const c = bytes.charCodeAt(2 * n) + 256 * bytes.charCodeAt(2 * n + 1); out[n] = (c > 32767 ? c - 65536 : c) / 32768; }
  return out;
}
let kept = {};
/** The three stored sounds: 1.2 s at 16,000 samples per second. */
export const sound = name => (kept[name] ??= name === 'first' ? clip : codes16(name === 'second' ? packedSecond : packedRebuilt));

/* ---------------------------------------------------------------- frames of a tone */

/** Height of the joined tone halfway between two frame centres. */
export const midway = (f, hop = 0.01) => Math.abs(Math.cos(Math.PI * f * hop));
/** Frames of 25 ms, one every 10 ms, windowed twice, added up and divided by the summed squared windows. */
export function joinedTone(f, reset, rate = FS, seconds = 1) {
  const size = Math.round(rate * 0.025), hop = Math.round(rate * 0.01), w = hann(size), L = Math.round(rate * seconds), total = new Float64Array(L), weight = new Float64Array(L);
  for (let m = 0; m * hop <= L + size; m++) for (let j = 0; j < size; j++) {
    const n = m * hop + j - (size >> 1);
    if (n < 0 || n >= L) continue;
    total[n] += w[j] ** 2 * Math.cos(TAU * f * (reset ? n - m * hop : n) / rate); weight[n] += w[j] ** 2;
  }
  return total.map((v, n) => v / weight[n]);
}

/* ---------------------------------------------------------------- Griffin-Lim on four samples */

const small = [0, 0.5, 1, 0.5];
const clean = v => (Math.abs(v) < 1e-12 ? 0 : v);
/** Two frames of four rows, each row [real, imaginary]. */
export const tinyTable = x => list(2, m => list(4, k => { let re = 0, im = 0; for (let j = 0; j < 4; j++) { const v = small[j] * x[(j + 2 * m) % 4], t = TAU * k * j / 4; re += v * Math.cos(t); im -= v * Math.sin(t); } return [clean(re), clean(im)]; }));
export const sizes = table => table.map(frame => frame.map(([a, b]) => Math.hypot(a, b)));
export const tinyTarget = sizes(tinyTable([0, 2, 1, 2]));
export const tinyGap = x => sizes(tinyTable(x)).reduce((s, frame, m) => s + frame.reduce((t, v, k) => t + (v - tinyTarget[m][k]) ** 2, 0), 0);
export function tinyRound(x) {
  const total = [0, 0, 0, 0], weight = [0, 0, 0, 0];
  tinyTable(x).forEach((frame, m) => {
    const rows = frame.map(([a, b], k) => { const s = Math.hypot(a, b); return s > 1e-12 ? [a / s * tinyTarget[m][k], b / s * tinyTarget[m][k]] : [tinyTarget[m][k], 0]; });
    for (let j = 0; j < 4; j++) { let v = 0; rows.forEach(([a, b], k) => { const t = TAU * k * j / 4; v += (a * Math.cos(t) - b * Math.sin(t)) / 4; }); total[(j + 2 * m) % 4] += small[j] * v; weight[(j + 2 * m) % 4] += small[j] ** 2; }
  });
  return total.map((v, n) => v / weight[n]);
}
export const tinyRun = (start, rounds) => { const out = [start]; while (out.length <= rounds) out.push(tinyRound(out.at(-1))); return out; };

/* ---------------------------------------------------------------- the codec without a network */

export const M = 80, ROWS = 64, BOOKS = 8;
const cosines = (() => { let table; return () => (table ??= list(2 * M, n => Float64Array.from({ length: M }, (_, k) => Math.sqrt(2 / M) * Math.sin(Math.PI * (n + 0.5) / (2 * M)) * Math.cos(Math.PI / M * (n + 0.5 + M / 2) * (k + 0.5))))); })();
const books = (() => { let out; return () => (out ??= packedBooks.map(({ scale, data }) => { const bytes = atob(data); return list(ROWS, i => Float64Array.from({ length: M }, (_, k) => { const v = bytes.charCodeAt(i * M + k); return (v > 127 ? v - 256 : v) * scale; })); })); })();
/** Rebuilds a sound from the first `count` codebooks. Bands: below 1 kHz, 1 to 4 kHz, above 4 kHz. */
const coded = {};
export function codec(name, count) {
  const run = (coded[name] ??= (() => {
    const x = sound(name), L = x.length, B = cosines(), at = n => x[n - M] ?? 0;
    const X = list(L / M + 2, i => { const row = new Float64Array(M); for (let n = 0; n < 2 * M; n++) { const v = at(i * M + n); if (v) for (let k = 0; k < M; k++) row[k] += v * B[n][k]; } return row; });
    const left = [X];
    for (const book of books()) left.push(left.at(-1).map(row => { let best = Infinity, pick; for (const c of book) { let d = 0; for (let k = 0; k < M; k++) d += (row[k] - c[k]) ** 2; if (d < best) { best = d; pick = c; } } return row.map((v, k) => v - pick[k]); }));
    return { x, X, left };
  })());
  const { x, X, left } = run, B = cosines(), y = new Float64Array(x.length);
  X.forEach((row, i) => { for (let n = 0; n < 2 * M; n++) { const p = (i - 1) * M + n; if (p >= 0 && p < y.length) { let v = 0; for (let k = 0; k < M; k++) v += (row[k] - left[count][i][k]) * B[n][k]; y[p] += v; } } });
  const band = (rows, a, b) => rows.reduce((s, row) => s + sum(row.subarray(a, b)), 0);
  const bands = [[0, 10], [10, 40], [40, 80]].map(([a, b]) => 10 * Math.log10(band(X, a, b) / band(left[count], a, b)));
  return { x, y, bands, snr: snr(x, y) };
}

/* ---------------------------------------------------------------- scores */

export function snr(x, y) { let e = 0; for (let n = 0; n < x.length; n++) e += (y[n] - x[n]) ** 2; return e ? 10 * Math.log10(sum(x) / e) : Infinity; }
/** Signal over error after the best single change of level and sign. */
export function siSdr(x, y) {
  let dot = 0; for (let n = 0; n < x.length; n++) dot += x[n] * y[n];
  const a = dot / sum(x); let e = 0; for (let n = 0; n < x.length; n++) e += (y[n] - a * x[n]) ** 2;
  return e < 1e-20 ? Infinity : 10 * Math.log10(a * a * sum(x) / e);
}
export const spectralDifference = (P, Q, floor = -40) => { let s = 0, count = 0; P.forEach((col, m) => col.forEach((v, k) => { s += Math.abs(Math.max(floor, 10 * Math.log10(v + 1e-30)) - Math.max(floor, 10 * Math.log10(Q[m][k] + 1e-30))); count++; })); return s / count; };
export const powers = spectrogram;
/** Random numbers that are the same on every visit. */
const steady = (() => { let out; return () => { if (out) return out; let s = 12345; const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; return (out = Float64Array.from({ length: clip.length }, () => Math.sqrt(-2 * Math.log(u())) * Math.cos(TAU * u()))); }; })();
/** A changed copy of the clip. `amount`: samples, dB quieter, or dB between the clip and the noise. */
export function copy(change, amount) {
  if (change === 'later') return clip.map((_, n) => clip[n - amount] ?? 0);
  if (change === 'flip') return clip.map(v => -v);
  if (change === 'quieter') return clip.map(v => v * 10 ** (-amount / 20));
  if (change === 'noise') { const e = steady(), g = Math.sqrt(sum(clip) / sum(e)) * 10 ** (-amount / 20); return clip.map((v, n) => v + g * e[n]); }
  return sound('rebuilt');
}
export const peak = x => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
export const levelDb = x => 10 * Math.log10(sum(x) / x.length);
export { clip, dft, hann };
