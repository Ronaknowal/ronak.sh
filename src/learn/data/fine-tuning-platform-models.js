/** Invented answer tokens of the repair-ticket record, in order. */
export const answerTokens = ['repair', 'pump', 'seal', 'today', 'done'];

/** One templated record [BOS, user, report, assistant, answer…, EOS], cut or padded to
 * `maxLength`. Each kept position carries its attention-mask value, its unshifted loss
 * label (−100 when ignored) and the position whose logits predict it. `removed` lists
 * the record's tokens that truncation cut off. */
export function supervisedTokenTrace(answerCount, maxLength, answerOnly) {
  const full = ['BOS', 'user', 'report', 'assistant', ...answerTokens.slice(0, answerCount), 'EOS'];
  const tokens = full.slice(0, maxLength);
  while (tokens.length < maxLength) tokens.push('PAD');
  const rows = tokens.map((token, position) => {
    const active = position > 0 && token !== 'PAD' && (!answerOnly || position >= 4);
    return { position, token, attention: token !== 'PAD', label: active ? token : '−100', source: active ? position - 1 : null, active };
  });
  const removed = full.slice(maxLength).map((token, index) => ({ position: maxLength + index, token }));
  return { rows, removed, full, activeCount: rows.filter(row => row.active).length, truncated: full.length > maxLength };
}

/** The rank-one correction of the §3 example: x = [1, 2, −1], A = [1, −1, 0.5], so the
 * compressed coordinate is x·A = −1.5; r = 1, so the scale is s = α. */
export const lowRankExample = {
  x: [1, 2, -1],
  a: [1, -1, 0.5],
  weight: [[0.5, 0.25, 0.5], [0, -0.5, -0.5]],
  base: [0.5, -0.5],
};

export function lowRankUpdate(first, second, alpha) {
  const coordinate = -1.5;
  const correction = [alpha * coordinate * first, alpha * coordinate * second];
  const b = [first, second];
  const merged = lowRankExample.weight.map((row, output) => row.map((value, input) => value + alpha * b[output] * lowRankExample.a[input]));
  return { coordinate, correction, output: [0.5 + correction[0], -0.5 + correction[1]], merged };
}
