import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './semi-supervised.css';

/* Shared drawing and table primitives for the semi-supervised learning lesson.
 *
 * Drawings are laid out in CSS pixels at their measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour meanings, used the same way in every view of the lesson:
 *   class 0                     blue, circle
 *   class 1                     peach, square
 *   observed label              solid fill
 *   model guess (pseudo-label)  dashed outline in the guessed class colour
 *   no label                    grey hollow mark
 *   wrong guess (audit only)    rose cross
 *   query (never fitted)        violet diamond
 *   boundary, threshold, focus  amber line */

export const ink = {
  class0: '#83abe0',
  class1: '#e3a983',
  wrong: '#e08aa6',
  query: '#b9a6ec',
  focus: '#e0b16c',
  cyan: '#7cc4d0',
  light: '#ece6da',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  guide: '#33373b',
  ground: '#050505',
};
export const classInk = label => (label === 0 ? ink.class0 : label === 1 ? ink.class1 : ink.muted);

const sign = text => text.replace('-', '−');
/** Print a number with a typographic minus, no float dust and "—" for a missing value. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  if (Number.isInteger(value)) return sign(String(value));
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};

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
/** Approximate advance of a monospace label. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;
export const clampX = (x, w, width, anchor = 'middle') => {
  if (anchor === 'start') return Math.max(1, Math.min(width - w - 1, x));
  if (anchor === 'end') return Math.min(width - 1, Math.max(w + 1, x));
  return Math.min(width - w / 2 - 1, Math.max(w / 2 + 1, x));
};

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`ssl-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="ssl-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A class mark: circle for class 0, square for class 1, grey ring for no label.
 * `kind` is 'observed' (solid), 'pseudo' (dashed outline) or 'unlabeled'. */
export function Mark({ x, y, label, kind = 'observed', r = 6 }) {
  if (kind === 'unlabeled' || label === null || label === undefined || label < 0) {
    return <circle cx={x} cy={y} r={r - 1} fill={ink.ground} stroke={ink.muted} strokeWidth="1.6" />;
  }
  const colour = classInk(label);
  const solid = kind === 'observed';
  const common = { fill: solid ? colour : ink.ground, stroke: solid ? ink.light : colour, strokeWidth: solid ? 1.6 : 2, strokeDasharray: solid ? undefined : '3 2' };
  return label === 0
    ? <circle cx={x} cy={y} r={r} {...common} />
    : <rect x={x - r} y={y - r} width={2 * r} height={2 * r} {...common} />;
}

/** A cross drawn as strokes, centred on its coordinate. */
export function Cross({ x, y, size = 6, colour, width = 2.4 }) {
  return <g stroke={colour} strokeWidth={width} strokeLinecap="round">
    <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
    <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} />
  </g>;
}

/** A diamond drawn as a path, centred on its coordinate. */
export const Diamond = ({ x, y, r = 7, colour = ink.query }) => <path d={`M ${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} L ${x - r} ${y} Z`} fill={colour} stroke={ink.ground} strokeWidth="1.2" />;

/** An arrow with its head at (x2, y2). */
export function Arrow({ x1, y1, x2, y2, colour = ink.neutral, width = 1.8, dash, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const back = (offset, spread) => [x2 - head * Math.cos(angle) + spread * Math.cos(angle + Math.PI / 2) * offset, y2 - head * Math.sin(angle) + spread * Math.sin(angle + Math.PI / 2) * offset];
  const [ax, ay] = back(1, head * 0.55);
  const [bx, by] = back(-1, head * 0.55);
  const sx = x2 - head * 0.8 * Math.cos(angle);
  const sy = y2 - head * 0.8 * Math.sin(angle);
  return <g>
    <line x1={x1} y1={y1} x2={sx} y2={sy} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M ${x2} ${y2} L ${ax} ${ay} L ${bx} ${by} Z`} fill={colour} />
  </g>;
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
  return <div ref={ref} className="ssl-table-wrap">
    {mode === 'table'
      ? <table className="ssl-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="ssl-cards"><p className="ssl-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="ssl-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls and keys */

/** A labelled range input with its current value printed beside the label. */
export function Slider({ label, value, onChange, min, max, step, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="ssl-field" htmlFor={id}>
    <span>{label}: <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A coloured key in HTML beside a drawing. */
export function Key({ items }) {
  return <p className="ssl-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 16" width="30" height="16" aria-hidden="true">
      {item.mark === 'line' && <line x1="1" x2="29" y1="8" y2="8" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'class0' && <Mark x={15} y={8} label={0} kind={item.kind || 'observed'} r={5} />}
      {item.mark === 'class1' && <Mark x={15} y={8} label={1} kind={item.kind || 'observed'} r={5} />}
      {item.mark === 'unlabeled' && <Mark x={15} y={8} kind="unlabeled" r={5} />}
      {item.mark === 'neutral' && <circle cx={15} cy={8} r={5} fill={item.kind === 'pseudo' ? ink.ground : ink.neutral} stroke={item.kind === 'pseudo' ? ink.neutral : ink.light} strokeWidth={item.kind === 'pseudo' ? 2 : 1.6} strokeDasharray={item.kind === 'pseudo' ? '3 2' : undefined} />}
      {item.mark === 'cross' && <Cross x={15} y={8} size={4.5} colour={item.colour} />}
      {item.mark === 'diamond' && <Diamond x={15} y={8} r={6} colour={item.colour} />}
      {item.mark === 'block' && <rect x="3" y="3" width="24" height="10" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}
