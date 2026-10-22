import { useId, useState } from 'react';
import { applyMatrix, dot, formatVectorNumber as number, linearMapPresets, matrixProduct, measurementTensor, parseSmallMatrix, productCell, projectVector, reduceMeasurementTensor, tensorAxisNames } from '../../data/vector-tensor-models.js';
import { FlowLab, FlowSlider } from './LessonFlow.jsx';
import { CompositionDrawing, MatrixDrawing } from './VectorTensorFigures.jsx';
import './vector-tensor-labs.css';
const pair = v => `(${v.map(number).join(', ')})`;
const signed = value => String(value).replace(/-/g, '−');
const spair = v => signed(pair(v));
const PAD = 38;
// Equal physical x/y scale: one data unit is `unit` px on both axes.
function planeFrame({ domain = [-6, 6], xDomain, yDomain, unit }) {
  const xd = xDomain || domain, yd = yDomain || domain;
  const u = unit || 264 / Math.max(xd[1] - xd[0], yd[1] - yd[0]);
  const width = 2 * PAD + (xd[1] - xd[0]) * u, height = 2 * PAD + (yd[1] - yd[0]) * u;
  return { xd, yd, u, width, height, xy: ([x, y]) => [PAD + (x - xd[0]) * u, height - PAD - (y - yd[0]) * u] };
}
// The part of the line {t·d} inside the frame, or null.
function clipLine(d, xd, yd) {
  let lo = -Infinity, hi = Infinity;
  for (const [component, [a, b]] of [[d[0], xd], [d[1], yd]]) {
    if (component === 0) { if (a > 0 || b < 0) return null; continue; }
    const t1 = a / component, t2 = b / component;
    lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
  }
  return lo < hi ? [d.map(c => c * lo), d.map(c => c * hi)] : null;
}
const textWidth = text => [...text].reduce((w, ch) => w + (/[₀-₉]/.test(ch) ? 6.5 : /[ .,()=]/.test(ch) ? 5 : 9), 0);
const boxOf = (x, y, text, anchor, size = 15) => {
  const w = textWidth(text) * size / 15, left = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return [left - 2, y - size * .8 - 2, left + w + 2, y + size * .25 + 2];
};
const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const CANDIDATES = [[10, -10, 'start'], [10, 20, 'start'], [-10, -10, 'end'], [-10, 20, 'end'], [0, -14, 'middle'], [0, 26, 'middle'], [14, 5, 'start'], [-14, 5, 'end'], [18, -22, 'start'], [-18, -22, 'end'], [18, 32, 'start'], [-18, 32, 'end'], [0, -30, 'middle'], [0, 42, 'middle'], [28, 5, 'start'], [-28, 5, 'end']];
// Greedy placement: preferred offset first, then alternatives that stay inside the drawing and clear of earlier labels and endpoints.
function placeLabels(items, obstacles, width, height) {
  const placed = [];
  for (const item of items) {
    const options = [[item.dx ?? 10, item.dy ?? -12, item.anchor || 'start'], ...CANDIDATES];
    let chosen = null;
    for (const [dx, dy, anchor] of options) {
      const x = item.at[0] + dx, y = item.at[1] + dy, box = boxOf(x, y, item.label, anchor);
      if (box[0] < 1 || box[1] < 1 || box[2] > width - 1 || box[3] > height - 1) continue;
      if (placed.some(p => overlaps(p.box, box)) || obstacles.some(o => o !== item.own && overlaps(o, box))) continue;
      chosen = { ...item, x, y, anchor, box }; break;
    }
    if (!chosen && item.optional) continue; // a segment label that cannot fit cleanly is left to the readout
    if (!chosen) { const [dx, dy, anchor] = options[0], x = Math.min(width - 4, Math.max(4, item.at[0] + dx)), y = Math.min(height - 4, Math.max(16, item.at[1] + dy)); chosen = { ...item, x, y, anchor, box: boxOf(x, y, item.label, anchor) }; }
    placed.push(chosen);
  }
  return placed;
}
function CoordinatePlane({ label, vectors = [], segments = [], lines = [], polygon, rightAngle, domain, xDomain, yDomain, unit, className = '' }) {
  const id = useId().replace(/:/g, ''), frame = planeFrame({ domain, xDomain, yDomain, unit }), { xd, yd, xy, width, height } = frame, origin = xy([0, 0]);
  const range = ([a, b]) => Array.from({ length: Math.floor(b) - Math.ceil(a) + 1 }, (_, i) => Math.ceil(a) + i);
  const xTicks = range(xd), yTicks = range(yd), every = Math.max(xd[1] - xd[0], yd[1] - yd[0]) > 7 ? 2 : 1;
  const top = PAD - 12, bottom = height - PAD + 12, left = PAD - 12, right = width - PAD + 12;
  const endpoints = vectors.map(v => { const [x, y] = xy(v.to); return [x - 6, y - 6, x + 6, y + 6]; });
  const items = [];
  for (const v of vectors) {
    const start = xy(v.from || [0, 0]), end = xy(v.to), at = v.labelAt === 'mid' ? [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2] : end;
    const same = items.find(item => Math.abs(item.at[0] - at[0]) < .5 && Math.abs(item.at[1] - at[1]) < .5);
    if (same) same.label += ` / ${v.label}`; else items.push({ at, label: v.label, dx: v.dx, dy: v.dy, anchor: v.anchor, own: v.labelAt === 'mid' ? null : endpoints[vectors.indexOf(v)] });
  }
  for (const s of segments) if (s.label) { const a = xy(s.from), b = xy(s.to); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 20) items.push({ at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], label: s.label, dx: s.dx, dy: s.dy, anchor: s.anchor, optional: s.optional }); }
  const fixed = [[right - 2, origin[1] - 8, 'x', 'end'], [origin[0] + 8, top + 12, 'y', 'start'], [origin[0] - 6, origin[1] + 18, '0', 'end']].map(([x, y, text, anchor]) => ({ x, y, text, anchor, box: boxOf(x, y, text, anchor) }));
  const placed = placeLabels(items, [...endpoints, ...fixed.map(t => t.box)], width, height);
  const tickLabels = [...xTicks.filter(t => t !== 0 && t % every === 0).map(t => ({ x: xy([t, 0])[0], y: origin[1] + 18, text: signed(t), anchor: 'middle' })), ...yTicks.filter(t => t !== 0 && t % every === 0).map(t => ({ x: origin[0] - 9, y: xy([0, t])[1] + 5, text: signed(t), anchor: 'end' }))]
    .filter(t => { const box = boxOf(t.x, t.y, t.text, t.anchor, 12); return !placed.some(p => overlaps(p.box, box)) && !endpoints.some(o => overlaps(o, box)); });
  let mark = null;
  if (rightAngle) {
    const p = xy(rightAngle.at), d = xy(rightAngle.along), o = origin, q = xy(rightAngle.to);
    const along = [d[0] - o[0], d[1] - o[1]], across = [q[0] - p[0], q[1] - p[1]], la = Math.hypot(...along), lr = Math.hypot(...across), s = 9;
    if (la > 0 && lr > s + 3) {
      const a = along.map(c => c / la * (rightAngle.backward ? -1 : 1) * s), b = across.map(c => c / lr * s);
      mark = `M${p[0] + a[0]},${p[1] + a[1]} L${p[0] + a[0] + b[0]},${p[1] + a[1] + b[1]} L${p[0] + b[0]},${p[1] + b[1]}`;
    }
  }
  return <svg className={`vector-coordinate-plane ${className}`} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: `${Math.round(width)}px` }} role="img" aria-label={label} data-domain={xDomain || yDomain ? `${xd.join(',')};${yd.join(',')}` : xd.join(',')}>
    <title>{label}</title><defs><marker id={id} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7" fill="context-stroke" /></marker></defs>
    <g className="vector-grid-line">{xTicks.map(t => <line key={`x${t}`} x1={xy([t, 0])[0]} y1={PAD} x2={xy([t, 0])[0]} y2={height - PAD} />)}{yTicks.map(t => <line key={`y${t}`} x1={PAD} y1={xy([0, t])[1]} x2={width - PAD} y2={xy([0, t])[1]} />)}</g>
    <path d={`M${left},${origin[1]} H${right} M${origin[0]},${bottom} V${top}`} className="vector-coordinate-axis" />
    {fixed.map(t => <text key={t.text} x={t.x} y={t.y} textAnchor={t.anchor}>{t.text}</text>)}
    {tickLabels.map((t, i) => <text key={i} className="vector-tick-label" x={t.x} y={t.y} textAnchor={t.anchor}>{t.text}</text>)}
    {lines.map((l, i) => { const ends = clipLine(l.through, xd, yd); return ends && <line key={i} className="vector-line-through" x1={xy(ends[0])[0]} y1={xy(ends[0])[1]} x2={xy(ends[1])[0]} y2={xy(ends[1])[1]} />; })}
    {polygon && <polygon className="vector-unit-region" points={polygon.map(v => xy(v).join(',')).join(' ')} />}
    {segments.map((s, i) => <line key={i} x1={xy(s.from)[0]} y1={xy(s.from)[1]} x2={xy(s.to)[0]} y2={xy(s.to)[1]} className={`vector-arrow ${s.kind || 'residual'}`} />)}
    {mark && <path className="vector-right-angle" d={mark} />}
    {vectors.map((v, i) => { const start = xy(v.from || [0, 0]), end = xy(v.to); return <g key={i}><line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} className={`vector-arrow ${v.kind}`} markerEnd={Math.hypot(start[0] - end[0], start[1] - end[1]) < 1 ? undefined : `url(#${id})`} /><circle cx={end[0]} cy={end[1]} r="3.5" className={`vector-endpoint ${v.kind}`} /></g>; })}
    {placed.map((v, i) => <text key={i} className="vector-label-halo" x={v.x} y={v.y} textAnchor={v.anchor}>{v.label}</text>)}
  </svg>;
}
function NumericMatrix({ values, caption, selectedRow, selectedColumn, selectedCell, onSelect, columns, columnKinds }) {
  return <div className="vector-matrix-scroll" tabIndex={0} role="region" aria-label={caption}><table className="vector-value-matrix"><caption>{caption}</caption>{columns && <thead><tr>{columns.map((name, j) => <th key={j} scope="col" className={columnKinds?.[j] ? `column-${columnKinds[j]}` : ''}>{name}</th>)}</tr></thead>}<tbody>{values.map((row, i) => <tr key={i}>{row.map((value, j) => {
    const selected = selectedRow === i || selectedColumn === j || (selectedCell?.[0] === i && selectedCell?.[1] === j);
    const classes = [selected ? 'is-selected' : '', columnKinds?.[j] ? `column-${columnKinds[j]}` : ''].filter(Boolean).join(' ');
    return <td key={j} className={classes}>{onSelect ? <button type="button" aria-label={`Output row ${i}, column ${j}: ${number(value)}`} aria-pressed={selected} onClick={() => onSelect(i, j)}>{number(value)}</button> : signed(number(value))}</td>;
  })}</tr>)}</tbody></table></div>;
}
export function VectorCombinationFigure() {
  return <figure className="vector-inline-figure" aria-label="Two displacement arrows joined head to tail"><CoordinatePlane domain={[-2, 4]} label="Move (2,1), then (-1,2), ending at (1,3)." vectors={[{ to: [2, 1], kind: 'basis-one', label: 'u=(2,1)', dx: 10, dy: 20 }, { from: [2, 1], to: [1, 3], kind: 'basis-two', label: 'v=(−1,2)', labelAt: 'mid', dx: 12, dy: 2 }, { to: [1, 3], kind: 'original', label: 'u+v=(1,3)', labelAt: 'mid', dx: -12, dy: 0, anchor: 'end' }]} /><p>First u: two east, one north. Dashed v: one west, two north from u’s tip. Amber u+v=(1,3) runs from start to finish. Equal coordinate scales use metres.</p></figure>;
}
export function ProjectionGeometryFigure() {
  return <figure className="vector-inline-figure" aria-label="A vector separated into an along-line point and a perpendicular remainder"><CoordinatePlane xDomain={[-0.5, 4]} yDomain={[-0.5, 2.5]} unit={72} className="is-zoomed" label="Zoomed first quadrant: v=(3,2), the line through u=(2,1), point p=(3.2,1.6) on that line, and the dotted remainder r=v−p=(−0.2,0.4) meeting the line at a right angle." lines={[{ through: [2, 1] }]} vectors={[{ to: [2, 1], kind: 'basis-two', label: 'u=(2,1)', dx: 4, dy: 24 }, { to: [3.2, 1.6], kind: 'basis-one', label: 'p=(3.2,1.6)', dx: 10, dy: 22 }, { to: [3, 2], kind: 'original', label: 'v=(3,2)', dx: -12, dy: -10, anchor: 'end' }]} segments={[{ from: [3.2, 1.6], to: [3, 2], label: 'r=v−p', dx: 12, dy: -4 }]} rightAngle={{ at: [3.2, 1.6], along: [2, 1], to: [3, 2], backward: true }} /><p>The pale dashed line extends u in both directions. p lies on it; the dotted remainder r=v−p meets it at the marked right angle. This frame is zoomed to x from −0.5 to 4 and y from −0.5 to 2.5 metres with equal scales; the lab below uses wider fixed axes. The next calculation finds p rather than assuming its coordinates.</p></figure>;
}
export function VectorProjectionLab() {
  const [horizontal, setHorizontal] = useState(1), [vertical, setVertical] = useState(3), [directionKey, setDirectionKey] = useState('diagonal');
  const vector = [horizontal, vertical], direction = { diagonal: [2, 1], horizontal: [1, 0], zero: [0, 0] }[directionKey], result = projectVector(vector, direction);
  return <FlowLab label="Separate a vector into along-line and perpendicular parts"><div className="vector-investigation" data-lab="vector-projection">
    <CoordinatePlane domain={[-5, 5]} unit={34} className="is-large" label={`v=${pair(vector)}, u=${pair(direction)}; ${result.projection ? `p=${pair(result.projection)}, remainder=${pair(result.residual)}` : 'no projection line'}`} lines={result.projection ? [{ through: direction }] : []} vectors={[{ to: direction, kind: 'basis-two', label: 'u', dx: -12, dy: 22, anchor: 'end' }, ...(result.projection ? [{ to: result.projection, kind: 'basis-one', label: 'p', dx: 12, dy: 10 }] : []), { to: vector, kind: 'original', label: 'v', dx: 0, dy: -18, anchor: 'middle' }]} segments={result.projection ? [{ from: result.projection, to: vector, label: 'r', dx: 12, dy: 0 }] : []} rightAngle={result.projection ? { at: result.projection, along: direction, to: vector, backward: result.coefficient > 0 } : null} />
    <div className="vector-controls"><FlowSlider name="v horizontal coordinate" value={horizontal} onChange={setHorizontal} min={-4} max={4} step={.25} /><FlowSlider name="v vertical coordinate" value={vertical} onChange={setVertical} min={-4} max={4} step={.25} /><label>Direction u<select value={directionKey} onChange={e => setDirectionKey(e.target.value)}><option value="diagonal">u=(2,1)</option><option value="horizontal">u=(1,0)</option><option value="zero">u=(0,0): no direction</option></select></label></div>
    <div className="vector-result" aria-live="polite"><p>v={spair(vector)}; dashed u={spair(direction)}; v·u={signed(number(result.product))}.</p>{result.projection ? <><p data-result="projection">p={spair(result.projection)}, coefficient {signed(number(result.coefficient))}; dotted remainder r=v−p={spair(result.residual)}.</p><p data-result="residual">r·u={signed(number(dot(result.residual, direction)))}. Cosine: {result.cosine === null ? 'undefined for zero v' : signed(number(result.cosine))}.</p></> : <p role="status">u·u=0: no projection line. Dot product remains zero.</p>}</div>
    <button type="button" onClick={() => { setHorizontal(1); setVertical(3); setDirectionKey('diagonal'); }}>Reset projection</button>
    <p>The pale dashed line is every multiple of u; the small square marks the right angle between it and r. Try v=(−1,2): p=0, so the entire vector is perpendicular remainder. Then v=(−2,−1): p=v, on the opposite half of u’s line. Fixed [−5,5] axes keep lengths comparable; coincident endpoint names are combined without moving points.</p>
  </div></FlowLab>;
}
const SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];
// Two fixed equal-scale frames: the close frame whenever every drawn point fits, otherwise the wide frame.
export function linearMapFrame(points) {
  return points.every(([x, y]) => x >= -2.6 && x <= 3.6 && y >= -2.6 && y <= 3.6) ? [-3, 4] : [-5, 5];
}
export function LinearMapLab() {
  const [preset, setPreset] = useState('shear'), [horizontal, setHorizontal] = useState(2), [vertical, setVertical] = useState(1);
  const matrix = linearMapPresets[preset].matrix, vector = [horizontal, vertical], output = applyMatrix(matrix, vector), first = applyMatrix(matrix, [1, 0]), second = applyMatrix(matrix, [0, 1]), contribution = first.map(v => v * horizontal);
  const image = SQUARE.map(p => applyMatrix(matrix, p)), domain = linearMapFrame([vector, output, contribution, first, second, ...image, [1, 0], [0, 1]]), frameText = `[${signed(domain[0])},${domain[1]}]`;
  const h = signed(number(horizontal)), v = signed(number(vertical));
  return <FlowLab label="Matrix columns transform a square and input vector"><div className="vector-investigation" data-lab="linear-map">
    <div className="vector-two-planes"><div><p>Input · e₁=(1,0), e₂=(0,1) · frame {frameText}</p><CoordinatePlane domain={domain} label={`Unit square and x=${pair(vector)}`} polygon={SQUARE} vectors={[{ to: [1, 0], kind: 'basis-one', label: 'e₁', dx: 4, dy: 22 }, { to: [0, 1], kind: 'basis-two', label: 'e₂', dx: -12, dy: -4, anchor: 'end' }, { to: vector, kind: 'original', label: 'x', dx: 10, dy: -12 }]} /></div><div><p>Output · columns c₁=Ae₁, c₂=Ae₂ · frame {frameText}</p><CoordinatePlane domain={domain} label={`Image square; columns ${pair(first)}, ${pair(second)}; Ax=${pair(output)}`} polygon={image} vectors={[{ to: first, kind: 'basis-one', label: 'c₁', dx: 4, dy: 22 }, { to: second, kind: 'basis-two', label: 'c₂', dx: -12, dy: -4, anchor: 'end' }, { to: output, kind: 'original', label: 'Ax', dx: 10, dy: -12 }]} segments={[{ from: [0, 0], to: contribution, kind: 'scaled-one', label: `${h}c₁`, dx: 0, dy: 22, anchor: 'middle', optional: true }, { from: contribution, to: output, kind: 'scaled-two', label: `${v}c₂`, dx: 12, dy: 4, optional: true }]} /></div></div>
    <div className="vector-controls"><label>Linear map<select value={preset} onChange={e => setPreset(e.target.value)}>{Object.entries(linearMapPresets).map(([key, value]) => <option key={key} value={key}>{value.name}</option>)}</select></label><FlowSlider name="x first coordinate" value={horizontal} onChange={setHorizontal} min={-2} max={2} step={.25} /><FlowSlider name="x second coordinate" value={vertical} onChange={setVertical} min={-2} max={2} step={.25} /></div>
    <NumericMatrix values={matrix} columns={['column 1 = c₁', 'column 2 = c₂']} columnKinds={['one', 'two']} caption="A · solid pale column 1 is c₁, dashed cyan column 2 is c₂; rows calculate output coordinates" /><p className="vector-result" data-result="map-output" aria-live="polite">c₁={spair(first)}, c₂={spair(second)}; <strong>Ax={h}c₁+{v}c₂={spair(output)}</strong>. The dotted segments {h}c₁ (pale) and {v}c₂ (cyan) join head to tail at Ax.</p>
    <button type="button" onClick={() => { setPreset('shear'); setHorizontal(2); setVertical(1); }}>Reset map</button><p>Both panels share one equal-scale frame, named above each panel: [−3,4] whenever every arrow and the square fit, otherwise [−5,5]. Identity preserves x; collapse keeps only x₁+x₂; zero loses both coordinates. The shaded unit-square image can collapse to a line or point.</p>
  </div></FlowLab>;
}
export function MatrixProductLab() {
  const defaults = { left: [[2, 1], [0, 3], [1, 2]], right: [[3, 2], [5, 4]] };
  const [leftText, setLeftText] = useState('2,1;0,3;1,2'), [rightText, setRightText] = useState('3,2;5,4'), [active, setActive] = useState(defaults), [selection, setSelection] = useState([0, 0]), [terms, setTerms] = useState(0), [error, setError] = useState('');
  const result = productCell(active.left, active.right, selection[0], selection[1], terms);
  function edit(side, text) {
    const leftDraft = side === 'left' ? text : leftText, rightDraft = side === 'right' ? text : rightText;
    if (side === 'left') setLeftText(text); else setRightText(text);
    try { const left = parseSmallMatrix(leftDraft), right = parseSmallMatrix(rightDraft); matrixProduct(left, right); setActive({ left, right }); setSelection(([r, c]) => [Math.min(r, left.length - 1), Math.min(c, right[0].length - 1)]); setTerms(t => Math.min(t, right.length)); setError(''); }
    catch (failure) { setError(failure.message); }
  }
  return <FlowLab label="Inspect a row-column matrix contraction"><div className="vector-investigation" data-lab="matrix-product">
    <div className="vector-product-grid"><NumericMatrix values={active.left} selectedRow={selection[0]} caption={`Left · (${active.left.length},${active.left[0].length}), order row ${selection[0]}`} /><span className="vector-operation-symbol">×</span><NumericMatrix values={active.right} selectedColumn={selection[1]} caption={`Right · (${active.right.length},${active.right[0].length}), resource column ${selection[1]}`} /><span className="vector-operation-symbol">=</span><NumericMatrix values={result.result} selectedCell={selection} caption="Full product · select one output" onSelect={(r, c) => { setSelection([r, c]); setTerms(0); }} /></div>
    <ol className="vector-product-terms">{result.contributions.map(term => <li key={term.index} className={term.index < terms ? 'is-included' : ''}>k={term.index}: {number(term.left)} × {number(term.right)} = {number(term.product)} · {term.index < terms ? 'added' : 'not yet in partial sum'}</li>)}</ol>
    <div className="vector-controls"><label>Left matrix · commas within rows; semicolons between rows<input value={leftText} onChange={e => edit('left', e.target.value)} /></label><label>Right matrix<input value={rightText} onChange={e => edit('right', e.target.value)} /></label></div>
    {error && <p className="vector-error" role="alert">{error} The drawings show the last valid matrices, not the invalid draft.</p>}
    <p className="vector-result" aria-live="polite" data-result="partial">Partial sum: <strong>{number(result.partial)}</strong>, {terms}/{active.right.length} contributions; selected full result <strong>{number(result.result[selection[0]][selection[1]])}</strong>.</p>
    <div className="vector-step-controls"><button type="button" disabled={terms === 0} onClick={() => setTerms(t => t - 1)}>Remove last term</button><button type="button" disabled={terms === active.right.length} onClick={() => setTerms(t => t + 1)}>Add next term</button><button type="button" onClick={() => { setLeftText('2,1;0,3;1,2'); setRightText('3,2;5,4'); setActive(defaults); setSelection([0, 0]); setTerms(0); setError(''); }}>Reset product</button></div>
    <p>Valid edits apply immediately; maximum 3×3 and entries −20…20. Custom matrices need their own axis meanings. Try left 1,2,3 and right 1;0;−1: shape (1,1), result −2. A zero row contributes zero at every step.</p>
  </div></FlowLab>;
}
export function TensorReductionLab() {
  const [dataset, setDataset] = useState('ramp'), [axis, setAxis] = useState(1), [selection, setSelection] = useState([0, 0]);
  const tensor = measurementTensor(dataset), reduction = reduceMeasurementTensor(tensor, axis), selected = reduction.cells[selection[0]][selection[1]], sources = new Set(selected.sources.map(s => s.coordinate.join(',')));
  return <FlowLab label="Average one tensor axis and preserve the other two"><div className="vector-investigation" data-lab="tensor-reduction">
    <div className="vector-tensor-slices">{tensor.map((session, s) => <div key={s}><p>Session {s} · time rows, channel columns</p><table className="vector-tensor-source"><thead><tr><th aria-label="time rows" /><th scope="col">c0</th><th scope="col">c1</th><th scope="col">c2</th></tr></thead><tbody>{session.map((row, t) => <tr key={t}><th scope="row">t{t}</th>{row.map((value, c) => <td key={c} className={sources.has([s, t, c].join(',')) ? 'is-selected' : ''} data-coordinate={[s, t, c].join(',')}><strong>{value}</strong><small>({s},{t},{c})</small></td>)}</tr>)}</tbody></table></div>)}</div>
    <NumericMatrix values={reduction.cells.map(row => row.map(cell => cell.mean))} selectedCell={selection} onSelect={(r, c) => setSelection([r, c])} caption={`Mean shape (${reduction.shape.join(',')}) · rows ${reduction.axisNames[0]}, columns ${reduction.axisNames[1]}`} />
    <div className="vector-controls"><label>Dataset<select value={dataset} onChange={e => { setDataset(e.target.value); setSelection([0, 0]); }}><option value="ramp">Distinct values 0…11</option><option value="repeat">Repeat the same session</option><option value="impulse">One reading of 12; others zero</option></select></label><label>Average over<select value={axis} onChange={e => { setAxis(Number(e.target.value)); setSelection([0, 0]); }}>{tensorAxisNames.map((name, i) => <option key={name} value={i}>axis {i}: {name}</option>)}</select></label></div>
    <p className="vector-result" aria-live="polite" data-result="reduction">Output ({selection.join(',')}): ({selected.sources.map(s => s.value).join(' + ')})/{selected.sources.length}=<strong>{number(selected.mean)}</strong>. Only {tensorAxisNames[axis]} varies; {reduction.axisNames.join(' and ')} survive.</p>
    <button type="button" onClick={() => { setDataset('ramp'); setAxis(1); setSelection([0, 0]); }}>Reset tensor</button><p>Outlined cells supply one mean; coordinates are (session,time,channel). The impulse gives 12/2 under time averaging, 12/3 under channel averaging. Session averaging also divides by 2 but preserves different indices. Repeated sessions supply a null comparison.</p>
  </div></FlowLab>;
}
export function TensorReindexFigure() {
  return <figure className="vector-inline-figure" aria-label="Marker 3 followed through transpose and row-wise reshape"><div className="vector-reindex-grid"><MatrixDrawing values={[[0, 1, 2], [3, 4, 5]]} label="Original (2,3) · marker (1,0)" mark={(i, j) => i === 1 && j === 0} /><MatrixDrawing values={[[0, 3], [1, 4], [2, 5]]} label="Transpose (3,2) · marker (0,1)" mark={(i, j) => i === 0 && j === 1} /><MatrixDrawing values={[[0, 1], [2, 3], [4, 5]]} label="Row-wise reshape (3,2) · marker (1,1)" mark={(i, j) => i === 1 && j === 1} /></div><p>The outline follows the same value 3. Reshape uses row-wise index order; this says nothing about physical storage.</p></figure>;
}
export const CompositionFigure = CompositionDrawing;
