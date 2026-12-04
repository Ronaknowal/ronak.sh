import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './perceptron-canvas.css';

/* Drawing primitives for the neuron lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with a viewBox.
 * Labels carry a dark halo and are placed by testing candidate positions against the
 * drawing's lines, marks, shaded regions and other labels.
 * Colour roles follow the Deep Learning visual vocabulary:
 *   given data and inputs cyan, learned parameters amber, computed values violet,
 *   operations neutral outline, forward flow grey, gradients orange dashed. */

export const ink = {
  data: '#7dd5e9', dataFill: '#0f2226',
  param: '#e8c36f', paramFill: '#2a2111',
  computed: '#c7a5ee', computedFill: '#1d1830',
  grad: '#f0a36b',
  pos: '#e8c36f', neg: '#83b4e8',
  op: '#f3eee2', text: '#e2ded6', muted: '#b9b5af', axis: '#8d8880', faint: '#55524c',
  trace: '#ffffff', ground: '#111111',
};

/** Label size in CSS pixels: never below 13 px, up to 0.72 of the reader's text size
 * when the drawing is wide enough to hold it. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.72 * rem, width / 24));
/** Advance of a label in the drawing font, measured once per text and size (bold, so a
 * box never undershoots the glyphs); an estimate when no canvas is available. */
let measurer = null;
const widths = new Map();
export const textWidth = (text, fs) => {
  const key = `${fs}|${text}`;
  if (widths.has(key)) return widths.get(key);
  let w = String(text).length * 0.6 * fs + 2;
  try {
    if (!measurer && typeof document !== 'undefined') measurer = document.createElement('canvas').getContext('2d');
    if (measurer) { measurer.font = `600 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`; w = measurer.measureText(String(text)).width * 1.06 + 3; }
  } catch { /* keep the estimate */ }
  widths.set(key, w);
  return w;
};

export function useMeasure(maxWidth = Infinity) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, rem: 16 });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, Math.min(maxWidth, ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    update();
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, [maxWidth]);
  return { ref, ...size };
}

/** A drawing at its measured width. `height(width, fs)` and `children({ width, height, fs })`
 * lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = 640, className = '', labelledBy }) {
  const { ref, width, rem } = useMeasure(maxWidth);
  const fs = labelSize(width || 320, rem);
  const ready = width > 0;
  const h = ready ? Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height)) : 1;
  return <div ref={ref} className={`pn-canvas ${className}`.trim()}>
    {ready && <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>}
  </div>;
}

/** A text label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, size, className = '' }) {
  return <text className={`pn-label ${className}`.trim()} x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  const head = (name, colour) => <marker id={`${id}-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 Z" fill={colour} stroke="none" />
  </marker>;
  return <defs>{head('fwd', ink.axis)}{head('grad', ink.grad)}{head('param', ink.param)}{head('text', ink.text)}</defs>;
}

/* ------------------------------------------------------------ label placement */

/** Box of a label whose baseline starts (or centres, or ends) at x. */
export function boxOf(x, y, text, fs, anchor = 'start') {
  const w = textWidth(text, fs);
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return { x0, x1: x0 + w, y0: y - 1.02 * fs, y1: y + 0.4 * fs };
}
const grow = (b, p) => ({ x0: b.x0 - p, x1: b.x1 + p, y0: b.y0 - p, y1: b.y1 + p });
const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const inside = (a, b) => a.x0 >= b.x0 && a.x1 <= b.x1 && a.y0 >= b.y0 && a.y1 <= b.y1;

// Liang–Barsky: does segment p→q touch box b?
function segmentHits(p, q, b) {
  let t0 = 0, t1 = 1;
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const edges = [[-dx, p[0] - b.x0], [dx, b.x1 - p[0]], [-dy, p[1] - b.y0], [dy, b.y1 - p[1]]];
  for (const [pp, qq] of edges) {
    if (pp === 0) { if (qq < 0) return false; continue; }
    const r = qq / pp;
    if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}

/** Obstacles: lines (polylines in px with their stroke width), boxes (marks and placed
 * labels), regions (shaded shapes a label must sit wholly inside or wholly outside of)
 * and bounds (a box every label must stay within). */
export function collides(box, { lines = [], boxes = [], regions = [], bounds }, pad = 3) {
  if (bounds && !inside(box, bounds)) return true;
  for (const line of lines) {
    const g = grow(box, pad + (line.width || 2) / 2);
    const pts = line.points;
    for (let i = 1; i < pts.length; i++) if (segmentHits(pts[i - 1], pts[i], g)) return true;
  }
  for (const b of boxes) if (overlaps(grow(box, pad), b)) return true;
  for (const r of regions) if (overlaps(box, r) && !inside(box, r)) return true;
  return false;
}

/** Try candidate positions [dx, dy, anchor] around an anchor point; the first that hits
 * nothing wins. The winner is added to `obstacles.boxes` so later labels avoid it. */
export function place(text, at, candidates, fs, obstacles, accept = () => true) {
  for (const [dx, dy, anchor = 'start'] of candidates) {
    const x = at[0] + dx, y = at[1] + dy, box = boxOf(x, y, text, fs, anchor);
    if (accept(box) && !collides(box, obstacles)) { obstacles.boxes.push(box); return { x, y, anchor, ok: true }; }
  }
  // Fallback: the free spot nearest the anchor on a fine grid inside the bounds.
  const b = obstacles.bounds;
  if (b) {
    const spots = [];
    const w = textWidth(text, fs);
    for (let y = b.y0 + 1.02 * fs; y <= b.y1 - 0.4 * fs; y += 0.25 * fs) for (let x = b.x0; x + w <= b.x1; x += 0.25 * fs) {
      const cx = x + w / 2, cy = y - 0.3 * fs;
      spots.push([Math.hypot(cx - at[0], cy - at[1]), x, y]);
    }
    spots.sort((p, q) => p[0] - q[0]);
    for (const [, x, y] of spots) {
      const box = boxOf(x, y, text, fs, 'start');
      if (accept(box) && !collides(box, obstacles)) { obstacles.boxes.push(box); return { x, y, anchor: 'start', ok: true }; }
    }
  }
  const [dx, dy, anchor = 'start'] = candidates[0];
  const box = boxOf(at[0] + dx, at[1] + dy, text, fs, anchor);
  obstacles.boxes.push(box);
  return { x: at[0] + dx, y: at[1] + dy, anchor, ok: false };
}

/** Candidates around a point at increasing distances: right, left, above, below, diagonals. */
export function around(fs, r = 0.5 * fs) {
  const out = [];
  for (const k of [1, 1.8, 2.8, 4]) {
    const d = r * k, up = -d - 0.15 * fs, down = d + 0.85 * fs;
    out.push([d + 2, 0.3 * fs, 'start'], [-d - 2, 0.3 * fs, 'end'], [0, up, 'middle'], [0, down, 'middle'],
      [d, up, 'start'], [-d, up, 'end'], [d, down, 'start'], [-d, down, 'end']);
  }
  return out;
}

/** Clip a polyline to a box, returning the visible pieces. */
export function clipPolyline(points, b) {
  const pieces = [];
  let current = [];
  for (let i = 1; i < points.length; i++) {
    let [x0, y0] = points[i - 1], [x1, y1] = points[i];
    let t0 = 0, t1 = 1, ok = true;
    const dx = x1 - x0, dy = y1 - y0;
    for (const [p, q] of [[-dx, x0 - b.x0], [dx, b.x1 - x0], [-dy, y0 - b.y0], [dy, b.y1 - y0]]) {
      if (p === 0) { if (q < 0) { ok = false; break; } continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) { ok = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { ok = false; break; } if (r < t1) t1 = r; }
    }
    if (!ok) { if (current.length > 1) pieces.push(current); current = []; continue; }
    const a = [x0 + t0 * dx, y0 + t0 * dy], c = [x0 + t1 * dx, y0 + t1 * dy];
    if (!current.length || t0 > 0) { if (current.length > 1) pieces.push(current); current = [a]; }
    current.push(c);
    if (t1 < 1) { pieces.push(current); current = []; }
  }
  if (current.length > 1) pieces.push(current);
  return pieces;
}
export const pathOf = points => points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/** Half-plane w1 x + w2 y + b > 0 clipped to [xlo, xhi] × [ylo, yhi]; returns polygon vertices. */
export function halfPlane(w1, w2, b, [xlo, xhi], [ylo, yhi]) {
  const square = [[xlo, ylo], [xhi, ylo], [xhi, yhi], [xlo, yhi]];
  const value = ([x, y]) => w1 * x + w2 * y + b;
  const out = [];
  square.forEach((point, i) => {
    const next = square[(i + 1) % 4], a = value(point), c = value(next);
    if (a > 0) out.push(point);
    if ((a > 0) !== (c > 0) && a !== c) {
      const t = a / (a - c);
      out.push([point[0] + t * (next[0] - point[0]), point[1] + t * (next[1] - point[1])]);
    }
  });
  return out;
}
/** The part of the line w1 x + w2 y + b = 0 inside the window, or []. */
export function lineInWindow(w1, w2, b, [xlo, xhi], [ylo, yhi]) {
  if (w1 === 0 && w2 === 0) return [];
  const points = [];
  if (w2 !== 0) [xlo, xhi].forEach(x => { const y = -(w1 * x + b) / w2; if (y >= ylo - 1e-9 && y <= yhi + 1e-9) points.push([x, y]); });
  if (w1 !== 0) [ylo, yhi].forEach(y => { const x = -(w2 * y + b) / w1; if (x >= xlo - 1e-9 && x <= xhi + 1e-9) points.push([x, y]); });
  const unique = points.filter((p, i) => points.findIndex(q => Math.abs(q[0] - p[0]) < 1e-9 && Math.abs(q[1] - p[1]) < 1e-9) === i);
  return unique.length >= 2 ? unique.slice(0, 2) : [];
}

/** Layout of a plane with equal units on both axes: ticks, axis lines and axis names.
 * Returns pixel maps, the plot box and the drawing height. */
export function planeLayout({ width, fs, x, y, xTicks, yTicks, maxUnit = Infinity, maxPlotHeight = Infinity, tickFormat = String }) {
  const left = Math.max(...yTicks.map(t => textWidth(tickFormat(t), fs))) + 0.7 * fs;
  const right = 0.9 * fs, top = 1.7 * fs;
  const unit = Math.min(maxUnit, (width - left - right) / (x[1] - x[0]), maxPlotHeight / (y[1] - y[0]));
  const plotW = unit * (x[1] - x[0]), plotH = unit * (y[1] - y[0]);
  const x0 = left + Math.max(0, (width - left - right - plotW) / 2);
  const px = v => x0 + (v - x[0]) * unit, py = v => top + (y[1] - v) * unit;
  const box = { x0, x1: x0 + plotW, y0: top, y1: top + plotH };
  const side = (w1, w2, b, sign) => bx => [[bx.x0, bx.y0], [bx.x1, bx.y0], [bx.x0, bx.y1], [bx.x1, bx.y1]]
    .every(([X, Y]) => sign * (w1 * (x[0] + (X - x0) / unit) + w2 * (y[1] - (Y - top) / unit) + b) > 0);
  return { px, py, unit, box, side, height: top + plotH + 3.3 * fs, left: x0, top, xTicks, yTicks, tickFormat };
}

/** Axis lines, ticks, tick labels and axis names for a plane or plot box. */
export function Axes({ layout, fs, xLabel, yLabel, xAt, yAt }) {
  const { box, xTicks, yTicks, tickFormat } = layout;
  const pxOf = xAt || layout.px, pyOf = yAt || layout.py;
  return <g className="pn-axes">
    <line className="pn-axis" x1={box.x0} x2={box.x0} y1={box.y0} y2={box.y1} />
    <line className="pn-axis" x1={box.x0} x2={box.x1} y1={box.y1} y2={box.y1} />
    {yTicks.map(t => <g key={`y${t}`}><line className="pn-axis" x1={box.x0 - 5} x2={box.x0} y1={pyOf(t)} y2={pyOf(t)} />
      <Label x={box.x0 - 0.45 * fs} y={pyOf(t) + 0.32 * fs} anchor="end" fill={ink.muted}>{tickFormat(t)}</Label></g>)}
    {xTicks.map(t => <g key={`x${t}`}><line className="pn-axis" x1={pxOf(t)} x2={pxOf(t)} y1={box.y1} y2={box.y1 + 5} />
      <Label x={pxOf(t)} y={box.y1 + 1.5 * fs} anchor={Math.abs(pxOf(t) - box.x0) < 1 ? 'start' : 'middle'} fill={ink.muted}>{tickFormat(t)}</Label></g>)}
    {xLabel && <Label x={(box.x0 + box.x1) / 2} y={box.y1 + 2.8 * fs} anchor="middle" fill={ink.muted}>{xLabel}</Label>}
    {yLabel && <Label x={Math.max(2, box.x0 - 0.45 * fs)} y={box.y0 - 0.65 * fs} fill={ink.muted}>{yLabel}</Label>}
  </g>;
}
/** Obstacle boxes for the axis furniture, so placed labels keep clear of it. */
export function axisObstacles(layout, fs) {
  const { box } = layout;
  return [
    { points: [[box.x0, box.y0], [box.x0, box.y1], [box.x1, box.y1]], width: 1.4 },
  ];
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row becomes a
 * labelled card. Tables longer than `limit + 2` rows show the first `limit` rows, a row
 * count and a show-all button. */
export function AdaptiveTable({ caption, headers, rows, limit = 12, captionHidden = false }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  const captionClass = captionHidden ? 'sr-only' : undefined;
  return <div ref={ref} className="pn-table-wrap" role="region" aria-label={caption}>
    {mode === 'table'
      ? <table className="pn-table">{caption && <caption className={captionClass}>{caption}</caption>}
        <thead><tr>{headers.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="pn-cards">{caption && <p className={captionClass ?? 'pn-table-caption'}>{caption}</p>}
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headers[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="pn-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
