import React, { useState } from 'react';
import { trailObservations } from '../../../data/dbscan-reading-flow/dbscan-neighbourhood-models.mjs';
import { trailGraph, mainXiGraph, mainXiPositions, rightXiGraph, outsideXiGraph, earlierBorderGraph, radiusExtraction, xiExtract, transitionFlags, extendRegion, heapFrames, proposalImproves } from '../../../data/dbscan-reading-flow/dbscan-optics-models.mjs';
import { Figure, Canvas, Trail, Plane, Point, Arrow, Table, CellStrip, NumericControl, Steps, Choice, LineDots, number, hues, focus, line, neutral, textWidth, placeRows, nonNegative } from './DbscanDrawingPrimitives.jsx';
const letter = row => String.fromCharCode(65 + row);
const identity = row => String(row);
const clampX = (x, text, px, width) => {
  const half = textWidth(text, px) / 2;
  return Math.min(width - half, Math.max(half, x));
};
function orderingLayout(graph, width, rem, {sentinel, steep, spans, name}) {
  const n = graph.order.length,
    slots = n + (sentinel ? 1 : 0),
    left = 2.6 * rem,
    right = width - .3 * rem,
    slot = (right - left) / slots,
    X = i => left + (i + .5) * slot,
    top = 1.8 * rem,
    bottom = top + 5 * rem,
    px = .75 * rem,
    steepY = bottom + 1.2 * rem,
    pos = placeRows(graph.order.map((_, i) => ({x: X(i), w: textWidth(String(i), px)})), width, .25 * rem),
    ids = placeRows(graph.order.map((row, i) => ({x: X(i), w: textWidth(name(row), px)})), width, .25 * rem),
    posY = (steep ? steepY : bottom) + 1.3 * rem,
    idY = posY + pos.rows * 1.05 * rem + .25 * rem,
    spanY = idY + ids.rows * 1.05 * rem + .7 * rem;
  return {n, left, right, slot, X, top, bottom, px, steepY, pos, ids, posY, idY, spanY, height: spanY + spans.length * 1.35 * rem + (spans.length ? 0 : -.3 * rem)};
}
/**
 * Reachability plot: one bar per processing position on a common distance ruler.
 * ∞ marks a restart (no finite bar). Position numbers and IDs sit under the bars.
 */
export function OrderingPlot({
  graph,
  name = identity,
  selected = -1,
  prefix = Infinity,
  cut = null,
  cores = false,
  span = null,
  spans = [],
  spanStates = null,
  labels = null,
  sentinel = false,
  steep = null,
  markedPositions = [],
  label
}) {
  const finite = graph.reach.filter(Number.isFinite),
    maximum = Math.max(1, ...finite, ...(cores ? graph.core.filter(Number.isFinite) : []), cut ?? 0) * 1.08,
    topValue = Math.max(...finite, ...(cores ? graph.core.filter(Number.isFinite) : []));
  return <Canvas height={(width, rem) => orderingLayout(graph, width, rem, {sentinel, steep, spans, name}).height} label={label ?? `Reachability plot: ${graph.order.length} processing positions with their reachability bars${cut !== null ? `, cut at ${number(cut)}` : ''}${sentinel ? '; a closing infinity follows the last position' : ''}`}>
    {({
      width,
      rem
    }) => {
      const L = orderingLayout(graph, width, rem, {sentinel, steep, spans, name}),
        Y = value => L.bottom - value / maximum * (L.bottom - L.top);
      return <g>
        {span && <rect x={L.X(span[0]) - L.slot / 2} y={L.top - 1.4 * rem} width={nonNegative((span[1] - span[0] + 1) * L.slot)} height={L.bottom - L.top + 1.6 * rem} fill={focus} fillOpacity=".1" stroke={focus} strokeDasharray="4 3" />}
        <line x1={L.left} x2={L.right} y1={L.bottom} y2={L.bottom} stroke={line} /><line x1={L.left} x2={L.left} y1={L.top} y2={L.bottom} stroke={line} />
        {[0, topValue].map(value => <g key={value}><line x1={L.left - 4} x2={L.left} y1={Y(value)} y2={Y(value)} stroke={line} /><text className="db-axis-label" x={L.left - .4 * rem} y={Y(value) + .3 * rem} textAnchor="end">{number(value, 2)}</text></g>)}
        {cut !== null && <line x1={L.left} x2={L.right} y1={Y(cut)} y2={Y(cut)} stroke={focus} strokeDasharray="6 4" strokeWidth="2" />}
        {graph.order.map((row, i) => {
          const reach = graph.reach[row],
            x = L.X(i),
            group = labels ? labels[row] : 0,
            color = labels && group < 0 ? neutral : hues[(group < 0 ? 0 : group) % hues.length];
          return <g key={row} opacity={i < prefix ? 1 : .35}><title>{`position ${i}, ID ${name(row)}: reachability ${number(reach)}${cores ? `, core ${number(graph.core[row])}` : ''}`}</title>
            {Number.isFinite(reach) ? <rect x={x - L.slot * .3} y={Y(reach)} width={nonNegative(L.slot * .6)} height={nonNegative(L.bottom - Y(reach))} fill={color} fillOpacity={labels && group < 0 ? .45 : .9} /> : <text className="db-point-label" x={x} y={L.top - .5 * rem} textAnchor="middle">∞</text>}
            {cores && Number.isFinite(graph.core[row]) && <line x1={x - L.slot * .42} x2={x + L.slot * .42} y1={Y(graph.core[row])} y2={Y(graph.core[row])} stroke="#f2f2f2" strokeWidth="3" />}
            {markedPositions.includes(i) && Number.isFinite(reach) && <circle cx={x} cy={Y(reach)} r={.45 * rem} fill="none" stroke={focus} strokeWidth="2" />}
            {selected === i && <rect x={x - L.slot * .48} y={L.top - 1.4 * rem} width={nonNegative(L.slot * .96)} height={L.bottom - L.top + 1.6 * rem} fill="none" stroke={focus} strokeWidth="2.5" />}
          </g>;
        })}
        {sentinel && <text className="db-point-label" x={L.X(L.n)} y={L.top - .5 * rem} textAnchor="middle">∞</text>}
        {steep && steep.down.map((down, i) => <text key={i} className="db-point-label" x={L.X(i) + L.slot / 2} y={L.steepY} textAnchor="middle" data-transition-edge={i}>{down ? '↓' : steep.up[i] ? '↑' : '·'}</text>)}
        <text className="db-axis-label" x={0} y={L.posY}>#</text><text className="db-axis-label" x={0} y={L.idY}>ID</text>
        {L.pos.placed.map((p, i) => <text key={`p${i}`} className="db-axis-label" x={p.cx} y={L.posY + p.row * 1.05 * rem} textAnchor="middle" style={selected === i ? {fill: focus} : undefined}>{i}</text>)}
        {L.ids.placed.map((p, i) => <text key={`i${i}`} className="db-point-label" x={p.cx} y={L.idY + p.row * 1.05 * rem} textAnchor="middle">{name(graph.order[i])}</text>)}
        {spans.map(([start, end], j) => {
          const y = L.spanY + j * 1.35 * rem,
            state = spanStates?.[j],
            text = `[${start}, ${end}]${state === undefined ? '' : state ? ' kept' : ' skipped'}`,
            color = state === false ? neutral : hues[j % hues.length];
          return <g key={j} data-interval={j}><path d={`M${L.X(start) - L.slot * .4},${y - .9 * rem}v${.45 * rem}H${L.X(end) + L.slot * .4}v${-.45 * rem}`} fill="none" stroke={color} strokeWidth={state ? 3 : 2} strokeDasharray={state === false ? '5 4' : undefined} /><text className="db-point-label" x={clampX((L.X(start) + L.X(end)) / 2, text, L.px, width)} y={y + .25 * rem} textAnchor="middle">{text}</text></g>;
        })}
      </g>;
    }}
  </Canvas>;
}
const plotKey = sentinel => <p className="db-axis-note">Bars: reachability at each processing position (#), left to right. ∞ above a position marks a restart{sentinel ? '; the last ∞ is the closing boundary and has no ID' : ''}. Bars are drawn on one distance ruler from 0.</p>;
function MaxProposal({
  source,
  target,
  core,
  raw,
  group
}) {
  const result = Math.max(core, raw);
  return <Canvas height={(_, rem) => 7.2 * rem} label={`Proposal from ${source} to ${target}: the larger of ${source}'s core radius ${core} and the raw distance ${raw}, which is ${result}`}>
    {({
      width,
      rem
    }) => {
      const X = v => v / 1.5 * (width - .4 * rem),
        rows = [[`core of ${source}: ${number(core)}`, core, hues[group]], [`distance ${source}–${target}: ${number(raw)}`, raw, neutral], [`proposal ${source} → ${target}: ${number(result)}`, result, focus]];
      return <g>{rows.map(([text, value, color], i) => <g key={i}><text className="db-point-label" x={0} y={(1 + i * 2.25) * rem}>{text}</text><rect x={0} y={(1.35 + i * 2.25) * rem} width={nonNegative(X(value))} height={.55 * rem} fill={color} /></g>)}</g>;
    }}
  </Canvas>;
}
function D22() {
  const rows = [{
    id: 'D',
    coordinates: [-1, 0],
    label: 0,
    dx: -9,
    dy: -12
  }, {
    id: 'I',
    coordinates: [0, 0],
    label: 1,
    dx: 9,
    dy: -12
  }];
  return <Figure id="D22" sentence="D → I proposes max(.75, 1) = 1; I → D proposes max(1.25, 1) = 1.25. The raw edge is 1 both ways. The direction decides whose core radius is used, so the proposal is not symmetric.">
    <div className="db-pair"><section><h4>From D: D's radius .75</h4><Plane rows={rows} domain={[-2.5, 1.5, -1.5, 1.5]} disk={{
          x: -1,
          y: 0,
          radius: .75
        }} links={[{
          a: 0,
          b: 1,
          color: hues[0]
        }]} height={width => Math.min(width * .62, 220)} label="D's disk of radius .75 and the edge from D to I" /><MaxProposal source="D" target="I" core={.75} raw={1} group={0} /></section><section><h4>From I: I's radius 1.25</h4><Plane rows={rows} domain={[-2.5, 1.5, -1.5, 1.5]} disk={{
          x: 0,
          y: 0,
          radius: 1.25
        }} links={[{
          a: 0,
          b: 1,
          color: hues[1]
        }]} height={width => Math.min(width * .62, 220)} label="I's disk of radius 1.25 and the edge from I to D" /><MaxProposal source="I" target="D" core={1.25} raw={1} group={1} /></section></div>
  </Figure>;
}
function HeapTree({
  frame
}) {
  return <Canvas height={(_, rem) => 12 * rem} label={`${frame.operation}; each parent-child edge joins slot i to slots 2i + 1 and 2i + 2; #i marks slot i`}>
    {({
      width,
      rem
    }) => {
      const r = 1.5 * rem,
        x = i => i === 0 ? width / 2 : i === 1 ? width * .28 : i === 2 ? width * .72 : Math.max(r + .3 * rem, width * .28 - 2.8 * rem),
        y = i => (i === 0 ? 1.7 : i < 3 ? 5.9 : 10.1) * rem,
        edge = i => {
          const p = Math.floor((i - 1) / 2), dx = x(i) - x(p), dy = y(i) - y(p), d = Math.hypot(dx, dy);
          return <line key={`e${i}`} x1={x(p) + dx / d * r} y1={y(p) + dy / d * r} x2={x(i) - dx / d * r} y2={y(i) - dy / d * r} stroke={line} />;
        },
        side = i => i === 1 ? -1 : 1;
      return <g>{frame.slots.map((id, i) => i > 0 && edge(i))}{frame.slots.map((id, i) => <g key={id}><circle cx={x(i)} cy={y(i)} r={r} fill="#111" stroke={hues[['R', 'S', 'Q', 'T'].indexOf(id)]} strokeWidth="2" /><text className="db-point-label" x={x(i)} y={y(i) - .3 * rem} textAnchor="middle">{id}</text><text className="db-axis-label" x={x(i)} y={y(i) + .75 * rem} textAnchor="middle">{number(frame.keys[id])}</text><text className="db-axis-label" x={x(i) + side(i) * (r + .25 * rem)} y={y(i) + .3 * rem} textAnchor={side(i) < 0 ? 'end' : 'start'}>#{i}</text></g>)}</g>;
    }}
  </Canvas>;
}
function D23() {
  const [step, setStep] = useState(0),
    frame = heapFrames[step];
  return <Figure id="D23" sentence={`${frame.operation}. ${frame.committed ? 'The heap is valid: every parent key is at most its children\'s keys.' : 'Mid-operation: the key has changed but the repair is not done yet.'} Q's predecessor is ${frame.predecessor.Q}; Q's slot is ${frame.inverse.Q ?? 'none (extracted)'}.`} after={<><CellStrip label="Slot → row: key" values={frame.slots.map((id, i) => `${i} → ${id}: ${frame.keys[id]}`)} /><Table caption="Inverse slot table and predecessors from the same state" headers={['Row', 'Slot', 'Key', 'Predecessor']} rows={['R', 'S', 'Q', 'T'].map(id => [id, frame.inverse[id] ?? 'none', frame.keys[id], frame.predecessor[id] ?? 'none'])} /><p>P has core .5 and lies .25 from Q, so it proposes max(.5, .25) = .5. Against Q's starting key 2, a proposal of 2.5 or of 2 changes nothing (key, predecessor A and slot 2 stay): strict improvement is {String(proposalImproves(2, 2.5))} for 2.5 and {String(proposalImproves(2, 2))} for 2.</p><CellStrip label="A lazy queue keeps two Q entries and needs a stale-entry check" values={['(.5, Q): current best', '(2, Q): stale; skip when popped']} /></>}>
    <p className="db-axis-note">Each circle shows a row and its key; #i is its slot in the array.</p><HeapTree frame={frame} /><Steps step={step} setStep={setStep} last={heapFrames.length - 1} what="Heap state" />
  </Figure>;
}
function D24() {
  const [step, setStep] = useState(0),
    row = trailGraph.order[step];
  return <Figure id="D24" sentence={`Processed up to position ${step}: ID ${letter(row)}, reachability ${number(trailGraph.reach[row])}. Later positions are dimmed. Adjacent bars need not be neighbours on the line.`} after={<CellStrip label="Position → ID → reachability (the plot's horizontal axis is processing order, not a coordinate)" values={trailGraph.order.map((r, i) => `#${i} ${letter(r)}: ${number(trailGraph.reach[r])}`)} selected={step} />}>
    <Trail rows={trailObservations.map(r => ({
      ...r,
      label: 0
    }))} selected={row} interval={false} />
    <OrderingPlot graph={trailGraph} name={letter} selected={step} prefix={step + 1} /><Steps step={step} setStep={setStep} last={9} what="Position" />
  </Figure>;
}
function D25() {
  const [bounded, setBounded] = useState(false),
    graph = {
      order: [0, 1, 2, 3],
      reach: [Infinity, 1, bounded ? Infinity : 3, 1],
      core: [1, 1, 1, 1]
    },
    rows = [0, 1, 4, 5].map((x, i) => ({
      id: `v${i}`,
      coordinates: [x],
      label: 0,
      role: 'core'
    }));
  return <Figure id="D25" sentence={`Construction cap ${bounded ? '1: the length-3 edge from v1 to v2 is not stored, so v2 starts again with ∞' : '∞: the length-3 edge from v1 to v2 is kept, so v2 is reached at 3'}. All four core radii stay 1 (white ticks).`} after={<CellStrip label="Raw distances between neighbours" values={['v0–v1: 1', 'v1–v2: 3', 'v2–v3: 1']} />}>
    <Trail rows={rows} interval={false} edges={[[0, 1, focus], [1, 2, bounded ? line : focus], [2, 3, focus]]} />
    <OrderingPlot graph={graph} name={row => `v${row}`} cores />
    <Choice label="Construction cap" value={bounded ? '1' : 'infinity'} onChange={v => setBounded(v === '1')} options={[['infinity', '∞: keep every distance'], ['1', '1: keep distances up to 1']]} onReset={() => setBounded(false)} />
  </Figure>;
}
function D26() {
  const [eps, setEps] = useState(1),
    result = radiusExtraction(trailGraph, eps),
    groups = new Set(result.labels.filter(x => x >= 0)).size,
    assigned = result.labels.filter(x => x >= 0).length;
  return <Figure id="D26" sentence={`Cut ε = ${number(eps)} (the graph was built with cap 2): ${groups} groups, ${assigned} of 10 rows assigned. Bars are coloured by group, grey for noise; white ticks are core radii. A row above the cut still starts a group when its core radius is at most ε.`} after={<Table caption="One scan, written back to each row's input position" headers={['ID', 'Reachability', 'Core radius', 'Step', 'Label']} rows={result.events.map(event => [letter(event.row), number(trailGraph.reach[event.row]), number(trailGraph.core[event.row]), event.operation, result.labels[event.row]])} />}>
    <OrderingPlot graph={trailGraph} name={letter} cut={eps} cores labels={result.labels} />
    <NumericControl label="Extraction radius ε (graph cap 2)" value={eps} onChange={setEps} min={.01} max={2} step={.01} resetValue={1} onReset={() => setEps(1)} />
  </Figure>;
}
function D27() {
  const [step, setStep] = useState(0),
    result = radiusExtraction(earlierBorderGraph, 2),
    event = result.events[step],
    rows = [0, 2, 3, 4].map((x, i) => ({
      id: 'abcd'[i],
      coordinates: [x],
      label: 0,
      role: i ? 'core' : 'border'
    }));
  return <Figure id="D27" sentence={`Scan step ${step + 1}, row ${'abcd'[event.row]}: ${event.operation}. Final extracted labels: [−1, 0, 0, 0]. Direct DBSCAN gives [0, 0, 0, 0], because b attaches a as a border; the forward scan never returns to a.`} after={<CellStrip label="Labels written so far, in input order" values={event.labels.map((label, i) => `${'abcd'[i]}: ${i > step ? 'not yet' : label}`)} />}>
    <Trail rows={rows} eps={2} selected={1} edges={[[1, 0, hues[0]]]} />
    <p>Direct DBSCAN: b's closed interval [0, 4] holds all four rows, so the arc b → a attaches a. a's own interval [−2, 2] holds only a and b.</p>
    <OrderingPlot graph={earlierBorderGraph} name={row => 'abcd'[row]} cut={2} cores selected={step} prefix={step + 1} /><Steps step={step} setStep={setStep} last={3} what="Scan step" />
  </Figure>;
}
function D28() {
  return <Figure id="D28" sentence="At ξ = .2 a drop is steep when the next height is at most .8 times the current one. .8 → .6 falls by .2/.8 = 25% and passes; .8 → .75 falls by .05/.8 = 6.25% and fails. A drop to exactly .64 = .8 × .8 passes."><Canvas height={(_, rem) => 12 * rem} label="Two pairs of bars on one reachability ruler with the dashed .64 threshold">
      {({
        width,
        rem
      }) => {
        const bottom = 9.2 * rem,
          y = value => bottom - value * 10 * rem,
          w = width / 5.2,
          xs = [.3, 1.2, 2.9, 3.8].map(k => k * w);
        return <g><line x1={0} x2={width} y1={bottom} y2={bottom} stroke={line} /><line x1={0} x2={width} y1={y(.64)} y2={y(.64)} stroke={focus} strokeDasharray="5 4" strokeWidth="2" />{[.8, .6, .8, .75].map((value, i) => <g key={i}><rect x={xs[i]} y={y(value)} width={nonNegative(w * .7)} height={bottom - y(value)} fill={hues[i < 2 ? 0 : 1]} /><text className="db-point-label" x={xs[i] + w * .35} y={bottom + 1.1 * rem} textAnchor="middle">{value}</text></g>)}<text className="db-point-label" x={xs[0] + w * .8} y={bottom + 2.3 * rem} textAnchor="middle">passes</text><text className="db-point-label" x={xs[2] + w * .8} y={bottom + 2.3 * rem} textAnchor="middle">fails</text></g>;
      }}
    </Canvas><p className="db-axis-note">Amber dashed line: .64, the most a steep drop from .8 may leave. ∞/∞ and 0/0 are undefined and never steep. ξ has no units; the heights are distances.</p></Figure>;
}
function PhysicalXiRows() {
  return <LineDots items={mainXiPositions.map((x, i) => ({x, text: String(i), role: 'core', group: 0, title: `ID ${i} at ${x}`}))} label="Physical positions of the eleven rows with their input IDs" />;
}
function D29() {
  const [step, setStep] = useState(0),
    result = xiExtract(mainXiGraph, .2, 3),
    event = result.events[step],
    selected = Math.min(mainXiGraph.order.length - 1, event.start ?? event.cursor);
  return <Figure id="D29" sentence={`Event ${step + 1} of ${result.events.length}: ${event.operation}. Cursor at edge ${event.cursor}; ${event.areas.length} active down region${event.areas.length === 1 ? '' : 's'}, bracketed under the bars, with each region's highest bar so far ringed. Arrows mark steep edges.`} after={<><CellStrip label="Processing order: position → ID, physical x" values={mainXiGraph.order.map((row, i) => `#${i} ID ${row}, x ${mainXiPositions[row]}`)} /><Table caption="Active down regions; each maximum is read from the bars" headers={['Start', 'Last steep edge', 'Maximum so far', 'Ceiling (.8 × start height)']} rows={event.areas.length ? event.areas.map(area => [area.start, area.end, number(area.maximum), number(mainXiGraph.reach[mainXiGraph.order[area.start]] * .8)]) : [['none', '—', '—', '—']]} />{event.extension && <Table caption="Extension cursor and last steep edge are separate" headers={['Cursor edge', 'Last steep', 'Non-steep run', 'Action']} rows={event.extension.map(row => [row.cursor, row.last, row.consecutive, row.reason])} />}</>}>
    <h4>Physical positions</h4><PhysicalXiRows />
    <h4>Reachability in processing order, ξ = 0.2</h4>
    <OrderingPlot graph={mainXiGraph} selected={selected} sentinel steep={result.flags} spans={event.areas.map(area => [area.start, area.end])} markedPositions={mainXiGraph.order.map((row, i) => event.areas.some(area => area.maximum === mainXiGraph.reach[row]) ? i : -1).filter(i => i >= 0)} /><Steps step={step} setStep={setStep} last={result.events.length - 1} what="Event" />
  </Figure>;
}
function StripExtension({
  values
}) {
  const [step, setStep] = useState(0),
    flags = transitionFlags(values, .2),
    extension = extendRegion(flags.down, flags.upward, 0, 2),
    event = extension.trace[step];
  const graph = {
    order: values.map((_, i) => i),
    reach: values,
    core: []
  };
  return <section><h4>Heights {values.join(', ')}</h4><OrderingPlot graph={graph} selected={event.cursor} steep={flags} label={`Height strip ${values.join(', ')} with the extension cursor at edge ${event.cursor}`} /><Steps step={step} setStep={setStep} last={extension.trace.length - 1} what="Cursor step" /><p aria-live="polite">Cursor at edge {event.cursor}; last steep edge {event.last}; non-steep run {event.consecutive}. {event.reason}. Returned endpoint: {extension.last}.</p></section>;
}
function D65() {
  return <Figure id="D65" name="Extending a steep down region with a non-steep budget of 2">{[[20, 10, 9, 8, 3], [20, 10, 9, 8, 7, 3], [20, 10, 9, 11, 3]].map((values, i) => <StripExtension key={i} values={values} />)}</Figure>;
}
function D30() {
  const [step, setStep] = useState(0),
    [size, setSize] = useState(3),
    result = xiExtract(mainXiGraph, .2, size),
    right = xiExtract(rightXiGraph, .2, 3),
    leftEvent = xiExtract(mainXiGraph, .2, 3).events.find(e => e.operation === 'height-adjust endpoints' && e.before[0] === 0 && e.before[1] === 3),
    rightEvent = right.events.find(e => e.operation === 'height-adjust endpoints' && e.before[0] === 4 && e.before[1] === 10);
  const frames = [{
      graph: mainXiGraph,
      span: leftEvent.before,
      sentence: 'Main graph, candidate [0, 3]. The next height 10 is above the closing height 8.'
    }, {
      graph: mainXiGraph,
      span: leftEvent.after,
      sentence: 'Move the start from 0 to 1. The next height 1 is not above 8, so stop: three rows.'
    }, ...rightEvent.movements.map(movement => ({
      graph: rightXiGraph,
      span: [4, movement.to],
      sentence: `Second graph, candidate from 4: the preceding height ${movement.operand} is above the down-start height 8, so the end moves ${movement.from} → ${movement.to}.`
    })), {
      graph: rightXiGraph,
      span: [4, 7],
      sentence: 'The preceding height 1 is not above 8, so trimming stops. End 7 has height 9 and its predecessor 6 lies inside [4, 7].'
    }],
    frame = frames[step];
  return <Figure id="D30" sentence={`${frame.sentence} With minimum cluster size ${size}, the main graph gives ${result.intervals.map(pair => `[${pair.join(', ')}]`).join(', ')}; its distances and construction minimum 2 do not change.`} after={<><Table caption="Endpoint moves computed by the extractor" headers={['Side', 'Before', 'After', 'Compared height', 'Boundary height']} rows={[...leftEvent.movements, ...rightEvent.movements].map(move => [move.side, move.from, move.to, move.operand, move.boundary])} /><CellStrip label="Second graph: physical positions in ID order" values={[0, 10, 11, 12, 20, 21, 22, 31, 43, 61, 91].map((x, i) => `ID ${i}: ${x}`)} /><CellStrip label="Second graph: accepted intervals" values={right.intervals.map(pair => `[${pair.join(', ')}]`)} /></>}>
    <h4>Adjusting one candidate</h4>
    <OrderingPlot graph={frame.graph} span={frame.span} sentinel /><Steps step={step} setStep={setStep} last={frames.length - 1} what="Adjustment" />
    <h4>Accepted intervals on the main graph</h4>
    <OrderingPlot graph={mainXiGraph} spans={result.intervals} sentinel />
    <NumericControl label="Minimum cluster size (main graph)" value={size} onChange={setSize} min={3} max={4} step={1} resetValue={3} onReset={() => setSize(3)} />
  </Figure>;
}
function D31() {
  const [step, setStep] = useState(0),
    result = xiExtract(outsideXiGraph, .2, 3),
    tests = result.events.filter(e => e.operation === 'test endpoint predecessor' && e.start === 2),
    event = tests[step],
    coordinates = [[-1, 0], [0, 0], [9, 0], [9, 1], [10, 0], [10, 1], [11, 0], [11, 1], [0, 9.5]],
    rows = coordinates.map((coordinates, i) => ({
      id: letter(i),
      coordinates,
      label: i < 2 ? 0 : i < 8 ? 1 : 2,
      role: 'context',
      dx: i < 2 ? -9 : coordinates[1] ? 0 : 0,
      dy: i >= 2 && i < 8 ? (coordinates[1] ? -12 : 26) : -10,
      anchor: i >= 2 && i < 8 ? 'middle' : undefined,
      selected: i === event.end
    }));
  return <Figure id="D31" sentence={`Candidate [${event.start}, ${event.end}]: the end row ${letter(event.end)} was reached from ${event.predecessor < 0 ? 'no row' : letter(event.predecessor)}, at processing position ${event.parentPosition}. Start higher than end: ${event.shortcut ? 'yes' : 'no'}; predecessor inside the candidate: ${event.inside ? 'yes' : 'no'}. ${event.shortcut || event.inside ? 'Keep this interval.' : 'Trim the end and test again.'} The final flat labels leave A, B and I as noise.`} after={<><Table caption="Rows, coordinates and the row each was reached from" headers={['ID', 'Coordinates', 'Reached from', 'Flat label']} rows={coordinates.map((point, i) => [letter(i), `(${point.join(', ')})`, outsideXiGraph.predecessor[i] < 0 ? 'none' : letter(outsideXiGraph.predecessor[i]), result.labels[i]])} /><CellStrip label="Main graph counterexample: a high end can have an inside predecessor" values={['candidate [7, 10]', 'ID 4 has height 16', 'reached from ID 7 at position 9', 'inside: keep end 10']} /></>}>
    <Plane rows={rows} domain={[-2.5, 12.5, -1.5, 10.5]} height={width => Math.min(width * .9, 360)} segments={[{
      a: [0, 0],
      b: [0, 9.5],
      color: focus,
      label: 'B → I: 9.5',
      dx: 10,
      dy: 0,
      anchor: 'start'
    }]} label="The nine rows in the plane; I was reached from B with reachability 9.5" />
    <OrderingPlot graph={outsideXiGraph} name={letter} selected={event.end} span={[event.start, event.end]} sentinel /><Steps step={step} setStep={setStep} last={tests.length - 1} what="Test" />
  </Figure>;
}
function D32() {
  const [xi, setXi] = useState(.2),
    result = xiExtract(mainXiGraph, xi, 3),
    base = xiExtract(mainXiGraph, .2, 3),
    flatChanged = JSON.stringify(result.labels) !== JSON.stringify(base.labels),
    hierarchyChanged = JSON.stringify(result.intervals) !== JSON.stringify(base.intervals);
  return <Figure id="D32" sentence={`ξ = ${number(xi)}: ${result.intervals.length} nested interval${result.intervals.length === 1 ? '' : 's'} and ${new Set(result.labels.filter(x => x >= 0)).size} flat group${new Set(result.labels.filter(x => x >= 0)).size === 1 ? '' : 's'}. Compared with ξ = .2, the intervals ${hierarchyChanged ? 'change' : 'are the same'} and the flat labels ${flatChanged ? 'change' : 'are the same'}. Solid brackets were kept for the flat partition; dashed ones were skipped because they overlap a kept one. Bars are coloured by flat group.`} after={<><Table caption="Intervals in child-before-parent order and the flat choice" headers={['Interval', 'Positions', 'Flat choice', 'Flat group']} rows={result.selection.map(row => [`[${row.start}, ${row.end}]`, Array.from({
      length: row.end - row.start + 1
    }, (_, i) => row.start + i).join(', '), row.accepted ? 'kept: all rows unassigned' : 'skipped: overlap', row.group ?? '—'])} /><Table caption="The processing order maps flat labels back to input IDs" headers={['Position', 'Input ID', 'Flat label']} rows={mainXiGraph.order.map((row, i) => [i, row, result.orderedLabels[i]])} /><CellStrip label="Flat labels in input-ID order" values={result.labels.map((value, i) => `${i} → ${value}`)} /></>}>
    <OrderingPlot graph={mainXiGraph} spans={result.selection.map(row => [row.start, row.end])} spanStates={result.selection.map(row => row.accepted)} labels={result.labels} sentinel steep={result.flags} />
    <NumericControl label="Relative change ξ (fixed graph)" value={xi} onChange={setXi} min={.001} max={.999} step={.001} resetValue={.2} onReset={() => setXi(.2)} />
  </Figure>;
}
export const opticsDrawings = {
  D22,
  D23,
  D24,
  D25,
  D26,
  D27,
  D28,
  D29,
  D30,
  D31,
  D32,
  D65
};
