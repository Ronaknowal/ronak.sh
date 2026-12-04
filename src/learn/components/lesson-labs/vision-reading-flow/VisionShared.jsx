import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './vision-reader.css';

/* Shared drawing, control and table primitives for the Computer Vision Libraries lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles follow the deep-learning visual vocabulary:
 *   the image's own pixels             their actual colour (the object is RGB 255, 64, 0)
 *   supplied data and annotations      cyan
 *   kernel weights                     amber
 *   computed values                    violet; signed output cells use amber (+) and blue (−)
 *   operations                         neutral grey arrows, operation written beside
 *   values that are not a class        rose, dashed outline
 *   traced or selected element         thick white outline plus a text marker */

export const ink = {
  data: '#7cc4d0',
  dataFill: '#0f2226',
  param: '#e0b16c',
  paramFill: '#261d0f',
  computed: '#b0a0df',
  computedFill: '#1c1830',
  positiveFill: '#3a2a10',
  negativeFill: '#13263a',
  negative: '#8fb8e8',
  invalid: '#e58a9b',
  invalidFill: '#2c1419',
  object: '#ff4000',
  background: '#151515',
  grid: '#5c6066',
  text: '#d6d6d6',
  muted: '#9a9ea3',
  axis: '#8a8f94',
  trace: '#ffffff',
};

const sign = text => text.replace(/-/g, '−');
/** A number with a typographic minus sign, no float dust and at most `digits` decimals. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-9) return '0';
  return sign(Number(value.toFixed(digits)).toString());
};
export const list = (values, digits = 6) => `[${values.map(value => round(value, digits)).join(', ')}]`;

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

/** A drawing at its measured width. `layout(width, fs)` returns an object with a
 * `height`; `children({ width, height, fs, L })` draws it in CSS pixels. */
export function Canvas({ label, layout, children, maxWidth = Infinity }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const L = layout(width, fs);
  const h = Math.max(1, Math.ceil(L.height));
  return <div ref={ref} className="vl-canvas">
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs, L })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, size }) {
  return <text className="vl-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** Arrowhead markers. */
export function Markers({ id }) {
  return <defs>
    <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.axis} />
    </marker>
  </defs>;
}

/** A downward arrow with its operation written beside it. */
export function StepArrow({ id, x, y, length, fs, text }) {
  return <g>
    <line x1={x} y1={y} x2={x} y2={y + length} stroke={ink.axis} strokeWidth="2" markerEnd={`url(#${id}-arrow)`} />
    <Label x={x + 0.8 * fs} y={y + length / 2 + 0.35 * fs} fill={ink.text}>{text}</Label>
  </g>;
}

/** A value cell: a filled box with its number centred inside it. */
export function Cell({ x, y, w, h, value, stroke, fill, dash, strokeWidth = 1.2, color = ink.text, fs }) {
  return <g>
    <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {value !== undefined && value !== '' && <Label x={x + w / 2} y={y + h / 2 + 0.36 * fs} anchor="middle" fill={color}>{value}</Label>}
  </g>;
}

/** A coloured key in HTML beside a drawing: mark, then its name. */
export function Key({ items }) {
  return <p className="vl-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'box' && <rect x="8" y="1" width="14" height="12" fill={item.fill || 'none'} stroke={item.colour} strokeWidth="1.8" strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ controls */

/** One slider with its current value printed in its label. */
export function Slider({ label, value, onChange, min, max, step = 1, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="vl-field" htmlFor={id}>
    <span>{label} <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A small group of buttons for a few named choices. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="vl-field vl-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="vl-choice-buttons">{options.map(([key, text]) => <button key={key} type="button"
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
  return <div ref={ref} className="vl-table-wrap">
    {mode === 'table'
      ? <table className="vl-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="vl-cards"><p className="vl-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="vl-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
