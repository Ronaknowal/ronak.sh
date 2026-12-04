import { useState } from 'react';
import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { calibrationGroups, savedMapCell, savedMapLabels, thresholdActionState, probabilityColour } from '../../data/ensemble-probability-flow-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas, EnsembleFlowSteps } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity } from './EnsembleFlowControls.jsx';
import './ensemble-flow-probability.css';

const memberA = '#7fc9ba', memberB = '#b2b7e1', amber = '#e8bb60';
const number = value => ensembleNumber(value, 8);
const ruleNames = { forecastA: 'A', forecastB: 'B', average: 'mean' };
const colours = { forecastA: memberA, forecastB: memberB, average: amber };
const short = value => String(value).replace(/^0\./, '.');

export function ExactCalibrationLawFigure() {
  const state = calibrationGroups();
  const groupTop = index => 40 + index * 58;
  return <EnsembleFlowFigure job="D36" title="The mean changes which equally likely states share a forecast">
    <EnsembleFlowCanvas title="Four signal states of mass one quarter; A's forecast is set by the row and B's by the column" width={420} height={436}>
      <text x={180} y={24} textAnchor="middle" fill={memberB}>B says .25</text>
      <text x={340} y={24} textAnchor="middle" fill={memberB}>B says .75</text>
      {state.cases.map((row, index) => {
        const x = 104 + (index % 2) * 160, y = 40 + Math.floor(index / 2) * 170;
        return <g key={row.id}>
          <rect x={x} y={y} width={150} height={150} fill="#17171b" stroke="#92929b" />
          <text x={x + 12} y={y + 26}>{row.id} · mass 1/4</text>
          <text x={x + 12} y={y + 56}>chance {short(row.trueChance)}</text>
          <text x={x + 12} y={y + 86} fill={amber}>mean says {short(row.average)}</text>
          <rect x={x + 12} y={y + 108} width={126} height={18} fill="#25252b" />
          <rect x={x + 12} y={y + 108} width={126 * row.trueChance} height={18} fill={amber} />
        </g>;
      })}
      <text x={16} y={120} fill={memberA}>A says</text><text x={16} y={144} fill={memberA}>.25</text>
      <text x={16} y={290} fill={memberA}>A says</text><text x={16} y={314} fill={memberA}>.75</text>
      <text x={16} y={410}>bar: true event chance, 0 to 1</text>
    </EnsembleFlowCanvas>
    <EnsembleFlowCanvas title="Each forecast group pools its states' masses and averages their true event chances" width={420} height={groupTop(state.groups.length) + 6}>
      <text x={16} y={24}>equal forecasts → pooled chance</text>
      {state.groups.map((group, index) => {
        const y = groupTop(index) + 24;
        return <g key={`${group.rule}-${group.forecast}`}>
          <text x={16} y={y} fill={colours[group.rule]}>{ruleNames[group.rule]} {short(group.forecast)}</text>
          {group.members.map((row, position) => <g key={row.id}>
            <rect x={112 + position * 50} y={y - 19} width={44} height={26} fill="#17171b" stroke={colours[group.rule]} />
            <text x={134 + position * 50} y={y} textAnchor="middle">{row.id}</text>
          </g>)}
          <text x={404} y={y} textAnchor="end" fill={group.calibrated ? '#ededf0' : amber}>{group.calibrated ? 'matches' : 'differs'}</text>
          <text x={32} y={y + 24} fill="#a5a5ae">chance ({group.members.map(row => short(row.trueChance)).join(' + ')})/{group.members.length} = {short(group.chance)}</text>
        </g>;
      })}
    </EnsembleFlowCanvas>
    <EnsembleFitTable label="Exact law: calibration groups and risks"><table><caption>One exact distribution, three grouping rules</caption><thead><tr><th>Rule</th><th>Forecast</th><th>States</th><th>Group mass</th><th>True chance</th><th>Calibrated?</th></tr></thead>
      <tbody>{state.groups.map(group => <tr key={`${group.rule}-${group.forecast}`}><th scope="row" style={{ color: colours[group.rule] }}>{ruleNames[group.rule]}</th><td>{group.forecast}</td><td>{group.members.map(row => row.id).join(', ')}</td><td>{group.mass}</td><td>{group.chance}</td><td>{group.calibrated ? 'yes' : 'no'}</td></tr>)}</tbody>
    </table></EnsembleFitTable>
    <p>Expected Brier risk: A {state.risk.forecastA} = 3/16, B {state.risk.forecastB} = 3/16, mean {state.risk.average} = 5/32.
      Each state contributes mass × [chance × (1 − forecast)² + (1 − chance) × forecast²], covering both possible outcomes.</p>
  </EnsembleFlowFigure>;
}

export function SavedProbabilityFieldFigure() {
  const [model, setModel] = useState('stack');
  const [horizontal, setHorizontal] = useState(16);
  const [vertical, setVertical] = useState(12);
  const [revision, setRevision] = useState(0);
  const state = savedMapCell(model, horizontal, vertical);
  const scale = 340 / 3;
  const px = value => 64 + (value + 1.5) * scale;
  const py = value => 380 - (value + 1.5) * scale;
  const half = scale * 3 / 48;
  return <EnsembleFlowFigure job="D37" title="Read an observed cell from five saved probability fields, without retraining">
    <EnsembleFlowCanvas title={`${savedMapLabels[model]}: saved 25 by 25 probability field, 72 test points and the selected cell`} width={420} height={500}>
      <text x={16} y={24}>x₂</text>
      {state.selected.probabilities.map((probability, index) => {
        const column = index % 25, row = Math.floor(index / 25), x = px(state.map.coordinates[column]), y = py(state.map.coordinates[row]);
        const left = Math.max(64, x - half), top = Math.max(40, y - half);
        return <rect key={index} x={left} y={top} width={Math.min(404, x + half) - left} height={Math.min(380, y + half) - top}
          fill={probabilityColour(probability)} data-probability={probability} data-grid-index={index} />;
      })}
      {state.map.testPoints.map((point, index) => <circle key={index} cx={px(point.x)} cy={py(point.y)} r={3.5}
        fill={point.label ? amber : '#17171b'} stroke={point.label ? '#17171b' : 'white'} strokeWidth={1.2} data-test-row={index} data-class={point.label} />)}
      <path d={`M${px(state.x) - 8},${py(state.y)} H${px(state.x) + 8} M${px(state.x)},${py(state.y) - 8} V${py(state.y) + 8}`} stroke="white" strokeWidth={2.5} />
      <path d="M64,40 V380 H404" stroke="white" fill="none" />
      {[-1.5, 0, 1.5].map(value => <g key={value}>
        <text x={px(value)} y={404} textAnchor="middle">{value}</text>{value > -1.5 && <text x={56} y={py(value) + 6} textAnchor="end">{value}</text>}
      </g>)}
      <text x={150} y={404} textAnchor="middle">x₁</text>
      <text x={16} y={440}>P(class 1)</text>
      {[0, .25, .5, .75, 1].map((probability, index) => <g key={probability}><rect x={110 + index * 60} y={426} width={52} height={18} fill={probabilityColour(probability)} />
        <text x={136 + index * 60} y={470} textAnchor="middle">{short(probability)}</text></g>)}
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls"><label>Saved model<select value={model} onChange={event => setModel(event.target.value)}>{Object.entries(savedMapLabels).map(([name, label]) => <option key={name} value={name}>{label}</option>)}</select></label>
      <EnsembleQuantity label="Grid column" value={horizontal} onChange={setHorizontal} min={0} max={24} integer revision={revision} />
      <EnsembleQuantity label="Grid row" value={vertical} onChange={setVertical} min={0} max={24} integer revision={revision} />
      <button type="button" onClick={() => { setModel('stack'); setHorizontal(16); setVertical(12); setRevision(value => value + 1); }}>Reset</button></div>
    <p aria-live="polite">Cell [{horizontal}, {vertical}] is at x₁ = {state.x}, x₂ = {state.y}; {savedMapLabels[model]} saved P(class 1) = {number(state.probability)}, so an equal-cost decision gives {state.probability > .5 ? 'class 1' : 'class 0'} (a tie gives class 0).</p>
    <p>Each cell shows the saved probability at its grid centre. Hollow points are test class 0, amber points test class 1, and the white cross marks the selected cell.
      The colour scale stays 0–1 for every model, and nothing is estimated between grid points.</p>
    <EnsembleFitTable label="All five saved model reports at this cell"><table><caption>The same cell in all five fields, with each model's saved validation and test scores</caption><thead><tr><th>Rule</th><th>P(1) at cell</th><th>Validation log loss</th><th>Test log loss</th><th>Test Brier</th></tr></thead>
      <tbody>{state.comparisons.map(row => <tr key={row.model}><th scope="row">{savedMapLabels[row.model]}</th><td>{number(row.probability)}</td><td>{number(row.report.validationLogLoss)}</td><td>{number(row.report.testLogLoss)}</td><td>{number(row.report.testBrier)}</td></tr>)}</tbody>
    </table></EnsembleFitTable>
  </EnsembleFlowFigure>;
}

export function ThresholdCostFigure() {
  const [threshold, setThreshold] = useState(.3);
  const [missedCost, setMissedCost] = useState(4);
  const [revision, setRevision] = useState(0);
  const state = thresholdActionState(threshold, missedCost);
  const px = probability => 120 + probability * 280;
  const rowY = index => 112 + index * 58;
  return <EnsembleFlowFigure job="D38" title="The same probability ties cause actual actions and different error costs">
    <EnsembleFlowCanvas title="Four scores and targets, an inclusive threshold and each row's action and cost" width={420} height={340}>
      <text x={16} y={24}>act when p ≥ t ▼</text>
      <path d="M120,58 H400" stroke="#92929b" />
      {[0, .3, .5, .9, 1].map(value => <g key={value}><path d={`M${px(value)},53 V63`} stroke="#92929b" /><text x={px(value)} y={86} textAnchor="middle">{short(value)}</text></g>)}
      <path d={`M${px(threshold) - 6},40 L${px(threshold) + 6},40 L${px(threshold)},52 Z`} fill="white" />
      <path d={`M${px(threshold)},94 V${rowY(3) + 16}`} stroke="white" strokeDasharray="5 4" />
      {state.rows.map((row, index) => <g key={row.id}>
        <text x={16} y={rowY(index) - 4}>y={row.target}</text>
        <text x={16} y={rowY(index) + 18} fill={row.positive ? memberA : memberB}>{row.outcome.toUpperCase()} {number(row.cost)}</text>
        <path d={`M${px(row.probability) + 9},${rowY(index)} H404`} stroke={row.positive ? memberA : memberB} />
        <circle cx={px(row.probability)} cy={rowY(index)} r={7} fill={row.target ? amber : '#17171b'} stroke={row.target ? amber : 'white'} />
      </g>)}
      <text x={16} y={330}>FP {state.counts.fp} × 1 + FN {state.counts.fn} × {number(missedCost)} = {number(state.cost)}</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Threshold t" value={threshold} onChange={setThreshold} min={0} max={1} step={.05} revision={revision} />
      <EnsembleQuantity label="Missed-event cost" value={missedCost} onChange={setMissedCost} min={0} max={10} step={.5} revision={revision} />
      <button type="button" onClick={() => { setThreshold(.3); setMissedCost(4); setRevision(value => value + 1); }}>Reset</button>
    </div>
    <p aria-live="polite">TN {state.counts.tn}, FP {state.counts.fp}, FN {state.counts.fn}, TP {state.counts.tp}; total cost {number(state.cost)}.
      At t = .3 both equal .3 scores are acted on. Changing the cost changes the decision criterion; it does not refit or calibrate the scores.</p>
    <EnsembleFitTable label="Confusion matrix for the current threshold"><table><caption>True classes by row, actions by column</caption><thead><tr><th>Truth</th><th>Wait (0)</th><th>Act (1)</th></tr></thead>
      <tbody><tr><th scope="row">True 0</th><td>{state.counts.tn}</td><td>{state.counts.fp}</td></tr><tr><th scope="row">True 1</th><td>{state.counts.fn}</td><td>{state.counts.tp}</td></tr></tbody>
    </table></EnsembleFitTable>
    <p>Calibration and threshold choice each need their own rows. In the 96-row blend program, the twelve calibration rows (IDs 5, 13, …, 93) teach the link and the 24 evaluation rows only assess it:</p>
    <EnsembleFlowSteps label="Calibration on its own rows" steps={[
      { title: 'Frozen whole-rule scores', lines: ['score s and target y on the 12 calibration rows', 'design D = [1, s]; base and meta arrays stay fixed'], color: memberB },
      { title: 'Fit the link θ', lines: ['mean log loss + .01‖θ‖²/2', 'intercept and slope both penalized'], color: amber },
      { title: 'Assess on 24 evaluation rows', lines: ['σ(θ₀ + θ₁s) → probability quality', 'their targets never enter θ'], color: memberA }
    ]} />
  </EnsembleFlowFigure>;
}
