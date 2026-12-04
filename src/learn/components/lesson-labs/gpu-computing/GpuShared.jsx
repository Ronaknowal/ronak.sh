import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './gpu-reader.css';

/* Shared drawing, control and table primitives for the GPU-Accelerated Computing lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles, used the same way in every drawing and lab of the lesson:
 *   host side (CPU, host RAM, NumPy arrays, host timeline)    cyan
 *   device side (device memory, device arrays, GPU stream)     violet
 *   crossings of the host link (host-device copies)            amber
 *   kernels and operations                                     neutral outline, name inside
 *   launch overhead                                            grey
 *   past the end of the array, skipped or unused bytes         dimmed, dashed
 * Every colour also has a printed label. */

export const ink = {
  host: '#7cc4d0',
  hostFill: '#0f2226',
  device: '#b0a0df',
  deviceFill: '#1c1830',
  link: '#e0b16c',
  linkFill: '#261d0f',
  launch: '#a7abb0',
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
  return sign(Number(value.toFixed(digits)).toString());
};
/** A whole number with thousands separators. */
export const whole = value => sign(Math.round(value).toLocaleString('en-US'));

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
  const words = String(text).split(' ');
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
  return <div ref={ref} className={`gpu-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight }) {
  return <text className="gpu-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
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
  return <defs>
    {head('link', ink.link)}
    {head('device', ink.device)}
    {head('host', ink.host)}
    {head('axis', ink.axis)}
  </defs>;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, then its name. */
export function Key({ items }) {
  return <p className="gpu-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'box' && <rect x="8" y="1" width="14" height="12" fill={item.fill || 'none'} stroke={item.colour} strokeWidth="1.6" strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ controls */

/** One slider with its current value printed in its label. */
export function Slider({ label, value, onChange, min, max, step, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="gpu-field" htmlFor={id}>
    <span>{label} <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A small group of buttons for a few named choices. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="gpu-field gpu-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="gpu-choice-buttons">{options.map(([key, text]) => <button key={key} type="button"
      aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;
/** Let a compound such as "dense/structured" break after its slash. */
const breakable = cell => (typeof cell === 'string' && cell.includes('/')
  ? cell.split('/').map((part, index, parts) => <span key={index}>{part}{index < parts.length - 1 ? <>/<wbr /></> : null}</span>)
  : cell);
const show = cell => (isEmpty(cell) ? '—' : breakable(cell));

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
  return <div ref={ref} className="gpu-table-wrap">
    {mode === 'table'
      ? <table className="gpu-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{show(cell)}</th>
            : <td key={column}>{show(cell)}</td>))}
        </tr>)}</tbody></table>
      : <div className="gpu-cards"><p className="gpu-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{show(cell)}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="gpu-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
