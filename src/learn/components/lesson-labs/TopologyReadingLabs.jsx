// Live investigations for the Topology & TDA lesson (L1-L7). Each lab keeps only the controls its
// question needs; secondary selection happens by clicking (or pressing Enter on) the drawing itself.
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { TOPOLOGY_COMPLEX_FIXTURES, TOPOLOGY_POINT_FIXTURES, bettiAt, chainBoundary, complexFromFacets,
  evaluateDiagramMatching, landscapeAt, mapperGraph, optimalDiagramMatching, persistenceImage, persistentHomology,
  pixelComplex, ripsFiltration } from '../../data/topology-tda-models.js';
import { cubicalBars } from '../../data/topology-reading-models.js';
import { rampColour } from './TopologyApplicationDrawings.jsx';
import { AMBER, AMBER_FILL, CYAN, Dot, FACE_FILL, INK, INTERVAL_HUES, Label, MUTED, Marker, NEUTRAL, PAPER,
  fmt, frame } from './TopologyReadingKit.jsx';

const cellName = vertices => `{${vertices.join(',')}}`;
const keyName = key => cellName(key.split('-'));
const onActivate = action => event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
};

function Canvas({ label, viewBox = '0 0 352 260', children, size = 'normal' }) {
  return <div className={`tr-panel tr-panel--${size}`}><svg viewBox={viewBox} role="group" aria-label={label}>{children}</svg></div>;
}

// L1 — which chains are cycles, and which cycles are boundaries.
export function ChainBoundaryLab() {
  const [kind, setKind] = useState('triangle');
  const [face, setFace] = useState(false);
  const fixture = TOPOLOGY_COMPLEX_FIXTURES[kind];
  const simplices = useMemo(() => complexFromFacets(face ? [...fixture.facets, [0, 1, 2]] : fixture.facets), [fixture, face]);
  const edges = simplices.filter(s => s.dimension === 1);
  const [selected, setSelected] = useState(['0-1', '1-2', '0-2']);
  const result = chainBoundary(simplices, selected);
  const betti = bettiAt(simplices).betti;
  const m = frame(fixture.points, { x0: 50, y0: 24, width: 252, height: 190, pad: 0.1 });
  const toggle = key => setSelected(previous => previous.includes(key) ? previous.filter(k => k !== key) : [...previous, key]);
  const change = next => {
    setKind(next);
    setFace(false);
    setSelected(next === 'triangle' ? ['0-1', '1-2', '0-2'] : ['0-1', '1-2', '2-3', '0-3']);
  };
  const boundaryVertices = result.boundary.map(Number);
  return <FlowLab id="L1" label="Chains, boundaries and cycles">
    <div className="tr-panels">
      <Canvas label="Complex with clickable edges. Amber edges form the selected chain; dashed rings mark its boundary.">
        {simplices.filter(s => s.dimension === 2).map(s => <polygon key={s.key} points={s.vertices.map(v => `${m.x(fixture.points[v][0])},${m.y(fixture.points[v][1])}`).join(' ')} fill={FACE_FILL} />)}
        {edges.map(edge => {
          const [a, b] = edge.vertices.map(v => fixture.points[v]);
          const on = selected.includes(edge.key);
          return <g key={edge.key} role="button" tabIndex={0} aria-pressed={on} aria-label={`Edge ${cellName(edge.vertices)}${on ? ', in the chain' : ''}`}
            className="tr-hit" onClick={() => toggle(edge.key)} onKeyDown={onActivate(() => toggle(edge.key))}>
            <line x1={m.x(a[0])} y1={m.y(a[1])} x2={m.x(b[0])} y2={m.y(b[1])} stroke="transparent" strokeWidth={22} />
            <line x1={m.x(a[0])} y1={m.y(a[1])} x2={m.x(b[0])} y2={m.y(b[1])} stroke={on ? AMBER : NEUTRAL} strokeWidth={on ? 5 : 2} strokeOpacity={on ? 1 : 0.7} />
          </g>;
        })}
        {fixture.points.map((p, i) => <g key={i}>
          {boundaryVertices.includes(i) ? <Dot x={m.x(p[0])} y={m.y(p[1])} r={9} fill={PAPER} stroke={CYAN} dashed /> : <Dot x={m.x(p[0])} y={m.y(p[1])} r={5} />}
          <Label x={m.x(p[0]) + (p[0] < 0 ? -16 : p[0] > 0 ? 16 : 0)} y={m.y(p[1]) + (p[1] > 0 ? -14 : 22)}>{i}</Label>
        </g>)}
        {face && <Label x={176} y={252} size={12} tone={MUTED}>face {'{0,1,2}'} is filled</Label>}
      </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="Complex" value={kind} options={[['triangle', 'Triangle edges'], ['square', 'Square with a diagonal']]} onChange={change} />
      <FlowChoice label="Face {0,1,2}" value={face} options={[[false, 'absent'], [true, 'filled']]} onChange={setFace} />
    </FlowControls>
    <FlowReadout>Chain: <strong>{selected.length ? selected.map(keyName).join(' + ') : '0'}</strong>. Boundary: <strong>{result.boundary.length ? result.boundary.map(keyName).join(' + ') : '0'}</strong>.{' '}
      {result.isCycle ? (result.isBoundary ? 'It is a cycle and also the boundary of a face, so its class is zero.' : 'It is a cycle that no face fills: a nonzero class.') : 'It is not a cycle.'}{' '}
      Whole complex: β₀ = <strong>{betti[0]}</strong>, β₁ = <strong>{betti[1]}</strong>.</FlowReadout>
  </FlowLab>;
}

// Shared barcode strip used by the Rips and pixel labs.
function Barcode({ bars, maximum, threshold, width = 352, label }) {
  const x = v => 40 + Math.min(v, maximum) / maximum * (width - 80);
  const rowHeight = 16;
  const axis = 22 + bars.length * rowHeight;
  const height = axis + 44;
  const ticks = Array.from({ length: Math.floor(maximum) + 1 }, (_, k) => k);
  return <Canvas label={label} viewBox={`0 0 ${width} ${height}`}>
    <line x1={x(0)} y1={axis} x2={x(maximum)} y2={axis} stroke={MUTED} />
    {ticks.map(t => <g key={t}><line x1={x(t)} y1={axis} x2={x(t)} y2={axis + 4} stroke={MUTED} />
      <Label x={x(t)} y={axis + 16} size={10} tone={MUTED}>{t}</Label></g>)}
    <line x1={x(threshold)} y1={8} x2={x(threshold)} y2={axis} stroke={AMBER} strokeWidth={1.6} strokeDasharray="4 3" />
    <Label x={x(threshold)} y={axis + 34} size={11} tone={AMBER}>{`ε = ${fmt(threshold, 2)}`}</Label>
    {bars.map((bar, i) => {
      const y = 22 + i * rowHeight;
      const alive = bar.birth <= threshold && threshold < bar.death;
      return <g key={i}>
        <Label x={20} y={y + 4} size={10} tone={MUTED}>{`H${'₀₁'[bar.dimension]}`}</Label>
        <line x1={x(bar.birth)} y1={y} x2={bar.death === Infinity ? x(maximum) : x(bar.death)} y2={y}
          stroke={alive ? AMBER : NEUTRAL} strokeOpacity={alive ? 1 : 0.55} strokeWidth={5} />
        <Marker dimension={bar.dimension} x={x(bar.birth)} y={y} size={3.5} fill={alive ? AMBER : NEUTRAL} />
        {bar.death === Infinity && <Label x={x(maximum) + 6} y={y + 4} anchor="start" size={10}>∞</Label>}
      </g>;
    })}
  </Canvas>;
}

// L2 — grow a Rips complex and watch its bars.
export function RipsFiltrationLab() {
  const [kind, setKind] = useState('square');
  const [epsilon, setEpsilon] = useState(2);
  const computed = useMemo(() => {
    const points = TOPOLOGY_POINT_FIXTURES[kind].points;
    const filtration = ripsFiltration(points);
    const bars = persistentHomology(filtration).intervals.filter(bar => bar.dimension <= 1 && bar.death > bar.birth);
    const maximum = Math.max(...filtration.map(s => s.birth));
    return { points, filtration, bars, maximum };
  }, [kind]);
  const top = Math.ceil(computed.maximum * 100) / 100 + 0.1;
  const active = computed.filtration.filter(s => s.birth <= epsilon + 1e-12);
  const counts = bettiAt(computed.filtration, epsilon + 1e-12);
  const m = frame(computed.points, { x0: 40, y0: 20, width: 272, height: 200, pad: 0.12 });
  const loop = computed.bars.find(bar => bar.dimension === 1 && bar.birth <= epsilon && epsilon < bar.death);
  return <FlowLab id="L2" label="Rips filtration and its barcode">
    <div className="tr-panels">
      <Canvas label={`Rips complex at epsilon ${fmt(epsilon, 2)}`} viewBox="0 0 352 240">
        {active.filter(s => s.dimension === 2).map(s => <polygon key={s.key} points={s.vertices.map(v => `${m.x(computed.points[v][0])},${m.y(computed.points[v][1])}`).join(' ')} fill={FACE_FILL} />)}
        {active.filter(s => s.dimension === 1).map(s => {
          const [a, b] = s.vertices.map(v => computed.points[v]);
          return <line key={s.key} x1={m.x(a[0])} y1={m.y(a[1])} x2={m.x(b[0])} y2={m.y(b[1])} stroke={NEUTRAL} strokeWidth={2} />;
        })}
        {computed.points.map((p, i) => <Dot key={i} x={m.x(p[0])} y={m.y(p[1])} r={4.5} />)}
      </Canvas>
      <Barcode bars={computed.bars} maximum={top} threshold={epsilon} label="Barcode with the current epsilon marked" />
    </div>
    <FlowControls>
      <FlowChoice label="Sample" value={kind} options={[['square', 'Square'], ['rectangle', 'Rectangle 3 × 1'], ['grid', 'Filled-square grid'], ['ring', 'Eight circle points']]}
        onChange={next => { setKind(next); setEpsilon(next === 'square' ? 2 : 0); }} />
      <FlowSlider name="ε" value={epsilon} min={0} max={top} step={0.01} onChange={setEpsilon} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>At ε = <strong>{fmt(epsilon, 2)}</strong>: {counts.counts[0]} vertices, {counts.counts[1]} edges, {counts.counts[2]} triangles; β₀ = <strong>{counts.betti[0]}</strong>, β₁ = <strong>{counts.betti[1]}</strong>.{' '}
      {loop ? <>The H₁ bar [{fmt(loop.birth, 4)}, {fmt(loop.death, 4)}) is alive (amber).</> : 'No H₁ bar is alive.'}</FlowReadout>
  </FlowLab>;
}

// L3 — the boundary matrix reduction, one column operation at a time.
export function ReductionLab() {
  const [kind, setKind] = useState('triangle');
  const [step, setStep] = useState(0);
  const computed = useMemo(() => {
    const points = kind === 'triangle' ? [[0, 1], [-1, -1], [1, -1]] : TOPOLOGY_POINT_FIXTURES.square.points;
    const filtration = kind === 'triangle' ? complexFromFacets([[0, 1, 2]]) : ripsFiltration(points);
    const result = persistentHomology(filtration, { captureTrace: true });
    const frames = result.trace.flatMap(trace => trace.stages.map((stage, index) => ({
      ...stage, column: trace.column, final: index === trace.stages.length - 1, pivot: trace.pivot, event: trace.event
    })));
    return { points, result, frames };
  }, [kind]);
  const frameState = computed.frames[Math.min(step, computed.frames.length - 1)];
  const { ordered, boundaries, trace } = computed.result;
  const combination = frameState.combination.map(i => ordered[i].key);
  const boundary = frameState.boundary.map(i => ordered[i].key);
  const m = frame(computed.points, { x0: 50, y0: 20, width: 252, height: 160, pad: 0.12 });
  const present = ordered.slice(0, frameState.column + 1);
  const scroller = useRef(null);
  useEffect(() => {
    // Keep the column being reduced visible inside the matrix's own scroll box (never scroll the page).
    const box = scroller.current;
    const cell = box?.querySelector('th.tr-current');
    if (!box || !cell) return;
    const left = cell.offsetLeft - box.clientWidth / 2 + cell.offsetWidth / 2;
    box.scrollLeft = Math.max(0, left);
  }, [step, kind]);
  const topDimension = Math.max(...ordered.map(s => s.dimension));
  return <FlowLab id="L3" label="Persistent boundary reduction">
    <p className="tr-matrix-caption">Boundary matrix: rows and columns in filtration order; the amber column is being reduced.</p>
    <div className="tr-matrix-scroll" role="region" tabIndex={0} aria-label="Boundary matrix; scroll sideways on a narrow screen" ref={scroller}>
      <table className="tr-matrix">
        <thead><tr><th scope="col">row</th>{ordered.map((s, i) => <th key={s.key} scope="col" className={i === frameState.column ? 'tr-current' : ''}>{i}</th>)}</tr></thead>
        <tbody>{ordered.map((s, row) => <tr key={s.key}><th scope="row">{row} {cellName(s.vertices)}</th>
          {ordered.map((column, index) => {
            const values = index === frameState.column ? frameState.boundary : index < frameState.column ? trace[index].stages.at(-1).boundary : boundaries[index];
            const one = values.includes(row);
            return <td key={column.key} className={`${index === frameState.column ? 'tr-current' : ''}${index > frameState.column ? ' tr-future' : ''}${one ? ' tr-one' : ''}`}>{one ? 1 : 0}</td>;
          })}</tr>)}</tbody>
      </table>
    </div>
    <div className="tr-panels">
      <Canvas label="Processed cells; the amber chain is the current column combination and dashed cells its remaining boundary" viewBox="0 0 352 200">
        {present.filter(s => s.dimension === 2).map(s => <polygon key={s.key} points={s.vertices.map(v => `${m.x(computed.points[v][0])},${m.y(computed.points[v][1])}`).join(' ')} fill={combination.includes(s.key) ? AMBER_FILL : FACE_FILL} />)}
        {present.filter(s => s.dimension === 1).map(s => {
          const [a, b] = s.vertices.map(v => computed.points[v]);
          const inChain = combination.includes(s.key);
          const inBoundary = boundary.includes(s.key);
          return <line key={s.key} x1={m.x(a[0])} y1={m.y(a[1])} x2={m.x(b[0])} y2={m.y(b[1])}
            stroke={inBoundary ? CYAN : inChain ? AMBER : NEUTRAL} strokeWidth={inChain || inBoundary ? 4 : 1.8} strokeDasharray={inBoundary ? '6 4' : undefined} />;
        })}
        {present.filter(s => s.dimension === 0).map(s => {
          const p = computed.points[s.vertices[0]];
          return boundary.includes(s.key) ? <Dot key={s.key} x={m.x(p[0])} y={m.y(p[1])} r={8} fill={PAPER} stroke={CYAN} dashed />
            : <Dot key={s.key} x={m.x(p[0])} y={m.y(p[1])} r={combination.includes(s.key) ? 6 : 4.5} fill={combination.includes(s.key) ? AMBER : NEUTRAL} />;
        })}
      </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="Filtration" value={kind} options={[['triangle', 'Filled triangle (7 cells)'], ['square', 'Square (14 cells)']]} onChange={next => { setKind(next); setStep(0); }} />
      <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
      <button type="button" disabled={step >= computed.frames.length - 1} onClick={() => setStep(step + 1)}>Next operation</button>
      <button type="button" onClick={() => setStep(0)}>Reset</button>
    </FlowControls>
    <FlowReadout>Step {step + 1} of {computed.frames.length}. Column {frameState.column}, {cellName(ordered[frameState.column].vertices)}:{' '}
      {frameState.addedColumn === null ? 'start from its boundary.' : <>added (XOR) reduced column {frameState.addedColumn}.</>}{' '}
      {frameState.final ? (frameState.event === 'birth' ? <strong>It reduced to zero, so this cell creates a class{ordered[frameState.column].dimension === topDimension && ordered[frameState.column].dimension > 1
        ? ` in H${'₀₁₂₃'[topDimension]}, but only because ${topDimension + 1}-simplices are not built here; in the full Rips filtration the tetrahedron enters at the same value and fills it` : ''}.</strong>
        : <strong>Lowest 1 in row {frameState.pivot}: pair cell {frameState.pivot} (creator) with this column (destroyer).</strong>)
        : 'Its lowest 1 is owned by an earlier column, so cancel it next.'}{' '}
      Chain {combination.map(keyName).join(' + ')} has boundary {boundary.length ? boundary.map(keyName).join(' + ') : '0'}.</FlowReadout>
  </FlowLab>;
}

// Each preset carries its own window (equal x/y scale, so L∞ cost squares stay square), tick step and
// label offsets [dx, dy, anchor] chosen to sit clear of every line that can leave that point.
const PAIRS = {
  close: {
    label: 'Nearby bars', first: [[1, 4]], second: [[1.2, 3.8]],
    window: { x: [0.4, 3.2], y: [1.9, 4.7] }, step: 0.5,
    firstLabels: [[-22, -20, 'end']], secondLabels: [[14, 4, 'start']],
  },
  greedy: {
    label: 'Greedy trap', first: [[2, 6], [4, 7.5]], second: [[3, 6.5], [0, 7.5]],
    window: { x: [-1, 6.5], y: [3, 9] }, step: 1,
    firstLabels: [[0, 24, 'middle'], [0, -16, 'middle']], secondLabels: [[-13, -3, 'end'], [-14, 5, 'end']],
  },
  copies: {
    label: 'Two copies vs one', first: [[1, 4], [1, 4]], second: [[1, 4]],
    window: { x: [0.4, 3.2], y: [1.9, 4.7] }, step: 0.5,
    firstLabels: [[-48, -14, 'end'], [-20, -14, 'end']], secondLabels: [[16, 5, 'start']],
  },
};
const POWERS = [[Infinity, 'bottleneck (largest cost)'], [1, 'W₁ (sum)'], [2, 'W₂ (root of sum of squares)']];
const PLOT = { left: 62, top: 14, width: 276, height: 262 };
const sameSpot = (p, q) => p[0] === q[0] && p[1] === q[1];

// L4 — match diagram points by clicking them.
export function MatchingLab() {
  const [kind, setKind] = useState('greedy');
  const [power, setPower] = useState(Infinity);
  const fixture = PAIRS[kind];
  const initial = key => PAIRS[key].first.map((_, i) => (i < PAIRS[key].second.length ? i : null));
  const [assignments, setAssignments] = useState(initial('greedy'));
  const [picked, setPicked] = useState(0);
  const current = evaluateDiagramMatching(fixture.first, fixture.second, assignments, power);
  const optimum = useMemo(() => optimalDiagramMatching(fixture.first, fixture.second, power), [fixture, power]);
  const { x: [x0, x1], y: [y0, y1] } = fixture.window;
  const scale = Math.min(PLOT.width / (x1 - x0), PLOT.height / (y1 - y0));
  const left = PLOT.left + (PLOT.width - (x1 - x0) * scale) / 2;
  const bottom = PLOT.top + PLOT.height - (PLOT.height - (y1 - y0) * scale) / 2;
  const s = v => left + (v - x0) * scale;
  const y = v => bottom - (v - y0) * scale;
  const ticks = (lo, hi) => {
    const list = [];
    for (let t = Math.ceil(lo / fixture.step - 1e-9) * fixture.step; t <= hi + 1e-9; t += fixture.step) list.push(Math.round(t * 100) / 100);
    return list;
  };
  const diagonal = [Math.max(x0, y0), Math.min(x1, y1)];
  const assign = target => setAssignments(previous => previous.map((value, i) => (i === picked ? target
    : target !== null && value === target ? null : value)));
  const change = next => { setKind(next); setAssignments(initial(next)); setPicked(0); };
  // Copies of one point are one mark: index of the first copy at the same location.
  const firstCopy = i => fixture.first.findIndex(other => sameSpot(other, fixture.first[i]));
  const copies = i => fixture.first.filter(other => sameSpot(other, fixture.first[i])).length;
  const shared = fixture.first.some((_, i) => copies(i) > 1);
  const chosen = fixture.first[picked];
  const chosenTarget = assignments[picked] === null ? null : fixture.second[assignments[picked]];
  const chosenCost = chosenTarget ? Math.max(Math.abs(chosen[0] - chosenTarget[0]), Math.abs(chosen[1] - chosenTarget[1])) : (chosen[1] - chosen[0]) / 2;
  const foot = point => (point[0] + point[1]) / 2;
  return <FlowLab id="L4" label="Matching two persistence diagrams">
    <div className="tr-panels">
      <Canvas label="Diagram A (filled amber triangles) and B (dashed triangles) on ticked birth and death axes. Select an A point, then a B point or the diagonal. The dashed amber square around the selected A point has half-width equal to its current cost." viewBox="0 0 352 330">
        <defs><clipPath id="tr-l4-plot"><rect x={s(x0)} y={y(y1)} width={s(x1) - s(x0)} height={y(y0) - y(y1)} /></clipPath></defs>
        <line x1={s(x0)} y1={y(y0)} x2={s(x1)} y2={y(y0)} stroke={MUTED} />
        <line x1={s(x0)} y1={y(y0)} x2={s(x0)} y2={y(y1)} stroke={MUTED} />
        {ticks(x0, x1).map(t => <g key={`x${t}`}><line x1={s(t)} y1={y(y0)} x2={s(t)} y2={y(y0) + 4} stroke={MUTED} />
          <Label x={s(t)} y={y(y0) + 17} size={11} tone={MUTED}>{fmt(t, 2)}</Label></g>)}
        {ticks(y0, y1).map(t => <g key={`y${t}`}><line x1={s(x0) - 4} y1={y(t)} x2={s(x0)} y2={y(t)} stroke={MUTED} />
          <Label x={s(x0) - 7} y={y(t) + 4} anchor="end" size={11} tone={MUTED}>{fmt(t, 2)}</Label></g>)}
        <Label x={(s(x0) + s(x1)) / 2} y={y(y0) + 34} size={12} tone={MUTED}>birth b</Label>
        <Label x={10} y={y((y0 + y1) / 2)} size={12} tone={MUTED} anchor="start" italic>d</Label>
        <g role="button" tabIndex={0} aria-label="The diagonal: send the selected A point here" className="tr-hit"
          onClick={() => assign(null)} onKeyDown={onActivate(() => assign(null))}>
          <line x1={s(diagonal[0])} y1={y(diagonal[0])} x2={s(diagonal[1])} y2={y(diagonal[1])} stroke="transparent" strokeWidth={20} />
          <line x1={s(diagonal[0])} y1={y(diagonal[0])} x2={s(diagonal[1])} y2={y(diagonal[1])} stroke={MUTED} strokeDasharray="5 4" />
        </g>
        <Label x={s(diagonal[0] + 0.75 * (diagonal[1] - diagonal[0])) + 8} y={y(diagonal[0] + 0.75 * (diagonal[1] - diagonal[0])) + 16} anchor="start" size={11} tone={MUTED}>d = b</Label>
        {chosenCost > 1e-9 && <rect x={s(chosen[0] - chosenCost)} y={y(chosen[1] + chosenCost)} width={2 * chosenCost * scale} height={2 * chosenCost * scale}
          fill={AMBER} fillOpacity={0.05} stroke={AMBER} strokeOpacity={0.75} strokeDasharray="3 3" clipPath="url(#tr-l4-plot)" pointerEvents="none" />}
        {fixture.first.map((point, i) => {
          const toDiagonal = assignments[i] === null;
          const target = toDiagonal ? [foot(point), foot(point)] : fixture.second[assignments[i]];
          return <line key={i} x1={s(point[0])} y1={y(point[1])} x2={s(target[0])} y2={y(target[1])}
            stroke={AMBER} strokeWidth={i === picked ? 2.6 : 1.8} strokeDasharray={toDiagonal ? '5 4' : undefined} />;
        })}
        {current.unmatchedSecond.map(j => {
          const point = fixture.second[j];
          return <line key={j} x1={s(point[0])} y1={y(point[1])} x2={s(foot(point))} y2={y(foot(point))} stroke={CYAN} strokeWidth={2} strokeDasharray="3 3" />;
        })}
        {fixture.second.map((point, j) => {
          const [dx, dy, anchor] = fixture.secondLabels[j];
          return <g key={`b${j}`} role="button" tabIndex={0} className="tr-hit" aria-label={`B${j} at (${point.join(', ')}): match the selected A point to it`}
            onClick={() => assign(j)} onKeyDown={onActivate(() => assign(j))}>
            <circle cx={s(point[0])} cy={y(point[1])} r={14} fill="transparent" />
            <Marker dimension={1} x={s(point[0])} y={y(point[1])} size={8.5} fill="none" stroke={CYAN} dashed />
            <Label x={s(point[0]) + dx} y={y(point[1]) + dy} anchor={anchor} size={12} tone={CYAN}>{`B${j}`}</Label>
          </g>;
        })}
        {fixture.first.map((point, i) => {
          const many = copies(i) > 1;
          const lead = firstCopy(i) === i;
          const [dx, dy, anchor] = fixture.firstLabels[i];
          const lit = picked === i || (many && firstCopy(picked) === i);
          const select = () => setPicked(i);
          const cx = s(point[0]);
          const cy = y(point[1]);
          const lx = cx + dx;
          const hitX = anchor === 'end' ? lx - 24 : anchor === 'start' ? lx - 2 : lx - 13;
          const mark = <Marker dimension={1} x={cx} y={cy} size={lit ? 6.5 : 5.5} fill={AMBER} stroke={lit ? INK : 'none'} />;
          const label = <Label x={lx} y={cy + dy} anchor={anchor} size={12} tone={AMBER} weight={picked === i ? 700 : 400}>{`A${i}`}</Label>;
          if (!many) {
            return <g key={`a${i}`} role="button" tabIndex={0} className="tr-hit" aria-pressed={picked === i} aria-label={`A${i} at (${point.join(', ')}): select it`}
              onClick={select} onKeyDown={onActivate(select)}>
              <circle cx={cx} cy={cy} r={14} fill="transparent" />
              <rect x={hitX} y={cy + dy - 14} width={26} height={19} fill="transparent" />
              {mark}{label}
            </g>;
          }
          // Copies of one point share one mark (with its multiplicity); each copy is chosen by its own label.
          return <g key={`a${i}`}>
            {lead && <g onClick={() => setPicked(firstCopy(picked) === i && picked + 1 < fixture.first.length && sameSpot(fixture.first[picked + 1], point) ? picked + 1 : i)}>
              <circle cx={cx} cy={cy} r={14} fill="transparent" />{mark}
              <Label x={cx - 18} y={cy + 20} anchor="end" size={12} tone={AMBER}>{`×${copies(i)}`}</Label>
            </g>}
            <g role="button" tabIndex={0} className="tr-hit" aria-pressed={picked === i} aria-label={`A${i}, copy ${i - firstCopy(i) + 1} of ${copies(i)} at (${point.join(', ')}): select it`}
              onClick={select} onKeyDown={onActivate(select)}>
              <rect x={hitX} y={cy + dy - 14} width={26} height={19} fill="transparent" />
              {label}
            </g>
          </g>;
        })}
      </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="Diagrams" value={kind} options={Object.entries(PAIRS).map(([key, item]) => [key, item.label])} onChange={change} />
      <FlowChoice label="Aggregate costs by" value={power} options={POWERS} onChange={setPower} />
    </FlowControls>
    <FlowReadout>Selected A{picked} at ({chosen.map(v => fmt(v, 2)).join(', ')}), {chosenTarget ? <>matched to B{assignments[picked]}</> : 'sent to the diagonal'} at cost <strong>{fmt(chosenCost, 4)}</strong>{chosenCost > 1e-9 ? ' (the dashed square’s half-width)' : ''}.
      {shared ? ' A0 and A1 are two copies of one point, drawn once and marked ×2; click a label to choose a copy.' : ''} Individual costs: <strong>{current.costs.map(c => fmt(c, 4)).join(', ') || 'none'}</strong>.{' '}
      Your matching: <strong>{fmt(current.value, 6)}</strong>; best possible: <strong>{fmt(optimum.value, 6)}</strong>.{' '}
      {Math.abs(current.value - optimum.value) < 1e-9 ? 'Your matching is optimal.' : 'A cheaper matching exists.'}</FlowReadout>
  </FlowLab>;
}

const PIXEL_PRESETS = {
  ring: { label: 'Low ring', values: [1, 1, 1, 1, 3, 1, 1, 1, 1] },
  gap: { label: 'Ring with a gap', values: [1, 3, 1, 1, 3, 1, 1, 1, 1] },
  corner: { label: 'Corner pair', values: [1, 3, 3, 3, 1, 3, 3, 3, 3] },
  basins: { label: 'Two basins', values: [1, 3, 2, 3, 3, 3, 3, 3, 3] },
};

// L5 — a sublevel pixel filtration and its bars.
export function PixelFiltrationLab() {
  const [preset, setPreset] = useState('ring');
  const [values, setValues] = useState(PIXEL_PRESETS.ring.values);
  const [threshold, setThreshold] = useState(1);
  const result = pixelComplex(values, threshold);
  const bars = useMemo(() => cubicalBars(values, 3), [values]);
  const s = 64;
  const flip = i => setValues(previous => previous.map((v, k) => (k === i ? 4 - v : v)));
  return <FlowLab id="L5" label="Cubical pixel filtration">
    <div className="tr-panels">
      <Canvas label="Three by three pixel grid; click a pixel to switch its value between 1 and 3" viewBox="0 0 352 220">
        {values.map((v, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const inside = v <= threshold;
          return <g key={i} role="button" tabIndex={0} className="tr-hit"
            aria-label={`Pixel row ${r + 1} column ${c + 1}, value ${v}, ${inside ? 'included' : 'not yet included'}`}
            onClick={() => flip(i)} onKeyDown={onActivate(() => flip(i))}>
            <rect x={80 + c * s} y={10 + r * s} width={s} height={s} fill={inside ? AMBER_FILL : 'rgba(255,255,255,0.02)'}
              stroke={inside ? AMBER : NEUTRAL} strokeOpacity={inside ? 0.9 : 0.35} strokeWidth={inside ? 2 : 1} />
            <Label x={80 + c * s + s / 2} y={10 + r * s + s / 2 + 6} size={18} tone={inside ? INK : MUTED}>{v}</Label>
          </g>;
        })}
      </Canvas>
      <Barcode bars={bars} maximum={3.6} threshold={threshold} label="Sublevel barcode of the current image" />
    </div>
    <FlowControls>
      <FlowChoice label="Pattern" value={preset} options={Object.entries(PIXEL_PRESETS).map(([key, item]) => [key, item.label])}
        onChange={next => { setPreset(next); setValues([...PIXEL_PRESETS[next].values]); setThreshold(1); }} />
      <FlowSlider name="include pixels with value ≤" value={threshold} min={0} max={3} step={1} onChange={setThreshold} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>{result.activePixels.length} pixels included: V = {result.counts[0]}, E = {result.counts[1]}, F = {result.counts[2]}, χ = V − E + F = <strong>{result.euler}</strong>;{' '}
      β₀ = <strong>{result.betti[0]}</strong>, β₁ = β₀ − χ = <strong>{result.betti[1]}</strong>. Bars of this image: {bars.map(bar => `H${'₀₁'[bar.dimension]} [${bar.birth}, ${bar.death === Infinity ? '∞' : bar.death})`).join(', ')}.</FlowReadout>
  </FlowLab>;
}

const LANDSCAPE_BARS = [[0, 3], [1, 4]];

// L6a — read the landscape levels at one ε.
export function LandscapeLab() {
  const [epsilon, setEpsilon] = useState(1.5);
  const x = v => 40 + v / 4.4 * 290;
  const y = v => 170 - v * 72;
  const level = (k, v) => landscapeAt(LANDSCAPE_BARS, v, k).value;
  const samples = Array.from({ length: 177 }, (_, i) => i / 40);
  const tents = landscapeAt(LANDSCAPE_BARS, epsilon).tents;
  const [first, second] = [level(1, epsilon), level(2, epsilon)];
  return <FlowLab id="L6a" label="Persistence landscape inspector">
    <div className="tr-panels">
      <Canvas label={`Landscape levels for bars [0,3) and [1,4) with epsilon ${fmt(epsilon, 2)} marked`} viewBox="0 0 352 210">
        <line x1={x(0)} y1={y(0)} x2={x(4.4)} y2={y(0)} stroke={MUTED} />
        <path d={samples.map((v, i) => `${i ? 'L' : 'M'}${x(v)},${y(level(1, v))}`).join(' ')} fill="none" stroke={NEUTRAL} strokeWidth={3} />
        <path d={samples.map((v, i) => `${i ? 'L' : 'M'}${x(v)},${y(level(2, v))}`).join(' ')} fill="none" stroke={CYAN} strokeWidth={2.4} strokeDasharray="6 4" />
        <line x1={x(epsilon)} y1={y(1.9)} x2={x(epsilon)} y2={y(0)} stroke={AMBER} strokeDasharray="4 3" />
        <Dot x={x(epsilon)} y={y(first)} r={5} fill={AMBER} />
        <Dot x={x(epsilon)} y={y(second)} r={5} fill={PAPER} stroke={AMBER} />
        <Label x={x(0.55)} y={y(1.1)} anchor="end" size={12}>λ₁</Label>
        <Label x={x(2.05)} y={y(0.55)} anchor="start" size={12} tone={CYAN}>λ₂</Label>
        {[0, 1, 2, 3, 4].map(t => <Label key={t} x={x(t)} y={y(0) + 16} size={11}>{t}</Label>)}
      </Canvas>
    </div>
    <FlowControls>
      <FlowSlider name="ε" value={epsilon} min={0} max={4} step={0.05} onChange={setEpsilon} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>At ε = {fmt(epsilon, 2)} the tents have heights {tents.map(t => fmt(t, 4)).join(' and ')}, so λ₁ = <strong>{fmt(first, 4)}</strong> and λ₂ = <strong>{fmt(second, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

const IMAGE_BARS = {
  two: { label: 'Two bars', bars: [[0, 3], [1, 4]] },
  single: { label: 'One bar', bars: [[0, 3]] },
  short: { label: 'Near the diagonal', bars: [[1, 1.2]] },
};

// L6b — an integrated persistence image; click a pixel to read it.
export function PersistenceImageLab() {
  const [kind, setKind] = useState('two');
  const [bandwidth, setBandwidth] = useState(0.5);
  const [pixel, setPixel] = useState(8);
  const image = useMemo(() => persistenceImage(IMAGE_BARS[kind].bars, { bandwidth }), [kind, bandwidth]);
  const chosen = image.pixels[pixel];
  const maximum = Math.max(...image.pixels.map(p => p.value), 1e-12);
  const s = 58;
  return <FlowLab id="L6b" label="Integrated persistence image">
    <div className="tr-panels">
      <Canvas label="Four by four persistence image; birth increases rightward, lifetime upward; click a pixel" viewBox="0 0 352 290">
        {image.pixels.map((p, index) => {
          const x = 70 + p.column * s;
          const yy = 16 + (3 - p.row) * s;
          const on = index === pixel;
          return <g key={index} role="button" tabIndex={0} className="tr-hit" aria-pressed={on}
            aria-label={`Pixel birth ${p.column} to ${p.column + 1}, lifetime ${p.row} to ${p.row + 1}, value ${fmt(p.value, 6)}`}
            onClick={() => setPixel(index)} onKeyDown={onActivate(() => setPixel(index))}>
            <rect x={x} y={yy} width={s} height={s} fill={rampColour(p.value, maximum)} stroke={on ? AMBER : PAPER} strokeWidth={on ? 3 : 1} />
            <Label x={x + s / 2} y={yy + s / 2 + 4} size={10} tone={p.value / maximum > 0.55 ? '#1b1a17' : INK}>{p.value < 0.001 ? p.value.toExponential(0) : p.value.toFixed(3)}</Label>
          </g>;
        })}
        {[0, 1, 2, 3, 4].map(t => <g key={t}><Label x={70 + t * s} y={262} size={11}>{t}</Label><Label x={60} y={16 + (4 - t) * s + 4} anchor="end" size={11}>{t}</Label></g>)}
        <Label x={186} y={282} size={12} tone={MUTED}>birth</Label>
        <Label x={18} y={130} size={12} tone={MUTED} anchor="start">ℓ</Label>
      </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="Bars" value={kind} options={Object.entries(IMAGE_BARS).map(([key, item]) => [key, item.label])} onChange={setKind} />
      <FlowSlider name="bandwidth h" value={bandwidth} min={0.1} max={1.5} step={0.05} onChange={setBandwidth} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>Pixel birth [{chosen.column}, {chosen.column + 1}] × lifetime [{chosen.row}, {chosen.row + 1}]: {chosen.contributions.map(c => fmt(c, 6)).join(' + ')} = <strong>{fmt(chosen.value, 6)}</strong>.{' '}
      The window holds <strong>{fmt(image.capturedWeight, 6)}</strong> of the total weight {fmt(image.totalWeight, 6)}; {fmt(image.omittedWeight, 6)} lies outside it.</FlowReadout>
  </FlowLab>;
}

// L7 — Mapper: number of intervals and clustering threshold; click a point to trace it.
export function MapperLab() {
  const [intervalCount, setIntervalCount] = useState(4);
  const [theta, setTheta] = useState(0.6);
  const [traced, setTraced] = useState(3);
  const result = useMemo(() => mapperGraph({ intervalCount, overlap: 0.4, clusterDistance: theta }), [intervalCount, theta]);
  const px = v => 176 + v * 110;
  const py = v => 136 - v * 110;
  const nodes = result.membership[traced];
  const nodePos = result.nodes.map(node => {
    const group = result.nodes.filter(other => other.interval === node.interval);
    const k = group.findIndex(other => other.id === node.id);
    return [44 + node.interval / Math.max(1, intervalCount - 1) * 264, group.length === 1 ? 110 : 40 + k * 140];
  });
  return <FlowLab id="L7" label="Mapper graph builder">
    <div className="tr-panels">
      <Canvas label="Twelve points with the cover bands; click a point to trace it" viewBox="0 0 352 292">
        {result.cover.map((interval, i) => <g key={i}>
          <rect x={px(interval.lower)} y={14 + i * 3} width={px(interval.upper) - px(interval.lower)} height={242 - i * 6}
            fill={INTERVAL_HUES[i]} fillOpacity={0.08} stroke={INTERVAL_HUES[i]} strokeOpacity={0.7} />
          <Label x={(px(interval.lower) + px(interval.upper)) / 2} y={286} size={11} tone={INTERVAL_HUES[i]}>{`I${'₁₂₃₄₅'[i]}`}</Label>
        </g>)}
        {result.points.map((p, i) => <g key={i} role="button" tabIndex={0} className="tr-hit" aria-pressed={traced === i}
          aria-label={`Point ${i}: trace it`} onClick={() => setTraced(i)} onKeyDown={onActivate(() => setTraced(i))}>
          <circle cx={px(p[0])} cy={py(p[1])} r={13} fill="transparent" />
          <Dot x={px(p[0])} y={py(p[1])} r={traced === i ? 6.5 : 4.5} fill={traced === i ? AMBER : NEUTRAL} />
          <Label x={px(p[0]) + (p[0] < -0.01 ? -14 : p[0] > 0.01 ? 14 : 0)} y={py(p[1]) + (p[1] < 0 ? 20 : -10)} size={11}>{i}</Label>
        </g>)}
      </Canvas>
      <Canvas label={`Mapper graph with ${result.nodes.length} nodes and ${result.edges.length} edges`} viewBox="0 0 352 220">
        {result.edges.map(edge => {
          const lit = edge.members.includes(traced);
          return <line key={`${edge.first}-${edge.second}`} x1={nodePos[edge.first][0]} y1={nodePos[edge.first][1]}
            x2={nodePos[edge.second][0]} y2={nodePos[edge.second][1]} stroke={lit ? AMBER : MUTED} strokeWidth={lit ? 3.5 : 1.6} />;
        })}
        {result.nodes.map(node => <g key={node.id}>
          <circle cx={nodePos[node.id][0]} cy={nodePos[node.id][1]} r={13} fill={nodes.includes(node.id) ? AMBER : PAPER} stroke={INTERVAL_HUES[node.interval]} strokeWidth={2.6} />
          <Label x={nodePos[node.id][0]} y={nodePos[node.id][1] + 4} size={11} tone={nodes.includes(node.id) ? '#1b1a17' : INK}>{node.id}</Label>
        </g>)}
        <Label x={176} y={212} size={11} tone={MUTED}>node positions are layout, not distances</Label>
      </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="Cover intervals" value={intervalCount} options={[[3, '3'], [4, '4'], [5, '5']]} onChange={setIntervalCount} />
      <FlowChoice label="Cluster threshold θ" value={theta} options={[[0.6, '0.6'], [1.8, '1.8']]} onChange={setTheta} />
    </FlowControls>
    <FlowReadout><strong>{result.nodes.length}</strong> nodes, <strong>{result.edges.length}</strong> edges. Point {traced} lies in node{nodes.length === 1 ? '' : 's'} <strong>{nodes.join(' and ')}</strong>
      {nodes.length > 1 ? ', so those nodes share an edge.' : ', so it creates no edge.'}{' '}
      Members: {result.nodes.map(node => `node ${node.id} (I${'₁₂₃₄₅'[node.interval]}): ${node.members.join(', ')}`).join('; ')}.</FlowReadout>
  </FlowLab>;
}
