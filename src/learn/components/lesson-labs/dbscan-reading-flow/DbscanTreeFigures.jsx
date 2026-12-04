import React, { useState } from 'react';
import { mutualExample, fourProvider, fourPrim, fourCompleteEdges, thresholdComponents, buildHierarchy, DisjointSet } from '../../../data/dbscan-reading-flow/dbscan-hierarchy-models.mjs';
import { Figure, Canvas, Point, CellStrip, Table, NumericControl, Steps, number, hues, focus, line, neutral, nonNegative } from './DbscanDrawingPrimitives.jsx';
function MutualOperands({
  state
}) {
  const xI = state.observations[8].coordinates[0];
  return <><Canvas height={(width, rem) => {
      const scale = Math.min((width - 1.6 * rem) / 4.75, 5 * rem);
      return 2 * Math.max(state.cores[3], state.cores[8]) * scale + 2.6 * rem;
    }} label={`D at −1 and I at ${number(xI)} on the trail line, each with the disk of its own fourth-neighbour radius`}>
    {({
      width,
      height,
      rem
    }) => {
      const scale = Math.min((width - 1.6 * rem) / 4.75, 5 * rem),
        X = value => .8 * rem + (value + 2.75) * scale,
        y = height / 2 + .6 * rem;
      return <g><line x1={X(-2.75)} x2={X(2)} y1={y} y2={y} stroke={line} />{[3, 8].map((row, i) => <g key={row}><circle cx={X(state.observations[row].coordinates[0])} cy={y} r={state.cores[row] * scale} fill={hues[i]} fillOpacity=".07" stroke={hues[i]} strokeWidth="2" /></g>)}<line x1={X(-1)} x2={X(xI)} y1={y} y2={y} stroke={focus} strokeWidth="3" />{state.observations.filter(row => row.coordinates[0] >= -2.75 && row.coordinates[0] <= 2 && !['D', 'I'].includes(row.id)).map(row => <circle key={row.id} cx={X(row.coordinates[0])} cy={y} r="3" fill={neutral}><title>{`${row.id} at ${number(row.coordinates[0])}`}</title></circle>)}<Point x={X(-1)} y={y} id="D" group={0} role="core" labelX={X(-1)} labelY={y - .7 * rem} anchor="middle" /><Point x={X(xI)} y={y} id="I" group={1} role="core" labelX={X(xI)} labelY={y - .7 * rem} anchor="middle" /></g>;
    }}
  </Canvas><Canvas height={(_, rem) => 7.4 * rem} label={`Three lengths on one ruler: D's core ${number(state.cores[3])}, I's core ${number(state.cores[8])} and the raw distance ${number(state.raw)}; the mutual weight is their maximum ${number(state.weight)}`}>
    {({
      width,
      rem
    }) => {
      const X = v => v / 1.75 * (width - .4 * rem),
        rows = [[`D core ${number(state.cores[3])}`, state.cores[3], hues[0]], [`I core ${number(state.cores[8])}`, state.cores[8], hues[1]], [`raw D–I ${number(state.raw)}`, state.raw, neutral]];
      return <g>{rows.map(([text, value, color], i) => <g key={i}><text className="db-point-label" x={0} y={(1 + i * 2.2) * rem}>{text}{value === state.weight ? ' ← max' : ''}</text><rect x={0} y={(1.3 + i * 2.2) * rem} width={nonNegative(X(value))} height={.55 * rem} fill={color} stroke={value === state.weight ? focus : 'none'} strokeWidth="2" /></g>)}</g>;
    }}
  </Canvas></>;
}
function D33() {
  const [position, setPosition] = useState(0),
    state = mutualExample(position);
  return <Figure id="D33" sentence={`I at ${number(position)}: D's core is ${number(state.cores[3])}, I's core is ${number(state.cores[8])} and the raw D–I distance is ${number(state.raw)}. The mutual weight ${number(state.weight)} comes from ${state.controlling.join(' and ')}. Swapping the endpoints gives the same maximum. Cores count the row itself, minimum 4.`} after={<><Table caption="Current fourth-neighbour radii and the rows inside them" headers={['Endpoint', 'Fourth-neighbour radius', 'Rows within that radius']} rows={[3, 8].map(row => [state.observations[row].id, number(state.cores[row]), state.provider.neighbours(row, state.cores[row]).map(x => x.id).join(', ')])} /><CellStrip label="A second edge, unchanged: A–B" values={['A core .75', 'B core .5', 'raw .25', 'max .75 both ways']} /><p>A library that counts other neighbours, not the row itself, needs m − 1 for the same radius. The same integer is a different rule.</p></>}>
    <MutualOperands state={state} /><NumericControl label="Position of I (other trail rows stay)" value={position} onChange={setPosition} min={-.5} max={.5} step={.01} resetValue={0} onReset={() => setPosition(0)} />
  </Figure>;
}
function Bridge({
  mutual = false,
  cut = 1
}) {
  const weight = mutual ? 1.25 : 1,
    passes = weight <= cut;
  return <section><h4>{mutual ? 'Mutual-reachability edges' : 'Raw edges'}, cut {cut}</h4><Canvas height={(_, rem) => 4 * rem} label={`${mutual ? 'Mutual' : 'Raw'} D–I–E bridge with edge weights ${weight} at cut ${cut}`}>
    {({
      width,
      rem
    }) => {
      const xs = [1.2 * rem, width / 2, width - 1.2 * rem],
        y = 2.6 * rem;
      return <g>{[0, 1].map(i => <g key={i}><line x1={xs[i]} x2={xs[i + 1]} y1={y} y2={y} stroke={passes ? hues[0] : line} strokeDasharray={passes ? undefined : '5 4'} strokeWidth="3" /><text className="db-point-label" x={(xs[i] + xs[i + 1]) / 2} y={y - .6 * rem} textAnchor="middle">{weight}</text></g>)}{['D', 'I', 'E'].map((id, i) => <Point key={id} x={xs[i]} y={y} id={id} labelX={xs[i]} labelY={y - .7 * rem} anchor="middle" role={i === 1 && cut < 1.25 ? 'border' : 'core'} group={i === 1 ? -1 : i === 0 ? 0 : 1} />)}</g>;
    }}
  </Canvas><p>{passes ? `Both edges have weight ${weight} ≤ ${cut}: D, I and E connect.` : `Both edges need ${weight} > ${cut}: the chain is cut, and I (core radius 1.25) is left out of the core-only groups.`}</p></section>;
}
function D34() {
  return <Figure id="D34" sentence="At cut 1 the raw chain D–I–E connects, while each mutual edge needs 1.25. I is still an observation: it is left out of the core-only partition at 1, although ordinary DBSCAN can attach it as a border. At the closed cut 1.25 both mutual edges qualify." after={<CellStrip label="At cut 1: core-only groups and the excluded rows" values={['core group A–D', 'core group E–H', 'I: not core; not a one-row group', 'J: outside the core structure']} />}>
    <Bridge /><Bridge mutual /><Bridge mutual cut={1.25} />
  </Figure>;
}
const spanOf = edge => Math.abs(fourProvider.observations[edge.left].coordinates[0] - fourProvider.observations[edge.right].coordinates[0]);
const arcDepth = (span, rem) => (span <= 1 ? 1.2 : span <= 4 ? 2.2 : 4.4) * rem;
/**
 * Four points on a line. `below`: tree edges, drawn under the line; `above`: other edges
 * (or each waiting vertex's best candidate edge), drawn over it. Every arc carries its weight.
 */
export function FourGraph({
  below = [],
  above = [],
  cut = Infinity,
  admitted = null,
  highlight = [],
  connectivity = null,
  label = 'Four positions on a line with weighted graph edges'
}) {
  const groups = thresholdComponents(4, connectivity ?? [...below, ...above.filter(edge => !edge.omitted && !edge.candidate)], cut),
    rows = fourProvider.observations,
    tall = above.some(edge => spanOf(edge) > 4);
  const layout = rem => {
    const axisY = (above.length ? tall ? 5.6 : 3.6 : 1) * rem;
    const low = below.length || above.some(edge => edge.candidate);
    return {axisY, idY: axisY + (low ? 3.8 : 1.6) * rem, height: axisY + (low ? 5.1 : 2.9) * rem};
  };
  return <Canvas height={(_, rem) => layout(rem).height} label={label}>
    {({
      width,
      rem
    }) => {
      const {axisY, idY} = layout(rem),
        X = value => 1.4 * rem + value / 5 * (width - 2.8 * rem),
        arc = (edge, under, i) => {
          const a = X(rows[edge.left].coordinates[0]),
            b = X(rows[edge.right].coordinates[0]),
            depth = arcDepth(spanOf(edge), rem),
            apex = under ? axisY + depth : axisY - depth,
            kept = edge.weight <= cut,
            marked = highlight.some(([left, right]) => left === edge.left && right === edge.right),
            dashed = edge.omitted || edge.candidate || !kept;
          return <g key={`${under ? 'b' : 'a'}${i}`}><path d={`M${a},${axisY}Q${(a + b) / 2},${2 * apex - axisY} ${b},${axisY}`} fill="none" stroke={marked ? focus : edge.omitted || edge.candidate ? neutral : kept ? hues[0] : line} strokeWidth={marked ? 3 : 2} strokeDasharray={dashed ? '5 4' : undefined} />{edge.candidate ? <text className="db-point-label" x={X(rows[edge.target].coordinates[0]) + .35 * rem} y={axisY + 1.2 * rem}>{number(edge.weight)}</text> : <text className="db-point-label" x={(a + b) / 2} y={under ? apex + 1 * rem : apex - .35 * rem} textAnchor="middle">{number(edge.weight)}</text>}</g>;
        };
      return <g><line x1={X(0)} x2={X(5)} y1={axisY} y2={axisY} stroke={line} />{above.map((edge, i) => arc(edge, false, i))}{below.map((edge, i) => arc(edge, true, i))}{rows.map((row, i) => {
          const group = groups.findIndex(set => set.includes(i));
          return <g key={row.id}><Point x={X(row.coordinates[0])} y={axisY} id={row.id} role="core" group={group} selected={admitted?.[i]} showLabel={false} /><text className="db-point-label" x={X(row.coordinates[0])} y={idY} textAnchor="middle">{row.id}</text><text className="db-axis-label" x={X(row.coordinates[0])} y={idY + 1 * rem} textAnchor="middle">{row.coordinates[0]}</text></g>;
        })}</g>;
    }}
  </Canvas>;
}
const treeKeys = new Set(fourPrim.edges.map(edge => `${edge.left}-${edge.right}`)),
  extraEdges = fourCompleteEdges.filter(edge => !treeKeys.has(`${edge.left}-${edge.right}`));
function D35() {
  const [cut, setCut] = useState(1),
    full = thresholdComponents(4, fourCompleteEdges, cut),
    tree = thresholdComponents(4, fourPrim.edges, cut),
    names = groups => groups.map(group => `{${group.map(i => `v${i}`).join(', ')}}`).join(' ');
  return <Figure id="D35" sentence={`Closed cut ${number(cut)}: the complete graph gives ${names(full)} and the tree gives ${names(tree)}. The components agree although the edge sets differ. The tree has n − 1 = 3 edges with total 1 + 3 + 1 = 5.`} after={<CellStrip label="Row sets at this cut, the same in both" values={full.map(group => group.map(i => `v${i}`).join(', '))} />}>
    <p className="db-axis-note">Below the line: the three tree edges. Above: the other three edges; the complete graph has all six. Solid blue: weight at most the cut; dashed: above it. Point hue: component of the complete graph at this cut. All four cores are 1.</p>
    <FourGraph below={fourPrim.edges} above={extraEdges} cut={cut} label="Below the line: the three edges of the minimum spanning tree. Above: the other three edges of the complete mutual graph" />
    <NumericControl label="Closed edge cut" value={cut} onChange={setCut} min={.1} max={5} step={.01} resetValue={1} onReset={() => setCut(1)} />
  </Figure>;
}
function D36() {
  return <Figure id="D36" sentence="The edge v0–v2 (weight 4, dashed above the line) is not in the tree. Its tree path v0 → v1 → v2 (amber, below) has weights 1 and 3, so its largest edge is 3 ≤ 4. If a path edge were heavier than 4, swapping it for v0–v2 would give a lighter tree, which a minimum tree cannot allow. Ties keep connectivity but need not give a unique tree.">
    <FourGraph below={fourPrim.edges} above={[{left: 0, right: 2, weight: 4, omitted: true}]} highlight={[[0, 1], [1, 2]]} label="The tree below the line with its path from v0 to v2 highlighted, and the omitted edge of weight 4 dashed above" />
  </Figure>;
}
function D37() {
  const [step, setStep] = useState(3),
    frame = fourPrim.trace[step],
    row = frame.row;
  return <Figure id="D37" sentence={`${frame.operation === 'admit' ? `Admit v${row} with the smallest current key ${number(frame.best[row])}` : `Update v${row}: key ${number(frame.previous.key)} → ${number(frame.best[row])}, parent ${frame.previous.parent < 0 ? 'none' : `v${frame.previous.parent}`} → v${frame.parent[row]}`}. Amber rings mark admitted vertices; arcs below the line are admitted tree edges; dashed arcs above join each waiting vertex to its current best parent, and its key is printed just below and to the right of it. Ties go to the lower input position.`} after={<><Table caption="One best key and parent per waiting vertex" headers={['ID', 'Position', 'Admitted?', 'Best key', 'Parent']} rows={frame.included.map((value, i) => [`v${i}`, i, value ? 'yes' : 'no', number(frame.best[i]), frame.parent[i] < 0 ? 'none' : `v${frame.parent[i]}`])} /><p>Only the vertex just admitted can improve these keys; the earlier crossing pairs are not scanned again.</p></>}>
    <FourGraph below={frame.edges} above={frame.parent.flatMap((parent, row) => parent >= 0 && !frame.included[row] ? [{left: Math.min(parent, row), right: Math.max(parent, row), weight: frame.best[row], candidate: true, target: row}] : [])} connectivity={frame.edges} admitted={frame.included} label="Admitted tree edges below the line; each waiting vertex's best candidate edge, with its key, above" />
    <Steps step={step} setStep={setStep} initial={3} last={fourPrim.trace.length - 1} what="Prim step" />
  </Figure>;
}
function D38() {
  const [step, setStep] = useState(0),
    tree = buildHierarchy(4, fourPrim.edges),
    event = step ? tree.events[step - 1] : null,
    cut = event?.distance ?? .5,
    groups = thresholdComponents(4, fourPrim.edges, cut),
    dsu = new DisjointSet(4);
  dsu.union(0, 1);
  const before = dsu.count,
    repeated = dsu.union(0, 1);
  return <Figure id="D38" sentence={`${event ? `The whole distance-${event.distance} batch adds ${event.batch.length} edge${event.batch.length === 1 ? '' : 's'} at once` : 'Before the first event, at distance 1, all four vertices are separate'}: ${groups.length} component${groups.length === 1 ? '' : 's'}. A repeated union(v0, v1) returns ${String(repeated)} and the count stays ${before}.`} after={<><CellStrip label="Edges in this event" values={event ? event.batch.map(edge => `v${edge.left}–v${edge.right}: ${edge.weight}`) : ['none yet']} /><Table caption="Each ID maps to an integer position and its current DSU representative" headers={['ID', 'Position', 'Representative']} rows={Array.from({
      length: 4
    }, (_, i) => [`v${i}`, i, event?.representatives[i] ?? i])} /><Table caption="Representative → merge-tree node, with cached counts" headers={['Representative', 'Node', 'Child nodes', 'Count']} rows={event ? event.nodeForRoot.map(([root, node]) => [root, node, tree.nodes[node].children.join(', '), tree.nodes[node].count]) : Array.from({
      length: 4
    }, (_, i) => [i, i, 'leaf', 1])} /><p>No branch lives between the two weight-1 unions: they belong to one event.</p></>}>
    <FourGraph below={fourPrim.edges} cut={cut} label="The spanning tree below the line; edges at or below the current event distance are solid" /><Steps step={step} setStep={setStep} last={tree.events.length} what="Event" />
  </Figure>;
}
export const treeDrawings = {
  D33,
  D34,
  D35,
  D36,
  D37,
  D38
};
