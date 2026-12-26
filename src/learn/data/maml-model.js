/* The two cafes of the MAML lesson and a small network, computed in the page.
 * A cafe has a best dial c and a sensitivity a; its displeasure is a/2 * (dial - c)^2. */

export const HARBOUR = { a: 1.6, c: 2 }, HILL = { a: 0.4, c: 8 };
export const displeasure = ({ a, c }, dial) => 0.5 * a * (dial - c) ** 2;
export const corrected = ({ a, c }, dial, alpha) => dial - alpha * a * (dial - c);
export const mean = (cafes, f) => cafes.reduce((s, cafe) => s + f(cafe), 0) / cafes.length;
export const after = (cafes, dial, alpha) => mean(cafes, cafe => displeasure(cafe, corrected(cafe, dial, alpha)));

/** Weight of each cafe in the outer slope: a (1 - alpha a)^power. joint 0, first-order 1, MAML 2. */
export const POWER = { joint: 0, first: 1, maml: 2 };
export function rest(cafes, alpha, rule) {
  const weights = cafes.map(({ a }) => a * (1 - alpha * a) ** POWER[rule]);
  const sum = weights.reduce((s, w) => s + w, 0);
  return { weights, sum, place: Math.abs(sum) < 1e-9 ? null : weights.reduce((s, w, i) => s + w * cafes[i].c, 0) / sum };
}

/* A network 1 -> 40 -> 40 -> 1 with ReLU. weights: { W1, b1, W2, b2, W3, b3 } as plain arrays, W[i][j] from input i to output j. */
const layer = (x, W, b) => b.map((bj, j) => x.reduce((s, xi, i) => s + xi * W[i][j], bj));
const relu = v => v.map(u => Math.max(0, u));
export function draw(net, x) {
  return layer(relu(layer(relu(layer([x], net.W1, net.b1)), net.W2, net.b2)), net.W3, net.b3)[0];
}
/** One gradient step on the mean squared error at the points [[x, y], ...]. */
export function step(net, points, alpha) {
  const zero = v => v.map(u => (Array.isArray(u) ? zero(u) : 0));
  const g = Object.fromEntries(Object.entries(net).map(([k, v]) => [k, zero(v)]));
  for (const [x, y] of points) {
    const z1 = layer([x], net.W1, net.b1), h1 = relu(z1), z2 = layer(h1, net.W2, net.b2), h2 = relu(z2);
    const d3 = 2 * (layer(h2, net.W3, net.b3)[0] - y) / points.length;
    const d2 = z2.map((z, j) => (z > 0 ? d3 * net.W3[j][0] : 0));
    const d1 = z1.map((z, i) => (z > 0 ? d2.reduce((s, d, j) => s + d * net.W2[i][j], 0) : 0));
    g.b3[0] += d3; h2.forEach((h, j) => { g.W3[j][0] += h * d3; g.b2[j] += d2[j]; });
    h1.forEach((h, i) => { if (h) d2.forEach((d, j) => { g.W2[i][j] += h * d; }); g.b1[i] += d1[i]; g.W1[0][i] += x * d1[i]; });
  }
  const move = (v, d) => v.map((u, i) => (Array.isArray(u) ? move(u, d[i]) : u - alpha * d[i]));
  return Object.fromEntries(Object.entries(net).map(([k, v]) => [k, move(v, g[k])]));
}
/** The start and the networks after 1, 2, ..., n steps. */
export function fineTune(net, points, alpha, n) {
  const all = [net];
  for (let i = 0; i < n; i += 1) all.push(step(all[i], points, alpha));
  return all;
}
export const GRID = Array.from({ length: 101 }, (_, i) => -5 + i / 10);
