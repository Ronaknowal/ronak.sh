/* Models behind the Document AI lesson: the rule of rule.py and the joint choice of together.py, in JavaScript.
   Boxes are [x1, y1, x2, y2] in page pixels, x to the right and y down. */

export const cents = text => Math.round(Number(text.replace(/,/g, '')) * 100);

/** Pixels across and down between a label and a value; null if the value is to the left of or above the label. */
export function gaps(label, value) {
  if (value[2] <= label[0] || value[3] <= label[1]) return null;
  return [Math.max(0, value[0] - label[2]), Math.max(0, value[1] - label[3])];
}

/** Every candidate with its charge, cheapest first. */
export function charges(label, candidates, down = 5) {
  return candidates.map(c => ({ ...c, gap: gaps(label, c.box) })).map(c => ({ ...c, charge: c.gap && c.gap[0] + down * c.gap[1] }))
    .sort((a, b) => (a.charge ?? Infinity) - (b.charge ?? Infinity));
}
export function nearest(label, candidates, down, limit) {
  const first = charges(label, candidates, down)[0];
  return first && first.charge !== null && first.charge < limit ? first : null;
}

/* The totals block of lab 1, in page pixels. A letter is 14.7 wide, a line of text 20 high. */
const LETTER = 14.7, HIGH = 20;
const at = (text, x, y, end = false) => ({ text, box: end ? [x - text.length * LETTER, y, x, y + HIGH] : [x, y, x + text.length * LETTER, y + HIGH] });
export function totalsBlock(place, balance) {
  const rows = [['Subtotal', '122.50'], ['Tax', '12.25'], ['Total', '134.75'], ...(balance ? [['Previous balance', '45.25'], ['Amount due', '180.00']] : [])];
  if (place === 'right' || place === 'blank') return rows.map(([name, value], i) => ({ label: at(name, 0, 44 * i), value: place === 'blank' && name === 'Total' ? null : at(value, 560, 44 * i, true) }));
  return rows.map(([name, value], i) => { const x = 290 * (i % 2), y = 76 * Math.floor(i / 2), above = place === 'above';
    return { label: at(name, x, y + (above ? 28 : 0)), value: at(value, x, y + (above ? 0 : 28)) }; });
}

export const SUMS = ['subtotal', 'tax', 'total'];

/** All records from the listed candidates and "empty" (''), best first. A printed amount fills one field at most. */
export function records(chances, bonus) {
  const out = [], [S, T, G] = SUMS.map(f => Object.entries(chances[f]));
  for (const [s, ps] of S) for (const [t, pt] of T) for (const [g, pg] of G) {
    const filled = [s, t, g].filter(Boolean);
    if (new Set(filled).size < filled.length) continue;
    const holds = filled.length === 3 && cents(s) + cents(t) === cents(g);
    out.push({ choice: [s, t, g], base: Math.log(ps) + Math.log(pt) + Math.log(pg), score: Math.log(ps) + Math.log(pt) + Math.log(pg) + (holds ? bonus : 0), holds });
  }
  return out.map((r, i) => [r, i]).sort(([a, i], [b, j]) => (Math.abs(a.score - b.score) > 1e-12 ? b.score - a.score : i - j)).map(([r]) => r);
}

export const DOCUMENTS = {
  story: { name: 'the invoice of this lesson', printed: ['122.50', '12.25', '134.75'], note: '',
    chances: { subtotal: { '122.50': 0.9, '134.75': 0.06, '': 0.04 }, tax: { '12.25': 0.8, '45.25': 0.1, '': 0.1 }, total: { '180.00': 0.55, '134.75': 0.4, '': 0.05 } } },
  agrees: { name: 'choices that already add up', printed: ['122.50', '12.25', '134.75'], note: '',
    chances: { subtotal: { '122.50': 0.9, '134.75': 0.06, '': 0.04 }, tax: { '12.25': 0.8, '45.25': 0.1, '': 0.1 }, total: { '134.75': 0.7, '180.00': 0.25, '': 0.05 } } },
  delivery: { name: 'a delivery charge of 6.00', printed: ['80.00', '8.00', '94.00'], note: '80.00 + 8.00 + 6.00 = 94.00',
    chances: { subtotal: { '80.00': 0.8, '94.00': 0.15, '': 0.05 }, tax: { '8.00': 0.75, '30.00': 0.2, '': 0.05 }, total: { '94.00': 0.8, '124.00': 0.15, '': 0.05 } } },
};

/** Sending to a person. A record is [wrong, highest charge, line sum holds, total sum holds]. */
export const CHECKS = { none: () => false, lines: r => !r[2], total: r => !r[3], either: r => !r[2] || !r[3] };
export function route(rows, limit, sums, price) {
  const n = { sentWrong: 0, sentRight: 0, passedWrong: 0, passedRight: 0 };
  for (const r of rows) n[(r[1] >= limit || CHECKS[sums](r) ? 'sent' : 'passed') + (r[0] ? 'Wrong' : 'Right')] += 1;
  const sent = n.sentWrong + n.sentRight;
  return { ...n, sent, cost: sent + price * n.passedWrong, all: rows.length };
}
