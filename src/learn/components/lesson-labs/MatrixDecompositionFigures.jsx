import { useId } from 'react';
import { apply2, qrGeometry } from '../../data/matrix-decomposition-models.js';
import norris from '../../data/matrix-decomposition-observations.json';
import './matrix-decomposition-labs.css';

export const decompositionColors = { reference: '#ded5bf', current: '#edc267', comparison: '#97bfca' };
export function valueText(value) {
  if (value === null) return 'pending';
  if (typeof value === 'string') return value;
  return (Math.abs(value) < 0.0000005 ? 0 : value).toFixed(3).replace(/\.?0+$/, '').replace(/-/g, '−');
}
export function vectorText(vector) { return `(${vector.map(valueText).join(', ')})`; }
const superscriptDigits = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function scientificText(value) { const [mantissa, exponent] = value.toExponential(0).split('e'); return `${mantissa}×${powerOfTen(Number(exponent))}`; }
export function powerOfTen(exponent) { return `10${String(exponent).split('').map(c => superscriptDigits[c] ?? c).join('')}`; }

export function DecompositionMatrix({ values, label, augmented = false, mark, rows, columns }) {
  return <div className="decomposition-matrix" role="region" aria-label={label} tabIndex={0}>
    <table><caption>{label}</caption>
      {columns && <thead><tr>{rows && <th aria-label="row labels" />}{columns.map((v, j) => <th key={j} scope="col">{v}</th>)}</tr></thead>}
      <tbody>{values.map((row, i) => <tr key={i}>{rows && <th scope="row">{rows[i]}</th>}{row.map((v, j) => <td key={j} className={`${augmented && j === row.length - 1 ? 'decomposition-target' : ''} ${mark?.(i, j) ? 'is-selected' : ''}`}>{valueText(v)}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export function circlePoints(radius = 1) {
  return Array.from({ length: 65 }, (_, i) => [radius * Math.cos(i * Math.PI / 32), radius * Math.sin(i * Math.PI / 32)]);
}

function tickValues([low, high], step) {
  const values = [];
  for (let k = Math.ceil(low / step - 1e-9); k <= Math.floor(high / step + 1e-9); k++) values.push(Math.round(k * step * 1e9) / 1e9 || 0);
  return values;
}

/** Equal physical coordinate scales on a symmetric range or an explicit x/y domain.
 * Short endpoint labels stay on the drawing; long descriptions/values reflow in HTML.
 * Comparisons also use a dash pattern; residuals and auxiliary constructions are dotted.
 * Labels keep their requested offset unless it would collide with an earlier label, a tick value
 * or a drawn stroke (axis, arrow shaft or head, curve, segment, right-angle mark, point); then the
 * nearest free position around the same mark is used. Faint grid lines stop short of every label. */
const labelCandidates = [[10, -10, 'start'], [10, 20, 'start'], [-10, -10, 'end'], [-10, 20, 'end'], [0, -14, 'middle'], [0, 26, 'middle'], [16, 6, 'start'], [-16, 6, 'end'], [24, -24, 'start'], [-24, -24, 'end'], [24, 36, 'start'], [-24, 36, 'end'], [0, -30, 'middle'], [0, 42, 'middle'],
  [34, 6, 'start'], [-34, 6, 'end'], [34, -24, 'start'], [-34, -24, 'end'], [34, 36, 'start'], [-34, 36, 'end'], [0, -44, 'middle'], [0, 56, 'middle'],
  ...[38, -28, 50, -40].flatMap(dy => [-4, 4, -20, 20].flatMap(dx => [[dx, dy, dx < 0 ? 'end' : 'start'], [dx, dy, dx < 0 ? 'start' : 'end']]))];
/** Whether segment (x1,y1)-(x2,y2) passes through box [left, top, right, bottom] (Liang–Barsky). */
function segmentHitsBox([x1, y1, x2, y2], [l, t, r, b]) {
  let lo = 0, hi = 1;
  const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]]) {
    if (Math.abs(p) < 1e-12) { if (q < 0) return false; continue; }
    const u = q / p;
    if (p < 0) { if (u > hi) return false; if (u > lo) lo = u; } else { if (u < lo) return false; if (u < hi) hi = u; }
  }
  return lo <= hi;
}
/** The parts of a straight grid line (fixed coordinate `at`, running from `from` to `to`) outside every box. */
function gridPieces(vertical, at, from, to, boxes) {
  const cuts = boxes.filter(b => vertical ? b[0] < at && b[2] > at : b[1] < at && b[3] > at).map(b => vertical ? [b[1], b[3]] : [b[0], b[2]]).sort((p, q) => p[0] - q[0]);
  const pieces = []; let cursor = from;
  for (const [a, z] of cuts) { if (a > cursor) pieces.push([cursor, Math.min(a, to)]); cursor = Math.max(cursor, z); }
  if (cursor < to) pieces.push([cursor, to]);
  return pieces.filter(([a, z]) => z - a > .5);
}
export function DecompositionPlane({ label, range = 3, domain, tickStep, axisNames = ['x', 'y'], arrows = [], curves = [], segments = [], points = [], rightAngles = [], texts = [] }) {
  const id = useId().replace(/:/g, '');
  const xr = domain?.x ?? [-range, range], yr = domain?.y ?? [-range, range];
  const scale = 230 / Math.max(xr[1] - xr[0], yr[1] - yr[0]);
  const step = tickStep ?? (domain ? 0.5 : range / 2);
  const xTicks = tickValues(xr, step), yTicks = tickValues(yr, step);
  const left = domain || yTicks.some(t => valueText(t).length > 2) ? 44 : 35;
  const plotWidth = (xr[1] - xr[0]) * scale, plotHeight = (yr[1] - yr[0]) * scale;
  const width = plotWidth + left + 35, height = plotHeight + 70;
  const xy = ([x, y]) => [left + (x - xr[0]) * scale, 35 + (yr[1] - y) * scale];
  const [originX, originY] = xy([0, 0]);
  const hasXAxis = yr[0] <= 0 && yr[1] >= 0, hasYAxis = xr[0] <= 0 && xr[1] >= 0;
  // Every drawn stroke a label must keep clear of, in viewBox units.
  const strokes = [];
  const addPath = pts => { for (let k = 1; k < pts.length; k++) strokes.push([...pts[k - 1], ...pts[k]]); };
  if (hasXAxis) strokes.push([left - 10, originY, plotWidth + left + 12, originY]);
  if (hasYAxis) strokes.push([originX, plotHeight + 47, originX, 25]);
  curves.forEach(curve => addPath(curve.points.map(xy)));
  segments.forEach(seg => strokes.push([...xy(seg.from), ...xy(seg.to)]));
  const rightAnglePaths = rightAngles.map(r => { const size = r.size ?? .15; return [xy([r.at[0] + r.u[0] * size, r.at[1] + r.u[1] * size]), xy([r.at[0] + (r.u[0] + r.v[0]) * size, r.at[1] + (r.u[1] + r.v[1]) * size]), xy([r.at[0] + r.v[0] * size, r.at[1] + r.v[1] * size])]; });
  rightAnglePaths.forEach(addPath);
  arrows.forEach(a => {
    const start = xy(a.from || [0, 0]), end = xy(a.to);
    strokes.push([...start, ...end]);
    if (a.labelAt) strokes.push([...end, ...xy(a.labelAt)]);
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    if (length < 1e-6) { strokes.push([end[0] - 4, end[1] - 4, end[0] + 4, end[1] + 4], [end[0] - 4, end[1] + 4, end[0] + 4, end[1] - 4]); return; }
    // The marker (6×6 units, tip at refX 5) scales with the stroke width.
    const sw = a.width ?? 2.5, ux = (end[0] - start[0]) / length, uy = (end[1] - start[1]) / length;
    const tip = [end[0] + ux * sw, end[1] + uy * sw], base = [end[0] - ux * 5 * sw, end[1] - uy * 5 * sw];
    const side1 = [base[0] - uy * 3 * sw, base[1] + ux * 3 * sw], side2 = [base[0] + uy * 3 * sw, base[1] - ux * 3 * sw];
    addPath([side1, tip, side2, side1]);
  });
  points.forEach(p => { const [cx, cy] = xy(p.at); strokes.push([cx - 4, cy - 4, cx + 4, cy + 4], [cx - 4, cy + 4, cx + 4, cy - 4]); });
  const placed = [], labelBoxes = [];
  const boxOf = (x, y, text, anchor) => { const w = [...String(text)].length * 8.6 + 2; const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [x0, y - 13, x0 + w, y + 4]; };
  const clashes = b => (b[0] < 0 || b[2] > width || b[1] < 0 || b[3] > height ? 100 : 0)
    + placed.filter(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]).length * 10
    + strokes.filter(seg => segmentHitsBox(seg, [b[0] - 1.5, b[1] - 1.5, b[2] + 1.5, b[3] + 1.5])).length;
  xTicks.forEach(t => { if (t !== 0) placed.push(boxOf(xy([t, 0])[0], 35 + plotHeight + 22, valueText(t), 'middle')); });
  yTicks.forEach(t => { if (t !== 0) placed.push(boxOf(left - 8, xy([0, t])[1] + 4, valueText(t), 'end')); });
  if (hasXAxis) { const b = boxOf(plotWidth + left + 15, originY - 4, axisNames[0], 'start'); placed.push(b); labelBoxes.push(b); }
  if (hasYAxis) { const b = boxOf(originX + 9, 23, axisNames[1], 'start'); placed.push(b); labelBoxes.push(b); }
  function bestSpot([px, py], text, dx, dy, anchor, candidates) {
    let best = null;
    for (const [cx, cy, ca] of [[dx, dy, anchor], ...candidates]) {
      const b = boxOf(px + cx, py + cy, text, ca), cost = clashes(b);
      if (!best || cost < best.cost) best = { cost, b, spot: { x: px + cx, y: py + cy, anchor: ca, text } };
      if (cost === 0) break;
    }
    return best;
  }
  /** Places a label clear of strokes and earlier labels. When the full text has no clear spot and a
   * short form is given (the full value is also printed in HTML), the short form is used instead. */
  function place(at, text, dx, dy, anchor, candidates = labelCandidates, short) {
    let best = bestSpot(at, text, dx, dy, anchor, candidates);
    if (best.cost > 0 && short) { const alt = bestSpot(at, short, dx, dy, anchor, candidates); if (alt.cost < best.cost) best = alt; }
    placed.push(best.b); labelBoxes.push(best.b);
    return best.spot;
  }
  // The origin "0" sits below-left of the axes crossing unless a curve or arrow runs through it.
  const originLabel = hasXAxis && hasYAxis ? place([originX, originY], '0', -17, 19, 'start', [[-17, -6, 'start'], [5, 19, 'start'], [-23, 19, 'start'], [-23, -6, 'start'], [-17, 30, 'start'], [-12, 14, 'start'], [-36, 19, 'start'], [-36, -6, 'start'], [6, 36, 'start'], [-17, 40, 'start'], [6, 28, 'start'], [-30, 30, 'start'], [-38, -14, 'start'], [8, -20, 'start'], [-30, 44, 'start'], [-44, 22, 'start']]) : null;
  const pointLabels = points.map(p => p.label ? place(xy(p.at), p.label, p.dx ?? 8, p.dy ?? -8, p.anchor || 'start', labelCandidates, p.short) : null);
  const arrowLabels = arrows.map(a => a.label ? place(a.labelAt ? xy(a.labelAt) : xy(a.to), a.label, a.dx ?? 8, a.dy ?? -9, a.anchor || 'start') : null);
  const textLabels = texts.map(t => place(xy(t.at), t.text, t.dx ?? 0, t.dy ?? 0, t.anchor || 'start'));
  const gridBoxes = labelBoxes.map(b => [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]);
  return <div className="decomposition-plane" style={{ maxWidth: `${(24 * width / 300).toFixed(2)}rem` }}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <title>{label}</title>
      <defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="context-stroke" /></marker></defs>
      {xTicks.map(t => { const gx = xy([t, 0])[0]; return <g key={`x${t}`} className="decomposition-grid">{gridPieces(true, gx, 35, 35 + plotHeight, gridBoxes).map(([a, z]) => <line key={a} x1={gx} y1={a} x2={gx} y2={z} />)}{t !== 0 && <text x={gx} y={35 + plotHeight + 22} textAnchor="middle">{valueText(t)}</text>}</g>; })}
      {yTicks.map(t => { const gy = xy([0, t])[1]; return <g key={`y${t}`} className="decomposition-grid">{gridPieces(false, gy, left, left + plotWidth, gridBoxes).map(([a, z]) => <line key={a} x1={a} y1={gy} x2={z} y2={gy} />)}{t !== 0 && <text x={left - 8} y={gy + 4} textAnchor="end">{valueText(t)}</text>}</g>; })}
      <path className="decomposition-axis" d={`${hasXAxis ? `M${left - 10} ${originY}H${plotWidth + left + 12}` : ''}${hasYAxis ? `M${originX} ${plotHeight + 47}V25` : ''}`} />
      {hasXAxis && <text x={plotWidth + left + 15} y={originY - 4}>{axisNames[0]}</text>}{hasYAxis && <text x={originX + 9} y="23">{axisNames[1]}</text>}{originLabel && <text x={originLabel.x} y={originLabel.y} textAnchor={originLabel.anchor}>0</text>}
      {curves.map((curve, i) => <polyline key={i} points={curve.points.map(p => xy(p).join(',')).join(' ')} fill="none" stroke={decompositionColors[curve.kind || 'reference']} strokeWidth="2" strokeDasharray={curve.dash ?? (curve.kind === 'comparison' ? '6 4' : undefined)} />)}
      {segments.map((s, i) => { const start = xy(s.from), end = xy(s.to); return <line key={i} x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke={decompositionColors[s.kind || 'reference']} strokeWidth={s.width ?? 2} strokeDasharray={s.dash ?? (s.solid ? undefined : '2 4')} />; })}
      {rightAngles.map((r, i) => { const [a, b, c] = rightAnglePaths[i]; return <path key={i} d={`M${a.join(' ')}L${b.join(' ')}L${c.join(' ')}`} fill="none" stroke={decompositionColors[r.kind || 'reference']} strokeWidth="1.4" />; })}
      {arrows.map((a, i) => {
        const start = xy(a.from || [0, 0]), end = xy(a.to);
        const zero = Math.hypot(a.to[0] - (a.from?.[0] || 0), a.to[1] - (a.from?.[1] || 0)) < 1e-10;
        const labelPosition = a.labelAt ? xy(a.labelAt) : end;
        const color = decompositionColors[a.kind || 'current'];
        const spot = arrowLabels[i];
        return <g key={i}><line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke={color} strokeWidth={a.width ?? 2.5} strokeDasharray={a.dash ?? (a.kind === 'comparison' ? '6 4' : undefined)} markerEnd={zero ? undefined : `url(#${id})`} />{zero && <circle cx={end[0]} cy={end[1]} r="4" fill={color} />}{a.labelAt && <line x1={end[0]} y1={end[1]} x2={labelPosition[0]} y2={labelPosition[1]} stroke={color} strokeWidth="1" strokeDasharray="2 4" />}{spot && <text className="decomposition-label" x={spot.x} y={spot.y} textAnchor={spot.anchor}>{a.label}</text>}</g>;
      })}
      {points.map((p, i) => { const pos = xy(p.at), spot = pointLabels[i]; return <g key={i}><circle cx={pos[0]} cy={pos[1]} r="4" fill={decompositionColors[p.kind || 'current']} />{spot && <text className="decomposition-label" x={spot.x} y={spot.y} textAnchor={spot.anchor}>{spot.text}</text>}</g>; })}
      {texts.map((t, i) => { const spot = textLabels[i]; return <text key={i} className="decomposition-label" x={spot.x} y={spot.y} textAnchor={spot.anchor} style={t.kind ? { fill: decompositionColors[t.kind] } : undefined}>{t.text}</text>; })}
    </svg>
  </div>;
}

export function SuccessiveFactorMapsFigure() {
  const stages = [
    { label: 'Input x', vector: [1, 2], matrix: [[1, 0], [0, 1]], name: 'I: original coordinates' },
    { label: 'Cx', vector: [2, 2], matrix: [[2, 0], [0, 1]], name: 'C: stretch horizontal ×2' },
    { label: 'BCx', vector: [4, 2], matrix: [[1, 1], [0, 1]], name: 'B: add vertical into horizontal' }
  ];
  return <figure className="decomposition-inline" aria-label="An input followed through two successive matrix factors">
    <div className="decomposition-three">{stages.map((s, i) => <div key={s.label}><p>{i > 0 ? '→ ' : ''}{s.label} = {vectorText(s.vector)}</p><DecompositionPlane range={5} label={`${s.label} ${vectorText(s.vector)}; all panels have range −5 to 5.`} arrows={[{ to: s.vector, label: s.label }]} /><DecompositionMatrix values={s.matrix} label={s.name} /></div>)}</div>
    <figcaption>Equal coordinate scales show the actual intermediate vector. Each grid describes the operation leading into its panel; the rightmost factor acts first.</figcaption>
  </figure>;
}

export function TriangularDependencyFigure() {
  const id = useId().replace(/:/g, '');
  return <figure className="decomposition-inline" aria-label="Upper triangular zero cell removes the lower equation's dependency on x₁">
    <div className="decomposition-two"><DecompositionMatrix label="U and target b" values={[[2, 1, 5], [0, 1, 1]]} augmented mark={(i,j) => i === 1 && j === 0} />
      <svg className="decomposition-wiring" viewBox="0 0 320 230" role="img" aria-label="Solve x₂ = 1 first, then carry coefficient 1 upward to solve x₁ = 2."><defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="#edc267" /></marker></defs><circle cx="70" cy="55" r="24" /><text x="70" y="61" textAnchor="middle">x₁</text><circle cx="70" cy="172" r="24" /><text x="70" y="178" textAnchor="middle">x₂</text><path d="M70 148V84" markerEnd={`url(#${id})`} /><text x="87" y="120">×1</text><text x="112" y="61">2x₁ + 1 = 5</text><text x="112" y="85">x₁ = 2</text><text x="112" y="178">0x₁ + x₂ = 1</text><text x="112" y="202">x₂ = 1 first</text></svg></div>
    <figcaption>The selected zero cell removes one dependency. The upward edge carries an already known coordinate into the next equation.</figcaption>
  </figure>;
}

/* Four factor structures: where the zeros sit (3×3 cell grid) and what the factor does. */
function CellGrid({ cells, ones = false }) {
  return <g>{cells.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}><rect x={55 + j * 30} y={12 + i * 30} width="30" height="30" className={v ? 'decomposition-cell is-filled' : 'decomposition-cell'} />{ones && v ? <text x={70 + j * 30} y={32 + i * 30} textAnchor="middle">1</text> : null}</g>))}</g>;
}
export function FactorAnatomyFigure() {
  const id = useId().replace(/:/g, '');
  const arrow = `url(#${id})`;
  const marker = <defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="#edc267" /></marker></defs>;
  const rot = ([x, y]) => [x * Math.cos(Math.PI / 6) - y * Math.sin(Math.PI / 6), x * Math.sin(Math.PI / 6) + y * Math.cos(Math.PI / 6)];
  const square = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const toScreen = (origin, unit) => ([x, y]) => `${origin[0] + x * unit},${origin[1] - y * unit}`;
  const qMap = toScreen([95, 238], 58);
  const dMap = toScreen([40, 236], 45);
  const panels = [
    { name: 'Lower-triangular L', what: 'Solve x₁, then x₂, then x₃: each row needs only earlier unknowns.', cells: [[1, 0, 0], [1, 1, 0], [1, 1, 1]], action: <g>{[[35, 'x₁'], [100, 'x₂'], [165, 'x₃']].map(([x, t]) => <g key={t}><circle className="decomposition-node" cx={x} cy="210" r="17" /><text x={x} y="215" textAnchor="middle">{t}</text></g>)}<path className="decomposition-flow" d="M53 210H80M118 210H145" markerEnd={arrow} /><path className="decomposition-flow" d="M45 195Q100 140 155 195" markerEnd={arrow} /></g> },
    { name: 'Orthonormal Q', what: 'A rotation (or reflection): side lengths and right angles stay the same.', cells: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], action: <g><polygon points={square.map(qMap).join(' ')} className="decomposition-shape is-reference" /><polygon points={square.map(rot).map(qMap).join(' ')} className="decomposition-shape is-current" /><text x="124" y="256" textAnchor="middle">1</text><text x="160" y="214">1</text></g> },
    { name: 'Diagonal D', what: 'Each axis is scaled on its own; here σ₁ = 2 and σ₂ = 0.5.', cells: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], action: <g><polygon points={square.map(dMap).join(' ')} className="decomposition-shape is-reference" /><polygon points={[[0, 0], [2, 0], [2, .5], [0, .5]].map(dMap).join(' ')} className="decomposition-shape is-current" /><text x="85" y="254" textAnchor="middle">σ₁</text><text x="136" y="229">σ₂</text></g> },
    { name: 'Permutation P', what: 'One 1 in each row and column: equations change order, values do not.', cells: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], ones: true, action: <g>{[['eq 1', 'eq 2'], ['eq 2', 'eq 1'], ['eq 3', 'eq 3']].map(([left, right], i) => <g key={i}><text x="10" y={172 + i * 34}>{left}</text><text x="190" y={172 + i * 34} textAnchor="end">{right}</text></g>)}<path className="decomposition-flow" d="M52 167L144 201M52 201L144 167M52 235H144" markerEnd={arrow} /></g> }
  ];
  return <figure className="decomposition-inline" aria-label="Four factor structures as 3 by 3 cell grids, each with its action">
    <div className="decomposition-four">{panels.map(p => <div key={p.name}><p className="decomposition-panel-name">{p.name}</p><svg className="decomposition-anatomy" viewBox="0 0 200 217" role="img" aria-label={`${p.name}. ${p.what}`}>{marker}<CellGrid cells={p.cells} ones={p.ones} /><g transform="translate(0 -45)">{p.action}</g></svg><p className="decomposition-panel-note">{p.what}</p></div>)}</div>
    <figcaption>Filled cells may be nonzero; blank cells are zero. Pale outlines are the unit square before the factor acts; amber shapes are the result.</figcaption>
  </figure>;
}

export function TallQProjectionFigure() {
  const id = useId().replace(/:/g, '');
  const p3 = ([x, y, z]) => [60 + 110 * x + 60 * y, 220 - 40 * y - 110 * z];
  const pt = v => p3(v).join(' ');
  const plane = [[-.2, -.2, 0], [1.4, -.2, 0], [1.4, 1.4, 0], [-.2, 1.4, 0]];
  const b = [1.1, .8, 1], foot = [1.1, .8, 0];
  return <figure className="decomposition-inline" aria-label="A tall Q with two orthonormal columns spans a plane in three dimensions; QQᵀ sends b to its foot in that plane">
    <svg className="decomposition-tallq" viewBox="0 0 340 262" role="img" aria-label="Plane spanned by q₁ and q₂; b above the plane; QQᵀb is the foot of the perpendicular from b; the dotted residual is perpendicular to the plane.">
      <defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="context-stroke" /></marker></defs>
      <polygon points={plane.map(v => p3(v).join(',')).join(' ')} className="decomposition-plane-tint" />
      <line x1={p3([0, 0, 0])[0]} y1={p3([0, 0, 0])[1]} x2={p3(b)[0]} y2={p3(b)[1]} stroke="#ded5bf" strokeWidth="2.5" markerEnd={`url(#${id})`} />
      <line x1={p3([0, 0, 0])[0]} y1={p3([0, 0, 0])[1]} x2={p3(foot)[0]} y2={p3(foot)[1]} stroke="#97bfca" strokeWidth="2.5" strokeDasharray="6 4" markerEnd={`url(#${id})`} />
      <line x1={p3(b)[0]} y1={p3(b)[1] + 4} x2={p3(foot)[0]} y2={p3(foot)[1]} stroke="#ded5bf" strokeWidth="2" strokeDasharray="2 4" />
      <path d={`M${pt([1.1, .8, .12])}L${pt([1.0, .8, .12])}L${pt([1.0, .8, 0])}`} fill="none" stroke="#ded5bf" strokeWidth="1.4" />
      <line x1={p3([0, 0, 0])[0]} y1={p3([0, 0, 0])[1]} x2={p3([1, 0, 0])[0]} y2={p3([1, 0, 0])[1]} stroke="#edc267" strokeWidth="2.5" markerEnd={`url(#${id})`} />
      <line x1={p3([0, 0, 0])[0]} y1={p3([0, 0, 0])[1]} x2={p3([0, 1, 0])[0]} y2={p3([0, 1, 0])[1]} stroke="#edc267" strokeWidth="2.5" markerEnd={`url(#${id})`} />
      <path d={`M${pt([.15, 0, 0])}L${pt([.15, .15, 0])}L${pt([0, .15, 0])}`} fill="none" stroke="#edc267" strokeWidth="1.4" />
      <text className="decomposition-label" x={p3([1, 0, 0])[0] + 2} y={p3([1, 0, 0])[1] + 22}>q₁</text>
      <text className="decomposition-label" x={p3([0, 1, 0])[0] + 6} y={p3([0, 1, 0])[1] + 10}>q₂</text>
      <text className="decomposition-label" x={p3(b)[0] + 9} y={p3(b)[1] + 2}>b</text>
      <text className="decomposition-label" x={p3(foot)[0] - 21} y={p3(foot)[1] + 28} textAnchor="end">QQᵀb</text>
      <text className="decomposition-label" x={p3([1.1, .8, .5])[0] + 9} y={p3([1.1, .8, .5])[1] + 5}>r</text>
      <text className="decomposition-label" x="8" y="256">plane of q₁, q₂</text>
    </svg>
    <p>QᵀQ = I is the 2×2 table of dot products between the two columns: lengths 1, perpendicular. QQᵀ is 3×3: it keeps the part of b in the plane and drops the perpendicular part r, so QQᵀ ≠ I.</p>
    <figcaption>Amber: the two orthonormal columns. Pale: b, which leaves the plane. Dashed cyan: its foot QQᵀb. Dotted: the perpendicular remainder r = b − QQᵀb.</figcaption>
  </figure>;
}

export function RowEliminationFigure() {
  return <figure className="decomposition-inline" aria-label="Row 2 minus two times row 1 removes the coefficient 4, including the target contribution 10">
    <div className="decomposition-three"><DecompositionMatrix label="Before [A | b]" values={[[2,1,5],[4,3,11]]} augmented mark={(i,j) => i === 1 && j === 0} /><div><svg className="decomposition-wiring" viewBox="0 0 320 150" role="img" aria-label="Each first-row entry contributes twice to the subtraction: coefficients 4 and 2 and target 10."><text x="160" y="24" textAnchor="middle">2 × row 1</text>{[4,2,10].map((v,i) => <g key={i}><path d={`M${55+i*105} 42V100`} /><path d={`M${49+i*105} 91L${55+i*105} 101L${61+i*105} 91`} /><text x={55+i*105} y="133" textAnchor="middle">−{v}</text></g>)}</svg><p>Subtract (4,2,10) from (4,3,11).</p></div><DecompositionMatrix label="After [U | y]" values={[[2,1,5],[0,1,1]]} augmented mark={(i,j) => i === 1} /></div>
    <figcaption>Targets take the same row operation as coefficients. L stores the multiplier 2 so the original second row can be reconstructed.</figcaption>
  </figure>;
}

function clipLine([a, b, c], [x0, x1], [y0, y1]) {
  const found = [];
  const add = (x, y) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !found.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-9)) found.push([x, y]); };
  if (Math.abs(b) > 1e-12) { add(x0, (c - a * x0) / b); add(x1, (c - a * x1) / b); }
  if (Math.abs(a) > 1e-12) { add((c - b * y0) / a, y0); add((c - b * y1) / a, y1); }
  return found.length >= 2 ? found.slice(0, 2).sort((p, q) => p[0] - q[0] || p[1] - q[1]) : null;
}
function signedTerm(coefficient, name, first) {
  if (coefficient === 0) return first ? '' : '';
  const size = Math.abs(coefficient), sign = coefficient < 0 ? '−' : '+';
  const body = `${size === 1 ? '' : valueText(size)}${name}`;
  return first ? `${coefficient < 0 ? '−' : ''}${body}` : ` ${sign} ${body}`;
}
export function equationText([a, b, c]) {
  if (a === 0 && b === 0) return `0 = ${valueText(c)}`;
  const left = `${signedTerm(a, 'x₁', true)}${signedTerm(b, 'x₂', a === 0)}`;
  return `${left} = ${valueText(c)}`;
}
/** The current two equations as lines in the (x₁, x₂) plane, at equal scale. */
export function EquationLinesDrawing({ rows, solution }) {
  const domain = { x: [-2, 4], y: [-2, 4] };
  const styles = [{ kind: 'reference', solid: true, dash: undefined, width: 2.5 }, { kind: 'comparison', dash: '7 5', width: 2.5 }];
  const segments = [], texts = [];
  rows.forEach((row, i) => {
    const ends = clipLine(row, domain.x, domain.y);
    if (!ends) return;
    segments.push({ from: ends[0], to: ends[1], ...styles[i] });
    const end = i === 0 ? ends[1] : ends[0];
    texts.push({ at: end, text: `row ${i + 1}`, kind: styles[i].kind, anchor: i === 0 ? 'end' : 'start', dx: i === 0 ? -6 : 6, dy: end[1] > 3.5 ? 18 : -8 });
  });
  const description = rows.map((row, i) => `current row ${i + 1}: ${equationText(row)}`).join('; ');
  return <DecompositionPlane domain={domain} tickStep={1} axisNames={['x₁', 'x₂']} label={`Equations as lines. ${description}.${solution ? ` They meet at ${vectorText(solution)}.` : ''}`} segments={segments} texts={texts} points={solution ? [{ at: solution, label: vectorText(solution), short: 'x', dx: 8, dy: solution[1] > 3 ? 20 : -10, anchor: solution[0] > 2 ? 'end' : 'start' }] : []} />;
}

export function QrGeometryDrawing({ model = qrGeometry(), live = false }) {
  const domain = live ? { x: [-2.2, 2.2], y: [-2.2, 2.2] } : { x: [-.5, 1.5], y: [-1, 1.5] };
  const q2 = model.secondUnit;
  const arrows = [
    { to: model.firstColumn, label: 'a₁', kind: 'reference', width: 5, dx: 8, dy: -6 },
    { to: model.secondColumn, label: 'a₂', kind: 'reference', width: 5, dx: 8, dy: 18 },
    { to: model.firstUnit, label: 'q₁', anchor: 'end', dx: -10, dy: -8, width: 3.5 },
    ...(q2 ? [{ to: q2, label: 'q₂', anchor: 'start', dx: 8, dy: 18, width: 3.5 }] : []),
    { to: model.projection, label: 'p', kind: 'comparison', width: 2.2, dx: 10, dy: 14 }
  ];
  return <>
    <DecompositionPlane domain={domain} tickStep={live ? 1 : .5} label={`First column a₁ = (1, 1); second column a₂ ${vectorText(model.secondColumn)}; parallel piece p ${vectorText(model.projection)}; remainder r ${vectorText(model.perpendicular)}${q2 ? `; unit columns q₁ ${vectorText(model.firstUnit)} and q₂ ${vectorText(q2)}` : '; no second unit column'}.`}
      segments={[{ from: model.projection, to: model.secondColumn, kind: 'reference', width: 2.2 }]}
      arrows={arrows}
      texts={model.remainingNorm > .15 ? [{ at: model.projection.map((v, i) => (v + model.secondColumn[i]) / 2), text: 'r', dx: 7, dy: -6 }] : []}
      rightAngles={q2 ? [{ at: [0, 0], u: model.firstUnit, v: q2, size: .18, kind: 'current' }] : []} />
    <p>{!live && 'q₁ = a₁/‖a₁‖ = (1,1)/√2 ≈ (0.707, 0.707); '}a₂ = {vectorText(model.secondColumn)}; parallel piece p = (q₁·a₂)q₁ = {vectorText(model.projection)}; remainder r = a₂ − p = {vectorText(model.perpendicular)}{live && `, length ${valueText(model.remainingNorm)}`}{q2 ? `; q₂ = r/‖r‖ = ${live ? '' : '(1,−1)/√2 ≈ '}${vectorText(q2)}.` : '; no q₂.'}</p>
  </>;
}
export function QrColumnGeometryFigure() {
  const r = Math.SQRT1_2;
  return <figure className="decomposition-inline" aria-label="A column split into its shared direction and new perpendicular remainder, then the two unit columns q₁ and q₂">
    <div className="decomposition-two"><div><QrGeometryDrawing /></div>
      <div><DecompositionMatrix label="R: coordinates of each column" values={[['√2', '1/√2'], [0, '1/√2']]} rows={['along q₁', 'along q₂']} columns={['a₁', 'a₂']} mark={(i, j) => j === 1} /><p>Column a₂ of R reads: 1/√2 along q₁ (that is p, numerically {valueText(r)}) plus 1/√2 along q₂ (the length of r). Column a₁ needs no q₂, so the lower-left cell is 0.</p></div></div>
    <figcaption>Pale: the original columns a₁ and a₂. Dashed cyan: the parallel piece p on the a₁ line. Dotted: the remainder r. Amber: the unit columns q₁ and q₂ that QR returns, at a right angle.</figcaption>
  </figure>;
}

export function LeastSquaresGeometryFigure() {
  return <figure className="decomposition-inline" aria-label="Closest prediction p = (1, 1) and perpendicular residual r = (1, −1) for target b = (2, 0)">
    <DecompositionPlane range={3} label="The line y = x is the allowed prediction span. Target b = (2, 0), perpendicular foot p = (1, 1), residual from p to b. An allowed change reaches (1.5, 1.5)." segments={[{from:[-2,-2],to:[2,2],solid:true,kind:'comparison'},{from:[1,1],to:[2,0]},{from:[1,1],to:[1.5,1.5]},{from:[1.1,.9],to:[1.2,1]},{from:[1.2,1],to:[1.1,1.1]}]} arrows={[{to:[2,0],label:'b',dy:21},{to:[1,1],label:'p',dx:-17,anchor:'end'}]} points={[{at:[1.5,1.5],label:'p+d'}]} />
    <p>Prediction span: multiples of (1,1). p=(1,1), r=(1,−1), d=(.5,.5). Their perpendicular lengths give ‖r−d‖² = 2 + .5 = 2.5.</p>
    <figcaption>This is an exact two-dimensional analogue; the actual four-observation fit below lives in a four-dimensional observation space.</figcaption>
  </figure>;
}

function ScatterPlot({ label, data, xRange, yRange, line, residual = false, xLabel, yLabel, pointLabels = false }) {
  const mapX = x => 48 + (x-xRange[0])/(xRange[1]-xRange[0])*252;
  const mapY = y => 245 - (y-yRange[0])/(yRange[1]-yRange[0])*202;
  return <svg className="decomposition-scatter" viewBox="0 0 340 310" role="img" aria-label={label}><title>{label}</title><path className="decomposition-axis" d="M48 35V245H308" />
    {[0,.5,1].map(t => <g key={t}><text x={48+t*252} y="268" textAnchor="middle">{valueText(xRange[0]+t*(xRange[1]-xRange[0]))}</text><text x="40" y={245-t*202+4} textAnchor="end">{valueText(yRange[0]+t*(yRange[1]-yRange[0]))}</text></g>)}
    <text x="170" y="294" textAnchor="middle">{xLabel}</text><text x="48" y="22">{yLabel}</text>
    {residual && <line className="decomposition-axis" x1="48" x2="300" y1={mapY(0)} y2={mapY(0)} />}
    {line && <line x1={mapX(xRange[0])} y1={mapY(line(xRange[0]))} x2={mapX(xRange[1])} y2={mapY(line(xRange[1]))} stroke={decompositionColors.comparison} strokeWidth="2" strokeDasharray="6 4" />}
    {data.map((p,i) => <g key={i}>{residual && p.stem && <line x1={mapX(p.x)} x2={mapX(p.x)} y1={mapY(0)} y2={mapY(p.y)} stroke={decompositionColors.reference} strokeWidth="2" strokeDasharray="2 4" />}<circle cx={mapX(p.x)} cy={mapY(p.y)} r="3.5" fill={decompositionColors.current} />{pointLabels && <text x={mapX(p.x)+8} y={mapY(p.y)+(p.y < 0 ? 18 : -8)}>{valueText(p.y)}</text>}</g>)}
  </svg>;
}
export function FourPointFitFigure() {
  const data=[.1,1,2.2,2.9].map((y,x) => ({x,y,prediction:.11+.96*x}));
  return <figure className="decomposition-inline" aria-label="Four measurements with fitted line and separate magnified residual strip"><div className="decomposition-two"><ScatterPlot label="Time 0 to 3, observations .1, 1, 2.2, 2.9 and fitted line .11 + .96t" data={data} xRange={[-.3,3.3]} yRange={[-.3,3.3]} xLabel="time t" yLabel="measurement" line={x => .11+.96*x} /><ScatterPlot label="Vertical residuals −.01, −.07, .17, −.09 drawn as stems from zero; residual scale differs from measurement scale" data={data.map(p => ({x:p.x,y:p.y-p.prediction,stem:true}))} xRange={[-.3,3.3]} yRange={[-.2,.2]} xLabel="time t" yLabel="residual" residual pointLabels /></div><p>Fitted values (.11,1.07,2.03,2.99); residuals (−.01,−.07,.17,−.09); squared residual sum .042.</p><figcaption>Constructed observations. On the left the residuals are too small to see at the measurement scale; on the right each one is a dotted stem from zero on its own, magnified axis, so its sign and size are visible.</figcaption></figure>;
}

export function HouseholderGeometryFigure() {
  return <figure className="decomposition-inline" aria-label="Reflect the column (3, 4) in the line 2x + y = 0 to (−5, 0)"><div className="decomposition-two"><DecompositionPlane range={6} label="Equal-scale reflection: input (3, 4), mirror 2x + y = 0, unit normal (2, 1)/√5, output (−5, 0)" segments={[{from:[-2.5,5],to:[2.5,-5],kind:'comparison',solid:true},{from:[3,4],to:[-5,0]}]} arrows={[{to:[3,4],label:'a'},{to:[-5,0],label:'Ha',kind:'comparison',dy:22},{to:[2/Math.sqrt(5),1/Math.sqrt(5)],label:'v',kind:'reference',dx:10,dy:16}]} /><div><DecompositionMatrix label="Column before / after" values={[[3,-5],[4,0]]} columns={['a','Ha']} mark={(i,j) => i===1&&j===1} /><DecompositionMatrix label="Trailing block to update with H" values={[[3,1],[4,2],[0,1]]} mark={(i,j)=>i>=0&&j>=0} /><p>Mirror: 2x+y=0. Normal v=(2,1)/√5. Both column lengths are 5; the target first entry uses the opposite sign.</p></div></div><figcaption>The dotted connector crosses the mirror perpendicularly. The trailing-column grid locates where the same reflection acts during QR.</figcaption></figure>;
}

export function QrShapeFigure() {
  const q=[[.5,-3/Math.sqrt(20),.5,-1/Math.sqrt(20)],[.5,-1/Math.sqrt(20),-.5,3/Math.sqrt(20)],[.5,1/Math.sqrt(20),-.5,-3/Math.sqrt(20)],[.5,3/Math.sqrt(20),.5,1/Math.sqrt(20)]];
  const r=[[2,3],[0,Math.sqrt(5)],[0,0],[0,0]];
  return <figure className="decomposition-inline" aria-label="Same four-by-two design under full and reduced QR"><div className="decomposition-shape-row"><DecompositionMatrix label="Full Q · 4×4" values={q} mark={(i,j)=>j<2} /><DecompositionMatrix label="Full R · 4×2" values={r} mark={(i,j)=>i>=2} /></div><div className="decomposition-shape-row"><DecompositionMatrix label="Reduced Q · 4×2" values={q.map(row=>row.slice(0,2))} /><DecompositionMatrix label="Reduced R · 2×2" values={r.slice(0,2)} /></div><p>Both products recover A with rows (1,0),(1,1),(1,2),(1,3). The full Q's last two columns describe remaining output directions; their R rows are zero. Reduced Q keeps the prediction-space columns.</p><figcaption>Actual matching cell sizes show the omitted columns and rows. Signs are one valid QR convention; table values are rounded.</figcaption></figure>;
}

export function NorrisCalibrationFigure() {
  const line=x=>norris.coefficients[0]+norris.coefficients[1]*x;
  return <figure className="decomposition-inline" aria-label="All 36 observed NIST/customer readings and computed fit residuals"><div className="decomposition-two"><ScatterPlot label="NIST reading horizontally; customer reading vertically; all 36 actual observations and fitted line" data={norris.points} xRange={[-30,1030]} yRange={[-30,1030]} line={line} xLabel="NIST reading" yLabel="customer reading" /><ScatterPlot label="Customer minus fitted customer residual against NIST reading; all 36 computed residuals, scale −3 to 3" data={norris.points.map(p=>({x:p.x,y:p.residual}))} xRange={[-30,1030]} yRange={[-3,3]} xLabel="NIST reading" yLabel="residual" residual /></div><figcaption>{norris.attribution} All 36 points derive from the same complete canonical program; residual and measurement plots have different vertical scales.</figcaption></figure>;
}

export function CholeskyEntriesFigure() {
  const steps = [
    { cell: [0, 0], row: 'L row 1', column: 'Lᵀ column 1', first: ['a', '0'], second: ['a', '0'], products: ['a·a', '0·0'], equation: 'a² + 0 = 4, so a = 2', known: [[2, 0], ['b', 'c']] },
    { cell: [1, 0], row: 'L row 2', column: 'Lᵀ column 1', first: ['b', 'c'], second: ['2', '0'], products: ['2b', 'c·0'], equation: '2b + 0 = 2, so b = 1', known: [[2, 0], [1, 'c']] },
    { cell: [1, 1], row: 'L row 2', column: 'Lᵀ column 2', first: ['1', 'c'], second: ['1', 'c'], products: ['1·1', 'c·c'], equation: '1 + c² = 2, so c = 1', known: [[2, 0], [1, 1]] }
  ];
  return <figure className="decomposition-inline" aria-label="Lower factor entries construct the covariance through three dot products, solved one entry at a time"><div className="decomposition-three">{steps.map((s, k) => <div key={k}>
    <DecompositionMatrix label={`Step ${k + 1}: C${['₁', '₂'][s.cell[0]]}${['₁', '₂'][s.cell[1]]}`} values={[[4, 2], [2, 2]]} mark={(i, j) => i === s.cell[0] && j === s.cell[1]} />
    <svg className="decomposition-wiring decomposition-operands" viewBox="0 0 220 188" role="img" aria-label={`${s.row} (${s.first.join(', ')}) times ${s.column} (${s.second.join(', ')}): ${s.equation}.`}>
      <text x="6" y="26">{s.row}</text><text x="6" y="70">{s.column.replace(' column', ' col')}</text>
      {[0, 1].map(j => <g key={j}><text className="decomposition-operand" x={140 + 56 * j} y="26" textAnchor="middle">{s.first[j]}</text><text className="decomposition-operand" x={140 + 56 * j} y="70" textAnchor="middle">{s.second[j]}</text><path d={`M${140 + 56 * j} 80V104`} /><text x={140 + 56 * j} y="126" textAnchor="middle">{s.products[j]}</text><path d={`M${140 + 56 * j} 136L168 158`} /></g>)}
      <text x="168" y="174" textAnchor="middle">sum</text>
    </svg>
    <p>{s.equation}.</p>
    <DecompositionMatrix label="L so far" values={s.known} mark={(i, j) => i === s.cell[0] && j === s.cell[1]} />
  </div>)}</div><figcaption>Each selected C cell is L row i dotted with Lᵀ column j (which is L row j). Letters are entries not yet solved; each step uses only entries found before it. The last step removes the already accounted b² = 1 before taking a square root.</figcaption></figure>;
}

export function SharedVariationFigure() {
  const id=useId().replace(/:/g,'');
  return <figure className="decomposition-inline" aria-label="Independent sources z₁ and z₂ wire into x₁ = 2z₁ and x₂ = z₁ + z₂">
    <svg className="decomposition-wiring" viewBox="0 0 400 230" role="img" aria-label="z₁ branches with weights 2 and 1 into x₁ and x₂; z₂ supplies only x₂ with weight 1"><defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="#edc267" /></marker></defs>{[[70,55,'z₁'],[70,180,'z₂'],[325,55,'x₁'],[325,180,'x₂']].map(([x,y,label])=><g key={label}><circle cx={x} cy={y} r="24" /><text x={x} y={y+6} textAnchor="middle">{label}</text></g>)}<path d="M94 55H298M91 70L302 166M94 180H298" markerEnd={`url(#${id})`} /><text x="190" y="43">×2</text><text x="210" y="115">×1</text><text x="190" y="169">×1</text></svg>
    <div className="decomposition-two"><DecompositionMatrix label="L: source-to-output coefficients" values={[[2,0],[1,1]]} columns={['z₁','z₂']} rows={['x₁','x₂']} /><DecompositionMatrix label="C: output covariance" values={[[4,2],[2,2]]} rows={['x₁','x₂']} columns={['x₁','x₂']} mark={(i,j)=>i!==j} /></div><figcaption>Zero-mean, unit-variance, uncorrelated inputs. The shared z₁ branch supplies covariance 2; these connections are not observed samples.</figcaption>
  </figure>;
}

export function WhiteningGeometryFigure() {
  const circle=circlePoints(), lower=[[2,0],[1,1]];
  return <figure className="decomposition-inline" aria-label="Solve Ly = x to move from correlated coordinates to independent coordinates"><div className="decomposition-two"><div><p>Original coordinates · x=(2,2)</p><DecompositionPlane range={3} label="L maps the unit circle to an ellipse. Original x = (2, 2), ordinary squared length 8." curves={[{points:circle.map(p=>apply2(lower,p)),kind:'comparison'}]} arrows={[{to:[2,2],label:'x'}]} /></div><div><p>Whitened coordinates · y=(1,1)</p><DecompositionPlane range={3} label="After solving Ly = x, the ellipse becomes a unit circle and y = (1, 1) has squared length 2." curves={[{points:circle,kind:'comparison'}]} arrows={[{to:[1,1],label:'y'}]} /></div></div><figcaption>Both panels use equal [−3,3] scales. The outlines are exact linear geometry, not probability contours; squared distances are 8 before and 2 after the coordinate solve.</figcaption></figure>;
}

export function SvdStagesDrawing({ input, rotated, scaled, output, right, left, singular, range=5 }) {
  const circle=circlePoints();
  const diagonal=[[singular[0],0],[0,singular[1]]];
  const stages=[
    {name:'x · input coordinates',v:input,curve:circle,basis:[right.map(r=>r[0]),right.map(r=>r[1])],short:'x'},
    {name:'c = Vᵀx · singular coordinates',v:rotated,curve:circle,basis:[[1,0],[0,1]],short:'c'},
    {name:'ΣVᵀx · independent stretches',v:scaled,curve:circle.map(p=>apply2(diagonal,p)),basis:[[singular[0],0],[0,singular[1]]],short:'Σc'},
    {name:'UΣVᵀx · output coordinates',v:output,curve:circle.map(p=>apply2(left,apply2(diagonal,p))),basis:[left.map(r=>r[0]*singular[0]),left.map(r=>r[1]*singular[1])],short:'Ax'}
  ];
  return <div className="decomposition-stage-grid">{stages.map((s,i)=><div key={s.name}><p>{s.name}</p><DecompositionPlane range={range} label={`${s.name}: ${vectorText(s.v)}; same domain throughout.`} curves={[{points:s.curve,kind:'reference'}]} arrows={[
    {to:s.basis[0],label:i===0?'v₁':i===1?'unit₁':i===2?'σ₁':'σ₁u₁',kind:'comparison',labelAt:i===0?s.basis[0].map(v=>v*2.2):i===1?[1.8,-.8]:undefined,dx:i<2?0:-10,dy:i<2?0:19,anchor:i<2?'middle':'end'},
    {to:s.basis[1],label:i===0?'v₂':i===1?'unit₂':i===2?'σ₂':'σ₂u₂',kind:'reference',labelAt:i===0?s.basis[1].map(v=>v*2.2):i===1?[-.8,1.8]:undefined,dx:i<2?0:10,dy:i<2?0:19,anchor:i<2?'middle':'start'},
    {to:s.v,label:s.short,labelAt:i<2?[range*.8,range*.75]:undefined,dx:i<2?0:8,dy:i<2?0:-15,anchor:i<2?'middle':'start'}
  ]} /><p>{vectorText(s.v)}</p>{i===1&&<p>unit₁ and unit₂ are length-1 coordinate arrows; c carries this input's actual coordinates.</p>}{i===2&&<p>σ₁ and σ₂ mark the lengths of those unit arrows after stretching.</p>}</div>)}</div>;
}
export function SvdAnatomyFigure() {
  const s=Math.SQRT1_2, basis=[[s,s],[s,-s]];
  return <figure className="decomposition-inline" aria-label="Trace x = (1, 0) through V transpose, stretches 4 and 2 and U to output (3, 1)"><SvdStagesDrawing input={[1,0]} rotated={[s,s]} scaled={[4*s,2*s]} output={[3,1]} right={basis} left={basis} singular={[4,2]} /><figcaption>Same physical scale in all four panels. Reference circles become ellipses; full traced input/output values are carried below each drawing.</figcaption></figure>;
}

export function SvdShapeFigure() {
  const s=Math.SQRT1_2, square=[[s,s],[s,-s]], tall=[[s,s,0],[s,-s,0],[0,0,1]];
  return <figure className="decomposition-inline" aria-label="Tall and wide full SVD factors with rectangular stretch tables"><div className="decomposition-shape-row"><DecompositionMatrix label="Tall U · 3×3" values={tall} /><DecompositionMatrix label="Σ · 3×2" values={[[4,0],[0,2],[0,0]]} mark={(i,j)=>i===2} /><DecompositionMatrix label="Vᵀ · 2×2" values={square} /></div><div className="decomposition-shape-row"><DecompositionMatrix label="Wide U · 2×2" values={square} /><DecompositionMatrix label="Σ · 2×3" values={[[4,0,0],[0,2,0]]} mark={(i,j)=>j===2} /><DecompositionMatrix label="Vᵀ · 3×3" values={tall} /></div><p>Tall product has rows (3,1),(1,3),(0,0). Wide product has rows (3,1,0),(1,3,0). The extra output coordinate is unreachable in the tall map; the extra input coordinate is lost in the wide map.</p><figcaption>All factor grids use the same cell size. Selected zero rows/columns expose the rectangular space; thin factors retain two singular pairs.</figcaption></figure>;
}

export function SingularOuterActionFigure() {
  const s=Math.SQRT1_2;
  const terms=[
    {index:'₁',sigma:4,v:[s,s],out:[2,2],outText:'(2, 2)',grid:[[2,2],[2,2]],xLabel:{dx:0,dy:22,anchor:'middle'},vLabel:{dx:10,dy:16,anchor:'start'},outLabel:{dx:-6,dy:-12,anchor:'end'}},
    {index:'₂',sigma:2,v:[s,-s],out:[1,-1],outText:'(1, −1)',grid:[[1,-1],[-1,1]],xLabel:{dx:0,dy:-14,anchor:'middle'},vLabel:{dx:-12,dy:16,anchor:'end'},outLabel:{dx:0,dy:24,anchor:'middle'}}
  ];
  return <figure className="decomposition-inline" aria-label="Each rank-one term reads one input coordinate and places it along an output direction"><div className="decomposition-two">{terms.map((t,i)=><div key={t.index}><DecompositionPlane range={3} label={`Term ${i+1}: input x = (1, 0) has coordinate 1/√2 along v${t.index}; stretch ${t.sigma}; output ${t.outText}.`} arrows={[{to:[1,0],label:'x',kind:'reference',...t.xLabel},{to:t.v,label:`v${t.index}`,kind:'comparison',...t.vLabel},{to:t.out,label:`σ${t.index}u${t.index}v${t.index}ᵀx`,...t.outLabel}]} /><p>v{t.index}ᵀx = 1/√2; σ{t.index} = {t.sigma}; σ{t.index}u{t.index}v{t.index}ᵀx = {t.outText}</p><DecompositionMatrix label={`σ${t.index}u${t.index}v${t.index}ᵀ`} values={t.grid} /></div>)}</div><p>The arrows and grids add to Ax=(3,1) and A=[[3,1],[1,3]]. Keeping only the first pair produces (2,2); the lost connector is (1,−1), with length √2.</p><figcaption>Both terms retain equal [−3,3] scales and their signed cell values. Pale: the input x. Dashed cyan: the input direction vᵢ. Amber: the term's output. A rank-one term performs a dot product, one scale and one output placement.</figcaption></figure>;
}

export function TwoColumnJacobiFigure() {
  const s=Math.sqrt(2);
  return <figure className="decomposition-inline" aria-label="A 45-degree right rotation makes the two columns perpendicular"><div className="decomposition-two"><div><p>Before · column dot product 6</p><DecompositionPlane range={5} label="Before: columns p = (3, 1) and q = (1, 3) have squared lengths 10 and inner product 6." arrows={[{to:[3,1],label:'p'},{to:[1,3],label:'q',kind:'comparison'}]} /><DecompositionMatrix label="A" values={[[3,1],[1,3]]} /></div><div><p>After · column dot product 0</p><DecompositionPlane range={5} label="After a signed 45-degree rotation: p′ = (√2, −√2) and q′ = (2√2, 2√2), lengths 2 and 4." arrows={[{to:[s,-s],label:'p′'},{to:[2*s,2*s],label:'q′',kind:'comparison'}]} /><DecompositionMatrix label="A J · lengths 2, 4 before sorting" values={[[s,2*s],[-s,2*s]]} /></div></div><figcaption>Equal scales preserve lengths. J uses p′=cp−sq, q′=sp+cq with c=s=1/√2. Sorting the column lengths later also reorders the tracked right directions.</figcaption></figure>;
}

export function SingularValueBars({ singular, retained=2, logarithmic=false }) {
  return <svg className="decomposition-spectrum" viewBox="0 0 360 180" role="img" aria-label={logarithmic?'Logarithmic singular values 1 and 10⁻⁸; zero is not represented on this logarithmic axis.':`Singular values ${singular.join(', ')}; retained count ${retained}.`}><title>{logarithmic?'Singular values on a base-10 logarithmic axis':'Singular-value budget'}</title><path className="decomposition-axis" d="M55 35V130H310" />{(logarithmic?[0,-4,-8]:[0,1.5,3]).map(t=><g key={t}><line className="decomposition-grid" x1="55" x2="310" y1={logarithmic?35-t/8*95:130-t/3*95} y2={logarithmic?35-t/8*95:130-t/3*95} /><text x="45" y={(logarithmic?35-t/8*95:130-t/3*95)+4} textAnchor="end">{logarithmic?powerOfTen(t):t}</text></g>)}{singular.map((value,i)=>{const y=logarithmic?35-Math.log10(value)/8*95:130-value/3*95;return <g key={i}><line x1={130+i*100} x2={130+i*100} y1={logarithmic?130:130} y2={y} stroke={decompositionColors[i<retained?'current':'comparison']} strokeWidth="18" strokeDasharray={i<retained?undefined:'4 3'} /><circle cx={130+i*100} cy={y} r="5" fill={decompositionColors[i<retained?'current':'comparison']} /><text x={130+i*100} y="156" textAnchor="middle">σ{['₁','₂'][i]}</text></g>;})}</svg>;
}
export function WeakDirectionFigure() {
  return <figure className="decomposition-inline" aria-label="Tiny singular value amplifies a tiny target change"><div className="decomposition-two"><SingularValueBars singular={[1,1e-8]} logarithmic /><div><DecompositionMatrix label="A: independent scales" values={[[1,0],[0,'10⁻⁸']]} /><DecompositionMatrix label="Target / solution, before then after" values={[[1,'10⁻⁸',1,1],[1,'2×10⁻⁸',1,2]]} columns={['b₁','b₂','x₁','x₂']} /><p>Changing b₂ by 10⁻⁸ changes x₂ by 1. Condition number 10⁸; normal-equation coefficient condition number 10¹⁶.</p></div></div><figcaption>The singular axis is logarithmic and labelled in powers of 10. A zero scale requires a separate null label; log(0) is never drawn.</figcaption></figure>;
}

/** A drawable stand-in for diag(1, 10⁻⁸): diag(1, 0.1) at equal scale. */
export function ConditioningGeometryFigure() {
  const circle = circlePoints(), ellipse = circle.map(([x, y]) => [x, .1 * y]);
  return <figure className="decomposition-inline" aria-label="The unit circle of solution changes maps to a flat ellipse of target changes; solving backward stretches the flat direction by 10">
    <div className="decomposition-two">
      <div><p>Solution changes δx</p><DecompositionPlane range={1.25} tickStep={.5} axisNames={['x₁', 'x₂']} label="Unit circle of solution changes. Amber δx = (0, 1) has length 1; dashed cyan δx′ = (0.1, 0) has length 0.1." curves={[{ points: circle, kind: 'reference' }]} arrows={[{ to: [0, 1], label: 'δx', dx: 8, dy: 4 }, { to: [.1, 0], label: 'δx′', kind: 'comparison', dx: 4, dy: 20 }]} /></div>
      <div><p>Target changes δb = A δx</p><DecompositionPlane range={1.25} tickStep={.5} axisNames={['b₁', 'b₂']} label="The circle's image under diag(1, 0.1) is a flat ellipse. Amber δb = (0, 0.1) and dashed cyan δb′ = (0.1, 0) both have length 0.1." curves={[{ points: ellipse, kind: 'reference' }]} arrows={[{ to: [0, .1], label: 'δb', dx: -6, dy: -10, anchor: 'end' }, { to: [.1, 0], label: 'δb′', kind: 'comparison', dx: 4, dy: 22 }]} /></div>
    </div>
    <p>Both target changes have length 0.1. Solving backward divides by the stretch along each axis: δb′ along the long axis returns δx′ of length 0.1, but δb along the flat axis returns δx of length 1, ten times larger.</p>
    <figcaption>Drawn to scale with a stand-in ratio 1 : 0.1, so κ = 10. The section's matrix diag(1, 10⁻⁸) has ratio 1 : 10⁻⁸, whose ellipse would be thinner than a pixel; the same picture then multiplies the flat-axis change by 10⁸.</figcaption>
  </figure>;
}

export function MinimumNormFigure() {
  return <figure className="decomposition-inline" aria-label="The line x₁ + x₂ = 2 is tangent to the smallest origin-centred circle at (1, 1)"><DecompositionPlane range={3} label="All solutions lie on x₁ + x₂ = 2. Circle of radius √2 touches (1, 1); solution (2, 0) has greater length 2." curves={[{points:circlePoints(Math.sqrt(2)),kind:'reference'}]} segments={[{from:[-1,3],to:[3,-1],kind:'comparison',solid:true}]} arrows={[{to:[1,1],label:'x*',dx:-10,anchor:'end'}]} points={[{at:[2,0],label:'(2,0)',dy:22}]} /><p>All coefficient pairs on the line give the same observable sum 2. The orthogonal foot (1,1) has squared length 2; (2,0) has squared length 4.</p><figcaption>Equal axis scales preserve the perpendicular/tangent geometry. Nullspace changes move along the line without changing the fitted observations.</figcaption></figure>;
}

/** Medians printed by the backwardStability program (200 seeded 6×2 matrices, κ = 10⁶, NumPy 2.4.4). */
export const backwardStabilityMedians = [
  { tan: '0', qr: 3e-11, qrEstimate: 1e-10, normal: 2e-5 },
  { tan: '10⁻³', qr: 7e-9, qrEstimate: 1e-7, normal: 2e-5 },
  { tan: '1', qr: 7e-6, qrEstimate: 1e-4, normal: 2e-5 }
];
export function BackwardStabilityFigure() {
  const top = 30, bottom = 190, low = -12, high = -3;
  const y = value => bottom - (Math.log10(value) - low) / (high - low) * (bottom - top);
  const normalEstimate = 1e-4;
  return <figure className="decomposition-inline" aria-label="Median relative errors of QR and normal-equation least-squares solves at three residual angles">
    <svg className="decomposition-spectrum decomposition-errors" viewBox="0 0 380 250" role="img" aria-label={`Log-scale median relative errors. ${backwardStabilityMedians.map(m => `tan θ = ${m.tan}: QR ${scientificText(m.qr)}, normal equations ${scientificText(m.normal)}`).join('; ')}.`}>
      <title>Median relative error, QR versus normal equations</title>
      <path className="decomposition-axis" d={`M60 ${top - 6}V${bottom}H372`} />
      {/* The top grid line stops short of the κ²u label just below it. */}{[-12, -9, -6, -3].map(e => <g key={e}><line className="decomposition-grid" x1="60" x2={e === -3 ? 334 : 372} y1={y(10 ** e)} y2={y(10 ** e)} /><text x="52" y={y(10 ** e) + 5} textAnchor="end">{powerOfTen(e)}</text></g>)}
      <line x1="60" x2="372" y1={y(normalEstimate)} y2={y(normalEstimate)} stroke="#97bfca" strokeWidth="1.2" strokeDasharray="2 4" />
      <text x="370" y={y(normalEstimate) - 7} textAnchor="end" className="decomposition-label">κ²u</text>
      {backwardStabilityMedians.map((m, i) => { const x = 110 + i * 100; return <g key={m.tan}>
        <line x1={x - 14} x2={x - 14} y1={bottom} y2={y(m.qr)} stroke="#edc267" strokeWidth="18" />
        <line x1={x + 14} x2={x + 14} y1={bottom} y2={y(m.normal)} stroke="#97bfca" strokeWidth="18" strokeDasharray="5 3" />
        <line x1={x - 27} x2={x - 1} y1={y(m.qrEstimate)} y2={y(m.qrEstimate)} stroke="#ded5bf" strokeWidth="2.5" />
        <text x={x - 14} y={bottom + 18} textAnchor="middle">QR</text><text x={x + 14} y={bottom + 18} textAnchor="middle">AᵀA</text>
        <text x={x} y={bottom + 42} textAnchor="middle">tan θ = {m.tan}</text>
      </g>; })}
    </svg>
    <p>Medians over 200 seeded matrices with κ = 10⁶. QR: {backwardStabilityMedians.map(m => scientificText(m.qr)).join(', ')}. Normal equations: {backwardStabilityMedians.map(m => scientificText(m.normal)).join(', ')}.</p>
    <figcaption>Logarithmic error axis. Amber bars: QR. Dashed cyan bars: the normal equations, which form AᵀA. Pale ticks: the QR estimate κu + κ²u·tan θ. Dotted cyan line: the normal-equation estimate κ²u. Medians sit below the estimates because the estimates are worst-case orders of magnitude.</figcaption>
  </figure>;
}
