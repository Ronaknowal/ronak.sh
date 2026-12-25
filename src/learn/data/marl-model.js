/* Models behind the drawings and labs of the multi-agent lesson. The same rules as in
   public/learn-code/marl (games.py, dark_change.py, factorise.py); compared with them by script. */

export const ACTS = ['backdrop', 'wagon', 'stool'];
export const DARK = [[11, -30, 0], [-30, 7, 6], [0, 0, 5]];

/* ------------------------------------------------ the tangled rope */

/** Mira's own problem once Joss lifts the free rope with chance p (he always untangles). */
export function miraMdp(p, gamma) {
  const reward = { free: [10 * p, 2 * (1 - p)], tangled: [0, 1] };
  const free = { free: [p, 1 - p], tangled: [1, 0.5] };
  let v = { free: 0, tangled: 0 }, q;
  for (let k = 0; k < 2000; k += 1) {
    q = {};
    for (const s of ['free', 'tangled']) q[s] = reward[s].map((r, a) => r + gamma * (free[s][a] * v.free + (1 - free[s][a]) * v.tangled));
    v = { free: Math.max(...q.free), tangled: Math.max(...q.tangled) };
  }
  return { reward, free, q };
}

/* ------------------------------------------------ the dark change */

export const explored = (greedy, epsilon) => [0, 1, 2].map(a => epsilon / 3 + (a === greedy ? 1 - epsilon : 0));
/** Average reward of each of a hand's acts, against a partner with greedy act `other` who explores. */
export const averages = (hand, other, epsilon) => {
  const chance = explored(other, epsilon);
  return [0, 1, 2].map(a => chance.reduce((sum, c, b) => sum + c * (hand === 0 ? DARK[a][b] : DARK[b][a]), 0));
};
const best = (values, now) => { const top = Math.max(...values); return values[now] >= top - 1e-9 ? now : values.indexOf(top); };
/** Take turns; each switches to the act that is best against the other's explored behaviour. */
export function settle(start, first, epsilon) {
  const pair = [...start], path = [[...start]];
  let hand = first, still = 0;
  while (still < 2) {
    const next = best(averages(hand, pair[1 - hand], epsilon), pair[hand]);
    if (next === pair[hand]) still += 1;
    else { still = 0; pair[hand] = next; path.push([...pair]); }
    hand = 1 - hand;
  }
  return path;
}

/* ------------------------------------------------ the side door */

export const childPay = (door, usherDoor) => door * (1 - usherDoor) + (1 - door) * 0.6 * usherDoor;
export const worstPay = door => Math.min(childPay(door, 0), childPay(door, 1));
export function circling(steps, keep) {
  const soft = z => { const e = z.map(v => Math.exp(v - Math.max(...z))), s = e[0] + e[1]; return e.map(v => v / s); };
  let child = [0, 0], usher = [0, 0], sum = [0, 0];
  const now = [], mean = [];
  for (let t = 0; t <= steps; t += 1) {
    const p = soft(child), q = soft(usher);
    sum = [sum[0] + p[0], sum[1] + q[0]];
    if (t % keep === 0) { now.push([p[0], q[0]]); mean.push([sum[0] / (t + 1), sum[1] / (t + 1)]); }
    const up = [q[1], 0.6 * q[0]], uq = [-0.6 * p[1], -p[0]];
    const ep = p[0] * up[0] + p[1] * up[1], eq = q[0] * uq[0] + q[1] * uq[1];
    child = child.map((v, i) => v + 0.1 * p[i] * (up[i] - ep));
    usher = usher.map((v, i) => v + 0.1 * q[i] * (uq[i] - eq));
  }
  return { now, mean };
}

/* ------------------------------------------------ sum and monotone mix */

const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
/** weight[i][j] = rowChance[i] * columnChance[j], so the best sum has a closed form. */
export function sumFit(table, row, column) {
  const total = table.reduce((s, r, i) => s + r.reduce((x, v, j) => x + row[i] * column[j] * v, 0), 0);
  const ofRow = table.map(r => r.reduce((s, v, j) => s + column[j] * v, 0));
  const ofColumn = [0, 1, 2].map(j => table.reduce((s, r, i) => s + row[i] * r[j], 0));
  return table.map((r, i) => r.map((_, j) => ofRow[i] + ofColumn[j] - total));
}
function rising(values, weight) {
  const blocks = [];
  values.forEach((v, i) => {
    blocks.push([v, weight[i], 1]);
    while (blocks.length > 1 && blocks[blocks.length - 2][0] > blocks[blocks.length - 1][0]) {
      const [v2, w2, n2] = blocks.pop(), [v1, w1, n1] = blocks.pop();
      blocks.push([(v1 * w1 + v2 * w2) / (w1 + w2), w1 + w2, n1 + n2]);
    }
  });
  return blocks.flatMap(([v, , n]) => Array(n).fill(v));
}
const flip = m => m[0].map((_, j) => m.map(r => r[j]));
function risingTable(table, weight) {
  let x = table.map(r => [...r]), a = table.map(r => r.map(() => 0)), b = table.map(r => r.map(() => 0));
  const across = flip(weight);
  for (let k = 0; k < 20000; k += 1) {
    const y = x.map((r, i) => rising(r.map((v, j) => v + a[i][j]), weight[i]));
    a = x.map((r, i) => r.map((v, j) => v + a[i][j] - y[i][j]));
    const z = flip(flip(y.map((r, i) => r.map((v, j) => v + b[i][j]))).map((r, j) => rising(r, across[j])));
    b = y.map((r, i) => r.map((v, j) => v + b[i][j] - z[i][j]));
    let moved = 0;
    z.forEach((r, i) => r.forEach((v, j) => { moved = Math.max(moved, Math.abs(v - x[i][j])); }));
    x = z;
    if (moved < 1e-10 && k > 20) break;
  }
  return x;
}
export const missOf = (table, fitted, row, column) => table.reduce((s, r, i) => s + r.reduce((x, v, j) => x + row[i] * column[j] * (fitted[i][j] - v) ** 2, 0), 0);
/** Every best monotone fit: two fits with the same error can disagree about the best pair. */
export function monotoneFits(table, row, column) {
  const found = [];
  for (const r of orders) for (const c of orders) {
    const sorted = risingTable(r.map(i => c.map(j => table[i][j])), r.map(i => c.map(j => row[i] * column[j])));
    const fitted = table.map(line => [...line]);
    r.forEach((i, k) => c.forEach((j, m) => { fitted[i][j] = sorted[k][m]; }));
    found.push([missOf(table, fitted, row, column), fitted]);
  }
  const least = Math.min(...found.map(([miss]) => miss)), best = [];
  for (const [miss, fitted] of found) if (miss < least + 1e-7 && !best.some(other => other.every((r, i) => r.every((v, j) => Math.abs(v - fitted[i][j]) < 1e-3)))) best.push(fitted);
  return best;
}
/** Every pair with the highest fitted value in one of the best fits. More than one: no single pick. */
export const picks = fits => [0, 1, 2].flatMap(i => [0, 1, 2].flatMap(j => (fits.some(f => f[i][j] >= Math.max(...f.flat()) - 1e-6) ? [[i, j]] : [])));
