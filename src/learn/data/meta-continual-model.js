/* The two-jar example of the lesson on meta-learning for continual learning (sections 1 to 3).
   Lime is +1, acacia is -1. A dial r multiplies the part that both readings share. */

/** The two readings when the shared part is let through with the factor r. */
export const readings = r => ({ lime: [1.5 * r + 0.5, 1.5 * r - 0.5], acacia: [1.5 * r - 0.5, 1.5 * r + 0.5] });

const dot = (u, v) => u[0] * v[0] + u[1] * v[1];

/** One step for lime, then one for acacia, each of the size that learns its jar exactly. */
export function season(r) {
  const { lime, acacia } = readings(r), length = dot(lime, lime), overlap = dot(lime, acacia), share = overlap / length;
  const afterLime = lime.map(v => v / length), errorAcacia = dot(afterLime, acacia) + 1;
  const end = afterLime.map((v, i) => v - errorAcacia * acacia[i] / length), answer = dot(end, lime);
  return { lime, acacia, length, overlap, share, afterLime, end, acaciaAfterLime: dot(afterLime, acacia), errorAcacia, answer, loss: 0.5 * (answer - 1) ** 2 };
}

/** Section 2: change of lime's loss when acacia takes one step of size alpha from the weights w. */
export function warning(w, alpha) {
  const lime = [2, 1], acacia = [1, 2], eLime = dot(w, lime) - 1, eAcacia = dot(w, acacia) + 1, product = eLime * eAcacia * dot(lime, acacia);
  const after = w.map((v, i) => v - alpha * eAcacia * acacia[i]);
  return { product, forecast: -alpha * product, truth: 0.5 * (dot(after, lime) - 1) ** 2 - 0.5 * eLime ** 2 };
}

/** Section 4: December, right after and change of a square score table (row: after which delivery). */
export function marks(table) {
  const n = table.length, last = table[n - 1], after = table.map((row, i) => row[i]);
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  return { december: mean(last), after: mean(after), change: mean(last.slice(0, n - 1).map((v, i) => v - after[i])) };
}
