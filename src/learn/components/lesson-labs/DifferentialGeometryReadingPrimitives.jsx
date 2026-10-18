// Drawing vocabulary for the Differential Geometry reading flow (docs/teaching/math-foundations-reading-flow/visual-vocabulary.md):
// amber = selected object or result, pale neutral = fixed reference, cyan dashed = comparison,
// lavender = θ (polar-angle) direction, rose = φ (longitude) direction. Labels sit on the object.
import { radians } from '../../data/differential-geometry-reading-models.js';
import { flowNumber } from './LessonFlow.jsx';

export const COLOR = {
  amber: '#edc267',
  neutral: '#ded5bf',
  cyan: '#97bfca',
  lavender: '#baa4e8',
  rose: '#dc99ad',
  grid: '#6c675d',
  faint: '#4a463f',
  text: '#ece6d8',
  ink: '#141414',
};

export const num = (value, digits = 6) => flowNumber(value, digits);
export const pts = points => points.map(point => `${point[0].toFixed(2)},${point[1].toFixed(2)}`).join(' ');

// A drawing in the reading flow: no frame or banner; the caption traces its parts and states values.
export function Figure({ id, label, width = 360, height = 240, caption, children, wide = false }) {
  return <figure className={`dgr-figure${wide ? ' dgr-figure--wide' : ''}`} data-mechanism={id}>
    <svg className="dgr-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <title>{label}</title>
      {children}
    </svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// Text with a dark halo so it stays legible over lines.
export function Label({ x, y, children, color = COLOR.text, anchor = 'start', size = 12, weight = 400, italic = false }) {
  return <text x={x} y={y} fill={color} textAnchor={anchor} fontSize={size} fontWeight={weight}
    fontStyle={italic ? 'italic' : undefined} className="dgr-label">{children}</text>;
}

export function Arrow({ from, to, color = COLOR.amber, dashed = false, width = 2.4, head = 8 }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 1e-6) return <circle cx={from[0]} cy={from[1]} r="3" fill={color} />;
  const ux = dx / length, uy = dy / length, size = Math.min(head, length * 0.45);
  const base = [to[0] - size * ux, to[1] - size * uy];
  const tip = [[to[0], to[1]], [base[0] + size * 0.45 * uy, base[1] - size * 0.45 * ux], [base[0] - size * 0.45 * uy, base[1] + size * 0.45 * ux]];
  return <g>
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={width} strokeDasharray={dashed ? '6 4' : undefined} />
    <polygon points={pts(tip)} fill={color} />
  </g>;
}

export function Dot({ at, color = COLOR.amber, r = 4.5, open = false }) {
  return <circle cx={at[0]} cy={at[1]} r={r} fill={open ? COLOR.ink : color} stroke={color} strokeWidth={open ? 2 : 0} />;
}

export function Line({ from, to, color = COLOR.neutral, width = 1.4, dashed = false, dotted = false }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={width}
    strokeDasharray={dashed ? '6 4' : dotted ? '2 4' : undefined} />;
}

export function Path({ points, color = COLOR.neutral, width = 1.6, dashed = false, dotted = false, fill = 'none', opacity }) {
  return <polyline points={pts(points)} fill={fill} stroke={color} strokeWidth={width} opacity={opacity}
    strokeDasharray={dashed ? '6 4' : dotted ? '2 4' : undefined} strokeLinejoin="round" strokeLinecap="round" />;
}

// Orthographic sphere view. Azimuth and elevation place the viewer; depth > 0 is the visible hemisphere.
export function sphereView({ cx = 180, cy = 120, radius = 90, azimuth = 30, elevation = 22 } = {}) {
  const az = radians(azimuth), el = radians(elevation);
  const toward = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
  const right = [-Math.sin(az), Math.cos(az), 0];
  const up = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)];
  const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return {
    cx, cy, radius,
    project: p => [cx + radius * d(p, right), cy - radius * d(p, up)],
    depth: p => d(p, toward),
    // Screen direction of a tangent vector v attached at p, scaled by `length` pixels per unit.
    vector: (p, v, length = radius) => [cx + radius * d(p, right) + length * d(v, right), cy - radius * d(p, up) - length * d(v, up)],
  };
}

// A curve on the sphere drawn solid where it faces the viewer and faint-dotted behind.
export function SphereCurve({ view, points, color = COLOR.neutral, width = 1.6, dashed = false }) {
  const segments = [];
  let current = [], front = null;
  points.forEach(point => {
    const isFront = view.depth(point) >= -1e-9;
    if (front !== null && isFront !== front) {
      segments.push({ front, points: current });
      current = [current[current.length - 1]];
    }
    front = isFront;
    current.push(view.project(point));
  });
  if (current.length) segments.push({ front, points: current });
  return <g>{segments.map((segment, index) => segment.front
    ? <Path key={index} points={segment.points} color={color} width={width} dashed={dashed} />
    : <Path key={index} points={segment.points} color={color} width={1} dotted opacity={0.55} />)}</g>;
}

// Outline plus equator and one meridian as quiet references.
export function SphereOutline({ view, meridians = [0], equator = true }) {
  const circle = (fn, n = 120) => Array.from({ length: n + 1 }, (_, i) => fn((2 * Math.PI * i) / n));
  return <g>
    <circle cx={view.cx} cy={view.cy} r={view.radius} fill="none" stroke={COLOR.grid} strokeWidth="1.3" />
    {equator && <SphereCurve view={view} points={circle(t => [Math.cos(t), Math.sin(t), 0])} color={COLOR.grid} width={1.1} />}
    {meridians.map(longitude => <SphereCurve key={longitude} view={view} color={COLOR.grid} width={1.1}
      points={circle(t => [Math.cos(radians(longitude)) * Math.sin(t), Math.sin(radians(longitude)) * Math.sin(t), Math.cos(t)])} />)}
  </g>;
}

// Great-circle arc from p to q (unit vectors, not antipodal) sampled for drawing.
export function greatArc(p, q, n = 48, extra = 1) {
  const cosine = Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]));
  const angle = Math.acos(cosine) * extra;
  const w = [q[0] - cosine * p[0], q[1] - cosine * p[1], q[2] - cosine * p[2]];
  const length = Math.hypot(...w);
  const e = w.map(value => value / length);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (angle * i) / n;
    return [0, 1, 2].map(k => Math.cos(t) * p[k] + Math.sin(t) * e[k]);
  });
}

// Plot frame mapping data coordinates to an SVG box.
export function plotFrame({ x0, x1, y0, y1, left = 46, right = 340, top = 18, bottom = 200, logX = false, logY = false }) {
  const tx = v => (logX ? Math.log10(v) : v), ty = v => (logY ? Math.log10(v) : v);
  const X = v => left + ((tx(v) - tx(x0)) / (tx(x1) - tx(x0))) * (right - left);
  const Y = v => bottom - ((ty(v) - ty(y0)) / (ty(y1) - ty(y0))) * (bottom - top);
  return { X, Y, left, right, top, bottom };
}

export function Axes({ frame, xLabel, yLabel, xTicks = [], yTicks = [], xFormat = v => num(v, 2), yFormat = v => num(v, 2) }) {
  const { X, Y, left, right, top, bottom } = frame;
  return <g>
    <Line from={[left, bottom]} to={[right, bottom]} color={COLOR.grid} width={1.2} />
    <Line from={[left, bottom]} to={[left, top]} color={COLOR.grid} width={1.2} />
    {xTicks.map(v => <g key={`x${v}`}><Line from={[X(v), bottom]} to={[X(v), bottom + 4]} color={COLOR.grid} />
      <Label x={X(v)} y={bottom + 16} anchor="middle" size={11}>{xFormat(v)}</Label></g>)}
    {yTicks.map(v => <g key={`y${v}`}><Line from={[left - 4, Y(v)]} to={[left, Y(v)]} color={COLOR.grid} />
      <Label x={left - 7} y={Y(v) + 4} anchor="end" size={11}>{yFormat(v)}</Label></g>)}
    {xLabel && <Label x={(left + right) / 2} y={bottom + 32} anchor="middle" size={11.5} color={COLOR.neutral}>{xLabel}</Label>}
    {yLabel && <Label x={left} y={top - 6} size={11.5} color={COLOR.neutral}>{yLabel}</Label>}
  </g>;
}
