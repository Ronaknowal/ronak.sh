/* Exact arithmetic and drawing rules shared by the figures and labs of the vision-language lesson.
   The outlines repeat public/learn-code/vision-language/scenes.py. */

export const COLORS = { red: 'rgb(214,40,40)', blue: 'rgb(40,80,210)', yellow: 'rgb(245,205,50)', white: 'rgb(250,250,250)', black: 'rgb(15,15,15)', purple: 'rgb(135,50,165)' };
export const SHAPES = ['circle', 'square', 'triangle', 'star', 'cross', 'heart'];
export const CORNERS = ['top left', 'top right', 'bottom left', 'bottom right'];
const AREA = 1900, turnOf = k => (2 * Math.PI * k);

const raw = {
  circle: Array.from({ length: 60 }, (_, i) => [Math.cos(turnOf(i / 60)), Math.sin(turnOf(i / 60))]),
  square: [[-1, -1], [1, -1], [1, 1], [-1, 1]],
  triangle: [0, 1, 2].map(i => [Math.sin(turnOf(i / 3)), -Math.cos(turnOf(i / 3))]),
  star: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.42 : 1; return [r * Math.sin(turnOf(i / 10)), -r * Math.cos(turnOf(i / 10))]; }),
  cross: [[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]],
  heart: Array.from({ length: 80 }, (_, i) => { const t = turnOf(i / 80); return [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }),
};

const sized = points => {
  const area = Math.abs(points.reduce((sum, [x, y], i) => { const [u, v] = points[(i + 1) % points.length]; return sum + x * v - y * u; }, 0)) / 2;
  const k = Math.sqrt(AREA / area), big = points.map(([x, y]) => [x * k, y * k]);
  const mid = [0, 1].map(axis => { const all = big.map(p => p[axis]); return (Math.max(...all) + Math.min(...all)) / 2; });
  return big.map(([x, y]) => [x - mid[0], y - mid[1]]);
};
const OUTLINES = Object.fromEntries(Object.entries(raw).map(([name, points]) => [name, sized(points)]));

/** Corner points of one object in a picture of 224 by 224 pixels. */
export const outline = ({ corner, shape, size = 1, dx = 0, dy = 0, turn = 0 }) => {
  const a = turn * Math.PI / 180, cx = 56 + 112 * (corner % 2) + dx, cy = 56 + 112 * Math.floor(corner / 2) + dy;
  return OUTLINES[shape].map(([x, y]) => [cx + size * (x * Math.cos(a) - y * Math.sin(a)), cy + size * (x * Math.sin(a) + y * Math.cos(a))]);
};

/** The scene of the first section. */
export const FIRST = { grey: 130, objects: [{ corner: 0, color: 'red', shape: 'circle' }, { corner: 1, color: 'blue', shape: 'star' }, { corner: 2, color: 'white', shape: 'heart' }] };

/* ---------------------------------------------------------------- sigmoid pair loss */

const sigmoid = x => (x >= 0 ? 1 / (1 + Math.exp(-x)) : Math.exp(x) / (1 + Math.exp(x)));
const softplus = x => Math.max(x, 0) + Math.log1p(Math.exp(-Math.abs(x)));

/** One picture with one right pair and N − 1 wrong ones: loss and the size of each side's push on the bias. */
export const pushes = (N, b, right, wrong, s = 10) => ({
  loss: softplus(-(s * right + b)) + (N - 1) * softplus(s * wrong + b),
  right: sigmoid(-(s * right + b)),
  wrong: (N - 1) * sigmoid(s * wrong + b),
});

/* ---------------------------------------------------------------- ten people */

/** For each person left out: matches among the other nine, and the score. */
export const leaveOneOut = (answer, people) => people.map((_, i) => {
  const matches = people.filter((a, j) => j !== i && a === answer).length;
  return { matches, score: Math.min(1, matches / 3) };
});
export const vqaAccuracy = (answer, people) => leaveOneOut(answer, people).reduce((sum, row) => sum + row.score, 0) / people.length;
export const shortFormula = (answer, people) => Math.min(1, people.filter(a => a === answer).length / 3);
