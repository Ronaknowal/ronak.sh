import { useId } from 'react';
import './randomized-linear-algebra-flow.css';

// Module vocabulary (docs/teaching/math-foundations-reading-flow/visual-vocabulary.md):
// amber = selected/kept result, pale neutral = fixed reference or tail, cyan = second operand/comparison.
export const AMBER = '#edc267', NEUTRAL = '#ded5bf', CYAN = '#97bfca', ROSE = '#dc99ad', LAVENDER = '#baa4e8', MUTED = '#a3abb7';
// Identity hues for at most four named objects in one drawing (columns a₁, a₂, a₃ and similar).
export const ink = [AMBER, CYAN, ROSE, LAVENDER];

const SUPERSCRIPT = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const minus = text => text.replace(/-/g, '−');
const scientific = (value, digits) => { const [mantissa, exponent] = value.toExponential(digits).split('e'); return `${minus(mantissa)}×10${[...String(Number(exponent))].map(c => SUPERSCRIPT[c] ?? '').join('')}`; };
export const fmt = value => value === null || value === undefined ? 'undefined' : typeof value === 'string' ? value : value === 0 ? '0' : Math.abs(value) < 1e-5 || Math.abs(value) > 1e6 ? scientific(value, 3) : minus(Number(value.toPrecision(6)).toString());
export const short = value => value === null || value === undefined ? '—' : typeof value === 'string' ? value : value === 0 ? '0' : Math.abs(value) < 1e-3 || Math.abs(value) >= 1e5 ? scientific(value, 1) : minus(Number(value.toPrecision(3)).toString());
export const tr = matrix => matrix.length ? matrix[0].map((_, j) => matrix.map(row => row[j])) : [];
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const mul = (a, b) => a.map(row => tr(b).map(column => dot(row, column)));
export const sub = (a, b) => a.map((row, i) => row.map((x, j) => x - b[i][j]));
export const diag = values => values.map((x, i) => values.map((_, j) => i === j ? x : 0));
export const sq = matrix => matrix.flat().reduce((s, x) => s + x * x, 0);

// A figure is introduced by a plain lead sentence (title) and followed by an optional caption.
export function Figure({ title, caption, children, id }) {
  return <><p className="rla-lead">{title}</p><figure className="rla-flow-figure" data-rla-mechanism={id}>{children}{caption && <figcaption>{caption}</figcaption>}</figure></>;
}
// SVG scenes scale to the reading width instead of scrolling; maxRem keeps them in proportion with text.
export function Scene({ title, description, width = 440, height = 290, maxRem = null, children }) {
  const id = useId();
  return <div className="rla-scene"><svg viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: `${maxRem ?? width / 16}rem` }} role="img" aria-labelledby={`${id}-title ${id}-desc`}><title id={`${id}-title`}>{title}</title><desc id={`${id}-desc`}>{description}</desc>{children}</svg></div>;
}

const cellFill = (value, max) => !max || !value ? 'transparent' : value > 0 ? `rgba(222,213,191,${(0.06 + 0.32 * Math.abs(value) / max).toFixed(3)})` : `rgba(151,191,202,${(0.08 + 0.4 * Math.abs(value) / max).toFixed(3)})`;
// Matrices are reflowing cell grids: three significant digits on screen, exact values for assistive technology.
export function Matrix({ matrix, label, selectedRow = null, selectedColumn = null }) {
  if (!matrix.length || !matrix[0]?.length) return <p className="rla-array-empty">{label}: no columns, an empty array.</p>;
  const rows = matrix.length, cols = matrix[0].length, cells = matrix.flat(), max = Math.max(0, ...cells.map(v => Math.abs(v) || 0));
  const chars = Math.max(...cells.map(v => short(v).length));
  const compact = cols * (chars + 1.6) > 44;
  return <div className={`rla-array${compact ? ' rla-array--compact' : ''}`}>
    <span className="rla-array-name">{label} · {rows}×{cols}</span>
    <table className="rla-matrix" style={compact ? undefined : { '--rla-em': (cols * (chars * .66 + 1.35) + 2.2).toFixed(2) }}>
      <caption className="rla-sr">{label}, {rows} rows by {cols} columns. Row and column addresses start at zero.</caption>
      {!compact && <thead><tr><td aria-hidden="true" />{matrix[0].map((_, j) => <th key={j} scope="col">{j}</th>)}</tr></thead>}
      <tbody>{matrix.map((row, i) => <tr key={i}>{!compact && <th scope="row">{i}</th>}{row.map((v, j) => <td key={j} className={i === selectedRow || j === selectedColumn ? 'is-selected' : undefined} style={{ background: cellFill(v, max) }} title={fmt(v)}>{compact ? <span className="rla-sr">{fmt(v)}</span> : <><span aria-hidden="true">{short(v)}</span><span className="rla-sr">{fmt(v)}</span></>}</td>)}</tr>)}</tbody>
    </table>
    {compact && <p className="rla-array-note">Too many cells to print: shading grows with |entry| up to {short(max)}; pale cells are positive and cyan cells negative.</p>}
  </div>;
}
export function Matrices({ items }) { return <div className="rla-array-sequence">{items.map(([label, matrix], i) => <Matrix key={i} label={label} matrix={matrix} />)}</div>; }
// Data tables. hidden=true keeps an exact text equivalent for assistive technology without repeating the drawing on screen.
export function Table({ label, headers, rows, tall = false, hidden = false }) {
  const table = <table><caption>{label}</caption><thead><tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j}>{typeof v === 'number' || v === null || v === undefined ? fmt(v) : v}</td>)}</tr>)}</tbody></table>;
  if (hidden) return <div className="rla-sr">{table}</div>;
  return <><div className="rla-array-name">{label}</div><div className={`rla-table-scroll${tall ? ' rla-table-scroll--tall' : ''}`} role="region" tabIndex={0} aria-label={label}>{table}</div></>;
}
export function Plane({ title, vectors = [], segments = [], points = [], domain = [-4, 4], unitCircle = false, mapCircle = null, rightAngle = null, xLabel = 'coordinate 1', yLabel = 'coordinate 2', labels = true }) {
  const [lo, hi] = domain, scale = 270 / (hi - lo), xy = p => [65 + (p[0] - lo) * scale, 335 - (p[1] - lo) * scale], origin = xy([0, 0]);
  const ticks = [...new Set([lo, (lo + hi) / 2, hi, ...(lo <= 0 && hi >= 0 ? [0] : [])])].sort((a, b) => a - b);
  const circle = map => Array.from({ length: 97 }, (_, i) => { const t = i * 2 * Math.PI / 96; return xy(map([Math.cos(t), Math.sin(t)])).join(','); }).join(' ');
  const marks = [...vectors.map((v, i) => ({ ...v, from: v.from || [0, 0], color: v.color || ink[i % 4] })), ...segments.map(v => ({ ...v, color: v.color || NEUTRAL }))];
  return <><Scene title={title} width={430} height={390} description={`Equal coordinate scales from ${fmt(lo)} to ${fmt(hi)}. Solid arrows are vector actions; dashed lines are comparisons or residuals. Exact coordinates follow.`}>
    <path d={`M65 ${origin[1]}H335 M${origin[0]} 65V335`} stroke="#707988" fill="none" />
    {ticks.map(t => <g key={t}><text x={xy([t, 0])[0]} y="357" textAnchor="middle" fill="#aeb8c7">{fmt(t)}</text><text x="52" y={xy([0, t])[1] + 4} textAnchor="end" fill="#aeb8c7">{fmt(t)}</text></g>)}
    <text x="200" y="383" textAnchor="middle" fill="#c6cad2">{xLabel}</text><text x="65" y="43" fill="#c6cad2">{yLabel}</text>
    {unitCircle && <polyline points={circle(p => p)} fill="none" stroke="#a2acb9" strokeDasharray="3 3" />}
    {mapCircle && <polyline points={circle(mapCircle)} fill="none" stroke={AMBER} strokeWidth="2" />}
    {marks.map((v, i) => { const a = xy(v.from), b = xy(v.to), t = Math.atan2(b[1] - a[1], b[0] - a[0]); return <g key={i}><title>{`${v.name}: [${v.from.map(fmt).join(', ')}] to [${v.to.map(fmt).join(', ')}]`}</title><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={v.color} strokeWidth="2" strokeDasharray={v.dashed ? '5 4' : undefined} />{!v.dashed && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1 && <polygon points={[b, [b[0] - 9 * Math.cos(t - .4), b[1] - 9 * Math.sin(t - .4)], [b[0] - 9 * Math.cos(t + .4), b[1] - 9 * Math.sin(t + .4)]].map(p => p.join(',')).join(' ')} fill={v.color} />}{labels && v.label && <text x={b[0] + (v.dx ?? 8)} y={b[1] + (v.dy ?? -6)} fill={v.color} textAnchor={v.anchor ?? 'start'}>{v.label}</text>}</g>; })}
    {rightAngle && <path d={`M${xy(rightAngle)[0] - 11} ${xy(rightAngle)[1]}v-11h11`} fill="none" stroke="#eef0f4" />}
    {points.map((p, i) => <circle key={i} cx={xy(p)[0]} cy={xy(p)[1]} r="4" fill={NEUTRAL} />)}
  </Scene><Table hidden label={`${title}: exact vector coordinates`} headers={['Trace', 'Start', 'End']} rows={[...vectors, ...segments].map(v => [v.name, (v.from || [0, 0]).map(fmt).join(', '), v.to.map(fmt).join(', ')])} /></>;
}
// Bars are neutral by default. split=k colours the first k bars amber (kept) and the rest neutral (tail);
// selected outlines one bar in amber without changing its fill.
export function Bars({ title, values, labels, maximum = null, reference = null, unit = '', split = null, selected = null, colors = null }) {
  const max = maximum ?? Math.max(1, ...values.map(Math.abs), Math.abs(reference || 0));
  const slot = Math.max(58, ...values.map((v, i) => Math.max(String(labels?.[i] ?? i + 1).length, short(v).length) * 9 + 20));
  const width = Math.max(440, values.length * slot + 90), base = 220;
  const fill = i => colors ? colors[i % colors.length] : split !== null ? (i < split ? AMBER : NEUTRAL) : NEUTRAL;
  const refY = reference === null ? null : base - 170 * reference / max;
  return <Scene title={title} width={width} height={split !== null ? 300 : 280} description={`${title}. Bar heights use a common scale from 0 to ${fmt(max)} ${unit}${reference === null ? '' : `; dashed reference line at ${fmt(reference)}`}${split === null ? '' : `; the first ${split} bars are kept (amber), the rest are the tail (pale)`}.`}>
    <path d={`M55 35V${base}H${width - 20}`} stroke="#788492" fill="none" /><text x="55" y="22" fill="#b9c0ca">{unit} · scale 0 to {fmt(max)}</text>
    {refY !== null && <><line x1="55" x2={width - 20} y1={refY} y2={refY} stroke="#dae0e7" strokeDasharray="5 4" /><text x={width - 22} y={refY - 7} textAnchor="end" fill="#dae0e7">reference {fmt(reference)}</text></>}
    {values.map((v, i) => { const x = 75 + slot * i, h = 170 * Math.abs(v) / max, ordinaryY = base - h - 9, valueY = refY !== null && refY >= ordinaryY - 14 && refY <= ordinaryY + 4 ? refY - 9 : ordinaryY; return <g key={i}><rect x={x} y={base - h} width="32" height={h} fill={fill(i)} />{selected === i && <rect x={x - 4} y={base - h - 4} width="40" height={h + 8} fill="none" stroke={AMBER} strokeWidth="2.5" />}<text x={x + 16} y={valueY} textAnchor="middle" fill="#e8e3d6">{short(v)}</text><text x={x + 16} y={base + 25} textAnchor="middle" fill={selected === i ? AMBER : '#d0d4dc'}>{labels?.[i] ?? i + 1}</text></g>; })}
    {split !== null && split > 0 && split < values.length && <g><line x1={75 + slot * split - (slot - 32) / 2} x2={75 + slot * split - (slot - 32) / 2} y1="40" y2={base + 36} stroke="#eef0f4" strokeDasharray="4 4" /><text x={75 + slot * split - (slot - 32) / 2 - 8} y={base + 58} textAnchor="end" fill={AMBER}>kept: k = {split}</text><text x={75 + slot * split - (slot - 32) / 2 + 8} y={base + 58} fill={NEUTRAL}>tail</text></g>}
  </Scene>;
}
export function Contraction({ title, left, right, leftLabel, rightLabel }) {
  const products = left.map((v, i) => v * right[i]); let total = 0;
  const sums = products.map(v => (total += v));
  const all = [...left, ...right, ...products, ...sums], cell = Math.max(80, ...all.map(v => short(v).length * 10 + 24));
  const a = 60, b = a + cell + 50, op = b + cell + 40, product = op + 38, plus = product + cell + 42, running = plus + 35, width = running + cell + 30, height = 100 + left.length * 76;
  return <Scene title={title} width={width} height={height} description={`Paired zero-based addresses select ${leftLabel} and ${rightLabel}. Each multiply feeds an addition with the previous partial sum, starting at zero. Final value ${fmt(total)}.`}>
    <text x={a} y="24" fill={AMBER}>{leftLabel}</text><text x={b} y="24" fill={CYAN}>{rightLabel}</text><text x={product} y="24" fill="#d0d7e2">product</text><text x={running} y="24" fill="#d0d7e2">partial sum</text>
    {left.map((v, i) => { const y = 70 + i * 76; return <g key={i}>
      <text x="22" y={y + 5} fill="#c3c9d3">j = {i}</text>
      <rect x={a} y={y - 18} width={cell} height="36" fill={AMBER} fillOpacity=".09" stroke={AMBER} /><text x={a + cell / 2} y={y + 5} textAnchor="middle" fill={AMBER}>{short(v)}</text>
      <rect x={b} y={y - 18} width={cell} height="36" fill={CYAN} fillOpacity=".09" stroke={CYAN} strokeDasharray="5 3" /><text x={b + cell / 2} y={y + 5} textAnchor="middle" fill={CYAN}>{short(right[i])}</text>
      <path d={`M${a + cell} ${y}h15v-28H${op}v16 M${b + cell} ${y}H${op - 12}`} fill="none" stroke="#8d97a6" /><circle cx={op} cy={y} r="12" fill="#080808" stroke="#b8c2cf" /><text x={op} y={y + 5} textAnchor="middle" fill="#e4e8ee">×</text>
      <path d={`M${op + 12} ${y}H${product} M${product + cell} ${y}H${plus - 12} M${plus + 12} ${y}H${running}`} fill="none" stroke="#8d97a6" />
      <rect x={product} y={y - 18} width={cell} height="36" fill="none" stroke={NEUTRAL} /><text x={product + cell / 2} y={y + 5} textAnchor="middle" fill={NEUTRAL}>{short(products[i])}</text>
      <circle cx={plus} cy={y} r="12" fill="#080808" stroke="#b8c2cf" /><text x={plus} y={y + 5} textAnchor="middle" fill="#e4e8ee">+</text>
      {i === 0 ? <text x={plus} y={y - 21} textAnchor="middle" fill="#cbd2dd">0</text> : <path d={`M${running + cell / 2} ${y - 58}v15H${plus}v31`} fill="none" stroke="#cbd2dd" strokeDasharray="3 3" />}
      <rect x={running} y={y - 18} width={cell} height="36" fill={NEUTRAL} fillOpacity=".1" stroke={NEUTRAL} /><text x={running + cell / 2} y={y + 5} textAnchor="middle" fill={NEUTRAL}>{short(sums[i])}</text>
    </g>; })}
    <text x={width - 10} y={height - 9} textAnchor="end" fill={AMBER}>sum = {fmt(total)}</text>
  </Scene>;
}

function Hatch({ id, color }) { return <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill={color} fillOpacity=".55" /><line x1="0" y1="0" x2="0" y2="6" stroke={color} strokeWidth="2.5" /></pattern>; }
// Linear loss areas on one shared scale: hatched cyan = missed range outside Q, pale = discarded inside Q.
export function LossAreas({ range, truncation, floor, title = 'Squared reconstruction contributions', maximum = null }) {
  const id = useId().replace(/:/g, ''), max = maximum ?? Math.max(1, range + truncation, floor), a = 330 * range / max, b = 330 * truncation / max, f = 40 + 330 * floor / max;
  return <><span className="rla-array-name">{title}</span><Scene title={title} width={440} height={150} description={`One shared horizontal scale 0 to ${fmt(max)} maps squared residual to rectangle length at fixed height. Hatched cyan: outside Q, ${fmt(range)}. Pale: discarded inside Q, ${fmt(truncation)}. Dashed line: rank floor ${fmt(floor)}.`}>
    <defs><Hatch id={`${id}-h`} color={CYAN} /></defs>
    <text x="40" y="22" fill="#cbd0d8">squared error · scale 0 to {short(max)}</text>
    <rect x="40" y="40" width={330} height="34" fill="none" stroke="#4b525d" />
    <rect x="40" y="40" width={a} height="34" fill={`url(#${id}-h)`} /><rect x={40 + a} y="40" width={b} height="34" fill={NEUTRAL} fillOpacity=".85" />
    <line x1={f} x2={f} y1="32" y2="84" stroke={AMBER} strokeDasharray="4 3" strokeWidth="2" />
    <text x="40" y="104" fill={CYAN}>outside Q {short(range)}</text><text x="210" y="104" fill={NEUTRAL}>inside Q {short(truncation)}</text>
    <text x="40" y="132" fill={AMBER}>dashed: rank floor {short(floor)}</text>
  </Scene></>;
}
const LOG_LO = -3, LOG_HI = 3;
// Log-scale loss readout for labs: one row per state. The bar runs to the total squared error on a fixed
// 10⁻³…10³ axis shared by every preset; the strip beneath splits that total into its two parts (fractions).
export function LossLog({ rows, floor, rank }) {
  const id = useId().replace(/:/g, ''), X = v => 70 + 360 * (Math.log10(Math.max(v, 10 ** LOG_LO)) - LOG_LO) / (LOG_HI - LOG_LO), height = 70 + rows.length * 78;
  const ticks = Array.from({ length: LOG_HI - LOG_LO + 1 }, (_, i) => LOG_LO + i);
  const exponent = t => `10${[...String(t)].map(c => SUPERSCRIPT[c]).join('')}`;
  return <Scene title="Squared reconstruction error on a fixed logarithmic axis" width={470} height={height} description={`Each row: bar to total squared error on a log axis from 0.001 to 1000, then a strip splitting it into the part outside Q (hatched cyan) and the part discarded inside Q (pale). Dashed amber line: rank-${rank} floor ${fmt(floor)}. ${rows.map(r => `${r.label}: total ${fmt(r.range + r.truncation)}, outside Q ${fmt(r.range)}, inside Q ${fmt(r.truncation)}`).join('; ')}.`}>
    <defs><Hatch id={`${id}-h`} color={CYAN} /></defs>
    <text x="70" y="20" fill="#cbd0d8">squared error, log scale</text>
    {ticks.map(t => <g key={t}><line x1={X(10 ** t)} x2={X(10 ** t)} y1="30" y2={height - 32} stroke="#2e333b" /><text x={X(10 ** t)} y={height - 12} textAnchor="middle" fill="#aeb8c7">{exponent(t)}</text></g>)}
    {floor > 0 && <g><line x1={X(floor)} x2={X(floor)} y1="28" y2={height - 30} stroke={AMBER} strokeDasharray="4 3" strokeWidth="2" /><text x={X(floor) > 300 ? X(floor) - 6 : X(floor) + 6} y="42" textAnchor={X(floor) > 300 ? 'end' : 'start'} fill={AMBER}>rank-{rank} floor {short(floor)}</text></g>}
    {rows.map((r, i) => { const y = 58 + i * 78, total = r.range + r.truncation, rangeShare = total ? r.range / total : 0; return <g key={i}>
      <text x="62" y={y + 13} textAnchor="end" fill="#d6dae2">{r.label}</text>
      {total > 0 ? <><rect x="70" y={y} width={X(total) - 70} height="18" fill={NEUTRAL} fillOpacity=".25" stroke={NEUTRAL} /><text x={Math.min(X(total) + 6, 400)} y={y + 14} fill="#ece6d8">{short(total)}</text>
        <rect x="70" y={y + 26} width={360 * rangeShare} height="14" fill={`url(#${id}-h)`} /><rect x={70 + 360 * rangeShare} y={y + 26} width={360 * (1 - rangeShare)} height="14" fill={NEUTRAL} fillOpacity=".85" />
        <text x="70" y={y + 56} fill={CYAN}>outside Q {Math.round(100 * rangeShare)}%</text><text x="430" y={y + 56} textAnchor="end" fill={NEUTRAL}>inside Q {Math.round(100 * (1 - rangeShare))}%</text></>
        : <text x="70" y={y + 14} fill="#ece6d8">no error: total 0, nothing to split</text>}
    </g>; })}
  </Scene>;
}
export function Squares({ values, labels, maximum = null, title = 'Entry-square contributions', colors = null, split = null }) {
  const max = maximum ?? Math.max(1, ...values.map(Math.abs)), side = 70 / max, slot = Math.max(96, ...values.map((v, i) => `${labels?.[i] ?? i}: ${short(v * v)}`.length * 8.6 + 26)), width = Math.max(440, values.length * slot + 40);
  const fill = i => colors ? colors[i % colors.length] : split !== null ? (i < split ? AMBER : NEUTRAL) : NEUTRAL;
  return <Scene title={title} width={width} height={135} description={`${title}. Each square side is proportional to absolute value, so its area is proportional to the squared value: ${values.map((v, i) => `${labels?.[i] ?? i} ${fmt(v * v)}`).join(', ')}.`}>{values.map((v, i) => <g key={i}><rect x={30 + i * slot} y={90 - Math.abs(v) * side} width={Math.abs(v) * side} height={Math.abs(v) * side} fill={fill(i)} opacity=".85" /><text x={30 + i * slot} y="118" fill="#d0d4dc">{labels?.[i] ?? i}: {short(v * v)}</text></g>)}</Scene>;
}
