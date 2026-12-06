import { useState } from 'react';
import './neural-lesson-elements.css';
import './neural-lesson-neutral.css';
import './hyena-flow.css';

// Shared marks for this lesson: cyan inputs, amber learned values, violet computed values,
// grey forward arrows and dashed orange backward arrows.
export const input = '#79c8e8', learned = '#e6bb60', computed = '#c5a5e8', forward = '#8f8f8f', gradient = '#f09a68';

const superscript = text => [...text].map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c] ?? '').join('');
// Full-precision text for readouts and tables. Round-off below 1e-12 is shown as 0.
export function f(value, digits = 5) {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-12) return '0';
  if (Math.abs(value) < 10 ** -digits / 2) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    return `${mantissa.replace('-', '−')}×10${superscript(exponent)}`;
  }
  return String(Number(value.toFixed(digits))).replace('-', '−');
}
export const vec = (values, digits = 5) => `[${values.map(v => f(v, digits)).join(', ')}]`;
// At most six characters, so a value fits its mark in a drawing.
export function short(value) {
  const size = Math.abs(value);
  if (size < 1e-9) return '0';
  if (size < .0005) return '≈0';
  const digits = size >= 100 ? 0 : size >= 10 ? 1 : value < 0 ? 2 : 3;
  return String(Number(value.toFixed(digits))).replace('-', '−');
}
export const positionLabel = index => index < 30 ? `−${30 - index}` : `+${index - 29}`;

export function Drawing({ label, title, note, width = 300, height, children }) {
  return <figure className="hy-drawing">
    {title && <p className="hy-title">{title}</p>}
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label || title}>{children}</svg>
    {note && <p className="hy-note">{note}</p>}
  </figure>;
}
function Head({ x, y, angle, color }) {
  const p = turn => `${x - 7 * Math.cos(angle + turn)},${y - 7 * Math.sin(angle + turn)}`;
  return <path d={`M${x},${y}L${p(-.45)}L${p(.45)}Z`} fill={color} stroke="none" />;
}
export function Arrow({ x1, y1, x2, y2, color = forward, dashed = false }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return <g><line x1={x1} y1={y1} x2={x2 - 5 * Math.cos(angle)} y2={y2 - 5 * Math.sin(angle)} stroke={color} strokeDasharray={dashed ? '4 3' : undefined} /><Head x={x2} y={y2} angle={angle} color={color} /></g>;
}
// A right-angled or bent route: points = [[x, y], ...], with the arrowhead on the last one.
export function Route({ points, color = forward, dashed = false }) {
  const [a, b] = points.slice(-2), angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const line = [...points.slice(0, -1), [b[0] - 5 * Math.cos(angle), b[1] - 5 * Math.sin(angle)]];
  return <g><polyline points={line.map(p => p.join(',')).join(' ')} fill="none" stroke={color} strokeDasharray={dashed ? '4 3' : undefined} /><Head x={b[0]} y={b[1]} angle={angle} color={color} /></g>;
}
// An arc from (x1, y) to (x2, y) whose control point is at height cy.
export function Arc({ x1, x2, y, cy, color = forward }) {
  const cx = (x1 + x2) / 2, angle = Math.atan2(y - cy, x2 - cx);
  return <g><path d={`M${x1},${y}Q${cx},${cy} ${x2 - 4 * Math.cos(angle)},${y - 4 * Math.sin(angle)}`} fill="none" stroke={color} /><Head x={x2} y={y} angle={angle} color={color} /></g>;
}
export const markWidth = text => Math.max(30, String(text).length * 7.4 + 12);
export function Value({ x, y, value, color = computed, width }) {
  const w = width || markWidth(value);
  return <g><rect x={x - w / 2} y={y - 14} width={w} height="28" rx="14" fill="#111" stroke={color} /><text x={x} y={y + 4.5} textAnchor="middle" fill={color}>{value}</text></g>;
}
export function Op({ x, y, symbol, width, color = '#d0d0d0' }) {
  const w = width || Math.max(30, String(symbol).length * 7 + 14);
  return <g><rect x={x - w / 2} y={y - 14} width={w} height="28" rx="5" fill="#1b1b1b" stroke={color} /><text x={x} y={y + 4.5} textAnchor="middle">{symbol}</text></g>;
}
export function Label({ x, y, anchor = 'middle', color, children }) {
  return <text x={x} y={y} textAnchor={anchor} fill={color}>{children}</text>;
}

// A table that never scrolls sideways: on a narrow column each row becomes a labelled card.
export function HyenaTable({ caption, headers, rows, limit = 12, stack = false }) {
  const [all, setAll] = useState(false);
  const shown = all || rows.length <= limit ? rows : rows.slice(0, 6);
  const cards = headers.length > 2;
  return <div className="hy-table" data-cards={cards || stack}>
    {caption && <p className="hy-table-caption">{caption}</p>}
    <table aria-label={typeof caption === 'string' ? caption : undefined}>
      <thead><tr>{headers.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0
        ? <th key={j} scope="row">{cards && <span className="hy-cell-label">{headers[0]}: </span>}{cell}</th>
        : <td key={j}>{cards && <span className="hy-cell-label">{headers[j]}: </span>}<span>{cell}</span></td>)}</tr>)}</tbody>
    </table>
    {rows.length > limit && <button type="button" onClick={() => setAll(v => !v)}>{all ? 'Show fewer rows' : `Show all ${rows.length} rows`}</button>}
  </div>;
}
export const Values = ({ caption, rows }) => <HyenaTable caption={caption} headers={['Quantity', 'Value']} rows={rows} />;
export function Exact({ summary = 'Exact values', children }) {
  const [open, setOpen] = useState(false);
  return <div className="hy-exact"><button type="button" aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? 'Hide' : 'Show'} {summary.toLowerCase()}</button>{open && children}</div>;
}

export function ticksFor(low, high, count = 4, integer = false) {
  if (high - low < 1e-9) { low -= .5; high += .5; }
  const raw = (high - low) / count, power = 10 ** Math.floor(Math.log10(raw));
  let step = [1, 2, 5, 10].map(n => n * power).find(n => n >= raw * .999);
  if (integer) step = Math.max(1, Math.round(step));
  const first = Math.floor(low / step + 1e-9), last = Math.ceil(high / step - 1e-9);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(10)));
}
const palette = ['#e6bb60', '#87bdf1', '#e9979f', '#bda0df'], dashes = [undefined, '7 3', '2 3', '8 3 2 3'];
export function Plot({ title, xLabel, yLabel, series, points = [], height = 200, note }) {
  const data = series.flatMap(s => s.values), xs = data.map(p => p[0]), ys = data.map(p => p[1]);
  const xTicks = ticksFor(Math.min(...xs), Math.max(...xs), 6, xs.every(Number.isInteger)), yTicks = ticksFor(Math.min(0, ...ys), Math.max(0, ...ys), 4);
  const x0 = Math.max(40, 12 + 7 * Math.max(...yTicks.map(v => String(v).length))), x1 = 290, y0 = height - 40, y1 = 30, [xa, xb] = [xTicks[0], xTicks.at(-1)], [ya, yb] = [yTicks[0], yTicks.at(-1)];
  const x = v => x0 + (v - xa) / (xb - xa) * (x1 - x0), y = v => y0 - (v - ya) / (yb - ya) * (y0 - y1);
  return <figure className="hy-drawing">
    <p className="hy-title">{title}</p>
    <svg viewBox={`0 0 300 ${height}`} role="img" aria-label={`${title}. ${yLabel} against ${xLabel}.`}>
      <Label x={4} y={13} anchor="start">{yLabel}</Label>
      {yTicks.map(t => <g key={t}><line x1={x0} x2={x1} y1={y(t)} y2={y(t)} stroke={t === 0 ? '#888' : '#333'} /><Label x={x0 - 6} y={y(t) + 4} anchor="end">{String(t).replace('-', '−')}</Label></g>)}
      {xTicks.map(t => <g key={t}><line x1={x(t)} x2={x(t)} y1={y0} y2={y0 + 4} stroke="#888" /><Label x={x(t)} y={y0 + 17}>{String(t).replace('-', '−')}</Label></g>)}
      <Label x={(x0 + x1) / 2} y={height - 5}>{xLabel}</Label>
      {series.map((s, i) => <polyline key={s.label} points={s.values.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="none" stroke={palette[i]} strokeWidth="2" strokeDasharray={dashes[i]} />)}
      {series.map((s, i) => s.values.length <= 12 && s.values.map(([a, b]) => <circle key={`${i}-${a}`} cx={x(a)} cy={y(b)} r={4 - i * .7} fill={palette[i]} />))}
      {points.map(p => <circle key={p.label} cx={x(p.x)} cy={y(p.y)} r="3.5" fill={palette[p.series]} stroke="white"><title>{p.label}</title></circle>)}
    </svg>
    <ul className="hy-legend">{series.map((s, i) => <li key={s.label}><svg viewBox="0 0 30 10" aria-hidden="true"><line x1="0" x2="30" y1="5" y2="5" stroke={palette[i]} strokeWidth="3" strokeDasharray={dashes[i]} /></svg>{s.label}</li>)}</ul>
    {note && <p className="hy-note">{note}</p>}
  </figure>;
}
export const PlotTable = ({ xLabel, series }) => <HyenaTable caption="Plotted values" headers={[xLabel, ...series.map(s => s.label)]}
  rows={series.reduce((a, s) => s.values.length > a.values.length ? s : a).values.map(([x], i) => [f(x), ...series.map(s => s.values[i] ? f(s.values[i][1], 8) : '—')])} />;

// Signed stems. Values are printed in rows below the axis, away from the stems.
export function Stems({ title, values, selected = -1, reference = null, names = ['value'], indexName = 'lag', note }) {
  const bound = Math.max(1e-9, ...values.map(Math.abs), ...(reference || []).map(Math.abs)), n = values.length;
  const x0 = 62, step = (296 - x0) / n, x = i => x0 + step * (i + .5), y = v => 70 - v / bound * 52;
  return <Drawing title={title} height={reference ? 194 : 174} note={note}>
    {selected >= 0 && <rect x={x(selected) - step / 2 + 1} y="10" width={step - 2} height={reference ? 180 : 160} fill="none" stroke="white" />}
    <line x1={x0} x2="296" y1="70" y2="70" stroke="#888" />
    {values.map((v, i) => <g key={i}>
      {reference && <circle cx={x(i)} cy={y(reference[i])} r="6" fill="none" stroke="white" strokeWidth="1.5" />}
      {Math.abs(v) > 1e-9 && <line x1={x(i)} x2={x(i)} y1="70" y2={y(v)} stroke={v < 0 ? '#87bdf1' : learned} strokeWidth="3" />}
      <circle cx={x(i)} cy={y(v)} r="3.5" fill={v < 0 ? '#87bdf1' : learned} />
      <Label x={x(i)} y={144}>{i}</Label><Label x={x(i)} y={164} color={v < 0 ? '#87bdf1' : learned}>{short(v)}</Label>
      {reference && <Label x={x(i)} y={184}>{short(reference[i])}</Label>}
    </g>)}
    <Label x={2} y={144} anchor="start">{indexName}</Label><Label x={2} y={164} anchor="start">{names[0]}</Label>
    {reference && <Label x={2} y={184} anchor="start">{names[1]}</Label>}
  </Drawing>;
}
export function Matrix({ title, values, selected = null, causal = false, onSelect = null, note = 'Rows are receivers and columns are senders. Blank cells are future senders, which no receiver may read.' }) {
  const m = values[0].length, cell = Math.min(56, 270 / m), x0 = 24, y0 = 22, max = Math.max(1e-9, ...values.flat().map(Math.abs));
  return <Drawing title={title} width={300} height={y0 + cell * values.length + 4} note={note}>
    {values[0].map((_, j) => <Label key={j} x={x0 + cell * (j + .5)} y={14}>{j}</Label>)}
    {values.map((row, i) => <g key={i}><Label x={10} y={y0 + cell * (i + .5) + 4}>{i}</Label>
      {row.map((v, j) => causal && j > i ? <rect key={j} x={x0 + j * cell + 1} y={y0 + i * cell + 1} width={cell - 2} height={cell - 2} fill="none" stroke="#2c2c2c" />
        : <g key={j}><rect x={x0 + j * cell + 1} y={y0 + i * cell + 1} width={cell - 2} height={cell - 2} fill={v < 0 ? '#315f8b' : v ? '#8e6b23' : '#252525'} fillOpacity={.15 + .6 * Math.abs(v) / max} stroke="#555" /><text x={x0 + cell * (j + .5)} y={y0 + cell * (i + .5) + 4} textAnchor="middle">{short(v)}</text></g>)}</g>)}
    {onSelect && values.map((row, i) => row.map((_, j) => (!causal || j <= i) && <rect key={`h${i}-${j}`} className="hy-cell-button" x={x0 + j * cell + 1} y={y0 + i * cell + 1} width={cell - 2} height={cell - 2} fill="none" pointerEvents="all" role="button" tabIndex={0} aria-label={`Receiver ${i}, sender ${j}`} aria-pressed={!!selected && selected[0] === i && selected[1] === j} onClick={() => onSelect(i, j)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(i, j); } }} />))}
    {selected && <rect x={x0 + selected[1] * cell + 1} y={y0 + selected[0] * cell + 1} width={cell - 2} height={cell - 2} fill="none" stroke="white" strokeWidth="2.5" />}
  </Drawing>;
}
// Sixty symbols in six rows of ten. The boundary about lies between the third and fourth rows.
export function DnaStrip({ title, sequence, reference = null, selected = null, note }) {
  const x = i => 48 + (i % 10) * 25, y = i => 20 + Math.floor(i / 10) * 26 + (i >= 30 ? 24 : 0);
  return <Drawing title={title} height={186} note={note === undefined ? 'The number at the left is the array index of the first symbol in that row.' : note}>
    {[0, 10, 20, 30, 40, 50].map(i => <Label key={i} x={26} y={y(i)} anchor="end">{i}</Label>)}
    <line x1="4" x2="92" y1="90" y2="90" stroke="white" /><Label x={150} y={94}>boundary</Label><line x1="208" x2="296" y1="90" y2="90" stroke="white" />
    {[...sequence].map((symbol, i) => <g key={i}>
      {selected && i >= selected[0] && i <= selected[1] && <rect x={x(i) - 11} y={y(i) - 15} width="22" height="22" fill="none" stroke="white" />}
      <text x={x(i)} y={y(i)} textAnchor="middle" fill={reference && reference[i] !== symbol ? learned : input} fontWeight={reference && reference[i] !== symbol ? 700 : 400}>{symbol}</text>
    </g>)}
  </Drawing>;
}
export function Bars({ title, current, reference = null, note }) {
  return <Drawing title={title} height={136} note={note}>
    {['EI', 'IE', 'N'].map((name, i) => <g key={name}><Label x={4} y={24 + i * 34} anchor="start">{name}</Label>
      <rect x="32" y={10 + i * 34} width={current[i] * 190} height="19" fill={computed} />
      {reference && <rect x="32" y={7 + i * 34} width={reference[i] * 190} height="25" fill="none" stroke="white" />}
      <Label x={234} y={24 + i * 34} anchor="start">{current[i].toFixed(5)}</Label></g>)}
    <line x1="32" x2="222" y1="112" y2="112" stroke="#888" />{[0, .5, 1].map(p => <Label key={p} x={32 + p * 190} y={129}>{p}</Label>)}
  </Drawing>;
}
