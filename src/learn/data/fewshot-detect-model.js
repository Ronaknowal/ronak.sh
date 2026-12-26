/* Small exact models behind the labs of Few-Shot Object Detection & Segmentation.
 * They follow public/learn-code/fewshot-detect/score.py; check_labs.mjs compares the two. */

/** AP of one kind. dets: [{score, right}] where `right` says whether the box takes a free moth of the kind.
 * Boxes with equal scores are one step; area under the precision envelope over recall, every step counted. */
export function averagePrecision(dets, nTruth, points = 'all') {
  if (!nTruth) return NaN;
  const order = dets.map((d, i) => [d, i]).sort((a, b) => b[0].score - a[0].score || a[1] - b[1]).map(([d]) => d);
  const steps = [];
  let tp = 0;
  order.forEach((d, i) => { if (d.right) tp += 1; if (i === order.length - 1 || order[i + 1].score !== d.score) steps.push({ recall: tp / nTruth, precision: tp / (i + 1) }); });
  for (let i = steps.length - 2; i >= 0; i--) steps[i].precision = Math.max(steps[i].precision, steps[i + 1].precision);
  if (points === 'all') { let area = 0, last = 0; steps.forEach(s => { area += (s.recall - last) * s.precision; last = s.recall; }); return area; }
  let sum = 0;
  for (let j = 0; j <= 100; j++) { const s = steps.find(step => step.recall >= j / 100 - 1e-12); sum += s ? s.precision : 0; }
  return sum / 101;
}

/** Lab "One score, three failures": `empties` boxes on nothing that carry the kind's name score highest,
 * then `named` boxes that are right. Moths that were found but misnamed are not in this kind's list. */
export function failuresList(named, empties) {
  return [...Array.from({ length: empties }, (_, i) => ({ score: 2 - 0.01 * i, right: false })), ...Array.from({ length: named }, (_, i) => ({ score: 1 - 0.01 * i, right: true }))];
}
export const failuresAp = (named, empties, moths = 4, points = 'all') => averagePrecision(failuresList(named, empties), moths, points);

/** The staircase of a list: points (recall, precision after the envelope), for drawing. */
export function staircase(dets, nTruth) {
  const order = [...dets].sort((a, b) => b.score - a.score), raw = [];
  let tp = 0;
  order.forEach((d, i) => { if (d.right) { tp += 1; raw.push({ recall: tp / nTruth, precision: tp / (i + 1) }); } });
  for (let i = raw.length - 2; i >= 0; i--) raw[i].precision = Math.max(raw[i].precision, raw[i + 1].precision);
  return raw;
}

/** The hand example of a prototype under a mask: a 4 x 4 patch, two numbers per pixel (how dark, how striped). */
export const patch = [
  [[1, 1], [1, 2], [2, 1], [1, 1]],
  [[2, 1], [7, 6], [8, 7], [1, 2]],
  [[1, 2], [8, 8], [9, 7], [2, 1]],
  [[1, 1], [6, 7], [2, 2], [1, 1]],
].map(row => row.map(([a, b]) => [a, b]));
export const maskOfPatch = [[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 1, 0, 0]];
/** Prototype of the masked pixels and of the rest (means of the two numbers). */
export function prototypes(mask, cells = patch) {
  const sum = [[0, 0, 0], [0, 0, 0]];
  cells.forEach((row, y) => row.forEach(([a, b], x) => { const s = sum[mask[y][x] ? 1 : 0]; s[0] += a; s[1] += b; s[2] += 1; }));
  return { moth: sum[1][2] ? [sum[1][0] / sum[1][2], sum[1][1] / sum[1][2]] : null, rest: sum[0][2] ? [sum[0][0] / sum[0][2], sum[0][1] / sum[0][2]] : null, count: sum[1][2] };
}
export const squared = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
/** Query pixels of another picture, to be labelled by the nearer prototype. */
export const queries = [[8, 6], [2, 2], [5, 4], [6, 2], [3, 6], [9, 9]];
export function labelQuery(q, proto) {
  if (!proto.moth) return { moth: false, toMoth: null, toRest: squared(q, proto.rest) };
  if (!proto.rest) return { moth: true, toMoth: squared(q, proto.moth), toRest: null };
  const toMoth = squared(q, proto.moth), toRest = squared(q, proto.rest);
  return { moth: toMoth < toRest, toMoth, toRest };
}

/** Lab "Which five photographs?": among all ways to pick n of the draws, the share in which the mean of arm a
 * is not above the mean of arm b although it is above over all draws (or the other way round). Exact count. */
export function reversedShare(a, b, n) {
  const m = a.length, all = a.reduce((s, v, i) => s + v - b[i], 0), sign = Math.sign(all);
  let reversed = 0, total = 0;
  const walk = (start, left, sum) => {
    if (!left) { total += 1; if (Math.sign(sum) !== sign) reversed += 1; return; }
    for (let i = start; i <= m - left; i++) walk(i + 1, left - 1, sum + a[i] - b[i]);
  };
  walk(0, n, 0);
  return { reversed, total, share: reversed / total };
}
