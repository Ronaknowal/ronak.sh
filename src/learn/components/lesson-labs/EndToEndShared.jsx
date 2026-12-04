import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './endtoend-labs.css';
import { ROLE_LABELS, SCORE_ROLES, fixed } from '../../data/endtoend-models.js';

/* Shared drawing, table and control primitives for the end-to-end lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured column width, so its
 * labels keep a readable size (never below 13 px) at every width and text size
 * instead of shrinking with a viewBox.
 *
 * Colour meanings, declared once and used the same way in every view:
 *   cultivar 0 / 1 / 2            blue circle / rose square / violet triangle
 *   two-feature linear model       cyan
 *   three-feature linear model     peach
 *   other candidates               neutral greys, named in the drawing
 *   the learner's cutoff, a chosen threshold, the selected candidate, the
 *   counterexample route          amber (focus)
 * Every colour also has a shape, a dash pattern or a printed name. */

export { fixed };

export const ink = {
  light: '#ece6da',
  text: '#d6d2ca',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  dim: '#5f6469',
  axis: '#666b70',
  grid: '#33373b',
  blue: '#83abe0',
  rose: '#d398b5',
  violet: '#b0a0df',
  cyan: '#7cc4d0',
  peach: '#e3a983',
  amber: '#e0b16c',
  ground: '#050505',
};
export const cultivarInk = [ink.blue, ink.rose, ink.violet];
export const modelInk = { majority: ink.dim, linear_two: ink.cyan, forest_two: ink.neutral, linear_three: ink.peach };

/** Learner-facing names. The programme's own keys stay inside the programme. */
export const NAMES = {
  majority: 'majority baseline',
  linear_two: 'two-feature linear',
  forest_two: 'two-feature forest',
  linear_three: 'three-feature linear',
};
export const FEATURE_NAMES = { alcohol: 'alcohol', color_intensity: 'colour intensity', flavanoids: 'flavanoids' };
export const featureList = features => features.map(feature => FEATURE_NAMES[feature] ?? feature).join(' + ');

const sign = text => String(text).replace('-', '−');
/** A short form for a value the learner set, with a typographic minus. */
export const asInput = value => (Number.isInteger(value) ? sign(String(value)) : sign(String(value)));
/** Round for display; tiny round-off shows as 0. */
export const round = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 10 ** -(digits + 2)) return '0';
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};

/* ================================================================ score roles */

/** One number with the role that says what it is evidence about. */
export function Score({ record, digits = 6, format }) {
  if (!record || !SCORE_ROLES.includes(record.role)) {
    throw new RangeError('Score needs a record carrying one of the four score roles');
  }
  const text = format ? format(record.value) : fixed(record.value, digits);
  return <span className="ete-score" data-role={record.role}>
    <span className="ete-score-value">{text}</span>{' '}
    <span className="ete-score-role">{ROLE_LABELS[record.role]}</span>
  </span>;
}

/** A number that is a difference between two roles, so it carries neither. */
export function NonScore({ children }) {
  return <span className="ete-nonscore">{children}</span>;
}

/** A count with its denominator kept attached. */
export function Count({ part, whole, role, noun = '' }) {
  if (!SCORE_ROLES.includes(role)) throw new RangeError(`Count needs a score role, not "${role}"`);
  return <span className="ete-score" data-role={role}>
    <span className="ete-score-value">{part} of {whole}{noun ? ` ${noun}` : ''}</span>{' '}
    <span className="ete-score-role">{ROLE_LABELS[role]}</span>
  </span>;
}

/* ================================================================= geometry */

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
  if (anchor === 'start') return Math.max(2, Math.min(width - w - 2, x));
  if (anchor === 'end') return Math.min(width - 2, Math.max(w + 2, x));
  return Math.min(width - w / 2 - 2, Math.max(w / 2 + 2, x));
};

/** A drawing at its measured width. `height(width, fs)` and
 *  `children({ width, height, fs })` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`ete-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label}
      style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, weight, children }) {
  return <text className="ete-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>
    {children}
  </text>;
}

/** A subscript that stays at 12 px or more. */
export function Sub({ fs, children }) {
  return <tspan baselineShift="sub" fontSize={Math.max(12, 0.78 * fs)}>{children}</tspan>;
}

/** The cultivar glyph: circle, square or triangle, centred on (x, y). */
export function CultivarMark({ cultivar, x, y, r, hollow = false, opacity = 1 }) {
  const colour = cultivarInk[cultivar];
  const style = hollow
    ? { fill: 'none', stroke: colour, strokeWidth: 1.4, opacity }
    : { fill: colour, stroke: colour, strokeWidth: 1, opacity };
  if (cultivar === 0) return <circle cx={x} cy={y} r={r} style={style} />;
  if (cultivar === 1) return <rect x={x - 0.9 * r} y={y - 0.9 * r} width={1.8 * r} height={1.8 * r} style={style} />;
  const h = 1.9 * r;
  return <polygon points={`${x},${y - 0.62 * h} ${x + 1.05 * r},${y + 0.48 * h} ${x - 1.05 * r},${y + 0.48 * h}`}
    style={style} />;
}

/** An arrowhead marker, sized in CSS pixels. */
export function ArrowHead({ id, colour }) {
  return <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9"
    markerUnits="userSpaceOnUse" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" fill={colour} />
  </marker>;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, and a name. */
export function Key({ items }) {
  return <p className="ete-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4"
        strokeDasharray={item.dash || undefined} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="5.5" fill="none" stroke={item.colour} strokeWidth="1.8"
        strokeDasharray={item.dash || undefined} />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'hollow' && <rect x="9" y="1.5" width="11" height="11" fill="none" stroke={item.colour}
        strokeWidth="1.6" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'cross' && <g stroke={item.colour} strokeWidth="2"><line x1="10" y1="2" x2="20" y2="12" />
        <line x1="20" y1="2" x2="10" y2="12" /></g>}
      {typeof item.cultivar === 'number' && <CultivarMark cultivar={item.cultivar} x={15} y={7} r={5} />}
    </svg>{item.name}</span>)}</p>;
}

/* ===================================================================== tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 *  becomes a labelled card. Tables longer than `limit + 2` rows show the first
 *  `limit` rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12, rowClass = () => undefined, footnote }) {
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
  return <div ref={ref} className="ete-table-wrap">
    {mode === 'table'
      ? <table className="ete-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="ete-cards"><p className="ete-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt>
            <dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="ete-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
    {footnote && <p className="ete-footnote">{footnote}</p>}
  </div>;
}

/* =================================================================== controls */

/** A slider with a typed twin. Only valid values reach the drawing; an invalid
 *  draft stays visible with its reason and the last valid drawing remains. */
export function NumberSlider({ label, value, onChange, min, max, step, decimals = 2 }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  const apply = raw => {
    setDraft(raw);
    const text = raw.trim().replace('−', '-');
    const parsed = text === '' ? NaN : Number(text);
    const scaled = parsed * 10 ** decimals;
    if (!Number.isFinite(parsed)) setError(`Type a number from ${min} to ${max}.`);
    else if (parsed < min || parsed > max) setError(`Keep it from ${min} to ${max}.`);
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9) setError(`Use at most ${decimals} decimal places.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  return <label className="ete-field" htmlFor={id}>
    <span>{label}</span>
    <span className="ete-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="ete-field-error" role="alert">{error}</span>}
  </label>;
}

/** A small set of mutually exclusive buttons, each naming its choice in full. */
export function Choice({ label, value, options, onChange }) {
  return <div className="ete-choice" role="group" aria-label={label}>
    <span className="ete-choice-label">{label}</span>
    <span className="ete-choice-buttons">
      {options.map(([key, text]) => <button key={key} type="button" aria-pressed={value === key}
        onClick={() => onChange(key)}>{text}</button>)}
    </span>
  </div>;
}
