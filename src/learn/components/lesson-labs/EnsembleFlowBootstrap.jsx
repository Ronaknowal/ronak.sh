import { useState } from 'react';
import { bootstrapRows, bootstrapAbsenceLaw, editedBootstrapState } from '../../data/ensemble-bootstrap-flow-models.js';
import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity } from './EnsembleFlowControls.jsx';
import { BootstrapDrawEntry, useBootstrapBags } from './EnsembleFlowBootstrapControls.jsx';
import './ensemble-flow-bootstrap.css';

const bagColors = ['#7fc9ba', '#b2b7e1', '#db96af'];
const mix = '#e8bb60';
const number = value => ensembleNumber(value, 8);
const ids = rows => rows.map(row => `${row.id}${row.position + 1}`).join(', ');

function ResetBags({ reset }) {
  return <button type="button" onClick={reset}>Reset</button>;
}

export function BootstrapDrawFigure() {
  const state = useBootstrapBags();
  const { fits } = editedBootstrapState(state.bags, state.row);
  const fit = fits[state.selectedBag];
  const color = bagColors[state.selectedBag];
  const height = Math.max(372, 82 + fit.occurrences.length * 28);
  return <EnsembleFlowFigure job="D13" title="A draw position retains its original row identity">
    <EnsembleFlowCanvas title={`Bag ${state.selectedBag + 1} routes every ordered draw from its source row`} width={420} height={height}>
      <text x={16} y={24}>Training rows</text>
      <text x={262} y={24} fill={color}>Bag {state.selectedBag + 1} draws</text>
      {bootstrapRows.map((row, index) => <g key={row.id}>
        <rect x={16} y={42 + 50 * index} width={146} height={36} fill="#17171b" stroke="#777780" />
        <text x={26} y={66 + 50 * index}>{row.id} · x={row.x} · y={row.y}</text>
        <text x={170} y={66 + 50 * index} fill={fit.counts[index] ? color : '#92929b'}>×{fit.counts[index]}</text>
      </g>)}
      {fit.occurrences.map(row => {
        const y = 60 + row.position * 28;
        const sourceY = 60 + row.index * 50;
        return <g key={row.position}>
          <path d={`M200,${sourceY} C228,${sourceY} 230,${y} 256,${y}`} stroke={color} fill="none" />
          <path d={`M250,${y - 4} L257,${y} L250,${y + 4}`} stroke={color} fill="none" />
          <rect x={260} y={y - 12} width={146} height={24} fill="#17171b" stroke={color} />
          <text x={270} y={y + 6} fill={color}>#{row.position + 1} → {row.id}, y={row.y}</text>
        </g>;
      })}
      <text x={16} y={height - 12}>Counts A–F: [{fit.counts.join(', ')}] · {fit.occurrences.length} draws</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Bag<select value={state.selectedBag}
        onChange={event => state.setSelectedBag(Number(event.target.value))}>
        {[0, 1, 2].map(index => <option key={index} value={index}>Bag {index + 1}</option>)}
      </select></label>
      <label>Draw example<select value={state.preset}
        onChange={event => state.changePreset(event.target.value)}>
        <option value="repeated">Repeated six-draw samples</option>
        <option value="allRows">Every row appears once</option>
        <option value="smallBags">Three draws per sample</option>
        {state.preset === 'edited' && <option value="edited">Current edited samples</option>}
      </select></label>
      <ResetBags reset={state.reset} />
    </div>
    <p aria-live="polite">Bag {state.selectedBag + 1} contains {fit.occurrences.length} training contributions
      from {fit.counts.filter(count => count > 0).length} distinct rows. Each arrow belongs to one draw position, so the repeated
      identities {fit.occurrences.map(row => row.id).join(', ')} are all kept.</p>
  </EnsembleFlowFigure>;
}

function Leaf({ x, y, width, label, rows, mean, sse, color }) {
  const chunks = [];
  for (let start = 0; start < rows.length; start += 2) chunks.push(rows.slice(start, start + 2));
  return <g>
    <rect x={x} y={y} width={width} height={86 + chunks.length * 24} fill="#17171b" stroke={color} />
    <text x={x + 10} y={y + 24} fill={color}>{label} · {rows.length} draws</text>
    {chunks.map((chunk, index) => <text key={index} x={x + 10} y={y + 50 + index * 24}>
      {chunk.map(row => `${row.id}${row.position + 1}: ${row.y}`).join(' · ')}
    </text>)}
    <text x={x + 10} y={y + 56 + chunks.length * 24}>mean {number(mean)}</text>
    <text x={x + 10} y={y + 80 + chunks.length * 24}>SSE {number(sse)}</text>
  </g>;
}

function BootstrapRegressionPlot({ fit, color }) {
  const px = x => 74 + 64 * x;
  const py = y => 250 - 24 * y;
  return <EnsembleFlowCanvas title="Feature and target positions, multiplicity areas and the fitted mean-leaf rule" width={420} height={336}>
    {[0, 2, 4, 6, 8].map(y => <g key={y}>
      <line x1={74} x2={402} y1={py(y)} y2={py(y)} stroke="#414148" />
      <text x={62} y={py(y) + 5} textAnchor="end">{y}</text>
    </g>)}
    <text x={16} y={24}>target y</text>
    <line x1={74} x2={402} y1={250} y2={250} stroke="#92929b" />
    <line x1={74} x2={74} y1={40} y2={250} stroke="#92929b" />
    {fit.threshold === null ? <line x1={74} x2={402} y1={py(fit.leftMean)} y2={py(fit.leftMean)} stroke={mix} strokeWidth={2} /> : <g>
      <path d={`M74,${py(fit.leftMean)} H${px(fit.threshold)} V${py(fit.rightMean)} H402`} stroke={mix} strokeWidth={2} fill="none" />
      <line x1={px(fit.threshold)} x2={px(fit.threshold)} y1={40} y2={250} stroke={mix} strokeDasharray="5 5" />
      <text x={px(fit.threshold)} y={24} textAnchor="middle" fill={mix}>split {fit.threshold}</text>
    </g>}
    {bootstrapRows.map((row, index) => <g key={row.id}>
      <circle cx={px(row.x)} cy={py(row.y)} r={fit.counts[index] ? 5 * Math.sqrt(fit.counts[index]) : 5}
        fill={fit.counts[index] ? color : '#08080b'} stroke={fit.counts[index] ? color : '#92929b'} />
      <text x={px(row.x)} y={274} textAnchor="middle">{row.x}</text>
      <text x={px(row.x)} y={298} textAnchor="middle" fill={fit.counts[index] ? color : '#92929b'}>{row.id}×{fit.counts[index]}</text>
    </g>)}
    <text x={16} y={274}>x</text>
    <text x={16} y={298}>row</text>
    <text x={232} y={324} textAnchor="middle">feature x and drawn copies</text>
  </EnsembleFlowCanvas>;
}

export function BootstrapFitFigure() {
  const state = useBootstrapBags();
  const fit = editedBootstrapState(state.bags, state.row).fits[state.selectedBag];
  const color = bagColors[state.selectedBag];
  const leafHeight = 86 + 24 * Math.ceil(Math.max(fit.left.length, fit.right.length, 1) / 2);
  return <EnsembleFlowFigure job="D14" title="Every drawn occurrence contributes to its fitted mean leaf">
    <EnsembleFlowCanvas title={`Bag ${state.selectedBag + 1} fitted split and target contributions`} width={420} height={leafHeight + 152}>
      <text x={16} y={24} fill={color}>Bag {state.selectedBag + 1} stump</text>
      {fit.threshold === null ? <>
        <text x={16} y={56}>No legal split → one constant leaf</text>
        <Leaf x={16} y={76} width={388} label="Constant leaf" rows={fit.left} mean={fit.leftMean} sse={fit.leftSSE} color={color} />
      </> : <>
        <rect x={150} y={40} width={120} height={36} fill="#17171b" stroke={color} />
        <text x={210} y={64} textAnchor="middle">x ≤ {fit.threshold}?</text>
        <path d="M180,76 V94 H110 V124 M240,76 V94 H310 V124" stroke={color} fill="none" />
        <text x={130} y={112}>yes</text><text x={276} y={112}>no</text>
        <Leaf x={16} y={126} width={190} label="Left" rows={fit.left} mean={fit.leftMean} sse={fit.leftSSE} color={color} />
        <Leaf x={214} y={126} width={190} label="Right" rows={fit.right} mean={fit.rightMean} sse={fit.rightSSE} color={color} />
      </>}
    </EnsembleFlowCanvas>
    <BootstrapRegressionPlot fit={fit} color={color} />
    <div className="ensemble-flow-controls">
      <BootstrapDrawEntry draws={state.bags[state.selectedBag]} onChange={state.changeDraws}
        selectedBag={state.selectedBag} revision={state.revision} />
      <ResetBags reset={state.reset} />
    </div>
    <p aria-live="polite">Bag {state.selectedBag + 1} [{ids(fit.occurrences)}]: {fit.threshold === null ? 'one constant leaf' : `threshold ${fit.threshold}`},
      fitted mean {number(fit.leftMean)}{fit.threshold !== null && <> / {number(fit.rightMean)}</>},
      total SSE {number(fit.sse)} from all {fit.occurrences.length} draws.
      Circle area grows with multiplicity; a hollow point was not drawn.</p>
    <EnsembleFitTable label="Candidate split squared-error comparison">
      <table><caption>Midpoints between distinct x values; each candidate adds both children's SSE</caption>
        <thead><tr><th>Threshold</th><th>Left SSE</th><th>Right SSE</th><th>Total SSE</th><th>Selected</th></tr></thead>
        <tbody>{fit.candidates.length ? fit.candidates.map(candidate => <tr key={candidate.threshold}>
          <th scope="row">{candidate.threshold}</th><td>{number(candidate.leftSSE)}</td><td>{number(candidate.rightSSE)}</td>
          <td>{number(candidate.leftSSE + candidate.rightSSE)}</td><td>{candidate.threshold === fit.threshold ? 'yes' : 'no'}</td>
        </tr>) : <tr><th scope="row">No legal midpoint</th><td colSpan={4}>One constant leaf; SSE {number(fit.sse)}</td></tr>}</tbody>
      </table>
    </EnsembleFitTable>
  </EnsembleFlowFigure>;
}

export function BootstrapOOBFigure() {
  const state = useBootstrapBags();
  const current = editedBootstrapState(state.bags, state.row);
  const row = bootstrapRows[state.row];
  const eligibleValues = current.eligible.map(index => current.fits[index].predictions[state.row]);
  return <EnsembleFlowFigure job="D15" title="Apply the row-specific exclusion mask before averaging">
    <EnsembleFitTable label="Every row and bag: count, forecast and out-of-bag eligibility">
      <table><caption>Membership in a fit is separate from that fit's forecast</caption>
        <thead><tr><th>Row / target</th>{[0, 1, 2].map(index => <th key={index} style={{ color: bagColors[index] }}>Bag {index + 1}: count / forecast / OOB</th>)}</tr></thead>
        <tbody>{bootstrapRows.map((source, rowIndex) => <tr key={source.id} aria-current={rowIndex === state.row ? 'true' : undefined}>
          <th scope="row">{source.id} · y={source.y}</th>{current.fits.map((fit, index) => <td key={index}>
            {fit.counts[rowIndex]} / {number(fit.predictions[rowIndex])} / {fit.counts[rowIndex] ? 'excluded' : 'eligible'}
          </td>)}
        </tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <EnsembleFlowCanvas title={`${row.id}: only bags that omitted this row connect to its out-of-bag average`} width={420} height={330}>
      <text x={16} y={24}>Row {row.id} at x={row.x}</text>
      {current.fits.map((fit, index) => {
        const y = 66 + index * 64;
        const eligible = fit.counts[state.row] === 0;
        return <g key={index}>
          <text x={16} y={y} fill={bagColors[index]}>Bag {index + 1}: {number(fit.predictions[state.row])}</text>
          <text x={16} y={y + 24}>{fit.counts[state.row]} copies → {eligible ? 'eligible' : 'excluded'}</text>
          {eligible ? <path d={`M190,${y + 18} H206 V124 H236`} fill="none" stroke={bagColors[index]} /> : <>
            <line x1={190} x2={206} y1={y + 10} y2={y + 26} stroke={bagColors[index]} />
            <line x1={190} x2={206} y1={y + 26} y2={y + 10} stroke={bagColors[index]} />
          </>}
        </g>;
      })}
      <rect x={236} y={82} width={170} height={84} fill="#17171b" stroke={mix} />
      <text x={248} y={108} fill={mix}>{current.eligible.length ? `sum ${number(eligibleValues.reduce((sum, value) => sum + value, 0))}` : 'no eligible bag'}</text>
      <text x={248} y={140}>{current.eligible.length ? `÷ ${current.eligible.length} = ${number(current.oobPrediction)}` : 'unavailable'}</text>
      <text x={16} y={270} fill={mix}>All-bag mean, which uses fits on {row.id}:</text>
      <text x={16} y={298} fill={mix}>({current.fits.map(fit => number(fit.predictions[state.row])).join(' + ')}) / 3</text>
      <text x={16} y={322} fill={mix}>= {number(current.ensemblePrediction)}</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Inspect row<select value={state.row} onChange={event => state.setRow(Number(event.target.value))}>
        {bootstrapRows.map((source, index) => <option key={source.id} value={index}>{source.id}: x={source.x}, y={source.y}</option>)}
      </select></label>
      <ResetBags reset={state.reset} />
    </div>
    <p aria-live="polite">{row.id}'s out-of-bag mean is {current.oobPrediction === null ? 'unavailable, because every bag drew this row' :
      `${number(current.oobPrediction)}, from bag${current.eligible.length === 1 ? '' : 's'} ${current.eligible.map(index => index + 1).join(', ')}`}.
      The all-bag mean is {number(current.ensemblePrediction)}. Editing a bag's draws above changes its membership and its fitted rule together.</p>
  </EnsembleFlowFigure>;
}

function LawPlot({ title, values, selected, ymax, xLabel, yLabel, color, integerTicks = false }) {
  const px = index => 66 + 330 * index / (values.length - 1);
  const py = value => 220 - 150 * value / ymax;
  return <EnsembleFlowCanvas title={title} width={420} height={310}>
    <text x={16} y={24}>{title}</text>
    {[0, ymax / 2, ymax].map(value => <g key={value}>
      <line x1={66} x2={396} y1={py(value)} y2={py(value)} stroke="#414148" />
      <text x={54} y={py(value) + 5} textAnchor="end">{number(value)}</text>
    </g>)}
    <text x={66} y={52}>{yLabel}</text>
    <line x1={66} x2={66} y1={64} y2={220} stroke="#92929b" />
    <line x1={66} x2={396} y1={220} y2={220} stroke="#92929b" />
    <path d={values.map((value, index) => `${index ? 'L' : 'M'}${px(index)},${py(value)}`).join(' ')} stroke={color} fill="none" />
    {values.map((value, index) => integerTicks ? <circle key={index} cx={px(index)} cy={py(value)} r={2} fill={color} /> : null)}
    {[0, Math.floor((values.length - 1) / 2), values.length - 1].map(index => <g key={index}>
      <line x1={px(index)} x2={px(index)} y1={220} y2={227} stroke="#92929b" />
      <text x={px(index)} y={248} textAnchor="middle">{index + 1}</text>
    </g>)}
    <line x1={px(selected - 1)} x2={px(selected - 1)} y1={64} y2={220} stroke={mix} strokeDasharray="4 4" />
    <circle cx={px(selected - 1)} cy={py(values[selected - 1])} r={5} fill={mix} />
    <text x={231} y={274} textAnchor="middle">{xLabel}</text>
    <text x={231} y={300} textAnchor="middle" fill={mix}>at {selected}: {number(values[selected - 1])}</text>
  </EnsembleFlowCanvas>;
}

export function BootstrapAbsenceFigure() {
  const [drawCount, setDrawCount] = useState(6);
  const [bagCount, setBagCount] = useState(3);
  const [revision, setRevision] = useState(0);
  const law = bootstrapAbsenceLaw(drawCount, bagCount);
  const laws = Array.from({ length: 12 }, (_, index) => bootstrapAbsenceLaw(index + 1, bagCount));
  const noEligible = Array.from({ length: 50 }, (_, index) => bootstrapAbsenceLaw(drawCount, index + 1).noEligible);
  return <EnsembleFlowFigure job="D16" title="Three sampling quantities have different units and denominators">
    <LawPlot title="A named row absent from one bag" values={laws.map(row => row.absence)} selected={drawCount}
      ymax={1} xLabel="draws per bag m" yLabel="probability q" color={bagColors[0]} integerTicks />
    <LawPlot title="Expected distinct rows in one bag" values={laws.map(row => row.expectedDistinct)} selected={drawCount}
      ymax={6} xLabel="draws per bag m" yLabel="expected count" color={bagColors[1]} integerTicks />
    <LawPlot title="No bag omits a named row" values={noEligible} selected={bagCount}
      ymax={1} xLabel="independent bags B" yLabel="probability (1 − q)ᴮ" color={bagColors[2]} />
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Draws per bag m" value={drawCount} onChange={setDrawCount} min={1} max={12} integer revision={revision} />
      <EnsembleQuantity label="Independent bags B" value={bagCount} onChange={setBagCount} min={1} max={50} integer revision={revision} />
      <button type="button" onClick={() => { setDrawCount(6); setBagCount(3); setRevision(value => value + 1); }}>Reset</button>
    </div>
    <p aria-live="polite">With n = 6 rows, absence q = 5<sup>{drawCount}</sup>/6<sup>{drawCount}</sup> = {law.numerator}/{law.denominator} = {number(law.absence)}.
      Expected distinct rows 6(1 − q) = {number(law.expectedDistinct)}.
      No out-of-bag bag across {bagCount} independent bags: (1 − q)<sup>{bagCount}</sup> = {number(law.noEligible)}.
      These probabilities describe independently drawn bags, not the three edited bags above.</p>
  </EnsembleFlowFigure>;
}
