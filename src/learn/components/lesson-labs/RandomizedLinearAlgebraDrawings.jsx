import { useId, useLayoutEffect, useRef, useState } from 'react';
import './randomized-linear-algebra-flow.css';

// Module vocabulary (docs/teaching/math-foundations-reading-flow/visual-vocabulary.md):
// amber = selected/kept result, pale neutral = fixed reference or tail, cyan = second operand/comparison.
export const AMBER = '#edc267', NEUTRAL = '#ded5bf', CYAN = '#97bfca', ROSE = '#dc99ad', LAVENDER = '#baa4e8', MUTED = '#a3abb7';
// Identity hues for at most four named objects in one drawing (columns a₁, a₂, a₃ and similar).
export const ink = [AMBER, CYAN, ROSE, LAVENDER];

const SUPERSCRIPT = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const minus = text => text.replace(/-/g, '−');
const scientific = (value, digits) => { const [mantissa, exponent] = value.toExponential(digits).split('e'); return `${minus(mantissa)}×10${[...String(Number(exponent))].map(c => SUPERSCRIPT[c] ?? '').join('')}`; };
export const fmt = value => value === null || value === undefined ? '—' : typeof value === 'string' ? value : value === 0 ? '0' : Math.abs(value) < 1e-5 || Math.abs(value) > 1e6 ? scientific(value, 3) : minus(Number(value.toPrecision(6)).toString());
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
// The reading column's width in CSS px (null before the first measurement). Drawings use it to choose a
// narrow composition, and Scene uses it to keep labels at 12 CSS px or larger when the drawing shrinks.
export function useColumnPx() {
  const ref = useRef(null);
  const [px, setPx] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => { const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; setPx({ column: el.clientWidth, root }); };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, px];
}
const BASE_FONT = 14, MIN_LABEL_PX = 12.6;
// SVG scenes scale to the reading width instead of scrolling; maxRem keeps them in proportion with text.
// When the scene shrinks below the size where 14-unit labels render at 12.6 CSS px, the scene's font size
// grows in user units by the same factor (labels with their own size are written in em, so they follow).
export function Scene({ title, description, width = 440, height = 290, maxRem = null, children }) {
  const id = useId();
  const [ref, px] = useColumnPx();
  const rem = maxRem ?? width / 16;
  const shown = px ? Math.min(px.column, rem * px.root) : null;
  const grow = shown ? Math.max(1, MIN_LABEL_PX / (BASE_FONT * shown / width)) : 1;
  return <div className="rla-scene" ref={ref}><svg viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: `${rem}rem`, fontSize: grow > 1 ? `${(BASE_FONT * grow).toFixed(2)}px` : undefined }} role="img" aria-labelledby={`${id}-title ${id}-desc`}><title id={`${id}-title`}>{title}</title><desc id={`${id}-desc`}>{description}</desc>{children}</svg></div>;
}
// How many user units one 14-unit label needs at a given column width for a scene `width` units wide.
export const labelUnits = (px, width, maxRem = width / 16) => { if (!px) return BASE_FONT; const shown = Math.min(px.column, maxRem * px.root); return Math.max(BASE_FONT, MIN_LABEL_PX * width / shown); };
// Label placement that keeps text off strokes: the estimated box of a label (x, y baseline, anchor) at a
// font size in user units, and whether a segment [x1, y1, x2, y2] or box [l, t, r, b] touches it.
export const labelBox = (x, y, text, anchor, font, pad = 2) => { const w = [...String(text)].length * font * .6, l = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [l - pad, y - font * .8 - pad, l + w + pad, y + font * .25 + pad]; };
const inside = ([x, y], [l, t, r, b]) => x >= l && x <= r && y >= t && y <= b;
const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
export function segmentTouches([x1, y1, x2, y2], box) {
  const [l, t, r, b] = box, p = [x1, y1], q = [x2, y2];
  if (inside(p, box) || inside(q, box)) return true;
  const corners = [[l, t], [r, t], [r, b], [l, b]];
  return corners.some((c, i) => cross(p, q, c, corners[(i + 1) % 4]));
}
export const boxesTouch = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// The first candidate [dx, dy, anchor] around (x, y) whose label box clears every segment and box; else the first.
// bounds = [left, top, right, bottom] of the viewBox: a label box outside it is never chosen. The candidates are
// tried as given, then pushed 1.6, 2.2 and 3 times further out (or by the given scales). The fallback (when every spot touches some
// stroke) is the spot with the fewest touching strokes among those inside the bounds and clear of every other
// label, so a fallback never stacks two labels or runs off the drawing.
export function clearSpot(x, y, text, candidates, font, segments = [], boxes = [], bounds = null, scales = [1, 1.6, 2.2, 3]) {
  const rings = scales.flatMap(f => candidates.map(([dx, dy, anchor]) => [dx * f, dy * f, anchor]));
  const judge = ([dx, dy, anchor]) => {
    const box = labelBox(x + dx, y + dy, text, anchor, font);
    const fits = !bounds || (box[0] >= bounds[0] && box[1] >= bounds[1] && box[2] <= bounds[2] && box[3] <= bounds[3]);
    return { dx, dy, anchor, box, valid: fits && !boxes.some(o => boxesTouch(o, box)), strokes: segments.filter(s => segmentTouches(s, box)).length };
  };
  const judged = rings.map(judge), valid = judged.filter(j => j.valid);
  const best = valid.find(j => !j.strokes) ?? valid.sort((a, b) => a.strokes - b.strokes)[0] ?? judged[0];
  return { x: x + best.dx, y: y + best.dy, anchor: best.anchor, box: best.box };
}

const cellFill = (value, max) => !max || !value ? 'transparent' : value > 0 ? `rgba(222,213,191,${(0.06 + 0.32 * Math.abs(value) / max).toFixed(3)})` : `rgba(151,191,202,${(0.08 + 0.4 * Math.abs(value) / max).toFixed(3)})`;
// True when the content (a table) is wider than its column. It is measured again whenever the column width or
// root font size changes, starting from the wide layout, so a wider column returns to the table.
function useOverflow() {
  const [wrapRef, px] = useColumnPx();
  const contentRef = useRef(null);
  const [over, setOver] = useState(false);
  useLayoutEffect(() => { setOver(false); }, [px?.column, px?.root]);
  useLayoutEffect(() => {
    const wrap = wrapRef.current, content = contentRef.current;
    if (!over && wrap && content && content.getBoundingClientRect().width > wrap.clientWidth + 1) setOver(true);
  });
  return [wrapRef, contentRef, over];
}
// Matrices are reflowing cell grids: three significant digits on screen, exact values for assistive technology.
// A printed matrix wider than its column is shown row by row instead: each row wraps its cells, which keep
// their column address, shading and exact value.
export function Matrix({ matrix, label, selectedRow = null, selectedColumn = null }) {
  const [wrapRef, tableRef, over] = useOverflow();
  if (!matrix.length || !matrix[0]?.length) return <p className="rla-array-empty">{label}: no columns, an empty array.</p>;
  const rows = matrix.length, cols = matrix[0].length, cells = matrix.flat(), max = Math.max(0, ...cells.map(v => Math.abs(v) || 0));
  const chars = Math.max(...cells.map(v => short(v).length));
  const compact = cols * (chars + 1.6) > 44;
  const selected = (i, j) => i === selectedRow || j === selectedColumn ? 'is-selected' : undefined;
  return <div ref={wrapRef} className={`rla-array${compact ? ' rla-array--compact' : ''}`}>
    <span className="rla-array-name">{label} · {rows}×{cols}</span>
    {over && !compact ? <ol className="rla-matrix-rows" aria-label={`${label}, ${rows} rows by ${cols} columns, one list item per row. Row and column addresses start at zero.`}>
      {matrix.map((row, i) => <li key={i}><span className="rla-matrix-rowhead">row {i}</span><span className="rla-matrix-cells">{row.map((v, j) => <span key={j} className={selected(i, j)} style={{ background: cellFill(v, max) }} title={fmt(v)}><small aria-hidden="true">{j}</small><span aria-hidden="true">{short(v)}</span><span className="rla-sr">column {j}: {fmt(v)}</span></span>)}</span></li>)}
    </ol> : <table ref={tableRef} className="rla-matrix" style={compact ? undefined : { '--rla-em': (cols * (chars * .66 + 1.35) + 2.2).toFixed(2) }}>
      <caption className="rla-sr">{label}, {rows} rows by {cols} columns. Row and column addresses start at zero.</caption>
      {!compact && <thead><tr><td aria-hidden="true" />{matrix[0].map((_, j) => <th key={j} scope="col">{j}</th>)}</tr></thead>}
      <tbody>{matrix.map((row, i) => <tr key={i}>{!compact && <th scope="row">{i}</th>}{row.map((v, j) => <td key={j} className={selected(i, j)} style={{ background: cellFill(v, max) }} title={fmt(v)}>{compact ? <span className="rla-sr">{fmt(v)}</span> : <><span aria-hidden="true">{short(v)}</span><span className="rla-sr">{fmt(v)}</span></>}</td>)}</tr>)}</tbody>
    </table>}
    {compact && <p className="rla-array-note">Too many cells to print: shading grows with |entry| up to {short(max)}; pale cells are positive and cyan cells negative.</p>}
  </div>;
}
export function Matrices({ items }) { return <div className="rla-array-sequence">{items.map(([label, matrix], i) => <Matrix key={i} label={label} matrix={matrix} />)}</div>; }
const EXCERPT_ROWS = 12;
const cellText = v => v === null || v === undefined ? '—' : typeof v === 'number' ? fmt(v) : v;
// Data tables. hidden=true keeps an exact text equivalent for assistive technology without repeating the drawing on screen.
// Cells wrap. A table still wider than its column becomes one labelled card per row. A table longer than
// EXCERPT_ROWS shows its first rows with a row count and a button that shows every row.
export function Table({ label, headers, rows, hidden = false }) {
  const [wrapRef, tableRef, over] = useOverflow();
  const [all, setAll] = useState(false);
  const id = useId();
  if (hidden) return <div className="rla-sr"><table><caption>{label}</caption><thead><tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j}>{cellText(v)}</td>)}</tr>)}</tbody></table></div>;
  const long = rows.length > EXCERPT_ROWS, shown = long && !all ? rows.slice(0, EXCERPT_ROWS) : rows;
  const fieldEm = Math.min(14, Math.max(5, ...headers.map(h => String(h).length * .55 + 1), ...rows.flat().map(v => String(cellText(v)).length * .6 + 1)));
  return <div ref={wrapRef} className="rla-table">
    <div className="rla-array-name" id={`${id}-name`}>{label}</div>
    {over ? <ol className="rla-cards" aria-labelledby={`${id}-name`} style={{ '--rla-field': `${fieldEm.toFixed(1)}em` }}>
      {shown.map((row, i) => <li key={i}><dl>{row.map((v, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cellText(v)}</dd></div>)}</dl></li>)}
    </ol> : <table ref={tableRef}><caption>{label}</caption><thead><tr>{headers.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{shown.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j}>{cellText(v)}</td>)}</tr>)}</tbody></table>}
    {long && <p className="rla-table-more"><span>{all ? `All ${rows.length} rows shown.` : `Showing rows 1–${EXCERPT_ROWS} of ${rows.length}.`}</span> <button type="button" aria-expanded={all} onClick={() => setAll(v => !v)}>{all ? `Show the first ${EXCERPT_ROWS} rows` : `Show all ${rows.length} rows`}</button></p>}
  </div>;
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
  const [fitRef, px] = useColumnPx();
  // The reference label takes the first free spot (right or left end, above or below its line) that clears
  // every bar and value label at the label size this column will render.
  const font = labelUnits(px, width), textBox = (x, y, text, anchor) => { const w = text.length * font * .6, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [x0, y - font * .8, x0 + w, y + font * .25]; };
  const obstacles = values.flatMap((v, i) => { const x = 75 + slot * i, h = 170 * Math.abs(v) / max, ordinaryY = base - h - 9, valueY = refY !== null && refY >= ordinaryY - 14 && refY <= ordinaryY + 4 ? refY - 9 : ordinaryY; return [[x, base - h, x + 32, base], textBox(x + 16, valueY, short(v), 'middle')]; });
  const refText = reference === null ? '' : `reference ${fmt(reference)}`;
  const spots = refY === null ? [] : [{ x: width - 22, y: refY - 7, anchor: 'end' }, { x: width - 22, y: refY + font + 2, anchor: 'end' }, { x: 60, y: refY - 7, anchor: 'start' }, { x: 60, y: refY + font + 2, anchor: 'start' }];
  const refSpot = spots.find(p => { const b = textBox(p.x, p.y, refText, p.anchor); return !obstacles.some(o => o[0] < b[2] && b[0] < o[2] && o[1] < b[3] && b[1] < o[3]); }) ?? spots[0];
  if (font > NARROW_FONT) return <div ref={fitRef}><BarRows {...{ title, values, labels, max, reference, unit, split, selected, fill }} /></div>;
  return <div ref={fitRef}><Scene title={title} width={width} height={split !== null ? 300 : 280} description={`${title}. Bar heights use a common scale from 0 to ${fmt(max)} ${unit}${reference === null ? '' : `; dashed reference line at ${fmt(reference)}`}${split === null ? '' : `; the first ${split} bars are kept (amber), the rest are the tail (pale)`}.`}>
    <path d={`M55 35V${base}H${width - 20}`} stroke="#788492" fill="none" /><text x="55" y="22" fill="#b9c0ca">{unit} · scale 0 to {fmt(max)}</text>
    {refY !== null && <><line x1="55" x2={width - 20} y1={refY} y2={refY} stroke="#dae0e7" strokeDasharray="5 4" /><text className="rla-halo" x={refSpot.x} y={refSpot.y} textAnchor={refSpot.anchor} fill="#dae0e7">reference {fmt(reference)}</text></>}
    {values.map((v, i) => { const x = 75 + slot * i, h = 170 * Math.abs(v) / max, ordinaryY = base - h - 9, valueY = refY !== null && refY >= ordinaryY - 14 && refY <= ordinaryY + 4 ? refY - 9 : ordinaryY; return <g key={i}><rect x={x} y={base - h} width="32" height={h} fill={fill(i)} />{selected === i && <rect x={x - 4} y={base - h - 4} width="40" height={h + 8} fill="none" stroke={AMBER} strokeWidth="2.5" />}<text className="rla-halo" x={x + 16} y={valueY} textAnchor="middle" fill="#e8e3d6">{short(v)}</text><text x={x + 16} y={base + 25} textAnchor="middle" fill={selected === i ? AMBER : '#d0d4dc'}>{labels?.[i] ?? i + 1}</text></g>; })}
    {split !== null && split > 0 && split < values.length && <g><line x1={75 + slot * split - (slot - 32) / 2} x2={75 + slot * split - (slot - 32) / 2} y1="40" y2={base + 36} stroke="#eef0f4" strokeDasharray="4 4" /><text x={75 + slot * split - (slot - 32) / 2 - 8} y={base + 58} textAnchor="end" fill={AMBER}>kept: k = {split}</text><text x={75 + slot * split - (slot - 32) / 2 + 8} y={base + 58} fill={NEUTRAL}>tail</text></g>}
  </Scene></div>;
}
// Above this many user units per label, a horizontal composition would shrink its labels too far, so
// the drawing switches to its narrow-column composition.
const NARROW_FONT = 16.8;
// Narrow columns: one horizontal bar per value, read top to bottom, on the same common scale.
function BarRows({ title, values, labels, max, reference, unit, split, selected, fill }) {
  const width = 360, names = values.map((_, i) => String(labels?.[i] ?? i + 1)), printed = values.map(short);
  const nameW = Math.max(28, ...names.map(n => n.length * 9 + 10)), valueW = Math.max(40, ...printed.map(p => p.length * 9 + 12));
  const x0 = nameW + 8, length = width - x0 - valueW, X = v => x0 + length * Math.abs(v) / max;
  const gap = split !== null && split > 0 && split < values.length ? 46 : 0;
  const rowY = i => 44 + i * 30 + (gap && i >= split ? gap : 0), bottom = rowY(values.length - 1) + 30;
  const height = bottom + (reference === null ? 6 : 30);
  return <Scene title={title} width={width} height={height} description={`${title}. One row per value; bar lengths use a common scale from 0 to ${fmt(max)} ${unit}${reference === null ? '' : `; dashed reference line at ${fmt(reference)}`}${split === null ? '' : `; the first ${split} bars are kept (amber), the rest are the tail (pale)`}.`}>
    <text x="4" y="20" fill="#b9c0ca">{unit} · scale 0 to {fmt(max)}</text>
    <path d={`M${x0} 32V${bottom}`} stroke="#788492" fill="none" />
    {values.map((v, i) => { const y = rowY(i); return <g key={i}>
      <text x={nameW} y={y + 14} textAnchor="end" fill={selected === i ? AMBER : '#d0d4dc'}>{names[i]}</text>
      <rect x={x0} y={y} width={X(v) - x0} height="18" fill={fill(i)} />
      {selected === i && <rect x={x0 - 4} y={y - 4} width={X(v) - x0 + 8} height="26" fill="none" stroke={AMBER} strokeWidth="2.5" />}
      <text className="rla-halo" x={X(v) + 8} y={y + 14} fill="#e8e3d6">{printed[i]}</text>
    </g>; })}
    {gap > 0 && <g><text x={x0} y={rowY(split - 1) + 40} fill={AMBER}>kept: k = {split}</text><line x1="4" x2={width - 4} y1={rowY(split - 1) + 50} y2={rowY(split - 1) + 50} stroke="#eef0f4" strokeDasharray="4 4" /><text x={x0} y={rowY(split) - 6} fill={NEUTRAL}>tail</text></g>}
    {reference !== null && <><line x1={X(reference)} x2={X(reference)} y1="32" y2={bottom + 2} stroke="#dae0e7" strokeDasharray="5 4" /><text className="rla-halo" x={Math.min(Math.max(X(reference), 4), width - 4)} y={bottom + 22} textAnchor={X(reference) > width * .6 ? 'end' : X(reference) < width * .3 ? 'start' : 'middle'} fill="#dae0e7">reference {fmt(reference)}</text></>}
  </Scene>;
}
export function Contraction({ title, left, right, leftLabel, rightLabel }) {
  const products = left.map((v, i) => v * right[i]); let total = 0;
  const sums = products.map(v => (total += v));
  const all = [...left, ...right, ...products, ...sums], chars = Math.max(...all.map(v => short(v).length)), cell = Math.max(80, chars * 10 + 24);
  const a = 60, b = a + cell + 50, op = b + cell + 40, product = op + 38, plus = product + cell + 42, running = plus + 35, width = running + cell + 30, height = 100 + left.length * 76;
  const [fitRef, px] = useColumnPx();
  const description = `Paired zero-based addresses select ${leftLabel} and ${rightLabel}. Each multiply feeds an addition with the previous partial sum, starting at zero. Final value ${fmt(total)}.`;
  if (labelUnits(px, width) > NARROW_FONT) return <div ref={fitRef}><ContractionStack {...{ title, description, left, right, leftLabel, rightLabel, products, sums, total, chars }} /></div>;
  return <div ref={fitRef}><Scene title={title} width={width} height={height} description={description}>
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
  </Scene></div>;
}
// Narrow columns: each address j takes two lines. The pair and its product run along the first line; the
// addition hangs below the product, takes the previous partial sum from the right-hand lane, and feeds the
// new partial sum underneath.
function ContractionStack({ title, description, left, right, leftLabel, rightLabel, products, sums, total, chars }) {
  const c = Math.max(56, Math.round(chars * 10.5 + 14)), a = 52, b = a + c + 12, op = b + c + 24, product = op + 26, lane = product + c + 12, width = lane + 8;
  const group = 128, top = 58, height = top + (left.length - 1) * group + 98 + 34;
  return <Scene title={title} width={width} height={height} description={description}>
    <text x={a} y="24" fill={AMBER}>{leftLabel}</text><text x={b} y="24" fill={CYAN}>{rightLabel}</text><text x={product} y="24" fill="#d0d7e2">product</text>
    {left.map((v, i) => { const y = top + i * group, plusY = y + 41, sumY = y + 82, mid = product + c / 2; return <g key={i}>
      <text x="2" y={y + 5} fill="#c3c9d3">j = {i}</text>
      <rect x={a} y={y - 16} width={c} height="32" fill={AMBER} fillOpacity=".09" stroke={AMBER} /><text x={a + c / 2} y={y + 5} textAnchor="middle" fill={AMBER}>{short(v)}</text>
      <rect x={b} y={y - 16} width={c} height="32" fill={CYAN} fillOpacity=".09" stroke={CYAN} strokeDasharray="5 3" /><text x={b + c / 2} y={y + 5} textAnchor="middle" fill={CYAN}>{short(right[i])}</text>
      <path d={`M${a + c} ${y}h6v-24H${op}v13 M${b + c} ${y}H${op - 11} M${op + 11} ${y}H${product}`} fill="none" stroke="#8d97a6" />
      <circle cx={op} cy={y} r="11" fill="#080808" stroke="#b8c2cf" /><text x={op} y={y + 5} textAnchor="middle" fill="#e4e8ee">×</text>
      <rect x={product} y={y - 16} width={c} height="32" fill="none" stroke={NEUTRAL} /><text x={mid} y={y + 5} textAnchor="middle" fill={NEUTRAL}>{short(products[i])}</text>
      <path d={`M${mid} ${y + 16}V${plusY - 11} M${mid} ${plusY + 11}V${sumY - 16}`} fill="none" stroke="#8d97a6" />
      <circle cx={mid} cy={plusY} r="11" fill="#080808" stroke="#b8c2cf" /><text x={mid} y={plusY + 5} textAnchor="middle" fill="#e4e8ee">+</text>
      {i === 0 ? <text x={mid + 18} y={plusY + 5} fill="#cbd2dd">0</text> : <path d={`M${product + c} ${sumY - group}H${lane}V${plusY}H${mid + 11}`} fill="none" stroke="#cbd2dd" strokeDasharray="3 3" />}
      <text x={product - 10} y={sumY + 5} textAnchor="end" fill="#d0d7e2">partial sum</text>
      <rect x={product} y={sumY - 16} width={c} height="32" fill={NEUTRAL} fillOpacity=".1" stroke={NEUTRAL} /><text x={mid} y={sumY + 5} textAnchor="middle" fill={NEUTRAL}>{short(sums[i])}</text>
    </g>; })}
    <text x={width - 4} y={height - 9} textAnchor="end" fill={AMBER}>sum = {fmt(total)}</text>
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
  const id = useId().replace(/:/g, ''), X = v => 70 + 360 * (Math.log10(Math.max(v, 10 ** LOG_LO)) - LOG_LO) / (LOG_HI - LOG_LO), height = 76 + rows.length * 78;
  const ticks = Array.from({ length: LOG_HI - LOG_LO + 1 }, (_, i) => LOG_LO + i);
  const exponent = t => `10${[...String(t)].map(c => SUPERSCRIPT[c]).join('')}`;
  // Labels on a row never sit on the dashed floor line: each takes the first candidate position (by the
  // floor's position) whose estimated box clears the line and the labels already placed. Grid lines run
  // only beside each row's total bar, which is the quantity on the log axis, and stop at its value label.
  const [fitRef, px] = useColumnPx();
  const font = labelUnits(px, 470), floorX = floor > 0 ? X(floor) : null;
  const span = (x, text, anchor) => { const w = [...text].length * font * .6; return anchor === 'end' ? [x - w, x] : [x, x + w]; };
  const clear = ([a, b], taken) => a >= 2 && b <= 468 && (floorX === null || b < floorX - 5 || a > floorX + 5) && taken.every(([c, d]) => b < c - 8 || a > d + 8);
  const place = (text, candidates, taken) => { const spot = candidates.find(([x, anchor]) => clear(span(x, text, anchor), taken)) ?? candidates[0]; taken.push(span(spot[0], text, spot[1])); return spot; };
  const layout = rows.map((r, i) => {
    const y = 58 + i * 78, total = r.range + r.truncation, rangeShare = total ? r.range / total : 0;
    const valueText = short(total), outText = `outside Q ${Math.round(100 * rangeShare)}%`, inText = `inside Q ${Math.round(100 * (1 - rangeShare))}%`;
    const f = floorX ?? 0, end = Math.min(X(total) + 6, 400);
    const valueTaken = [], value = place(valueText, [[end, 'start'], [Math.max(end, f + 8), 'start'], [f - 8, 'end']], valueTaken);
    const shares = [];
    const outside = place(outText, [[70, 'start'], [f + 8, 'start'], [f - 8, 'end']], shares);
    const inside = place(inText, [[430, 'end'], [466, 'end'], [f - 8, 'end'], [f + 8, 'start'], [shares[0][1] + 12, 'start']], shares);
    return { r, y, total, rangeShare, valueText, outText, inText, value, valueSpan: valueTaken[0], outside, inside };
  });
  return <div ref={fitRef}><Scene title="Squared reconstruction error on a fixed logarithmic axis" width={470} height={height} description={`Each row: bar to total squared error on a log axis from 0.001 to 1000, then a strip splitting it into the part outside Q (hatched cyan) and the part discarded inside Q (pale). Dashed amber line: rank-${rank} floor ${fmt(floor)}. ${rows.map(r => `${r.label}: total ${fmt(r.range + r.truncation)}, outside Q ${fmt(r.range)}, inside Q ${fmt(r.truncation)}`).join('; ')}.`}>
    <defs><Hatch id={`${id}-h`} color={CYAN} /></defs>
    <text x="70" y="20" fill="#cbd0d8">squared error, log scale</text>
    {ticks.map(t => { const x = X(10 ** t); return <g key={t}>{layout.map((row, i) => row.total > 0 && (x < row.valueSpan[0] - 3 || x > row.valueSpan[1] + 3) && <line key={i} x1={x} x2={x} y1={row.y - 4} y2={row.y + 22} stroke="#2e333b" />)}<text x={x} y={height - 12} textAnchor="middle" fill="#aeb8c7">{exponent(t)}</text></g>; })}
    {floor > 0 && <g><line x1={X(floor)} x2={X(floor)} y1="28" y2={height - 30} stroke={AMBER} strokeDasharray="4 3" strokeWidth="2" /><text className="rla-halo" x={X(floor) > 300 ? X(floor) - 6 : X(floor) + 6} y="42" textAnchor={X(floor) > 300 ? 'end' : 'start'} fill={AMBER}>rank-{rank} floor {short(floor)}</text></g>}
    {layout.map(({ r, y, total, rangeShare, valueText, outText, inText, value, outside, inside }, i) => <g key={i}>
      <text x="62" y={y + 13} textAnchor="end" fill="#d6dae2">{r.label}</text>
      {total > 0 ? <><rect x="70" y={y} width={X(total) - 70} height="18" fill={NEUTRAL} fillOpacity=".25" stroke={NEUTRAL} /><text className="rla-halo" x={value[0]} y={y + 14} textAnchor={value[1]} fill="#ece6d8">{valueText}</text>
        <rect x="70" y={y + 26} width={360 * rangeShare} height="14" fill={`url(#${id}-h)`} /><rect x={70 + 360 * rangeShare} y={y + 26} width={360 * (1 - rangeShare)} height="14" fill={NEUTRAL} fillOpacity=".85" />
        <text className="rla-halo" x={outside[0]} y={y + 60} textAnchor={outside[1]} fill={CYAN}>{outText}</text><text className="rla-halo" x={inside[0]} y={y + 60} textAnchor={inside[1]} fill={NEUTRAL}>{inText}</text></>
        : <text x="70" y={y + 14} fill="#ece6d8">no error: total 0, nothing to split</text>}
    </g>)}
  </Scene></div>;
}
export function Squares({ values, labels, maximum = null, title = 'Entry-square contributions', colors = null, split = null }) {
  const max = maximum ?? Math.max(1, ...values.map(Math.abs)), side = 70 / max, slot = Math.max(96, ...values.map((v, i) => `${labels?.[i] ?? i}: ${short(v * v)}`.length * 8.6 + 26)), width = Math.max(440, values.length * slot + 40);
  const fill = i => colors ? colors[i % colors.length] : split !== null ? (i < split ? AMBER : NEUTRAL) : NEUTRAL;
  // Narrow columns: the same squares wrap into rows of a 360-unit scene, so labels keep their size.
  const [fitRef, px] = useColumnPx();
  const narrow = labelUnits(px, width) > NARROW_FONT, perRow = narrow ? Math.max(1, Math.floor(340 / slot)) : values.length;
  const sceneWidth = narrow ? 360 : width, rows = Math.ceil(values.length / perRow), at = i => [30 + (i % perRow) * slot - (narrow ? 10 : 0), Math.floor(i / perRow) * 125];
  return <div ref={fitRef}><Scene title={title} width={sceneWidth} height={135 + (rows - 1) * 125} description={`${title}. Each square side is proportional to absolute value, so its area is proportional to the squared value: ${values.map((v, i) => `${labels?.[i] ?? i} ${fmt(v * v)}`).join(", ")}.`}>{values.map((v, i) => { const [x, dy] = at(i); return <g key={i}><rect x={x} y={dy + 90 - Math.abs(v) * side} width={Math.abs(v) * side} height={Math.abs(v) * side} fill={fill(i)} opacity=".85" /><text x={x} y={dy + 118} fill="#d0d4dc">{labels?.[i] ?? i}: {short(v * v)}</text></g>; })}</Scene></div>;
}
