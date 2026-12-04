import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './evaluation-metrics.css';

/* Shared drawing and table primitives for the evaluation-metrics lesson.
 *
 * Drawings are laid out in CSS pixels at their measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles, used the same way wherever they appear in this lesson:
 *   actual positive item          blue circle
 *   actual negative item          peach square
 *   decision threshold / focus    amber
 *   curve built from a ranking    light neutral line with dots
 *   predictor A / predictor B     cyan diamond / violet diamond
 *   training-mean baseline        rose
 * Every colour also has a shape, a pattern or a printed label. */

export const ink = {
  positive: '#83abe0',
  positiveDim: '#3e5a80',
  negative: '#e3a983',
  negativeDim: '#4a3a30',
  focus: '#e0b16c',
  light: '#ece6da',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#33373b',
  cell: '#1b1d20',
  cyan: '#7cc4d0',
  violet: '#b0a0df',
  rose: '#d398b5',
  ground: '#050505',
};

/** Printed numbers: typographic minus, at most `digits` decimals, no trailing zeros. */
const sign = text => text.replace('-', '−');
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  if (Number.isInteger(value)) return sign(String(value));
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** A count with a thousands separator. */
export const count = value => value.toLocaleString('en-US');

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
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`em-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight }) {
  return <text className="em-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

/** Item marks: a circle for an actual positive, a square for an actual negative. */
export function ItemMark({ x, y, positive, r = 6, dim = false, ring = false }) {
  const colour = positive ? ink.positive : ink.negative;
  if (positive) return <circle cx={x} cy={y} r={r} fill={dim ? 'none' : colour} stroke={colour} strokeWidth={ring ? 2 : 1} />;
  return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={dim ? 'none' : colour} stroke={colour} strokeWidth={ring ? 2 : 1} />;
}

/** Greedy label tiers: each label takes the lowest tier where it clears every
 * label already placed there. Returns the tier index for each input. */
export function tiers(items, gap = 6) {
  const placed = [];
  return items.map(({ x, w }) => {
    let tier = 0;
    while ((placed[tier] || []).some(other => Math.abs(other.x - x) < (other.w + w) / 2 + gap)) tier += 1;
    (placed[tier] = placed[tier] || []).push({ x, w });
    return tier;
  });
}

/** Axes with tick marks and labels outside the plot box. */
export function Axes({ box, sx, sy, xTicks, yTicks, fs, width, formatX = v => round(v, 2), formatY = v => round(v, 2) }) {
  return <g>
    <line className="em-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    <line className="em-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />
    {xTicks.map(value => {
      const text = formatX(value);
      return <g key={`x${value}`}>
        <line className="em-axis" x1={sx(value)} x2={sx(value)} y1={box.bottom} y2={box.bottom + 5} />
        <text className="em-tick" x={clampX(sx(value), textWidth(text, fs), width)} y={box.bottom + 8 + fs} textAnchor="middle">{text}</text>
      </g>;
    })}
    {yTicks.map(value => {
      const text = formatY(value);
      return <g key={`y${value}`}>
        <line className="em-axis" x1={box.left - 5} x2={box.left} y1={sy(value)} y2={sy(value)} />
        <text className="em-tick" x={box.left - 8} y={sy(value) + fs * 0.35} textAnchor="end">{text}</text>
      </g>;
    })}
  </g>;
}

/* ------------------------------------------------------------ label placement */

const inPolygon = (px, py, polygon) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const boxHitsSegment = (box, [x1, y1, x2, y2], pad) => {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.5));
  for (let k = 0; k <= steps; k += 1) {
    const x = x1 + (x2 - x1) * k / steps, y = y1 + (y2 - y1) * k / steps;
    if (x >= box.x0 - pad && x <= box.x1 + pad && y >= box.y0 - pad && y <= box.y1 + pad) return true;
  }
  return false;
};
const boxesOverlap = (a, b, pad) => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;

/** Place short labels beside points without touching any line, mark, fill or
 * other label. `obstacles` holds segments [x1,y1,x2,y2], dots [x,y,r],
 * boxes {x0,y0,x1,y1} and filled polygons. Returns {x, y, anchor} per label. */
export function placeLabels(requests, obstacles, bounds, fs) {
  const placed = [];
  const { segments = [], dots = [], boxes = [], polygons = [] } = obstacles;
  return requests.map(request => {
    const w = textWidth(request.text, fs);
    const d = request.distance ?? 8;
    const candidates = request.candidates || [
      [-d, -d, 'end'], [d, -d, 'start'], [0, -d - 2, 'middle'], [-d - 4, 0.35 * fs, 'end'], [d + 4, 0.35 * fs, 'start'],
      [d, fs + d - 2, 'start'], [-d, fs + d - 2, 'end'], [0, fs + d + 2, 'middle'],
      [-2 * d, -2 * d, 'end'], [2 * d, -2 * d, 'start'], [-2 * d, fs + 2 * d, 'end'], [2 * d, fs + 2 * d, 'start'],
      [3 * d, -4 * d, 'start'], [4 * d, -6 * d, 'start'], [2 * d, -8 * d, 'start'], [6 * d, -3 * d, 'start'], [6 * d, -8 * d, 'start'], [8 * d, -12 * d, 'start'],
      [0, -5 * d, 'middle'], [-3 * d, -4 * d, 'end'], [-2 * d, -6 * d, 'end'], [-4 * d, -8 * d, 'end'], [0, -8 * d, 'middle'],
    ];
    const boxFor = ([dx, dy, anchor]) => {
      const x = request.x + dx, y = request.y + dy;
      const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
      return { x, y, anchor, box: { x0, x1: x0 + w, y0: y - fs, y1: y + 0.35 * fs } };
    };
    const clear = ({ box }) => {
      if (box.x0 < bounds.x0 || box.x1 > bounds.x1 || box.y0 < bounds.y0 || box.y1 > bounds.y1) return false;
      if (segments.some(segment => boxHitsSegment(box, segment, 2))) return false;
      if (dots.some(([x, y, r]) => x > box.x0 - r - 2 && x < box.x1 + r + 2 && y > box.y0 - r - 2 && y < box.y1 + r + 2)) return false;
      if (boxes.some(other => boxesOverlap(box, other, 1)) || placed.some(other => boxesOverlap(box, other, 2))) return false;
      const grid = [0, 0.25, 0.5, 0.75, 1];
      const samples = grid.flatMap(u => grid.map(v => [box.x0 - 2 + u * (box.x1 - box.x0 + 4), box.y0 - 2 + v * (box.y1 - box.y0 + 4)]));
      return !polygons.some(polygon => samples.some(([px, py]) => inPolygon(px, py, polygon)));
    };
    const options = candidates.map(boxFor);
    const choice = options.find(clear) || options[0];
    placed.push(choice.box);
    // A label placed away from its point gets a leader from the point to the nearest box corner.
    const far = Math.hypot(choice.x - request.x, choice.y - request.y) > 3 * d;
    const cx = choice.box.x0 > request.x ? choice.box.x0 - 2 : choice.box.x1 + 2;
    const cy = choice.box.y1 + 2 < request.y ? choice.box.y1 + 2 : choice.box.y0 - 2;
    return { x: choice.x, y: choice.y, anchor: choice.anchor, leader: far ? [request.x, request.y, cx, cy] : null };
  });
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="em-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'circle' && <circle cx="15" cy="7" r="5" fill={item.colour} />}
      {item.mark === 'square' && <rect x="10" y="2" width="10" height="10" fill={item.colour} />}
      {item.mark === 'diamond' && <path d="M15 1 L21 7 L15 13 L9 7 Z" fill={item.colour} />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'outline' && <rect x="3" y="2" width="24" height="10" fill="none" stroke={item.colour} strokeWidth="2" strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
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
  return <div ref={ref} className="em-table-wrap">
    {mode === 'table'
      ? <table className="em-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="em-cards"><p className="em-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="em-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A slider with its current value printed beside it. */
export function Slider({ label, value, onChange, min, max, step, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="em-field" htmlFor={id}>
    <span>{label}: <strong>{format(value)}</strong></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}
