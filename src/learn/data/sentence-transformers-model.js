/* What the labs of the sentence transformers lesson compute in the page. */

export const TAU = 0.05;

/** Share of the push on a question that comes from one extra passage, at temperature TAU. */
export function pushShare(right, batch, extra) {
  const e = v => Math.exp((v - right) / TAU), wrong = batch.reduce((sum, v) => sum + e(v), 0) + e(extra);
  return { extra: e(extra) / wrong, wrongShare: wrong / (1 + wrong) };
}

/** Codes: 0 wrong, 1 right, plus 2 when the other method lists the passage too. */
export function meanReciprocal(rows, system, judge, rule) {
  let sum = 0;
  for (const row of rows) {
    let place = 0;
    for (const ch of row[system]) {
      const code = Number(ch), known = judge === 'both' || Number(judge) === system || code >= 2;
      if (!known && rule === 'skip') continue;
      place++;
      if (known && code % 2 === 1) { sum += 1 / place; break; }
    }
  }
  return sum / rows.length;
}
