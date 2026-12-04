import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Arrow, Canvas, Key, Label, Slider, clampX, ink, round, textWidth } from './SemiSupervisedShared.jsx';
import './semi-supervised.css';

/* ============================================================ §3 · degree-normalized agreement */

const degrees = [1, 2, 1];
const agreementCases = [
  { name: 'Equal raw scores', scores: [1, 1, 1] },
  { name: 'Equal normalized scores', scores: [1, Math.SQRT2, 1] },
];

function AgreementPanel({ scores, name }) {
  const normalized = scores.map((value, i) => value / Math.sqrt(degrees[i]));
  const energy = (normalized[0] - normalized[1]) ** 2 + (normalized[1] - normalized[2]) ** 2;
  return <div>
    <p className="ssl-panel-name">{name}</p>
    <Canvas label={`${name}: raw scores ${scores.map(v => round(v, 3)).join(', ')}; normalized scores ${normalized.map(v => round(v, 3)).join(', ')}; normalized disagreement ${round(energy, 6)}.`} maxWidth={420}
      height={(W, fs) => 6 * fs + 1.6 * fs}>{({ width: W, fs }) => {
        const base = 6 * fs;
        const unit = (base - 0.4 * fs) / 1.5;
        const slot = (W - 8) / 3;
        const bar = Math.min(2.2 * fs, slot * 0.34);
        return <>
          {[0, 1, 2].map(i => {
            const cx = 4 + slot * (i + 0.5);
            return <g key={i}>
              <rect x={cx - bar - 2} y={base - unit * scores[i]} width={bar} height={unit * scores[i]} fill={ink.light} />
              <rect x={cx + 2} y={base - unit * normalized[i]} width={bar} height={unit * normalized[i]} fill={ink.cyan} />
              <Label x={cx} y={base + 1.25 * fs} anchor="middle" fill={ink.light}>{'ABC'[i]}</Label>
            </g>;
          })}
          <line x1="2" x2={W - 2} y1={base} y2={base} stroke={ink.axis} strokeWidth="1.2" />
        </>;
      }}</Canvas>
    <p>Raw f: {scores.map(v => round(v, 3)).join(', ')}<br />Normalized f / √d: {normalized.map(v => round(v, 3)).join(', ')}<br />Normalized disagreement: <strong>{round(energy, 6)}</strong></p>
  </div>;
}

export function DegreeNormalizedAgreementFigure() {
  return <figure className="ssl-figure">
    <Key items={[{ name: 'raw score f', mark: 'block', colour: ink.light }, { name: 'normalized f / √d', mark: 'block', colour: ink.cyan }]} />
    <div className="ssl-panels">{agreementCases.map(item => <AgreementPanel key={item.name} {...item} />)}</div>
    <figcaption>Both panels share one bar-height scale. The normalized term compares the cyan bars across each edge, so only the second column of scores has zero disagreement. Zero disagreement alone does not make these the fitted scores: label fidelity is the other half of the objective.</figcaption>
  </figure>;
}

/* ============================================================ §8 · which branch supplies the target */

function ProbabilityBar({ x0, x1, y, h, p, fs, threshold }) {
  const split = x0 + (x1 - x0) * (1 - p);
  return <g>
    <rect x={x0} y={y} width={split - x0} height={h} fill={ink.class0} />
    <rect x={split} y={y} width={x1 - split} height={h} fill={ink.class1} />
    {threshold !== undefined && <g>
      <line x1={x1 - (x1 - x0) * threshold} x2={x1 - (x1 - x0) * threshold} y1={y - 0.35 * fs} y2={y + h + 0.35 * fs} stroke={ink.focus} strokeWidth="2.4" />
    </g>}
  </g>;
}

export function ConsistencyTargetLab() {
  const [weak, setWeak] = useState(0.98);
  const [strong, setStrong] = useState(0.4);
  const [threshold, setThreshold] = useState(0.95);
  const accepted = weak >= threshold;
  const loss = accepted ? -Math.log(strong) : 0;
  const derivative = accepted ? strong - 1 : 0;
  const label = `Weak view class-1 probability ${weak.toFixed(2)} against threshold ${threshold.toFixed(2)}: ${accepted ? 'accepted, so the target is class 1' : 'below the threshold, so the example is masked'}. Strong view class-1 probability ${strong.toFixed(2)}. Loss ${round(loss, 4)}, derivative with respect to the class-1 logit ${round(derivative, 4)}.`;
  return <Investigation id="ssl-consistency" kicker="Investigation" title="Which branch supplies the target and which receives the gradient">
    <Key items={[{ name: 'class 0 share', mark: 'block', colour: ink.class0 }, { name: 'class 1 share', mark: 'block', colour: ink.class1 }, { name: 'threshold τ', mark: 'line', colour: ink.focus }]} />
    <Canvas label={label} maxWidth={560} height={(W, fs) => 11.8 * fs}>{({ width: W, fs }) => {
      const x0 = 2;
      const x1 = W - 2;
      const h = 1.1 * fs;
      const tauX = x1 - (x1 - x0) * threshold;
      const tauText = `τ ${threshold.toFixed(2)}`;
      const arrowX = 1.2 * fs;
      return <>
        <Label x={x0} y={fs} fill={ink.light}>weak view: p(class 1) = {weak.toFixed(2)}</Label>
        <ProbabilityBar x0={x0} x1={x1} y={1.6 * fs} h={h} p={weak} fs={fs} threshold={threshold} />
        <Label x={clampX(tauX, textWidth(tauText, fs), W)} y={4.0 * fs} anchor="middle" fill={ink.focus}>{tauText}</Label>
        <Arrow x1={arrowX} y1={4.5 * fs} x2={arrowX} y2={6.7 * fs} colour={accepted ? ink.light : ink.axis} dash={accepted ? undefined : '4 4'} />
        <Label x={arrowX + 0.9 * fs} y={5.95 * fs} fill={accepted ? ink.light : ink.neutral}>{accepted ? 'target fixed at class 1' : 'below τ: masked, no target'}</Label>
        <Label x={x0} y={7.7 * fs} fill={ink.light}>strong view: p(class 1) = {strong.toFixed(2)}</Label>
        <ProbabilityBar x0={x0} x1={x1} y={8.2 * fs} h={h} p={strong} fs={fs} />
        <Label x={x0} y={11.0 * fs} fill={accepted ? ink.focus : ink.neutral}>{accepted ? `loss −log ${strong.toFixed(2)} = ${loss.toFixed(4)}` : 'loss 0 · gradient 0'}</Label>
      </>;
    }}</Canvas>
    <div className="ssl-controls">
      <Slider label="Weak-view class-1 probability" value={weak} min={0.51} max={0.99} step={0.01} format={v => v.toFixed(2)} onChange={setWeak} />
      <Slider label="Threshold τ" value={threshold} min={0.5} max={0.99} step={0.01} format={v => v.toFixed(2)} onChange={setThreshold} />
      <Slider label="Strong-view class-1 probability" value={strong} min={0.01} max={0.99} step={0.01} format={v => v.toFixed(2)} onChange={setStrong} />
      <button type="button" onClick={() => { setWeak(0.98); setStrong(0.4); setThreshold(0.95); }}>Reset</button>
    </div>
    <p className="ssl-readout" aria-live="polite">
      {accepted
        ? `The weak view passes τ, so class 1 becomes a fixed target. The strong view's loss is ${loss.toFixed(4)} and its derivative with respect to the class-1 logit is ${round(derivative, 4)}; gradient descent raises that logit.`
        : 'The weak view is below τ, so this unlabelled example contributes nothing. It is not relabelled as class 0, and the supervised loss still trains the model.'}
    </p>
  </Investigation>;
}
