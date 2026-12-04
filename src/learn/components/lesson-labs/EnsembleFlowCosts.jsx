import { useState } from 'react';
import { ensembleFitWork, ensembleServingPath } from '../../data/ensemble-cost-flow-models.js';
import { EnsembleFlowFigure, EnsembleFlowCanvas } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity, EnsembleVectorEntry } from './EnsembleFlowControls.jsx';
import './ensemble-flow-costs.css';

const hues = ['#7fc9ba', '#b2b7e1', '#db96af', '#80b3e8', '#d8aece'];
const amber = '#e8bb60';
const memberName = index => String.fromCharCode(65 + index);
const superscript = text => String(text).replace(/\^(-?\d+)/, (_, power) => power.split('').map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join(''));

export function FittingWorkFigure() {
  const [bases, setBases] = useState(3), [folds, setFolds] = useState(3), [rows, setRows] = useState(216), [revision, setRevision] = useState(0);
  const state = ensembleFitWork(bases, folds, rows);
  const pitch = 300 / folds;
  const labelled = pitch >= 42;
  const rowPitch = 34;
  const gridTop = labelled ? 72 : 52;
  const gridBottom = gridTop + bases * rowPitch;
  const height = gridBottom + 92;
  return <EnsembleFlowFigure job="D39" title="Count each fit and its permitted training rows">
    <EnsembleFlowCanvas width={420} height={height} title={`${bases} bases by ${folds} folds of fresh fits, then ${bases} full refits`}>
      {Array.from({ length: folds }, (_, fold) => <g key={fold}>
        <text x={104 + fold * pitch + pitch / 2 - 2} y={24} textAnchor="middle">{fold + 1}</text>
        {labelled && <text x={104 + fold * pitch + pitch / 2 - 2} y={50} textAnchor="middle" fill="#a5a5ae">−{state.heldCounts[fold]}</text>}
      </g>)}
      <text x={16} y={24}>fold</text>
      {labelled && <text x={16} y={50} fill="#a5a5ae">held</text>}
      {Array.from({ length: bases }, (_, base) => <g key={base}>
        <text x={16} y={gridTop + base * rowPitch + 20} fill={hues[base % hues.length]}>base {memberName(base)}</text>
        {state.trainingCounts.map((count, fold) => <g key={fold}>
          <rect x={104 + fold * pitch} y={gridTop + base * rowPitch} width={pitch - 4} height={rowPitch - 6} fill="#17171b" stroke={hues[base % hues.length]} />
          {labelled && <text x={104 + fold * pitch + pitch / 2 - 2} y={gridTop + base * rowPitch + 20} textAnchor="middle">{count}</text>}
        </g>)}
      </g>)}
      <path d={`M16,${gridBottom + 14} H404`} stroke="#55555e" />
      <text x={16} y={gridBottom + 44}>then refit</text>
      {Array.from({ length: bases }, (_, base) => <g key={base}>
        <circle cx={120 + base * 29} cy={gridBottom + 38} r={12} fill="#17171b" stroke={hues[base % hues.length]} />
        <text x={120 + base * 29} y={gridBottom + 44} textAnchor="middle" fill={hues[base % hues.length]}>{memberName(base)}</text>
      </g>)}
      <text x={16} y={gridBottom + 80}>each refit reads all {rows} rows</text>
    </EnsembleFlowCanvas>
    <p>Each cell is one fresh base fit; {labelled ? 'its number is the rows it trains on, n minus that fold\'s held rows' : `fold fits train on ${[...new Set(state.trainingCounts)].join(' or ')} rows`}. Only the circled full refits are served.</p>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Bases B" value={bases} onChange={setBases} min={1} max={10} integer revision={revision} />
      <EnsembleQuantity label="Folds K" value={folds} onChange={setFolds} min={2} max={Math.min(10, rows)} integer revision={revision} />
      <EnsembleQuantity label="Training rows n" value={rows} onChange={setRows} min={10} max={1000} integer revision={revision} />
      <button type="button" onClick={() => { setBases(3); setFolds(3); setRows(216); setRevision(x => x + 1); }}>Reset</button>
    </div>
    <p aria-live="polite">{state.foldFits} fold fits, {state.fullFits} full refits and 1 meta fit. Fold fits use {state.foldRowWork} rows in total and refits {state.fullRowWork}, so base training reads {state.baseRowWork} rows; the meta fit is extra.
      Held counts [{state.heldCounts.join(', ')}] add up to {rows}.</p>
  </EnsembleFlowFigure>;
}

export function ServingDependencyFigure() {
  const [latencies, setLatencies] = useState([1, 8, 15]), [mode, setMode] = useState('sequential'), [revision, setRevision] = useState(0);
  const state = ensembleServingPath(latencies, mode);
  const x0 = 110, width = 250, rowY = index => 70 + index * 50;
  const metaX = x0 + width * state.metaOffset;
  return <EnsembleFlowFigure job="D40" title="Wait for the required member outputs before the meta operation">
    <EnsembleFlowCanvas width={420} height={330} title={`Hypothetical ${mode} timeline: three base outputs, a join, then a one-unit meta step`}>
      <text x={x0} y={30} textAnchor="middle">0</text>
      <text x={x0 + width} y={30} textAnchor="middle">{superscript(state.total.text)}</text>
      <line x1={x0} y1={40} x2={x0 + width} y2={40} stroke="#aaaab2" />
      {state.branches.map(branch => {
        const x = x0 + branch.offset * width, end = x + branch.width * width, y = rowY(branch.index);
        return <g key={branch.index}>
          <text x={16} y={y + 6} fill={hues[branch.index]}>base {memberName(branch.index)}</text>
          {branch.width > 0 && <rect x={x} y={y - 12} width={branch.width * width} height={24} fill={hues[branch.index]} />}
          <circle cx={end} cy={y} r={4} fill={hues[branch.index]} stroke="#17171b" />
          <path d={`M${end},${y} V${y + 18} H388 V212`} fill="none" stroke={hues[branch.index]} />
        </g>;
      })}
      <circle cx={388} cy={222} r={9} stroke={amber} fill="#17171b" />
      <text x={372} y={228} textAnchor="end">join</text>
      <path d={`M388,231 V244 H${metaX} V254`} stroke={amber} fill="none" />
      <text x={16} y={276} fill={amber}>meta</text>
      {state.metaWidth > 0 && <rect x={metaX} y={256} width={width * state.metaWidth} height={24} fill={amber} />}
      <text x={16} y={318}>bar = time · dot = output ready</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleVectorEntry label="Latencies A, B, C" values={latencies} onChange={setLatencies} min={0} max={Number.MAX_VALUE} revision={revision} />
      <label>Execution<select value={mode} onChange={e => setMode(e.target.value)}>
        <option value="sequential">One base after another</option><option value="parallel">Ideal parallel bases</option>
      </select></label>
      <button type="button" onClick={() => { setLatencies([1, 8, 15]); setMode('sequential'); setRevision(x => x + 1); }}>Reset</button>
    </div>
    <p aria-live="polite">Hypothetical units. Sequential: sum + 1 = {superscript(state.sequential.text)}; ideal parallel: max + 1 = {superscript(state.parallel.text)}; this mode totals {superscript(state.total.text)}.
      A 20-unit budget is {state.budgets[0].within ? 'met' : 'exceeded'} and a 50-unit budget {state.budgets[1].within ? 'met' : 'exceeded'}. All three outputs stay required; scheduling and transfer overhead are not modelled.</p>
  </EnsembleFlowFigure>;
}
