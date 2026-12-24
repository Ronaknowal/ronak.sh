/* Spans, tags and span scores, as in the lesson's spans.py. Spans are [start, end, type], end excluded. */

export const allowed = (before, tag) => !tag.startsWith('I-') || (before ?? 'O').slice(1) === tag.slice(1);
export const broken = tags => tags.flatMap((tag, t) => (allowed(tags[t - 1], tag) ? [] : [t]));

export function toTags(length, spans) {
  const tags = Array(length).fill('O');
  spans.forEach(([a, b, kind]) => { for (let t = a; t < b; t++) tags[t] = `${t === a ? 'B' : 'I'}-${kind}`; });
  return tags;
}

export function toSpans(tags, repair) {
  const spans = [];
  let start = null, keep = false;
  [...tags, 'O'].forEach((tag, t) => {
    if (tag.startsWith('I-') && allowed(tags[t - 1], tag)) return;
    if (start !== null && keep) spans.push([start, t, tags[start].slice(2)]);
    start = tag === 'O' ? null : t;
    keep = tag.startsWith('B-') || repair === 'begin';
  });
  return spans;
}

/** Best sequence without a broken tag; `rows` holds probabilities. */
export function legalPath(rows, labels) {
  let best = rows[0].map((p, k) => (allowed(undefined, labels[k]) ? p : 0));
  const back = [];
  rows.slice(1).forEach(row => {
    const came = labels.map(tag => labels.reduce((top, before, j) => (allowed(before, tag) && (top < 0 || best[j] > best[top]) ? j : top), -1));
    best = came.map((j, k) => best[j] * row[k]);
    back.push(came);
  });
  let k = best.indexOf(Math.max(...best));
  const product = best[k], path = [k];
  back.reverse().forEach(came => { k = came[k]; path.unshift(k); });
  return { path, product };
}

const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
export const shared = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0]));

/** One-to-one pairs with the highest total value, as [gold index, predicted index]. */
function pair(gold, found, value) {
  const best = Array.from({ length: gold.length + 1 }, () => Array(found.length + 1).fill([0, []]));
  gold.forEach((g, i) => found.forEach((p, j) => {
    const options = [best[i][j + 1], best[i + 1][j]], v = value(g, p);
    if (v > 0) options.push([best[i][j][0] + v, [...best[i][j][1], [i, j]]]);
    best[i + 1][j + 1] = options.reduce((a, b) => (b[0] > a[0] ? b : a));
  }));
  return best[gold.length][found.length][1];
}

export const rules = {
  exact: (g, p) => (same(g, p) ? 1 : 0),
  border: (g, p) => (g[0] === p[0] && g[1] === p[1] ? 1 : 0),
  overlap: (g, p) => (g[2] === p[2] && shared(g, p) ? 100 + shared(g, p) : 0),
  partial: (g, p) => (g[0] === p[0] && g[1] === p[1] ? 1 : shared(g, p) ? 0.5 : 0),
};

export function match(gold, found, rule) {
  const pairs = pair(gold, found, rules[rule]);
  const credit = rule === 'partial' ? pairs.reduce((sum, [i, j]) => sum + rules.partial(gold[i], found[j]), 0) : pairs.length;
  return { pairs, credit, precision: found.length ? credit / found.length : null, recall: gold.length ? credit / gold.length : null };
}
export const harmonic = (credit, gold, found) => (gold + found ? (2 * credit) / (gold + found) : null);

/* ---------------------------------------------------------------- the lesson's examples */

export const words = 'Maya Chen left Cedar Labs in Porto for a job at Northwind Bank .'.split(' ');
export const gold = [[0, 2, 'PER'], [3, 5, 'ORG'], [6, 7, 'LOC'], [11, 13, 'ORG']];
export const second = [[0, 2, 'PER'], [3, 7, 'ORG'], [11, 13, 'ORG']];
export const steel = { words: ['Halden', 'Steel', 'rose'], labels: ['O', 'B-ORG', 'I-ORG', 'B-LOC', 'I-LOC'], rows: [[0.48, 0.42, 0.02, 0.06, 0.02], [0.10, 0.08, 0.70, 0.02, 0.10], [0.95, 0.01, 0.02, 0.01, 0.01]] };
export const softmax = z => { const e = z.map(Math.exp), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); };
export const sigmoid = z => 1 / (1 + Math.exp(-z));
