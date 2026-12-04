import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './gp-reading-flow.css';

/* Shared drawing, table and control primitives for the Gaussian-process lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so its labels keep a
 * readable size at every width and text size instead of shrinking with a viewBox.
 * Colour roles, used the same way in every view of the lesson:
 *   observed readings            light neutral dots with a dark rim
 *   posterior mean               blue, solid
 *   latent 95% band              blue fill
 *   new-observation 95% limits   cyan, dashed
 *   prior or sampled functions   violet
 *   target being predicted       amber diamond (focus)
 *   candidate measurement        peach square
 *   data-fit term                rose; complexity term peach */

export const ink = {
  observed: '#ece6da',
  mean: '#83abe0',
  band: '#83abe0',
  limits: '#7cc4d0',
  sample: '#b0a0df',
  sampleFaint: '#7d70a8',
  target: '#e0b16c',
  candidate: '#e3a983',
  rose: '#d398b5',
  peach: '#e3a983',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#2c3034',
  text: '#d9dadc',
};

const minus = text => String(text).replace(/-/g, '−');
/** A computed number: typographic minus, no float dust, tiny round-off printed as 0. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 5 * 10 ** -(digits + 1)) return '0';
  let text = value.toFixed(digits);
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : minus(text);
};

/** Like `round`, but a small nonzero value keeps three significant digits in
 * scientific form; only values below 10⁻¹² print as 0. */
export const sig = (value, digits = 6) => {
  if (!Number.isFinite(value)) return round(value, digits);
  if (Math.abs(value) < 1e-12) return '0';
  if (Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    return `${minus(mantissa)} × 10${[...exponent.replace('+', '')].map(c => marks[c] ?? c).join('')}`;
  }
  return round(value, digits);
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

/** Label size in CSS pixels: never below 13 px, up to three quarters of the reader's
 * text size when the drawing is wide enough to hold it. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 24));
/** Approximate advance of a monospace label. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;
export const clampX = (x, w, width, anchor = 'middle') => {
  if (anchor === 'start') return Math.max(1, Math.min(width - w - 1, x));
  if (anchor === 'end') return Math.min(width - 1, Math.max(w + 1, x));
  return Math.min(width - w / 2 - 1, Math.max(w / 2 + 1, x));
};

/** A drawing at its measured width. `height(width, fs)` and `children({ width, height,
 * fs })` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '', svgProps = {} }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`gpf-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }} {...svgProps}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="gpf-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A real subscript inside SVG text, kept at 12 px or larger. */
export const Sub = ({ fs, children }) => <tspan baselineShift="sub" fontSize={Math.max(12, 0.78 * fs)}>{children}</tspan>;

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

export function scales({ left, right, top, bottom, domain, range }) {
  const x = value => left + (right - left) * (value - domain[0]) / (domain[1] - domain[0]);
  const y = value => bottom - (bottom - top) * (value - range[0]) / (range[1] - range[0]);
  return { x, y };
}

/** Axes with tick marks and labels outside the plot box; no gridlines cross the plot. */
export function Axes({ box, sx, sy, xTicks, yTicks, fs, formatX = v => round(v, 2), formatY = v => round(v, 2), width, xTitle, yTitle }) {
  return <g>
    <line className="gpf-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    <line className="gpf-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />
    {xTicks.map(value => {
      const text = formatX(value);
      return <g key={`x${value}`}>
        <line className="gpf-axis" x1={sx(value)} x2={sx(value)} y1={box.bottom} y2={box.bottom + 5} />
        <text className="gpf-tick" x={clampX(sx(value), textWidth(text, fs), width)} y={box.bottom + 8 + fs} textAnchor="middle">{text}</text>
      </g>;
    })}
    {yTicks.map(value => {
      const text = formatY(value);
      return <g key={`y${value}`}>
        <line className="gpf-axis" x1={box.left - 5} x2={box.left} y1={sy(value)} y2={sy(value)} />
        <text className="gpf-tick" x={box.left - 8} y={Math.min(sy(value) + fs * 0.35, box.bottom - 0.2 * fs)} textAnchor="end">{text}</text>
      </g>;
    })}
    {xTitle && <text className="gpf-tick" x={box.right} y={box.bottom + 2.2 * fs + 12} textAnchor="end">{xTitle}</text>}
    {yTitle && <text className="gpf-tick" x={2} y={box.top - 0.9 * fs}>{yTitle}</text>}
  </g>;
}
/** Space an Axes call needs below and above its box. */
export const axesBelow = (fs, titled = true) => (titled ? 2.6 * fs + 18 : 1.3 * fs + 14);
export const axesAbove = fs => 1.9 * fs;

/** A plot box inside a drawing of width W: room for y tick labels on the left, a y
 * title above and x ticks (and title) below. */
export function plotFrame(W, fs, { yTicks, formatY = v => round(v, 2), plotHeight, titled = true, right = 10, top = 0 }) {
  const left = Math.max(...yTicks.map(value => textWidth(formatY(value), fs))) + 14;
  const boxTop = top + axesAbove(fs);
  const box = { left, right: W - right, top: boxTop, bottom: boxTop + plotHeight };
  return { box, height: box.bottom + axesBelow(fs, titled) };
}

/** A polyline through [x, y] pairs on the given scales. */
export const points = (pairs, sx, sy) => pairs.map(([a, b]) => `${sx(a).toFixed(2)},${sy(b).toFixed(2)}`).join(' ');
/** A closed band between lower and upper curves. */
export const bandPath = (xs, lower, upper, sx, sy) => `M${xs.map((v, i) => `${sx(v).toFixed(2)},${sy(upper[i]).toFixed(2)}`).join(' L')} L${xs.map((v, i) => [v, lower[i]]).reverse().map(([v, l]) => `${sx(v).toFixed(2)},${sy(l).toFixed(2)}`).join(' L')} Z`;

/** A diamond centred on its coordinate. */
export const Diamond = ({ cx, cy, r = 7, fill = ink.target }) => <path d={`M${cx} ${cy - r} L${cx + r} ${cy} L${cx} ${cy + r} L${cx - r} ${cy} Z`} fill={fill} stroke="#050505" strokeWidth="1.2" />;

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit and `narrow` names a
 * smaller column set, that set is tried next (its note joins the caption); if that still
 * does not fit, every row becomes a labelled card. Tables longer than `limit + 2` rows
 * show the first `limit` rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12, narrow = null }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const all = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(all);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, key]);
  useLayoutEffect(() => {
    if ((mode !== 'table' && mode !== 'narrow') || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode(mode === 'table' && narrow ? 'narrow' : 'cards');
  }, [mode, width, key]);
  const reduced = narrow && mode !== 'table';
  const pick = row => (reduced ? narrow.columns.map(index => row[index]) : row);
  const heads = reduced && narrow.headings ? narrow.headings : pick(headings);
  const shown = all.map(pick);
  const title = reduced ? <>{caption}. {narrow.note}</> : caption;
  return <div ref={ref} className="gpf-table-wrap">
    {mode !== 'cards'
      ? <table className={`gpf-table${mode === 'narrow' ? ' is-narrow' : ''}`}><caption>{title}</caption>
        <thead><tr>{heads.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="gpf-cards"><p className="gpf-table-caption">{title}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{heads[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="gpf-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A slider with a typed twin. Only valid values reach the drawing; an invalid draft
 * stays visible with its reason and the last valid drawing remains. */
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
  return <label className="gpf-field" htmlFor={id}>
    <span>{label}</span>
    <span className="gpf-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="gpf-field-error" role="alert">{error}</span>}
  </label>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="gpf-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.mark === 'block' && <rect x="1" y="2" width="28" height="10" fill={item.colour} fillOpacity={item.opacity ?? 1} />}
      {item.line !== false && item.mark !== 'block' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="4.5" fill={item.colour} stroke="#050505" strokeWidth="1" />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="4.5" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'square' && <rect x="10" y="2" width="10" height="10" fill={item.colour} />}
      {item.mark === 'diamond' && <path d="M15 1 L21 7 L15 13 L9 7 Z" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}
