import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './promptable-reader.css';

/* Drawing and table primitives for the promptable segmentation lesson.
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles: the three meanings of a click keep one colour and one line style each
 * (foam coral and dotted, coffee amber and dashed, whole cup blue and solid);
 * other delivered outlines white; "not this" clicks are crosses.
 */

export const ink = {
  source: '#e4b752', output: '#7dd5e9', box: '#c7a5ee', outline: '#7dd5e9', point: '#ffffff',
  computed: '#c7a5ee', text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397',
  line: '#8b857a', axis: '#6e675c', fill: '#141311', ground: '#0a0a0a', bad: '#f08a7a', exact: '#f1ede4',
};
/** The three meanings of a click: foam, coffee, whole object. */
export const LEVEL = [
  { name: 'foam', c: '#f08a7a', dash: '1.5 3.5' },
  { name: 'coffee', c: '#e4b752', dash: '6 3.5' },
  { name: 'whole cup', c: '#6db7f0', dash: undefined },
];
export const PART_FILL = { '.': '#2b2925', c: '#6db7f0', o: '#e4b752', f: '#f08a7a' };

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
  return <div ref={ref} className="ps-canvas">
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
  return <text x={k(x)} y={k(y)} textAnchor={a} style={{ fill: c, fontWeight: b ? 700 : undefined, stroke: c === '#0a0a0a' ? 'none' : undefined }}>{children}</text>;
}
/** A label kept inside [lo, hi] (units): its width is estimated from the monospace advance. */
export function Tc({ x, y, a = 'middle', c, b, lo = 2, hi, children }) {
  const w = String(children).length * 6.2;
  let left = a === 'start' ? x : a === 'end' ? x - w : x - w / 2;
  left = Math.max(lo, Math.min(hi - w, left));
  return <T x={left} y={y} a="start" c={c} b={b}>{children}</T>;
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
export function L({ p, c = ink.line, sw = 1.5, dash, plain = false, close = false, fill = 'none', o, head: size }) {
  const k = useScale();
  const path = rows => rows.map(([x, y], i) => `${i ? 'L' : 'M'}${k(x)} ${k(y)}`).join('') + (close ? 'Z' : '');
  if (plain) return <path d={path(p)} fill={fill} fillOpacity={o} stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />;
  const [x1, y1] = p[p.length - 2], [x2, y2] = p[p.length - 1];
  const t = Math.atan2(y2 - y1, x2 - x1), n = size ?? 5.5, back = [x2 - n * Math.cos(t), y2 - n * Math.sin(t)];
  const head = [[x2, y2], [back[0] - 0.53 * n * Math.sin(t), back[1] + 0.53 * n * Math.cos(t)], [back[0] + 0.53 * n * Math.sin(t), back[1] - 0.53 * n * Math.cos(t)]];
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
/** Children are cut off at the rectangle (x, y, w, h), in units. */
export function Clip({ x, y, w, h, children }) {
  const k = useScale(), id = useId().replace(/:/g, '');
  return <g><clipPath id={`ps-clip-${id}`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} /></clipPath><g clipPath={`url(#ps-clip-${id})`}>{children}</g></g>;
}
/** A picture file or data address in the rectangle (x, y, w, h). `sharp` keeps its pixels square-edged;
 *  `view` ([x, y, w, h] in picture pixels) with `size` ([W, H]) shows only a part of it;
 *  `M` (3 x 3, picture coordinates, applied before placing) turns or moves it. */
export function Img({ x, y, w, h, href, size, view, M, sharp = false, c = ink.line }) {
  const k = useScale(), id = useId().replace(/:/g, '');
  const [W, H] = size ?? [w, h], [vx, vy, vw, vh] = view ?? [0, 0, W, H];
  const sx = k(w) / vw, sy = k(h) / vh, m = M ?? [[1, 0, 0], [0, 1, 0]];
  const t = v => Number(v.toFixed(5));
  return <g><clipPath id={`ps-img-${id}`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} /></clipPath>
    <g clipPath={`url(#ps-img-${id})`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} fill="#1d1b18" />
      <g transform={`matrix(${t(sx)} 0 0 ${t(sy)} ${t(k(x) - vx * sx)} ${t(k(y) - vy * sy)}) matrix(${[m[0][0], m[1][0], m[0][1], m[1][1], m[0][2], m[1][2]].map(t).join(' ')})`}>
        <image href={href} width={W} height={H} preserveAspectRatio="none" style={sharp ? { imageRendering: 'pixelated' } : undefined} /></g></g>
    {c && <rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} fill="none" stroke={c} strokeWidth={1.2} />}</g>;
}
/** A closed outline over a picture, with a dark edge so that it shows on light and dark parts. */
export function Outline({ p, c = ink.outline, sw = 1.8, dash }) {
  return <g><L plain close p={p} c="#0a0a0a" sw={sw + 2.2} /><L plain close p={p} c={c} sw={sw} dash={dash} /></g>;
}
/** A keypoint: a white dot with a dark ring. */
export function Spot({ x, y, r = 2.2, c = ink.point }) {
  return <C x={x} y={y} r={r} c="#0a0a0a" fill={c} sw={1.4} />;
}

/** Plot marks that need no text: named in the key below the plot. */
export function Mark({ x, y, shape = 'circle', c, size = 5, hollow = false }) {
  const fill = hollow ? ink.ground : c, d = size;
  if (shape === 'circle') return <C x={x} y={y} r={d} c={c} fill={fill} sw={2} />;
  if (shape === 'cross') return <g><L plain sw={2.6} c={c} p={[[x - d, y - d], [x + d, y + d]]} /><L plain sw={2.6} c={c} p={[[x - d, y + d], [x + d, y - d]]} /></g>;
  const points = { square: [[-d, -d], [d, -d], [d, d], [-d, d]], triangle: [[0, -1.2 * d], [1.1 * d, 0.9 * d], [-1.1 * d, 0.9 * d]], diamond: [[0, -1.35 * d], [1.35 * d, 0], [0, 1.35 * d], [-1.35 * d, 0]] }[shape];
  return <L plain close c={c} fill={fill} sw={2} p={points.map(([a, b]) => [x + a, y + b])} />;
}

/** The border of a mask (closed walks in picture pixels) drawn at (x, y) with `k` units per pixel. */
export function Border({ loops, x, y, k: size, c = '#ffffff', dash, sw = 2 }) {
  const k = useScale();
  const path = loops.map(loop => `${loop.map(([a, b], i) => `${i ? 'L' : 'M'}${k(x + a * size)} ${k(y + b * size)}`).join('')}Z`).join('');
  return <g><path d={path} fill="none" stroke="#0a0a0a" strokeWidth={sw + 2.4} strokeLinejoin="round" />
    <path d={path} fill="none" stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" /></g>;
}
/** A click: a white dot for "wanted", a white cross for "not this". */
export function Click({ x, y, not = false, r = 3 }) {
  if (!not) return <C x={x} y={y} r={r} c="#0a0a0a" fill="#ffffff" sw={2} />;
  const lines = [[[x - r, y - r], [x + r, y + r]], [[x - r, y + r], [x + r, y - r]]];
  return <g>{lines.map((p, i) => <L key={i} plain p={p} c="#0a0a0a" sw={5.5} />)}{lines.map((p, i) => <L key={i} plain p={p} c="#ffffff" sw={2.6} />)}</g>;
}

/* ---------------------------------------------------------------- HTML parts */

export function Figure({ id, children }) {
  return <figure className="ps-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="ps-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{name}</span></li>)}</ul>;
}

/** A select that takes the whole row, so its chosen option is never cut off. */
export function Pick({ label, value, options, onChange }) {
  return <label className="ps-pick"><span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
}

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headings, rows, limit = 12, small = false }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, together = v => (typeof v === 'string' ? v.replace(/ \/ /g, '\u00a0/\u00a0') : v),
    shown = (long && !open ? rows.slice(0, limit) : rows).map(row => row.map(together));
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
  return <div ref={ref} className={small ? 'ps-table is-small' : 'ps-table'}>
    {cards ? <><p className="ps-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="ps-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="ps-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

