/** Exact small models behind the drawings and labs of the camera geometry lesson. No React. */

/* ------------------------------------------------------------ vectors and matrices (rows of rows) */

export const mul = (M, v) => M.map(row => row.reduce((sum, m, i) => sum + m * v[i], 0));
export const matmul = (A, B) => A.map(row => B[0].map((_, j) => row.reduce((sum, a, k) => sum + a * B[k][j], 0)));
export const transpose = M => M[0].map((_, j) => M.map(row => row[j]));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };

/** Rotation matrix from an axis whose length is the angle in degrees. */
export function rotation(axis) {
  const angle = Math.hypot(...axis) * Math.PI / 180;
  if (angle < 1e-12) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const [x, y, z] = unit(axis), c = Math.cos(angle), s = Math.sin(angle), k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
}

/* ------------------------------------------------------------ one camera */

export const WIDTH = 640, HEIGHT = 480, F = 800, CENTRE = [319.5, 239.5], LENS = [-0.25, 0.08];
export const bend = ([x, y], [k1, k2]) => { const q = x * x + y * y, s = 1 + k1 * q + k2 * q * q; return [x * s, y * s]; };
export const pixel = ([X, Y, Z], f = F) => [f * X / Z + CENTRE[0], f * Y / Z + CENTRE[1]];

/** Zoom lab: a parcel and a door 4 m behind it. Widths and heights in metres. */
export const PARCEL = { w: 0.5, h: 0.55 }, DOOR = { w: 2, h: 1.3 }, GAP = 4;
export const zoomSizes = (distance, f) => ({
  parcel: [f * PARCEL.w / distance, f * PARCEL.h / distance],
  door: [f * DOOR.w / (distance + GAP), f * DOOR.h / (distance + GAP)],
});

/* ------------------------------------------------------------ one board, one picture, many focal lengths */

const COLUMNS = 9, ROWS = 6, SQUARE = 0.025, BOARD_Z = 0.45;
const BOARD = Array.from({ length: COLUMNS * ROWS }, (_, i) => [((i % COLUMNS) - 4) * SQUARE, (Math.floor(i / COLUMNS) - 2.5) * SQUARE]);
// Fixed noise, 0.2 px per direction: a small linear generator and the Box-Muller formula.
const NOISE = (() => {
  let state = 20231; const next = () => { state = (state * 1103515245 + 12345) % 2147483648; return (state + 0.5) / 2147483648; };
  return BOARD.map(() => { const r = Math.sqrt(-2 * Math.log(next())), a = 2 * Math.PI * next(); return [0.2 * r * Math.cos(a), 0.2 * r * Math.sin(a)]; });
})();
/** Pose p = [three turns in degrees, X, Y, Z]. */
const boardPixels = (p, f) => { const R = rotation(p); return BOARD.map(([x, y]) => pixel([R[0][0] * x + R[0][1] * y + p[3], R[1][0] * x + R[1][1] * y + p[4], R[2][0] * x + R[2][1] * y + p[5]], f)); };
const leftOver = (p, f, seen) => boardPixels(p, f).flatMap(([u, v], i) => [u - seen[i][0], v - seen[i][1]]);
const total = e => e.reduce((sum, x) => sum + x * x, 0);

function solve(A, b) {
  const M = A.map((row, i) => [...row, b[i]]), n = b.length;
  for (let i = 0; i < n; i += 1) {
    let p = i; for (let r = i + 1; r < n; r += 1) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = i + 1; r < n; r += 1) { const k = M[r][i] / M[i][i]; for (let c = i; c <= n; c += 1) M[r][c] -= k * M[i][c]; }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) x[i] = (M[i][n] - M[i].slice(i + 1, n).reduce((s, m, k) => s + m * x[i + 1 + k], 0)) / M[i][i];
  return x;
}
/** Damped Gauss-Newton: the pose that explains the seen corners best when the focal length is held at f. */
function bestPose(start, f, seen) {
  const step = [0.01, 0.01, 0.01, 1e-5, 1e-5, 1e-5];
  let p = start, e = leftOver(p, f, seen), cost = total(e), damp = 1e-3;
  for (let round = 0; round < 60; round += 1) {
    const J = step.map((h, k) => { const q = [...p]; q[k] += h; return leftOver(q, f, seen).map((x, i) => (x - e[i]) / h); });
    const A = J.map(a => J.map(b => a.reduce((s, x, i) => s + x * b[i], 0))), g = J.map(a => -a.reduce((s, x, i) => s + x * e[i], 0));
    const move = solve(A.map((row, i) => row.map((x, j) => (i === j ? x * (1 + damp) + 1e-12 : x))), g);
    const q = p.map((x, i) => x + move[i]), after = leftOver(q, f, seen), c = total(after);
    if (c < cost) { const gain = cost - c; p = q; e = after; cost = c; damp = Math.max(damp / 5, 1e-9); if (gain < 1e-9 * cost) break; } else { damp *= 8; if (damp > 1e9) break; }
  }
  return { pose: p, rms: Math.sqrt(cost / BOARD.length) };
}
export const FOCALS = Array.from({ length: 25 }, (_, i) => 400 + 50 * i);
/** For one tilt: the corners seen by the true camera (f = 800), and the best fit at every assumed f. */
export function focalValley(tilt) {
  const seen = boardPixels([0, tilt, 0, 0, 0, BOARD_Z], F).map(([u, v], i) => [u + NOISE[i][0], v + NOISE[i][1]]);
  const fits = FOCALS.map(f => [1, 1.4, 0.7].map(s => bestPose([0, s * Math.max(tilt, 3), 0, 0, 0, BOARD_Z * f / F], f, seen)).reduce((a, b) => (b.rms < a.rms ? b : a)));
  return { seen, rows: fits.map(({ pose, rms }, i) => ({ f: FOCALS[i], rms, distance: pose[5], tilt: Math.hypot(pose[0], pose[1]), corners: boardPixels(pose, FOCALS[i]) })) };
}

/* ------------------------------------------------------------ two cameras */

export const C2 = [0.12, 0.01, 0.02];
/** Camera 2, turned by [2, sideways, 1] degrees. */
export const second = sideways => { const R = rotation([2, sideways, 1]); return { R, t: mul(R, C2).map(x => -x) }; };
export const direction = ([u, v]) => [(u - CENTRE[0]) / F, (v - CENTRE[1]) / F, 1];
export const inSecond = ({ R, t }, ray, Z) => pixel(mul(R, ray.map(x => x * Z)).map((x, i) => x + t[i]));
/** Epipolar line a u + b v + c = 0 in picture 2, with a^2 + b^2 = 1. */
export function epipolarLine({ R, t }, [u, v]) {
  const n = cross(t, mul(R, direction([u, v])));            // normal of the plane, in camera 2
  const a = n[0] / F, b = n[1] / F, c = n[2] - (n[0] * CENTRE[0] + n[1] * CENTRE[1]) / F, s = Math.hypot(a, b);
  return [a / s, b / s, c / s];
}
/** The part of a line inside the picture, as two points, or null. */
export function insidePicture([a, b, c], w = WIDTH, h = HEIGHT) {
  const x0 = -0.5, x1 = w - 0.5, y0 = -0.5, y1 = h - 0.5, hits = [];
  if (Math.abs(b) > 1e-12) for (const x of [x0, x1]) { const y = -(a * x + c) / b; if (y >= y0 && y <= y1) hits.push([x, y]); }
  if (Math.abs(a) > 1e-12) for (const y of [y0, y1]) { const x = -(b * y + c) / a; if (x > x0 && x < x1) hits.push([x, y]); }
  return hits.length < 2 ? null : [hits[0], hits[hits.length - 1]];
}
/** Turns that line up the rows: X along the line between the cameras. */
export function rectifying({ R }) {
  const x = unit(C2), y = unit(cross([0, 0, 1], x)), R1 = [x, y, cross(x, y)];
  return { R1, R2: matmul(R1, transpose(R)) };
}
export const turned = (uv, turn) => pixel(mul(turn, direction(uv)));

/** Range of distances that a match error of `slip` pixels allows; f = 800 px. */
export function depthRange(Z, baseline, slip) {
  const fb = F * baseline, d = fb / Z;
  return { d, near: fb / (d + slip), far: d > slip ? fb / (d - slip) : Infinity, rule: Z * Z * slip / fb };
}

/* ------------------------------------------------------------ matching along a strip */

export const STRIP = { rows: 9, columns: 120, shifts: 24, far: 6, near: 16, from: 50, to: 80 };
/** Mean absolute grey difference for every shift; middle row, square window. null where it does not fit. */
export function stripCosts({ left, right }, u, size) {
  const { rows, columns, shifts } = STRIP, h = (size - 1) / 2, v = (rows - 1) / 2;
  return Array.from({ length: shifts }, (_, d) => {
    if (u - h - d < 0 || u + h >= columns) return null;
    let sum = 0;
    for (let r = v - h; r <= v + h; r += 1) for (let c = u - h; c <= u + h; c += 1) sum += Math.abs(left[r * columns + c] - right[r * columns + c - d]);
    return sum / (size * size);
  });
}
export const lowest = costs => costs.reduce((best, c, d) => (c !== null && (best < 0 || c < costs[best]) ? d : best), -1);
export const trueShift = u => (u >= STRIP.from && u < STRIP.to ? STRIP.near : STRIP.far);
export const isHidden = u => u >= STRIP.from - (STRIP.near - STRIP.far) && u < STRIP.from;
