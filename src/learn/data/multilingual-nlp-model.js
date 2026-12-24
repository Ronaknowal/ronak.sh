/* Numbers behind the drawings and labs of the multilingual lesson. */

/** Accuracy on XNLI (three possible answers, 33.3 by guessing), trained on English labels only.
 *  Source: Conneau and colleagues (2020), Table 1. In the mBERT row a model was chosen for each
 *  language with that language's own development labels. */
export const languages = ['English', 'French', 'Spanish', 'German', 'Greek', 'Bulgarian', 'Russian', 'Turkish', 'Arabic', 'Vietnamese', 'Thai', 'Chinese', 'Hindi', 'Swahili', 'Urdu'];
export const systems = {
  mbert: { name: 'mBERT', scores: [82.1, 73.8, 74.3, 71.1, 66.4, 68.9, 69.0, 61.6, 64.9, 69.5, 55.8, 69.3, 60.0, 50.4, 58.0] },
  base: { name: 'XLM-R Base', scores: [85.8, 79.7, 80.7, 78.7, 77.5, 79.6, 78.1, 74.2, 73.8, 76.5, 74.6, 76.7, 72.4, 66.5, 68.3] },
  large: { name: 'XLM-R', scores: [89.1, 84.1, 85.1, 83.9, 82.9, 84.0, 81.2, 79.6, 79.8, 80.8, 78.1, 80.2, 76.9, 73.9, 73.8] },
};
export const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

/** Twenty-four texts of language A as points: first twelve sport, then twelve business. */
const half = [[0.6, 0.4], [0.9, -1.3], [1.2, 1.6], [1.5, -0.3], [1.7, 0.9], [1.9, -1.9], [2.1, 0.2], [2.3, 1.7], [2.5, -0.9], [2.7, 0.7], [3.0, -1.4], [3.3, 0.3]];
export const textsA = [...half.map(([x, y]) => ({ x, y, topic: 'sport' })), ...half.map(([x, y]) => ({ x: -x, y: -y, topic: 'business' }))];
export const knownTexts = [4, 17];

const turnBy = ([x, y], t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];

/** Language B: the same picture, turned (degrees) and then moved to the right.
 *  repair: 'none', 'centre' or 'turn' (centre, then the turn learned from two known texts).
 *  sample: which B texts give the mean, 'all' or 'sport'. */
export function secondLanguage(points, known, { shift, turn, repair, sample }) {
  const rad = turn * Math.PI / 180;
  let b = points.map(p => { const [x, y] = turnBy([p.x, p.y], rad); return [x + shift, y]; });
  if (repair !== 'none') {
    const used = b.filter((_, i) => sample === 'all' || points[i].topic === 'sport');
    const mx = mean(used.map(p => p[0])), my = mean(used.map(p => p[1]));
    b = b.map(([x, y]) => [x - mx, y - my]);
  }
  let back = 0;
  if (repair === 'turn') {
    let along = 0, across = 0;
    for (const i of known) { const [x, y] = b[i], a = points[i]; along += x * a.x + y * a.y; across += x * a.y - y * a.x; }
    back = Math.atan2(across, along);
    b = b.map(p => turnBy(p, back));
  }
  // Rounding keeps a point that sits exactly on the boundary there.
  const placed = b.map(([x, y], i) => ({ x: Math.round(x * 1e9) / 1e9, y: Math.round(y * 1e9) / 1e9, topic: points[i].topic }));
  return { points: placed, back: back * 180 / Math.PI, right: placed.filter(p => (p.x > 0 ? 'sport' : 'business') === p.topic).length };
}

/** Sizes of two text collections, and what a sampling exponent makes of them. */
export const drawnRatio = (ratio, exponent) => ratio ** exponent;
export const rereadRatio = (ratio, exponent) => ratio ** (1 - exponent);
