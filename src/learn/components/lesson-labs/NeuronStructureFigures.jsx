import { useId, useState } from 'react';
import { neuronAnatomy, xorWiring } from '../../data/neuron-structure.js';
import { perceptronData } from '../../data/perceptron-data.js';
import { Choice, fmt, NumberControl, PerceptronTable } from './PerceptronShared.jsx';
import { Canvas, ink, Label, Markers, textWidth } from './PerceptronCanvas.jsx';
import './neuron-structure.css';

// Diagram node and equation line use the same precision so the two readings agree.
const shown = value => fmt(value, 4);
const term = value => (value < 0 ? `(${fmt(value)})` : fmt(value));

function Arrow({ start, end, marker, label, labelAt, anchor = 'middle', computed = false }) {
  return <g>
    <path className="neuron-wire" d={`M ${start.join(' ')} L ${end.join(' ')}`} markerEnd={`url(#${marker})`} />
    {label && <text className={`neuron-edge-label${computed ? ' is-computed' : ''}`} x={labelAt[0]} y={labelAt[1]} textAnchor={anchor}>{label}</text>}
  </g>;
}

// Circles are values: cyan supplied inputs, violet computed values.
function ValueNode({ x, y, label, value, kind = 'input', radius = 31 }) {
  return <g className={`neuron-node neuron-node--${kind}`}>
    <circle cx={x} cy={y} r={radius} />
    <text x={x} y={y - 5} textAnchor="middle">{label}</text>
    <text className="neuron-value" x={x} y={y + 16} textAnchor="middle">{value}</text>
  </g>;
}

// Rounded rectangles are operations, drawn with a neutral white outline.
function OperationNode({ x, y, width, label, detail }) {
  return <g className="neuron-node neuron-node--operation">
    <rect x={x - width / 2} y={y - 30} width={width} height="60" rx="12" />
    <text x={x} y={y - 6} textAnchor="middle">{label}</text>
    <text className="neuron-detail" x={x} y={y + 16} textAnchor="middle">{detail}</text>
  </g>;
}

function Circuit({ compact, type, title, children }) {
  const id = useId();
  const marker = `${id}-arrow`;
  const viewBox = type === 'single'
    ? (compact ? '0 0 300 540' : '0 0 760 250')
    : (compact ? '0 0 360 560' : '0 0 680 330');
  return <svg className={`neuron-circuit ${compact ? 'neuron-circuit--compact' : 'neuron-circuit--wide'}`} viewBox={viewBox} role="img" aria-labelledby={`${id}-title`}>
    <title id={`${id}-title`}>{title}</title>
    <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="#b9b5af" /></marker></defs>
    {children(marker)}
  </svg>;
}

function AnatomyCircuit({ compact, input, bias, result }) {
  const title = `One neuron. Inputs x₁ = 2 and x₂ = ${fmt(input)} arrive on connections with weights 1.5 and −2. The sum operation adds the two products and the bias ${fmt(bias)}, giving z = ${fmt(result.score)}. The step activation outputs a = ${shown(result.output)}.`;
  return <Circuit compact={compact} type="single" title={title}>{marker => compact ? <>
    <rect className="neuron-boundary" x="28" y="168" width="244" height="262" rx="12" />
    <text className="neuron-caption" x="40" y="420" textAnchor="start">one neuron</text>
    <Arrow start={[70, 87]} end={[128, 220]} marker={marker} label="w₁ = 1.5" labelAt={[88, 150]} anchor="end" />
    <Arrow start={[230, 87]} end={[172, 220]} marker={marker} label="w₂ = −2" labelAt={[212, 150]} anchor="start" />
    <Arrow start={[150, 280]} end={[150, 318]} marker={marker} label={`z = ${fmt(result.score)}`} labelAt={[160, 304]} anchor="start" computed />
    <Arrow start={[150, 378]} end={[150, 452]} marker={marker} />
    <ValueNode x={70} y={56} label="x₁" value="2" />
    <ValueNode x={230} y={56} label="x₂" value={fmt(input)} />
    <OperationNode x={150} y={250} width={150} label="Σ + b" detail={`add, bias ${fmt(bias)}`} />
    <OperationNode x={150} y={348} width={170} label="step φ" detail="1 if z > 0, else 0" />
    <ValueNode x={150} y={486} label="a" value={shown(result.output)} kind="computed" />
    <text className="neuron-caption" x="150" y="16" textAnchor="middle">inputs (given)</text>
    <text className="neuron-caption" x="196" y="514" textAnchor="start">output</text>
  </> : <>
    <rect className="neuron-boundary" x="240" y="22" width="352" height="206" rx="12" />
    <text className="neuron-caption" x="416" y="46" textAnchor="middle">one neuron: sum, then activation</text>
    <Arrow start={[103, 74]} end={[280, 118]} marker={marker} label="w₁ = 1.5" labelAt={[186, 78]} />
    <Arrow start={[103, 186]} end={[280, 142]} marker={marker} label="w₂ = −2" labelAt={[186, 196]} />
    <Arrow start={[360, 130]} end={[436, 130]} marker={marker} label={`z = ${fmt(result.score)}`} labelAt={[398, 116]} computed />
    <Arrow start={[566, 130]} end={[652, 130]} marker={marker} />
    <ValueNode x={72} y={74} label="x₁" value="2" />
    <ValueNode x={72} y={186} label="x₂" value={fmt(input)} />
    <OperationNode x={320} y={130} width={80} label="Σ + b" detail={`b = ${fmt(bias)}`} />
    <OperationNode x={501} y={130} width={130} label="step φ" detail="1 if z > 0" />
    <ValueNode x={690} y={130} label="a" value={shown(result.output)} kind="computed" />
    <text className="neuron-caption" x="72" y="22" textAnchor="middle">inputs (given)</text>
    <text className="neuron-caption" x="690" y="80" textAnchor="middle">output</text>
  </>}</Circuit>;
}

// §1: the anatomy of one neuron, using the step activation the template already used.
export function NeuronAnatomyFigure() {
  const [input, setInput] = useState(-1);
  const [bias, setBias] = useState(-1);
  const result = neuronAnatomy(input, bias, 'step');
  return <figure id="neuron-anatomy" className="neuron-structure" data-figure="neuron-anatomy">
    <div className="neuron-drawing">
      {[false, true].map(compact => <AnatomyCircuit key={String(compact)} compact={compact} input={input} bias={bias} result={result} />)}
    </div>
    <p className="flow-readout neuron-equation"><span className="neuron-input-label">inputs (2, {fmt(input)})</span> → <span className="neuron-weight-label">products 1.5 × 2 = {fmt(result.contributions[0])} and −2 × {term(input)} = {fmt(result.contributions[1])}</span> → <span>sum with bias: z = {fmt(result.contributions[0])} + {term(result.contributions[1])} + {term(bias)} = <strong>{fmt(result.score)}</strong></span> → <span className="neuron-activation-label">step(z) = <strong>{shown(result.output)}</strong></span></p>
    <div className="flow-controls">
      <NumberControl name="Input x₂" min={-3} max={3} step={.25} value={input} onChange={setInput} />
      <NumberControl name="Bias b" min={-6} max={4} step={.25} value={bias} onChange={setBias} />
    </div>
  </figure>;
}

const lossLesson = '/learn/path/full-curriculum/loss-functions-ce-mse-focal-contrastive-triplet?module=deep-learning-fundamentals#from-a-prediction-to-an-update';
const backpropLesson = '/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals';

const grey = value => `rgb(${Math.round(value / 16 * 255)},${Math.round(value / 16 * 255)},${Math.round(value / 16 * 255)})`;

// §5: one training step of the digit network as tensors. Widths are drawn to scale in the
// feature axis (64, 32 and 10 columns); the 280 batch rows are drawn at a fixed height
// with one image row highlighted in every batch tensor.
export function TrainingStepFigure() {
  const id = useId();
  const sourceId = perceptronData.splits.trainSourceIds[0];
  const image = perceptronData.digits.find(row => row.sourceId === sourceId);
  const layout = (width, fs) => {
    const lane = 2.5 * fs, x0 = lane;
    const labelSpace = textWidth('W₁ 32 × 64', fs) + 1.6 * fs;
    const k = Math.max(1.5, Math.min(4, (width - x0 - labelSpace) / 64));
    const batchH = 5 * fs, gap = 2 * fs, labelGap = 2.4 * fs;
    let y = 0.4 * fs;
    const X = { y, h: batchH, w: 64 * k }; y += batchH + gap;
    const W1 = { y, h: 32 * k, w: 64 * k }; y += Math.max(32 * k, 4.3 * fs) + labelGap;
    const H = { y, h: batchH, w: 32 * k }; y += batchH + gap;
    const W2 = { y, h: 10 * k, w: 32 * k }; y += Math.max(10 * k, 2.9 * fs) + gap;
    const Z = { y, h: batchH, w: 10 * k }; y += batchH + labelGap;
    const cell = Math.min(1.5 * fs, (width - x0 - textWidth('p for row 1', fs) - 1.4 * fs) / 10);
    const P = { y, h: 1.5 * fs, w: 10 * cell, cell }; y += 1.5 * fs + 3.7 * fs;
    const Lo = { y, h: 1.5 * fs, w: 1.5 * fs }; y += 1.5 * fs;
    return { lane, x0, k, X, W1, H, W2, Z, P, Lo, height: y + 3.6 * fs };
  };
  const label = `One training step on the digit network, drawn as tensors. The batch X has 280 rows of 64 pixel values; row 1 is source image ${sourceId}, a ${image.digit}. Multiplying by W₁ transposed (32 × 64) and adding b₁ (32 values), then the activation, gives H with 280 rows of 32 hidden values. Multiplying by W₂ transposed (10 × 32) and adding b₂ gives 280 rows of 10 logits. Softmax turns each row into 10 shares; the loss averages −log of the true digit's share over the 280 rows. Gradients flow back from the loss to W₁, b₁, W₂ and b₂, and an Adam step writes updated values into them.`;
  return <figure className="neuron-structure" id="neuron-training-loop" data-figure="neuron-training-loop">
    <Canvas maxWidth={600} label={label} height={(width, fs) => layout(width, fs).height}>{({ width, fs }) => {
      const L = layout(width, fs), { x0, k } = L;
      const ax = x0 + 1.5 * fs;
      const right = b => x0 + b.w + 0.8 * fs;
      const stripe = b => b.y + 0.35 * fs;
      const block = (b, stroke, fill) => <rect x={x0} y={b.y} width={b.w} height={b.h} fill={fill} stroke={stroke} strokeWidth="2" />;
      const row = b => <rect x={x0 + 1} y={stripe(b)} width={b.w - 2} height={0.55 * fs} fill="none" stroke={ink.trace} strokeWidth="2" />;
      const arrow = (from, to, text) => <g>
        <line x1={ax} x2={ax} y1={from} y2={to - 2} stroke={ink.axis} strokeWidth="1.8" markerEnd={`url(#${id}-fwd)`} />
        {text && <Label x={ax + 0.7 * fs} y={(from + to) / 2 + 0.32 * fs} fill={ink.op}>{text}</Label>}
      </g>;
      const bias = b => <rect x={x0 + b.w + 0.4 * fs} y={b.y} width={Math.max(6, 1.5 * k)} height={b.h} fill={ink.paramFill} stroke={ink.param} strokeWidth="2" />;
      const paramRight = b => x0 + b.w + 0.4 * fs + Math.max(6, 1.5 * k) + 0.7 * fs;
      const thumb = { x: right(L.X), y: L.X.y + 1.5 * fs, c: Math.max(4, 0.42 * fs) };
      const lossMid = L.Lo.y + L.Lo.h / 2, gradX = 0.9 * fs;
      return <>
        <Markers id={id} />
        {/* X: the batch of images */}
        {block(L.X, ink.data, ink.dataFill)}{row(L.X)}
        <Label x={right(L.X)} y={L.X.y + 0.9 * fs} fill={ink.data} weight={600}>X 280 × 64</Label>
        <line x1={x0 + L.X.w} x2={thumb.x - 3} y1={stripe(L.X) + 0.27 * fs} y2={thumb.y + 4 * thumb.c} stroke={ink.trace} strokeWidth="1.2" />
        {image.pixels.map((v, i) => <rect key={i} x={thumb.x + (i % 8) * thumb.c} y={thumb.y + Math.floor(i / 8) * thumb.c} width={thumb.c} height={thumb.c} fill={grey(v)} />)}
        <rect x={thumb.x} y={thumb.y} width={8 * thumb.c} height={8 * thumb.c} fill="none" stroke={ink.trace} strokeWidth="1.5" />
        <Label x={thumb.x} y={thumb.y + 8 * thumb.c + 1.1 * fs} fill={ink.muted}>{`row 1: a ${image.digit}`}</Label>
        {arrow(L.X.y + L.X.h, L.W1.y)}
        {/* W1 and b1 */}
        {block(L.W1, ink.param, ink.paramFill)}{bias(L.W1)}
        <Label x={paramRight(L.W1)} y={L.W1.y + 0.9 * fs} fill={ink.op}>× W₁ᵀ + b₁</Label>
        <Label x={paramRight(L.W1)} y={L.W1.y + 2.4 * fs} fill={ink.param} weight={600}>W₁ 32 × 64</Label>
        <Label x={paramRight(L.W1)} y={L.W1.y + 3.85 * fs} fill={ink.param} weight={600}>b₁ 32</Label>
        {arrow(L.W1.y + L.W1.h, L.H.y, 'then φ, entry by entry')}
        {/* H */}
        {block(L.H, ink.computed, ink.computedFill)}{row(L.H)}
        <Label x={right(L.H)} y={L.H.y + 0.9 * fs} fill={ink.computed} weight={600}>H 280 × 32</Label>
        {arrow(L.H.y + L.H.h, L.W2.y)}
        {/* W2 and b2 */}
        {block(L.W2, ink.param, ink.paramFill)}{bias(L.W2)}
        <Label x={paramRight(L.W2)} y={L.W2.y + 0.9 * fs} fill={ink.op}>× W₂ᵀ + b₂</Label>
        <Label x={paramRight(L.W2)} y={L.W2.y + 2.4 * fs} fill={ink.param} weight={600}>W₂ 10 × 32 · b₂ 10</Label>
        {arrow(L.W2.y + Math.max(L.W2.h, 2.9 * fs) - 0.2 * fs, L.Z.y)}
        {/* logits */}
        {block(L.Z, ink.computed, ink.computedFill)}{row(L.Z)}
        <Label x={right(L.Z)} y={L.Z.y + 0.9 * fs} fill={ink.computed} weight={600}>logits 280 × 10</Label>
        {arrow(L.Z.y + L.Z.h, L.P.y, 'softmax of row 1')}
        {/* shares for the highlighted row */}
        {Array.from({ length: 10 }, (_, d) => <g key={d}>
          <rect x={x0 + d * L.P.cell} y={L.P.y} width={L.P.cell} height={L.P.h} fill={ink.computedFill} stroke={d === image.digit ? ink.trace : ink.computed} strokeWidth={d === image.digit ? 3 : 1.2} />
          <Label x={x0 + (d + 0.5) * L.P.cell} y={L.P.y + 1.05 * fs} anchor="middle" fill={ink.computed}>{d}</Label>
        </g>)}
        <Label x={x0 + L.P.w + 0.7 * fs} y={L.P.y + 1.05 * fs} fill={ink.computed} weight={600}>p for row 1</Label>
        <line x1={ax} x2={ax} y1={L.P.y + L.P.h} y2={L.Lo.y - 2} stroke={ink.axis} strokeWidth="1.8" markerEnd={`url(#${id}-fwd)`} />
        <Label x={ax + 0.7 * fs} y={L.P.y + L.P.h + 1.45 * fs} fill={ink.op}>{`−log p of the true digit (${image.digit} here),`}</Label>
        <Label x={ax + 0.7 * fs} y={L.P.y + L.P.h + 2.9 * fs} fill={ink.op}>averaged over all 280 rows</Label>
        {/* the loss and the return path */}
        <rect x={x0} y={L.Lo.y} width={L.Lo.w} height={L.Lo.h} fill={ink.computedFill} stroke={ink.computed} strokeWidth="2" />
        <Label x={x0 + L.Lo.w + 0.7 * fs} y={L.Lo.y + 1.05 * fs} fill={ink.computed} weight={600}>loss L, one number</Label>
        <path d={`M${x0 - 2},${lossMid} L${gradX},${lossMid} L${gradX},${L.W1.y + L.W1.h / 2}`} fill="none" stroke={ink.grad} strokeWidth="2" strokeDasharray="6 4" />
        {[L.W1, L.W2].map((b, i) => <line key={i} x1={gradX} x2={x0 - 3} y1={b.y + b.h / 2} y2={b.y + b.h / 2} stroke={ink.grad} strokeWidth="2" strokeDasharray="6 4" markerEnd={`url(#${id}-grad)`} />)}
        <Label x={0.3 * fs} y={L.Lo.y + L.Lo.h + 1.5 * fs} fill={ink.grad} weight={600}>gradients (Backpropagation),</Label>
        <Label x={0.3 * fs} y={L.Lo.y + L.Lo.h + 2.95 * fs} fill={ink.grad} weight={600}>then an Adam step writes W, b</Label>
      </>;
    }}</Canvas>
    <figcaption>One training step, read downward. Cyan is data, amber the learned parameters, violet computed values; block widths follow the feature counts 64, 32 and 10 (W₁ and W₂ are to scale in both directions), while the three batch tensors are drawn shortened: their 280 rows would be almost nine times taller than W₁'s 32. The white outline at the top follows image row 1 through every batch tensor. The dashed orange path returns from the loss to W₁, b₁, W₂ and b₂. The program repeats this step 200 times, each time on all 280 images at once, with Adam at learning rate 0.01. The <a href={lossLesson}>Loss Functions lesson</a> follows this loop with numbers for one prediction, and <a href={backpropLesson}>Backpropagation</a> traces the return path.</figcaption>
  </figure>;
}

function NetworkCircuit({ compact, x1, x2, nonlinear, result }) {
  const h = result.hidden;
  const activationName = nonlinear ? 'ReLU' : 'identity';
  const title = `Inputs ${fmt(x1)} and ${fmt(x2)}. Each input connection has weight 1. Hidden neurons use ${activationName}, biases 0 and −1, outputs ${fmt(h[0])} and ${fmt(h[1])}. The output neuron has no activation, weights 1 and −2 and bias 0, giving ${fmt(result.output)}.`;
  const inputs = compact ? [[70, 70], [290, 70]] : [[60, 100], [60, 256]];
  const hidden = compact ? [[70, 270], [290, 270]] : [[312, 100], [312, 256]];
  const output = compact ? [180, 470] : [600, 178];
  // Every wire gets its own weight label near its arrowhead, placed clear of the crossing.
  const inEdge = (source, target, i, j) => {
    const straight = i === j;
    if (compact) return [[source[0], source[1] + 31], [target[0] + (straight ? 0 : i < j ? -24 : 24), target[1] - (straight ? 34 : 25)]];
    return [[source[0] + 31, source[1]], [target[0] - (straight ? 34 : 29), target[1] + (straight ? 0 : i < j ? -17 : 17)]];
  };
  const inLabel = (i, j) => compact
    ? [[38, 178], [234, 196], [126, 196], [322, 178]][i * 2 + j]
    : [[200, 88], [236, 247], [236, 118], [200, 278]][i * 2 + j];
  const outEdge = i => compact
    ? [[hidden[i][0] + (i ? -12 : 12), hidden[i][1] + 32], [output[0] + (i ? 16 : -16), output[1] - 30]]
    : [[hidden[i][0] + 34, hidden[i][1]], [output[0] - 34, output[1] + (i ? 10 : -10)]];
  const outLabel = i => compact ? [i ? 266 : 94, 382] : [454, i ? 252 : 102];
  return <Circuit compact={compact} type="network" title={title}>{marker => <>
    {inputs.flatMap((source, i) => hidden.map((target, j) => {
      const [start, end] = inEdge(source, target, i, j);
      return <Arrow key={`${i}-${j}`} start={start} end={end} marker={marker} label="w = 1" labelAt={inLabel(i, j)} />;
    }))}
    {hidden.map((_, i) => {
      const [start, end] = outEdge(i);
      return <Arrow key={i} start={start} end={end} marker={marker} label={i ? 'w = −2' : 'w = 1'} labelAt={outLabel(i)} />;
    })}
    {inputs.map(([x, y], i) => <ValueNode key={i} x={x} y={y} label={i ? 'x₂' : 'x₁'} value={fmt(i ? x2 : x1)} />)}
    {hidden.map(([x, y], i) => <g key={i}>
      <ValueNode x={x} y={y} label={i ? 'h₂' : 'h₁'} value={fmt(h[i])} kind="computed" radius={34} />
      {compact ? <>
        <text className="neuron-activation-text" x={i ? x - 42 : x + 42} y={y - 4} textAnchor={i ? 'end' : 'start'}>{activationName}</text>
        <text className="neuron-bias" x={i ? x - 42 : x + 42} y={y + 17} textAnchor={i ? 'end' : 'start'}>b = {i ? '−1' : '0'}</text>
      </> : <>
        <text className="neuron-activation-text" x={x} y={y - 45} textAnchor="middle">{activationName}</text>
        <text className="neuron-bias" x={x} y={y + 55} textAnchor="middle">b = {i ? '−1' : '0'}</text>
      </>}
    </g>)}
    <ValueNode x={output[0]} y={output[1]} label="q" value={fmt(result.output)} kind="computed" radius={34} />
    {compact ? <>
      <text className="neuron-caption" x="180" y="22" textAnchor="middle">inputs (given)</text>
      <text className="neuron-caption" x="180" y="340" textAnchor="middle">hidden layer</text>
      <text className="neuron-caption" x="180" y="528" textAnchor="middle">output neuron: no activation</text>
      <text className="neuron-bias" x="180" y="550" textAnchor="middle">b = 0</text>
    </> : <>
      <text className="neuron-caption" x="60" y="34" textAnchor="middle">inputs (given)</text>
      <text className="neuron-caption" x="312" y="26" textAnchor="middle">hidden layer</text>
      <text className="neuron-caption" x="600" y="80" textAnchor="middle">output neuron</text>
      <text className="neuron-caption" x="600" y="102" textAnchor="middle">no activation</text>
      <text className="neuron-bias" x="600" y="233" textAnchor="middle">b = 0</text>
    </>}
  </>}</Circuit>;
}

const cornerOptions = [['00', '(0, 0)'], ['01', '(0, 1)'], ['10', '(1, 0)'], ['11', '(1, 1)']];

// §3: two hidden neurons and one output neuron, with every weight and bias drawn.
export function XorNetworkLab() {
  const [corner, setCorner] = useState('11');
  const [nonlinear, setNonlinear] = useState(true);
  const x1 = Number(corner[0]), x2 = Number(corner[1]);
  const result = xorWiring(x1, x2, nonlinear);
  const name = nonlinear ? 'ReLU' : 'identity';
  return <figure className="neuron-structure" id="neuron-network-wiring" data-figure="neuron-network-wiring">
    <div className="neuron-drawing">{[false, true].map(compact => <NetworkCircuit key={String(compact)} compact={compact} x1={x1} x2={x2} nonlinear={nonlinear} result={result} />)}</div>
    <div className="flow-readout neuron-forward-trace">
      <p>h₁: z₁ = {fmt(x1)} + {fmt(x2)} + 0 = {fmt(result.scores[0])}; {name} gives <strong>h₁ = {fmt(result.hidden[0])}</strong>.</p>
      <p>h₂: z₂ = {fmt(x1)} + {fmt(x2)} − 1 = {fmt(result.scores[1])}; {name} gives <strong>h₂ = {fmt(result.hidden[1])}</strong>.</p>
      <p>q = 1 × {fmt(result.hidden[0])} − 2 × {term(result.hidden[1])} + 0 = <strong>{fmt(result.output)}</strong>; XOR's target here is {Number(x1 !== x2)}.</p>
    </div>
    <div className="flow-controls">
      <Choice label="Input corner" options={cornerOptions} value={corner} onChange={setCorner} />
      <Choice label="Hidden activation" options={[[true, 'ReLU'], [false, 'identity (none)']]} value={nonlinear} onChange={setNonlinear} />
    </div>
    <PerceptronTable caption={`All four corners with the same weights and biases, hidden activation ${name}`} headers={['Inputs', 'XOR target', `q with ${name}`]} rows={cornerOptions.map(([key, label]) => [label, Number(key[0] !== key[1]), xorWiring(+key[0], +key[1], nonlinear).output])} />
  </figure>;
}
