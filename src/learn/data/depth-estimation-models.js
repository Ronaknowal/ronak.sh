/* The calculations behind the drawings and labs of the depth estimation lesson. */

/* ---- section 5 and 6: scores and alignment */
export const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
export const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const absRel = (guess, truth) => mean(guess.map((p, i) => Math.abs(p - truth[i]) / truth[i]));
/** alpha and beta with alpha * o + beta closest to the target. */
export function fitLine(o, target) {
  const a = mean(o), b = mean(target);
  const top = o.reduce((s, v, i) => s + (v - a) * (target[i] - b), 0), bottom = o.reduce((s, v) => s + (v - a) ** 2, 0);
  const alpha = bottom < 1e-12 ? 0 : top / bottom;
  return [alpha, b - alpha * a];
}

export const PLACES = [{ name: 'kerb', Z: 3 }, { name: 'bin', Z: 4 }, { name: 'car', Z: 6 }, { name: 'tree', Z: 12 }, { name: 'house', Z: 24 }];
const TRUE = PLACES.map(p => p.Z);
export const MISTAKES = {
  factor: { name: 'every depth is 0.6 times the truth', guess: TRUE.map(Z => 0.6 * Z) },
  shift: { name: '1/Z is too large by 0.05 everywhere', guess: TRUE.map(Z => 1 / (1 / Z + 0.05)) },
  object: { name: 'the car is placed at the tree', guess: [3, 4, 12, 12, 24] },
  blind: { name: 'far and near swapped', guess: [...TRUE].reverse() },
};
/** The fitted scale. Below zero, the fit has turned the map over. */
export const fittedScale = guess => fitLine(guess.map(p => 1 / p), TRUE.map(Z => 1 / Z))[0];
/** Depths after alignment. The scale and shift are fitted to 1/Z with the true depths. */
export function aligned(guess, how) {
  if (how === 'none') return guess;
  if (how === 'factor') { const s = median(TRUE) / median(guess); return guess.map(p => s * p); }
  const o = guess.map(p => 1 / p), [alpha, beta] = fitLine(o, TRUE.map(Z => 1 / Z));
  return o.map(v => 1 / Math.max(alpha * v + beta, 1 / 80));
}

/* ---- section 8: a room corner seen from above, f = 800 */
export const ROOM = Array.from({ length: 41 }, (_, i) => { const x = -0.4 + 0.02 * i; return [x, 5 / (1 + Math.abs(x))]; });
/** kind: 'scale' multiplies Z, 'focal' multiplies the assumed f, 'metres' adds to Z, 'inverse' adds to 1/Z. */
export function liftRoom(kind, amount) {
  const points = ROOM.map(([x, Z]) => {
    if (kind === 'scale') return [x * Z * amount, Z * amount];
    if (kind === 'focal') return [x / amount * Z, Z];
    const W = kind === 'metres' ? Z + amount : 1 / (1 / Z + amount);
    return [x * W, W];
  });
  const corner = points[20], wall = side => { const a = side[0], b = side[side.length - 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / n, (b[1] - a[1]) / n]; return { t, bend: Math.max(...side.map(p => Math.abs((p[0] - a[0]) * -t[1] + (p[1] - a[1]) * t[0]))) }; };
  const left = wall(points.slice(0, 21)), right = wall(points.slice(20));
  const angle = Math.acos(-(left.t[0] * right.t[0] + left.t[1] * right.t[1])) * 180 / Math.PI;
  return { points, corner, angle, bend: Math.max(left.bend, right.bend) };
}

/* ---- section 9: what the picture error says about depth. The camera drives 1 m forward. */
export const TRUE_AHEAD = 20, F_PX = 800;
const COLUMNS = Array.from({ length: 73 }, (_, i) => 40 + i);                 // columns right of the picture's centre
const wobble = i => { const s = Math.sin(12.9898 * (i + 1)) * 43758.5453; return 2 * (s - Math.floor(s)) - 1; };
const PAINT = {
  textured: X => 0.5 + 0.2 * Math.sin(9 * X) + 0.15 * Math.sin(23 * X + 1) + 0.1 * Math.sin(41 * X),
  plain: () => 0.5,
};
/** Grey level of picture 1 or 2 at a column; the surface stands `Z` metres from that camera. */
const grey = (paint, column, Z, seed) => PAINT[paint](column / F_PX * Z) + 0.012 * wobble(seed + Math.round(8 * column));
export const GUESSES = Array.from({ length: 196 }, (_, i) => 1 / (1 / 200 + i * (0.2 - 1 / 200) / 195));   // 200 m down to 5 m
export function pictureErrors(moved, paint) {
  const Z2 = TRUE_AHEAD - 1 + moved;
  const first = COLUMNS.map(c => grey(paint, c, TRUE_AHEAD, 0));
  const errors = GUESSES.map(g => mean(COLUMNS.map((c, i) => Math.abs(first[i] - grey(paint, c * g / (g - 1), Z2, 5000)))));
  const best = errors.indexOf(Math.min(...errors));
  return { errors, best: GUESSES[best], first, second: COLUMNS.map(c => grey(paint, c, Z2, 5000)) };
}
export const believed = moved => (moved >= 1 ? Infinity : TRUE_AHEAD / (1 - moved));

/* ---- section 10: road, contact row and boxes. Camera of 640 x 480 pixels, f = 800, 1.5 m above the road. */
export const CAMERA_HEIGHT = 1.5, CAR = { width: 1.8, height: 1.4, length: 4 };
/** Rows below the middle of the picture. `tilt` in degrees, positive when the camera looks down: road points then move up. */
export const rowsBelowHorizon = (Z, tilt = 0) => F_PX * Math.tan(Math.atan(CAMERA_HEIGHT / Z) - tilt * Math.PI / 180);
export const readFromRow = rows => F_PX * CAMERA_HEIGHT / rows;
/** Eight corners in the camera frame, theta as in the text (-90 degrees: driving away). */
export function corners(X, Z, theta, { width, height, length } = CAR) {
  const c = Math.cos(theta * Math.PI / 180), s = Math.sin(theta * Math.PI / 180), out = [];
  for (const a of [-1, 1]) for (const b of [-height, 0]) for (const d of [-1, 1]) {
    const x = a * length / 2, z = d * width / 2;
    out.push([c * x + s * z + X, CAMERA_HEIGHT + b, -s * x + c * z + Z]);
  }
  return out;
}
/** Edge coordinates (x, y) of a point in the picture. */
export const toPicture = ([X, Y, Z]) => [F_PX * X / Z + 320, F_PX * Y / Z + 240];
