import { useLayoutEffect, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber as fmt } from './LessonFlow.jsx';
import { LossPlot, Label, LF_COLORS, labelPx, textWidth, useDrawingWidth } from './LossIntuitionFigures.jsx';
import { regressionSlope, fittedConstant, focalTerm, confusionAt, tripletGeometry, candidateCompetition } from '../../data/loss-functions-models.js';
import measurements from '../../data/loss-functions-measurements.js';
import './neural-lesson-neutral.css';
import './loss-functions-labs.css';

// Labs and structure diagrams for the loss-functions lesson, in the reading flow.
// Colours follow docs/teaching/deep-learning-beginner/visual-vocabulary.md: cyan given
// values, amber learned parameters, violet computed values, white-outline operations,
// orange dashed backward flow. Function colours stay fixed across the lesson:
// squared error blue, absolute error violet, Huber rose, cross-entropy amber.
// Every lab reads drawing, controls, live readout, then any key or table.

const Value = ({ kind, children }) => <span className={`lf-value lf-value-${kind}`}>{children}</span>;

// The whole training step for one example: forward to the penalty, backward to the
// parameters, then the update returns new parameters to the model.
export function LossUpdateFigure() {
  return <figure className="lf-figure lf-update" data-figure="loss-training-loop" id="loss-training-loop">
    <p className="lf-figure-label">Steps 1–3 forward, 4–6 backward (dashed), 7 update · <span className="lf-tag lf-tag-input">given</span> <span className="lf-tag lf-tag-param">learned</span> <span className="lf-tag lf-tag-computed">computed</span> <span className="lf-tag lf-tag-back">backward</span></p>
    <div className="lf-cycle">
      <div className="lf-rail" aria-hidden="true"><span className="lf-rail-head">▲</span></div>
      <div className="lf-cycle-body">
        <div className="lf-forward" aria-label="Forward pass">
          <div className="lf-stage"><p className="lf-stage-name">1 · predict</p><Value kind="input">input x = 1</Value><span className="lf-down" aria-hidden="true">↓</span><div className="lf-op">model ŷ = w·x + b<span><Value kind="param">w = 3</Value> <Value kind="param">b = 0</Value></span></div><span className="lf-down" aria-hidden="true">↓</span><Value kind="computed">prediction ŷ = 3</Value></div>
          <span className="lf-across" aria-hidden="true">→</span>
          <div className="lf-stage"><p className="lf-stage-name">2 · compare</p><Value kind="input">target y = 5</Value><span className="lf-down" aria-hidden="true">↓</span><div className="lf-op">subtract r = ŷ − y<span>3 − 5</span></div><span className="lf-down" aria-hidden="true">↓</span><Value kind="computed">residual r = −2</Value></div>
          <span className="lf-across" aria-hidden="true">→</span>
          <div className="lf-stage"><p className="lf-stage-name">3 · penalize</p><span className="lf-spacer" /><div className="lf-op">square L = r²<span>(−2)²</span></div><span className="lf-down" aria-hidden="true">↓</span><Value kind="computed">penalty L = 4</Value></div>
        </div>
        <p className="lf-turn"><span aria-hidden="true">↓</span> backward starts at the penalty and retraces the steps in reverse order</p>
        <div className="lf-backward" aria-label="Backward pass">
          <div className="lf-back-step"><p className="lf-stage-name">6 · through the model</p><span><span className="lf-nowrap">∂ŷ/∂w = x = 1</span> · <span className="lf-nowrap">∂ŷ/∂b = 1</span></span><strong><span className="lf-nowrap">∂L/∂w = −4</span> · <span className="lf-nowrap">∂L/∂b = −4</span></strong></div>
          <span className="lf-across lf-across-back" aria-hidden="true">←</span>
          <div className="lf-back-step"><p className="lf-stage-name">5 · through the subtraction</p><span>∂r/∂ŷ = 1; the target stays fixed</span><strong>∂L/∂ŷ = −4 × 1 = −4</strong></div>
          <span className="lf-across lf-across-back" aria-hidden="true">←</span>
          <div className="lf-back-step"><p className="lf-stage-name">4 · start at the penalty</p><span>∂L/∂r = 2r</span><strong>2 × (−2) = −4</strong></div>
        </div>
        <p className="lf-turn"><span aria-hidden="true">↓</span> the parameter derivatives reach the optimizer</p>
        <div className="lf-update-step"><p className="lf-stage-name">7 · update the learned parameters (learning rate .1)</p><span><Value kind="param">w ← 3 − .1 × (−4) = 3.4</Value> <Value kind="param">b ← 0 − .1 × (−4) = .4</Value></span><span>Up the rail into the model and run the same input again: ŷ = 3.8, r = −1.2, L = 1.44.</span></div>
      </div>
    </div>
  </figure>;
}

// Where the −4 of the update figure appears on the loss curve.
export function TangentFigure() {
  return <figure className="lf-figure" data-figure="loss-tangent" id="loss-tangent">
    <LossPlot ariaLabel="Squared error (ŷ − 5)² against the prediction ŷ from 1 to 7. At prediction 3 the loss is 4 and the dashed tangent has slope −4, reaching zero at prediction 4. After one update the prediction is 3.8 and the loss 1.44. The curve's lowest point is at the target 5."
      aspect={0.72} xLabel="prediction ŷ" yLabel="squared error L" xDomain={[1, 7]} yDomain={[0, 17]} xTicks={[1, 3, 4, 5, 7]} yTicks={[0, 4, 8, 12, 16]}
      series={[
        { color: LF_COLORS.mse, values: Array.from({ length: 61 }, (_, i) => [1 + i / 10, (1 + i / 10 - 5) ** 2]) },
        { color: LF_COLORS.back, dashed: true, values: [[2, 8], [4, 0]] },
      ]}
      points={[{ x: 3, y: 4, color: LF_COLORS.computed }, { x: 3.8, y: 1.44, color: LF_COLORS.computed }]}
      leaders={[{ from: [3.12, 8.9], to: [3.03, 4.7], color: LF_COLORS.computed }, { from: [4.25, 3.9], to: [3.88, 2.05], color: LF_COLORS.computed }]}
      labels={[
        { text: 'L = (ŷ − 5)²', x: 1.75, y: 13, color: LF_COLORS.mse },
        { lines: ['tangent,', 'slope −4'], x: 1.1, y: 3.6, color: LF_COLORS.back },
        { text: 'ŷ = 3, L = 4', x: 3.25, y: 10, color: LF_COLORS.computed },
        { lines: ['after the update', 'ŷ = 3.8, L = 1.44'], x: 6.9, y: 5.7, anchor: 'end', color: LF_COLORS.computed },
      ]} />
  </figure>;
}

const regressionRows = [['mse', 'Squared error', 'mean'], ['mae', 'Absolute error', 'median'], ['huber', 'Huber, δ = 1', 'Huber answer']];
const axisMin = -5, axisMax = 105;
const axisPosition = v => `${(v - axisMin) / (axisMax - axisMin) * 100}%`;
function balanceSentence(method, late, c) {
  const pull = residual => Math.abs(regressionSlope(residual, method));
  if (late === 0) return 'every measurement is 0, so nothing pulls and the answer is 0.';
  if (method === 'mae') return 'the late delivery pulls up with 1; the six measurements at 0 sit exactly at the answer and can pull back with anything up to 6, so 0 balances.';
  const down = 6 * pull(c), up = pull(c - late);
  const capped = method === 'huber' && late - c > 1 ? ' (capped at 1)' : '';
  return `six zeros pull down 6 × ${fmt(pull(c), 4)} = ${fmt(down, 4)}; the late delivery pulls up ${fmt(up, 4)}${capped}.`;
}
export function RegressionInfluenceLab() {
  const [late, setLate] = useState(10);
  const values = [0, 0, 0, 0, 0, 0, late];
  const fits = Object.fromEntries(regressionRows.map(([key]) => [key, fittedConstant(values, key)]));
  return <FlowLab id="loss-regression" label="Move the late delivery and watch each loss's answer">
    <div className="lf-fit-rows" role="img" aria-label={`Seven delays: six at 0 and one at ${late}. Squared error answers ${fmt(fits.mse, 4)}, absolute error ${fmt(fits.mae, 4)}, Huber ${fmt(fits.huber, 4)}.`}>
      <div className="lf-fit-scale" aria-hidden="true"><span style={{ left: axisPosition(0) }}>0</span><span style={{ left: axisPosition(50) }}>50</span><span style={{ left: axisPosition(100) }}>100</span></div>
      {regressionRows.map(([key, name, kind]) => <div key={key} className={`lf-fit-row lf-fn-${key}`}>
        <span className="lf-fit-name">{name}</span>
        <div className="lf-fit-track">{values.map((v, i) => <i key={i} className="lf-fit-dot" style={{ left: axisPosition(v) }} />)}<i className="lf-fit-mark" style={{ left: axisPosition(fits[key]) }} /></div>
        <span className="lf-fit-value">{kind} {fmt(fits[key], 3)}</span>
      </div>)}
    </div>
    <FlowControls><FlowSlider name="Late delivery, minutes" value={late} onChange={setLate} min={0} max={100} step={1} /></FlowControls>
    <div className="lf-readout-lines">{regressionRows.map(([key, name]) => <FlowReadout key={key} className={`lf-fn-${key}`}><strong className="lf-fn-name">{name} → {fmt(fits[key], 4)}:</strong> {balanceSentence(key, late, fits[key])}</FlowReadout>)}</div>
    <p className="lf-figure-note">cyan dots: the seven delays (six overlap at 0) · coloured line: the constant each loss prefers · fixed scale from −5 to 105 minutes</p>
  </FlowLab>;
}

export function FocalContributionLab() {
  const [count, setCount] = useState(1000),
    [gamma, setGamma] = useState(2),
    [classFactor, setClassFactor] = useState('none');
  const alpha = classFactor === 'alpha' ? .25 : null;
  const n = focalTerm(.01, 0, gamma, alpha), p = focalTerm(.1, 1, gamma, alpha);
  const crowd = count * n.slope, total = crowd + p.slope;
  const ce = count * .01 + .1 - 1;
  const extent = Math.max(Math.abs(crowd), Math.abs(p.slope), Math.abs(total), .001);
  const rows = [[`${count} negatives, each p = .01`, crowd], ['1 positive, p = .1', p.slope], ['net push on the bias', total]];
  return <FlowLab id="loss-focal" label="Which group moves a shared bias under focal loss">
    <div className="lf-signed" role="img" aria-label={`Summed derivatives on one scale: negatives ${fmt(crowd, 6)}, positive ${fmt(p.slope, 6)}, net ${fmt(total, 6)}.`}>
      <div className="lf-signed-row lf-signed-scale" aria-hidden="true"><span /><div><span>← raises the bias</span><span>0</span><span>lowers the bias →</span></div><span /></div>
      {rows.map(([label, value], i) => <div key={label} className={`lf-signed-row${i === 2 ? ' lf-signed-net' : ''}`}>
        <span>{label}</span>
        <div className="lf-signed-track"><i className="lf-signed-zero" /><i className="lf-signed-fill" style={{ left: value < 0 ? `${50 + value / extent * 50}%` : '50%', width: `${Math.abs(value) / extent * 50}%` }} /></div>
        <strong>{fmt(value, 6)}</strong>
      </div>)}
    </div>
    <FlowControls>
      <FlowSlider name="Focusing γ" value={gamma} onChange={setGamma} min={0} max={5} step={.25} />
      <FlowSlider name="Number of easy negatives" value={count} onChange={setCount} min={10} max={2000} step={10} format={v => String(v)} />
      <FlowChoice label="Class factor" value={classFactor} onChange={setClassFactor} options={[['none', 'none'], ['alpha', 'α = .25 positives, .75 negatives']]} />
    </FlowControls>
    <FlowReadout>Net push <strong>{fmt(total, 6)}</strong>: {Math.abs(total) < 1e-10 ? 'no first-order change to the bias' : total < 0 ? 'gradient descent raises the bias, toward the positive' : 'gradient descent lowers the bias, so the crowd wins'}. {gamma === 0 && !alpha ? 'At γ = 0 with no class factor this is plain cross-entropy.' : `Plain cross‑entropy on the same probabilities gives ${fmt(ce, 6)}.`} The losses are a different quantity: the negatives' summed focal loss is {fmt(count * n.loss, 6)} and the positive's {fmt(p.loss, 6)}.</FlowReadout>
    <p className="lf-figure-note">bars are summed derivatives of the loss with respect to the shared bias (orange: gradient values); gradient descent subtracts them, so a negative total raises the bias</p>
  </FlowLab>;
}

// The 120 validation images on one probability axis. The drawing measures its column, so
// labels stay at least 13 px; row names sit in a left gutter and the decision words above
// the shaded region, where no dot can cover them.
function DecisionStrip({ probabilities, labels, threshold, selected, onSelect, objectiveName }) {
  const { ref, width: W, rem } = useDrawingWidth(720);
  if (!W) return <div ref={ref} className="lf-drawing" />;
  const px = labelPx(W, rem);
  const nines = labels.filter(Boolean).length, others = labels.length - nines;
  const rowNames = [`${nines} nines`, `${others} others`];
  const gutter = Math.max(...rowNames.map(t => textWidth(t, px, 600))) + px * 0.9;
  const plotL = gutter + px * 0.4, plotR = W - px * 0.7;
  const x = p => plotL + p * (plotR - plotL);
  const headerH = px * 1.9, rowH = Math.max(px * 2.3, 32);
  const top = headerH, rowY = [top + rowH * 0.5, top + rowH * 1.5], axisY = top + rowH * 2 + 4;
  const H = axisY + px * 3.4;
  const r = Math.max(3.5, px * 0.26);
  const jitter = i => ((i * 37) % 19 - 9) / 9 * rowH * 0.3;
  const tx = x(threshold);
  const otherW = textWidth('called other', px), nineW = textWidth('called nine', px);
  const thresholdText = `threshold ${fmt(threshold, 2)}`, thresholdW = textWidth(thresholdText, px);
  const thresholdX = Math.min(Math.max(tx, thresholdW / 2 + 2), W - thresholdW / 2 - 2);
  return <div ref={ref} className="lf-drawing">
    <svg className="lf-svg lf-strip" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Seed 1, ${objectiveName}: 120 validation images placed by their stored probability of nine; threshold ${fmt(threshold, 2)}.`}>
      <rect x={tx} y={top} width={Math.max(0, plotR - tx)} height={axisY - top} className="lf-strip-called" />
      {tx - px * 0.5 - otherW >= 2 && <Label lines="called other" x={tx - px * 0.5} cy={headerH * 0.45} px={px} anchor="end" color={LF_COLORS.muted} weight={400} />}
      {tx + px * 0.5 + nineW <= W - 2 && <Label lines="called nine" x={tx + px * 0.5} cy={headerH * 0.45} px={px} anchor="start" color={LF_COLORS.muted} weight={400} />}
      <Label lines={rowNames[0]} x={0} cy={rowY[0]} px={px} anchor="start" color={LF_COLORS.pos} weight={600} />
      <Label lines={rowNames[1]} x={0} cy={rowY[1]} px={px} anchor="start" color={LF_COLORS.neg} weight={600} />
      <line x1={plotL} x2={plotR} y1={axisY} y2={axisY} className="lf-strip-axis" />
      {[0, .25, .5, .75, 1].map(t => <text key={t} x={x(t)} y={axisY + px * 1.35} textAnchor="middle" className="lf-svg-tick" style={{ fontSize: `${px}px` }}>{t}</text>)}
      {probabilities.map((probability, i) => <circle key={i} cx={x(probability)} cy={rowY[labels[i] ? 0 : 1] + jitter(i)} r={i === selected ? r * 1.6 : r} className={`lf-strip-dot ${labels[i] ? 'lf-strip-nine' : 'lf-strip-other'}${i === selected ? ' lf-strip-selected' : ''}`} onClick={() => onSelect(i)} />)}
      <line x1={tx} x2={tx} y1={top} y2={axisY} className="lf-strip-threshold" />
      <Label lines={thresholdText} x={thresholdX} cy={axisY + px * 2.75} px={px} color="#ecebe6" weight={400} />
    </svg>
  </div>;
}

const objectives = [['bce', 'Cross-entropy'], ['positive_weight_9', 'Positive weight 9'], ['focal_gamma_2', 'Focal, γ = 2']];
export function LossDecisionLab() {
  const [objective, setObjective] = useState('bce'),
    [threshold, setThreshold] = useState(.5),
    [clicked, setClicked] = useState(null);
  const run = measurements.records.find(record => record.seed === 1 && record.objective === objective);
  const specimens = measurements.validation_source_ids.map(id => measurements.specimens.find(row => row.source_id === id));
  const labels = specimens.map(row => row.digit === 9 ? 1 : 0);
  const probabilities = run.validation_probabilities;
  const counts = confusionAt(probabilities, labels, threshold);
  const nineIndices = labels.flatMap((l, i) => l ? [i] : []);
  const hardestNine = nineIndices.reduce((a, b) => probabilities[a] <= probabilities[b] ? a : b);
  const selected = clicked ?? hardestNine;
  const below = probabilities.filter(p => p < threshold), above = probabilities.filter(p => p >= threshold);
  const lower = below.length ? Math.max(...below) : 0, upper = above.length ? Math.min(...above) : 1;
  const specimen = specimens[selected];
  const objectiveName = objectives.find(([key]) => key === objective)[1];
  // Order keeps every changed part within one screen of its control: the strip and the scan its dots
  // select, then the controls, then the counts they change and one short readout line.
  return <FlowLab id="loss-decisions" label="Move the threshold over stored validation probabilities">
    <DecisionStrip probabilities={probabilities} labels={labels} threshold={threshold} selected={selected} onSelect={setClicked} objectiveName={objectiveName} />
    <div className="lf-specimen">
      <div className="lf-pixels" role="img" aria-label={`8 by 8 scan, source ${specimen.source_id}, digit ${specimen.digit}`}>{Array.from({ length: 64 }, (_, i) => <span key={i} style={{ '--pixel': `rgb(${specimen[`pixel_${i}`] / 16 * 255},${specimen[`pixel_${i}`] / 16 * 255},${specimen[`pixel_${i}`] / 16 * 255})` }} />)}</div>
      <p>Source {specimen.source_id}: a <strong>{specimen.digit}</strong>, stored p(nine) = {fmt(probabilities[selected], 4)}, called <strong>{probabilities[selected] >= threshold ? 'nine' : 'other'}</strong>.</p>
    </div>
    <FlowControls>
      <FlowSlider name="Decision threshold" value={threshold} onChange={setThreshold} min={0} max={1} step={.01} format={v => fmt(v, 2)} />
      <FlowChoice label="Trained with" value={objective} onChange={value => { setObjective(value); setClicked(null); }} options={objectives} />
    </FlowControls>
    <div className="lf-decision">
      <div className="lf-confusion" role="table" aria-label="Confusion counts at this threshold">
        <div role="row"><span role="columnheader" /><span role="columnheader">called nine</span><span role="columnheader">called other</span></div>
        <div role="row"><span role="rowheader">actual nine</span><span role="cell" className="lf-cm-good">{counts.tp} caught</span><span role="cell" className="lf-cm-bad">{counts.fn} missed</span></div>
        <div role="row"><span role="rowheader">actual other</span><span role="cell" className="lf-cm-bad">{counts.fp} false {counts.fp === 1 ? 'alarm' : 'alarms'}</span><span role="cell" className="lf-cm-good">{counts.tn} rejected</span></div>
      </div>
    </div>
    <FlowReadout>Threshold <strong>{fmt(threshold, 2)}</strong>: {counts.tp} of 12 nines caught, {counts.fp} false {counts.fp === 1 ? 'alarm' : 'alarms'}.{Number(upper.toFixed(6)) > 0 && <>{' '}Any threshold above {fmt(lower, 6)} and up to {fmt(upper, 6)} gives the same decisions.</>}</FlowReadout>
  </FlowLab>;
}

// Default negatives lie on one line through the anchor, with squared distances .25, 1.44 and 4:
// the same distances as the on-axis examples in the prose and API snippet, but visibly apart from p.
const startingPoints = [[0, 0], [1, 0], [.3, .4], [.72, .96], [1.2, 1.6]];
const boardMin = -1.5, boardMax = 2.5, boardScale = 90;
const BL = 40, BT = 14, BR = 14, BB = 34, BS = (boardMax - boardMin) * boardScale;
const BW = BL + BS + BR, BH = BT + BS + BB;
const boardX = v => BL + (v - boardMin) * boardScale;
const boardY = v => BT + (boardMax - v) * boardScale;
// Points stay inside the plane by more than the largest marker (mined ring) so no marker reaches the tick labels.
const pointMin = boardMin + 0.25, pointMax = boardMax - 0.25;
const clampBoard = v => Math.max(pointMin, Math.min(pointMax, Math.round(v * 100) / 100));
const kindName = { hard: 'hard', 'semi-hard': 'semi-hard', easy: 'easy' };
function NegativeMarker({ x, y, kind }) {
  return kind === 'hard' ? <polygon points={`${x},${y - 10} ${x - 9},${y + 7} ${x + 9},${y + 7}`} className="lf-board-negative" /> : kind === 'semi-hard' ? <rect x={x - 8} y={y - 8} width="16" height="16" className="lf-board-negative" /> : <polygon points={`${x},${y - 10} ${x + 10},${y} ${x},${y + 10} ${x - 10},${y}`} className="lf-board-negative" />;
}
const arrowReach = .4;
function stepSegment(from, direction) {
  const length = Math.hypot(...direction);
  if (!(length > 1e-12)) return null;
  // Shorten the arrow so its head stays inside the plane.
  const unit = [direction[0] / length, direction[1] / length], room = boardMin + 0.12, top = boardMax - 0.12;
  let reach = arrowReach;
  for (let k = 0; k < 2; k++) {
    if (unit[k] < 0) reach = Math.min(reach, (from[k] - room) / -unit[k]);
    if (unit[k] > 0) reach = Math.min(reach, (top - from[k]) / unit[k]);
  }
  if (!(reach > 0.05)) return null;
  const end = [from[0] + unit[0] * reach, from[1] + unit[1] * reach];
  return [boardX(from[0]), boardY(from[1]), boardX(end[0]), boardY(end[1])];
}

// Label placement on the board: every label avoids both rings, every spoke and arrow, every
// marker and every other label, and stays inside the plane. Zone names must also sit wholly
// inside their own zone; a name that does not fit is left out (the key below names the zones).
const boxOverlap = (a, b, gap = 2) => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap;
function segmentHitsBox([x1, y1, x2, y2], box, pad = 3) {
  const b = { x0: box.x0 - pad, y0: box.y0 - pad, x1: box.x1 + pad, y1: box.y1 + pad };
  const inside = (x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
  if (inside(x1, y1) || inside(x2, y2)) return true;
  const cross = (ax, ay, bx, by, cx, cy, dx, dy) => {
    const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
    if (Math.abs(d) < 1e-12) return false;
    const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  };
  return cross(x1, y1, x2, y2, b.x0, b.y0, b.x1, b.y0) || cross(x1, y1, x2, y2, b.x1, b.y0, b.x1, b.y1) || cross(x1, y1, x2, y2, b.x1, b.y1, b.x0, b.y1) || cross(x1, y1, x2, y2, b.x0, b.y1, b.x0, b.y0);
}
const radialRange = (box, cx, cy) => {
  const dx = Math.max(box.x0 - cx, 0, cx - box.x1), dy = Math.max(box.y0 - cy, 0, cy - box.y1);
  const fx = Math.max(Math.abs(box.x0 - cx), Math.abs(box.x1 - cx)), fy = Math.max(Math.abs(box.y0 - cy), Math.abs(box.y1 - cy));
  return [Math.hypot(dx, dy), Math.hypot(fx, fy)];
};
function placeBoardLabels({ fs, center, rings, segments, markers, pointLabels, zoneLabels }) {
  const plane = { x0: BL + 3, y0: BT + 3, x1: BL + BS - 3, y1: BT + BS - 3 };
  const placed = [];
  const clear = box => box.x0 >= plane.x0 && box.x1 <= plane.x1 && box.y0 >= plane.y0 && box.y1 <= plane.y1
    && rings.every(radius => { const [near, far] = radialRange(box, center[0], center[1]); return !(near < radius + 3 && far > radius - 3); })
    && segments.every(segment => !segmentHitsBox(segment, box))
    && markers.every(marker => !boxOverlap(box, marker, 1))
    && placed.every(other => !boxOverlap(box, other.box, 3));
  const boxAt = (cx, cy, w, h) => ({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 });
  for (const label of pointLabels) {
    const w = textWidth(label.text, fs + 1, 700), h = (fs + 1) * 1.2;
    const outward = Math.atan2(label.at[1] - center[1], label.at[0] - center[0]);
    const base = Math.hypot(label.at[0] - center[0], label.at[1] - center[1]) < 1 ? Math.PI * 0.75 : outward;
    const angles = Array.from({ length: 24 }, (_, k) => k * Math.PI / 12).sort((a, b) => Math.abs(Math.atan2(Math.sin(a - base), Math.cos(a - base))) - Math.abs(Math.atan2(Math.sin(b - base), Math.cos(b - base))));
    let chosen = null;
    for (const d of [10, 15, 22, 30, 40, 52, 66, 82]) {
      for (const angle of angles) {
        const ux = Math.cos(angle), uy = Math.sin(angle);
        const box = boxAt(label.at[0] + ux * (d + w / 2), label.at[1] + uy * (d + h / 2), w, h);
        if (clear(box)) { chosen = box; break; }
      }
      if (chosen) break;
    }
    if (chosen) placed.push({ ...label, box: chosen, size: fs + 1, weight: 700 });
  }
  for (const label of zoneLabels) {
    if (!(label.hi - label.lo > fs * 1.1)) continue;
    const w = textWidth(label.text, fs, 400), h = fs * 1.2;
    const fromBottom = deg => Math.abs(((deg - 90 + 540) % 360) - 180);
    const angles = Array.from({ length: 72 }, (_, k) => k * 5).sort((a, b) => fromBottom(a) - fromBottom(b) || a - b);
    let chosen = null;
    for (const radius of label.radii) {
      for (const deg of angles) {
        const box = boxAt(center[0] + radius * Math.cos(deg * Math.PI / 180), center[1] + radius * Math.sin(deg * Math.PI / 180), w, h);
        const [near, far] = radialRange(box, center[0], center[1]);
        if (near >= label.lo + 3 && far <= label.hi - 3 && clear(box)) { chosen = box; break; }
      }
      if (chosen) break;
    }
    if (chosen) placed.push({ ...label, box: chosen, size: fs, weight: 400, zone: true });
  }
  return placed;
}

// A ring drawn only inside the plane, so it never runs through the tick labels outside it.
function ringRuns(cx, cy, radius) {
  const inside = (x, y) => x >= BL && x <= BL + BS && y >= BT && y <= BT + BS;
  const steps = Math.max(48, Math.round(radius * 0.8)), runs = [];
  let run = [];
  for (let k = 0; k <= steps; k++) {
    const angle = 2 * Math.PI * k / steps, x = cx + radius * Math.cos(angle), y = cy + radius * Math.sin(angle);
    if (inside(x, y)) run.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    else if (run.length) { runs.push(run); run = []; }
  }
  if (run.length) runs.push(run);
  if (runs.length > 1 && runs[0][0] === runs[runs.length - 1].at(-1)) runs[0] = [...runs.pop(), ...runs[0]];
  return runs.filter(r => r.length > 1).map(r => r.join(' '));
}

function useBoardFont() {
  const ref = useRef(null);
  const [fs, setFs] = useState(14);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => {
      const rendered = node.getBoundingClientRect().width || BW;
      setFs(Math.min(20, Math.max(13, 13.5 * BW / rendered)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    update();
    return () => observer.disconnect();
  }, []);
  return [ref, fs];
}

export function TripletGeometryLab() {
  const [points, setPoints] = useState(startingPoints),
    [margin, setMargin] = useState(1),
    [dragging, setDragging] = useState(null);
  const [svg, fs] = useBoardFont();
  const tags = ['a', 'p', 'n0', 'n1', 'n2'];
  const result = tripletGeometry(points, margin, true);
  const [a, p] = points;
  const inner = Math.sqrt(result.positive), outer = Math.sqrt(result.positive + margin);
  const mined = result.selected === null ? null : points[result.selected + 2];
  const collapsed = points.every(point => point[0] === points[0][0] && point[1] === points[0][1]);
  const move = (index, next) => setPoints(points.map((point, i) => i === index ? next.map(clampBoard) : point));
  const toData = event => {
    const matrix = svg.current.getScreenCTM().inverse();
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    return [boardMin + (local.x - BL) / boardScale, boardMax - (local.y - BT) / boardScale];
  };
  const onKey = index => event => {
    const step = event.shiftKey ? .5 : .1;
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
    if (!delta) return;
    event.preventDefault();
    move(index, [points[index][0] + delta[0], points[index][1] + delta[1]]);
  };
  const center = [boardX(a[0]), boardY(a[1])];
  const pull = mined ? stepSegment(p, [a[0] - p[0], a[1] - p[1]]) : null;
  const push = mined ? stepSegment(mined, [mined[0] - a[0], mined[1] - a[1]]) : null;
  const spokes = points.slice(1).map(([px, py]) => [center[0], center[1], boardX(px), boardY(py)]);
  const markerBox = (x, y, half) => ({ x0: x - half, x1: x + half, y0: y - half, y1: y + half });
  // Arrowhead triangle (marker scale 6 / 10 × stroke 3 = 1.8): tip 3.6 past the shaft end, base 14.4 behind it,
  // 9 to each side. Its bounding box, padded by 3 for the label halo, is a label obstacle.
  const heads = [pull, push].filter(Boolean).map(([x1, y1, x2, y2]) => {
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const corners = [[3.6, 0], [-14.4, 9], [-14.4, -9]].map(([along, side]) => [x2 + ux * along - uy * side, y2 + uy * along + ux * side]);
    const xs = corners.map(c => c[0]), ys = corners.map(c => c[1]);
    return { x0: Math.min(...xs) - 3, x1: Math.max(...xs) + 3, y0: Math.min(...ys) - 3, y1: Math.max(...ys) + 3 };
  });
  const markers = [...points.map(([px, py], i) => markerBox(boardX(px), boardY(py), i > 1 && result.selected === i - 2 ? 16 : 11)), ...heads];
  const ringRadii = [inner, outer].filter(radius => radius > 0).map(radius => radius * boardScale);
  const placed = placeBoardLabels({
    fs, center, rings: ringRadii, segments: [...spokes, ...[pull, push].filter(Boolean)], markers,
    pointLabels: points.map(([px, py], i) => ({ text: `${tags[i]}${i > 1 && result.selected === i - 2 ? ' · mined' : ''}`, at: [boardX(px), boardY(py)], color: i === 0 ? '#f2efe7' : i === 1 ? LF_COLORS.pos : '#a9cdf2' })),
    zoneLabels: [
      { text: 'hard', lo: 0, hi: inner * boardScale, radii: [inner * boardScale * 0.55, inner * boardScale * 0.4, inner * boardScale * 0.7], color: '#d6d1c6' },
      { text: 'semi-hard', lo: inner * boardScale, hi: outer * boardScale, radii: [(inner + outer) / 2 * boardScale], color: '#d6d1c6' },
      { text: 'easy', lo: outer * boardScale, hi: Infinity, radii: [outer * boardScale + fs, outer * boardScale + fs * 1.8, outer * boardScale + fs * 3], color: '#d6d1c6' },
    ],
  });
  const describe = i => `${tags[i + 2]} ${kindName[result.candidates[i].kind]} (D² ${fmt(result.candidates[i].distance, 3)}, loss ${fmt(result.candidates[i].loss, 3)})`;
  const ticks = [-1, 0, 1, 2];
  return <FlowLab id="loss-triplet" label="Drag the points and change the margin to see which negative teaches">
    <svg ref={svg} className="lf-board" viewBox={`0 0 ${BW} ${BH}`} role="group" aria-label="Equal-scale board from −1.5 to 2.5 on both axes; the anchor a is fixed at the origin"
      onPointerMove={event => { if (dragging !== null) move(dragging, toData(event)); }}
      onPointerUp={() => setDragging(null)} onPointerLeave={() => setDragging(null)}>
      <defs>{[['lf-pull-head', 'lf-board-pull-head'], ['lf-push-head', 'lf-board-push-head']].map(([id, className]) => <marker key={id} id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" className={className} /></marker>)}</defs>
      <line x1={BL} y1={BT + BS} x2={BL + BS} y2={BT + BS} className="lf-board-axis" />
      <line x1={BL} y1={BT} x2={BL} y2={BT + BS} className="lf-board-axis" />
      {ticks.map(v => <g key={v}>
        <line x1={boardX(v)} x2={boardX(v)} y1={BT + BS} y2={BT + BS + 5} className="lf-board-axis" />
        <text x={boardX(v)} y={BT + BS + 5 + fs} textAnchor="middle" className="lf-board-tick" style={{ fontSize: `${fs}px` }}>{fmt(v)}</text>
        <line x1={BL - 5} x2={BL} y1={boardY(v)} y2={boardY(v)} className="lf-board-axis" />
        <text x={BL - 8} y={boardY(v) + fs * 0.35} textAnchor="end" className="lf-board-tick" style={{ fontSize: `${fs}px` }}>{fmt(v)}</text>
      </g>)}
      {inner > 0 && ringRuns(center[0], center[1], inner * boardScale).map((run, k) => <polyline key={`i${k}`} points={run} className="lf-board-ring" />)}
      {outer > inner && ringRuns(center[0], center[1], outer * boardScale).map((run, k) => <polyline key={`o${k}`} points={run} className="lf-board-edge" />)}
      {spokes.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="lf-board-spoke" />)}
      {pull && <line x1={pull[0]} y1={pull[1]} x2={pull[2]} y2={pull[3]} className="lf-board-pull" markerEnd="url(#lf-pull-head)" />}
      {push && <line x1={push[0]} y1={push[1]} x2={push[2]} y2={push[3]} className="lf-board-push" markerEnd="url(#lf-push-head)" />}
      <circle cx={center[0]} cy={center[1]} r="8" className="lf-board-anchor" />
      {points.map(([px, py], i) => i === 0 ? null : <g key={i} className="lf-board-handle" tabIndex={0} role="button"
        aria-label={`${i === 1 ? 'Positive p' : `Negative ${tags[i]}, ${kindName[result.candidates[i - 2].kind]}`} at (${fmt(px, 2)}, ${fmt(py, 2)}). Drag, or use arrow keys to move by 0.1 (Shift for 0.5).`}
        onPointerDown={event => { event.currentTarget.ownerSVGElement.setPointerCapture?.(event.pointerId); setDragging(i); }} onKeyDown={onKey(i)}>
        <circle cx={boardX(px)} cy={boardY(py)} r="16" className="lf-board-hit" />
        {i === 1 ? <circle cx={boardX(px)} cy={boardY(py)} r="7.5" className="lf-board-positive" /> : <NegativeMarker x={boardX(px)} y={boardY(py)} kind={result.candidates[i - 2].kind} />}
        {i > 1 && result.selected === i - 2 && <circle cx={boardX(px)} cy={boardY(py)} r="14" className="lf-board-selected" />}
      </g>)}
      {placed.map(label => <text key={label.text} x={(label.box.x0 + label.box.x1) / 2} y={(label.box.y0 + label.box.y1) / 2 + label.size * 0.35} textAnchor="middle" className={label.zone ? 'lf-board-zone' : 'lf-board-label'} fill={label.color} style={{ fontSize: `${label.size}px` }}>{label.text}</text>)}
    </svg>
    <FlowControls>
      <FlowSlider name="Margin α" value={margin} onChange={setMargin} min={0} max={4} step={.1} format={v => fmt(v, 2)} />
      <button type="button" onClick={() => setPoints(Array.from({ length: 5 }, () => [0, 0]))}>Collapse every point onto a</button>
      <button type="button" onClick={() => { setPoints(startingPoints); setMargin(1); }}>Restore the starting points</button>
    </FlowControls>
    <FlowReadout>{collapsed ? <>Every point sits on the anchor: each triplet's loss is the margin <strong>{fmt(margin, 2)}</strong>, but every derivative is zero, so nothing moves.</> : <>Positive D² = <strong>{fmt(result.positive, 3)}</strong>, so the semi-hard band is D² between {fmt(result.positive, 3)} and {fmt(result.positive + margin, 3)}. {result.candidates.map((_, i) => describe(i)).join('; ')}. {result.selected === null ? 'No semi-hard candidate: this anchor is skipped and nothing is pulled or pushed.' : <>The miner picks <strong>{tags[result.selected + 2]}</strong>, the nearest semi-hard negative.</>}</>}</FlowReadout>
    <p className="lf-figure-note">white a: the anchor, fixed at the origin · amber p: the positive · blue shapes: negatives (triangle hard, square semi-hard, diamond easy) · amber dashed ring: the positive's distance · grey dashed ring: the margin's edge; semi-hard negatives lie between the two rings · arrows: the direction of one gradient step (the anchor is held fixed here), amber pull on p, blue push on the mined negative</p>
  </FlowLab>;
}

const candidateCases = [['lead', 'positive leads', [.8, .2, -.1]], ['negative', 'negative leads', [.8, .9, -.1]], ['tie', 'all tied', [.4, .4, .4]]];
export function InfoNceLab() {
  const [caseKey, setCaseKey] = useState('lead'),
    [temperature, setTemperature] = useState(.2);
  const scores = candidateCases.find(([key]) => key === caseKey)[2];
  const result = candidateCompetition(scores, temperature);
  return <FlowLab id="loss-infonce" label="Lower the temperature and watch the shares sharpen">
    <div className="lf-shares" role="table" aria-label="Similarity, scaled logit and probability for three captions">
      <div role="row" className="lf-shares-head"><span role="columnheader">caption</span><span role="columnheader">similarity s</span><span role="columnheader">logit s ÷ τ</span><span role="columnheader">share</span></div>
      {scores.map((score, i) => <div role="row" key={i} className={i === 0 ? 'lf-shares-positive' : ''}>
        <span role="cell"><strong>caption {i}</strong>{i === 0 ? <em> correct</em> : ''}</span>
        <span role="cell">{fmt(score)}</span>
        <span role="cell">{fmt(result.logits[i], 3)}</span>
        <span role="cell" className="lf-bar-cell"><i className="lf-bar lf-bar-share" style={{ width: `${Math.max(1, result.probabilities[i] * 100)}%` }} />{fmt(result.probabilities[i] * 100, 2)}%</span>
      </div>)}
    </div>
    <FlowControls>
      <FlowSlider name="Temperature τ" value={temperature} onChange={setTemperature} min={.05} max={2} step={.05} format={v => fmt(v, 2)} />
      <FlowChoice label="Similarities" value={caseKey} onChange={setCaseKey} options={candidateCases.map(([key, text]) => [key, text])} />
    </FlowControls>
    <FlowReadout>Loss = −log share of caption 0 = <strong>{fmt(result.loss, 6)}</strong> nats; with no information the loss would be log 3 = {fmt(Math.log(3), 6)}. {caseKey === 'tie' ? 'All three similarities tie, so no temperature can separate them.' : caseKey === 'negative' ? 'A negative wins: lowering τ makes the correct caption even less probable.' : 'The positive leads: lowering τ hands it more of the probability.'}</FlowReadout>
  </FlowLab>;
}

export function LossScalingFigure() {
  return <figure className="lf-figure" data-figure="score-matrix-storage">
    <div className="lf-matrix-area">
      <div><div className="lf-matrix lf-matrix-small" /><p className="lf-figure-note">N = 1024: 1,048,576 scores, 4 MiB</p></div>
      <div><div className="lf-matrix lf-matrix-large" /><p className="lf-figure-note">N = 4096: 16,777,216 scores, 64 MiB</p></div>
    </div>
    <p className="lf-figure-note">squares drawn to scale: four times the side is sixteen times the area · float32 scores only, without encoder activations or gradients</p>
  </figure>;
}

export function ReductionFigure() {
  const sequences = [['short sequence, padded', [[4, 1], [0, 0], [0, 0]]], ['long sequence', [[1, 1], [1, 1], [1, 1]]]];
  const ways = [['Sum of real tokens', '4 + 1 + 1 + 1 = 7', 'every real token equally; longer data counts more'], ['Masked token mean Σ mᵢLᵢ ÷ Σ mᵢ', '7 ÷ 4 = 1.75', 'long sequence 3/4, short 1/4'], ['Mean of the two sequence means', '(4 + 1) ÷ 2 = 2.5', 'each sequence 1/2'], ['Token mean that ignores the mask', '(4 + 0 + 0 + 1 + 1 + 1) ÷ 6 = 1.1667', 'bug: padding counts as two perfect predictions'], ['Masked mean of an all‑zero mask', '0 ÷ 0: undefined', 'needs an explicit rule']];
  return <figure className="lf-figure" data-figure="loss-reductions" id="loss-reductions">
    <div className="lf-tokens" role="table" aria-label="Per-token losses and masks for two sequences">{sequences.map(([name, tokens]) => <div role="row" key={name}><span role="rowheader">{name}</span>{tokens.map(([loss, mask], i) => <span role="cell" key={i} className={mask ? 'lf-token' : 'lf-token lf-token-pad'}>{mask ? `L = ${loss}` : 'pad × (L = 0)'}<small>mask {mask}</small></span>)}</div>)}</div>
    <ol className="lf-ways">{ways.map(([name, computation, weight], k) => <li key={name} className={k === 3 ? 'lf-way-bug' : ''}><strong>{name}</strong><span className="lf-way-value">{computation}</span><span>{weight}</span></li>)}</ol>
  </figure>;
}
