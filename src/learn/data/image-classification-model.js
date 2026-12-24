/* Models of the image classification lesson, run in the page.
 *
 * Pictures are 64 x 64 RGB codes, flat, row by row: [r, g, b, r, g, b, ...]. Crops use edge
 * coordinates (x, y): the outer top-left corner of the picture is (0, 0), as in the lesson on
 * digital images. The networks were trained by network.py; batch normalisation is folded into
 * the convolution weights, and the numbers are stored with 16 bits. */

export const KINDS = ['mug', 'tumbler', 'bowl', 'jug', 'bottle'];
export const SIDE = 64;
const WIDTHS = [16, 32, 64, 64];

export function softmax(z, T = 1) {
  const top = Math.max(...z), e = z.map(v => Math.exp((v - top) / T)), sum = e.reduce((a, b) => a + b, 0);
  return e.map(v => v / sum);
}

/** 16-bit floats to ordinary numbers. */
export function halves(buffer) {
  const view = new DataView(buffer), out = new Float32Array(buffer.byteLength / 2);
  for (let i = 0; i < out.length; i++) {
    const h = view.getUint16(2 * i, true), e = (h >> 10) & 31, m = h & 1023;
    out[i] = (h >> 15 ? -1 : 1) * (e ? (1 + m / 1024) * 2 ** (e - 15) : m * 2 ** -24);
  }
  return out;
}

/** Cut one long list of numbers into the layers of the network. */
export function network(numbers, classes) {
  let at = 0;
  const take = n => numbers.subarray(at, (at += n));
  const convs = WIDTHS.map((width, i) => ({ from: i ? WIDTHS[i - 1] : 3, to: width, w: null, b: null }));
  convs.forEach(layer => { layer.w = take(layer.to * layer.from * 9); layer.b = take(layer.to); });
  const w = take(classes * 1024), b = take(classes);
  if (at !== numbers.length) throw new Error(`network file has ${numbers.length} numbers, expected ${at}`);
  return { convs, w, b, classes };
}

/** One block: 3 x 3 convolution with a border of zeros, negative values set to 0, largest of every 2 x 2. */
function block(x, n, { from, to, w, b }) {
  const p = n + 2, half = n / 2, padded = new Float32Array(from * p * p), out = new Float32Array(to * half * half), sum = new Float32Array(n * n);
  for (let c = 0; c < from; c++) for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) padded[(c * p + r + 1) * p + k + 1] = x[(c * n + r) * n + k];
  for (let o = 0; o < to; o++) {
    sum.fill(b[o]);
    for (let c = 0; c < from; c++) {
      const q = (o * from + c) * 9, w0 = w[q], w1 = w[q + 1], w2 = w[q + 2], w3 = w[q + 3], w4 = w[q + 4], w5 = w[q + 5], w6 = w[q + 6], w7 = w[q + 7], w8 = w[q + 8];
      for (let r = 0; r < n; r++) {
        let i = (c * p + r) * p, j = r * n;
        for (let k = 0; k < n; k++, i++, j++) {
          sum[j] += w0 * padded[i] + w1 * padded[i + 1] + w2 * padded[i + 2]
            + w3 * padded[i + p] + w4 * padded[i + p + 1] + w5 * padded[i + p + 2]
            + w6 * padded[i + 2 * p] + w7 * padded[i + 2 * p + 1] + w8 * padded[i + 2 * p + 2];
        }
      }
    }
    for (let r = 0; r < half; r++) for (let k = 0; k < half; k++) {
      const i = 2 * r * n + 2 * k;
      out[(o * half + r) * half + k] = Math.max(0, sum[i], sum[i + 1], sum[i + n], sum[i + n + 1]);
    }
  }
  return out;
}

/** The scores of a picture, one per class. */
export function run(net, picture) {
  let x = new Float32Array(3 * SIDE * SIDE), n = SIDE;
  for (let i = 0; i < SIDE * SIDE; i++) for (let c = 0; c < 3; c++) x[c * SIDE * SIDE + i] = (picture[3 * i + c] / 255 - 0.5) / 0.25;
  for (const layer of net.convs) { x = block(x, n, layer); n /= 2; }
  return Array.from({ length: net.classes }, (_, k) => { let s = net.b[k]; for (let i = 0; i < 1024; i++) s += net.w[k * 1024 + i] * x[i]; return s; });
}

/** The square with corner (x0, y0) and side `side`, resized to 64 x 64 with linear weights. It enlarges, so nothing is skipped. */
export function crop(picture, x0, y0, side) {
  const out = new Float32Array(3 * SIDE * SIDE), last = SIDE - 1;
  const place = (start, k) => { const u = Math.max(0, Math.min(last, start + side * (k + 0.5) / SIDE - 0.5)), i = Math.min(last - 1, Math.floor(u)); return [i, u - i]; };
  for (let r = 0; r < SIDE; r++) {
    const [i, a] = place(y0, r);
    for (let k = 0; k < SIDE; k++) {
      const [j, b] = place(x0, k);
      for (let c = 0; c < 3; c++) {
        const at = (p, q) => picture[3 * (p * SIDE + q) + c];
        out[3 * (r * SIDE + k) + c] = (1 - a) * ((1 - b) * at(i, j) + b * at(i, j + 1)) + a * ((1 - b) * at(i + 1, j) + b * at(i + 1, j + 1));
      }
    }
  }
  return out;
}

/** Square roots of the shares of pixels in 6 x 6 x 6 colour boxes. */
export function histogram(picture) {
  const h = new Float32Array(216), n = picture.length / 3, box = v => Math.min(5, Math.floor(v * 6 / 256));
  for (let i = 0; i < n; i++) h[(box(picture[3 * i]) * 6 + box(picture[3 * i + 1])) * 6 + box(picture[3 * i + 2])]++;
  return h.map(v => Math.sqrt(v / n));
}

/** A fixed random order of 0..n-1. */
export function shuffled(n, seed) {
  let s = seed;
  const next = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Four ways to hold out a quarter of each kind, picture by picture or object by object; together they hold out
 *  every picture once. Pictures are stored kind by kind, object by object, `stored` per object; the first `photos` of each are used. */
export function split(by, photos, { objects = 8, stored = 5 } = {}) {
  const parts = Array.from({ length: 4 }, () => ({ train: [], test: [] }));
  KINDS.forEach((_, kind) => {
    const units = by === 'object' || photos === 1 ? objects : objects * photos, quarter = [];
    shuffled(units, 11 + kind).forEach((unit, place) => { quarter[unit] = Math.floor(4 * place / units); });
    for (let o = 0; o < objects; o++) for (let p = 0; p < photos; p++) {
      const item = { picture: (kind * objects + o) * stored + p, kind, object: kind * objects + o }, q = quarter[units === objects ? o : o * photos + p];
      parts.forEach((part, i) => (i === q ? part.test : part.train).push(item));
    }
  });
  return parts;
}

/** For every held-out picture: the training picture with the closest histogram. */
export function nearest(histograms, { train, test }) {
  return test.map(t => {
    let best = null, least = Infinity;
    for (const c of train) {
      let d = 0; const a = histograms[t.picture], b = histograms[c.picture];
      for (let i = 0; i < 216; i++) d += (a[i] - b[i]) ** 2;
      if (d < least) { least = d; best = c; }
    }
    return { test: t, match: best, right: best.kind === t.kind, same: best.object === t.object };
  });
}
