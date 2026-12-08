import React, { useId, useLayoutEffect, useRef, useState } from 'react';

/* Drawing primitives for the feature-preparation lesson.
 * Colour roles: amber = query / focus, blue = first compared case or observed
 * value, violet = second compared case, peach = estimated (filled) value,
 * rose and cyan = further named categories. No green or olive. */
export const ink = {
  query: '#e5b85c',
  A: '#78b5e3',
  B: '#cd9fe9',
  observed: '#e2e2e2',
  estimated: '#e8a87c',
  missing: '#c3a0d5',
  rose: '#e49b94',
  cyan: '#7fcbd8',
  muted: '#a5a5ae',
  axis: '#8a8a94'
};

const superscript = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** Readable number: NA for an absent cell, a dash for a non-finite result,
 * powers of ten for very large or very small magnitudes. */
export function fmt(value, precision = 6) {
  if (value === null || value === undefined) return 'NA';
  if (typeof value !== 'number') return String(value);
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e7 || magnitude < 1e-4) {
    const exponent = Math.floor(Math.log10(magnitude));
    const mantissa = Number((value / 10 ** exponent).toPrecision(Math.min(precision, 4)));
    return `${String(mantissa).replace("-", "−")}×10${String(exponent).split('').map(c => superscript[c]).join('')}`;
  }
  return Number(value.toPrecision(precision)).toString().replace('-', '−');
}

/** Keep SVG text at 12.5 CSS px or larger however far the drawing shrinks. */
export function useSvgFont(viewWidth, base = 15) {
  const ref = useRef(null);
  const [size, setSize] = useState(base);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => {
      const width = element.getBoundingClientRect().width;
      if (width > 0) setSize(Math.max(base, 12.6 * viewWidth / width));
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [viewWidth, base]);
  return [ref, size];
}

/** Measured width of a block, for drawings that recompose at narrow widths. */
export function useWidth(initial = 640) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => { const next = element.getBoundingClientRect().width; if (next > 0) setWidth(next); };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export function Arrowhead({ id, color }) {
  return <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill={color || 'context-stroke'} /></marker>;
}

export function Figure({ id, children, caption }) {
  return <figure className="prep-figure" data-drawing-id={id}>
    {children}{caption ? <figcaption>{caption}</figcaption> : null}
  </figure>;
}

function cellText(value) {
  return typeof value === 'number' || value === null || value === undefined ? fmt(value) : value;
}

/** A table that wraps at word boundaries, becomes labelled cards when even its
 * narrowest layout is wider than the column, and shows a bounded excerpt of
 * long tables. It never scrolls sideways. */
export function Table({ headers, rows, caption, label, limit = 12, excerpt = 8 }) {
  const [all, setAll] = useState(false);
  const [cards, setCards] = useState(false);
  const wrap = useRef(null), probe = useRef(null);
  const long = rows.length > limit;
  const shown = long && !all ? rows.slice(0, excerpt) : rows;
  useLayoutEffect(() => {
    const element = wrap.current, table = probe.current;
    if (!element || !table) return undefined;
    const check = () => setCards(table.getBoundingClientRect().width > element.getBoundingClientRect().width + 1);
    check();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(check);
    observer.observe(element);
    observer.observe(table);
    return () => observer.disconnect();
  }, [headers, rows, all]);
  const head = <thead><tr>{headers.map((header, i) => <th key={i} scope="col">{header}</th>)}</tr></thead>;
  const body = <tbody>{shown.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j}>{cellText(value)}</td>)}</tr>)}</tbody>;
  return <div className="prep-table" ref={wrap} role="group" aria-label={caption || label || undefined} data-table-mode={cards ? 'cards' : 'table'}>
    {caption ? <p className="prep-table-caption">{caption}</p> : null}
    <div className="prep-table-probe" aria-hidden="true"><table ref={probe}>{head}{body}</table></div>
    {cards
      ? <div className="prep-cards">{shown.map((row, i) => <dl className="prep-card" key={i}>{row.map((value, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cellText(value)}</dd></div>)}</dl>)}</div>
      : <table className="prep-grid-table">{head}{body}</table>}
    {long ? <p className="prep-table-more">{all ? `All ${rows.length} rows shown.` : `Showing the first ${excerpt} of ${rows.length} rows.`} <button type="button" onClick={() => setAll(value => !value)}>{all ? `Show only the first ${excerpt}` : `Show all ${rows.length} rows`}</button></p> : null}
  </div>;
}

export function Matrix({ values, columns, rowLabels, missing, highlightRows = [], label }) {
  return <div className="prep-matrix"><Table caption={label} headers={['Row', ...columns]} rows={values.map((row, i) => [
    <span className={highlightRows.includes(i) ? 'prep-selected' : ''}>{rowLabels?.[i] ?? i}</span>,
    ...row.map((value, j) => <span className={`prep-cell${missing?.[i]?.[j] || value === null ? ' prep-cell--estimated' : ''}${highlightRows.includes(i) ? ' prep-cell--selected' : ''}`}>
      {React.isValidElement(value) ? value : fmt(value)}{missing?.[i]?.[j] && value !== null ? <span className="prep-cell-note">filled</span> : null}
    </span>)
  ])} /></div>;
}

export function Cells({ values, names, mask, label }) {
  return <div className="prep-cells" role="group" aria-label={label} data-drawing="">{label ? <p className="prep-cells-label">{label}</p> : null}<div className="prep-cells-row">{values.map((value, i) => <div key={i} className={mask?.[i] ? 'prep-coordinate prep-cell--estimated' : 'prep-coordinate'}>
    <span>{names?.[i] ?? `coordinate ${i}`}</span><strong>{typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 1000 ? fmt(Number(value.toFixed(4)), 6) : fmt(value, 4)}</strong>{mask?.[i] ? <small>filled; was missing</small> : null}
  </div>)}</div></div>;
}

const shapes = ['circle', 'square', 'diamond'];
function Mark({ x, y, shape, r = 6, color }) {
  if (shape === 'square') return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={color} stroke="#171719" />;
  if (shape === 'diamond') return <path d={`M${x} ${y - r - 2} l${r + 2} ${r + 2} l${-r - 2} ${r + 2} l${-r - 2} ${-r - 2}Z`} fill={color} stroke="#171719" />;
  return <circle cx={x} cy={y} r={r} fill={color} stroke="#171719" strokeWidth="1.5" />;
}
export const markGlyph = { circle: '●', square: '■', diamond: '◆' };

/** Two-axis plot. Axis titles sit outside the drawing as text; tick labels are
 * kept clear of each other at the origin corner. */
export function Plot({ points = [], paths = [], circles = [], xDomain = [-1, 1], yDomain = [-1, 1], equal = false, xLabel, yLabel, label, children, ticks: tickCount = 3, keyList = true }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const left = 66, right = 418, top = 22, bottom = 352;
  let [xmin, xmax] = xDomain, [ymin, ymax] = yDomain;
  if (equal) {
    const span = Math.max(xmax - xmin, ymax - ymin), cx = (xmin + xmax) / 2, cy = (ymin + ymax) / 2;
    xmin = cx - span / 2; xmax = cx + span / 2; ymin = cy - span / 2; ymax = cy + span / 2;
  }
  const x = value => left + (value - xmin) / (xmax - xmin) * (right - left);
  const y = value => bottom - (value - ymin) / (ymax - ymin) * (bottom - top);
  const ticks = (low, high) => Array.from({ length: tickCount }, (_, i) => low + i * (high - low) / (tickCount - 1));
  const tickText = (low, high) => { const span = Math.abs(high - low) || 1; const digits = Math.min(3, Math.max(0, 2 - Math.floor(Math.log10(span)))); return value => { const text = Math.abs(value) < 10 ** -digits / 2 ? (0).toFixed(digits) : value.toFixed(digits); return text.replace('-', '−'); }; };
  const xTick = tickText(xmin, xmax), yTick = tickText(ymin, ymax);
  const height = bottom + fs * 2.1;
  const clampX = value => Math.min(right, Math.max(left, value));
  const clampY = value => Math.min(bottom, Math.max(top, value));
  return <div className="prep-plot" data-drawing="">
    <p className="prep-axis-labels"><span>Across: {xLabel}</span><span>Up: {yLabel}</span></p>
    <svg ref={ref} viewBox={`0 0 440 ${height}`} role="img" aria-label={label} style={{ fontSize: fs }}>
      <defs><Arrowhead id={marker} /><clipPath id={`${marker}c`}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
      {ticks(xmin, xmax).map((value, i) => <g key={`x${i}`}><line x1={x(value)} x2={x(value)} y1={top} y2={bottom} className="prep-grid" /><text x={x(value)} y={bottom + fs * 1.35} textAnchor={i === 0 ? 'start' : i === tickCount - 1 ? 'end' : 'middle'}>{xTick(value)}</text></g>)}
      {ticks(ymin, ymax).map((value, i) => <g key={`y${i}`}><line x1={left} x2={right} y1={y(value)} y2={y(value)} className="prep-grid" /><text x={left - 8} y={i === 0 ? y(value) - 4 : i === tickCount - 1 ? y(value) + fs * 0.75 : y(value) + fs * 0.35} textAnchor="end">{yTick(value)}</text></g>)}
      <line x1={left} x2={right} y1={y(Math.min(ymax, Math.max(ymin, 0)))} y2={y(Math.min(ymax, Math.max(ymin, 0)))} stroke={ink.axis} />
      <line x1={x(Math.min(xmax, Math.max(xmin, 0)))} x2={x(Math.min(xmax, Math.max(xmin, 0)))} y1={top} y2={bottom} stroke={ink.axis} />
      <g clipPath={`url(#${marker}c)`}>
        {circles.map((circle, i) => <circle key={i} cx={x(circle.x || 0)} cy={y(circle.y || 0)} r={circle.radius / (xmax - xmin) * (right - left)} fill="none" stroke={circle.color || ink.muted} strokeDasharray="5 5" />)}
        {paths.map((path, i) => <polyline key={i} points={path.values.filter(row => row.every(Number.isFinite)).map(([px, py]) => `${x(px)},${y(py)}`).join(' ')} fill="none" stroke={path.color || ink.query} strokeWidth={path.width || 2} strokeDasharray={path.dashed ? '5 4' : undefined} markerEnd={path.arrow ? `url(#${marker})` : undefined} />)}
      </g>
      {points.map((point, i) => <g key={i} data-point-id={point.id}><Mark x={clampX(x(point.x))} y={clampY(y(point.y))} shape={point.shape || shapes[i % 3]} r={point.radius || 6} color={point.color || ink.query} />
        {point.label ? <text x={clampX(x(point.x)) + (point.dx ?? fs * 0.8)} y={clampY(y(point.y)) + (point.dy ?? -fs * 0.55)} textAnchor={point.anchor || 'start'} className="prep-point-label">{point.label}</text> : null}</g>)}
      {children?.({ x, y, fs })}
    </svg>
    {keyList && points.some(point => point.id) ? <ul className="prep-plot-key">{points.map((point, i) => point.id ? <li key={i}><span style={{ color: point.color || ink.query }} aria-hidden="true">{markGlyph[point.shape || shapes[i % 3]]}</span> {point.id}: ({fmt(point.x)}, {fmt(point.y)})</li> : null)}</ul> : null}
  </div>;
}

export function NumberLine({ values, min, max, label, colors = [], marks = [] }) {
  const [ref, fs] = useSvgFont(440);
  const domainMin = min ?? Math.min(0, ...values, ...marks.map(mark => mark.value));
  const domainMax = max ?? Math.max(1, ...values, ...marks.map(mark => mark.value));
  const span = domainMax - domainMin || 1, x = value => 30 + (Math.min(domainMax, Math.max(domainMin, value)) - domainMin) / span * 380;
  const axis = 48;
  return <div className="prep-number-line" data-drawing="">
    <svg ref={ref} viewBox={`0 0 440 ${axis + fs * 2.2}`} role="img" aria-label={label} style={{ fontSize: fs }}>
      <line x1="30" x2="410" y1={axis} y2={axis} stroke={ink.axis} />
      {[domainMin, domainMax].map((value, i) => <g key={i}><line x1={x(value)} x2={x(value)} y1={axis - 6} y2={axis + 6} stroke={ink.axis} /><text x={x(value)} y={axis + fs * 1.4} textAnchor={i ? 'end' : 'start'}>{fmt(value, 4)}</text></g>)}
      {marks.map((mark, i) => <line key={`m${i}`} x1={x(mark.value)} x2={x(mark.value)} y1={axis - 26} y2={axis + 8} stroke={mark.color || ink.query} strokeWidth="2" />)}
      {values.map((value, i) => <circle key={i} cx={x(value)} cy={axis - values.slice(0, i).filter(old => old === value).length * 11} r="5" fill={colors[i] || ink.A} stroke="#171719" />)}
    </svg>
    <p className="prep-axis-labels">{label}</p>
    {marks.length ? <ul className="prep-plot-key">{marks.map((mark, i) => <li key={i}><span style={{ color: mark.color || ink.query }} aria-hidden="true">│</span> {mark.id}: {fmt(mark.value)}</li>)}</ul> : null}
  </div>;
}

export function Bars({ rows, maximum, label }) {
  const max = maximum ?? Math.max(...rows.map(row => Math.abs(row.value)), 1);
  return <div className="prep-bars" role="group" aria-label={label} data-drawing="">{label ? <p className="prep-cells-label">{label}</p> : null}{rows.map((row, i) => <div key={i} className="prep-bar-row"><span>{row.name}</span><div className="prep-bar-track"><span style={{ width: `${Math.min(100, 100 * Math.abs(row.value) / max)}%`, background: row.color || ink.A }} /></div><strong>{fmt(row.value)}</strong></div>)}</div>;
}
