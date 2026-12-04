import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CodeBlock } from '../content/Code.jsx';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import './backprop-labs.css';
import './mechanism-program.css';

/* Shared pieces of the Backpropagation lesson: number formatting, tables that wrap and
 * then become labelled cards, drawings laid out in CSS pixels at their measured width,
 * and the grid primitives used to draw arrays.
 *
 * Colour roles follow docs/teaching/deep-learning-beginner/visual-vocabulary.md:
 *   supplied inputs and data   cyan
 *   learned parameters          amber
 *   computed values             violet
 *   operations                  white outline, operation written inside
 *   forward flow                grey solid arrow
 *   backward sensitivities      orange, dashed arrows
 *   broadcast copies            dashed outline, not stored
 *   traced element              thick white outline */

export const ink = {
  data: '#7dd5e9',
  dataFill: '#0f2328',
  param: '#e8c36f',
  paramFill: '#271f0e',
  computed: '#c7a5ee',
  computedFill: '#1d1830',
  grad: '#f0a878',
  gradFill: '#2a180d',
  op: '#e6e2da',
  text: '#e7e4dc',
  muted: '#b9b5af',
  dim: '#6f6a62',
  axis: '#9b958b',
  trace: '#ffffff',
  ground: '#0b0b0b',
};

export function numberText(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (value === 0) return '0';
  if (Math.abs(value) < 0.0001 || Math.abs(value) >= 1e7) return value.toExponential(7).replace(/-/g, '−');
  return Number(value.toPrecision(9)).toString().replace(/-/g, '−');
}

/* ------------------------------------------------------------ tables */

const isEmpty = cell => cell === '' || cell === null || cell === undefined;
const cellKey = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');

/** A lesson table. Cells wrap first; if the table still does not fit its column, every
 * row becomes a labelled card, so nothing ever scrolls sideways. */
export function BackpropTable({ caption, headers, rows }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const key = cellKey(rows);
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
  return <div ref={ref} className="backprop-table-shell" data-table-mode={mode}>
    {mode === 'table'
      ? <table className="backprop-table"><caption>{caption}</caption>
        <thead><tr>{headers.map((header, index) => <th scope="col" key={index}>{header}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => (j === 0
          ? <th scope="row" key={j}>{isEmpty(value) ? '—' : value}</th>
          : <td key={j}>{isEmpty(value) ? '—' : value}</td>))}</tr>)}</tbody>
      </table>
      : <div className="backprop-cards"><p className="backprop-table-title">{caption}</p>
        <ul>{rows.map((row, i) => <li key={i}><dl>{row.map((value, j) => <div key={j}><dt>{headers[j]}</dt><dd>{isEmpty(value) ? '—' : value}</dd></div>)}</dl></li>)}</ul>
      </div>}
  </div>;
}

/* ------------------------------------------------------------ figures and steps */

// A figure in the reading flow: no frame or heading. The lesson prose before it says what
// to look at; the caption after it reads as ordinary explanatory text.
export function BackpropFigure({ title, children, caption, id }) {
  return <figure className="backprop-figure" id={id} data-figure={id} aria-label={title}>
    {children}{caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// Steps through a process whose intermediate states matter. The buttons advance the
// actual trace; the current state stays visible.
export function BackpropSteps({ index, setIndex, count, name = 'Trace' }) {
  return <div className="flow-controls" role="group" aria-label={name}>
    <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous step</button>
    <span className="backprop-step-count">Step {index + 1} of {count}</span>
    <button type="button" disabled={index === count - 1} onClick={() => setIndex(index + 1)}>Next step</button>
  </div>;
}

/** A downloadable programme with the output of one CPU run beneath it. */
export function BackpropProgram({ source, title, output, outputLabel }) {
  return <section className="mechanism-program">
    <RemoteCodeBlock source={source} title={title} language="Python" />
    <p>{outputLabel}</p>
    <CodeBlock language="output" filename={`${source.split('/').at(-1).replace(/\.[^.]+$/, '')}-output.txt`}>{output}</CodeBlock>
  </section>;
}

/* ------------------------------------------------------------ measured drawings */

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

/** Advance of a label in the drawing font (generous, so boxes never undershoot). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `size(width, rem)` returns the label size fs;
 * `height(width, fs)` and `children({ width, height, fs })` lay out in CSS pixels. */
export function Canvas({ label, height, children, maxWidth = Infinity, size, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = size ? size(width, rem) : Math.max(13, Math.min(0.75 * rem, width / 24));
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`bp-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight }) {
  return <text className="bp-halo" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  return <defs>
    <marker id={`${id}-fwd`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.axis} />
    </marker>
    <marker id={`${id}-grad`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" fill={ink.grad} />
    </marker>
  </defs>;
}

/** A rounded box with centred text lines; a line may be [text, colour]. */
export function Box({ x, y, w, h, lines, fs, stroke = ink.op, fill = ink.ground, colour = ink.text, dash, strokeWidth = 1.6, rx = 6 }) {
  const first = y + h / 2 - ((lines.length - 1) * 1.3 * fs) / 2 + 0.35 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, index) => <Label key={index} x={x + w / 2} y={first + index * 1.3 * fs} anchor="middle"
      fill={Array.isArray(line) ? line[1] : colour}>{Array.isArray(line) ? line[0] : line}</Label>)}
  </g>;
}

/** A coloured key in HTML beside a drawing. */
export function Key({ items }) {
  return <p className="bp-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.line && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'box' && <rect x="8" y="1" width="14" height="12" fill={item.fill || 'none'} stroke={item.colour} strokeWidth={item.width || 1.6} strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ arrays as grids */

export const cellStyle = {
  data: { stroke: ink.data, fill: ink.dataFill, text: ink.data },
  param: { stroke: ink.param, fill: ink.paramFill, text: ink.param },
  computed: { stroke: ink.computed, fill: ink.computedFill, text: ink.computed },
  grad: { stroke: ink.grad, fill: ink.gradFill, text: ink.grad },
  ghost: { stroke: ink.dim, fill: 'none', dash: '4 3', text: ink.muted },
  faded: { stroke: ink.dim, fill: '#141414', text: ink.muted },
};

/** A grid of rows × cols cells (cell width cw, height ch) with its name above.
 * `style(r, k)` picks a cell style, `text(r, k)` an optional printed value, `trace` outlines
 * cells in white: { row }, { col } or { cells: [[r, k], …] }. `offset` lowers the body. */
export function gridItem({ label, colour, rows, cols, cw, ch, style, text, trace, offset = 0 }, fs) {
  const w = Math.max(cols * cw, textWidth(label, fs));
  return { kind: 'grid', label, colour, rows, cols, cw, ch: ch || cw, style, text, trace, offset, w, body: offset + rows * (ch || cw) };
}
/** An operator symbol between grids, with an optional note under it (e.g. the summed index). */
export const opItem = (symbol, fs, note, noteColour = ink.grad) => ({ kind: 'op', symbol, note, noteColour, w: Math.max(textWidth(symbol, fs), note ? textWidth(note, fs) : 0) + 0.9 * fs, body: note ? 2.6 * fs : 0 });
/** Lines from each of `rows` rows (cell height ch) converging on the middle of a strip at `to` px. */
export const collapseItem = (label, rows, ch, to, fs) => ({ kind: 'collapse', label, rows, ch, to, w: Math.max(3.4 * fs, textWidth(label, fs)), body: rows * ch });
export const BREAK = { kind: 'break' };
/** A heading line of text that starts a new row of the flow. */
export const titleItem = (text, colour = ink.muted) => ({ kind: 'title', text, colour });

/** Split text into lines that each fit `maxWidth` at label size `px`. */
export function wrapText(text, px, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, px) > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Place items left to right, wrapping before an item (or before an operator and its
 * operand) that would pass the width. Bodies of one line share a top edge. */
export function flowLayout(items, W, fs) {
  const gapX = 0.5 * fs, labelH = 1.6 * fs, gapY = 1.3 * fs;
  const lines = [];
  let line = [], x = 0, title = null;
  const push = () => { if (line.length || title) lines.push({ items: line, title }); line = []; x = 0; title = null; };
  items.forEach((item, index) => {
    if (item.kind === 'break') { push(); return; }
    if (item.kind === 'title') { push(); title = item; return; }
    let need = item.w;
    const next = items[index + 1];
    if ((item.kind === 'op' || item.kind === 'collapse') && next && next.kind !== 'break' && next.kind !== 'title') need += gapX + next.w;
    if (line.length && x + need > W) push();
    line.push({ ...item, x });
    x += item.w + gapX;
  });
  push();
  let y = 0;
  const placed = lines.map(row => {
    const titleLines = row.title ? wrapText(row.title.text, fs, W) : [];
    const titleH = titleLines.length * 1.35 * fs + (row.title ? 0.15 * fs : 0);
    const body = Math.max(fs, ...row.items.map(item => item.body));
    const out = { items: row.items, title: row.title, titleLines, titleY: y + 1.05 * fs, bodyTop: y + titleH + labelH, body };
    y += titleH + labelH + body + gapY;
    return out;
  });
  return { lines: placed, height: Math.max(0, y - gapY) + 4 };
}

function GridCells({ item, x, y, fs }) {
  const { rows, cols, cw, ch, style, text, trace } = item;
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < cols; k += 1) {
      const s = style(r, k);
      cells.push(<rect key={`c${r}-${k}`} x={x + k * cw + 1} y={y + r * ch + 1} width={cw - 2} height={ch - 2}
        fill={s.fill} stroke={s.stroke} strokeWidth="1.3" strokeDasharray={s.dash} />);
      const value = text ? text(r, k) : null;
      if (value !== null && value !== undefined && value !== '') {
        cells.push(<Label key={`t${r}-${k}`} x={x + (k + 0.5) * cw} y={y + (r + 0.5) * ch + 0.35 * fs} anchor="middle" fill={s.text}>{value}</Label>);
      }
    }
  }
  const outlines = [];
  if (trace?.row !== undefined) outlines.push([x - 1, y + trace.row * ch - 1, cols * cw + 2, ch + 2]);
  if (trace?.col !== undefined) outlines.push([x + trace.col * cw - 1, y - 1, cw + 2, rows * ch + 2]);
  (trace?.cells || []).forEach(([r, k]) => outlines.push([x + k * cw - 1, y + r * ch - 1, cw + 2, ch + 2]));
  return <g>
    {cells}
    {outlines.map(([ox, oy, ow, oh], index) => <rect key={`o${index}`} x={ox} y={oy} width={ow} height={oh} fill="none" stroke={ink.trace} strokeWidth="2.6" />)}
  </g>;
}

/** Draw a flowLayout at vertical offset `top`. */
export function Flow({ layout, fs, top = 0, markerId }) {
  return <g>{layout.lines.map((row, li) => <g key={li}>
    {row.titleLines.map((line, index) => <Label key={`t${index}`} x={0} y={top + row.titleY + index * 1.35 * fs} fill={row.title.colour}>{line}</Label>)}
    {row.items.map((item, ii) => {
      const key = `${li}-${ii}`;
      const bodyTop = top + row.bodyTop;
      if (item.kind === 'grid') {
        const gx = item.x + (item.w - item.cols * item.cw) / 2;
        return <g key={key}>
          <Label x={item.x + item.w / 2} y={bodyTop + item.offset - 0.5 * fs} anchor="middle" fill={item.colour}>{item.label}</Label>
          <GridCells item={item} x={gx} y={bodyTop + item.offset} fs={fs} />
        </g>;
      }
      if (item.kind === 'collapse') {
        const x1 = item.x + 0.2 * fs, x2 = item.x + item.w - 0.2 * fs;
        const yEnd = bodyTop + item.to;
        return <g key={key}>
          <Label x={item.x + item.w / 2} y={bodyTop - 0.5 * fs} anchor="middle" fill={ink.grad}>{item.label}</Label>
          {Array.from({ length: item.rows }, (_, r) => <line key={r} x1={x1} y1={bodyTop + (r + 0.5) * item.ch} x2={x2} y2={yEnd}
            stroke={ink.grad} strokeWidth="1.8" strokeDasharray="5 3" markerEnd={markerId ? `url(#${markerId}-grad)` : undefined} />)}
        </g>;
      }
      const middle = bodyTop + Math.max(row.body, fs) / 2;
      return <g key={key}>
        <Label x={item.x + item.w / 2} y={(item.note ? middle - 0.35 * fs : middle + 0.35 * fs)} anchor="middle" fill={ink.text}>{item.symbol}</Label>
        {item.note && <Label x={item.x + item.w / 2} y={middle + 1.0 * fs} anchor="middle" fill={item.noteColour}>{item.note}</Label>}
      </g>;
    })}
  </g>)}</g>;
}
