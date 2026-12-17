import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { FlowControls, FlowReadout } from './LessonFlow.jsx';
import { numericDraft } from '../../data/svm-reading-flow-models.js';
import { MathBlock as SharedMathBlock, Math as SharedInlineMath } from '../content/Math.jsx';

export const colors = { negative: '#ee9aa8', positive: '#89baff', query: '#e8b76c', first: '#7ed6df', second: '#c5a2ef', computed: '#d2c0f0', neutral: '#b8bec8', faint: '#6b7280' };
export function number(value, digits = 5) {
  if (value === null || value === undefined) return '—';
  if (!Number.isFinite(value)) return '—';
  if (value !== 0 && (Math.abs(value) < 1e-4 || Math.abs(value) >= 1e7)) return value.toExponential(3).replace('e', '×10^').replace(/\^([+-]?)(\d+)/, (_, s, d) => superscript((s === '-' ? '−' : '') + d)).replaceAll('-', '−');
  return Number(value.toFixed(digits)).toString().replaceAll('-', '−');
}
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻' };
function superscript(text) { return [...text].map(ch => SUP[ch] || ch).join(''); }
export const vectorText = row => `[${row.map(v => number(v)).join(', ')}]`;

// Smallest rendered SVG label we accept, in CSS px. Labels are 16 user units.
const LABEL_MIN = 12.5;
function useWidth() {
  const ref = useRef(null), [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure(); const observer = new ResizeObserver(measure); observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}
// Choose a composition from the measured reading column: the wide drawing is
// used only while its 16-unit labels still render at 12.5 CSS px or larger.
export function Fit({ wide, narrow, wideWidth }) {
  const [ref, width] = useWidth();
  const useWide = width > 0 && width * 16 / wideWidth >= LABEL_MIN;
  return <div ref={ref} className="svm-flow-fit">{width > 0 ? (useWide ? wide : narrow) : null}</div>;
}
export function useColumnFits(wideWidth) {
  const [ref, width] = useWidth();
  return [ref, width > 0 && width * 16 / wideWidth >= LABEL_MIN, width];
}

function PanRegion({ className, label, children }) {
  const ref = useRef(null), [overflow, setOverflow] = useState(false);
  useEffect(() => { const el = ref.current, measure = () => setOverflow(el.scrollWidth > el.clientWidth + 1); measure(); const observer = new ResizeObserver(measure); observer.observe(el); for (const child of el.children) observer.observe(child); return () => observer.disconnect(); }, []);
  return <div ref={ref} className={className} tabIndex={overflow ? 0 : undefined} role="region" aria-label={label}>{children}</div>;
}
export function SvmReadingFlowMathBlock(props) { return <PanRegion className="svm-flow-equation" label="Equation"><SharedMathBlock {...props}/></PanRegion>; }
export function SvmReadingFlowInlineMath(props) { return <span className="svm-flow-inline-math"><SharedInlineMath {...props}/></span>; }

// A drawing scales down to the reading column; it never scrolls sideways.
// maxEm caps the displayed width (in em) so lab drawings leave room for controls.
export function Scene({ label, width = 420, height = 300, maxEm, children }) {
  const title = useId(), cap = Math.min(width / 16, maxEm || Infinity);
  return <svg className="svm-flow-scene" width={width} height={height} style={{ width: '100%', maxWidth: `${cap}em`, height: 'auto' }} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={title}>
    <title id={title}>{label}</title>{children}
  </svg>;
}
export function Text({ x, y, children, hue, anchor = 'start', ...rest }) {
  return <text x={x} y={y} fill={hue || colors.neutral} textAnchor={anchor} {...rest}>{children}</text>;
}
export function Wire({ x1, y1, x2, y2, hue = colors.neutral, dash, arrow = false, strokeWidth = 1.5, ...rest }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), head = 7;
  return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={hue} strokeWidth={strokeWidth} strokeDasharray={dash} {...rest} />
    {arrow && <path d={`M${x2 - head * Math.cos(angle - .45)},${y2 - head * Math.sin(angle - .45)} L${x2},${y2} L${x2 - head * Math.cos(angle + .45)},${y2 - head * Math.sin(angle + .45)}`} fill="none" stroke={hue} strokeWidth="1.5" />}</g>;
}
// A labelled value box. The label sits above the box; the value inside it.
export function Port({ x, y, label, value, hue = colors.neutral, width = 130 }) {
  return <g>{label !== undefined && <Text x={x + width / 2} y={y - 10} anchor="middle" hue={hue}>{label}</Text>}
    <rect x={x} y={y} width={width} height="40" rx="2" fill="none" stroke={hue} /><Text x={x + width / 2} y={y + 26} anchor="middle" hue={hue}>{value}</Text></g>;
}
export function Mark({ x, y, label, kind = 1, support = false, size = 6, labelDx = 12, labelDy = -10, anchor = 'start' }) {
  const hue = kind === -1 ? colors.negative : kind === 1 ? colors.positive : colors.query;
  return <g>{support && <circle cx={x} cy={y} r={size + 5} fill="none" stroke={hue} strokeWidth="2" />}
    {kind === -1 ? <rect x={x - size} y={y - size} width={2 * size} height={2 * size} fill={hue} /> : kind === 1 ? <circle cx={x} cy={y} r={size} fill={hue} /> : <path d={`M${x},${y - size - 2}l${size + 2},${size + 2}l${-size - 2},${size + 2}l${-size - 2},${-size - 2}Z`} fill={hue} />}
    {label && <Text x={x + labelDx} y={y + labelDy} hue={hue} anchor={anchor} className="svm-flow-halo">{label}</Text>}</g>;
}
export function Bracket({ x1, x2, y, label, hue = colors.query, labelY = 24 }) {
  return <g><Wire x1={x1} x2={x2} y1={y} y2={y} hue={hue}/><Wire x1={x1} x2={x1} y1={y - 5} y2={y + 5} hue={hue}/><Wire x1={x2} x2={x2} y1={y - 5} y2={y + 5} hue={hue}/>{label && <Text x={(x1 + x2) / 2} y={y + labelY} anchor="middle" hue={hue}>{label}</Text>}</g>;
}
export function Grid({ matrix, rows, columns, x = 100, y = 65, cell = 100, height = 44, rowHues = [], columnHues = [], selectedColumns = [] }) {
  return <g>{columns.map((name, j) => <Text key={j} x={x + cell * (j + .5)} y={y - 14} anchor="middle" hue={columnHues[j]}>{name}</Text>)}
    {matrix.map((row, i) => <g key={i}><Text x={x - 12} y={y + height * i + height / 2 + 6} anchor="end" hue={rowHues[i]}>{rows[i]}</Text>{row.map((value, j) => <g key={j}>
      <rect x={x + cell * j} y={y + height * i} width={cell} height={height} fill={selectedColumns.includes(j) ? '#e8b76c12' : 'none'} stroke={selectedColumns.includes(j) ? colors.query : '#4a505b'} />
      <Text x={x + cell * (j + .5)} y={y + height * i + height / 2 + 6} anchor="middle" hue={rowHues[i] || columnHues[j]}>{typeof value === 'number' ? number(value) : value}</Text>
    </g>)}</g>)}</g>;
}
// Equal scales in both coordinates. Clipping is geometric; feet remain their
// actual coordinates instead of being moved to the border of the viewport.
// Label placement against strokes: a label's box (16-unit text, about 0.58 em per character) must not
// meet any drawn line segment. segmentHitsBox clips the segment to the box (Liang–Barsky).
export function textBox(x, y, text, anchor = 'start', size = 16) {
  const width = String(text).length * size * .58 + 4, left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  return { x0: left - 2, x1: left + width + 2, y0: y - size * .85, y1: y + size * .3 };
}
export function segmentHitsBox([x1, y1, x2, y2], box) {
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - box.x0], [dx, box.x1 - x1], [-dy, y1 - box.y0], [dy, box.y1 - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
// The drawn segment of the level set w·x + b = level inside the ±range square, in drawing units.
export function levelSegment(w, b, level, range, map) {
  const vertices = [];
  if (w[1] !== 0) for (const x of [-range, range]) { const y = (level - b - w[0] * x) / w[1]; if (Math.abs(y) <= range + 1e-10) vertices.push(map([x, y])); }
  if (w[0] !== 0) for (const y of [-range, range]) { const x = (level - b - w[1] * y) / w[0]; if (Math.abs(x) <= range + 1e-10) vertices.push(map([x, y])); }
  return vertices.length < 2 ? null : [vertices[0][0], vertices[0][1], vertices[1][0], vertices[1][1]];
}
export function Plane({ points, w = [1, 0], b = 0, levels = [0], query, foot, range = 3, size = 400, children, field, showBoundaryLabels = false, label = 'Equal-scale input coordinates, class −1 rose squares and class +1 blue circles', maxEm = 21, footLabel = true }) {
  const clip = useId(), pad = 44, extent = size - 2 * pad, map = ([x, y]) => [pad + extent * (x + range) / (2 * range), size - pad - extent * (y + range) / (2 * range)];
  const line = level => {
    const vertices = [];
    if (w[1] !== 0) for (const x of [-range, range]) { const y = (level - b - w[0] * x) / w[1]; if (Math.abs(y) <= range + 1e-10) vertices.push(map([x, y])); }
    if (w[0] !== 0) for (const y of [-range, range]) { const x = (level - b - w[1] * y) / w[0]; if (Math.abs(x) <= range + 1e-10) vertices.push(map([x, y])); }
    if (vertices.length < 2) return null;
    return <Wire key={level} x1={vertices[0][0]} y1={vertices[0][1]} x2={vertices[1][0]} y2={vertices[1][1]} hue={showBoundaryLabels && level === 0 ? colors.query : colors.neutral} strokeWidth={showBoundaryLabels && level === 0 ? 2.6 : 1.5} dash={level === 0 ? undefined : '6 5'} />;
  };
  const origin = map([0, 0]), norm = Math.hypot(...w), base = norm ? w.map(v => -b * v / norm ** 2) : [0, 0];
  // Translate the direction cue along the true boundary; translation along its
  // tangent changes no score. Its "w" label sits beside the shaft, not at the head.
  const tangent = norm ? [-w[1] / norm, w[0] / norm] : [0, 1];
  const cueBase = showBoundaryLabels && norm ? base.map((v, i) => v + .35 * tangent[i]) : base;
  const normEnd = norm ? cueBase.map((v, i) => v + w[i] / norm) : cueBase, start = map(cueBase), end = map(normEnd);
  // Choose the first "w" label spot clear of observations, axes and the arrow tip.
  const unit = norm ? w.map(v => v / norm) : [0, 1];
  const spots = [cueBase.map((v, i) => v + .5 * unit[i] + .34 * tangent[i]), cueBase.map((v, i) => v + .5 * unit[i] - .34 * tangent[i]), cueBase.map((v, i) => v + 1.36 * unit[i]), cueBase.map((v, i) => v + .5 * unit[i] + .6 * tangent[i]), cueBase.map((v, i) => v + .5 * unit[i] - .6 * tangent[i]), cueBase.map((v, i) => v + 1.3 * unit[i] + .45 * tangent[i]), cueBase.map((v, i) => v + 1.3 * unit[i] - .45 * tangent[i]), cueBase.map((v, i) => v + .5 * unit[i] + .95 * tangent[i]), cueBase.map((v, i) => v + .5 * unit[i] - .95 * tangent[i])];
  const clear = p => Math.abs(p[0]) <= range - .3 && Math.abs(p[1]) <= range - .3 && Math.abs(p[0]) > .3 && Math.abs(p[1]) > .3 && points.every(q => Math.hypot(q.x[0] - p[0], q.x[1] - p[1]) > .55 && Math.hypot(q.x[0] + .3 - p[0], q.x[1] + .22 - p[1]) > .5);
  const mid = map(spots.find(clear) || spots[0]);
  // Every stroke a tick or observation label must avoid: the drawn level lines, both axes and the w cue.
  const strokes = [...levels.map(level => levelSegment(w, b, level, range, map)).filter(Boolean), [pad, origin[1], size - pad + 6, origin[1]], [origin[0], size - pad, origin[0], pad - 6], ...(norm > 0 ? [[start[0], start[1], end[0], end[1]]] : [])];
  const placeMark = (x, y, p) => {
    const candidates = [[p.labelDx ?? 12, p.labelDy ?? -10, p.anchor ?? 'start'], [12, -10, 'start'], [-12, -10, 'end'], [12, 24, 'start'], [-12, 24, 'end'], [15, 6, 'start'], [-15, 6, 'end'], [0, -20, 'middle'], [0, 32, 'middle']];
    const marks = points.filter(q => q !== p).map(q => map(q.x));
    return candidates.find(([dx, dy, anchor]) => { const box = textBox(x + dx, y + dy, p.id ?? '', anchor); return box.x0 >= 0 && box.x1 <= size && box.y0 >= 0 && box.y1 <= size && !strokes.some(seg => segmentHitsBox(seg, box)) && !marks.some(([mx, my]) => mx + 9 > box.x0 && mx - 9 < box.x1 && my + 9 > box.y0 && my - 9 < box.y1); }) || candidates[0];
  };
  const normalCue = norm > 0 && <><Wire x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} hue={colors.query} arrow strokeWidth={2}/><Text x={mid[0]} y={mid[1] + 6} anchor="middle" hue={colors.query}>w</Text></>;
  return <Scene label={label} width={size} height={size} maxEm={maxEm}>
    <defs><clipPath id={clip}><rect x={pad} y={pad} width={extent} height={extent}/></clipPath></defs>
    <g clipPath={`url(#${clip})`}>{field && Array.from({ length: 24 }, (_, i) => Array.from({ length: 24 }, (_, j) => {
      const x = -range + (i + .5) * 2 * range / 24, y = -range + (j + .5) * 2 * range / 24, [px, py] = map([x, y]);
      const f = field([x, y]); return <rect key={`${i}-${j}`} x={px - extent / 48} y={py - extent / 48} width={extent / 24 + .5} height={extent / 24 + .5} fill={f >= 0 ? colors.positive : colors.negative} opacity={Math.min(.28, Math.abs(f) * .2 + .03)}/>;
    }))}{!showBoundaryLabels && levels.map(line)}</g>
    <Wire x1={pad} y1={origin[1]} x2={size - pad + 6} y2={origin[1]} arrow/><Wire x1={origin[0]} y1={size - pad} x2={origin[0]} y2={pad - 6} arrow/>
    <Text x={size - 14} y={origin[1] - 8} anchor="end">x₁</Text><Text x={origin[0] + 10} y={pad - 4}>x₂</Text>
    {[-range, range].map(v => { const xt = map([v, 0])[0] + (v < 0 ? 4 : -4), xa = v < 0 ? 'start' : 'end', yt = map([0, v])[1] + (v < 0 ? -6 : 16), xBelow = !strokes.some(seg => segmentHitsBox(seg, textBox(xt, origin[1] + 22, number(v), xa))), yLeft = !strokes.some(seg => segmentHitsBox(seg, textBox(origin[0] - 8, yt, number(v), 'end'))); return <g key={v}><Text x={xt} y={xBelow ? origin[1] + 22 : origin[1] - 8} anchor={xa}>{number(v)}</Text><Text x={yLeft ? origin[0] - 8 : origin[0] + 8} y={yt} anchor={yLeft ? 'end' : 'start'}>{number(v)}</Text></g>; })}
    {showBoundaryLabels && <g clipPath={`url(#${clip})`}>{levels.map(line)}</g>}
    {!showBoundaryLabels && normalCue}
    {points.map((p, i) => { const [x, y] = map(p.x), spot = placeMark(x, y, p); return <Mark key={i} x={x} y={y} kind={p.y} label={p.id} support={p.support} labelDx={spot[0]} labelDy={spot[1]} anchor={spot[2]}/>; })}
    {query && (() => { const [qx, qy] = map(query); return <Mark x={qx} y={qy} kind={0} label="x"/>; })()}
    {foot && query && (() => { const [qx, qy] = map(query), [fx, fy] = map(foot), dx = qx - fx, dy = qy - fy, length = Math.hypot(dx, dy), nx = dx / length * 9, ny = dy / length * 9; return <g>
      <Wire x1={qx} y1={qy} x2={fx} y2={fy} dash="2 4" hue={colors.query}/><circle cx={fx} cy={fy} r="4" fill={colors.query}/><path d={`M${fx - ny},${fy + nx}l${nx},${ny}l${ny},${-nx}`} stroke={colors.query} fill="none"/>{footLabel && <Text x={fx - 12} y={fy + 26} anchor="end">foot</Text>}
    </g>; })()}{showBoundaryLabels && normalCue}{children?.(map)}
  </Scene>;
}
// A function plot. Curve names sit in a left gutter at each curve's left-end
// height; y ticks sit on the right edge; an optional marked x value gets its
// own label row below the ticks, so no moving label can cross a curve.
export function Curve({ curves, xmin, xmax, ymin = 0, ymax, dots = [], xLabel, yLabel, width = 440, height = 300, gutter = 130, mark, markLabel, ticks, children }) {
  const l = gutter, r = width - 70, top = 40, bottom = height - 84, px = x => l + (x - xmin) / (xmax - xmin) * (r - l), py = y => bottom - (y - ymin) / (ymax - ymin) * (bottom - top);
  const xs = ticks || [xmin, 0, xmax].filter((v, i, a) => v >= xmin && v <= xmax && a.indexOf(v) === i);
  const names = curves.filter(c => c.name).map(c => ({ ...c, y: py(c.fn ? c.fn(xmin) : c.points[0][1]) }));
  names.sort((a, b) => a.y - b.y); for (let i = 1; i < names.length; i++) names[i].y = Math.max(names[i].y, names[i - 1].y + 22);
  return <Scene label={`${yLabel} against ${xLabel}`} width={width} height={height}>
    <Wire x1={l} y1={bottom} x2={r + 6} y2={bottom} arrow/><Wire x1={l} y1={bottom} x2={l} y2={top - 14} arrow/>
    <Text x={l + 8} y={top - 16}>{yLabel}</Text><Text x={(l + r) / 2} y={height - 10} anchor="middle">{xLabel}</Text>
    {xs.map(x => <g key={x}><Wire x1={px(x)} x2={px(x)} y1={bottom} y2={bottom + 5}/><Text x={px(x)} y={bottom + 22} anchor="middle">{number(x)}</Text></g>)}
    {[ymin, ymax].map(y => <Text key={y} x={r + 8} y={y === ymin ? py(y) - 6 : py(y) + 12}>{number(y)}</Text>)}
    {curves.map(({ name, hue, fn, points }) => { const values = points || Array.from({ length: 121 }, (_, j) => { const x = xmin + (xmax - xmin) * j / 120; return [x, fn(x)]; });
      return <polyline key={name} points={values.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')} stroke={hue} strokeWidth="2" fill="none"/>; })}
    {names.map(c => <Text key={c.name} x={l - 8} y={c.y + 6} anchor="end" hue={c.hue}>{c.name}</Text>)}
    {mark !== undefined && <g><Wire x1={px(mark)} x2={px(mark)} y1={top} y2={bottom} dash="3 4" hue={colors.query}/><Text x={Math.min(r - 10, Math.max(l + 20, px(mark)))} y={bottom + 46} anchor="middle" hue={colors.query}>{markLabel}</Text></g>}
    {dots.map(({ x, y, hue }, i) => <circle key={i} cx={px(x)} cy={py(y)} r="5" fill={hue || colors.query}/>)}{children?.({ px, py })}
  </Scene>;
}
export function ExactInput({ name, value, onChange, min = -Number.MAX_VALUE, max = Number.MAX_VALUE, integer = false, revision = 0 }) {
  const id = useId(), [draft, setDraft] = useState(String(value)), [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value, revision]);
  const apply = () => { try { onChange(numericDraft(draft, min, max, name, integer)); setError(''); } catch (e) { setError(e.message); } };
  return <div className="svm-flow-exact"><label htmlFor={id}>{name}</label><span className="svm-flow-entry"><input id={id} inputMode="decimal" aria-describedby={error ? `${id}-error` : undefined} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}/><button type="button" onClick={apply}>Apply</button></span>{error && <span id={`${id}-error`} role="alert">{error}</span>}</div>;
}
export function Select({ name, value, options, onChange }) {
  const id = useId(); return <div className="svm-flow-select"><label htmlFor={id}>{name}</label><select id={id} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, text]) => <option value={v} key={String(v)}>{text}</option>)}</select></div>;
}
export const Reset = ({ onClick }) => <button type="button" className="flow-reset" onClick={onClick}>Reset</button>;
// A table wraps its cells first. If it still cannot fit the column it becomes
// one labelled record per row. Long record lists open as a bounded excerpt.
export function ExactTable({ caption, columns, rows, limit = 8 }) {
  const ref = useRef(null), tableRef = useRef(null), [cards, setCards] = useState(false), needed = useRef(0), [open, setOpen] = useState(false);
  const shown = open || rows.length <= limit ? rows : rows.slice(0, Math.min(6, limit));
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const check = () => {
      if (tableRef.current) { const over = tableRef.current.scrollWidth > el.clientWidth + 1; if (over) { needed.current = tableRef.current.scrollWidth; setCards(true); } }
      else if (el.clientWidth >= needed.current) setCards(false);
    };
    check(); const observer = new ResizeObserver(check); observer.observe(el); if (tableRef.current) observer.observe(tableRef.current); return () => observer.disconnect();
  });
  const more = rows.length > shown.length || open ? <p className="svm-flow-more">{rows.length > shown.length ? `Showing ${shown.length} of ${rows.length} rows. ` : `All ${rows.length} rows shown. `}<button type="button" onClick={() => setOpen(v => !v)}>{open ? 'Show fewer rows' : `Show all ${rows.length} rows`}</button></p> : null;
  return <div ref={ref} className="svm-flow-table">{cards ? <><p className="svm-flow-table-caption">{caption}</p><div className="svm-flow-cards">{shown.map((row, i) => <dl key={i} className="svm-flow-card"><div className="svm-flow-card-head"><dt>{columns[0]}</dt><dd>{row[0]}</dd></div>{row.slice(1).map((cell, j) => <div key={j}><dt>{columns[j + 1]}</dt><dd>{cell}</dd></div>)}</dl>)}</div></>
    : <table ref={tableRef}><caption>{caption}</caption><thead><tr>{columns.map((col, i) => <th key={i} scope="col">{col}</th>)}</tr></thead><tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody></table>}{more}</div>;
}
export { FlowControls, FlowReadout };
