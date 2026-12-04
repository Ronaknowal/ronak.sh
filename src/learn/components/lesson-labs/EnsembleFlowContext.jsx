import { useState } from 'react';
import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { ensembleContextProducts, ensembleTypedScore, printedContextTheta, printedOOFTheta, printedOOFQueries } from '../../data/ensemble-context-flow-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity } from './EnsembleFlowControls.jsx';
import './ensemble-flow-context.css';

const aColour = '#7fc9ba', bColour = '#b2b7e1', amber = '#e8bb60';
const n = x => ensembleNumber(x, 9);

function Value({ x, y, label, value, colour = amber, width = 110 }) {
  return <g>
    <text x={x} y={y - 26} fill={colour}>{label}</text>
    <rect x={x} y={y - 19} width={width} height={38} fill="#17171b" stroke={colour} />
    <text x={x + 10} y={y + 6}>{typeof value === 'string' ? value : n(value)}</text>
  </g>;
}

function Node({ x, y, symbol, colour = amber }) {
  return <g><circle cx={x} cy={y} r={18} fill="#17171b" stroke={colour} /><text x={x} y={y + 6} textAnchor="middle" fill={colour}>{symbol}</text></g>;
}

function Line({ d, colour = amber, head }) {
  const [x, y, direction] = head;
  const path = direction === 'down' ? `M${x - 4},${y - 6} L${x},${y} L${x + 4},${y - 6}` : direction === 'left' ? `M${x + 6},${y - 4} L${x},${y} L${x + 6},${y + 4}` : `M${x - 6},${y - 4} L${x},${y} L${x - 6},${y + 4}`;
  return <g stroke={colour} fill="none"><path d={d} /><path d={path} /></g>;
}

// Two inputs, each multiplied by its weight, summed (with an optional third
// input) and passed through an optional output link.
function ProductDrawing({ title, rows, extra, link, output }) {
  const rowY = index => 84 + index * 118;
  const sumY = extra ? 352 : 290;
  const leftEnd = link ? link.x - 18 : 342;
  return <EnsembleFlowCanvas title={title} width={420} height={sumY + 72}>
    {rows.map((row, index) => {
      const y = rowY(index);
      return <g key={index}>
        <Value x={16} y={y} label={row.label} value={row.value} colour={row.colour} />
        <Line d={`M126,${y} H150`} colour={row.colour} head={[150, y, 'right']} />
        <Node x={170} y={y} symbol="×" colour={row.colour} />
        <text x={170} y={y + 44} textAnchor="middle" fill={row.colour}>{row.weightLabel}</text>
        <Line d={`M188,${y} H212`} colour={row.colour} head={[212, y, 'right']} />
        <Value x={214} y={y} label={row.productLabel} value={row.product} colour={row.colour} />
        <path d={`M324,${y} H360`} stroke={row.colour} fill="none" />
      </g>;
    })}
    {extra && <>
      <Value x={214} y={300} label={extra.label} value={extra.value} />
      <path d="M324,300 H360" stroke={amber} fill="none" />
    </>}
    <Line d={`M360,${rowY(0)} V${sumY - 18}`} head={[360, sumY - 18, 'down']} />
    <Node x={360} y={sumY} symbol="Σ" />
    {link && <>
      <Line d={`M342,${sumY} H${link.x + 18}`} head={[link.x + 18, sumY, 'left']} />
      <Node x={link.x} y={sumY} symbol={link.symbol} />
      <text x={link.x} y={sumY + 44} textAnchor="middle">{link.label}</text>
    </>}
    <Line d={`M${leftEnd},${sumY} H140`} head={[140, sumY, 'left']} />
    <Value x={16} y={sumY} label={output.label} value={output.value} width={124} />
  </EnsembleFlowCanvas>;
}

export function ContextProductFigure() {
  const [a, setA] = useState(.2), [b, setB] = useState(.8), [z, setZ] = useState(0), [revision, setRevision] = useState(0);
  const s = ensembleContextProducts(a, b, z);
  return <EnsembleFlowFigure job="D42" title="Make context change a member's coefficient through product inputs">
    <ProductDrawing title="Weights 1 − z and z multiply the A and B forecasts; the products add to the context-dependent output" rows={[
      { label: 'A forecast', value: a, colour: aColour, weightLabel: `1 − z = ${n(s.weights[0])}`, productLabel: '(1 − z)·A', product: s.products[0] },
      { label: 'B forecast', value: b, colour: bColour, weightLabel: `z = ${n(s.weights[1])}`, productLabel: 'z·B', product: s.products[1] }
    ]} output={{ label: 'output', value: s.desired }} />
    <div className="ensemble-flow-controls"><EnsembleQuantity label="A forecast" value={a} onChange={setA} min={0} max={1} revision={revision} />
      <EnsembleQuantity label="B forecast" value={b} onChange={setB} min={0} max={1} revision={revision} />
      <EnsembleQuantity label="Context z" value={z} onChange={setZ} min={0} max={1} revision={revision} />
      <button type="button" onClick={() => { setA(.2); setB(.8); setZ(0); setRevision(x => x + 1); }}>Reset</button></div>
    <p aria-live="polite">The products {n(s.products[0])} and {n(s.products[1])} sum to {n(s.desired)}. The output's slope on A is {n(1 - z)} and on B is {n(z)}, so both slopes move with z.
      The eight-row additive fit instead keeps slopes .5 and .5 at every z and here predicts {n(s.additive)}.</p>
    <p>The twelve-row penalized fit learns θ = [{printedContextTheta.map(n).join(', ')}] for the columns [1, (1 − z)a, z·b]. At the current inputs its forecast is {n(printedContextTheta[0])} + {n(s.learnedProducts[0])} + {n(s.learnedProducts[1])} = {n(s.learned)}, with effective slopes {n(s.learnedSlopes[0])} on A and {n(s.learnedSlopes[1])} on B.</p>
  </EnsembleFlowFigure>;
}

export function TypedScoreLinkFigure() {
  const fixed = ensembleTypedScore();
  return <EnsembleFlowFigure job="D43" title="Keep a probability and a margin typed through their score products and output link">
    <ProductDrawing title="Probability .8 times 2 and margin 2 times .5, plus intercept −1, give score 1.6 and sigmoid .832018" rows={[
      { label: 'probability', value: .8, colour: aColour, weightLabel: `β = ${n(fixed.theta[1])}`, productLabel: 'score part', product: fixed.products[0] },
      { label: 'margin', value: 2, colour: bColour, weightLabel: `β = ${n(fixed.theta[2])}`, productLabel: 'score part', product: fixed.products[1] }
    ]} extra={{ label: 'intercept', value: fixed.theta[0] }} link={{ x: 250, symbol: 'σ', label: `score ${n(fixed.score)}` }}
      output={{ label: 'P(class 1)', value: fixed.probability }} />
    <EnsembleFitTable label="Recorded changed queries through the learned out-of-fold score">
      <table><caption>Learned θ = [{printedOOFTheta.map(n).join(', ')}] reads the probability columns [line P(1), bayes P(1)]</caption>
        <thead><tr><th>Raw query</th><th>Probability columns</th><th>θ₀ + products</th><th>Score</th><th>σ(score)</th></tr></thead>
        <tbody>{printedOOFQueries.map((query, index) => {
          const t = ensembleTypedScore(query.columns, printedOOFTheta);
          return <tr key={index}><th scope="row">[{query.raw.join(', ')}]</th><td>[{query.columns.map(n).join(', ')}]</td>
            <td>{n(printedOOFTheta[0])} + {n(t.products[0])} + {n(t.products[1])}</td><td>{n(t.score)}</td><td>{n(t.probability)}</td></tr>;
        })}</tbody>
      </table>
    </EnsembleFitTable>
  </EnsembleFlowFigure>;
}
