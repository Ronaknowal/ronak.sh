/* Calculations behind the optical flow lesson's labs.
 * Pictures are flat arrays, row by row; (u, v) are index coordinates, a flow is [dx, dy] in pixels. */

export const LENGTH = 1.5, SPAN = 3, NOISE = 2, FITS = 4;

/** Bytes of a base64 string. */
export function bytes(text) {
  const raw = atob(text), out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

/** Repeatable noise with standard deviation NOISE. */
function noise(count, seed) {
  let s = seed;
  const uniform = () => { s = (s * 1664525 + 1013904223) % 4294967296; return (s + 0.5) / 4294967296; };
  return Array.from({ length: count }, () => NOISE * Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform()));
}

/** Average 4 x 4 blocks of the fine picture after moving it by `move` (multiples of 1/4 pixel). */
function view(fine, side, move, seed) {
  const n = side / 4, out = new Array(n * n), [fx, fy] = move.map(a => Math.round(4 * a)), grain = noise(n * n, seed);
  const clamp = a => Math.min(side - 1, Math.max(0, a));
  for (let v = 0; v < n; v += 1) for (let u = 0; u < n; u += 1) {
    let sum = 0;
    for (let j = 0; j < 4; j += 1) for (let i = 0; i < 4; i += 1) sum += fine[clamp(4 * v + j - fy) * side + clamp(4 * u + i - fx)];
    out[v * n + u] = sum / 16 + grain[v * n + u];
  }
  return out;
}

const readAt = (I, n, u, v) => {
  const a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b;
  const at = (i, j) => I[Math.min(n - 1, Math.max(0, j)) * n + Math.min(n - 1, Math.max(0, i))];
  return (1 - q) * ((1 - p) * at(a, b) + p * at(a + 1, b)) + q * ((1 - p) * at(a, b + 1) + p * at(a + 1, b + 1));
};

/** The true motion for a direction in degrees (0 right, 90 down), rounded to quarter pixels. */
export const motion = degrees => [Math.cos, Math.sin].map(f => Math.round(4 * LENGTH * f(degrees * Math.PI / 180)) / 4 + 0);

/** One window in the middle of a picture pair: G, its eigenvalues, the found flow, and the gap for every tried motion. */
export function windowStudy(fine, side, degrees, size) {
  const n = side / 4, mid = (n - 1) / 2, half = (size - 1) / 2, truth = motion(degrees);
  const I1 = view(fine, side, [0, 0], 7), I2 = view(fine, side, truth, 11);
  const cells = [];
  for (let v = mid - half; v <= mid + half; v += 1) for (let u = mid - half; u <= mid + half; u += 1) {
    cells.push({ u, v, grey: I1[v * n + u], Iu: (I1[v * n + u + 1] - I1[v * n + u - 1]) / 2, Iv: (I1[(v + 1) * n + u] - I1[(v - 1) * n + u]) / 2 });
  }
  const mean = f => cells.reduce((sum, c) => sum + f(c), 0) / cells.length;
  const a = mean(c => c.Iu ** 2), b = mean(c => c.Iu * c.Iv), c2 = mean(c => c.Iv ** 2);
  const middle = (a + c2) / 2, spread = Math.hypot((a - c2) / 2, b), strong = middle + spread, weak = middle - spread;
  let D = [0, 0];
  for (let step = 0; step < 10; step += 1) {
    const left = c => readAt(I2, n, c.u + D[0], c.v + D[1]) - c.grey;
    const h = [-mean(c => c.Iu * left(c)), -mean(c => c.Iv * left(c))], det = a * c2 - b * b;
    let change = [(c2 * h[0] - b * h[1]) / det, (a * h[1] - b * h[0]) / det];
    const length = Math.hypot(...change);
    if (length > 1) change = change.map(x => x / length);
    D = D.map((x, i) => Math.min(SPAN, Math.max(-SPAN, x + change[i])));
  }
  const steps = 8 * SPAN + 1, gaps = [];
  for (let j = 0; j < steps; j += 1) for (let i = 0; i < steps; i += 1) {
    const dx = -SPAN + i / 4, dy = -SPAN + j / 4;
    gaps.push(Math.sqrt(mean(c => (readAt(I2, n, c.u + dx, c.v + dy) - c.grey) ** 2)));
  }
  const best = Math.min(...gaps);
  return { n, I1, I2, truth, strong, weak, D, gaps, steps, best, close: gaps.map(g => g < best + FITS) };
}
