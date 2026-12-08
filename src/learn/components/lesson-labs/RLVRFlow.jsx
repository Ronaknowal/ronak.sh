import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { responseColors, roles } from '../../data/rlvr-models.js';
import './rlvr-flow.css';

export const palette = responseColors;

const superscript = { '-': '⁻', '+': '', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** Scientific notation with a typographic minus and a real superscript exponent. */
export const sci = (value, digits = 4) => {
  if (!Number.isFinite(value)) return f(value);
  if (value === 0) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return `${mantissa.replace(/^-/, '−')}×10${[...exponent].map((c) => superscript[c] ?? c).join('')}`;
};
/** Rounded number for readouts: typographic minus, "—" when a quantity is undefined. */
export const f = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞';
  const rounded = Number(value.toFixed(digits));
  if (rounded === 0) return '0';
  const text = rounded.toString();
  if (/e/.test(text)) return sci(rounded, 3);
  return text.replace(/^-/, '−');
};
/** Show control bytes as visible Unicode control pictures (newline and tab kept). */
export const visible = (text) =>
  String(text ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) === 127 ? 0x2421 : 0x2400 + c.charCodeAt(0)),
  );
/** Typographic minus for numbers written into template strings. */
export const signed = (value) => String(value).replace(/^-/, '−');

/** Split a 64-character hash into eight groups so it wraps between groups, never inside one. */
export const Hash = ({ value }) =>
  value ? (
    <code className="rlvr-hash" title={value}>
      {value.match(/.{1,8}/g).join(' ')}
    </code>
  ) : (
    '—'
  );

export function useBoxWidth() {
  const ref = useRef(null),
    [width, setWidth] = useState(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export function Figure({ id, label, children, note }) {
  return (
    <figure className="rlvr-figure" data-rlvr-figure={id} aria-label={label}>
      {children}
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
export function Controls({ children, label }) {
  return (
    <div className="rlvr-controls" role="group" aria-label={label}>
      {children}
    </div>
  );
}
/** A choice: wrapping radio buttons for short option sets, a menu for long lists. */
export function Select({ label, value, onChange, options, menu = false }) {
  const id = useId();
  const items = options.map((option) => (Array.isArray(option) ? option : [option, option]));
  if (!menu && items.length <= 6)
    return (
      <fieldset className="rlvr-choice">
        <legend>{label}</legend>
        <div className="rlvr-choice-options">
          {items.map(([optionValue, text]) => {
            const on = String(optionValue) === String(value);
            return (
              <label key={optionValue} className={on ? 'is-on' : undefined}>
                <input
                  type="radio"
                  name={id}
                  value={optionValue}
                  checked={on}
                  onChange={() => onChange(String(optionValue))}
                />
                <span>{text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  return (
    <label htmlFor={id} className="rlvr-field">
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {items.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.05,
  disabled = false,
  format = (v) => f(v),
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="rlvr-field">
      <span>
        {label}: <output>{format(value)}</output>
      </span>
      <input
        type="range"
        id={id}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
export function Check({ label, value, onChange }) {
  return (
    <label className="rlvr-check">
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
export function Reset({ onClick }) {
  return (
    <button type="button" onClick={onClick}>
      Reset
    </button>
  );
}
/** Horizontal scrolling is kept only for displayed equations. */
export function RLVRScroll({
  children,
  className = '',
  label = 'Mathematical expression; scroll horizontally if needed',
}) {
  const ref = useRef(null),
    [overflow, setOverflow] = useState(false);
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
    <div className={`rlvr-scroll-wrap ${className}`}>
      <div
        ref={ref}
        className="rlvr-scroll"
        tabIndex={overflow ? 0 : undefined}
        role={overflow ? 'region' : undefined}
        aria-label={overflow ? label : undefined}
      >
        {children}
      </div>
    </div>
  );
}
const isNumber = (value) =>
  typeof value === 'number' ||
  (typeof value === 'string' &&
    (/^[+−-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+−-]?\d+)?$/i.test(value) || /×10/.test(value)));
const cell = (value) =>
  typeof value === 'string' && /^[a-f0-9]{64}$/.test(value) ? (
    <Hash value={value} />
  ) : isNumber(value) ? (
    <span className="rlvr-number">{typeof value === 'number' ? f(value) : value}</span>
  ) : (
    value
  );
/**
 * A table that stays a table while it fits its column and otherwise becomes one compact card
 * per row (first cell as the card's heading). Long tables are paged: a row count and
 * previous/next buttons sit above the rows, so every page stays next to its buttons.
 */
export function RLVRTable({ headers, rows, caption, limit, selected }) {
  const [ref, box] = useBoxWidth();
  const tableRef = useRef(null);
  const [needed, setNeeded] = useState(0),
    [page, setPage] = useState(0);
  const cards = box !== null && needed > 0 && box < needed;
  useLayoutEffect(() => {
    if (cards || box === null || !tableRef.current) return;
    const width = tableRef.current.offsetWidth;
    if (width > box + 1) setNeeded(width);
  });
  const size = limit ? (cards ? Math.max(2, Math.floor(limit / 4)) : limit) : rows.length;
  const pages = Math.max(1, Math.ceil(rows.length / size)),
    current = Math.min(page, pages - 1);
  const start = current * size,
    visible = rows.slice(start, start + size);
  return (
    <div ref={ref} className="rlvr-table-wrap">
      {pages > 1 && (
        <p className="rlvr-table-more">
          Rows {start + 1}–{start + visible.length} of {rows.length}
          <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)}>
            Previous
          </button>
          <button
            type="button"
            disabled={current === pages - 1}
            onClick={() => setPage(current + 1)}
          >
            Next
          </button>
        </p>
      )}
      {cards ? (
        <div className="rlvr-cards" role="table" aria-label={caption || headers.join(', ')}>
          {caption && <p className="rlvr-cards-caption">{caption}</p>}
          {visible.map((row, i) => (
            <div
              className={`rlvr-card${selected === start + i ? ' rlvr-row-selected' : ''}`}
              role="row"
              key={start + i}
            >
              {row.map((value, j) => (
                <span className={`rlvr-card-field${j === 0 ? ' rlvr-card-head' : ''}`} role="cell" key={j}>
                  <span className="rlvr-card-label">{headers[j]} </span>
                  {cell(value)}
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <table className="rlvr-table" ref={tableRef}>
          {caption && <caption>{caption}</caption>}
          <thead>
            <tr>
              {headers.map((value, i) => (
                <th key={i} scope="col">
                  {value}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => (
              <tr key={start + i} className={selected === start + i ? 'rlvr-row-selected' : undefined}>
                {row.map((value, j) => (
                  <td key={j}>{cell(value)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
/**
 * A drawing scaled to its column. Compositions are drawn at most 360 units wide so labels stay
 * at 12 CSS px or larger in a narrow column; the drawing grows with the reader's text size.
 */
export function Svg({ children, width = 360, height = 300, label, className = '' }) {
  return (
    <div className={`rlvr-drawing ${className}`}>
      <svg
        className="rlvr-svg"
        style={{ maxWidth: `${(width * 1.25) / 16}rem` }}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
      >
        {children}
      </svg>
    </div>
  );
}
export function Text({
  x,
  y,
  children,
  anchor = 'start',
  color = '#e0e2e9',
  size,
  weight,
  mono = false,
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      className={mono ? 'rlvr-mono' : undefined}
      style={{ fill: color, fontSize: size, fontWeight: weight }}
    >
      {children}
    </text>
  );
}
export function Line({ x1, y1, x2, y2, color = roles.frozen, dashed = false, width = 1.5 }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? '5 4' : undefined}
    />
  );
}
/** Straight arrow with a filled head that ends exactly at (x2, y2). */
export function Arrow({ x1, y1, x2, y2, color = roles.frozen, dashed = false, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const back = (spread) => [
    x2 - head * Math.cos(angle) - spread * Math.sin(angle),
    y2 - head * Math.sin(angle) + spread * Math.cos(angle),
  ];
  const [ax, ay] = back(head * 0.5),
    [bx, by] = back(-head * 0.5);
  return (
    <g>
      <Line
        x1={x1}
        y1={y1}
        x2={x2 - (head - 1) * Math.cos(angle)}
        y2={y2 - (head - 1) * Math.sin(angle)}
        color={color}
        dashed={dashed}
      />
      <path d={`M${x2},${y2}L${ax},${ay}L${bx},${by}Z`} fill={color} />
    </g>
  );
}
export function Bars({
  labels,
  values,
  colors = palette,
  signed: twoSided = false,
  maximum,
  unit = '',
  caption,
}) {
  const extent = maximum || Math.max(...values.filter(Number.isFinite).map(Math.abs), 1e-12);
  return (
    <div className="rlvr-bars" role="group" aria-label={caption}>
      {labels.map((label, i) => (
        <div className="rlvr-bar-row" key={i}>
          <span style={{ color: colors[i % colors.length] }}>{label}</span>
          <div
            className={`rlvr-bar-track${twoSided ? ' rlvr-bar-track--signed' : ''}`}
            data-value={values[i]}
          >
            {Number.isFinite(values[i]) && (
              <span
                className="rlvr-bar"
                style={{
                  background: colors[i % colors.length],
                  width: `${(Math.min(Math.abs(values[i]), extent) / extent) * (twoSided ? 50 : 100)}%`,
                  left: twoSided
                    ? values[i] < 0
                      ? `${50 - (Math.min(Math.abs(values[i]), extent) / extent) * 50}%`
                      : '50%'
                    : 0,
                }}
              />
            )}
          </div>
          <output>
            {f(values[i])}
            {unit && ` ${unit}`}
          </output>
        </div>
      ))}
      <p className="rlvr-note">
        {twoSided ? 'Centre = 0; ' : 'Left = 0; '}full track {twoSided ? 'on either side ' : ''}={' '}
        {f(extent)}
        {unit && ` ${unit}`}.
      </p>
    </div>
  );
}
export const reserved = { 256: 'PAD', 257: 'EOS', 258: 'BOS', 259: 'SEP' };
export function Tokens({ ids, mask, selected, onSelect, offset = 0 }) {
  return (
    <div className="rlvr-tokens">
      {ids.map((id, index) => {
        const include = mask ? mask[index] : true;
        const content = (
          <>
            <small>{offset + index}</small>
            <b>{reserved[id] || id}</b>
            <small>{include ? 'included' : id === 256 ? 'padding' : 'context'}</small>
          </>
        );
        return onSelect ? (
          <button
            type="button"
            key={index}
            className={`rlvr-token${index === selected ? ' rlvr-selected' : ''}`}
            style={{ '--entity': include ? roles.score : id === 256 ? roles.frozen : roles.input }}
            onClick={() => onSelect(index)}
            aria-pressed={index === selected}
            aria-label={`Position ${offset + index}, ID ${reserved[id] || id}, ${include ? 'included target' : 'excluded target'}`}
          >
            {content}
          </button>
        ) : (
          <span
            key={index}
            className={`rlvr-token${index === selected ? ' rlvr-selected' : ''}`}
            style={{ '--entity': include ? roles.score : roles.input }}
          >
            {content}
          </span>
        );
      })}
    </div>
  );
}
const printable = (id) =>
  reserved[id] ||
  (id === 32 ? '␠' : id === 10 ? '↵' : id >= 33 && id < 127 ? String.fromCharCode(id) : `#${id}`);
/**
 * Drawn token strip: one cell per target position with its address, byte (or reserved name),
 * ID and, when supplied, the saved log probability. Included targets are filled.
 */
export function TokenStrip({ ids, offset = 0, logps, mask, label, perRow = 5 }) {
  const cellW = 64,
    gap = 4,
    rowH = logps ? 64 : 48;
  const rows = Math.ceil(ids.length / perRow);
  return (
    <Svg
      width={360}
      height={rows * (rowH + gap) + 6}
      label={label || `Token strip with ${ids.length} target positions`}
    >
      {ids.map((id, i) => {
        const r = Math.floor(i / perRow),
          c = i % perRow,
          x = 10 + c * (cellW + gap) + (360 - 20 - perRow * (cellW + gap) + gap) / 2,
          y = 4 + r * (rowH + gap);
        const include = mask ? mask[i] : true;
        const color = include ? roles.score : id === 256 ? roles.frozen : roles.input;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={cellW}
              height={rowH}
              rx="3"
              fill={include ? `${roles.score}26` : 'none'}
              stroke={color}
              strokeDasharray={include ? undefined : '4 3'}
              strokeWidth={id === 257 ? 2.4 : 1.2}
            />
            <Text x={x + cellW / 2} y={y + 15} anchor="middle" color="#b5b9c6">
              {offset + i}
            </Text>
            <Text x={x + cellW / 2} y={y + 32} anchor="middle" color={color} weight={600}>
              {printable(id)}
            </Text>
            {logps && (
              <Text x={x + cellW / 2} y={y + 52} anchor="middle">
                {f(logps[i], 4)}
              </Text>
            )}
          </g>
        );
      })}
    </Svg>
  );
}
/** Line plot drawn at 360 units: axes, tick labels, series and an optional live marker. */
export function Plot({
  series,
  domainX = [0, 1],
  domainY = [0, 1],
  xLabel,
  yLabel,
  point,
  label,
  ticksX,
}) {
  const left = 46,
    right = 344,
    top = 30,
    bottom = 196;
  const sx = (x) => left + ((x - domainX[0]) / (domainX[1] - domainX[0])) * (right - left);
  const sy = (y) => bottom - ((y - domainY[0]) / (domainY[1] - domainY[0])) * (bottom - top);
  const xs = ticksX || [0, 0.5, 1].map((t) => domainX[0] + t * (domainX[1] - domainX[0]));
  return (
    <Svg label={label || `${yLabel} against ${xLabel}`} height={244}>
      <Line x1={left} y1={top} x2={left} y2={bottom} />
      <Line x1={left} y1={bottom} x2={right} y2={bottom} />
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <Line
            x1={left}
            y1={sy(domainY[0] + t * (domainY[1] - domainY[0]))}
            x2={right}
            y2={sy(domainY[0] + t * (domainY[1] - domainY[0]))}
            color="#3a3d48"
            width={0.8}
          />
          <Text x={left - 6} y={sy(domainY[0] + t * (domainY[1] - domainY[0])) + 4} anchor="end">
            {f(domainY[0] + t * (domainY[1] - domainY[0]), 3)}
          </Text>
        </g>
      ))}
      {xs.map((x, i) => (
        <Text
          key={x}
          x={sx(x)}
          y={bottom + 18}
          anchor={i === 0 ? 'start' : i === xs.length - 1 ? 'end' : 'middle'}
        >
          {f(x, 3)}
        </Text>
      ))}
      <Text x={8} y={16}>
        {yLabel}
      </Text>
      <Text x={(left + right) / 2} y={bottom + 40} anchor="middle">
        {xLabel}
      </Text>
      {series.map((item, i) => (
        <g key={i}>
          <polyline
            points={item.points
              .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
              .map(([x, y]) => `${sx(x)},${sy(Math.min(domainY[1], y))}`)
              .join(' ')}
            fill="none"
            stroke={item.color || palette[i]}
            strokeWidth="2.2"
            strokeDasharray={item.dashed ? '6 4' : undefined}
          />
          {point && (
            <circle
              cx={sx(point.x)}
              cy={sy(
                item.points.reduce((best, p) =>
                  Math.abs(p[0] - point.x) < Math.abs(best[0] - point.x) ? p : best,
                )[1],
              )}
              r="5"
              fill={item.color || palette[i]}
              stroke="#fff"
            />
          )}
        </g>
      ))}
    </Svg>
  );
}
const dataPromises = new Map();
export function DataView({ file, children }) {
  const ref = useRef(null),
    [near, setNear] = useState(false),
    [value, setValue] = useState(null),
    [error, setError] = useState(null),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    let active = true;
    setError(null);
    if (!dataPromises.has(file)) {
      const promise = fetch(`/learn-assets/rlvr/${file}`)
        .then((response) => {
          if (!response.ok) throw new Error(`Data request failed (${response.status})`);
          return response.json();
        })
        .catch((problem) => {
          dataPromises.delete(file);
          throw problem;
        });
      dataPromises.set(file, promise);
    }
    dataPromises
      .get(file)
      .then((data) => {
        if (active) setValue({ file, data });
      })
      .catch((problem) => {
        if (active) setError(problem.message);
      });
    return () => {
      active = false;
    };
  }, [file, near, attempt]);
  return (
    <div ref={ref} className="rlvr-data-view">
      {error ? (
        <div role="alert">
          <p>{error}. The saved run data could not be loaded.</p>
          <button
            type="button"
            onClick={() => {
              dataPromises.delete(file);
              setAttempt((count) => count + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : value ? (
        <>
          {value.file !== file && (
            <p className="rlvr-loading" role="status">
              Loading saved run data…
            </p>
          )}
          {children(value.data)}
        </>
      ) : (
        <p role="status">Loading saved run data…</p>
      )}
    </div>
  );
}
