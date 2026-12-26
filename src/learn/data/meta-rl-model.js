/* Model behind the labs and drawings of Meta-Reinforcement Learning. The same sums as in public/learn-code/meta-rl/. */

const sum = values => values.reduce((a, b) => a + b, 0);
export const softmax = x => { const top = Math.max(...x), e = x.map(v => Math.exp(v - top)), s = sum(e); return e.map(v => v / s); };

/* ---------------------------------------------- plans on paper: bays 0 to 4, bay 0 is north */

export const PAST = [2, 1, 1, 1, 1];
/** Fish on each morning for one plan on the lake whose bay is `bay`. Entries: [what was done, fish]. */
export function holiday(plan, bay, mornings) {
  return Array.from({ length: mornings }, (_, i) => {
    if (plan === 'favourite') return [0, bay === 0 ? 2 : 0];
    if (plan === 'climb') return i ? [bay, 2] : ['climb', 0];
    return i < bay ? [i, 0] : [bay, 2];                               // in turn
  });
}
export const planValue = (plan, shares, mornings) => sum(shares.map((s, bay) => s * sum(holiday(plan, bay, mornings).map(m => m[1])))) / sum(shares);

/** Tries every choice for every set of bays that is still possible. */
export function bestPlan(shares, mornings, left = shares.map((_, i) => i), seen = {}) {
  if (!mornings) return { fish: 0, first: null };
  const key = `${left.join('')}|${mornings}`;
  if (seen[key]) return seen[key];
  const mass = sum(left.map(k => shares[k]));
  let best = { fish: 2 * (mornings - 1), first: 'climb' };
  for (const k of left) {
    const p = shares[k] / mass, rest = left.filter(j => j !== k);
    const fish = p * 2 * mornings + (rest.length ? (1 - p) * bestPlan(shares, mornings - 1, rest, seen).fish : 0);
    if (fish > best.fish + 1e-12) best = { fish, first: k };
  }
  return (seen[key] = best);
}

/* ---------------------------------------------- one gradient step at the jetty: 5 bays, then the hill */

export const START = [0.3, 0.15, 0.15, 0.15, 0.15, 0.1];
export function oneStep(start, choice, pay, base, alpha) {
  const push = start.map((p, i) => alpha * (pay - base) * ((i === choice ? 1 : 0) - p));
  return { push, after: softmax(start.map((p, i) => Math.log(p) + push[i])) };
}

/* ---------------------------------------------- two bays and a reed bed: one try, one step, one counted morning */

export const BITE = 0.75, SMALL = [1, 0];
const CASES = [0, 1].flatMap(lake => [[lake, lake, 2, BITE], [lake, lake, 0, 1 - BITE], [lake, 1 - lake, 0, 1], [lake, 2, SMALL[lake], 1]]);
const MEAN = [[2 * BITE, 0, SMALL[0]], [0, 2 * BITE, SMALL[1]]];

/** p = [theta 3, B 3x2 by rows, h 2, log alpha, base]. Returns fish, slopes and chances. */
export function reeds(p, { credit = true, sent = false } = {}) {
  const th = p.slice(0, 3), B = [p.slice(3, 5), p.slice(5, 7), p.slice(7, 9)], h = p.slice(9, 11), al = Math.exp(p[11]), b = p[12];
  const dot = (u, v) => sum(u.map((x, i) => x * v[i])), K = [0, 1, 2], M = [0, 1];
  const pi = softmax(K.map(k => th[k] + dot(B[k], h))), G = p.map(() => 0), dl = [0, 0, 0], later = [[0, 0, 0], [0, 0, 0]];
  let fish = 0;
  for (const [lake, a, pay, chance] of CASES) {
    const score = K.map(k => (k === a ? 1 : 0) - pi[k]), ad = pay - b, g = score.map(v => ad * v);
    const t1 = K.map(k => th[k] + al * g[k]), B1 = K.map(k => M.map(m => B[k][m] + al * g[k] * h[m])), Bg = M.map(m => sum(K.map(k => B[k][m] * g[k])));
    const h1 = M.map(m => h[m] + al * Bg[m]), q = softmax(K.map(k => t1[k] + dot(B1[k], h1))), V = dot(q, MEAN[lake]);
    const W = 0.5 * chance * (sent ? (a === 2 ? 1 : 0) : pi[a]);
    fish += W * V;
    K.forEach(k => { later[lake][k] += 2 * W * q[k]; });
    const u = K.map(k => q[k] * (MEAN[lake][k] - V) * W), dB1 = K.map(k => M.map(m => u[k] * h1[m])), dh1 = M.map(m => sum(K.map(k => B1[k][m] * u[k])));
    const A = K.map(k => al * (u[k] + dot(dB1[k], h) + dot(B[k], dh1))), piA = dot(pi, A), dBg = M.map(m => sum(K.map(k => dB1[k][m] * g[k])));
    K.forEach(k => { G[k] += u[k]; M.forEach(m => { G[3 + 2 * k + m] += dB1[k][m] + al * g[k] * dh1[m]; }); dl[k] -= ad * pi[k] * (A[k] - piA); if (credit && !sent) dl[k] += W * V * score[k]; });
    M.forEach(m => { G[9 + m] += dh1[m] + al * dBg[m]; });
    G[11] += al * (dot(u, g) + dot(dBg, h) + dot(dh1, Bg));
    G[12] -= dot(score, A);
  }
  K.forEach(k => { G[k] += dl[k]; M.forEach(m => { G[3 + 2 * k + m] += dl[k] * h[m]; G[9 + m] += B[k][m] * dl[k]; }); });
  return { fish, slope: G, first: pi, later };
}

/** The training of one run, step by step (Adam). Returns the state after every `every` steps. */
export function trainReeds(start, { rate, steps = 1000, every = 20, ...arm }) {
  let p = [...start];
  const m = p.map(() => 0), s = p.map(() => 0), out = [{ step: 0, p, ...reeds(p, arm) }];
  for (let t = 1; t <= steps; t++) {
    const g = reeds(p, arm).slope;
    p = p.map((v, i) => { m[i] = 0.9 * m[i] + 0.1 * g[i]; s[i] = 0.999 * s[i] + 0.001 * g[i] ** 2; return v + rate * (m[i] / (1 - 0.9 ** t)) / (Math.sqrt(s[i] / (1 - 0.999 ** t)) + 1e-8); });
    if (t % every === 0) out.push({ step: t, p, ...reeds(p, arm) });
  }
  return out;
}

/** The policy's three numbers (logits) after a first morning at the reeds that paid `pay`. */
export function afterReeds(p, pay) {
  const th = p.slice(0, 3), B = [p.slice(3, 5), p.slice(5, 7), p.slice(7, 9)], h = p.slice(9, 11), al = Math.exp(p[11]);
  const logits = (t, W, v) => t.map((x, k) => x + W[k][0] * v[0] + W[k][1] * v[1]);
  const pi = softmax(logits(th, B, h)), g = pi.map((v, k) => (pay - p[12]) * ((k === 2 ? 1 : 0) - v));
  const Bg = [0, 1].map(m => sum(g.map((v, k) => B[k][m] * v)));
  return logits(th.map((v, k) => v + al * g[k]), B.map((row, k) => row.map((v, m) => v + al * g[k] * h[m])), h.map((v, m) => v + al * Bg[m]));
}
