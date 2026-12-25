import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CELLS, GOAL, LIVE, PIT, STATES } from '../../../data/mdp-models.js';
import './mdp-reader.css';

/* Drawing and table primitives of the MDP lesson.
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles: charged and delivery amber, low battery blue, pit rose, rush violet, easy pale.
 * Every colour also has a printed name or its own shape. */

export const ink = {
  charged: '#e4b752', low: '#7dbbe9', goal: '#e4b752', pit: '#ef8f9a', rush: '#c7a5ee', easy: '#e8e2d6',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#b3ada2', line: '#8b857a', axis: '#6e675c', fill: '#141311',
};

/** Printed numbers: typographic minus, never "−0". */
export const num = (value, digits = 2, keep = false) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const text = value.toFixed(digits), shown = keep ? text : Number(text).toString();
  return (Number(text) === 0 ? shown.replace('-', '') : shown).replace('-', '−');
};
export const cellName = s => `(${STATES[s][0]},\u00a0${STATES[s][1]})`;

const Scale = createContext(1.4);
const px = value => Math.round(value * 100) / 100;

/** `height(E)` and `children(E)` work in units; E is the available width, at most `max`. */
export function Canvas({ label, max = 300, height, live = false, children }) {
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
  const font = Math.max(12.1, Math.min(0.9 * size.rem, size.width / 23.7)), s = font / 10;
  const E = Math.max(236, Math.min(max, size.width / s)), h = typeof height === 'function' ? height(E) : height;
  return <div ref={ref} className="mdp-canvas">
    <svg width={px(E * s)} height={px(h * s)} viewBox={`0 0 ${px(E * s)} ${px(h * s)}`} role={live ? 'group' : 'img'} aria-label={label} style={{ fontSize: `${px(font)}px` }}>
      <Scale.Provider value={s}>{children(E)}</Scale.Provider>
    </svg>
  </div>;
}
const useScale = () => {
  const s = useContext(Scale);
  return value => px(value * s);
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
/** A polyline through points with an arrowhead at its end unless `plain`. */
export function L({ p, c = ink.line, sw = 1.5, dash, plain = false, close = false, fill = 'none', o, head: n = 5.5 }) {
  const k = useScale();
  const path = (rows, shut) => rows.map(([x, y], i) => `${i ? 'L' : 'M'}${k(x)} ${k(y)}`).join('') + (shut ? 'Z' : '');
  if (plain) return <path d={path(p, close)} fill={fill} fillOpacity={o} stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />;
  const [x1, y1] = p[p.length - 2], [x2, y2] = p[p.length - 1], t = Math.atan2(y2 - y1, x2 - x1);
  const back = [x2 - n * Math.cos(t), y2 - n * Math.sin(t)], side = 0.53 * n;
  return <g><path d={path([...p.slice(0, -1), back])} fill="none" stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
    <path d={path([[x2, y2], [back[0] - side * Math.sin(t), back[1] + side * Math.cos(t)], [back[0] + side * Math.sin(t), back[1] - side * Math.cos(t)]], true)} fill={c} /></g>;
}
/** Points of a smooth curve from a to b that leans towards the control point m. */
export const bend = (a, m, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]];
});
/** Arrow width for a chance. */
export const wide = p => 1.2 + 4 * p;

/** A battery 24 units wide and 13 tall: full and amber when charged, one thin blue bar when low. */
export function Battery({ x, y, state, w = 24 }) {
  const h = 0.54 * w, c = ink[state];
  return <g><R x={x} y={y} w={w} h={h} c={c} r={2} sw={1.6} /><R x={x + w} y={y + 0.3 * h} w={0.1 * w} h={0.4 * h} c={c} fill={c} r={0.4} sw={0.5} />
    <R x={x + 0.1 * w} y={y + 0.18 * h} w={state === 'charged' ? 0.8 * w : 0.14 * w} h={0.64 * h} c={c} fill={c} r={0.8} sw={0.5} /></g>;
}

/* ------------------------------------------------------------ the grid as a map */

const STEP = [[0, -1], [0, 1], [-1, 0], [1, 0]];
/** Geometry of the map: a square per cell, with room for row and column numbers. */
export const mapSize = E => { const left = 14, cell = (E - left) / 4; return { left, top: 16, cell, height: 16 + 3 * cell + 1 }; };
export function arrowIn(x, y, a, length) {
  const [dx, dy] = STEP[a];
  return [[x - dx * length / 2, y - dy * length / 2], [x + dx * length / 2, y + dy * length / 2]];
}
/** `tint(s)` gives [colour, opacity]; `inside(s, x, y, cell)` draws a cell's content around its centre. */
export function GridMap({ E, tint, inside, picked, onPick, describe }) {
  const k = useScale(), { left, top, cell } = mapSize(E);
  const at = ([row, column]) => [left + column * cell, top + row * cell];
  const [wx, wy] = at([1, 1]);
  return <g>
    {[0, 1, 2, 3].map(c => <T key={c} x={left + (c + 0.5) * cell} y={11} c={ink.muted}>{c}</T>)}
    {[0, 1, 2].map(r => <T key={r} x={4} y={top + (r + 0.5) * cell + 3.5} c={ink.muted}>{r}</T>)}
    <R x={wx + 1} y={wy + 1} w={cell - 2} h={cell - 2} r={1} c={ink.axis} fill="#4a4640" /><T x={wx + cell / 2} y={wy + cell / 2 + 3.5} c={ink.text}>wall</T>
    {[GOAL, PIT].map(s => { const [x, y] = at(STATES[s]), c = s === GOAL ? ink.goal : ink.pit; return <g key={s}>
      <R x={x + 1} y={y + 1} w={cell - 2} h={cell - 2} r={1} c={c} fill={c} o={0.16} sw={2} />
      <T x={x + cell / 2} y={y + cell / 2 - 2} c={c}>{s === GOAL ? 'drop-off' : 'pit'}</T><T x={x + cell / 2} y={y + cell / 2 + 11} c={c} b>{s === GOAL ? '+10' : '−10'}</T></g>; })}
    {CELLS.map((where, s) => { const [x, y] = at(where), [c, o] = tint ? tint(s) : ['none', 0], on = picked === s;
      return <g key={s}><R x={x + 1} y={y + 1} w={cell - 2} h={cell - 2} r={1} c={on ? '#ffffff' : ink.axis} sw={on ? 3 : 1.2} fill={c} o={o} />
        {inside && inside(s, x + cell / 2, y + cell / 2, cell)}
        {onPick && <rect className="mdp-hit" x={k(x)} y={k(y)} width={k(cell)} height={k(cell)} fill="transparent" role="button" tabIndex={0} aria-pressed={on} aria-label={describe(s)}
          onClick={() => onPick(s)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPick(s); } }} />}</g>; })}
  </g>;
}
/** Amber for a positive value, rose for a negative one; the number is always printed too. */
export const valueTint = v => s => [v[s] >= 0 ? ink.goal : ink.pit, Math.min(0.42, 0.05 + Math.abs(v[s]) / 24)];
export const liveCells = Array.from({ length: LIVE }, (_, s) => s);

/* ------------------------------------------------------------ HTML parts */

export function Figure({ id, children }) {
  return <figure className="mdp-figure" data-figure={id}>{children}</figure>;
}
/** Names the marks of a drawing. */
export function Key({ items }) {
  return <ul className="mdp-key">{items.map(({ name, battery, c, line, dash, box, dot, diamond, hollow }) => <li key={name}>
    <svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true">
      <Scale.Provider value={1}>{battery && <Battery x={1} y={1.5} state={battery} />}{box && <R x={7} y={2} w={13} h={12} c={c} fill={hollow ? 'none' : c} sw={2} />}{diamond && <L plain close p={[[14, 1], [21, 8], [14, 15], [7, 8]]} c={c} fill={c} />}{dot && <C x={14} y={8} r={5} c={c} fill={hollow ? 'none' : c} sw={2} />}</Scale.Provider>
      {line && <line x1="1" x2="27" y1="8" y2="8" stroke={c} strokeWidth="2.6" strokeDasharray={dash} />}
    </svg><span>{name}</span></li>)}</ul>;
}
/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headings, rows }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [fonts, setFonts] = useState(0);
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
  useLayoutEffect(() => { setCards(false); }, [width, fonts]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && ref.current.clientWidth && table.scrollWidth > ref.current.clientWidth + 1) setCards(true); // a hidden box has width 0 and says nothing
  }, [cards, width, fonts]);
  useEffect(() => {
    // Between two font events the table itself can grow: watch it as long as it is a table.
    const table = ref.current.querySelector('table');
    if (cards || !table) return undefined;
    const observer = new ResizeObserver(() => { if (ref.current?.clientWidth && table.scrollWidth > ref.current.clientWidth + 1) setCards(true); });
    observer.observe(table);
    return () => observer.disconnect();
  }, [cards]);
  return <div ref={ref} className="mdp-table">
    {cards ? <><p className="mdp-caption">{caption}</p><ul>{rows.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="mdp-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
  </div>;
}
