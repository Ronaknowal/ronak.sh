import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './automl-labs.css';

/* Shared drawing, control and table primitives for the AutoML & NAS lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Neutral charcoal ground and the site's amber for focus. Each figure declares
 * its own colour roles in a key beside it; the roles reused across figures are
 *   development / selection rows      blue
 *   refit on all development rows     cyan
 *   inspection rows                   violet
 *   reserved rows                     peach, dashed
 *   focus, the learner's change       amber
 *   invalid or over a limit           rose
 * No green or olive appears anywhere. */

export const ink = {
  text: '#e6e1d8',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  faint: '#5d6166',
  axis: '#666b70',
  guide: '#2f3236',
  blue: '#83abe0',
  cyan: '#7cc4d0',
  violet: '#b0a0df',
  peach: '#e3a983',
  rose: '#d398b5',
  amber: '#e0b16c',
  ground: '#050505',
  panel: '#121417',
};

/* ------------------------------------------------------------ numbers */

/** Every printed number uses a typographic minus sign. */
const sign = text => text.replace('-', '−');
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  if (Number.isInteger(value)) return sign(String(value));
  if (Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const superscript = [...exponent.replace('+', '')].map(character => marks[character] ?? character).join('');
    return `${sign(mantissa)} × 10${superscript}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** Keep every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) => {
  if (!Number.isFinite(value)) return round(value);
  const text = sign(value.toFixed(digits));
  return /^−0\.?0*$/.test(text) ? text.slice(1) : text;
};
/** An exact zero carries no direction, so it is printed as 0. */
export const signed = (value, digits = 6) => {
  if (Math.abs(value) < 1e-12) return '0';
  return value > 0 ? `+${round(value, digits)}` : round(value, digits);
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
/** A generous estimate of a monospace label's advance. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;
export const clampX = (x, w, width, anchor = 'middle') => {
  if (anchor === 'start') return Math.max(1, Math.min(width - w - 1, x));
  if (anchor === 'end') return Math.min(width - 1, Math.max(w + 1, x));
  return Math.min(width - w / 2 - 1, Math.max(w / 2 + 1, x));
};
/** Break text into lines that fit `maxWidth` at label size `px`. A single word
 * longer than the line is kept whole; callers size boxes so that never happens. */
export function wrapWords(text, maxWidth, px) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  words.forEach(word => {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, px) > maxWidth) { lines.push(line); line = word; } else line = next;
  });
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`am-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="am-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A straight arrow whose head is a filled triangle ending exactly at (x2, y2). */
export function Arrow({ x1, y1, x2, y2, colour = ink.neutral, width = 1.8, dash, head = 9 }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 1) return null;
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const px = -uy * head * 0.5;
  const py = ux * head * 0.5;
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M${x2},${y2} L${bx + px},${by + py} L${bx - px},${by - py} Z`} fill={colour} />
  </g>;
}

/** A rectangle holding centred, already-wrapped lines of text. */
export function Box({ x, y, w, h, lines, fs, stroke = ink.neutral, fill = ink.panel, dash, textFill = ink.text, weight }) {
  const lineH = 1.3 * fs;
  const top = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.35 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth="1.6" strokeDasharray={dash} />
    {lines.map((line, index) => <text key={index} className="am-label" x={x + w / 2} y={top + index * lineH}
      textAnchor="middle" style={{ fill: textFill, fontWeight: weight }}>{line}</text>)}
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

/** Axes with tick marks and labels outside the plot box; no gridlines cross the
 * plot, so nothing inside it competes with an annotation. */
export function Axes({ box, sx, sy, xTicks = [], yTicks = [], fs, formatX = v => round(v, 2), formatY = v => round(v, 2), width }) {
  return <g>
    <line className="am-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    {yTicks.length > 0 && <line className="am-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />}
    {xTicks.map(value => {
      const text = formatX(value);
      return <g key={`x${value}`}>
        <line className="am-axis" x1={sx(value)} x2={sx(value)} y1={box.bottom} y2={box.bottom + 5} />
        <text className="am-tick" x={clampX(sx(value), textWidth(text, fs), width)} y={box.bottom + 9 + fs} textAnchor="middle">{text}</text>
      </g>;
    })}
    {yTicks.map(value => {
      const text = formatY(value);
      return <g key={`y${value}`}>
        <line className="am-axis" x1={box.left - 5} x2={box.left} y1={sy(value)} y2={sy(value)} />
        <text className="am-tick" x={box.left - 8} y={sy(value) + fs * 0.35} textAnchor="end">{text}</text>
      </g>;
    })}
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
  return <div ref={ref} className="am-table-wrap">
    {mode === 'table'
      ? <table className="am-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="am-cards"><p className="am-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="am-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A slider with a typed twin. Only valid values reach the drawing; an invalid
 * draft stays visible with its reason and the last valid drawing remains. */
export function Slider({ label, value, onChange, min, max, step, decimals = 2 }) {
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
  return <label className="am-field" htmlFor={id}>
    <span>{label}</span>
    <span className="am-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="am-field-error" role="alert">{error}</span>}
  </label>;
}

/** A labelled select over [value, text] pairs. */
export function Choice({ label, value, options, onChange }) {
  const id = useId();
  return <label className="am-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="am-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 12" width="30" height="12" aria-hidden="true">
      {item.line !== false && <line x1="1" x2="29" y1="6" y2="6" stroke={item.colour} strokeWidth={item.weight || 2.4} strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="6" r="4" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="6" r="4.5" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'square' && <rect x="11" y="2" width="8" height="8" fill="none" stroke={item.colour} strokeWidth="1.6" />}
      {item.mark === 'block' && <rect x="2" y="1" width="26" height="10" fill={item.colour} />}
      {item.mark === 'diamond' && <path d="M15,1 L20,6 L15,11 L10,6 Z" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}

