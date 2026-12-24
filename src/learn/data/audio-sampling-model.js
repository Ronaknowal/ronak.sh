import { packedClip } from './audio-sampling-clip.js';

/* The audio sampling lesson's model: the same steps as the programmes in public/learn-code/audio-sampling,
 * run in the page. Tables are arrays of columns: table[m][k] is frame m, bin or band k. */

export const FS = 16000, L = 19200, N = 400, H = 160;

/** The clip as fractions of full scale. */
export const clip = (() => {
  const bytes = atob(packedClip), out = new Float64Array(L);
  for (let n = 0; n < L; n++) { const code = bytes.charCodeAt(2 * n) + 256 * bytes.charCodeAt(2 * n + 1); out[n] = (code > 32767 ? code - 65536 : code) / 32768; }
  return out;
})();

/** labels.csv in hundredths of a second, so that every boundary is a whole number. */
export const parts = [[0, 20, 'quiet'], [20, 37, 's'], [37, 62, 'ee'], [62, 70, 'quiet'], [70, 75, 't'], [75, 102, 'oo'], [102, 120, 'quiet']];

export const hann = W => Float64Array.from({ length: W }, (_, n) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n / W));
export const db = (power, floor = 1e-10) => 10 * Math.log10(Math.max(power, floor));

function powerOfTwo(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let size = 2; size <= n; size *= 2) for (let k = 0; k < size / 2; k++) {
    const c = Math.cos(2 * Math.PI * k / size), s = -Math.sin(2 * Math.PI * k / size);
    for (let i = k; i < n; i += size) {
      const j = i + size / 2, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c;
      re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b;
    }
  }
}
const waves = new Map();
/** Real and imaginary parts of the first n/2 + 1 DFT coefficients of a real list. */
export function dft(x) {
  const n = x.length, K = n / 2 + 1;
  if (Number.isInteger(Math.log2(n))) {
    const re = Float64Array.from(x), im = new Float64Array(n);
    powerOfTwo(re, im);
    return [re.slice(0, K), im.slice(0, K)];
  }
  if (!waves.has(n)) waves.set(n, Float64Array.from({ length: n }, (_, i) => Math.cos(2 * Math.PI * i / n)));
  const c = waves.get(n), quarter = n / 4, re = new Float64Array(K), im = new Float64Array(K);
  for (let k = 0; k < K; k++) for (let i = 0, p = 0; i < n; i++, p = (p + k) % n) { re[k] += x[i] * c[p]; im[k] -= x[i] * c[(p + n - quarter) % n]; }
  return [re, im];
}

/** N samples around frame m of a centred transform, zeros beyond the ends, times a window of W in the middle. */
export function frame(x, m, { size = N, W = size, hop = H } = {}) {
  const w = hann(W), start = (size - W) >> 1, out = new Float64Array(size);
  for (let j = 0; j < W; j++) { const n = m * hop - size / 2 + start + j; if (n >= 0 && n < x.length) out[start + j] = x[n] * w[j]; }
  return out;
}
export const power = values => { const [re, im] = dft(values); return re.map((v, k) => v * v + im[k] * im[k]); };
export const spectrogram = (x, options = {}) => Array.from({ length: 1 + Math.floor(x.length / (options.hop ?? H)) }, (_, m) => power(frame(x, m, options)));

let saved;
/** The page's own table: W = N = 400, H = 160, centred. 121 columns of 201 powers. */
export const table = () => (saved ??= spectrogram(clip));

/* ---------------------------------------------------------------- mel */

export const toMel = (f, formula) => (formula === 'htk' ? 2595 * Math.log10(1 + f / 700) : f < 1000 ? f * 3 / 200 : 15 + 27 * Math.log(f / 1000) / Math.log(6.4));
export const toHz = (mel, formula) => (formula === 'htk' ? 700 * (10 ** (mel / 2595) - 1) : mel < 15 ? mel * 200 / 3 : 1000 * Math.exp((mel - 15) * Math.log(6.4) / 27));
export const melEdges = (B, formula) => Array.from({ length: B + 2 }, (_, i) => toHz(toMel(FS / 2, formula) * i / (B + 1), formula));
/** One row of weights per band. */
export function melFilters({ B = 80, formula = 'htk', height = 'peak', size = N } = {}) {
  const e = melEdges(B, formula);
  return Array.from({ length: B }, (_, b) => Float64Array.from({ length: size / 2 + 1 }, (_, k) => {
    const f = k * FS / size, v = Math.max(0, Math.min((f - e[b]) / (e[b + 1] - e[b]), (e[b + 2] - f) / (e[b + 2] - e[b + 1])));
    return height === 'area' ? v * 2 / (e[b + 2] - e[b]) : v;
  }));
}
export const applyBands = (A, column) => A.map(row => { let sum = 0; for (let k = 0; k < row.length; k++) sum += row[k] * column[k]; return sum; });

/* ---------------------------------------------------------------- rates */

export function lowpass(x, cutoff = 0.23, reach = 64) {
  const h = Array.from({ length: 2 * reach + 1 }, (_, i) => { const j = i - reach, a = 2 * cutoff * j; return 2 * cutoff * (j ? Math.sin(Math.PI * a) / (Math.PI * a) : 1) * (0.5 - 0.5 * Math.cos(Math.PI * (i + 1) / (reach + 1))); });
  const total = h.reduce((a, b) => a + b, 0);
  return Float64Array.from(x, (_, n) => { let sum = 0; for (let i = 0; i < h.length; i++) { const p = n - (i - reach); if (p >= 0 && p < x.length) sum += h[i] * x[p]; } return sum / total; });
}
export const everySecond = x => x.filter((_, n) => n % 2 === 0);
/** Where a tone of f hertz is found after sampling at fs. */
export const folded = (f, fs) => Math.abs(f - fs * Math.round(f / fs));

/* ---------------------------------------------------------------- labels */

/** The label holding a moment given as the fraction top / bottom of a hundredth of a second; the pattern repeats every 120. */
export function labelAt(top, bottom) {
  const inside = top % (120 * bottom);
  return parts.find(([, end]) => inside < end * bottom)[2];
}

/* ---------------------------------------------------------------- pictures */

const stops = [[0, [10, 10, 10]], [0.3, [52, 34, 58]], [0.6, [160, 78, 56]], [0.82, [232, 170, 74]], [1, [255, 240, 205]]];
/** The power scale: 0 is near black, 1 is pale amber. */
export function shade(v) {
  const u = Math.max(0, Math.min(1, v)), i = Math.max(1, stops.findIndex(([s]) => u <= s)), [a, from] = stops[i - 1], [b, to] = stops[i];
  return from.map((c, j) => Math.round(c + (to[j] - c) * (u - a) / (b - a)));
}
const palette = Array.from({ length: 256 }, (_, i) => shade(i / 255));
/** A table (columns of values from 0 to 1, low rows first) as an 8-bit BMP data address, row 0 at the bottom. */
export function picture(columns, rows = columns[0].length) {
  const W = columns.length, stride = Math.ceil(W / 4) * 4, offset = 54 + 1024, bytes = new Uint8Array(offset + stride * rows), view = new DataView(bytes.buffer);
  bytes[0] = 66; bytes[1] = 77; view.setUint32(2, bytes.length, true); view.setUint32(10, offset, true); view.setUint32(14, 40, true);
  view.setInt32(18, W, true); view.setInt32(22, rows, true); view.setUint16(26, 1, true); view.setUint16(28, 8, true); view.setUint32(34, stride * rows, true); view.setUint32(46, 256, true);
  palette.forEach(([r, g, b], i) => bytes.set([b, g, r, 0], 54 + 4 * i));
  for (let c = 0; c < W; c++) for (let r = 0; r < rows; r++) bytes[offset + r * stride + c] = Math.round(255 * Math.max(0, Math.min(1, columns[c][r])));
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:image/bmp;base64,${btoa(text)}`;
}
/** Powers to 0..1 over `range` decibels below `top` (default: the largest value). */
export function scaled(columns, range = 70, top) {
  let max = top ?? 0;
  if (top === undefined) for (const column of columns) for (const v of column) if (v > max) max = v;
  return columns.map(column => Array.from(column, v => 1 + db(v / max, 1e-30) / range));
}
