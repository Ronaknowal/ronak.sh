import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Math as InlineMath, MathBlock } from '../content/Math.jsx';
import { layoutSchematic, runs, subSize } from './rwkv-schematic.js';
import './rwkv-flow.css';

/* Drawing, equation and table primitives for the RWKV lesson.
 * Drawings are laid out in CSS pixels at their measured width, so labels never shrink.
 * Colours: supplied input cyan, learned parameter amber, computed value violet,
 * memory saved from an earlier step light grey, gradient orange. Every part is also named. */
export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', state: '#e4e4e4', credit: '#eba36f',
  op: '#cfc9bd', wire: '#9a968e', axis: '#6e675c', text: '#d9d5cc', ground: '#070707', fill: '#131210',
};

/* ------------------------------------------------------------ text with typeset symbols */

/** tx`Read $q\cdot k$, **then** [continue](/learn) with ~code~.` */
export function tx(strings, ...values) {
  // Punctuation touching a formula moves inside it, so it never wraps onto a line of its own.
  const source = String.raw({ raw: strings.raw }, ...values)
    .replace(/(\(?)(\$[^$]+\$)([.,;:!?)]*)/g, (_, open, math, close) => `$${open ? '\\text{(}' : ''}${math.slice(1, -1)}${close ? `\\text{${close}}` : ''}$`);
  return source.split(/(\$[^$]+\$|\*\*[^*]+\*\*|~[^~]+~|\[[^\]]+\]\([^)\s]+\))/).filter(Boolean).map((part, i) => {
    if (/^\$[^$]+\$$/.test(part)) return <InlineMath key={i}>{part.slice(1, -1)}</InlineMath>;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^~[^~]+~$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    return link ? <a key={i} href={link[2]}>{link[1]}</a> : part;
  });
}

/** A display equation that always fits its column: the `narrow` form when the wide one does not fit, then a smaller size. */
export function Equation({ children, narrow }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const [fit, setFit] = useState({ narrow: false, scale: 1 });
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    let live = true;
    document.fonts?.ready.then(() => { if (live) setWidth(value => value + 0.01); });
    return () => { live = false; observer.disconnect(); };
  }, []);
  useLayoutEffect(() => { setFit({ narrow: false, scale: 1 }); }, [width, children]);
  useLayoutEffect(() => {
    const body = ref.current?.querySelector('.katex-html');
    if (!body) return;
    const ratio = body.clientWidth / body.scrollWidth;
    if (ratio >= 0.998) return;
    if (narrow && !fit.narrow) setFit({ narrow: true, scale: 1 });
    else if (fit.scale > 0.35) setFit({ narrow: fit.narrow, scale: fit.scale * ratio * 0.985 });
  }, [fit, width, narrow]);
  return <div ref={ref} className="rwkv-equation" style={{ fontSize: `${fit.scale}em` }}>
    <MathBlock>{fit.narrow ? narrow : children}</MathBlock>
  </div>;
}

/* ------------------------------------------------------------ drawings */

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
    observer.observe(ref.current);
    observer.observe(document.documentElement);
    update();
    return () => observer.disconnect();
  }, [maxWidth]);
  return { ref, ...size };
}
/** Label size in CSS pixels: 14 px, or more when the reader enlarges text and the column has room. */
export const labelSize = (width, rem) => Math.max(14, Math.min(0.7 * rem, width / 30));

/** `children({width, fs})` returns `{height, content}`; nothing is scaled. */
export function Canvas({ label, children, maxWidth }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const { height, content } = children({ width, fs });
  const h = Math.ceil(height);
  return <div ref={ref} className="rwkv-canvas">
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>{content}</svg>
  </div>;
}

/** A label with real subscripts and superscripts ("S_{t−1}", "e^{u+k}") and a dark halo. */
export function Label({ x, y, fs, anchor = 'middle', fill = ink.text, weight, children }) {
  let level = 0;
  return <text x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{runs(children).map((run, i) => {
    const want = run.shift * 0.26 * fs;
    const dy = want - level;
    level = want;
    return <tspan key={i} dy={dy || undefined} style={run.shift ? { fontSize: `${subSize(fs)}px` } : undefined}>{run.text}</tspan>;
  })}</text>;
}

export function Head({ x, y, colour }) {
  return <path d={`M${x},${y} l-4.2,-8 h8.4 Z`} fill={colour} />;
}
const points = path => path.map(point => point.map(v => v.toFixed(1)).join(',')).join(' ');

function Node({ item, fs }) {
  const { node, size } = item;
  const colour = ink[node.role] || ink.op;
  const line = 1.3 * fs;
  const left = item.x - (size.cellW ? size.cellW * node.cells[0].length : size.bodyW) / 2;
  return <g>
    {size.title.map((words, i) => <Label key={`t${i}`} x={item.x} y={item.y + (i + 0.78) * line} fs={fs} fill={colour}>{words}</Label>)}
    {node.cells && node.cells.map((row, i) => row.map((value, j) => <g key={`${i}-${j}`}>
      <rect x={left + j * size.cellW} y={item.bodyY + i * size.cellH} width={size.cellW} height={size.cellH} fill={ink.fill} stroke={colour} strokeWidth="1.2" />
      {value !== '' && <Label x={left + (j + 0.5) * size.cellW} y={item.bodyY + (i + 0.5) * size.cellH + 0.35 * fs} fs={fs} fill={value === '×' ? ink.wire : colour}>{value}</Label>}
    </g>))}
    {node.highlight !== undefined && <rect x={left} y={item.bodyY + node.highlight * size.cellH} width={size.cellW * node.cells[0].length} height={size.cellH} fill="none" stroke="#fff" strokeWidth="3" />}
    {node.op && <rect x={item.x - size.bodyW / 2} y={item.bodyY} width={size.bodyW} height={size.bodyH} rx="6" fill={ink.fill} stroke={ink.op} strokeWidth="1.2" />}
    {!node.cells && size.lines.map((words, i) => <Label key={`l${i}`} x={item.x} y={item.bodyY + size.bodyH / 2 + (i - (size.lines.length - 1) / 2) * line + 0.35 * fs} fs={fs} fill={colour}>{words}</Label>)}
    {size.note.map((words, i) => <Label key={`n${i}`} x={item.x} y={item.bodyY + size.bodyH + (i + 0.95) * line} fs={fs}>{words}</Label>)}
  </g>;
}

/** A computation drawing: data flows down from row to row. */
export function Schematic({ spec, maxWidth }) {
  return <Canvas label={spec.label} maxWidth={maxWidth}>{({ width, fs }) => {
    const layout = layoutSchematic(spec, width, fs);
    return {
      height: layout.height,
      content: <>
        {layout.wires.map((wire, i) => {
          const colour = wire.back ? ink.credit : ink.wire;
          return <g key={i}>
            {wire.strokes.map((path, j) => <polyline key={`w${j}`} points={points(path)} fill="none" stroke={colour} strokeWidth="1.5" strokeLinecap={wire.back ? undefined : 'square'} strokeDasharray={wire.back ? '5 4' : undefined} />)}
            {wire.dots.map(([x, y], j) => <circle key={`d${j}`} cx={x} cy={y} r="2.8" fill={colour} />)}
            {wire.heads.map(([x, y], j) => <Head key={`a${j}`} x={x} y={y} colour={colour} />)}
          </g>;
        })}
        {layout.nodes.filter(item => item.node.rule).map(item => <line key="cut" x1={item.r + 8} x2={width} y1={item.bodyY + item.size.bodyH / 2} y2={item.bodyY + item.size.bodyH / 2} stroke="#fff" strokeWidth="1.6" strokeDasharray="6 5" />)}
        {layout.nodes.map(item => <Node key={item.node.id} item={item} fs={fs} />)}
      </>,
    };
  }}</Canvas>;
}

/** A drawing in the reading flow: no frame, no fill, no heading. */
export function Figure({ name, caption, children }) {
  return <figure className="rwkv-figure" data-figure={`rwkv-${name}`}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}

/** Named line and block samples beside a plot. */
export function Key({ items }) {
  return <p className="rwkv-key">{items.map(item => <span key={item.name}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.block ? <rect x="2" y="2" width="26" height="10" fill={item.colour} /> : <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash} />}
    </svg><span>{item.name}</span></span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');

/** A card label that is a question keeps its question mark instead of a colon. */
const asks = header => /\?$/.test([header].flat().at(-1));

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headers, rows, limit = 12 }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false);
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 3;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, key]);
  useLayoutEffect(() => {
    const table = !cards && ref.current?.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, width, key]);
  const value = cell => (cell === '' || cell === null || cell === undefined ? '—' : cell);
  return <div ref={ref} className="rwkv-table">
    {cards ? <div className="rwkv-cards"><p className="rwkv-table-caption">{caption}</p>
      <ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt data-question={asks(headers[j]) || undefined}>{headers[j]}</dt><dd>{value(cell)}</dd></div>)}</dl></li>)}</ul></div>
      : <table><caption>{caption}</caption>
        <thead><tr>{headers.map((header, j) => <th key={j} scope="col">{header}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{value(cell)}</td> : <th key={j} scope="row">{value(cell)}</th>))}</tr>)}</tbody></table>}
    {long && <p className="rwkv-more"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
  </div>;
}
