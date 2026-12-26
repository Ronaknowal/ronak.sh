// Model of the lesson Task Vectors & Gradient Descent in Transformers: the same arithmetic as public/learn-code/task-vectors/taxi.py,
// for small hand examples with two measures of a ride. Tested against the Python program by check_model.mjs.

export const D = 2;

/** Best size of one gradient step and the share it leaves (normal rides, tariffs of spread 1; see the conditions on the page). */
export const lawOneStep = (K, d = 3, noise = 0.25) => { const size = K / (K + d + 1 + noise); return { size, share: 1 - size }; };

const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/** Prices after each of J gradient steps of one size on the squared error of the receipts, from prices 0. receipts: [[x1, x2, fare], ...] */
export function stepPath(receipts, size, J) {
  const K = Math.max(1, receipts.length), path = [[0, 0]];
  for (let j = 0; j < J; j += 1) {
    const w = path[path.length - 1], g = [0, 0];
    receipts.forEach(([a, b, y]) => { const e = y - (w[0] * a + w[1] * b); g[0] += e * a / K; g[1] += e * b / K; });
    path.push([w[0] + size * g[0], w[1] + size * g[1]]);
  }
  return path;
}

/** Ridge prices (X'X + strength)^-1 X'y for two measures; strength 0 with too few receipts gives the shortest fitting prices. */
export function ridgePrices(receipts, strength) {
  let a = strength, b = 0, c = strength, u = 0, v = 0;
  receipts.forEach(([x1, x2, y]) => { a += x1 * x1; b += x1 * x2; c += x2 * x2; u += x1 * y; v += x2 * y; });
  const det = a * c - b * b;
  if (Math.abs(det) < 1e-12) {                      // one direction only: the shortest prices along it
    const n = a + c; return n < 1e-12 ? [0, 0] : [u / n, v / n];
  }
  return [(c * u - b * v) / det, (a * v - b * u) / det];
}

export const fare = (prices, ride) => dot(prices, ride);

// ------------------------------------------------------------------ attention without softmax on tokens
// token: [ride (2) | fare slot | receipt flag | asked-ride flag | arrow flag | note slots (2)]
export const X = [0, 1], Y = 2, REC = 3, ASK = 4, ARR = 5, NOTE = [6, 7], WIDTH = 8;

export function tokens(receipts, ride) {
  const rows = receipts.map(([a, b, y]) => [a, b, y, 1, 0, 0, 0, 0]);
  rows.push([ride[0], ride[1], 0, 0, 1, 0, 0, 0]);
  rows.push([0, 0, 0, 0, 0, 1, 0, 0]);
  return rows;
}

const square = entries => { const M = Array.from({ length: WIDTH }, () => Array(WIDTH).fill(0)); entries.forEach(([i, j, v]) => { M[i][j] = v; }); return M; };
const apply = (M, z) => M.map(row => dot(row, z));

/** One layer: token j gets scale * sum_i (WV z_i) (z_i . WKQ z_j). */
export function layer(Z, [WKQ, WV, scale]) {
  return Z.map(zj => {
    const q = apply(WKQ, zj), out = zj.slice();
    Z.forEach(zi => { const s = dot(zi, q), v = apply(WV, zi); for (let k = 0; k < WIDTH; k += 1) out[k] += scale * s * v[k]; });
    return out;
  });
}

const eye = (rows, cols) => rows.map((r, i) => [r, cols[i], 1]);
export const machines = {
  'in place': (size, K) => [[square(eye(X, X)), square([[Y, Y, -1]]), size / K], [square([[ASK, ARR, 1]]), square([[Y, Y, -1]]), 1]],
  'note at the arrow': (size, K) => [[square([[Y, ARR, 1]]), square(eye(NOTE, X)), size / K], [square(eye(X, NOTE)), square([[Y, ASK, 1]]), 1]],
  'note at the asked ride': (size, K) => [[square([[Y, ASK, 1]]), square(eye(NOTE, X)), size / K], [square(eye(X, NOTE)), square([[Y, ASK, 1]]), 1], [square([[ASK, ARR, 1]]), square([[Y, Y, 1]]), 1]],
};

/** Runs the blocks; swap = { after, token (index from the end: 1 = arrow, 2 = asked ride), state (a token's numbers), slots (indices or null) }.
 *  Returns the states after the embedding and after each block. */
export function run(Z, blocks, swap) {
  const states = [Z];
  blocks.forEach((block, b) => {
    let next = layer(states[states.length - 1], block);
    if (swap && swap.after === b + 1) {
      const at = next.length - swap.token;
      next = next.map((z, i) => (i !== at ? z : swap.slots ? z.map((v, k) => (swap.slots.includes(k) ? swap.state[k] : v)) : swap.state.slice()));
    }
    states.push(next);
  });
  return states;
}

export const arrowFare = states => { const last = states[states.length - 1]; return last[last.length - 1][Y]; };

// The two towns of the lab "Two machines". Step size 1, two receipts each.
export const TOWN_A = { receipts: [[1, 0, 2], [0, 1, -1]], ride: [1, 1] };
export const TOWN_B = { receipts: [[1, 0, -1], [0, 1, 3]], ride: [2, -1] };
