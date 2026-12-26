/* Models behind the drawings and labs of the lesson on Barlow Twins and VICReg. Checked against Python in check_claims.py. */
import { CARDS, GRID } from './decorrelation-results.js';

export const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
export const spread = v => { const m = mean(v); return Math.sqrt(mean(v.map(x => (x - m) ** 2))); };

/** exp(entropy) of the shares of the singular values: how many directions share the spread. */
export function countDirections(singular) {
  const total = singular.reduce((a, b) => a + b, 0);
  if (total <= 1e-9) return 0;
  return Math.exp(-singular.reduce((h, s) => { const p = s / total; return p > 1e-12 ? h + p * Math.log(p) : h; }, 0));
}

/* ------------------------------------------------ the 2 x 2 table */
export const DESK = [[3, 1], [1, -3], [-1, 3], [-3, -1]];
export const STORE = [[1, 1], [3, -3], [-1, 3], [-3, -1]];

const column = (rows, j) => rows.map(r => r[j]);
/** Mean 0 and spread 1; a column without spread becomes 0, as the small number under the root of the program does. */
export const standardise = v => { const m = mean(v), s = spread(v); return v.map(x => (s < 1e-9 ? 0 : (x - m) / s)); };

/** Row = output on the desk photograph, column = output on the store photograph. */
export const crossTable = (desk, store) => [0, 1].map(i => [0, 1].map(j => {
  const a = standardise(column(desk, i)), b = standardise(column(store, j));
  return mean(a.map((x, k) => x * b[k]));
}));
export function barlowParts(C) {
  return { diagonal: (1 - C[0][0]) ** 2 + (1 - C[1][1]) ** 2, rest: C[0][1] ** 2 + C[1][0] ** 2 };
}
/** Directions of a table with two columns, from the 2 x 2 matrix of products after subtracting the mean. */
export function directionsOfTwo(rows) {
  const [a, b] = [0, 1].map(j => { const c = column(rows, j), m = mean(c); return c.map(x => x - m); });
  const dot = (p, q) => p.reduce((t, x, i) => t + x * q[i], 0), aa = dot(a, a), bb = dot(b, b), ab = dot(a, b);
  const half = (aa + bb) / 2, root = Math.sqrt(((aa - bb) / 2) ** 2 + ab ** 2);
  return countDirections([Math.sqrt(half + root), Math.sqrt(Math.max(0, half - root))]);
}

/* ------------------------------------------------ one output: agreement against variance */
/** Loss of one output with spread s that reads something with agreement r. hinge: 'std' or 'variance'. */
export const oneOutput = (s, r, hinge) => ({ pull: 2 * s * s * (1 - r), hold: Math.max(0, 1 - (hinge === 'std' ? s : s * s)) });

/* ------------------------------------------------ the exact office: eight kinds of suitcase */
export const FUNCTIONS = ['colour', 'shape', 'belt', 'colour × shape', 'colour × belt', 'shape × belt', 'all three'];
export const RHO = [0.9, 0.8, 0.6, 0.72, 0.54, 0.48, 0.432];
/** The seven questions, most reliable first. */
export const ORDER = RHO.map((r, i) => i).sort((a, b) => RHO[b] - RHO[a]);
export const KINDS = [1, -1].flatMap(c => [1, -1].flatMap(s => [1, -1].map(b => ({ colour: c, shape: s, belt: b }))));
const parts = k => [k.colour, k.shape, k.belt, k.colour * k.shape, k.colour * k.belt, k.shape * k.belt, k.colour * k.shape * k.belt];

/** The best cards when the three rules are on or off, from exact.py. */
export function cards(match, vary, unlike) {
  const { W } = CARDS[`${Number(match)}${Number(vary)}${Number(unlike)}`];
  const boxes = [0, 1, 2, 3].map(j => {
    const w = W.map(row => row[j]), power = w.reduce((t, x) => t + x * x, 0);
    return { spread: Math.sqrt(power), same: power < 1e-6 ? 1 : w.reduce((t, x, i) => t + RHO[i] * x * x, 0) / power };
  });
  let redundancy = 0;
  for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) if (i !== j) redundancy += W.reduce((t, row) => t + row[i] * row[j], 0) ** 2;
  return {
    values: KINDS.map(k => [0, 1, 2, 3].map(j => parts(k).reduce((t, x, i) => t + x * W[i][j], 0))),
    boxes, directions: CARDS[`${Number(match)}${Number(vary)}${Number(unlike)}`].rank,
    terms: {
      agree: mean(boxes.map(b => 2 * b.spread ** 2 * (1 - b.same))),
      vary: mean(boxes.map(b => Math.max(0, 1 - Math.sqrt(b.spread ** 2 + 1e-4)))),
      unlike: 2 * redundancy / 4,
    },
  };
}

export const WIDTHS = [2, 4, 8, 16, 32, 64];
export const OFFS = [0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
export const bestOutputs = (d, off) => GRID.find(g => g.d === d && g.off === off);
