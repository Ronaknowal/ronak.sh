import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './flow-matching-reader.css';

/* Drawing and table primitives for the flow-matching lesson (a copy of the score-based lesson's primitives).
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles (Deep Learning visual vocabulary, as extended by the DDPM and score-based lessons):
 * data and the data density cyan; noise and its density pink; samples violet; a velocity,
 * marginal or learned, amber, with exact references white and dashed; the flow's
 * deterministic trajectories blue; straight pair paths grey, or, where the lesson separates
 * them by destination, orange (left bump) and teal (right bump). Every colour also has a
 * printed name on or beside the drawing. */

export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', backward: '#eba36f',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c',
  fill: '#141311', ground: '#0a0a0a', bad: '#f08a7a', probe: '#ffffff',
  noise: '#f29bb7', linear: '#78b8f0', cosine: '#e9c060', exact: '#f1ede4',
  flow: '#78b8f0', pair: '#8b857a', left: '#ef7d62', right: '#6fd3c7',
};
/** One hue per digit class, the same in every drawing. */
export const digitHue = ['#f29bb7', '#78b8f0', '#e9c060', '#ef7d62', '#b39af2', '#6fd3c7', '#efe4c8', '#d784dc', '#c49a6c', '#9aa9c4'];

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
  return <div ref={ref} className="fm-canvas">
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
  const k = useScale(), id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  return <g><clipPath id={`fm-clip-${id}`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} /></clipPath><g clipPath={`url(#fm-clip-${id})`}>{children}</g></g>;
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

/** A small filled dot, for clouds of many points. */
export function Dot({ x, y, r = 1.6, c, o = 0.75 }) {
  const k = useScale();
  return <circle cx={k(x)} cy={k(y)} r={k(r)} fill={c} fillOpacity={o} />;
}

/** An 8 x 8 image (or any square list of values in [0, 1]) as grey cells: 0 is black, 1 is white.
 *  `cell` is the cell size in units; `c` the frame colour. `holes` marks masked pixels with a dot. */
export function Pixels({ x, y, values, cell = 6, c = ink.line, holes }) {
  const k = useScale(), n = Math.round(Math.sqrt(values.length));
  return <g>
    {values.map((v, i) => {
      const g = Math.round(Math.max(0, Math.min(1, v)) * 236 + 8);
      return <rect key={i} x={k(x + (i % n) * cell)} y={k(y + Math.floor(i / n) * cell)} width={k(cell) + 0.4} height={k(cell) + 0.4} fill={`rgb(${g},${g},${g})`} />;
    })}
    {holes && holes.map((hole, i) => hole && <circle key={`h${i}`} cx={k(x + (i % n + 0.5) * cell)} cy={k(y + (Math.floor(i / n) + 0.5) * cell)} r={k(cell * 0.16)} fill={ink.bad} />)}
    <rect x={k(x)} y={k(y)} width={k(n * cell)} height={k(n * cell)} fill="none" stroke={c} strokeWidth={1.4} />
  </g>;
}

/* ---------------------------------------------------------------- HTML parts */

/** Buttons that can be on at the same time. items: [[name, on, press], ...] */
export function Toggles({ label, items }) {
  return <div className="flow-choice" role="group" aria-label={label}><span className="flow-choice-label">{label}</span>
    {items.map(([name, on, press]) => <button key={name} type="button" aria-pressed={on} onClick={press}>{name}</button>)}</div>;
}

export function Figure({ id, children }) {
  return <figure className="fm-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="fm-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{name}</span></li>)}</ul>;
}

/** A select that takes the whole row, so its chosen option is never cut off. */
export function Pick({ label, value, options, onChange }) {
  return <label className="fm-pick"><span>{label}</span>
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
  return <div ref={ref} className="fm-table">
    {cards ? <><p className="fm-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="fm-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="fm-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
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

export const files = '/learn-code/flow-matching/';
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
  return <p className="fm-waiting" role="status">{error ? `The ${what} could not be loaded (${error.message}). Reload the page to try again.` : `Loading the ${what}…`}</p>;
}
