/* Models behind the link-prediction lesson's labs. Each function mirrors a function of
 * the lesson's Python programmes in public/learn-code/link-prediction-knowledge-graphs/:
 * pair scores and AUC (border_split.py), filtered ranking (kg_common.py), and the
 * one-coordinate versions of TransE and RotatE (relation_patterns.py). */

/** Symmetric 0/1 matrix of an undirected edge list. */
export function adjacency(n, pairs) {
  const A = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v] of pairs) { A[u][v] = 1; A[v][u] = 1; }
  return A;
}

/** The four pair scores of border_split.py, for one pair (u, v). */
export function pairScores(A, u, v) {
  const n = A.length, degree = A.map(row => row.reduce((s, x) => s + x, 0));
  let common = 0, adamic = 0;
  const shared = [];
  for (let w = 0; w < n; w += 1) if (A[u][w] && A[v][w]) {
    common += 1; shared.push(w);
    adamic += degree[w] > 1 ? 1 / Math.log(degree[w]) : 0;
  }
  let two = 0, three = 0;                      // walks of 2 and 3 steps from u to v
  for (let w = 0; w < n; w += 1) {
    two += A[u][w] * A[w][v];
    if (!A[u][w]) continue;
    for (let x = 0; x < n; x += 1) three += A[w][x] * A[x][v];
  }
  return { common, adamic, product: degree[u] * degree[v], walks: 0.1 * A[u][v] + 0.01 * two + 0.001 * three, shared,
    walkParts: [A[u][v], two, three] };
}

/** Chance that a positive outscores a negative; ties count 1/2. */
export function auc(pos, neg) {
  let total = 0;
  for (const p of pos) for (const q of neg) total += p > q ? 1 : p === q ? 0.5 : 0;
  return total / (pos.length * neg.length);
}

/** Rank of a score against negatives: 1 + number above + half the number tied. */
export function rankAgainst(score, negatives) {
  let above = 0, tied = 0;
  for (const q of negatives) { if (q > score) above += 1; else if (q === score) tied += 1; }
  return 1 + above + 0.5 * tied;
}

/** Filtered (or raw, with an empty set) rank of `answer` among all entity scores, as in kg_common.rank. */
export function rankOf(scores, answer, removed) {
  const target = scores[answer];
  let above = 0, tied = 0;
  scores.forEach((s, i) => {
    if (i === answer || removed.has(i)) return;
    if (s > target) above += 1; else if (s === target) tied += 1;
  });
  return 1 + above + 0.5 * tied;
}

/** True tails of (h, r, ?) and true heads of (?, r, t) over all splits. */
export function knownAnswers(...parts) {
  const tails = new Map(), heads = new Map();
  const add = (map, key, value) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(value); };
  for (const part of parts) for (const [h, r, t] of part) { add(tails, `${h}:${r}`, t); add(heads, `${r}:${t}`, h); }
  return { tails, heads };
}

/* ---------------- two-dimensional TransE and one-coordinate RotatE */

export const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const norm2 = a => Math.hypot(a[0], a[1]);
/** TransE distance ||h + r - t||. */
export const transeDistance = (h, r, t) => norm2(sub2(add2(h, r), t));
/** A point turned by `degrees` around the origin: multiplication by e^{i angle}. */
export function turn(p, degrees) {
  const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
}
/** RotatE distance |h e^{i angle} - t| for one complex coordinate. */
export const rotateDistance = (h, degrees, t) => norm2(sub2(turn(h, degrees), t));

/* ---------------- one R-GCN message step with scalar features */

/** Output of a node that receives the scalar features `senders` = [[value, relation], ...].
 * shared: one weight for every relation, averaged over all senders (a plain GCN-style mean).
 * typed: one weight per relation, averaged within each relation, then summed (R-GCN). */
export function typedMessage(senders, weights, self, selfWeight, mode) {
  if (mode === 'shared') {
    const mean = senders.reduce((s, [x]) => s + x, 0) / senders.length;
    return selfWeight * self + weights.shared * mean;
  }
  const groups = new Map();
  for (const [x, r] of senders) { if (!groups.has(r)) groups.set(r, []); groups.get(r).push(x); }
  let total = selfWeight * self;
  for (const [r, xs] of groups) total += weights[r] * xs.reduce((s, x) => s + x, 0) / xs.length;
  return total;
}
