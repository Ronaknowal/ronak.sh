import { useId, useMemo, useRef, useState } from 'react';
import { useLabelClearance } from './labelClearance.js';
import { hullPresets, hullTrace, orientation, parseGridPoints, polygonPresets, polygonState, precisionState, segmentPresets, segmentState } from '../../data/computational-geometry-models.js';
import './computational-geometry-labs.css';

/* Drawing conventions (Algorithms & data structures visual vocabulary): neutral charcoal plane,
   sand points and names; amber = first segment, active chain, counted edge or positive term;
   blue = second segment, finished chain, query ray or negative term; dashed and dimmed = not counted.
   Every label is placed clear of the drawn segments and points, and text is sized in viewBox units
   so it stays at 12 CSS px or more in a 390 px column with a 32 px default font.
   Labs sit inline: the question is the lead sentence in the prose, the drawing comes first,
   then one control row, then one live sentence. */

const minus = value => (value < 0 ? `−${-value}` : `${value}`);
const signed = value => (value < 0 ? `(−${-value})` : `${value}`);
const coordinates = value => `(${value.map(minus).join(', ')})`;
const screenX = value => 30 + 32 * value;
const screenY = value => 286 - 32 * value;
const toScreen = value => [screenX(value[0]), screenY(value[1])];
const path = (points, closed = false) => points.map((value, index) => `${index ? 'L' : 'M'}${screenX(value[0])},${screenY(value[1])}`).join(' ') + (closed && points.length >= 3 ? ' Z' : '');
const closedEdges = points => (points.length < 2 ? [] : points.map((value, index) => [value, points[(index + 1) % points.length]]).slice(0, points.length >= 3 ? points.length : 1));
const openEdges = points => points.slice(1).map((value, index) => [points[index], value]);
const safeId = value => value.replace(/[^a-zA-Z0-9_-]/g, '');

/* Label placement: try positions around each anchor and keep the first whose text box meets no
   drawn segment, point, mark or earlier label and stays inside the drawing. */
const LABEL_SIZE = 14;
const OFFSETS = [
  ['middle', 0, -10], ['start', 7, -8], ['end', -7, -8], ['start', 9, 5], ['end', -9, 5],
  ['middle', 0, 20], ['start', 7, 18], ['end', -7, 18],
  ['middle', 0, -19], ['start', 13, -15], ['end', -13, -15], ['start', 17, 5], ['end', -17, 5],
  ['middle', 0, 29], ['start', 13, 25], ['end', -13, 25]
];
function textBox(anchor, x, y, text, size) {
  const width = text.length * size * 0.62 + 2;
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  return [left, y - size * 0.76, left + width, y + size * 0.24];
}
function segmentHitsBox([ax, ay], [bx, by], [x0, y0, x1, y1], pad = 2) {
  let low = 0;
  let high = 1;
  const dx = bx - ax;
  const dy = by - ay;
  for (const [p, q] of [[-dx, ax - (x0 - pad)], [dx, x1 + pad - ax], [-dy, ay - (y0 - pad)], [dy, y1 + pad - ay]]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const ratio = q / p;
      if (p < 0) {
        if (ratio > high) return false;
        if (ratio > low) low = ratio;
      } else {
        if (ratio < low) return false;
        if (ratio < high) high = ratio;
      }
    }
  }
  return true;
}
function circleHitsBox([cx, cy, radius], [x0, y0, x1, y1]) {
  const nx = Math.max(x0, Math.min(cx, x1));
  const ny = Math.max(y0, Math.min(cy, y1));
  return Math.hypot(cx - nx, cy - ny) < radius;
}
const boxesMeet = (a, b, pad = 1.5) => a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
export function placeLabels(items, { segments = [], circles = [], bounds, size = LABEL_SIZE, offsets = OFFSETS }) {
  const placed = [];
  for (const item of items) {
    let best = null;
    for (const [anchor, dx, dy] of item.offsets || offsets) {
      const x = item.x + dx;
      const y = item.y + dy;
      const box = textBox(anchor, x, y, item.text, size);
      let cost = 0;
      if (box[0] < bounds[0] || box[1] < bounds[1] || box[2] > bounds[2] || box[3] > bounds[3]) cost += 100;
      for (const [a, b] of segments) if (segmentHitsBox(a, b, box)) cost += 10;
      for (const circle of circles) if (circleHitsBox(circle, box)) cost += 10;
      for (const other of placed) if (boxesMeet(box, other.box)) cost += 20;
      if (!best || cost < best.cost) best = { ...item, x, y, anchor, box, cost };
      if (cost === 0) break;
    }
    placed.push(best);
  }
  return placed;
}

function GeometryPlane({
  title,
  description,
  points = [],
  avoid = [],
  marks = [],
  children
}) {
  const id = useId();
  const planeRef = useRef(null);
  useLabelClearance(planeRef);
  const grouped = new Map();
  for (const [label, value] of points) {
    const key = value.join(',');
    if (grouped.has(key)) grouped.get(key).labels.push(label);else grouped.set(key, {
      value,
      labels: [label]
    });
  }
  const groups = [...grouped.values()];
  const dots = groups.map(({ value }) => toScreen(value));
  const labels = placeLabels(groups.map(({ labels: names }, index) => ({ text: names.join('/'), x: dots[index][0], y: dots[index][1], key: groups[index].value.join(',') })), {
    segments: avoid.map(([a, b]) => [toScreen(a), toScreen(b)]),
    circles: dots.map(([x, y]) => [x, y, 5.5]).concat(marks.map(([value, radius]) => [...toScreen(value), radius + 1.5])),
    bounds: [24, 2, 314, 293]
  });
  return <svg ref={planeRef} className="geometry-plane" viewBox="0 0 316 320" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-description`}>{description} Cartesian coordinates, y upward, equal units on both axes from zero through eight. {points.map(([label, value]) => `${label}=${coordinates(value)}`).join('; ')}.</desc>
    {Array.from({
      length: 9
    }, (_, value) => <g key={value}>
      <line data-clear-ignore="" className="geometry-grid" x1={screenX(value)} x2={screenX(value)} y1="30" y2="286" />
      <line data-clear-ignore="" className="geometry-grid" x1="30" x2="286" y1={screenY(value)} y2={screenY(value)} />
      {value % 2 === 0 && <><text className="geometry-axis" x={screenX(value)} y="307" textAnchor="middle">{value}</text><text className="geometry-axis" x="20" y={screenY(value) + 5} textAnchor="end">{value}</text></>}
    </g>)}
    {children}
    {dots.map(([x, y], index) => <circle key={groups[index].value.join(',')} cx={x} cy={y} r="4" className="geometry-point" />)}
    {labels.map((label, index) => <text key={label.key} data-clear="" data-ax={dots[index]?.[0]} data-ay={dots[index]?.[1]} x={label.x} y={label.y} textAnchor={label.anchor} className="geometry-point-label">{label.text}</text>)}
    <text className="geometry-axis" x="300" y="307">x</text><text className="geometry-axis" x="16" y="17">y</text>
  </svg>;
}
function GridCoordinate({
  label,
  value,
  onChange
}) {
  const id = useId();
  return <>
    {[0, 1].map(axis => <label key={axis} className="geometry-field geometry-slider" htmlFor={`${id}-${axis}`}><span>{label} {axis === 0 ? 'x' : 'y'} = {value[axis]}</span>
      <input id={`${id}-${axis}`} type="range" min="0" max="8" step="1" value={value[axis]} onChange={event => onChange(value.map((coordinate, index) => index === axis ? Number(event.target.value) : coordinate))} />
    </label>)}
  </>;
}
export function OrientationLab() {
  const [query, setQuery] = useState([4, 5]);
  const [reversed, setReversed] = useState(false);
  const a = reversed ? [7, 3] : [1, 1];
  const b = reversed ? [1, 1] : [7, 3];
  const determinant = orientation(a, b, query);
  const first = (b[0] - a[0]) * (query[1] - a[1]);
  const second = (b[1] - a[1]) * (query[0] - a[0]);
  const side = determinant > 0 ? 'left of A→B (counterclockwise)' : determinant < 0 ? 'right of A→B (clockwise)' : 'on the line through A and B';
  return <section className="geometry-lab" aria-label="Orientation and signed area">
    <GeometryPlane title="Directed triangle ABC" description={`A to B is the solid amber baseline; the shaded triangle has area ${Math.abs(determinant) / 2}. C is ${side}.`} points={[['A', a], ['B', b], ['C', query]]} avoid={[[a, b], [a, query], [b, query]]}>
      <path d={path([a, b, query], true)} className="geometry-fill" />
      <path d={path([a, b])} className="geometry-amber" />
      <path d={path([a, query])} className="geometry-blue" />
    </GeometryPlane>
    <div className="geometry-row">
      <GridCoordinate label="C" value={query} onChange={setQuery} />
      <button type="button" onClick={() => setReversed(value => !value)}>Reverse A and B</button>
      <button type="button" onClick={() => {
        setQuery([4, 5]);
        setReversed(false);
      }}>Reset orientation</button>
    </div>
    <p className="geometry-current" aria-live="polite">D = {signed(b[0] - a[0])} × {signed(query[1] - a[1])} − {signed(b[1] - a[1])} × {signed(query[0] - a[0])} = {minus(first)} − {signed(second)} = <strong>{minus(determinant)}</strong>. C is {side}; the triangle's area is {Math.abs(determinant) / 2}.</p>
    <p className="geometry-legend">Amber runs from A to B; blue from A to C. The shading is geometric area, so it stays nonnegative when D changes sign.</p>
  </section>;
}
const segmentCaseNames = {
  crossing: 'Proper crossing',
  endpoint: 'Shared endpoint',
  overlap: 'Collinear overlap',
  parallel: 'Parallel, apart',
  point: 'Point segment'
};
export function SegmentIntersectionLab() {
  const [caseName, setCaseName] = useState('crossing');
  const [segments, setSegments] = useState(segmentPresets.crossing);
  const [selected, setSelected] = useState(3);
  const state = segmentState(...segments);
  const caseId = useId();
  const endpointId = useId();
  const [a, b, c, d] = segments;
  const contact = state.sharedEndpoints.length >= 2 ? ` along ${coordinates(state.sharedEndpoints[0])} to ${coordinates(state.sharedEndpoints.at(-1))}` : state.sharedEndpoints.length === 1 ? ` at ${coordinates(state.sharedEndpoints[0])}` : '';
  return <section className="geometry-lab" aria-label="Closed segment intersection">
    <GeometryPlane title="Two closed line segments" description={`AB is solid amber, CD dashed blue. Result: ${state.kind}${contact}.`} points={segments.map((value, index) => ['ABCD'[index], value])} avoid={[[a, b], [c, d]]}>
      <path d={path([a, b])} className="geometry-amber" />
      <path d={path([c, d])} className="geometry-blue geometry-dashed" />
      {state.sharedEndpoints.length >= 2 && <path d={path([state.sharedEndpoints[0], state.sharedEndpoints.at(-1)])} className="geometry-overlap" />}
    </GeometryPlane>
    <div className="geometry-row">
      <label className="geometry-field" htmlFor={caseId}><span>Starting case</span><select id={caseId} value={caseName} onChange={event => {
        setCaseName(event.target.value);
        setSegments(segmentPresets[event.target.value]);
      }}>{Object.keys(segmentPresets).map(name => <option key={name} value={name}>{segmentCaseNames[name]}</option>)}</select></label>
      <label className="geometry-field" htmlFor={endpointId}><span>Move endpoint</span><select id={endpointId} value={selected} onChange={event => setSelected(Number(event.target.value))}>{['A', 'B', 'C', 'D'].map((name, index) => <option key={name} value={index}>{name}</option>)}</select></label>
      <GridCoordinate label={'ABCD'[selected]} value={segments[selected]} onChange={value => setSegments(points => points.map((old, index) => index === selected ? value : old))} />
    </div>
    <p className="geometry-current" aria-live="polite">Result: <strong>{state.kind}</strong>{contact}. D(A,B,C), D(A,B,D) = {state.determinants.slice(0, 2).map(minus).join(', ')}; D(C,D,A), D(C,D,B) = {state.determinants.slice(2).map(minus).join(', ')}. The closed bounding boxes {state.boxesOverlap ? 'overlap, so the geometric test decides' : 'are apart, so the segments cannot meet'}.</p>
    <p className="geometry-legend">AB is solid amber and CD dashed blue. A thick pale stroke marks a shared stretch, not a single crossing point. One location can carry two names, such as A/B for a point segment.</p>
  </section>;
}

/* Integers print with narrow no-break spaces between digit groups, so a number never splits
   across lines; the products sit in one column, right-aligned, so their last digits line up. */
const grouped = text => {
  const negative = text.startsWith('-');
  const digits = negative ? text.slice(1) : text;
  return (negative ? '−' : '') + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};
const groupedPoint = value => `(${value.map(coordinate => grouped(String(coordinate))).join(', ')})`;
function ProductColumn({ title, products, determinant }) {
  return <div className="geometry-path">
    <p className="geometry-path-title">{title}</p>
    <div className="geometry-products"><span aria-hidden="true" /><span>{grouped(products[0])}</span><span>−</span><span>{grouped(products[1])}</span><span>=</span><strong>{grouped(determinant)}</strong></div>
  </div>;
}
export function PredicatePrecisionLab() {
  const [exponent, setExponent] = useState(27);
  const [scenario, setScenario] = useState('products');
  const state = precisionState(exponent, scenario);
  const id = useId();
  const sliderId = useId();
  const floatProducts = state.floatProducts.map(value => BigInt(value).toString());
  return <section className="geometry-lab geometry-precision" aria-label="Exact and floating predicate comparison">
    <ul className="geometry-inputs">{state.points.map((value, index) => <li key={index}><strong>{'ABC'[index]}</strong> intended {groupedPoint(value)}<br /><span>stored as binary64 {groupedPoint(state.represented[index].map(coordinate => BigInt(coordinate)))}</span></li>)}</ul>
    <ProductColumn title="Exact integer products (BigInt)" products={state.exactProducts} determinant={state.exactDeterminant} />
    <ProductColumn title="Binary64 products (Number), each shown at its exact stored value" products={floatProducts} determinant={String(state.floatDeterminant)} />
    <div className="geometry-row">
      <label className="geometry-field" htmlFor={id}><span>Failure stage</span><select id={id} value={scenario} onChange={event => setScenario(event.target.value)}><option value="products">Product cancellation</option><option value="input">A coordinate lost on input</option></select></label>
      {scenario === 'products' && <label className="geometry-field geometry-slider" htmlFor={sliderId}><span>N = 2<sup>{exponent}</sup></span><input id={sliderId} aria-label="Precision exponent" type="range" min="20" max="30" step="1" value={exponent} onChange={event => setExponent(Number(event.target.value))} /></label>}
      <button type="button" onClick={() => {
        setExponent(27);
        setScenario('products');
      }}>Reset precision comparison</button>
    </div>
    <p className="geometry-current" role="status">{state.allInputsPreserved ? (state.exactDeterminant === String(state.floatDeterminant) ? 'Every input integer survived conversion, and at this size both paths agree.' : 'Every input integer survived conversion, yet the binary64 products rounded and the sign was lost.') : 'A and B became the same stored point. Exact arithmetic applied afterward cannot recover the lost coordinate.'}</p>
  </section>;
}
export function HullEnvelopeFigure() {
  const polygon = polygonPresets.courtyard;
  const hull = hullTrace(polygon).hull;
  return <figure className="geometry-figure"><GeometryPlane title="A concave footprint and its convex envelope" description="The solid amber courtyard boundary has a rectangular notch open at the top. Its dashed blue hull bridges the opening. Q=(4,5) lies inside the hull but outside the courtyard." points={[['Q', [4, 5]]]} avoid={[...closedEdges(polygon), ...closedEdges(hull)]}>
    <path d={path(polygon, true)} className="geometry-fill geometry-amber" />
    <path d={path(hull, true)} className="geometry-blue geometry-dashed" />
  </GeometryPlane><figcaption>The amber courtyard and its dashed blue hull, the smallest <em>convex</em> region containing it. The hull fills the notch; the footprint does not. Use an envelope for outer extent, not as proof that Q belongs to the original region.</figcaption></figure>;
}
export function ConvexHullLab() {
  const [points, setPoints] = useState(hullPresets.fence);
  const [draft, setDraft] = useState(hullPresets.fence.map(value => value.join(',')).join('\n'));
  const [boundary, setBoundary] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const state = useMemo(() => hullTrace(points, boundary), [points, boundary]);
  const index = Math.min(step, state.frames.length - 1);
  const frame = state.frames[index];
  const id = useId();
  const load = values => {
    setPoints(values);
    setDraft(values.map(value => value.join(',')).join('\n'));
    setStep(0);
    setError('');
  };
  const completed = frame.phase === 'complete' || frame.phase === 'degenerate';
  const drawn = completed ? (state.collinear ? openEdges(frame.stack) : closedEdges(frame.stack)) : [...openEdges(frame.lower), ...openEdges(frame.stack), ...(frame.candidate && frame.stack.length ? [[frame.stack.at(-1), frame.candidate]] : [])];
  const finalEdges = state.collinear ? openEdges(state.hull) : closedEdges(state.hull);
  const phaseName = { lower: 'Lower chain', upper: 'Upper chain', complete: 'Complete', degenerate: 'Degenerate input' }[frame.phase];
  const name = value => {
    const position = state.sorted.findIndex(other => other[0] === value[0] && other[1] === value[1]);
    return `P${position + 1} = ${coordinates(value)}`;
  };
  return <section className="geometry-lab" aria-label="Monotone convex hull construction">
    <GeometryPlane title="The active monotone chain" description={`${phaseName}: ${frame.action}. Active stack ${frame.stack.map(coordinates).join('; ') || 'empty'}. ${frame.removed ? `Removed ${coordinates(frame.removed)} with determinant ${minus(frame.determinant)}.` : ''}`} points={state.sorted.map((value, position) => [`P${position + 1}`, value])} avoid={[...drawn, ...finalEdges]} marks={frame.removed ? [[frame.removed, 10]] : []}>
      {completed && <path d={path(frame.stack, !state.collinear)} className="geometry-fill geometry-amber" />}
      {!completed && <><path d={path(frame.lower)} className="geometry-blue" /><path d={path(frame.stack)} className="geometry-amber" />
        {frame.candidate && frame.stack.length > 0 && <path d={path([frame.stack.at(-1), frame.candidate])} className="geometry-amber geometry-dashed" />}</>}
      {frame.removed && <circle cx={screenX(frame.removed[0])} cy={screenY(frame.removed[1])} r="10" className="geometry-removed" />}
    </GeometryPlane>
    <div className="geometry-row">
      <button type="button" disabled={index === 0} onClick={() => setStep(index - 1)}>Previous hull step</button>
      <span className="geometry-step-count">Step {index + 1} of {state.frames.length}</span>
      <button type="button" disabled={index >= state.frames.length - 1} onClick={() => setStep(index + 1)}>Next hull step</button>
      <button type="button" onClick={() => setStep(state.frames.length - 1)}>Show completed hull</button>
      <button type="button" onClick={() => setStep(0)}>Restart hull trace</button>
      <label className="geometry-toggle"><input type="checkbox" checked={boundary} onChange={event => {
        setBoundary(event.target.checked);
        setStep(0);
      }} /> Include every boundary point</label>
    </div>
    <p className="geometry-current" aria-live="polite"><strong>{phaseName}:</strong> {frame.action}{frame.candidate ? ` (candidate ${name(frame.candidate)})` : ''}{frame.removed ? `; removed ${name(frame.removed)}` : ''}{frame.determinant !== null ? `; D = ${minus(frame.determinant)}` : ''}. Stack: {frame.stack.map(coordinates).join(' → ') || 'empty'}. Output: {boundary ? 'all boundary locations' : 'extreme corners only'}.</p>
    <p className="geometry-legend">Solid amber: active chain. Blue: finished lower chain. Dashed amber: candidate connection. Dashed ring: just removed from this chain, not deleted from the input or necessarily from the final hull. P1… number the points in sorted order.</p>
    <details className="geometry-more"><summary>Change the points</summary>
      <div className="geometry-row">{Object.entries(hullPresets).map(([presetName, values]) => <button type="button" key={presetName} onClick={() => load(values)}>{presetName === 'fence' ? 'Reset fence points' : `Load ${presetName}`}</button>)}</div>
      <label className="geometry-field geometry-wide" htmlFor={id}><span>Point records, one x,y per line (at most 20; integers 0 through 8; duplicates merge)</span><textarea id={id} value={draft} onChange={event => setDraft(event.target.value)} rows="4" spellCheck="false" /></label>
      <button type="button" onClick={() => {
        try {
          load(parseGridPoints(draft));
        } catch (failure) {
          setError(failure.message);
        }
      }}>Apply point records</button>
      {error && <p className="geometry-error" role="alert">{error} The current points are unchanged.</p>}
    </details>
  </section>;
}
const crossingX = (a, b, y) => a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
export function PolygonQueryLab() {
  const [shape, setShape] = useState('courtyard');
  const [query, setQuery] = useState([4, 5]);
  const [edgeIndex, setEdgeIndex] = useState(0);
  const vertices = polygonPresets[shape];
  const state = polygonState(vertices, query);
  const edge = state.edges[edgeIndex];
  const id = useId();
  const counted = state.edges.filter(item => item.rightCrossing).map(item => [crossingX(item.a, item.b, query[1]), query[1]]);
  const yesNo = flag => (flag ? 'yes' : 'no');
  const eligibility = edge.a[1] === edge.b[1] ? 'horizontal, so never eligible' : !edge.straddles ? 'not exactly one endpoint above, so ineligible' : edge.rightCrossing ? 'eligible and it meets the ray right of Q, so it counts' : 'eligible, but it meets the row left of Q, so it does not count';
  return <section className="geometry-lab" aria-label="Polygon boundary and crossing parity">
    <GeometryPlane title="A horizontal ray from the query" description={`Q is ${state.classification}. Selected edge ${edgeIndex + 1} from ${coordinates(edge.a)} to ${coordinates(edge.b)} ${edge.rightCrossing ? 'counts as a right crossing' : 'does not count'}. ${counted.length} counted crossings are marked on the ray.`} points={vertices.map((value, position) => [`V${position + 1}`, value]).concat([['Q', query]])} avoid={[...closedEdges(vertices), [query, [8, query[1]]]]} marks={counted.map(value => [value, 4.5])}>
      <path d={path(vertices, true)} className="geometry-fill geometry-muted" />
      <path d={path([query, [8, query[1]]])} className="geometry-blue geometry-dashed" />
      <path d={path([edge.a, edge.b])} className="geometry-amber geometry-thick" />
      {counted.map(([x, y], position) => <circle key={position} cx={screenX(x)} cy={screenY(y)} r="4.5" className="geometry-crossing" />)}
    </GeometryPlane>
    <div className="geometry-row">
      <label className="geometry-field" htmlFor={id}><span>Simple polygon</span><select id={id} value={shape} onChange={event => {
        setShape(event.target.value);
        setEdgeIndex(0);
      }}>{Object.keys(polygonPresets).map(name => <option key={name}>{name}</option>)}</select></label>
      <GridCoordinate label="Q" value={query} onChange={value => {
        setQuery(value);
        setEdgeIndex(0);
      }} />
    </div>
    <div className="geometry-row">
      <button type="button" disabled={edgeIndex === 0} onClick={() => setEdgeIndex(value => value - 1)}>Previous polygon edge</button>
      <span className="geometry-step-count">Edge {edgeIndex + 1} of {vertices.length}</span>
      <button type="button" disabled={edgeIndex === vertices.length - 1} onClick={() => setEdgeIndex(value => value + 1)}>Next polygon edge</button>
      <button type="button" onClick={() => {
        setShape('courtyard');
        setQuery([4, 5]);
        setEdgeIndex(0);
      }}>Reset polygon query</button>
    </div>
    <p className="geometry-current" aria-live="polite">Q is <strong>{state.classification}</strong>{state.classification === 'boundary' ? ' (found on an edge before any counting)' : ''}: {state.crossings} counted {state.crossings === 1 ? 'crossing' : 'crossings'} to its right. Edge {edgeIndex + 1}, {coordinates(edge.a)} to {coordinates(edge.b)}: endpoints above Q's row? {yesNo(edge.a[1] > query[1])} / {yesNo(edge.b[1] > query[1])}; D = {minus(edge.determinant)}; {eligibility}. Signed doubled area {minus(state.doubledArea)}, area {state.area}.</p>
    <p className="geometry-legend">The dashed blue ray continues right beyond the drawing. The thick amber edge is the one being inspected, and each amber dot is a counted crossing. Boundary wins before parity: crossing counts alone do not classify a point on an edge.</p>
  </section>;
}

/* §5 drawing: the shoelace sum as a fan of signed triangles from the origin, one per edge. */
export function ShoelaceFanFigure() {
  const id = safeId(useId());
  const vertices = polygonPresets.courtyard;
  const sx = value => 10 + 13 * value[0];
  const sy = value => 94 - 13 * value[1];
  const outline = vertices.map((value, index) => `${index ? 'L' : 'M'}${sx(value)},${sy(value)}`).join(' ') + ' Z';
  const terms = vertices.map((a, index) => {
    const b = vertices[(index + 1) % vertices.length];
    return { index, next: (index + 1) % vertices.length, a, b, term: a[0] * b[1] - a[1] * b[0] };
  });
  const total = terms.reduce((sum, item) => sum + item.term, 0);
  return <figure className="geometry-figure" aria-labelledby={`${id}-caption`}>
    <div className="geometry-fan">
      {terms.map(({ index, next, a, b, term }) => <div key={index} className="geometry-fan-panel">
        <svg viewBox="0 0 108 112" role="img" aria-label={`Edge V${index + 1} to V${next + 1}: triangle O, V${index + 1}, V${next + 1} with doubled signed area ${minus(term)}.`}>
          <defs><pattern id={`${id}-hatch-${index}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" className="geometry-hatch-ground" /><line x1="0" y1="0" x2="0" y2="5" className="geometry-hatch-line" /></pattern></defs>
          <path d={outline} className="geometry-fan-outline" />
          <path d={`M10,94 L${sx(a)},${sy(a)} L${sx(b)},${sy(b)} Z`} className={term > 0 ? 'geometry-fan-plus' : 'geometry-fan-minus'} fill={term > 0 ? undefined : `url(#${id}-hatch-${index})`} />
          <path d={`M${sx(a)},${sy(a)} L${sx(b)},${sy(b)}`} className={term > 0 ? 'geometry-amber' : 'geometry-blue'} />
          <circle cx="10" cy="94" r="3" className="geometry-point" />
          <text x="15" y="108" className="geometry-fan-label">O</text>
        </svg>
        <p><span>V{index + 1}→V{next + 1}</span> <strong className={term < 0 ? 'is-negative' : undefined}>{term > 0 ? `+${term}` : minus(term)}</strong></p>
      </div>)}
      <div className="geometry-fan-panel">
        <svg viewBox="0 0 108 112" role="img" aria-label={`The net result: the courtyard itself, doubled area ${total}, area ${total / 2}.`}>
          <path d={outline} className="geometry-fill geometry-amber" />
          <circle cx="10" cy="94" r="3" className="geometry-point" />
          <text x="15" y="108" className="geometry-fan-label">O</text>
        </svg>
        <p><span>sum</span> <strong>{total}</strong></p>
      </div>
    </div>
    <figcaption id={`${id}-caption`}>Each edge Vᵢ→Vᵢ₊₁ of the courtyard closes a triangle with the origin O. Seen from O, an edge turning counterclockwise adds (solid amber, +); one turning clockwise subtracts (hatched blue, −). The hatched triangles remove what the solid ones over-count below and inside the notch: {terms.map(item => (item.term > 0 ? `+${item.term}` : minus(item.term))).join(' ')} = {total}, so the area is {total}/2 = {total / 2}.</figcaption>
  </figure>;
}

/* §5 drawing: what a ray does at a vertex, with each edge's two "strictly above?" flags. */
const rayCases = [
  { name: 'Passes through', a: [34, 100], b: [106, 12], note: '1 edge counts: parity flips' },
  { name: 'Touches from below', a: [30, 100], b: [114, 100], note: '0 edges count: parity unchanged' },
  { name: 'Touches from above', a: [30, 12], b: [114, 12], note: '2 edges count: parity unchanged' }
];
export function RayVertexFigure() {
  const rayY = 56;
  const vertex = [72, rayY];
  const query = [14, rayY];
  const flag = point => (point[1] < rayY ? 'T' : 'F');
  return <figure className="geometry-figure" aria-label="Three ways a horizontal ray can meet a polygon vertex">
    <div className="geometry-ray-cases">
      {rayCases.map(item => {
        const edges = [[item.a, vertex], [vertex, item.b]];
        const counts = edges.filter(([p, q]) => flag(p) !== flag(q)).length;
        const segments = [...edges, [query, [122, rayY]]];
        const labels = placeLabels([
          { text: 'Q', x: query[0], y: query[1], key: 'q' },
          { text: 'V', x: vertex[0], y: vertex[1], key: 'v' },
          ...edges.map(([p, q], position) => {
            // Put each flag pair beside its own edge, on the side away from the other edge.
            const other = edges[1 - position];
            const mx = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2;
            const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
            let nx = -(q[1] - p[1]) / length; let ny = (q[0] - p[0]) / length;
            const ox = (other[0][0] + other[1][0]) / 2 - mx; const oy = (other[0][1] + other[1][1]) / 2 - my;
            if (nx * ox + ny * oy > 0) { nx = -nx; ny = -ny; }
            return { text: `${flag(p)},${flag(q)}`, x: mx, y: my, key: `e${position}`, offsets: [16, 20, 24, 12].map(d => ['middle', nx * d, ny * d + 5]) };
          })
        ], { segments, circles: [[...query, 5.5], [...vertex, 6.5]], bounds: [1, 1, 129, 111], size: 14 });
        return <div key={item.name} className="geometry-ray-case">
          <svg viewBox="0 0 130 112" role="img" aria-label={`${item.name}: edge flags ${edges.map(([p, q]) => `${flag(p)},${flag(q)}`).join(' and ')}; ${item.note}.`}>
            <path d={`M${query[0]},${rayY} H122`} className="geometry-blue geometry-dashed" />
            <path d={`M122,${rayY - 4} L128,${rayY} L122,${rayY + 4} Z`} className="geometry-arrowhead-blue" />
            {edges.map(([p, q], position) => <path key={position} d={`M${p[0]},${p[1]} L${q[0]},${q[1]}`} className={flag(p) !== flag(q) ? 'geometry-amber geometry-thick' : 'geometry-uncounted'} />)}
            <circle cx={query[0]} cy={query[1]} r="4" className="geometry-point" />
            {counts > 0 ? <circle cx={vertex[0]} cy={vertex[1]} r="5" className="geometry-crossing" /> : <circle cx={vertex[0]} cy={vertex[1]} r="4" className="geometry-point" />}
            {labels.map(label => <text key={label.key} x={label.x} y={label.y} textAnchor={label.anchor} className="geometry-point-label">{label.text}</text>)}
          </svg>
          <p><strong>{item.name}</strong><br />{item.note}</p>
        </div>;
      })}
    </div>
    <figcaption>The ray runs right from Q through a vertex V. Each edge is labelled with its two flags, “endpoint strictly above the ray?”, in drawing order: T for yes, F for no. V sits on the ray, so its flag is F. Only an edge whose flags differ is eligible (thick amber), and an amber dot marks where eligible edges meet the ray.</figcaption>
  </figure>;
}

/* §3 drawing: the exact crossing construction, and a rounded neighbour that leaves one segment. */
export function CrossingConstructionFigure() {
  const figureRef = useRef(null);
  useLabelClearance(figureRef);
  const sx = value => 40 + 80 * value;
  const sy = value => 262 - 80 * value;
  const at = value => [sx(value[0]), sy(value[1])];
  const A = [0, 0]; const B = [3, 3]; const C = [0, 2]; const D = [3, 0];
  const X = [1.2, 1.2]; const R = [1, 1]; const onCD = [1, 4 / 3];
  const head = (from, to, className) => {
    const [x1, y1] = at(from); const [x2, y2] = at(to);
    const length = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / length; const uy = (y2 - y1) / length;
    const bx = x2 - 11 * ux; const by = y2 - 11 * uy;
    return <path d={`M${x2},${y2} L${bx - 5 * uy},${by + 5 * ux} L${bx + 5 * uy},${by - 5 * ux} Z`} className={className} />;
  };
  const segments = [[A, B], [C, D], [R, onCD]].map(([p, q]) => [at(p), at(q)]);
  const items = [
    { text: 'A', x: sx(0), y: sy(0), key: 'A' }, { text: 'B', x: sx(3), y: sy(3), key: 'B' },
    { text: 'C', x: sx(0), y: sy(2), key: 'C' }, { text: 'D', x: sx(3), y: sy(0), key: 'D' },
    { text: 'X, t = 2/5', x: sx(1.2), y: sy(1.2), key: 'X', fixed: true, offsets: [['start', 28, 8]] },
    { text: 'R (1, 1)', x: sx(1), y: sy(1), key: 'R', offsets: [['end', -10, -10]] },
    { text: 'r = B − A', x: sx(2.2), y: sy(2.2), key: 'r' },
    { text: 's = D − C', x: sx(2.25), y: sy(0.5), key: 's' }
  ];
  const labels = placeLabels(items, { segments, circles: [A, B, C, D, X, R].map(value => [...at(value), 6]), bounds: [26, 4, 328, 268] });
  return <figure className="geometry-figure" aria-label="Exact crossing of two diagonals and a rounded neighbour">
    <svg ref={figureRef} className="geometry-plane geometry-construction" viewBox="0 0 330 300" role="img" aria-label="Segment A(0,0) to B(3,3) and segment C(0,2) to D(3,0) cross at X=(6/5,6/5), two fifths of the way from A to B. The grid point R=(1,1) lies on AB but below CD.">
      {[0, 1, 2, 3].map(value => <g key={value}>
        <line data-clear-ignore="" className="geometry-grid" x1={sx(value)} x2={sx(value)} y1={sy(3)} y2={sy(0)} />
        <line data-clear-ignore="" className="geometry-grid" x1={sx(0)} x2={sx(3)} y1={sy(value)} y2={sy(value)} />
        <text className="geometry-axis" x={sx(value)} y="290" textAnchor="middle">{value}</text>
        <text className="geometry-axis" x="22" y={sy(value) + 5} textAnchor="end">{value}</text>
      </g>)}
      <path d={`M${sx(0)},${sy(0)} L${sx(3)},${sy(3)}`} className="geometry-amber" />{head(A, B, 'geometry-arrowhead-amber')}
      <path d={`M${sx(0)},${sy(2)} L${sx(3)},${sy(0)}`} className="geometry-blue" />{head(C, D, 'geometry-arrowhead-blue')}
      <path d={`M${sx(1)},${sy(1)} L${sx(1)},${sy(4 / 3)}`} className="geometry-gap" />
      {[A, B, C, D].map(value => <circle key={value.join(',')} cx={sx(value[0])} cy={sy(value[1])} r="4" className="geometry-point" />)}
      <circle cx={sx(1.2)} cy={sy(1.2)} r="5" className="geometry-crossing" />
      <circle cx={sx(1)} cy={sy(1)} r="4.5" className="geometry-rounded" />
      {labels.map((label, index) => <text key={label.key} data-clear={items[index].fixed ? undefined : ''} data-ax={items[index].x} data-ay={items[index].y} x={label.x} y={label.y} textAnchor={label.anchor} className="geometry-point-label">{label.text}</text>)}
    </svg>
    <figcaption>r = B − A = (3, 3) runs along AB (amber) and s = D − C = (3, −2) along CD (blue). The crossing X = A + t·r with t = 2/5 is (6/5, 6/5), exactly on both segments. Rounded to the grid, the hollow point R = (1, 1) is still on AB but no longer on CD: 2·1 + 3·1 = 5, while CD needs 2x + 3y = 6. The dotted stroke shows the gap.</figcaption>
  </figure>;
}
