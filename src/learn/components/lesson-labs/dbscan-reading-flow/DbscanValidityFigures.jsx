import React, { useState } from 'react';
import { fixedValidity, translatedCloud, rightScoreZero, squareAlternatives, groupShape, validityReport } from '../../../data/dbscan-reading-flow/dbscan-validity-models.mjs';
import { Figure, Canvas, Plane, Point, Arrow, Table, CellStrip, NumericControl, number, hues, focus, line, neutral, nonNegative } from './DbscanDrawingPrimitives.jsx';
const ids = [...'ABCDEFGH', 'J'];
const cloudLabels = {A: {dx: -9, dy: 22}, B: {dx: 0, dy: 24, anchor: 'middle'}, C: {dx: 0, dy: -12, anchor: 'middle'}, D: {dx: 0, dy: -12, anchor: 'middle'}, E: {dx: 0, dy: 24, anchor: 'middle'}, F: {dx: 0, dy: 24, anchor: 'middle'}, G: {dx: 0, dy: -12, anchor: 'middle'}, H: {dx: 0, dy: -12, anchor: 'middle'}, J: {dx: 9, dy: -9}};
export function ValidityCloud({
  state = fixedValidity,
  kind = 'plain'
}) {
  const report = state.report,
    internal = report.clusters.flatMap(group => group.internal),
    pair = report.clusters[0]?.pair ?? [];
  const xs = state.observations.map(row => row.coordinates[0]);
  const rows = state.observations.map((row, i) => ({
    ...row,
    label: i === 8 ? -1 : i < 4 ? 0 : 1,
    role: i === 8 ? 'noise' : kind === 'plain' || kind === 'cores' ? 'context' : internal.includes(i) ? 'core' : 'context',
    ...cloudLabels[ids[i]]
  }));
  let segments = [];
  if (kind === 'cores') segments = [1, 2, 3].map(row => ({
    a: rows[0].coordinates,
    b: rows[row].coordinates,
    color: hues[0],
    width: 2
  }));
  if (kind === 'trees') segments = report.clusters.flatMap((group, i) => group.edges.map(edge => ({
    a: rows[edge.left].coordinates,
    b: rows[edge.right].coordinates,
    color: group.internal.includes(edge.left) && group.internal.includes(edge.right) ? hues[i] : line,
    width: group.internal.includes(edge.left) && group.internal.includes(edge.right) ? 4 : 1.5
  })));
  if (kind === 'cross') segments = report.clusters[0].pairs.map(edge => ({
    a: rows[edge.left].coordinates,
    b: rows[edge.right].coordinates,
    color: edge.left === pair[0] && edge.right === pair[1] ? focus : line,
    width: edge.left === pair[0] && edge.right === pair[1] ? 3 : 1,
    dashed: edge.left !== pair[0] || edge.right !== pair[1]
  }));
  return <>{kind !== 'plain' && kind !== 'cores' && <p className="db-axis-note">Filled circles: internal vertices (degree above 1 in their group tree); hollow: leaves. Blue: left group; rose: right group; ×: noise J.</p>}<Plane rows={rows} segments={segments} domain={[-1.5, Math.max(22.5, Math.max(...xs) + 1.5), -1.5, 9.5]} height={width => Math.min(width * .62, 320)} label={`Fixed-label cloud with noise J; ${kind === 'cores' ? 'A joined to its three own-group members' : kind === 'trees' ? 'each group tree, internal edges thick' : kind === 'cross' ? 'the four eligible cross pairs, the shortest in amber' : 'the two-dimensional coordinates'}`} /></>;
}
function D47() {
  const group = fixedValidity.report.clusters[0];
  return <Figure id="D47" sentence={`A's squared distances to B, C and D are 1, 10 and 37. The mean of their reciprocals is 139/370, so A's all-points core is √(370/139) = ${number(group.cores[0], 6)}, with dimension 2 and all three other members in the mean. It uses the whole group, unlike the earlier m-th-neighbour radius. Noise J has no group core.`} after={<><Table caption="A's edges, rescaled by the smallest distance δ = 1 before the sum" headers={['Edge', 'Distance r', 'δ/r', '(δ/r)²']} rows={[1, 10, 37].map((squared, i) => [`A–${'BCD'[i]}`, `√${squared}`, number(1 / Math.sqrt(squared), 6), number(1 / squared, 6)])} /><Table caption="Every grouped row's all-points core (dimension 2)" headers={['ID', 'Group', 'All-points core']} rows={fixedValidity.observations.map((row, i) => [row.id, i === 8 ? 'noise' : i < 4 ? 'left' : 'right', i === 8 ? 'none (noise)' : number(fixedValidity.report.clusters[i < 4 ? 0 : 1].cores[i % 4], 6)])} /></>}>
    <ValidityCloud kind="cores" />
    <Canvas height={(_, rem) => 8.6 * rem} label="Three reciprocal squared distances 1, 1/10 and 1/37 as bars; their mean is 139/370">
      {({
        width,
        rem
      }) => {
        const X = value => 4.6 * rem + value * (width - 5 * rem),
          terms = [[1, '1'], [1 / 10, '1/10'], [1 / 37, '1/37'], [139 / 370 / 1, 'mean 139/370']];
        return <g>{terms.map(([value, text], i) => <g key={i}><text className="db-point-label" x={0} y={(1.1 + i * 2) * rem}>{i < 3 ? `A–${'BCD'[i]}` : 'mean'}</text><rect x={X(0)} y={(.45 + i * 2) * rem} width={nonNegative(X(value) - X(0))} height={.8 * rem} fill={i < 3 ? hues[0] : focus} /><text className="db-axis-label" x={Math.min(X(value) + .3 * rem, width - 3.4 * rem)} y={(1.1 + i * 2) * rem + (X(value) + 3.6 * rem > width ? 1 * rem : 0)}>{i < 3 ? text : '.375676'}</text></g>)}</g>;
      }}
    </Canvas>
    <p className="db-axis-note">Bars: 1/d² for each of A's three group mates, and their mean (amber). The core is 1/√mean.</p>
  </Figure>;
}
function D48() {
  const report = fixedValidity.report;
  return <Figure id="D48" sentence={`In each group's tree the degrees are 1, 2, 2, 1. B and C are internal on the left, F and G on the right, so the internal edges are B–C and F–G. Density sparseness is ${number(report.clusters[0].sparseness, 6)} on the left and ${number(report.clusters[1].sparseness, 6)} on the right. The longer leaf edges C–D and G–H stay drawn but do not count.`} after={<><Table caption="Tree edges and the degrees of their endpoints" headers={['Edge', 'Weight', 'Degrees', 'Internal?']} rows={report.clusters.flatMap(group => group.edges.map(edge => [`${ids[edge.left]}–${ids[edge.right]}`, number(edge.weight, 6), `${group.degrees[group.rows.indexOf(edge.left)]}, ${group.degrees[group.rows.indexOf(edge.right)]}`, group.internal.includes(edge.left) && group.internal.includes(edge.right) ? 'yes' : 'no']))} /><Table caption="Each weight is the largest of two own-group cores and the raw length" headers={['Edge', 'Core 1', 'Core 2', 'Raw', 'Weight']} rows={report.clusters.flatMap(group => group.edges.map(edge => {
      const raw = Math.hypot(...fixedValidity.observations[edge.left].coordinates.map((x, j) => x - fixedValidity.observations[edge.right].coordinates[j]));
      return [`${ids[edge.left]}–${ids[edge.right]}`, number(group.cores[group.rows.indexOf(edge.left)], 6), number(group.cores[group.rows.indexOf(edge.right)], 6), number(raw, 6), number(edge.weight, 6)];
    }))} /></>}>
    <ValidityCloud kind="trees" />
  </Figure>;
}
function D49() {
  const group = fixedValidity.report.clusters[0];
  return <Figure id="D49" sentence={`All four internal cross pairs are checked. C–F wins at √130 = ${number(group.separation, 6)}, which is above both endpoint cores, so the raw length is the maximum. D and E stay visible but are leaves, so they are not eligible.`} after={<><Table caption="The four eligible pairs, each with its endpoints' own-group cores" headers={['Pair', 'Raw squared', 'Core 1', 'Core 2', 'Weight', 'Smallest?']} rows={group.pairs.map(pair => [`${ids[pair.left]}–${ids[pair.right]}`, Math.round(pair.raw ** 2), number(pair.coreA, 6), number(pair.coreB, 6), number(pair.weight, 6), pair.left === group.pair[0] && pair.right === group.pair[1] ? 'yes' : 'no'])} /><CellStrip label="Eligible rows come from the group trees" values={['left: B, C', 'right: F, G', 'D and E: leaves, not eligible']} /></>}>
    <ValidityCloud kind="cross" />
  </Figure>;
}
export function Population({
  conditional = false
}) {
  const shown = conditional ? ids.slice(0, 8) : ids;
  return <><p className="db-axis-note">{conditional ? 'Assigned-only report: n = 8, J left out' : 'Global report: n = 9, J included'}</p><Canvas height={(_, rem) => 4.8 * rem} label={conditional ? 'Assigned-only universe of 8 IDs; J is left out of this report only' : 'Original universe of nine IDs including noise J'}>
    {({
      width,
      rem
    }) => {
      const unit = width / shown.length;
      return <g>{shown.map((id, i) => <g key={id}><rect x={i * unit + 2} y={.2 * rem} width={nonNegative(unit - 4)} height={1.7 * rem} fill={i === 8 ? 'none' : hues[i < 4 ? 0 : 1]} fillOpacity=".16" stroke={i === 8 ? neutral : hues[i < 4 ? 0 : 1]} /><text className="db-point-label" x={(i + .5) * unit} y={1.35 * rem} textAnchor="middle">{id}</text></g>)}<path d={`M${4},${2.3 * rem}v${.4 * rem}H${4 * unit - 4}v${-.4 * rem}`} fill="none" stroke={hues[0]} /><path d={`M${4 * unit + 4},${2.3 * rem}v${.4 * rem}H${8 * unit - 4}v${-.4 * rem}`} fill="none" stroke={hues[1]} /><text className="db-point-label" x={2 * unit} y={3.9 * rem} textAnchor="middle">4/{shown.length}</text><text className="db-point-label" x={6 * unit} y={3.9 * rem} textAnchor="middle">4/{shown.length}</text></g>;
    }}
  </Canvas></>;
}
/** Signed scores on one −1 to +1 ruler; short labels sit above each bar. */
export function SignedValues({
  report,
  contributions = true
}) {
  const rows = [...report.clusters.map((group, i) => ({
    label: `${group.label} V`,
    value: group.score,
    color: hues[i]
  })), ...(contributions ? report.clusters.map((group, i) => ({
    label: `${group.label} × 4/9`,
    value: group.contribution,
    color: hues[i]
  })) : []), {
    label: 'global, n = 9',
    value: report.score,
    color: focus
  }, {
    label: 'assigned, n = 8',
    value: report.conditional,
    color: neutral
  }];
  return <Canvas height={(_, rem) => (rows.length * 2 + 1.6) * rem} label={`Signed values on one ruler from −1 to +1: ${rows.map(row => `${row.label} ${number(row.value, 4)}`).join('; ')}`}>
    {({
      width,
      height,
      rem
    }) => {
      const X = value => width / 2 + value * (width / 2 - .3 * rem);
      return <g>{[-1, 0, 1].map(value => <text key={value} className="db-axis-label" x={X(value)} y={height - .3 * rem} textAnchor={value < 0 ? 'start' : value > 0 ? 'end' : 'middle'}>{value > 0 ? '+1' : number(value)}</text>)}{rows.map((row, i) => {
          const y = (i * 2 + 1.5) * rem;
          return <g key={row.label}><text className="db-point-label" x={0} y={y - .45 * rem}>{row.label}: {number(row.value, 4)}</text><line x1={X(-1)} x2={X(1)} y1={y + .15 * rem} y2={y + .15 * rem} stroke={line} /><line x1={X(0)} x2={X(0)} y1={y - .1 * rem} y2={y + .6 * rem} stroke={neutral} /><rect x={Math.min(X(0), X(row.value))} y={y - .15 * rem} width={Math.max(1, Math.abs(X(row.value) - X(0)))} height={.6 * rem} fill={row.color} /></g>;
        })}</g>;
    }}
  </Canvas>;
}
function D50() {
  const report = fixedValidity.report;
  return <Figure id="D50" sentence={`Each group gets weight 4/9 from the original nine rows. The contributions ${number(report.clusters[0].contribution, 6)} and ${number(report.clusters[1].contribution, 6)} add to the global ${number(report.score, 6)}. Noise J is still one of the nine rows; coverage is 8/9. The assigned-only value ${number(report.conditional, 6)} uses a smaller, explicitly named population.`} after={<Table caption="Two denominators, two reports" headers={['Report', 'Rows', 'Group weights', 'Value']} rows={[["Global", 'all 9 IDs, J included', '4/9 each', number(report.score, 9)], ["Assigned only", '8 IDs, J left out', '4/8 each', number(report.conditional, 9)], ["Coverage", '8 assigned of 9', '—', number(report.coverage, 9)]]} />}>
    <Population /><SignedValues report={report} /><Population conditional />
  </Figure>;
}
function D51() {
  const square = squareAlternatives();
  return <Figure id="D51" sentence="The square paths A–B–C–D and B–C–D–A both total 3√(6/5). Their internal vertices are B, C and C, D. Connectivity at every cut agrees, but the DBCV-eligible vertices differ. A diagonal costs √2, so a star with a diagonal is not a minimum tree. No second group or DBCV score is made up here." after={<Table caption="Same total, different internal anatomy" headers={['Tree', 'Total', 'Internal edge', 'Side weight', 'Diagonal weight']} rows={square.paths.map((path, i) => [i === 0 ? 'A–B–C–D' : 'B–C–D–A', number(path.total, 6), i === 0 ? 'B–C' : 'C–D', number(Math.sqrt(6 / 5), 6), number(Math.SQRT2, 6)])} />}>
    <div className="db-pair">{square.paths.map((path, i) => <section key={i}><h4>{i === 0 ? 'Path A–B–C–D' : 'Path B–C–D–A'}</h4><Plane rows={square.observations.map((row, j) => ({
          ...row,
          label: 0,
          role: path.internal.includes(j) ? 'core' : 'context',
          dx: row.coordinates[0] ? 9 : -9,
          dy: row.coordinates[1] ? -12 : 24
        }))} links={path.edges.map(edge => ({
          a: edge.left,
          b: edge.right,
          color: path.internal.includes(edge.left) && path.internal.includes(edge.right) ? focus : hues[0]
        }))} domain={[-.5, 1.5, -.5, 1.5]} height={width => Math.min(width * .7, 260)} label={`Unit square; ${i === 0 ? 'B and C' : 'C and D'} are internal in this minimum path`} /><p>Internal (filled): {path.internal.map(row => square.observations[row].id).join(', ')}; amber: the internal edge.</p></section>)}</div>
  </Figure>;
}
function Shape({
  points,
  title
}) {
  const shape = groupShape(points),
    duplicate = shape.status === 'DUPLICATE_POINTS';
  return <section><h4>{title}</h4><Canvas height={(_, rem) => 4.4 * rem} label={`Group shape: ${shape.status}; ${shape.detail}`}>
    {({
      width,
      rem
    }) => {
      const X = i => points.length === 1 ? width / 2 : 1.6 * rem + i / (points.length - 1) * Math.min(width - 3.2 * rem, 12 * rem),
        y = 1.6 * rem;
      if (duplicate) return <g><circle cx={width / 2} cy={y} r="5" fill={neutral} /><circle cx={width / 2} cy={y} r="10" fill="none" stroke={neutral} /><text className="db-point-label" x={width / 2} y={y + 2 * rem} textAnchor="middle">A and B at (0, 0)</text></g>;
      return <g>{shape.edges.map((edge, i) => <line key={i} x1={X(edge.left)} x2={X(edge.right)} y1={y} y2={y} stroke={line} strokeWidth="2" />)}{points.map((point, i) => <g key={i}><Point x={X(i)} y={y} id={String.fromCharCode(65 + i)} role={shape.internal.includes(i) ? 'core' : 'context'} group={0} labelX={X(i)} labelY={y - .7 * rem} anchor="middle" /><text className="db-axis-label" x={X(i)} y={y + 1.5 * rem} textAnchor="middle">deg {shape.degrees[i]}</text></g>)}</g>;
    }}
  </Canvas><p>{shape.status}: {shape.detail}.</p></section>;
}
function D52() {
  const observations = [0, 1, 4, 5].map((x, i) => ({
      id: 'abcd'[i],
      coordinates: [x, 0]
    })),
    tiny = validityReport(observations, [0, 0, 1, 1]),
    matlab = validityReport(observations, [1, 1, 2, 2], 'matlab'),
    contrib = validityReport(observations, [0, 0, 1, 1], 'contrib');
  return <Figure id="D52" sentence="One row has no s − 1 denominator; two rows have no internal vertex; a three-row path has no internal edge. Two IDs at the same point have distance 0, outside the strict rule. A one-group partition has no other group to separate from, and all-noise has no group at all. Each missing quantity gets a named status, never a substituted zero." after={<Table caption="Two software conventions compute different things" headers={['Case', 'Strict route', 'MATLAB convention', 'hdbscan convention']} rows={[["Distance", 'Euclidean', 'squared Euclidean', 'Euclidean'], ["Noise label", '−1', '0; single rows dropped', '−1'], ["Zero distance", 'not allowed', 'its own policy', 'zero terms left out'], ["No internal vertex", 'not allowed', 'use all group vertices', 'use the first vertex'], ["No internal edge", 'not allowed', 'use all tree edges', 'use all tree edges'], ["One group", 'no separation', 'returns 0', 'no separation; adapter reports it'], ["Two two-row groups", tiny.status, number(matlab.score, 6), number(contrib.score, 6)]]} />}>
    <Shape points={[[0, 0]]} title="One row" /><Shape points={[[0, 0], [1, 0]]} title="Two rows" /><Shape points={[[0, 0], [1, 0], [2, 0]]} title="Three rows in a path" /><Shape points={[[0, 0], [0, 0]]} title="Two IDs at one point" />
    {[false, true].map(noise => <section key={String(noise)}><h4>{noise ? 'All four rows noise' : 'All four rows in one group'}</h4><Canvas height={(_, rem) => 3.2 * rem} label={noise ? 'Four rows, all noise: no assigned group' : 'Four rows in one group: no other group'}>{({
          width,
          rem
        }) => <g>{observations.map((row, i) => <Point key={i} x={(i + .5) * width / 4} y={2 * rem} id={row.id} role={noise ? 'noise' : 'context'} group={noise ? -1 : 0} labelX={(i + .5) * width / 4} labelY={1 * rem} anchor="middle" />)}</g>}</Canvas><p>{noise ? 'ALL_NOISE: no assigned group to score.' : 'ONE_GROUP: no other group to separate from.'}</p></section>)}
  </Figure>;
}
function D53() {
  const [offset, setOffset] = useState(12),
    state = translatedCloud(offset),
    report = state.report;
  return <Figure id="D53" sentence={`Right group moved to s = ${number(offset, 2)}: the separating pair is still C–F, at ${number(report.clusters[0].separation, 6)}. Left V ${number(report.clusters[0].score, 6)}, right V ${number(report.clusters[1].score, 6)}; global ${number(report.score, 6)} (n = 9), assigned-only ${number(report.conditional, 6)} (n = 8). Coverage stays 8/9; labels, cores and sparseness do not change. Negative values stay visible.`} after={<><Table caption="Fixed sparseness against the moving separation" headers={['Group', 'Sparseness', 'Separation', 'V', 'Weight']} rows={report.clusters.map(group => [group.label, number(group.sparseness, 6), number(group.separation, 6), number(group.score, 6), '4/9'])} /><CellStrip label="Where the right score crosses 0" values={['s = 1 + √(18096/1049 − 9)', `≈ ${number(rightScoreZero, 6)}`, 'there separation = right sparseness']} /></>}>
    <ValidityCloud state={state} kind="cross" /><SignedValues report={report} contributions={false} />
    <NumericControl label="Shift of the whole right group, s" value={offset} onChange={setOffset} min={2} max={12} step={.01} resetValue={12} onReset={() => setOffset(12)} />
  </Figure>;
}
export const validityDrawings = {
  D47,
  D48,
  D49,
  D50,
  D51,
  D52,
  D53
};
