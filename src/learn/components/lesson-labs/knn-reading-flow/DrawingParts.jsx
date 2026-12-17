import { useEffect, useId, useState } from 'react';
import { cases, finite } from "../../../data/knn-reading-flow-model.js";
import { LessonTable } from "../LessonElements.jsx";
import { useReadingState } from "./Examples.jsx";
export const num = (v, d = 6) => {
  if (v === null || v === undefined) return 'unavailable';
  // A display precision must never turn a supported nonzero input into zero.
  const rounded = Number(v.toFixed(d));
  const text = v !== 0 && rounded === 0 ? v.toExponential(d).replace(/(\.\d*?[1-9])0+(?=e)|\.0+(?=e)/, '$1') : rounded.toString();
  return text.replaceAll('-', '−');
};
// A long printed value groups its decimals in threes with thin spaces, so a narrow line can break
// between groups instead of splitting a digit run at an arbitrary point.
export const grouped = (v, d = 12) => num(v, d).replace(/\.(\d{4,})/, (m, ds) => '.' + ds.replace(/(\d{3})(?=\d)/g, '$1 '));
export function Figure({
  id,
  label,
  caption,
  children
}) {
  return <figure className="knf-figure" data-knn-drawing={id} aria-label={label}>{children}<figcaption>{caption}</figcaption></figure>;
}
// Tables use the shared reader table, which stacks rows with their column labels in narrow columns.
export function Table({
  headers,
  rows,
  caption
}) {
  return <LessonTable caption={caption} headers={headers} rows={rows} />;
}
export function Numeric({
  label,
  value,
  onChange,
  min,
  max,
  step = .1,
  integer = false,
  resetKey = 0,
  bounds = null
}) {
  const id = useId(),
    [draft, setDraft] = useState(String(value)),
    [invalid, setInvalid] = useState(false);
  useEffect(() => {
    setDraft(String(value));
    setInvalid(false);
  }, [value, resetKey]);
  function update(raw) {
    setDraft(raw);
    const v = raw.trim() === '' ? NaN : Number(raw);
    const valid = finite(v, min, max, integer);
    setInvalid(!valid);
    if (valid) onChange(v);
  }
  // Navigation clamps only at the stated endpoints; direct drafts never clamp.
  const navigate = delta => {
    const next = Math.max(min, Math.min(max, value + delta));
    setDraft(String(next));
    setInvalid(false);
    onChange(next);
  };
  return <div className="knf-number"><label htmlFor={id}>{label} ({bounds ?? num(min) + "…" + num(max)}{integer ? ", integer" : ""})</label><span className="knf-number-row"><button type="button" aria-label={'Decrease ' + label} disabled={value <= min} onClick={() => navigate(-step)}>−</button><input id={id} type="number" step="any" min={min} max={max} value={draft} aria-invalid={invalid} aria-describedby={id + '-status'} onChange={e => update(e.target.value)} /><button type="button" aria-label={'Increase ' + label} disabled={value >= max} onClick={() => navigate(step)}>+</button></span><span id={id + '-status'} className={invalid ? 'knf-error' : 'knf-valid'}>{invalid ? 'Invalid draft; retaining ' + num(value, 12) : 'Current: ' + num(value, 12)}</span></div>;
}
export function Choices({
  label,
  value,
  onChange,
  options
}) {
  return <div className="knf-choice" role="group" aria-label={label}><span>{label}</span><div>{options.map(([v, text]) => <button type="button" key={String(v)} aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>)}</div></div>;
}
export function QueryControls({
  state,
  extra = null
}) {
  return <div className="knf-controls"><Numeric label="Query x₁" value={state.query[0]} min={0} max={6} onChange={v => state.setQuery([v, state.query[1]])} resetKey={state.resetKey} /><Numeric label="Query x₂" value={state.query[1]} min={0} max={6} onChange={v => state.setQuery([state.query[0], v])} resetKey={state.resetKey} />{extra}<button type="button" onClick={state.reset}>Reset connected query</button></div>;
}
// A drawing keeps its 16-unit labels at 1 CSS px per unit at the default text size, grows with
// larger text, and shrinks to the column width instead of scrolling.
export function Scene({
  label,
  width = 420,
  height = 420,
  className = '',
  children
}) {
  return <div className={'knf-scene ' + className}><svg width={width} height={height} style={{
      width: width / 16 + 'rem'
    }} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}><title>{label}</title>{children}</svg></div>;
}
// Subscript inside an SVG label: a small downward shift with no added spacing, then the rest of
// the label back on the baseline. 15 units keeps the subscript at 12 CSS px or more in a 390 px column.
export const Sub = ({
  children,
  after = ''
}) => <><tspan dy={3} fontSize={15}>{children}</tspan><tspan dy={-3}>{after}</tspan></>;
// Label box of a two-character mark label (16-unit text with its 4-unit halo) at offset dx, dy.
const labelBox = (x, y, dx, dy) => {
  const x0 = dx < 0 ? x + dx - 24 : dx > 0 ? x + dx - 2 : x + dx - 13;
  return [x0, y + dy - 15, x0 + 26, y + dy + 5];
};
// True when the dashed cutoff contour (pixel radius R around c under the given norm) passes
// through the box: some sampled box points lie inside the contour and some outside.
const contourCrosses = ([x0, y0, x1, y1], contour) => {
  if (!contour) return false;
  const { c, R, metric } = contour;
  const norm = (u, v) => metric === 'manhattan' ? Math.abs(u) + Math.abs(v) : metric === 'euclidean' ? Math.hypot(u, v) : Math.max(Math.abs(u), Math.abs(v));
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 6; j++) {
    const d = norm(x0 + (x1 - x0) * i / 12 - c[0], y0 + (y1 - y0) * j / 6 - c[1]);
    lo = Math.min(lo, d); hi = Math.max(hi, d);
  }
  return lo <= R + 2 && hi >= R - 2;
};
const markOffsets = {
  A1: [-12, 18],
  A2: [12, 22],
  A3: [-12, -10],
  B1: [12, -10],
  B2: [0, 26],
  B3: [-12, -10],
  C1: [-12, -12],
  C2: [12, -8]
};
export function Mark({
  row,
  x,
  y,
  dim = false,
  offset = null
}) {
  const [dx, dy] = offset || markOffsets[row.id] || [10, -12];
  return <g opacity={dim ? .55 : 1} className={'knf-class-' + row.label}>{row.label === 'A' ? <circle cx={x} cy={y} r={6} /> : row.label === 'B' ? <rect x={x - 6} y={y - 6} width={12} height={12} /> : <path d={`M${x},${y - 7}l7,13h-14Z`} />}<text x={x + dx} y={y + dy} textAnchor={dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'}>{row.id}</text></g>;
}
// Each row keeps its usual label side unless the cutoff contour runs through that label. Then the
// label takes the first other side of its mark that the contour, the frame, every mark, the query and
// every other label leave clear.
const markLabelOffsets = (points, query, contour) => {
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const straddles = ([x0, y0, x1, y1]) => [60, 360].some(v => x0 < v + 2 && x1 > v - 2 && y1 > 53 && y0 < 357) || [55, 355].some(v => y0 < v + 2 && y1 > v - 2 && x1 > 58 && x0 < 362);
  const marks = [...points.map(([, px, py]) => [px - 8, py - 8, px + 8, py + 8]), [query[0] - 9, query[1] - 9, query[0] + 9, query[1] + 9]];
  const preferredOf = id => markOffsets[id] || [10, -12];
  const chosen = {};
  for (const [id, px, py] of points) {
    const preferred = preferredOf(id);
    if (!contourCrosses(labelBox(px, py, ...preferred), contour)) { chosen[id] = preferred; continue; }
    const others = points.filter(([o]) => o !== id).map(([o, ox, oy]) => labelBox(ox, oy, ...(chosen[o] || preferredOf(o))));
    chosen[id] = [[12, -10], [-12, -10], [12, 22], [-12, 22], [0, 26], [0, -14], [16, 6], [-16, 6]].find(([u, v]) => {
      const box = labelBox(px, py, u, v);
      return !contourCrosses(box, contour) && !straddles(box) && !marks.some(m => hit(box, m)) && !others.some(o => hit(box, o));
    }) || preferred;
  }
  return chosen;
};
export function Map({
  query = [3.1, 2.9],
  selected = cases,
  radius = null,
  metric = 'euclidean',
  children = null,
  label = 'Stored cases and query',
  split = null
}) {
  const clip = useId(),
    x = v => 60 + v * 50,
    y = v => 355 - v * 50;
  const offsets = markLabelOffsets(cases.map(row => [row.id, x(row.point[0]), y(row.point[1])]), [x(query[0]), y(query[1])], radius !== null ? {
    c: [x(query[0]), y(query[1])],
    R: 50 * radius,
    metric
  } : null);
  return <Scene label={label}>
 <defs><clipPath id={clip}><rect x={60} y={55} width={300} height={300} /></clipPath></defs>
 <rect className="knf-frame" x={60} y={55} width={300} height={300} />
 {[0, 1, 2, 3, 4, 5, 6].map(v => <g key={v}><line className="knf-tick" x1={x(v)} x2={x(v)} y1={355} y2={362} /><line className="knf-tick" x1={53} x2={60} y1={y(v)} y2={y(v)} /><text x={x(v)} y={380} textAnchor="middle">{v}</text><text x={47} y={y(v) + 5} textAnchor="end">{v}</text></g>)}
 <g clipPath={`url(#${clip})`}>{radius !== null && (metric === 'euclidean' ? <circle className="knf-contour" cx={x(query[0])} cy={y(query[1])} r={50 * radius} /> : <polygon className="knf-contour" points={(metric === 'manhattan' ? [[radius, 0], [0, radius], [-radius, 0], [0, -radius]] : [[radius, radius], [-radius, radius], [-radius, -radius], [radius, -radius]]).map(([dx, dy]) => `${x(query[0] + dx)},${y(query[1] + dy)}`).join(' ')} />)}
 {split && (split.axis === 0 ? <line className="knf-split" x1={x(split.split)} x2={x(split.split)} y1={55} y2={355} /> : <line className="knf-split" x1={60} x2={360} y1={y(split.split)} y2={y(split.split)} />)}
 {children?.({
        x,
        y
      })}</g>
 {cases.map(row => <Mark key={row.id} row={row} x={x(row.point[0])} y={y(row.point[1])} dim={!selected.some(r => r.id === row.id)} offset={offsets[row.id]} />)}
 <path className="knf-query" d={`M${x(query[0]) - 7},${y(query[1]) - 7}l14,14m-14,0l14,-14`} />
 <text x={210} y={408} textAnchor="middle">Feature x₁ · equal axis units</text><text x={18} y={205} textAnchor="middle" transform="rotate(-90 18 205)">Feature x₂</text>
 </Scene>;
}
export function Legend() {
  return <p className="knf-legend"><span className="knf-key-A">● A</span> · <span className="knf-key-B">■ B</span> · <span className="knf-key-C">▲ C</span> · × query; dashed amber line: the kth-row cutoff; faded marks are excluded.</p>;
}
export function Steps({
  items
}) {
  return <ol className="knf-steps">{items.map((item, i) => <li key={i}><span className="knf-step-index">{i + 1}</span><div>{item}</div>{i < items.length - 1 && <span className="knf-operation-arrow" aria-hidden="true">↓</span>}</li>)}</ol>;
}
export function Bars({
  rows,
  max = 1,
  label = 'Shares'
}) {
  return <div className="knf-bars" aria-label={label}>{rows.map(([name, value]) => <div key={name}><span>{name}</span><div className="knf-bar-track"><span style={{
          width: Math.max(0, Math.min(100, value / max * 100)) + '%'
        }} /></div><output>{num(value)}</output></div>)}</div>;
}
const cellText = v => typeof v === 'number' ? num(v) : typeof v === 'string' ? v : null;
// Every cell of a matrix gets the width of its widest short entry, so columns stay aligned when a
// long row wraps onto further lines in a narrow column.
export function Matrix({
  rows,
  label
}) {
  const widths = rows.flat().map(cellText).filter(t => t !== null && t.length <= 14).map(t => t.length);
  const cell = Math.max(2, ...widths) * .72 + 1.1;
  return <div className="knf-matrix-wrap"><span>{label}</span><div className="knf-matrix" role="group" aria-label={label} style={{
      '--knf-cell': cell + 'em'
    }}>{rows.map((row, i) => <div key={i}>{row.map((v, j) => {
          const text = cellText(v);
          return <span key={j} className={text !== null && text.length > 14 ? 'knf-text' : typeof v === 'number' ? 'knf-numeric' : undefined}>{typeof v === 'number' ? num(v) : v}</span>;
        })}</div>)}</div></div>;
}
export { useReadingState };
