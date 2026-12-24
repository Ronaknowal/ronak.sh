/* Exact arithmetic behind the drawings and labs of the early fusion lesson. */

/** right[place][claim]: 1 for yes, -1 for no. Places: outdoors, workshop. Claims: alive, made. */
export const RULES = { fit: [[1, -1], [-1, 1]], both: [[-1, -1], [-1, 1]] };

/** The four sums, and whether each one gives the right answer. A sum of 0 is no answer. */
export function fourCases(rule, places, claims) {
  return places.map((p, i) => claims.map((c, j) => ({ sum: p + c, right: (p + c) * RULES[rule][i][j] > 0, wanted: RULES[rule][i][j] > 0 })));
}

const unit = row => { const size = Math.sqrt(row.reduce((s, x) => s + x * x, 0) / row.length); return row.map(x => x / size); };

/** Query (1, 1), note key (1, 0), drawing key (1, 1). Both maps grow; the drawing key may be longer still. */
export function read(growth, drawing, normalise) {
  let q = [growth, growth], keys = [[growth, 0], [growth * drawing, growth * drawing]];
  if (normalise) { q = unit(q); keys = keys.map(unit); }
  const scores = keys.map(k => (q[0] * k[0] + q[1] * k[1]) / Math.SQRT2), top = Math.max(...scores);
  const raw = scores.map(s => Math.exp(s - top)), total = raw[0] + raw[1], shares = raw.map(r => r / total);
  return { q, keys, scores, shares, slope: shares[0] * shares[1] };
}
