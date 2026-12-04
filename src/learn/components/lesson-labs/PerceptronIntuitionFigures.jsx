import { batchNeuronExample, evaluateBatchNeuronExample, neuronOutputShares, perceptronUpdateExample } from '../../data/perceptron-intuition.js';
import { useId } from 'react';
import { Canvas, ink, Label, Markers, textWidth } from './PerceptronCanvas.jsx';
import './perceptron-intuition.css';

const number = value => Number(value.toFixed(4)).toString().replace('-', '−');

// §2: one mistaken row and the correction it supplies.
export function MistakeCorrectionFigure() {
  const model = perceptronUpdateExample();
  const rows = [
    ['current', 'Current parameters', [...model.weights, model.bias]],
    ['added', '+ half of (x₁, x₂, 1) = (1, 2, 1) × 0.5', [.5, 1, .5]],
    ['updated', '= updated parameters', [...model.nextWeights, model.nextBias]],
  ];
  return <figure className="neuron-intuition" id="neuron-mistake-correction" data-figure="mistake-correction">
    <div className="neuron-update-rows">
      <div className="neuron-update-row neuron-update-head" aria-hidden="true"><span /><div><small>w₁</small><small>w₂</small><small>bias b</small></div></div>
      {rows.map(([kind, label, values]) => <div className={`neuron-update-row is-${kind}`} key={kind}>
        <strong>{label}</strong><div>{values.map((value, i) => <span key={i} aria-label={`${['w₁', 'w₂', 'bias'][i]} ${number(value)}`}>{number(value)}</span>)}</div>
      </div>)}
    </div>
    <p className="neuron-calculation">Score of (1, 2) before: (−1)(1) + 0(2) + 0 = <strong>−1</strong> (wrong sign for label +1). After: (−0.5)(1) + 1(2) + 0.5 = <strong>{number(model.after)}</strong>.</p>
  </figure>;
}

// §3: the batch rule as one dot product: row 1 of X meets row 1 of W (column 1 of Wᵀ);
// their products and the bias land in cell (1, 1) of Z.
function RowDotRow() {
  const id = useId();
  const { inputs, weights, biases } = batchNeuronExample, Z = evaluateBatchNeuronExample();
  const xRow = inputs[0], wRow = weights[0], products = xRow.map((v, i) => v * wRow[i]);
  const productText = products.map((p, i) => `${xRow[i] < 0 ? `(${number(xRow[i])})` : number(xRow[i])} × ${wRow[i] < 0 ? `(${number(wRow[i])})` : number(wRow[i])} = ${number(p)}`);
  const sumText = `${products.map(number).join(' + ')} + (${number(biases[0])}) = ${number(Z[0][0])}`;
  const layout = (width, fs) => {
    const cw = 3.2 * fs, ch = 1.7 * fs, pad = 0.6 * fs;
    const pw = Math.max(...productText.map(t => textWidth(t, fs))) + 2 * pad;
    const top = 1.9 * fs, y1 = top, y2 = y1 + ch + 3 * fs, y3 = y2 + ch + 2.2 * fs, y4 = y3 + ch + 2.6 * fs;
    return { cw, ch, pad, pw, y1, y2, y3, y4, height: y4 + 2 * ch + 0.8 * fs };
  };
  const label = `Row 1 of X, (${xRow.map(number).join(', ')}), meets row 1 of W, (${wRow.map(number).join(', ')}): the products ${products.map(number).join(' and ')} plus the bias ${number(biases[0])} give ${number(Z[0][0])}, which lands in row 1, column 1 of Z.`;
  return <Canvas maxWidth={520} label={label} height={(width, fs) => layout(width, fs).height}>{({ width, fs }) => {
    const L = layout(width, fs), mid = width / 2;
    const xLeft = Math.max(0.4 * fs, mid - 1.2 * fs - 2 * L.cw - 1.5 * fs), wLeft = Math.min(width - 2 * L.cw - 0.4 * fs, mid + 1.2 * fs + 1.5 * fs);
    const cell = (x, y, text, stroke, fill, key, strong) => <g key={key}><rect x={x} y={y} width={L.cw} height={L.ch} fill={fill} stroke={stroke} strokeWidth={strong ? 2.5 : 1.4} />
      <Label x={x + L.cw / 2} y={y + L.ch / 2 + 0.33 * fs} anchor="middle" fill={stroke}>{text}</Label></g>;
    const pGap = 0.8 * fs, pTotal = 2 * L.pw + pGap, pLeft = Math.max(0.2 * fs, mid - pTotal / 2);
    const pBox = i => ({ x: pLeft + i * (L.pw + pGap), y: L.y2 });
    const sumW = textWidth(sumText, fs) + 2 * L.pad, sumX = Math.max(0.2 * fs, mid - sumW / 2);
    const zLeft = mid - L.cw;
    return <>
      <Markers id={id} />
      <Label x={xLeft} y={L.y1 - 0.45 * fs} fill={ink.data}>X row 1</Label>
      <Label x={wLeft + 2 * L.cw} y={L.y1 - 0.45 * fs} anchor="end" fill={ink.param}>W row 1</Label>
      {xRow.map((v, i) => cell(xLeft + i * L.cw, L.y1, number(v), ink.data, ink.dataFill, `x${i}`, true))}
      {wRow.map((v, i) => cell(wLeft + i * L.cw, L.y1, number(v), ink.param, ink.paramFill, `w${i}`, true))}
      {products.map((_, i) => { const b = pBox(i), tx = b.x + L.pw / 2; return <g key={`l${i}`}>
        <line x1={xLeft + (i + 0.5) * L.cw} y1={L.y1 + L.ch} x2={tx - 0.6 * fs} y2={b.y - 2} stroke={ink.data} strokeWidth="1.4" />
        <line x1={wLeft + (i + 0.5) * L.cw} y1={L.y1 + L.ch} x2={tx + 0.6 * fs} y2={b.y - 2} stroke={ink.param} strokeWidth="1.4" />
      </g>; })}
      {productText.map((text, i) => { const b = pBox(i); return <g key={`p${i}`}><rect x={b.x} y={b.y} width={L.pw} height={L.ch} rx="6" fill={ink.computedFill} stroke={ink.computed} strokeWidth="1.4" />
        <Label x={b.x + L.pw / 2} y={b.y + L.ch / 2 + 0.33 * fs} anchor="middle" fill={ink.computed}>{text}</Label></g>; })}
      {products.map((_, i) => { const b = pBox(i); return <line key={`s${i}`} x1={b.x + L.pw / 2} y1={b.y + L.ch} x2={mid + (i ? 0.8 : -0.8) * fs} y2={L.y3 - 2} stroke={ink.axis} strokeWidth="1.4" />; })}
      <rect x={sumX} y={L.y3} width={sumW} height={L.ch} rx="6" fill={ink.computedFill} stroke={ink.op} strokeWidth="1.4" />
      <Label x={mid} y={L.y3 + L.ch / 2 + 0.33 * fs} anchor="middle" fill={ink.op}>{sumText}</Label>
      <line x1={mid - L.cw / 2} y1={L.y3 + L.ch} x2={mid - L.cw / 2} y2={L.y4 - 3} stroke={ink.axis} strokeWidth="1.8" markerEnd={`url(#${id}-fwd)`} />
      <Label x={mid - L.cw / 2 + 0.5 * fs} y={L.y3 + L.ch + 1.45 * fs} fill={ink.muted}>cell (1, 1) of Z</Label>
      {Z.map((zr, n) => zr.map((v, j) => cell(zLeft + j * L.cw, L.y4 + n * L.ch, number(v), n === 0 && j === 0 ? ink.trace : ink.computed, ink.computedFill, `z${n}${j}`, n === 0 && j === 0)))}
      <Label x={zLeft - 0.5 * fs} y={L.y4 + L.ch / 2 + 0.33 * fs} anchor="end" fill={ink.computed}>Z</Label>
    </>;
  }}</Canvas>;
}

// §3: a batch of examples through a layer of neurons, with every shape labelled.
export function BatchNeuronCorrespondence() {
  const scores = evaluateBatchNeuronExample();
  const matrix = (rows, role) => <div className={`neuron-matrix is-${role}`}>{rows.flatMap((row, i) => row.map((value, j) => <span key={i + ':' + j}>{number(value)}</span>))}</div>;
  return <figure className="neuron-intuition" id="neuron-batch-correspondence" data-figure="batch-correspondence">
    <div className="neuron-matrix-layout">
      <div><p className="grid-label">Inputs X: N = 2 examples × d = 2 features</p><p className="neuron-axis">row n = one example · column i = input feature xᵢ</p>{matrix(batchNeuronExample.inputs, 'input')}</div>
      <div><p className="grid-label">Weights W: m = 2 neurons × d = 2 features</p><p className="neuron-axis">row j = the wires into neuron j · column i = input xᵢ</p>{matrix(batchNeuronExample.weights, 'parameter')}<p className="neuron-axis">Biases b: one per neuron, (−1, 0.5)</p></div>
    </div>
    <p className="grid-label">One score: row 1 of X dotted with row 1 of W, plus neuron 1's bias</p>
    <RowDotRow />
    <p className="grid-label">Scores Z = XWᵀ + b: N = 2 examples × m = 2 neurons</p>
    <p className="neuron-axis">Here N, d and m all happen to be 2, so the shapes look alike; the labels, not the sizes, say which axis is which.</p>
    <div className="neuron-matrix-results">
      {scores.map((row, i) => <div key={i}><p className="neuron-axis">Example {i + 1}: ({batchNeuronExample.inputs[i].map(number).join(', ')})</p>
        <div className="neuron-matrix is-computed">{row.map((value, j) => <span key={j}><small>neuron {j + 1}</small>{number(value)}<small>ReLU → {number(Math.max(0, value))}</small></span>)}</div>
      </div>)}
    </div>
  </figure>;
}

// §4: softmax shares compete for one unit of probability.
export function SoftmaxCompetitionFigure() {
  return <figure className="neuron-intuition" id="neuron-softmax-competition" data-figure="softmax-competition">
    {[[1, 2, 3], [1, 2, 4]].map(scores => {
      const result = neuronOutputShares(scores);
      return <div className="neuron-share-example" key={scores.join(',')}>
        <p className="grid-label">Scores ({scores.join(', ')})</p>
        <p className="neuron-calculation">e<sup>score</sup>: {scores.map(s => number(Math.exp(s))).join(' + ')} = {number(scores.reduce((t, s) => t + Math.exp(s), 0))}; each share is its exponential ÷ that total.</p>
        <div className="neuron-share-strip" role="img" aria-label={'Probability shares: ' + result.shares.map(number).join(', ')}>
          {result.shares.map((share, i) => <span key={i} style={{ flexGrow: share }}>{share > .12 ? `class ${i + 1}` : ''}</span>)}
        </div>
        <div className="neuron-share-labels">{result.shares.map((share, i) => <span key={i}>Class {i + 1}: <strong>{number(share)}</strong></span>)}</div>
      </div>;
    })}
    <figcaption>Each strip is one unit of probability split in class order. Only the third score changed, from 3 to 4.</figcaption>
  </figure>;
}

// §7: ReLU, GELU and SiLU as a fraction kept times the signed score.
export function SmoothGateDecomposition() {
  const rows = [
    { input: -1, relu: 0, gelu: .15865525393145707, silu: 1 / (1 + Math.E) },
    { input: 1, relu: 1, gelu: .8413447460685429, silu: 1 / (1 + Math.exp(-1)) },
  ];
  return <figure className="neuron-intuition" id="neuron-smooth-gate" data-figure="smooth-gate">
    {rows.map(row => <div key={row.input}><p className="grid-label">Score z = {number(row.input)}</p>{[['ReLU', row.relu], ['GELU', row.gelu], ['SiLU', row.silu]].map(([name, multiplier]) =>
      <div className="neuron-gate-row" key={name}><span>{name}</span><div className="neuron-gate-track" role="img" aria-label={`${name} keeps the fraction ${number(multiplier)}`}><span style={{ width: multiplier * 100 + '%' }} /></div><span>fraction {number(multiplier)} × {number(row.input)} = <strong>{number(multiplier * row.input)}</strong></span></div>
    )}</div>)}
    <figcaption>Each bar is the fraction kept, on a scale from 0 (left) to 1 (right); the number after it is that fraction times the signed score, the activation's output.</figcaption>
  </figure>;
}
