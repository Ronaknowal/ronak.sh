import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './mla-reader.css';

/* Drawing and table primitives for the latent attention lesson.
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles (Deep Learning visual vocabulary): inputs cyan, learned maps amber,
 * computed values violet, backward signals orange and dashed. Where two heads are compared,
 * head 0 is blue and head 1 is pink. The stored position pair is cream. Numbers that stay
 * in the cache have a thick outline. */

export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', backward: '#eba36f',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c',
  fill: '#141311', ground: '#0a0a0a',
};
/** Head 0 is blue, head 1 is pink; a saved model with four heads uses all four. */
export const heads = ['#83b4e8', '#f0a0bd', '#7dd5e9', '#e4b752'];
/** The stored position pair. */
export const place = '#e3dccb';

/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const num = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 0.5 * 10 ** -digits) return '0';
  return Number(value.toFixed(digits)).toString().replace('-', '−');
};
export const fixed = (value, digits) => value.toFixed(digits).replace('-', '−');
export const vec = (values, digits = 3) => `[${values.map(value => num(value, digits)).join(', ')}]`;
const subs = '₀₁₂₃₄₅₆₇₈₉';
export const sub = value => String(value).replace(/\d/g, digit => subs[digit]);

/* ---------------------------------------------------------------- canvas */

const Scale = createContext(1.4);

/** `height(E)` and `children(E)` work in units; E is the available width, at most `max`. */
export function Canvas({ label, max = 300, height, children }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 350, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = ref.current.clientWidth || 350;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    update();
    return () => observer.disconnect();
  }, []);
  const font = Math.max(12.1, Math.min(0.9 * size.rem, size.width / 23.7));
  const s = font / 10;
  const E = Math.max(236, Math.min(max, size.width / s));
  const h = typeof height === 'function' ? height(E) : height;
  const px = value => Math.round(value * 100) / 100;
  return <div ref={ref} className="mla-canvas">
    <svg width={px(E * s)} height={px(h * s)} viewBox={`0 0 ${px(E * s)} ${px(h * s)}`} role="img" aria-label={label} style={{ fontSize: `${px(font)}px` }}>
      <Scale.Provider value={s}>{children(E)}</Scale.Provider>
    </svg>
  </div>;
}

const useScale = () => {
  const s = useContext(Scale);
  return value => Math.round(value * s * 100) / 100;
};

/** A label; `y` is its baseline. */
export function T({ x, y, a = 'middle', c = ink.neutral, b = false, children }) {
  const k = useScale();
  return <text x={k(x)} y={k(y)} textAnchor={a} style={{ fill: c, fontWeight: b ? 700 : undefined }}>{children}</text>;
}
export function R({ x, y, w, h, c = ink.line, fill = 'none', dash, sw = 1.4, r = 2, o }) {
  const k = useScale();
  return <rect x={k(x)} y={k(y)} width={Math.max(0, k(w))} height={Math.max(0, k(h))} rx={k(r)} stroke={c} fill={fill} fillOpacity={o} strokeWidth={sw} strokeDasharray={dash} />;
}
export function C({ x, y, r, c = ink.line, fill = ink.fill, sw = 1.6 }) {
  const k = useScale();
  return <circle cx={k(x)} cy={k(y)} r={k(r)} stroke={c} fill={fill} strokeWidth={sw} />;
}
/** A polyline through points, with an arrowhead at its end unless `plain`. */
export function L({ p, c = ink.line, sw = 1.5, dash, plain = false, close = false, fill = 'none', o }) {
  const k = useScale();
  const path = rows => rows.map(([x, y], i) => `${i ? 'L' : 'M'}${k(x)} ${k(y)}`).join('') + (close ? 'Z' : '');
  if (plain) return <path d={path(p)} fill={fill} fillOpacity={o} stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />;
  const [x1, y1] = p[p.length - 2], [x2, y2] = p[p.length - 1];
  const t = Math.atan2(y2 - y1, x2 - x1), n = 5.5, back = [x2 - n * Math.cos(t), y2 - n * Math.sin(t)];
  const head = [[x2, y2], [back[0] - 2.9 * Math.sin(t), back[1] + 2.9 * Math.cos(t)], [back[0] + 2.9 * Math.sin(t), back[1] - 2.9 * Math.cos(t)]];
  return <g><path d={path([...p.slice(0, -1), back])} fill="none" stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
    <path d={`${head.map(([x, y], i) => `${i ? 'L' : 'M'}${k(x)} ${k(y)}`).join('')}Z`} fill={c} /></g>;
}
/** A grid of printed values. `rows` is a list of rows of text. */
export function Cells({ x, y, rows, w = 24, h = 18, c = ink.computed, fill = ink.fill, text = ink.text, sw = 1.4, dash }) {
  return <g>{rows.flatMap((row, i) => row.map((value, j) => <g key={`${i}:${j}`}>
    <R x={x + j * w} y={y + i * h} w={w} h={h} c={c} fill={fill} r={0} sw={sw} dash={dash} />
    {value !== '' && <T x={x + (j + 0.5) * w} y={y + (i + 0.5) * h + 3.6} c={text}>{value}</T>}
  </g>))}</g>;
}
/** A numbered circle. */
export function Node({ x, y, r = 9, c = ink.computed, children, sw }) {
  return <g><C x={x} y={y} r={r} c={c} sw={sw} /><T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>;
}
/** Plot marks that need no text: named in the key below the plot. */
export function Mark({ x, y, shape = 'circle', c, size = 5, hollow = false }) {
  const fill = hollow ? ink.ground : c, d = size;
  if (shape === 'circle') return <C x={x} y={y} r={d} c={c} fill={fill} sw={2} />;
  if (shape === 'cross') return <g><L plain sw={2.6} c={c} p={[[x - d, y - d], [x + d, y + d]]} /><L plain sw={2.6} c={c} p={[[x - d, y + d], [x + d, y - d]]} /></g>;
  const points = { square: [[-d, -d], [d, -d], [d, d], [-d, d]], triangle: [[0, -1.2 * d], [1.1 * d, 0.9 * d], [-1.1 * d, 0.9 * d]], diamond: [[0, -1.35 * d], [1.35 * d, 0], [0, 1.35 * d], [-1.35 * d, 0]] }[shape];
  return <L plain close c={c} fill={fill} sw={2} p={points.map(([a, b]) => [x + a, y + b])} />;
}

/* ---------------------------------------------------------------- HTML parts */

export function Figure({ id, children }) {
  return <figure className="mla-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="mla-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{name}</span></li>)}</ul>;
}

/** A select that takes the whole row, so its chosen option is never cut off. */
export function Pick({ label, value, options, onChange }) {
  return <label className="mla-pick"><span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
}

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headings, rows, limit = 12 }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, open]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, width, open]);
  return <div ref={ref} className="mla-table">
    {cards ? <><p className="mla-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="mla-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="mla-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

/** Which number of a 2 by 2 map a slider changes. */
export const entries = [['0:0', 'top left'], ['0:1', 'top right'], ['1:0', 'bottom left'], ['1:1', 'bottom right']];
export const entryOf = key => key.split(':').map(Number);
export const setEntry = (map, key, value) => { const [r, c] = entryOf(key); return map.map((row, i) => (i === r ? row.map((v, j) => (j === c ? value : v)) : row)); };
/** A square piece of the plane with unit grid lines. Returns the pixel mappings to its children. */
export function Axes({ x, y, size, low, high, lowY = low, step = 1, ticks = true, children }) {
  const px = v => x + (v - low) / (high - low) * size, span = high - low, tall = size;
  const py = v => y + tall - (v - lowY) / span * tall, marks = start => Array.from({ length: Math.floor(span / step) + 1 }, (_, i) => Math.ceil(start / step - 1e-9) * step + i * step).filter(v => v <= start + span + 1e-9);
  return <g>
    {marks(low).map(v => <g key={`x${v}`}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), y], [px(v), y + tall]]} />{ticks && <T x={px(v)} y={y + tall + 14} c={ink.muted}>{num(v)}</T>}</g>)}
    {marks(lowY).map(v => <g key={`y${v}`}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[x, py(v)], [x + size, py(v)]]} />{ticks && <T x={x - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>}</g>)}
    {children(px, py)}
  </g>;
}
