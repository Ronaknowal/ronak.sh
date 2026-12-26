/* Models behind the labs of the lesson on masked autoencoders. check_claims.py compares them with the Python programs. */

export const GRID = 14;

/** A small seeded random generator (mulberry32), so that every state can be reached again. */
export function dice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Order of the numbers 0 to n-1 by random numbers: the smallest first, as in the programs. */
export function shuffled(n, seed) {
  const roll = dice(seed), noise = Array.from({ length: n }, roll);
  return Array.from({ length: n }, (_, i) => i).sort((a, b) => noise[a] - noise[b] || a - b);
}
export const inverse = order => { const back = []; order.forEach((p, i) => { back[p] = i; }); return back; };

export function randomHoles(share, seed, grid = GRID) {
  const hidden = Array(grid * grid).fill(false);
  shuffled(grid * grid, seed).slice(0, Math.round(grid * grid * share)).forEach(p => { hidden[p] = true; });
  return hidden;
}

/** Rectangles of 16 patches or more, one over another, until the share is reached exactly. */
export function blockHoles(share, seed, grid = GRID) {
  const roll = dice(seed), between = (a, b) => a + (b - a) * roll(), hidden = Array(grid * grid).fill(false);
  const want = Math.round(grid * grid * share), clip = v => Math.max(1, Math.min(grid, Math.round(v)));
  let count = 0;
  while (count < want) {
    const area = between(16, Math.max(17, want / 2)), shape = Math.exp(between(Math.log(0.3), -Math.log(0.3)));
    const h = clip(Math.sqrt(area * shape)), w = clip(Math.sqrt(area / shape));
    const a = Math.floor(roll() * (grid - h + 1)), b = Math.floor(roll() * (grid - w + 1));
    for (let i = a; i < a + h; i += 1) for (let j = b; j < b + w; j += 1) if (!hidden[i * grid + j] && count < want) { hidden[i * grid + j] = true; count += 1; }
  }
  return hidden;
}

/** Three of four, regularly: one visible patch in every square of 2 x 2. */
export const gridHoles = (start, grid = GRID) => Array.from({ length: grid * grid }, (_, p) => !(Math.floor(p / grid) % 2 === Math.floor(start / 2) % 2 && (p % grid) % 2 === start % 2));

/** Holes without a visible patch beside, above or below them. */
export function alone(hidden, grid = GRID) {
  return hidden.filter((h, p) => {
    if (!h) return false;
    const i = Math.floor(p / grid), j = p % grid;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => i + a < 0 || i + a >= grid || j + b < 0 || j + b >= grid || hidden[(i + a) * grid + j + b]);
  }).length;
}

/** Every hidden pixel becomes the mean of its neighbours: one linear system, solved by conjugate gradients. */
export function blend(picture, side, hidden, grid = GRID) {
  const patch = side / grid, holes = [], number = new Int32Array(side * side).fill(-1);
  for (let i = 0; i < side; i += 1) for (let j = 0; j < side; j += 1) if (hidden[Math.floor(i / patch) * grid + Math.floor(j / patch)]) { number[i * side + j] = holes.length; holes.push(i * side + j); }
  const n = holes.length, next = new Int32Array(4 * n).fill(-1), degree = new Float64Array(n), known = new Float64Array(n);
  let sum = 0;
  for (let p = 0; p < side * side; p += 1) if (number[p] < 0) sum += picture[p];
  const grey = sum / (side * side - n);
  holes.forEach((p, k) => {
    const i = Math.floor(p / side), j = p % side;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], q) => {
      if (i + a < 0 || i + a >= side || j + b < 0 || j + b >= side) return;
      const o = (i + a) * side + j + b; degree[k] += 1;
      if (number[o] >= 0) next[4 * k + q] = number[o]; else known[k] += picture[o];
    });
  });
  const times = (x, out) => { for (let k = 0; k < n; k += 1) { let v = degree[k] * x[k]; for (let q = 4 * k; q < 4 * k + 4; q += 1) if (next[q] >= 0) v -= x[next[q]]; out[k] = v; } };
  const dot = (a, b) => { let v = 0; for (let k = 0; k < n; k += 1) v += a[k] * b[k]; return v; };
  const x = new Float64Array(n).fill(grey), r = new Float64Array(n), d = new Float64Array(n), q = new Float64Array(n);
  times(x, q); for (let k = 0; k < n; k += 1) { r[k] = known[k] - q[k]; d[k] = r[k]; }
  let size = dot(r, r);
  for (let t = 0; t < 3000 && size > 1e-9; t += 1) {
    times(d, q); const a = size / dot(d, q);
    for (let k = 0; k < n; k += 1) { x[k] += a * d[k]; r[k] -= a * q[k]; }
    const now = dot(r, r), b = now / size; size = now;
    for (let k = 0; k < n; k += 1) d[k] = r[k] + b * d[k];
  }
  const filled = Float64Array.from(picture); let miss = 0, greyMiss = 0;
  holes.forEach((p, k) => { filled[p] = x[k]; miss += (x[k] - picture[p]) ** 2; greyMiss += (grey - picture[p]) ** 2; });
  return { filled, grey, gain: 1 - miss / greyMiss };
}

/* ---------------------------------------------------------------- work of a masked autoencoder */

/** Multiplications in `blocks` transformer blocks of width d for T patches: 12 T d² + 2 T² d each. */
export const work = (blocks, T, d) => blocks * (12 * T * d * d + 2 * T * T * d);
export const BASE = { N: 196, blocks: 12, width: 768, decoderWidth: 512 };
export function bill(share, decoderBlocks) {
  const { N, blocks, width, decoderWidth } = BASE, v = N - Math.round(N * share);
  const encoder = work(blocks, v, width), decoder = work(decoderBlocks, N, decoderWidth), all = work(blocks, N, width);
  return { v, encoder: encoder / all, decoder: decoder / all, all: 1 + decoder / all, saved: (all + decoder) / (encoder + decoder), pairs: v * v, allPairs: N * N };
}

/* ---------------------------------------------------------------- where the points are */

/** Average squared size of a part of strength 1: over the whole mat, and inside a patch after taking away its mean.
 *  Exact for the drawing rule of mats.py; computed by exact_sizes() in check_claims.py. */
export const SIZES = { whole: { lamp: 0.21140238629752509, weave: 0.5, grain: 1 }, inside: { lamp: 0.0032168161564438153, weave: 0.3699729376057391, grain: 15 / 16 } };
export function points({ lamp, weave, grain }, evened) {
  const unit = evened ? SIZES.inside : SIZES.whole;
  const part = { lamp: unit.lamp * lamp ** 2, weave: unit.weave * weave ** 2, grain: unit.grain * grain ** 2 };
  const win = part.lamp + part.weave, total = win + part.grain;
  return { part, total, win, lampShare: win ? part.lamp / win : null, weaveShare: win ? part.weave / win : null };
}

/* ---------------------------------------------------------------- one hole, two answers */

/** A stripe is dark (-1) with chance p, otherwise light (+1). */
export function twoAnswers(p) {
  const h = q => (q > 0 ? -q * Math.log(q) : 0);
  return { tone: 1 - 2 * p, miss: 4 * p * (1 - p), surprise: h(p) + h(1 - p) };
}

/* ---------------------------------------------------------------- pictures */

const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** A grey picture (0 to 255) as the data address of an uncompressed bitmap; needs no browser. */
export function pictureAddress(values, side) {
  const wide = Math.ceil(side / 4) * 4, offset = 1078, size = offset + wide * side, bytes = new Uint8Array(size);
  const put = (at, v, n) => { for (let i = 0; i < n; i += 1) bytes[at + i] = (v >>> (8 * i)) & 255; };
  bytes[0] = 66; bytes[1] = 77; put(2, size, 4); put(10, offset, 4); put(14, 40, 4); put(18, side, 4); put(22, side, 4); put(26, 1, 2); put(28, 8, 2); put(34, wide * side, 4); put(46, 256, 4);
  for (let i = 0; i < 256; i += 1) { bytes[54 + 4 * i] = i; bytes[55 + 4 * i] = i; bytes[56 + 4 * i] = i; }
  for (let i = 0; i < side; i += 1) for (let j = 0; j < side; j += 1) bytes[offset + (side - 1 - i) * wide + j] = Math.max(0, Math.min(255, Math.round(values[i * side + j])));
  let text = '';
  for (let i = 0; i < size; i += 3) { const v = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0); text += CODE[v >> 18] + CODE[(v >> 12) & 63] + (i + 1 < size ? CODE[(v >> 6) & 63] : '=') + (i + 2 < size ? CODE[v & 63] : '='); }
  return `data:image/bmp;base64,${text}`;
}
/** base64 of one byte for each pixel -> numbers 0 to 255. */
export function unpack(text) {
  const out = [], where = new Map([...CODE].map((c, i) => [c, i]));
  for (let i = 0; i < text.length; i += 4) {
    const [a, b, c, d] = [0, 1, 2, 3].map(k => where.get(text[i + k]) ?? 0), v = (a << 18) | (b << 12) | (c << 6) | d;
    out.push(v >> 16); if (text[i + 2] !== '=') out.push((v >> 8) & 255); if (text[i + 3] !== '=') out.push(v & 255);
  }
  return out;
}
