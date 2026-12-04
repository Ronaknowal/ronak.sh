// Exact computations behind the cross-validation drawings and investigations.
// Each function mirrors the corresponding lesson programme so a changed input
// recomputes the same mechanism rather than looking up a stored answer.

/* ---------- small exact fractions ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export class Fr {
  constructor(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof Fr ? x : new Fr(x, 1); }
  add(o) { o = Fr.of(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Fr.of(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Fr.of(o); return new Fr(this.n * o.n, this.d * o.d); }
  div(o) { o = Fr.of(o); return new Fr(this.n * o.d, this.d * o.n); }
  cmp(o) { o = Fr.of(o); return this.n * o.d - o.n * this.d; }
  get value() { return this.n / this.d; }
  toString() { return this.d === 1 ? String(this.n).replace('-', '−') : `${this.n}/${this.d}`.replace('-', '−'); }
}
/** A decimal string such as "0.85" as an exact fraction (for score cells). */
export function decimalFraction(text) {
  const s = String(text).trim();
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const [whole, part = ''] = s.replace('-', '').split('.');
  const d = 10 ** part.length;
  const n = Number(whole) * d + Number(part || 0);
  return new Fr(s.startsWith('-') ? -n : n, d);
}

/* ---------- number formatting ---------- */
export const fmt = (x, digits = 4) => {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (!Number.isFinite(x)) return x > 0 ? '∞' : '−∞';
  return Number(x.toFixed(digits)).toString().replace('-', '−');
};

/* ---------- §2: seven rows, three folds, 1-nearest neighbour ---------- */
export const SEVEN_FOLDS = [[0, 1, 2], [3, 4], [5, 6]];
export const SEVEN_ROWS = Array.from({ length: 7 }, (_, i) => ({ id: i, x: i, y: i < 3 ? 0 : 1 }));

/** Nearest training source for a query: smallest |dx|, then smaller source ID. */
export function nearest(query, train) {
  let best = null;
  for (const t of train) {
    const d = Math.abs(t.x - query.x);
    if (!best || d < best.d - 1e-12 || (Math.abs(d - best.d) <= 1e-12 && t.id < best.row.id)) best = { row: t, d };
  }
  return best;
}
export function foldTrace(rows, folds = SEVEN_FOLDS) {
  const out = folds.map((held, f) => {
    const train = rows.filter(r => !held.includes(r.id));
    const queries = held.map(id => {
      const q = rows[id], nb = nearest(q, train);
      return { id, x: q.x, y: q.y, source: nb.row.id, distance: nb.d, prediction: nb.row.y, correct: nb.row.y === q.y };
    });
    return { fold: f + 1, held, train: train.map(r => r.id), queries, correct: queries.filter(q => q.correct).length, size: held.length };
  });
  const foldMean = out.reduce((s, f) => s.add(new Fr(f.correct, f.size)), new Fr(0)).div(out.length);
  const pooled = new Fr(out.reduce((s, f) => s + f.correct, 0), rows.length);
  return { folds: out, foldMean, pooled };
}

/** np.array_split sizes and a deterministic seeded order (Mulberry32, not NumPy's stream). */
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function seededOrder(n, seed) {
  const r = mulberry(seed * 7919 + 17), order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}
export function arraySplit(order, k) {
  const n = order.length, base = Math.floor(n / k), extra = n % k, out = [];
  let start = 0;
  for (let i = 0; i < k; i++) { const size = base + (i < extra ? 1 : 0); out.push(order.slice(start, start + size)); start += size; }
  return out;
}

/* ---------- §2: training-only fill and standardization ---------- */
export function fitPrepare(train) {
  const observed = train.filter(v => v !== null).slice().sort((a, b) => a - b);
  if (!observed.length) return null;
  const m = observed.length;
  const median = m % 2 ? observed[(m - 1) / 2] : (observed[m / 2 - 1] + observed[m / 2]) / 2;
  const filled = train.map(v => v === null ? median : v);
  const mean = filled.reduce((s, v) => s + v, 0) / filled.length;
  const variance = filled.reduce((s, v) => s + (v - mean) ** 2, 0) / filled.length;
  const scale = variance > 0 ? Math.sqrt(variance) : 1;
  return { median, filled, mean, variance, scale };
}
export const transform = (state, values) => values.map(v => ((v === null ? state.median : v) - state.mean) / state.scale);

/* ---------- §3: group and time masks ---------- */
export const RECORDS = [
  { id: 0, subject: 'A', event: 0 }, { id: 1, subject: 'B', event: 1 }, { id: 2, subject: 'A', event: 2 },
  { id: 3, subject: 'A', event: 5 }, { id: 4, subject: 'B', event: 8 }, { id: 5, subject: 'C', event: 9 }];
/** Every reason a record cannot train, for an assessed record at the decision time. */
export function timeMask({ decision, delay, heldId = null, heldSubject = null }) {
  return RECORDS.map(r => {
    const reasons = [];
    if (heldId !== null && r.id === heldId) reasons.push('held');
    if (!(r.event < decision)) reasons.push('event not earlier');
    if (!(r.event + delay <= decision)) reasons.push('label not arrived');
    if (heldSubject !== null && r.subject === heldSubject) reasons.push('held subject');
    return { ...r, arrival: r.event + delay, reasons, trains: reasons.length === 0 };
  });
}

/** Parse "4, 5" into distinct integer positions within [0, n). */
export function parseIndexList(text, n) {
  const s = String(text).trim();
  if (!s) return { values: [] };
  const parts = s.split(/[\s,]+/).filter(Boolean);
  const values = [];
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return { error: `“${p}” is not a whole-number position` };
    const v = Number(p);
    if (v >= n) return { error: `position ${v} is outside 0–${n - 1}` };
    if (values.includes(v)) return { error: `position ${v} appears twice` };
    values.push(v);
  }
  return { values };
}

/* ---------- §4: finite selection over fair bits ---------- */
export function bitsOf(i, n = 4) { return Array.from({ length: n }, (_, k) => (i >> (n - 1 - k)) & 1); }
export function selectionOptimism(candidates, labels) {
  const n = labels.length;
  const score = (c, lab) => c.reduce((s, b, k) => s + (b === lab[k] ? 1 : 0), 0);
  const current = candidates.map(c => score(c, labels));
  let winner = 0;
  current.forEach((s, j) => { if (s > current[winner]) winner = j; });
  let total = 0;
  const rows = [];
  for (let i = 0; i < 2 ** n; i++) {
    const lab = bitsOf(i, n), counts = candidates.map(c => score(c, lab));
    let w = 0; counts.forEach((s, j) => { if (s > counts[w]) w = j; });
    total += counts[w];
    rows.push({ labels: lab, counts, winner: w, best: counts[w] });
  }
  return { current, winner, best: current[winner], mean: new Fr(total, 2 ** n * n), rows };
}

/* ---------- §4: sixteen-row nested operation ---------- */
export const NESTED_X = Array.from({ length: 16 }, (_, i) => i);
export const nestedTargets = () => NESTED_X.map(x => (x < 8 ? 0 : 1));
/** k-nearest vote with source-ID ties; class ties go to class 0. */
export function knnVote(query, train, k) {
  const sorted = train.map(t => ({ ...t, d: Math.abs(t.x - query) })).sort((a, b) => a.d - b.d || a.id - b.id).slice(0, k);
  const ones = sorted.filter(t => t.y === 1).length;
  return { neighbours: sorted.map(t => t.id), prediction: ones > k - ones ? 1 : 0, ones };
}
export function nestedOperation(targets) {
  const rows = NESTED_X.map(x => ({ id: x, x, y: targets[x] }));
  const outerTrain = rows.filter(r => r.id % 2 === 1), assessed = rows.filter(r => r.id % 2 === 0);
  const innerHeld = [[0, 2, 4, 6], [1, 3, 5, 7]].map(pos => pos.map(p => outerTrain[p].id));
  const candidates = [1, 3].map(k => {
    const folds = innerHeld.map(held => {
      const train = outerTrain.filter(r => !held.includes(r.id));
      const mean = train.reduce((s, r) => s + r.x, 0) / train.length;
      const variance = train.reduce((s, r) => s + (r.x - mean) ** 2, 0) / train.length;
      const queries = held.map(id => { const v = knnVote(id, train, k); return { id, ...v, correct: v.prediction === targets[id] }; });
      return { held, train: train.map(r => r.id), mean, variance, queries, correct: queries.filter(q => q.correct).length };
    });
    const correct = folds.reduce((s, f) => s + f.correct, 0);
    return { k, folds, correct, score: correct / 8 };
  });
  const chosen = candidates[1].correct > candidates[0].correct ? candidates[1] : candidates[0];
  const mean = outerTrain.reduce((s, r) => s + r.x, 0) / 8, variance = outerTrain.reduce((s, r) => s + (r.x - mean) ** 2, 0) / 8;
  const predictions = assessed.map(r => { const v = knnVote(r.id, outerTrain, chosen.k); return { id: r.id, ...v, correct: v.prediction === targets[r.id] }; });
  return { innerHeld, candidates, chosenK: chosen.k, refit: { mean, variance }, predictions, correct: predictions.filter(p => p.correct).length };
}

/* ---------- §5: finite cards and log-uniform mass ---------- */
export const choose = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
export function hitProbabilities(acceptable, draws, cards = 6) {
  const a = acceptable.length;
  const without = a === 0 || draws === 0 ? new Fr(0) : new Fr(1).sub(new Fr(choose(cards - a, draws), choose(cards, draws)));
  const withRep = a === 0 || draws === 0 ? new Fr(0) : new Fr(1).sub(new Fr((cards - a) ** draws, cards ** draws));
  return { without, withRep };
}
export function sampleCards(seed, draws, cards = 6) {
  const r = mulberry(seed * 104729 + 3), withRep = [], deck = Array.from({ length: cards }, (_, i) => i), without = [];
  for (let t = 0; t < draws; t++) withRep.push(Math.floor(r() * cards));
  for (let t = 0; t < draws; t++) without.push(deck.splice(Math.floor(r() * deck.length), 1)[0]);
  return { withRep, without };
}
export function decadeMasses(a, b) {
  if (!(a > 0 && b > a)) return null;
  const out = [], total = Math.log(b / a);
  for (let k = Math.floor(Math.log10(a) + 1e-9); 10 ** k < b - 1e-12; k++) {
    const lo = Math.max(a, 10 ** k), hi = Math.min(b, 10 ** (k + 1));
    if (hi > lo) out.push({ lo, hi, mass: Math.log(hi / lo) / total, linear: (hi - lo) / (b - a) });
  }
  return out;
}

/* ---------- §6: the cost-capped decision table ---------- */
export const TABLE_COSTS = { A: [9, 11, 10], B: [2, 3, 4], C: [1, 1, 1] };
export function selectTable(scores, cap) {
  const rows = ['A', 'B', 'C'].map((name, index) => {
    const cells = scores[name];
    const cost = new Fr(TABLE_COSTS[name].reduce((s, v) => s + v, 0), 3);
    if (cells.some(c => c === null)) return { name, index, cost, mean: null, eligible: false, reason: 'a required fold failed' };
    const mean = cells.reduce((s, c) => s.add(c), new Fr(0)).div(3);
    if (cost.cmp(cap) > 0) return { name, index, cost, mean, eligible: false, reason: `mean cost ${cost} is above the cap` };
    return { name, index, cost, mean, eligible: true, reason: 'complete and within the cap' };
  });
  const eligible = rows.filter(r => r.eligible);
  let choice = null;
  for (const r of eligible) if (!choice || r.mean.cmp(choice.mean) > 0) choice = r;
  return { rows, choice };
}

/* ---------- §7: the whole bootstrap statistic ---------- */
export const BOOT_X = [0, 1, 2, 3], BOOT_Y = [0, 0, 1, 1], BOOT_QUERY = 1.5;
function knnOccurrences(train, query, k, mean, scale) {
  // distances in standardized units; ties go to source ID, then copy ordinal
  const sorted = train.map(t => ({ ...t, d: Math.abs((t.x - query) / scale) })).sort((a, b) => a.d - b.d || a.source - b.source || a.copy - b.copy).slice(0, k);
  const ones = sorted.filter(t => t.y === 1).length;
  return { neighbours: sorted, ones, prediction: ones > k - ones ? 1 : 0 };
}
function moments(occ) {
  const mean = occ.reduce((s, o) => s + o.x, 0) / occ.length;
  const variance = occ.reduce((s, o) => s + (o.x - mean) ** 2, 0) / occ.length;
  return { mean, variance, scale: variance > 0 ? Math.sqrt(variance) : 1 };
}
export function wholeStatistic(draw, targets = BOOT_Y) {
  const counts = [0, 0, 0, 0];
  draw.forEach(s => { counts[s] += 1; });
  const seen = [0, 0, 0, 0];
  const occ = draw.map(s => ({ source: s, copy: seen[s]++, x: BOOT_X[s], y: targets[s] }));
  const distinct = [...new Set(draw)].sort((a, b) => a - b);
  const outOfBag = [0, 1, 2, 3].filter(s => !counts[s]);
  if (distinct.length < 2) return { draw, counts, occ, distinct, outOfBag, defined: false };
  const groups = [distinct.filter((_, i) => i % 2 === 0), distinct.filter((_, i) => i % 2 === 1)];
  const candidates = [1, 2].map(k => {
    const folds = groups.map(held => {
      const train = occ.filter(o => !held.includes(o.source)), test = occ.filter(o => held.includes(o.source));
      const m = moments(train);
      const queries = test.map(o => { const v = knnOccurrences(train, o.x, k, m.mean, m.scale); return { ...o, ...v, correct: v.prediction === o.y }; });
      return { held, trainCount: train.length, ...m, queries, correct: queries.filter(q => q.correct).length };
    });
    const eligible = folds.every(f => k <= f.trainCount);
    const correct = folds.reduce((s, f) => s + f.correct, 0);
    return { k, folds, eligible, correct, score: eligible ? new Fr(correct, draw.length) : null };
  });
  let chosen = null;
  for (const c of candidates) if (c.eligible && (!chosen || c.score.cmp(chosen.score) > 0)) chosen = c;
  const refit = moments(occ);
  const query = knnOccurrences(occ, BOOT_QUERY, chosen.k, refit.mean, refit.scale);
  return { draw, counts, occ, distinct, outOfBag, defined: true, groups, candidates, chosenK: chosen.k, refit, query, T: new Fr(query.ones, chosen.k), standardizedQuery: (BOOT_QUERY - refit.mean) / refit.scale };
}
export function bootstrapLaw(targets = BOOT_Y) {
  const tally = new Map(); let undefinedCount = 0;
  for (let i = 0; i < 256; i++) {
    const draw = [0, 1, 2, 3].map(k => (i >> (2 * (3 - k))) & 3), r = wholeStatistic(draw, targets);
    if (!r.defined) { undefinedCount++; continue; }
    const key = r.T.toString(); tally.set(key, (tally.get(key) || 0) + 1);
  }
  return { tally, undefinedCount };
}

/* ---------- §8: expected improvement and the history proposal ---------- */
export function expectedImprovement(points, incumbent) {
  return points.reduce((s, [loss, mass]) => s + mass * Math.max(incumbent - loss, 0), 0);
}
export const SUPPORT = ['A', 'B', 'C'], EVALUATOR = { A: 0.1, B: 0.2, C: 0.4 };
export const STARTUP = ['A', 'B', 'C', 'C'];
export function proposal(history, gamma, alpha = 1) {
  const n = history.length;
  if (n < 4) {
    const third = new Fr(1, 3);
    return { startup: true, propose: STARTUP[n], l: [third, third, third], g: [third, third, third], p: [third, third, third], a: [new Fr(1), new Fr(1), new Fr(1)] };
  }
  const losses = history.map(h => h.loss);
  if (losses.every(v => v === losses[0])) {
    const third = new Fr(1, 3);
    return { equal: true, propose: 'A', better: [], other: history.map(h => h.id), l: [third, third, third], g: [third, third, third], p: [third, third, third], a: [new Fr(1), new Fr(1), new Fr(1)] };
  }
  const sorted = history.slice().sort((a, b) => a.loss - b.loss || a.id - b.id);
  const m = Math.max(1, Math.min(n - 1, Math.floor(gamma * n + 1e-9)));
  const better = sorted.slice(0, m), other = sorted.slice(m), pi = new Fr(m, n);
  const count = rows => SUPPORT.map(s => rows.filter(r => r.setting === s).length);
  const cl = count(better), cg = count(other);
  const l = cl.map(c => new Fr(c + alpha, m + 3 * alpha)), g = cg.map(c => new Fr(c + alpha, n - m + 3 * alpha));
  const p = l.map((lj, j) => pi.mul(lj).add(new Fr(1).sub(pi).mul(g[j])));
  const a = l.map((lj, j) => lj.div(p[j]));
  let best = 0; a.forEach((v, j) => { if (v.cmp(a[best]) > 0) best = j; });
  return { better: better.map(r => r.id), other: other.map(r => r.id), m, pi, l, g, p, a, propose: SUPPORT[best] };
}

/* ---------- §8: halving and Hyperband ---------- */
export const HALVING_LOSSES = {
  A: [0.30, 0.25, 0.24], B: [0.40, 0.20, 0.10], C: [0.35, 0.22, 0.18], D: [0.45, 0.30, 0.25], E: [0.50, 0.40, 0.30],
  F: [0.55, 0.45, 0.35], G: [0.60, 0.50, 0.40], H: [0.65, 0.55, 0.45], I: [0.70, 0.60, 0.50]
};
export const HALVING_RESOURCES = [10, 30, 90];
export function tournament(losses, resources = HALVING_RESOURCES, factor = 3) {
  let alive = Object.keys(losses);
  const rounds = []; let previous = 0, fresh = 0, resumed = 0;
  resources.forEach((r, i) => {
    const paid = alive.map(name => ({ name, loss: losses[name][i] }));
    fresh += alive.length * r; resumed += alive.length * (r - previous); previous = r;
    const keepCount = i === resources.length - 1 ? 1 : Math.ceil(alive.length / factor);
    const order = paid.slice().sort((a, b) => a.loss - b.loss || Object.keys(losses).indexOf(a.name) - Object.keys(losses).indexOf(b.name));
    const keep = order.slice(0, keepCount).map(p => p.name);
    rounds.push({ resource: r, paid, keep });
    alive = keep;
  });
  return { rounds, fresh, resumed, all: Object.keys(losses).length * resources[resources.length - 1] };
}
/** One halving run: keep ceil(n/η) each round, as the tournament does, until one candidate remains. */
export function halvingSchedule(n0, eta, r0) {
  const rounds = []; let n = n0, r = r0, previous = 0, fresh = 0, resumed = 0;
  while (n >= 1) {
    rounds.push({ count: n, resource: r });
    fresh += n * r; resumed += n * (r - previous); previous = r;
    if (n === 1) break;
    n = Math.ceil(n / eta); r *= eta;
  }
  return { rounds, fresh, resumed };
}
export function hyperband(R, eta) {
  let sMax = 0; while (eta ** (sMax + 1) <= R + 1e-9) sMax++;
  const B = (sMax + 1) * R, brackets = [];
  for (let s = sMax; s >= 0; s--) {
    const n = Math.ceil((B / R) * eta ** s / (s + 1) - 1e-9), r = R * eta ** -s, rounds = [];
    let fresh = 0, resumed = 0, previous = 0;
    for (let i = 0; i <= s; i++) {
      const ni = Math.floor(n * eta ** -i + 1e-9), ri = r * eta ** i;
      rounds.push({ count: ni, resource: ri }); fresh += ni * ri; resumed += ni * (ri - previous); previous = ri;
    }
    brackets.push({ s, rounds, fresh, resumed });
  }
  return { sMax, B, brackets };
}
