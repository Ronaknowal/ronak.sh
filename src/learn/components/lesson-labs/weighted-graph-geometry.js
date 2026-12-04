// Geometry for the weighted-graph drawings: edge curves and weight-box placement.
// Plain module (no React) so placement can be tested over many editor graphs.
export const DRAW_WIDTH = 340;
export const VERTEX_RADIUS = 20;
/** One fixed layout for every lab: a left vertex, two columns of two, and a right vertex. */
export const LAB_POSITIONS = Object.freeze([[32, 112], [132, 38], [132, 186], [228, 38], [228, 186], [308, 112]]);
export const LAB_HEIGHT = 224;
const R = VERTEX_RADIUS;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export function quad(a, c, b, t) {
  const s = 1 - t;
  return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]];
}
/** Does the segment p→q meet the rectangle? (Liang–Barsky clipping.) */
function segmentHitsBox([x1, y1], [x2, y2], box) {
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - box.x0], [dx, box.x1 - x1], [-dy, y1 - box.y0], [dy, box.y1 - y1]]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
  }
  return true;
}
export const polylineHitsBox = (points, box) => points.some((point, index) => index > 0 && segmentHitsBox(points[index - 1], point, box));
export const boxesOverlap = (a, b, gap = 2) => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap;
export const textWidth = (text, size = 13) => String(text).length * size * 0.62;

/** Curve, trimmed endpoints and samples for each edge. Reciprocal directed edges bend apart;
 * an edge whose straight line passes close to another vertex bends away from it. */
export function edgeGeometry(edges, positions, directed = true) {
  return edges.map(edge => {
    const [x1, y1] = positions[edge.u];
    const [x2, y2] = positions[edge.v];
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
    const nx = -dy / length, ny = dx / length;
    const reciprocal = directed && edges.some(other => other.u === edge.v && other.v === edge.u);
    let bend = reciprocal ? 26 : 0;
    if (!reciprocal) {
      positions.forEach(([px, py], vertex) => {
        if (vertex === edge.u || vertex === edge.v) return;
        const along = ((px - x1) * dx + (py - y1) * dy) / (length * length);
        const side = (px - x1) * nx + (py - y1) * ny;
        if (along > 0.05 && along < 0.95 && Math.abs(side) < R + 18) bend = -Math.sign(side || 1) * Math.max(30, 2.5 * (R + 18 - Math.abs(side)));
      });
    }
    const c = [(x1 + x2) / 2 + nx * bend, (y1 + y2) / 2 + ny * bend];
    const first = Math.hypot(c[0] - x1, c[1] - y1) || 1;
    const last = Math.hypot(x2 - c[0], y2 - c[1]) || 1;
    const a = [x1 + (c[0] - x1) / first * (R + 1), y1 + (c[1] - y1) / first * (R + 1)];
    const endGap = directed ? R + 7 : R + 1;
    const b = [x2 - (x2 - c[0]) / last * endGap, y2 - (y2 - c[1]) / last * endGap];
    const point = t => quad(a, c, b, t);
    const normal = t => {
      const tx = 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]);
      const ty = 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
      const n = Math.hypot(tx, ty) || 1;
      return [-ty / n, tx / n];
    };
    return { edge, a, b, c, point, normal, samples: Array.from({ length: 33 }, (_, index) => point(index / 32)) };
  });
}

const STEPS = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.2, 0.8, 0.15, 0.85];
/**
 * Put each weight box on its own edge (or, when the edge is crowded, just beside it with a short
 * leader) where it covers no vertex and no other box, and as few other strokes as possible.
 * Several passes let earlier boxes move once later ones are known. Deterministic.
 */
export function placeWeightLabels(geometry, texts, positions, count, { width = DRAW_WIDTH, height = LAB_HEIGHT, obstacles = [] } = {}) {
  const sizes = texts.map(text => [textWidth(text) + 9, 19]);
  const candidates = geometry.map((item, index) => {
    const [w, h] = sizes[index];
    const list = [];
    for (const t of STEPS) {
      const [px, py] = item.point(t);
      const [nx, ny] = item.normal(t);
      for (const offset of [0, 1, -1, 2, -2]) {
        const shift = offset ? Math.sign(offset) * (Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2 + 3 + (Math.abs(offset) - 1) * 10) : 0;
        const x = px + nx * shift, y = py + ny * shift;
        const box = { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
        let base = Math.abs(t - 0.5) * 3 + Math.abs(offset) * 6;
        if (box.x0 < 0 || box.x1 > width || box.y0 < 0 || box.y1 > height) base += 60;
        for (let vertex = 0; vertex < count; vertex += 1) {
          const [vx, vy] = positions[vertex];
          if (Math.hypot(vx - clamp(vx, box.x0, box.x1), vy - clamp(vy, box.y0, box.y1)) < R + 2) base += 100;
        }
        geometry.forEach((other, otherIndex) => {
          if (otherIndex === index) {
            if (offset && polylineHitsBox(other.samples, box)) base += 30;
          } else if (polylineHitsBox(other.samples, box)) base += 8;
        });
        obstacles.forEach(points => {
          if (polylineHitsBox(points, box)) base += 8;
        });
        list.push({ x, y, w, h, t, offset, anchor: [px, py], box, base });
      }
    }
    return list;
  });
  const chosen = candidates.map(() => null);
  const score = (index, candidate) => candidate.base + chosen.reduce((sum, other, otherIndex) => sum + (other && otherIndex !== index && boxesOverlap(candidate.box, other.box) ? 100 : 0), 0);
  for (let pass = 0; pass < 4; pass += 1) {
    candidates.forEach((list, index) => {
      let best = null, bestScore = Infinity;
      for (const candidate of list) {
        const value = score(index, candidate);
        if (value < bestScore) { best = candidate; bestScore = value; }
      }
      chosen[index] = best;
    });
  }
  return chosen;
}
