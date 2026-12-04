import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './transfer-reader.css';

/* Drawing and table primitives for the transfer-learning lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (never below 13 px, up to three quarters of the reader's text size)
 * instead of shrinking with the SVG. Colour roles follow the Deep Learning visual
 * vocabulary and are the same in every view of the lesson:
 *   supplied inputs                         cyan
 *   learned parameters                      amber
 *   computed values (features, scores)      violet
 *   frozen parameters                       grey fill, labelled "frozen"
 *   added or re-initialized, trains         amber, dashed outline
 *   backward signals and gradients          orange, dashed
 *   second class in a two-class contrast    blue
 * Every colour also has a printed label. */

export const ink = {
  input: '#7dd5e9',
  param: '#e4b752',
  computed: '#c7a5ee',
  frozen: '#a59c8c',
  frozenFill: '#2a2824',
  backward: '#eba36f',
  blue: '#83b4e8',
  text: '#e6e1d6',
  neutral: '#cfc9bd',
  muted: '#a9a397',
  axis: '#6e675c',
  box: '#7a7368',
  fill: '#141311',
  ground: '#0a0a0a',
};

const sign = text => text.replace(/-/g, '−');
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const round = (value, digits = 4) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 10 ** -(digits + 1)) return '0';
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : sign(text);
};
/** Fixed decimals with a typographic minus (for tables of saved values). */
export const fixed = (value, digits = 6) => sign(value.toFixed(digits));
export const vec = (values, digits = 4) => `(${values.map(value => round(value, digits)).join(', ')})`;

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

/** Label size in CSS pixels: never below 13 px, at most three quarters of the reader's text size. */
export const labelSize = (width, rem, divisor = 24) => Math.max(13, Math.min(0.75 * rem, width / divisor));
/** Advance of a monospace label (slightly generous so boxes never clip their text). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns geometry including `height`. */
export function Canvas({ label, layout, children, maxWidth = Infinity, divisor = 24, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const h = Math.max(1, Math.ceil(geometry.height));
  return <div ref={ref} className={`tr-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ ...geometry, width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="tr-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A straight arrow from (x1, y1) to (x2, y2) with a filled head. */
export function Arrow({ x1, y1, x2, y2, colour = ink.muted, dash, width = 1.6, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const back = (dx, dy) => [x2 - head * Math.cos(angle) + dx, y2 - head * Math.sin(angle) + dy];
  const spread = head * 0.55;
  const [ax, ay] = back(-spread * Math.sin(angle), spread * Math.cos(angle));
  const [bx, by] = back(spread * Math.sin(angle), -spread * Math.cos(angle));
  const lx = x2 - (head - 1) * Math.cos(angle);
  const ly = y2 - (head - 1) * Math.sin(angle);
  return <g>
    <line x1={x1} y1={y1} x2={lx} y2={ly} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M${x2},${y2} L${ax},${ay} L${bx},${by} Z`} fill={colour} />
  </g>;
}

/** A cut mark (×) drawn as two strokes, centred on (x, y). */
export function Cut({ x, y, size = 6, colour = ink.text }) {
  return <g><line x1={x - size} y1={y - size} x2={x + size} y2={y + size} stroke={colour} strokeWidth="2.4" />
    <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} stroke={colour} strokeWidth="2.4" /></g>;
}

/** A rectangle with centred (or left-aligned) text lines. A line may be [text, colour]. */
export function Box({ x, y, w, h, lines = [], fs, stroke = ink.box, fill = ink.fill, colour = ink.neutral, dash, strokeWidth = 1.5, weight, align = 'middle' }) {
  const lineH = 1.3 * fs;
  const first = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.35 * fs;
  const tx = align === 'start' ? x + 0.55 * fs : x + w / 2;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, index) => <Label key={index} x={tx} y={first + index * lineH} anchor={align}
      fill={Array.isArray(line) ? line[1] : colour} weight={index === 0 ? weight : undefined}>{Array.isArray(line) ? line[0] : line}</Label>)}
  </g>;
}
/** Width and height a Box needs for its lines. */
export const boxSize = (lines, fs, padX = 0.55, padY = 0.4) => ({
  w: Math.max(...lines.map(line => textWidth(Array.isArray(line) ? line[0] : line, fs))) + 2 * padX * fs,
  h: lines.length * 1.3 * fs + 2 * padY * fs,
});

/** A drawing in the reading flow: no frame, no fill, no heading. */
export function Figure({ children, caption, id, label }) {
  return <figure className="tr-figure" data-figure={id} aria-label={label}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** A coloured key in HTML beside a drawing. */
export function Key({ items }) {
  return <p className="tr-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.mark === 'line' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'box' && <rect x="3" y="1.5" width="24" height="11" fill={item.fill || '#141311'} stroke={item.colour} strokeWidth="2" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.fill || item.colour} stroke={item.colour} strokeWidth="2" />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if it still does not fit, every row becomes a labelled
 * card. Tables longer than `limit + 2` rows show the first `limit` rows and a show-all button. */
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
  return <div ref={ref} className="tr-table-wrap">
    {mode === 'table'
      ? <table className="tr-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="tr-cards"><p className="tr-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="tr-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/** Place a label of width w beside an anchor point, trying offsets until its box avoids
 * every obstacle box (points, other labels) and stays inside the drawing. */
export function placeLabel({ x, y, w, fs, obstacles, bounds, gap = 0.6 }) {
  const h = 1.05 * fs;
  const d = gap * fs + 5;
  const candidates = [
    [d, -0.2 * h], [-d - w, -0.2 * h], [-w / 2, -d], [-w / 2, d + h * 0.8],
    [d, -d], [-d - w, -d], [d, d + 0.5 * h], [-d - w, d + 0.5 * h],
    [2 * d, -0.2 * h], [-2 * d - w, -0.2 * h], [-w / 2, -2 * d], [-w / 2, 2 * d + h * 0.8],
  ];
  const fits = box => box.left >= bounds.left && box.right <= bounds.right && box.top >= bounds.top && box.bottom <= bounds.bottom
    && obstacles.every(o => box.right < o.left || box.left > o.right || box.bottom < o.top || box.top > o.bottom);
  for (const [dx, dy] of candidates) {
    const left = x + dx, baseline = y + dy + 0.35 * fs;
    const box = { left, right: left + w, top: baseline - 0.8 * fs, bottom: baseline + 0.25 * fs };
    if (fits(box)) return { x: left, y: baseline, box };
  }
  const left = x + d, baseline = y + 0.35 * fs;
  return { x: left, y: baseline, box: { left, right: left + w, top: baseline - 0.8 * fs, bottom: baseline + 0.25 * fs } };
}
