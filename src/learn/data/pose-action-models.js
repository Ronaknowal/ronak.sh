/* The figure and the score of the pose lesson, the same rules as figures.py and oks.py. */

export const JOINTS = ['head', 'left shoulder', 'right shoulder', 'left elbow', 'right elbow', 'left wrist', 'right wrist',
  'left hip', 'right hip', 'left knee', 'right knee', 'left ankle', 'right ankle'];
export const OTHER = [0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11];
export const LIMBS = [[1, 2], [7, 8], [1, 7], [2, 8], [1, 3], [3, 5], [2, 4], [4, 6], [7, 9], [9, 11], [8, 10], [10, 12]];
/** Twice COCO's published spread; the head's value is this lesson's own choice. */
export const K = [0.07, 0.158, 0.158, 0.144, 0.144, 0.124, 0.124, 0.214, 0.214, 0.174, 0.174, 0.178, 0.178];
const PROP = [0.62, 0.55, 0.85, 0.80, 0.36, 0.20];

/** Joints in torso lengths, hips at (0, 0). arms and legs: [person's left, person's right], each [upper, lower] angle;
    0 hangs down, growing outwards. facing 1: toward us; -1: seen from behind. */
export function body(arms, legs, { prop = PROP, facing = 1, tilt = 0 } = {}) {
  const [upper, fore, thigh, shin, shoulder, hip] = prop;
  const up = [Math.sin(tilt), -Math.cos(tilt)], across = [Math.cos(tilt), Math.sin(tilt)], p = Array(13);
  p[0] = up.map(v => 1.38 * v);
  for (const side of [0, 1]) {
    const o = facing * (side === 0 ? 1 : -1);
    const step = ([x, y], length, a) => [x + length * o * Math.sin(a), y + length * Math.cos(a)];
    p[1 + side] = up.map((v, i) => v + o * shoulder * across[i]);
    p[7 + side] = across.map(v => o * hip * v);
    p[3 + side] = step(p[1 + side], upper, arms[side][0]);
    p[5 + side] = step(p[3 + side], fore, arms[side][1]);
    p[9 + side] = step(p[7 + side], thigh, legs[side][0]);
    p[11 + side] = step(p[9 + side], shin, legs[side][1]);
  }
  return p;
}

export const jointScore = (distance, area, k) => Math.exp(-(distance ** 2) / (2 * area * k ** 2));
export const oks = (guess, truth, area) => {
  const each = truth.map((q, j) => jointScore(Math.hypot(guess[j][0] - q[0], guess[j][1] - q[1]), area, K[j]));
  return { each, mean: each.reduce((a, b) => a + b, 0) / each.length };
};
/** This lesson's stand-in for the person's area. */
export const halfBox = p => (Math.max(...p.map(q => q[0])) - Math.min(...p.map(q => q[0]))) * (Math.max(...p.map(q => q[1])) - Math.min(...p.map(q => q[1]))) / 2;
export const place = (p, x, y, s) => p.map(([a, b]) => [x + s * a, y + s * b]);
