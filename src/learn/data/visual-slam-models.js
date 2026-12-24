/** Exact small models behind the drawings and labs of the visual SLAM lesson. No React.
 *  The flat worlds have two directions: X to the right and Z ahead of camera 1. */

const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const radians = Math.PI / 180;
export const F = 800, CENTRE = 319.5;

/** Solve a small linear system by elimination with row exchange. */
export function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i += 1) {
    let p = i; for (let r = i + 1; r < n; r += 1) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = i + 1; r < n; r += 1) { const k = M[r][i] / M[i][i]; for (let c = i; c <= n; c += 1) M[r][c] -= k * M[i][c]; }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) x[i] = (M[i][n] - M[i].slice(i + 1, n).reduce((s, m, k) => s + m * x[i + 1 + k], 0)) / M[i][i];
  return x;
}

/** A camera in the flat world, turned `left` degrees to the left: its two axes in room directions. */
export const axes = left => ({ right: [Math.cos(left * radians), Math.sin(left * radians)], ahead: [-Math.sin(left * radians), Math.cos(left * radians)] });
/** Depths along two rays: Z1 * d1 = C + Z2 * d2. Null if the rays are parallel. */
export function meet(d1, C, d2) {
  const det = -d1[0] * d2[1] + d2[0] * d1[1];
  if (Math.abs(det) < 1e-12) return null;
  const Z1 = (-C[0] * d2[1] + d2[0] * C[1]) / det, Z2 = (d1[0] * C[1] - d1[1] * C[0]) / det;
  return { Z1, Z2, point: [Z1 * d1[0], Z1 * d1[1]] };
}

/* ------------------------------------------------------------ section 4: four movements */

export const MOVE = { C: [1.1, 0.3], left: 24 }, SCENE = [[-0.7, 2.7], [0.5, 3.4], [-0.3, 1.8], [0.5, 1.9], [0.9, 2.6]];
export function choice(which, size) {
  const length = Math.hypot(...MOVE.C), b = MOVE.C.map(v => v / length), { right, ahead } = axes(MOVE.left);
  const flip = v => { const k = 2 * dot(v, b); return [k * b[0] - v[0], k * b[1] - v[1]]; };
  const twisted = which > 2, back = which % 2 === 0, C = MOVE.C.map(v => v * size * (back ? -1 : 1));
  const cam = twisted ? { right: flip(right), ahead: flip(ahead) } : { right, ahead };
  const points = SCENE.map(P => {
    const from = [P[0] - MOVE.C[0], P[1] - MOVE.C[1]], x1 = P[0] / P[1], x2 = dot(from, right) / dot(from, ahead);
    const d2 = [x2 * cam.right[0] + cam.ahead[0], x2 * cam.right[1] + cam.ahead[1]], m = meet([x1, 1], C, d2);
    return { u1: F * x1 + CENTRE, u2: F * x2 + CENTRE, d2, ...m, front: m.Z1 > 0 && m.Z2 > 0 };
  });
  return { C, ...cam, points, front: points.filter(p => p.front).length };
}

/* ------------------------------------------------------------ section 5: two rays */

/** A point straight ahead of camera 1 at depth Z; camera 2 stands `b` to the right and faces it. */
export function rayRange(Z, b, slip) {
  const left = Math.atan2(b, Z), depth = pixels => { const a = Math.atan(pixels / F) - left, down = -Math.tan(a); return down > 1e-9 ? b / down : Infinity; };
  return { angle: left / radians, near: depth(-slip), far: depth(slip) };
}

/* ------------------------------------------------------------ section 8: a bundle of 4 cameras and 5 points */

export const POINTS = [[-0.5, 2], [0.5, 2.5], [0, 4], [0.8, 3], [-0.2, 3]], CAMERAS = [[0, 0], [0.4, 0], [0.8, 0], [1.2, 0.1]];
/** Noise and starting errors of `small_bundle.py`, first start. */
const NOISE = [[2, -2.6, 0.4, -0.6, -0.5], [-0.2, -2, -0.2, -0.9, 3.3], [0.2, -0.4, -0.3, -0.7, -1.1], [-0.4, 0.5, -0.2, 1, -0.2]];
const START = [0.0100584, -0.0105684, 0.0512338, 0.00839201, -0.0428535, 0.0361595, 0.1304, 0.0947081, -0.0703735, -0.126542, -0.0623274, 0.0041326, -0.232503, -0.0218792, -0.124591];
export const lineUp = (cameras, points) => cameras.flatMap(C => points.map(P => F * (P[0] - C[0]) / (P[1] - C[1]) + CENTRE));
export const unpack = v => ({ cameras: [[0, 0], [0.4, v[0]], [v[1], v[2]], [v[3], v[4]]], points: [0, 1, 2, 3, 4].map(i => [v[5 + 2 * i], v[6 + 2 * i]]) });
const TRUTH = [0, 0.8, 0, 1.2, 0.1, ...POINTS.flat()];
/** Every state of the damped Gauss-Newton run. moving: 'both', 'cameras' or 'points'. */
export function bundleRun(moving, noisy, steps = 6) {
  const seen = lineUp(CAMERAS, POINTS).map((u, i) => u + (noisy ? NOISE[Math.floor(i / 5)][i % 5] : 0));
  const misses = v => { const { cameras, points } = unpack(v); return lineUp(cameras, points).map((u, i) => u - seen[i]); };
  const total = e => e.reduce((s, x) => s + x * x, 0), free = TRUTH.map((_, i) => i).filter(i => (moving === 'both') || (moving === 'cameras') === (i < 5));
  let v = TRUTH.map((t, i) => t + START[i]), mu = 1e-3;
  const states = [];
  for (let k = 0; ; k += 1) {
    const e = misses(v), cost = total(e), { cameras, points } = unpack(v);
    states.push({ cameras, points, e, rms: Math.sqrt(cost / e.length), off: Math.max(...cameras.map((C, i) => Math.hypot(C[0] - CAMERAS[i][0], C[1] - CAMERAS[i][1]))) });
    if (k === steps) return states;
    const J = free.map(i => { const h = 1e-6, a = [...v], b = [...v]; a[i] += h; b[i] -= h; const p = misses(a), q = misses(b); return p.map((x, r) => (x - q[r]) / (2 * h)); });
    const A = J.map((row, i) => J.map((other, j) => row.reduce((s, x, r) => s + x * other[r], 0) * (i === j ? 1 + mu : 1)));
    const step = solve(A, J.map(row => -row.reduce((s, x, r) => s + x * e[r], 0))), next = [...v];
    free.forEach((i, r) => { next[i] += step[r]; });
    if (total(misses(next)) < cost) { v = next; mu /= 10; } else mu *= 10;
  }
}

/* ------------------------------------------------------------ section 9: walk and measure */

const STEPS = 40;
/** Walk round a 5 m square. Position k is taken before step k. */
function walk(slipAt, slip, size) {
  let heading = 0, p = [0, 0]; const place = [], turn = [];
  for (let k = 0; k <= STEPS; k += 1) {
    if (k === 10 || k === 20 || k === 30) heading += 90;
    if (k === slipAt) heading += slip;
    place.push(p); turn.push(heading);
    p = [p[0] + size * 0.5 * Math.cos(heading * radians), p[1] + size * 0.5 * Math.sin(heading * radians)];
  }
  return { place, turn };
}
const mean = P => [0, 1].map(i => P.reduce((s, p) => s + p[i], 0) / P.length);
/** Least-squares turn, shift and (if asked) scale that take P onto Q. */
export function align(P, Q, scale) {
  const p = mean(P), q = mean(Q); let c = 0, s = 0, size = 0;
  P.forEach((x, i) => { const a = [x[0] - p[0], x[1] - p[1]], b = [Q[i][0] - q[0], Q[i][1] - q[1]]; c += dot(a, b); s += a[0] * b[1] - a[1] * b[0]; size += dot(a, a); });
  const n = Math.hypot(c, s), k = scale ? n / size : 1, C = c / n, S = s / n;
  return { k, path: P.map(x => { const a = [x[0] - p[0], x[1] - p[1]]; return [q[0] + k * (C * a[0] - S * a[1]), q[1] + k * (S * a[0] + C * a[1])]; }) };
}
export const TRUE_WALK = walk(0, 0, 1);
/** mistake: 'none', 'slip' (5 degrees at step `at`) or 'short' (every step 10% short). */
export function measure(mistake, at, alignment) {
  const found = walk(mistake === 'slip' ? at : -1, 5, mistake === 'short' ? 0.9 : 1), end = found.place[STEPS];
  const place = found.place;
  const { k, path } = alignment === 'first' ? { k: 1, path: place } : align(place, TRUE_WALK.place, alignment === 'scale');
  const rms = list => Math.sqrt(list.reduce((s, x) => s + x * x, 0) / list.length);
  const seen = (W, turn, i, g) => { const d = [W[i + g][0] - W[i][0], W[i + g][1] - W[i][1]], c = Math.cos(turn[i] * radians), s = Math.sin(turn[i] * radians); return [c * d[0] + s * d[1], -s * d[0] + c * d[1]]; };
  const relative = g => rms(Array.from({ length: STEPS + 1 - g }, (_, i) => { const a = seen(place, found.turn, i, g), b = seen(TRUE_WALK.place, TRUE_WALK.turn, i, g); return Math.hypot(k * a[0] - b[0], k * a[1] - b[1]); }));
  return { path, scale: k, absolute: rms(path.map((p, i) => Math.hypot(p[0] - TRUE_WALK.place[i][0], p[1] - TRUE_WALK.place[i][1]))), relative: relative(8), gap: Math.hypot(...end) };
}
