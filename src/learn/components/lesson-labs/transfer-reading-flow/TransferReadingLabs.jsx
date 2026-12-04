import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Label, Arrow, Box, Key, Table, ink, textWidth, boxSize, round, fixed, vec } from './TransferShared.jsx';
import { SwitchDrawing } from './TransferMechanismDrawings.jsx';
import experiment from '../../../data/transfer-learning-experiment.json';
import specimens from '../../../data/transfer-learning-specimens.json';
import features from '../../../data/transfer-learning-features.json';
import { TRANSFER_METHODS, TRANSFER_LABELS, loraForward, loraStep, batchNormFixture, batchNormForward, selectTransferCandidate } from '../../../data/transfer-learning-model.js';
import { freezeSwitchesStep } from '../../../data/transfer-learning-freeze.js';

const grey = value => Math.round(18 + value * 14);

/** An 8 × 8 scan drawn inside a drawing, one square per pixel (intensity 0–16). */
function Pixels({ x, y, cell, pixels }) {
  return <g>
    {pixels.map((value, i) => <rect key={i} x={x + cell * (i % 8)} y={y + cell * Math.floor(i / 8)} width={cell} height={cell} fill={`rgb(${grey(value)},${grey(value)},${grey(value)})`} />)}
    <rect x={x} y={y} width={8 * cell} height={8 * cell} fill="none" stroke={ink.input} strokeWidth="1.5" />
  </g>;
}

/* ------------------------------------------------------------ section 1: which head reads h */

/** Section 1: the copied backbone feeds whichever head is attached; the head decides the meaning. */
export function TransferReuseLab() {
  const [head, setHead] = useState('target');
  const five = features.seeds[0].specimens.find(row => row.digit === 5);
  const row = specimens.training.find(r => r.source_id === five.source_id) || specimens.training.find(r => r.digit === 5);
  const source = head === 'source';
  const digits = source ? [0, 1, 2, 3, 4] : [5, 6, 7, 8, 9];
  const layout = (W, fs) => {
    const cell = Math.min(1.05 * fs, 13);
    const box = boxSize(['copied backbone, frozen'], fs);
    const hw = Math.min(1.1 * fs, (W - 4 * fs) / 16);
    const y1 = 0.3 * fs, y2 = y1 + 8 * cell + 1.4 * fs, y3 = y2 + box.h + 1.4 * fs, y4 = y3 + 1.1 * fs + 1.4 * fs, y5 = y4 + box.h + 1.6 * fs;
    return { cx: W / 2, cell, box, hw, y1, y2, y3, y4, y5, height: y5 + 2.8 * fs };
  };
  return <FlowLab id="transfer-reuse" label="Attach a head to the copied backbone">
    <Canvas label={`A real 5 (source ID ${row.source_id}) passes through the copied backbone to 16 features h, which the ${source ? 'old head reads as scores for 0 to 4' : 'new head reads as scores for 5 to 9'}`} layout={layout} maxWidth={620}>
      {({ cx, cell, box, hw, y1, y2, y3, y4, y5, fs }) => {
        const r = Math.max(6, 0.4 * fs), spacing = 2.4 * fs;
        const headBox = boxSize([source ? 'old head, kept aside' : 'new head, random start'], fs);
        return <g>
          <Pixels x={cx - 4 * cell} y={y1} cell={cell} pixels={row.pixels} />
          <Arrow x1={cx} y1={y1 + 8 * cell + 2} x2={cx} y2={y2} colour={ink.input} />
          <Box x={cx - box.w / 2} y={y2} w={box.w} h={box.h} fs={fs} lines={['copied backbone, frozen']} stroke={ink.frozen} fill={ink.frozenFill} colour={ink.frozen} />
          <Arrow x1={cx} y1={y2 + box.h} x2={cx} y2={y3} colour={ink.computed} />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={cx - 8 * hw + i * hw} y={y3} width={hw} height={1.1 * fs} fill={ink.fill} stroke={ink.computed} strokeWidth="1.2" />)}
          <Label x={cx - 8 * hw - 0.4 * fs} y={y3 + 0.85 * fs} anchor="end" fill={ink.computed}>h</Label>
          <Arrow x1={cx} y1={y3 + 1.1 * fs} x2={cx} y2={y4} colour={ink.computed} />
          <Box x={cx - headBox.w / 2} y={y4} w={headBox.w} h={headBox.h} fs={fs} lines={[source ? 'old head, kept aside' : 'new head, random start']} stroke={source ? ink.frozen : ink.param} fill={source ? ink.frozenFill : ink.fill} colour={source ? ink.frozen : ink.param} dash={source ? undefined : '5 3'} />
          {digits.map((digit, i) => { const x = cx + (i - 2) * spacing; const top = digit === five.source_head_says && source; return <g key={digit}>
            <line x1={cx} y1={y4 + headBox.h} x2={x} y2={y5 - r} stroke={source ? ink.frozen : ink.param} strokeWidth="1.2" strokeDasharray={source ? undefined : '4 3'} />
            <circle cx={x} cy={y5} r={r} fill={ink.fill} stroke={top ? ink.text : ink.computed} strokeWidth={top ? 3.2 : 1.8} />
            <Label x={x} y={y5 + r + 1.15 * fs} anchor="middle" fill={top ? ink.text : ink.neutral} weight={top ? 700 : undefined}>{digit}</Label>
          </g>; })}
        </g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Head reading the features" options={[['target', 'New target head'], ['source', 'Old source head']]} value={head} onChange={setHead} />
    </FlowControls>
    <FlowReadout><span data-testid="transfer-head-meaning">{source
      ? <>The old head’s largest score for this 5 is the one meaning <strong>“{five.source_head_says}”</strong> (thick ring). Its five scores still mean digits 0–4, so it can only name an old digit.</>
      : <>The new head’s five outputs will mean <strong>5–9</strong> once it is trained; before training its weights are random, so none of its scores means anything yet. The old head stays aside to measure the old task later.</>}</span></FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 2: model state */

/** Section 2: a forward pass in training mode rewrites BatchNorm's stored statistics. */
export function TransferRunningStatsLab() {
  const [state, setState] = useState(batchNormFixture);
  const [passes, setPasses] = useState(0);
  const result = batchNormForward(state);
  const training = state.training;
  const v = { input: state.input, usedMean: result.usedMean, usedVariance: result.usedVariance, output: result.output, mean: state.mean, variance: state.variance, nextMean: result.nextMean, nextVariance: result.nextVariance, gamma: state.gamma, beta: state.beta };
  return <FlowLab id="transfer-running-stats" label="A frozen layer's stored statistics can still change">
    <SwitchDrawing label={`One BatchNorm channel with nothing trainable, in ${training ? 'training' : 'evaluation'} mode`} train={training} grad={false} optim={false} v={v} />
    <FlowControls>
      <FlowChoice label="Mode" options={[[true, 'Training'], [false, 'Evaluation']]} value={training} onChange={value => setState(current => ({ ...current, training: value }))} />
      <button type="button" onClick={() => { setState(current => ({ ...current, mean: result.nextMean, variance: result.nextVariance })); setPasses(value => value + 1); }}>Apply one forward pass</button>
      <button type="button" onClick={() => { setState(batchNormFixture()); setPasses(0); }}>Start over</button>
    </FlowControls>
    <FlowReadout><span data-testid="transfer-bn-state">{passes} forward {passes === 1 ? 'pass' : 'passes'} applied. {training
      ? <>In training mode the layer normalizes with this batch’s own mean 2 and variance 1, and the next pass moves the stored mean to <strong>{round(result.nextMean, 4)}</strong> (momentum 0.1) and the stored variance to <strong>{round(result.nextVariance, 4)}</strong> (using the unbiased batch variance 2), although no weight changes. Recording gradients or not makes no difference to this update; only the mode decides.</>
      : <>In evaluation mode the pass reads the stored buffers and leaves them at mean <strong>{round(state.mean, 4)}</strong> and variance <strong>{round(state.variance, 4)}</strong>.</>}</span></FlowReadout>
  </FlowLab>;
}

const affineSetups = {
  frozen: { trainable: false, optimizer: false, label: 'Frozen' },
  gradient: { trainable: true, optimizer: false, label: 'Gradients, not in optimizer' },
  trains: { trainable: true, optimizer: true, label: 'Gradients and in optimizer' },
};

/** Section 2: gradients and optimizer membership are separate switches. */
export function TransferFreezeSwitchesLab() {
  const [setup, setSetup] = useState('frozen');
  const [params, setParams] = useState({ gamma: 1, beta: 0 });
  const [steps, setSteps] = useState(0);
  const config = affineSetups[setup];
  const result = freezeSwitchesStep(params, config);
  const choose = key => { setSetup(key); setParams({ gamma: 1, beta: 0 }); setSteps(0); };
  const v = { input: [1, 3], usedMean: 0, usedVariance: 1, output: result.output, loss: result.loss, mean: 0, variance: 1, gamma: params.gamma, beta: params.beta, gradGamma: result.gradGamma, gradBeta: result.gradBeta, inputGradient: result.inputGradient };
  return <FlowLab id="transfer-freeze-switches" label="Which set-up lets an SGD step change γ and β?">
    <SwitchDrawing label={`One BatchNorm channel in evaluation mode; gamma and beta ${config.trainable ? 'receive gradients' : 'receive no gradient'} and ${config.optimizer ? 'are' : 'are not'} in the optimizer`} train={false} grad={config.trainable} optim={config.optimizer} v={v} />
    <FlowControls>
      <FlowChoice label="γ and β" options={Object.entries(affineSetups).map(([key, value]) => [key, value.label])} value={setup} onChange={choose} />
      <button type="button" onClick={() => { setParams({ gamma: result.nextGamma, beta: result.nextBeta }); setSteps(value => value + 1); }} disabled={steps >= 10}>Apply one SGD step (rate 0.1)</button>
    </FlowControls>
    <FlowReadout><span data-testid="transfer-bn-gradients">{steps} {steps === 1 ? 'step' : 'steps'} applied; target (0, 2). {result.gradGamma === null
      ? <>Frozen: backpropagation computes <strong>no</strong> γ or β gradient, so the step changes nothing and the loss stays {round(result.loss, 4)}. The gradient still passes through γ and β to the input: <strong>{vec(result.inputGradient, 3)}</strong>.</>
      : setup === 'gradient'
        ? <>Gradients exist (γ <strong>{round(result.gradGamma, 4)}</strong>, β <strong>{round(result.gradBeta, 4)}</strong>), but this optimizer does not own the parameters, so the step leaves γ = {round(params.gamma, 4)}, β = {round(params.beta, 4)} and the loss at {round(result.loss, 4)}.</>
        : <>Gradients γ <strong>{round(result.gradGamma, 4)}</strong>, β <strong>{round(result.gradBeta, 4)}</strong> and optimizer membership are both present, so the next step moves γ to <strong>{round(result.nextGamma, 4)}</strong> and β to <strong>{round(result.nextBeta, 4)}</strong>, lowering the loss from {round(result.loss, 4)}.</>}</span></FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: one LoRA step */

const loraInputs = { a: [2, 1], b: [0, 2] };
const loraStart = { usual: { A: [[1, -1]], B: [[0], [0]] }, zero: { A: [[0, 0]], B: [[0], [0]] } };
const loraState = (input, start) => ({ rank: 1, A: loraStart[start].A, B: loraStart[start].B, x: loraInputs[input], target: [0, 0], alpha: 1, rate: 0.1 });

/** Section 4: one LoRA layer with W = I₂, its two routes, the backward signal and real SGD steps. */
export function TransferLoraLab() {
  const [input, setInput] = useState('a');
  const [start, setStart] = useState('usual');
  const [state, setState] = useState(() => loraState('a', 'usual'));
  const [steps, setSteps] = useState(0);
  const reset = (nextInput, nextStart) => { setInput(nextInput); setStart(nextStart); setState(loraState(nextInput, nextStart)); setSteps(0); };
  const now = loraForward(state);
  const step = loraStep(state);
  const gA = now.gradA[0], gB = now.gradB.map(row => row[0]);
  const zero = values => values.every(value => Math.abs(value) < 1e-12);
  const noSignal = zero(gA) && zero(gB);
  const B = state.B.map(row => row[0]);
  const left = [['W = I₂, frozen', ink.frozen], `Wx = ${vec(state.x, 3)}`];
  const aLines = ['A, trains', vec(state.A[0], 3), [`Ax = ${round(now.bottleneck[0], 3)}`, ink.computed], ['∂L/∂A', ink.backward], [vec(gA, 3), ink.backward]];
  const bLines = ['Bᵀ, trains', vec(B, 3), ['∂L/∂Bᵀ', ink.backward], [vec(gB, 3), ink.backward], ['correction', ink.computed], [vec(now.correction, 3), ink.computed]];
  const yLines = [['output y', ink.computed], [vec(now.output, 3), ink.computed], `loss ${round(now.loss, 6)}`];
  const layout = (W, fs) => {
    const widest = lines => Math.max(...lines.map(line => textWidth(Array.isArray(line) ? line[0] : line, fs))) + 1.1 * fs;
    const lw = widest(left), rw = widest([...aLines, ...bLines]);
    const gap = Math.max(2 * fs, Math.min(5 * fs, W - lw - rw - 0.8 * fs));
    const x0 = Math.max(0.4 * fs, (W - lw - gap - rw) / 2);
    const xBox = boxSize(['input x', '(2, 1)'], fs);
    const yX = 0.3 * fs, yA = yX + xBox.h + 1.8 * fs;
    const aH = boxSize(aLines, fs).h, bH = boxSize(bLines, fs).h, wH = boxSize(left, fs).h;
    const yB = yA + aH + 1.6 * fs;
    const yPlus = yB + bH + 1.5 * fs, rPlus = 0.6 * fs;
    const yBox = boxSize(yLines, fs);
    const yY = yPlus + rPlus + 1.3 * fs;
    return { x0, lw, rw, gap, xBox, yX, yA, yB, aH, bH, wH, yPlus, rPlus, yBox, yY, height: yY + yBox.h + 0.4 * fs };
  };
  return <FlowLab id="transfer-lora" label="One LoRA layer and one SGD step">
    <Canvas label={`LoRA layer with W the identity: input ${vec(state.x)}, A ${vec(state.A[0])}, B transposed ${vec(B)}, output ${vec(now.output)}, loss ${round(now.loss, 6)}`} layout={layout} divisor={26} maxWidth={680}>
      {({ x0, lw, rw, gap, xBox, yX, yA, yB, aH, bH, wH, yPlus, rPlus, yBox, yY, fs }) => {
        const rx = x0 + lw + gap;
        const cx = x0 + (lw + gap + rw) / 2;
        const plusX = cx;
        const back = rx + 0.82 * rw, fwd = rx + 0.3 * rw;
        return <g>
          <Box x={cx - xBox.w / 2} y={yX} w={xBox.w} h={xBox.h} fs={fs} lines={['input x', vec(state.x, 3)]} stroke={ink.input} colour={ink.input} />
          <Arrow x1={cx - 0.25 * xBox.w} y1={yX + xBox.h} x2={x0 + lw / 2} y2={yA} colour={ink.input} />
          <Arrow x1={cx + 0.25 * xBox.w} y1={yX + xBox.h} x2={fwd} y2={yA} colour={ink.input} />
          <Box x={x0} y={yA} w={lw} h={wH} fs={fs} lines={left} stroke={ink.frozen} fill={ink.frozenFill} colour={ink.text} />
          <Box x={rx} y={yA} w={rw} h={aH} fs={fs} lines={aLines} stroke={ink.param} colour={ink.param} dash="5 3" />
          <Arrow x1={fwd} y1={yA + aH} x2={fwd} y2={yB} colour={ink.computed} />
          <Box x={rx} y={yB} w={rw} h={bH} fs={fs} lines={bLines} stroke={ink.param} colour={ink.param} dash="5 3" />
          <Arrow x1={x0 + lw / 2} y1={yA + wH} x2={plusX - rPlus * 0.75} y2={yPlus - rPlus * 0.65} colour={ink.computed} />
          <Arrow x1={fwd} y1={yB + bH} x2={plusX + rPlus * 0.75} y2={yPlus - rPlus * 0.65} colour={ink.computed} />
          <circle cx={plusX} cy={yPlus} r={rPlus} fill={ink.fill} stroke={ink.text} strokeWidth="1.6" />
          <line x1={plusX - rPlus * 0.55} x2={plusX + rPlus * 0.55} y1={yPlus} y2={yPlus} stroke={ink.text} strokeWidth="1.6" />
          <line x1={plusX} x2={plusX} y1={yPlus - rPlus * 0.55} y2={yPlus + rPlus * 0.55} stroke={ink.text} strokeWidth="1.6" />
          <Arrow x1={plusX} y1={yPlus + rPlus} x2={plusX} y2={yY} colour={ink.computed} />
          <Box x={cx - yBox.w / 2} y={yY} w={yBox.w} h={yBox.h} fs={fs} lines={yLines} stroke={ink.computed} colour={ink.text} />
          <line x1={cx + yBox.w / 2} y1={yY + yBox.h / 2} x2={back} y2={yY + yBox.h / 2} stroke={ink.backward} strokeWidth="1.6" strokeDasharray="5 4" />
          <Arrow x1={back} y1={yY + yBox.h / 2} x2={back} y2={yB + bH} colour={ink.backward} dash="5 4" />
          <Arrow x1={back} y1={yB} x2={back} y2={yA + aH} colour={ink.backward} dash="5 4" />
        </g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Input x" options={[['a', '(2, 1)'], ['b', '(0, 2)']]} value={input} onChange={value => reset(value, start)} />
      <FlowChoice label="Factors start at" options={[['usual', 'A = [1, −1], B = 0'], ['zero', 'both zero']]} value={start} onChange={value => reset(input, value)} />
      <button type="button" disabled={steps >= 20} onClick={() => { setState(step.next); setSteps(value => value + 1); }}>Apply one SGD step (rate 0.1)</button>
      <button type="button" onClick={() => reset(input, start)}>Start over</button>
    </FlowControls>
    <FlowReadout><span data-testid="transfer-lora-current">{steps} {steps === 1 ? 'step' : 'steps'} applied. {noSignal
      ? <>Neither factor receives a gradient although the loss is <strong>{round(now.loss, 6)}</strong>: both factors are zero, so the correction route is cut in both directions and a step changes nothing.</>
      : <>The next step moves Bᵀ to <strong>{vec(step.next.B.map(row => row[0]), 4)}</strong> and the loss to <strong>{round(step.after.loss, 6)}</strong>{zero(gA) ? '; A has no gradient yet, because B is still zero' : ''}.</>}</span></FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: saved trajectories */

function TracePlot({ record }) {
  const ceiling = Math.max(...record.trace.flatMap(row => [row.train.ce, row.validation.ce])) * 1.08;
  const layout = (W, fs) => {
    const left = textWidth(round(ceiling, 2), fs) + 0.9 * fs, right = 1.2 * fs, top = 2.8 * fs;
    const plotH = Math.min(14 * fs, Math.max(9 * fs, 0.42 * W));
    const px = step => left + step / 300 * (W - left - right);
    const py = ce => top + plotH - ce / ceiling * plotH;
    return { px, py, left, top, plotH, height: top + plotH + 3 * fs };
  };
  const series = [['train', ink.input, undefined], ['validation', ink.param, '6 4']];
  return <Canvas label={`Saved training and validation cross-entropy for ${TRANSFER_LABELS[record.method]}, seed ${record.seed}, at updates 0, 1, 10, 100 and 300; exact values are in the table below`} layout={layout}>
    {({ px, py, top, plotH, left, fs }) => <g>
      <Label x={left - 0.6 * fs} y={top - 1.5 * fs} fill={ink.muted}>cross-entropy (nats)</Label>
      {[0, ceiling / 2, ceiling].map(value => <g key={value}>
        <line x1={px(0)} x2={px(300)} y1={py(value)} y2={py(value)} stroke="#2f2c28" />
        <Label x={left - 0.5 * fs} y={py(value) + 0.35 * fs} anchor="end" fill={ink.muted}>{round(value, 2)}</Label>
      </g>)}
      <line x1={px(0)} x2={px(300)} y1={top + plotH} y2={top + plotH} stroke={ink.axis} strokeWidth="1.5" />
      {[0, 100, 200, 300].map(value => <g key={value}>
        <line x1={px(value)} x2={px(value)} y1={top + plotH} y2={top + plotH + 5} stroke={ink.axis} />
        <Label x={px(value)} y={top + plotH + 1.35 * fs} anchor={value === 300 ? 'end' : value === 0 ? 'start' : 'middle'} fill={ink.muted}>{value}</Label>
      </g>)}
      <Label x={(px(0) + px(300)) / 2} y={top + plotH + 2.65 * fs} anchor="middle" fill={ink.muted}>full-batch updates</Label>
      {series.map(([split, colour, dash]) => <g key={split}>
        <polyline fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} points={record.trace.map(row => `${px(row.step)},${py(row[split].ce)}`).join(' ')} />
        {record.trace.map(row => <circle key={row.step} cx={px(row.step)} cy={py(row[split].ce)} r="3.5" fill={colour} />)}
      </g>)}
    </g>}
  </Canvas>;
}

/** Section 7: saved trajectories and retention for each measured candidate. */
export function TransferEvidenceLab() {
  const [seed, setSeed] = useState(1);
  const [method, setMethod] = useState('scratch');
  const record = experiment.runs.find(row => row.seed === seed && row.method === method);
  return <FlowLab id="transfer-evidence" label="Training trajectories and retention">
    <Key items={[{ mark: 'line', colour: ink.input, name: 'training rows (40)' }, { mark: 'line', colour: ink.param, dash: '6 4', name: 'validation rows (60)' }]} />
    <TracePlot record={record} />
    <FlowControls>
      <FlowChoice label="Method" options={TRANSFER_METHODS.map(key => [key, TRANSFER_LABELS[key]])} value={method} onChange={setMethod} />
      <FlowChoice label="Seed" options={[[1, 'Seed 1 (selection)'], [2, 'Seed 2'], [3, 'Seed 3']]} value={seed} onChange={setSeed} />
    </FlowControls>
    <FlowReadout><span data-testid="transfer-evidence-readout">{TRANSFER_LABELS[method]}, seed {seed}: after 300 updates, training {record.train.correct}/40 correct and validation CE <strong>{fixed(record.validation.ce)}</strong> ({record.validation.correct}/60). {record.source_after
      ? <>The old head names <strong>{record.source_before.correct}/50</strong> source holdout images correctly before and <strong>{record.source_after.correct}/50</strong> after (CE {fixed(record.source_before.ce)} → {fixed(record.source_after.ce)}).</>
      : <>Retention does not apply: scratch starts from the random backbone, which never learned digits 0–4.</>}{seed !== 1 ? ' Seeds 2 and 3 are validation-only sensitivity runs; they took no part in the selection.' : ''}</span></FlowReadout>
    {record.source_after && <div className="transfer-count-bars" aria-hidden="true">
      <div><span>old head on the source holdout, before adaptation</span><i className="is-baseline" style={{ width: `${2 * record.source_before.correct}%` }} /><b>{record.source_before.correct}/50</b></div>
      <div><span>after adaptation</span><i className="is-computed" style={{ width: `${2 * record.source_after.correct}%` }} /><b>{record.source_after.correct}/50</b></div>
    </div>}
    <Table caption="The five measured steps: mean cross-entropy in nats and correct counts" headings={['Update', 'Train CE', 'Train correct / 40', 'Validation CE', 'Validation correct / 60']}
      rows={record.trace.map(row => [String(row.step), fixed(row.train.ce), String(row.train.correct), fixed(row.validation.ce), String(row.validation.correct)])} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: a parameter cap */

/** Section 7: a different declared rule (a parameter cap) applied to the same seed-1 results. */
export function TransferBudgetRuleLab() {
  const [budget, setBudget] = useState(400);
  const decision = selectTransferCandidate(experiment.runs, budget, 1);
  const runs = TRANSFER_METHODS.map(key => experiment.runs.find(row => row.seed === 1 && row.method === key));
  const layout = (W, fs) => {
    const m = 0.3 * fs, right = 1.2 * fs;
    const px = value => m + value / 3000 * (W - m - right);
    const rowH = 1.35 * fs + 1.0 * fs + 0.7 * fs;
    const top = 0.2 * fs;
    return { px, rowH, top, axisY: top + runs.length * rowH + 0.2 * fs, height: top + runs.length * rowH + 2.4 * fs };
  };
  return <FlowLab id="transfer-budget-rule" label="Selection under a parameter cap">
    <Canvas label={`Trainable values of the six seed-1 candidates against a cap of ${budget}; ${decision.winner ? `${TRANSFER_LABELS[decision.winner.method]} is chosen` : 'no candidate fits'}`} layout={layout}>
      {({ px, rowH, top, axisY, fs }) => <g>
        {runs.map((run, i) => {
          const y = top + i * rowH;
          const eligible = run.trainable_parameters <= budget;
          const winner = decision.winner && decision.winner.method === run.method;
          const status = winner ? 'chosen' : eligible ? 'eligible' : 'over cap';
          const barY = y + 1.45 * fs, barH = 0.9 * fs;
          return <g key={run.method}>
            <Label x={px(0)} y={y + 1.05 * fs} fill={winner ? ink.text : eligible ? ink.neutral : ink.muted} weight={winner ? 700 : undefined}>{TRANSFER_LABELS[run.method]} · {status}</Label>
            <rect x={px(0)} y={barY} width={Math.max(2, px(run.trainable_parameters) - px(0))} height={barH} rx="2" fill={eligible ? '#3a3020' : ink.frozenFill} stroke={winner ? ink.text : eligible ? ink.param : ink.frozen} strokeWidth={winner ? 3 : 1.4} strokeDasharray={eligible ? undefined : '4 3'} />
            <line x1={px(budget)} x2={px(budget)} y1={barY - 0.25 * fs} y2={barY + barH + 0.25 * fs} stroke={ink.text} strokeWidth="2" />
          </g>;
        })}
        <line x1={px(0)} x2={px(3000)} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.5" />
        {[0, 1000, 2000, 3000].map(value => <g key={value}>
          <line x1={px(value)} x2={px(value)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
          <Label x={px(value)} y={axisY + 1.35 * fs} anchor={value === 0 ? 'start' : value === 3000 ? 'end' : 'middle'} fill={ink.muted}>{value.toLocaleString('en-US')}</Label>
        </g>)}
      </g>}
    </Canvas>
    <FlowControls><FlowSlider name="Maximum trainable values" value={budget} min={0} max={3000} step={1} format={value => value.toLocaleString('en-US')} onChange={setBudget} /></FlowControls>
    <FlowReadout><span data-testid="transfer-budget-winner">{decision.winner
      ? <>Within {budget.toLocaleString('en-US')} values, the lowest validation cross-entropy belongs to <strong>{TRANSFER_LABELS[decision.winner.method]}</strong> ({decision.winner.trainable_parameters.toLocaleString('en-US')} values, CE {fixed(decision.winner.validation.ce)}).</>
      : <>No candidate fits under {budget.toLocaleString('en-US')} values.</>} The white mark on each bar is the cap; bars show each candidate’s trainable values. This only re-reads the seed-1 validation results; no model is trained or tested.</span></FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: meaning of a checkpoint */

/** Section 8: the same stored probabilities, with and without their declared meaning. */
export function TransferCheckpointLab() {
  const [index, setIndex] = useState(1);
  const [order, setOrder] = useState('declared');
  const [prep, setPrep] = useState('declared');
  const probabilities = experiment.selection.test_probabilities[index - 1];
  const labelOrder = order === 'reversed' ? [9, 8, 7, 6, 5] : [5, 6, 7, 8, 9];
  const largest = probabilities.indexOf(Math.max(...probabilities));
  const row = specimens.test[index - 1];
  const layout = (W, fs) => {
    const cell = Math.min(1.1 * fs, 13);
    const imageW = 8 * cell;
    const side = W >= imageW + 1.4 * fs + 22 * fs;
    const barX = side ? imageW + 1.4 * fs : 0;
    const barTop = side ? 0.3 * fs : 0.3 * fs + imageW + 1.2 * fs;
    const rowH = 2.5 * fs;
    return { cell, side, barX, barTop, rowH, height: Math.max(side ? imageW + 2 * fs : 0, barTop + 5 * rowH) + 0.3 * fs };
  };
  return <FlowLab id="transfer-checkpoint" label="A checkpoint needs meaning as well as numbers">
    <Canvas label={`Test row ${index}, an image of a ${row.digit}, and the five stored probabilities with their ${order === 'reversed' ? 'reversed' : 'declared'} digit meanings`} layout={layout}>
      {({ cell, barX, barTop, rowH, width, fs }) => <g>
        <Pixels x={0.1 * fs} y={0.3 * fs} cell={cell} pixels={row.pixels} />
        {probabilities.map((value, i) => {
          const y = barTop + i * rowH;
          const span = width - barX - 0.4 * fs;
          const top = i === largest;
          return <g key={i}>
            <Label x={barX} y={y + 1.0 * fs} fill={top ? ink.text : ink.neutral} weight={top ? 700 : undefined}>index {i} → digit {labelOrder[i]}: {fixed(value)}</Label>
            <rect x={barX} y={y + 1.35 * fs} width={span} height={0.75 * fs} fill="none" stroke="#3a3631" />
            <rect x={barX} y={y + 1.35 * fs} width={Math.max(1, span * value)} height={0.75 * fs} fill={ink.computed} fillOpacity={top ? 0.95 : 0.6} />
          </g>;
        })}
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Test row" value={index} min={1} max={100} step={1} format={value => String(value)} onChange={setIndex} />
      <FlowChoice label="Output label order" options={[['declared', 'Declared 5–9'], ['reversed', 'Reversed 9–5']]} value={order} onChange={setOrder} />
      <FlowChoice label="Preprocessing" options={[['declared', 'Declared: divide by 16'], ['changed', 'Changed version']]} value={prep} onChange={setPrep} />
    </FlowControls>
    <FlowReadout><span data-testid="transfer-checkpoint-meaning">The largest stored probability is at index {largest}, which now means digit <strong>{labelOrder[largest]}</strong>; the image is a {row.digit}. {prep === 'changed'
      ? 'These probabilities were produced with the declared preprocessing; under a changed version they no longer describe the model’s output, and no new inference has run.'
      : order === 'reversed'
        ? 'The numbers are unchanged, but with the reversed label order they no longer mean what the model predicted.'
        : 'With the declared configuration, reloading the saved weights reproduced these probabilities exactly.'}</span></FlowReadout>
  </FlowLab>;
}
