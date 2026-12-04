import React, { useId } from 'react';
import { Arrowhead, Figure, Table, Matrix, Cells, Plot, NumberLine, Bars, fmt, ink, useSvgFont } from './PreparationDrawing.jsx';
import { points, distance, ruler, applyRuler, category, donorFixture, donors, smallFit, prepare } from '../../data/preparation-models.js';
import { saved, observations } from '../../data/preparation-saved-data.js';

const numericNames = ['bill mm', 'depth mm', 'flipper mm', 'mass g'];

/** Query-centred displacement triangles for Q, A and B under two divisors. */
export function DistanceView({ data = points, divisors = [1, 100], raw = false, part = 'all' }) {
  const comparisons = ['A', 'B'].map(id => ({ id, color: ink[id], ...distance(data.Q, data[id], divisors) }));
  const radius = Math.max(1, ...comparisons.map(row => row.length)) * 1.15;
  const nearer = comparisons[0].squared === comparisons[1].squared ? 'tie' : comparisons[0].squared < comparisons[1].squared ? 'A' : 'B';
  const drawing = <>
    {raw ? <Plot label="Recorded bill length and body mass of Q, A and B; the axes carry different physical units" xDomain={[Math.min(...Object.values(data).map(row => row[0])) - 1, Math.max(...Object.values(data).map(row => row[0])) + 1]} yDomain={[Math.min(...Object.values(data).map(row => row[1])) - 30, Math.max(...Object.values(data).map(row => row[1])) + 30]} xLabel="bill length (mm)" yLabel="body mass (g)" points={Object.entries(data).map(([id, row]) => ({ id, label: id, x: row[0], y: row[1], color: ink[id] || ink.query, shape: id === 'Q' ? 'diamond' : id === 'A' ? 'circle' : 'square', dx: id === 'B' ? -14 : undefined, anchor: id === 'B' ? 'end' : 'start' }))} /> : null}
    <Plot label="Differences from Q after dividing by the two divisors, with the full distance circle for each case" equal xDomain={[-radius, radius]} yDomain={[-radius, radius]} xLabel="bill difference ÷ bill divisor" yLabel="mass difference ÷ mass divisor" circles={comparisons.map(row => ({ radius: row.length, color: row.color }))} paths={comparisons.flatMap(row => [{ values: [[0, 0], [row.delta[0], 0], row.delta], color: row.color, dashed: true, width: 1.5 }, { values: [[0, 0], row.delta], color: row.color, arrow: true }])} points={[{ id: 'Q (amber diamond)', x: 0, y: 0, shape: 'diamond' }, ...comparisons.map(row => ({ id: `${row.id} (${row.id === 'A' ? 'blue circle' : 'violet square'})`, x: row.delta[0], y: row.delta[1], color: row.color, shape: row.id === 'A' ? 'circle' : 'square' }))]} />
  </>;
  const details = <>
    <Bars label="Squared contribution of each coordinate, on one scale starting at zero" rows={comparisons.flatMap(row => row.contributions.map((value, j) => ({ name: `${row.id}: ${j ? 'mass' : 'bill'} squared`, value, color: row.color })))} />
    <Table caption="Unrounded contributions decide the ranking; values shown are rounded" headers={['Case', 'Δ bill ÷ a', 'Δ mass ÷ b', 'bill²', 'mass²', 'squared distance', 'distance']} rows={comparisons.map(row => [row.id, ...row.delta, ...row.contributions, row.squared, row.length])} />
  </>;
  if (part === 'drawing') return drawing;
  if (part === 'details') return details;
  if (part === 'summary') return <p className="prep-live" role="status">Squared distance from Q: A {fmt(comparisons[0].squared)}, B {fmt(comparisons[1].squared)}. {nearer === 'tie' ? 'A and B are equally near.' : `${nearer} is nearer.`}</p>;
  return <div>{drawing}{details}</div>;
}

export function RulerLines({ training = [1, 2, 3, 4, 100], query = 150, selected }) {
  const fit = ruler(training, selected);
  const outputs = training.map(value => applyRuler(fit, value));
  return <>
    <NumberLine values={training} marks={[{ id: 'later query', value: query }]} label="Training values (blue dots) and the later query (amber line), full extent" />
    <NumberLine values={outputs} marks={[{ id: 'later query output', value: applyRuler(fit, query) }]} label={`The same values after the fitted ${selected} ruler`} />
  </>;
}

export function RulerView({ training = [1, 2, 3, 4, 100], query = 150, selected }) {
  const kinds = selected ? [selected] : ['standard', 'minmax', 'robust', 'maxabs'];
  const standard = ruler(training, 'standard');
  return <div>
    {selected ? null : <>
      <NumberLine values={training} marks={[{ id: 'later query', value: query }]} label="Training values and the later query 150, full extent" />
      <NumberLine values={training.filter(value => value >= 1 && value <= 4)} min={.5} max={4.5} label="Magnified view of the central values 1–4 (100 and 150 lie outside this view)" />
      <Plot label="Each training value's deviation from the fitted mean 22" xDomain={[Math.min(...training) - 4, Math.max(...training) + 4]} yDomain={[-.5, training.length - .5]} xLabel="training value; dashed line is the fitted mean" yLabel="training row" paths={[...training.map((value, i) => ({ values: [[value, i], [standard.center, i]], color: ink.A })), { values: [[standard.center, -.5], [standard.center, training.length - .5]], color: ink.query, dashed: true }]} points={training.map((value, i) => ({ x: value, y: i, color: ink.A, shape: 'circle' }))} />
      <Table caption="Population spread: squared deviations are averaged over n = 5" headers={['training value', 'value − mean', 'squared deviation']} rows={[...training.map(value => [value, value - standard.center, (value - standard.center) ** 2]), ['variance', '—', standard.measured ** 2], ['standard deviation', '—', standard.measured]]} />
    </>}
    {!selected ? <div className="prep-columns">{kinds.map(kind => {
      const fit = ruler(training, kind), outputs = training.map(value => applyRuler(fit, value));
      return <div key={kind}><NumberLine values={outputs} marks={[{ id: 'query', value: applyRuler(fit, query) }]} label={`${kind}: outputs, full extent`} /></div>;
    })}</div> : null}
    <Table caption="Fitted state of each ruler and the later query's coordinate" headers={['ruler', 'centre', 'measured spread', 'stored divisor', 'query coordinate']} rows={kinds.map(kind => { const fit = ruler(training, kind); return [kind, fit.center, fit.measured, fit.scale, applyRuler(fit, query)]; })} />
  </div>;
}

export function CategoryView({ query = 'new', minimum = 2, policy = 'infrequent', part = 'all' }) {
  const details = <Table caption="Training counts decide the vocabulary" headers={['label', 'training count', 'fitted role']} rows={[['a', 4, 4 >= minimum ? 'frequent' : 'rare'], ['b', 1, 1 >= minimum ? 'frequent' : 'rare'], ['None', 1, 'own missing position']]} />;
  if (part === 'details') return details;
  const state = category(query, minimum, policy);
  const cells = <Cells label="Output positions fitted from training counts; the active position is 1" names={state.vocabulary} values={state.vector} />;
  const known = query === null || Object.hasOwn(state.counts, query);
  const route = known ? (query === null ? 'its own missing position' : state.token === '@rare' ? 'the fitted rare bucket (a known rare label)' : 'its own fitted position') : policy === 'zero' ? 'all zeros (the unknown-label policy)' : state.hasRare ? 'the fitted rare bucket (the unknown-label policy)' : 'all zeros (no rare bucket was fitted)';
  const summary = <p className="prep-live" role="status">Input {query === null ? 'missing (None)' : `“${query}”`} → {route}{known ? '; the unknown-label policy does not apply' : ''}.</p>;
  if (part === 'drawing') return cells;
  if (part === 'summary') return summary;
  return <div>{details}{cells}{summary}</div>;
}

const donorColumns = ['a', 'b', 'target c'];
const donorShapes = ['circle', 'square', 'diamond'];
const donorColors = [ink.A, ink.B, ink.rose];

/** One small panel per donor: which coordinates both rows observed. */
export function OverlapPanels({ table = donorFixture }) {
  const state = donors(table, 2);
  return <div className="prep-columns">{state.scored.map((row, i) => <OverlapPanel key={row.id} query={table[0]} row={row} color={donorColors[i]} />)}</div>;
}
function OverlapPanel({ query, row, color }) {
  const [ref, fs] = useSvgFont(300);
  const xs = [55, 150, 245];
  return <div className="prep-operation" data-drawing="">
    <svg ref={ref} viewBox={`0 0 300 ${92 + fs * 3.4}`} role="img" aria-label={`Q and ${row.id}: shared observed coordinates ${row.overlap.map(j => donorColumns[j]).join(', ') || 'none'}`} style={{ fontSize: fs }}>
      <text x="6" y={fs} className="prep-point-label">Q and {row.id}</text>
      {donorColumns.map((name, j) => <g key={name}>
        <text x={xs[j]} y={fs * 2.3} textAnchor="middle" className="prep-dim">{name}</text>
        <circle cx={xs[j]} cy={fs * 2.3 + 18} r="8" fill={query[j] === null ? 'none' : ink.query} stroke={ink.query} strokeWidth="2" />
        <circle cx={xs[j]} cy={fs * 2.3 + 66} r="8" fill={row.row[j] === null ? 'none' : color} stroke={color} strokeWidth="2" />
        {row.overlap.includes(j) ? <line x1={xs[j]} x2={xs[j]} y1={fs * 2.3 + 28} y2={fs * 2.3 + 56} stroke={ink.observed} strokeWidth="2.5" /> : null}
        <text x={xs[j]} y={fs * 2.3 + 92 + fs * 0.4} textAnchor="middle">{fmt(query[j])} | {fmt(row.row[j])}</text>
      </g>)}
    </svg>
  </div>;
}

/** Each donor keeps its own lane; position is the square-root distance. */
export function DonorDistances({ state }) {
  const [ref, fs] = useSvgFont(440);
  const defined = state.scored.filter(row => row.length !== null).map(row => row.length);
  const maximum = Math.max(1, ...defined) * 1.1;
  const x = value => 96 + value / maximum * 300;
  const lane = fs * 4.8;
  const top = fs * 2.4;
  const axisY = top + lane * 3 - fs * 1.2;
  return <div className="prep-operation" data-drawing="">
    <svg ref={ref} viewBox={`0 0 440 ${axisY + fs * 2.2}`} role="img" aria-label="Each donor keeps its own lane and shape; horizontal position is the distance from Q on one scale starting at zero" style={{ fontSize: fs }}>
      {state.scored.map((row, i) => {
        const y = top + i * lane, selected = state.chosen.some(chosen => chosen.id === row.id), color = donorColors[i];
        return <g key={row.id} data-donor-id={row.id}>
          <text x="6" y={y + fs * 0.35} className="prep-point-label">{row.id}</text>
          <line x1="96" x2="410" y1={y} y2={y} stroke={ink.axis} strokeDasharray="3 5" />
          {row.length === null ? <text x="100" y={y - fs * 0.6}>no shared observed coordinate</text> : <>
            <line x1="96" x2={x(row.length)} y1={y} y2={y} stroke={color} strokeWidth="3" />
            {donorShapes[i] === 'circle' ? <circle cx={x(row.length)} cy={y} r="6" fill={color} /> : donorShapes[i] === 'square' ? <rect x={x(row.length) - 6} y={y - 6} width="12" height="12" fill={color} /> : <path d={`M${x(row.length)} ${y - 8} l8 8 l-8 8 l-8 -8Z`} fill={color} />}
            {selected ? <circle cx={x(row.length)} cy={y} r="12" fill="none" stroke={ink.query} strokeWidth="2" /> : null}
            <text x="100" y={y - fs * 0.6}>d = {fmt(row.length, 4)}</text>
          </>}
          <text x="100" y={y + fs * 1.85} className="prep-dim">{row.eligible ? selected ? 'has target · selected' : 'has target · not selected' : 'target missing · cannot donate'}</text>
        </g>;
      })}
      <line x1="96" x2="410" y1={axisY - 8} y2={axisY - 8} stroke={ink.axis} />
      {[0, maximum / 2, maximum].map((value, i) => <g key={i}><line x1={x(value)} x2={x(value)} y1={axisY - 14} y2={axisY - 2} stroke={ink.axis} /><text x={x(value)} y={axisY + fs * 1.1} textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}>{fmt(value, 3)}</text></g>)}
    </svg>
    <p className="prep-axis-labels">Across: distance d from Q (not d²). D1 circle, D2 square, D3 diamond; an amber ring marks a selected donor.</p>
  </div>;
}

export function donorRows(state) {
  return state.scored.map(row => [row.id, row.overlap.map(j => ['a', 'b', 'c'][j]).join(', ') || 'none', row.overlap.length, row.overlap.length ? row.squares.map(value => fmt(value)).join(' + ') : '—', row.overlap.length ? row.squares.reduce((a, b) => a + b, 0) : '—', row.overlap.length ? `3 ÷ ${row.overlap.length}` : '—', row.squared ?? '—', row.length ?? '—', row.eligible ? 'yes' : 'no']);
}
export const donorHeaders = ['donor', 'shared coordinates', 'q', 'squared differences', 'sum', 'd ÷ q', 'd²', 'distance', 'has target c'];

export function DonorView({ table = donorFixture, k = 2, stage = 'all' }) {
  const state = donors(table, k);
  return <div>
    {stage === 'overlap' ? <><Matrix label="Query Q and three donor rows; NA marks a missing cell" columns={donorColumns} rowLabels={['Q', 'D1', 'D2', 'D3']} values={table} highlightRows={[0]} /><OverlapPanels table={table} /></> : null}
    {stage !== 'overlap' ? <DonorDistances state={state} /> : null}
    {stage === 'all' ? <DonorEstimate state={state} /> : null}
    <Table caption="Shared observed coordinates are found before checking who has the target" headers={donorHeaders} rows={donorRows(state)} />
  </div>;
}
export function DonorEstimate({ state }) {
  return <>
    <Cells label="Selected target cells, each with weight 1 ÷ number selected" names={state.chosen.map(row => `${row.id} · weight 1/${state.chosen.length}`)} values={state.chosen.map(row => row.row[2])} />
    <Cells label={state.fallback ? 'No eligible donor shares a coordinate: mean of all observed targets' : 'Equal-weight estimate of Q’s missing c'} names={['estimate for Q c']} values={[state.value]} />
  </>;
}

/** Training rows reduce to saved arrays; a later row passes through them. */
export function FittedStateDrawing({ query = [30, null, null], label = 'a', indicators = false }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const train = [[10, 100, 7, 'b'], [20, null, 7, 'a'], [30, 300, 7, null], [null, 500, 7, 'a']];
  const cols = [112, 194, 276, 358], cw = 78, rh = fs * 1.9;
  const result = prepare(query, label);
  const outputNames = ['n0', 'n1', 'n2', 'a', 'b', 'not_rec.', ...(indicators ? ['M0', 'M1', 'M2'] : [])];
  const outputValues = [...result.output, ...(indicators ? result.mask : [])];
  let y = fs * 1.2;
  const titleTrain = y; y += fs * 0.9;
  const headY = y + fs; y = headY + fs * 0.5;
  const rowsTop = y; y += rh * 4;
  const fitArrowTop = y + 6; y += fs * 2.6;
  const fitArrowBottom = y - 6;
  const stateTitle = y + fs * 0.4; y = stateTitle + fs * 0.6;
  const stateRows = [['median', smallFit.medians], ['mean', smallFit.means], ['divisor', smallFit.scales]];
  const stateTop = y; y += rh * 3;
  const vocabY = y + fs * 1.1; y = vocabY + fs * 0.9;
  const queryArrowTop = y + 4; y += fs * 1.4;
  const queryTitle = y + fs * 0.2; y = queryTitle + fs * 0.6;
  const queryTop = y; y += rh;
  const transformTop = y + 6; y += fs * 2.6;
  const transformBottom = y - 6;
  const perRow = 6, ow = 440 / perRow - 6;
  const outTop = y + fs * 0.4;
  const outRows = Math.ceil(outputValues.length / perRow);
  y = outTop + outRows * (rh * 2 + 6);
  const noteY = y + fs * 0.6;
  const height = noteY + fs * 0.8;
  const cell = (x, top, value, opts = {}) => <g>
    <rect x={x - cw / 2} y={top + 2} width={cw} height={rh - 4} fill={opts.fill || 'none'} stroke={opts.stroke || '#5a5a63'} strokeDasharray={opts.dashed ? '4 3' : undefined} />
    <text x={x} y={top + rh / 2 + fs * 0.35} textAnchor="middle">{value}</text>
  </g>;
  return <div className="prep-operation" data-drawing="">
    <svg ref={ref} viewBox={`0 0 440 ${height}`} role="img" aria-label="Four training rows are reduced to saved medians, means, divisors and a vocabulary; a later row is transformed with those saved values and never changes them" style={{ fontSize: fs }}>
      <defs><Arrowhead id={`${marker}b`} color={ink.A} /><Arrowhead id={`${marker}q`} color={ink.query} /></defs>
      <text x="4" y={titleTrain} className="prep-point-label">Training rows (the only rows used to fit)</text>
      {['n0', 'n1', 'n2', 'category'].map((name, j) => <text key={name} x={cols[j]} y={headY} textAnchor="middle" className="prep-dim">{name}</text>)}
      {train.map((row, i) => <g key={i}><text x="4" y={rowsTop + i * rh + rh / 2 + fs * 0.35} className="prep-dim">row {i}</text>
        {row.map((value, j) => <g key={j}>{cell(cols[j], rowsTop + i * rh, value === null ? 'NA' : String(value), value === null ? { dashed: true, stroke: ink.estimated } : {})}</g>)}</g>)}
      <line x1="215" x2="215" y1={fitArrowTop} y2={fitArrowBottom} stroke={ink.A} strokeWidth="2.5" markerEnd={`url(#${marker}b)`} />
      <text x="228" y={(fitArrowTop + fitArrowBottom) / 2 + fs * 0.35}>fit once</text>
      <text x="4" y={stateTitle} className="prep-point-label">Saved state</text>
      {stateRows.map(([name, values], i) => <g key={name}><text x="4" y={stateTop + i * rh + rh / 2 + fs * 0.35} className="prep-dim">{name}</text>
        {values.map((value, j) => <g key={j}>{cell(cols[j], stateTop + i * rh, fmt(value, 4), { stroke: ink.A })}</g>)}</g>)}
      <text x="4" y={vocabY}>vocabulary: a, b, not_recorded</text>
      <line x1="215" x2="215" y1={queryArrowTop} y2={queryArrowTop + fs * 1.1} stroke="none" />
      <text x="4" y={queryTitle} className="prep-point-label" fill={ink.query} style={{ fill: ink.query }}>Later row</text>
      {[...query, label].map((value, j) => <g key={j}>{cell(cols[j], queryTop, value === null ? (j === 3 ? 'missing' : 'NA') : String(value), { stroke: ink.query, dashed: value === null })}</g>)}
      <line x1="215" x2="215" y1={transformTop} y2={transformBottom} stroke={ink.query} strokeWidth="2.5" strokeDasharray="6 4" markerEnd={`url(#${marker}q)`} />
      <text x="228" y={(transformTop + transformBottom) / 2 + fs * 0.35}>transform with saved state</text>
      {outputValues.map((value, i) => {
        const r = Math.floor(i / perRow), c = i % perRow, x = 3 + c * (ow + 6), top = outTop + r * (rh * 2 + 6);
        const filled = i < 3 && result.mask[i];
        return <g key={i}><text x={x + ow / 2} y={top + fs * 0.9} textAnchor="middle" className="prep-dim">{outputNames[i]}</text>
          <rect x={x} y={top + fs * 1.2} width={ow} height={rh - 2} fill="none" stroke={filled ? ink.estimated : ink.query} strokeDasharray={filled ? '4 3' : undefined} />
          <text x={x + ow / 2} y={top + fs * 1.2 + rh / 2 + fs * 0.3} textAnchor="middle">{fmt(value, 4)}</text></g>;
      })}
      <text x="4" y={noteY} className="prep-dim">The later row has no path back into the fit.</text>
    </svg>
  </div>;
}

export function SmallPreparationView({ row = [30, null, 9], label = 'a' }) {
  return <FittedStateDrawing query={row} label={label} />;
}

export const realState = {
  medians: saved.scaled_inspection.train_medians,
  means: saved.scaled_inspection.mean,
  scales: saved.scaled_inspection.scale,
  vocabulary: ['female', 'male', 'not_recorded']
};
const realNames = ['bill_length_mm', 'bill_depth_mm', 'flipper_length_mm', 'body_mass_g'];
export function realPrepare(source, feature, altered) {
  const record = observations[source];
  const values = realNames.map(name => name === feature && altered !== undefined ? altered : record[name]);
  const label = feature === 'sex' && altered !== undefined ? altered : record.sex;
  return { record, values, label, result: prepare(values, label, realState) };
}
export function RealPreparationView({ source = 309, altered, feature = 'body_mass_g', part = 'all' }) {
  const { record, values, result } = realPrepare(source, feature, altered);
  const cells = <Cells label={altered !== undefined ? `Copy of row ${source} with ${feature.replaceAll('_', ' ')} changed: seven output coordinates` : `Source row ${source} (species ${record.species}, kept apart from the inputs): seven output coordinates`} names={[...numericNames, ...realState.vocabulary]} values={result.output} mask={[...result.mask, false, false, false]} />;
  const table = <Table caption={`Row ${source}${altered !== undefined ? ' (changed copy)' : ''}: one coordinate at a time through the saved fit`} headers={['feature', 'input', 'median', 'filled', 'mean', 'divisor', 'coordinate']} rows={realNames.map((name, i) => [name.replaceAll('_', ' '), values[i], realState.medians[i], result.filled[i], realState.means[i], realState.scales[i], result.numeric[i]])} />;
  if (part === 'drawing') return cells;
  if (part === 'details') return table;
  return <div>{cells}{table}</div>;
}

/** Three recording processes for the same weight cell. */
function MissingnessPanel({ title, driver, threshold, probabilities }) {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const top = fs * 1.2, driverTop = top + fs * 0.8, driverH = fs * 1.9, rowTop = driverTop + driverH + fs * 1.6, rowH = fs * 2.4;
  const height = rowTop + rowH + fs * 2.4;
  const mid = rowTop + rowH / 2;
  return <div className="prep-operation" data-drawing="">
    <svg ref={ref} viewBox={`0 0 440 ${height}`} role="img" aria-label={`${title}: ${driver}`} style={{ fontSize: fs }}>
      <defs><Arrowhead id={`${marker}a`} color={ink.observed} /><Arrowhead id={`${marker}d`} color={ink.B} /></defs>
      <text x="4" y={top} className="prep-point-label">{title}</text>
      <rect x="124" y={driverTop} width="312" height={driverH} fill="none" stroke={ink.B} rx="4" />
      <text x="280" y={driverTop + driverH / 2 + fs * 0.35} textAnchor="middle">{driver}</text>
      {threshold
        ? <path d={`M60 ${rowTop} V${driverTop + driverH / 2} H120`} fill="none" stroke={ink.B} strokeWidth="2" markerEnd={`url(#${marker}d)`} />
        : null}
      <line x1="220" x2="220" y1={driverTop + driverH} y2={rowTop - 3} stroke={ink.B} strokeWidth="2" markerEnd={`url(#${marker}d)`} />
      <rect x="6" y={rowTop} width="110" height={rowH} fill="none" stroke={ink.A} />
      <text x="61" y={mid + fs * 0.35} textAnchor="middle">weight w</text>
      <line x1="118" x2="166" y1={mid} y2={mid} stroke={ink.observed} strokeWidth="2" markerEnd={`url(#${marker}a)`} />
      <rect x="170" y={rowTop} width="100" height={rowH} fill="none" stroke={ink.B} rx={rowH / 2} />
      <text x="220" y={mid + fs * 0.35} textAnchor="middle">switch M</text>
      <line x1="272" x2="320" y1={mid} y2={mid} stroke={ink.observed} strokeWidth="2" markerEnd={`url(#${marker}a)`} />
      <rect x="324" y={rowTop} width="112" height={rowH} fill="none" stroke={ink.estimated} strokeDasharray="4 3" />
      <text x="380" y={mid + fs * 0.35} textAnchor="middle">w or NA</text>
      <text x="4" y={rowTop + rowH + fs * 1.5} className="prep-dim">{probabilities}</text>
    </svg>
  </div>;
}
export function MissingnessDrawing() {
  return <div className="prep-columns">
    <MissingnessPanel title="MCAR: an independent coin" driver="coin, P(M = 1) = .2" probabilities="Every weight cell has the same chance." />
    <MissingnessPanel title="MAR: the recorded station" driver="station a: .1 · station b: .6" probabilities="The recorded station sets the chance." />
    <MissingnessPanel title="MNAR: the weight itself" driver="w ≤ 15: .1 · w > 15: .6" threshold probabilities="The hidden weight sets the chance." />
  </div>;
}

/** Full one-hot categories as three corners of a unit cube, with the all-zero point. */
export function OneHotGeometry() {
  const marker = useId().replaceAll(':', '');
  const [ref, fs] = useSvgFont(440);
  const O = [170, 250], R = [350, 250], G = [170, 70], B = [70, 345];
  const colors = { red: ink.rose, green: ink.cyan, blue: ink.A };
  return <div className="prep-operation" data-drawing="">
    <svg ref={ref} viewBox="0 0 440 400" role="img" aria-label="Three one-hot category points at unit distance along three perpendicular axes; each pair is √2 apart; the all-zero point sits at the origin, distance 1 from each" style={{ fontSize: fs }}>
      <defs><Arrowhead id={marker} color={ink.axis} /></defs>
      {[R, G, B].map((P, i) => <line key={i} x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} stroke={ink.axis} strokeWidth="1.5" />)}
      <polygon points={[R, G, B].map(P => P.join(',')).join(' ')} fill="none" stroke={ink.muted} strokeDasharray="6 4" />
      <text x="268" y="150" textAnchor="start">√2</text>
      <text x="100" y="200" textAnchor="end">√2</text>
      <text x="236" y="322" textAnchor="middle">√2</text>
      <text x="262" y="270" textAnchor="middle" className="prep-dim">1</text>
      <text x="158" y="166" textAnchor="end" className="prep-dim">1</text>
      <text x="136" y="304" textAnchor="end" className="prep-dim">1</text>
      <circle cx={R[0]} cy={R[1]} r="8" fill={colors.red} stroke="#171719" /><text x={R[0] - 6} y={R[1] + fs * 1.5} className="prep-point-label">red (1,0,0)</text>
      <rect x={G[0] - 7} y={G[1] - 7} width="14" height="14" fill={colors.green} stroke="#171719" /><text x={G[0] + 14} y={G[1] - 4} className="prep-point-label">green (0,1,0)</text>
      <path d={`M${B[0]} ${B[1] - 9} l9 9 l-9 9 l-9 -9Z`} fill={colors.blue} stroke="#171719" /><text x={B[0] + 16} y={B[1] + 6} className="prep-point-label">blue (0,0,1)</text>
      <circle cx={O[0]} cy={O[1]} r="7" fill="none" stroke={ink.observed} strokeWidth="2" /><text x={O[0] + 12} y={O[1] - 12}>unknown (0,0,0)</text>
    </svg>
  </div>;
}

export function CoreFigure({ id }) {
  let body, caption;
  switch (id) {
    case 'D01':
      caption = 'One recorded observation: five input fields, and the species answer kept in a separate column. The row position is not an input.';
      body = <><Matrix label="Feature block X: one row, five input fields" columns={[...numericNames, 'recorded sex']} rowLabels={['row 309']} values={[[51, 18.8, 203, 4100, 'male']]} highlightRows={[0]} /><Matrix label="Target y: the answer for the same row" columns={['species']} rowLabels={['row 309']} values={[['Chinstrap']]} /></>;
      break;
    case 'D02':
      caption = 'The observed row and a copy with its mass erased. After filling, the copy still carries its missing marker.';
      body = <><Matrix label="Inputs before any fitted arithmetic" columns={[...numericNames, 'sex']} rowLabels={['observed', 'copy']} values={[[51, 18.8, 203, 4100, 'male'], [51, 18.8, 203, null, 'male']]} /><div className="prep-flow-arrow" aria-hidden="true">↓ fill the mass from the training median; keep the marker</div><Matrix label="Prepared values before centring and dividing" columns={[...numericNames, 'sex']} rowLabels={['observed', 'copy']} values={[[51, 18.8, 203, 4100, 'male'], [51, 18.8, 203, 4000, 'male']]} missing={[[false, false, false, false, false], [false, false, false, true, false]]} /></>;
      break;
    case 'D03':
      caption = 'Q, A and B in recorded units. A grams difference of 100 dwarfs a millimetre difference of 1.';
      body = <DistanceView raw divisors={[1, 1]} part="drawing" />;
      break;
    case 'D04':
      caption = 'Dividing bill by 1 mm and mass by 100 g, with Q at the centre. Each dashed leg is one divided difference; the dashed circle through A (blue) or B (violet) has that case’s full distance as its radius.';
      body = <DistanceView />;
      break;
    case 'D05':
      caption = 'Five training values fit four rulers; the later value 150 is transformed without refitting.';
      body = <RulerView />;
      break;
    case 'D06':
      caption = 'A training column with zero spread stores divisor 1, so a later 9 becomes 2. An all-missing column has no median at all.';
      body = <><Cells label="Constant training column" names={['train 0', 'train 1', 'train 2']} values={[7, 7, 7]} /><div className="prep-flow-arrow" aria-hidden="true">↓ subtract 7; spread 0, so store divisor 1</div><NumberLine values={[0, 0, 0, 2]} min={-.5} max={2.5} marks={[{ id: 'later 9', value: 2 }]} label="Output coordinates: training rows at 0, later 9 at 2" /><Matrix columns={['training column']} values={[[null], [null], [null]]} label="All-missing: refuse it, do not invent a median of 0" /></>;
      break;
    case 'D07':
      caption = 'Two vectors on one ray, and the single point on the unit circle that row normalization maps both to.';
      body = <div className="prep-columns"><Plot equal label="Vectors [3,4] and [6,8] on the same ray" xDomain={[-1, 9]} yDomain={[-1, 9]} xLabel="x₀" yLabel="x₁" paths={[{ values: [[0, 0], [6, 8]], arrow: true, color: ink.B }, { values: [[0, 0], [3, 4]], arrow: true, color: ink.A, width: 3 }]} points={[{ id: '[3, 4]', label: '[3, 4]', x: 3, y: 4, color: ink.A, shape: 'circle', dx: -12, dy: -10, anchor: 'end' }, { id: '[6, 8]', label: '[6, 8]', x: 6, y: 8, color: ink.B, shape: 'square', dx: -12, anchor: 'end' }]} /><Plot equal label="Unit circle; the zero vector has no direction" xDomain={[-1.3, 1.3]} yDomain={[-1.3, 1.3]} xLabel="normalized x₀" yLabel="normalized x₁" circles={[{ radius: 1 }]} paths={[{ values: [[0, 0], [.6, .8]], arrow: true }]} points={[{ id: '[.6, .8]', label: '[.6, .8]', x: .6, y: .8, shape: 'diamond' }, { id: 'zero vector', x: 0, y: 0, color: ink.muted, shape: 'circle' }]} /></div>;
      break;
    case 'D08':
      caption = 'Centring turns three nonzero cells into nine. Dividing a coordinate and multiplying its coefficient keeps the prediction but changes the penalty.';
      body = <><div className="prep-columns"><Matrix columns={['c0', 'c1', 'c2']} values={[[0, 0, 3], [1, 0, 0], [0, 2, 0]]} label="Sparse input: 3 nonzero cells" /><Matrix columns={['c0 − 1/3', 'c1 − 2/3', 'c2 − 1']} values={[[-1 / 3, -2 / 3, 2], [2 / 3, -2 / 3, -1], [-1 / 3, 4 / 3, -1]]} label="After subtracting column means: 9 nonzero cells" /></div><Table headers={['version', 'x', 'w', 'x · w', 'squared coefficient norm']} rows={[['recorded units', '[1, 100]', '[1, .01]', 2, 1.0001], ['second coordinate ÷ 100', '[1, 1]', '[1, 1]', 2, 2]]} /></>;
      break;
    case 'D09':
      caption = 'Full one-hot rows are three corners of a cube, each at distance 1 along its own axis, so every pair is √2 apart (dashed edges). The hollow point at the origin is the all-zero row an unknown label receives.';
      body = <OneHotGeometry />;
      break;
    case 'D10':
      caption = 'Dropping the red column puts red at the origin: red is now 1 from the others while green and blue stay √2 apart. Full indicators also add up to the intercept column.';
      body = <><Plot equal label="Coordinates after dropping the red column" xDomain={[-.25, 1.3]} yDomain={[-.25, 1.3]} xLabel="green coordinate" yLabel="blue coordinate" points={[{ id: 'red [0, 0]', label: 'red', x: 0, y: 0, color: ink.rose, shape: 'circle', dx: 10, dy: 22 }, { id: 'green [1, 0]', label: 'green', x: 1, y: 0, color: ink.cyan, shape: 'square', dx: -10, dy: 24, anchor: 'end' }, { id: 'blue [0, 1]', label: 'blue', x: 0, y: 1, color: ink.A, shape: 'diamond', dx: 14, dy: 6 }]} paths={[{ values: [[0, 0], [1, 0], [0, 1], [0, 0]], color: ink.muted, dashed: true, width: 1.5 }]} /><Table headers={['pair', 'distance']} rows={[['red–green', 1], ['red–blue', 1], ['green–blue', '√2 ≈ 1.414214']]} /><Matrix columns={['intercept', 'red', 'green', 'blue', 'sum of indicators']} rowLabels={['red', 'green', 'blue']} values={[[1, 1, 0, 0, 1], [1, 0, 1, 0, 1], [1, 0, 0, 1, 1]]} label="Full indicators: the intercept column equals their sum" /></>;
      break;
    case 'D11':
      caption = 'A missing label, a known rare label and an unknown label follow different, declared paths into the fitted positions.';
      body = <><CategoryView /><Table headers={['query', 'unknown policy', 'output (@missing, @rare, a)']} rows={[['None', 'any', '[1, 0, 0]'], ['b', 'any (b is a known rare label)', '[0, 1, 0]'], ['new', 'all-zero', '[0, 0, 0]'], ['new', 'error', 'refused'], ['new', 'rare bucket if present', '[0, 1, 0]']]} /></>;
      break;
    case 'D12':
      caption = 'Codes 0, 1, 2 add equal spacing to an order. For nominal labels, renaming the codes changes their distances; one-hot does not.';
      body = <><NumberLine values={[0, 1, 2]} min={-.5} max={2.5} label="small = 0, medium = 1, large = 2: an order with equal steps" /><Table headers={['pair', 'codes R0, G1, B2', 'codes R0, G2, B1', 'full one-hot']} rows={[['R–G', 1, 2, '√2'], ['R–B', 2, 1, '√2'], ['G–B', 1, 1, '√2']]} /></>;
      break;
    case 'D13':
      caption = 'Both fills equal 15 and keep their missing marker; the filled column is narrower than the observed values.';
      body = <><Matrix columns={['input', 'missing marker M', 'completed']} values={[[10, 0, 10], [20, 0, 20], [null, 1, 15], [null, 1, 15]]} missing={[[false, false, false], [false, false, false], [true, false, true], [true, false, true]]} label="Observed median (10 + 20) / 2 = 15" /><NumberLine values={[10, 20]} min={5} max={25} label="Observed values" /><NumberLine values={[10, 20, 15, 15]} min={5} max={25} colors={[ink.A, ink.A, ink.estimated, ink.estimated]} label="Completed column: two filled values (peach) stacked at 15" /></>;
      break;
    case 'D14':
      caption = 'Three recording processes that can produce the same table of gaps. The violet box is what decides whether the switch hides the weight.';
      body = <><MissingnessDrawing /><Table headers={['assumed process', 'what drives M', 'chance of a blank']} rows={[['MCAR', 'nothing in the data', '.2 for every weight cell'], ['MAR', 'recorded station a or b', '.1 or .6'], ['MNAR', 'the unrecorded weight itself', '.1 if w ≤ 15, .6 if w > 15'], ['not applicable', 'a different recorded state', 'not a hidden measurement at all']]} /></>;
      break;
    case 'D15':
      caption = 'Only coordinates observed in both rows are compared. Joined circles are the shared coordinates; hollow circles are missing.';
      body = <DonorView stage="overlap" />;
      break;
    case 'D16':
      caption = 'Rescaled squared distances 7.5, 3 and 12, drawn as their square roots on one axis.';
      body = <DonorView stage="distance" />;
      break;
    case 'D17':
      caption = 'The two selected donors’ target cells get equal weight. Removing a donor’s target or the query’s overlap changes the route, shown in the table.';
      body = <><DonorView /><Table headers={['changed case', 'target cells used', 'estimate']} rows={[['D2 target removed', 'D1 = 100, D3 = 500', 300], ['query shares no coordinate with any donor', 'all observed targets 100, 300, 500', 300], ['every donor target missing', 'none', 'refused: no evidence']]} /></>;
      break;
    case 'D18':
      caption = 'Four training rows reduce to saved medians, means, divisors and a vocabulary. The later row is transformed with those saved values.';
      body = <FittedStateDrawing />;
      break;
    case 'D19':
      caption = 'The small example joins 3 numeric and 3 category coordinates. The penguin pipeline has 4 numeric measurements, so its output has 4 + 3 = 7.';
      body = <><FittedStateDrawing query={[30, null, 9]} label="a" /><RealPreparationView part="drawing" /></>;
      break;
    case 'D20':
      caption = 'Fitting happens once, inside the boundary of training rows. With one indicator per numeric input, the later row also reports which inputs were missing.';
      body = <><FittedStateDrawing query={[30, null, null]} label="a" indicators /><Matrix columns={['fold 0', 'fold 1']} rowLabels={['row 0', 'row 1', 'row 2', 'row 3']} values={[['held out', 'train'], ['train', 'held out'], ['held out', 'train'], ['train', 'held out']]} label="Two folds: each fold fits fresh state from its own training rows" /><Table headers={['operation', 'rows allowed to fit', 'effect of held-out rows on saved arrays']} rows={[['fit inside fold 0', 'rows 1, 3', 'none'], ['fit inside fold 1', 'rows 0, 2', 'none'], ['transform a later row', 'none: reads saved arrays', 'none']]} /></>;
      break;
    case 'D21':
      caption = 'One stratified 258/86 split and one five-neighbour rule. These are counts on this split, not a ranking of scalers in general.';
      body = <><Bars label="Rows in each part of the split" maximum={344} rows={[{ name: 'training rows', value: 258 }, { name: 'held-out rows', value: 86, color: ink.B }]} /><Bars label="Correct predictions out of 86 held-out rows" maximum={86} rows={[{ name: 'majority baseline', value: 38, color: ink.muted }, ...saved.results.map(row => ({ name: row.method, value: row.correct }))]} /><Table caption="Confusion counts: each cell lists predictions as Adelie, Chinstrap, Gentoo" headers={['scaling', 'true Adelie', 'true Chinstrap', 'true Gentoo']} rows={saved.results.map(row => [row.method, ...row.confusion.map(values => values.join(', '))])} /></>;
      break;
    case 'D22':
      caption = 'Row 309 and a copy with its mass erased pass through the same saved arrays; only the mass coordinate differs.';
      body = <><RealPreparationView /><RealPreparationView altered={null} part="drawing" /></>;
      break;
    case 'D23':
      caption = 'Source position, held-out order, true species and the standard model’s prediction are separate columns.';
      body = <Table caption="Held-out rows of the standard-scaling model" headers={['held-out order', 'source row', 'true species', 'prediction']} rows={saved.scaled_inspection.test_source_rows.map((source, i) => [i, source, saved.scaled_inspection.truth[i], saved.scaled_inspection.predictions[i]])} />;
      break;
    default:
      throw Error(`Unknown core drawing ${id}`);
  }
  return <Figure id={id} caption={caption}>{body}</Figure>;
}
