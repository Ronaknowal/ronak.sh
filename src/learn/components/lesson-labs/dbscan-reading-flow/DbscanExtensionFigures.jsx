import React, { useState } from 'react';
import { duplicateWeights, inhibition, sparseExample, trailHalos, frozenReference, referenceQuery, insertionWitness, outputCost, portableState } from '../../../data/dbscan-reading-flow/dbscan-extension-models.mjs';
import { EuclideanNeighbourhoods, trailObservations, diskObservations } from '../../../data/dbscan-reading-flow/dbscan-neighbourhood-models.mjs';
import { Figure, Canvas, Plane, Point, Arrow, Table, CellStrip, NumericControl, Steps, Trail, LineDots, RoleKey, number, hues, focus, line, neutral, nonNegative } from './DbscanDrawingPrimitives.jsx';
import {OrderingPlot} from './DbscanOpticsFigures.jsx';
import {trailGraph} from '../../../data/dbscan-reading-flow/dbscan-optics-models.mjs';
import {CondensedTree} from './DbscanCondensationFigures.jsx';
import {chainTree,splitWeights,condense} from '../../../data/dbscan-reading-flow/dbscan-hierarchy-models.mjs';
import {ValidityCloud} from './DbscanValidityFigures.jsx';
const setText = ids => ids.join(', ') || 'none';
function Slots({
  ids,
  label,
  color = focus
}) {
  return <><p>{label}</p><Canvas height={(_, rem) => 2.6 * rem} label={`${label}: ${ids.join(', ')}`}>{({
        width,
        rem
      }) => {
        const unit = Math.min(width / Math.max(ids.length, 1), 3.4 * rem);
        return <g>{ids.map((id, i) => <g key={i}><rect x={i * unit + 2} y={.2 * rem} width={nonNegative(unit - 4)} height={2 * rem} fill="none" stroke={color} /><text className="db-point-label" x={(i + .5) * unit} y={1.45 * rem} textAnchor="middle">{id}</text></g>)}</g>;
      }}</Canvas></>;
}
function D54() {
  const p = new EuclideanNeighbourhoods(trailObservations),
    response = p.neighbours(3, 1),
    total = trailObservations.reduce((sum, _, i) => sum + p.neighbours(i, 1).length, 0);
  return <Figure id="D54" sentence={`D's response holds ${response.length} IDs, and its buffer is reused once they are queued. Storing every trail response instead keeps ${total} entries (the filled cells). If every row is within ε of every other, each of n rows returns n IDs: n² entries, whatever index finds them. This counts stored output; it is not a timing.`} after={<Table caption="What each part must keep" headers={['Part', 'Storage']} rows={[["Input rows", 'n × d feature values'], ['Clustering state', 'O(n) labels, visited flags and queue'], ['Current response', 'rᵢ IDs, then reused'], ['Cache of every response', 'Σ rᵢ entries; n² in the dense case'], ['Search index', 'its own build and storage; pruning depends on the geometry']]} />}>
  <Slots ids={response.map(row => row.id)} label="One current response: the query from D" />
  <Canvas height={(width, rem) => Math.min((width - 1.6 * rem) / 10, 1.9 * rem) * 10 + 2 * rem} label={`Stored responses for all ten trail rows at closed radius 1: ${total} filled cells, one per returned ID`}>{({
        width,
        rem
      }) => {
        const cell = Math.min((width - 1.6 * rem) / 10, 1.9 * rem),
          x0 = .8 * rem,
          y0 = 1.6 * rem;
        return <g>{trailObservations.map((row, j) => <text key={j} className="db-axis-label" x={x0 + (j + .5) * cell} y={1.1 * rem} textAnchor="middle">{row.id}</text>)}{trailObservations.map((row, i) => <g key={i}>{trailObservations.map((_, j) => {
              const present = p.neighbours(i, 1).some(r => r.position === j);
              return <rect key={j} x={x0 + j * cell + 1} y={y0 + i * cell + 1} width={nonNegative(cell - 2)} height={nonNegative(cell - 2)} fill={present ? hues[0] : 'none'} fillOpacity={present ? .7 : 1} stroke={line} />;
            })}</g>)}</g>;
      }}</Canvas>
  <p className="db-axis-note">Rows: the query ID, in the same order A to J as the columns. Columns: the returned ID. A filled cell is one stored entry.</p>
</Figure>;
}
function D55() {
  const [weight, setWeight] = useState(3),
    state = duplicateWeights(weight),
    p = state.partition;
  return <Figure id="D55" sentence={`Representative weights ${weight}, 1, 1 give neighbourhood sums ${p.sums.join(', ')} at ε = .6, minimum 3: core ${p.core.map(v => v ? 'yes' : 'no').join(', ')}; labels ${p.labels.join(', ')}. Weight 3 reproduces the five original rows a, b, c (at 0), d (at .5) and e (at 4). Other weights describe a different number of copies; weight 0 means no copies at all.`} after={<><Table caption="Expansion map: each original ID gets its representative's label" headers={['Representative', 'Position', 'Weight', 'Original IDs', 'Label']} rows={[['zero', 0, weight, 'a, b, c', p.labels[0]], ['half', .5, 1, 'd', p.labels[1]], ['four', 4, 1, 'e', p.labels[2]]]} /><Table caption="Weighted core test at ε = .6, minimum 3" headers={['Representative', 'Neighbours', 'Weight sum', 'At least 3?']} rows={state.compact.observations.map((row, i) => [row.id, setText(state.compact.neighbours(i, .6).map(r => r.id)), p.sums[i], p.core[i] ? 'yes' : 'no'])} /><h4>Negative weights inhibit</h4><p>p at 0, q at .5 and r at 1 carry weights 1, −1 and 1, with ε = .6 and minimum 2. A negative weight lowers its neighbours' sums; it is not a negative number of rows.</p><Trail rows={inhibition.observations.map((row, i) => ({
      ...row,
      label: -1,
      role: 'noise',
      count: inhibition.partition.sums[i]
    }))} eps={.6} counts note="Labels show ID·signed sum." /><Table caption="Signed sums against ordinary counts" headers={['ID', 'Roster', 'Count', 'Signed sum', 'Core?']} rows={[['p', 'p, q', 2, 0, 'no'], ['q', 'p, q, r', 3, 1, 'no'], ['r', 'q, r', 2, 0, 'no']]} /></>}>
  <Trail rows={state.compact.observations.map((row, i) => ({
      ...row,
      label: p.labels[i],
      role: p.core[i] ? 'core' : p.labels[i] < 0 ? 'noise' : 'border',
      count: p.sums[i]
    }))} eps={.6} selected={0} counts note="Labels show representative·weighted sum." />
  <NumericControl label="Weight of the representative at 0" value={weight} onChange={setWeight} min={0} max={6} resetValue={3} onReset={() => setWeight(3)} />
</Figure>;
}
function SparsePicture({
  deleted = false
}) {
  const {
    graph,
    partition
  } = deleted ? {
    graph: sparseExample.deleted,
    partition: sparseExample.deletedPartition
  } : sparseExample;
  return <><Canvas height={(_, rem) => 6.6 * rem} label={deleted ? 'After removing the off-diagonal zeros, A, B and C each keep only a self loop' : 'Self loops of length 0 on A, B and C, and a stored zero-length edge between A and B; no edge to C'}>{({
        width,
        rem
      }) => {
        const X = i => (i + .5) * width / 3,
          y = 4.4 * rem;
        return <g>{!deleted && <><line x1={X(0)} x2={X(1)} y1={y} y2={y} stroke={hues[0]} strokeWidth="3" /><text className="db-point-label" x={(X(0) + X(1)) / 2} y={y - .5 * rem} textAnchor="middle">0</text></>}{[0, 1, 2].map(i => <g key={i}><path d={`M${X(i) - 8},${y - 6}c-30,-60,46,-60,16,0`} fill="none" stroke={line} /><text className="db-axis-label" x={X(i)} y={y - 2.4 * rem} textAnchor="middle">self 0</text><Point x={X(i)} y={y} id={'ABC'[i]} role={partition.core[i] ? 'core' : 'noise'} group={partition.labels[i]} labelX={X(i)} labelY={y + 1.6 * rem} anchor="middle" /></g>)}</g>;
      }}</Canvas><p>{deleted ? 'Removing the stored zeros deletes A–B: every label becomes −1.' : 'A–C and B–C are absent: no edge was supplied. Labels: '}{deleted ? '' : partition.labels.join(', ')}</p><CellStrip label="CSR column:value slots" values={graph.indices.map(col => `${col}: 0`)} /><CellStrip label="CSR row pointers" values={graph.indptr} /></>;
}
function D56() {
  return <Figure id="D56" sentence="The stored slots are (A,A), (A,B), (B,A), (B,B) and (C,C), all of length 0. At ε = .1, minimum 2, the rosters are A, B / A, B / C and the labels 0, 0, −1. The absent A–C slot supplies no neighbour. Deleting the stored zeros (second drawing) loses A–B and every label becomes −1. The self zeros stay stored in both." after={<><Table caption="The canonical CSR keeps every zero-length edge" headers={['Row', 'Stored slots', 'Roster']} rows={[['A', '(A, 0), (B, 0)', 'A, B'], ['B', '(A, 0), (B, 0)', 'A, B'], ['C', '(C, 0)', 'C']]} /><p>The provider copies a square canonical CSR matrix and requires sorted unique columns, finite non-negative lengths, exact symmetry and explicit zero diagonals; repeated columns are refused. The ordinary call passes this graph with metric='precomputed'.</p></>}>
  <h4>Stored zero edge A–B</h4><SparsePicture />
  <h4>After deleting the off-diagonal zeros</h4><SparsePicture deleted />
</Figure>;
}
function D57() {
  const [step, setStep] = useState(0),
    s = trailHalos,
    stage = ['the halos', 'global counts', 'core union', 'border candidates'][step],
    items = s.observations.map((row, i) => ({
      x: row.coordinates[0],
      text: step >= 1 ? `${row.id}·${s.counts[i]}` : row.id,
      role: step >= 1 && s.core[i] ? 'core' : 'context',
      group: step >= 2 && s.core[i] ? (i < 4 ? 0 : 1) : -1,
      title: `${row.id}, owned by ${i < 2 ? 'left' : 'right'}`
    })),
    edges = [...(step >= 2 ? s.components.flatMap((rows, g) => rows.slice(1).map((row, k) => ({a: rows[k], b: row, color: hues[g]}))) : []), ...(step === 3 ? [{a: 3, b: 8, color: hues[0], dashed: true}, {a: 4, b: 8, color: hues[1], dashed: true}] : [])];
  return <Figure id="D57" sentence={`Stage ${step + 1}, ${stage}. Left owns A and B, and its halo adds C and D, every row within ε of what it owns. ${step >= 1 ? 'Each row is counted once, by stable ID, on its global roster. ' : ''}${step >= 2 ? 'Core edges are joined across the boundary: groups A–D and E–H. ' : ''}${step === 3 ? 'I could attach to either group (dashed); J to none.' : ''}`} after={<><Table caption="Owned rows and halos" headers={['Owner', 'Owned IDs', 'Halo IDs']} rows={s.halos.map(row => [row.owner, setText(row.owned.map(i => s.observations[i].id)), setText(row.rows.map(i => s.observations[i].id))])} />{step >= 1 && <Table caption="Global counts come before naming groups" headers={['ID', 'Roster', 'Count', 'Core?']} rows={s.observations.map((row, i) => [row.id, setText(s.rosters[i].map(r => r.id)), s.counts[i], s.core[i] ? 'yes' : 'no'])} />}{step === 3 && <Table caption="Non-core rows attach only after the union" headers={['ID', 'Candidate groups']} rows={s.borderCandidates.map(row => [row.id, row.components.map(g => setText(s.components[g].map(i => s.observations[i].id))).join(' or ') || 'none'])} />}</>}>
  <LineDots items={items} edges={edges} cuts={[{x: -1.375, text: 'left | right', color: neutral}]} label={`Trail split between two owners at −1.375; stage: ${stage}`} />
  <p className="db-axis-note">The dashed grey line splits ownership: left owns A and B, right owns C to J.{step >= 1 ? ' Labels show ID·global count.' : ''}</p>
  <Steps step={step} setStep={setStep} last={3} what="Stage" />
</Figure>;
}
function D58() {
  const [x, setX] = useState(-1.5),
    query = referenceQuery(x),
    p = frozenReference.partition,
    rows = [...frozenReference.provider.observations.map((row, i) => ({
      ...row,
      label: p.labels[i],
      role: 'core'
    })), {
      id: 'q',
      coordinates: [x],
      role: 'query',
      label: -1
    }];
  return <Figure id="D58" sentence={`Query at ${number(x, 2)}: ${query.status}. Reference cores within the closed radius 1: ${setText(query.eligibleIds)}; candidate groups: ${setText(query.components.map(g => g === 0 ? 'left A, B, C' : 'right D, E, F'))}. The reference rows keep their counts of 3, their core status and their labels; the query gets no core status. This lookup is not a refit.`} after={<Table caption="The frozen reference; only eligibility changes" headers={['ID', 'Position', 'Count', 'Group', 'Within 1 of the query?']} rows={rows.slice(0, 6).map((row, i) => [row.id, number(row.coordinates[0]), 3, p.labels[i] === 0 ? 'left' : 'right', query.eligible.includes(i) ? 'yes' : 'no'])} />}>
  <Trail rows={rows} eps={1} selected={6} note="The diamond q is the query; circles are the frozen reference." />
  <NumericControl label="Query position" value={x} onChange={setX} min={-5} max={5} step={.01} resetValue={-1.5} onReset={() => setX(-1.5)} />
</Figure>;
}
function Witness({
  after = false
}) {
  const state = insertionWitness[after ? 'after' : 'before'],
    p = state.partition;
  return <section><h4>{after ? "After inserting I′ at 0" : 'Before insertion'}</h4><Trail rows={state.observations.map((row, i) => ({
      ...row,
      label: p.labels[i],
      role: p.core[i] ? 'core' : p.labels[i] < 0 ? 'noise' : 'border'
    }))} eps={1} selected={8} edges={after ? [[3, 8, hues[0]], [8, 4, hues[0]]] : []} /><Slots ids={state.roster.map(row => row.id)} label={after ? "I's roster after insertion" : "I's roster before insertion"} />{after && <Slots ids={state.newRoster.map(row => row.id)} label="I′'s roster" />}</section>;
}
function D59() {
  return <Figure id="D59" sentence="Before insertion, I's roster is D, I, E: count 3, so I is a border row at minimum 4. After adding a distinct ID I′ at the same point, I and I′ each have D, I, I′, E: count 4, so both are core. Their links join D to E, and the two groups merge on a refit. A frozen lookup's 'ambiguous' answer does not predict this." after={<Table caption="Distinct IDs change density even at one coordinate" headers={['State', 'IDs at 0', 'Core at 0?', 'Core groups']} rows={[['Before', 'I', 'no', 'A–D and E–H'], ['After', 'I, I′', 'yes, yes', 'A–I with I′ (J stays noise)']]} />}>
  <Witness /><Witness after />
</Figure>;
}
const decisions = [['3-how-does-the-group-grow-and-where-does-it-stop', 'One justified scale and count?', 'DBSCAN'], ['9-remember-how-regions-connect-before-choosing-a-cut', 'Connectivity across scales, or relative valleys?', 'OPTICS'], ['14-keep-a-shrinking-group-s-identity-and-name-a-genuine-split', 'Non-overlapping persistent branches?', 'HDBSCAN'], ['17-evaluate-density-separation-on-a-fixed-labeled-point-cloud', 'How valid is a fixed labelled partition?', 'DBCV']];
function DecisionObject({kind}) {
  if(kind===0)return <Plane rows={diskObservations.map(row=>({...row,role:'context',selected:row.id==='P'}))} disk={{x:0,y:0,radius:1}} domain={[-1.8,1.8,-1.8,1.8]} height={width=>Math.min(width*.7,260)} label="The P, Q, R, S, T rows and the closed radius-1 disk"/>;
  if(kind===1)return <OrderingPlot graph={trailGraph} name={row=>trailObservations[row].id} cut={1}/>;
  if(kind===2)return <CondensedTree result={condense(chainTree(splitWeights),3)}/>;
  return <ValidityCloud kind="trees"/>;
}
function D60() {
  return <Figure id="D60" sentence="Start from the declared geometry, population and task, then use the method that answers that question. There is no shared score that ranks them. New data still needs a declared frozen lookup or a refit."><p>Declared metric · fitted transform and its rows · stable IDs · task</p>{decisions.map(([anchor, question, name], i) => <section key={name}><h4><a href={`#${anchor}`}>{question} → {name}</a></h4><DecisionObject kind={i} /></section>)}<p><a href="#19-preserve-the-neighbourhood-contract-when-the-system-changes">New data: frozen lookup or refit?</a></p></Figure>;
}
function ArrayDrawing({
  rows,
  ids,
  label
}) {
  return <><p className="db-axis-note">{label}</p><Canvas height={(_, rem) => (rows.length * 2.2 + .2) * rem} label={label}>{({
      width,
      rem
    }) => {
      const left = 2 * rem,
        cw = (width - left) / 2;
      return <g>{rows.map((row, i) => <g key={i}><text className="db-point-label" x={0} y={(i * 2.2 + 1.5) * rem}>{ids[i]}</text>{row.map((value, j) => <g key={j}><rect x={left + j * cw} y={(i * 2.2 + .2) * rem} width={nonNegative(cw - 4)} height={1.9 * rem} fill="none" stroke={j ? hues[1] : hues[0]} /><text className="db-point-label" x={left + (j + .5) * cw} y={(i * 2.2 + 1.45) * rem} textAnchor="middle">{number(value, 4)}</text></g>)}</g>)}</g>;
    }}</Canvas></>;
}
function D62() {
  const s = portableState;
  return <Figure id="D62" sentence={`Only the development rows A–H fit the means (${s.mean.map(v => number(v, 6)).join(', ')}) and population variances (${s.variance.map(v => number(v, 6)).join(', ')}); each scale is √6.26. A square's side becomes ${number(s.side, 6)} and its diagonal ${number(s.diagonal, 6)}. Radius .04 assigns nothing; .08 gives two full core groups and agrees with .12, so .08 is chosen. The external labels enter only the frozen report. The held-out rows give one_component, none and none, with no refit.`} after={<><Table caption="Declared rule: at least 2 groups, coverage and common coverage at least .8, agreement 1 with the next radius" headers={['Radius', 'Groups', 'Coverage', 'Common coverage with next', 'Agreement with next', 'Decision']} rows={s.candidates.map(row => [row.eps, row.groups, row.coverage, row.nextCommonCoverage, row.nextAssignedAri === null ? 'no comparison' : row.nextAssignedAri, row === s.chosen ? 'first to qualify' : 'does not qualify'])} /><ArrayDrawing rows={s.heldOut.map(row => row.coordinates)} ids={['H1', 'H2', 'H3']} label="Held-out rows: x, y" /><ArrayDrawing rows={s.heldOut.map(row => row.transformed)} ids={['H1', 'H2', 'H3']} label="After the stored mean and scale" /><Table caption="Frozen lookups at radius .08" headers={['Held-out row', 'Reference cores within .08', 'Status']} rows={s.heldOut.map(row => [row.coordinates.join(', '), setText(row.query.eligibleIds), row.query.status])} /><p>These are constructed rows, not a real sensor study. The ordinary Pipeline fits StandardScaler and then DBSCAN on the development table only; DBSCAN has no predict method.</p></>}>
  <ArrayDrawing rows={s.raw.map(row => row.coordinates)} ids={s.raw.map(row => row.id)} label="Development rows: x, y" />
  <Canvas height={(_, rem) => 11 * rem} label="The eight development IDs supply the mean, variance and scale arrays, which then transform the rows">{({
      width,
      rem
    }) => <g><text className="db-point-label" x={width / 2} y={1 * rem} textAnchor="middle">A–H</text><Arrow x1={width / 2} y1={1.4 * rem} x2={width / 2} y2={2.6 * rem} />{['mean', 'variance', 'scale'].map((name, i) => <g key={name}><text className="db-point-label" x={0} y={(4.2 + i * 2.2) * rem}>{name === 'mean' ? 'μ' : name === 'variance' ? 'σ²' : 'σ'}</text>{s[name].map((value, j) => <g key={j}><rect x={2 * rem + j * (width - 2 * rem) / 2} y={(3 + i * 2.2) * rem} width={nonNegative((width - 2 * rem) / 2 - 4)} height={1.8 * rem} fill="none" stroke={j ? hues[1] : hues[0]} /><text className="db-point-label" x={2 * rem + (j + .5) * (width - 2 * rem) / 2} y={(4.2 + i * 2.2) * rem} textAnchor="middle">{name === 'scale' ? '√6.26' : number(value, 4)}</text></g>)}</g>)}<text className="db-point-label" x={width / 2} y={10.4 * rem} textAnchor="middle">z = (x − μ) / σ</text></g>}</Canvas>
  <ArrayDrawing rows={s.normalized.map(row => row.coordinates)} ids={s.raw.map(row => row.id)} label="The same eight rows, standardized" />
  {s.candidates.map(candidate => <section key={candidate.eps}><h4>Radius {candidate.eps} on the fitted geometry</h4><Plane rows={s.normalized.map((row, i) => ({
      ...row,
      label: candidate.partition.labels[i],
      role: candidate.partition.core[i] ? 'core' : 'noise',
      id: i === 0 ? 'A–D' : i === 4 ? 'E–H' : row.id,
      hideLabel: i !== 0 && i !== 4,
      dx: i === 0 ? 9 : -9,
      dy: i === 0 ? -14 : 24
    }))} domain={[-1.7, 1.7, -1.7, 1.7]} disk={{
      x: s.normalized[0].coordinates[0],
      y: s.normalized[0].coordinates[1],
      radius: candidate.eps
    }} height={width => Math.min(width * .8, 300)} label={`The eight standardized rows; A's disk at radius ${candidate.eps}`} /><p>Labels: {candidate.partition.labels.map((label, i) => `${s.raw[i].id} ${label}`).join(', ')}.</p></section>)}
</Figure>;
}
export const extensionDrawings = {
  D54,
  D55,
  D56,
  D57,
  D58,
  D59,
  D60,
  D62
};
