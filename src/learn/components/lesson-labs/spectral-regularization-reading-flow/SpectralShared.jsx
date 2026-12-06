import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './spectral-reader.css';

/* Drawing and table primitives for the spectral normalization and gradient penalty lesson.
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles (Deep Learning visual vocabulary): inputs cyan, learned weights amber,
 * computed values violet, backward signals orange and dashed, operations neutral boxes.
 * In value grids a warm fill is positive and a blue fill is negative. */

export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', backward: '#eba36f',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c',
  fill: '#141311', ground: '#0a0a0a',
};
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const num = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 0.5 * 10 ** -digits) return '0';
  return Number(value.toFixed(digits)).toString().replace('-', '−');
};
export const fixed = (value, digits) => value.toFixed(digits).replace('-', '−');
export const vec = (values, digits = 3) => `[${values.map(value => num(value, digits)).join(', ')}]`;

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
  return <div ref={ref} className="sn-canvas">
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
/** A grid of printed numbers; the fill shows the sign. `rows` is a list of rows of numbers. */
export function Grid({ x, y, rows, w = 34, h = 18, c = ink.param, marked, show = value => num(value, 2) }) {
  return <g>{rows.flatMap((row, i) => row.map((value, j) => <R key={`${i}:${j}`} x={x + j * w} y={y + i * h} w={w} h={h} c={c} r={0} fill={value > 1e-9 ? '#33270f' : value < -1e-9 ? '#12283a' : ink.fill} />))}
    {marked && <R x={x + marked[1] * w} y={y + marked[0] * h} w={w} h={h} c={ink.text} sw={3} r={0} />}
    {rows.flatMap((row, i) => row.map((value, j) => <T key={`${i}:${j}`} x={x + (j + 0.5) * w} y={y + (i + 0.5) * h + 3.6} c={ink.text}>{show(value)}</T>))}</g>;
}
/** A numbered circle. */
export function Node({ x, y, r = 9, c = ink.computed, children, sw }) {
  return <g><C x={x} y={y} r={r} c={c} sw={sw} /><T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>;
}
/** An operation: a rounded box with its sign or name inside. */
export function Op({ x, y, w = 20, h = 20, c = ink.neutral, children }) {
  return <g><R x={x - w / 2} y={y - h / 2} w={w} h={h} c={c} fill={ink.fill} r={4} /><T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>;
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
  return <figure className="sn-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="sn-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{name}</span></li>)}</ul>;
}

/** A select that takes the whole row, so its chosen option is never cut off. */
export function Pick({ label, value, options, onChange }) {
  return <label className="sn-pick"><span>{label}</span>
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
  return <div ref={ref} className="sn-table">
    {cards ? <><p className="sn-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="sn-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="sn-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

/* ---------------------------------------------------------------- plots */

/** The parts of a curve between two heights, so that no line leaves its plot. */
export function between(points, low, high) {
  const parts = [];
  let part = [];
  const cut = (a, b, y) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y];
  points.forEach((point, i) => {
    const before = points[i - 1], inside = point[1] >= low && point[1] <= high;
    if (before) {
      const edges = [low, high].filter(y => (before[1] - y) * (point[1] - y) < 0).map(y => cut(before, point, y)).sort((a, b) => a[0] - b[0]);
      edges.forEach(edge => { part.push(edge); if (part.length > 1) { parts.push(part); part = []; } });
    }
    if (inside) part.push(point);
    else if (part.length) { if (part.length > 1) parts.push(part); part = []; }
  });
  if (part.length > 1) parts.push(part);
  return parts;
}

/** A plot with its own axis names. `x` and `y` are [low, high]; `children(px, py)` draws inside.
 *  With `equal`, one unit has the same length on both axes and `size` limits the width. */
export function Plot({ label, x, y, xTicks, yTicks, xName, yName, h = 120, equal = false, size = 210, max = 300, grid = true, children }) {
  const text = value => num(value, 2), left = 6.1 * Math.max(...yTicks.map(v => text(v).length)) + 8, last = 3.1 * text(xTicks.at(-1)).length + 1;
  const wide = E => (equal ? Math.min(size, E - left - last) : E - left - last), tall = E => (equal ? wide(E) * (y[1] - y[0]) / (x[1] - x[0]) : h);
  return <Canvas label={label} max={max} height={E => tall(E) + 47}>{E => {
    const W = wide(E), H = tall(E), x0 = left + (E - left - last - W) / 2, y0 = 17;
    const px = v => x0 + (v - x[0]) / (x[1] - x[0]) * W, py = v => y0 + H - (v - y[0]) / (y[1] - y[0]) * H;
    return <g>
      <T x={x0 - left + 2} y={9} a="start" c={ink.muted}>{yName}</T><T x={x0 + W / 2} y={y0 + H + 27} c={ink.muted}>{xName}</T>
      {xTicks.map(v => <g key={v}>{grid && <L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), y0], [px(v), y0 + H]]} />}<T x={px(v)} y={y0 + H + 13} c={ink.muted}>{text(v)}</T></g>)}
      {yTicks.map(v => <g key={v}>{grid && <L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[x0, py(v)], [x0 + W, py(v)]]} />}<T x={x0 - 7} y={py(v) + 3.6} a="end" c={ink.muted}>{text(v)}</T></g>)}
      <L plain c={ink.axis} sw={1.2} p={[[x0, y0], [x0, y0 + H], [x0 + W, y0 + H]]} />
      {children(px, py)}
    </g>; }}</Canvas>;
}

/** Square planes on one shared scale. Each item has a title, an optional note and a drawing. */
export function Planes({ label, items, reach, ticks, xName, yName, columns = () => items.length, size = 110, max = 300 }) {
  const note = items.some(item => item.note) ? 14 : 0, side = E => Math.min(size, (E - 26 - 10 * (columns(E) - 1)) / columns(E)), step = E => side(E) + 31 + note;
  return <Canvas label={label} max={max} height={E => 13 + Math.ceil(items.length / columns(E)) * step(E) + 12}>{E => {
    const n = columns(E), s = side(E), x0 = 20 + (E - 26 - n * s - 10 * (n - 1)) / 2, rows = Math.ceil(items.length / n);
    return <g><T x={x0 - 18} y={9} a="start" c={ink.muted}>{yName}</T>
      {items.map((item, i) => { const x = x0 + (i % n) * (s + 10), y = 13 + Math.floor(i / n) * step(E) + 15 + note;
        const px = v => x + (v + reach) / (2 * reach) * s, py = v => y + (reach - v) / (2 * reach) * s;
        return <g key={item.title}>
          <T x={x + s / 2} y={y - 5 - note} c={ink.text}>{item.title}</T>{item.note && <T x={x + s / 2} y={y - 5} c={ink.muted}>{item.note}</T>}
          <R x={x} y={y} w={s} h={s} r={0} c="#34312c" sw={1} />
          {ticks.map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), y], [px(v), y + s]]} /><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[x, py(v)], [x + s, py(v)]]} />
            <T x={px(v)} y={y + s + 12} c={ink.muted}>{num(v)}</T>{i % n === 0 && <T x={x - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>}</g>)}
          {item.draw(px, py)}
        </g>; })}
      <T x={x0 + (n * s + 10 * (n - 1)) / 2} y={13 + rows * step(E) + 7} c={ink.muted}>{xName}</T>
    </g>; }}</Canvas>;
}
