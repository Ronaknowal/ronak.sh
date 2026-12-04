import React, { useState } from 'react';
import { EuclideanNeighbourhoods, diskObservations, trailObservations, coincidentObservations, densityPartition, coreComponentRows } from '../../../data/dbscan-reading-flow/dbscan-neighbourhood-models.mjs';
import { trailProvider, roleRows, rankedSupport, rosterText, suppliedRings } from '../../../data/dbscan-reading-flow/dbscan-geometry-models.mjs';
import { Figure, Canvas, Plane, Trail, Point, Arrow, Table, CellStrip, RoleKey, NumericControl, Steps, Choice, number, hues, focus, line, neutral, textWidth, nonNegative } from './DbscanDrawingPrimitives.jsx';
const disk = new EuclideanNeighbourhoods(diskObservations),
  coincident = new EuclideanNeighbourhoods(coincidentObservations);
const defaultRoles = roleRows(trailProvider, 1, 4);
const diskLabels = {P: {dx: -9, dy: -9}, Q: {dx: 9, dy: -9}, R: {dx: 9, dy: -9}, S: {dx: -9, dy: 22}, T: {dx: 9, dy: -9}};
function D01() {
  return <Figure id="D01" sentence="P is the selected row. Its closed radius-1 disk contains P itself, Q, R on the boundary, and S. T lies outside, so the roster is P, Q, R, S." after={<Table caption="Closed distance test from P; each row appears once" headers={['ID', 'x', 'y', 'Distance from P', 'At most 1?']} rows={diskObservations.map((row, i) => [row.id, number(row.coordinates[0]), number(row.coordinates[1]), number(disk.distance(0, i), 6), disk.distance(0, i) <= 1 ? 'yes' : 'no'])} />}>
    <CellStrip label="Five rows, each a pair of feature cells (x, y)" values={diskObservations.map(row => `${row.id} (${row.coordinates.map(v => number(v)).join(', ')})`)} />
    <Plane rows={diskObservations.map(row => ({
      ...row,
      role: 'context',
      selected: row.id === 'P',
      ...diskLabels[row.id]
    }))} domain={[-1.6, 1.8, -1.3, 1.5]} disk={{
      x: 0,
      y: 0,
      radius: 1
    }} label="Closed unit disk around P includes P, Q, R and S; R is on its boundary; T is outside" />
  </Figure>;
}
function D63() {
  const [selected, setSelected] = useState(3),
    roster = trailProvider.neighbours(selected, 1),
    x = trailObservations[selected].coordinates[0];
  return <Figure id="D63" sentence={`${trailObservations[selected].id} at ${number(x)}: the closed interval [${number(x - 1)}, ${number(x + 1)}] contains ${rosterText(roster)}. Count ${roster.length}; the row's distance to itself is 0.`} after={<CellStrip label="Current closed roster, each ID with its distance" values={roster.map(r => `${r.id} · ${number(r.distance)}`)} />}>
    <Trail rows={trailObservations} selected={selected} />
    <Choice label="Selected trail row (radius stays 1)" value={selected} onChange={v => setSelected(Number(v))} options={trailObservations.map((r, i) => [i, `${r.id} at ${number(r.coordinates[0])}`])} onReset={() => setSelected(3)} />
  </Figure>;
}
const ringRows = suppliedRings();
function RingPicture({
  nearest = false
}) {
  const rows = ringRows.map((row, i) => {
      const radius = row.ring ? 3 : 1,
        labelRadius = row.ring ? 3.75 : 1.85,
        c = row.coordinates[0] / radius,
        s = row.coordinates[1] / radius,
        index = Number(row.id.slice(1));
      return {
        ...row,
        label: nearest ? row.representative : row.ring,
        role: 'context',
        labelCoordinates: [c * labelRadius, s * labelRadius - .15],
        anchor: c > 0.2 ? 'start' : c < -.2 ? 'end' : 'middle',
        optional: true,
        priority: index % 3 === 0 ? 1 : 0
      };
    }),
    centers = [{
      id: 'Cleft',
      role: 'centre',
      coordinates: [-1, 0],
      label: 0,
      hideLabel: true
    }, {
      id: 'Cright',
      role: 'centre',
      coordinates: [1, 0],
      label: 1,
      hideLabel: true
    }],
    all = nearest ? [...rows, ...centers] : rows,
    links = nearest ? rows.map((r, i) => ({
      a: i,
      b: 24 + r.representative,
      color: hues[r.representative]
    })) : rows.map((r, i) => ({
      a: i,
      b: i % 12 === 11 ? i - 11 : i + 1,
      color: hues[r.ring]
    }));
  return <><Plane rows={all} domain={[-4.8, 4.8, -4.8, 4.8]} links={links} height={width => Math.min(width, 430)} label={nearest ? 'The same 24 points, each linked to the nearer of two fixed centres' : '24 points with links between neighbours along each ring'} /><p>{nearest ? 'Boxed crosses: two fixed centres, Cleft = (−1, 0) on the left and Cright = (1, 0) on the right. Each point links to the nearer centre; ties go to Cleft.' : 'Blue: inner ring I0–I11, radius 1. Rose: outer ring O0–O11, radius 3. Each link joins neighbouring points around a ring.'}</p></>;
}
function D02() {
  return <Figure id="D02" sentence="The same 24 points support two different questions: follow neighbouring points around each ring, or assign every point to its nearer centre. Where IDs would crowd, only some are printed; the table below lists all 24." after={<Table caption="All 24 ring points: ring, nearer centre and distance to it" headers={['ID', 'x', 'y', 'Ring', 'Nearer centre', 'Distance']} rows={ringRows.map(r => [r.id, number(r.coordinates[0]), number(r.coordinates[1]), r.ring ? 'outer' : 'inner', r.representative ? 'Cright' : 'Cleft', number(Math.hypot(r.coordinates[0] - (r.representative ? 1 : -1), r.coordinates[1]))])} />}><div className="db-pair"><section><h4>Follow neighbours around each ring</h4><RingPicture /></section><section><h4>Assign each point to a centre</h4><RingPicture nearest /></section></div></Figure>;
}
function D03() {
  return <Figure id="D03" sentence="At radius 1 and minimum 4, A–H are core. I sees only D, I and E (count 3): it can attach but cannot expand. J sees only itself and has no core support. Each label shows the ID and its count." after={<Table caption="All ten closed neighbourhoods at radius 1" headers={['ID', 'Roster', 'Count', 'Role']} rows={defaultRoles.map((r, i) => [r.id, rosterText(trailProvider.neighbours(i, 1)), r.count, r.role])} />}><Trail rows={defaultRoles.map(r => ({
      ...r,
      label: -1
    }))} counts edges={[[3, 8], [4, 8]]} /><RoleKey /></Figure>;
}
function CountBars({
  rows,
  minimum
}) {
  return <Canvas height={(_, rem) => 11 * rem} label={`Ten neighbourhood counts with the minimum line at ${minimum}`}>{({
      width,
      height,
      rem
    }) => {
      const left = 3.6 * rem,
        spacing = (width - left - .3 * rem) / 10,
        baseline = height - 2.6 * rem,
        top = 1 * rem,
        y = n => baseline - n * (baseline - top) / 11;
      return <g><line x1={left} x2={width} y1={baseline} y2={baseline} stroke={line} />{rows.map((r, i) => {
          const x = left + (i + .5) * spacing;
          return <g key={r.id}><rect x={x - spacing * .3} y={y(r.count)} width={nonNegative(spacing * .6)} height={nonNegative(baseline - y(r.count))} fill={r.core ? hues[(r.label < 0 ? 0 : r.label) % 4] : neutral} fillOpacity={r.core ? .85 : .3} /><text className="db-axis-label" x={x} y={baseline + 1.1 * rem} textAnchor="middle">{r.id}</text><text className="db-axis-label" x={x} y={baseline + 2.2 * rem} textAnchor="middle">{r.count}</text></g>;
        })}<line x1={left - .2 * rem} x2={width} y1={y(minimum)} y2={y(minimum)} stroke={focus} strokeDasharray="5 3" strokeWidth="2" /><text className="db-point-label" x={0} y={y(minimum) + .3 * rem}>m = {minimum}</text><text className="db-axis-label" x={0} y={baseline + 1.1 * rem}>ID</text><text className="db-axis-label" x={0} y={baseline + 2.2 * rem}>count</text></g>;
    }}</Canvas>;
}
function D04() {
  const [minimum, setMinimum] = useState(4),
    rows = roleRows(trailProvider, 1, minimum),
    partition = densityPartition(trailProvider, 1, minimum),
    components = coreComponentRows(trailProvider, partition).map(ids => ids.map(i => trailObservations[i].id).join(''));
  return <Figure id="D04" sentence={`Counts stay 4, 4, 4, 5, 5, 4, 4, 4, 3, 1. At m = ${minimum}, the core rows are ${rows.filter(r => r.core).map(r => r.id).join(', ') || 'none'}; core components: ${components.join(' and ') || 'none'}. Border rows: ${rows.filter(r => r.role === 'border').map(r => r.id).join(', ') || 'none'}.`} after={<><RoleKey /><Table caption="Roles change with m; the counts do not" headers={['ID', 'Count', 'Role', 'Assigned label']} rows={rows.map(r => [r.id, r.count, r.role, r.label])} /></>}><Trail rows={rows} /><CountBars rows={rows} minimum={minimum} /><NumericControl label="Self-inclusive minimum m (radius stays 1)" value={minimum} onChange={setMinimum} min={1} max={11} onReset={() => setMinimum(4)} resetValue={4} /></Figure>;
}
function Trace({
  id,
  provider,
  eps,
  minimum,
  initial = 0,
  note
}) {
  const result = densityPartition(provider, eps, minimum, {
      trace: true
    }),
    [step, setStep] = useState(initial),
    state = result.states[step],
    rows = provider.observations.map((r, i) => ({
      ...r,
      label: state.labels[i],
      role: state.core[i] === true ? 'core' : state.labels[i] === -1 ? 'noise' : state.labels[i] >= 0 ? 'border' : 'context'
    })),
    current = state.current,
    ids = provider.observations.map(r => r.id),
    operation = state.operation === 'dequeue' && state.visited[current] ? 'dequeue an already visited row; no second query' : state.operation;
  return <Figure id={id} sentence={`${operation}${current === null ? '' : ` ${ids[current]}`}. Pending: ${state.pending.map(i => ids[i]).join(', ') || 'empty'}. Labels: −2 unvisited, −1 noise, 0 and 1 groups.`} after={<>{note && <p>{note}</p>}<CellStrip label="The queue: pending rows in order" values={state.pending.length ? state.pending.map((i, k) => `${k}: ${ids[i]}`) : ['empty']} /><CellStrip label="Roster of the row just queried" values={state.roster.length ? state.roster.map(r => `${r.id} · ${number(r.distance)}`) : ['none at this step']} /><Table caption="Per-row arrays and query counts at this state" headers={['ID', 'Visited', 'Enqueued', 'Label', 'Core?', 'Queries']} rows={ids.map((rowId, i) => [rowId, state.visited[i] ? 'yes' : 'no', state.enqueued[i] ? 'yes' : 'no', state.labels[i], state.core[i] === null ? 'not queried' : state.core[i] ? 'yes' : 'no', state.queryCounts[i]])} /><RoleKey /></>}><Trail rows={rows} eps={eps} selected={current} /><Steps step={step} setStep={setStep} last={result.states.length - 1} initial={initial} what="Trace state" /></Figure>;
}
function D05() {
  return <Trace id="D05" provider={trailProvider} eps={1} minimum={4} />;
}
function D06() {
  return <Figure id="D06" sentence="D and E are core, so each may attach I (distance 1). I has count 3, below minimum 4, so I cannot continue the expansion toward E. D and E are 2 apart; I does not connect their core components."><Canvas height={(_, rem) => 12.5 * rem} label="D, I and E on the line: two permitted attachments into I, a stopped step out of I, and the D–E distance 2">{({
        width,
        rem
      }) => {
        const X = x => 2 * rem + (x + 1) * (width - 4 * rem) / 2,
          y = 2.2 * rem;
        return <g><line x1={X(-1)} x2={X(1)} y1={y} y2={y} stroke={line} /><Point x={X(-1)} y={y} id="D" role="core" group={0} labelX={X(-1)} labelY={y - .9 * rem} anchor="middle" /><Point x={X(0)} y={y} id="I" role="border" labelX={X(0)} labelY={y - .9 * rem} anchor="middle" /><Point x={X(1)} y={y} id="E" role="core" group={1} labelX={X(1)} labelY={y - .9 * rem} anchor="middle" /><Arrow x1={X(-1) + 10} y1={y + 2.6 * rem} x2={X(0) - 10} y2={y + 2.6 * rem} color={hues[0]} label="D → I" /><Arrow x1={X(1) - 10} y1={y + 2.6 * rem} x2={X(0) + 10} y2={y + 2.6 * rem} color={hues[1]} label="E → I" /><line x1={X(0) + 10} x2={X(.5)} y1={y + 5.2 * rem} y2={y + 5.2 * rem} stroke={neutral} strokeDasharray="4 3" /><path d={`M${X(.5)},${y + 4.6 * rem}v${1.2 * rem}`} stroke={focus} strokeWidth="3" /><text className="db-point-label" x={X(.5) + .4 * rem} y={y + 5.45 * rem}>I stops</text><path d={`M${X(-1)},${y + 7.4 * rem}v${.6 * rem}H${X(1)}v${-.6 * rem}`} fill="none" stroke={focus} /><text className="db-point-label" x={X(0)} y={y + 9.4 * rem} textAnchor="middle">D–E = 2</text></g>;
      }}</Canvas></Figure>;
}
function D07() {
  const [reverse, setReverse] = useState(false),
    order = reverse ? [4, 5, 6, 7, 8, 0, 1, 2, 3, 9] : undefined,
    rows = roleRows(trailProvider, 1, 4, order);
  const canonical = rows.map((r, i) => ({
    ...r,
    label: r.label < 0 ? -1 : r.core ? i < 4 ? 0 : 1 : reverse ? 1 : 0
  }));
  return <Figure id="D07" sentence={`The ${reverse ? 'right' : 'left'} component is visited first, so I attaches to ${reverse ? 'E–H' : 'A–D'}. The core components stay A, B, C, D and E, F, G, H. I does not expand; J stays noise.`} after={<><RoleKey /><CellStrip label="Core components, unchanged by the seed order" values={['A, B, C, D', 'E, F, G, H']} /></>}><Trail rows={canonical} selected={8} interval={false} edges={[[3, 8, hues[0]], [4, 8, hues[1]]]} /><Choice label="Which component is seeded first" value={reverse ? 'right' : 'left'} onChange={v => setReverse(v === 'right')} options={[["left", "A–D first"], ["right", "E–H first"]]} onReset={() => setReverse(false)} /></Figure>;
}
function D08() {
  const partition = densityPartition(coincident, .5, 3, {
      trace: true
    }),
    state = partition.states.find(s => s.operation === 'core-seed');
  return <Figure id="D08" sentence="Both routes compute the same closed rosters. The pair cache keeps all 25 distances; the on-demand route keeps the coordinates, O(n) flags and labels, and one roster at a time. This compares storage, not measured speed." after={<div className="db-pair"><section><h4>Keep every pair and roster</h4><Table caption="Symmetric five-by-five pair cache" headers={['Row', ...partition.ids]} rows={partition.ids.map((id, i) => [id, ...partition.ids.map((_, j) => number(coincident.distance(i, j)))])} /><CellStrip label="Every cached roster at ε = .5" values={partition.ids.map((id, i) => `${id}: ${rosterText(coincident.neighbours(i, .5))}`)} /><p>25 cached entries: O(n²) storage.</p></section><section><h4>Keep the rows and one response</h4><Table caption="Coordinate rows (the input)" headers={['ID', 'x', 'y']} rows={coincident.observations.map(r => [r.id, ...r.coordinates])} /><CellStrip label="Temporary distances from B" values={partition.ids.map((id, i) => `${id}: ${number(coincident.distance(1, i))}`)} /><CellStrip label="Temporary roster of B" values={state.roster.map(r => r.id)} /><CellStrip label="The pending queue" values={state.pending.map(i => partition.ids[i])} /><CellStrip label="Kept per row: visited / enqueued / label" values={partition.ids.map((id, i) => `${id}: ${state.visited[i] ? 'visited' : 'unvisited'} / ${state.enqueued[i] ? 'queued' : 'not queued'} / ${state.labels[i]}`)} /><p>Rows plus O(n) flags; labels and core flags are the output.</p></section></div>}><Canvas height={(_, rem) => 14 * rem} label="All 25 pair distances stored as cells; row B highlighted as the one response the on-demand route keeps">{({
        width,
        rem
      }) => {
        const cell = width / 6,
          h = 1.9 * rem;
        return <g><text className="db-point-label" x={0} y={.9 * rem}>Pair cache</text>{partition.ids.map((id, j) => <text key={j} className="db-point-label" x={(j + 1.5) * cell} y={2.4 * rem} textAnchor="middle">{id}</text>)}{partition.ids.map((id, i) => <g key={i}><text className="db-point-label" x={cell * .5} y={(3.9 + i * 2.1) * rem} textAnchor="middle">{id}</text>{partition.ids.map((_, j) => <g key={j}><rect x={(j + 1) * cell + 2} y={(2.8 + i * 2.1) * rem} width={nonNegative(cell - 4)} height={h} fill={i === 1 ? focus : 'none'} fillOpacity={i === 1 ? .15 : 1} stroke={i === 1 ? focus : line} /><text className="db-axis-label" x={(j + 1.5) * cell} y={(3.95 + i * 2.1) * rem} textAnchor="middle">{number(coincident.distance(i, j))}</text></g>)}</g>)}</g>;
      }}</Canvas><p>On demand, only the highlighted row B exists at a time: query it, process its roster, then release the buffer and reuse it for the next query.</p></Figure>;
}
function D09() {
  return <Trace id="D09" provider={coincident} eps={.5} minimum={3} note="C and D are separate observations at x = 1; the distance between them is 0." />;
}
function SupportRadii({
  eps
}) {
  const values = rankedSupport(trailProvider, 4).sort((a, b) => a.value - b.value || a.position - b.position);
  return <Canvas height={(_, rem) => 10 * rem} label={`Sorted fourth-neighbour radii of the ten rows with a radius cut at ${number(eps)}`}>{({
      width,
      height,
      rem
    }) => {
      const left = 2.4 * rem,
        X = i => left + .6 * rem + i * (width - left - 1.2 * rem) / 9,
        bottom = height - 1.8 * rem,
        Y = v => bottom - v * (bottom - .8 * rem) / 2.75;
      return <g><line x1={left} x2={left} y1={Y(2.75)} y2={bottom} stroke={line} />{[0, 1, 2].map(v => <g key={v}><line x1={left - 4} x2={left} y1={Y(v)} y2={Y(v)} stroke={line} /><text className="db-axis-label" x={left - .4 * rem} y={Y(v) + .3 * rem} textAnchor="end">{v}</text></g>)}<line x1={left} x2={width} y1={Y(Math.min(eps, 2.75))} y2={Y(Math.min(eps, 2.75))} stroke={focus} strokeDasharray="5 4" strokeWidth="2" /><polyline points={values.map((r, i) => `${X(i)},${Y(r.value)}`).join(' ')} fill="none" stroke={neutral} />{values.map((r, i) => <g key={r.id}><circle cx={X(i)} cy={Y(r.value)} r="4.5" fill={r.value <= eps ? hues[0] : '#111'} stroke={r.value <= eps ? hues[0] : neutral} strokeWidth="2" /><text className="db-axis-label" x={X(i)} y={height - .4 * rem} textAnchor="middle">{r.id}</text></g>)}</g>;
    }}</Canvas>;
}
function D11() {
  const [eps, setEps] = useState(1),
    all = rankedSupport(trailProvider, 4),
    cores = all.filter(r => r.value <= eps);
  return <Figure id="D11" sentence={`At ε = ${number(eps)}, the rows whose fourth distance is at most ε are ${cores.map(r => r.id).join(', ') || 'none'}: ${cores.length} of 10. Filled dots are those rows; the amber line is the cut.`} after={<Table caption="Every fourth-neighbour radius; equality counts" headers={['ID', 'Fourth distance', 'Core at this ε?']} rows={[...all].sort((a, b) => a.value - b.value || a.position - b.position).map(r => [r.id, number(r.value), r.value <= eps ? 'yes' : 'no'])} />}><p className="db-axis-note">Vertical axis: fourth-neighbour distance in length units. Rows are sorted by that distance.</p><SupportRadii eps={eps} /><NumericControl label="Radius cut ε (rank stays 4)" value={eps} onChange={setEps} min={.125} max={2.5} step={.001} onReset={() => setEps(1)} resetValue={1} /></Figure>;
}
function D12() {
  const [eps, setEps] = useState(1),
    rows = roleRows(trailProvider, eps, 4),
    roster = trailProvider.neighbours(8, eps),
    assigned = rows.filter(r => r.label >= 0).length;
  return <Figure id="D12" sentence={`At ε = ${number(eps)}, ${assigned} of 10 rows are assigned to ${new Set(rows.filter(r => r.label >= 0).map(r => r.label)).size} groups. I's roster is ${rosterText(roster)} (count ${roster.length}); its fourth distance is 1.25, so I is ${rows[8].role} here. Equality counts.`} after={<><CellStrip label="I's roster with distances" values={roster.map(r => `${r.id}: ${number(r.distance)}`)} /><RoleKey /><Table caption="Current roles and labels" headers={['ID', 'Count', 'Role', 'Group or noise']} rows={rows.map(r => [r.id, r.count, r.role, r.label])} /></>}><Trail rows={rows} eps={eps} selected={8} /><NumericControl label="Radius ε (minimum stays 4)" value={eps} onChange={setEps} min={.125} max={2.5} step={.001} onReset={() => setEps(1)} resetValue={1} /></Figure>;
}
export const foundationDrawings = {
  D01,
  D02,
  D03,
  D04,
  D05,
  D06,
  D07,
  D08,
  D09,
  D11,
  D12,
  D63
};
