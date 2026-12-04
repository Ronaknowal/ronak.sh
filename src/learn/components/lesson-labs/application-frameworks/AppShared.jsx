import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './afw-reader.css';

/* Shared drawing, control and table primitives for the LLM Application Frameworks lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles (the deep-learning visual vocabulary, no green):
 *   the four source passages                        one hue each (cyan, periwinkle, orchid, sand),
 *                                                   kept in every drawing so a passage is recognisable
 *   the question, admitted evidence, the answer     amber
 *   reserved parts of the context window            neutral grey
 *   restricted, skipped or failing items            rose, dashed outline
 *   operations                                      neutral grey arrows, operation written beside */

/** Hue of each source passage, shared by every drawing and lab. */
export const docInk = {
  with: '#7cc4d0',
  close: '#9fb2ee',
  finally: '#d7a8e0',
  dictionary: '#cdb98e',
};

/** Split `text` into lines no wider than `max` CSS pixels at label size `fs`. */
export function wrapLines(text, max, fs) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, fs) > max) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export const ink = {
  data: '#7cc4d0',
  dataFill: '#0f2226',
  query: '#e0b16c',
  queryFill: '#261d0f',
  index: '#b0a0df',
  indexFill: '#1c1830',
  invalid: '#e58a9b',
  invalidFill: '#2c1419',
  background: '#151515',
  grid: '#3d4146',
  frame: '#6a6f75',
  text: '#d6d6d6',
  muted: '#9a9ea3',
  axis: '#8a8f94',
  trace: '#ffffff',
};

const sign = text => text.replace(/-/g, '−');
/** A number with a typographic minus sign, no float dust and at most `digits` decimals. */
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-9) return '0';
  return sign(Number(value.toFixed(digits)).toString());
};
/** Fixed decimals with a typographic minus sign (for aligned score columns). */
export const fixed = (value, digits) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return sign((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits));
};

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
/** Advance of a monospace label (generous, so boxes never undershoot). */
export const textWidth = (text, px) => [...String(text)].reduce((sum, ch) => sum + (ch.charCodeAt(0) < 128 ? 0.62 : 1), 0) * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns an object with a
 * `height`; `children({ width, height, fs, L })` draws it in CSS pixels. */
export function Canvas({ label, layout, children, maxWidth = Infinity }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const L = layout(width, fs);
  const h = Math.max(1, Math.ceil(L.height));
  const w = Math.max(1, Math.ceil(L.width || width));
  return <div ref={ref} className="afw-canvas">
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px`, maxWidth: `${w}px` }}>
      {children({ width: w, height: h, fs, L })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, size }) {
  return <text className="afw-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** Arrowhead markers in the operation grey and the query amber. */
export function Markers({ id }) {
  return <defs>
    <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.axis} />
    </marker>
    <marker id={`${id}-amber`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.query} />
    </marker>
  </defs>;
}

/** Draw a scene built by a layout function: shapes first, then labels on top.
 * Items: { t: 'rect' | 'line' | 'path' | 'circle' | 'text', ... } in CSS pixels. */
export function Scene({ id, items }) {
  const shape = (it, i) => {
    if (it.t === 'rect') return <rect key={i} x={it.x} y={it.y} width={Math.max(0, it.w)} height={Math.max(0, it.h)}
      fill={it.fill || 'none'} stroke={it.stroke || 'none'} strokeWidth={it.sw ?? 1.5} strokeDasharray={it.dash} rx={it.rx} />;
    if (it.t === 'line') return <line key={i} x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} stroke={it.stroke || ink.axis}
      strokeWidth={it.sw ?? 2} strokeDasharray={it.dash} markerEnd={it.arrow ? `url(#${id}-${it.arrow === 'amber' ? 'amber' : 'arrow'})` : undefined} />;
    if (it.t === 'path') return <path key={i} d={it.d} fill={it.fill || 'none'} stroke={it.stroke || 'none'} strokeWidth={it.sw ?? 2}
      strokeDasharray={it.dash} strokeLinejoin="round" />;
    if (it.t === 'circle') return <circle key={i} cx={it.cx} cy={it.cy} r={it.r} fill={it.fill || 'none'} stroke={it.stroke || 'none'} strokeWidth={it.sw ?? 1.5} />;
    return null;
  };
  return <>
    <Markers id={id} />
    {items.filter(it => it.t !== 'text').map(shape)}
    {items.filter(it => it.t === 'text').map((it, i) => <Label key={`t${i}`} x={it.x} y={it.y} anchor={it.anchor} fill={it.fill} weight={it.weight}>{it.s}</Label>)}
  </>;
}

/** A downward arrow with its operation written beside it. */
export function StepArrow({ id, x, y, length, fs, text, colour = ink.axis }) {
  return <g>
    <line x1={x} y1={y} x2={x} y2={y + length} stroke={colour} strokeWidth="2" markerEnd={`url(#${id}-arrow)`} />
    {text && <Label x={x + 0.8 * fs} y={y + length / 2 + 0.35 * fs} fill={ink.text}>{text}</Label>}
  </g>;
}

/** A value cell: a filled box with its text centred inside it. */
export function Cell({ x, y, w, h, value, stroke, fill, dash, strokeWidth = 1.2, color = ink.text, fs }) {
  return <g>
    <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {value !== undefined && value !== '' && <Label x={x + w / 2} y={y + h / 2 + 0.36 * fs} anchor="middle" fill={color}>{value}</Label>}
  </g>;
}

/** A coloured key in HTML beside a drawing: mark, then its name. */
export function Key({ items }) {
  return <p className="afw-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'box' && <rect x="9" y="2" width="11" height="10" fill={item.fill || 'none'} stroke={item.colour} strokeWidth="1.8" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.fill || 'none'} stroke={item.colour} strokeWidth="1.6" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'diamond' && <path d="M15,0.5 L21.5,7 L15,13.5 L8.5,7 Z" fill={item.colour} stroke="#111" />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ label placement */

/** Does the segment (x1, y1)–(x2, y2) enter the box? (Liang–Barsky clipping.) */
export function segmentHitsBox([x1, y1, x2, y2], b) {
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  const edges = [[-dx, x1 - b.left], [dx, b.right - x1], [-dy, y1 - b.top], [dy, b.bottom - y1]];
  for (const [p, q] of edges) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t0 <= t1;
}
export const boxesMeet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const grow = (b, m) => ({ left: b.left - m, right: b.right + m, top: b.top - m, bottom: b.bottom + m });

/** Place short labels beside their points so that no label meets a segment, a box,
 * another label or the frame. Each item: { key, x, y, text, r, prefer }. Candidate
 * positions are tried in order (diagonals first, then the sides, then further out);
 * the first clear one wins, otherwise the one with the fewest conflicts. Returns
 * { [key]: { x, y } } as text anchor-middle positions in CSS pixels. */
export function placeLabels(items, options) {
  // Greedy placement depends on order; try the given order, then reversed and rotated
  // orders, and keep the first arrangement in which every label is clear.
  let best = null;
  const orders = [items, [...items].reverse(), ...items.map((_, k) => [...items.slice(k), ...items.slice(0, k)])];
  for (const order of orders) {
    const result = placeInOrder(order, options);
    if (!best || result.bad < best.bad) best = result;
    if (best.bad === 0) break;
  }
  return best.out;
}

function placeInOrder(items, { segments = [], boxes = [], frame, fs, margin = 3 }) {
  const placed = [];
  const out = {};
  let total = 0;
  const h = 1.32 * fs;
  for (const item of items) {
    const w = textWidth(item.text, fs);
    const r = item.r ?? 4;
    const candidates = [];
    for (const scale of [1, 1.4, 1.9, 2.5, 3.2]) {
      const dx = scale * (r + margin + w / 2 + 2), dy = scale * (r + margin + h / 2 + 1);
      const dirs = { ne: [dx, -dy], nw: [-dx, -dy], se: [dx, dy], sw: [-dx, dy], e: [dx + 2, 0], w: [-dx - 2, 0], n: [0, -dy - 2], s: [0, dy + 2] };
      const order = item.prefer || ['ne', 'nw', 'se', 'sw', 'e', 'w', 'n', 's'];
      for (const d of [...order, ...Object.keys(dirs).filter(k => !order.includes(k))]) candidates.push([item.x + dirs[d][0], item.y + dirs[d][1]]);
    }
    let best = null;
    for (const [cx, cy] of candidates) {
      const box = { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2 };
      const room = grow(box, margin);
      let bad = 0;
      if (frame && (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom)) bad += 100;
      for (const s of segments) if (segmentHitsBox(s, room)) bad += 1;
      for (const b of boxes) if (boxesMeet(b, room)) bad += 1;
      for (const p of placed) if (boxesMeet(p, room)) bad += 1;
      if (!best || bad < best.bad) best = { bad, cx, cy, box };
      if (bad === 0) break;
    }
    placed.push(best.box);
    total += best.bad;
    out[item.key] = { x: best.cx, y: best.cy, clear: best.bad === 0 };
  }
  return { out, bad: total };
}

/* ------------------------------------------------------------ controls */

/** One slider with its current value printed in its label. */
export function Slider({ label, value, onChange, min, max, step = 1, format = v => round(v, 2) }) {
  const id = useId();
  return <label className="afw-field" htmlFor={id}>
    <span>{label} <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A small group of buttons for a few named choices. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="afw-field afw-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="afw-choice-buttons">{options.map(([key, text]) => <button key={key} type="button"
      aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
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
  return <div ref={ref} className="afw-table-wrap">
    {mode === 'table'
      ? <table className="afw-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="afw-cards"><p className="afw-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="afw-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
