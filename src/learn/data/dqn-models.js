/* Models behind the labs of the DQN lesson. The same rules as public/learn-code/dqn/*.py;
 * tests compare the two on every lab input. */

export const GAMMA = 0.95, GO_ON = 0.9, ALPHA = 0.1;
const STORED = { one: [[1], [2]], two: [[1, 0], [2, 1]], table: [[1, 0], [0, 1]] };

/** Two values that are truly 0. store: 'one' (w, 2w), 'two' (w1, 2 w1 + w2) or 'table'.
 *  f is the share of updates made at s1. Returns [V(s1), V(s2)] after every update. */
export function learnPair({ store = 'one', f = 0.8, copyEvery = 1, bootstrap = true, updates = 500 }) {
  const X = STORED[store];
  let w = store === 'one' ? [1] : store === 'two' ? [1, 0] : [1, 2], frozen = w;
  const read = weights => X.map(row => row.reduce((sum, x, j) => sum + x * weights[j], 0)), share = [f, 1 - f], history = [read(w)];
  for (let t = 0; t < updates; t++) {
    if (t % copyEvery === 0) frozen = w;
    const V = read(w), next = read(frozen)[1];
    const target = bootstrap ? [GAMMA * next, GAMMA * GO_ON * next] : [0, 0];
    w = w.map((weight, j) => weight + ALPHA * X.reduce((sum, row, i) => sum + row[j] * share[i] * (target[i] - V[i]), 0));
    history.push(read(w));
  }
  return history;
}

/** What one round of updates (one copy period) multiplies the values by in the long run:
 *  the largest eigenvalue, in size, of the linear map from weights to weights. Above 1 they run away. */
export function pairGrowth({ store = 'one', f = 0.8, copyEvery = 1, bootstrap = true }) {
  const X = STORED[store], next = bootstrap ? [GAMMA, GAMMA * GO_ON] : [0, 0], share = [f, 1 - f];
  const columns = X[0].map((_, j) => { const start = X[0].map((_, i) => (i === j ? 1 : 0)), frozen = X[1][j]; let w = start;
    for (let t = 0; t < copyEvery; t++) w = w.map((weight, k) => weight + ALPHA * X.reduce((sum, row, i) => sum + row[k] * share[i] * (next[i] * frozen - row.reduce((v, x, m) => v + x * w[m], 0)), 0));
    return w; });
  if (columns.length === 1) return Math.abs(columns[0][0]);
  const [[a, c], [b, d]] = columns, half = (a + d) / 2, det = a * d - b * c, root = half * half - det;
  return root < 0 ? Math.sqrt(det) : Math.abs(half) + Math.sqrt(root);
}

/** The lab sentences follow the growth factor; the size reached only decides how fast it sounds. */
export const legsEnding = (end, growth) => (growth > 1
  ? end < 10 ? 'grows slowly, but without limit' : 'grows without limit'
  : end > 0.3 ? 'is falling slowly towards the true value, 0' : 'settles towards the true value, 0');
export const copyEnding = (end, growth) => (growth > 1
  ? end < 10 ? 'it runs away, but slowly' : 'it runs away'
  : end > 2 ? 'it rose at first, but its swings get smaller and it settles in the long run' : end > 0.3 ? 'it settles, but slowly' : 'it settles');

/** The next value in the target. Ties: the first action, as argmax does. */
export function nextValue(online, target, double) {
  const chooser = double ? online : target, choice = chooser.indexOf(Math.max(...chooser));
  return { choice, value: target[choice] };
}

/** One stored path of three steps, gamma = 0.9, and both networks at the pictures reached. */
export const REWARDS = [1, 0, 2], ONLINE = [[2, 4, 5], [3, 6, 4], [1, 3, 2]], TARGET = [[7, 4, 3], [4, 5, 7], [2, 1, 4]];
export function pathTargets({ n, copied, ending }) {
  const sum = REWARDS.slice(0, n).reduce((total, r, i) => total + 0.9 ** i * r, 0), discount = n === 3 && ending === 'end' ? 0 : 0.9 ** n;
  const target = TARGET[n - 1], online = copied ? target : ONLINE[n - 1];
  return { sum, discount, online, target, plain: nextValue(online, target, false), double: nextValue(online, target, true) };
}

/** Ten stored rewards, learned by exact average updates with prioritised draws.
 *  Weights are divided by the largest one in the buffer. */
export function learnSurprises({ rewards, eta, zeta, updates = 2000, alpha = 0.05 }) {
  const N = rewards.length, history = [0];
  let v = 0, chance = [];
  const draw = () => { const p = rewards.map(r => (Math.abs(r - v) + 1e-3) ** eta), sum = p.reduce((a, b) => a + b, 0); chance = p.map(x => x / sum); };
  for (let t = 0; t < updates; t++) {
    draw();
    const u = chance.map(p => (N * p) ** -zeta), top = Math.max(...u);
    v += alpha * rewards.reduce((sum, r, i) => sum + chance[i] * (u[i] / top) * (r - v), 0);
    history.push(v);
  }
  draw();
  return { history, chance, v };
}
