import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './formulation-labs.css';

/* Shared drawing, table and control primitives for ML Problem Formulation,
 * Baselines & Data Leakage.
 *
 * Every drawing is laid out in CSS pixels at its measured column width, so its
 * labels keep a readable size (never below 13 px, growing with the reader's
 * text size) instead of shrinking with a scaled SVG.
 *
 * Colour meanings, used the same way in every view of the lesson:
 *   fit (training) rows, the candidate model, acting      blue
 *   validation rows, arrival of a value                   cyan
 *   recorded positive outcome, defect, outcome stage      rose
 *   reserved rows, an input not available in time         peach, dashed
 *   waiting cost, the feedback channel, untreated group   violet, dashed
 *   cutoff, threshold, capacity line, current focus       amber
 *   constant baseline, unknown labels, other entity       neutral grey
 * Each colour also has a shape, a dash pattern or a printed label. */

export const ink = {
  text: '#d9dbde',
  light: '#ece6da',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#2c3034',
  faint: '#1a1c1f',
  ground: '#050505',
  blue: '#83abe0',
  blueFill: '#1b2a3d',
  cyan: '#7cc4d0',
  cyanFill: '#16313a',
  rose: '#d398b5',
  roseFill: '#3a2030',
  violet: '#b0a0df',
  violetFill: '#262040',
  peach: '#e3a983',
  peachFill: '#33231a',
  amber: '#e0b16c',
  amberFill: '#33280f',
};

/* ------------------------------------------------------------ numbers */

const sign = text => String(text).replace('-', '−');
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** Keep every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) => (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));
/** An integer or short value a reader set or read, printed with a typographic minus. */
export const asInput = value => sign(String(value));
/** A probability without its leading zero, as the prose writes it (.32). */
export const shortP = (value, digits = 2) => round(value, digits).replace(/^0\./, '.').replace(/^−0\./, '−.');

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
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 26));
/** Advance of a monospace label (a slight overestimate, so layouts leave room). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;
export const clampX = (x, w, width, anchor = 'middle') => {
  if (anchor === 'start') return Math.max(1, Math.min(width - w - 1, x));
  if (anchor === 'end') return Math.min(width - 1, Math.max(w + 1, x));
  return Math.min(width - w / 2 - 1, Math.max(w / 2 + 1, x));
};
/** Break a short label into lines that fit `px` at size `fs`, at spaces only. */
export function wrapWords(text, px, fs) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (line && textWidth(trial, fs) > px) { lines.push(line); line = word; } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 *  height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`fm-canvas ${className}`.trim()}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby mark never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight }) {
  return <text className="fm-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

/** An arrowhead drawn as a filled triangle pointing along (dx, dy). */
export function Head({ x, y, dx, dy, size = 7, fill }) {
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const bx = x - ux * size;
  const by = y - uy * size;
  const px = -uy * size * 0.55;
  const py = ux * size * 0.55;
  return <path d={`M${x},${y} L${bx + px},${by + py} L${bx - px},${by - py} Z`} fill={fill} />;
}

/** A cross drawn as two strokes, centred on its coordinate. */
export function Cross({ x, y, size = 6, stroke, width = 2.2 }) {
  return <g stroke={stroke} strokeWidth={width} strokeLinecap="round">
    <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
    <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} />
  </g>;
}

/* ------------------------------------------------------------ figure frame */

/** A figure in the reading flow: no frame, no fill, no heading. */
export function Figure({ children, caption, id }) {
  return <figure className="fm-figure" data-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="fm-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="4.5" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="4.5" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'diamond' && <path d="M15,1.5 L20.5,7 L15,12.5 L9.5,7 Z" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'block' && <rect x="3" y="2" width="24" height="10" rx="1.5" fill={item.fill || item.colour}
        stroke={item.colour} strokeWidth="1.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'hatch' && <g><rect x="3" y="2" width="24" height="10" fill={ink.faint} stroke={ink.muted} strokeWidth="1" />
        <line x1="6" y1="12" x2="14" y2="2" stroke={ink.muted} strokeWidth="1" /><line x1="15" y1="12" x2="23" y2="2" stroke={ink.muted} strokeWidth="1" /></g>}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 *  becomes a labelled card. Tables longer than `limit + 2` rows show the first
 *  `limit` rows, a row count and a show-all button. */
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
  return <div ref={ref} className="fm-table-wrap">
    {mode === 'table'
      ? <table className="fm-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="fm-cards"><p className="fm-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="fm-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** An integer slider with a typed twin. Only valid values reach the drawing; an
 *  invalid draft stays visible with its reason and the last valid drawing remains. */
export function NumberSlider({ label, value, onChange, min, max, step = 1 }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  const apply = raw => {
    setDraft(raw);
    const text = raw.trim().replace('−', '-');
    const parsed = text === '' ? NaN : Number(text);
    if (!Number.isFinite(parsed)) setError(`Type a whole number from ${min} to ${max}.`);
    else if (parsed < min || parsed > max) setError(`Keep it from ${min} to ${max}.`);
    else if (!Number.isInteger(parsed / step)) setError(`Use a multiple of ${step}.`);
    else { setError(''); onChange(parsed); }
  };
  return <label className="fm-field" htmlFor={id}>
    <span>{label}</span>
    <span className="fm-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="numeric" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="fm-field-error" role="alert">{error}</span>}
  </label>;
}

export function Select({ label, value, onChange, options }) {
  const id = useId();
  return <label className="fm-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}
