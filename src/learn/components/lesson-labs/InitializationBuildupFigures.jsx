import { useId, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Canvas, Key, Label, Lines, Markers, Table, boxesOverlap, gapSegments, ink, labelBox, placeLabel, power10, round, sci, spread, stagger, textWidth, toSegments, wrap } from './weight-initialization/WiShared.jsx';
import { firstAdamChange, layerForward, layerInput, manyDrawAverages, probePrediction, probeSchemes, upstreamGradient, widthShapes } from '../../data/weight-initialization-buildup.js';
import { widthConfiguration } from '../../data/weight-initialization-models.js';
import records from '../../data/weight-initialization-measurements.json';
import './initialization-buildup.css';

// Colour roles follow docs/teaching/deep-learning-beginner/visual-vocabulary.md:
// cyan supplied inputs, amber learned parameters (weights), violet computed values,
// orange dashed backward flow and gradients, thick white outline for the traced element.
// Every drawing is laid out in CSS pixels at its measured width (WiShared.jsx).

export { sci };
const fixed = (value, digits = 3) => round(value, digits);
const sub = '₁₂₃₄₅₆₇₈';
const signed = value => String(value).replace('-', '−');

/** A value circle: name above the centre, value below it. */
function Node({ x, y, r, fs, role, name, value, traced, off }) {
  const stroke = traced ? ink.trace : role === 'input' ? ink.data : ink.computed;
  return <g>
    <circle cx={x} cy={y} r={r} fill={role === 'input' ? ink.dataFill : ink.computedFill} stroke={stroke} strokeWidth={traced ? 4 : 2.2} strokeDasharray={off ? '5 4' : undefined} />
    {name !== undefined && <Label x={x} y={value === undefined ? y + 0.35 * fs : y - 0.3 * fs} anchor="middle">{name}</Label>}
    {value !== undefined && <Label x={x} y={y + 1.15 * fs} anchor="middle" fill={ink.muted}>{value}</Label>}
  </g>;
}

/** Wire pieces with gaps under labels. */
function Wire({ x1, y1, x2, y2, boxes, stroke, width = 1.3, dash, marker }) {
  return <>{gapSegments(x1, y1, x2, y2, boxes).map(([a, b, c, d], k) => <line key={k} x1={a} y1={b} x2={c} y2={d} stroke={stroke} strokeWidth={width} strokeDasharray={dash}
    markerStart={marker && k === 0 && Math.abs(a - x1) < 0.5 && Math.abs(b - y1) < 0.5 ? marker : undefined} />)}</>;
}

/* ---------- One drawn layer: inputs, sixteen weights, four outputs ---------- */
function layerLayout(W, fs) {
  const R = 2 * fs;
  const colW = textWidth('ReLU off', fs);
  const inX = R + 2, outX = W - colW - 0.5 * fs - R;
  const d = 2 * R + 1.3 * fs;
  const rows = [0, 1, 2, 3].map(k => 1.6 * fs + R + 0.4 * fs + k * d);
  return { R, inX, outX, rows, edge0: inX + R, edge1: outX - R, height: rows[3] + R + 0.6 * fs };
}

// mode 'fan-in': light the weights into output `index`; 'fan-out': the weights leaving input `index`,
// drawn with backward gradients; 'plain': no highlight, every output value shown.
function LayerDrawing({ layer, mode = 'plain', index = 0, label }) {
  const marker = useId().replace(/:/g, '');
  const lit = (i, j) => (mode === 'fan-in' ? j === index : mode === 'fan-out' ? i === index : false);
  return <Canvas label={label} maxWidth={600} height={(W, fs) => layerLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = layerLayout(W, fs);
    const at = (t, i, j) => [L.edge0 + t * (L.edge1 - L.edge0), L.rows[i] + t * (L.rows[j] - L.rows[i])];
    const weightLabels = mode === 'fan-in'
      ? L.rows.map((_, i) => { const [x, y] = at(0.3, i, index); return { x, y: y + 0.35 * fs, text: fixed(layer.weights[index][i]) }; })
      : mode === 'fan-out'
        ? L.rows.map((_, j) => { const [x, y] = at(0.7, index, j); return { x, y: y + 0.35 * fs, text: fixed(layer.weights[j][index]) }; })
        : [];
    const boxes = weightLabels.map(item => labelBox(item.text, item.x, item.y, fs, 'middle', 0.2));
    const wires = [];
    L.rows.forEach((y1, i) => L.rows.forEach((y2, j) => { if (!lit(i, j)) wires.push({ i, j, stroke: ink.wire, width: 1.3 }); }));
    L.rows.forEach((y1, i) => L.rows.forEach((y2, j) => { if (lit(i, j)) wires.push(mode === 'fan-out' ? { i, j, stroke: ink.grad, width: 2.4, dash: '6 4', marker: `url(#${marker}-grad)` } : { i, j, stroke: ink.param, width: 2.6 }); }));
    const outHead = Math.min(L.outX, W - textWidth('outputs h', fs) / 2);
    return <>
      <Markers id={marker} />
      <Label x={0} y={1.1 * fs} fill={ink.data}>inputs x</Label>
      <Label x={(L.edge0 + L.edge1) / 2} y={1.1 * fs} anchor="middle" fill={ink.param}>weights W</Label>
      <Label x={outHead} y={1.1 * fs} anchor="middle" fill={ink.computed}>outputs h</Label>
      {wires.map(({ i, j, ...style }) => <Wire key={`${i}-${j}`} x1={L.edge0} y1={L.rows[i]} x2={L.edge1} y2={L.rows[j]} boxes={boxes} {...style} />)}
      {weightLabels.map((item, k) => <Label key={k} x={item.x} y={item.y} anchor="middle" fill={ink.param}>{item.text}</Label>)}
      {L.rows.map((y, i) => <Node key={`in${i}`} x={L.inX} y={y} r={L.R} fs={fs} role="input" name={`x${sub[i]}`} value={signed(layerInput[i])} traced={mode === 'fan-out' && i === index} />)}
      {L.rows.map((y, j) => { const off = layer.gates[j] === 0; return <g key={`out${j}`}>
        <Node x={L.outX} y={y} r={L.R} fs={fs} role="output" name={`h${sub[j]}`} value={fixed(layer.outputs[j], 2)} traced={mode === 'fan-in' && j === index} off={off} />
        {mode === 'fan-out'
          ? <><Label x={L.outX + L.R + 0.5 * fs} y={y - 0.35 * fs} fill={ink.grad}>{`g = ${signed(upstreamGradient[j])}`}</Label><Label x={L.outX + L.R + 0.5 * fs} y={y + 1.15 * fs} fill={ink.muted}>{off ? 'ReLU off' : 'ReLU on'}</Label></>
          : <Label x={L.outX + L.R + 0.5 * fs} y={y + 0.35 * fs} fill={ink.muted}>{off ? 'ReLU off' : 'ReLU on'}</Label>}
      </g>; })}
    </>;
  }}</Canvas>;
}

/** The sixteen weights as a value grid: positive amber, negative blue, every cell numbered. */
function WeightGrid({ weights, traced }) {
  const height = fs => 1.8 * fs * 5 + 0.4 * fs;
  return <Canvas maxWidth={420} label={`The same sixteen weights stored as the 4 by 4 matrix W. Row j holds the weights into output h${sub[traced]}; row ${traced + 1} is outlined: ${weights[traced].map(w => fixed(w)).join(', ')}.`} height={(W, fs) => height(fs)}>{({ width: W, fs }) => {
    const ch = 1.8 * fs, cw = Math.min((W - 4) / 5, textWidth('−0.225', fs) + 1.2 * fs), x0 = 2, y0 = 2;
    return <>
      <Label x={x0 + cw / 2} y={y0 + ch / 2 + 0.35 * fs} anchor="middle" fill={ink.muted}>W</Label>
      {layerInput.map((_, i) => <Label key={`c${i}`} x={x0 + (i + 1.5) * cw} y={y0 + ch / 2 + 0.35 * fs} anchor="middle" fill={ink.data}>{`x${sub[i]}`}</Label>)}
      {weights.map((row, j) => <g key={j}>
        <Label x={x0 + cw / 2} y={y0 + (j + 1.5) * ch + 0.35 * fs} anchor="middle" fill={ink.computed}>{`h${sub[j]}`}</Label>
        {row.map((w, i) => <g key={i}>
          <rect x={x0 + (i + 1) * cw + 1} y={y0 + (j + 1) * ch + 1} width={cw - 2} height={ch - 2} rx="3" fill={w >= 0 ? ink.paramFill : ink.negativeFill} stroke={w >= 0 ? '#6e582b' : '#34507a'} strokeWidth="1" />
          <Label x={x0 + (i + 1.5) * cw} y={y0 + (j + 1.5) * ch + 0.35 * fs} anchor="middle" fill={w >= 0 ? ink.param : ink.negative}>{fixed(w)}</Label>
        </g>)}
      </g>)}
      <rect x={x0 + cw - 1} y={y0 + (traced + 1) * ch - 1} width={4 * cw + 2} height={ch + 2} fill="none" stroke={ink.trace} strokeWidth="3" rx="4" />
    </>;
  }}</Canvas>;
}

export function LayerAnatomyFigure() {
  const [output, setOutput] = useState(0);
  const layer = layerForward(0.5, 'A');
  const row = layer.weights[output];
  return <FlowLab id="layer-anatomy" label="One layer: the weights into one output">
    <div className="wi-pair">
      <LayerDrawing layer={layer} mode="fan-in" index={output}
        label={`Four input circles connect to four output circles by sixteen lines, one weight each. The four lines into output h${sub[output]} are highlighted with their weights ${row.map(w => fixed(w)).join(', ')}.`} />
      <div><WeightGrid weights={layer.weights} traced={output} /><p className="wi-note">The same sixteen weights stored as the matrix W: row j holds the weights into output h<sub>j</sub> (amber cells positive, blue negative).</p></div>
    </div>
    <FlowControls><FlowChoice label="Follow output" value={output} onChange={setOutput} options={[0, 1, 2, 3].map(j => [j, `h${sub[j]}`])} /></FlowControls>
    <FlowReadout>h{sub[output]} adds four products, one per highlighted line: z = {row.map((weight, i) => `(${fixed(weight)})(${signed(layerInput[i])})`).join(' + ')} = <strong>{fixed(layer.scores[output], 4)}</strong>. ReLU then gives h{sub[output]} = <strong>{fixed(layer.outputs[output], 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function LayerScaleFigure() {
  const [std, setStd] = useState(0.5), [draw, setDraw] = useState('A');
  const layer = layerForward(std, draw);
  const ratio = std === 0 ? null : layer.realizedFactor / (std * std);
  return <FlowLab id="layer-scale" label="One layer: how the weight scale s changes the outputs">
    <LayerDrawing layer={layer} label={`The same four-input layer with weights s times draw ${draw}, s = ${fixed(std, 2)}. Outputs: ${layer.outputs.map(h => fixed(h, 2)).join(', ')}.`} />
    <FlowControls>
      <FlowSlider name="Weight scale s" value={std} onChange={setStd} min={0} max={1.5} step={0.01} format={value => fixed(value, 2)} />
      <FlowChoice label="Random draw" value={draw} onChange={setDraw} options={[['A', 'A'], ['B', 'B'], ['C', 'C']]} />
    </FlowControls>
    <FlowReadout>Input mean square q = <strong>{fixed(layer.inputSecondMoment, 4)}</strong>; output mean square = <strong>{sci(layer.outputSecondMoment, 4)}</strong>. This draw's multiplier, output ÷ input mean square, is <strong>{sci(layer.realizedFactor, 3)}</strong>{ratio === null ? ' (every weight is zero at s = 0)' : <>, which equals <strong>{fixed(ratio, 3)}</strong> × s² for draw {draw} at every s</>}.</FlowReadout>
  </FlowLab>;
}

/* ---------- 1,000 fresh draws of the same layer ---------- */
const manyDraws = manyDrawAverages(1000, 2026);
const drawMarks = [['A', 0.82], ['B', 1.29], ['C', 2.53]];
function manyLayout(W, fs) {
  const title = wrap('multiplier ÷ s² for one random draw of the 4 × 4 layer', fs, W - 4);
  const barTop = 2 * 1.3 * fs + 0.9 * fs, barH = 8 * fs, axisY = barTop + barH;
  const ticksY = axisY + 1.25 * fs, marksTop = ticksY + 0.5 * fs;
  return { title, barTop, barH, axisY, ticksY, marksTop };
}
export function ManyDrawsFigure() {
  const width = 8, bins = 16, counts = Array.from({ length: bins + 1 }, () => 0);
  manyDraws.values.forEach(value => { counts[Math.min(bins, Math.floor(value / (width / bins)))]++; });
  const top = Math.max(...counts);
  const describe = `Histogram of 1,000 single-draw multipliers divided by s squared. Most draws lie between 0 and 3; the long right tail reaches past 8 (${counts[bins]} draws). Mean ${fixed(manyDraws.forward, 2)}, median ${fixed(manyDraws.median, 2)}. Draws A, B and C sit at 0.82, 1.29 and 2.53.`;
  return <figure className="wi-figure" id="many-draws">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => { const L = manyLayout(W, fs); return L.marksTop + 2 * 1.3 * fs + 0.4 * fs + L.title.length * 1.3 * fs + 0.3 * fs; }}>{({ width: W, fs }) => {
      const L = manyLayout(W, fs);
      const tailW = textWidth('8+', fs) + 0.6 * fs;
      const x0 = 0.4 * fs, x1 = W - tailW - 0.8 * fs, barW = (x1 - x0) / bins;
      const x = value => x0 + value / width * (x1 - x0);
      const h = count => count / top * L.barH;
      const marks = stagger(drawMarks.map(([text, value]) => ({ text, x: x(value) })), fs, 0, W);
      const medianX = x(manyDraws.median), meanX = x(manyDraws.forward);
      const row0 = 1.1 * fs, row1 = row0 + 1.3 * fs;
      const tailX = x1 + 0.8 * fs;
      return <>
        {counts.slice(0, bins).map((count, k) => <rect key={k} x={x0 + k * barW + 1} width={barW - 2} y={L.axisY - h(count)} height={h(count)} fill="#3f4a5a" />)}
        <rect x={tailX} width={tailW - 0.4 * fs} y={L.axisY - h(counts[bins])} height={h(counts[bins])} fill="#5a4a3a" />
        <line x1={x0} x2={W - 2} y1={L.axisY} y2={L.axisY} stroke={ink.axis} />
        {[0, 2, 4, 6, 8].map(tick => <Label key={tick} x={x(tick)} y={L.ticksY} anchor="middle" fill={ink.muted}>{tick}</Label>)}
        <Label x={tailX + (tailW - 0.4 * fs) / 2} y={L.ticksY} anchor="middle" fill={ink.muted}>8+</Label>
        <line x1={medianX} x2={medianX} y1={row0 - 0.9 * fs} y2={L.axisY} stroke={ink.text} strokeWidth="1.5" strokeDasharray="2 3" />
        <Label x={medianX + 0.3 * fs} y={row0}>{`median ${fixed(manyDraws.median, 2)}`}</Label>
        <line x1={meanX} x2={meanX} y1={row1 - 0.9 * fs} y2={L.axisY} stroke={ink.param} strokeWidth="2" strokeDasharray="5 4" />
        <Label x={meanX + 0.3 * fs} y={row1} fill={ink.param}>{`mean ${fixed(manyDraws.forward, 2)}`}</Label>
        {marks.map(mark => { const cx = mark.x + mark.w / 2; const y = L.marksTop + (mark.row + 1) * 1.3 * fs; return <g key={mark.text}>
          <line x1={x(drawMarks.find(m => m[0] === mark.text)[1])} x2={x(drawMarks.find(m => m[0] === mark.text)[1])} y1={L.axisY + 2} y2={y - 1.0 * fs} stroke={ink.trace} strokeWidth="2" />
          <Label x={cx} y={y} anchor="middle" fill={ink.trace} weight={700}>{mark.text}</Label></g>; })}
        <Lines x={2} y={L.marksTop + 2 * 1.3 * fs + 0.4 * fs + 1.0 * fs} lines={L.title} fs={fs} fill={ink.muted} />
      </>;
    }}</Canvas>
    <figcaption>1,000 seeded draws computed in your browser. Only {Math.round(100 * manyDraws.withinFactorTwo)}% land within a factor of two of the mean (between 1 and 4). Over the same draws, the backward multiplier ÷ s², used in section 2, averages {fixed(manyDraws.backward, 2)}.</figcaption>
  </figure>;
}

export function LayerBackwardFigure() {
  const [input, setInput] = useState(0);
  const layer = layerForward(0.5, 'A');
  const terms = layer.weights.map((row, j) => `(${fixed(row[input])})(${layer.gates[j]})(${signed(upstreamGradient[j])})`);
  return <FlowLab id="layer-backward" label="One layer run backward: the gradient reaching one input">
    <LayerDrawing layer={layer} mode="fan-out" index={input}
      label={`The same layer with gradients g = ${upstreamGradient.join(', ')} arriving at the outputs. Dashed orange lines carry them back to input x${sub[input]} along its four outgoing weights; outputs whose ReLU was off pass nothing back.`} />
    <FlowControls><FlowChoice label="Follow input" value={input} onChange={setInput} options={[0, 1, 2, 3].map(i => [i, `x${sub[i]}`])} /></FlowControls>
    <FlowReadout>x{sub[input]} collects one term per outgoing line: weight × ReLU gate (1 on, 0 off) × arriving g. ∂L/∂x{sub[input]} = {terms.join(' + ')} = <strong>{fixed(layer.inputGradient[input], 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------- The same layer stacked twenty times ---------- */
const stackRows = [['large', 's = 0.5'], ['kaiming', 's = 0.177'], ['small', 's = 0.01']].map(([scheme, name]) => {
  const layers = records.propagation.find(row => row.seed === 1 && row.scheme === scheme).layers;
  return { scheme, name, logs: layers.slice(1).map(row => Math.log10(row.q)), last: layers[20].q };
});
function stackLayout(W, fs) {
  const k = 0.11 * fs; // pixels per power of ten
  const fwdY = 1.1 * fs, chainTop = fwdY + 1.1 * fs, chainH = 4.2 * fs, chainBottom = chainTop + chainH;
  const numbersY = chainBottom + 1.25 * fs, backY = numbersY + 1.0 * fs, backLabelY = backY + 1.5 * fs;
  let y = backLabelY + 0.9 * fs;
  const strips = stackRows.map(row => {
    const up = Math.max(0, ...row.logs) * k, down = Math.max(0, ...row.logs.map(v => -v)) * k;
    const titleY = y + 1.0 * fs, base = titleY + 0.6 * fs + up + 2;
    y = base + down + 0.8 * fs;
    return { ...row, titleY, base };
  });
  return { k, fwdY, chainTop, chainH, chainBottom, numbersY, backY, backLabelY, strips, height: y };
}
export function StackChainFigure() {
  const q0 = records.propagation[0].layers[0].q;
  const describe = `Twenty layers in sequence, each a 64 by 64 weight matrix followed by ReLU. 128 input vectors enter at the left with mean square ${fixed(q0, 3)}; the last layer's activations are multiplied by a fixed array c and summed into one probe score. Forward flow runs left to right, gradients flow back right to left. Under the chain, bars show the pooled mean square after each layer for seed 1 on a powers-of-ten scale: with s = 0.5 it grows to ${sci(stackRows[0].last)}, with s = 0.177 it stays near 1 (${sci(stackRows[1].last)}), with s = 0.01 it fades to ${sci(stackRows[2].last)}.`;
  const marker = useId().replace(/:/g, '');
  return <figure className="wi-figure" id="layer-stack">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => stackLayout(W, fs).height}>{({ width: W, fs }) => {
      const L = stackLayout(W, fs);
      const inW = 1.8 * fs, scoreR = 1.5 * fs;
      const sx0 = inW + 1.0 * fs, sx1 = W - 2 * scoreR - 1.2 * fs;
      const pitch = (sx1 - sx0) / 20, slabW = Math.max(3, 0.45 * pitch);
      const slabX = i => sx0 + (i + 0.5) * pitch;
      const scoreX = W - scoreR - 2, midY = L.chainTop + L.chainH / 2;
      return <>
        <Markers id={marker} />
        <Label x={0} y={L.fwdY} fill={ink.text}>{W > 30 * fs ? 'forward → activations h₁ … h₂₀' : 'forward →'}</Label>
        <rect x={1} y={L.chainTop} width={inW} height={L.chainH} rx="4" fill={ink.dataFill} stroke={ink.data} strokeWidth="2" />
        <Label x={1 + inW / 2} y={midY + 0.35 * fs} anchor="middle" fill={ink.data}>x</Label>
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={slabX(i) - slabW / 2} y={L.chainTop} width={slabW} height={L.chainH} rx="2" fill={ink.paramFill} stroke={ink.param} strokeWidth="1.2" />)}
        <line x1={1 + inW} x2={slabX(0) - slabW / 2} y1={midY} y2={midY} stroke={ink.axis} strokeWidth="1.4" />
        <line x1={slabX(19) + slabW / 2} x2={scoreX - scoreR - 1} y1={midY} y2={midY} stroke={ink.axis} strokeWidth="1.4" markerEnd={`url(#${marker}-fwd)`} />
        <circle cx={scoreX} cy={midY} r={scoreR} fill={ink.computedFill} stroke={ink.computed} strokeWidth="2.2" />
        <Label x={scoreX} y={midY + 0.35 * fs} anchor="middle" fill={ink.computed}>Σ</Label>
        <Label x={W - 2} y={L.chainTop - 0.3 * fs} anchor="end" fill={ink.data}>× c</Label>
        {[1, 10, 20].map(n => <Label key={n} x={slabX(n - 1)} y={L.numbersY} anchor="middle" fill={ink.muted}>{n}</Label>)}
        <Label x={1 + inW / 2} y={L.numbersY} anchor="middle" fill={ink.muted}>0</Label>
        <Label x={scoreX} y={L.numbersY} anchor="middle" fill={ink.computed}>score</Label>
        <line x1={scoreX - scoreR} x2={1 + inW / 2} y1={L.backY} y2={L.backY} stroke={ink.grad} strokeWidth="2" strokeDasharray="6 4" markerEnd={`url(#${marker}-grad)`} />
        <Label x={W - 2} y={L.backLabelY} anchor="end" fill={ink.grad}>{W > 30 * fs ? '← backward: ∂score/∂h at every layer' : '← backward ∂score/∂h'}</Label>
        {L.strips.map(strip => <g key={strip.scheme}>
          <Label x={0} y={strip.titleY} fill={ink.text}>{`${strip.name}: q₂₀ = ${sci(strip.last)}`}</Label>
          <line x1={sx0} x2={sx1} y1={strip.base} y2={strip.base} stroke={ink.axis} strokeWidth="1" />
          {strip.logs.map((value, i) => { const hgt = Math.max(1.5, Math.abs(value) * L.k); return <rect key={i} x={slabX(i) - slabW / 2} width={slabW} y={value >= 0 ? strip.base - hgt : strip.base} height={hgt} fill={ink.computed} fillOpacity="0.75" />; })}
        </g>)}
      </>;
    }}</Canvas>
    <Key items={[{ mark: 'box', colour: ink.param, fill: ink.paramFill, name: 'layer: 64 × 64 W, then ReLU' }, { mark: 'box', colour: ink.computed, fill: ink.computed, name: 'bar: q after that layer; its height counts powers of ten above q = 1 (up) or below it (down)' }]} />
  </figure>;
}

/* ---------- ReLU keeps half the squared mass of a symmetric score ---------- */
export function HalfMassFigure() {
  const points = Array.from({ length: 81 }, (_, i) => { const z = -4 + i * 0.1; return [z, z * z * Math.exp(-z * z / 2), Math.exp(-z * z / 2)]; });
  return <figure className="wi-figure" id="relu-half-mass">
    <Canvas maxWidth={560} label="Two mirror-image humps of z squared times how likely z is. ReLU sets the left hump, the negative scores, to zero and keeps the right hump. A dashed bell shows how likely each score is." height={(W, fs) => 2.6 * fs + 9 * fs + 3.4 * fs}>{({ width: W, fs }) => {
      const top = 2.6 * fs, base = top + 9 * fs;
      const x = z => W / 2 + z * (W / 2 - 0.4 * fs) / 4, y = value => base - value / 0.75 * 9 * fs * 0.95;
      const area = side => { const part = points.filter(([z]) => (side < 0 ? z <= 0 : z >= 0)); return `M${x(part[0][0])},${base} ` + part.map(([z, m]) => `L${x(z)},${y(m)}`).join(' ') + ` L${x(part.at(-1)[0])},${base} Z`; };
      const bell = 'M' + points.map(([z, , d]) => `${x(z)},${base - d * 9 * fs}`).join(' L');
      return <>
        <path d={bell} fill="none" stroke="#8a8a8a" strokeWidth="1.4" strokeDasharray="5 4" />
        <path d={area(-1)} fill="rgba(120,120,120,0.18)" stroke="#777" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d={area(1)} fill="rgba(199,165,238,0.35)" stroke={ink.computed} strokeWidth="2" />
        <line x1={0} x2={W} y1={base} y2={base} stroke={ink.axis} />
        <line x1={x(0)} x2={x(0)} y1={top - 0.4 * fs} y2={base + 4} stroke="#888" strokeDasharray="3 4" />
        <Label x={x(-2.4)} y={1.2 * fs} anchor="middle" fill={ink.muted}>set to 0</Label>
        <Label x={x(2.4)} y={1.2 * fs} anchor="middle" fill={ink.computed}>kept</Label>
        {[-2, 2].map(z => <Label key={z} x={x(z)} y={base + 1.3 * fs} anchor="middle" fill={ink.muted}>{signed(z)}</Label>)}
        <Label x={x(0)} y={base + 1.3 * fs} anchor="middle" fill={ink.muted}>0</Label>
        <Label x={W / 2} y={base + 2.6 * fs} anchor="middle" fill={ink.muted}>score z</Label>
      </>;
    }}</Canvas>
    <Key items={[{ line: true, colour: '#8a8a8a', dash: '5 4', name: 'how likely each score z is' }, { mark: 'box', colour: ink.computed, fill: 'rgba(199,165,238,0.35)', name: 'z² × how likely z is: kept by ReLU' }, { mark: 'box', colour: '#777', fill: 'rgba(120,120,120,0.18)', dash: '3 2', name: 'the same for negative z: set to 0' }]} />
  </figure>;
}

/* ---------- The derived factor predicts the section-1 measurements ---------- */
export function ProbePredictionTable() {
  const q0 = records.propagation[0].layers[0].q, cotangent = records.cotangentRms;
  const rows = probeSchemes.map(scheme => {
    const measured = records.propagation.find(row => row.seed === 1 && row.scheme === scheme.id).layers;
    const prediction = probePrediction(scheme.variance, q0, cotangent);
    return [scheme.label, scheme.variance === null ? '— (orthogonal: ×2 exactly, then ReLU)' : sci(scheme.variance, 3), fixed(prediction.factor, 4), sci(prediction.finalSecondMoment), sci(measured[20].q), sci(prediction.inputGradientRms), sci(measured[0].g)];
  });
  return <Table caption="Prediction q₂₀ = q₀ (64 s²/2)²⁰ against the seed-1 measurements (q₀ = 0.970)" headers={['Initialization', 'Weight variance s²', 'Per-layer factor 64 s²/2', 'Predicted q₂₀', 'Measured q₂₀', 'Predicted input-gradient RMS', 'Measured input-gradient RMS']} rows={rows} />;
}

/* ---------- Fan-in and fan-out on a layer whose two counts differ ---------- */
export function FanShapeFigure() {
  return <figure className="wi-figure" id="fan-in-fan-out">
    <Canvas maxWidth={520} label="A layer with six inputs and three outputs. Six amber lines run into the middle output: its fan-in, n = 6, one row of the 3 by 6 matrix W. Three dashed orange lines leave the third input: its fan-out, m = 3, one column of W." height={(W, fs) => 6 * 2.9 * fs + 0.4 * fs + 4 * 1.3 * fs}>{({ width: W, fs }) => {
      const r = 1.3 * fs, gap = 2.9 * fs;
      const inputs = Array.from({ length: 6 }, (_, i) => r + 0.3 * fs + i * gap);
      const outputs = [1.5, 2.5, 3.5].map(k => r + 0.3 * fs + k * gap);
      const inX = r + 2, outX = Math.min(W - r - 2, inX + 16 * fs);
      const textTop = inputs[5] + r + 1.4 * fs;
      const notes = [[`fan-in of h₂: n = 6 (row 2 of W, 3 × 6)`, ink.param], [`fan-out of x₃: m = 3 (column 3 of W)`, ink.grad]].flatMap(([text, colour]) => wrap(text, fs, W - 4).map(line => [line, colour]));
      return <>
        {inputs.map((y1, i) => outputs.map((y2, j) => j !== 1 && i !== 2 ? <line key={`${i}-${j}`} x1={inX + r} y1={y1} x2={outX - r} y2={y2} stroke={ink.wire} strokeWidth="1.2" /> : null))}
        {inputs.map((y1, i) => <line key={`lit${i}`} x1={inX + r} y1={y1} x2={outX - r} y2={outputs[1]} stroke={ink.param} strokeWidth="2.6" />)}
        {outputs.map((y2, j) => <line key={`back${j}`} x1={inX + r} y1={inputs[2]} x2={outX - r} y2={y2} stroke={ink.grad} strokeWidth="2.4" strokeDasharray="6 4" />)}
        {inputs.map((y, i) => <Node key={`in${i}`} x={inX} y={y} r={r} fs={fs} role="input" name={`x${sub[i]}`} traced={i === 2} />)}
        {outputs.map((y, j) => <Node key={`out${j}`} x={outX} y={y} r={r} fs={fs} role="output" name={`h${sub[j]}`} traced={j === 1} />)}
        {notes.map(([line, colour], k) => <Label key={k} x={2} y={textTop + k * 1.3 * fs} fill={colour}>{line}</Label>)}
      </>;
    }}</Canvas>
  </figure>;
}

/* ---------- One matrix, two directional gains ---------- */
/** Two panels side by side when there is room, otherwise one above the other. */
function twoPanels(W, fs, panelH) {
  const side = W >= 34 * fs;
  const pw = side ? (W - 3 * fs) / 2 : W;
  return { side, pw, panelH, height: side ? panelH : 2 * panelH + 2 * fs, origin: k => (side ? [k * (pw + 3 * fs), 0] : [0, k * (panelH + 2 * fs)]) };
}
export function EllipseFigure() {
  const big = Math.sqrt(1.9), small = Math.sqrt(0.1);
  return <figure className="wi-figure" id="circle-to-ellipse">
    <Canvas maxWidth={720} label={`First panel: a circle of radius 1, every direction of a small input change. Second panel: after the matrix M, an ellipse with horizontal radius ${fixed(big)} and vertical radius ${fixed(small)}. Both panels use the same scale.`}
      height={(W, fs) => twoPanels(W, fs, 11 * fs).height}>{({ width: W, fs }) => {
      const P = twoPanels(W, fs, 11 * fs);
      const s = Math.min((P.pw - 2 * textWidth('1.378', fs) - 1.4 * fs) / (2 * big), 3.6 * fs);
      const panel = (k, gx, gy, title) => {
        const [ox, oy] = P.origin(k); const cx = ox + P.pw / 2, cy = oy + 4.6 * fs;
        return <g key={k}>
          {k === 0
            ? <circle cx={cx} cy={cy} r={s} fill="none" stroke={ink.text} strokeWidth="1.6" strokeDasharray="4 4" />
            : <ellipse cx={cx} cy={cy} rx={gx * s} ry={gy * s} fill="rgba(199,165,238,0.10)" stroke={ink.computed} strokeWidth="2.2" />}
          <line x1={cx} y1={cy} x2={cx + gx * s} y2={cy} stroke={ink.text} strokeWidth="1.2" />
          {k === 1 && <line x1={cx} y1={cy} x2={cx} y2={cy - gy * s} stroke={ink.text} strokeWidth="1.2" />}
          <circle cx={cx} cy={cy} r="2.5" fill={ink.text} />
          <Label x={cx + gx * s + 0.4 * fs} y={cy + 0.35 * fs}>{k === 0 ? 'radius 1' : fixed(gx)}</Label>
          {k === 1 && <Label x={cx} y={cy - gy * s - 0.45 * fs} anchor="middle">{fixed(gy)}</Label>}
          <Label x={cx} y={oy + 10.2 * fs} anchor="middle" fill={ink.muted}>{title}</Label>
        </g>;
      };
      const [ax, ay] = P.side ? [P.pw + 1.5 * fs, 9.0 * fs] : [W / 2, P.panelH + 1.2 * fs];
      return <>{panel(0, 1, 1, 'before: unit circle')}{panel(1, big, small, 'after M')}<Label x={ax} y={ay} anchor="middle">{P.side ? '× M →' : '↓ × M'}</Label></>;
    }}</Canvas>
  </figure>;
}

/* ---------- ReLU's Jacobian can block a whole direction ---------- */
export function ReluJacobianFigure() {
  return <figure className="wi-figure" id="relu-jacobian">
    <Canvas maxWidth={720} label="First panel: a small circle of input changes around the point x = (−1, 1). Second panel: after f(x) = ReLU(√2 x), every horizontal change maps to zero, so the circle collapses to a vertical segment stretched by √2."
      height={(W, fs) => twoPanels(W, fs, 11 * fs).height}>{({ width: W, fs }) => {
      const P = twoPanels(W, fs, 11 * fs);
      const r = 2.4 * fs;
      const [o0x, o0y] = P.origin(0), [o1x, o1y] = P.origin(1);
      const c0 = [o0x + P.pw / 2, o0y + 4.6 * fs], c1 = [o1x + P.pw / 2, o1y + 4.6 * fs];
      const [ax, ay] = P.side ? [P.pw + 1.5 * fs, 4.95 * fs] : [W / 2, P.panelH + 1.2 * fs];
      return <>
        <line x1={c0[0] - r - fs} x2={c0[0] + r + fs} y1={c0[1]} y2={c0[1]} stroke={ink.axis} strokeWidth="1" />
        <line x1={c0[0]} x2={c0[0]} y1={c0[1] - r - 0.6 * fs} y2={c0[1] + r + 0.6 * fs} stroke={ink.axis} strokeWidth="1" />
        <circle cx={c0[0]} cy={c0[1]} r={r} fill="none" stroke={ink.text} strokeWidth="1.6" strokeDasharray="4 4" />
        <Label x={c0[0]} y={o0y + 9.0 * fs} anchor="middle" fill={ink.muted}>changes around</Label>
        <Label x={c0[0]} y={o0y + 10.3 * fs} anchor="middle" fill={ink.muted}>x = (−1, 1)</Label>
        <Label x={ax} y={ay} anchor="middle">{P.side ? 'Jacobian →' : '↓ Jacobian'}</Label>
        <line x1={c1[0] - r - fs} x2={c1[0] + r + fs} y1={c1[1]} y2={c1[1]} stroke={ink.axis} strokeWidth="1" />
        <line x1={c1[0]} x2={c1[0]} y1={c1[1] - r * Math.SQRT2} y2={c1[1] + r * Math.SQRT2} stroke={ink.computed} strokeWidth="4" />
        <Label x={c1[0] + 0.5 * fs} y={c1[1] - r * Math.SQRT2 + 0.8 * fs}>× √2</Label>
        <Label x={c1[0] + 0.5 * fs} y={c1[1] + 1.5 * fs} fill={ink.muted}>horizontal</Label>
        <Label x={c1[0] + 0.5 * fs} y={c1[1] + 2.8 * fs} fill={ink.muted}>→ 0</Label>
        <Label x={c1[0]} y={o1y + 9.0 * fs} anchor="middle" fill={ink.muted}>after: one direction</Label>
        <Label x={c1[0]} y={o1y + 10.3 * fs} anchor="middle" fill={ink.muted}>blocked</Label>
      </>;
    }}</Canvas>
  </figure>;
}

/* ---------- Constructing an orthogonal draw ---------- */
// One 2 × 2 standard-normal draw (NumPy default_rng(6), rounded to two decimals) and its
// reduced QR from LAPACK (numpy.linalg.qr; torch.linalg.qr gives the same factors).
const qrExample = {
  A: [[1.05, 1.78], [-2.55, -0.14]],
  Q: [[-0.381, 0.925], [0.925, 0.381]],
  R: [[-2.758, -0.807], [0, 1.593]],
};
const signFixed = qrExample.Q.map(row => row.map((value, k) => value * Math.sign(qrExample.R[k][k])));
const gainQ = signFixed.map(row => row.map(value => Math.SQRT2 * value));
function MatrixBlock({ x, y, fs, name, values, colour, cw, diagonal }) {
  const ch = 1.7 * fs;
  return <g>
    <Label x={x} y={y + 1.0 * fs} fill={colour}>{name}</Label>
    {values.map((row, j) => row.map((value, i) => <g key={`${j}${i}`}>
      <rect x={x + i * cw + 1} y={y + 1.4 * fs + j * ch + 1} width={cw - 2} height={ch - 2} rx="3" fill={value > 0 ? ink.paramFill : value < 0 ? ink.negativeFill : '#151515'} stroke={diagonal && i === j ? ink.trace : '#3a3e43'} strokeWidth={diagonal && i === j ? 2.4 : 1} />
      <Label x={x + (i + 0.5) * cw} y={y + 1.4 * fs + (j + 0.5) * ch + 0.35 * fs} anchor="middle" fill={value > 0 ? ink.param : value < 0 ? ink.negative : ink.muted}>{fixed(value, 2)}</Label>
    </g>))}
  </g>;
}
export function OrthogonalStepsFigure() {
  const blocks = [
    { name: 'A: Gaussian draw', values: qrExample.A, colour: ink.text },
    { name: 'Q from QR', values: qrExample.Q, colour: ink.text },
    { name: 'R: diagonal signs', values: qrExample.R, colour: ink.text, diagonal: true },
    { name: 'Q × sign(Rₖₖ)', values: signFixed, colour: ink.param },
    { name: '× gain √2', values: gainQ, colour: ink.param },
  ];
  const describe = 'Building an orthogonal weight matrix in four steps, on one 2 by 2 Gaussian draw A. Reduced QR splits A into Q, whose columns are perpendicular unit vectors, and an upper-triangular R. R has a negative first diagonal entry, so the first column of Q is multiplied by minus one. Then every entry is multiplied by the gain √2. A plane shows the columns of A as long dashed arrows and the finished columns q₁ and q₂ as perpendicular unit arrows, q₁ along a₁.';
  return <figure className="wi-figure" id="orthogonal-construction">
    <Canvas maxWidth={760} label={describe} height={(W, fs) => orthogonalLayout(W, fs, blocks).height}>{({ width: W, fs }) => {
      const L = orthogonalLayout(W, fs, blocks);
      return <>
        {L.placed.map((block, k) => <g key={k}>
          <MatrixBlock x={block.x} y={block.y} fs={fs} cw={L.cw} {...block} />
          {block.arrow && <Label x={block.x - 0.75 * fs} y={block.y + 1.4 * fs + 1.7 * fs + 0.35 * fs} anchor="middle" fill={ink.muted}>→</Label>}
        </g>)}
        <Plane x0={L.planeX} y0={L.planeY} size={L.planeSize} fs={fs} />
      </>;
    }}</Canvas>
    <figcaption>The same steps build a tall m × n layer (m ≥ n): draw an m × n Gaussian matrix, keep the m × n Q of its reduced QR, fix the column signs, multiply by the gain. A wide layer, with fewer rows than columns, builds the tall n × m version and transposes it.</figcaption>
  </figure>;
}
function orthogonalLayout(W, fs, blocks) {
  const cw = textWidth('−0.81', fs) + 0.6 * fs;
  const bw = 2 * cw, bh = 1.4 * fs + 2 * 1.7 * fs, gap = 1.5 * fs;
  const placed = [];
  let x = 0, y = 0;
  blocks.forEach(block => {
    const width = Math.max(bw, textWidth(block.name, fs));
    if (x > 0 && x + width > W) { x = 0; y += bh + 1.2 * fs; }
    placed.push({ ...block, x: x + (x > 0 ? 0 : 0), y, arrow: x > 0 });
    x += width + gap;
  });
  const planeSize = Math.min(W, 21 * fs);
  const planeY = y + bh + 1.4 * fs;
  return { cw, placed, planeX: (W - planeSize) / 2, planeY, planeSize, height: planeY + planeSize + 0.4 * fs };
}
/** Columns of A (dashed) and the finished orthonormal columns q₁, q₂ (amber) in the plane. */
function Plane({ x0, y0, size, fs }) {
  const id = useId().replace(/:/g, '');
  const unit = size / 2 / 2.9, cx = x0 + size / 2, cy = y0 + size / 2;
  const P = (vx, vy) => [cx + vx * unit, cy - vy * unit];
  const cols = k => [qrExample.A[0][k], qrExample.A[1][k]];
  const qs = k => [signFixed[0][k], signFixed[1][k]];
  const arrow = (v, colour, dash, markerName) => { const [x, y] = P(...v); return <line x1={cx} y1={cy} x2={x} y2={y} stroke={colour} strokeWidth={dash ? 1.8 : 3} strokeDasharray={dash} markerEnd={`url(#${id}-${markerName})`} />; };
  const circle = Array.from({ length: 73 }, (_, i) => [cx + unit * Math.cos(i * Math.PI / 36), cy - unit * Math.sin(i * Math.PI / 36)]);
  const vectors = [cols(0), cols(1), qs(0), qs(1)].map(v => [cx, cy, ...P(...v)]);
  const segments = [...toSegments(circle), [x0, cy, x0 + size, cy], [cx, y0, cx, y0 + size], ...vectors];
  const placed = [];
  const tip = (v, name, colour) => { const [x, y] = P(...v); const spot = placeLabel(name, x, y, fs, { segments, boxes: placed, W: x0 + size, H: y0 + size }); placed.push(spot.box); return <Label x={spot.x} y={spot.y} anchor={spot.anchor} fill={colour}>{name}</Label>; };
  return <g>
    <Markers id={id} />
    <line x1={x0} x2={x0 + size} y1={cy} y2={cy} stroke={ink.dim} strokeWidth="1" />
    <line x1={cx} x2={cx} y1={y0} y2={y0 + size} stroke={ink.dim} strokeWidth="1" />
    <circle cx={cx} cy={cy} r={unit} fill="none" stroke={ink.dim} strokeDasharray="3 4" />
    {arrow(cols(0), ink.text, '5 4', 'text')}{arrow(cols(1), ink.text, '5 4', 'text')}
    {arrow(qs(0), ink.param, null, 'param')}{arrow(qs(1), ink.param, null, 'param')}
    {tip(cols(0), 'a₁', ink.text)}{tip(cols(1), 'a₂', ink.text)}
    {tip(qs(0), 'q₁', ink.param)}{tip(qs(1), 'q₂', ink.param)}
    <Label x={x0} y={y0 + 1.0 * fs} fill={ink.muted}>columns</Label>
  </g>;
}

/* ---------- Symmetry: a drawn two-unit network ---------- */
/** The segment between two circles' edges (centre, radius each). */
const edge = (x1, y1, r1, x2, y2, r2) => { const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; return [x1 + ux * r1, y1 + uy * r1, x2 - ux * r2, y2 - uy * r2]; };
export function SymmetryNetworkDiagram({ weights, outgoing, features, output, hiddenGradient, headGradient }) {
  const describe = `Input 1 feeds two tanh units with incoming weights ${fixed(weights[0])} and ${fixed(weights[1])}; their outputs ${fixed(features[0])} and ${fixed(features[1])} feed the output with weights ${fixed(outgoing[0])} and ${fixed(outgoing[1])}. Output ${fixed(output)}. Gradients: incoming ${fixed(hiddenGradient[0], 4)} and ${fixed(hiddenGradient[1], 4)}, outgoing ${fixed(headGradient[0], 4)} and ${fixed(headGradient[1], 4)}.`;
  const layout = fs => { const R = 2.1 * fs, labelBand = 2.7 * fs; const topUnit = labelBand + 0.6 * fs + R; const bottomUnit = topUnit + 2 * R + 2.6 * fs; return { R, labelBand, topUnit, bottomUnit, mid: (topUnit + bottomUnit) / 2, height: bottomUnit + R + 0.6 * fs + labelBand }; };
  return <Canvas maxWidth={620} label={describe} height={(W, fs) => layout(fs).height}>{({ width: W, fs }) => {
    const L = layout(fs);
    const xIn = L.R * 0.85 + 2, xUnit = W / 2, xOut = W - L.R - 2;
    const units = [L.topUnit, L.bottomUnit];
    const lines = i => {
      const top = i === 0;
      const y1 = top ? 1.1 * fs : L.bottomUnit + L.R + 0.6 * fs + 1.1 * fs;
      return <g key={`labels${i}`}>
        <Label x={0} y={y1} fill={ink.param}>{`w${sub[i]} = ${fixed(weights[i], 4)}`}</Label>
        <Label x={0} y={y1 + 1.3 * fs} fill={ink.grad}>{`∂L/∂w${sub[i]} = ${fixed(hiddenGradient[i], 4)}`}</Label>
        <Label x={W} y={y1} anchor="end" fill={ink.param}>{`v${sub[i]} = ${fixed(outgoing[i], 4)}`}</Label>
        <Label x={W} y={y1 + 1.3 * fs} anchor="end" fill={ink.grad}>{`∂L/∂v${sub[i]} = ${fixed(headGradient[i], 4)}`}</Label>
      </g>;
    };
    return <>
      {units.map((y, i) => { const a = edge(xIn, L.mid, L.R * 0.85, xUnit, y, L.R), b = edge(xUnit, y, L.R, xOut, L.mid, L.R); return <g key={i}>
        <line x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} stroke={ink.param} strokeWidth="2.6" />
        <line x1={b[0]} y1={b[1]} x2={b[2]} y2={b[3]} stroke={ink.param} strokeWidth="2.6" />
      </g>; })}
      <Node x={xIn} y={L.mid} r={L.R * 0.85} fs={fs} role="input" name="x" value="1" />
      {units.map((y, i) => <Node key={i} x={xUnit} y={y} r={L.R} fs={fs} role="output" name="tanh" value={fixed(features[i], 3)} />)}
      <Node x={xOut} y={L.mid} r={L.R} fs={fs} role="output" name="out" value={fixed(output, 3)} />
      {lines(0)}{lines(1)}
    </>;
  }}</Canvas>;
}

/* ---------- The digit model: which weights the experiment changes ---------- */
export function DigitArchitectureStrip() {
  const stages = [['data', 'input', '64 pixels'], ['varied', 'hidden 1', '32 × 64 W, ReLU'], ['varied', 'hidden 2', '32 × 32 W, ReLU'], ['varied', 'hidden 3', '32 × 32 W, ReLU'], ['varied', 'hidden 4', '32 × 32 W, ReLU'], ['fixed', 'head', '10 × 32 W → 10 logits']];
  return <figure className="init-chain" id="digit-model">
    <div className="init-digits" aria-label="Three of the real handwritten digit images used as inputs">{records.specimens.map(sample => <div key={sample.id} className="init-digit"><div className="neural-pixels" role="img" aria-label={`Handwritten digit ${sample.digit}, source row ${sample.id}`}>{sample.pixels.map((pixel, i) => <span key={i} style={{ '--pixel': `rgb(${255 * pixel / 16} ${255 * pixel / 16} ${255 * pixel / 16})` }} />)}</div><span>digit {sample.digit}</span></div>)}</div>
    <ol aria-label="Digit model layers">{stages.map(([kind, name, detail]) => <li key={name} data-kind={kind}><strong>{name}</strong><span>{detail}</span></li>)}</ol>
    <figcaption>Amber: the four hidden weight matrices, the only weights the six initializations change. The head starts from the same Xavier draw in every run of a seed, and every bias starts at zero.</figcaption>
  </figure>;
}

/* ---------- μP: the three matrices at a chosen width, drawn to scale ---------- */
function matricesLayout(W, fs, width, maxWidth, annotate) {
  const k = Math.min(1.1, (W - 2.2 * fs) / maxWidth);
  let y = 0;
  const rows = widthShapes(width).map((shape, index) => {
    const config = annotate ? widthConfiguration(width, 0.003, annotate) : null;
    const notes = [`${shape.short}: ${shape.rows} × ${shape.columns}`, `each row sums ${shape.columns} values (${shape.columns === 64 ? 'fixed' : 'grows with n'})`];
    if (config) notes.push(index === 0 ? `std ${round(config.inputStd, 4)} · Adam rate ${round(config.inputRate, 6)}` : index === 1 ? `std ${round(config.hiddenStd, 4)} · Adam rate ${round(config.hiddenRate, 6)}` : `raw std ${round(config.readoutStd, 4)} · rate ${round(config.readoutRate, 6)}`);
    if (config && index === 2) notes.push(annotate === 'mu' ? `input divided by m = ${round(config.multiplier, 4)}` : 'input not divided');
    const lines = notes.flatMap(note => wrap(note, fs, W - 4));
    const top = y + 0.9 * fs;
    const h = Math.max(4, shape.rows * k);
    const textY = top + h + 1.3 * fs;
    y = textY + (lines.length - 1) * 1.3 * fs + 0.9 * fs;
    return { shape, top, h, w: shape.columns * k, lines, textY };
  });
  return { rows, height: y };
}
function WidthMatrices({ width, maxWidth, annotate }) {
  const describe = `Input matrix ${width} by 64, hidden matrix ${width} by ${width}, readout matrix 10 by ${width}, drawn to one scale. Each row sums along the horizontal, input axis: 64 fixed terms for the input matrix, ${width} terms that grow with width for the hidden and readout matrices.`;
  return <Canvas maxWidth={640} label={describe} height={(W, fs) => matricesLayout(W, fs, width, maxWidth, annotate).height}>{({ width: W, fs }) => {
    const L = matricesLayout(W, fs, width, maxWidth, annotate);
    const x0 = 1.0 * fs;
    return <>{L.rows.map(({ shape, top, h, w, lines, textY }) => <g key={shape.name}>
      <rect x={x0} y={top} width={w} height={h} fill="#1d1a12" stroke="#6e582b" />
      <line x1={x0} x2={x0 + w} y1={top - 0.35 * fs} y2={top - 0.35 * fs} stroke={shape.columns === 64 ? '#8a8a8a' : ink.param} strokeWidth="5" />
      <line x1={x0 - 0.45 * fs} x2={x0 - 0.45 * fs} y1={top} y2={top + h} stroke={shape.rows === 10 ? '#8a8a8a' : ink.param} strokeWidth="5" />
      {lines.map((line, k) => <Label key={k} x={0} y={textY + k * 1.3 * fs} fill={k === 0 ? ink.text : ink.muted}>{line}</Label>)}
    </g>)}</>;
  }}</Canvas>;
}
export function WidthShapesFigure() {
  const [width, setWidth] = useState(128);
  return <FlowLab id="width-shapes" label="The three matrices of the width experiment, drawn to scale">
    <WidthMatrices width={width} maxWidth={256} />
    <FlowControls><FlowSlider name="Hidden width n" value={width} onChange={setWidth} min={32} max={256} step={1} format={value => String(value)} /></FlowControls>
    <FlowReadout>Each row of a matrix sums along its top edge: the input matrix sums <strong>64</strong> pixels at every width; the hidden matrix and the readout each sum <strong>{width}</strong> values, a count that grows with n.</FlowReadout>
  </FlowLab>;
}
export { WidthMatrices };

/* ---------- μP: one Adam step on one hidden unit ---------- */
export function AdamUnitFigure() {
  return <figure className="wi-figure" id="adam-first-step">
    <Canvas maxWidth={560} label="One hidden unit with eight inputs. Four inputs are active with value 1 and four are 0. After one Adam step every active input's weight has moved by plus eta, so the unit's score changes by 4 eta; the inactive inputs contribute nothing." height={(W, fs) => 8 * 2.4 * fs + 3.2 * fs}>{({ width: W, fs }) => {
      const r = 1.0 * fs, gap = 2.4 * fs, R = 2.1 * fs;
      const ys = Array.from({ length: 8 }, (_, i) => r + 0.3 * fs + i * gap);
      const inX = r + 2, outX = Math.min(W - R - 2, inX + 15 * fs), midY = (ys[0] + ys[7]) / 2;
      const labels = ys.map((y, i) => (i % 2 === 0 ? (() => { const t = 0.3, x = inX + r + t * (outX - R - inX - r), yy = y + t * (midY - y); return { x, y: yy + 0.35 * fs, text: '+η' }; })() : null)).filter(Boolean);
      const boxes = labels.map(item => labelBox(item.text, item.x, item.y, fs, 'middle', 0.2));
      const textY = ys[7] + r + 1.5 * fs;
      return <>
        {ys.map((y, i) => <Wire key={i} x1={inX + r} y1={y} x2={outX - R} y2={midY} boxes={boxes} stroke={i % 2 === 0 ? ink.param : ink.wire} width={i % 2 === 0 ? 2.6 : 1.2} />)}
        {labels.map((item, k) => <Label key={k} x={item.x} y={item.y} anchor="middle" fill={ink.param}>{item.text}</Label>)}
        {ys.map((y, i) => <Node key={`n${i}`} x={inX} y={y} r={r} fs={fs} role="input" name={i % 2 === 0 ? '1' : '0'} off={i % 2 === 1} />)}
        <Node x={outX} y={midY} r={R} fs={fs} role="output" name="Δz" value="4η" traced />
        <Label x={0} y={textY} fill={ink.data}>inputs hᵢ: 4 on (1), 4 off (0)</Label>
        <Label x={outX} y={midY + R + 1.3 * fs} anchor="middle" fill={ink.muted}>score</Label>
      </>;
    }}</Canvas>
  </figure>;
}

export function AdamWidthTable() {
  const widths = [32, 64, 128, 256], rate = 0.003;
  return <Table caption="Half the inputs active (hᵢ = 1), η = 0.003: change in one unit's score after the first step" headers={['Width n', 'm = n/32', 'Standard: Δz = η·n/2', 'μP hidden: (η/m)·n/2', 'μP readout: η·(n/2)/m']} rows={widths.map(n => { const standard = firstAdamChange(n, rate, 'standard'), mu = firstAdamChange(n, rate, 'mu'); return [n, fixed(mu.multiplier, 2), fixed(standard.hiddenChange, 4), fixed(mu.hiddenChange, 4), fixed(mu.readoutChange, 4)]; })} />;
}

export function InitialLogitTable() {
  const measured = [32, 64, 128].map(n => records.widthFits.find(row => row.mode === 'mu' && row.seed === 1 && row.rate === 0.01 && row.width === n).trace.find(step => step.step === 0).coordinate_mean_abs[4]);
  return <Table caption="Measured μP mean |logit| at step 0 (seed 1), compared with the 1/√m shrinkage" headers={['Width', 'Measured', 'Relative to width 32', 'Predicted 1/√m']} rows={[32, 64, 128].map((n, i) => [n, fixed(measured[i], 4), fixed(measured[i] / measured[0], 3), fixed(1 / Math.sqrt(n / 32), 3)])} />;
}

export { boxesOverlap, power10, spread };
