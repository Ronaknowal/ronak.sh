import React, { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import './inference-engine-flow.css';

export const colours = { A: '#83d9dc', B: '#c5a3ed', C: '#f29f91', D: '#86c9f1' };
export const tokenColours = Object.values(colours);
export const targetColour = '#86c9f1',
  draftColour = '#efb66b';
export const tokenNames = ['A', 'B', 'C', 'D'];
/** Printed numbers: a missing value prints as an em dash, never as "undefined". */
export const fmt = (n, digits = 5) =>
  n === null || n === undefined || Number.isNaN(n)
    ? '—'
    : Number.isFinite(n)
      ? Math.abs(n) < 10 ** -(digits + 1)
        ? '0'
        : Number(n.toFixed(digits)).toString()
      : n > 0
        ? '∞'
        : '−∞';
export const vector = (values) =>
  values ? `(${values.map((x) => fmt(x)).join(', ')})` : 'unreachable';

/** Inline code that may break only after ".", "_", "/", "-", ":" or ",". */
export function Code({ children }) {
  const text = React.Children.toArray(children)
    .map((part) => (typeof part === 'string' || typeof part === 'number' ? String(part) : ''))
    .join('');
  if (!text) return <code>{children}</code>;
  const pieces = text.split(/(?<=[._/\-:,])/);
  return (
    <code className="engine-code">
      {pieces.map((piece, i) => (
        <React.Fragment key={i}>
          {piece}
          {i < pieces.length - 1 && <wbr />}
        </React.Fragment>
      ))}
    </code>
  );
}

export function Figure({ id, label, children }) {
  return (
    <figure
      className="engine-figure"
      data-engine-figure={id}
      id={`engine-${id}`}
      aria-label={label}
    >
      {children}
    </figure>
  );
}
export function Controls({ children, reset }) {
  return (
    <fieldset className="engine-controls">
      <legend>Change this example</legend>
      {children}
      <button type="button" onClick={reset}>
        Reset
      </button>
    </fieldset>
  );
}
/** A labelled choice. Options are radio buttons whose text wraps, so no option is clipped. */
export function Select({ label, value, onChange, options, disabled = false }) {
  const name = useId();
  return (
    <fieldset className="engine-choice" disabled={disabled}>
      <legend>{label}</legend>
      <div>
        {options.map(([v, t]) => (
          <label key={String(v)}>
            <input
              type="radio"
              name={name}
              value={String(v)}
              checked={String(value) === String(v)}
              onChange={() => onChange(String(v))}
            />
            <span>{t}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
/** A labelled multiple choice of checkboxes whose text wraps. */
export function Checks({ label, values, onChange, options }) {
  return (
    <fieldset className="engine-choice engine-checks">
      <legend>{label}</legend>
      <div>
        {options.map(([v, t]) => (
          <label key={v}>
            <input
              type="checkbox"
              value={v}
              checked={values.includes(v)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? options.map(([x]) => x).filter((x) => x === v || values.includes(x))
                    : values.filter((x) => x !== v),
                )
              }
            />
            <span>{t}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 'any',
  disabled = false,
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="engine-slider">
      <span>
        {label}: <output>{fmt(value)}</output>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
export function Readout({ children, role }) {
  return (
    <p className="engine-readout" aria-live="polite" role={role}>
      {children}
    </p>
  );
}
/** A region for content that must fit the column; it scrolls only as a last resort. */
export function Local({ children, label }) {
  return (
    <div className="engine-local" role="group" aria-label={label}>
      {children}
    </div>
  );
}

const cellText = (cell) => (typeof cell === 'object' ? '·' : String(cell));
const isEmpty = (cell) => cell === '' || cell === null || cell === undefined;
/** Topic table: cells wrap first; if the table still does not fit, each row becomes a
 * labelled card. Tables longer than limit + 2 rows show an excerpt with a show-all button. */
export function Table({ headers, rows, label = 'Aligned values', limit = 12 }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = shown.map((row) => row.map(cellText).join('|')).join('/');
  useLayoutEffect(() => {
    const el = ref.current;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => setMode('table'), [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  const show = (cell) => (isEmpty(cell) ? '—' : cell);
  return (
    <div ref={ref} className="engine-table-wrap" role="group" aria-label={label}>
      {mode === 'table' ? (
        <table className="engine-table">
          <caption>{label}</caption>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{show(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="engine-cards">
          <p className="engine-table-caption">{label}</p>
          <p className="engine-table-key">
            {headers.map((h, j) => (
              <span key={j}>{h}</span>
            ))}
          </p>
          <ul>
            {shown.map((row, i) => (
              <li key={i}>
                {row.map((v, j) => (
                  <span key={j} className="engine-cell">
                    {show(v)}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}
      {long && (
        <p className="engine-excerpt">
          <span>
            {open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}
          </span>{' '}
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? `Show the first ${limit}` : `Show all ${rows.length}`}
          </button>
        </p>
      )}
    </div>
  );
}
export function Bars({ values, label, names = tokenNames, maximum = 1 }) {
  return (
    <div className="engine-bars">
      <p>
        {label} · axis 0–{fmt(maximum)}
      </p>
      {values.map((v, i) => (
        <div className="engine-bar" key={i} style={{ '--entity': tokenColours[i % 4] }}>
          <span>{names[i]}</span>
          <span>{fmt(v)}</span>
          <span className="engine-track">
            <span style={{ width: `${(100 * v) / maximum}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}
export function Tokens({ ids, names = tokenNames, states = [] }) {
  return (
    <div className="engine-tokens">
      {ids.length ? (
        ids.map((id, i) => (
          <span
            key={i}
            style={{ '--entity': tokenColours[id % 4] }}
            data-state={states[i] ?? 'committed'}
          >
            {names[id] ?? id}
            {states[i] && <small>{states[i]}</small>}
          </span>
        ))
      ) : (
        <span>No token in this lane</span>
      )}
    </div>
  );
}

/** Smallest font size, in drawing units, of the text in an SVG element. */
function smallestFont(svg) {
  let smallest = Infinity;
  for (const node of svg.querySelectorAll('text')) {
    const size = parseFloat(node.getAttribute('font-size') ?? node.style.fontSize ?? '');
    if (Number.isFinite(size)) smallest = Math.min(smallest, size);
  }
  return Number.isFinite(smallest) ? smallest : 14;
}
/**
 * A drawing scaled to its column. `narrow` is an alternative layout ({ width, height,
 * children }) used whenever the wide layout's smallest label would render below 12 CSS px.
 * Neither layout is drawn more than one and a half times its own size.
 */
export function Drawing({ width = 760, height = 320, label, children, narrow }) {
  const ref = useRef(null);
  const [available, setAvailable] = useState(0);
  const [wideFont, setWideFont] = useState(13);
  const useNarrow = Boolean(narrow) && available > 0 && (available * wideFont) / width < 12;
  const view = useNarrow ? narrow : { width, height, children };
  useLayoutEffect(() => {
    const el = ref.current;
    const update = () => setAvailable(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (useNarrow || !ref.current) return;
    const svg = ref.current.querySelector('svg');
    if (svg) {
      const size = smallestFont(svg);
      if (size !== wideFont) setWideFont(size);
    }
  });
  return (
    <div className="engine-drawing" ref={ref}>
      <svg
        viewBox={`0 0 ${view.width} ${view.height}`}
        role="img"
        aria-label={label}
        data-layout={useNarrow ? 'narrow' : 'wide'}
        style={{ maxWidth: `${view.width * 1.5}px` }}
      >
        {view.children}
      </svg>
    </div>
  );
}
/** A straight arrow with a filled head drawn as its own triangle. */
export function Wire({ x1, y1, x2, y2, colour = '#bbb', dashed = false, head = 8 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const spread = head * 0.5;
  const bx = x2 - head * Math.cos(angle),
    by = y2 - head * Math.sin(angle);
  const points = [
    [x2, y2],
    [bx - spread * Math.sin(angle), by + spread * Math.cos(angle)],
    [bx + spread * Math.sin(angle), by - spread * Math.cos(angle)],
  ];
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={bx + Math.cos(angle)}
        y2={by + Math.sin(angle)}
        stroke={colour}
        strokeWidth="1.6"
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <path d={`M${points.map((p) => p.join(',')).join('L')}Z`} fill={colour} />
    </g>
  );
}
export function Box({
  x,
  y,
  w = 100,
  h = 36,
  label,
  colour = '#ccc',
  selected = false,
  dashed = false,
  size = 15,
}) {
  const lines = Array.isArray(label) ? label : [label];
  const lineHeight = size * 1.25;
  const first = y + h / 2 - ((lines.length - 1) * lineHeight) / 2 + size * 0.35;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="3"
        fill="#191919"
        stroke={selected ? '#fff' : colour}
        strokeWidth={selected ? 3 : 1.5}
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      {lines.map((line, i) => (
        <text
          key={i}
          x={x + w / 2}
          y={first + i * lineHeight}
          textAnchor="middle"
          fontSize={size}
          style={inkStyle(colour)}
        >
          {line}
        </text>
      ))}
    </g>
  );
}
/** Dark ink sits on a light fill: the dark halo would fill its glyph counters. */
const darkInk = (colour) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(colour ?? '');
  if (!m) return false;
  const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 96;
};
const inkStyle = (colour) =>
  darkInk(colour) ? { fill: colour, stroke: 'none' } : { fill: colour };
/** A text label in drawing units. */
export function Label({ x, y, children, colour = '#ddd', anchor = 'start', size = 15, weight }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      style={inkStyle(colour)}
    >
      {children}
    </text>
  );
}

const listeners = new Set();
let resource = { status: 'idle', data: null, error: null },
  pending = null;
const publish = (value) => {
  resource = value;
  for (const notify of listeners) notify();
};
export async function loadEngineEvidence() {
  if (pending) return pending;
  if (resource.status === 'ready') return resource.data;
  publish({ status: 'loading', data: null, error: null });
  pending = (async () => {
    try {
      const response = await fetch('/learn/examples/inference-engines/evidence/observations.json');
      if (!response.ok) throw Error(`Evidence request returned ${response.status}.`);
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength !== 196156) throw Error('Evidence payload has an unexpected size.');
      const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)))
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('');
      if (hash !== '3f81e20fa2564b2c4dd34d4735100783a77534b4fc5fedd4f775aeff4c766e97')
        throw Error('Evidence identity differs from the saved observations.');
      const data = JSON.parse(new TextDecoder().decode(bytes));
      if (!data.finite || !Array.isArray(data.native?.requests))
        throw Error('Evidence shape is incomplete.');
      publish({ status: 'ready', data, error: null });
      return data;
    } catch (error) {
      publish({ status: 'error', data: null, error: String(error.message ?? error) });
      return null;
    } finally {
      pending = null;
    }
  })();
  return pending;
}
export function Evidence({ children }) {
  const ref = useRef(null);
  const result = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => resource,
    () => resource,
  );
  useLayoutEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (resource.status === 'idle') loadEngineEvidence();
          observer.disconnect();
        }
      },
      { rootMargin: '500px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="engine-evidence">
      {result.status === 'ready' ? (
        children(result.data)
      ) : result.status === 'error' ? (
        <div role="alert">
          <p>{result.error}</p>
          <button type="button" onClick={loadEngineEvidence}>
            Retry evidence
          </button>
        </div>
      ) : (
        <p role="status">
          {result.status === 'idle'
            ? 'The saved observations load when this example approaches the viewport.'
            : 'Loading the saved observations…'}
        </p>
      )}
    </div>
  );
}
