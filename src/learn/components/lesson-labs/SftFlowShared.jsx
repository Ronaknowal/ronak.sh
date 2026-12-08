import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { roles } from '../../data/sft-models.js';
import './sft-flow.css';

export const fmt = (value, places = 5) => value == null ? '—'
  : Number.isInteger(value) ? String(value) : value.toFixed(places).replace(/0+$/, '').replace(/\.$/, '');
export const vec = values => `[${values.map(value => typeof value === 'number' ? fmt(value) : value).join(', ')}]`;

export function Figure({ id, caption, children }) {
  return <figure className="sft-figure" data-sft-figure={id}>
    {children}<figcaption>{caption}</figcaption>
  </figure>;
}
export function Controls({ children, reset }) {
  return <div className="sft-controls">{children}
    {reset && <button type="button" onClick={reset}>Reset</button>}
  </div>;
}
export function Select({ label, value, options, onChange }) {
  const id = useId();
  return <label className="sft-control" htmlFor={id}><span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </label>;
}
export function Range({ label, value, min, max, step = .05, onChange }) {
  const id = useId();
  return <label className="sft-control" htmlFor={id}>
    <span>{label}: <output htmlFor={id}>{fmt(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}
export function Check({ label, checked, onChange }) {
  return <label className="sft-check"><input type="checkbox" checked={checked}
    onChange={event => onChange(event.target.checked)} /><span>{label}</span></label>;
}

/* Measured drawing geometry: drawings are laid out in CSS pixels at the column width. */
export function useGeometry() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, em: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, ref.current.clientWidth);
      const em = parseFloat(getComputedStyle(ref.current).fontSize) || 16;
      setSize(previous => previous.width === width && previous.em === em ? previous : { width, em });
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    update();
    return () => observer.disconnect();
  }, []);
  return { ref, ...size };
}
/** Drawing label size: at least 13 px, at most .8 of the reader's text size. */
export const labelSize = (width, em, divisor = 24) => Math.max(13, Math.min(.8 * em, width / divisor));
/** Generous width estimate for a label in the reader's proportional font. */
export const textWidth = (text, px) => String(text).length * .6 * px + 2;

/** A drawing at its measured width: layout(width, fs) returns { height, ... }. */
export function Canvas({ label, layout, children, divisor = 24 }) {
  const { ref, width, em } = useGeometry();
  const fs = labelSize(width, em, divisor);
  const geometry = layout(width, fs);
  return <div ref={ref} className="sft-canvas">
    <svg width={width} height={geometry.height} viewBox={`0 0 ${width} ${geometry.height}`} role="img" aria-label={label}
      style={{ fontSize: `${fs}px` }}>{children(geometry, fs, width)}</svg>
  </div>;
}

const textOf = node => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(textOf).join('') : node?.props ? textOf(node.props.children) : '';
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if it still does not fit, every row becomes a labelled card. */
export function SftTable({ caption, label, headers, rows }) {
  const title = label || caption;
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const key = rows.map(row => row.map(textOf).join('|')).join('/');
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
  return <div ref={ref} className="sft-table-object">
    {mode === 'table'
      ? <table className={`sft-table${headers.length === 2 ? ' sft-table-compact' : ''}`}>
        <caption>{title}</caption>
        <thead><tr>{headers.map((text, i) => <th key={i} scope="col">{text}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => j === 0
          ? <th key={j} scope="row">{isEmpty(value) ? '—' : value}</th> : <td key={j}>{isEmpty(value) ? '—' : value}</td>)}</tr>)}</tbody>
      </table>
      : <div className="sft-cards"><p className="sft-small">{title}</p>
        <ul>{rows.map((row, i) => <li key={i}><dl>
          {row.map((value, j) => <div key={j}><dt>{headers[j]}</dt><dd>{isEmpty(value) ? '—' : value}</dd></div>)}
        </dl></li>)}</ul></div>}
  </div>;
}

/**
 * Aligned position lanes. When all columns do not fit the column width, the strip
 * wraps into consecutive groups of columns (each group repeats the lane names); long
 * strips with few lanes turn into one row per position instead.
 */
export function Lanes({ rows, label = 'Aligned position lanes' }) {
  const ref = useRef(null);
  const total = Math.max(...rows.map(row => row.values.length));
  const [width, setWidth] = useState(0);
  const [layout, setLayout] = useState({ n: total, transposed: false, tried: false });
  const key = rows.map(row => row.name + ':' + row.values.join(',')).join('/');
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setLayout({ n: total, transposed: false, tried: false }); }, [width, key, total]);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const available = box.clientWidth;
    const widest = Math.max(...[...box.querySelectorAll('table')].map(table => table.scrollWidth));
    if (layout.transposed) {
      if (widest > available + 1) setLayout(previous => ({ ...previous, transposed: false }));
      return;
    }
    if (widest > available + 1 && layout.n > 1) {
      const next = Math.max(1, Math.min(layout.n - 1, Math.floor(layout.n * available / widest)));
      setLayout(previous => ({ ...previous, n: next }));
      return;
    }
    const groups = Math.ceil(total / layout.n);
    if (!layout.tried && groups >= 3 && rows.length <= 6 && total + 1 < groups * rows.length)
      setLayout(previous => ({ ...previous, transposed: true, tried: true }));
  }, [layout, width, key, total, rows.length]);
  const cell = (row, j) => {
    const value = row.values[j];
    return <td key={j} style={{ '--role': row.colors?.[j] || roles.muted }} data-selected={row.selected?.[j] || undefined}>
      {value === undefined ? '—' : typeof value === 'number' ? fmt(value) : value}
    </td>;
  };
  if (layout.transposed) {
    const indexed = rows[0].values.length === total && rows[0].values.every((value, j) => value === j);
    const shown = indexed ? rows.slice(1) : rows;
    return <div ref={ref} className="sft-lanes-box">
      <table className="sft-lanes sft-lanes-transposed" aria-label={`${label}, one row per position`}>
        <thead><tr><th scope="col">{indexed ? rows[0].name : '#'}</th>{shown.map((row, i) => <th key={i} scope="col">{row.name}</th>)}</tr></thead>
        <tbody>{Array.from({ length: total }, (_, j) => <tr key={j}><th scope="row">{j}</th>{shown.map(row => cell(row, j))}</tr>)}</tbody>
      </table>
    </div>;
  }
  const groups = Array.from({ length: Math.ceil(total / layout.n) }, (_, g) => [g * layout.n, Math.min(total, (g + 1) * layout.n)]);
  return <div ref={ref} className="sft-lanes-box">
    {groups.map(([start, end]) => <table key={start} className="sft-lanes"
      aria-label={groups.length > 1 ? `${label}, columns ${start}–${end - 1}` : label}><tbody>
      {rows.map((row, i) => <tr key={i}>
        <th scope="row">{row.name}</th>{Array.from({ length: end - start }, (_, k) => cell(row, start + k))}
      </tr>)}
    </tbody></table>)}
  </div>;
}

export function Bars({ names, values, color = roles.answer, selected, maximum = 1, label }) {
  return <div className="sft-bars" aria-label={label}>{values.map((value, i) =>
    <div key={i} className="sft-bar-row" data-selected={selected === i || undefined}>
      <span>{names[i]}</span><div className="sft-bar-track">
        <i style={{ width: `${Math.max(0, Math.min(1, value / maximum)) * 100}%`, background: color }} />
      </div><output>{fmt(value, 4)}</output>
    </div>)}</div>;
}

/** Query-by-key attention permissions; the matrix scales to the column width. */
export function AttentionMatrix({ graph, lengths, activeRow, onRow, label = 'Query rows by key columns' }) {
  let boundary = 0;
  const starts = lengths.map(length => { const start = boundary; boundary += length; return start; });
  const segment = index => starts.findLastIndex(start => index >= start);
  return <table className="sft-attention" aria-label={label} style={{ '--n': graph.length }}>
    <colgroup><col className="sft-attention-head" />{graph.map((_, j) => <col key={j} />)}</colgroup>
    <thead><tr><th><span aria-hidden="true">q↓ k→</span><span className="sft-sr">Query rows, key columns</span></th>
      {graph.map((_, j) => <th key={j} scope="col">{j}</th>)}</tr></thead>
    <tbody>{graph.map((row, i) => <tr key={i} data-active={activeRow === i || undefined}>
      <th scope="row">{onRow ? <button type="button" aria-label={`Inspect query ${i}`}
        aria-pressed={activeRow === i} onClick={() => onRow(i)}>{i}</button> : i}</th>
      {row.map((allowed, j) => <td key={j} data-allowed={allowed || undefined}
        data-cross={allowed && segment(i) !== segment(j) || undefined}
        style={{ '--role': segment(i) === 0 ? roles.prompt : segment(i) === 1 ? roles.tool : roles.answer }}
        aria-label={`Query ${i}, key ${j}: ${allowed ? 'allowed' : 'blocked'}`}>
        {allowed ? '●' : '·'}
      </td>)}
    </tr>)}</tbody>
  </table>;
}

/** Text with a break opportunity after each slash. */
export const Breakable = ({ text }) => <>{String(text).split('/').map((part, i, all) =>
  <Fragment key={i}>{part}{i < all.length - 1 && <>/<wbr /></>}</Fragment>)}</>;

export function Decoder({ label, changed = false, blocks = 2, note = true }) {
  const height = 58 + blocks * 56;
  return <div className="sft-decoder">
    <strong>{label}</strong>
    <svg viewBox={`0 0 210 ${height}`} role="img" aria-label={`Causal decoder: token rows, ${blocks} residual blocks, output map; schematic widths`}>
      <g stroke={changed ? roles.answer : roles.prompt} fill="none" strokeWidth="1.4">
        {[0, 1, 2, 3].map(i => <g key={i}>
          <circle cx={40 + i * 42} cy={height - 19} r="6" />
          <path d={`M${40 + i * 42} ${height - 25} V${39 + (blocks - 1) * 56 + 33} M${40 + i * 42} 29 V12`} />
          {Array.from({ length: blocks - 1 }, (_, j) => <path key={j} d={`M${40 + i * 42} ${83 + j * 56} V${71 + j * 56}`} />)}
        </g>)}
        {Array.from({ length: blocks }, (_, i) => 39 + i * 56).map(y => <g key={y}>
          <rect x="21" y={y} width="167" height="29" rx="3" />
          {[0, 1, 2, 3].flatMap(i => Array.from({ length: i + 1 }, (_, j) =>
            <path key={`${i}-${j}`} opacity=".6" d={`M${40 + j * 42} ${y + 24} L${40 + i * 42} ${y + 6}`} />))}
          <path d={`M188 ${y + 27} H202 V${y + 2} H188`} stroke={roles.boundary} />
        </g>)}
      </g>
    </svg>
    {note && <span>Token rows ↑ {blocks} causal blocks + residual paths ↑ logits. Token count and width are schematic.</span>}
  </div>;
}
