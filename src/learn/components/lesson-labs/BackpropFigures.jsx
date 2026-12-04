import { useId, useState } from 'react';
import { biasGradient, broadcastSensitivity, checkpointSchedule, directionalProducts } from '../../data/backprop-models.js';
import { backpropTraining } from '../../data/backprop-training.js';
import { BREAK, BackpropFigure, BackpropSteps, BackpropTable, Canvas, Flow, Key, Label, Markers, cellStyle, collapseItem, flowLayout, gridItem, ink, numberText as f, opItem, textWidth, titleItem } from './BackpropShared.jsx';
import { FlowReadout } from './LessonFlow.jsx';

const sizeFor = (cap, divisor) => (width, rem) => Math.max(13, Math.min(cap, 0.75 * rem, width / divisor));

function FlowCanvas({ label, items, maxWidth = 760, size = sizeFor(17, 30) }) {
  const id = `bp-flow-${useId().replace(/:/g, '')}`;
  return <Canvas label={label} maxWidth={maxWidth} size={size} height={(W, fs) => flowLayout(items(fs), W - 2, fs).height}>{({ width: W, fs }) => {
    const layout = flowLayout(items(fs), W - 2, fs);
    return <g transform="translate(1 0)"><Markers id={id} /><Flow layout={layout} fs={fs} markerId={id} /></g>;
  }}</Canvas>;
}

// §3: a bias broadcast down three rows; backward, each column of G collapses into one entry.
function broadcastItems(fs) {
  const c = 2.2 * fs;
  const g = spec => gridItem({ cw: c, ...spec }, fs);
  const G = broadcastSensitivity;
  return [
    titleItem('Forward: one bias row is reused down all 3 rows'),
    g({ label: 'XW [3,2]', colour: ink.computed, rows: 3, cols: 2, style: () => cellStyle.computed }),
    opItem('+', fs),
    g({ label: 'b [2]', colour: ink.param, rows: 3, cols: 2, style: r => (r === 0 ? cellStyle.param : cellStyle.ghost), text: (r, k) => `b${k ? '₂' : '₁'}` }),
    opItem('→', fs),
    g({ label: 'Z [3,2]', colour: ink.computed, rows: 3, cols: 2, style: () => cellStyle.computed, trace: { col: 0 } }),
    titleItem('Backward: each column of G is summed into one bias entry'),
    g({ label: 'G [3,2]', colour: ink.grad, rows: 3, cols: 2, style: () => cellStyle.grad, text: (r, k) => String(G[r][k]), trace: { col: 0 } }),
    collapseItem('sum rows', 3, c, 1.5 * c, fs),
    g({ label: '∂L/⁠∂b [2]', colour: ink.grad, rows: 1, cols: 2, offset: c, style: () => cellStyle.grad, text: (r, k) => String(biasGradient[k]), trace: { cells: [[0, 0]] } }),
  ];
}

export function BackpropBroadcastFigure() {
  const describe = `Forward: XW, a 3 by 2 grid, plus the bias b, one row of two amber entries b1 and b2 whose two dashed copies below stand for its reuse in rows 2 and 3, gives Z, 3 by 2. Backward: the incoming sensitivities G, 3 by 2, are ${G2text()}; dashed orange lines collapse the three rows into the bias's shape, giving ${biasGradient.join(' and ')}. Column 1 is outlined in Z, G and the result.`;
  return <BackpropFigure id="broadcast" title="A shared bias collects a column of sensitivities">
    <FlowCanvas label={describe} items={broadcastItems} maxWidth={620} />
    <Key items={[{ mark: 'box', colour: ink.param, fill: ink.paramFill, name: 'stored bias' }, { mark: 'box', colour: ink.dim, dash: '4 3', name: 'reuse, not stored' }, { mark: 'box', colour: ink.grad, fill: ink.gradFill, name: 'sensitivity' }]} />
    <figcaption>Forward, the two stored bias entries are used once in every row; the dashed copies are not separate numbers. Backward, every use returns its row's sensitivity to the same stored entry, so the three entries of each column of G add: 1 + 3 + 5 = 9 for b₁ and 2 + 4 + 6 = 12 for b₂. The result has the bias's own shape (2,).</figcaption>
  </BackpropFigure>;
}
const G2text = () => broadcastSensitivity.map(row => `(${row.join(', ')})`).join(', ');

// §3: the whole two-layer classifier for a batch, forward and backward, drawn as arrays.
const N = 3, D = 2, H = 3, C = 2;
function shapeItems(fs) {
  const c = 1.3 * fs;
  const g = spec => gridItem({ cw: c, ...spec }, fs);
  const tracedRow = { row: 0 };
  const tracedCol = { col: 0 };
  const ghost = role => r => (r === 0 ? cellStyle[role] : cellStyle.ghost);
  return [
    titleItem('Forward'),
    g({ label: 'X [N,D]', colour: ink.data, rows: N, cols: D, style: () => cellStyle.data, trace: tracedRow }),
    opItem('×', fs),
    g({ label: 'W₁ [D,H]', colour: ink.param, rows: D, cols: H, style: () => cellStyle.param }),
    opItem('+', fs),
    g({ label: 'b₁ [H]', colour: ink.param, rows: N, cols: H, style: ghost('param') }),
    opItem('→', fs),
    g({ label: 'Z₁ [N,H]', colour: ink.computed, rows: N, cols: H, style: () => cellStyle.computed, trace: tracedRow }),
    opItem('tanh', fs),
    g({ label: 'A₁ [N,H]', colour: ink.computed, rows: N, cols: H, style: () => cellStyle.computed, trace: tracedRow }),
    opItem('×', fs),
    g({ label: 'W₂ [H,C]', colour: ink.param, rows: H, cols: C, style: () => cellStyle.param }),
    opItem('+', fs),
    g({ label: 'b₂ [C]', colour: ink.param, rows: N, cols: C, style: ghost('param') }),
    opItem('→', fs),
    g({ label: 'Z₂ [N,C]', colour: ink.computed, rows: N, cols: C, style: () => cellStyle.computed, trace: tracedRow }),
    opItem('softmax', fs),
    g({ label: 'P [N,C]', colour: ink.computed, rows: N, cols: C, style: () => cellStyle.computed, trace: tracedRow }),
    titleItem('Backward: start from the logits', ink.grad),
    g({ label: 'G₂=(P−Y)/N', colour: ink.grad, rows: N, cols: C, style: () => cellStyle.grad, trace: tracedRow }),
    collapseItem('Σ over N', N, c, 1.5 * c, fs),
    g({ label: '∂L/⁠∂b₂ [C]', colour: ink.grad, rows: 1, cols: C, offset: c, style: () => cellStyle.grad }),
    titleItem('Weight W₂: sum over the examples', ink.grad),
    g({ label: 'A₁ᵀ [H,N]', colour: ink.computed, rows: H, cols: N, style: () => cellStyle.computed, trace: tracedCol }),
    opItem('×', fs, 'Σ N'),
    g({ label: 'G₂ [N,C]', colour: ink.grad, rows: N, cols: C, style: () => cellStyle.grad, trace: tracedRow }),
    opItem('→', fs),
    g({ label: '∂L/⁠∂W₂ [H,C]', colour: ink.grad, rows: H, cols: C, style: () => cellStyle.grad }),
    titleItem('Hidden units: sum over the classes, then the slope', ink.grad),
    g({ label: 'G₂ [N,C]', colour: ink.grad, rows: N, cols: C, style: () => cellStyle.grad, trace: tracedRow }),
    opItem('×', fs, 'Σ C'),
    g({ label: 'W₂ᵀ [C,H]', colour: ink.param, rows: C, cols: H, style: () => cellStyle.param }),
    opItem('→', fs),
    g({ label: '∂L/⁠∂A₁ [N,H]', colour: ink.grad, rows: N, cols: H, style: () => cellStyle.grad, trace: tracedRow }),
    opItem('⊙', fs),
    g({ label: '1−A₁² [N,H]', colour: ink.computed, rows: N, cols: H, style: () => cellStyle.computed, trace: tracedRow }),
    opItem('→', fs),
    g({ label: 'G₁ [N,H]', colour: ink.grad, rows: N, cols: H, style: () => cellStyle.grad, trace: tracedRow }),
    titleItem('Weight W₁ and bias b₁: sum over the examples', ink.grad),
    g({ label: 'Xᵀ [D,N]', colour: ink.data, rows: D, cols: N, style: () => cellStyle.data, trace: tracedCol }),
    opItem('×', fs, 'Σ N'),
    g({ label: 'G₁ [N,H]', colour: ink.grad, rows: N, cols: H, style: () => cellStyle.grad, trace: tracedRow }),
    opItem('→', fs),
    g({ label: '∂L/⁠∂W₁ [D,H]', colour: ink.grad, rows: D, cols: H, style: () => cellStyle.grad }),
    BREAK,
    g({ label: 'G₁ [N,H]', colour: ink.grad, rows: N, cols: H, style: () => cellStyle.grad, trace: tracedRow }),
    collapseItem('Σ over N', N, c, 1.5 * c, fs),
    g({ label: '∂L/⁠∂b₁ [H]', colour: ink.grad, rows: 1, cols: H, offset: c, style: () => cellStyle.grad }),
  ];
}

export function BackpropShapeFigure() {
  const describe = `The two-layer classifier for a batch drawn as grids to scale, with N = ${N} examples, D = ${D} inputs, H = ${H} hidden units and C = ${C} classes. Forward: X (N by D) times W1 (D by H) plus the bias b1, one stored row reused down the batch, gives Z1 (N by H); tanh gives A1; A1 times W2 (H by C) plus b2 gives the logits Z2 (N by C); softmax gives P. Backward in orange: G2 = (P − Y)/N has the logits' shape and its rows sum to the gradient of b2. A1 transposed (H by N) times G2 sums over the examples and gives the gradient of W2 (H by C). G2 times W2 transposed (C by H) sums over the classes and gives the gradient of A1 (N by H); multiplying entry by entry by 1 − A1 squared gives G1. X transposed (D by N) times G1 gives the gradient of W1 (D by H), and the rows of G1 sum to the gradient of b1. The first example's row is outlined in white wherever it appears; in the transposed arrays it is the first column.`;
  return <BackpropFigure id="shapes" title="Every backward step returns an array with the receiving object's shape">
    <FlowCanvas label={describe} items={shapeItems} />
    <Key items={[{ mark: 'box', colour: ink.data, fill: ink.dataFill, name: 'input X' }, { mark: 'box', colour: ink.param, fill: ink.paramFill, name: 'parameter' }, { mark: 'box', colour: ink.computed, fill: ink.computedFill, name: 'computed' }, { mark: 'box', colour: ink.grad, fill: ink.gradFill, name: 'sensitivity' }, { mark: 'box', colour: ink.trace, width: 2.6, name: 'example 1' }]} />
    <figcaption>Every orange array has exactly the shape of the object it belongs to: ∂L/⁠∂W₁ is D × H like W₁, ∂L/⁠∂b₂ has C entries like b₂. The index printed under each product is the one that disappears. A weight is shared by all N examples, so its gradient sums over N; a hidden unit feeds all C classes, so its sensitivity sums over C. Example 1 (white outline) is one row of every batch array and one column of each transposed array. Labels y have shape [N] and are not differentiated; the scalar loss starts the pass with seed 1 and contributes 1/N once, inside G₂.</figcaption>
  </BackpropFigure>;
}

// Log-axis tick label: 1e-30 → "10⁻³⁰", 1 → "10⁰". Every digit and the sign become superscripts.
export const logTickLabel = value => `10${String(Math.round(Math.log10(value))).replace(/-/g, '⁻').replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit])}`;

function TrainingChart({ rows, valueKey, maxStep, yDomain, yTicks, logarithmic, label }) {
  const transform = value => logarithmic ? Math.log10(value) : value;
  const px = value => 80 + value / maxStep * 230;
  const py = value => 215 - (transform(value) - yDomain[0]) / (yDomain[1] - yDomain[0]) * 180;
  return <svg className="backprop-svg backprop-chart-svg" viewBox="0 0 338 275" role="img" aria-label={label}>
    {yTicks.map(value => <g key={value}><line x1="80" x2="310" y1={py(value)} y2={py(value)} className="bp-grid" /><text x="74" y={py(value) + 4} textAnchor="end">{logarithmic ? logTickLabel(value) : f(value)}</text></g>)}
    <line x1="80" x2="310" y1="215" y2="215" className="bp-axis" /><line x1="80" x2="80" y1="35" y2="215" className="bp-axis" />
    <polyline points={rows.map(row => `${px(row.step)},${py(row[valueKey])}`).join(' ')} className="bp-current" />
    {rows.map(row => <circle key={row.step} cx={px(row.step)} cy={py(row[valueKey])} r="4" className="bp-sample" />)}
    {[0, maxStep / 2, maxStep].map(step => <text key={step} x={px(step)} y="240" textAnchor="middle">{step}</text>)}
    <text x="195" y="266" textAnchor="middle">parameter updates</text>
  </svg>;
}

export function BackpropTrainingFigure() {
  const { xorTraining, digitTraining } = backpropTraining;
  return <BackpropFigure id="training" title="Two CPU runs of the downloadable teaching engine">
    <div className="backprop-training-panel"><h4>XOR: mean squared error over the 4 truth-table rows</h4><p className="backprop-small">2 → 4 → 1 tanh; seed 3; learning rate 0.1; 2,000 full-batch updates. Vertical axis: log₁₀ of the error. The final error, about 7.82 × 10⁻³⁰, is a finite-arithmetic fit to these four rows.</p>
      <TrainingChart rows={xorTraining} valueKey="mse" maxStep={2000} yDomain={[-30, 1]} yTicks={[1e-30, 1e-20, 1e-10, 1]} logarithmic label="XOR mean squared error by update, logarithmic axis" />
      <BackpropTable caption="XOR error and outputs by update, targets in order (0, 1, 1, 0)" headers={['Updates', 'MSE', 'Outputs for (00, 01, 10, 11)']} rows={xorTraining.map(row => [row.step, f(row.mse), row.outputs.flat().map(f).join(', ')])} />
    </div>
    <div className="backprop-training-panel"><h4>Digits: mean training cross-entropy over 280 images</h4><p className="backprop-small">64 → 16 → 10 tanh; seed 4; learning rate 0.2; 500 full-batch updates; stratified split seed 22; pixels divided by 16. The first training cross-entropy is 3.597477, not forced to log(10).</p>
      <TrainingChart rows={digitTraining} valueKey="trainLoss" maxStep={500} yDomain={[0, 4]} yTicks={[0, 1, 2, 3, 4]} label="Digit training cross-entropy, linear axis" />
      <h4>Digits: validation images correct out of 120</h4><TrainingChart rows={digitTraining} valueKey="validationCorrect" maxStep={500} yDomain={[0, 120]} yTicks={[0, 30, 60, 90, 120]} label="Digit validation correct count out of 120" />
      <BackpropTable caption="Digit run by update" headers={['Updates', 'Training cross-entropy / 280', 'Validation correct / 120']} rows={digitTraining.map(row => [row.step, f(row.trainLoss), `${row.validationCorrect} / 120`])} />
    </div>
    <figcaption>Float64 NumPy values logged by the programme, not training in your browser. Dots are the logged updates; the segments between them are interpolation. The XOR and digit runs are separate, with different objectives.</figcaption>
  </BackpropFigure>;
}

// §6: the 3 × 2 Jacobian with a direction pushed forward and an output weighting pulled back.
function productItems(fs) {
  const model = directionalProducts;
  const cw = textWidth('−0.255336', fs) + 0.6 * fs, ch = 1.9 * fs;
  const g = spec => gridItem({ cw, ch, ...spec }, fs);
  const J = model.jacobian;
  return [
    titleItem('Forward: J times an input direction v'),
    g({ label: 'J [3,2]', colour: ink.computed, rows: 3, cols: 2, style: () => cellStyle.computed, text: (r, k) => f(Number(J[r][k].toFixed(6))), trace: { row: 1 } }),
    opItem('×', fs),
    g({ label: 'v [2]', colour: ink.data, rows: 2, cols: 1, style: () => cellStyle.data, text: r => f(model.direction[r]), trace: { col: 0 } }),
    opItem('=', fs),
    g({ label: 'Jv [3]', colour: ink.computed, rows: 3, cols: 1, style: () => cellStyle.computed, text: r => f(Number(model.jvp[r].toFixed(6))), trace: { cells: [[1, 0]] } }),
    titleItem('Backward: an output weighting u times J', ink.grad),
    g({ label: 'uᵀ [1,3]', colour: ink.grad, rows: 1, cols: 3, style: () => cellStyle.grad, text: (r, k) => f(model.weighting[k]), trace: { row: 0 } }),
    opItem('×', fs),
    g({ label: 'J [3,2]', colour: ink.computed, rows: 3, cols: 2, style: () => cellStyle.computed, text: (r, k) => f(Number(J[r][k].toFixed(6))), trace: { col: 0 } }),
    opItem('=', fs),
    g({ label: '(Jᵀu)ᵀ [1,2]', colour: ink.grad, rows: 1, cols: 2, style: () => cellStyle.grad, text: (r, k) => f(Number(model.vjp[k].toFixed(6))), trace: { cells: [[0, 0]] } }),
  ];
}

export function BackpropProductsFigure() {
  const model = directionalProducts;
  const describe = `The Jacobian J at x = (0.3, 0.7) drawn as a 3 by 2 grid: rows (0.7, 0.3), (${f(Number(model.jacobian[1][0].toFixed(6)))}, 0), (0, 1.4). Forward: J times the column v = (1, 2) gives the column Jv = (${model.jvp.map(value => f(Number(value.toFixed(6)))).join(', ')}); row 2 of J and entry 2 of Jv are outlined. Backward: the row u transposed = (1, −1, 2) times J gives (${model.vjp.map(value => f(Number(value.toFixed(6)))).join(', ')}); column 1 of J and entry 1 of the result are outlined.`;
  return <BackpropFigure id="products" title="Push a direction forward; pull an output weighting backward">
    <FlowCanvas label={describe} items={productItems} maxWidth={720} size={sizeFor(16, 32)} />
    <p className="bp-equation">Both routes meet in one number: <span className="bp-c-computed">uᵀ(Jv)</span> = 1 × 1.3 − 1 × 0.955336 + 2 × 2.8 = <strong>{model.left.toFixed(6)}</strong>, and <span className="bp-c-grad">(Jᵀu)ᵀv</span> = −0.255336 × 1 + 3.1 × 2 = <strong>{model.right.toFixed(6)}</strong>.</p>
    <BackpropTable caption="The arithmetic behind each outlined entry and its neighbours" headers={['Product entry', 'Calculation', 'Result']} rows={[
      ['(Jv)₁', '.7 × 1 + .3 × 2', f(model.jvp[0])], ['(Jv)₂', 'cos(.3) × 1 + 0 × 2', f(model.jvp[1])], ['(Jv)₃', '0 × 1 + 1.4 × 2', f(model.jvp[2])], ['(Jᵀu)₁', '.7 × 1 − cos(.3) + 0 × 2', f(model.vjp[0])], ['(Jᵀu)₂', '.3 × 1 + 0 × (−1) + 1.4 × 2', f(model.vjp[1])],
    ]} />
    <figcaption>Forward mode dots each row of J with the direction v, so it returns one rate per output: 3 numbers from 2 inputs. Reverse mode dots each column of J with the weighting u, so it returns one sensitivity per input: 2 numbers from 3 outputs. Neither needs J itself to be stored; the grid only shows what each product computes.</figcaption>
  </BackpropFigure>;
}

// §6: checkpointing an 8-operation chain, drawn as a timeline of what is held at each stage.
function CheckpointTimeline({ stage }) {
  const describe = `States 0 to 8 of an eight-operation chain across ${checkpointSchedule.length} stages, time running down. ${checkpointSchedule.map((s, i) => `Stage ${i + 1}, ${s.title}: saved ${s.boundaries.join(', ') || 'none'}; recomputed ${s.regenerated.join(', ') || 'none'}; pullbacks ${s.reverse.join(', ') || 'none'}.`).join(' ')} Stage ${stage + 1} is outlined.`;
  return <Canvas label={describe} maxWidth={620} size={sizeFor(17, 26)} height={(W, fs) => checkpointLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = checkpointLayout(W, fs);
    return <g>
      <Markers id="bp-ckpt" />
      <defs><pattern id="bp-ckpt-hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill={ink.computedFill} /><line x1="0" y1="0" x2="0" y2="7" stroke={ink.computed} strokeWidth="2" /></pattern></defs>
      {checkpointSchedule.map((s, row) => {
        const top = L.rowTop(row);
        const active = row === stage;
        return <g key={row} opacity={active ? 1 : 0.8}>
          <Label x={L.x0} y={top + 1.05 * fs} fill={active ? ink.trace : ink.muted} weight={active ? 600 : 400}>{`${row + 1}. ${s.title}`}</Label>
          {Array.from({ length: 9 }, (_, i) => {
            const saved = s.boundaries.includes(i), regenerated = s.regenerated.includes(i), reversing = s.reverse.includes(i);
            const style = saved ? cellStyle.param : regenerated ? { stroke: ink.computed, fill: 'url(#bp-ckpt-hatch)', text: ink.text } : cellStyle.ghost;
            const x = L.x0 + i * L.c, y = top + L.labelH;
            return <g key={i}>
              <rect x={x + 2} y={y + 2} width={L.c - 4} height={L.c - 4} rx="3" fill={style.fill} stroke={reversing ? ink.grad : style.stroke} strokeWidth={reversing ? 2.6 : 1.4} strokeDasharray={!saved && !regenerated && !reversing ? '4 3' : undefined} />
              <Label x={x + L.c / 2} y={y + L.c / 2 + 0.35 * fs} anchor="middle" fill={saved ? ink.param : regenerated ? ink.text : ink.muted}>{i}</Label>
            </g>;
          })}
          {s.reverse.length > 0 && (() => {
            const y = top + L.labelH + L.c + 0.55 * fs;
            const start = L.x0 + (Math.max(...s.reverse) + 0.5) * L.c, end = L.x0 + (Math.min(...s.reverse) - 0.5) * L.c + 4;
            return <line x1={start} x2={end} y1={y} y2={y} stroke={ink.grad} strokeWidth="2" strokeDasharray="6 4" markerEnd="url(#bp-ckpt-grad)" />;
          })()}
          {active && <rect x={L.x0 - 3} y={top + L.labelH - 1} width={9 * L.c + 6} height={L.c + 2} fill="none" stroke={ink.trace} strokeWidth="2.4" rx="4" />}
        </g>;
      })}
    </g>;
  }}</Canvas>;
}

function checkpointLayout(W, fs) {
  const c = Math.min(2.6 * fs, (W - 8) / 9);
  const labelH = 1.5 * fs, arrowH = 1.1 * fs, gap = 0.5 * fs;
  const rowH = labelH + c + arrowH + gap;
  return { c, labelH, x0: 4, rowTop: row => row * rowH, height: checkpointSchedule.length * rowH };
}

export function BackpropCheckpointFigure() {
  const [stage, setStage] = useState(0);
  const state = checkpointSchedule[stage];
  return <BackpropFigure id="checkpoint" title="Eight operations: keep a few boundaries, recompute the rest when needed">
    <CheckpointTimeline stage={stage} />
    <Key items={[{ mark: 'box', colour: ink.param, fill: ink.paramFill, name: 'saved boundary' }, { mark: 'box', colour: ink.computed, fill: ink.computedFill, name: 'recomputed (hatched)' }, { mark: 'box', colour: ink.dim, dash: '4 3', name: 'not stored' }, { line: true, colour: ink.grad, dash: '6 4', name: 'pullbacks, right to left' }]} />
    <BackpropSteps index={stage} setIndex={setStage} count={checkpointSchedule.length} name="Checkpoint schedule" />
    <FlowReadout><strong>{state.title}.</strong> {state.note} States held during this stage, as drawn in its row: <strong>{new Set([...state.boundaries, ...state.regenerated, ...state.reverse]).size}</strong>{state.reverse.length > 0 && <>; after the release, <strong>{state.boundaries.length}</strong> {state.boundaries.length === 1 ? 'remains' : 'remain'}</>}.{state.reverse.length > 0 && ` The orange outlines mark the pullbacks applied in this stage, in the order ${state.reverse.join(' → ')}.`}</FlowReadout>
    <figcaption>Time runs down the rows; each row shows which of the states 0–8 exist at that stage. State 0 is the input and state n is the output of operation n; operation n's pullback needs states n − 1 and n. The step buttons outline the current row. This is an idealized chain of equal-size states, not a memory measurement.</figcaption>
  </BackpropFigure>;
}
