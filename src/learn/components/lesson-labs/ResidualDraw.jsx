import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './residual-draw.css';

/* Drawing primitives for the residual-connections lesson.
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (13 px or more) at every width and text size instead of shrinking
 * with the SVG. Colour roles follow the deep-learning visual vocabulary:
 *   supplied input and the skip route that carries it    cyan
 *   learned parameters (branch weights, gates)            amber
 *   computed values (corrections, outputs)                violet
 *   operations                                            neutral outline, operation written inside
 *   forward flow                                          neutral grey solid arrow
 *   backward flow and gradients                           orange dashed arrow, values in orange
 *   removed or cut routes                                 dimmed, dashed, marked ×
 *   selected element                                      thick white outline plus a text marker */

export const ink = {
  input: '#7dd5e9', inputFill: '#0d2328',
  learned: '#e8c36f', learnedFill: '#261d0f',
  computed: '#c7a5ee', computedFill: '#1d1730',
  grad: '#f0a878', gradFill: '#2a1a10',
  op: '#e6e6e6', text: '#dedede', muted: '#a7abb0', dim: '#62666b', axis: '#80858a',
  trace: '#ffffff', ground: '#050505',
};

/** A number with a true minus sign, no float dust and at most `digits` decimals. */
export const fmt = (value, digits = 4) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 5e-13) return '0';
  const abs = Math.abs(value);
  if (abs < 10 ** -digits || abs >= 1e6) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    const sup = String(Number(exponent)).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    return `${mantissa.replace('-', '−')} × 10${sup}`;
  }
  return Number(value.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits }).replace('-', '−');
};
export const vec = (values, digits = 4) => `[${values.map(value => fmt(value, digits)).join(', ')}]`;
export const mat = (rows, digits = 4) => `[${rows.map(row => vec(row, digits)).join(', ')}]`;

/* ------------------------------------------------------------ geometry */

export function useGeometry(maxWidth = Infinity) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(220, Math.min(maxWidth, ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, [maxWidth]);
  return { ref, ...size };
}

/** Label size in CSS pixels: never below 13 px, up to three quarters of the reader's text size. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 24));
/** Advance of a monospace label (generous, so boxes never undershoot). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `height(width, fs)` and `children({ width, height, fs })` lay out in CSS pixels. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`rd-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, rotate, size }) {
  return <text className="rd-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}
    transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>{children}</text>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  const head = (name, colour) => <marker id={`${id}-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 Z" fill={colour} />
  </marker>;
  return <defs>{head('fwd', ink.axis)}{head('skip', ink.input)}{head('grad', ink.grad)}{head('comp', ink.computed)}</defs>;
}

/** A polyline arrow through the given points. kind: fwd | skip | grad | comp. */
export function Arrow({ id, points, kind = 'fwd', dashed = false, width = 1.8, head = true, colour }) {
  const stroke = colour || { fwd: ink.axis, skip: ink.input, grad: ink.grad, comp: ink.computed }[kind];
  return <polyline points={points.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={stroke} strokeWidth={width}
    strokeDasharray={dashed || kind === 'grad' ? '6 4' : undefined} markerEnd={head ? `url(#${id}-${kind})` : undefined} />;
}

/** A rectangle with centred text lines; a line may be [text, colour]. */
export function Box({ x, y, w, h, lines = [], fs, stroke = ink.op, fill = ink.ground, colour = ink.text, dash, strokeWidth = 1.5 }) {
  const first = y + h / 2 - ((lines.length - 1) * 1.3 * fs) / 2 + 0.35 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="5" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, index) => <Label key={index} x={x + w / 2} y={first + index * 1.3 * fs} anchor="middle"
      fill={Array.isArray(line) ? line[1] : colour}>{Array.isArray(line) ? line[0] : line}</Label>)}
  </g>;
}
export const boxWidth = (lines, fs, pad = 0.6) => Math.max(...lines.map(line => textWidth(Array.isArray(line) ? line[0] : line, fs))) + 2 * pad * fs;

/** A circle operation (⊕ add, ⊗ multiply). */
export function Op({ x, y, r, glyph = '+', stroke = ink.op, dash }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={ink.ground} stroke={stroke} strokeWidth="1.8" strokeDasharray={dash} />
    {glyph === '+' ? <><line x1={x - r * 0.55} x2={x + r * 0.55} y1={y} y2={y} stroke={stroke} strokeWidth="1.8" /><line x1={x} x2={x} y1={y - r * 0.55} y2={y + r * 0.55} stroke={stroke} strokeWidth="1.8" /></>
      : <><line x1={x - r * 0.4} x2={x + r * 0.4} y1={y - r * 0.4} y2={y + r * 0.4} stroke={stroke} strokeWidth="1.8" /><line x1={x - r * 0.4} x2={x + r * 0.4} y1={y + r * 0.4} y2={y - r * 0.4} stroke={stroke} strokeWidth="1.8" /></>}
  </g>;
}

/** Two crossing strokes centred on (x, y): the mark for a removed route. */
export function Cut({ x, y, size, colour = ink.trace }) {
  return <g>
    <line x1={x - size} x2={x + size} y1={y - size} y2={y + size} stroke={colour} strokeWidth="2.4" />
    <line x1={x - size} x2={x + size} y1={y + size} y2={y - size} stroke={colour} strokeWidth="2.4" />
  </g>;
}

/* ------------------------------------------------------------ value cells */

/** Width of one value cell for these labels. */
export const cellW = (labels, fs) => Math.max(2.4 * fs, ...labels.map(label => textWidth(label, fs) + 0.8 * fs));
export const cellH = fs => 1.55 * fs;

/** A grid of value cells; rows of labels. Returns its own size through cellsSize. */
export function cellsSize(rows, fs) {
  const w = cellW(rows.flat(), fs);
  return { w: w * Math.max(...rows.map(row => row.length)), h: cellH(fs) * rows.length, cw: w };
}
export function Cells({ x, y, rows, fs, colour = ink.text, stroke, fill = ink.ground, dash, highlight }) {
  const { cw } = cellsSize(rows, fs), ch = cellH(fs);
  return <g>{rows.map((row, i) => row.map((label, j) => <g key={`${i}-${j}`}>
    <rect x={x + j * cw} y={y + i * ch} width={cw} height={ch} fill={fill} stroke={highlight?.(i, j) ? ink.trace : (stroke || colour)} strokeWidth={highlight?.(i, j) ? 2.6 : 1.4} strokeDasharray={dash} />
    <Label x={x + j * cw + cw / 2} y={y + i * ch + ch / 2 + 0.35 * fs} anchor="middle" fill={colour}>{label}</Label>
  </g>))}</g>;
}

/* A horizontal row of items: text and cell groups, laid out left to right and centred on cx.
 * item: { text, colour } | { rows, colour, fill, dash } */
export function rowSize(items, fs, gap = 0.45) {
  const sizes = items.map(item => item.rows ? cellsSize(item.rows, fs) : { w: textWidth(item.text, fs), h: 1.3 * fs });
  return { sizes, w: sizes.reduce((sum, size) => sum + size.w, 0) + gap * fs * (items.length - 1), h: Math.max(...sizes.map(size => size.h)) };
}
export function Row({ cx, y, items, fs, gap = 0.45, left }) {
  const { sizes, w, h } = rowSize(items, fs, gap);
  let x = left ?? cx - w / 2;
  return <g>{items.map((item, index) => {
    const size = sizes[index], here = x;
    x += size.w + gap * fs;
    return item.rows
      ? <Cells key={index} x={here} y={y + (h - size.h) / 2} rows={item.rows} fs={fs} colour={item.colour} stroke={item.stroke} fill={item.fill} dash={item.dash} highlight={item.highlight} />
      : <Label key={index} x={here} y={y + h / 2 + 0.35 * fs} fill={item.colour || ink.text}>{item.text}</Label>;
  })}</g>;
}
export const col = values => values.map(value => [value]);

/* ------------------------------------------------------------ tables */

const isEmpty = cell => cell === '' || cell === null || cell === undefined;
/** Table whose cells wrap first; if it still does not fit, every row becomes a labelled card. */
export function CardTable({ caption, headings, rows }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width]);
  return <div ref={ref} className="rd-table-wrap">
    {mode === 'table'
      ? <table className="rd-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => column === 0
          ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
          : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>)}</tr>)}</tbody></table>
      : <div className="rd-cards"><p className="rd-table-caption">{caption}</p>
        <ul>{rows.map((row, index) => <li key={index}><dl>{row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}</dl></li>)}</ul></div>}
  </div>;
}
