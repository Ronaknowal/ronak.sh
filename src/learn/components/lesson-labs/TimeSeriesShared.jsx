import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './timeseries-labs.css';

/* Shared drawing, table and control primitives for the forecasting lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured column width, so its
 * labels keep a readable size (never below 13 px, growing with the reader's
 * text size) instead of shrinking with a fixed viewBox.
 *
 * Colour roles, used the same way in every view of the lesson:
 *   observed history (known at the issue time)   blue
 *   not yet observed                             neutral hatching
 *   issue time / cutoff                          light neutral rule
 *   target day                                   amber outline (focus)
 *   a label still in transit, or an input the
 *   claimed issue time had not seen              rose, dashed
 *   a chain's own prediction fed forward         violet
 *   a newly observed outcome fed forward         cyan
 *   naive rule                                   peach, squares
 *   seasonal naive rule                          violet, triangles
 *   direct ridge, expanding                      cyan, dots
 * Every colour also has a shape, a dash pattern or a printed word. */

export const ink = {
  light: '#ece6da',
  history: '#83abe0',
  historyFill: '#1c2a3d',
  historyEdge: '#5f86ba',
  target: '#e0b16c',
  targetFill: '#33281a',
  late: '#d398b5',
  lateFill: '#2c1a24',
  prediction: '#b0a0df',
  observed: '#7cc4d0',
  peach: '#e3a983',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#2c3034',
  cell: '#141518',
  cellEdge: '#4a4f55',
  hatch: '#8d9196',
  ground: '#050505',
};

export const methodInk = {
  naive: ink.peach,
  seasonal: ink.prediction,
  ridge_expanding: ink.observed,
  mean: ink.neutral,
  drift: ink.late,
  ridge_90: ink.history,
};

/* ------------------------------------------------------------ number text */

const sign = text => String(text).replace('-', '−');

export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};

/** Every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) =>
  (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));

/** Two decimals with an exact half rounded to the even neighbour, the way
 *  NumPy's `np.round` prints. Used wherever a printed programme output and a
 *  table show the same number, so 1750.125 reads 1750.12 in both. */
export const fixedEven = (value, digits = 2) => {
  if (!Number.isFinite(value)) return round(value);
  const scale = 10 ** digits;
  const scaled = value * scale;
  const floor = Math.floor(scaled);
  const remainder = scaled - floor;
  let whole;
  if (Math.abs(remainder - 0.5) < 1e-9) whole = floor % 2 === 0 ? floor : floor + 1;
  else whole = Math.round(scaled);
  return sign((whole / scale).toFixed(digits));
};

/** A short form for a value the reader set, or a recorded count. */
export const asInput = value => (Number.isInteger(value) ? sign(String(value)) : sign(String(value)));

/** Rentals are whole bicycles, grouped by thousands. */
export const rentals = value => (Number.isFinite(value)
  ? sign(Math.round(value).toLocaleString('en-US'))
  : '—');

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
 *  reader's text size when the drawing is wide enough to hold it. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 24));
/** Approximate advance of a monospace label. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;
export const clampX = (x, w, width, anchor = 'middle') => {
  if (anchor === 'start') return Math.max(1, Math.min(width - w - 1, x));
  if (anchor === 'end') return Math.min(width - 1, Math.max(w + 1, x));
  return Math.min(width - w / 2 - 1, Math.max(w / 2 + 1, x));
};

/** A drawing at its measured width. `height(width, fs)` and
 *  `children({ width, height, fs })` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = 760 }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className="ts-canvas">
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label}
      style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="ts-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** Diagonal hatching drawn as real lines, clipped to a cell. */
export function Hatch({ x, y, width, height, colour = ink.hatch, step = 6 }) {
  const lines = [];
  for (let offset = -height; offset < width; offset += step) {
    const x1 = x + Math.max(0, offset);
    const y1 = y + height - Math.max(0, -offset);
    const run = Math.min(width - Math.max(0, offset), height - Math.max(0, -offset));
    if (run > 0.5) lines.push([x1, y1, x1 + run, y1 - run]);
  }
  return <g>{lines.map(([a, b, c, d], index) => <line key={index} x1={a} y1={b} x2={c} y2={d}
    stroke={colour} strokeWidth="1" />)}</g>;
}

/** A straight arrow with a filled head, from (x1, y1) to (x2, y2). */
export function Arrow({ x1, y1, x2, y2, colour, width = 2, dash, head = 8 }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 1) return null;
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const px = -uy * head * 0.55;
  const py = ux * head * 0.55;
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M${x2},${y2} L${bx + px},${by + py} L${bx - px},${by - py} Z`} fill={colour} />
  </g>;
}

/** Round tick values covering [low, high]. */
export function niceTicks(low, high, count = 4) {
  const span = Math.max(1e-9, high - low);
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(m => m * power).find(m => m >= raw) ?? 10 * power;
  const first = Math.ceil(low / step - 1e-9) * step;
  const ticks = [];
  for (let value = first; value <= high + 1e-9; value += step) ticks.push(Number(value.toFixed(10)));
  return ticks;
}

/** The smallest step from `steps` whose labels fit between neighbouring ticks. */
export function tickStep(pixelsPerUnit, labelWidth, steps = [1, 2, 5, 10, 20, 50, 100]) {
  return steps.find(step => step * pixelsPerUnit >= labelWidth + 6) ?? steps.at(-1);
}

/* ------------------------------------------------------------ figure, key */

export function Figure({ children, caption }) {
  return <figure className="ts-figure">
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="ts-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line !== false && item.mark !== 'cell' && item.mark !== 'hatch'
        && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4"
          strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="4" fill={item.colour} />}
      {item.mark === 'square' && <rect x="11" y="3" width="8" height="8" fill={item.colour} />}
      {item.mark === 'triangle' && <path d="M15,2 L20,12 L10,12 Z" fill={item.colour} />}
      {item.mark === 'diamond' && <path d="M15,1.5 L20.5,7 L15,12.5 L9.5,7 Z" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="5" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'cell' && <rect x="4" y="1.5" width="22" height="11" fill={item.fill ?? ink.cell}
        stroke={item.colour} strokeWidth="1.6" />}
      {item.mark === 'hatch' && <g>
        <rect x="4" y="1.5" width="22" height="11" fill={ink.cell} stroke={item.colour} strokeWidth="1" />
        {[[5, 12.5, 15, 2.5], [11, 12.5, 21, 2.5], [17, 12.5, 26, 3.5]].map(([a, b, c, d]) => <line key={a}
          x1={a} y1={b} x2={c} y2={d} stroke={item.colour} strokeWidth="1" />)}
      </g>}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Cells wrap first; if the table still does not fit, every row becomes a
 *  labelled card. Tables longer than `limit + 2` rows show the first `limit`
 *  rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12, rowClass = () => undefined }) {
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
  return <div ref={ref} className="ts-table-wrap">
    {mode === 'table'
      ? <table className="ts-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="ts-cards"><p className="ts-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt>
            <dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="ts-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A whole-number slider with a typed twin. Only valid values reach the
 *  drawing; an invalid draft stays visible with its reason. */
export function Slider({ label, value, onChange, min, max, step = 1 }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  const apply = raw => {
    setDraft(raw);
    const text = raw.trim().replace('−', '-');
    const parsed = text === '' ? NaN : Number(text);
    if (!Number.isFinite(parsed)) setError(`Type a whole number from ${min} to ${max}.`);
    else if (!Number.isInteger(parsed)) setError('Use a whole number.');
    else if (parsed < min || parsed > max) setError(`Keep it from ${min} to ${max}.`);
    else { setError(''); onChange(parsed); }
  };
  return <label className="ts-field" htmlFor={id}>
    <span>{label}</span>
    <span className="ts-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="numeric" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="ts-field-error" role="alert">{error}</span>}
  </label>;
}

export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <label className="ts-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

export function Controls({ children, onReset }) {
  return <div className="ts-controls">
    {children}
    {onReset && <button type="button" className="ts-reset" onClick={onReset}>Reset</button>}
  </div>;
}

export function Readout({ children }) {
  return <p className="ts-readout" aria-live="polite">{children}</p>;
}
