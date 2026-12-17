/* Models behind the labs of the graph-generation lesson. Each function mirrors a
 * function of the lesson's Python programmes (public/learn-code/graph-generative-models/). */

export const VALENCE = { C: 4, N: 3, O: 2 };

/** Every order of 0 .. n-1, in lexicographic order. */
export function permutations(n) {
  const out = [];
  const grow = (prefix, rest) => {
    if (!rest.length) { out.push(prefix); return; }
    rest.forEach((v, i) => grow([...prefix, v], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  grow([], [...Array(n).keys()]);
  return out;
}

/** Adjacency matrix (rows of 0/1/2 bond codes) when node order[k] becomes node k. */
export function matrix(n, edges, order) {
  const position = new Array(n);
  order.forEach((old, k) => { position[old] = k; });
  const rows = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v, b = 1] of edges) { rows[position[u]][position[v]] = b; rows[position[v]][position[u]] = b; }
  return rows;
}

const writtenKey = (labels, n, edges, order) => order.map(o => labels[o]).join('') + '|' + matrix(n, edges, order).map(r => r.join('')).join('/');

/** How many orderings write the graph exactly as `order` does, and how many different matrices exist. */
export function orderingCounts(n, edges, labels, order) {
  const all = permutations(n), seen = new Map(), target = writtenKey(labels, n, edges, order);
  for (const p of all) { const k = writtenKey(labels, n, edges, p); seen.set(k, (seen.get(k) || 0) + 1); }
  return { orderings: all.length, distinct: seen.size, automorphisms: all.length / seen.size, same: seen.get(target) };
}

/** Every node order a breadth-first search can produce (any start, any tie order). */
export function bfsOrders(n, edges) {
  const nb = Array.from({ length: n }, () => new Set());
  for (const [u, v] of edges) { nb[u].add(v); nb[v].add(u); }
  const found = [];
  const grow = (order, head) => {
    if (order.length === n) { found.push(order); return; }
    if (head === order.length) return;
    const fresh = [...nb[order[head]]].filter(w => !order.includes(w));
    for (const arrangement of permutations(fresh.length)) grow([...order, ...arrangement.map(i => fresh[i])], head + 1);
  };
  for (let s = 0; s < n; s += 1) grow([s], 0);
  return found;
}

/** S_i for every node: links to earlier nodes, nearest earlier node first. */
export function adjacencyVectors(n, edges, order) {
  const rows = matrix(n, edges, order);
  return rows.map((row, i) => Array.from({ length: i }, (_, k) => (row[i - 1 - k] ? 1 : 0)));
}

/** M: how far back the furthest earlier neighbour of any node lies. */
export function bandwidth(n, edges, order) {
  let reach = 0;
  adjacencyVectors(n, edges, order).forEach(s => s.forEach((bit, k) => { if (bit) reach = Math.max(reach, k + 1); }));
  return reach;
}

/* ---------------------------------------------------------------- discrete diffusion */

/** Cosine schedule of digress_toy.py: alphaBar[t] for t = 0 .. T, with alphaBar[0] = 1. */
export function cosineSchedule(T = 50, s = 0.008) {
  const f = t => Math.cos(0.5 * Math.PI * (t / T + s) / (1 + s)) ** 2;
  return Array.from({ length: T + 1 }, (_, t) => f(t) / f(0));
}

/** Row c of Q_bar_t: keep category c with weight a, otherwise draw from `marginal`. */
export const noiseRow = (a, marginal, c) => marginal.map((m, k) => (1 - a) * m + (k === c ? a : 0));

/** Uniform noise: the marginal is the same for every category. */
export const uniform = k => new Array(k).fill(1 / k);

/** One step back for one category variable:
 * p(z_{t-1}=k | z_t) = sum_c pClean[c] * q(z_{t-1}=k | z_t, c),
 * q(z_{t-1}=k | z_t, c) proportional to Q_t[k][z_t] * Q_bar_{t-1}[c][k]. */
export function stepBack(pClean, current, aStep, aBarPrev, marginal) {
  const K = marginal.length, out = new Array(K).fill(0), parts = [];
  for (let c = 0; c < K; c += 1) {
    const prior = noiseRow(aBarPrev, marginal, c);
    const joint = prior.map((p, k) => p * noiseRow(aStep, marginal, k)[current]);
    const total = joint.reduce((a, b) => a + b, 0);
    const posterior = joint.map(v => v / total);
    parts.push(posterior);
    posterior.forEach((v, k) => { out[k] += pClean[c] * v; });
  }
  return { result: out, posteriors: parts };
}

/** Deterministic uniforms in [0, 1) from a seed (mulberry32). */
export function uniforms(seed, count) {
  let a = seed >>> 0;
  return Array.from({ length: count }, () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  });
}

/** Draw a category from probabilities with one uniform number. */
export function draw(probabilities, u) {
  let total = 0;
  for (let k = 0; k < probabilities.length; k += 1) { total += probabilities[k]; if (u < total) return k; }
  return probabilities.length - 1;
}

/* ---------------------------------------------------------------- toy molecules */

/** Reasons a toy molecule is invalid (graphgen_common.problems). bonds: [[i, j, order], ...] */
export function problems(atoms, bonds) {
  const used = atoms.map(() => 0), nb = atoms.map(() => []), found = [];
  for (const [i, j, o] of bonds) { used[i] += o; used[j] += o; nb[i].push(j); nb[j].push(i); }
  const subs = '₀₁₂₃₄₅₆₇₈₉';
  const name = i => atoms[i] + String(i).replace(/\d/g, d => subs[d]);
  atoms.forEach((e, i) => { if (used[i] > VALENCE[e]) found.push({ atom: i, text: `${name(i)} has ${used[i]} bonds, at most ${VALENCE[e]}` }); });
  const seen = new Set([0]), stack = [0];
  while (stack.length) for (const w of nb[stack.pop()]) if (!seen.has(w)) { seen.add(w); stack.push(w); }
  if (atoms.length && seen.size < atoms.length) found.push({ atom: null, text: 'not connected' });
  return found;
}

/** Bonds read from positions (coordinates_edm.bonds_from_positions). lengths: {"CC": [single, double], ...} */
export function bondsFromPositions(atoms, positions, lengths, margin) {
  const bonds = [];
  for (let i = 0; i < atoms.length; i += 1) for (let j = i + 1; j < atoms.length; j += 1) {
    const key = [atoms[i], atoms[j]].sort().join(''), [single, double] = lengths[key];
    const d = Math.hypot(...positions[i].map((v, k) => v - positions[j][k]));
    if (d < double + margin) bonds.push([i, j, 2, d]);
    else if (d < single + margin) bonds.push([i, j, 1, d]);
  }
  return bonds;
}
