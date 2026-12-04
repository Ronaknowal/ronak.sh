import { useId, useState } from 'react';
import { tapeBranches, aggregateBatchMeans } from '../../data/tensorflow-models.js';
import { Investigation } from './LessonInvestigation.jsx';
import { Arrow, Box, Canvas, Key, Label, NumberSlider, Table, boxSize, ink, round, textWidth } from './tensorflow-reading-flow/TfShared.jsx';
import { StepFigure } from './tensorflow-reading-flow/TfFigures.jsx';

/* The TensorFlow & Keras lesson's two investigations. Each reads: drawing, controls,
 * live readout, then any table. Colour roles are declared in tensorflow-reading-flow/TfShared.jsx. */

/** Kept for the §2 import: one training step. */
export const TensorFlowOwnershipFigure = StepFigure;

/* ============================================================ §3 tape graph */

const Path = ({ points, colour, dash, width = 1.6 }) => <polyline points={points.map(point => point.join(',')).join(' ')}
  fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} />;

function TapeGraph({ weight, detached }) {
  const s = tapeBranches(weight, detached);
  const value = round(s.branchValue, 4);
  const left = [['branch 1', ink.tape], ['w × w', ink.neutral], [value, ink.data]];
  const right = detached
    ? [['stop_gradient', ink.used], ['(w × w)', ink.neutral], [value, ink.data]]
    : [['branch 2', ink.tape], ['w × w', ink.neutral], [value, ink.data]];
  const top = [[`w = ${round(weight, 2)}`, ink.w], [`∂L/∂w = ${round(s.firstGradient, 4)} + ${round(s.secondGradient, 4)} = ${round(s.gradient, 4)}`, ink.reverse]];
  const sum = [['L', ink.data], [`${value} + ${value} = ${round(s.loss, 4)}`, ink.data]];
  const describe = `Computation graph for L = w² + w² at w = ${round(weight, 2)}. The variable w feeds two square operations, each forward value ${value}; they add into L = ${round(s.loss, 4)}. Reverse pass: L sends 1 back to each branch. Branch 1 sends 2w × 1 = ${round(s.firstGradient, 4)} back to w. ${detached ? 'Branch 2 is wrapped in stop_gradient: its edge back to w is cut and contributes 0.' : `Branch 2 also sends ${round(s.secondGradient, 4)} back to w.`} The two contributions add: ∂L/∂w = ${round(s.gradient, 4)}.`;
  return <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
    const sq = boxSize([['stop_gradient'], ['(w × w)'], ['12.25']].map(line => line[0]), fs);
    const wBox = boxSize(['∂L/∂w = 8 + 8 = 16'], fs);
    const wH = boxSize(top.map(line => line[0]), fs).h;
    const plus = boxSize(['12.25 + 12.25 = 24.5'], fs);
    const plusH = boxSize(sum.map(line => line[0]), fs).h;
    const xL = Math.max(sq.w / 2 + 0.3 * fs, 0.27 * W);
    const wTop = 0.3 * fs;
    const elbow1 = wTop + wH + 1.0 * fs;
    const sqTop = elbow1 + 1.6 * fs;
    const elbow2 = sqTop + sq.h + 1.0 * fs;
    const plusTop = elbow2 + 1.6 * fs;
    return { sq, wBox, wH, plus, plusH, xL, wTop, elbow1, sqTop, elbow2, plusTop, height: plusTop + plusH + 0.4 * fs };
  }}>{({ width: W, fs, sq, wBox, wH, plus, plusH, xL, wTop, elbow1, sqTop, elbow2, plusTop }) => {
    const cx = W / 2;
    const xR = W - xL;
    const off = 0.35 * sq.w;
    const wMid = wTop + wH / 2;
    const plusMid = plusTop + plusH / 2;
    const sqBottom = sqTop + sq.h;
    const lanes = [
      { x: xL, rev: xL - off, side: -1, lines: left, cut: false, grad: s.firstGradient },
      { x: xR, rev: xR + off, side: 1, lines: right, cut: detached, grad: s.secondGradient },
    ];
    const wEdge = side => cx + side * wBox.w / 2;
    const plusEdge = side => cx + side * plus.w / 2;
    const entry = side => cx + side * plus.w / 4;
    return <>
      <Box x={cx - wBox.w / 2} y={wTop} w={wBox.w} h={wH} lines={top} fs={fs} stroke={ink.w} />
      {lanes.map(lane => {
        const cutY = (sqTop + wMid) / 2;
        const revColour = lane.cut ? ink.used : ink.reverse;
        return <g key={lane.side}>
          {/* forward, recorded by the tape */}
          <Path points={[[cx, wTop + wH], [cx, elbow1], [lane.x, elbow1]]} colour={ink.tape} />
          <Arrow x1={lane.x} y1={elbow1} x2={lane.x} y2={sqTop} colour={ink.tape} />
          <Path points={[[lane.x, sqBottom], [lane.x, elbow2], [entry(lane.side), elbow2]]} colour={ink.tape} />
          <Arrow x1={entry(lane.side)} y1={elbow2} x2={entry(lane.side)} y2={plusTop} colour={ink.tape} />
          {/* reverse: L → branch, value 1 */}
          <Path points={[[plusEdge(lane.side), plusMid], [lane.rev, plusMid]]} colour={ink.reverse} dash="6 4" />
          <Arrow x1={lane.rev} y1={plusMid} x2={lane.rev} y2={sqBottom} colour={ink.reverse} dash="6 4" />
          <Label x={(lane.rev + plusEdge(lane.side)) / 2} y={plusMid - 0.45 * fs} anchor="middle" fill={ink.reverse}>1</Label>
          {/* reverse: branch → w */}
          <Path points={[[lane.rev, sqTop], [lane.rev, wMid]]} colour={revColour} dash="6 4" />
          <Arrow x1={lane.rev} y1={wMid} x2={wEdge(lane.side)} y2={wMid} colour={revColour} dash="6 4" />
          <Label x={(lane.rev + wEdge(lane.side)) / 2} y={wMid - 0.45 * fs} anchor="middle" fill={revColour}>{round(lane.grad, 4)}</Label>
          {lane.cut && <g stroke={ink.residual} strokeWidth="2.4">
            <line x1={lane.rev - 0.45 * fs} x2={lane.rev + 0.45 * fs} y1={cutY - 0.45 * fs} y2={cutY + 0.45 * fs} />
            <line x1={lane.rev - 0.45 * fs} x2={lane.rev + 0.45 * fs} y1={cutY + 0.45 * fs} y2={cutY - 0.45 * fs} />
          </g>}
          <Box x={lane.x - sq.w / 2} y={sqTop} w={sq.w} h={sq.h} lines={lane.lines} fs={fs} stroke={lane.cut ? ink.used : ink.tape} dash={lane.cut ? '5 4' : undefined} />
        </g>;
      })}
      <Box x={cx - plus.w / 2} y={plusTop} w={plus.w} h={plusH} lines={sum} fs={fs} />
    </>;
  }}</Canvas>;
}

export function TensorFlowTapeLab() {
  const [weight, setWeight] = useState(2);
  const [mode, setMode] = useState('connected');
  const groupId = useId();
  const detached = mode === 'detached';
  const s = tapeBranches(weight, detached);
  const buttons = [['connected', 'Connected'], ['detached', 'Detached: stop_gradient']];
  return <Investigation id="tensorflow-tape" kicker="Investigation" title="Same forward value, different derivative path">
    <Key items={[
      { name: 'forward operation the tape records', colour: ink.tape, mark: 'line' },
      { name: 'derivative sent back', colour: ink.reverse, mark: 'line', dash: '6 4' },
      { name: 'detached: nothing sent back', colour: ink.used, mark: 'line', dash: '6 4' },
    ]} />
    <TapeGraph weight={weight} detached={detached} />
    <div className="tf-controls">
      <NumberSlider label="Weight w" value={weight} onChange={setWeight} min={0.5} max={4} step={0.5} decimals={1} />
      <fieldset className="tf-toggle" aria-labelledby={groupId}>
        <legend id={groupId}>Second branch</legend>
        <span className="tf-toggle-buttons">{buttons.map(([value, text]) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{text}</button>)}</span>
      </fieldset>
      <button type="button" className="tf-reset" onClick={() => { setWeight(2); setMode('connected'); }}>Reset</button>
    </div>
    <p className="tf-readout" aria-live="polite">
      Forward: {round(s.branchValue, 4)} + {round(s.branchValue, 4)} = <strong>{round(s.loss, 4)}</strong>.
      {' '}Reverse: {round(s.firstGradient, 4)} + {round(s.secondGradient, 4)} = <strong>{round(s.gradient, 4)}</strong>.
      {' '}{detached
        ? 'The loss still adds both branch values; only branch 1 sends a derivative back to w.'
        : 'Both uses of w send a derivative back, and the reverse pass adds them.'}
    </p>
  </Investigation>;
}

/* ============================================================ §6 example-weighted mean */

const maxCount = 6;
const lossMax = 10;
const examples = count => `${count} ${count === 1 ? 'example' : 'examples'}`;

function MetricPlot({ counts, means, s }) {
  const describe = `Per-example losses as bars on a loss axis from 0 to 10. Batch A has ${examples(counts[0])}, each with loss ${round(means[0], 2)}; batch B has ${examples(counts[1])}, each with loss ${round(means[1], 2)}. A solid amber line marks the mean over examples, ${round(s.mean, 4)}; a dashed rose line marks the mean of the two batch means, ${round(s.batchMean, 4)}.`;
  return <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
    const left = textWidth('10', fs) + 0.9 * fs;
    const right = textWidth('10.25', fs) + 0.9 * fs;
    const top = 1.0 * fs;
    const plotH = Math.max(9 * fs, Math.min(0.5 * (W - left - right), 14 * fs));
    const bottom = top + plotH;
    return { left, right, top, bottom, height: bottom + 2.8 * fs };
  }}>{({ width: W, fs, left, right, top, bottom }) => {
    const x0 = left;
    const x1 = W - right;
    const slot = (x1 - x0) / (2 * maxCount + 1);
    const barW = 0.7 * slot;
    const sy = value => bottom - (bottom - top) * value / lossMax;
    const groupStart = [0, maxCount + 1];
    const groupCentre = group => x0 + (groupStart[group] + counts[group] / 2) * slot;
    const lines = [
      { value: s.mean, colour: ink.focus, dash: undefined },
      { value: s.batchMean, colour: ink.residual, dash: '7 5' },
    ];
    const labelY = lines.map(line => sy(line.value) + 0.35 * fs);
    if (Math.abs(labelY[0] - labelY[1]) < 1.4 * fs) {
      const mid = (labelY[0] + labelY[1]) / 2;
      const upper = s.mean >= s.batchMean ? 0 : 1;
      labelY[upper] = mid - 0.7 * fs;
      labelY[1 - upper] = mid + 0.7 * fs;
      const lift = Math.max(0, 1.0 * fs - labelY[upper]);
      labelY[0] += lift;
      labelY[1] += lift;
    }
    return <>
      <line className="tf-axis" x1={x0} x2={x0} y1={top} y2={bottom} />
      <line className="tf-axis" x1={x0} x2={x1} y1={bottom} y2={bottom} />
      {[0, 5, 10].map(value => <g key={value}>
        <line className="tf-guide" x1={x0} x2={x1} y1={sy(value)} y2={sy(value)} />
        <line className="tf-axis" x1={x0 - 5} x2={x0} y1={sy(value)} y2={sy(value)} />
        <Label x={x0 - 8} y={Math.max(top + 0.35 * fs, sy(value) + 0.35 * fs)} anchor="end">{value}</Label>
      </g>)}
      {[0, 1].map(group => Array.from({ length: counts[group] }, (_, index) => {
        const x = x0 + (groupStart[group] + index) * slot + (slot - barW) / 2;
        return <rect key={`${group}-${index}`} x={x} y={sy(means[group])} width={barW} height={Math.max(0, bottom - sy(means[group]))} fill={ink.data} opacity={group === 0 ? 0.85 : 0.55} />;
      }))}
      {lines.map((line, index) => <line key={index} x1={x0} x2={x1} y1={sy(line.value)} y2={sy(line.value)} stroke={line.colour} strokeWidth="2.4" strokeDasharray={line.dash} />)}
      {lines.map((line, index) => <Label key={`l${index}`} x={x1 + 0.4 * fs} y={labelY[index]} fill={line.colour}>{round(line.value, 2)}</Label>)}
      {[0, 1].map(group => {
        const text = `batch ${group === 0 ? 'A' : 'B'}`;
        const half = textWidth(text, fs) / 2;
        return <Label key={`g${group}`} x={Math.max(x0 + half, Math.min(W - half - 1, groupCentre(group)))} y={bottom + 1.4 * fs} anchor="middle" fill={ink.neutral}>{text}</Label>;
      })}
    </>;
  }}</Canvas>;
}

export function TensorFlowMetricLab() {
  const [counts, setCounts] = useState([2, 1]);
  const [means, setMeans] = useState([2, 8]);
  const s = aggregateBatchMeans(counts[0], means[0], counts[1], means[1]);
  const setAt = (setter, list, index) => value => setter(list.map((item, i) => (i === index ? value : item)));
  const reset = () => { setCounts([2, 1]); setMeans([2, 8]); };
  return <Investigation id="tensorflow-metric" kicker="Investigation" title="Give every example the intended weight">
    <Key items={[
      { name: 'one example’s loss', colour: ink.data, mark: 'block' },
      { name: 'mean over examples', colour: ink.focus, mark: 'line' },
      { name: 'mean of batch means', colour: ink.residual, mark: 'line', dash: '7 5' },
    ]} />
    <MetricPlot counts={counts} means={means} s={s} />
    <div className="tf-controls">
      <NumberSlider label="Batch A examples" value={counts[0]} onChange={setAt(setCounts, counts, 0)} min={1} max={maxCount} step={1} decimals={0} />
      <NumberSlider label="Batch A loss" value={means[0]} onChange={setAt(setMeans, means, 0)} min={0} max={lossMax} step={0.5} decimals={1} />
      <NumberSlider label="Batch B examples" value={counts[1]} onChange={setAt(setCounts, counts, 1)} min={1} max={maxCount} step={1} decimals={0} />
      <NumberSlider label="Batch B loss" value={means[1]} onChange={setAt(setMeans, means, 1)} min={0} max={lossMax} step={0.5} decimals={1} />
      <button type="button" className="tf-reset" onClick={reset}>Reset</button>
    </div>
    <p className="tf-readout" aria-live="polite">
      Batch A: {examples(counts[0])} at loss {round(means[0], 2)}, sum {round(counts[0] * means[0], 2)}.
      {' '}Batch B: {examples(counts[1])} at loss {round(means[1], 2)}, sum {round(counts[1] * means[1], 2)}.
      {' '}In the mean over examples every example has weight {round(100 / s.count, 1)}%. In the mean of batch means each batch A example has weight {round(50 / counts[0], 1)}% and each batch B example {round(50 / counts[1], 1)}%.
    </p>
    <Table caption="Two ways to combine the batches" headings={['Question', 'Calculation', 'Result']} rows={[
      ['Mean over examples', `${round(s.total, 2)} / ${s.count}`, round(s.mean, 4)],
      ['Mean of batch means', `(${round(means[0], 2)} + ${round(means[1], 2)}) / 2`, round(s.batchMean, 4)],
    ]} />
  </Investigation>;
}
