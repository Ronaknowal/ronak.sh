import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './mem-reader.css';

/* Drawing and table primitives for the lesson Computational Models of Memory.
 * The machinery of the Hodgkin-Huxley lesson's drawings with its own class names, so that neither
 * lesson can break the other.  Drawings are laid out in tenths of the label size ("units": a label
 * is 10 units tall) and painted in CSS pixels.  A drawing that fits in 236 units fits every column.
 *
 * Fixed meaning on the whole page (every colour also has a printed name or a shape):
 *   amber - the held, cued or target item       blue - inhibition (the shared pool, the wipe)
 *   lavender - facilitation (release probability p_rel) and model predictions
 *   neutral - other items, axes, probes          warn - damage, failure, the grid edge
 */

export const ink = {
  I: '#8ab4f8', E: '#e4b752', item: '#e4b752', other: ['#cfc9bd', '#9e978a', '#7d776c'], model: '#c3a6f2', hinder: '#7fa7d9', help: '#f0a35e', warn: '#f08a7a',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c', fill: '#141311', ground: '#0a0a0a',
};

/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const num = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 0.5 * 10 ** -digits) return '0';
  return Number(value.toFixed(digits)).toString().replace('-', '−');
};
export const fixed = (value, digits) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−');
export const signed = (value, digits) => (value >= 0.5 * 10 ** -digits ? '+' : '') + fixed(value, digits);

/* ---------------------------------------------------------------- canvas */

const Scale = createContext(1.4);

/** `height(E)` and `children(E)` work in units; E is the available width, at most `max`. */
export function Canvas({ label, max = 300, height, fit = false, children }) {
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
  // In a lab the drawing leaves half of the window's height for the controls and the result.
  const room = fit && typeof window !== 'undefined' ? 5 * window.innerHeight / height : Infinity;
  const font = Math.max(12.1, Math.min(0.9 * size.rem, size.width / 23.7, room));
  const s = font / 10;
  const E = Math.max(236, Math.min(max, size.width / s));
  const h = typeof height === 'function' ? height(E) : height;
  const px = value => Math.round(value * 100) / 100;
  return <div ref={ref} className="mem-canvas">
    <svg width={px(E * s)} height={px(h * s)} viewBox={`0 0 ${px(E * s)} ${px(h * s)}`} role="img" aria-label={String(label).replace(/_/g, " ")} style={{ fontSize: `${px(font)}px` }}>
      <Scale.Provider value={s}>{children(E)}</Scale.Provider>
    </svg>
  </div>;
}

const useScale = () => {
  const s = useContext(Scale);
  return value => Math.round(value * s * 100) / 100;
};

/** Draws its children in units: for drawings made of paths in unit coordinates (the anatomy kit). */
export function Units({ children }) {
  const s = useContext(Scale);
  return <g transform={`scale(${Math.round(s * 10000) / 10000})`}>{children}</g>;
}

/** "g_Na" is written g with a lowered, smaller "Na"; `sub` makes the lowered part. */
const SUB = /([^\s_(]+)_([A-Za-z0-9]+(?:,[A-Za-z0-9]+)?)/g;
export function rich(text, sub) {
  if (typeof text !== 'string' || !text.includes('_')) return text;
  const out = [];
  let last = 0;
  for (const m of text.matchAll(SUB)) {
    out.push(text.slice(last, m.index) + m[1]);
    out.push(sub(m[2], m.index));
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}
const svgSub = (s, i) => <tspan key={i} baselineShift="sub" fontSize="78%">{s}</tspan>;
export const htmlSub = (s, i) => <sub key={i}>{s}</sub>;

/** A label; `y` is its baseline. */
export function T({ x, y, a = 'middle', c = ink.neutral, b = false, children }) {
  const k = useScale();
  return <text x={k(x)} y={k(y)} textAnchor={a} style={{ fill: c, fontWeight: b ? 700 : undefined }}>{rich(children, svgSub)}</text>;
}
/** A label kept inside [lo, hi] (units): its width is estimated from the monospace advance. */
export function Tc({ x, y, a = 'middle', c, b, lo = 2, hi, children }) {
  const w = String(children).replace(/_/g, '').length * 6.2;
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
  return <figure className="mem-figure" data-figure={id}>{children}</figure>;
}

/** Names the marks of a drawing, with their current values where useful. */
export function Key({ items }) {
  return <ul className="mem-key">{items.map(({ name, shape, c, line, dash, hollow }) => <li key={name}>
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      {line ? <line x1="1" x2="25" y1="7" y2="7" stroke={c} strokeWidth="2.6" strokeDasharray={dash} /> : <Scale.Provider value={1}><Mark x={13} y={7} size={4.4} shape={shape} c={c} hollow={hollow} /></Scale.Provider>}
    </svg><span>{rich(name, htmlSub)}</span></li>)}</ul>;
}

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headings, rows, limit = 12 }) {
  const h = v => rich(v, htmlSub);
  caption = h(caption); headings = headings.map(h); rows = rows.map(row => row.map(h));
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [fonts, setFonts] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // A font that arrives late changes the width of the words, not of the box: measure again.
    let mounted = true;
    const again = () => { if (mounted) setFonts(n => n + 1); };
    document.fonts?.ready.then(again);
    document.fonts?.addEventListener?.('loadingdone', again);
    return () => { mounted = false; document.fonts?.removeEventListener?.('loadingdone', again); };
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, open, fonts]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && ref.current.clientWidth && table.scrollWidth > ref.current.clientWidth + 1) setCards(true); // a hidden box has width 0 and says nothing
  }, [cards, width, open, fonts]);
  useEffect(() => {
    // Between two font events the table itself can grow: watch it as long as it is a table.
    const table = ref.current.querySelector('table');
    if (cards || !table) return undefined;
    const observer = new ResizeObserver(() => { if (ref.current?.clientWidth && table.scrollWidth > ref.current.clientWidth + 1) setCards(true); });
    observer.observe(table);
    return () => observer.disconnect();
  }, [cards, open]);
  return <div ref={ref} className="mem-table">
    {cards ? <><p className="mem-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="mem-caption">{caption}</caption><thead><tr>{headings.map((heading, i) => <th key={i} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="mem-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

