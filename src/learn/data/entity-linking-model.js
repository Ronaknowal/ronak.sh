/* Models behind the drawings and labs of the entity linking lesson. */

/** The eight mentions of the running text that can be grouped, in reading order. */
export const mentions = ['Orla Tasker', 'She', 'Tasker', 'The captain', 'Tasker & Daughters', 'The yard', 'it', 'Ned Tasker'];
export const keyClusters = [[1, 2, 3, 4], [5, 6, 7], [8]];
export const owner = i => keyClusters.findIndex(c => c.includes(i));

const both = (a, b) => a.filter(x => b.includes(x)).length;
const sum = values => values.reduce((a, b) => a + b, 0);

/** Links a cluster needs, minus the links missing on the other side. */
const linksKept = (sides, others) => [
  sum(sides.map(c => c.length - others.filter(o => both(c, o)).length - c.filter(m => !others.some(o => o.includes(m))).length)),
  sum(sides.map(c => c.length - 1)),
];
const fromMentions = (sides, others) => [sum(sides.map(c => sum(others.map(o => both(c, o) ** 2 / c.length)))), sum(sides.map(c => c.length))];

/** Best total when every row and every column is used at most once. Works through the rows; `used` is a bit set. */
function bestPairs(table) {
  const memo = new Map();
  const go = (i, used) => {
    if (i === table.length) return { total: 0, pairs: [] };
    const known = memo.get(`${i}:${used}`);
    if (known) return known;
    let best = go(i + 1, used);
    table[i].forEach((v, j) => {
      if (v > 0 && !(used & (1 << j))) { const rest = go(i + 1, used | (1 << j)); if (v + rest.total > best.total + 1e-12) best = { total: v + rest.total, pairs: [[i, j], ...rest.pairs] }; }
    });
    memo.set(`${i}:${used}`, best);
    return best;
  };
  return go(0, 0);
}

/** Recall, precision, F1. null: nothing to divide by. F1 is 0 if only one side has something. */
export function rates(topR, belowR, topP, belowP) {
  const recall = belowR ? topR / belowR : null, precision = belowP ? topP / belowP : null;
  if (recall === null && precision === null) return { recall, precision, f1: null };
  return { recall, precision, f1: recall && precision ? 2 * precision * recall / (precision + recall) : 0 };
}

export function clusterScores(key, response) {
  const paired = alike => {
    const best = bestPairs(key.map(k => response.map(r => alike(k, r))));
    return { ...rates(best.total, sum(key.map(k => alike(k, k))), best.total, sum(response.map(r => alike(r, r)))), pairs: best.pairs, total: best.total };
  };
  return {
    MUC: rates(...linksKept(key, response), ...linksKept(response, key)),
    'B-cubed': rates(...fromMentions(key, response), ...fromMentions(response, key)),
    'CEAF-m': paired(both),
    'CEAF-e': paired((k, r) => 2 * both(k, r) / (k.length + r.length)),
  };
}

/** Moves one mention to the cluster that holds `target`, or to a cluster of its own. */
export function moveMention(clusters, mention, target) {
  if (target === mention) return clusters;
  const rest = clusters.map(c => c.filter(m => m !== mention)).filter(c => c.length);
  const next = target === null ? [...rest, [mention]] : rest.map(c => (c.includes(target) ? [...c, mention].sort((a, b) => a - b) : c));
  return next.sort((a, b) => a[0] - b[0]);
}
