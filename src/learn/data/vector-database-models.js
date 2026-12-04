export const vectorRecords = [{
  id: 'A',
  x: 1,
  y: 0,
  access: 'public'
}, {
  id: 'B',
  x: 4,
  y: 1,
  access: 'restricted'
}, {
  id: 'C',
  x: 0,
  y: 2,
  access: 'public'
}, {
  id: 'D',
  x: 2,
  y: 2,
  access: 'restricted'
}, {
  id: 'E',
  x: 3,
  y: 0,
  access: 'public'
}, {
  id: 'F',
  x: 1,
  y: 3,
  access: 'public'
}];
export const coarseCentroids = [{
  id: 'L0',
  x: 0,
  y: 0
}, {
  id: 'L1',
  x: 4,
  y: 0
}, {
  id: 'L2',
  x: 2,
  y: 4
}];
export const coarseRecords = [{
  id: 'A',
  x: 1.9,
  y: 0
}, {
  id: 'B',
  x: 2.1,
  y: 0
}, {
  id: 'C',
  x: 4.2,
  y: 0
}, {
  id: 'D',
  x: 0,
  y: 1
}, {
  id: 'E',
  x: 2,
  y: 3
}, {
  id: 'F',
  x: 3,
  y: 4
}];
const distance = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export function rankVectors(records, query, metric = 'l2') {
  if (metric === 'cosine' && Math.hypot(query.x, query.y) === 0) return null;
  return records.map(record => ({
    ...record,
    score: metric === 'l2' ? -distance(record, query) : metric === 'dot' ? record.x * query.x + record.y * query.y : (record.x * query.x + record.y * query.y) / (Math.hypot(record.x, record.y) * Math.hypot(query.x, query.y))
  })).sort((a, b) => (Math.abs(b.score - a.score) > 1e-12 ? b.score - a.score : a.id.localeCompare(b.id)));
}
export function filteredRetrieval(query, metric, access, k) {
  const ranking = rankVectors(vectorRecords, query, metric);
  if (!ranking) return null;
  const permitted = record => access === 'all' || record.access === access;
  return {
    ranking,
    eligible: ranking.filter(permitted),
    winners: ranking.filter(permitted).slice(0, k),
    postfiltered: ranking.slice(0, k).filter(permitted)
  };
}
export function coarseRetrieval(query, probes) {
  const lists = coarseCentroids.map(center => ({
    ...center,
    records: []
  }));
  for (const record of coarseRecords) {
    const owner = [...lists].sort((a, b) => distance(record, a) - distance(record, b) || a.id.localeCompare(b.id))[0];
    owner.records.push(record);
  }
  const selected = [...lists].sort((a, b) => distance(query, a) - distance(query, b) || a.id.localeCompare(b.id)).slice(0, probes);
  const candidates = selected.flatMap(list => list.records);
  const exact = rankVectors(coarseRecords, query).slice(0, 2);
  const approximate = rankVectors(candidates, query).slice(0, 2);
  return {
    lists,
    selected,
    candidates,
    exact,
    approximate,
    recall: approximate.filter(row => exact.some(other => other.id === row.id)).length / 2
  };
}

/* Section 1: one stored point and one query, four-number vectors, cosine. */
export const examplePoints = [
  { id: '17-4', vector: [0.1, -0.4, 0.9, 0.2], access: 'public', version: 'v3' },
  { id: '17-5', vector: [0, -0.3, 0.9, 0.2], access: 'public', version: 'v3' },
  { id: '22-1', vector: [0.2, -0.3, 0.8, 0.3], access: 'restricted', version: 'v1' },
];
export const exampleQuery = [0.1, -0.3, 0.8, 0.3];
const norm = v => Math.hypot(...v);
export const cosine = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0) / (norm(a) * norm(b));
export function exampleRetrieval(k = 2) {
  const scored = examplePoints.map(point => ({ ...point, score: cosine(point.vector, exampleQuery) }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return { scored, returned: scored.filter(point => point.access === 'public').slice(0, k) };
}

/* Section 3: a ten-node layered graph (HNSW-style) and its greedy search for q = (5, 1).
 * Layer 0 links each node to its two nearest neighbours (both directions), plus one
 * long link b–f; the upper layers hold fewer nodes with longer links. */
export const hnswNodes = {
  a: [0.5, 1.2], i: [1.7, 0.4], b: [3, 0.2], c: [3, 1.6], d: [4, 1],
  t: [5.8, 1], f: [7, 0.5], e: [6.9, 1.9], h: [8.4, 0.3], g: [9.6, 1.2],
};
export const hnswQuery = [5, 1];
const d2 = (u, v) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2;
export const hnswDistance = id => d2(hnswNodes[id], hnswQuery);
function nearestLinks(ids, m, extra = []) {
  const links = new Set();
  for (const u of ids) {
    ids.filter(v => v !== u).sort((v, w) => d2(hnswNodes[u], hnswNodes[v]) - d2(hnswNodes[u], hnswNodes[w]) || v.localeCompare(w))
      .slice(0, m).forEach(v => links.add([u, v].sort().join('')));
  }
  extra.forEach(pair => links.add([...pair].sort().join('')));
  return [...links].sort().map(pair => [pair[0], pair[1]]);
}
export const hnswLayers = [
  { level: 2, nodes: ['a', 'g'], links: [['a', 'g']] },
  { level: 1, nodes: ['a', 'c', 'h', 'g'], links: nearestLinks(['a', 'c', 'h', 'g'], 2) },
  { level: 0, nodes: Object.keys(hnswNodes), links: nearestLinks(Object.keys(hnswNodes), 2, [['b', 'f']]) },
];
const neighbours = (layer, id) => layer.links.filter(l => l.includes(id)).map(l => (l[0] === id ? l[1] : l[0])).sort();
/** Standard layer search: candidates in a min-queue, the ef best found so far kept. */
export function searchLayer(layer, entry, ef) {
  const visited = new Set([entry]);
  let candidates = [entry];
  let kept = [entry];
  const expanded = [];
  const worst = () => Math.max(...kept.map(hnswDistance));
  while (candidates.length) {
    candidates.sort((u, v) => hnswDistance(u) - hnswDistance(v));
    const c = candidates.shift();
    if (hnswDistance(c) > worst()) break;
    expanded.push(c);
    for (const v of neighbours(layer, c)) {
      if (visited.has(v)) continue;
      visited.add(v);
      if (kept.length < ef || hnswDistance(v) < worst()) {
        candidates.push(v);
        kept.push(v);
        if (kept.length > ef) kept = kept.sort((u, w) => hnswDistance(u) - hnswDistance(w)).slice(0, ef);
      }
    }
  }
  return { kept: kept.sort((u, v) => hnswDistance(u) - hnswDistance(v)), visited: [...visited].sort(), expanded };
}
export function hnswSearch(ef = 2, entry = 'a') {
  const steps = [];
  let at = entry;
  for (const layer of hnswLayers) {
    const result = searchLayer(layer, at, layer.level === 0 ? ef : 1);
    steps.push({ level: layer.level, from: at, ...result });
    at = result.kept[0];
  }
  const nearest = Object.keys(hnswNodes).sort((u, v) => hnswDistance(u) - hnswDistance(v))[0];
  return { steps, frontier: steps[steps.length - 1].kept, nearest };
}

/* Section 6: reciprocal rank fusion with one-based ranks and c = 60. */
export const fusionLists = { lexical: ['A', 'B', 'C'], vector: ['C', 'B', 'D'] };
export function reciprocalRankFusion(lists = Object.values(fusionLists), c = 60) {
  const scores = new Map();
  for (const ranking of lists) ranking.forEach((id, i) => {
    const entry = scores.get(id) || { id, parts: [], score: 0 };
    entry.parts.push(i + 1);
    entry.score += 1 / (c + i + 1);
    scores.set(id, entry);
  });
  return [...scores.values()].sort((u, v) => v.score - u.score || u.id.localeCompare(v.id));
}
