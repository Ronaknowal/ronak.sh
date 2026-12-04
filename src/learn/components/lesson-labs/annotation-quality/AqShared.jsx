import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import '../annotation-quality-labs.css';

/* Shared drawing, control and table primitives for
 * "Data Annotation & Labeling — Advanced Workflows".
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour follows class identity and role, the same in every figure and lab:
 *   class 0, a judgment of 0, an observed 0          blue
 *   class 1, a judgment of 1, an observed 1          coral
 *   no judgment, abstention, a counted copy          grey, dashed
 *   the judgment actually observed (its factor)      white outline
 *   tasks and independent audit references           cyan
 *   review queue (targeted selection)                violet
 *   approved release                                 amber
 *   flow                                             neutral grey arrow */

export const ink = {
  zero: '#8fb4e8',
  zeroFill: '#121b2a',
  one: '#ef8e6f',
  oneFill: '#2b1610',
  data: '#7cc4d0',
  dataFill: '#0f2226',
  release: '#e0b16c',
  releaseFill: '#261d0f',
  review: '#b0a0df',
  reviewFill: '#1c1830',
  text: '#d6d6d6',
  muted: '#9a9ea3',
  dim: '#5f6368',
  axis: '#767b80',
  trace: '#ffffff',
  ground: '#050505',
};

/** Colour pair for a class or judgment value ('0', '1', or anything else = missing). */
export const classInk = value => (String(value) === '1'
  ? { stroke: ink.one, fill: ink.oneFill, text: ink.one, dash: undefined }
  : String(value) === '0'
    ? { stroke: ink.zero, fill: ink.zeroFill, text: ink.zero, dash: undefined }
    : { stroke: ink.muted, fill: 'none', text: ink.muted, dash: '4 3' });

const sign = text => text.replace(/-/g, '−');
/** A number with a typographic minus sign, no float dust and at most `digits` decimals. */
export const round = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  return sign(Number(value.toFixed(digits)).toString());
};
/** A small positive quantity with three significant digits (never rounded to 0). */
export const sig = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 1e-15) return '0';
  return sign(Number(value.toPrecision(digits)).toString());
};
/** Probability written without its leading zero, as in ".9". */
export const prob = (value, digits = 2) => round(value, digits).replace(/^0\./, '.');
/** A probability for a readout: three decimals, but never rounded to 0 or 1. */
export const approx = value => (value === null || value === undefined ? '—'
  : value > 0 && value < 0.0005 ? '< .001' : value < 1 && value > 0.9995 ? '> .999' : `≈ ${prob(value, 3)}`);
/** A fraction { p, q } in lowest terms written "p/q". */
export const frac = f => (!f ? '—' : f.q === 1 ? String(f.p) : `${f.p}/${f.q}`);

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
/** Advance of a monospace label (generous, so boxes never undershoot). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, role = 'img' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className="aq-canvas">
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role={role} aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight }) {
  return <text className="aq-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

/** Several label lines starting at baseline y. */
export function Lines({ x, y, lines, fs, anchor = 'start', fill = ink.text, gap = 1.3 }) {
  return <>{lines.map((line, index) => <Label key={index} x={x} y={y + index * gap * fs} anchor={anchor} fill={fill}>{line}</Label>)}</>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  const head = (suffix, colour) => <marker id={`${id}-${suffix}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 Z" fill={colour} />
  </marker>;
  return <defs>
    {head('fwd', ink.axis)}
    {head('review', ink.review)}
    {head('release', ink.release)}
    {head('data', ink.data)}
    {head('trace', ink.trace)}
  </defs>;
}

/** A box with centred lines of text. */
export function Box({ x, y, w, h, stroke, fill = 'none', dash, lines, fs, textFill = ink.text, radius = 4 }) {
  const top = y + (h - (lines.length - 1) * 1.3 * fs) / 2 + 0.36 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={radius} fill={fill} stroke={stroke} strokeWidth={1.6} strokeDasharray={dash} />
    <Lines x={x + w / 2} y={top} lines={lines} fs={fs} anchor="middle" fill={textFill} />
  </g>;
}

/* ------------------------------------------------------------ controls */

/** One slider with its current value printed in its label. */
export function Slider({ label, value, onChange, min, max, step, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="aq-field" htmlFor={id}>
    <span>{label} <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A small group of buttons for a few named choices. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="aq-field aq-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="aq-choice-buttons">{options.map(([key, text]) => <button key={key} type="button"
      aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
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
  return <div ref={ref} className="aq-table-wrap">
    {mode === 'table'
      ? <table className="aq-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="aq-cards"><p className="aq-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="aq-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
