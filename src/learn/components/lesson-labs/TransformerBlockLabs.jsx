import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { Canvas, Cells, Figure, Lines, Op, T, Table, Wire, ink, linePlot, num, panelDrawing, row, stack } from './TransformerBlockShared.jsx';
import { downPanel, upPanel } from './TransformerBlockFlowFigures.jsx';
import { blockCosts, blockDefault, feedforwardTrace, gatedFeedforwardTrace, normalizationProbe, traceBlock } from '../../data/transformer-block-models.js';
import { dot, gelu, layerNorm, mean } from '../../data/sequence-tensor-operations.js';

const curve = (f, from, to, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [x, f(x)]; });
const two = value => num(value, 2);
const rmsNorm = (values, epsilon) => values.map(x => x / Math.sqrt(mean(values.map(v => v * v)) + epsilon));

/* ------------------------------------------------------------ §2: the same block with numbers */

/** One position's row at every stage. `full` adds what each branch reads and writes. */
function stages(trace, p, pre, branch, full) {
  const factor = two(branch);
  const read = (name, values) => (full ? [{ row: values, name }] : []);
  const X = { row: trace.input[p], name: 'X', role: 'input' }, Z = { row: trace.context[p], name: 'Z' }, Y = { row: trace.output[p], name: 'Y' };
  const attention = { op: `${factor} × attention` }, ffn = { op: `${factor} × FFN` };
  if (pre) {
    const first = [X, { op: 'Norm₁' }, ...read('reads', trace.attentionInput[p]), attention, ...read('update', trace.update[p]), { add: 0, name: full ? '+ saved X' : undefined }, Z];
    return [...first, { op: 'Norm₂' }, ...read('reads', trace.ffnInput[p]), ffn, ...read('update', trace.ffnUpdate[p]), { add: first.length - 1, name: full ? '+ saved Z' : undefined }, Y];
  }
  const first = [X, attention, ...read('update', trace.update[p]), { add: 0, name: full ? '+ saved X' : undefined }, { op: 'Norm₁' }, Z];
  return [...first, ffn, ...read('update', trace.ffnUpdate[p]), { add: first.length - 1, name: full ? '+ saved Z' : undefined }, { op: 'Norm₂' }, Y];
}

export function BlockWiringFigure() {
  const [branch, setBranch] = useState(1);
  const traces = [true, false].map(pre => traceBlock({ ...blockDefault(), branch, pre }));
  return <FlowLab id="block-wiring" label="Scale the learned updates in both wirings">
    <Canvas label="The second position's four numbers at X, Z and Y in the pre-norm block and in the post-norm block" draw={U =>
      panelDrawing(U, ['pre-norm', 'post-norm'], 230, (i, w) => stack(stages(traces[i], 1, i === 0, branch, false), { w: Math.min(w, 300), nameW: 16, gap: 8, opW: 112 }))} />
    <FlowControls><FlowSlider name="Size of both learned updates, λ" value={branch} min={0} max={1} step={.05} onChange={setBranch} /></FlowControls>
    <FlowReadout data-result="wiring">With λ = {two(branch)}, the pre-norm block returns {row(traces[0].output[1])} and the post-norm block returns {row(traces[1].output[1])}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ §3: two reference points */

/** Four features as bars from a reference value, with each step of the calculation under its feature. */
function normPanel({ w, values, centred, epsilon, plotH = 96 }) {
  const reference = centred ? mean(values) : 0, distance = values.map(v => v - reference), average = mean(distance.map(d => d * d));
  const output = distance.map(d => d / Math.sqrt(average + epsilon));
  const range = values.every(v => v >= -5 && v <= 10) ? [-5, 10] : [-14, 22];
  const nameW = 62, cw = (w - nameW) / 4, Y = v => 4 + (plotH - 8) / plotH * plotH * (range[1] - v) / (range[1] - range[0]);
  const rows = [['input', values, 'input'], ['distance', distance, 'computed'], ['squared', distance.map(d => d * d), 'computed'], ['output', output, 'computed']];
  const el = <g>
    <line x1={nameW - 6} x2={w} y1={Y(reference)} y2={Y(reference)} stroke={ink.op} strokeWidth="1" strokeDasharray="4 3" />
    <T x={nameW - 10} y={Y(range[1]) + 6} a="end" c={ink.muted}>{range[1]}</T><T x={nameW - 10} y={Y(range[0])} a="end" c={ink.muted}>{num(range[0])}</T>
    <Lines x={0} mid={Math.max(26, Math.min(plotH - 26, Y(reference)))} lines={centred ? ['mean', num(reference, 2)] : ['zero']} c={ink.text} />
    {values.map((v, i) => { const x = nameW + (i + .5) * cw; return <g key={i}>
      <line x1={x} x2={x} y1={Y(reference)} y2={Y(v)} stroke={ink.computed} strokeWidth="4" /><circle cx={x} cy={Y(v)} r="3.5" fill={ink.input} /></g>; })}
    {rows.map(([name, numbers, role], r) => { const y = plotH + 8 + r * 21 + (r === 3 ? 18 : 0); return <g key={name}>
      <T x={0} y={y + 12} a="start" c={ink[role]}>{name}</T><Cells x={nameW} y={y} cw={cw} rows={numbers} role={role} /></g>; })}
    <T x={0} y={plotH + 8 + 3 * 21 + 11} a="start" c={ink.muted}>{`average ${num(average, 3)}, divide by ${num(Math.sqrt(average + epsilon), 3)}`}</T>
  </g>;
  return { el, height: plotH + 8 + rows.length * 21 + 18 };
}

export function BlockNormalizationLab() {
  const [first, setFirst] = useState(1), [offset, setOffset] = useState(0), [scale, setScale] = useState(1);
  const start = [first, 2, 5, 8], values = start.map(x => scale * x + offset), epsilon = 1e-5;
  return <FlowLab id="block-normalization" label="Shift and scale a row before normalizing it">
    <Canvas label="Four features drawn as bars from the row mean for LayerNorm and from zero for RMSNorm, with the input, distance, squared distance and output under each feature" draw={U =>
      panelDrawing(U, ['LayerNorm: distance from the mean', 'RMSNorm: distance from zero'], 250, (i, w) => normPanel({ w, values, centred: i === 0, epsilon }))} />
    <FlowControls><FlowSlider name="First feature" value={first} min={-4} max={8} step={.25} onChange={setFirst} /><FlowSlider name="Multiply every feature by" value={scale} min={-1} max={2} step={.1} onChange={value => setScale(Number(value.toFixed(1)))} /><FlowSlider name="Then add to every feature" value={offset} min={-6} max={6} step={.25} onChange={setOffset} /></FlowControls>
    <FlowReadout data-result="normalization">LayerNorm gives {row(layerNorm(values, [], [], epsilon))} and RMSNorm gives {row(rmsNorm(values, epsilon))}.{(scale !== 1 || offset !== 0) && ` Without the multiplier and the added amount, they give ${row(layerNorm(start, [], [], epsilon))} and ${row(rmsNorm(start, epsilon))}.`}</FlowReadout>
  </FlowLab>;
}

export function BlockNormalizationCases() {
  const cases = [[[-1, -1, 1, 1], 'mean zero'], [[2, 2, 2, 2], 'constant'], [[0, 0, 0, 0], 'all zero']];
  return <Figure><Canvas label="LayerNorm and RMSNorm of three special rows. Minus 1, minus 1, 1, 1: the same output. 2, 2, 2, 2: LayerNorm gives zeros and RMSNorm gives ones. All zeros: both give zeros." draw={U =>
    panelDrawing(U, cases.map(([, name]) => name), 170, (i, full) => {
      const w = Math.min(full, 260), nameW = 62, cw = (w - nameW) / 4, input = cases[i][0];
      return { height: 59, el: <g>{[['input', input, 'input'], ['LayerNorm', layerNorm(input), 'computed'], ['RMSNorm', rmsNorm(input, 1e-5), 'computed']].map(([name, numbers, role], r) => <g key={name}>
        <T x={0} y={12 + 21 * r} a="start" c={ink[role]}>{name}</T><Cells x={nameW} y={21 * r} cw={cw} rows={numbers} role={role} digits={2} /></g>)}</g> };
    })} /></Figure>;
}

export function BlockEpsilonLab() {
  const [spreadValue, setSpread] = useState(.01), [exponent, setExponent] = useState(-5);
  const epsilon = 10 ** exponent, input = [-3, -1, 1, 3].map(x => 2 + spreadValue * x), output = layerNorm(input, [], [], epsilon);
  const size = s => Math.sqrt(5) * s / Math.sqrt(5 * s * s + epsilon), name = `10${[...String(exponent)].map(ch => '⁻¹²³⁴⁵⁶⁷⁸'['-12345678'.indexOf(ch)]).join('')}`;
  return <FlowLab id="block-epsilon" label="Epsilon near a constant row">
    <Canvas label="Output size after LayerNorm plotted against the spread of the input row, for the chosen epsilon, with the current row marked" draw={full => {
      const U = Math.min(full, 460), off = (full - U) / 2, cw = (U - 48) / 4;
      const plot = linePlot({ x: 0, y: 0, w: U, h: 105, xDomain: [0, .1], yDomain: [0, 1.05], xTicks: [[0], [.05], [.1]], yTicks: [[0], [.5], [1]], nameW: 12, tickW: 26,
        xLabel: 'spread s of the row', yLabel: 'output RMS', series: [{ name: '', c: ink.computed, points: curve(size, 0, .1, 400) }],
        children: ({ X, Y }) => <circle cx={X(spreadValue)} cy={Y(size(spreadValue))} r="4.5" fill={ink.ground} stroke={ink.text} strokeWidth="2" /> });
      return { height: plot.height + 48, el: <g transform={`translate(${off} 0)`}>{plot.el}
        <T x={0} y={plot.height + 18} a="start" c={ink.input}>input</T><Cells x={48} y={plot.height + 6} cw={cw} rows={input} role="input" />
        <T x={0} y={plot.height + 39} a="start" c={ink.computed}>output</T><Cells x={48} y={plot.height + 27} cw={cw} rows={output} /></g> };
    }} />
    <FlowControls><FlowSlider name="Spread s around the constant 2" value={spreadValue} min={0} max={.1} step={.001} onChange={value => setSpread(Number(value.toFixed(3)))} /><FlowSlider name="Epsilon" value={exponent} min={-8} max={-1} step={1} format={() => name} onChange={setExponent} /></FlowControls>
    <FlowReadout data-result="epsilon">With s = {num(spreadValue)} and ε = {name}, the denominator is √(5s² + ε) = {num(Math.sqrt(5 * spreadValue ** 2 + epsilon), 5)} and the output RMS is {num(size(spreadValue), 3)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ §4: the feed-forward network */

export function BlockFeedforwardLab() {
  const [first, setFirst] = useState(1), [detector, setDetector] = useState(1), [write, setWrite] = useState(.5);
  const base = blockDefault(), input = [first, 2, -1, -2];
  const up = base.up.map((r, i) => r.map((v, j) => (i === 0 && j === 0 ? detector : v)));
  const down = base.down.map((r, i) => r.map((v, j) => (i === 2 && j === 2 ? write : v)));
  const result = feedforwardTrace(input, up, down);
  return <FlowLab id="block-feature-write" label="Change an input, a detector and a write direction">
    <Canvas label="The feed-forward network as two learned matrices. Each up-map cell shows a weight above weight times input; column sums pass through ReLU. Each down-map cell shows a weight above weight times response; column sums are the update." draw={U =>
      panelDrawing(U, ['1. detect', '2. write'], 250, (i, w) => (i
        ? downPanel({ w, hidden: result.hidden, map: down, output: result.output, title: 'down map, × each response' })
        : upPanel({ w, input, map: up, responses: result.responses, hidden: result.hidden, activation: 'ReLU', products: true, title: 'up map, × each input' })))} />
    <FlowControls><FlowSlider name="Input feature 1" value={first} min={-3} max={3} step={.25} onChange={setFirst} /><FlowSlider name="Detector 1's weight on input 1" value={detector} min={-2} max={2} step={.25} onChange={setDetector} /><FlowSlider name="Write 3's weight on output 3" value={write} min={-2} max={2} step={.25} onChange={setWrite} /></FlowControls>
    <FlowReadout data-result="ffn">The responses {row(result.responses)} become {row(result.hidden)} after ReLU, and the network writes {row(result.output)}.</FlowReadout>
  </FlowLab>;
}

export function BlockLocalityLab() {
  const [first, setFirst] = useState(-1), base = blockDefault(), inputs = [[1, 2, -1, -2], [first, 0, 1, 0]];
  const traces = inputs.map(x => feedforwardTrace(x, base.up, base.down));
  return <FlowLab id="block-locality" label="Change one of two rows read by the same network">
    <Canvas label="Two rows, side by side, each passing through the same feed-forward network to its own update" draw={full => {
      const U = Math.min(full, 440), off = (full - U) / 2, half = U / 2 - 5;
      return { height: 92, el: <g transform={`translate(${off} 0)`}>{inputs.map((x, i) => {
        const part = stack([{ row: x, role: 'input' }, { op: 'same FFN' }, { row: traces[i].output }], { x: i * (half + 10), y: 18, w: half, nameW: 0, railW: 0, gap: 10, opW: 66 });
        return <g key={i}><T x={i * (half + 10) + half / 2} y={10} c={ink.input}>row {i + 1}</T>{part.el}</g>;
      })}</g> };
    }} />
    <FlowControls><FlowSlider name="First feature of row 2" value={first} min={-3} max={3} step={.25} onChange={setFirst} /></FlowControls>
    <FlowReadout data-result="locality">Row 2 now writes {row(traces[1].output)}. Row 1 still writes {row(traces[0].output)}.</FlowReadout>
  </FlowLab>;
}

const activations = [{ name: 'ReLU', c: ink.param, f: z => Math.max(0, z) }, { name: 'GELU', c: ink.computed, f: gelu }, { name: 'SiLU', c: ink.input, f: z => z / (1 + Math.exp(-z)) }];
export function BlockActivationLab() {
  const [response, setResponse] = useState(-1);
  return <FlowLab id="block-activation" label="One response through ReLU, GELU and SiLU">
    <Canvas label="The ReLU, GELU and SiLU curves between minus 4 and 2, with the chosen response marked on each" draw={full => {
      const U = Math.min(full, 460), off = (full - U) / 2;
      const plot = linePlot({ x: 0, y: 0, w: U, h: 190, xDomain: [-4, 2], yDomain: [-.4, 2.05], xTicks: [-4, -2, 0, 2].map(v => [v]), yTicks: [0, 1, 2].map(v => [v]), nameW: 40, tickW: 20,
        xLabel: 'response z', yLabel: 'output', series: activations.map(a => ({ ...a, points: curve(a.f, -4, 2) })),
        children: ({ X, Y, px, pw, py, h }) => <g><line x1={px} x2={px + pw} y1={Y(0)} y2={Y(0)} stroke={ink.axis} strokeWidth=".6" />
          <line x1={X(response)} x2={X(response)} y1={py} y2={py + h} stroke={ink.text} strokeWidth="1" strokeDasharray="3 3" />
          {activations.map(a => <circle key={a.name} cx={X(response)} cy={Y(a.f(response))} r="3.5" fill={a.c} stroke={ink.ground} strokeWidth="1" />)}</g> });
      return { height: plot.height, el: <g transform={`translate(${off} 0)`}>{plot.el}</g> };
    }} />
    <FlowControls><FlowSlider name="Response z" value={response} min={-4} max={2} step={.1} onChange={value => setResponse(Number(value.toFixed(1)))} /></FlowControls>
    <FlowReadout data-result="activation">At z = {num(response)}, ReLU gives {num(activations[0].f(response), 4)}, GELU gives {num(activations[1].f(response), 4)} and SiLU gives {num(activations[2].f(response), 4)}.</FlowReadout>
  </FlowLab>;
}

export function BlockGateLab() {
  const [first, setFirst] = useState(1), [coefficient, setCoefficient] = useState(1), [write, setWrite] = useState(.5);
  const base = blockDefault(), input = [first, 2, -1, -2], gate = [[coefficient, 0, 0], [0, -1, 0], [0, 0, 1], [0, 0, 0]];
  const down = base.down.map((r, i) => r.map((v, j) => (i === 2 && j === 2 ? write : v)));
  const trace = gatedFeedforwardTrace(input, base.up, gate, down);
  return <FlowLab id="block-gate" label="Two routes that multiply before the write">
    <Canvas label="The same input feeds an up map and a gate map. The gate responses pass through SiLU and multiply the up responses; the products scale the down-map write rows, whose sum is the update." draw={U =>
      panelDrawing(U, ['1. two routes, multiplied', '2. write'], 250, (i, w) => {
        if (i) return downPanel({ w, hidden: trace.hidden, map: down, output: trace.output, title: 'down map, × each product' });
        const half = (w - 10) / 2, a = upPanel({ w: half, input, map: base.up, responses: trace.value, title: 'up map', short: true });
        const b = upPanel({ w: half, input, map: gate, responses: trace.gateLogits, hidden: trace.gateResponse, activation: 'SiLU', title: 'gate map', short: true });
        const cw = Math.min(50, (w - 60) / 3), left = (w - 3 * cw) / 2, top = b.height + 34, up = 26 + (half - 26) / 2;
        return { height: top + 18, el: <g>{a.el}<g transform={`translate(${half + 10} 0)`}>{b.el}</g>
          <Op x={w / 2} y={b.height + 4} w={20} h={18} lines="⊗" />
          <Wire points={[[up, a.height - 1], [up, b.height + 13], [w / 2 - 10, b.height + 13]]} /><Wire points={[[half + 10 + up, b.height], [half + 10 + up, b.height + 13], [w / 2 + 10, b.height + 13]]} />
          <Wire points={[[w / 2, b.height + 22], [w / 2, top]]} /><Cells x={left} y={top} cw={cw} rows={trace.hidden} /></g> };
      })} />
    <FlowControls><FlowSlider name="Input feature 1" value={first} min={-3} max={3} step={.25} onChange={setFirst} /><FlowSlider name="Gate 1's weight on input 1" value={coefficient} min={-2} max={2} step={.25} onChange={setCoefficient} /><FlowSlider name="Write 3's weight on output 3" value={write} min={-2} max={2} step={.25} onChange={setWrite} /></FlowControls>
    <FlowReadout data-result="gate">The up responses {row(trace.value)} times the gate values {row(trace.gateResponse)} give {row(trace.hidden)}, which write {row(trace.output)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ §5: the complete block */

export function BlockAttentionLab() {
  const [other, setOther] = useState(3), [receiver, setReceiver] = useState(1);
  const base = blockDefault(), trace = traceBlock({ ...base, inputs: [base.inputs[0], [other, 0, 2, 1]] });
  const h = trace.attentionInput, weights = trace.weights[receiver];
  return <FlowLab id="block-attention" label="How one position reads both positions">
    <Canvas label="The receiving row is multiplied feature by feature with each row it reads. Each sum divided by two is a score; softmax turns the scores into weights; the weighted rows add to the attention update." draw={full => {
      const U = Math.min(full, 480), off = (full - U) / 2, nameW = 50, endW = 38, cw = (U - nameW - endW) / 4;
      const line = (y, name, values, role, end, c) => <g key={y}><T x={0} y={y + 12} a="start" c={ink[role]}>{name}</T><Cells x={nameW} y={y} cw={cw} rows={values} role={role} />{end && <T x={U} y={y + 12} a="end" c={c ?? ink.text}>{end}</T>}</g>;
      return { height: 232, el: <g transform={`translate(${off} 0)`}>
        <T x={U} y={42} a="end" c={ink.muted}>score</T>
        {line(0, `reader ${receiver + 1}`, h[receiver], 'computed')}
        {[0, 1].map(j => <g key={j}>{line(30 + 46 * j, `row ${j + 1}`, h[j], 'computed')}{line(50 + 46 * j, 'product', h[j].map((v, i) => v * h[receiver][i]), 'computed', num(dot(h[j], h[receiver]) / 2))}</g>)}
        <T x={0} y={139} a="start" c={ink.muted}>softmax</T>
        {[0, 1].map(j => <g key={j}><rect x={nameW + j * 2 * cw + 2} y={130} width={Math.max(1, weights[j] * (2 * cw - 40))} height={11} fill={ink.computed} /><T x={nameW + j * 2 * cw + 8 + weights[j] * (2 * cw - 40)} y={139} a="start">{num(weights[j])}</T></g>)}
        {[0, 1].map(j => line(152 + 20 * j, `from ${j + 1}`, h[j].map(v => v / 4 * weights[j]), 'computed'))}
        {line(204, 'update', trace.update[receiver], 'computed')}
        <line x1={nameW} x2={nameW + 4 * cw} y1={198} y2={198} stroke={ink.op} strokeWidth="1.2" />
      </g> };
    }} />
    <FlowControls><FlowSlider name="First feature of position 2" value={other} min={-3} max={6} step={.25} onChange={setOther} /><FlowChoice label="Reading position" options={[[0, '1'], [1, '2']]} value={receiver} onChange={setReceiver} /></FlowControls>
    <FlowReadout data-result="attention">Position {receiver + 1} gives weight {num(weights[0])} to position 1 and {num(weights[1])} to position 2. Its attention update is {row(trace.update[receiver])}.</FlowReadout>
  </FlowLab>;
}

export function BlockTraceLab() {
  const [pre, setPre] = useState(true), [receiver, setReceiver] = useState(1), [branch, setBranch] = useState(1);
  const trace = traceBlock({ ...blockDefault(), branch, pre });
  return <FlowLab id="block-trace" label="One position's row at every stage of the block">
    <Canvas label={`The ${pre ? 'pre' : 'post'}-norm block from top to bottom, with position ${receiver + 1}'s four numbers at every stage and the saved rows on the side rail`} draw={full => {
      const U = Math.min(full, 420), off = (full - U) / 2, part = stack(stages(trace, receiver, pre, branch, true), { w: U, nameW: 62, gap: 9, opW: 116 });
      return { height: part.height + 2, el: <g transform={`translate(${off} 1)`}>{part.el}</g> };
    }} />
    <FlowControls><FlowChoice label="Wiring" options={[[true, 'Pre-norm'], [false, 'Post-norm']]} value={pre} onChange={setPre} /><FlowChoice label="Position" options={[[0, '1'], [1, '2']]} value={receiver} onChange={setReceiver} /><FlowSlider name="Size of both learned updates, λ" value={branch} min={0} max={2} step={.1} onChange={value => setBranch(Number(value.toFixed(1)))} /></FlowControls>
    <FlowReadout data-result="block">Inside the FFN, the three ReLU responses are {row(trace.hidden[receiver])}. Position {receiver + 1} leaves the block as {row(trace.output[receiver])}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ §7: which scalar is differentiated? */

export function BlockProbeLab() {
  const [contrast, setContrast] = useState(0), [spreadValue, setSpread] = useState(1);
  const input = [1, 2, 5, 8].map(x => 4 + spreadValue * (x - 4)), probe = [1, 1 - 2 * contrast, 1 - contrast, 1 - contrast];
  const result = normalizationProbe(input, probe), output = layerNorm(input), products = output.map((v, i) => v * probe[i]);
  return <FlowLab id="block-probe" label="Choose the scalar whose gradient is measured">
    <Canvas label="Input row, LayerNorm output, probe weights and their products, which add to one scalar. Below, in orange, the derivative of that scalar with respect to each input feature." draw={full => {
      const U = Math.min(full, 440), off = (full - U) / 2, nameW = 74, cw = (U - nameW) / 4;
      const rows = [['input', input, 'input'], ['LayerNorm', output, 'computed'], ['× probe', probe, 'op'], ['product', products, 'computed']];
      return { height: 150, el: <g transform={`translate(${off} 0)`}>{rows.map(([name, values, role], r) => <g key={name}><T x={0} y={12 + 22 * r} a="start" c={ink[role]}>{name}</T><Cells x={nameW} y={22 * r} cw={cw} rows={values} role={role} /></g>)}
        <T x={U} y={101} a="end">{`sum of products = ${num(result.scalar)}`}</T>
        <Wire points={[[nameW - 8, 98], [nameW - 8, 121], [nameW - 1, 121]]} c={ink.backward} dash="4 3" />
        <T x={0} y={125} a="start" c={ink.backward}>gradient</T><Cells x={nameW} y={113} cw={cw} rows={result.gradient} role="backward" />
        <T x={nameW + 2 * cw} y={144} c={ink.backward}>change in sum per unit of input</T></g> };
    }} />
    <FlowControls><FlowSlider name="Contrast: 0 = sum, 1 = first minus second" value={contrast} min={0} max={1} step={.05} onChange={value => setContrast(Number(value.toFixed(2)))} /><FlowSlider name="Input spread about mean 4" value={spreadValue} min={.01} max={2} step={.01} onChange={value => setSpread(Number(value.toFixed(2)))} /></FlowControls>
    <FlowReadout data-result="probe">The scalar is {num(result.scalar)} and its input gradient has length {num(Math.hypot(...result.gradient))}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ §9: work */

const grouped = value => String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ',');
export function BlockCostsLab() {
  const [length, setLength] = useState(512), [width, setWidth] = useState(512), at = L => blockCosts(L, width, 4 * width), result = at(length);
  const log = v => Math.log10(v), series = [['maps', 'maps', ink.param], ['pairs', 'pairs', ink.computed]];
  return <FlowLab id="block-cost" label="Work against sequence length and width">
    <Canvas label="Multiply-accumulates against sequence length on logarithmic axes: the learned maps grow in proportion to length and the pairwise attention products grow with its square" draw={full => {
      const U = Math.min(full, 480), off = (full - U) / 2;
      const plot = linePlot({ x: 0, y: 0, w: U, h: 165, xDomain: [64, 8192], yDomain: [5e5, 2e11], xScale: log, yScale: log, xTicks: [64, 512, 4096].map(v => [v, String(v)]), yTicks: [[1e6, '1M'], [1e8, '100M'], [1e10, '10B']], nameW: 42, tickW: 34,
        xLabel: 'sequence length L', yLabel: 'MACs (each step × 100)', series: series.map(([key, name, c]) => ({ name, c, points: [64, 8192].map(L => [L, at(L)[key]]) })),
        children: ({ X, Y, py, h }) => <g><line x1={X(length)} x2={X(length)} y1={py} y2={py + h} stroke={ink.text} strokeWidth="1" strokeDasharray="3 3" />{series.map(([key,, c]) => <circle key={key} cx={X(length)} cy={Y(result[key])} r="3.5" fill={c} />)}</g> });
      return { height: plot.height, el: <g transform={`translate(${off} 0)`}>{plot.el}</g> };
    }} />
    <FlowControls><FlowSlider name="Sequence length L" value={length} min={64} max={8192} step={64} onChange={setLength} format={String} /><FlowSlider name="Feature width d" value={width} min={64} max={1024} step={64} onChange={setWidth} format={String} /></FlowControls>
    <FlowReadout data-result="cost">At L = {length} and d = {width}, the learned maps take {num(result.maps / 1e9)} billion MACs and the pairwise attention products take {num(result.pairs / 1e9)} billion.</FlowReadout>
    <Table caption="Counts for one block with 8 heads, f = 4d and one sequence" headers={['Quantity', 'Count']} rows={[
      ['Learned parameters', grouped(result.parameters)], ['Attention scores', grouped(result.attentionEntries)], ['FFN hidden values', grouped(result.hiddenEntries)], ['Cached keys and values', grouped(result.cacheEntries)]]} />
  </FlowLab>;
}
