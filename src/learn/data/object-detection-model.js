// Exact arithmetic of the object detection lesson, shared by its drawings and labs.
// The same rules are in public/learn-code/object-detection (boxes.py, assign.py, suppress.py, ap.py).

export const area = b => (b[2] - b[0]) * (b[3] - b[1]);
export const move = (b, dx, dy) => [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy];

/** Shared area, joined area, enclosing area, IoU and GIoU of two boxes [x1, y1, x2, y2]. */
export function agree(a, b) {
  const wide = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), high = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const shared = wide * high, joined = area(a) + area(b) - shared;
  const around = (Math.max(a[2], b[2]) - Math.min(a[0], b[0])) * (Math.max(a[3], b[3]) - Math.min(a[1], b[1]));
  return { shared, joined, around, iou: shared / joined, giou: shared / joined - (around - joined) / around };
}
export const iou = (a, b) => agree(a, b).iou;

export const boxLosses = {
  L1: (p, t) => p.reduce((s, v, i) => s + Math.abs(v - t[i]), 0) / 128,
  '1 − IoU': (p, t) => 1 - agree(p, t).iou,
  '1 − GIoU': (p, t) => 1 - agree(p, t).giou,
};
/** The step that lowers a loss fastest, for each side of the predicted box: minus the slope. */
export function pull(loss, p, t) {
  const h = 1e-4;
  return p.map((_, i) => { const a = [...p], b = [...p]; a[i] += h; b[i] -= h; const d = -(loss(a, t) - loss(b, t)) / (2 * h); return Math.abs(d) < 1e-9 ? 0 : d; });
}

/* ------------------------------------------------------------ places and assignment */

export const SIDE = 128;
const grid = s => Array.from({ length: (SIDE / s) ** 2 }, (_, i) => ({ x: ((i % (SIDE / s)) + 0.5) * s, y: (Math.floor(i / (SIDE / s)) + 0.5) * s, stride: s }));
export const fine = grid(8), coarse = grid(16);
const LARGE = 30;

/** For each place, the index of the object it learns, or -1.
 *  centre: only the place whose cell holds the centre. near: inside the box and within 1.5 strides of its centre.
 *  A place wanted by several objects goes to the smallest box. With two grids, the longer side decides the grid. */
export function assign(boxes, { places = fine, rule = 'near', twoGrids = false } = {}) {
  return places.map(p => {
    let owner = -1;
    boxes.forEach((b, j) => {
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, away = Math.max(Math.abs(p.x - cx), Math.abs(p.y - cy));
      if (twoGrids && (p.stride === 16) !== (Math.max(b[2] - b[0], b[3] - b[1]) >= LARGE)) return;
      const holds = Math.floor(cx / p.stride) === Math.floor(p.x / p.stride) && Math.floor(cy / p.stride) === Math.floor(p.y / p.stride);
      const wants = rule === 'centre' ? holds : holds || (p.x > b[0] && p.x < b[2] && p.y > b[1] && p.y < b[3] && away < 1.5 * p.stride);
      if (wants && (owner < 0 || area(b) < area(boxes[owner]))) owner = j;
    });
    return owner;
  });
}

/* ------------------------------------------------------------ suppression, matching, average precision */

/** rows: [score, class, x1, y1, x2, y2]. Returns the indices kept, best first. limit null: keep all. */
export function suppress(rows, limit) {
  const order = rows.map((_, i) => i).sort((a, b) => rows[b][0] - rows[a][0] || a - b);
  if (limit === null) return order;
  const kept = [];
  order.forEach(i => { if (!kept.some(k => rows[k][1] === rows[i][1] && iou(rows[k].slice(2), rows[i].slice(2)) > limit)) kept.push(i); });
  return kept;
}

/** Ranked rows against truths: 'right', 'duplicate' or 'wrong' for each row, and the truths found. */
export function judge(rows, order, boxes, kinds, level = 0.5) {
  const used = new Set();
  const names = order.map(i => {
    let best = -1, most = 0, any = false;
    boxes.forEach((b, j) => {
      if (kinds[j] !== rows[i][1]) return;
      const v = iou(rows[i].slice(2), b);
      if (v >= level) any = true;
      if (!used.has(j) && v > most) { most = v; best = j; }
    });
    if (most >= level) { used.add(best); return 'right'; }
    return any ? 'duplicate' : 'wrong';
  });
  return { names, found: used };
}

export const COST = [[0.2, 1.5, 1.6, 1.4], [1.8, 0.3, 0.4, 1.5], [1.7, 0.5, 1.3, 1.6]];
const total = (cost, way) => way.reduce((s, slot, i) => s + cost[i][slot], 0);
export function cheapestFirst(cost) {
  const way = [-1, -1, -1], order = [];
  for (let step = 0; step < 3; step++) {
    let best = null;
    cost.forEach((row, i) => { if (way[i] < 0) row.forEach((v, j) => { if (!way.includes(j) && (!best || v < cost[best[0]][best[1]] - 1e-9)) best = [i, j]; }); });
    way[best[0]] = best[1]; order.push(best[0]);
  }
  return { way, order, total: total(cost, way) };
}
export function bestTotal(cost) {
  let best = null;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) {
    if (a === b || b === c || a === c) continue;
    const t = total(cost, [a, b, c]);
    if (!best || t < best.total - 1e-9) best = { way: [a, b, c], total: t };
  }
  return best;
}

/** Recall and precision after each ranked row, and three areas under them. */
export function averagePrecision(hits, objects) {
  let right = 0;
  const points = hits.map((h, i) => { right += h ? 1 : 0; return { recall: right / objects, precision: right / (i + 1) }; });
  const envelope = points.map((_, i) => Math.max(...points.slice(i).map(p => p.precision)));
  const steps = points.reduce((s, p, i) => s + (p.recall - (i ? points[i - 1].recall : 0)) * p.precision, 0);
  const under = points.reduce((s, p, i) => s + (p.recall - (i ? points[i - 1].recall : 0)) * envelope[i], 0);
  let sum = 0;
  for (let r = 0; r <= 100; r++) { const k = points.findIndex(p => p.recall >= r / 100 - 1e-9); if (k >= 0) sum += envelope[k]; }
  return { points, envelope, steps, under, at101: sum / 101 };
}
