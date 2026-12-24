/* Small calculations shown on the contextual embeddings page. */
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const cosine = (a, b) => dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));

/** Four vectors that share a large first number: A, B, C, D. */
export const four = [[10, 3, 0], [3, 3, 0], [10, 0, 3], [3, 0, 3]];
export function standardise(rows) {
  const n = rows.length, mean = rows[0].map((_, j) => rows.reduce((s, r) => s + r[j], 0) / n);
  const spread = mean.map((m, j) => Math.sqrt(rows.reduce((s, r) => s + (r[j] - m) ** 2, 0) / n));
  return rows.map(r => r.map((v, j) => (v - mean[j]) / spread[j]));
}

const raw = [0.2, 1.1, -0.1], layers = [[1, 0], [0, 2], [3, 1]], total = raw.reduce((s, r) => s + Math.exp(r), 0);
const share = raw.map(r => Math.exp(r) / total);
export const mixExample = { raw, layers, share, mix: [0, 1].map(j => layers.reduce((s, l, i) => s + share[i] * l[j], 0)) };
