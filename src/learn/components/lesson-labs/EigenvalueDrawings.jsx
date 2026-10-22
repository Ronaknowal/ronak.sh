import { useId } from 'react';
import './eigenvalue-flow.css';

export const eigenColors = { neutral: '#ded5bf', active: '#edc267', compare: '#97bfca' };
export const eigenFormat = (value, digits = 6) => typeof value === 'string' ? value : value === null || value === undefined ? 'undefined' : value !== 0 && Math.abs(value) < 1e-5 ? value.toExponential(2).replaceAll('-', '−') : String(Number(value.toFixed(digits))).replaceAll('-', '−');
export const eigenPair = vector => `[${vector.map(value => eigenFormat(value)).join(', ')}]`;

export function EigenDrawing({ label, height = 320, children }) {
  const id = useId();
  return <svg className="ev-drawing" viewBox={`0 0 360 ${height}`} role="img" aria-labelledby={id}><title id={id}>{label}</title>{children}</svg>;
}

export function EigenTable({ caption, headers, rows }) {
  return <div className="ev-table"><p>{caption}</p><div className="ev-table-scroll" tabIndex={0} role="region" aria-label={caption}><table><caption className="ev-semantic-caption">{caption}</caption><thead><tr>{headers.map((label, i) => <th key={i} scope="col">{label}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => j === 0 ? <th key={j} scope="row">{value}</th> : <td key={j}>{value}</td>)}</tr>)}</tbody></table></div></div>;
}

export function EigenMatrix({ values, label = 'Matrix', highlight = [] }) {
  return <div className="ev-matrix"><p>{label}</p><div className="ev-table-scroll" tabIndex={0} role="region" aria-label={label}><table><caption className="ev-semantic-caption">{label}; row and column order as displayed</caption><tbody>{values.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j} className={highlight.some(([r, c]) => r === i && c === j) ? 'ev-cell-active' : undefined}>{eigenFormat(value)}</td>)}</tr>)}</tbody></table></div></div>;
}

export function EigenFigure({ children, caption }) {
  return <figure className="ev-figure">{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}

export function EigenArrow({ x1, y1, x2, y2, kind = 'primary' }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < .02) return <circle cx={x2} cy={y2} r="5" className={`ev-${kind}`} fill="#101010" />;
  const ux = (x2 - x1) / length, uy = (y2 - y1) / length, size = Math.min(8, length * .3);
  return <g className={`ev-${kind}`}><path d={`M${x1} ${y1}L${x2} ${y2}`} /><path d={`M${x2 - size * ux + size * .45 * uy} ${y2 - size * uy - size * .45 * ux}L${x2} ${y2}L${x2 - size * ux - size * .45 * uy} ${y2 - size * uy + size * .45 * ux}`} /></g>;
}

// Subscript digits for labels built from numbers, such as q₁₂ or x₃.
const SUBSCRIPT = '₀₁₂₃₄₅₆₇₈₉';
export const eigenSub = value => String(value).replace(/\d/g, d => SUBSCRIPT[d]);

// Plane label geometry, in drawing units. Labels are 14 px monospace text.
const PLANE_W = 360, PLANE_H = 345, CHAR_W = 8.6;
const labelBox = (cx, cy, text) => { const w = [...text].length * CHAR_W; return [cx - w / 2 - 2, cy - 9.5, cx + w / 2 + 2, cy + 6.5]; };
const textBox = (x, y, text, anchor = 'start') => { const w = [...text].length * CHAR_W, left = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [left - 1, y - 12, left + w + 1, y + 4]; };
const boxesOverlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
function segmentHitsBox([x1, y1, x2, y2], [l, t, r, b]) {
  // Liang–Barsky clip: true when any part of the segment lies inside the box.
  let lo = 0, hi = 1;
  const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const s = q / p;
    if (p < 0) lo = Math.max(lo, s); else hi = Math.min(hi, s);
    if (lo > hi) return false;
  }
  return true;
}
// Candidate directions, tried relative to the arrow's own direction: straight
// ahead first, then turning further away. Distances are gaps from the tip.
const TURNS = [0, 45, -45, 90, -90, 135, -135, 180, 22.5, -22.5, 67.5, -67.5];
const GAPS = [7, 16, 28];
// Each label sits beside its own arrow tip (or the middle of a contribution
// arrow). Coincident tips share one stacked name; the greedy pass avoids other
// labels, axis text, tips and arrow shafts, and keeps every label inside the drawing.
export function placePlaneLabels(items, obstacles, shafts) {
  const placed = [];
  for (const item of items) {
    const base = Math.atan2(item.dir[1], item.dir[0]);
    let best = null;
    GAPS.forEach((gap, gi) => TURNS.forEach((turn, ti) => {
      const a = base + turn * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
      const w = [...item.label].length * CHAR_W + 4, half = Math.abs(ux) * w / 2 + Math.abs(uy) * 8;
      const cx = item.at[0] + ux * (gap + half), cy = item.at[1] + uy * (gap + half), box = labelBox(cx, cy, item.label);
      if (box[0] < 2 || box[1] < 2 || box[2] > PLANE_W - 2 || box[3] > PLANE_H - 2) return;
      let score = gi * 6 + ti;
      for (const p of placed) if (boxesOverlap(p.box, box)) score += 1000;
      for (const o of obstacles) if (boxesOverlap(o, box)) score += 300;
      for (const s of shafts) if (segmentHitsBox(s, box)) score += 60;
      if (!best || score < best.score) best = { ...item, x: cx, y: cy + 3.5, box, score };
    }));
    if (!best) { const cx = Math.min(PLANE_W - 40, Math.max(40, item.at[0])), cy = Math.min(PLANE_H - 20, Math.max(20, item.at[1] - 14)); best = { ...item, x: cx, y: cy + 3.5, box: labelBox(cx, cy, item.label), score: Infinity }; }
    placed.push(best);
  }
  return placed;
}

// One scale on both axes. Labels sit beside the arrow they name; there are no leaders.
// `lines` draws full lines through the origin, each with its own class.
export function EigenPlane({ label, range = 4, vectors = [], points = [], segments = [], trail = [], line, lines = [], children, axisLabels = ['x', 'y'], unit = 'Equal units' }) {
  const X = x => 180 + 120 * x / range, Y = y => 190 - 120 * y / range;
  const allLines = [...(line ? [{ dir: line, className: 'ev-construction' }] : []), ...lines];
  const lineEnds = l => { const n = Math.hypot(...l.dir), d = l.dir.map(c => c / n), clip = Math.min(...d.map(c => Math.abs(c) < 1e-12 ? Infinity : range / Math.abs(c))); return [X(-clip * d[0]), Y(-clip * d[1]), X(clip * d[0]), Y(clip * d[1])]; };
  const tickTexts = [...[-range, range].flatMap(v => [[X(v), 211, eigenFormat(v), 'middle'], [171, Y(v) + 5, eigenFormat(v), 'end']]), [166, 207, '0', 'start']];
  const pad = ([l, t, r, b], p) => [l - p, t - p, r + p, b + p];
  const obstacles = [pad(textBox(320, 195, axisLabels[0]), 8), pad(textBox(184, 52, axisLabels[1]), 8), ...tickTexts.map(([x, y, t, a]) => textBox(x, y, t, a)), textBox(180, 340, `${unit} · range ±${eigenFormat(range)}`, 'middle')];
  const pointMarks = points.map(p => ({ ...p, px: [X(p.value[0]), Y(p.value[1])] }));
  for (const p of pointMarks) { const r = (p.radius ?? 4) + 1; obstacles.push([p.px[0] - r, p.px[1] - r, p.px[0] + r, p.px[1] + r]); if (p.label) obstacles.push(textBox(p.px[0] + (p.dx ?? 8), p.px[1] + (p.dy ?? -8), p.label)); }
  const arrows = vectors.map(v => { const a = [X(v.from?.[0] ?? 0), Y(v.from?.[1] ?? 0)], b = [X(v.value[0]), Y(v.value[1])]; return { ...v, a, b }; });
  for (const v of arrows) obstacles.push([v.b[0] - 5, v.b[1] - 5, v.b[0] + 5, v.b[1] + 5]);
  const shafts = [[50, 190, 310, 190], [180, 60, 180, 320], ...arrows.filter(v => Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]) > 1).map(v => [...v.a, ...v.b]), ...allLines.map(lineEnds), ...segments.map(([a, b]) => [X(a[0]), Y(a[1]), X(b[0]), Y(b[1])])];
  const items = [];
  for (const v of arrows) {
    if (!v.label) continue;
    const len = Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]), unitDir = len > 1 ? [(v.b[0] - v.a[0]) / len, (v.b[1] - v.a[1]) / len] : [Math.SQRT1_2, -Math.SQRT1_2];
    if (v.labelAt === 'mid' && len > 1) { items.push({ at: [(v.a[0] + v.b[0]) / 2, (v.a[1] + v.b[1]) / 2], dir: [unitDir[1], -unitDir[0]], label: v.label, kind: v.kind ?? 'primary', mid: true }); continue; }
    const same = items.find(item => !item.mid && Math.hypot(item.at[0] - v.b[0], item.at[1] - v.b[1]) < 3);
    if (same) same.label += `, ${v.label}`; else items.push({ at: v.b, dir: unitDir, label: v.label, kind: v.kind ?? 'primary' });
  }
  const placed = placePlaneLabels(items, obstacles, shafts);
  return <EigenDrawing label={`${label}. Equal coordinate scales, both axes −${range} to ${range}.`} height={PLANE_H}>
    <path className="ev-axis" d="M50 190H310M180 60V320" /><text x="320" y="195">{axisLabels[0]}</text><text x="184" y="52">{axisLabels[1]}</text>
    {tickTexts.map(([x, y, t, a], i) => <text key={i} x={x} y={y} textAnchor={a}>{t}</text>)}
    {allLines.map((l, i) => { const [x1, y1, x2, y2] = lineEnds(l); return <path key={i} className={l.className} d={`M${x1} ${y1}L${x2} ${y2}`} />; })}
    {trail.length > 1 && <polyline className="ev-comparison" points={trail.map(v => `${X(v[0])},${Y(v[1])}`).join(' ')} />}
    {segments.map(([a, b], i) => <path key={i} className="ev-construction" d={`M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}`} />)}
    {pointMarks.map((p, i) => <g key={i}><circle cx={p.px[0]} cy={p.px[1]} r={p.radius ?? 4} fill={p.ring ? '#101010' : eigenColors.neutral} stroke={p.ring ? eigenColors.compare : eigenColors.neutral} />{p.label && <text x={p.px[0] + (p.dx ?? 8)} y={p.px[1] + (p.dy ?? -8)}>{p.label}</text>}</g>)}
    {arrows.map((v, i) => <EigenArrow key={i} x1={v.a[0]} y1={v.a[1]} x2={v.b[0]} y2={v.b[1]} kind={v.kind ?? 'primary'} />)}
    {typeof children === 'function' ? children({ X, Y }) : children}
    {placed.map((p, i) => <text key={i} className={`ev-plane-label ev-label-${p.kind}`} x={p.x} y={p.y} textAnchor="middle">{p.label}</text>)}
    <text x="180" y="340" textAnchor="middle">{unit} · range ±{eigenFormat(range)}</text>
  </EigenDrawing>;
}

export function EigenStems({ label, values, labels, min = 0, max = Math.max(1, ...values), unit = 'value', compare }) {
  const X = i => 90 + i * 220 / Math.max(1, values.length - 1), Y = v => 195 - 140 * (v - min) / (max - min);
  return <EigenDrawing label={`${label}; ${unit} ordinate from ${min} to ${max}.`} height={275}>
    <path className="ev-axis" d="M55 55V195H325" /><text x="55" y="25">{unit}</text><text x="45" y="59" textAnchor="end">{eigenFormat(max)}</text><text x="45" y="199" textAnchor="end">{eigenFormat(min)}</text>
    {values.map((v, i) => <g key={i}><path className="ev-primary" d={`M${X(i)} ${Y(Math.max(min, 0))}V${Y(v)}`} /><circle cx={X(i)} cy={Y(v)} r="4" fill={eigenColors.active} /><text x={X(i)} y={Y(v) - 9} textAnchor="middle">{eigenFormat(v)}</text><text x={X(i)} y="222" textAnchor="middle">{labels?.[i] ?? i}</text>{compare && <circle cx={X(i)} cy={Y(compare[i])} r="4" fill="none" stroke={eigenColors.compare} strokeDasharray="2 2" />}</g>)}
    <text x="190" y="262" textAnchor="middle">{label}</text>
  </EigenDrawing>;
}

export function EigenHistory({ label, values, selected, unit, min = 0, max = Math.max(1e-12, ...values) }) {
  const X = i => 90 + i * 235 / Math.max(1, values.length - 1), Y = v => 195 - 140 * (v - min) / (max - min);
  return <EigenDrawing label={`${label}; integer steps, ${unit} from ${min} to ${max}.`} height={275}>
    <path className="ev-axis" d="M90 55V195H325" /><text x="90" y="25">{unit}</text><text x="80" y="59" textAnchor="end">{eigenFormat(max)}</text><text x="80" y="199" textAnchor="end">{eigenFormat(min)}</text>
    <polyline className="ev-comparison" points={values.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />
    {values.map((v, i) => <g key={i}><circle cx={X(i)} cy={Y(v)} r={i === selected ? 5 : 2.8} fill={i === selected ? eigenColors.active : eigenColors.neutral} />{(i % 3 === 0 || i === values.length - 1) && <text x={X(i)} y="222" textAnchor="middle">{i}</text>}</g>)}
    <text x="190" y="260" textAnchor="middle">integer update / rotation</text>
  </EigenDrawing>;
}
