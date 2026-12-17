/* Models behind the temporal-graph lesson's drawings and labs.
 * The twelve-event example and its numbers are the same as in memory_trace.py. */

export const EDITORS = ['Ana', 'Ben', 'Cai'];
export const PAGES = ['Comet', 'Delta', 'Glacier', 'Volcano'];
/** [editor, page, hour], in time order. Event k of the lesson is EVENTS[k - 1]. */
export const EVENTS = [
  ['Ana', 'Comet', 1], ['Ben', 'Delta', 2], ['Ana', 'Delta', 4], ['Cai', 'Comet', 5],
  ['Ben', 'Delta', 7], ['Ana', 'Comet', 8], ['Cai', 'Glacier', 10], ['Ben', 'Volcano', 11],
  ['Ana', 'Glacier', 13], ['Cai', 'Glacier', 14], ['Ben', 'Delta', 16], ['Ana', 'Comet', 17],
];
export const NODES = [...EDITORS, ...PAGES];

/* ------------------------------------------------------------ splits (section 2) */

/** Which split each event belongs to. Chronological: the first 8 events train, the next 2
 *  validate, the last 2 test. Shuffled: one fixed shuffle. */
export const SPLITS = {
  chronological: ['train', 'train', 'train', 'train', 'train', 'train', 'train', 'train', 'val', 'val', 'test', 'test'],
  shuffled: ['train', 'train', 'val', 'train', 'test', 'train', 'test', 'train', 'train', 'train', 'val', 'train'],
};
/** The events a score for test event `k` (0-based) reads. Chronological: everything that
 *  happened before it. Shuffled: the training events, wherever they lie in time. */
export function readSet(split, k) {
  return split === 'chronological'
    ? EVENTS.map((_, i) => i).filter(i => EVENTS[i][2] < EVENTS[k][2])
    : SPLITS.shuffled.map((s, i) => (s === 'train' ? i : -1)).filter(i => i >= 0);
}
/** EdgeBank for event k: the events in the read set with the same editor and page. */
export function edgeBankEvidence(split, k) {
  const [ed, pg] = EVENTS[k];
  return readSet(split, k).filter(i => EVENTS[i][0] === ed && EVENTS[i][1] === pg);
}

/* ------------------------------------------------------------ memory (section 3) */

export const OMEGA = 0.2;
const W = { r: [[0.5, 0.5, 0], 0.5, 0], z: [[0, 0, -1], 0, 0.5], n: [[0.4, 0.8, 0.6], 0.6, 0] };
const sigmoid = x => 1 / (1 + Math.exp(-x));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/** One step of a one-number GRU (PyTorch GRUCell equations). x = [own, partner, cos(0.2 gap)]. */
export function gru(x, h) {
  const r = sigmoid(dot(W.r[0], x) + W.r[1] * h + W.r[2]);
  const z = sigmoid(dot(W.z[0], x) + W.z[1] * h + W.z[2]);
  const n = Math.tanh(dot(W.n[0], x) + r * (W.n[1] * h) + W.n[2]);
  return { h: (1 - z) * n + z * h, r, z, n };
}

/**
 * Process the events in batches of `size`. Every event of a batch is predicted from the
 * memory left by earlier batches; afterwards each node is updated once, with its last
 * message of the batch. size = 1 is the exact event-by-event order.
 * Returns, per event: `seen` (memory and knowledge of both nodes at prediction time),
 * `hidden` (earlier events of the same batch that share a node), and the state after it.
 * `knows` is the set of events whose information has reached a node's memory.
 */
export function runMemory(size = 1) {
  const memory = {}, last = {}, knows = {};
  NODES.forEach(n => { memory[n] = 0; last[n] = 0; knows[n] = new Set(); });
  const steps = [];
  let dropped = 0;
  for (let start = 0; start < EVENTS.length; start += size) {
    const batch = EVENTS.slice(start, start + size).map((e, j) => [...e, start + j]);
    for (const [a, b, , i] of batch) {
      const hidden = batch.filter(([c, d, , j]) => j < i && (c === a || c === b || d === a || d === b)).map(e => e[3]);
      steps[i] = { seen: { [a]: memory[a], [b]: memory[b] }, seenKnows: { [a]: new Set(knows[a]), [b]: new Set(knows[b]) }, hidden };
    }
    const latest = {};
    for (const [a, b, t, i] of batch) for (const [node, other] of [[a, b], [b, a]]) {
      if (latest[node]) dropped += 1;
      const gap = t - last[node];
      latest[node] = { x: [memory[node], memory[other], Math.cos(OMEGA * gap)], t, gap, other, i };
    }
    const before = {};
    NODES.forEach(n => { before[n] = new Set(knows[n]); });
    for (const [node, u] of Object.entries(latest)) {
      const step = gru(u.x, memory[node]);
      u.gate = step;
      memory[node] = step.h;
      last[node] = u.t;
      knows[node] = new Set([...before[node], ...before[u.other], u.i]);
    }
    const snapshot = { memory: { ...memory }, last: { ...last }, knows: Object.fromEntries(NODES.map(n => [n, new Set(knows[n])])), updates: latest };
    for (const [, , , i] of batch) steps[i].after = snapshot;
  }
  return { steps, dropped, hiddenTotal: steps.reduce((s, st) => s + st.hidden.length, 0) };
}

/** Memory, last update and knowledge of every node after the first k events (k = 0..12), event by event. */
export function stateAfter(k, run = runMemory(1)) {
  if (k === 0) return { memory: Object.fromEntries(NODES.map(n => [n, 0])), last: Object.fromEntries(NODES.map(n => [n, 0])), knows: Object.fromEntries(NODES.map(n => [n, new Set()])) };
  return run.steps[k - 1].after;
}

/* ------------------------------------------------------------ time encoding and attention (sections 4 and 5) */

export const FREQ = [0.1, 0.3];
export const FREQ_WEIGHT = [1.5, 0.5];
/** The time part of an attention score: 1.5 cos(0.1 gap) + 0.5 cos(0.3 gap). */
export const timeScore = gap => FREQ_WEIGHT[0] * Math.cos(FREQ[0] * gap) + FREQ_WEIGHT[1] * Math.cos(FREQ[1] * gap);

/** A node's memory just before time t, event by event. */
export function memoryBefore(node, t, run = runMemory(1)) {
  let value = 0;
  EVENTS.forEach((e, i) => { if (e[2] < t) value = run.steps[i].after.memory[node]; });
  return value;
}

/**
 * One temporal attention read for `editor` at time t over its k most recent earlier events.
 * score = (editor memory)(page memory) + 1.5 cos(0.1 gap) + 0.5 cos(0.3 gap); weights = softmax.
 */
export function attend(editor, t, k, run = runMemory(1)) {
  const all = EVENTS.map((e, i) => ({ page: e[1], time: e[2], i })).filter((_, i) => EVENTS[i][0] === editor);
  const past = all.filter(e => e.time < t), used = past.slice(-k);
  const sq = memoryBefore(editor, t, run);
  const rows = used.map(e => {
    const memory = memoryBefore(e.page, t, run), gap = t - e.time;
    return { ...e, memory, gap, score: sq * memory + timeScore(gap) };
  });
  const top = Math.max(...rows.map(r => r.score));
  const mass = rows.map(r => Math.exp(r.score - top)), total = mass.reduce((a, b) => a + b, 0);
  rows.forEach((r, j) => { r.weight = mass[j] / total; });
  return { all, past, rows, query: sq, read: rows.reduce((s, r) => s + r.weight * r.memory, 0) };
}

/* ------------------------------------------------------------ ranking (section 7) */

/** 1 + number of negatives scored higher + half the number tied. */
export function rankAgainst(trueScore, negativeScores) {
  return 1 + negativeScores.filter(s => s > trueScore).length + 0.5 * negativeScores.filter(s => s === trueScore).length;
}
/** The negatives of a saved test event for one protocol. */
export function negativesOf(event, kind, pages = 20) {
  if (kind === 'all') return Array.from({ length: pages }, (_, p) => p).filter(p => p !== event.page);
  return event[kind];
}
export function eventRank(event, model, kind) {
  const s = event[model];
  return rankAgainst(s[event.page], negativesOf(event, kind).map(p => s[p]));
}
export function meanReciprocalRank(events, model, kind) {
  return events.reduce((sum, e) => sum + 1 / eventRank(e, model, kind), 0) / events.length;
}
