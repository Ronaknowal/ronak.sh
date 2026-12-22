/* Models of the DiT lesson that run in the browser: the patch arithmetic and cost of dit_core.py,
 * its position codes, the adaptive layer norm of one token, and the published results the scaling
 * lab plots. */

/** Image 3 of scikit-learn's load_digits, a 3 from the lesson's test split, grey levels 0 to 16. */
export const digit = [0, 0, 7, 15, 13, 1, 0, 0, 0, 8, 13, 6, 15, 4, 0, 0, 0, 2, 1, 13, 13, 0, 0, 0, 0, 0, 2, 15, 11, 1, 0, 0, 0, 0, 0, 1, 12, 12, 1, 0, 0, 0, 0, 0, 1, 10, 8, 0, 0, 0, 8, 4, 5, 14, 9, 0, 0, 0, 7, 13, 13, 9, 0, 0];

/** The indices of the grid cells in patch k (reading order) for patch side p. */
export function patchCells(side, p, k) {
  const g = side / p, top = Math.floor(k / g) * p, left = (k % g) * p, out = [];
  for (let r = 0; r < p; r += 1) for (let c = 0; c < p; c += 1) out.push((top + r) * side + left + c);
  return out;
}

/** Multiply-adds of one call of an adaLN-Zero DiT (dit_core.dit_multiply_adds). */
export function multiplyAdds(side, p, d = 64, depth = 4, channels = 1, out = channels, nFreq = 8) {
  const T = (side / p) ** 2;
  return T * channels * p * p * d + 2 * nFreq * d + d * d + depth * (12 * T * d * d + 2 * T * T * d + 6 * d * d) + 2 * d * d + T * d * out * p * p;
}

/** Fixed sine-cosine codes of a g x g grid of patches: half the numbers for the row, half for the column. */
export function positionCodes(g, d) {
  const q = d / 4;
  const axis = v => { const rate = Array.from({ length: q }, (_, i) => v / 10000 ** (i / q)); return [...rate.map(Math.sin), ...rate.map(Math.cos)]; };
  return Array.from({ length: g * g }, (_, k) => [...axis(Math.floor(k / g)), ...axis(k % g)]);
}
export const cosine = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0) / Math.hypot(...a) / Math.hypot(...b);

/** The toy branch of the hand example: swap the two halves and double. */
export const toyBranch = u => [2 * u[2], 2 * u[3], 2 * u[0], 2 * u[1]];
/** One adaLN-Zero step on a token: normalise, scale and shift, branch, gate, add. */
export function adaStep(h, { scale, shift, gate }) {
  const mean = h.reduce((a, b) => a + b, 0) / h.length, sd = Math.sqrt(h.reduce((a, b) => a + (b - mean) ** 2, 0) / h.length);
  const norm = h.map(v => (v - mean) / sd), mod = norm.map(v => v * (1 + scale) + shift), branch = toyBranch(mod);
  return { norm, mod, branch, out: h.map((v, i) => v + gate * branch[i]) };
}

/** Table 4 of Peebles and Xie (2023): billions of multiply-adds per call ("Gflops") and FID-50K, ImageNet
 *  256 x 256, 400,000 steps, adaLN-Zero, no guidance. */
export const paperModels = [
  ['S', 8, 0.36, 153.60], ['S', 4, 1.41, 100.41], ['S', 2, 6.06, 68.40],
  ['B', 8, 1.42, 122.74], ['B', 4, 5.56, 68.38], ['B', 2, 23.01, 43.47],
  ['L', 8, 5.01, 118.87], ['L', 4, 19.70, 45.64], ['L', 2, 80.71, 23.33],
  ['XL', 8, 7.39, 106.41], ['XL', 4, 29.05, 43.01], ['XL', 2, 118.64, 19.47],
].map(([size, p, gflops, fid]) => ({ size, p, gflops, fid, name: `${size}/${p}` }));
