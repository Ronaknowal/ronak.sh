import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './wi-reader.css';

/* Shared drawing and table primitives for the Weight Initialization lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (13 px or more, up to three quarters of the reader's text size) at
 * every width and text size instead of shrinking with the SVG.
 * Colour roles follow the deep-learning visual vocabulary:
 *   supplied data and inputs        cyan
 *   learned parameters (weights)    amber
 *   computed values                 violet
 *   operations                      neutral outline, operation written inside
 *   forward flow                    neutral grey solid arrow
 *   backward flow and gradients     orange dashed arrow, values in orange
 *   traced or selected element      thick white outline plus a text marker
 * Plot series keep one colour per series and are labelled on the curve. */

export const ink = {
  data: '#7dd5e9',
  dataFill: '#0f2226',
  param: '#f1c76c',
  paramFill: '#2a2110',
  computed: '#c7a5ee',
  computedFill: '#1c1830',
  grad: '#f29a5c',
  negative: '#8fb4e8',
  negativeFill: '#13203a',
  op: '#d9d9d9',
  text: '#e2dfd9',
  muted: '#b9b5af',
  dim: '#5f6368',
  wire: '#5a5d62',
  axis: '#8a8e93',
  trace: '#ffffff',
  ground: '#050505',
};

/** Plot series colours: categorical, labelled on the curve. */
export const series = ['#f1c76c', '#9fc3ea', '#c7a5ee', '#e8a0a0'];

const sign = text => text.replace(/-/g, '−');
/** A number with a typographic minus sign, no float dust and at most `digits` decimals. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  return sign(Number(value.toFixed(digits)).toString());
};

const superscript = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const power10 = exponent => '10' + String(exponent).split('').map(character => superscript[character]).join('');
/** Readable scientific notation for values spanning dozens of orders of magnitude. */
export function sci(value, digits = 3) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (value === 0) return '0';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e-3 && magnitude < 1e4) return sign(String(Number(value.toPrecision(digits))));
  const [mantissa, exponent] = value.toExponential(digits - 1).split('e');
  return `${sign(mantissa)} × ${power10(Number(exponent))}`;
}

/* ------------------------------------------------------------ geometry */

export function useGeometry(maxWidth = Infinity) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, Math.min(maxWidth, ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, [maxWidth]);
  return { ref, ...size };
}

/** Label size in CSS pixels: never below 13 px, up to three quarters of the
 * reader's text size when the drawing is wide enough to hold it. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 24));
/** Advance of a monospace label (generous, so boxes never undershoot). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** Split a label into lines that each fit `maxWidth` at size `px`. */
export function wrap(text, px, maxWidth) {
  const glued = String(text).replace(/ = /g, ' = ');
  const words = glued.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, px) > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`wi-canvas ${className}`.trim()}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, size }) {
  return <text className="wi-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** Several label lines starting at baseline y. */
export function Lines({ x, y, lines, fs, anchor = 'start', fill = ink.text, gap = 1.3, weight }) {
  return <>{lines.map((line, index) => <Label key={index} x={x} y={y + index * gap * fs} anchor={anchor} fill={fill} weight={weight}>{line}</Label>)}</>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  const head = (name, colour) => <marker id={`${id}-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 Z" fill={colour} />
  </marker>;
  return <defs>{head('fwd', ink.axis)}{head('grad', ink.grad)}{head('param', ink.param)}{head('text', ink.text)}</defs>;
}

/** The box a label occupies (baseline y, monospace estimate), padded by `pad`. */
export function labelBox(text, x, y, fs, anchor = 'start', pad = 0.25) {
  const w = textWidth(text, fs);
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return { x0: left - pad * fs, x1: left + w + pad * fs, y0: y - 0.95 * fs - pad * fs, y1: y + 0.3 * fs + pad * fs };
}
export const boxesOverlap = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** A straight segment with gaps wherever it would pass under a label box, so the
 * line visibly stops at the label instead of running through it. */
export function gapSegments(x1, y1, x2, y2, boxes) {
  const cut = [];
  const dx = x2 - x1, dy = y2 - y1;
  for (const b of boxes) {
    // Liang–Barsky: the parameter interval of the segment inside the box.
    let t0 = 0, t1 = 1, inside = true;
    for (const [p, q] of [[-dx, x1 - b.x0], [dx, b.x1 - x1], [-dy, y1 - b.y0], [dy, b.y1 - y1]]) {
      if (p === 0) { if (q < 0) { inside = false; break; } continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) { inside = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { inside = false; break; } if (r < t1) t1 = r; }
    }
    if (inside && t1 > t0) cut.push([t0, t1]);
  }
  cut.sort((a, b) => a[0] - b[0]);
  const pieces = [];
  let start = 0;
  for (const [a, b] of cut) { if (a > start) pieces.push([start, a]); start = Math.max(start, b); }
  if (start < 1) pieces.push([start, 1]);
  return pieces.filter(([a, b]) => b - a > 1e-3).map(([a, b]) => [x1 + a * dx, y1 + a * dy, x1 + b * dx, y1 + b * dy]);
}

/** True when the segment passes through the box. */
export const segmentHitsBox = (x1, y1, x2, y2, box) => gapSegments(x1, y1, x2, y2, [box]).reduce((sum, [a, b, c, d]) => sum + Math.hypot(c - a, d - b), 0) < Math.hypot(x2 - x1, y2 - y1) - 0.5;
/** Segments of a polyline given as [[x, y], ...]. */
export const toSegments = points => points.slice(1).map((point, index) => [points[index][0], points[index][1], point[0], point[1]]);

/** Place a label near the point (px, py): the first of eight positions around it
 * whose box meets no obstacle segment or box and stays inside [0, W] × [0, H]. */
export function placeLabel(text, px, py, fs, { segments = [], boxes = [], W = Infinity, H = Infinity, distance = 0.55, prefer = [] }) {
  const w = textWidth(text, fs);
  const all = [...prefer, 'ne', 'e', 'se', 'nw', 'w', 'sw', 'n', 's'];
  let best = null;
  for (const far of [1, 2.4]) for (const at of all) {
    if (best && best.hits === 0) break;
    const d = distance * fs * far;
    const anchor = at.includes('e') ? 'start' : at.includes('w') ? 'end' : 'middle';
    const x = anchor === 'start' ? px + d : anchor === 'end' ? px - d : px;
    const y = at.includes('n') ? py - d : at.includes('s') ? py + d + 0.75 * fs : py + 0.35 * fs;
    const box = labelBox(text, x, y, fs, anchor, 0.15);
    let hits = segments.filter(s => segmentHitsBox(...s, box)).length + boxes.filter(b => boxesOverlap(b, box)).length;
    if (box.x0 < 0 || box.x1 > W || box.y0 < 0 || box.y1 > H) hits += 10;
    if (!best || hits < best.hits) best = { x, y, anchor, box, hits, w };
  }
  return best;
}

/** Put labels on as few rows as possible without overlaps; each stays inside [x0, x1].
 * items: [{ text, x }] with x the intended centre. Returns items with x (start) and row. */
export function stagger(items, fs, x0, x1) {
  const ends = [];
  return items.map(item => {
    const w = textWidth(item.text, fs);
    const x = Math.max(x0, Math.min(item.x - w / 2, x1 - w));
    let row = 0;
    while (ends[row] !== undefined && ends[row] + 0.6 * fs > x) row += 1;
    ends[row] = x + w;
    return { ...item, x, w, row };
  });
}

/** Spread label baselines so neighbours are at least `gap` apart, keeping them in [lo, hi]. */
export function spread(values, gap, lo, hi) {
  const order = values.map((value, index) => [value, index]).sort((a, b) => a[0] - b[0]);
  // Clamp into the band first, then separate; separating before clamping re-collides labels.
  const placed = order.map(([value]) => Math.min(hi, Math.max(lo, value)));
  for (let i = 1; i < placed.length; i++) placed[i] = Math.max(placed[i], placed[i - 1] + gap);
  const overflow = placed.length ? placed[placed.length - 1] - hi : 0;
  if (overflow > 0) for (let i = 0; i < placed.length; i++) placed[i] -= overflow;
  for (let i = 0; i < placed.length; i++) placed[i] = Math.max(placed[i], i ? placed[i - 1] + gap : lo);
  const out = [];
  order.forEach(([, index], k) => { out[index] = placed[k]; });
  return out;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, then its name. */
export function Key({ items }) {
  return <p className="wi-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.colour} />}
      {item.mark === 'box' && <rect x="8" y="1" width="14" height="12" fill={item.fill || 'none'} stroke={item.colour} strokeWidth="1.6" strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Same props as the module's NeuralTable. */
export function Table({ caption, headers, rows }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const key = signature(rows);
  useLayoutEffect(() => {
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
  return <div ref={ref} className="wi-table-wrap">
    {mode === 'table'
      ? <table className="wi-table"><caption>{caption}</caption>
        <thead><tr>{headers.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="wi-cards"><p className="wi-table-caption">{caption}</p>
        <ul>{rows.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headers[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
  </div>;
}
