/* Geometry for the anatomy kit.  Every shape is a path in the component's own frame;
 * a component is placed with `at` = { x, y, scale, flip, rotate } in the frame of the
 * drawing that uses it (for the lesson canvases: units, inside <Units>). */

const f = v => Math.round(v * 100) / 100;

/** A smooth path through points (Catmull-Rom, drawn as cubic Béziers). */
export function smooth(points, closed = false, tension = 1) {
  const n = points.length;
  if (n < 2) return '';
  const P = i => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), t = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * t)} ${f(p1[1] + (p2[1] - p0[1]) * t)} ${f(p2[0] - (p3[0] - p1[0]) * t)} ${f(p2[1] - (p3[1] - p1[1]) * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

/** Dense points along the Catmull-Rom curve through `points`, with the value of `extra` interpolated. */
export function sample(points, per = 10, closed = false) {
  const n = points.length, out = [];
  const P = i => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < per; k += 1) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const c = j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([c(0), c(1), i + t]);
    }
  }
  if (!closed) out.push([...points[n - 1], n - 1]);
  return out;
}

const lerpAt = (values, s) => {
  const i = Math.min(values.length - 2, Math.max(0, Math.floor(s))), t = s - i;
  return values[i] + (values[i + 1] - values[i]) * t;
};

/** A tube along the curve through `points`: half-widths `left` and `right` at each point
 *  (one list, or two for an uneven outline), with a round cap at the end and optionally at the start. */
export function tube(points, left, right = left, { capEnd = true, capStart = false, per = 12 } = {}) {
  const s = sample(points, per);
  const L = [], R = [];
  s.forEach((q, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    const wl = lerpAt(left, q[2]), wr = lerpAt(right, q[2]);
    L.push([q[0] + nx * wl, q[1] + ny * wl]);
    R.push([q[0] - nx * wr, q[1] - ny * wr]);
  });
  // a half-round end from one side to the other, bulging forwards
  const cap = (from, to) => `A${f(Math.hypot(from[0] - to[0], from[1] - to[1]) / 2)} ${f(Math.hypot(from[0] - to[0], from[1] - to[1]) / 2)} 0 0 0 ${f(to[0])} ${f(to[1])}`;
  const line = pts => pts.map(p => `L${f(p[0])} ${f(p[1])}`).join('');
  const Rr = R.slice().reverse();
  let d = `M${f(L[0][0])} ${f(L[0][1])}${line(L.slice(1))}`;
  d += capEnd ? cap(L[L.length - 1], R[R.length - 1]) : `L${f(R[R.length - 1][0])} ${f(R[R.length - 1][1])}`;
  d += line(Rr.slice(1));
  d += capStart ? cap(R[0], L[0]) : '';
  return `${d}Z`;
}

/** The points of `points` moved sideways by d (positive: to the left of the direction of travel, y downwards). */
export function offset(points, d) {
  return points.map((q, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    return [q[0] + d * dy / n, q[1] - d * dx / n];
  });
}

/** Points of an ellipse (angles in degrees, y downwards). */
export function ellipse(cx, cy, rx, ry, a0 = 0, a1 = 360, n = 36, tilt = 0) {
  const c = Math.cos(tilt * Math.PI / 180), s = Math.sin(tilt * Math.PI / 180);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, x = rx * Math.cos(a), y = ry * Math.sin(a);
    return [cx + x * c - y * s, cy + x * s + y * c];
  });
}

export const poly = (points, closed = false) => points.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('') + (closed ? 'Z' : '');

/** The SVG transform of a placement. */
export function transform({ x = 0, y = 0, scale = 1, flip = false, rotate = 0 } = {}) {
  return `translate(${f(x)} ${f(y)})${rotate ? ` rotate(${rotate})` : ''} scale(${flip ? -scale : scale} ${scale})`;
}

/** A point of a component's frame, in the frame of the drawing that placed it. */
export function place([px, py], { x = 0, y = 0, scale = 1, flip = false, rotate = 0 } = {}) {
  const sx = (flip ? -px : px) * scale, sy = py * scale, r = rotate * Math.PI / 180;
  return [x + sx * Math.cos(r) - sy * Math.sin(r), y + sx * Math.sin(r) + sy * Math.cos(r)];
}
