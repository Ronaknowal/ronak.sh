/** Exact small models behind the labs of the 3D generation lesson. No React, no randomness. */

/* ------------------------------------------------------------ a scene seen from above, two cameras */

export const SIDE = 12;
const WALL = 0.35, BALL = 0.95, ACROSS = 4;            // the ball covers columns 4..6
/** cells[z][x] = { a: share of light stopped, g: grey }. Row 0 is nearest to the front camera. */
export function plan(depth, opacity) {
  return Array.from({ length: SIDE }, (_, z) => Array.from({ length: SIDE }, (_, x) => {
    if (z === SIDE - 1) return { a: 1, g: WALL };
    const ball = Math.abs(x - ACROSS - 1) <= 1 && Math.abs(z - depth) <= 1 && Math.abs(x - ACROSS - 1) + Math.abs(z - depth) < 2;
    return ball ? { a: opacity, g: BALL } : { a: 0, g: 0 };
  }));
}
/** Adds up samples from the nearest to the farthest: the grey level, and the weight of the ball's samples. */
export function composite(samples) {
  let reach = 1, grey = 0, ball = 0;
  for (const { a, g } of samples) { grey += reach * a * g; if (g === BALL) ball += reach * a; reach *= 1 - a; }
  return { grey, ball };
}
export const frontRow = cells => cells[0].map((_, x) => composite(cells.map(row => row[x])));
export const sideRow = cells => cells.map(row => composite([...row].reverse()));   // camera on the right

/* ------------------------------------------------------------ the lamp critic */

export const MEANS = [-1, 1.5], WIDTH = 0.3, ANY = [0.7, 0.3], BRIGHT = [0.3, 0.7];
const ALPHA_BAR = (() => { const out = [1]; for (let i = 0; i < 1000; i += 1) out.push(out[i] * (1 - (1e-4 + (0.02 - 1e-4) * i / 999))); return out; })();
export const RANGES = { all: [20, 980], low: [20, 200], high: [500, 980] };

// Evenly spaced points of a standard normal, weighted by its density.
const SLICES = Array.from({ length: 33 }, (_, i) => -4 + i * 0.25);
const SLICE_WEIGHTS = (() => { const w = SLICES.map(e => Math.exp(-e * e / 2)), total = w.reduce((a, b) => a + b); return w.map(v => v / total); })();

function noiseGuess(z, ab, shares) {
  const v = ab * WIDTH ** 2 + 1 - ab, root = Math.sqrt(ab);
  const logs = MEANS.map((m, k) => Math.log(shares[k]) - (z - root * m) ** 2 / (2 * v)), top = Math.max(...logs);
  const p = logs.map(l => Math.exp(l - top)), clean = (p[0] * MEANS[0] + p[1] * MEANS[1]) / (p[0] + p[1]);
  return Math.sqrt(1 - ab) * (z - root * clean) / v;
}
/** The average of w(t) (guess - noise) at brightness x, with w = 1 - alpha_bar, for one set of photos. */
function averageUpdate(x, shares, [lo, hi]) {
  let total = 0, count = 0;
  for (let t = lo; t <= hi; t += 10) {
    const ab = ALPHA_BAR[t], a = Math.sqrt(ab), s = Math.sqrt(1 - ab);
    for (let i = 0; i < SLICES.length; i += 1) total += (1 - ab) * SLICE_WEIGHTS[i] * noiseGuess(a * x + s * SLICES[i], ab, shares);
    count += 1;
  }
  return total / count;
}
export const LAMP_X = Array.from({ length: 86 }, (_, i) => -3 + i * 0.1);
// Guidance mixes two guesses linearly, so two tables per noise range serve every guidance scale.
const tables = new Map();
function table(range) {
  if (!tables.has(range)) tables.set(range, [ANY, BRIGHT].map(shares => LAMP_X.map(x => averageUpdate(x, shares, RANGES[range]))));
  return tables.get(range);
}
/** The curve whose slope is the update, and the points where the update changes from up to down. */
export function lampLandscape(scale, range) {
  const [any, bright] = table(range), slope = any.map((u, i) => u + scale * (bright[i] - u)), height = [0], stops = [];
  for (let i = 1; i < LAMP_X.length; i += 1) {
    height.push(height[i - 1] + 0.05 * (slope[i] + slope[i - 1]));
    if (slope[i - 1] < 0 && slope[i] >= 0) stops.push(LAMP_X[i - 1] - slope[i - 1] * 0.1 / (slope[i] - slope[i - 1]));
  }
  const low = Math.min(...height);
  return { slope, height: height.map(h => h - low), stops };
}
/** Where a run that follows the update from `start` comes to rest. */
export function lampEnd({ slope, stops }, start) {
  const i = Math.round((start + 3) / 0.1);
  return slope[i] > 0 ? Math.max(...stops.filter(s => s <= start + 0.1)) : Math.min(...stops.filter(s => s >= start - 0.1));
}
export const lampDensity = (x, shares) => MEANS.reduce((sum, m, k) => sum + shares[k] * Math.exp(-((x - m) ** 2) / (2 * WIDTH ** 2)) / (WIDTH * Math.sqrt(2 * Math.PI)), 0);
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
/** Share of the photos captioned "bright lamp" that are at least this bright. */
export const brighter = x => MEANS.reduce((sum, m, k) => sum + BRIGHT[k] * 0.5 * (1 - erf((x - m) / (WIDTH * Math.SQRT2))), 0);

/* ------------------------------------------------------------ saved pictures and points */

/** Base64 bytes to pictures of `size` values each. */
export function unpack(text, size = 256) {
  const raw = atob(text), out = [];
  for (let at = 0; at < raw.length; at += size) out.push(Array.from({ length: size }, (_, i) => raw.charCodeAt(at + i)));
  return out;
}
export function cloud(points) {
  const n = points.length, cx = points.reduce((s, p) => s + p[0], 0) / n, cy = points.reduce((s, p) => s + p[1], 0) / n;
  return { cx, cy, spread: Math.sqrt(points.reduce((s, p) => s + (p[0] - cx) ** 2 + (p[1] - cy) ** 2, 0) / n) };
}
