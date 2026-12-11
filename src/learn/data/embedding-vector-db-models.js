// Models behind the Embedding Models & Vector Databases drawings and labs.
// Everything here is deterministic: the 2-D point set and HNSW levels come from a seeded generator.

/* ---------- InfoNCE on one small batch ---------- */

/** Softmax of each row of sims / tau, the per-row loss and the batch loss. */
export function infoNce(sims, tau) {
  const rows = sims.map((row, i) => {
    const z = row.map(s => s / tau);
    const max = Math.max(...z);
    const e = z.map(v => Math.exp(v - max));
    const sum = e.reduce((a, b) => a + b, 0);
    const p = e.map(v => v / sum);
    return { p, loss: -Math.log(p[i]) };
  });
  return { rows, loss: rows.reduce((a, r) => a + r.loss, 0) / rows.length };
}

/* ---------- Seeded 2-D points ---------- */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 150 points in the box [0, 2] x [0, 0.6]: seven clusters and some scattered points. */
export const Y_MAX = 0.6;
export function makePoints(seed = 11) {
  const rnd = mulberry32(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const centres = [[0.25, 0.3], [0.55, 0.72], [0.95, 0.35], [1.25, 0.8], [1.5, 0.25], [1.8, 0.6], [0.9, 0.85]];
  const pts = [];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  for (let i = 0; i < 126; i += 1) {
    const [cx, cy] = centres[i % centres.length];
    pts.push([clamp(cx + 0.1 * gauss(), 0.03, 1.97), clamp(cy + 0.08 * gauss(), 0.03, 0.97)]);
  }
  for (let i = 0; i < 24; i += 1) pts.push([0.05 + 1.9 * rnd(), 0.05 + 0.9 * rnd()]);
  return pts.map(([x, y]) => [x, y * Y_MAX]);
}

export const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** Indices of the k nearest points to q, nearest first, among `ids` (all points by default). */
export function exactTopK(points, q, k, ids = null) {
  const pool = ids ?? points.map((_, i) => i);
  return [...pool].sort((a, b) => dist2(points[a], q) - dist2(points[b], q) || a - b).slice(0, k);
}

/* ---------- k-means and IVF ---------- */

export function kmeans(points, k, seed = 3, iters = 25) {
  const rnd = mulberry32(seed);
  const C = [points[Math.floor(rnd() * points.length)].slice()];
  while (C.length < k) {                                   // k-means++ seeding
    const d = points.map(p => Math.min(...C.map(c => dist2(p, c))));
    const total = d.reduce((a, b) => a + b, 0);
    let r = rnd() * total, i = 0;
    while (r > d[i] && i < d.length - 1) { r -= d[i]; i += 1; }
    C.push(points[i].slice());
  }
  let assign = [];
  for (let it = 0; it < iters; it += 1) {
    assign = points.map(p => C.reduce((best, c, j) => (dist2(p, c) < dist2(p, C[best]) ? j : best), 0));
    for (let j = 0; j < k; j += 1) {
      const members = points.filter((_, i) => assign[i] === j);
      if (members.length) C[j] = [members.reduce((s, p) => s + p[0], 0) / members.length, members.reduce((s, p) => s + p[1], 0) / members.length];
    }
  }
  return { centroids: C, assign };
}

/** Probe the nProbe cells whose centroids are nearest the query; search only their points. */
export function ivfSearch(points, model, q, nProbe, k) {
  const order = model.centroids.map((c, j) => j).sort((a, b) => dist2(model.centroids[a], q) - dist2(model.centroids[b], q));
  const probed = new Set(order.slice(0, nProbe));
  const scanned = points.map((_, i) => i).filter(i => probed.has(model.assign[i]));
  const found = exactTopK(points, q, k, scanned);
  const truth = exactTopK(points, q, k);
  return { probed, scanned, found, truth, recall: truth.filter(i => found.includes(i)).length / k };
}

/* ---------- HNSW ---------- */

/**
 * The paper's neighbour heuristic: walk candidates from nearest to farthest and keep one only if
 * it is closer to the new node than to every neighbour already kept. Links then point in several
 * directions instead of all into one cluster.
 */
export function selectNeighbours(points, base, candidates, M) {
  const sorted = [...candidates].sort((a, b) => dist2(points[a], points[base]) - dist2(points[b], points[base]) || a - b);
  const kept = [];
  for (const c of sorted) {
    if (kept.length >= M) break;
    const dc = dist2(points[c], points[base]);
    if (kept.every(k => dc < dist2(points[c], points[k]))) kept.push(c);
  }
  return kept;
}

/** Build an HNSW graph over the points. Level of each point: floor(-ln U * mL), mL = 1 / ln M. */
export function buildHnsw(points, M, efConstruction = 24, seed = 5) {
  const rnd = mulberry32(seed);
  const mL = 1 / Math.log(M);
  const level = [], links = [];
  let entry = -1;
  const g = { points, M, mL, level, links, get entry() { return entry; } };
  for (let i = 0; i < points.length; i += 1) {
    const top = Math.floor(-Math.log(1 - rnd()) * mL);
    level.push(top);
    links.push(Array.from({ length: top + 1 }, () => []));
    if (entry < 0) { entry = i; continue; }
    let ep = [entry];
    for (let l = level[entry]; l > top; l -= 1) ep = searchLayer(g, points[i], ep, 1, l).result;
    for (let l = Math.min(top, level[entry]); l >= 0; l -= 1) {
      const found = searchLayer(g, points[i], ep, efConstruction, l).result;
      const cap = l === 0 ? 2 * M : M;
      links[i][l] = selectNeighbours(points, i, found, M);
      for (const n of links[i][l]) {
        links[n][l].push(i);
        if (links[n][l].length > cap) links[n][l] = selectNeighbours(points, n, links[n][l], cap);
      }
      ep = found;
    }
    if (top > level[entry]) entry = i;
  }
  return g;
}

/**
 * Best-first search on one layer. `accept(i)` decides which nodes may enter the result list
 * (all by default); `walk(i)` decides which nodes may be visited at all.
 */
export function searchLayer(g, q, entries, ef, layer, accept = () => true, walk = () => true) {
  const d = i => dist2(g.points[i], q);
  const visited = new Set(entries);
  let computed = entries.length;
  const cand = entries.map(i => [d(i), i]);
  let best = entries.filter(accept).map(i => [d(i), i]);
  const order = [];
  while (cand.length) {
    cand.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const [dc, c] = cand.shift();
    best.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (best.length >= ef && dc > best[best.length - 1][0]) break;
    order.push(c);
    for (const n of g.links[c][layer] ?? []) {
      if (visited.has(n) || !walk(n)) continue;
      visited.add(n);
      computed += 1;
      const dn = d(n);
      best.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if (best.length < ef || dn < best[best.length - 1][0]) {
        cand.push([dn, n]);
        if (accept(n)) {
          best.push([dn, n]);
          best.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          if (best.length > ef) best.pop();
        }
      }
    }
  }
  best.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return { result: best.map(b => b[1]), visited, expanded: order, computed };
}

/** Full search: greedy descent through upper layers (path kept), beam search with ef on layer 0. */
export function hnswSearch(g, q, k, ef, accept = () => true) {
  let ep = [g.entry];
  const path = [{ layer: g.level[g.entry], node: g.entry }];
  let computed = 1;
  for (let l = g.level[g.entry]; l > 0; l -= 1) {
    const r = searchLayer(g, q, ep, 1, l);
    computed += r.computed;
    for (const n of r.expanded) if (path[path.length - 1].node !== n || path[path.length - 1].layer !== l) path.push({ layer: l, node: n });
    ep = r.result;
    path.push({ layer: l - 1, node: ep[0] });
  }
  const r0 = searchLayer(g, q, ep, Math.max(ef, k), 0, accept);
  computed += r0.computed;
  return { path, visited: r0.visited, found: r0.result.slice(0, k), computed, entry0: ep[0] };
}

export function layerCounts(g) {
  const top = Math.max(...g.level);
  return Array.from({ length: top + 1 }, (_, l) => g.level.filter(v => v >= l).length);
}

/* ---------- Filtered search on the same graph ---------- */

/** Each point's fixed random draw; a point is eligible when its draw is below the share. */
export function eligibility(points, seed = 9) {
  const rnd = mulberry32(seed);
  return points.map(() => rnd());
}

/** Connected pieces of layer 0 when only eligible nodes and the links between them are kept. */
export function eligibleComponents(g, ok) {
  const seen = new Set();
  let pieces = 0;
  g.points.forEach((_, s) => {
    if (!ok(s) || seen.has(s)) return;
    pieces += 1;
    const stack = [s];
    seen.add(s);
    while (stack.length) {
      const c = stack.pop();
      for (const n of g.links[c][0]) if (ok(n) && !seen.has(n)) { seen.add(n); stack.push(n); }
    }
  });
  return pieces;
}

export function filteredStrategies(g, q, k, ef, ok) {
  const eligible = g.points.map((_, i) => i).filter(ok);
  const truth = exactTopK(g.points, q, k, eligible);
  const score = found => (truth.length ? truth.filter(i => found.includes(i)).length / truth.length : 1);
  const plain = hnswSearch(g, q, k, ef);
  const post = plain.found.filter(ok);
  const during = hnswSearch(g, q, k, ef, ok);
  // Walk only eligible nodes on layer 0, from the eligible node nearest the layer-0 entry point.
  let walk = { result: [], visited: new Set(), computed: 0 };
  if (eligible.length) {
    const start = exactTopK(g.points, g.points[plain.entry0], 1, eligible)[0];
    walk = searchLayer(g, q, [start], Math.max(ef, k), 0, ok, ok);
  }
  return {
    eligible, truth,
    post: { found: post, recall: score(post), computed: plain.computed },
    during: { found: during.found, recall: score(during.found), computed: during.computed, visited: during.visited },
    walk: { found: walk.result.slice(0, k), recall: score(walk.result.slice(0, k)), computed: walk.computed, visited: walk.visited },
    exact: { computed: eligible.length },
  };
}

/* ---------- Product quantisation on a tiny example ---------- */

// An 8-dimensional unit-free vector split into 4 sub-vectors of 2 numbers; each sub-space has
// a codebook of 4 centroids, so each code is 2 bits here (8 bits, 256 centroids, in real use).
export const PQ_TOY = {
  x: [0.42, 0.31, -0.12, 0.55, 0.08, -0.36, -0.27, 0.19],
  q: [0.35, 0.22, 0.05, 0.48, -0.10, -0.30, -0.20, 0.33],
  books: [
    [[0.4, 0.3], [-0.3, 0.1], [0.1, -0.4], [-0.2, -0.3]],
    [[0.2, 0.2], [-0.1, 0.5], [0.4, -0.2], [-0.4, -0.1]],
    [[0.1, -0.4], [-0.3, 0.2], [0.3, 0.3], [-0.2, -0.2]],
    [[-0.3, 0.2], [0.2, 0.4], [0.3, -0.3], [-0.1, -0.2]],
  ],
};

export function pqToy({ x, q, books } = PQ_TOY) {
  const sub = j => [2 * j, 2 * j + 1];
  const codes = books.map((book, j) => {
    const [a, b] = sub(j).map(i => x[i]);
    return book.reduce((best, c, k) => ((c[0] - a) ** 2 + (c[1] - b) ** 2 < (book[best][0] - a) ** 2 + (book[best][1] - b) ** 2 ? k : best), 0);
  });
  const table = books.map((book, j) => book.map(c => c[0] * q[2 * j] + c[1] * q[2 * j + 1]));
  const lookups = codes.map((c, j) => table[j][c]);
  const adc = lookups.reduce((a, b) => a + b, 0);
  const exact = x.reduce((s, v, i) => s + v * q[i], 0);
  return { codes, table, lookups, adc, exact };
}

/* ---------- Memory sizing ---------- */

export const FORMATS = {
  float32: { label: 'float32', bytes: d => 4 * d },
  float16: { label: 'float16', bytes: d => 2 * d },
  int8: { label: 'int8', bytes: d => d },
  pq: { label: 'PQ, d/8 bytes', bytes: d => d / 8 },
  binary: { label: 'binary', bytes: d => d / 8 },
};
export const hnswLinkBytes = M => 4 * (2 * M + M / (M - 1));
