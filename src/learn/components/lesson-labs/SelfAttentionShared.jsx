import { useLayoutEffect, useRef, useState } from 'react';
import { MathBlock } from '../content/Math.jsx';
import './self-attention-labs.css';

/* Drawing and table primitives for the self-attention lesson.
 *
 * Every drawing is 340 units wide and fills its column up to a limit in rem, so it never
 * scrolls and its labels stay above 12 CSS px on a 350 px column. Colours follow the Deep
 * Learning visual vocabulary: cyan inputs, amber learned maps, violet computed values,
 * orange dashed backward signals, grey forward arrows. */

export const ink = {
  input: '#77cddb',
  param: '#e4b752',
  computed: '#be9cf5',
  second: '#83b4e8',
  backward: '#eda064',
  edge: '#99978f',
  text: '#e8e6df',
  muted: '#b7b3aa',
  faint: '#5d5a54',
};
export const WIDTH = 340;

/** Printed numbers: true minus sign, trailing zeros trimmed, never "−0". */
export const num = (value, digits = 4) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return (Number(value.toFixed(digits)) + 0).toString().replace('-', '−');
};
export const vec = (values, digits = 4) => `[${values.map(v => num(v, digits)).join(', ')}]`;
/** Large counts as "8.59 billion", independent of the browser's language. */
export const big = value => value >= 1e12 ? `${num(value / 1e12, 2)} trillion`
  : value >= 1e9 ? `${num(value / 1e9, 2)} billion`
    : value >= 1e6 ? `${num(value / 1e6, 2)} million` : `${num(value / 1e3, 1)} thousand`;

export function Drawing({ id, label, height, children, small }) {
  return <figure className={`sa-drawing${small ? ' is-small' : ''}`} data-figure={id}>
    <svg viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-label={label}>{children}</svg>
  </figure>;
}

export function T({ x, y, children, color = ink.text, anchor = 'middle', size = 13 }) {
  return <text className="sa-label" x={x} y={y} fill={color} textAnchor={anchor} fontSize={size}>{children}</text>;
}
/** A letter with a real subscript. */
export function Sub({ children }) {
  return <tspan fontSize={12} dy={4}>{children}</tspan>;
}

export function Arrow({ x1, y1, x2, y2, color = ink.edge, dashed = false, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1),
    tip = side => `${x2 - head * Math.cos(angle + side)},${y2 - head * Math.sin(angle + side)}`;
  return <g stroke={color} fill={color} strokeWidth={1.4}>
    <line x1={x1} y1={y1} x2={x2 - (head - 2) * Math.cos(angle)} y2={y2 - (head - 2) * Math.sin(angle)} strokeDasharray={dashed ? '5 4' : undefined} />
    <polygon points={`${x2},${y2} ${tip(.45)} ${tip(-.45)}`} stroke="none" />
  </g>;
}

/** A blocked mark drawn as two strokes, centred on (x, y). */
export function Cut({ x, y, size = 6, color = ink.text }) {
  return <g stroke={color} strokeWidth={2}><line x1={x - size} y1={y - size} x2={x + size} y2={y + size} /><line x1={x - size} y1={y + size} x2={x + size} y2={y - size} /></g>;
}

/** A numbered grid. Pale amber fill means positive, pale blue negative. `rows` and `columns` name the axes. */
export function Grid({ x, y, values, cw = 28, ch = 24, role = 'computed', digits = 4, rows, columns, plain = false, size = 13, colors, marked }) {
  return <g>
    {columns?.map((name, j) => <T key={`c${j}`} x={x + (j + .5) * cw} y={y - 6} color={ink.muted}>{name}</T>)}
    {rows?.map((name, i) => <T key={`r${i}`} x={x - 6} y={y + (i + .5) * ch + 4.5} anchor="end" color={ink.muted}>{name}</T>)}
    {values.map((row, i) => row.map((v, j) => {
      const number = typeof v === 'number';
      return <g key={`${i}-${j}`}>
        <rect x={x + j * cw} y={y + i * ch} width={cw} height={ch} stroke={colors?.[j] || ink[role]}
          fill={!plain && number && v > 1e-9 ? '#e4b75222' : !plain && number && v < -1e-9 ? '#77a9db2e' : 'none'} />
        {v !== '' && <T x={x + (j + .5) * cw} y={y + (i + .5) * ch + 4.5} size={size}>{number ? num(v, digits) : v}</T>}
      </g>;
    }))}
    {marked?.map(([i, j, w = 1], k) => <rect key={`m${k}`} x={x + j * cw + 1} y={y + i * ch + 1} width={w * cw - 2} height={ch - 2} fill="none" stroke="#fff" strokeWidth={2} />)}
  </g>;
}

/** Put a short label near a point so that its box clears every line, disc and earlier label. */
export function placeLabel({ x, y, w, lines = [], discs = [], boxes = [], bounds, radii = [13, 17, 22, 28, 36, 46, 58] }) {
  const hw = w / 2 + 2, hh = 8;
  const clearOfLine = ([ax, ay, bx, by], cx, cy) => {
    const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
    for (let i = 0; i <= steps; i++) {
      const px = ax + (bx - ax) * i / steps, py = ay + (by - ay) * i / steps;
      if (Math.abs(px - cx) < hw + 1 && Math.abs(py - cy) < hh + 1) return false;
    }
    return true;
  };
  for (const r of radii) for (let k = 0; k < 16; k++) {
    const angle = -Math.PI / 4 + k * Math.PI / 8, cx = x + (r + w / 2 - 4) * Math.cos(angle), cy = y + r * Math.sin(angle);
    if (cx - hw < bounds[0] || cx + hw > bounds[2] || cy - hh < bounds[1] || cy + hh > bounds[3]) continue;
    if (discs.some(([dx, dy, dr]) => Math.hypot(Math.max(0, Math.abs(dx - cx) - hw), Math.max(0, Math.abs(dy - cy) - hh)) < dr + 1)) continue;
    if (boxes.some(([bx, by, bw]) => Math.abs(bx - cx) < hw + bw / 2 + 2 && Math.abs(by - cy) < 2 * hh)) continue;
    if (lines.every(line => clearOfLine(line, cx, cy))) return { x: cx, y: cy + 4.5, box: [cx, cy, w] };
  }
  return null;
}

export function Key({ items }) {
  return <p className="sa-key">{items.map(([color, name, dashed]) => <span key={name}>
    <svg viewBox="0 0 26 12" aria-hidden="true"><line x1="1" x2="25" y1="6" y2="6" stroke={color} strokeWidth="3" strokeDasharray={dashed ? '6 4' : undefined} /></svg>{name}</span>)}</p>;
}

/** Cells wrap first. If the table still does not fit its column, every row becomes a labelled card. */
export function AttentionTable({ caption, headers, rows }) {
  const ref = useRef(null), [mode, setMode] = useState('table'), [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width]);
  useLayoutEffect(() => {
    const table = mode === 'table' && ref.current?.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width]);
  return <div ref={ref} className="sa-table">
    {mode === 'table' ? <table><caption>{caption}</caption>
      <thead><tr>{headers.map((header, i) => <th key={i} scope="col">{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody>
    </table> : <><p className="sa-table-caption">{caption}</p>
      <ul>{rows.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>}
  </div>;
}

/** A displayed formula. Parts separated by a wide space move onto their own lines when the column is
 * narrow; after that the formula shrinks to fit, so it never scrolls. */
export function Equation({ children }) {
  const ref = useRef(null), [width, setWidth] = useState(0), [fit, setFit] = useState({ stacked: false, scale: 1 });
  const parts = String(children).split(/\\q?quad(?![a-z])/).map(part => part.trim()),
    stacked = parts.length > 1 && `\\begin{gathered}${parts.join('\\\\[4pt]')}\\end{gathered}`;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    let live = true;
    document.fonts?.ready.then(() => { if (live) setWidth(value => value + 0.01); });
    return () => { live = false; observer.disconnect(); };
  }, []);
  useLayoutEffect(() => { setFit({ stacked: false, scale: 1 }); }, [width, children]);
  useLayoutEffect(() => {
    const body = ref.current?.querySelector('.katex-html');
    if (!body) return;
    const ratio = body.clientWidth / body.scrollWidth;
    if (ratio >= 0.998) return;
    if (stacked && !fit.stacked) setFit({ stacked: true, scale: 1 });
    else if (fit.scale > 0.3) setFit({ stacked: fit.stacked, scale: fit.scale * ratio * 0.985 });
  }, [fit, width, stacked]);
  return <div ref={ref} className="sa-equation" style={{ fontSize: `${fit.scale}em` }}><MathBlock>{fit.stacked ? stacked : children}</MathBlock></div>;
}
