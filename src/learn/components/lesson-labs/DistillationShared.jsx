import { Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { colors } from '../../data/distillation-models.js';
import './distillation-flow.css';

/* Colour roles in every drawing and lab of this lesson:
 *   teacher (frozen)            blue
 *   student (trainable)         amber
 *   divergence / loss / target  violet
 *   neutral structure, events   grey or off-white, always with a printed label
 * Events (A, B, C, D) are identified by their printed names, never by the two role hues. */

export const fmt = (value, digits = 5) => {
  if (value == null || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return String(value).replace('-', '−');
  if (Math.abs(value) < 0.5 * 10 ** -digits) return '0';
  return value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '').replace(/^-0$/, '0').replace('-', '−');
};
export const count = value => value.toLocaleString('en-US');
export const vec = values => `[${values.map(value => typeof value === 'number' ? fmt(value) : value).join(', ')}]`;

export function Figure({ id, caption, label, children }) {
  return <figure className="distill-figure" data-distill-figure={id} aria-label={label || caption}>{children}<figcaption>{caption}</figcaption></figure>;
}
export function Controls({ children, reset }) {
  return <div className="distill-controls">{children}{reset && <button type="button" onClick={reset}>Reset</button>}</div>;
}
export function Range({ label, value, min, max, step = .1, onChange, format = fmt }) {
  const id = useId();
  return <label htmlFor={id}><span><span>{label}</span>: <output>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} /></label>;
}
export function Check({ label, checked, onChange }) {
  return <label className="distill-check"><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} /><span>{label}</span></label>;
}
export function Select({ label, value, options, onChange }) {
  const id = useId();
  return <label htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={event => onChange(event.target.value)}>
    {options.map(([key, title]) => <option value={key} key={key}>{title}</option>)}
  </select></label>;
}
/** Mutually exclusive choices as wrapping radio buttons (labels never clip). */
export function Choice({ label, value, options, onChange }) {
  const name = useId();
  return <fieldset className="distill-choice"><legend>{label}</legend>
    {options.map(([key, title]) => <label key={key}><input type="radio" name={name} value={key} checked={value === key}
      onChange={() => onChange(key)} /><span>{title}</span></label>)}
  </fieldset>;
}

/** Width of an element in CSS pixels, kept current. */
export function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => setWidth(element.clientWidth);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** An SVG drawing that fits its column. Its natural size is one user unit per CSS pixel at a 16 px
 * reader font and it grows with the reader's font, never wider than the column. `size` is [w, h];
 * when the column is too narrow for labels of at least 12.8 px, the optional `narrow` size and the
 * `children(narrow)` layout are used instead. */
export function Drawing({ label, size, narrow, children }) {
  const [ref, width] = useWidth();
  const useNarrow = Boolean(narrow) && width > 0 && width < size[0] * 0.8;
  const [w, h] = useNarrow ? narrow : size;
  return <div ref={ref} className="distill-drawing">
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ maxWidth: `${w / 16}em` }}>
      {typeof children === 'function' ? children(useNarrow) : children}
    </svg>
  </div>;
}
/** A straight arrow with a filled head ending at (x2, y2). */
export function ArrowLine({ x1, y1, x2, y2, color = colors.fixed, dash, width = 2, head = 8 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const spread = head * 0.55;
  const bx = x2 - head * Math.cos(angle), by = y2 - head * Math.sin(angle);
  return <g>
    <line x1={x1} y1={y1} x2={x2 - (head - 1) * Math.cos(angle)} y2={y2 - (head - 1) * Math.sin(angle)} stroke={color} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M${x2} ${y2}L${bx - spread * Math.sin(angle)} ${by + spread * Math.cos(angle)}L${bx + spread * Math.sin(angle)} ${by - spread * Math.cos(angle)}Z`} fill={color} />
  </g>;
}
/** A box with centred text lines. */
export function Box({ x, y, w, h, lines, stroke = colors.fixed, width = 1.5, dash, fill = '#1c1f25', color }) {
  const list = Array.isArray(lines) ? lines : [lines];
  const first = y + h / 2 - (list.length - 1) * 10 + 5.5;
  return <g>
    <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={width} strokeDasharray={dash} />
    {list.map((line, index) => <text key={index} x={x + w / 2} y={first + index * 20} textAnchor="middle" style={color ? { fill: color } : undefined}>{line}</text>)}
  </g>;
}

const textOf = node => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return typeof node === 'number' ? fmt(node) : node;
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return Children.toArray(node.props.children).map(textOf).join('');
  return '';
};
const longestWord = value => Math.max(1, ...textOf(value).split(/\s+/).map(word => word.length));

/** A table that wraps its cells; when even wrapped columns cannot fit, every row becomes a compact labelled card.
 * Tables longer than twelve rows show a bounded excerpt: six rows with a show-all button, or pages of five cards. */
export function Table({ label, caption, headers, rows, digits = 5, compact = false }) {
  const [ref, width] = useWidth();
  const [font, setFont] = useState(16);
  const [all, setAll] = useState(false);
  const [page, setPage] = useState(0);
  useEffect(() => {
    if (ref.current) setFont(parseFloat(getComputedStyle(ref.current).fontSize) || 16);
  }, [width, ref]);
  const units = headers.reduce((total, header, column) => total
    + 0.6 * Math.max(longestWord(header), ...rows.map(row => longestWord(row[column]))) + 1.4, 0);
  const cards = !compact && width > 0 && units * font * 0.74 > width;
  const dense = compact || (!cards && width > 0 && units * font * 0.92 > width);
  const cell = value => typeof value === 'number' ? fmt(value, digits) : value;
  const long = rows.length > 12;
  const size = headers.length > 5 ? 3 : 5;
  const pages = Math.ceil(rows.length / size);
  const current = Math.min(page, pages - 1);
  const shown = !long ? rows : cards ? rows.slice(current * size, current * size + size) : all ? rows : rows.slice(0, 6);
  const title = label || caption;
  return <div className="distill-table" ref={ref}>
    {title && <p className="distill-table-title">{title}</p>}
    {cards ? <ul className="distill-cards" aria-label={title}>{shown.map((row, index) => <li key={index}>
      <strong>{headers[0]}: {cell(row[0])}</strong>
      {row.slice(1).map((value, column) => <span key={column}><span className="distill-card-key">{headers[column + 1]}</span> {cell(value)}</span>)}
    </li>)}</ul>
      : <table aria-label={title} className={dense ? 'is-dense' : undefined}><thead><tr>{headers.map((value, index) => <th scope="col" key={index}>{value}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>{row.map((value, column) => column === 0
          ? <th scope="row" key={column}>{cell(value)}</th> : <td key={column}>{cell(value)}</td>)}</tr>)}</tbody></table>}
    {long && cards && <p className="distill-excerpt">Rows {current * size + 1}–{Math.min(rows.length, current * size + size)} of {rows.length}.
      <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous rows</button>
      <button type="button" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>Next rows</button></p>}
    {long && !cards && <p className="distill-excerpt">{all ? `All ${rows.length} rows shown.` : `First 6 of ${rows.length} rows.`}
      <button type="button" onClick={() => setAll(value => !value)}>{all ? 'Show first 6' : `Show all ${rows.length}`}</button></p>}
  </div>;
}
export function Bars({ title, values, names = ['A', 'B', 'C', 'D'], maximum = 1, color = colors.fixed, format = fmt }) {
  return <div className="distill-bars"><p style={{ color }}>{title} <small>(scale 0–{fmt(maximum)})</small></p>{values.map((value, index) =>
    <div key={index}><span>{names[index]}: {format(value)}</span>
      <div className="distill-track"><i style={{ width: `${Math.max(0, Math.min(100, 100 * value / maximum))}%`, background: color }} /></div>
    </div>)}</div>;
}
export function Pair({ children }) {
  return <div className="distill-pair">{children}</div>;
}
export function Arrow({ children, color = colors.fixed }) {
  return <p className="distill-arrow" style={{ color }}>{children || '↓'}</p>;
}
/** A two-step probability tree: root row, then the conditional row after A and after B. */
export function Tree({ rows, title, selected = -1, color = colors.teacher }) {
  const leaves = rows[0].flatMap((mass, index) => rows[index + 1].map(value => mass * value));
  const W = 360;
  const rootX = W / 2, child = [84, 276], x = [42, 127, 233, 318];
  const at = (x1, y1, x2, y2, y) => x1 + (x2 - x1) * (y - y1) / (y2 - y1);
  return <div><p style={{ color }}>{title}</p>
    <Drawing size={[W, 248]} label={`${title}; root probabilities ${vec(rows[0])}, after A ${vec(rows[1])}, after B ${vec(rows[2])}, leaves ${vec(leaves)}`}>
      <g fill="none" stroke={color} strokeWidth="2">
        {child.map(cx => <path key={cx} d={`M${rootX} 30L${cx} 86`} />)}
        {[0, 1, 2, 3].map(index => <path key={index} d={`M${child[index < 2 ? 0 : 1]} 115L${x[index]} 177`} />)}
      </g>
      <circle cx={rootX} cy="23" r="8" fill={color} />
      {child.map((cx, index) => <g key={cx}><circle cx={cx} cy="100" r="15" fill="#1c1f25" stroke={color} strokeWidth="1.5" />
        <text x={cx} y="106" textAnchor="middle">{index === 0 ? 'A' : 'B'}</text>
        <text x={at(rootX, 30, cx, 86, 56) + (index === 0 ? -24 : 24)} y="62" textAnchor={index === 0 ? 'end' : 'start'}>{fmt(rows[0][index], 3)}</text></g>)}
      {leaves.map((mass, index) => {
        const parent = child[index < 2 ? 0 : 1];
        const ex = at(parent, 115, x[index], 177, 146);
        const left = index === 0 || index === 2;
        return <g key={index}>
          <text x={ex + (left ? -12 : 12)} y="152" textAnchor={left ? 'end' : 'start'}>{fmt(rows[index < 2 ? 1 : 2][index % 2], 3)}</text>
          <rect x={x[index] - 33} y="177" width="66" height="29" fill="#1c1f25" stroke={selected === index ? '#ffffff' : color} strokeWidth={selected === index ? 3 : 1.5} />
          <text x={x[index]} y="197" textAnchor="middle">{['AA', 'AB', 'BA', 'BB'][index]}</text>
          <text x={x[index]} y="234" textAnchor="middle">{fmt(mass, 4)}</text>
        </g>;
      })}
    </Drawing></div>;
}
/** Curves against one horizontal variable, with a legend in HTML. */
export function Curve({ series, xLabel = 'u', yLabel = 'divergence (nats)', maximum, vertical }) {
  const all = series.flatMap(item => item.values);
  const max = maximum || Math.max(...all.map(point => point[1])) * 1.05 || 1;
  const xmin = Math.min(...all.map(point => point[0]));
  const xmax = Math.max(...all.map(point => point[0]));
  const W = 360;
  const px = x => 56 + (W - 70) * (x - xmin) / (xmax - xmin || 1);
  const py = y => 200 - 170 * y / max;
  return <div><p>{yLabel}</p>
    <Drawing size={[W, 256]} label={`${series.map(item => item.name).join(', ')} against ${xLabel}`}>
      {[0, .5, 1].map(fraction => <g key={fraction}><text x="48" y={py(max * fraction) + 5} textAnchor="end">{fmt(max * fraction, 2)}</text>
        <path d={`M56 ${py(max * fraction)}H${W - 14}`} stroke="#353943" /></g>)}
      <path d={`M56 22V200H${W - 14}`} stroke={colors.fixed} fill="none" />
      {series.map(item => <path key={item.name} d={item.values.map(([x, y], index) => `${index ? 'L' : 'M'}${px(x)} ${py(Math.min(y, max * 1.08))}`).join(' ')} fill="none" stroke={item.color} strokeWidth="2.5" strokeDasharray={item.dash} />)}
      {vertical != null && <path d={`M${px(vertical)} 22V200`} stroke="#ffffff" strokeDasharray="4 4" />}
      <text x="56" y="224" textAnchor="middle">{fmt(xmin, 2)}</text><text x={W - 14} y="224" textAnchor="middle">{fmt(xmax, 2)}</text>
      <text x={(56 + W - 14) / 2} y="248" textAnchor="middle">{xLabel}</text>
    </Drawing>
    <div className="distill-key">{series.map(item => <span key={item.name} style={{ color: item.color }}>{item.dash ? '╍' : '━'} {item.name}</span>)}
      {vertical != null && <span>┆ white: current setting</span>}</div></div>;
}
export function useEvidence() {
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true });
    fetch('/learn-assets/llm-distillation/observations.json', { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
      .then(data => setState({ data })).catch(error => { if (error.name !== 'AbortError') setState({ error: error.message }); });
    return () => controller.abort();
  }, [attempt]);
  return { ...state, retry: () => setAttempt(value => value + 1) };
}
export function EvidenceState({ state }) {
  return state.loading ? <p role="status">Loading saved observations…</p>
    : state.error ? <p role="alert">Observations unavailable: {state.error} <button type="button" onClick={state.retry}>Retry</button></p> : null;
}
