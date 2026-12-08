import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { colors } from '../../data/soft-prompt-models.js';
import './soft-prompt-flow.css';

const minus = text => text.replace(/^-/, '−').replace(/([\s,[(])-/g, '$1−');
export const fmt = (number, digits = 5) => {
  if (number == null) return 'not defined';
  if (!Number.isFinite(number)) return number > 0 ? '∞' : '−∞';
  if (Number.isInteger(number)) return minus(String(number));
  if (Math.abs(number) < 0.5 * 10 ** -digits) return '0';
  return minus(number.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '').replace(/^-0$/, '0'));
};
export const vec = values => `[${values.map(value => typeof value === 'number' ? fmt(value) : value).join(', ')}]`;

/** A subscripted symbol for HTML text: <S b="W" s="K" /> renders W with subscript K. */
export const S = ({ b, s, sup }) => <span className="soft-sym">{b}{sup && <sup>{sup}</sup>}<sub>{s}</sub></span>;

export function Figure({ id, caption, children }) {
  return <figure className="soft-figure" data-soft-figure={id}>
    {children}<figcaption>{caption}</figcaption>
  </figure>;
}
export function Controls({ children, reset }) {
  return <div className="soft-controls">{children}{reset && <button type="button" onClick={reset}>Reset</button>}</div>;
}
export function Select({ label, value, options, onChange }) {
  const id = useId();
  return <label className="soft-control" htmlFor={id}><span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}
export function Range({ label, value, min, max, step = .1, onChange }) {
  const id = useId();
  return <label className="soft-control" htmlFor={id}>
    <span><span>{label}</span>: <output htmlFor={id}>{fmt(value)}</output></span>
    <input id={id} type="range" value={value} min={min} max={max} step={step}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}
export function Check({ label, checked, onChange }) {
  return <label className="soft-check"><input type="checkbox" checked={checked}
    onChange={event => onChange(event.target.checked)} /><span>{label}</span></label>;
}

/* ------------------------------------------------------------ measured drawings */

export function useGeometry() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(240, Math.floor(ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => previous.width === width && previous.rem === rem ? previous : { width, rem });
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    update();
    return () => observer.disconnect();
  }, []);
  return { ref, ...size };
}
/** Label size in CSS pixels: at least 13 px, at most three quarters of the reader's text size. */
export const labelSize = (width, rem, divisor = 24) => Math.max(13, Math.min(.75 * rem, width / divisor));
/** A generous advance estimate for a proportional label. */
export const textWidth = (text, fs) => String(text).length * .6 * fs + 2;
/** Greedy word wrap of a label into lines no wider than `max` pixels. */
export function wrapText(text, fs, max) {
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
/** A drawing laid out at its measured column width. `layout(width, fs)` returns geometry with `height`. */
export function Canvas({ label, layout, children, divisor = 24 }) {
  const { ref, width, rem } = useGeometry();
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const height = Math.max(1, Math.ceil(geometry.height));
  return <div ref={ref} className="soft-canvas">
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ ...geometry, width, height, fs })}
    </svg>
  </div>;
}
/** A drawing label with a dark halo; `lines` draws several lines starting at baseline y. */
export function Label({ x, y, anchor = 'start', fill, lines, children, size, lineHeight = 1.25 }) {
  const style = { fill: fill || '#dce0e7', fontSize: size ? `${size}px` : undefined };
  if (lines) return <text className="soft-label" x={x} y={y} textAnchor={anchor} style={style}>
    {lines.map((line, i) => <tspan key={i} x={x} dy={i ? `${lineHeight}em` : 0}>{line}</tspan>)}</text>;
  return <text className="soft-label" x={x} y={y} textAnchor={anchor} style={style}>{children}</text>;
}
/** SVG subscript: base with a lowered, smaller suffix, followed by optional plain text. */
export const SvgSub = ({ b, s, after = '' }) => <>{b}<tspan dy=".32em" fontSize=".74em">{s}</tspan><tspan dy="-.32em">{after || '​'}</tspan></>;
/** A straight arrow with a filled head ending at (x2, y2). */
export function ArrowLine({ x1, y1, x2, y2, color = colors.fixed, dash, width = 1.6, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const spread = head * .55;
  const bx = x2 - head * Math.cos(angle), by = y2 - head * Math.sin(angle);
  const points = [[x2, y2], [bx - spread * Math.sin(angle), by + spread * Math.cos(angle)], [bx + spread * Math.sin(angle), by - spread * Math.cos(angle)]];
  return <g>
    <path d={`M${x1} ${y1}L${bx} ${by}`} stroke={color} strokeWidth={width} strokeDasharray={dash} fill="none" />
    <polygon points={points.map(point => point.join(',')).join(' ')} fill={color} />
  </g>;
}

/* ------------------------------------------------------------ reflowing tables */

/** Shows a table while it fits its column; otherwise the caller's card layout. */
function useFit() {
  const ref = useRef(null);
  const [cards, setCards] = useState(false);
  const need = useRef(0);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const check = () => {
      const table = box.querySelector(':scope > table');
      const available = box.clientWidth;
      if (table) {
        const natural = table.getBoundingClientRect().width;
        if (natural > available + 1) { need.current = natural; setCards(true); }
      } else if (need.current && available >= need.current + 1) setCards(false);
    };
    const observer = new ResizeObserver(check);
    observer.observe(box);
    check();
    return () => observer.disconnect();
  });
  return [ref, cards];
}
const cellText = (value, digits = 5) => typeof value === 'number' ? fmt(value, digits) : value;

export function Matrix({ title, label, rows, rowLabels, columns, color = colors.fixed, rowColors, selected, selectedRows, selectedCells, digits = 5 }) {
  const [ref, cards] = useFit();
  const names = columns || rows[0]?.map((_, j) => `coordinate ${j}`);
  const heads = columns || rows[0]?.map((_, j) => j);
  const name = label || (typeof title === 'string' ? title : 'Matrix');
  const isSelected = (i, j) => selectedRows?.includes(i) || selected?.[0] === i && selected?.[1] === j
    || selectedCells?.some(([r, c]) => r === i && c === j) || undefined;
  return <div className="soft-matrix-object" style={{ '--role': color }}><p>{title}</p>
    <div ref={ref} className="soft-fit" role="group" aria-label={name}>
      {cards ? <ul className="soft-cards">{rows.map((row, i) => <li key={i} style={{ '--role': rowColors?.[i] || color }}>
        <b>{rowLabels?.[i] ?? `row ${i}`}</b>{row.map((value, j) => <span key={j} className="soft-chip" data-selected={isSelected(i, j)}>
          <small>{names[j]}</small> {cellText(value, digits)}</span>)}</li>)}</ul>
        : <table className="soft-matrix">
          <thead><tr><th>{columns ? '' : 'row'}</th>{heads.map((head, i) => <th scope="col" key={i}>{head}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i} style={{ '--role': rowColors?.[i] || color }}><th scope="row">{rowLabels?.[i] ?? i}</th>
            {row.map((value, j) => <td key={j} data-selected={isSelected(i, j)}>{cellText(value, digits)}</td>)}
          </tr>)}</tbody>
        </table>}
    </div>
  </div>;
}
export function Lanes({ rows, label }) {
  const [ref, cards] = useFit();
  const count = Math.max(...rows.map(row => row.values.length));
  return <div ref={ref} className="soft-fit" role="group" aria-label={label}>
    {cards ? <><p className={count > 12 ? 'soft-small soft-lane-key' : 'soft-small'}>Each box is one position; top to bottom: {rows.map(row => row.name).join(' · ')}.</p>
      <ol className="soft-lane-cards" data-long={count > 12 || undefined}>{Array.from({ length: count }, (_, j) => <li key={j}
        data-selected={rows.some(row => row.selected?.includes(j)) || undefined}>
        {rows.map((row, i) => <span key={i} style={{ '--role': row.colors?.[j] || row.color || colors.real }}>{row.values[j] ?? '—'}</span>)}
      </li>)}</ol></>
      : <table className="soft-lanes"><tbody>{rows.map((row, i) =>
        <tr key={i}><th scope="row">{row.name}</th>{row.values.map((value, j) =>
          <td key={j} style={{ '--role': row.colors?.[j] || row.color || colors.real }}
            data-selected={row.selected?.includes(j) || undefined}>{value}</td>)}
        </tr>)}</tbody></table>}
  </div>;
}
export function Mask({ rows, columns, labels, active, prefix = 0 }) {
  const [ref, cards] = useFit();
  const role = j => j < prefix ? colors.prompt : colors.real;
  return <div ref={ref} className="soft-fit" role="group" aria-label="Attention visibility: query rows by key columns">
    {cards ? <ul className="soft-cards">{rows.map((row, i) => <li key={i} data-selected={active === i || undefined}>
      <b>{labels?.[i] === 'any real query' ? 'Any real query reads:' : `Query ${labels?.[i] ?? `q${i}`} reads:`}</b>{row.map((visible, j) => <span key={j} className="soft-chip"
        data-blocked={visible ? undefined : true} style={{ '--role': role(j) }}>{columns[j]} {visible ? '●' : '×'}</span>)}</li>)}</ul>
      : <table className="soft-mask">
        <thead><tr><th>query ↓ key →</th>{columns.map((name, j) => <th key={j} scope="col" style={{ color: role(j) }}>{name}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i} data-selected={active === i || undefined}>
          <th scope="row">{labels?.[i] ?? `q${i}`}</th>{row.map((visible, j) => <td key={j}
            data-allowed={visible || undefined} style={{ '--role': role(j) }}
            aria-label={`Query ${labels?.[i] ?? i}, key ${columns[j]}: ${visible ? 'visible' : 'blocked'}`}>{visible ? '●' : '×'}</td>)}
        </tr>)}</tbody></table>}
  </div>;
}
export function Bars({ names, values, maximum = 1, color = colors.target, label }) {
  return <div className="soft-bars" role="group" aria-label={label}>{values.map((value, i) =>
    <div className="soft-bar-row" key={i}><span>{names[i]} <output>{fmt(value)}</output></span>
      <div className="soft-bar-track"><i style={{ width: `${100 * Math.max(0, Math.min(1, value / maximum))}%`, background: color }} /></div>
    </div>)}</div>;
}
export function SoftTable({ label, caption, headers, rows }) {
  const [ref, cards] = useFit();
  const title = label || caption;
  return <div className="soft-table-object"><p>{title}</p>
    <div ref={ref} className="soft-fit" role="group" aria-label={title}>
      {cards ? <ul className="soft-cards soft-record-cards">{rows.map((row, i) => <li key={i}>
        <b>{row[0]}</b><dl>{row.slice(1).map((value, j) => <div key={j}><dt>{headers[j + 1]}</dt><dd>{value}</dd></div>)}</dl></li>)}</ul>
        : <table className="soft-table"><thead><tr>{headers.map((text, i) => <th key={i} scope="col">{text}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => j === 0
            ? <th key={j} scope="row">{value}</th> : <td key={j}>{value}</td>)}</tr>)}</tbody>
        </table>}
    </div></div>;
}
/** Equation shell for long display math (focusable if a formula is wider than its column). */
export function Scroll({ label, children }) {
  return <div className="soft-scroll" role="region" tabIndex={0} aria-label={label}>{children}</div>;
}
export function Arrow({ children = '↓', color = colors.fixed }) {
  return <div className="soft-arrow" style={{ color }}>{children}</div>;
}
export function Operation({ children, color = colors.fixed }) {
  return <div className="soft-operation" style={{ '--role': color }}>{children}</div>;
}
export function useObservation(file) {
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetch(file.startsWith('/') ? file : `/learn-code/p-tuning/results/${file}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
      .then(data => setState({ status: 'ready', data }))
      .catch(error => { if (error.name !== 'AbortError') setState({ status: 'error', message: error.message }); });
    return () => controller.abort();
  }, [file, attempt]);
  return { ...state, retry: () => setAttempt(value => value + 1) };
}
export function ObservationState({ state }) {
  if (state.status === 'ready') return null;
  return <div role="status" className="soft-observation-state">{state.status === 'loading'
    ? 'Loading the saved observation…' : <>Could not load this saved observation: {state.message}.
      <button type="button" onClick={state.retry}>Retry observation</button></>}</div>;
}
