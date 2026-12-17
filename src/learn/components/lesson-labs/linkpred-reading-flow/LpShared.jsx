import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './lp-reader.css';

/* Drawing and table primitives for the link-prediction lesson (adapted from the graph transformer lesson).
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles (Deep Learning visual vocabulary): inputs cyan, learned vectors amber,
 * computed values violet. In the knowledge-graph drawings each relation keeps its own
 * hue (relHue) and its name is written on the arrow. */

export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', backward: '#eba36f',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c',
  fill: '#141311', ground: '#0a0a0a',
};
/** Hue of each node of a small graph, the same in every drawing. */
export const hues = ['#83b4e8', '#f0a0bd', '#efe6cf', '#c98f7a', '#9fb0c4', '#d9b3da', '#7dd5e9', '#e4b752'];
/** One hue per relation of the geography graph, the same in every drawing. */
export const relHue = {
  capital_of: '#f0a0bd', has_capital: '#d9b3da', city_in: '#83b4e8',
  part_of: '#9fb0c4', on_continent: '#c98f7a', borders: '#efe6cf',
};
/** The three shallow scores in plots: neutral tones told apart by shape (relation hues stay with relations). */
export const modelMark = {
  TransE: { c: '#f1ede4', shape: 'circle' }, RotatE: { c: '#b3ada2', shape: 'triangle' }, DistMult: { c: '#8b857a', shape: 'square', hollow: true },
};
/** Held-out facts (test borders, other true answers): a colour no relation uses. */
export const heldOut = '#e8625b';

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
  return <div ref={ref} className="lp-canvas">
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
  return <g><clipPath id={`lp-clip-${id}`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} /></clipPath><g clipPath={`url(#lp-clip-${id})`}>{children}</g></g>;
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

/** A bent line from one point to another, pulled towards a third point. */
export function Curve({ from, to, pull, c = ink.line, sw = 1.4, o }) {
  const k = useScale();
  return <path d={`M${k(from[0])} ${k(from[1])}Q${k(pull[0])} ${k(pull[1])} ${k(to[0])} ${k(to[1])}`} fill="none" stroke={c} strokeWidth={sw} strokeOpacity={o} />;
}
/** The stretch between two circles. */
export const between = (a, b, ra = 10, rb = 11) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return [[a[0] + u[0] * ra, a[1] + u[1] * ra], [b[0] - u[0] * rb, b[1] - u[1] * rb]];
};
/** An operation written inside a circle. */
export function Op({ x, y, children }) {
  return <g><C x={x} y={y} r={8} c={ink.text} /><T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>;
}

/* ---------------------------------------------------------------- HTML parts */

/** Buttons that can be on at the same time. items: [[name, on, press], ...] */
export function Toggles({ label, items }) {
  return <div className="flow-choice" role="group" aria-label={label}><span className="flow-choice-label">{label}</span>
    {items.map(([name, on, press]) => <button key={name} type="button" aria-pressed={on} onClick={press}>{name}</button>)}</div>;
}

export function Figure({ id, children }) {
  return <figure className="lp-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="lp-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{name}</span></li>)}</ul>;
}

/** A select that takes the whole row, so its chosen option is never cut off. */
export function Pick({ label, value, options, onChange }) {
  return <label className="lp-pick"><span>{label}</span>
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
  return <div ref={ref} className="lp-table">
    {cards ? <><p className="lp-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="lp-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="lp-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

/** A square piece of the plane centred on zero. Passes the two coordinate mappings to its children. */
export function Plane({ x, y, size, reach, step = 1, children }) {
  const px = v => x + (v + reach) / (2 * reach) * size, py = v => y + (reach - v) / (2 * reach) * size;
  const marks = [];
  for (let v = -Math.floor(reach / step) * step; v <= reach + 1e-9; v += step) marks.push(Number(v.toFixed(6)));
  return <g>
    {marks.map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), y], [px(v), y + size]]} /><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[x, py(v)], [x + size, py(v)]]} />
      <T x={px(v)} y={y + size + 13} c={ink.muted}>{num(v)}</T><T x={x - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
    {children(px, py)}
  </g>;
}
/** An arrow that is left out when it is too short to have a direction. */
export function Arrow({ p, ...rest }) {
  const [a, b] = [p[0], p[p.length - 1]];
  return Math.hypot(b[0] - a[0], b[1] - a[1]) < 6 ? null : <L p={p} {...rest} />;
}

/* ---------------------------------------------------------------- saved programme results */

export const files = '/learn-code/link-prediction-knowledge-graphs/';
const saved = new Map();
/** A JSON file written by one of the lesson's programmes: { data, error }. */
export function useSaved(file) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    if (!saved.has(file)) saved.set(file, fetch(files + file).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }).catch(error => { saved.delete(file); throw error; }));
    saved.get(file).then(data => live && setState({ data, error: null }), error => live && setState({ data: null, error }));
    return () => { live = false; };
  }, [file]);
  return state;
}
/** Shown while a saved file loads, or if it cannot be loaded. */
export function Waiting({ error, what }) {
  return <p className="lp-waiting" role="status">{error ? `The ${what} could not be loaded (${error.message}). Reload the page to try again.` : `Loading the ${what}…`}</p>;
}
