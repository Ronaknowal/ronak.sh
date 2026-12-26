/* The pencils of the lesson Relation Networks, and the ruler built by hand. */

export const names = ['Ada', 'Bela', 'Cleo'];
export const found = [11, 5];
export const morning = [[10, 5], [15, 5], [12, 9]];       // length in cm, darkness from 0 to 10
export const usual = 2;                                    // cm a pencil loses on an ordinary day

export const sigmoid = s => 1 / (1 + Math.exp(-s));
export const least = v => v.indexOf(Math.min(...v));
export const most = v => v.indexOf(Math.max(...v));
export const squaredDistance = (q, e, added = 0) => (q[0] + added - e[0]) ** 2 + (q[1] - e[1]) ** 2;

/** Four units that each see both pencils, then one sum. */
export function handRuler(q, e) {
  const grown = Math.max(0, q[0] - e[0]), worn = Math.max(0, e[0] - q[0]), gap = Math.max(0, q[1] - e[1]) + Math.max(0, e[1] - q[1]);
  const s = 4 - 5 * grown - 0.5 * worn - gap;
  return { grown, worn, gap, s, r: sigmoid(s) };
}

/* ---- What is the best score? Pairs whose found pencil is 11 cm long; darkness is left out.
   The true morning length is 11 plus a wear (mean 2 cm, at most 7, since no pencil was over 18);
   the pencil of any other child has a length from 6 to 18, all equally likely. */
export const wearMean = 2, reach = 7, spread = 12, firstBin = -5, bins = 12;
const all = 1 - Math.exp(-reach / wearMean);
/** Share of the true pairs that fall between a and a + 1 cm of wear. */
export const trueShare = a => (a < 0 ? 0 : (Math.exp(-a / wearMean) - Math.exp(-(a + 1) / wearMean)) / all);
/** Share of true pairs among all pairs of this bin, when a card has N children. */
export const bestScore = (a, children) => { const t = trueShare(a), o = (children - 1) / spread; return t / (t + o); };
/** One more card: which bin the true pair and the others fall into. */
export function dropCard(random, children) {
  const wear = -wearMean * Math.log(1 - random() * all), t = Math.min(bins - 1, Math.floor(wear) - firstBin);
  return { own: t, others: Array.from({ length: children - 1 }, () => Math.min(bins - 1, Math.floor(random() * spread))) };
}
/** The card outside the training range: in how many runs Bela is chosen, and her lowest and highest score. */
export const outside = ({ runs, picks }, step) => {
  const bela = runs.map(r => r[step][1]);
  return { right: picks.filter(p => p[step] === 1).length, low: Math.min(...bela), high: Math.max(...bela) };
};
/** A small repeatable stream of numbers between 0 and 1. */
export function stream(seed = 1) { let x = seed; return () => { x = (x * 48271) % 2147483647; return x / 2147483647; }; }
