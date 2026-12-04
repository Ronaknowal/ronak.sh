import { useId, useLayoutEffect, useRef, useState } from 'react';
import './regularization-labs.css';

/** Every printed number uses a typographic minus sign, matching the prose. */
const sign = text => text.replace('-', '−');
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  if (value !== 0 && Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const superscript = [...exponent.replace('+', '')].map(character => marks[character] ?? character).join('');
    return `${sign(mantissa)} × 10${superscript}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** Keep every decimal place, for a column whose rows must line up and for a
 * value the prose quotes exactly. */
export const fixed = (value, digits = 6) => (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));
export const signed = (value, digits = 6) => (value >= 0 ? `+${round(value, digits)}` : round(value, digits));
/** An exact zero is said, not shaded. A tiny nonzero value is never printed as 0. */
export const coefficientText = (value, digits = 6) => (value === 0 ? 'exactly 0' : round(value, digits));

/** A lab sits inline in the reading flow: no frame, no banner and no visible
 * heading. Its title stays as the section's accessible name; the prose just
 * before it states the question. */
export function Lab({ title, children, className = '' }) {
  const id = useId();
  return <section className={`rg-lab ${className}`.trim()} aria-labelledby={id} data-live-exploration>
    <h3 id={id} className="rg-sr">{title}</h3>
    {children}
  </section>;
}

/** One labelled slider with its current value printed beside the label. */
export function Slider({ label, value, min, max, step, onChange, format = v => round(v, 4), name }) {
  const id = useId();
  return <label className="rg-field" htmlFor={id}>
    <span>{label} <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" name={name} min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

export function Choice({ label, value, options, onChange }) {
  const id = useId();
  return <label className="rg-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'string' || typeof cell === 'number' ? cell : '·')).join('|')).join('/');
const cellText = value => (value === '' || value === null || value === undefined ? '—' : value);

/** A table that wraps its cells, becomes one labelled card per row when it still
 * cannot fit, and shows a bounded excerpt when it is long. It never scrolls. */
export function Table({ caption, headings, rows, rowClass = () => undefined, limit = 12 }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown);
  useLayoutEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return undefined;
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
  return <div ref={ref} className="rg-table-wrap">
    {mode === 'table'
      ? <table className="rg-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>{row.map((cell, column) => <td key={column}>{cellText(cell)}</td>)}</tr>)}</tbody>
      </table>
      : <div className="rg-cards"><p className="rg-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>{row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{cellText(cell)}</dd></div>)}</dl></li>)}</ul>
      </div>}
    {long && <p className="rg-excerpt"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
  </div>;
}

/** A plot with one shared scale for everything drawn on it. Tick labels sit in
 * the margins, outside the plotting box, and the box clips what is drawn in it,
 * so no curve or grid line can run through a label. */
export function Plot({
  describe, width = 300, height = 190,
  padding = { left: 46, right: 14, top: 14, bottom: 36 },
  domain, range, ticks, valueTicks, formatTick = value => round(value, 2), xLabel, yLabel, children, overlay,
}) {
  const clip = `rgclip${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const scaleX = value => padding.left + (width - padding.left - padding.right) * (value - domain[0]) / (domain[1] - domain[0]);
  const scaleY = value => height - padding.bottom - (height - padding.top - padding.bottom) * (value - range[0]) / (range[1] - range[0]);
  const marks = ticks ?? Array.from({ length: 5 }, (_, index) => domain[0] + (domain[1] - domain[0]) * index / 4);
  const sideMarks = valueTicks ?? [range[0], (range[0] + range[1]) / 2, range[1]];
  const bottom = height - padding.bottom;
  return <svg className="rg-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={describe}>
    <defs><clipPath id={clip}><rect x={padding.left} y={padding.top} width={width - padding.left - padding.right} height={bottom - padding.top} /></clipPath></defs>
    {marks.map(value => <line key={`gx${value}`} className="rg-grid" x1={scaleX(value)} x2={scaleX(value)} y1={padding.top} y2={bottom} />)}
    {sideMarks.map(value => <line key={`gy${value}`} className="rg-grid" x1={padding.left} x2={width - padding.right} y1={scaleY(value)} y2={scaleY(value)} />)}
    <line className="rg-axis" x1={padding.left} x2={width - padding.right} y1={bottom} y2={bottom} />
    <line className="rg-axis" x1={padding.left} x2={padding.left} y1={padding.top} y2={bottom} />
    {marks.map(value => <text key={`x${value}`} x={scaleX(value)} y={bottom + 16} textAnchor="middle">{formatTick(value)}</text>)}
    {sideMarks.map(value => <text key={`y${value}`} x={padding.left - 6} textAnchor="end"
      y={Math.min(Math.max(scaleY(value) + 4, yLabel ? 30 : padding.top + 9), bottom - 2)}>{round(value, 3)}</text>)}
    {xLabel && <text x={width - padding.right} y={height - 7} textAnchor="end">{xLabel}</text>}
    {yLabel && <text x={4} y={12}>{yLabel}</text>}
    <g clipPath={`url(#${clip})`}>{children(scaleX, scaleY)}</g>
    {overlay && overlay(scaleX, scaleY)}
  </svg>;
}

/** A polyline through a function on the plot's own scale. */
export function curve(scaleX, scaleY, domain, evaluate, samples = 241) {
  return Array.from({ length: samples }, (_, index) => {
    const x = domain[0] + (domain[1] - domain[0]) * index / (samples - 1);
    return `${scaleX(x).toFixed(2)},${scaleY(evaluate(x)).toFixed(2)}`;
  }).join(' ');
}
