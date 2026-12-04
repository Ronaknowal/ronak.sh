/* Six constructed support messages, three raters (A, B, C) and the exact
 * agreement statistics the lesson's drawings and judgment board display.
 * A judgment is 'U' (Urgent), 'R' (Routine) or '' (abstain). */
export const annotationMessages = [
  { tag: 'checkout', text: 'Checkout errors for every customer right now.' },
  { tag: 'login', text: 'One account cannot log in; impact is unknown.' },
  { tag: 'invoice', text: 'Please send my invoice.' },
  { tag: 'fixed', text: 'The outage yesterday is fixed now.' },
  { tag: 'key leak', text: 'A shared access key was posted publicly.' },
  { tag: 'feature', text: 'An angry request for a future feature.' },
];
export const initialAnnotations = [['U', 'U', 'U'], ['U', 'R', 'U'], ['R', 'R', 'R'], ['R', 'R', 'R'], ['U', 'U', 'R'], ['R', 'U', 'R']];
const CATEGORIES = ['U', 'R'];

/** Agreement between A and B from a 2 × 2 count matrix (rows A, columns B, order U, R).
 * Returns exact integer parts so every drawn value can be written as a fraction:
 * pₒ = matches / paired, pₑ = products / paired², κ = (paired·matches − products) / (paired² − products). */
export function agreementFromMatrix(matrix) {
  const paired = matrix[0][0] + matrix[0][1] + matrix[1][0] + matrix[1][1];
  const matches = matrix[0][0] + matrix[1][1];
  const aCounts = [matrix[0][0] + matrix[0][1], matrix[1][0] + matrix[1][1]];
  const bCounts = [matrix[0][0] + matrix[1][0], matrix[0][1] + matrix[1][1]];
  const products = aCounts[0] * bCounts[0] + aCounts[1] * bCounts[1];
  const square = paired * paired;
  const observed = paired ? matches / paired : null;
  const expected = paired ? products / square : null;
  const defined = paired > 0 && products < square;
  const kappa = defined ? (paired * matches - products) / (square - products) : null;
  return { matrix, paired, matches, aCounts, bCounts, products, square, observed, expected, kappa, defined,
    kappaNumerator: paired * matches - products, kappaDenominator: square - products };
}

export function annotationAgreement(rows) {
  const matrix = [[0, 0], [0, 0]];
  for (const [a, b] of rows) {
    if (!['U', 'R', ''].includes(a) || !['U', 'R', ''].includes(b)) throw new Error('Unsupported annotation');
    if (a && b) matrix[CATEGORIES.indexOf(a)][CATEGORIES.indexOf(b)]++;
  }
  const proposals = rows.map(labels => {
    const votes = labels.filter(Boolean), urgent = votes.filter(value => value === 'U').length;
    return urgent * 2 > votes.length ? 'U' : (votes.length - urgent) * 2 > votes.length ? 'R' : null;
  });
  return { ...agreementFromMatrix(matrix), proposals };
}
