import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import './decoding-strategies-flow.css';
export const colours = ['#86c9f1', '#83d9dc', '#efb66b', '#c5a3ed', '#f29f91'];
const minus = (text) => text.replace(/^-/, '−');
const superscript = (text) =>
  [...text].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? (c === '-' ? '⁻' : c === '+' ? '' : c)).join('');
export const fmt = (n, digits = 5) =>
  n === null || n === undefined
    ? 'not defined'
    : !Number.isFinite(n)
      ? n > 0
        ? '∞'
        : '−∞'
      : n !== 0 && Math.abs(n) < 0.0001
        ? (([mantissa, exponent]) => `${minus(mantissa)} × 10${superscript(exponent)}`)(
            n.toExponential(2).split('e'),
          )
        : minus(Number(n.toFixed(digits)).toString());
export const vector = (values) => `(${values.map((x) => fmt(x)).join(', ')})`;
export function Figure({ id, label, children }) {
  return (
    <figure
      className="decoding-figure"
      data-decoding-figure={id}
      id={`decoding-${id}`}
      aria-label={label}
    >
      {children}
    </figure>
  );
}
export function Controls({ children, reset, legend = 'Change this example' }) {
  return (
    <fieldset className="decoding-controls">
      <legend>{legend}</legend>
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
    <label htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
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
/** A plain region for one drawing, formula or table; nothing inside scrolls sideways. */
export function Local({ children, label }) {
  return (
    <div className="decoding-local" role="group" aria-label={label}>
      {children}
    </div>
  );
}
/** The rendered width of an element in CSS pixels, kept current on resize, and the reader's
 * text scale (root font size ÷ 16). */
export function useWidth(fallback = 640) {
  const ref = useRef(null),
    [width, setWidth] = useState(fallback),
    [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const next = Math.round(el.clientWidth);
      if (next > 0) setWidth((previous) => (previous === next ? previous : next));
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const k = Math.max(1, root / 16);
      setScale((previous) => (previous === k ? previous : k));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width, scale];
}
/**
 * A drawing laid out for the column. `render(width)` returns `{height, body}` in SVG units, and
 * label sizes are given in units. With the default 16 px text one unit is one CSS pixel. When the
 * reader enlarges text by a factor k, the composition is laid out for a column k times narrower
 * (never below 350 units, or the column itself when narrower) and drawn k times larger, so its labels grow with the text like em sizes
 * and never fall below their 16 px size.
 */
export function Canvas({ label, render, max = 760, className = '' }) {
  const [ref, measured, reader] = useWidth();
  const width = Math.max(280, Math.min(max, Math.max(Math.min(350, measured), measured / reader)));
  const zoom = Math.max(1, Math.min(reader, measured / width));
  const { height, body } = render(width);
  return (
    <div ref={ref} className={`decoding-local decoding-canvas ${className}`}>
      <svg
        width={Math.round(width * zoom)}
        height={Math.ceil(height * zoom)}
        viewBox={`0 0 ${width} ${Math.ceil(height)}`}
        role="img"
        aria-label={label}
      >
        {body}
      </svg>
    </div>
  );
}
/**
 * A fixed composition scaled to the column. When the wide composition would render its smallest
 * label below 12 px, the narrow composition (designed about 340 units wide) is used instead.
 */
export function Drawing({ label, wide, narrow, minFont = 14 }) {
  const [ref, measured, reader] = useWidth();
  // Labels keep at least their 16 px size times the reader's text scale (em-like), when the wide
  // composition allows it; otherwise the narrow composition is drawn up to 1.6 × that scale.
  const useWide = !narrow || (measured * minFont) / wide.width >= Math.max(12.2, minFont * Math.min(reader, 1.5));
  const d = useWide ? wide : narrow;
  return (
    <div ref={ref} className="decoding-local decoding-drawing">
      <svg
        viewBox={`0 0 ${d.width} ${d.height}`}
        role="img"
        aria-label={label}
        style={useWide ? undefined : { maxWidth: `${Math.round(d.width * 1.6 * reader)}px` }}
      >
        {d.body}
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
      className="decoding-label"
    >
      {children}
    </text>
  );
}
/** A straight arrow with a filled head ending at (x2, y2). */
export function Arrow({ x1, y1, x2, y2, colour = '#aaa', width = 1.6, head = 7, dash }) {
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
        strokeWidth={width}
        strokeDasharray={dash}
      />
      <path
        d={`M${x2} ${y2}L${bx - s * Math.sin(a)} ${by + s * Math.cos(a)}L${bx + s * Math.sin(a)} ${by - s * Math.cos(a)}Z`}
        fill={colour}
      />
    </g>
  );
}
/** A table that wraps its cells and becomes one labelled card per row when it would not fit. */
export function Table({ headers, rows, label = 'Aligned values' }) {
  // normal -> small (smaller type, tighter cells) -> cards, whichever first fits the column.
  const ref = useRef(null),
    [mode, setMode] = useState('normal');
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
    // Width changes start again from the full table; late font loading or content changes re-check.
    const observer = new ResizeObserver(() => {
      if (wrap.clientWidth !== last) {
        last = wrap.clientWidth;
        setMode('normal');
      } else check();
    });
    observer.observe(wrap);
    const table = wrap.querySelector('table');
    if (table) observer.observe(table);
    if (document.fonts?.ready) document.fonts.ready.then(check);
    return () => observer.disconnect();
  }, []);
  const cards = mode === 'cards';
  return (
    <div className="decoding-table-wrap" ref={ref} role="group" aria-label={label}>
      <div className={cards ? 'decoding-measure' : undefined} aria-hidden={cards || undefined}>
        <table className={`decoding-table${mode === 'normal' ? '' : ' decoding-table--small'}`}>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cards && (
        <div className="decoding-cards">
          {rows.map((r, i) => (
            <p className="decoding-card" key={i}>
              {r.map((v, j) => (
                <React.Fragment key={j}>
                  {j > 0 && ' · '}
                  <span className="decoding-card-key">{headers[j]}</span> {v}
                </React.Fragment>
              ))}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
export function Bars({
  p,
  names = ['door', 'window', 'garden', 'river', 'EOS'],
  label = 'Probability',
  selected = -1,
  maximum = 1,
}) {
  if (!p) return <p role="status">Empty support: no probability distribution exists.</p>;
  return (
    <div className="decoding-bars" aria-label={label}>
      <p>
        {label} · common axis 0–{fmt(maximum)}
      </p>
      {p.map((value, i) => (
        <div
          className="decoding-bar-row"
          key={i}
          data-selected={selected === i}
          style={{ '--entity': colours[i % 5] }}
        >
          <span style={{ color: colours[i % 5] }}>{names[i] ?? `ID ${i}`}</span>
          <span className="decoding-bar-track">
            <span className="decoding-bar-fill" style={{ width: `${(100 * value) / maximum}%` }} />
          </span>
          <span>{fmt(value)}</span>
        </div>
      ))}
    </div>
  );
}
/**
 * Several aligned distributions over the same identities, drawn as one picture. Each identity
 * gets one thin bar per series; `series` items are `{tag, values}` and the tag sits left of its
 * bar. Values beside the bars; excluded entries are drawn as a dashed stub.
 */
export function SeriesBars({ names, series, label, maximum = 1, colourOf, digits = 4 }) {
  const colour = colourOf || ((i) => colours[i % 5]);
  return (
    <Canvas
      label={label}
      render={(width) => {
        const longest = Math.max(...names.map((n) => String(n).length)),
          sideName = Math.min(170, longest * 8.4 + 14),
          tagCol = Math.max(...series.map((s) => s.tag.length)) * 8 + 12,
          narrow = width - sideName - tagCol - 74 < 120,
          nameCol = narrow ? 0 : sideName,
          x0 = nameCol + tagCol,
          barMax = width - x0 - 74,
          bar = 13,
          gap = 5;
        let y = 4;
        const body = names.map((name, i) => {
          const top = y,
            barsTop = narrow ? top + 21 : top;
          const block = series.length * (bar + gap) - gap;
          y = barsTop + block + (narrow ? 14 : 16);
          return (
            <g key={i}>
              <T x={0} y={narrow ? top + 15 : barsTop + block / 2 + 5} fill={colour(i)} size={14}>
                {name}
              </T>
              {series.map((s, j) => {
                const v = s.values[i],
                  by = barsTop + j * (bar + gap),
                  len = v > 0 ? Math.max(1.5, (v / maximum) * barMax) : 0;
                return (
                  <g key={j}>
                    <T x={x0 - 6} y={by + 11} anchor="end" size={13} fill="#c8c8c8">
                      {s.tag}
                    </T>
                    {v > 0 ? (
                      <rect
                        x={x0}
                        y={by}
                        width={len}
                        height={bar}
                        fill={colour(i)}
                        fillOpacity={s.opacity ?? 0.75}
                      />
                    ) : (
                      <rect
                        x={x0}
                        y={by + 1}
                        width={10}
                        height={bar - 2}
                        fill="none"
                        stroke="#888"
                        strokeDasharray="3 2"
                      />
                    )}
                    <T x={x0 + (v > 0 ? len : 10) + 6} y={by + 11} size={13}>
                      {v === null || v === undefined ? 'excluded' : fmt(v, digits)}
                    </T>
                  </g>
                );
              })}
            </g>
          );
        });
        return { height: y, body };
      }}
    />
  );
}
export function Strip({ values, selected = -1, identities, arrows = true }) {
  return (
    <div className="decoding-token-row">
      {values.map((value, i) => (
        <React.Fragment key={i}>
          {arrows && i > 0 && <span aria-hidden="true">→</span>}
          <span
            className="decoding-token"
            data-selected={i === selected}
            style={{ '--entity': colours[(identities?.[i] ?? i) % 5] }}
          >
            {value}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
export function Readout({ children }) {
  return (
    <p className="decoding-readout" aria-live="polite">
      {children}
    </p>
  );
}
/** A line plot drawn at the column width with labelled axes and sparse ticks. */
export function AxisPlot({
  points,
  xmax,
  ymax,
  xlabel,
  ylabel,
  marker,
  colour = colours[0],
  ymin = 0,
}) {
  return (
    <Canvas
      label={`${ylabel} versus ${xlabel}`}
      max={640}
      render={(width) => {
        const left = 52,
          right = width - 18,
          top = 34,
          bottom = Math.round(Math.min(250, width * 0.5) + top);
        const x = (n) => left + ((right - left) * n) / xmax,
          y = (n) => bottom - ((bottom - top) * (n - ymin)) / (ymax - ymin);
        return {
          height: bottom + 52,
          body: (
            <>
              <path d={`M${left} ${top - 6}V${bottom}H${right}`} fill="none" stroke="#aaa" />
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <g key={t}>
                  <T x={x(t * xmax)} y={bottom + 20} anchor="middle" size={13}>
                    {fmt(t * xmax, 2)}
                  </T>
                  <T x={left - 8} y={y(ymin + t * (ymax - ymin)) + 5} anchor="end" size={13}>
                    {fmt(ymin + t * (ymax - ymin), 2)}
                  </T>
                </g>
              ))}
              <T x={(left + right) / 2} y={bottom + 44} anchor="middle" size={14}>
                {xlabel}
              </T>
              <T x={4} y={16} size={14}>
                {ylabel}
              </T>
              <polyline
                points={points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
                fill="none"
                stroke={colour}
                strokeWidth="3"
              />
              {marker && (
                <circle
                  cx={x(marker[0])}
                  cy={y(marker[1])}
                  r="6"
                  fill={colour}
                  stroke="white"
                  strokeWidth="2"
                />
              )}
            </>
          ),
        };
      }}
    />
  );
}
export {
  OutputFeedback,
  ProbabilityMass,
  CategoricalDraw,
  PrefixBranch,
  GreedyTree,
  TemperatureColumns,
  EntropyCurve,
} from './DecodingFoundations.jsx';
export {
  RankedCut,
  NucleusBoundary,
  PeakedFlat,
  RelativeCut,
  OperatorComposition,
  SurprisalGeometry,
  SignedPenalty,
  NgramLookup,
  StopBoundary,
} from './DecodingFilters.jsx';
export {
  BeamExpansion,
  FinishedAlive,
  LengthScore,
  StoppingBound,
  NativeModel,
  UtilityDecision,
  LocalGlobal,
  DecoderWork,
} from './DecodingSearch.jsx';
export {
  CorpusCounts,
  ScratchTrace,
  NativePipeline,
  BeamAncestry,
  OutputComparison,
  MeasuredTradeoffs,
} from './DecodingEvidence.jsx';
