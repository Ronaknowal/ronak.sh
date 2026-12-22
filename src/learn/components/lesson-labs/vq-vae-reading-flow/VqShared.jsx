import { L, R, T, ink } from '../vae-reading-flow/VaeShared.jsx';

/* Helpers shared by the VQ-VAE drawings. Drawings use the VAE lesson's primitives (units of a
 * tenth of the label size) and its colour roles: inputs cyan, learned values amber, computed
 * values violet, gradients orange. A codebook row is learned, so it is amber; an encoder output
 * and an index are computed, so they are violet. */

export const quarterHue = ['#7dd5e9', '#e9c060', '#d784dc', '#ef7d62'];
export const quarterName = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/** A plot frame mapping data coordinates to drawing units. */
export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom, x0, x1, y0, y1 };
}

/** Width of a label in drawing units: a label is 10 units tall and each character about 6.4 wide. */
export const textWidth = text => String(text).length * 6.4 + 4;

/** The box of a label whose baseline is at (x, y). */
export function labelBox(x, y, anchor, text) {
  const w = textWidth(text), x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return [x0, x0 + w, y - 10, y + 3];
}

const overlap = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];

/** Does the segment from p to q pass through the rectangle r = [x0, x1, y0, y1]? */
export function segmentHits([x1, y1], [x2, y2], r, pad = 1.5) {
  const [a, b, c, d] = [r[0] - pad, r[1] + pad, r[2] - pad, r[3] + pad];
  const inside = (x, y) => x >= a && x <= b && y >= c && y <= d;
  if (inside(x1, y1) || inside(x2, y2)) return true;
  const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.5));
  for (let i = 1; i < n; i += 1) { const t = i / n; if (inside(x1 + t * (x2 - x1), y1 + t * (y2 - y1))) return true; }
  return false;
}

/**
 * Places labels beside their own marks. Each item is { x, y, text, slots }: (x, y) is the mark and
 * slots a list of [dx, dy, anchor] tried in order, all close to the mark. A slot is taken when the
 * label's measured box stays inside `frame`, crosses no segment of `lines`, covers no rectangle of
 * `marks` and overlaps no label already placed. A label is never dropped: if no slot is free it
 * takes the slot that crosses the fewest obstacles, still beside its own mark.
 */
export function placeLabels(items, { lines = [], marks = [], frame }) {
  const placed = [];
  return items.map(item => {
    let best = null;
    for (const [dx, dy, anchor] of item.slots) {
      const x = item.x + dx, y = item.y + dy, r = labelBox(x, y, anchor, item.text);
      let cost = 0;
      if (frame && (r[0] < frame[0] || r[1] > frame[1] || r[2] < frame[2] || r[3] > frame[3])) cost += 100;
      cost += 10 * placed.filter(p => overlap(p, r)).length;
      cost += 3 * marks.filter(m => m !== item.own && overlap(m, r)).length;
      cost += 3 * lines.filter(([p, q]) => segmentHits(p, q, r)).length;
      if (!best || cost < best.cost) best = { x, y, anchor, r, cost };
      if (cost === 0) break;
    }
    placed.push(best.r);
    return { ...item, x: best.x, y: best.y, anchor: best.anchor, cost: best.cost };
  });
}

/** Slots on rings around a mark, nearest first: eight directions at each radius. */
export const rings = (radii = [8, 14, 22, 30]) => radii.flatMap(r => [[r, 3.6, 'start'], [-r, 3.6, 'end'], [0, -r + 2, 'middle'], [0, r + 8, 'middle'],
  [0.7 * r, -0.7 * r + 2, 'start'], [-0.7 * r, -0.7 * r + 2, 'end'], [0.7 * r, 0.7 * r + 8, 'start'], [-0.7 * r, 0.7 * r + 8, 'end']]);

/** Slots around a mark of radius `gap`: right, left, above, below, then the four corners. */
export const around = (gap = 6) => [[gap, 3.6, 'start'], [-gap, 3.6, 'end'], [0, -gap - 1, 'middle'], [0, gap + 10, 'middle'],
  [gap, -gap, 'start'], [-gap, -gap, 'end'], [gap, gap + 9, 'start'], [-gap, gap + 9, 'end']];

/** A labelled box for a step of a computation graph. */
export function NodeBox({ x, y, w = 34, h = 18, c, text = ink.text, children }) {
  return <g><R x={x - w / 2} y={y - h / 2} w={w} h={h} c={c} /><T x={x} y={y + 3.6 - (h - 18) / 4} c={text}>{children}</T></g>;
}

/** Corners of a convex polygon clipped to the half-plane where row k is nearer than row j. */
function clipHalf(poly, a, b) {
  // keep points p with |p - a|^2 <= |p - b|^2, i.e. (b - a) . p <= (|b|^2 - |a|^2) / 2
  const nx = b[0] - a[0], ny = b[1] - a[1], c = (b[0] ** 2 + b[1] ** 2 - a[0] ** 2 - a[1] ** 2) / 2;
  const side = p => nx * p[0] + ny * p[1] - c;
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) { const t = sp / (sp - sq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  });
  return out;
}

/** The cell of each row (points nearer to it than to any other row) inside the square of half-width `reach`. */
export function cells(rows, reach) {
  return rows.map((a, k) => rows.reduce((poly, b, j) => (j === k || poly.length === 0 ? poly : clipHalf(poly, a, b)), [[-reach, -reach], [reach, -reach], [reach, reach], [-reach, reach]]));
}

/** Edges shared by two cells, as segments in data coordinates (each edge once). */
export function cellEdges(rows, reach) {
  const out = [];
  cells(rows, reach).forEach(poly => poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const onFrame = (Math.abs(p[0]) > reach - 1e-9 && Math.abs(q[0] - p[0]) < 1e-9) || (Math.abs(p[1]) > reach - 1e-9 && Math.abs(q[1] - p[1]) < 1e-9);
    if (onFrame || Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9) return;
    if (!out.some(([u, v]) => Math.hypot(u[0] - q[0], u[1] - q[1]) + Math.hypot(v[0] - p[0], v[1] - p[1]) < 1e-6)) out.push([p, q]);
  }));
  return out;
}

/** A short line segment in drawing units. */
export const Seg = ({ p, q, c = ink.line, sw = 1, dash }) => <L plain c={c} sw={sw} dash={dash} p={[p, q]} />;
