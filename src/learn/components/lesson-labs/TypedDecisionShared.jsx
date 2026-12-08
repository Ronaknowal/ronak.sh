import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { candidateColors } from '../../data/typed-decision-models.js';
import './typed-decision-flow.css';

// Missing values (an empty reliability bin, an all-invalid row) print as a dash.
// Scientific notation as mantissa × 10 with a superscript exponent, joined so it never breaks.
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sci = (value, digits = 3) => {
  if (value === 0) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return `${mantissa.replace('-', '−')}⁠×⁠10${String(Number(exponent)).split('').map(c => SUP[c]).join('')}`;
};
const plain = (value, digits) => Number.isInteger(value) ? String(value)
  : value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '').replace(/^-0$/, '0');
export const fmt = (value, digits = 4) => value == null || Number.isNaN(value) ? '—' : !Number.isFinite(value)
  ? (value > 0 ? '+∞' : '−∞') : Math.abs(value) > 0 && Math.abs(value) < 1e-5
    ? sci(value, 2) : plain(value, digits).replace(/^-/, '−');
export const vector = row => `[${row.map(x => fmt(x)).join(', ')}]`;

// Long identifiers (card_payment_not_recognised, test:9/reverse) may break only after _ / : separators.
export function Breakable({ text }) {
  const parts = String(text).split(/(?<=[_/:])/);
  return <>{parts.map((part, i) => <Fragment key={i}>{part}{i < parts.length - 1 && <wbr />}</Fragment>)}</>;
}
export function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return node.props ? textOf(node.props.children) : '';
}
function useEmWidth(ref) {
  const [width, setWidth] = useState(Infinity);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const size = parseFloat(getComputedStyle(element).fontSize) || 16;
      setWidth(element.clientWidth / size);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);
  return width;
}

export function Figure({ id, caption, children }) {
  return <figure className="typed-figure" data-typed-figure={id}>{children}<figcaption>{caption}</figcaption></figure>;
}
export function Controls({ children, reset }) {
  return <div className="typed-controls">{children}{reset && <button type="button" onClick={reset}>Reset</button>}</div>;
}
export function Range({ label, value, min = 0, max = 1, step = .05, onChange, display }) {
  const id = useId();
  return <label htmlFor={id}><span className="typed-control-label"><span>{label}</span>: <output>{display ?? fmt(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} />
  </label>;
}
export function Check({ label, checked, onChange, disabled = false }) {
  return <label className="typed-check"><input type="checkbox" disabled={disabled} checked={checked} onChange={event => onChange(event.target.checked)} /><span>{label}</span></label>;
}
export function Select({ label, value, options, onChange, disabled = false }) {
  const id = useId();
  return <label htmlFor={id}><span className="typed-control-label">{label}</span><select id={id} disabled={disabled} value={value} onChange={event => onChange(event.target.value)}>
    {options.map(([key, name]) => <option value={key} key={key}>{name}</option>)}
  </select></label>;
}
export function Choice({ label, value, options, onChange }) {
  return <div className="typed-choice" role="group" aria-label={label}><span className="typed-control-label">{label}</span>
    <div>{options.map(([key, name]) => <button type="button" key={key} aria-pressed={key === value} onClick={() => onChange(key)}>{name}</button>)}</div>
  </div>;
}
// A safety net only: every drawing is sized to fit its column, so this normally never scrolls.
export function Scroll({ label, children }) {
  return <div className="typed-scroll" role="group" aria-label={label}>{children}</div>;
}
export function Table({ caption, headers, rows, bounded = false }) {
  const labels = headers.map(textOf);
  return <div className={`typed-table typed-table--c${Math.min(Math.max(headers.length, 2), 6)}${bounded ? ' typed-table--bounded' : ''}`}>
    {bounded && <p className="typed-table-more">{rows.length} rows; scroll inside the table to read them all.</p>}
    <div className={bounded ? 'typed-table-box' : undefined} tabIndex={bounded ? 0 : undefined} role={bounded ? 'region' : undefined} aria-label={bounded ? caption : undefined}><table>
    {caption && <caption>{caption}</caption>}<thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((x, j) => j === 0
      ? <th scope="row" key={j} data-label={labels[j]}>{x}</th>
      : <td key={j} data-label={labels[j]}>{typeof x === 'number' ? fmt(x) : x}</td>)}</tr>)}</tbody>
  </table></div></div>;
}
// A drawn table: each row is one or more lines of positioned cells [text, x, anchor, color].
export function SvgTable({ caption, header, rows, label }) {
  const lineHeight = 22;
  const all = [...(header ? [{ lines: [header], head: true }] : []), ...rows];
  let y = 4;
  const placed = all.map(row => { const top = y; y += row.lines.length * lineHeight + 10; return { ...row, top }; });
  return <div className="typed-svg-table">{caption && <p>{caption}</p>}
    <svg viewBox={`0 0 360 ${y}`} className="typed-drawing typed-svg-15" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label={label || caption}>
      {placed.map((row, i) => <g key={i}>
        {i > 0 && <path d={`M0 ${row.top - 5}H360`} stroke="#383b43" />}
        {row.lines.map((line, j) => line.map(([text, x, anchor = 'start', color], k) => <text key={`${j}-${k}`} x={x} y={row.top + 16 + j * lineHeight} textAnchor={anchor}
          style={{ fill: row.head ? '#b9bbc2' : color || '#e6e7eb' }}>{text}</text>))}
      </g>)}
    </svg></div>;
}
export function Bars({ values, names, title, colors = candidateColors, max = 1 }) {
  const rowHeight = 42;
  const height = values.length * rowHeight + 4;
  const labelOf = i => `${names?.[i] ?? String.fromCharCode(65 + i)}: ${fmt(values[i])}`;
  return <div className="typed-bars"><p>{title} <small>scale 0 to {fmt(max)}</small></p>
    <svg viewBox={`0 0 360 ${height}`} className="typed-drawing" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label={`${title}: ${values.map((_, i) => labelOf(i)).join('; ')}`}>
      {values.map((value, i) => { const y = 4 + i * rowHeight; const color = colors[i % colors.length]; return <g key={i}>
        <text x="4" y={y + 15} style={{ fill: color }}>{labelOf(i)}</text>
        <rect x="4" y={y + 22} width="352" height="11" fill="#30323a" />
        <rect x="4" y={y + 22} width={352 * Math.max(0, Math.min(1, value / max))} height="11" fill={color} />
      </g>; })}
    </svg></div>;
}
function SvgMatrix({ rows, cols, text, values, fill, selected, label }) {
  const charW = 8.4;
  const L = Math.max(...rows.map(x => x.length)) * charW + 14;
  const C = Math.max(...cols.map(x => x.length), ...text.flat().map(x => x.length)) * charW + 14;
  const k = Math.max(1, Math.min(cols.length, Math.floor((360 - L) / C)));
  const groups = Math.ceil(cols.length / k);
  const width = Math.max(L + k * C, 120);
  const single = groups === 1;
  const block = single ? 30 : groups * 46 + 8;
  const top = single ? 26 : 4;
  const height = top + rows.length * block + 4;
  return <svg viewBox={`0 0 ${width} ${height}`} className="typed-drawing typed-svg-15" style={{ width: `min(100%, ${Math.round(width * 1.15)}px)` }} role="img"
    aria-label={`${label}: ${rows.map((r, i) => `${r} ${text[i].join(', ')}`).join('; ')}`}>
    {single && cols.map((name, j) => <text key={name + j} x={L + C * j + C / 2} y="18" textAnchor="middle" style={{ fill: '#b9bbc2' }}>{name}</text>)}
    {values.map((row, i) => { const y0 = top + i * block; return <g key={i}>
      {selected === i && <rect x="1" y={y0 + 1} width={width - 2} height={block - 4} fill="none" stroke="#eee" strokeWidth="2" />}
      <text x="6" y={y0 + (single ? 20 : 37)} style={{ fill: fill(row[0], i).color }}>{rows[i]}</text>
      {row.map((value, j) => { const g = Math.floor(j / k), c = j % k; const x = L + c * C; const y = single ? y0 + 2 : y0 + g * 46 + 22;
        const f = fill(value, i); return <g key={j}>
          {!single && <text x={x + C / 2} y={y - 5} textAnchor="middle" style={{ fill: '#b9bbc2' }}>{cols[j]}</text>}
          <rect x={x + 2} y={y} width={C - 4} height="24" fill={f.cell} fillOpacity={f.opacity} />
          <rect x={x + 2} y={y + 22} width={C - 4} height="2" fill={f.cell} />
          <text x={x + C / 2} y={y + 17} textAnchor="middle">{text[i][j]}</text></g>; })}
    </g>; })}
  </svg>;
}
export function Matrix({ values, rowNames, colNames, label, colors = candidateColors, selected = -1, signed = false, digits = 3, legend = true }) {
  const ref = useRef(null);
  const width = useEmWidth(ref);
  const magnitude = Math.max(...values.flat().map(Math.abs), 1e-12);
  const rows = values.map((row, i) => String(rowNames?.[i] ?? i));
  const cols = values[0].map((_, j) => String(colNames?.[j] ?? j));
  const text = values.map(row => row.map(value => fmt(value, digits)));
  const cell = Math.max(...cols.map(x => x.length), ...text.flat().map(x => x.length)) * .5 + 1;
  const needed = Math.max(...rows.map(x => x.length)) * .55 + 1 + cols.length * cell;
  const drawn = width < needed;
  const colorOf = (value, i) => signed ? (value < 0 ? '#ff997e' : '#7db8ff') : colors[i % colors.length];
  const fill = (value, i) => ({ cell: colorOf(value, i), opacity: .12 + .5 * Math.abs(value) / magnitude, color: colors[i % colors.length] });
  const style = (value, i) => ({ '--cell-color': colorOf(value, i), background: `color-mix(in srgb, ${colorOf(value, i)} ${12 + 50 * Math.abs(value) / magnitude}%, transparent)` });
  return <div className="typed-matrix-wrap" ref={ref}><p>{label}</p>
    {drawn ? <SvgMatrix rows={rows} cols={cols} text={text} values={values} fill={fill} selected={selected} label={label} />
      : <div className="typed-matrix" style={{ gridTemplateColumns: `max-content repeat(${cols.length}, minmax(0, 1fr))` }}>
        <span />{cols.map((name, j) => <b key={`head${j}`}>{name}</b>)}
        {values.flatMap((row, i) => [<b key={`row${i}`} style={{ color: colors[i % colors.length] }}>{rows[i]}</b>, ...row.map((value, j) =>
          <span key={`${i}-${j}`} className={selected === i ? 'typed-cell-selected' : ''} style={style(value, i)}>{text[i][j]}</span>)])}
      </div>}
    {signed && legend && <p className="typed-cue">Coral = negative; blue = nonnegative. Stronger fill means larger absolute value within this matrix.</p>}</div>;
}
export function Tensor({ rows, columns, label, color = '#b5a0ff', rowColors }) {
  const shownRows = Math.min(rows, 4);
  const shownColumns = Math.min(columns, 32);
  return <div className="typed-tensor"><p style={{ color }}>{label} <strong>{rows} × {columns}</strong></p>
    <div className="typed-tensor-grid" style={{ gridTemplateColumns: `repeat(${shownColumns}, minmax(0, 1fr))`, width: `min(100%, ${shownColumns * .55}em)` }}>
      {Array.from({ length: shownRows * shownColumns }, (_, i) => <i key={i} style={{ background: rowColors?.[Math.floor(i / shownColumns)] || color }} />)}
    </div>{(rows > shownRows || columns > shownColumns) && <small>{shownRows} of {rows} rows drawn; {columns > 32 ? `32 of ${columns} coordinates drawn` : `all ${columns} coordinates drawn`}.</small>}
  </div>;
}
export function Pair({ children }) { return <div className="typed-pair">{children}</div>; }
export function Arrow({ children = '↓' }) { return <p className="typed-arrow">{children}</p>; }

const X0 = 96, X1 = 486, Y0 = 34, Y1 = 226;
export function Plot({ series, xLabel, yLabel, xDomain, yDomain, points = false, reference, vertical }) {
  const data = series.flatMap(s => s.values).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  const xd = xDomain || [Math.min(...data.map(p => p[0])), Math.max(...data.map(p => p[0]))];
  const yd = yDomain || [Math.min(0, ...data.map(p => p[1])), Math.max(...data.map(p => p[1])) * 1.05];
  const px = x => X0 + (X1 - X0) * (x - xd[0]) / (xd[1] - xd[0] || 1);
  const py = y => Y1 - (Y1 - Y0) * (y - yd[0]) / (yd[1] - yd[0] || 1);
  return <div className="typed-plot"><p>{yLabel}</p>
    <svg viewBox="0 0 520 296" role="img" aria-label={`${yLabel} against ${xLabel}`}>
      {[0, .5, 1].map(t => <g key={t}><path d={`M${X0} ${Y1 - (Y1 - Y0) * t}H${X1}`} stroke="#424650" />
        <text x={X0 - 10} y={Y1 - (Y1 - Y0) * t + 6} textAnchor="end">{fmt(yd[0] + t * (yd[1] - yd[0]), 3)}</text></g>)}
      <path d={`M${X0} ${Y0}V${Y1}H${X1}`} stroke="#9c9fa6" fill="none" />
      {reference && <path d={`M${px(reference[0][0])} ${py(reference[0][1])}L${px(reference[1][0])} ${py(reference[1][1])}`} stroke="#999" strokeDasharray="4 4" />}
      {vertical != null && <path d={`M${px(vertical)} ${Y0}V${Y1}`} stroke="#ddd" strokeDasharray="4 4" />}
      {series.map((s, i) => <g key={s.name} style={{ color: s.color || candidateColors[i] }}>
        {!points && <path d={s.values.filter(p => p.every(Number.isFinite)).map(([x, y], j) => `${j ? 'L' : 'M'}${px(x)} ${py(y)}`).join(' ')} stroke="currentColor" strokeWidth="2.5" fill="none" />}
        {(points || s.markers) && s.values.filter(p => p.every(Number.isFinite)).map(([x, y], j) => <circle key={j} cx={px(x)} cy={py(y)} r="4.5" fill="currentColor" />)}
      </g>)}
      {[0, .5, 1].map(t => <text key={t} x={X0 + t * (X1 - X0)} y={Y1 + 28} textAnchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}>{fmt(xd[0] + t * (xd[1] - xd[0]), 3)}</text>)}
      <text x={(X0 + X1) / 2} y="288" textAnchor="middle">{xLabel}</text>
    </svg>
    <div className="typed-key">{series.map((s, i) => <span key={s.name} style={{ color: s.color || candidateColors[i] }}>● {s.name}</span>)}</div></div>;
}

let observationState = { loading: true };
let observationPromise;
const observationListeners = new Set();
function publishObservation(next) {
  observationState = next;
  observationListeners.forEach(listener => listener(next));
}
function loadObservations() {
  if (observationPromise) return;
  publishObservation({ loading: true });
  observationPromise = fetch('/learn-assets/typed-decision-systems/observations.json')
    .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
    .then(data => publishObservation({ data }))
    .catch(error => publishObservation({ error: error.message }));
}
export function useObservations() {
  const [state, setState] = useState(observationState);
  useEffect(() => {
    observationListeners.add(setState);
    setState(observationState);
    loadObservations();
    return () => observationListeners.delete(setState);
  }, []);
  return { ...state, retry: () => { observationPromise = undefined; loadObservations(); } };
}
export function EvidenceState({ state }) {
  return state.loading ? <p role="status">Loading saved observations…</p> : state.error
    ? <p role="alert">Saved observations unavailable: {state.error} <button type="button" onClick={state.retry}>Retry</button></p> : null;
}
