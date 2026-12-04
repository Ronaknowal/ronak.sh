import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './tensor-reader.css';

/* Shared drawing, control and table primitives for the tensor-contract lesson
 * (tensor shapes, autograd graphs and device boundaries).
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles follow the deep-learning visual vocabulary:
 *   supplied data and inputs        cyan
 *   learned parameters              amber
 *   computed values                 violet
 *   operations                      neutral outline, operation written inside
 *   forward flow                    neutral grey solid arrow
 *   backward flow and gradients     orange dashed arrow, values in orange
 *   dropped or cut paths            dimmed, dashed, marked ×
 *   broadcast copies (not stored)   dashed outline, no fill
 *   traced or selected element      thick white outline plus a text marker */

export const ink = {
  data: '#7cc4d0',
  dataFill: '#0f2226',
  param: '#e0b16c',
  paramFill: '#261d0f',
  computed: '#b0a0df',
  computedFill: '#1c1830',
  grad: '#ef8e5a',
  op: '#d9d9d9',
  text: '#d6d6d6',
  muted: '#9a9ea3',
  dim: '#5f6368',
  axis: '#767b80',
  trace: '#ffffff',
  ground: '#050505',
};

const sign = text => text.replace(/-/g, '−');
/** A number with a typographic minus sign, no float dust and at most `digits` decimals. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  const text = Number(value.toFixed(digits)).toString();
  return sign(text);
};
/** Signed change, written with + or −. */
export const signed = (value, digits = 6) => (Math.abs(value) < 1e-12 ? '0' : value > 0 ? `+${round(value, digits)}` : round(value, digits));
export const list = (values, digits = 6) => `[${values.map(value => round(value, digits)).join(', ')}]`;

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
  // A bracketed vector never breaks, and a line breaks before "=" rather than after it.
  const glued = String(text).replace(/\[[^\]]*\]/g, group => group.replace(/ /g, '\u00a0')).replace(/ = /g, ' =\u00a0');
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
  return <div ref={ref} className={`tb-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, rotate }) {
  return <text className="tb-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}
    transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>{children}</text>;
}

/** Several label lines starting at baseline y. */
export function Lines({ x, y, lines, fs, anchor = 'start', fill = ink.text, gap = 1.3, weight }) {
  return <>{lines.map((line, index) => <Label key={index} x={x} y={y + index * gap * fs} anchor={anchor} fill={fill} weight={weight}>{line}</Label>)}</>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  return <defs>
    <marker id={`${id}-fwd`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.axis} />
    </marker>
    <marker id={`${id}-grad`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.grad} />
    </marker>
    <marker id={`${id}-move`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.text} />
    </marker>
  </defs>;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, then its name. */
export function Key({ items }) {
  return <p className="tb-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="5" fill="none" stroke={item.colour} strokeWidth="2" />}
      {item.glyph && <text x="15" y="11" textAnchor="middle" style={{ fontSize: '13px', fill: item.colour }}>{item.glyph}</text>}
      {item.mark === 'box' && <rect x="8" y="1" width="14" height="12" fill={item.fill || 'none'} stroke={item.colour} strokeWidth="1.6" strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ controls */

/** One slider with its current value printed in its label. */
export function Slider({ label, value, onChange, min, max, step, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="tb-field" htmlFor={id}>
    <span>{label} <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A small group of buttons for a few named choices. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="tb-field tb-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="tb-choice-buttons">{options.map(([key, text]) => <button key={key} type="button"
      aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Tables longer than `limit + 2` rows show the first
 * `limit` rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12 }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown);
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
  return <div ref={ref} className="tb-table-wrap">
    {mode === 'table'
      ? <table className="tb-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="tb-cards"><p className="tb-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="tb-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ boxes and figures */

/** Width and height a Box needs for its lines at label size fs. */
export const boxSize = (lines, fs, padX = 0.6, padY = 0.4) => ({
  w: Math.max(...lines.map(line => textWidth(Array.isArray(line) ? line[0] : line, fs))) + 2 * padX * fs,
  h: lines.length * 1.3 * fs + 2 * padY * fs,
});

/** A rectangle with centred text lines; a line may be [text, colour]. */
export function Box({ x, y, w, h, lines, fs, stroke = ink.op, fill = ink.ground, colour = ink.text, dash, strokeWidth = 1.5 }) {
  const first = y + h / 2 - ((lines.length - 1) * 1.3 * fs) / 2 + 0.35 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="5" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, index) => <Label key={index} x={x + w / 2} y={first + index * 1.3 * fs} anchor="middle"
      fill={Array.isArray(line) ? line[1] : colour}>{Array.isArray(line) ? line[0] : line}</Label>)}
  </g>;
}

/** Two crossing strokes centred on (x, y): the mark for a cut edge. */
export function Cut({ x, y, size, colour = ink.trace }) {
  return <g>
    <line x1={x - size} x2={x + size} y1={y - size} y2={y + size} stroke={colour} strokeWidth="2.6" />
    <line x1={x - size} x2={x + size} y1={y + size} y2={y - size} stroke={colour} strokeWidth="2.6" />
  </g>;
}

/** A drawing in the reading flow: no frame, no fill, no heading. */
export function Figure({ id, caption, children }) {
  return <figure className="tb-figure" data-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
