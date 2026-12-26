// Exact formulas behind the drawings and labs of "Transfer Learning vs. Meta-Learning".
// One quality of a colour only: warmth. A client's marks are like * warmth + noise.

/** Eight past clients. Their personal parts have mean 0 and mean square 1, so the shared line is exactly sqrt(a). */
const RAW = [-1.6, -1.1, -0.7, -0.3, 0.3, 0.7, 1.1, 1.6];
const SIZE = Math.sqrt(RAW.reduce((s, v) => s + v * v, 0) / RAW.length);
export const PERSONAL = RAW.map(v => v / SIZE);

export function family(common) {
  const likes = PERSONAL.map(v => Math.sqrt(common) + Math.sqrt(1 - common) * v);
  const shared = likes.reduce((s, v) => s + v, 0) / likes.length;
  const all = likes.reduce((s, v) => s + v * v, 0) / likes.length;
  const left = likes.reduce((s, v) => s + (v - shared) ** 2, 0) / likes.length;
  return { likes, shared, left: left / all };
}

/** The usual like of the past, pulled to the marks. spread: spread of the past likes; noise: spread of the marks. */
export function corrected(usual, spread, noise, patches) {
  const pull = noise ** 2 / spread ** 2;
  let xx = 0, xy = 0;
  for (const [x, y] of patches) { xx += x * x; xy += x * (y - usual * x); }
  return usual + xy / (xx + pull);
}

/** Least squares without any past; 0 before the first mark. */
export function marksAlone(patches) {
  let xx = 0, xy = 0;
  for (const [x, y] of patches) { xx += x * x; xy += x * y; }
  return xx ? xy / xx : 0;
}

export const NOISE = 0.5;
export const PASTS = { against: { usual: 0, spread: 1 }, agree: { usual: 1, spread: 0.1 } };
/** Warmth of the patches in the order in which the client marks them, and the errors of the hand. */
export const PATCHES = [[1, 0.45], [-0.6, -0.5], [1.7, 0.3], [-1.4, 0.55], [0.8, -0.35], [2, 0.1], [-1.9, -0.4], [0.5, 0.25]];
export const marksOf = (like, count) => PATCHES.slice(0, count).map(([x, slip]) => [x, like * x + slip]);
