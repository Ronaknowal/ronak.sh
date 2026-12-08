import React, { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import './speculative-decoding-flow.css';

export const tokenColours = ['#83d9dc', '#c5a3ed', '#f29f91'];
export const targetColour = '#86c9f1',
  draftColour = '#efb66b';
export const tokenNames = ['A', 'B', 'C'];
const superscript = (text) =>
  [...text].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? (c === '-' ? '⁻' : c === '+' ? '' : c)).join('');
export const fmt = (n, digits = 5) =>
  n === null || n === undefined
    ? '—'
    : Number.isFinite(n)
      ? n !== 0 && Math.abs(n) < 0.00001
        ? (([mantissa, exponent]) => `${mantissa} × 10${superscript(exponent)}`)(
            n.toExponential(2).split('e'),
          )
        : Number(n.toFixed(digits)).toString()
      : '—';
export const vector = (values) =>
  values ? `(${values.map((x) => fmt(x)).join(', ')})` : 'unreachable';
/** Line-break opportunities after underscores and equals signs in an identifier. */
export function Code({ children }) {
  const parts = String(children).split(/(?<=[_=])(?=.)/);
  return (
    <code>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {i > 0 && <wbr />}
          {part}
        </React.Fragment>
      ))}
    </code>
  );
}
export function Figure({ id, label, children }) {
  return (
    <figure
      className="speculative-figure"
      data-speculative-figure={id}
      id={`speculative-${id}`}
      aria-label={label}
    >
      {children}
    </figure>
  );
}
export function Controls({ children, reset }) {
  return (
    <fieldset className="speculative-controls">
      <legend>Change this example</legend>
      {children}
      <button type="button" onClick={reset}>
        Reset
      </button>
    </fieldset>
  );
}
export function Select({ label, value, onChange, options, disabled = false }) {
  const id = useId();
  return (
    <label htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  disabled = false,
}) {
  const id = useId();
  return (
    <label htmlFor={id}>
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
    <p className="speculative-readout" aria-live="polite" role={role}>
      {children}
    </p>
  );
}
/** A plain region for one formula or drawing; nothing inside scrolls sideways. */
export function Local({ children, label }) {
  return (
    <div className="speculative-local" role="group" aria-label={label}>
      {children}
    </div>
  );
}
/**
 * A table that wraps its cells, then uses smaller type, then becomes one labelled card per row,
 * whichever first fits the column. Tables longer than `limit` rows show an excerpt first.
 */
export function Table({ headers, rows, label = 'Aligned values', caption = false, limit = 12 }) {
  const ref = useRef(null),
    [mode, setMode] = useState('normal'),
    [all, setAll] = useState(false);
  const shown = all || rows.length <= limit ? rows : rows.slice(0, 8);
  const check = () => {
    const wrap = ref.current,
      table = wrap?.querySelector('table');
    if (!table) return;
    const over = table.scrollWidth > wrap.clientWidth + 1;
    setMode((m) => (over && m === 'normal' ? 'small' : over && m === 'small' ? 'cards' : m));
  };
  useLayoutEffect(check);
  useLayoutEffect(() => setMode('normal'), [rows.length, headers.length]);
  useLayoutEffect(() => {
    const wrap = ref.current;
    if (!wrap) return undefined;
    let last = wrap.clientWidth;
    const observer = new ResizeObserver(() => {
      if (wrap.clientWidth !== last) {
        last = wrap.clientWidth;
        setMode('normal');
      } else check();
    });
    observer.observe(wrap);
    if (document.fonts?.ready) document.fonts.ready.then(check);
    return () => observer.disconnect();
  }, []);
  const cards = mode === 'cards';
  return (
    <div className="speculative-table-wrap" ref={ref} role="group" aria-label={label}>
      {caption && <p className="speculative-caption">{label}</p>}
      <div className={cards ? 'speculative-measure' : undefined} aria-hidden={cards || undefined}>
        <table
          className={`speculative-table${mode === 'normal' ? '' : ' speculative-table--small'}`}
        >
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cards && (
        <div className="speculative-cards">
          {shown.map((row, i) => (
            <p className="speculative-card" key={i}>
              {row.map((v, j) => (
                <React.Fragment key={j}>
                  {j > 0 && ' · '}
                  <span className="speculative-card-key">{headers[j]}</span> {v}
                </React.Fragment>
              ))}
            </p>
          ))}
        </div>
      )}
      {rows.length > limit && (
        <button type="button" className="speculative-more" onClick={() => setAll(!all)}>
          {all ? `Show the first 8 of ${rows.length} rows` : `Show all ${rows.length} rows`}
        </button>
      )}
    </div>
  );
}
export function Tokens({ ids, names = tokenNames, states = [] }) {
  return (
    <div className="speculative-tokens">
      {ids.length ? (
        ids.map((id, i) => (
          <span
            key={i}
            style={{ '--entity': tokenColours[id % 3] }}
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
/**
 * One drawing composed about 360 units wide and scaled to the column. Labels are at least 14
 * units, so they stay at 12 CSS px or larger in a 310 px column; the drawing never scrolls.
 */
export function Drawing({ width = 360, height = 320, label, children }) {
  return (
    <div className="speculative-local speculative-drawing">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        style={{ maxWidth: `${Math.round(width * 1.6)}px` }}
      >
        {children}
      </svg>
    </div>
  );
}
/** A text label with a dark halo. */
export function T({ x, y, children, size = 14, anchor = 'start', fill, weight }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      style={{ fill, fontWeight: weight }}
      className="speculative-label"
    >
      {children}
    </text>
  );
}
/** A straight arrow whose filled head ends at (x2, y2). */
export function Wire({ x1, y1, x2, y2, colour = '#bbb', dashed = false, head = 7 }) {
  const a = Math.atan2(y2 - y1, x2 - x1),
    s = head * 0.55;
  const bx = x2 - head * Math.cos(a),
    by = y2 - head * Math.sin(a);
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2 - (head - 1) * Math.cos(a)}
        y2={y2 - (head - 1) * Math.sin(a)}
        stroke={colour}
        strokeWidth="1.6"
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <path
        d={`M${x2} ${y2}L${bx - s * Math.sin(a)} ${by + s * Math.cos(a)}L${bx + s * Math.sin(a)} ${by - s * Math.cos(a)}Z`}
        fill={colour}
      />
    </g>
  );
}
/** A labelled box; an array label is drawn as centred lines. */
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
  const first = y + h / 2 + size * 0.35 - ((lines.length - 1) * size * 1.2) / 2;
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
      <text x={x + w / 2} y={first} textAnchor="middle" fontSize={size} style={{ fill: colour }}>
        {lines.map((line, i) => (
          <tspan key={i} x={x + w / 2} dy={i ? size * 1.2 : 0}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}
/** Horizontal bars for several aligned series over the same identities. */
export function SeriesBars({ series, names = tokenNames, label, maximum = 1, width = 360 }) {
  const rowH = 22,
    groupGap = 16,
    left = 70,
    barMax = width - left - 64;
  const groupH = series.length * rowH;
  const height = names.length * (groupH + groupGap) + 34;
  return (
    <Drawing width={width} height={height} label={label}>
      {names.map((name, i) => {
        const top = 8 + i * (groupH + groupGap);
        return (
          <g key={i}>
            <T x={4} y={top + groupH / 2 + 5} size={16} fill={tokenColours[i % 3]}>
              {name}
            </T>
            {series.map((s, j) => {
              const v = s.values[i],
                by = top + j * rowH;
              return (
                <g key={j}>
                  <T x={left - 6} y={by + 15} anchor="end" size={14} fill="#c8c8c8">
                    {s.tag}
                  </T>
                  <rect
                    x={left}
                    y={by + 3}
                    width={Math.max(0, (barMax * v) / maximum)}
                    height={rowH - 7}
                    fill={tokenColours[i % 3]}
                    fillOpacity={s.opacity ?? 0.7}
                  />
                  <T x={left + (barMax * v) / maximum + 6} y={by + 15} size={14}>
                    {fmt(v)}
                  </T>
                </g>
              );
            })}
          </g>
        );
      })}
      <line x1={left} y1={height - 28} x2={left + barMax} y2={height - 28} stroke="#777" />
      {[0, 0.5, 1].map((t) => (
        <T key={t} x={left + barMax * t} y={height - 8} anchor="middle" size={14}>
          {fmt(t * maximum)}
        </T>
      ))}
    </Drawing>
  );
}

const listeners = new Set();
let resource = { status: 'idle', data: null, error: null },
  pending = null;
const publish = (value) => {
  resource = value;
  for (const notify of listeners) notify();
};
export async function loadSpeculativeEvidence() {
  if (pending) return pending;
  if (resource.status === 'ready') return resource.data;
  publish({ status: 'loading', data: null, error: null });
  pending = (async () => {
    try {
      const response = await fetch('/learn-assets/speculative-decoding/observations.json');
      if (!response.ok) throw Error(`Evidence request returned ${response.status}.`);
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength !== 784381) throw Error('Evidence payload has an unexpected size.');
      const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)))
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('');
      if (hash !== '9676698f5468153d9b8f78fd8f26f6f2e87ba671d0eb71a997d512e8c5640761')
        throw Error('Evidence identity differs from the saved observations.');
      const data = JSON.parse(new TextDecoder().decode(bytes));
      if (!data.stages || !Array.isArray(data.summary))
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
          if (resource.status === 'idle') loadSpeculativeEvidence();
          observer.disconnect();
        }
      },
      { rootMargin: '500px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="speculative-evidence">
      {result.status === 'ready' ? (
        children(result.data)
      ) : result.status === 'error' ? (
        <div role="alert">
          <p>{result.error}</p>
          <button type="button" onClick={loadSpeculativeEvidence}>
            Retry evidence
          </button>
        </div>
      ) : (
        <p role="status">
          {result.status === 'idle'
            ? 'Saved observations load when this example approaches the viewport.'
            : 'Loading saved observations…'}
        </p>
      )}
    </div>
  );
}
