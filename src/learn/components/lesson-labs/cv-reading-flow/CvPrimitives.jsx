import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { FileName } from '../../content/FileName.jsx';

// Role and identity colours (module vocabulary): training T blue, selection-held V rose,
// protected assessment A violet; amber marks inspection or a chosen configuration.
export const C = {
  T: '#83abe0', V: '#d398b5', A: '#b0a0df', amber: '#e0b16c', cyan: '#7fc4cf', peach: '#e7a78a',
  neutral: '#b0b4b8', line: '#7a8188', faint: '#4a5056', text: '#e8e8e8', muted: '#b9bec3', bg: '#121212', red: '#e89a8a'
};
export const ROLE = { T: C.T, V: C.V, A: C.A };

/* ---------- text measurement ---------- */
let canvas = null;
const cache = new Map();
const fontFamily = () => {
  const lesson = typeof document !== 'undefined' && document.querySelector('.cv-lesson');
  return (lesson && getComputedStyle(lesson).fontFamily) || '"Space Grotesk", sans-serif';
};
export function tw(text, size, weight = 400) {
  const key = size + '|' + weight + '|' + text;
  if (cache.has(key)) return cache.get(key);
  let width = String(text).length * size * 0.62;
  let reliable = false;
  if (typeof document !== 'undefined') {
    if (!canvas) canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) { ctx.font = `${weight} ${size}px ${fontFamily()}`; width = ctx.measureText(String(text)).width; reliable = !document.fonts || document.fonts.status === 'loaded'; }
  }
  const padded = width * 1.05 + 2;
  if (reliable) cache.set(key, padded);
  return padded;
}
/** Label size in CSS px: follows the reader's text size where the column allows, never below 13 px. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.875 * rem, width / 34));

/* ---------- a drawing measured in real pixels ---------- */
export function useBox() {
  const ref = useRef(null), [box, setBox] = useState({ w: 640, rem: 16, ready: false });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const w = Math.max(200, Math.floor(ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setBox(b => (b.w === w && b.rem === rem && b.ready ? b : { w, rem, ready: true }));
    };
    update();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => setBox(b => ({ ...b, fonts: (b.fonts || 0) + 1 })));
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    window.addEventListener('resize', update);
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, []);
  return { ref, ...box };
}
const MARKER_COLOURS = { n: C.line, a: C.amber, t: C.T, v: C.V, p: C.A, c: C.cyan, r: C.red, k: C.peach };
/**
 * <Draw label layout={(w, fs) => ({height, ...})}>{(L, tools) => svg children}</Draw>
 * layout receives the measured width and label size; the drawing never scales its text.
 */
export function Draw({ label, layout, children, max }) {
  const { ref, w, rem } = useBox();
  const id = useId().replace(/:/g, '');
  const width = max ? Math.min(w, max * rem) : w;
  const fs = labelSize(width, rem);
  const L = layout(width, fs, rem);
  const arrow = colour => {
    const key = Object.keys(MARKER_COLOURS).find(k => MARKER_COLOURS[k] === colour) || 'n';
    return `url(#${id}-${key})`;
  };
  // children may finish the layout (set L.height) while placing their marks
  const content = children(L, { w: width, fs, arrow, hatch: `url(#${id}-hatch)` });
  const H = Math.max(1, Math.ceil(L.height));
  return <div ref={ref} className="cv-draw">
    <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-label={label} style={{ fontSize: fs }}>
      <defs>
        {Object.entries(MARKER_COLOURS).map(([k, c]) => <marker key={k} id={`${id}-${k}`} markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0L9,4.5L0,9Z" fill={c} /></marker>)}
        <pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#5d646b" strokeWidth="2" /></pattern>
      </defs>
      {content}
    </svg>
  </div>;
}

/* ---------- marks ---------- */
export function T({ x, y, children, size, anchor = 'start', fill = C.text, weight, italic, title }) {
  return <text className="cv-t" x={x} y={y} textAnchor={anchor} fill={fill} fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : undefined}>{title && <title>{title}</title>}{children}</text>;
}
/** A straight connector that ends in an arrowhead; the line stops short of its target by `gap`. */
export function Arrow({ x1, y1, x2, y2, colour = C.line, tools, dashed, width = 1.6, gap = 2 }) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  return <line x1={x1} y1={y1} x2={x2 - ux * gap} y2={y2 - uy * gap} stroke={colour} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} markerEnd={tools.arrow(colour)} />;
}
/** A polyline connector with an arrowhead. */
export function Path({ d, colour = C.line, tools, dashed, width = 1.6, head = true }) {
  return <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} markerEnd={head ? tools.arrow(colour) : undefined} />;
}
/** A labelled cell: fill shows role or value; the text sits inside with padding. */
export function Cell({ x, y, w, h, fill = 'none', stroke = C.faint, text, size, textFill = C.text, hatch, outline, title, weight, dash }) {
  return <g>
    {title && <title>{title}</title>}
    <rect x={x} y={y} width={w} height={h} fill={hatch || fill} stroke={stroke} strokeWidth="1" strokeDasharray={dash ? '4 3' : undefined} />
    {outline && <rect x={x + 2.5} y={y + 2.5} width={w - 5} height={h - 5} fill="none" stroke={outline} strokeWidth="2.5" />}
    {text !== undefined && text !== null && text !== '' && <T x={x + w / 2} y={y + h / 2 + size * 0.36} size={size} anchor="middle" fill={textFill} weight={weight}>{text}</T>}
  </g>;
}
export const roleFill = (role, alpha = 0.32) => {
  const hex = ROLE[role] || C.neutral, n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
};
export const tint = (hex, alpha = 0.3) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`; };

/* ---------- figures and panels ---------- */
export function Figure({ id, name, children, caption }) {
  return <figure className="cv-figure" data-drawing={id} aria-label={name}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
/** Side-by-side panels on a wide column; stacked on a narrow one. */
export function Panels({ children, min = 22 }) {
  return <div className="cv-panels" style={{ '--cv-panel-min': `${min}rem` }}>{children}</div>;
}
export function Panel({ title, children }) {
  return <section className="cv-panel">{title && <h4>{title}</h4>}{children}</section>;
}
export function Key({ items }) {
  return <p className="cv-key">{items.map(([colour, text, shape = 'square']) => <span key={text}><i aria-hidden="true" className={`cv-swatch cv-swatch--${shape}`} style={{ background: shape === 'line' ? 'none' : colour, borderColor: colour }} />{text}</span>)}</p>;
}
/** Long file names and parameter paths in captions break only at the shared FileName points, never mid-word. */
const breakable = text => String(text).split(/(\S+)/).map((word, i) => (i % 2 && word.length > 16 && /[A-Za-z0-9][_.][A-Za-z_]/.test(word) ? <FileName key={i} name={word} /> : word));
export function Source({ children }) { return <p className="cv-source">{typeof children === 'string' ? breakable(children) : children}</p>; }

/* ---------- controls ---------- */
export function NumField({ label, value, onChange, min, max, step = 1, width = 6 }) {
  const id = useId(), [draft, setDraft] = useState(String(value)), [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  const apply = raw => {
    setDraft(raw);
    const v = raw.trim() === '' ? NaN : Number(raw.replace('−', '-'));
    if (Number.isFinite(v) && v >= min && v <= max) { setError(''); onChange(v); }
    else setError(`Enter a number from ${min} to ${max}.`);
  };
  return <label className="cv-field" htmlFor={id}><span>{label}</span>
    <input id={id} type="number" inputMode="decimal" value={draft} min={min} max={max} step={step} aria-invalid={Boolean(error)} style={{ width: `${width + 2}ch` }} onChange={e => apply(e.target.value)} />
    {error && <span className="cv-error" role="alert">{error}</span>}</label>;
}
export function TextField({ label, value, onChange, width = 9, error }) {
  const id = useId();
  return <label className="cv-field" htmlFor={id}><span>{label}</span>
    <input id={id} type="text" value={value} aria-invalid={Boolean(error)} style={{ width: `${width + 2}ch` }} onChange={e => onChange(e.target.value)} />
  </label>;
}
export function Select({ label, value, onChange, options }) {
  const id = useId();
  return <label className="cv-field" htmlFor={id}><span>{label}</span>
    <select id={id} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
  </label>;
}
export function Toggle({ pressed, onClick, children, label }) {
  return <button type="button" className="cv-toggle" aria-pressed={pressed} aria-label={label} onClick={onClick}>{children}</button>;
}
export function ResetButton({ onClick }) { return <button type="button" onClick={onClick}>Reset</button>; }

/* ---------- topic table: wraps, then becomes labelled cards; long tables show an excerpt ---------- */
const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
export function Table({ caption, headers, rows, limit = 12 }) {
  const ref = useRef(null), [mode, setMode] = useState('table'), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows, key = signature(shown);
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
  const show = x => (x === '' || x === null || x === undefined ? '—' : x);
  return <div ref={ref} className="cv-table-wrap">
    {mode === 'table'
      ? <table className="cv-table"><caption>{caption}</caption><thead><tr>{headers.map((x, i) => <th key={i} scope="col">{x}</th>)}</tr></thead><tbody>{shown.map((row, i) => <tr key={i}>{row.map((x, j) => <td key={j}>{show(x)}</td>)}</tr>)}</tbody></table>
      : <div className="cv-cards"><p className="cv-table-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((x, j) => <div key={j}><dt>{headers[j]}</dt><dd>{show(x)}</dd></div>)}</dl></li>)}</ul></div>}
    {long && <p className="cv-excerpt"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span> <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
  </div>;
}

/* ---------- layout helpers ---------- */
/** Split items into lines of at most `per` items. */
export const chunk = (items, per) => { const out = []; for (let i = 0; i < items.length; i += per) out.push(items.slice(i, i + per)); return out; };
/** Width of the widest string at a size. */
export const widest = (strings, size) => Math.max(0, ...strings.map(s => tw(s, size)));
/** Greedy word wrap by measured width. */
export function wrapText(text, width, size) {
  const words = String(text).split(' '), lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && tw(next, size) > width) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
/** Wrapped SVG text lines; returns {el, height}. */
export function wrapped(x, y, text, width, size, fill = C.muted, lead = 1.4) {
  const lines = wrapText(text, width, size);
  return { el: <g>{lines.map((l, i) => <T key={i} x={x} y={y + size + i * size * lead} size={size} fill={fill}>{l}</T>)}</g>, height: lines.length * size * lead + size * 0.3 };
}
/** Spread label baselines so neighbours are at least `gap` apart, keeping their order. */
export function spreadY(ys, gap) {
  const order = ys.map((y, i) => i).sort((a, b) => ys[a] - ys[b]), out = ys.slice();
  for (let k = 1; k < order.length; k++) out[order[k]] = Math.max(out[order[k]], out[order[k - 1]] + gap);
  return out;
}
