import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './crf.css';

/* Shared drawing, table and control primitives for the CRF lesson.
 *
 * Drawings are laid out in CSS pixels at their measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles, used the same way in every view of the lesson:
 *   label nodes and edges          neutral rings and thin grey lines
 *   observed input x               peach (shaded band or shaded nodes)
 *   input factor squares           peach outline; pair factor squares violet outline
 *   best path (Viterbi / decoded)  amber, thick
 *   independent per-token choice   blue ring
 *   gold label                     light square outline
 *   forward message α              cyan; backward message β violet
 *   forbidden / error              rose, with a stroked cross
 * Every colour also has a shape, a pattern or a printed label. */

export const ink = {
  text: '#e6e6e6',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  edge: '#5d6268',
  faint: '#3a3e43',
  ground: '#050505',
  panel: '#141517',
  focus: '#e0b16c',
  blue: '#83abe0',
  violet: '#b0a0df',
  rose: '#d398b5',
  cyan: '#7cc4d0',
  peach: '#e3a983',
  gold: '#ece6da',
};

const sign = text => text.replace('-', '−');
/** Short numbers for labels: integers stay whole, others up to `digits` decimals. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  if (Number.isInteger(value)) return sign(String(value));
  if (Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    return `${sign(mantissa)} × 10${[...exponent.replace('+', '')].map(character => marks[character] ?? character).join('')}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** A signed difference; an exact zero carries no direction. */
export const signed = (value, digits = 6) => (Math.abs(value) < 1e-12 ? '0' : value > 0 ? `+${round(value, digits)}` : round(value, digits));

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
export const subSize = fs => Math.max(12, 0.78 * fs);

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs, uid})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = 760 }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className="crf-canvas">
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      <defs>
        {Object.entries({ n: ink.neutral, a: ink.focus, r: ink.rose, c: ink.cyan, v: ink.violet, p: ink.peach }).map(([key, colour]) => <marker key={key} id={`${uid}${key}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill={colour} />
        </marker>)}
      </defs>
      {children({ width, height: h, fs, arrow: key => `url(#${uid}${key})` })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight }) {
  return <text className="crf-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}
/** A letter with a real subscript, e.g. y₁ drawn as y and a lowered 1. */
export const Sub = ({ fs, base, index }) => <>{base}<tspan baselineShift="sub" fontSize={subSize(fs)}>{index}</tspan></>;

/** The segment between two circles, trimmed to their rims (plus `gap`). */
export function trim(x1, y1, x2, y2, r1, r2, gap = 0) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / length, uy = (y2 - y1) / length;
  return { x1: x1 + ux * (r1 + gap), y1: y1 + uy * (r1 + gap), x2: x2 - ux * (r2 + gap), y2: y2 - uy * (r2 + gap) };
}

/** A stroked cross (not a glyph), centred on its coordinate. */
export function Cross({ x, y, size, colour = ink.rose, width = 2 }) {
  return <g stroke={colour} strokeWidth={width} strokeLinecap="round">
    <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
    <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} />
  </g>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Tables longer than `limit + 2` rows show the first
 * `limit` rows, a row count and a show-all button. */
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
  return <div ref={ref} className="crf-table-wrap">
    {mode === 'table'
      ? <table className="crf-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="crf-cards"><p className="crf-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="crf-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A slider with a typed twin. `log` makes the slider move in equal ratios.
 * Only valid values reach the drawing; an invalid draft stays visible with its
 * reason and the last valid drawing remains. */
export function NumberSlider({ label, value, onChange, min, max, step, decimals = 3, log = false }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  const apply = raw => {
    setDraft(raw);
    const text = raw.trim().replace('−', '-');
    const parsed = text === '' ? NaN : Number(text);
    if (!Number.isFinite(parsed)) setError(`Type a number from ${round(min)} to ${round(max)}.`);
    else if (parsed < min || parsed > max) setError(`Keep it from ${round(min)} to ${round(max)}.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  const position = log ? Math.log10(value) : value;
  const fromSlider = raw => {
    const next = log ? 10 ** Number(raw) : Number(raw);
    const rounded = Number(next.toPrecision(log ? 2 : 6));
    apply(String(Math.min(max, Math.max(min, rounded))));
  };
  return <label className="crf-field" htmlFor={id}>
    <span>{label}</span>
    <span className="crf-field-pair">
      <input aria-label={`${label} slider`} type="range" min={log ? Math.log10(min) : min} max={log ? Math.log10(max) : max}
        step={log ? 0.05 : step} value={position} onChange={event => fromSlider(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step="any" value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="crf-field-error" role="alert">{error}</span>}
  </label>;
}

/** Segmented choice: a row of pressed/unpressed buttons with a visible group name. */
export function Choice({ label, options, value, onChange }) {
  const id = useId();
  return <div className="crf-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="crf-choice-buttons">{options.map(([key, text]) => <button type="button" key={key} aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, and a name. */
export function Key({ items }) {
  return <p className="crf-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth={item.width || 2.4} strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="4" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="5" fill="none" stroke={item.colour} strokeWidth="2" />}
      {item.mark === 'square' && <rect x="9" y="1" width="12" height="12" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'factor' && <rect x="10" y="2" width="10" height="10" fill={ink.panel} stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'cross' && <g stroke={item.colour} strokeWidth="2" strokeLinecap="round"><line x1="10" y1="2" x2="20" y2="12" /><line x1="10" y1="12" x2="20" y2="2" /></g>}
      {item.mark === 'block' && <rect x="2" y="3" width="26" height="8" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}

/** A figure in the reading flow: no frame, caption above the drawing. */
export function Figure({ label, caption, children, className = '' }) {
  return <figure className={`crf-figure ${className}`} aria-label={label}>
    {caption && <figcaption>{caption}</figcaption>}
    {children}
  </figure>;
}
