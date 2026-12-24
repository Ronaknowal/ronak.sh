/* Small exact models used by the machine translation lesson: Model 1 on three toy pairs, BLEU and chrF.
 * They mirror align.py and metrics.py. */

export const toyPairs = [
  { x: ['la', 'casa'], y: ['the', 'house'] },
  { x: ['la', 'flor'], y: ['the', 'flower'] },
  { x: ['casa', 'azul'], y: ['blue', 'house'] },
];

/** Shares s[pair][target][source] used in round r and the table t after it. Round 0: equal shares. */
export function model1(pairs, rounds) {
  let t = null, shares = null, counts = null;
  const share = table => pairs.map(({ x, y }) => y.map(target => {
    const raw = x.map(source => (table ? table[source][target] ?? 0 : 1)), whole = raw.reduce((a, b) => a + b, 0);
    return raw.map(v => v / whole);
  }));
  for (let r = 0; r < rounds; r++) {
    shares = share(t);
    counts = {};
    pairs.forEach(({ x, y }, p) => y.forEach((target, i) => x.forEach((source, j) => {
      counts[source] ??= {};
      counts[source][target] = (counts[source][target] ?? 0) + shares[p][i][j];
    })));
    t = Object.fromEntries(Object.entries(counts).map(([source, row]) => {
      const total = Object.values(row).reduce((a, b) => a + b, 0);
      return [source, Object.fromEntries(Object.entries(row).map(([target, v]) => [target, v / total]))];
    }));
  }
  return { t, counts, links: share(t) };
}

/* ---------------------------------------------------------------- scores */

export const words = text => text.match(/[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu) ?? [];

function grams(units, n) {
  const table = new Map();
  for (let i = 0; i + n <= units.length; i++) {
    const key = units.slice(i, i + n).join('\u0001');
    table.set(key, (table.get(key) ?? 0) + 1);
  }
  return table;
}
const size = table => [...table.values()].reduce((a, b) => a + b, 0);
const overlap = (a, b) => [...a].reduce((sum, [key, v]) => sum + Math.min(v, b.get(key) ?? 0), 0);

export function bleu(output, reference) {
  const out = words(output), ref = words(reference), rows = [];
  for (let n = 1; n <= 4; n++) {
    const a = grams(out, n), b = grams(ref, n);
    rows.push({ matched: overlap(a, b), tried: size(a) });
  }
  const brevity = out.length === 0 ? 0 : Math.min(1, Math.exp(1 - ref.length / out.length));
  const score = rows.some(r => r.matched === 0) ? 0 : 100 * brevity * Math.exp(rows.reduce((s, r) => s + Math.log(r.matched / r.tried), 0) / 4);
  return { score, rows, brevity, outLength: out.length, refLength: ref.length };
}

export function chrf(output, reference, beta = 2) {
  const out = [...output.replace(/ /g, '')], ref = [...reference.replace(/ /g, '')];
  let precision = 0, recall = 0;
  for (let n = 1; n <= 6; n++) {
    const a = grams(out, n), b = grams(ref, n), m = overlap(a, b);
    precision += m / Math.max(size(a), 1) / 6;
    recall += m / Math.max(size(b), 1) / 6;
  }
  const score = precision + recall === 0 ? 0 : 100 * (1 + beta ** 2) * precision * recall / (beta ** 2 * precision + recall);
  return { score, precision, recall };
}

/** For every output word: the length of the longest reference stretch it takes part in (0 = no match). */
export function longestMatch(output, reference) {
  const out = words(output), ref = words(reference), best = out.map(() => 0);
  for (let n = 1; n <= Math.min(out.length, ref.length); n++) {
    const known = grams(ref, n);
    for (let i = 0; i + n <= out.length; i++) if (known.has(out.slice(i, i + n).join('\u0001'))) for (let j = i; j < i + n; j++) best[j] = n;
  }
  return out.map((word, i) => ({ word, length: best[i] }));
}

export const reference = 'Remove the selected photos from the shared folder';
export const edits = [
  { meaning: 'same', output: 'Remove the selected photos from the shared folder', minilm: 1 },
  { meaning: 'same', output: 'Delete the chosen photos from the shared folder', minilm: 0.932 },
  { meaning: 'same', output: 'Take the selected photos out of the shared folder', minilm: 0.901 },
  { meaning: 'same', output: 'From the shared folder remove the selected photos', minilm: 0.977 },
  { meaning: 'changed', output: 'Remove the selected photo from the shared folders', minilm: 0.972 },
  { meaning: 'changed', output: 'Remove the unselected photos from the shared folder', minilm: 0.938 },
  { meaning: 'changed', output: 'Add the selected photos to the shared folder', minilm: 0.789 },
  { meaning: 'reversed', output: 'Do not remove the selected photos from the shared folder', minilm: 0.981 },
];

/** The length-normalised score of a candidate: log probability / length^exponent. */
export const rescore = (candidate, exponent) => candidate.logp / candidate.length ** exponent;
