/* Models of the super-resolution lesson: the world of 90 digit pictures (digit_world.py),
 * and the frequency-by-frequency deblurring of wrong_blur.py on a small drawn label. */

const FONT = ['01110 10001 10001 10001 10001 10001 01110', '00100 01100 00100 00100 00100 00100 01110', '01110 10001 00001 00010 00100 01000 11111', '01110 10001 00001 00110 00001 10001 01110', '00010 00110 01010 10010 11111 00010 00010', '11111 10000 11110 00001 00001 10001 01110', '01110 10000 10000 11110 10001 10001 01110', '11111 00001 00010 00100 01000 01000 01000', '01110 10001 10001 01110 10001 10001 01110', '01110 10001 10001 01111 00001 00001 01110'].map(text => text.split(' '));

export const H = 16, W = 12, Q = 4;
const bit = (digit, r, c) => Number(FONT[digit][r >> 1][c >> 1]);

/** 90 pictures: ten digits in nine places, black 0 and white 1, row by row. */
export const pictures = [], digitOf = [];
for (let digit = 0; digit < 10; digit++) for (let down = 0; down < 3; down++) for (let right = 0; right < 3; right++) {
  pictures.push(Array.from({ length: H * W }, (_, i) => { const r = Math.floor(i / W) - down, c = i % W - right; return r >= 0 && r < 14 && c >= 0 && c < 10 ? bit(digit, r, c) : 0; }));
  digitOf.push(digit);
}
export const centred = digit => digit * 9 + 4;

export function shrink(p, q = Q, w = W) {
  const h = p.length / w, out = new Array(h * w / q / q).fill(0);
  p.forEach((v, i) => { out[Math.floor(Math.floor(i / w) / q) * (w / q) + Math.floor(i % w / q)] += v / q / q; });
  return out;
}
export const spread = (j, q = Q, w = W) => Array.from({ length: j.length * q * q }, (_, i) => j[Math.floor(Math.floor(i / w) / q) * (w / q) + Math.floor(i % w / q)]);
export const small = pictures.map(p => shrink(p));

/** Seeded normal numbers. */
export function normals(seed) {
  let state = seed >>> 0;
  const uniform = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { uniform, normal: () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()) };
}

export const squared = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;

/** Everything Bayes' rule says about one noisy small picture. */
export function look(true_, sigma, seed) {
  const { normal } = normals(seed), seen = small[true_].map(v => v + sigma * normal());
  const miss = small.map(s => s.reduce((sum, v, i) => sum + (v - seen[i]) ** 2, 0)), least = Math.min(...miss);
  let chance = miss.map(m => Math.exp(-(m - least) / (2 * sigma * sigma)));
  const total = chance.reduce((a, b) => a + b, 0);
  chance = chance.map(v => v / total);
  const average = pictures[0].map((_, i) => chance.reduce((s, w, k) => s + w * pictures[k][i], 0));
  const digits = Array.from({ length: 10 }, (_, d) => chance.reduce((s, w, k) => s + (digitOf[k] === d ? w : 0), 0));
  const cost = chance.reduce((s, w, k) => s + w * squared(pictures[k], average), 0);
  return { seen, chance, average, digits, cost, top: chance.indexOf(Math.max(...chance)) };
}
/** One picture drawn with the chances. */
export function draw(chance, u) {
  let sum = 0;
  for (let k = 0; k < chance.length; k++) { sum += chance[k]; if (u < sum) return k; }
  return chance.lastIndexOf(Math.max(...chance));
}
export const nearest = p => Math.sqrt(Math.min(...pictures.map(k => squared(k, p))));

/** [1 2 1]/4 along rows and columns, twice; the edge value repeats. */
export function soften(p, w = W) {
  const h = p.length / w, at = (a, r, c) => a[Math.max(0, Math.min(h - 1, r)) * w + Math.max(0, Math.min(w - 1, c))];
  let out = p;
  for (let n = 0; n < 2; n++) {
    const rows = out.map((_, i) => { const r = Math.floor(i / w), c = i % w; return (at(out, r, c - 1) + 2 * at(out, r, c) + at(out, r, c + 1)) / 4; });
    out = rows.map((_, i) => { const r = Math.floor(i / w), c = i % w; return (at(rows, r - 1, c) + 2 * at(rows, r, c) + at(rows, r + 1, c)) / 4; });
  }
  return out;
}

/** The exact best guess of the clean picture at signal level a (pictures scaled to -1 to 1). */
export function guess(x, a) {
  const fit = pictures.map(p => p.reduce((s, v, i) => { const X = 2 * v - 1; return s + (Math.sqrt(a) * X * x[i] - a * X * X / 2) / (1 - a); }, 0));
  const top = Math.max(...fit), w = fit.map(f => Math.exp(f - top)), total = w.reduce((s, v) => s + v, 0);
  return x.map((_, i) => w.reduce((s, v, k) => s + v * pictures[k][i], 0) / total);
}

/* ---------------------------------------------------------------- the label of the blur lab */

export const SIDE = 64;
const LINES = [[4, 0, 8, 6], [7, 3, 5, 2]];
export const label = Array.from({ length: SIDE * SIDE }, (_, i) => {
  const r = Math.floor(i / SIDE), c = i % SIDE, line = r >= 14 && r < 28 ? 0 : r >= 36 && r < 50 ? 1 : -1;
  if (line < 0) return 0.15;
  const place = Math.floor((c - 8) / 12), inside = (c - 8) - 12 * place;
  return c >= 8 && place < 4 && inside < 10 && bit(LINES[line][place], r - (line ? 36 : 14), inside) ? 0.9 : 0.15;
});

/* A 64-point transform along rows and columns by plain summation: 64 x 64 x 64 products per pass. */
const cos = Array.from({ length: SIDE }, (_, k) => Math.cos(2 * Math.PI * k / SIDE)), sin = Array.from({ length: SIDE }, (_, k) => Math.sin(2 * Math.PI * k / SIDE));
function pass(re, im, sign) { // transforms every row and returns the transposed result
  const R = new Float64Array(SIDE * SIDE), I = new Float64Array(SIDE * SIDE);
  for (let r = 0; r < SIDE; r++) for (let f = 0; f < SIDE; f++) {
    let a = 0, b = 0;
    for (let c = 0; c < SIDE; c++) { const k = f * c % SIDE, x = re[r * SIDE + c], y = im[r * SIDE + c], C = cos[k], S = sign * sin[k]; a += x * C - y * S; b += x * S + y * C; }
    R[f * SIDE + r] = a; I[f * SIDE + r] = b;
  }
  return [R, I];
}
const forward = p => { const [a, b] = pass(Float64Array.from(p), new Float64Array(p.length), -1); return pass(a, b, -1); };
const inverse = (R, I) => { const [a, b] = pass(R, I, 1), [c] = pass(a, b, 1); return Array.from(c, v => v / SIDE / SIDE); };
const wave = k => (k < SIDE / 2 ? k : k - SIDE) / SIDE;
const kept = width => Array.from({ length: SIDE * SIDE }, (_, i) => Math.exp(-2 * Math.PI ** 2 * width ** 2 * (wave(Math.floor(i / SIDE)) ** 2 + wave(i % SIDE) ** 2)));
const change = Array.from({ length: SIDE * SIDE }, (_, i) => 4 * Math.sin(Math.PI * wave(Math.floor(i / SIDE))) ** 2 + 4 * Math.sin(Math.PI * wave(i % SIDE)) ** 2);

const through = (F, gain) => inverse(F[0].map((v, i) => v * gain[i]), F[1].map((v, i) => v * gain[i]));
export const TRUE_WIDTH = 2, LABEL_NOISE = 0.01;
const { normal } = normals(7);
export const blurredLabel = through(forward(label), kept(TRUE_WIDTH)).map(v => v + LABEL_NOISE * normal());
const spectrum = forward(blurredLabel);
/** Undo a blur of the assumed width; also return how far the answer, blurred again that way, is from the input. */
export function deblur(width, penalty) {
  const g = kept(width), gain = g.map((v, i) => v / (v * v + penalty * change[i] + 1e-12)), answer = through(spectrum, gain);
  const again = through(spectrum, gain.map((v, i) => v * g[i]));
  return { answer, residual: Math.sqrt(squared(again, blurredLabel)), error: Math.sqrt(squared(answer.map(v => Math.max(0, Math.min(1, v))), label)) };
}
export const inputError = Math.sqrt(squared(blurredLabel, label));

/* ---------------------------------------------------------------- pictures as data addresses */

/** Values 0 (black) to 1 (white), w per row, as an uncompressed 24-bit BMP. `null` marks a missing pixel. */
export function address(p, w) {
  const h = p.length / w, stride = Math.ceil(w * 3 / 4) * 4, size = 54 + stride * h, bytes = new Uint8Array(size), view = new DataView(bytes.buffer);
  bytes[0] = 66; bytes[1] = 77; view.setUint32(2, size, true); view.setUint32(10, 54, true); view.setUint32(14, 40, true);
  view.setInt32(18, w, true); view.setInt32(22, -h, true); view.setUint16(26, 1, true); view.setUint16(28, 24, true); view.setUint32(34, stride * h, true);
  p.forEach((v, i) => { const at = 54 + Math.floor(i / w) * stride + i % w * 3, rgb = v === null ? [122, 138, 240] : new Array(3).fill(Math.max(0, Math.min(255, Math.round(255 * v)))); rgb.forEach((b, k) => { bytes[at + k] = b; }); });
  let text = ''; bytes.forEach(b => { text += String.fromCharCode(b); });
  return `data:image/bmp;base64,${btoa(text)}`;
}
