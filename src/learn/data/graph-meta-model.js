/* Calculations behind the drawings and labs of the lesson Graph Neural Network-Based Meta-Learning.
   check_claims.py compares them with table.py and rules.py. */
export const kinds = ['Harbour', 'Meadow'];
export const namedPieces = [2, 7], loosePieces = [3, 4, 5, 9, 10];
const sum = a => a.reduce((s, v) => s + v, 0);
export const mean = a => sum(a) / a.length;
export const best = a => a.indexOf(Math.max(...a));
const shares = s => { const top = Math.max(...s), e = s.map(v => Math.exp(v - top)), all = sum(e); return e.map(v => v / all); };

/** Hard names, then averages with the unnamed included; one entry for each round. */
export function renewedAverages(loose, rounds = 5) {
  const out = []; let centre = [...namedPieces];
  for (let i = 0; i <= rounds; i += 1) {
    const gap = loose.map(x => centre.map(c => (x - c) ** 2)), name = gap.map(g => (g[0] < g[1] ? 0 : 1));
    out.push({ centre, gap, name });
    centre = centre.map((_, n) => mean([namedPieces[n], ...loose.filter((__, j) => name[j] === n)]));
  }
  return out;
}
/** Names travel, descriptions stay. y holds Harbour's share for every loose piece, one entry for each round. */
export function nameMessages(loose, tau = 4, rounds = 5) {
  const x = [...namedPieces, ...loose], share = x.map((a, i) => shares(x.map((b, j) => (i === j ? -Infinity : -((a - b) ** 2) / tau))));
  let y = x.map((_, i) => (i === 0 ? 1 : i === 1 ? 0 : 0.5)); const out = [{ share, y: y.slice(2) }];
  for (let r = 0; r < rounds; r += 1) { y = y.map((v, i) => (i < 2 ? v : sum(share[i].map((a, j) => a * y[j])))); out.push({ share, y: y.slice(2) }); }
  return out;
}

const gaps = (Q, C) => Q.map(q => C.map(c => (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2));
/** Scale shares until every class has the same total. */
export function level(r, rounds = 20) {
  const N = r[0].length, M = r.length; let s = r.map(row => row.map(v => v + 1e-30));
  for (let i = 0; i < rounds; i += 1) {
    const total = s[0].map((_, n) => sum(s.map(row => row[n])));
    s = s.map(row => { const v = row.map((x, n) => x * M / N / total[n]), all = sum(v); return v.map(x => x / all); });
  }
  return s;
}
export const averageRule = (X, Q) => gaps(Q, X).map(g => g.map(v => -v));
/** One named thing for each class (X) and unnamed things Q in a plane. */
export function renewed(X, Q, tau, weight = 1, rounds = 10) {
  let centre = X;
  for (let i = 0; i < rounds; i += 1) {
    const r = gaps(Q, centre).map(g => shares(g.map(v => -v / tau)));
    centre = X.map((x, n) => { const w = 1 + weight * sum(r.map(row => row[n])); return [0, 1].map(k => (x[k] + weight * sum(r.map((row, j) => row[n] * Q[j][k]))) / w); });
  }
  return { score: gaps(Q, centre).map(g => g.map(v => -v)), centre };
}
export const equalTotals = (X, Q, tau) => level(gaps(Q, X).map(g => shares(g.map(v => -v / tau))));

/* The lab "What is on the table?": three puzzles in the plane of two colours. We made up this table
   and chose it so that the average rule makes some mistakes; the measured tables of the lesson are not chosen. */
export const tableNames = ['Harbour', 'Meadow', 'Tower'];
export const tableNamed = [[3.3, 4.8], [8.2, 4], [7, 7.1]];
export const tableLoose = [
  [[2.6, 4.3], [3.3, 1.4], [4.1, 3.4], [3.2, 4.3], [1.5, 3], [1.6, 5], [3.3, 2.7], [2.8, 3.6]],
  [[5.5, 4.2], [6.1, 4.7], [7.1, 4.7], [7.1, 3.3], [6.5, 4.4], [5.8, 2.7], [6.9, 4.1], [8.5, 2.7]],
  [[4.7, 8.1], [4.6, 7.6], [6.1, 8.7], [4.9, 6.8], [5.3, 8.4], [5.1, 6.2], [4.1, 6], [5.9, 6.5]],
];
export function tableOf(counts) {
  const Q = [], truth = []; counts.forEach((n, k) => tableLoose[k].slice(0, n).forEach(p => { Q.push(p); truth.push(k); }));
  const name = { average: averageRule(tableNamed, Q).map(best), renewed: renewed(tableNamed, Q, 1).score.map(best), equal: equalTotals(tableNamed, Q, 1).map(best) };
  return { Q, truth, name, right: Object.fromEntries(Object.entries(name).map(([k, v]) => [k, v.filter((n, i) => n === truth[i]).length])) };
}

/* The lab "Yellow light": eight questions, one number each. */
export const lightNamed = [3, 7];
const lightHarbour = [2.4, 3.1, 3.8, 2.8, 3.5, 2.1, 3.3, 2.7], lightMeadow = [7.2, 6.4, 7.7, 6.9, 7.5, 6.2, 7.0, 7.9];
export function lightOf(harbour, shift) {
  const x = [...lightHarbour.slice(0, harbour), ...lightMeadow.slice(0, 8 - harbour)].map(v => v + shift), truth = x.map((_, i) => (i < harbour ? 0 : 1));
  const near = (v, named) => ((v - named[0]) ** 2 <= (v - named[1]) ** 2 ? 0 : 1), m = mean(x), centre = mean(lightNamed);
  const fixed = x.map(v => near(v, lightNamed)), batch = x.map(v => near(v - m, lightNamed.map(a => a - centre)));
  return { x, truth, fixed, batch, average: m, right: [fixed, batch].map(a => a.filter((n, i) => n === truth[i]).length) };
}
