import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './xa-reader.css';

/* Drawing and table primitives for the cross-attention lesson.
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles (Deep Learning visual vocabulary): inputs cyan, learned maps amber,
 * computed values violet, backward signals orange and dashed, frozen parts grey.
 * The three memory rows A, B and C keep their own hue in every drawing. */

export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', backward: '#eba36f',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c',
  fill: '#141311', ground: '#0a0a0a',
};
/** Hue of memory rows A, B, C (and D, E where a drawing has five). */
export const hues = ['#83b4e8', '#f0a0bd', '#efe6cf', '#c98f7a', '#9fb0c4'];
export const names = ['A', 'B', 'C', 'D', 'E'];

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
  return <div ref={ref} className="xa-canvas">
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

/** A ring with a drawn plus or multiply sign. */
export function Op({ x, y, sign = '+', r = 7, c = ink.text }) {
  const d = sign === '+' ? 4 : 3;
  return <g><C x={x} y={y} r={r} c={c} />
    {sign === '+' ? <><L plain c={c} p={[[x - d, y], [x + d, y]]} /><L plain c={c} p={[[x, y - d], [x, y + d]]} /></>
      : <><L plain c={c} p={[[x - d, y - d], [x + d, y + d]]} /><L plain c={c} p={[[x - d, y + d], [x + d, y - d]]} /></>}</g>;
}
/** A labelled box. Frozen parts are grey and dashed. */
export function Box({ x, y, w, h = 18, c = ink.text, frozen = false, children }) {
  return <g><R x={x} y={y} w={w} h={h} c={frozen ? ink.muted : c} dash={frozen ? '4 3' : undefined} fill={ink.fill} sw={1.6} />
    <T x={x + w / 2} y={y + h / 2 + 3.6} c={frozen ? ink.muted : ink.text}>{children}</T></g>;
}
/** Short wires between parts of a drawing. */
export const right = (x1, x2, y, c, props) => <L c={c} p={[[x1, y], [x2, y]]} {...props} />;
export const down = (x, y1, y2, c, props) => <L c={c} p={[[x, y1], [x, y2]]} {...props} />;

/** The 8 by 8 counts with the patch grid; `patch` is outlined. */
export function Digit({ x, y, pixels, cell = 10, patch, grid = true }) {
  return <g>{pixels.map((v, i) => { const shade = Math.round(v / 16 * 225) + 12; return <R key={i} x={x + (i % 8) * cell} y={y + Math.floor(i / 8) * cell} w={cell} h={cell} r={0} c="none" fill={`rgb(${shade},${shade},${shade})`} />; })}
    {grid && Array.from({ length: 5 }, (_, i) => <g key={i}><L plain c={ink.axis} sw={1} p={[[x + i * 2 * cell, y], [x + i * 2 * cell, y + 8 * cell]]} /><L plain c={ink.axis} sw={1} p={[[x, y + i * 2 * cell], [x + 8 * cell, y + i * 2 * cell]]} /></g>)}
    {!grid && <R x={x} y={y} w={8 * cell} h={8 * cell} r={0} c={ink.input} />}
    {patch !== undefined && <R x={x + (patch % 4) * 2 * cell} y={y + (patch >> 2) * 2 * cell} w={2 * cell} h={2 * cell} r={0} c="#ffcf5c" sw={3} />}</g>;
}
/** The handwritten zero used by the static drawings (image 79 of the data). */
export const zero = [0, 0, 10, 12, 10, 0, 0, 0, 0, 3, 16, 16, 16, 4, 0, 0, 0, 7, 15, 3, 8, 13, 0, 0, 0, 8, 12, 0, 0, 14, 1, 0, 0, 8, 12, 0, 0, 7, 8, 0, 0, 5, 13, 0, 0, 4, 8, 0, 0, 0, 14, 8, 0, 10, 8, 0, 0, 0, 7, 12, 13, 12, 4, 0];

/* ---------------------------------------------------------------- HTML parts */

export function Figure({ id, children }) {
  return <figure className="xa-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="xa-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{name}</span></li>)}</ul>;
}

/** A select that takes the whole row, so its chosen option is never cut off. */
export function Pick({ label, value, options, onChange }) {
  return <label className="xa-pick"><span>{label}</span>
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
  return <div ref={ref} className="xa-table">
    {cards ? <><p className="xa-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="xa-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="xa-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}
