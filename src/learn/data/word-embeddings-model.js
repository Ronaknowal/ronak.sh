/* Models behind the drawings and labs of the word embeddings lesson. */

export const sentences = [
  'we drink hot tea at breakfast', 'we drink hot coffee at work', 'they drink cold tea at lunch', 'they drink cold coffee at lunch',
  'we drive the red car to work', 'they drive the red van to lunch', 'we wash the old car at work',
].map(line => line.split(' '));

export const vocabulary = [...new Set(sentences.flat())];
const place = new Map(vocabulary.map((word, i) => [word, i]));
export const indexOf = word => place.get(word);

/** X[centre][context] for a window of m words on each side. */
export function countPairs(m) {
  const X = vocabulary.map(() => vocabulary.map(() => 0));
  for (const line of sentences) line.forEach((word, i) => line.forEach((other, j) => {
    if (i !== j && Math.abs(i - j) <= m) X[place.get(word)][place.get(other)] += 1;
  }));
  return X;
}
const sum = row => row.reduce((s, v) => s + v, 0);
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const cosine = (a, b) => dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));

/** Pointwise mutual information in nats; null where the pair never occurs. */
export function surprise(X) {
  const rows = X.map(sum), columns = X[0].map((_, j) => sum(X.map(row => row[j]))), total = sum(rows);
  return X.map((row, i) => row.map((n, j) => (n ? Math.log(n * total / (rows[i] * columns[j])) : null)));
}

export const sigmoid = x => 1 / (1 + Math.exp(-x));
const softplus = x => (x > 30 ? x : Math.log1p(Math.exp(x)));
export const pairLoss = ({ v, real, noise }) => softplus(-dot(v, real)) + softplus(dot(v, noise));

/** One negative-sampling step for a centre, a real neighbour and one noise word. */
export function step({ v, real, noise }, rate) {
  const up = sigmoid(dot(v, real)) - 1, down = sigmoid(dot(v, noise));
  return {
    v: v.map((x, i) => x - rate * (up * real[i] + down * noise[i])),
    real: real.map((x, i) => x - rate * up * v[i]),
    noise: noise.map((x, i) => x - rate * down * v[i]),
  };
}
export const start = { v: [0.5, -0.2], real: [0.4, 0.1], noise: [0.3, 0.6] };

/** Letter pieces of a word, 3 to 6 long, with < and > marking its ends. */
export function pieces(word, shortest = 3, longest = 6) {
  const marked = [...`<${word}>`], out = [];
  for (let n = shortest; n <= longest; n++) for (let i = 0; i + n <= marked.length; i++) if (n < marked.length) out.push(marked.slice(i, i + n).join(''));
  return out;
}
/** FNV-1a hash of a piece, folded into the given number of rows. */
export function bucket(piece, rows = 100000) {
  let h = 2166136261;
  for (const byte of new TextEncoder().encode(piece)) h = Math.imul(h ^ byte, 16777619) >>> 0;
  return h % rows;
}
