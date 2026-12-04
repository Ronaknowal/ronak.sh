import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './active-learning.css';

/* Shared drawing and table primitives for the active-learning lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles, used the same way in every view of the lesson:
 *   class 0 answer / probability        blue
 *   class 1 answer / probability        rose
 *   class 2 probability                 violet
 *   candidate threshold (hypothesis)    violet
 *   labelled centre / anchor            light neutral, drawn as a cross
 *   unlabelled pool item                grey ring
 *   query, selection, learner action    amber
 *   development rows                    cyan
 *   final test rows                     peach
 * Every colour also has a shape, a pattern or a printed label. */

export const ink = {
  light: '#ece6da',
  class0: '#83abe0',
  class1: '#d398b5',
  class2: '#b0a0df',
  hypothesis: '#b0a0df',
  focus: '#e0b16c',
  dev: '#7cc4d0',
  test: '#e3a983',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#33373b',
  faint: '#24272b',
  ground: '#050505',
};
export const classInk = [ink.class0, ink.class1, ink.class2];

/** Every printed number uses a typographic minus sign and no float dust. */
const sign = text => text.replace('-', '−');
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
/** Split a label into lines that fit `room` pixels at label size `fs`. */
export function wrap(text, room, fs) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, fs) > room) { lines.push(line); line = word; } else line = next;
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
  return <div ref={ref} className={`al-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight }) {
  return <text className="al-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}
/** Several stacked label lines; returns nothing when given no lines. */
export function Lines({ x, y, lines, fs, anchor = 'start', fill = ink.neutral, gap = 1.3 }) {
  return <>{lines.map((line, index) => <Label key={index} x={x} y={y + index * gap * fs} anchor={anchor} fill={fill}>{line}</Label>)}</>;
}

/** A filled arrowhead pointing from (x1, y1) to (x2, y2), drawn as a path so it
 * carries the stroke colour. */
export function Arrow({ x1, y1, x2, y2, colour = ink.neutral, width = 1.6, dash, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - head * Math.cos(angle), by = y2 - head * Math.sin(angle);
  const px = Math.sin(angle) * head * 0.5, py = -Math.cos(angle) * head * 0.5;
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M${x2},${y2} L${bx + px},${by + py} L${bx - px},${by - py} Z`} fill={colour} />
  </g>;
}

/** A cross for a labelled centre, centred on its coordinate. */
export function Cross({ cx, cy, r = 6, colour = ink.light, width = 2.4 }) {
  return <g><line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} stroke={colour} strokeWidth={width} />
    <line x1={cx - r} y1={cy + r} x2={cx + r} y2={cy - r} stroke={colour} strokeWidth={width} /></g>;
}
/** A diamond for a query input, centred on its coordinate. */
export function Diamond({ cx, cy, r = 7, colour = ink.focus }) {
  return <path d={`M${cx},${cy - r} L${cx + r},${cy} L${cx},${cy + r} L${cx - r},${cy} Z`} fill={colour} stroke={ink.ground} strokeWidth="1.2" />;
}

/** Integer ticks on a horizontal axis. */
export function XAxis({ y, x, from, to, step = 1, fs, width, left, right, format = value => round(value), title }) {
  const ticks = [];
  for (let value = from; value <= to + 1e-9; value += step) ticks.push(Number(value.toFixed(6)));
  return <g>
    <line className="al-axis" x1={left} x2={right} y1={y} y2={y} />
    {ticks.map(value => {
      const text = format(value);
      return <g key={value}>
        <line className="al-axis" x1={x(value)} x2={x(value)} y1={y} y2={y + 5} />
        <text className="al-tick" x={clampX(x(value), textWidth(text, fs), width)} y={y + 8 + fs} textAnchor="middle">{text}</text>
      </g>;
    })}
    {title && <text className="al-tick" x={right} y={y + 2.3 * fs + 12} textAnchor="end">{title}</text>}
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
  return <div ref={ref} className="al-table-wrap">
    {mode === 'table'
      ? <table className="al-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="al-cards"><p className="al-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="al-excerpt">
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
  return <label className="al-field" htmlFor={id}>
    <span>{label}</span>
    <span className="al-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="al-field-error" role="alert">{error}</span>}
  </label>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="al-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="4.5" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="4.5" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'cross' && <g stroke={item.colour} strokeWidth="2.2"><line x1="10" y1="2" x2="20" y2="12" /><line x1="10" y1="12" x2="20" y2="2" /></g>}
      {item.mark === 'diamond' && <path d="M15,1 L21,7 L15,13 L9,7 Z" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}
