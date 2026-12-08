import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import './dapo-flow.css';

/* Shared primitives for the DAPO lesson.
 * Drawings are laid out in CSS pixels at their measured column width, so labels keep a
 * readable size (13 px or more) instead of shrinking with a fixed viewBox. Tables wrap
 * their cells first and become one labelled card per row when they still do not fit.
 * Response identity colours (A, B, C, D) are the same in every drawing. */

export const colours = ['#86c9f1', '#efb66b', '#c5a3ed', '#83d9dc'];
export const ink = {
  text: '#e4e0d8',
  muted: '#aaa59b',
  axis: '#8a857c',
  guide: '#77736b',
  box: '#77736b',
  fill: '#1c1b19',
  prompt: '#3a3936',
  flat: '#f29f91',
};
const minus = (text) => text.replace(/-/g, '−');
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0"; missing values print "—". */
export const fmt = (value, digits = 5) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  if (value !== 0 && Math.abs(value) < 0.0001) return minus(value.toExponential(2));
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : minus(text);
};
export const vector = (values, digits = 5) =>
  `(${values.map((value) => fmt(value, digits)).join(', ')})`;
export function Figure({ id, label, children }) {
  return (
    <figure className="dapo-figure" data-dapo-figure={id} id={`dapo-${id}`} aria-label={label}>
      {children}
    </figure>
  );
}
export function Identity({ index = 0, children }) {
  return <strong style={{ color: colours[index % colours.length] }}>{children}</strong>;
}
/** Controls sit directly under the drawing they change. The group name is for screen readers. */
export function Controls({ children, reset, label = 'Controls for the drawing above' }) {
  return (
    <fieldset className="dapo-controls">
      <legend className="dapo-sr">{label}</legend>
      {children}
      {reset && (
        <button type="button" className="dapo-reset" onClick={reset}>
          Reset
        </button>
      )}
    </fieldset>
  );
}
/** A choice between a few values: wrapping radio buttons, so no option text is cut off. */
export function Select({ label, value, onChange, options, disabled = false }) {
  const name = useId();
  return (
    <fieldset className="dapo-choice" disabled={disabled}>
      <legend>{label}</legend>
      <div>
        {options.map(([key, text]) => (
          <label key={key}>
            <input
              type="radio"
              name={name}
              value={String(key)}
              checked={String(key) === String(value)}
              onChange={() => onChange(String(key))}
            />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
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
  const [draft, setDraft] = useState(String(value));
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    setDraft(String(value));
    setInvalid(false);
  }, [value]);
  return (
    <label className="dapo-field" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type="number"
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={draft}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onChange={(event) => {
          setDraft(event.target.value);
          const next = Number(event.target.value);
          const valid =
            event.target.value !== '' && Number.isFinite(next) && event.target.checkValidity();
          setInvalid(!valid);
          if (valid) onChange(next);
        }}
        onBlur={() => {
          setDraft(String(value));
          setInvalid(false);
        }}
      />
      {invalid && (
        <small id={`${id}-error`}>
          Enter a value from {fmt(min)} to {fmt(max)} in steps of {String(step)}. The drawing keeps
          the last valid value.
        </small>
      )}
    </label>
  );
}
/** A labelled region of the reading flow. Its contents fit the column; nothing scrolls sideways. */
export function Local({ label, children }) {
  return (
    <div className="dapo-local" role="group" aria-label={label}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------ tables */

const signature = (rows) =>
  rows
    .map((row) => row.map((cell) => (typeof cell === 'object' ? '·' : String(cell))).join('|'))
    .join('/');
const isEmpty = (cell) => cell === '' || cell === null || cell === undefined;
const show = (cell) => (isEmpty(cell) ? '—' : cell);

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card.
 * Tables longer than `limit + 2` rows show the first `limit` rows and a show-all button. */
export function Table({ label, headers, rows, limit = 12, caption = true }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown) + '#' + headers.join('|');
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    setMode('table');
  }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return (
    <div ref={ref} className="dapo-table-wrap" role="group" aria-label={label}>
      {long && (
        <p className="dapo-excerpt">
          <span>
            {open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}
          </span>{' '}
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? `Show the first ${limit}` : `Show all ${rows.length}`}
          </button>
        </p>
      )}
      {mode === 'table' ? (
        <table className="dapo-table">
          {caption && <caption>{label}</caption>}
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th key={index} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) =>
                  column === 0 ? (
                    <th scope="row" key={column}>
                      {show(cell)}
                    </th>
                  ) : (
                    <td key={column}>{show(cell)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="dapo-cards">
          {caption && <p className="dapo-table-caption">{label}</p>}
          <ul>
            {shown.map((row, index) => (
              <li key={index}>
                <dl>
                  {row.map((cell, column) => (
                    <div key={column}>
                      <dt>{headers[column]}</dt>
                      <dd>{show(cell)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
export function Strip({ values, selected = [], coloursByIndex, label }) {
  return (
    <div className="dapo-strip" role="group" aria-label={label}>
      {values.map((value, index) => (
        <span
          key={index}
          className={selected.includes(index) ? 'dapo-selected' : ''}
          style={{ '--entity': colours[coloursByIndex?.[index] ?? index % colours.length] }}
        >
          <small>{index}</small>
          {value}
        </span>
      ))}
    </div>
  );
}
export function Bars({ rows, label, signed = false, maximum, axisBelow = false }) {
  const largest = maximum ?? Math.max(...rows.map((row) => Math.abs(row.value)));
  const bound = largest > 1e-9 ? largest : 1;
  const axis = signed ? `common axis −${fmt(bound)} to +${fmt(bound)}` : `common axis 0 to ${fmt(bound)}`;
  return (
    <div className="dapo-bars" role="group" aria-label={label}>
      <p>
        {label}
        {!axisBelow && ` · ${axis}`}
      </p>
      {rows.map((row, index) => (
        <div key={index}>
          <span>{row.label}</span>
          <div className={signed ? 'dapo-bar-axis dapo-signed' : 'dapo-bar-axis'}>
            <i
              style={{
                background: colours[row.colour ?? index % colours.length],
                width: `${(Math.abs(row.value) / bound) * (signed ? 50 : 100)}%`,
                marginLeft: signed
                  ? `${row.value >= 0 ? 50 : 50 - (Math.abs(row.value) / bound) * 50}%`
                  : 0,
              }}
            />
          </div>
          <output>{fmt(row.value)}</output>
        </div>
      ))}
      {axisBelow && <p className="dapo-bars-axis">{axis}</p>}
    </div>
  );
}
export function Branches({ children }) {
  return <div className="dapo-branches">{children}</div>;
}
export function Branch({ index = 0, children }) {
  return (
    <div className="dapo-branch" style={{ '--entity': colours[index] }}>
      {children}
    </div>
  );
}
/** A one-line statement of the next operation (text, not a drawing). */
export function Arrow({ children = '↓' }) {
  return <p className="dapo-arrow">{children}</p>;
}

/* ------------------------------------------------------------ drawings */

export function useGeometry(maxWidth = Infinity) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, Math.min(maxWidth, ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize((previous) =>
        previous.width === width && previous.rem === rem ? previous : { width, rem },
      );
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    update();
    return () => observer.disconnect();
  }, [maxWidth]);
  return { ref, ...size };
}
/** Label size in CSS pixels: never below 13 px, at most three quarters of the reader's text size. */
export const labelSize = (width, rem, divisor = 24) =>
  Math.max(13, Math.min(0.75 * rem, width / divisor));
/** Advance of a label (generous, so boxes never clip their text). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns geometry including `height`. */
export function Canvas({ label, layout, children, maxWidth = Infinity, divisor = 24 }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const h = Math.max(1, Math.ceil(geometry.height));
  return (
    <div ref={ref} className="dapo-canvas">
      <svg
        width={width}
        height={h}
        viewBox={`0 0 ${width} ${h}`}
        role="img"
        aria-label={label}
        style={{ fontSize: `${fs}px` }}
      >
        {children({ ...geometry, width, height: h, fs })}
      </svg>
    </div>
  );
}
/** A drawing label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, size }) {
  return (
    <text
      className="dapo-label"
      x={x}
      y={y}
      textAnchor={anchor}
      style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}
    >
      {children}
    </text>
  );
}
/** A straight arrow from (x1, y1) to (x2, y2) with a filled head. */
export function Pointer({ x1, y1, x2, y2, colour = ink.muted, dash, width = 1.6, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const back = (dx, dy) => [x2 - head * Math.cos(angle) + dx, y2 - head * Math.sin(angle) + dy];
  const spread = head * 0.55;
  const [ax, ay] = back(-spread * Math.sin(angle), spread * Math.cos(angle));
  const [bx, by] = back(spread * Math.sin(angle), -spread * Math.cos(angle));
  const lx = x2 - (head - 1) * Math.cos(angle);
  const ly = y2 - (head - 1) * Math.sin(angle);
  return (
    <g>
      <line x1={x1} y1={y1} x2={lx} y2={ly} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
      <path d={`M${x2},${y2} L${ax},${ay} L${bx},${by} Z`} fill={colour} />
    </g>
  );
}
/** A rectangle with centred (or left-aligned) text lines. A line may be [text, colour]. */
export function Box({
  x,
  y,
  w,
  h,
  lines = [],
  fs,
  stroke = ink.box,
  fill = ink.fill,
  colour = ink.text,
  dash,
  strokeWidth = 1.5,
  align = 'middle',
}) {
  const lineH = 1.3 * fs;
  const first = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.35 * fs;
  const tx = align === 'start' ? x + 0.55 * fs : x + w / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
      />
      {lines.map((line, index) => (
        <Label
          key={index}
          x={tx}
          y={first + index * lineH}
          anchor={align}
          fill={Array.isArray(line) ? line[1] : colour}
        >
          {Array.isArray(line) ? line[0] : line}
        </Label>
      ))}
    </g>
  );
}
/** Width and height a Box needs for its lines. */
export const boxSize = (lines, fs, padX = 0.55, padY = 0.4) => ({
  w: Math.max(...lines.map((line) => textWidth(Array.isArray(line) ? line[0] : line, fs))) +
    2 * padX * fs,
  h: lines.length * 1.3 * fs + 2 * padY * fs,
});
/** Hatching for masked or padded cells. */
export function Hatch({ id, colour = '#4a4741' }) {
  return (
    <defs>
      <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="7" height="7" fill="#1c1b19" />
        <line x1="0" y1="0" x2="0" y2="7" stroke={colour} strokeWidth="2.2" />
      </pattern>
    </defs>
  );
}

/** Ticks at round values covering [low, high]. */
export function niceTicks(low, high, count = 4) {
  const span = high - low || 1;
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => span / s <= count) ?? power * 10;
  const ticks = [];
  for (let v = Math.ceil(low / step - 1e-9) * step; v <= high + 1e-9; v += step)
    ticks.push(Number(v.toFixed(10)));
  return ticks;
}

/** A plot of one or more curves at its measured width. `marker` draws a white dotted line;
 * `knees` draws hollow circles at the named points (described in the key below the drawing). */
export function Curves({ series, domain, label, marker, vertical = [], yDomain, yTicks, knees = [] }) {
  const values = series.flatMap((line) => line.points.map((point) => point[1]));
  const low = yDomain?.[0] ?? Math.min(0, ...values);
  const high = yDomain?.[1] ?? Math.max(0.01, ...values);
  const [xLabel, yLabel] = label.split('→').map((value) => value.trim());
  const yt = (yTicks ?? niceTicks(low, high, 4)).filter((v) => v >= low - 1e-9 && v <= high + 1e-9);
  const xt = [...new Set([domain[0], ...vertical, domain[1]])].sort((a, b) => a - b);
  const layout = (width, fs) => {
    const left = Math.max(...yt.map((v) => textWidth(fmt(v, 3), fs))) + 0.9 * fs;
    const right = Math.max(0.9 * fs, textWidth(fmt(domain[1], 3), fs) / 2 + 4);
    const top = 2.2 * fs;
    const plotH = Math.min(Math.max(width * 0.5, 11 * fs), 20 * fs);
    const x = (v) => left + ((v - domain[0]) / (domain[1] - domain[0])) * (width - left - right);
    const y = (v) => top + plotH - ((v - low) / (high - low)) * plotH;
    // x tick labels: second row when two would touch
    let lastRight = -Infinity;
    const rows = xt.map((v) => {
      const w = textWidth(fmt(v, 3), fs);
      const l = x(v) - w / 2;
      const row = l < lastRight + 0.5 * fs ? 1 : 0;
      if (row === 0) lastRight = l + w;
      return row;
    });
    const twoRows = rows.some((r) => r === 1);
    const height = top + plotH + (twoRows ? 3.2 : 1.9) * fs + 1.8 * fs;
    return { x, y, top, plotH, left, right, rows, twoRows, height };
  };
  return (
    <>
      <p className="dapo-key">
        {series.map((line, index) => (
          <span key={line.name} style={{ color: colours[(line.colour ?? index) % colours.length] }}>
            {line.dashed ? '┄┄' : '━━'} {line.name}
          </span>
        ))}
        {marker !== undefined && <span>┆ white dotted line: selected {fmt(marker)}</span>}
        {knees.length > 0 && <span>○ knees where a branch turns flat</span>}
      </p>
      <Canvas label={label} layout={layout}>
        {({ x, y, top, plotH, left, width, rows, twoRows, fs }) => (
          <g>
            <Label x={left - 0.9 * fs + 2} y={1.15 * fs} fill={ink.text}>
              {yLabel ?? label}
            </Label>
            <path className="dapo-axis" d={`M${left} ${top}V${top + plotH}H${width - 2}`} />
            {low < 0 && high > 0 && <path className="dapo-guide" d={`M${left} ${y(0)}H${width - 2}`} />}
            {yt.map((v) => (
              <g key={v}>
                <path d={`M${left - 5} ${y(v)}H${left}`} stroke={ink.axis} />
                <Label x={left - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end">
                  {fmt(v, 3)}
                </Label>
              </g>
            ))}
            {xt.map((v, index) => (
              <g key={v}>
                <path d={`M${x(v)} ${top + plotH}V${top + plotH + 5}`} stroke={ink.axis} />
                <Label x={x(v)} y={top + plotH + (1.85 + rows[index] * 1.35) * fs} anchor="middle">
                  {fmt(v, 3)}
                </Label>
              </g>
            ))}
            <Label
              x={left + (width - left) / 2}
              y={top + plotH + (twoRows ? 4.6 : 3.25) * fs}
              anchor="middle"
            >
              {xLabel}
            </Label>
            {vertical.map((v, index) => (
              <path key={index} className="dapo-guide" d={`M${x(v)} ${top}V${top + plotH}`} />
            ))}
            {series.map((line, index) => (
              <path
                key={line.name}
                d={line.points
                  .map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(2)} ${y(p[1]).toFixed(2)}`)
                  .join(' ')}
                fill="none"
                stroke={colours[(line.colour ?? index) % colours.length]}
                strokeWidth="2.5"
                strokeDasharray={line.dashed ? '7 5' : undefined}
              />
            ))}
            {knees.map(([kx, ky], index) => (
              <circle
                key={index}
                cx={x(kx)}
                cy={y(ky)}
                r="6"
                fill="#141311"
                stroke="#fff"
                strokeWidth="2"
              />
            ))}
            {marker !== undefined && (
              <path
                d={`M${x(marker)} ${top}V${top + plotH}`}
                stroke="#fff"
                strokeWidth="2"
                strokeDasharray="3 4"
              />
            )}
          </g>
        )}
      </Canvas>
    </>
  );
}
export const curvePoints = (start, end, fn, count = 100, breakpoints = []) =>
  [
    ...new Set([
      ...Array.from({ length: count + 1 }, (_, index) => start + ((end - start) * index) / count),
      ...breakpoints,
    ]),
  ]
    .filter((x) => x >= start && x <= end)
    .sort((a, b) => a - b)
    .map((x) => [x, fn(x)]);

/** Display mathematics that fits its column: the formula shrinks (never below .42 of its size)
 * instead of scrolling sideways. Long formulas are also broken into aligned lines in the text. */
export function FitMath({ children }) {
  const outer = useRef(null);
  const [scale, setScale] = useState(1);
  const [width, setWidth] = useState(0);
  const tries = useRef({ width: -1, n: 0 });
  useLayoutEffect(() => {
    if (!outer.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(outer.current ? outer.current.clientWidth : 0));
    observer.observe(outer.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const element = outer.current;
    if (!element) return;
    const math = element.querySelector('.katex-display > .katex') ?? element.firstElementChild;
    if (!math) return;
    const natural = math.scrollWidth / scale;
    const have = element.clientWidth - 2;
    const target = natural > have ? Math.max(0.42, Math.floor((have / natural) * 100) / 100) : 1;
    if (tries.current.width !== width) tries.current = { width, n: 0 };
    if (Math.abs(target - scale) > 0.005 && tries.current.n < 4) {
      tries.current.n += 1;
      setScale(target);
    }
  });
  return (
    <div ref={outer} className="dapo-math" data-width={width} style={{ fontSize: `${scale}em` }}>
      {children}
    </div>
  );
}
