/* Calculations of the segmentation lesson. The labs and the drawings use these functions, and
 * scores.py, losses.py and grow.py compute the same quantities in Python. */

export const NAMES = ['table', 'cloth', 'plate', 'spoon'], LETTERS = ['t', 'c', 'p', 's'], IGNORE = 255;
export const ROWS = 8, COLS = 12;
const grid = f => Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => f(r, c)));
const inside = (r, c, r0, r1, c0, c1) => r >= r0 && r < r1 && c >= c0 && c < c1;

/** The small table: two touching 4 x 4 plates and a spoon one pixel thick. ids: 0 for table and cloth. */
export const truth = {
  y: grid((r, c) => (inside(r, c, 1, 5, 1, 9) ? 2 : inside(r, c, 6, 7, 2, 10) ? 3 : c >= 8 ? 1 : 0)),
  ids: grid((r, c) => (inside(r, c, 1, 5, 1, 5) ? 1 : inside(r, c, 1, 5, 5, 9) ? 2 : inside(r, c, 6, 7, 2, 10) ? 3 : 0)),
};
export const answerA = {
  y: grid((r, c) => (inside(r, c, 1, 5, 1, 4) || inside(r, c, 1, 5, 5, 10) ? 2 : inside(r, c, 6, 7, 2, 5) ? 3 : c >= 8 ? 1 : 0)),
  ids: grid((r, c) => (inside(r, c, 1, 5, 1, 4) ? 1 : inside(r, c, 1, 5, 5, 10) ? 2 : inside(r, c, 6, 7, 2, 5) ? 3 : 0)),
};
export const answerB = {
  y: truth.y.map((row, r) => row.map((v, c) => (v === 3 ? (c >= 8 ? 1 : 0) : v))),
  ids: truth.ids.map(row => row.map(v => (v === 3 ? 0 : v))),
};

/** Shared, true and predicted pixels of every class, with mask IoU and Dice (null: class absent from both). */
export function classScores(t, p, k = 4) {
  return Array.from({ length: k }, (_, cls) => {
    let shared = 0, a = 0, b = 0;
    t.forEach((row, r) => row.forEach((v, c) => { if (v === IGNORE) return; a += v === cls; b += p[r][c] === cls; shared += v === cls && p[r][c] === cls; }));
    const either = a + b - shared;
    return { shared, true: a, predicted: b, either, iou: either ? shared / either : null, dice: a + b ? 2 * shared / (a + b) : null };
  });
}
export function accuracy(t, p) {
  let right = 0, all = 0;
  t.forEach((row, r) => row.forEach((v, c) => { if (v === IGNORE) return; all += 1; right += v === p[r][c]; }));
  return right / all;
}
export const mean = values => { const v = values.filter(x => x !== null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };

/** Panoptic quality per class. A pair needs mask IoU above 0.5; ignored pixels leave the union. */
export function panoptic(t, tIds, p, pIds, k = 4) {
  return Array.from({ length: k }, (_, cls) => {
    const areas = {}, predicted = {}, voids = {}, shared = {};
    t.forEach((row, r) => row.forEach((v, c) => {
      const i = tIds[r][c], j = pIds[r][c], isT = v === cls, isP = p[r][c] === cls;
      if (isT) areas[i] = (areas[i] ?? 0) + 1;
      if (isP) { predicted[j] = (predicted[j] ?? 0) + 1; if (v === IGNORE) voids[j] = (voids[j] ?? 0) + 1; }
      if (isT && isP) shared[`${i}:${j}`] = (shared[`${i}:${j}`] ?? 0) + 1;
    }));
    const ious = [], pairs = [];
    for (const [key, s] of Object.entries(shared)) {
      const [i, j] = key.split(':'), iou = s / (areas[i] + predicted[j] - (voids[j] ?? 0) - s);
      ious.push({ i: Number(i), j: Number(j), iou, pair: iou > 0.5 });
      if (iou > 0.5) pairs.push({ i, j, iou });
    }
    const used = new Set(pairs.map(q => q.j)), tp = pairs.length;
    const extra = Object.keys(predicted).filter(j => !used.has(j) && (voids[j] ?? 0) <= predicted[j] / 2).length, missed = Object.keys(areas).length - tp;
    const down = tp + extra / 2 + missed / 2, sum = pairs.reduce((s, q) => s + q.iou, 0);
    return { ious, tp, extra, missed, sq: tp ? sum / tp : down ? 0 : null, rq: down ? tp / down : null, pq: down ? sum / down : null };
  });
}

/* -------------------------------------------------------------- losses: all pixels at the same probability */

/** Summed pushes on the logits: from the background (down) and from the rare class (up). f: rare share. */
export function pushes(loss, f, p) {
  const s = p * (1 - p);
  if (loss === 'ce') return { down: (1 - f) * p, up: f * (1 - p) };
  if (loss === 'dice') { const U = p + f, S = f * p; return { down: 2 * S / U ** 2 * s * (1 - f), up: (2 * U - 2 * S) / U ** 2 * s * f }; }
  const U = p * p + f, S = f * p; // sum of squares below the line
  return { down: 2 * S * 2 * p / U ** 2 * s * (1 - f), up: (2 * U - 2 * S * 2 * p) / U ** 2 * s * f };
}

/* -------------------------------------------------------------- the row of eight pixels */

/** A glint at `glint`, a handle at `handle`; the coarse row scores "spoon hereabouts" for the half that holds the handle. */
export function trace(handle, glint, skip) {
  const fine = Array.from({ length: 8 }, (_, i) => (i === handle || i === glint ? 8 : 2)), coarse = [0, 1].map(h => (handle !== null && Math.floor(handle / 4) === h ? 1 : 0));
  const up = fine.map((_, i) => coarse[Math.floor(i / 4)]), total = up.map((v, i) => (skip ? 6 * v + fine[i] - 12 : 6 * v - 3));
  return { fine, coarse, up, total, spoon: total.map(v => v > 0) };
}

/* -------------------------------------------------------------- outlines moved by a pixel */

export const area = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
/** Every side of a closed outline moved outwards by d (negative: inwards). */
export function moveOutline(p, d) {
  const n = p.length, turn = Math.sign(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % n]; return s + x * b - a * y; }, 0));
  return p.map((q, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n], unit = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; };
    const e = unit(a, q), f = unit(q, b), n1 = [e[1] * turn, -e[0] * turn], n2 = [f[1] * turn, -f[0] * turn], m = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [q[0] + d * (n1[0] + n2[0]) / Math.max(m, 0.3), q[1] + d * (n1[1] + n2[1]) / Math.max(m, 0.3)];
  });
}
