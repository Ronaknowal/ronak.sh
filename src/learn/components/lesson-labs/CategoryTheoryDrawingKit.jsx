import { useId } from 'react';

// Drawing vocabulary for the Category Theory lesson (module: docs/teaching/math-foundations-reading-flow/visual-vocabulary.md).
// pale  = fixed structure (objects, every arrow of a function)
// amber = the traced element or route under attention, and results
// cyan dashed = the comparison route in a commuting square
// dotted = an auxiliary construction (functor mapping arrows, a mediator still to be found)
export const ink = Object.freeze({
  pale: '#ded5bf',
  faint: '#77736b',
  amber: '#edc267',
  cyan: '#97bfca',
  text: '#dfdcd5',
  muted: '#aaa59b',
  rose: '#e79584'
});

// A figure: the SVG drawing, its caption and an optional text equivalent list.
// `narrow` ({ viewBox, children, maxWidth }) is a second composition of the same drawing, stacked into a
// narrower viewBox. It replaces the wide one when the figure is narrow relative to its text size
// (a phone, or 768 px with 200 % text), so labels stay large instead of shrinking with a wide viewBox.
export function CtFigure({ id, label, viewBox, children, caption, after, maxWidth = 640, className = '', narrow }) {
  return <figure className={`ct-figure ${className}`.trim()} data-mechanism={id} data-ct-drawing={id}>
    <div className={narrow ? 'ct-canvas ct-canvas--wide' : 'ct-canvas'} style={{ maxWidth }}>
      <svg viewBox={viewBox} role="img" aria-label={label}>{children}</svg>
    </div>
    {narrow && <div className="ct-canvas ct-canvas--narrow" style={{ maxWidth: narrow.maxWidth ?? '17em' }}>
      <svg viewBox={narrow.viewBox} role="img" aria-label={label}>{narrow.children}</svg>
    </div>}
    {after}
    {caption && <figcaption>{subscripts(caption)}</figcaption>}
  </figure>;
}

// Arrowhead markers. Each SVG gets its own ids so several drawings can share a page.
export function useMarkers() {
  const base = useId().replace(/:/g, '');
  const ids = { pale: `${base}p`, amber: `${base}a`, cyan: `${base}c`, faint: `${base}f`, rose: `${base}r` };
  const defs = <defs>{Object.entries(ids).map(([tone, markerId]) => <marker key={tone} id={markerId} viewBox="0 0 10 10"
    refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0 0L10 5L0 10Z" fill={ink[tone]} />
  </marker>)}</defs>;
  return { defs, url: tone => `url(#${ids[tone]})` };
}

// Path from (x1, y1) to (x2, y2), shortened by r1 and r2 at the ends, bent sideways by `bend`.
export function arrowPath(x1, y1, x2, y2, { bend = 0, r1 = 0, r2 = 0 } = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const sx = x1 + ux * r1;
  const sy = y1 + uy * r1;
  const ex = x2 - ux * r2;
  const ey = y2 - uy * r2;
  if (!bend) return `M${sx} ${sy}L${ex} ${ey}`;
  const cx = (sx + ex) / 2 - uy * bend;
  const cy = (sy + ey) / 2 + ux * bend;
  return `M${sx} ${sy}Q${cx} ${cy} ${ex} ${ey}`;
}

// "η_A = reverse" → η with subscript A. A subscript runs to the next space, comma, = or bracket.
export function rich(label) {
  if (typeof label !== 'string' || !label.includes('_')) return label;
  const parts = [];
  const pattern = /_([^\s,=()[\]]+)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(label))) {
    parts.push(label.slice(last, match.index));
    parts.push(<tspan key={match.index} baselineShift="sub" fontSize="0.78em">{match[1]}</tspan>);
    last = match.index + match[0].length;
  }
  parts.push(label.slice(last));
  return parts;
}

// The HTML counterpart of rich(), for prose and captions: "id_A" → id with subscript A.
// A subscript is the run of letters/digits after an underscore that follows a visible character.
export function subscripts(text) {
  if (typeof text !== 'string' || !text.includes('_')) return text;
  const parts = [];
  const pattern = /(?<=\S)_([A-Za-z0-9ℕ•∅]+)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(text))) {
    parts.push(text.slice(last, match.index));
    parts.push(<sub key={match.index}>{match[1]}</sub>);
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return parts;
}

const dashFor = style => style === 'dashed' ? '7 5' : style === 'dotted' ? '2 5' : undefined;

export function Arrow({ from, to, tone = 'pale', style = 'solid', bend = 0, r1 = 0, r2 = 0, width = 1.8, markers, label, labelAt = 0.5, labelOffset = -9, anchor = 'middle' }) {
  const d = arrowPath(from[0], from[1], to[0], to[1], { bend, r1, r2 });
  const t = labelAt;
  const mx = from[0] + (to[0] - from[0]) * t;
  const my = from[1] + (to[1] - from[1]) * t;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const nx = -(to[1] - from[1]) / length;
  const ny = (to[0] - from[0]) / length;
  return <g>
    <path d={d} fill="none" stroke={ink[tone]} strokeWidth={width} strokeDasharray={dashFor(style)}
      strokeLinecap="round" markerEnd={markers.url(tone)} />
    {label && <text x={mx + nx * (labelOffset + bend / 2)} y={my + ny * (labelOffset + bend / 2)} textAnchor={anchor}
      className="ct-label" fill={tone === 'faint' ? ink.muted : ink[tone] === ink.pale ? ink.text : ink[tone]}>{rich(label)}</text>}
  </g>;
}

export function Dot({ x, y, r = 13, label, tone = 'pale', filled = false, textTone }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={filled ? ink[tone] : '#171717'} stroke={ink[tone]} strokeWidth={filled ? 0 : 1.8} />
    {label !== undefined && <text x={x} y={y + 5} textAnchor="middle" className="ct-label"
      fill={filled ? '#171717' : (textTone ? ink[textTone] : ink.text)}>{label}</text>}
  </g>;
}

export function Tag({ x, y, children, tone = 'text', anchor = 'middle', size = 'normal' }) {
  return <text x={x} y={y} textAnchor={anchor} className={size === 'small' ? 'ct-label ct-label--small' : 'ct-label'}
    fill={ink[tone] || ink.text}>{rich(children)}</text>;
}

// An object drawn as a labelled box (for categories whose objects are sets or types).
export function ObjectBox({ x, y, width = 92, height = 34, label, tone = 'pale', style = 'solid' }) {
  return <g>
    <rect x={x - width / 2} y={y - height / 2} width={width} height={height} rx="6" fill="#171717"
      stroke={ink[tone]} strokeWidth="1.6" strokeDasharray={dashFor(style)} />
    <text x={x} y={y + 5} textAnchor="middle" className="ct-label" fill={tone === 'pale' ? ink.text : ink[tone]}>{rich(label)}</text>
  </g>;
}

// A rounded region naming a category.
export function Region({ x, y, width, height, label }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="14" fill="none" stroke={ink.faint} strokeWidth="1.2" />
    <text x={x + 10} y={y + 20} className="ct-label ct-label--small" fill={ink.muted}>{label}</text>
  </g>;
}
