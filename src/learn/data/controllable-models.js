/* Small models the controllable generation lesson runs in the page. */

/** One number per layer: y = 0.5 x + z u (x + a c), loss (y - target)^2 / 2.
 *  Returns the state before update k = 0, 1, ..., with the three gradients. */
export function traceBranch({ z, u, a }, updates, { x = 1, c = 2, target = 1.5, rate = 0.2 } = {}) {
  const rows = [];
  for (let k = 0; k <= updates; k += 1) {
    const h = x + a * c, y = 0.5 * x + z * u * h, e = y - target;
    const g = { z: e * u * h, u: e * z * h, a: e * z * u * c };
    rows.push({ k, z, u, a, y, loss: e * e / 2, g });
    z -= rate * g.z; u -= rate * g.u; a -= rate * g.a;
  }
  return rows;
}

const softmax = scores => { const e = scores.map(Math.exp), s = e.reduce((p, q) => p + q, 0); return e.map(v => v / s); };
export const TEXT = { scores: [Math.log(3), 0], values: [2, -2] };
export const IMAGE = { scores: [0, 0], values: [4, 0] };
const read = (weights, values) => weights.reduce((s, v, i) => s + v * values[i], 0);

/** Two softmaxes added (decoupled), or one softmax over all four tokens (shared). */
export function attend(scale, shared) {
  if (shared) {
    const weights = softmax([...TEXT.scores, ...IMAGE.scores]);
    const text = read(weights.slice(0, 2), TEXT.values), image = read(weights.slice(2), IMAGE.values.map(v => v * scale));
    return { text: weights.slice(0, 2), image: weights.slice(2), fromText: text, fromImage: image, out: text + image };
  }
  const t = softmax(TEXT.scores), i = softmax(IMAGE.scores), text = read(t, TEXT.values), image = scale * read(i, IMAGE.values);
  return { text: t, image: i, fromText: text, fromImage: image, out: text + image };
}
