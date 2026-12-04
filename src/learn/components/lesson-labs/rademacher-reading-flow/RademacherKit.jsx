import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './rademacher-reader.css';

/* Drawing, table and control primitives for the Rademacher-complexity lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured column width, so labels
 * keep a readable size (never below 13 px, growing with the reader's text size)
 * instead of shrinking with a scaled SVG. Every label carries a dark halo.
 *
 * Colour roles, used the same way in every view of the lesson:
 *   sign +1                         blue, solid cell
 *   sign −1                         rose, dashed cell
 *   allowed prediction rows / class violet outline
 *   best row, best coefficient      amber (focus)
 *   input vectors x                 light neutral arrows
 *   signed sum v                    blue arrow
 *   ℓ1 diamond and its best point   cyan
 *   bound terms                     training loss blue, complexity violet,
 *                                   confidence rose; trivial ceiling 1 light dashed
 *   data roles                      representation cyan, fit blue,
 *                                   validation violet, assessment peach
 * Every colour also has a printed sign, label or line pattern. */

export const ink = {
  light: '#ece6da',
  blue: '#83abe0',
  violet: '#b0a0df',
  violetFaint: '#4c4466',
  rose: '#d398b5',
  amber: '#e0b16c',
  cyan: '#7cc4d0',
  peach: '#e3a983',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#2c3034',
  cell: '#15171a',
  ground: '#050505',
};

const sign = text => String(text).replace(/-/g, '−');

/** A number for reading: trailing zeros dropped, typographic minus, and a small
 * nonzero value keeps its exponent rather than collapsing to 0. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  if (Number.isInteger(value)) return sign(String(value));
  if (Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    return `${sign(mantissa)} × 10${[...exponent.replace('+', '')].map(c => marks[c] ?? c).join('')}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** Keep every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) => (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));

/** An exact small fraction when the value is one (2/3 rather than 0.666667). */
export function asFraction(value, maximumDenominator = 24) {
  if (value === null || !Number.isFinite(value)) return null;
  for (let denominator = 1; denominator <= maximumDenominator; denominator += 1) {
    const numerator = value * denominator;
    if (Math.abs(numerator - Math.round(numerator)) < 1e-9) {
      const top = sign(String(Math.round(numerator)));
      return denominator === 1 ? top : `${top}/${denominator}`;
    }
  }
  return null;
}
/** The exact fraction when there is one, otherwise a rounded decimal. */
export const exact = (value, digits = 4) => asFraction(value) ?? round(value, digits);
export const signGlyph = value => (value > 0 ? '+1' : '−1');
export const signShort = value => (value > 0 ? '+' : '−');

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
export function Canvas({ label, height, children, maxWidth = Infinity }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className="rad-canvas">
    <svg className="rad-svg" width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label}
      style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="rad-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A straight arrow from (x1, y1) to (x2, y2) with a filled head. */
export function Arrow({ x1, y1, x2, y2, colour = ink.light, width = 2, dash, head = 8 }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 1e-6) return null;
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const size = Math.min(head, length * 0.6);
  const bx = x2 - size * ux;
  const by = y2 - size * uy;
  const points = [[x2, y2], [bx - 0.45 * size * uy, by + 0.45 * size * ux], [bx + 0.45 * size * uy, by - 0.45 * size * ux]]
    .map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ');
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <polygon points={points} fill={colour} />
  </g>;
}

/** One ±1 cell: blue solid for +1, rose dashed for −1, with its printed sign. */
export function SignCell({ x, y, size, value, fs, focus = false, text }) {
  const positive = value > 0;
  return <g>
    <rect x={x} y={y} width={size} height={size} rx={3} fill={ink.cell}
      stroke={focus ? ink.amber : (positive ? ink.blue : ink.rose)} strokeWidth={focus ? 2.4 : 1.6}
      strokeDasharray={positive || focus ? undefined : '4 3'} />
    <Label x={x + size / 2} y={y + size / 2 + 0.35 * fs} anchor="middle" fill={positive ? ink.blue : ink.rose}>
      {text ?? signShort(value)}
    </Label>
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

/** Axes with ticks outside the plot box, so nothing inside competes with a label. */
export function Axes({ box, sx, sy, xTicks = [], yTicks = [], fs, width, formatX = v => round(v, 2), formatY = v => round(v, 2) }) {
  return <g>
    <line stroke={ink.axis} strokeWidth="1.2" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    {yTicks.length > 0 && <line stroke={ink.axis} strokeWidth="1.2" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />}
    {xTicks.map(value => {
      const text = formatX(value);
      return <g key={`x${value}`}>
        <line stroke={ink.axis} strokeWidth="1.2" x1={sx(value)} x2={sx(value)} y1={box.bottom} y2={box.bottom + 5} />
        <Label x={clampX(sx(value), textWidth(text, fs), width)} y={box.bottom + 6 + 1.25 * fs} anchor="middle" fill="#c7cbcf">{text}</Label>
      </g>;
    })}
    {yTicks.map(value => <g key={`y${value}`}>
      <line stroke={ink.axis} strokeWidth="1.2" x1={box.left - 5} x2={box.left} y1={sy(value)} y2={sy(value)} />
      <Label x={box.left - 8} y={Math.min(sy(value) + 0.35 * fs, box.bottom - 0.15 * fs)} anchor="end" fill="#c7cbcf">{formatY(value)}</Label>
    </g>)}
  </g>;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, and name. */
export function Key({ items }) {
  return <p className="rad-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 12" width="30" height="12" aria-hidden="true">
      {item.mark === undefined && <line x1="1" x2="29" y1="6" y2="6" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="6" r="4.5" fill={item.colour} />}
      {item.mark === 'block' && <rect x="2" y="1" width="26" height="10" fill={item.colour} />}
      {item.mark === 'box' && <rect x="8" y="1" width="14" height="10" fill="none" stroke={item.colour} strokeWidth="1.8" strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const tableSignature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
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
  const key = tableSignature(shown);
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
  return <div ref={ref} className="rad-table-wrap">
    {mode === 'table'
      ? <table className="rad-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="rad-cards"><p className="rad-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="rad-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A slider with a typed twin. Only valid values reach the drawing; an invalid
 * draft stays visible with its reason and the last valid drawing remains. */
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
    if (!Number.isFinite(parsed)) setError(`Type a number from ${round(min)} to ${round(max)}.`);
    else if (parsed < min || parsed > max) setError(`Keep it from ${round(min)} to ${round(max)}.`);
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9) setError(`Use at most ${decimals} decimal places.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  return <label className="rad-field" htmlFor={id}>
    <span>{label}</span>
    <span className="rad-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="rad-field-error" role="alert">{error}</span>}
  </label>;
}

/** A row of sign toggles: each button flips one sign and prints its value. */
export function SignToggles({ label, signs, onChange, names }) {
  return <div className="rad-toggles" role="group" aria-label={label}>
    <span className="rad-toggles-label">{label}</span>
    {signs.map((value, index) => <button key={index} type="button" aria-pressed={value > 0}
      className={value > 0 ? 'is-positive' : 'is-negative'}
      aria-label={`${names ? names[index] : `sign ${index + 1}`}: ${signGlyph(value)}; press to flip`}
      onClick={() => onChange(signs.map((old, position) => (position === index ? -old : old)))}>
      {names ? names[index] : `σ${index + 1}`} = {signGlyph(value)}
    </button>)}
  </div>;
}

/** A small set of mutually exclusive choices, as pressed buttons. */
export function Choice({ label, value, options, onChange }) {
  return <div className="rad-toggles" role="group" aria-label={label}>
    <span className="rad-toggles-label">{label}</span>
    {options.map(([key, text]) => <button key={String(key)} type="button" aria-pressed={key === value}
      className={key === value ? 'is-chosen' : undefined} onClick={() => onChange(key)}>{text}</button>)}
  </div>;
}
