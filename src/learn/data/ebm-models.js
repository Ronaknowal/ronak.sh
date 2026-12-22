/* Arithmetic behind the energy-based models lesson: every function here is exact or a fine sum on a grid. */

/* ------------------------------------------------------------ strips of three pixels */

export const STRIPS = Array.from({ length: 8 }, (_, i) => [(i >> 2) & 1, (i >> 1) & 1, i & 1]);
export const changes = s => Math.abs(s[0] - s[1]) + Math.abs(s[1] - s[2]);
export const inkCount = s => s[0] + s[1] + s[2];
/** E = J * changes - b * ink + shift, and the distribution over the eight strips. */
export function stripModel(J, b, shift = 0) {
  const energy = STRIPS.map(s => J * changes(s) - b * inkCount(s) + shift);
  const weight = energy.map(e => Math.exp(-e)), Z = weight.reduce((a, w) => a + w, 0);
  return { energy, weight, Z, p: weight.map(w => w / Z) };
}

/* ------------------------------------------------------------ a line, thirteen bumps, and gradient steps */

export const normal = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
const CELLS = 120, WIDTH = 6 / CELLS;
export const LINE = Array.from({ length: CELLS }, (_, i) => -3 + (i + 0.5) * WIDTH);
const CENTRES = Array.from({ length: 13 }, (_, i) => -3 + i * 0.5);
const BUMPS = CENTRES.map(c => LINE.map(x => Math.exp(-0.5 * ((x - c) / 0.4) ** 2)));
const raw = LINE.map(x => 0.7 * normal(x, -1.2, 0.4) + 0.3 * normal(x, 1.3, 0.5)), rawSum = raw.reduce((a, v) => a + v, 0) * WIDTH;
export const LINE_DATA = raw.map(v => v / rawSum);
const under = (density, f) => density.reduce((a, d, i) => a + d * f[i], 0) * WIDTH;
/** Gradient descent on the bump heights w, E(x) = -sum w_j bump_j(x) on [-3, 3]. rule 'both' or 'data'. */
export function lineTraining(rule, steps, rate = 0.5) {
  const w = CENTRES.map(() => 0), wanted = BUMPS.map(b => under(LINE_DATA, b)), out = [];
  for (let t = 0; t <= steps; t += 1) {
    const energy = LINE.map((_, i) => -w.reduce((a, v, j) => a + v * BUMPS[j][i], 0));
    const low = Math.min(...energy), weight = energy.map(e => Math.exp(low - e)), Z = weight.reduce((a, v) => a + v, 0) * WIDTH;
    const density = weight.map(v => v / Z), level = under(LINE_DATA, energy);
    out.push({ energy, density, level, loss: level + Math.log(Z) - low });
    BUMPS.forEach((b, j) => { w[j] += rate * (wanted[j] - (rule === 'both' ? under(density, b) : 0)); });
  }
  return out;
}

/* ------------------------------------------------------------ noise-contrastive estimation of log Z alone */

/** Data N(0, 1), noise N(centre, width^2), n points of each: large-sample error of the estimate of log Z. */
export function noiseError(centre, width, n) {
  let info = 0;
  const h = 0.01;
  for (let x = -12; x <= 12; x += h) {
    const p = normal(x, 0, 1), q = normal(x, centre, width);
    if (p + q > 0) info += h * p * q / (p + q);
  }
  return info > 1e-12 ? Math.sqrt(Math.max(0, 1 / info - 2) / n) : Infinity;
}

/* ------------------------------------------------------------ composing two energies in the plane */

export const PLANE_HALF = 2.4, PLANE_CELLS = 48;
const at = i => (i + 0.5) * 2 * PLANE_HALF / PLANE_CELLS - PLANE_HALF;
export const PLANE_SPOTS = Array.from({ length: PLANE_CELLS ** 2 }, (_, n) => [at(n % PLANE_CELLS), -at(Math.floor(n / PLANE_CELLS))]);
export const ringEnergy = ([x, y]) => (Math.hypot(x, y) - 1.4) ** 2 / (2 * 0.2 ** 2);
export const spotEnergy = ([x, y]) => ((x - 1) ** 2 + (y - 0.6) ** 2) / (2 * 0.5 ** 2);
const RULE = {
  a: a => a, b: (a, b) => b, and: (a, b) => a + b,
  or: (a, b) => -Math.log(Math.exp(-a) + Math.exp(-b)),
  not: (a, b) => a - 0.25 * b,
};
/** The density of a composition on the grid, with `shift` added to the spot's energy. */
export function compose(kind, shift) {
  const energy = PLANE_SPOTS.map(p => RULE[kind](ringEnergy(p), spotEnergy(p) + shift));
  const low = Math.min(...energy), weight = energy.map(e => Math.exp(low - e)), sum = weight.reduce((a, v) => a + v, 0);
  const area = (2 * PLANE_HALF / PLANE_CELLS) ** 2;
  return { density: weight.map(v => v / sum / area), logZ: Math.log(sum * area) - low };
}

/* ------------------------------------------------------------ the crescents of the training experiment */

const ARC = Array.from({ length: 160 }, (_, i) => { const a = (i + 0.5) * Math.PI / 160; return [Math.cos(a) - 0.5, Math.sin(a) + 0.25]; });
/** Is this point more likely under the upper crescent than under the lower one? */
export function onUpper([x, y]) {
  let up = Infinity, low = Infinity;
  for (const [a, b] of ARC) { up = Math.min(up, (x - a) ** 2 + (y - b) ** 2); low = Math.min(low, (x + a) ** 2 + (y + b) ** 2); }
  return up < low;
}
