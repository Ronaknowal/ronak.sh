import { useLayoutEffect, useRef, useState } from 'react';
import './imbalance-labs.css';

/* Shared pieces for the imbalanced-learning lesson: number formatting, the
   inline lab frame, compact controls, a table that wraps and then becomes
   labelled cards, and small plotting helpers.

   Local colour mapping (declared in the lesson at its first use):
   rose = an actual positive (minority, ME2), blue = an actual negative
   (majority), violet = a computed or selected result, amber = the gate or
   setting the reader moves. No green is used anywhere. */

/** Every printed number uses a typographic minus sign. */
const sign = text => String(text).replace('-', '−');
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
/** Keep every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) => (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));
export const signed = (value, digits = 6) => {
  if (value === 0) return '0';
  return value > 0 ? `+${round(value, digits)}` : round(value, digits);
};

/** A small exact fraction reads better than six decimals when it is exact. */
export function asFraction(value, maximumDenominator = 24) {
  if (value === null || !Number.isFinite(value)) return null;
  for (let denominator = 1; denominator <= maximumDenominator; denominator += 1) {
    const numerator = value * denominator;
    if (Math.abs(numerator - Math.round(numerator)) < 1e-12) {
      return denominator === 1 ? String(Math.round(numerator)) : `${Math.round(numerator)}/${denominator}`;
    }
  }
  return null;
}

/** The study's five procedures, named by what each one does to the fitting rows. */
const procedureNames = {
  original: 'No resampling',
  balanced_weight: 'Balanced weights',
  random_over: 'Random oversampling',
  random_under: 'Random undersampling',
  smote: 'SMOTE',
};
export const procedureName = method => procedureNames[method.name] ?? method.label;

/** A lab is a figure that responds: drawing, controls, live readout, tables.
 * Its name is kept for assistive technology only; the question is asked in the
 * prose sentence before it. */
export function Lab({ name, id, children }) {
  return <figure className="imb-lab" data-lab={id} aria-label={name}>{children}</figure>;
}

export function Controls({ onReset, children }) {
  return <div className="flow-controls imb-controls">
    {children}
    {onReset && <button type="button" onClick={onReset}>Reset</button>}
  </div>;
}

/** One slider with its current value printed beside the label. */
export function Slider({ label, value, min, max, step, onChange, format = v => round(v, 2) }) {
  return <label className="flow-slider">
    <span><span>{label}</span><output>{format(value)}</output></span>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

export function Choice({ label, value, options, onChange }) {
  return <label className="flow-slider imb-choice">
    <span><span>{label}</span></span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const cellText = cell => (cell === '' || cell === null || cell === undefined ? '—' : cell);

/** A table that wraps its cells first; if it still does not fit its column,
 * every row becomes a labelled card. Tables longer than `limit + 2` rows show
 * the first `limit` rows, a row count and a button that shows them all. */
export function Table({ caption, headings, rows, rowClass = () => undefined, footnote, limit = 12 }) {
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
  return <div ref={ref} className="imb-table">
    {mode === 'table'
      ? <table>
        <caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{cellText(cell)}</th>
            : <td key={column}>{cellText(cell)}</td>))}
        </tr>)}</tbody>
      </table>
      : <div className="imb-cards">
        <p className="imb-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}>
          <dl>{row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{cellText(cell)}</dd></div>)}</dl>
        </li>)}</ul>
      </div>}
    {long && <p className="imb-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? `Show the first ${limit}` : `Show all ${rows.length}`}
      </button>
    </p>}
    {footnote && <p className="imb-caption">{footnote}</p>}
  </div>;
}

/* ------------------------------------------------------------------ drawing helpers */

/** Approximate rendered width of a monospace label at a font size. */
export const textWidth = (text, size = 13) => String(text).length * 0.62 * size;

/** Does an axis-aligned box touch a segment? Sampled finely enough for strokes. */
const segmentHitsBox = ([x1, y1, x2, y2], box, pad = 2) => {
  const n = Math.max(8, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.5));
  for (let k = 0; k <= n; k += 1) {
    const x = x1 + (x2 - x1) * k / n;
    const y = y1 + (y2 - y1) * k / n;
    if (x > box.x0 - pad && x < box.x1 + pad && y > box.y0 - pad && y < box.y1 + pad) return true;
  }
  return false;
};
const boxesOverlap = (a, b, pad = 2) => a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.y0 < b.y1 + pad && a.y1 > b.y0 - pad;
export const labelBox = (x, y, text, anchor = 'start', size = 13) => {
  const w = textWidth(text, size);
  const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x0, x1: x0 + w, y0: y - 0.78 * size, y1: y + 0.22 * size };
};
/** Turn a polyline into segments. */
export const segmentsOf = points => points.slice(1).map((point, index) => [points[index][0], points[index][1], point[0], point[1]]);

/** Choose the first candidate position whose label box stays inside the
 * bounds and clear of every stroke segment and every box already placed. If
 * none is clear, the candidate with the fewest contacts wins. */
export function placeLabel(text, candidates, { segments = [], boxes = [], bounds, size = 13 }) {
  let best = null;
  let bestHits = Infinity;
  for (const candidate of candidates) {
    const box = labelBox(candidate.x, candidate.y, text, candidate.anchor, size);
    if (bounds && (box.x0 < bounds.x0 || box.x1 > bounds.x1 || box.y0 < bounds.y0 || box.y1 > bounds.y1)) continue;
    const hits = segments.filter(segment => segmentHitsBox(segment, box)).length
      + boxes.filter(other => boxesOverlap(box, other)).length;
    if (hits === 0) return { ...candidate, box };
    if (hits < bestHits) { bestHits = hits; best = { ...candidate, box }; }
  }
  /* No listed position is clear: search the whole bounded area on a grid and
     take the clear position nearest to the first, preferred candidate. */
  if (bounds && candidates.length) {
    const width = textWidth(text, size);
    const home = candidates[0];
    let nearest = null;
    let nearestDistance = Infinity;
    for (let y = bounds.y0 + 0.8 * size; y <= bounds.y1 - 0.25 * size; y += 6) {
      for (let x = bounds.x0; x + width <= bounds.x1; x += 6) {
        const box = labelBox(x, y, text, 'start', size);
        if (segments.some(segment => segmentHitsBox(segment, box)) || boxes.some(other => boxesOverlap(box, other))) continue;
        const distance = Math.hypot(x + width / 2 - home.x, y - home.y);
        if (distance < nearestDistance) { nearestDistance = distance; nearest = { x, y, anchor: 'start', box }; }
      }
    }
    if (nearest) return nearest;
  }
  return best ?? { ...candidates[0], box: labelBox(candidates[0].x, candidates[0].y, text, candidates[0].anchor, size) };
}

/** A polyline through a function on a plot's own scale. */
export function curve(scaleX, scaleY, domain, evaluate, samples = 121) {
  return Array.from({ length: samples }, (_, index) => {
    const x = domain[0] + (domain[1] - domain[0]) * index / (samples - 1);
    return [scaleX(x), scaleY(evaluate(x))];
  });
}
export const pointsText = points => points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/** A labelled plot box: axes, tick labels on both axes, no grid lines through
 * the drawing, so annotations placed inside never sit on a grid stroke. */
export function Axes({ box, xTicks, yTicks, scaleX, scaleY, formatX = v => round(v, 2), formatY = v => round(v, 2), xTitle, yTitle }) {
  return <g>
    <line className="imb-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
    <line className="imb-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />
    {xTicks.map(value => <g key={`x${value}`}>
      <line className="imb-axis" x1={scaleX(value)} x2={scaleX(value)} y1={box.bottom} y2={box.bottom + 4} />
      <text className="imb-small" x={scaleX(value)} y={box.bottom + 20} textAnchor="middle">{formatX(value)}</text>
    </g>)}
    {yTicks.map(value => <g key={`y${value}`}>
      <line className="imb-axis" x1={box.left - 4} x2={box.left} y1={scaleY(value)} y2={scaleY(value)} />
      <text className="imb-small" x={box.left - 7} y={scaleY(value) + 4} textAnchor="end">{formatY(value)}</text>
    </g>)}
    {xTitle && <text className="imb-small imb-muted" x={box.right} y={box.bottom + 36} textAnchor="end">{xTitle}</text>}
    {yTitle && <text className="imb-small imb-muted" x={box.left} y={box.top - 8} textAnchor="start">{yTitle}</text>}
  </g>;
}
