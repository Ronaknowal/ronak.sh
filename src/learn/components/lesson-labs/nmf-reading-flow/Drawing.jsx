import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { fmt } from './nmf-model.js';
export const colors = ['#7bb7ff', '#ee8faf', '#78d3e2', '#c1a1ee', '#f2c276', '#9b9fe8', '#dca47e', '#e1c7cf'];
export function Figure({
  id,
  caption,
  children
}) {
  return <figure className="nmf-figure" data-nmf-figure={id}>{children}<figcaption>{caption}</figcaption></figure>;
}
export function Panels({
  children
}) {
  return <div className="nmf-panels">{children}</div>;
}
// Tables and arrays stay inside the reading column. Cells wrap first; when even the
// wrapped table is wider than the column, each row becomes a labelled card. Tables longer
// than twelve rows show an excerpt with the row count and a button that reveals every row.
export function useFitTable() {
  const wrap = useRef(null), table = useRef(null);
  const [stacked, setStacked] = useState(false);
  const measure = useCallback(() => {
    const element = table.current, box = wrap.current;
    if (!element || !box) return;
    const was = element.classList.contains('nmf-stacked');
    if (was) element.classList.remove('nmf-stacked');
    const needed = element.scrollWidth;
    if (was) element.classList.add('nmf-stacked');
    const next = needed > box.clientWidth + 1;
    setStacked(prior => prior === next ? prior : next);
  }, []);
  useLayoutEffect(measure);
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(wrap.current);
    return () => observer.disconnect();
  }, [measure]);
  return { wrap, table, stacked };
}
export function RowExcerpt({ total, shown, all, setAll }) {
  if (total <= 12) return null;
  return <button type="button" className="nmf-row-toggle" aria-expanded={all} onClick={() => setAll(value => !value)}>{all ? `Show only the first ${shown} rows` : `Show all ${total} rows`}</button>;
}
export function Matrix({
  values,
  label,
  rows,
  columns,
  componentRows = false,
  componentColumns = false,
  color,
  selected,
  selectedCells = [],
  hatchedCells = [],
  originalZeros = [],
  signed = false,
  max = 4,
  excerptColumns
}) {
  const { wrap, table, stacked } = useFitTable();
  const [allRows, setAllRows] = useState(false), [allColumns, setAllColumns] = useState(false);
  const contains = (cells,i,j) => cells.some(([r,c]) => r === i && c === j);
  const width = values[0].length;
  const columnCount = excerptColumns && !allColumns ? Math.min(excerptColumns, width) : width;
  const rowCount = values.length > 12 && !allRows ? 8 : values.length;
  const columnName = j => columns?.[j] ?? `F${j}`;
  return <div className="nmf-array" ref={wrap}><p className="nmf-object-label">{label}{(rowCount < values.length || columnCount < width) && <span className="nmf-count"> · showing {rowCount} of {values.length} rows, {columnCount} of {width} columns</span>}</p><table ref={table} className={stacked ? 'nmf-stacked' : undefined} aria-label={label}><thead><tr><th scope="col" aria-label="Row identity" />{values[0].slice(0, columnCount).map((_, j) => <th scope="col" key={j}>{columnName(j)}</th>)}</tr></thead><tbody>{values.slice(0, rowCount).map((r, i) => <tr key={i}><th scope="row">{rows?.[i] ?? `R${i}`}</th>{r.slice(0, columnCount).map((v, j) => <td key={j} data-missing={typeof v === 'string' && /missing|not observed|excluded/.test(v) ? '' : undefined} data-selected={(selected?.[0] === i && selected?.[1] === j) || contains(selectedCells,i,j) ? '' : undefined} data-negative-origin={contains(hatchedCells,i,j) ? '' : undefined} data-original-zero={contains(originalZeros,i,j) ? '' : undefined} style={{
              backgroundColor: typeof v === 'number' ? `color-mix(in srgb, ${color ?? (signed ? v < 0 ? '#ee8faf' : '#7bb7ff' : componentRows || rows?.every(r => /^C\d$/.test(r)) ? colors[i % 8] : componentColumns || columns?.every(c => /^C\d$/.test(c)) ? colors[j % 8] : '#9ca7b5')} ${Math.min(75, Math.abs(v) / max * 65)}%, transparent)` : undefined
            }}><span className="nmf-cell-label" aria-hidden="true">{columnName(j)} </span>{fmt(v)}</td>)}</tr>)}</tbody></table><RowExcerpt total={values.length} shown={8} all={allRows} setAll={setAllRows} />{excerptColumns && width > excerptColumns && <button type="button" className="nmf-row-toggle" aria-expanded={allColumns} onClick={() => setAllColumns(value => !value)}>{allColumns ? `Show only the first ${excerptColumns} columns` : `Show all ${width} columns`}</button>}</div>;
}
export function Table({
  caption,
  headers,
  rows
}) {
  const id = useId();
  const { wrap, table, stacked } = useFitTable();
  const [all, setAll] = useState(false);
  const shown = rows.length > 12 && !all ? rows.slice(0, 8) : rows;
  const label = j => headers[j] !== undefined && headers[j] !== '' ? <span className="nmf-cell-label" aria-hidden="true">{headers[j]}: </span> : null;
  return <div className="nmf-table-wrapper" ref={wrap}><p id={id} className="nmf-object-label">{caption}{shown.length < rows.length && <span className="nmf-count"> · first {shown.length} of {rows.length} rows</span>}</p><table ref={table} className={`nmf-table${stacked ? ' nmf-stacked' : ''}`} aria-labelledby={id}><thead><tr>{headers.map((h, i) => <th scope="col" key={i}>{h}</th>)}</tr></thead><tbody>{shown.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{label(j)}{v}</td>)}</tr>)}</tbody></table><RowExcerpt total={rows.length} shown={8} all={all} setAll={setAll} /></div>;
}
export function Bars({
  values,
  label,
  ids,
  max = 4,
  component = false,
  signed = false,
  color = '#aab6c7'
}) {
  return <div className="nmf-bars"><p className="nmf-object-label">{label}</p><p className="nmf-ruler">{signed ? `−${max} · 0 · +${max}` : `0 → ${max}`} · units named above</p>{values.map((v, i) => <div className="nmf-bar-row" key={i}><span>{ids?.[i] ?? `F${i}`}</span><span className={`nmf-bar-track${signed ? ' nmf-bar-track--signed' : ''}`}><span style={{
          left: signed ? v < 0 ? `${50 - 50 * Math.abs(v) / max}%` : '50%' : 0,
          width: `${(signed ? 50 : 100) * Math.abs(v) / max}%`,
          background: signed ? v < 0 ? colors[1] : colors[0] : component ? colors[i % 8] : color
        }} /></span><output>{fmt(v)}</output></div>)}</div>;
}
// Movable labels (text with data-ax/data-ay) are placed beside their anchor where no stroke,
// arrowhead, other label or the drawing edge touches them. Runs after every render.
export function Label({ at, color = 'currentColor', children }) {
  return <text data-ax={at[0]} data-ay={at[1]} x={at[0] + 10} y={at[1] - 10} fill={color}>{children}</text>;
}
export function relaxLabels(svg) {
  if (!svg || typeof svg.getBBox !== 'function') return;
  const vb = svg.viewBox && svg.viewBox.baseVal; const W = vb && vb.width ? vb.width : 300, H = vb && vb.height ? vb.height : 282;
  const pts = [];
  for (const m of svg.querySelectorAll('path,polyline,line,circle,rect,polygon,ellipse')) {
    if (m.closest('defs,marker,text')) continue;
    const cs = getComputedStyle(m); if (!cs.stroke || cs.stroke === 'none') continue;
    let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
    if (!len) continue;
    const half = parseFloat(cs.strokeWidth || '1') / 2 + 1.5, head = m.getAttribute('marker-end') ? 7 : 0;
    const n = Math.max(2, Math.ceil(len / 1.5));
    for (let k = 0; k <= n; k++) { const p = m.getPointAtLength(len * k / n); pts.push([p.x, p.y, half + (head && k > n - 6 ? head : 0)]); }
  }
  const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
  const fixed = texts.filter(t => !t.hasAttribute('data-ax')).map(t => t.getBBox());
  const placed = [];
  const clear = b => {
    if (b.x < 1 || b.y < 1 || b.x + b.width > W - 1 || b.y + b.height > H - 1) return false;
    for (const [x, y, r] of pts) if (x > b.x - r && x < b.x + b.width + r && y > b.y - r && y < b.y + b.height + r) return false;
    for (const o of [...fixed, ...placed]) if (b.x < o.x + o.width + 1 && b.x + b.width > o.x - 1 && b.y < o.y + o.height + 1 && b.y + b.height > o.y - 1) return false;
    return true;
  };
  const dirs = [[1, -1], [1, 0], [0, -1], [-1, -1], [1, 1], [-1, 0], [0, 1], [-1, 1], [.5, -1], [-.5, -1], [.5, 1], [-.5, 1], [.25, -1], [-.25, -1], [.25, 1], [-.25, 1], [1, -.5], [-1, -.5], [1, .5], [-1, .5]];
  for (const t of texts.filter(t => t.hasAttribute('data-ax'))) {
    const ax = Number(t.dataset.ax), ay = Number(t.dataset.ay);
    t.setAttribute('text-anchor', 'start');
    t.setAttribute('x', ax); t.setAttribute('y', ay);
    const b0 = t.getBBox(), dx0 = b0.x - ax, dy0 = b0.y - ay;
    let best = null;
    for (const r of [6, 10, 15, 21, 28, 36, 46, 58, 72, 90, 110, 130]) {
      for (const [ux, uy] of dirs) {
        const cx = ax + ux * (r + b0.width / 2), cy = ay + uy * (r + b0.height / 2);
        const b = { x: cx - b0.width / 2, y: cy - b0.height / 2, width: b0.width, height: b0.height };
        if (clear(b)) { best = b; break; }
      }
      if (best) break;
    }
    if (!best) best = { x: Math.min(W - 1 - b0.width, Math.max(1, ax + 8)), y: Math.max(1, ay - 8 - b0.height), width: b0.width, height: b0.height };
    t.setAttribute('x', (best.x - dx0).toFixed(1)); t.setAttribute('y', (best.y - dy0).toFixed(1));
    placed.push(best);
  }
}
export function useLabelRelax() {
  const ref = useRef(null);
  useLayoutEffect(() => { relaxLabels(ref.current); });
  return ref;
}
export function Plot({
  label,
  xmin = 0,
  xmax = 4,
  ymin = 0,
  ymax = 4,
  xlabel = 'F0',
  ylabel = 'F1',
  xticks,
  equalUnits = false,
  children
}) {
  const unit = 210 / Math.max(xmax-xmin, ymax-ymin);
  const height = equalUnits ? unit * (ymax-ymin) : 210;
  const width = equalUnits ? unit * (xmax-xmin) : 210;
  const map = ([x, y]) => [60 + (x - xmin) / (xmax - xmin) * width, 250 - (y - ymin) / (ymax - ymin) * height];
  const svgRef = useLabelRelax();
  return <div className="nmf-plot"><p className="nmf-object-label">{label}</p><svg ref={svgRef} viewBox="0 0 300 282" role="img" aria-label={`${label}; ${xlabel} horizontal ${xmin}–${xmax}, ${ylabel} vertical ${ymin}–${ymax}${equalUnits ? '; equal distance for one unit on both axes' : ''}`}><path d={`M60 ${250-height-15}V250H${60+width+10}`} fill="none" stroke="currentColor" opacity=".6" />{[0, .25, .5, .75, 1].map(t => <g key={t}><path d={`M55 ${250 - t * height}h5`} stroke="currentColor" /><text x={51} y={255 - t * height} textAnchor="end">{fmt(ymin + t * (ymax - ymin))}</text></g>)}{(xticks ?? [0, .25, .5, .75, 1].map(t => xmin + t * (xmax - xmin))).map(x => <g key={x}><path d={`M${map([x, ymin])[0]} 250v5`} stroke="currentColor" /><text x={map([x, ymin])[0]} y="275" textAnchor="middle">{fmt(x)}</text></g>)}{children(map)}</svg><p className="nmf-ruler">Horizontal: {xlabel}. Vertical: {ylabel}.{equalUnits && ' Both axes use equal-length units.'}</p></div>;
}
export function Point({
  at,
  label,
  color = colors[0],
  open = false,
  diamond = false
}) {
  return <g>{diamond ? <path d={`M${at[0]} ${at[1] - 7}l7 7l-7 7l-7-7Z`} fill={open ? 'none' : color} stroke={color} strokeWidth="2" /> : <circle cx={at[0]} cy={at[1]} r="5" fill={open ? 'none' : color} stroke={color} strokeWidth="2" />}{label && <Label at={at} color={color}>{label}</Label>}</g>;
}
export function Arrow({
  from,
  to,
  color = colors[0],
  dashed = false
}) {
  const id = useId().replaceAll(':', '');
  if (from[0] === to[0] && from[1] === to[1]) return null;
  return <g><defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill={color} /></marker></defs><path d={`M${from.join(' ')}L${to.join(' ')}`} stroke={color} strokeWidth="2" strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${id})`} /></g>;
}
export function Curve({
  map,
  fn,
  xmin = 0,
  xmax = 4,
  color = colors[0]
}) {
  const points = Array.from({
    length: 81
  }, (_, i) => {
    const x = xmin + i * (xmax - xmin) / 80;
    return map([x, fn(x)]).join(',');
  }).join(' ');
  return <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" />;
}
export function Controls({
  children,
  onReset
}) {
  return <div className="nmf-controls">{children}<button type="button" onClick={onReset}>Reset</button></div>;
}
export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 4,
  step = .25
}) {
  const id = useId();
  return <label htmlFor={id}>{label}: <output>{fmt(value)}</output><input id={id} type="range" value={value} min={min} max={max} step={step} onChange={e => onChange(Number(e.target.value))} /></label>;
}
export function Select({
  label,
  value,
  onChange,
  options
}) {
  const id = useId();
  return <label htmlFor={id}>{label}<select id={id} value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}</select></label>;
}
// Readouts print formulas without spaces (0.35×2/(0.35+1)=0.518519). A <wbr> after each
// operator lets a long formula wrap between terms instead of inside a number.
function formulaBreaks(children) {
  return React.Children.toArray(children).flatMap((child, k) => {
    if (typeof child !== 'string' && typeof child !== 'number') return [child];
    const pieces = String(child).split(/(?<=[=,+×/(])/);
    return pieces.flatMap((piece, i) => /[=,+×/(]$/.test(piece) ? [piece, <wbr key={`${k}-${i}`} />] : [piece]);
  });
}
export function Result({
  children
}) {
  return <p className="nmf-current" aria-live="polite" aria-atomic="true">{formulaBreaks(children)}</p>;
}
