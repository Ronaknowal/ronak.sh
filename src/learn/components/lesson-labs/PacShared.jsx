import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './pac-labs.css';

/* Shared drawing, control and table primitives for the PAC/VC lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured column width, so its
 * labels keep a readable size at every width and text size instead of shrinking
 * with a viewBox. Colour roles, used the same way in every view:
 *   target region and label 1 (positive)   blue, filled circle
 *   label 0 (negative)                     neutral, open square
 *   fitted rule / witness / separator      violet
 *   where a rule is wrong, over ε          rose, hatched
 *   ε/2 coverage strips, threshold count   cyan, stippled
 *   ghost sample, every binary pattern     peach
 *   focus, ε cut-off, current selection    amber
 * Every colour also carries a shape, a pattern or a printed label. */

export const ink = {
  text: '#ece6da',
  blue: '#83abe0',
  blueFill: '#1d2a3c',
  violet: '#b0a0df',
  violetFill: '#2a2540',
  rose: '#d398b5',
  roseFill: '#3a2330',
  cyan: '#7cc4d0',
  cyanFill: '#16302f',
  peach: '#e3a983',
  amber: '#e0b16c',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#33373b',
  ground: '#050505',
  cell: '#15171a',
};

const sign = text => String(text).replace('-', '−');

export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  if (value !== 0 && Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const superscript = [...exponent.replace('+', '')].map(character => marks[character] ?? character).join('');
    return `${sign(mantissa)} × 10${superscript}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};

/** Every decimal place, for a computed value whose digits are quoted. */
export const fixed = (value, digits = 6) =>
  (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));

/** A short form for an input value: never padded with zeros. */
export const asInput = value => (Number.isInteger(value) ? String(value) : sign(String(value)));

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

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 *  height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`pac-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight }) {
  return <text className="pac-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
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

/** A linear or logarithmic map from a domain onto a pixel range. */
export function axisScale(domain, range, log = false) {
  const f = value => (log ? Math.log10(value) : value);
  return value => range[0] + (range[1] - range[0]) * (f(value) - f(domain[0])) / (f(domain[1]) - f(domain[0]));
}

/** Axes with ticks and labels outside the plot box. */
export function Axes({ box, sx, sy, xTicks, yTicks, fs, formatX = v => round(v, 2), formatY = v => round(v, 2), width, xTitle, yTitle }) {
  return <g>
    <line className="pac-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    <line className="pac-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />
    {xTicks.map(value => {
      const text = formatX(value);
      return <g key={`x${value}`}>
        <line className="pac-axis" x1={sx(value)} x2={sx(value)} y1={box.bottom} y2={box.bottom + 5} />
        <text className="pac-tick" x={clampX(sx(value), textWidth(text, fs), width)} y={box.bottom + 9 + fs} textAnchor="middle">{text}</text>
      </g>;
    })}
    {yTicks.map(value => {
      const text = formatY(value);
      return <g key={`y${value}`}>
        <line className="pac-axis" x1={box.left - 5} x2={box.left} y1={sy(value)} y2={sy(value)} />
        <text className="pac-tick" x={box.left - 8} y={Math.min(sy(value) + fs * 0.35, box.bottom - 0.1 * fs)} textAnchor="end">{text}</text>
      </g>;
    })}
    {xTitle && <text className="pac-tick" x={box.right} y={box.bottom + 2.3 * fs + 16} textAnchor="end">{xTitle}</text>}
    {yTitle && <text className="pac-tick" x={2} y={box.top - 1.1 * fs}>{yTitle}</text>}
  </g>;
}

/** Height a plot needs below its box for tick labels and an x title. */
export const axisFoot = fs => 2.7 * fs + 22;
/** Height a plot needs above its box for a y title. */
export const axisHead = fs => 1.1 * fs + fs + 6;

/** A polyline through [x, y] pairs already in pixels. */
export const polyline = pairs => pairs.map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ');

/* ------------------------------------------------------------ marks */

/** Label 1: filled blue circle. Label 0: open neutral square. */
export function LabelMark({ x, y, label, r = 6 }) {
  return label === 1
    ? <circle cx={x} cy={y} r={r} fill={ink.blue} stroke={ink.ground} strokeWidth="1.2" />
    : <rect x={x - r + 0.6} y={y - r + 0.6} width={2 * r - 1.2} height={2 * r - 1.2} fill={ink.ground} stroke={ink.neutral} strokeWidth="1.8" />;
}

/** Vertical hatching inside a band, drawn as real lines. */
export function Hatch({ x, y, width, height, colour, step = 5 }) {
  const marks = [];
  for (let offset = step / 2; offset < width; offset += step) marks.push(x + offset);
  return <g>{marks.map((mx, index) => <line key={index} x1={mx} x2={mx} y1={y} y2={y + height} stroke={colour} strokeWidth="1" />)}</g>;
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
  return <div ref={ref} className="pac-table-wrap">
    {mode === 'table'
      ? <table className="pac-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="pac-cards"><p className="pac-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="pac-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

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
    if (!Number.isFinite(parsed)) setError(`Type a number from ${round(min)} to ${round(max)}.`);
    else if (parsed < min || parsed > max) setError(`Keep it from ${round(min)} to ${round(max)}.`);
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9) setError(`Use at most ${decimals} decimal place${decimals === 1 ? '' : 's'}.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  return <label className="pac-field" htmlFor={id}>
    <span>{label}</span>
    <span className="pac-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="pac-field-error" role="alert">{error}</span>}
  </label>;
}

/** A labelled select whose options are short enough to show whole. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <label className="pac-field pac-choice" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="pac-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line !== false && !item.mark && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.line !== false && item.mark && item.mark !== 'block' && item.mark !== 'hatch' && item.mark !== 'ring' && item.mark !== 'diamond' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="4.6" fill={ink.ground} stroke={item.colour} strokeWidth="2" />}
      {item.mark === 'diamond' && <path d="M15 1.5 L20.5 7 L15 12.5 L9.5 7 Z" fill={item.colour} />}
      {item.mark === 'square' && <rect x="10" y="2" width="10" height="10" fill={ink.ground} stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.fill || item.colour} stroke={item.colour} strokeWidth="1" />}
      {item.mark === 'hatch' && <g><rect x="2" y="2" width="26" height="10" fill={item.fill || ink.ground} stroke={item.colour} strokeWidth="1" />
        {[5, 10, 15, 20, 25].map(x => <line key={x} x1={x} x2={x} y1="2" y2="12" stroke={item.colour} strokeWidth="1" />)}</g>}
    </svg>{item.name}</span>)}</p>;
}

/** A row of bits in HTML, wrong bits outlined in rose. */
export function BitRow({ bits, highlight = [] }) {
  return <span className="pac-bits">
    {bits.map((bit, index) => <span key={index}
      className={`pac-bit${highlight.includes(index) ? ' is-wrong' : ''}`}>{bit}</span>)}
  </span>;
}
