/* The rules behind the labs of the speaker lesson: the diarization score, the cut of a tree, the threshold counts.
   The same rules as der.py, diarize.py and verify.py in public/learn-code/speaker-voices/. */

const micro = t => Math.round(t * 1e6) / 1e6;
const names = rows => [...new Set(rows.map(row => String(row[2])))].sort();

/** Best one-to-one matching of up to about ten true names with any number of output names. */
function match(shared, trueCount, outCount) {
  let best = new Map([[0, { sum: 0, pairs: [] }]]);
  for (let j = 0; j < outCount; j += 1) {
    const next = new Map(best);
    for (const [used, kept] of best) for (let i = 0; i < trueCount; i += 1) {
      if (used & (1 << i) || !(shared[i][j] > 0)) continue;
      const key = used | (1 << i), sum = kept.sum + shared[i][j];
      if (!next.has(key) || next.get(key).sum < sum) next.set(key, { sum, pairs: [...kept.pairs, [i, j]] });
    }
    best = next;
  }
  return [...best.values()].reduce((a, b) => (b.sum > a.sum ? b : a)).pairs;
}

/** truth and output: rows [start, end, name] in seconds. Null when no true speech is left. */
export function score(truth, output, tolerance = 0, countOverlap = true) {
  const borders = truth.flatMap(([a, b]) => [a, b]);
  const edges = [...new Set([...borders, ...output.flatMap(([a, b]) => [a, b]), ...(tolerance ? borders.flatMap(t => [t - tolerance, t + tolerance]) : [])].map(micro))].sort((a, b) => a - b);
  const T = names(truth), O = names(output), shared = T.map(() => O.map(() => 0)), own = T.map(() => 0), out = O.map(() => 0), spans = [];
  for (let e = 0; e + 1 < edges.length; e += 1) {
    const from = edges[e], to = edges[e + 1], mid = (from + to) / 2, on = (rows, name) => rows.some(([a, b, n]) => String(n) === name && mid > a && mid < b);
    const t = T.map(name => on(truth, name)), o = O.map(name => on(output, name)), nt = t.filter(Boolean).length;
    const kept = !(tolerance && borders.some(x => mid > x - tolerance && mid < x + tolerance)) && (countOverlap || nt < 2);
    spans.push({ from, to, t, o, kept });
    if (!kept) continue;
    t.forEach((yes, i) => { if (yes) { own[i] += to - from; o.forEach((also, j) => { if (also) shared[i][j] += to - from; }); } });
    o.forEach((yes, j) => { if (yes) out[j] += to - from; });
  }
  const speech = own.reduce((a, b) => a + b, 0);
  if (speech < 1e-6) return null;
  const pairs = match(shared, T.length, O.length), total = { missed: 0, false: 0, confused: 0 };
  for (const span of spans) {
    const nt = span.t.filter(Boolean).length, no = span.o.filter(Boolean).length, right = pairs.filter(([i, j]) => span.t[i] && span.o[j]).length, d = span.to - span.from;
    span.missed = Math.max(nt - no, 0); span.false = Math.max(no - nt, 0); span.confused = Math.min(nt, no) - right;
    if (span.kept) { total.missed += span.missed * d; total.false += span.false * d; total.confused += span.confused * d; }
  }
  const each = T.map((_, i) => { const p = pairs.find(([k]) => k === i); return own[i] > 0 ? (p ? 1 - shared[i][p[1]] / (own[i] + out[p[1]] - shared[i][p[1]]) : 1) : null; }).filter(v => v !== null);
  return { ...total, speech, der: (total.missed + total.false + total.confused) / speech, jer: each.reduce((a, b) => a + b, 0) / each.length, spans, pairs: pairs.map(([i, j]) => [T[i], O[j]]) };
}

/** joins: [height, members, members] from the lowest up. Keeps the joins that are not above the cut. */
export function cutTree(joins, size, cut) {
  const label = Array.from({ length: size }, (_, i) => i);
  for (const [height, a, b] of joins) { if (height > cut) break; const to = label[a[0]]; b.forEach(i => { label[i] = to; }); }
  const order = [...new Set(label)].sort((a, b) => a - b);
  return label.map(l => order.indexOf(l));
}

/** Pieces [start, end, span] and spans [start, end] in frames of 10 ms. Every frame takes the nearest piece of its span. */
export function writeOut(spans, pieces, label) {
  const rows = [];
  spans.forEach(([a, b], k) => {
    const mine = pieces.map((p, i) => ({ mid: (p[0] + p[1]) / 2, home: p[2], label: label[i] })).filter(p => p.home === k);
    if (!mine.length) return;
    let from = a, last = null;
    for (let f = a; f < b; f += 1) {
      const near = mine.reduce((best, p) => (Math.abs(f + 0.5 - p.mid) < Math.abs(f + 0.5 - best.mid) ? p : best)).label;
      if (last !== null && near !== last) { rows.push([from / 100, f / 100, last]); from = f; }
      last = near;
    }
    rows.push([from / 100, b / 100, last]);
  });
  return rows;
}

export const TEN = { truth: [[0, 4, 'A'], [3.5, 7, 'B'], [8, 10, 'A']], output: end => [[0, 3.5, 1], ...(end > 3.5 ? [[3.5, end, 2]] : []), ...(end < 7 ? [[end, 7, 1]] : []), [8, 10.5, 1]] };

/** own[v]: scores of voice v against its own card; other[v]: scores of others who claim to be v. */
export function countAt(scores, threshold) {
  const refused = scores.own.map(row => row.filter(s => s < threshold).length), letIn = scores.other.map(row => row.filter(s => s >= threshold).length);
  const sum = rows => rows.reduce((a, b) => a + b, 0), size = rows => sum(rows.map(r => r.length));
  return { refused, letIn, reject: sum(refused) / size(scores.own), accept: sum(letIn) / size(scores.other), ownTotal: size(scores.own), otherTotal: size(scores.other) };
}
