import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { aggregateCloud } from '../../data/grouped-preference-models.js';
import './grouped-preference-flow.css';

export const colours = ['#c5a3ed', '#86c9f1', '#efb66b', '#f29f91'];
export const ink = '#ddd8cc';
export const muted = '#9a958c';
export const fmt = (value, digits = 5) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-12) return '0';
  if (Math.abs(value) < 0.0001) return value.toExponential(2).replace(/-/g, '−');
  return Number(value.toFixed(digits)).toString().replace(/-/g, '−');
};
export const vector = (values) => `(${values.map((value) => fmt(value)).join(', ')})`;
export function Figure({ id, label, children }) {
  return (
    <figure
      className="grouped-figure"
      data-grouped-figure={id}
      id={`grouped-${id}`}
      aria-label={label}
    >
      {children}
    </figure>
  );
}
export function Identity({ index = 0, children }) {
  return <strong style={{ color: colours[index % colours.length] }}>{children}</strong>;
}
export function Controls({ children, reset }) {
  return (
    <fieldset className="grouped-controls">
      <legend>Change this example</legend>
      {children}
      {reset && (
        <button type="button" onClick={reset}>
          Reset
        </button>
      )}
    </fieldset>
  );
}
export function Select({ label, value, onChange, options, disabled = false }) {
  const id = useId();
  return (
    <label className="grouped-field" htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([key, text]) => (
          <option value={key} key={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
export function NumberField({
  label,
  value,
  onChange,
  min = -5,
  max = 5,
  step = 'any',
  disabled = false,
}) {
  const id = useId();
  const shown = Number.isFinite(value) ? String(Number(value.toFixed(6))) : String(value);
  return (
    <label className="grouped-field" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        style={{ width: `calc(${Math.max(4, shown.length + 1)}ch + 2.6em)` }}
        type="number"
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? Number(value.toFixed(6)) : value}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (event.target.value !== '' && Number.isFinite(next))
            onChange(Math.max(min, Math.min(max, step === 1 ? Math.round(next) : next)));
        }}
      />
    </label>
  );
}
/* A region that should fit its column. If content ever exceeds the column it scrolls
   and says so; drawings scale to the column, so this is only a fallback. */
export function Local({ label, children }) {
  const ref = useRef(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const element = ref.current;
    const measure = () => setOverflow(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children]);
  return (
    <div className="grouped-local-wrap">
      {overflow && (
        <p className="grouped-scroll-hint">
          Scroll this view horizontally; focus it and use the arrow keys.
        </p>
      )}
      <div
        className="grouped-local"
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={overflow ? 0 : undefined}
      >
        {children}
      </div>
    </div>
  );
}
/* A table that wraps its cells; when even wrapped cells cannot fit the column, each row
   becomes a labelled card. */
export function Table({ label, headers, rows }) {
  const wrap = useRef(null);
  const table = useRef(null);
  const needed = useRef(0);
  const [cards, setCards] = useState(false);
  useLayoutEffect(() => {
    const element = wrap.current;
    const measure = () => {
      const width = element.clientWidth;
      if (!cards && table.current) {
        const natural = table.current.scrollWidth;
        if (natural > width + 1) {
          needed.current = natural;
          setCards(true);
        }
      } else if (cards && needed.current && width >= needed.current) {
        setCards(false);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [cards, rows, headers]);
  return (
    <div className="grouped-table-wrap" ref={wrap}>
      {cards ? (
        <div className="grouped-cards" role="group" aria-label={label}>
          <p className="grouped-table-caption">{label}</p>
          <ul>
            {rows.map((row, index) => (
              <li key={index}>
                <p className="grouped-card-title">{row[0]}</p>
                <dl>
                  {row.slice(1).map((cell, column) => (
                    <div key={column}>
                      <dt>{headers[column + 1]}</dt>
                      <dd>{cell}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <table className="grouped-table" ref={table}>
          <caption>{label}</caption>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) =>
                  column === 0 ? (
                    <th scope="row" key={column}>
                      {cell}
                    </th>
                  ) : (
                    <td key={column}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
export function Strip({ values, selected = [], coloursByIndex, label }) {
  return (
    <div className="grouped-strip" aria-label={label}>
      {values.map((value, index) => (
        <span
          key={index}
          className={selected.includes(index) ? 'grouped-selected' : ''}
          style={{ '--entity': colours[coloursByIndex?.[index] ?? index % colours.length] }}
        >
          <small>{index}</small>
          {value}
        </span>
      ))}
    </div>
  );
}
export function Bars({ rows, label, signed = false, maximum }) {
  const bound = maximum ?? Math.max(1e-8, ...rows.map((row) => Math.abs(row.value)));
  return (
    <div className="grouped-bars" aria-label={label}>
      <p>
        {label} ·{' '}
        {signed ? `common axis −${fmt(bound)} to +${fmt(bound)}` : `common axis 0 to ${fmt(bound)}`}
      </p>
      {rows.map((row, index) => (
        <div key={index}>
          <span>{row.label}</span>
          <div className={signed ? 'grouped-bar-axis grouped-signed' : 'grouped-bar-axis'}>
            <i
              style={{
                background: colours[row.colour ?? index % colours.length],
                width: `${(Math.min(Math.abs(row.value), bound) / bound) * (signed ? 50 : 100)}%`,
                marginLeft: signed
                  ? `${row.value >= 0 ? 50 : 50 - (Math.min(Math.abs(row.value), bound) / bound) * 50}%`
                  : 0,
              }}
            />
          </div>
          <output>{fmt(row.value)}</output>
        </div>
      ))}
    </div>
  );
}
export function Branches({ children, pair = false }) {
  return <div className={pair ? 'grouped-branches grouped-pair' : 'grouped-branches'}>{children}</div>;
}
export function Branch({ index = 0, children }) {
  return (
    <div className="grouped-branch" style={{ '--entity': colours[index] }}>
      {children}
    </div>
  );
}
export function Arrow({ children = '↓' }) {
  return <div className="grouped-arrow">{children}</div>;
}

/* ---------- SVG drawing primitives ----------
   Every drawing uses a viewBox at most 480 units wide and labels of at least 17 units, so
   labels stay at 12 CSS px or more in an 11 em column with a 32 px default font. */
export const CHAR = 10.8; // monospace advance at 18 units
export const textWidth = (text, size = 18) => String(text).length * CHAR * (size / 18);
export function Canvas({ width = 480, height, label, children, className = '' }) {
  return (
    <div className="grouped-canvas">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`grouped-svg ${className}`}
        role="img"
        aria-label={label}
      >
        {children}
      </svg>
    </div>
  );
}
export function T({ x, y, children, anchor = 'start', colour = ink, size, weight, className, halo = true }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={colour}
      style={size || weight ? { fontSize: size ? `${size}px` : undefined, fontWeight: weight } : undefined}
      className={[halo ? 'grouped-label' : '', className ?? ''].join(' ').trim() || undefined}
      dominantBaseline="middle"
    >
      {children}
    </text>
  );
}
/* Subscript inside SVG text at full label size (keeps it at 12 CSS px or more). */
export function Sub({ children }) {
  return (
    <>
      <tspan dy="4" style={{ fontSize: '17px' }}>
        {children}
      </tspan>
      <tspan dy="-4">{'​'}</tspan>
    </>
  );
}
/* A labelled node: rectangle with one or more centred text lines. */
export function Node({
  x,
  y,
  w,
  h,
  lines,
  colour = '#888',
  dash,
  fill = '#1c1c1c',
  text = ink,
  width = 2,
}) {
  const list = Array.isArray(lines) ? lines : [lines];
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={fill}
        stroke={colour}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      {list.map((line, index) => (
        <T
          key={index}
          x={x + w / 2}
          y={y + h / 2 + (index - (list.length - 1) / 2) * (list.some((item) => typeof item !== 'string') ? 28 : 25)}
          anchor="middle"
          colour={text}
        >
          {line}
        </T>
      ))}
    </g>
  );
}
/* A straight arrow drawn as a shaft plus an explicit triangular head. */
export function Arrow2({ x1, y1, x2, y2, colour = '#aaa', dash, width = 2, head = 9 }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 1) return null;
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const size = Math.min(head, length * 0.6);
  const bx = x2 - ux * size;
  const by = y2 - uy * size;
  const px = -uy * size * 0.55;
  const py = ux * size * 0.55;
  return (
    <g>
      <path
        d={`M${x1} ${y1}L${bx} ${by}`}
        stroke={colour}
        strokeWidth={width}
        strokeDasharray={dash}
        fill="none"
      />
      <path d={`M${x2} ${y2}L${bx + px} ${by + py}L${bx - px} ${by - py}Z`} fill={colour} />
    </g>
  );
}
/* Stop-gradient bar: two short parallel strokes across an edge. */
export function StopBar({ x, y, horizontal = true, colour = '#f29f91' }) {
  return horizontal ? (
    <path d={`M${x - 14} ${y - 3}h28M${x - 14} ${y + 3}h28`} stroke={colour} strokeWidth="2.5" />
  ) : (
    <path d={`M${x - 3} ${y - 14}v28M${x + 3} ${y - 14}v28`} stroke={colour} strokeWidth="2.5" />
  );
}
export function niceTicks(low, high, count = 5) {
  const span = high - low;
  if (!(span > 0)) return [low];
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => span / s <= count) ?? raw;
  const first = Math.ceil(low / step - 1e-9) * step;
  const ticks = [];
  for (let value = first; value <= high + step * 1e-9; value += step)
    ticks.push(Math.abs(value) < step * 1e-9 ? 0 : Number(value.toPrecision(12)));
  return ticks;
}
const tickText = (value) =>
  Math.abs(value) < 1e-12 ? '0' : String(Number(value.toPrecision(4))).replace(/-/g, '−');
const tickGutter = (ticks) => Math.max(...ticks.map((value) => textWidth(tickText(value)))) + 18;
/* Place labels along one axis: clamp first, then separate, then re-clamp from the far end. */
export function separate(items, low, high, gap) {
  const sorted = [...items].sort((a, b) => a.pos - b.pos);
  sorted.forEach((item) => {
    item.pos = Math.max(low + item.size / 2, Math.min(high - item.size / 2, item.pos));
  });
  for (let i = 1; i < sorted.length; i += 1) {
    const need = sorted[i - 1].pos + (sorted[i - 1].size + sorted[i].size) / 2 + gap;
    if (sorted[i].pos < need) sorted[i].pos = need;
  }
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const limit =
      i === sorted.length - 1
        ? high - sorted[i].size / 2
        : sorted[i + 1].pos - (sorted[i + 1].size + sorted[i].size) / 2 - gap;
    if (sorted[i].pos > limit) sorted[i].pos = limit;
  }
  return sorted;
}

export function Cloud({ distribution, label = 'Exact ordered-group distribution', controls = null }) {
  const clipId = useId().replace(/:/g, '');
  const points = aggregateCloud(distribution.groups);
  const vectors = [
    ...points.map((point) => point.gradient),
    distribution.target_gradient,
    distribution.mean_gradient,
  ];
  const raw = Math.max(0.05, ...vectors.flat().map(Math.abs)) * 1.12;
  const ticks = niceTicks(-raw, raw, 4);
  const bound = Math.max(raw, ...ticks.map(Math.abs));
  const left = Math.max(60, tickGutter(ticks));
  const top = 62;
  const size = 470 - left;
  const x = (value) => left + size / 2 + ((size / 2) * value) / bound;
  const y = (value) => top + size / 2 - ((size / 2) * value) / bound;
  const last = distribution.target_gradient.length - 1;
  const tx = x(distribution.target_gradient[0]);
  const ty = y(distribution.target_gradient[last]);
  const mx = x(distribution.mean_gradient[0]);
  const my = y(distribution.mean_gradient[last]);
  return (
    <>
      <Canvas
        height={top + size + 64}
        label={`${label}; first versus final logit-gradient coordinate. Circle area encodes exact probability. Plus is the target, diamond is the mean.`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={left} y={top} width={size} height={size} />
          </clipPath>
        </defs>
        <T x={4} y={16}>
          final-logit gradient ↑
        </T>
        <path
          d={`M${8} 44h18M${17} 35v18`}
          stroke={colours[2]}
          strokeWidth="3"
        />
        <T x={32} y={44}>
          target
        </T>
        <path d={`M${128} 37l7 7 -7 7 -7 -7Z`} stroke={colours[1]} fill="none" strokeWidth="2" />
        <T x={142} y={44}>
          mean
        </T>
        <circle cx={232} cy={44} r={7} fill={colours[0]} fillOpacity=".48" stroke={colours[0]} />
        <T x={246} y={44}>
          area = probability
        </T>
        <rect x={left} y={top} width={size} height={size} fill="none" stroke="#555" />
        {ticks.map((value) => (
          <g key={`t${value}`}>
            <path d={`M${x(value)} ${top + size}v6M${left - 6} ${y(value)}h6`} stroke="#888" />
            <T x={x(value)} y={top + size + 18} anchor="middle" colour={muted}>
              {tickText(value)}
            </T>
            <T x={left - 9} y={y(value)} anchor="end" colour={muted}>
              {tickText(value)}
            </T>
          </g>
        ))}
        <g clipPath={`url(#${clipId})`}>
          <path
            d={`M${left} ${y(0)}H${left + size}M${x(0)} ${top}V${top + size}`}
            stroke="#666"
            strokeDasharray="4 4"
          />
          {points.map((point, index) => (
            <circle
              key={index}
              cx={x(point.gradient[0])}
              cy={y(point.gradient[last])}
              r={Math.sqrt(point.probability) * 40}
              fill={colours[0]}
              fillOpacity=".48"
              stroke={colours[0]}
            >
              <title>
                {vector(point.gradient)}; mass {fmt(point.probability)}; {point.count} ordered
                groups
              </title>
            </circle>
          ))}
          <path
            d={`M${tx - 9} ${ty}h18M${tx} ${ty - 9}v18`}
            stroke={colours[2]}
            strokeWidth="3"
          />
          <path
            d={`M${mx} ${my - 8}l8 8 -8 8 -8 -8Z`}
            stroke={colours[1]}
            fill="none"
            strokeWidth="2"
          />
        </g>
        <T x={left + size / 2} y={top + size + 46} anchor="middle">
          first-logit gradient →
        </T>
      </Canvas>
      {controls}
      <p>
        <Identity index={2}>+ Target {vector(distribution.target_gradient)}</Identity>;{' '}
        <Identity index={1}>◇ mean {vector(distribution.mean_gradient)}</Identity>; bias{' '}
        {vector(distribution.bias)}; covariance trace {fmt(distribution.covariance_trace)}; squared
        bias {fmt(distribution.bias_squared)}; MSE {fmt(distribution.mse)} (squared logit-gradient
        units); {distribution.groups.length} ordered groups at {points.length} distinct positions.
      </p>
    </>
  );
}

/* Line plot with ticks, axis titles, labelled guides and curve labels in a right gutter. */
export function Curves({
  series,
  domain,
  label,
  marker,
  markerLabel,
  guides = [],
  yDomain,
  xTitle,
  yTitle,
  height = 300,
}) {
  const values = series.flatMap((line) => line.points.map((point) => point[1]));
  const rawLow = yDomain?.[0] ?? Math.min(0, ...values);
  const rawHigh = yDomain?.[1] ?? Math.max(0.01, ...values);
  const yTicks = niceTicks(rawLow, rawHigh, 4);
  const low = Math.min(rawLow, yTicks[0]);
  const high = Math.max(rawHigh, yTicks[yTicks.length - 1]);
  const xTicks = niceTicks(domain[0], domain[1], 4);
  const names = series.map((line) => line.short ?? line.name);
  const gutter = Math.max(...names.map((name) => textWidth(name))) + 30;
  const rows = 1 + (guides.length ? 1 : 0) + (marker !== undefined ? 1 : 0);
  const top = rows * 23 + 18;
  const left = Math.max(50, tickGutter(yTicks));
  const right = 480 - gutter - 6;
  const bottom = top + height - 70;
  const x = (value) => left + ((value - domain[0]) / (domain[1] - domain[0])) * (right - left);
  const y = (value) => bottom - ((value - low) / (high - low)) * (bottom - top);
  const guideRow = 16 + 23;
  const markerRow = 16 + 23 * (guides.length ? 2 : 1);
  const ends = separate(
    series.map((line, index) => ({
      index,
      pos: y(line.points[line.points.length - 1][1]),
      size: 24,
    })),
    top,
    bottom,
    2,
  );
  const markerText = markerLabel ?? (marker !== undefined ? fmt(marker, 3) : '');
  return (
    <Canvas height={bottom + 58} label={label}>
      <T x={4} y={16}>
        {yTitle} ↑
      </T>
      {guides.map((guide, index) => (
        <T
          key={index}
          x={x(guide.x) + (guide.anchor === 'end' ? -3 : guide.anchor === 'start' ? 3 : 0)}
          y={guideRow}
          anchor={guide.anchor ?? 'middle'}
          colour="#bbb"
        >
          {guide.label}
        </T>
      ))}
      {marker !== undefined && (
        <T
          x={Math.max(
            4 + textWidth(markerText) / 2,
            Math.min(480 - 4 - textWidth(markerText) / 2, x(marker)),
          )}
          y={markerRow}
          anchor="middle"
          colour="#fff"
        >
          {markerText}
        </T>
      )}
      <path d={`M${left} ${top}V${bottom}H${right}`} stroke="#888" fill="none" />
      {low < 0 && high > 0 && (
        <path d={`M${left} ${y(0)}H${right}`} stroke="#666" strokeDasharray="4 4" />
      )}
      {yTicks.map((value) => (
        <g key={`y${value}`}>
          <path d={`M${left - 6} ${y(value)}h6`} stroke="#888" />
          <T x={left - 9} y={y(value)} anchor="end" colour={muted}>
            {tickText(value)}
          </T>
        </g>
      ))}
      {xTicks.map((value) => (
        <g key={`x${value}`}>
          <path d={`M${x(value)} ${bottom}v6`} stroke="#888" />
          <T x={x(value)} y={bottom + 18} anchor="middle" colour={muted}>
            {tickText(value)}
          </T>
        </g>
      ))}
      <T x={(left + right) / 2} y={bottom + 44} anchor="middle">
        {xTitle} →
      </T>
      {guides.map((guide, index) => (
        <path
          key={index}
          d={`M${x(guide.x)} ${top}V${bottom}`}
          stroke="#888"
          strokeDasharray="5 5"
        />
      ))}
      {series.map((line, index) => (
        <path
          key={line.name}
          d={line.points
            .map(
              (point, pointIndex) =>
                `${pointIndex ? 'L' : 'M'}${x(point[0]).toFixed(2)} ${y(point[1]).toFixed(2)}`,
            )
            .join(' ')}
          fill="none"
          stroke={colours[(line.colour ?? index) % colours.length]}
          strokeWidth="2.5"
          strokeDasharray={line.dashed ? '7 5' : undefined}
        />
      ))}
      {marker !== undefined && (
        <path d={`M${x(marker)} ${top}V${bottom}`} stroke="#fff" strokeWidth="2" strokeDasharray="3 4" />
      )}
      {ends.map((end) => {
        const line = series[end.index];
        const colour = colours[(line.colour ?? end.index) % colours.length];
        return (
          <g key={line.name}>
            <path
              d={`M${right + 6} ${end.pos}h16`}
              stroke={colour}
              strokeWidth="2.5"
              strokeDasharray={line.dashed ? '5 3' : undefined}
            />
            <T x={right + 26} y={end.pos} colour={colour}>
              {names[end.index]}
            </T>
          </g>
        );
      })}
    </Canvas>
  );
}
export const curvePoints = (start, end, fn, count = 100) =>
  Array.from({ length: count + 1 }, (_, index) => {
    const x = start + ((end - start) * index) / count;
    return [x, fn(x)];
  });

/* Square cell grid: rows and columns with short cell text; used for matrices. */
export function CellGrid({
  label,
  rowLabels,
  columnLabels,
  cell,
  cellWidth,
  rowColours,
  corner,
}) {
  const left = Math.max(...rowLabels.map((text) => textWidth(text))) + 14;
  const width = cellWidth ?? Math.min(96, Math.floor((476 - left) / columnLabels.length));
  const h = 38;
  const top = 34 + (corner ? 24 : 0);
  return (
    <Canvas
      width={Math.min(480, Math.max(left + width * columnLabels.length + 4, corner ? textWidth(corner) + 12 : 0))}
      height={top + h * rowLabels.length + 6}
      label={label}
    >
      {corner && (
        <T x={4} y={14} colour={muted}>
          {corner}
        </T>
      )}
      {columnLabels.map((text, column) => (
        <T key={column} x={left + width * column + width / 2} y={top - 14} anchor="middle">
          {text}
        </T>
      ))}
      {rowLabels.map((text, row) => (
        <g key={row}>
          <T x={left - 10} y={top + h * row + h / 2} anchor="end" colour={rowColours?.[row] ?? ink}>
            {text}
          </T>
          {columnLabels.map((_, column) => {
            const spec = cell(row, column);
            return (
              <g key={column}>
                <rect
                  x={left + width * column + 1}
                  y={top + h * row + 1}
                  width={width - 2}
                  height={h - 2}
                  fill={spec.fill ?? '#1e1e1e'}
                  stroke={spec.stroke ?? '#444'}
                  strokeWidth={spec.strokeWidth ?? 1}
                />
                {spec.cross && (
                  <path
                    d={`M${left + width * column + 10} ${top + h * row + 8}l${width - 20} ${h - 16}M${left + width * column + width - 10} ${top + h * row + 8}l${-(width - 20)} ${h - 16}`}
                    stroke="#f29f91"
                    strokeWidth="2"
                  />
                )}
                {spec.text !== undefined && (
                  <T
                    x={left + width * column + width / 2}
                    y={top + h * row + h / 2}
                    anchor="middle"
                    colour={spec.colour ?? ink}
                  >
                    {spec.text}
                  </T>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </Canvas>
  );
}

/* One or more same-prompt groups: each response is a token strip, then a reward dot on a
   common reward axis. mode 'mean' draws the group mean and centred arrows; mode 'loo'
   draws each response's own leave-one-out baseline tick and arrow. */
export function RewardRows({ groups, mode = 'mean', label }) {
  const all = groups.flatMap((group) => group.rows.map((row) => row.reward));
  const domain = [
    Math.min(-1, Math.floor(Math.min(...all) - 0.5)),
    Math.max(3, Math.ceil(Math.max(...all) + 0.5)),
  ];
  const rowH = 40;
  const axisLeft = 250;
  const axisRight = 462;
  const x = (value) =>
    axisLeft + ((Math.max(domain[0], Math.min(domain[1], value)) - domain[0]) / (domain[1] - domain[0])) *
      (axisRight - axisLeft);
  const layout = [];
  let cursor = 30;
  groups.forEach((group) => {
    layout.push({ group, top: cursor });
    cursor += 34 + group.rows.length * rowH + 6;
  });
  const axisY = cursor + 4;
  const ticks = niceTicks(domain[0], domain[1], 4);
  return (
    <Canvas height={axisY + 66} label={label}>
      <T x={axisLeft} y={15} colour={muted}>
        reward axis
      </T>
      {layout.map(({ group, top }, groupIndex) => {
        const rewards = group.rows.map((row) => row.reward);
        const center = rewards.reduce((a, b) => a + b, 0) / rewards.length;
        const header = top + 14;
        const first = top + 34;
        return (
          <g key={groupIndex}>
            <T x={4} y={header} weight="600">
              {group.title}
            </T>
            <path
              d={`M${14} ${header + 12}V${first + rowH * (group.rows.length - 1) + rowH / 2}`}
              stroke="#777"
            />
            {mode === 'mean' && (
              <g>
                <path
                  d={`M${x(center)} ${first - 2}V${first + rowH * group.rows.length - 4}`}
                  stroke={colours[2]}
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <T
                  x={Math.max(axisLeft, Math.min(480 - textWidth(`mean ${fmt(center, 2)}`) - 2, x(center) - textWidth(`mean ${fmt(center, 2)}`) / 2))}
                  y={header}
                  colour={colours[2]}
                >
                  mean {fmt(center, 2)}
                </T>
              </g>
            )}
            {group.rows.map((row, index) => {
              const cy = first + rowH * index + rowH / 2;
              const colour = colours[row.identity % colours.length];
              let cx = 22;
              const others = rewards.filter((_, j) => j !== index);
              const baseline =
                mode === 'mean'
                  ? center
                  : others.length
                    ? others.reduce((a, b) => a + b, 0) / others.length
                    : null;
              return (
                <g key={index}>
                  <path d={`M${14} ${cy}h8`} stroke="#777" />
                  {row.tokens.map((token, t) => {
                    const w = textWidth(token, 17) + 10;
                    const box = (
                      <g key={t}>
                        <rect
                          x={cx}
                          y={cy - 14}
                          width={w}
                          height={28}
                          fill="#1e1e1e"
                          stroke={token === 'EOS' ? '#fff' : colour}
                          strokeWidth={token === 'EOS' ? 2 : 1.5}
                        />
                        <T x={cx + w / 2} y={cy} anchor="middle" size={17} colour={colour}>
                          {token}
                        </T>
                      </g>
                    );
                    cx += w + 2;
                    return box;
                  })}
                  <path d={`M${cx + 2} ${cy}H${axisLeft - 8}`} stroke="#444" strokeDasharray="2 4" />
                  {mode === 'loo' && baseline !== null && (
                    <path d={`M${x(baseline)} ${cy - 14}v28`} stroke={colours[2]} strokeWidth="3" />
                  )}
                  {baseline !== null && Math.abs(x(row.reward) - x(baseline)) > 12 && (
                    <Arrow2
                      x1={x(baseline)}
                      y1={cy}
                      x2={x(row.reward) + (row.reward > baseline ? -7 : 7)}
                      y2={cy}
                      colour={colour}
                      width={2.5}
                    />
                  )}
                  <circle cx={x(row.reward)} cy={cy} r="6" fill={colour} stroke="#111" />
                </g>
              );
            })}
          </g>
        );
      })}
      <path d={`M${axisLeft} ${axisY}H${axisRight}`} stroke="#888" />
      {ticks.map((value) => (
        <g key={value}>
          <path d={`M${x(value)} ${axisY}v6`} stroke="#888" />
          <T x={x(value)} y={axisY + 20} anchor="middle" colour={muted}>
            {tickText(value)}
          </T>
        </g>
      ))}
      <T x={(axisLeft + axisRight) / 2} y={axisY + 48} anchor="middle">
        reward →
      </T>
    </Canvas>
  );
}
