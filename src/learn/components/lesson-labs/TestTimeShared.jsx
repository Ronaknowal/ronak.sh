import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './test-time-compute.css';
export { candidateColors as colors } from '../../data/test-time-compute-models.js';

/* Drawing and table primitives for the test-time compute lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured column width. Labels use
 * a size between 13 px and 0.8 of the reader's text size, so they never shrink
 * below 12 px and nothing needs sideways scrolling. Layout functions receive the
 * width and the label size and place text using a conservative width estimate. */

export const fmt = (n, d = 4) => {
  if (n == null || Number.isNaN(n)) return '—';
  if (Math.abs(n) < 10 ** -(d + 1)) return '0';
  return Number.isInteger(n) ? String(n) : n.toFixed(d).replace(/0+$/, '').replace(/\.$/, '');
};
/** Estimated advance of a label (deliberately generous). */
export const tw = (text, fs) => String(text).length * 0.6 * fs;
/** First option whose estimated width fits, else the last option. */
export const fit = (options, width, fs) => options.find((o) => tw(o, fs) <= width) ?? options.at(-1);

export function useMeasure() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 600, rem: 16 });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const w = Math.max(240, Math.floor(ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize((p) => (p.w === w && p.rem === rem ? p : { w, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    update();
    return () => observer.disconnect();
  }, []);
  return { ref, ...size };
}
export const labelSize = (w, rem) => Math.max(13, Math.min(0.8 * rem, w / 28));

export function Figure({ id, caption, children }) {
  return (
    <figure className="ttc-figure" data-ttc-figure={id}>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
export function Controls({ children, reset }) {
  return (
    <div className="ttc-controls">
      {children}
      <button type="button" onClick={reset}>
        Reset
      </button>
    </div>
  );
}
export function Range({ label, value, onChange, min, max, step = 1 }) {
  const id = useId();
  return (
    <label htmlFor={id}>
      <span>
        <span>{label}</span>: <output>{fmt(value)}</output>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
export function Select({ label, value, options, onChange }) {
  const id = useId();
  return (
    <label htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
/** A drawing at its measured width. `layout(w, fs)` returns geometry including `height`. */
export function Drawing({ label, layout, children }) {
  const { ref, w, rem } = useMeasure();
  const fs = labelSize(w, rem);
  const g = layout(w, fs);
  const h = Math.max(1, Math.ceil(g.height));
  return (
    <div className="ttc-canvas" ref={ref}>
      <svg
        className="ttc-drawing"
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={label}
        style={{ fontSize: `${fs}px` }}
      >
        {children({ ...g, w, h, fs })}
      </svg>
    </div>
  );
}
/** A label with a dark halo so crossing strokes never obscure it. */
export function T({ x, y, anchor = 'start', fill, weight, children }) {
  return (
    <text
      className="ttc-label"
      x={x}
      y={y}
      textAnchor={anchor}
      style={{ fill: fill || undefined, fontWeight: weight }}
    >
      {children}
    </text>
  );
}
/** Straight arrow with a filled head ending at (x2, y2). */
export function Arrow({ x1, y1, x2, y2, color = '#aeb5c4', dash, width = 1.6, head = 8 }) {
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
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      <path
        d={`M${x2} ${y2}L${bx - s * Math.sin(a)} ${by + s * Math.cos(a)}L${bx + s * Math.sin(a)} ${by - s * Math.cos(a)}Z`}
        fill={color}
      />
    </g>
  );
}
/** Cross drawn as two strokes, centred on (x, y). */
export function Cross({ x, y, size = 6, color = '#f498ba' }) {
  return (
    <path
      d={`M${x - size} ${y - size}L${x + size} ${y + size}M${x - size} ${y + size}L${x + size} ${y - size}`}
      stroke={color}
      strokeWidth="2.6"
    />
  );
}
/** Table that wraps its cells and turns each row into a labelled card when it would not fit. */
export function Table({ caption, headers, rows }) {
  const ref = useRef(null),
    [mode, setMode] = useState({ w: 0, cards: false });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const w = node.clientWidth;
      setMode((m) => (m.w === w ? m : { w, cards: false }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || mode.cards) return;
    const table = node.querySelector('table');
    if (table && table.scrollWidth > node.clientWidth + 1) setMode((m) => ({ ...m, cards: true }));
  });
  return (
    <div className="ttc-table-wrap" ref={ref}>
      {mode.cards ? (
        <div className="ttc-cards" role="table" aria-label={caption || 'Values'}>
          {caption && <p className="ttc-table-caption">{caption}</p>}
          {rows.map((row, i) => (
            <dl key={i} className="ttc-card" role="row">
              {row.map((v, j) => (
                <div key={j} role="cell">
                  <dt>{headers[j]}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      ) : (
        <table className="ttc-table">
          {caption && <caption>{caption}</caption>}
          <thead>
            <tr>
              {headers.map((v, i) => (
                <th scope="col" key={i}>
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">
                      {v}
                    </th>
                  ) : (
                    <td key={j}>{v}</td>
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
export function Status({ children }) {
  return (
    <p className="ttc-status" aria-live="polite" aria-atomic="true">
      {children}
    </p>
  );
}
/** Line/point plot laid out at the measured width. */
export function Plot({ series, xMax, yMax, xLabel, yLabel, selectedX, region, xTicks, yTicks }) {
  const yt = yTicks || [0, 0.25, 0.5, 0.75, 1].map((t) => t * yMax),
    xt = xTicks || [0, 0.25, 0.5, 0.75, 1].map((t) => t * xMax);
  return (
    <>
      <p>{yLabel}</p>
      <Drawing
        label={`${yLabel} against ${xLabel}`}
        layout={(w, fs) => {
          const left = Math.max(...yt.map((t) => tw(fmt(t, 2), fs))) + 0.9 * fs,
            right = w - 1.2 * fs,
            top = 0.9 * fs,
            ph = Math.max(9 * fs, Math.min(0.42 * w, 16 * fs)),
            bottom = top + ph;
          return {
            left,
            right,
            top,
            bottom,
            height: bottom + 3.8 * fs,
            x: (n) => left + ((right - left) * n) / xMax,
            y: (n) => bottom - (ph * n) / yMax,
          };
        }}
      >
        {({ left, right, top, bottom, x, y, fs }) => (
          <>
            {region != null && region >= 0 && (
              <rect
                x={left}
                y={top}
                width={x(Math.min(region, xMax)) - left}
                height={bottom - top}
                fill="#ffffff0d"
              />
            )}
            {yt.map((t) => (
              <g key={t}>
                <path d={`M${left} ${y(t)}H${right}`} stroke="#3a3e47" />
                <T x={left - 0.45 * fs} y={y(t) + 0.35 * fs} anchor="end">
                  {fmt(t, 2)}
                </T>
              </g>
            ))}
            {xt.map((t) => (
              <T key={t} x={x(t)} y={bottom + 1.65 * fs} anchor="middle">
                {fmt(t, 2)}
              </T>
            ))}
            <path d={`M${left} ${top - 4}V${bottom}H${right + 4}`} fill="none" stroke="#acb1bc" />
            {series.map((s) => (
              <g key={s.name}>
                {s.line && (
                  <path
                    d={s.points.map(([a, b], i) => `${i ? 'L' : 'M'}${x(a)} ${y(b)}`).join(' ')}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2"
                    strokeDasharray={s.dashed ? '6 5' : undefined}
                  />
                )}
                {s.points.map(([a, b], i) => {
                  const on = s.selected?.includes(i) || a === selectedX;
                  return (
                    <circle
                      key={i}
                      cx={x(a)}
                      cy={y(b)}
                      r={on ? 0.42 * fs : 0.3 * fs}
                      fill={s.dashed ? '#070707' : s.color}
                      stroke={on ? '#fff' : s.color}
                      strokeWidth="2"
                    />
                  );
                })}
              </g>
            ))}
            <T x={(left + right) / 2} y={bottom + 3.25 * fs} anchor="middle">
              {xLabel}
            </T>
          </>
        )}
      </Drawing>
      <div className="ttc-key">
        {series.map((s) => (
          <span key={s.name} style={{ color: s.color }}>
            {s.dashed ? '○' : '●'} {s.name}
          </span>
        ))}
      </div>
    </>
  );
}
/** A compact table drawn as SVG text so a live readout stays close to its controls.
 *  Columns size to their longest entry; when they do not fit, each row uses two lines
 *  (first two columns, then the rest joined with " · "). `fill(i, j)` shades a cell,
 *  `color(i, j)` colours its text and `outline(i, j)` draws a white box around it. */
export function SvgTable({ label, headers, rows, fill, color, outline }) {
  const text = rows.map((r) => r.map((v) => String(v)));
  return (
    <Drawing
      label={label}
      layout={(w, fs) => {
        const gap = 1.1 * fs,
          widths = headers.map((h, j) => Math.max(tw(h, fs), ...text.map((r) => tw(r[j], fs))) + 0.4 * fs),
          total = widths.reduce((a, b) => a + b, 0) + gap * (headers.length - 1),
          wide = total <= w,
          xs = widths.map((_, j) => widths.slice(0, j).reduce((a, b) => a + b, 0) + gap * j),
          rowH = wide ? 1.9 * fs : 3.3 * fs,
          headH = wide ? 1.9 * fs : 3.3 * fs;
        return { wide, xs, widths, rowH, headH, height: headH + rows.length * rowH + 0.3 * fs };
      }}
    >
      {({ fs, w, wide, xs, widths, rowH, headH }) => {
        const second = (cells) => cells.slice(2).join(' · ');
        return (
          <>
            {wide ? (
              headers.map((h, j) => (
                <T key={j} x={xs[j] + 0.2 * fs} y={1.25 * fs} fill="#aeb4c0" weight={600}>
                  {h}
                </T>
              ))
            ) : (
              <>
                <T x={0.2 * fs} y={1.25 * fs} fill="#aeb4c0" weight={600}>
                  {headers.slice(0, 2).join(' · ')}
                </T>
                <T x={0.2 * fs} y={2.65 * fs} fill="#aeb4c0" weight={600}>
                  {second(headers)}
                </T>
              </>
            )}
            <path d={`M0 ${headH - 0.15 * fs}H${w}`} stroke="#3b3f47" />
            {text.map((r, i) => {
              const y0 = headH + i * rowH;
              return (
                <g key={i}>
                  {wide ? (
                    r.map((v, j) => (
                      <g key={j}>
                        {fill?.(i, j) && (
                          <rect x={xs[j]} y={y0 + 0.2 * fs} width={widths[j]} height={rowH - 0.4 * fs} fill={fill(i, j)} />
                        )}
                        {outline?.(i, j) && (
                          <rect
                            x={xs[j] + 1}
                            y={y0 + 0.2 * fs}
                            width={widths[j] - 2}
                            height={rowH - 0.4 * fs}
                            fill="none"
                            stroke="#f7f7fb"
                            strokeWidth="2"
                          />
                        )}
                        <T x={xs[j] + 0.2 * fs} y={y0 + 1.3 * fs} fill={color?.(i, j)}>
                          {v}
                        </T>
                      </g>
                    ))
                  ) : (
                    <>
                      {r.some((_, j) => outline?.(i, j)) && (
                        <rect
                          x={1}
                          y={y0 + 0.2 * fs}
                          width={w - 2}
                          height={rowH - 0.4 * fs}
                          fill="none"
                          stroke="#f7f7fb"
                          strokeWidth="2"
                        />
                      )}
                      <T x={0.4 * fs} y={y0 + 1.3 * fs} fill={color?.(i, 0)}>
                        {r.slice(0, 2).join(' · ')}
                      </T>
                      <T x={0.4 * fs} y={y0 + 2.7 * fs} fill={color?.(i, 2)}>
                        {second(r)}
                      </T>
                    </>
                  )}
                  <path d={`M0 ${y0 + rowH - 0.05 * fs}H${w}`} stroke="#25282e" />
                </g>
              );
            })}
          </>
        );
      }}
    </Drawing>
  );
}
/** File or field names that may break only after a dot, slash or underscore. */
export function Path({ children }) {
  const parts = String(children).split(/(?<=[./_])/);
  return (
    <code className="ttc-path">
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && <wbr />}
        </Fragment>
      ))}
    </code>
  );
}
let state = { loading: true },
  pending;
const listeners = new Set();
const publish = (next) => {
  state = next;
  listeners.forEach((fn) => fn(next));
};
function fetchData() {
  if (pending) return;
  publish({ loading: true });
  pending = fetch('/learn-assets/test-time-compute/observations.json')
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((data) => publish({ data }))
    .catch((e) => publish({ error: e.message }));
}
export function useEvidence() {
  const [value, setValue] = useState(state);
  useEffect(() => {
    listeners.add(setValue);
    setValue(state);
    fetchData();
    return () => listeners.delete(setValue);
  }, []);
  return {
    ...value,
    retry: () => {
      pending = null;
      fetchData();
    },
  };
}
export function EvidenceState({ state: s }) {
  return s.loading ? (
    <p role="status">Loading saved outputs…</p>
  ) : s.error ? (
    <p role="alert">
      Saved outputs unavailable: {s.error}{' '}
      <button type="button" onClick={s.retry}>
        Retry
      </button>
    </p>
  ) : null;
}
