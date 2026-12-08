import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { requestColors } from '../../data/continuous-batching-models.js';
import './continuous-batching-flow.css';
export const fmt = (value, digits = 4) => value == null ? 'not defined' : typeof value !== 'number' ? value : Number.isInteger(value) ? String(value).replace('-', '−') : Math.abs(value) < .0001 && value !== 0 ? value.toExponential(3).replace('-', '−') : value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '').replace('-', '−');
export const vec = values => `[${values.map(value => fmt(value)).join(', ')}]`;
// Drawing geometry is laid out in CSS pixels of the measured column, so text never shrinks below 12 px.
export function useMeasure() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 0, font: 16 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const width = Math.floor(element.clientWidth);
      const font = parseFloat(getComputedStyle(element).fontSize) || 16;
      setBox(old => old.width === width && old.font === font ? old : { width, font });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, box];
}
export const drawFont = box => Math.max(12, Math.min(box.font * .8, box.width / 26));
export const textWidth = (text, size) => String(text).length * size * .6;
export function Drawing({ label, height, children, className = '' }) {
  const [ref, box] = useMeasure();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const size = drawFont(box);
  const content = box.width ? children({ width: box.width, size, hatch: `url(#${uid}h)`, head: `url(#${uid}a)` }) : null;
  return <div ref={ref} className={`cb-drawing ${className}`}>
    {content && <svg className="cb-svg" width={box.width} height={content.height} viewBox={`0 0 ${box.width} ${content.height}`} role="img" aria-label={label} style={{ fontSize: `${size}px` }}>
      <defs><pattern id={`${uid}h`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="#9093a4" strokeWidth="1.5" strokeOpacity=".45" /></pattern>
        <marker id={`${uid}a`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="context-stroke" /></marker></defs>
      {content.body}
    </svg>}
  </div>;
}
export function Figure({ id, caption, children }) {
  return <figure className="cb-figure" data-cb-figure={id}>
    {children}<figcaption>{caption}</figcaption>
  </figure>;
}
export function Controls({ children, reset }) {
  return <div className="cb-controls">{children}{reset && <button type="button" onClick={reset}>Reset</button>}</div>;
}
export function Range({ label, value, min, max, step = 1, onChange, disabled = false }) {
  const id = useId();
  return <label htmlFor={id}><span className="cb-range-label"><span>{label}</span>: <output>{fmt(value)}</output></span>
    <input id={id} type="range" value={value} min={min} max={max} step={step} disabled={disabled} onChange={event => onChange(Number(event.target.value))} />
  </label>;
}
export function Check({ label, checked, onChange, disabled = false }) {
  return <label className="cb-check"><input type="checkbox" checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} /><span>{label}</span></label>;
}
export function Select({ label, value, options, onChange, disabled = false }) {
  const id = useId();
  return <label htmlFor={id}><span>{label}</span><select id={id} value={value} disabled={disabled} onChange={event => onChange(event.target.value)}>
    {options.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
  </select></label>;
}
// Radio choices wrap onto new lines, so long option text is never clipped inside a box.
export function Choice({ label, value, options, onChange, disabled = false }) {
  const name = useId();
  return <fieldset className="cb-choice" disabled={disabled}><legend>{label}</legend>
    <div>{options.map(([key, title]) => <label key={key}><input type="radio" name={name} value={key} checked={String(value) === String(key)} onChange={() => onChange(key)} /><span>{title}</span></label>)}</div>
  </fieldset>;
}
// Escalates a layout level while its content is wider than the column; drops back when the column grows.
function useFit(levels) {
  const ref = useRef(null);
  const [level, setLevel] = useState(0);
  const needs = useRef([]);
  useLayoutEffect(() => {
    const element = ref.current;
    const content = element?.firstElementChild;
    if (!content) return;
    const wide = content.getBoundingClientRect().width;
    if (wide > element.clientWidth + 1 && level < levels - 1) {
      needs.current[level] = wide;
      setLevel(level + 1);
    }
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(() => setLevel(current => current > 0 && element.clientWidth >= (needs.current[current - 1] || Infinity) ? 0 : current));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, level];
}
function TableValue({ value }) {
  if (typeof value !== 'string') return typeof value === 'number' ? <span className="cb-number">{fmt(value)}</span> : value;
  const number = /^[-+−]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i;
  if (number.test(value) || /^[A-Za-z]+-\d+$/.test(value)) return <span className="cb-number">{value}</span>;
  return value;
}
export function Table({ label, caption, headers, rows }) {
  const [ref, level] = useFit(2);
  const title = label || caption;
  return <div className="cb-table">{title && <p>{title}</p>}<div ref={ref} className="cb-fit">
    {level === 0 ? <table aria-label={title}><thead><tr>{headers.map((header, index) => <th scope="col" key={index}>{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, column) => column === 0 ? <th scope="row" key={column}><TableValue value={value} /></th> : <td key={column}><TableValue value={value} /></td>)}</tr>)}</tbody>
    </table> : <div className="cb-cards" role="list" aria-label={title}>{rows.map((row, index) => <div role="listitem" key={index}>
      <p className="cb-card-title"><span className="cb-card-key">{headers[0]}:</span> <TableValue value={row[0]} /></p>
      <dl>{row.slice(1).map((value, column) => <div key={column}><dt>{headers[column + 1]}:</dt> <dd><TableValue value={value} /></dd></div>)}</dl>
    </div>)}</div>}
  </div></div>;
}
export function Matrix({ title, rows, rowLabels, columnLabels, selected = -1, identity = true, colors, permitted }) {
  const [ref, level] = useFit(3);
  const stacked = level > 0;
  const color = index => colors?.[index] || (identity ? requestColors[index % 5] : '#c9cbd2');
  const cells = (row, index) => row.map((value, column) => <td key={column} className={`${selected === index ? 'cb-selected' : ''} ${permitted && !permitted[index][column] ? 'cb-invalid' : ''}`}>
    <span className="cb-number">{fmt(value)}</span></td>);
  return <div className="cb-matrix"><p>{title}</p><div ref={ref} className={`cb-fit ${level > 1 ? 'cb-tight' : ''}`}>
    <table aria-label={title}><thead><tr>{!stacked && <th scope="col">row</th>}{rows[0]?.map((_, column) => <th scope="col" key={column}>{columnLabels?.[column] ?? `c${column}`}</th>)}</tr></thead>
      {stacked ? rows.map((row, index) => <tbody key={index} style={{ '--cb-identity': color(index) }}>
        <tr><th scope="rowgroup" colSpan={row.length} className="cb-row-head">{rowLabels?.[index] ?? `row ${index}`}</th></tr>
        <tr>{cells(row, index)}</tr></tbody>)
        : <tbody>{rows.map((row, index) => <tr key={index} style={{ '--cb-identity': color(index) }}>
          <th scope="row">{rowLabels?.[index] ?? index}</th>{cells(row, index)}</tr>)}</tbody>}
    </table></div></div>;
}
// A disclosure whose content mounts only while open, so hidden rows never count as page content.
export function Reveal({ summary, children }) {
  const [open, setOpen] = useState(false);
  return <details className="cb-reveal" onToggle={event => setOpen(event.currentTarget.open)}><summary>{summary}</summary>{open && children}</details>;
}
export function Pair({ children }) {
  return <div className="cb-pair">{children}</div>;
}
export function Arrow({ children }) {
  return <p className="cb-arrow" aria-hidden={!children}>{children || '↓'}</p>;
}
export function Tokens({ items, title, valid = items.length, selected = -1, offset = 0, color, colors, indexLabel = 'position', invalidLabel = 'not stored' }) {
  return <div className="cb-tokens"><p>{title}</p><div className="cb-token-row">{items.map((item, index) => <div key={index} className={`cb-token ${index >= valid ? 'cb-invalid' : ''} ${selected === index ? 'cb-selected' : ''}`} style={{
    '--cb-identity': colors?.[index] || color || requestColors[(index + offset) % 5]
  }}>
    <small>{indexLabel} {index + offset}</small><span>{item}</span>{index >= valid && <small>{invalidLabel}</small>}
  </div>)}</div></div>;
}
export function Bars({ title, names, values, maximum = Math.max(...values.map(Math.abs), 1), signed = false }) {
  return <div className="cb-bars"><p>{title}; {signed ? `−${fmt(maximum)} to +${fmt(maximum)}` : `0 to ${fmt(maximum)}`}</p>
    {values.map((value, index) => <div className="cb-bar-row" key={index}>
      <span style={{ color: requestColors[index % 5] }}>{names?.[index] ?? index}</span>
      <div className={`cb-bar-track ${signed ? 'cb-signed' : ''}`}>
        <i style={{
          background: requestColors[index % 5],
          left: signed ? `${value < 0 ? 50 - 50 * Math.min(1, Math.abs(value) / maximum) : 50}%` : 0,
          width: `${(signed ? 50 : 100) * Math.min(1, Math.abs(value) / maximum)}%`
        }} />
      </div><span className="cb-number">{fmt(value)}</span>
    </div>)}</div>;
}
let observationPromise;
export function useBatchingObservations() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let mounted = true;
    setError(false);
    if (!observationPromise) observationPromise = fetch('/learn-assets/continuous-batching-pagedattention/observations.json').then(response => {
      if (!response.ok) throw new Error('Unavailable');
      return response.json();
    }).catch(failure => {
      observationPromise = undefined;
      throw failure;
    });
    observationPromise.then(value => {
      if (mounted) setData(value);
    }).catch(() => {
      if (mounted) setError(true);
    });
    return () => {
      mounted = false;
    };
  }, [attempt]);
  return { data, error, retry: () => setAttempt(value => value + 1) };
}
export function ObservationStatus({ error, retry }) {
  return error ? <p role="alert">Saved observations could not load. <button type="button" onClick={retry}>Retry</button></p> : <p role="status">Loading saved serving observations…</p>;
}
