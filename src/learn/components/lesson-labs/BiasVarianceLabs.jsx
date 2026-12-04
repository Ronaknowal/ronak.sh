import { useState } from 'react';
import { finiteExperiment, fixtures, limits, predictionSpread } from '../../data/bias-variance-models';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Axes, Canvas, Key, Label, NumberSlider, Table, clampX, ink, niceTicks, points, round, scales, signed,
  termInk, textWidth,
} from './BiasVarianceShared.jsx';
import './bias-variance-labs.css';

/* ============================================================ §1 · prediction ruler */

const dotNames = ['D1', 'D2', 'D3'];
const spreadStart = [8, 10, 12];
const spreadTruth = 10;
const spreadSigma = 1;
const rulerDomain = [0, 20];

/** Stacked decomposition bar with one printed line per term. Returns the
 * height it uses so callers can stack it under a drawing. */
function decompositionRows(fs) { return 0.9 * fs + 6 + 0.85 * fs + 3 * 1.5 * fs + 0.35 * fs + 4; }
function Decomposition({ x0, x1, y, fs, parts, totalName = 'total expected squared error' }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const scale = total > 0 ? (x1 - x0) / total : 0;
  let cursor = x0;
  const barH = 0.9 * fs;
  return <g>
    {parts.map(part => {
      const w = part.value * scale;
      const rect = <rect key={part.name} x={cursor} y={y} width={Math.max(0, w)} height={barH} fill={part.colour} />;
      cursor += w;
      return rect;
    })}
    {parts.map((part, index) => <g key={`k${part.name}`}>
      <rect x={x0} y={y + barH + 6 + 0.85 * fs + index * 1.5 * fs - 0.75 * fs} width={0.8 * fs} height={0.8 * fs} fill={part.colour} />
      <Label x={x0 + 1.2 * fs} y={y + barH + 6 + 0.85 * fs + index * 1.5 * fs}>{part.name} {part.value === 0 ? '0' : round(part.value, 4)}</Label>
    </g>)}
    <Label x={x0 + 1.2 * fs} y={y + barH + 6 + 0.85 * fs + 3 * 1.5 * fs} fill={ink.truth} weight="600">{totalName} {round(total, 4)}</Label>
  </g>;
}

function RulerDrawing({ s }) {
  const describe = `A prediction ruler from 0 to 20. Three fitted predictions from different training samples sit at ${s.predictions.map((value, index) => `${dotNames[index]} ${round(value, 2)}`).join(', ')}. Their average m is ${round(s.averagePrediction, 4)}; the true target mean f is ${spreadTruth}. A separate lane holds the two equally likely fresh outcomes ${s.outcomes.join(' and ')}. The bracket below the axis is m − f = ${signed(s.signedOffset, 4)}. The bar adds squared bias ${round(s.squaredBias, 4)}, prediction variance ${round(s.variance, 4)} and target noise ${round(s.noiseVariance, 4)} to ${round(s.total, 4)}.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => {
    const rowH = 1.7 * fs;
    const yY = fs + 6 + 3.8 * rowH;
    const yA = yY + 0.5 * rowH + fs + 12;
    return yA + 2 * fs + 34 + fs + 18 + decompositionRows(fs) + 4;
  }}>{({ width: W, fs }) => {
    const rowH = 1.7 * fs;
    const left = textWidth('D1 12.25', fs) + 10;
    const right = W - 10;
    const x = value => left + (right - left) * (value - rulerDomain[0]) / (rulerDomain[1] - rulerDomain[0]);
    const top = fs + 6;
    const lane = index => top + 0.5 * rowH + index * rowH;
    const yY = top + 3.8 * rowH;
    const yM = yY + 0.5 * rowH + fs + 6;
    const yA = yM + 6;
    const yTick = yA + 6 + fs;
    const yB = yTick + 16;
    const yBText = yB + fs + 8;
    const yBar = yBText + 18;
    const fx = x(spreadTruth);
    const mx = x(s.averagePrediction);
    const fText = `f = ${spreadTruth}`;
    const mText = `m = ${round(s.averagePrediction, 3)}`;
    const bText = `m − f = ${signed(s.signedOffset, 3)}`;
    return <>
      {/* lane guides stop short of the gutter labels */}
      {[0, 1, 2].map(index => <line key={index} className="bv-guide" x1={left} x2={right} y1={lane(index)} y2={lane(index)} />)}
      <line className="bv-guide" x1={left} x2={right} y1={yY} y2={yY} />
      <line stroke={ink.truth} strokeWidth="2.4" x1={fx} x2={fx} y1={top} y2={yY + 0.5 * rowH} />
      <line stroke={ink.average} strokeWidth="2.4" strokeDasharray="6 4" x1={mx} x2={mx} y1={top + 0.2 * rowH} y2={yM - fs - 2} />
      <Label x={clampX(fx, textWidth(fText, fs), W)} y={fs} anchor="middle" fill={ink.truth}>{fText}</Label>
      <Label x={clampX(mx, textWidth(mText, fs), W)} y={yM} anchor="middle" fill={ink.average}>{mText}</Label>
      {s.predictions.map((value, index) => <g key={index}>
        <Label x={4} y={lane(index) + 0.35 * fs} fill={ink.world}>{dotNames[index]} {round(value, 2)}</Label>
        <circle cx={x(value)} cy={lane(index)} r="6" fill={ink.world} />
      </g>)}
      <Label x={4} y={yY + 0.35 * fs} fill={ink.outcome}>Y</Label>
      {s.outcomes.map(value => <circle key={value} cx={x(value)} cy={yY} r="6" fill={ink.outcome} />)}
      <Axes box={{ left, right, top: yA, bottom: yA }} sx={x} sy={() => yA} xTicks={[0, 5, 10, 15, 20]} yTicks={[]} fs={fs} width={W} />
      {/* the bracket for the signed offset m − f */}
      <line className="bv-bracket" x1={Math.min(fx, mx)} x2={Math.max(fx, mx)} y1={yB} y2={yB} />
      <line className="bv-bracket" x1={fx} x2={fx} y1={yB - 5} y2={yB + 5} />
      <line className="bv-bracket" x1={mx} x2={mx} y1={yB - 5} y2={yB + 5} />
      <Label x={clampX((fx + mx) / 2, textWidth(bText, fs), W)} y={yBText} anchor="middle" fill={ink.average}>{bText}</Label>
      <Decomposition x0={4} x1={W - 4} y={yBar} fs={fs} totalName="expected squared error" parts={[
        { name: 'squared bias (m − f)²', value: s.squaredBias, colour: termInk.bias },
        { name: 'prediction variance', value: s.variance, colour: termInk.variance },
        { name: 'target noise σ²', value: s.noiseVariance, colour: termInk.noise },
      ]} />
    </>;
  }}</Canvas>;
}

export function SpreadLab() {
  const [predictions, setPredictions] = useState(spreadStart);
  const s = predictionSpread(predictions, spreadTruth, spreadSigma);
  const set = (index, value) => setPredictions(current => current.map((old, position) => (position === index ? value : old)));
  return <Investigation id="prediction-ruler" kicker="Investigation" title="Move one prediction; watch which term moves">
    <Key items={[
      { name: 'fitted predictions D1–D3', colour: ink.world, line: false, mark: 'dot' },
      { name: 'average m', colour: ink.average, dash: '6 4' },
      { name: 'true mean f', colour: ink.truth },
      { name: 'fresh outcomes Y', colour: ink.outcome, line: false, mark: 'dot' },
    ]} />
    <RulerDrawing s={s} />
    <div className="bv-controls">
      {predictions.map((value, index) => <NumberSlider key={dotNames[index]} label={`Prediction ${dotNames[index]}`} value={value}
        min={limits.prediction.minimum} max={limits.prediction.maximum} step={0.25} decimals={2}
        onChange={next => set(index, next)} />)}
      <button type="button" className="bv-reset" onClick={() => setPredictions(spreadStart)}>Reset</button>
    </div>
    <p className="bv-readout" aria-live="polite">
      The average prediction is {round(s.averagePrediction, 4)}, so the squared bias is {round(s.squaredBias, 4)}. The three
      dots spread around their own average with variance {round(s.variance, 4)}. The outcomes 9 and 11 add target noise
      {' '}{round(s.noiseVariance, 4)}. Total: {round(s.total, 4)}
      {s.agrees ? `, the same as averaging the squared error over all ${s.pairs.length} prediction–outcome pairs below.` : '.'}
    </p>
    <Table caption={`Every equally likely prediction–outcome pair, each with probability 1/${s.pairs.length}; their average squared error is ${round(s.pairAverage, 4)}`}
      headings={['prediction', 'fresh outcome Y', 'squared error']}
      rows={s.pairs.map(pair => [`${dotNames[pair.predictionIndex]} = ${round(pair.prediction, 2)}`, round(pair.outcome, 2), round(pair.squaredError, 4)])} />
  </Investigation>;
}

/* ============================================================ §3 · every training world */

const degreeNames = ['constant', 'line', 'quadratic'];
const worldsStart = { curvature: 1, sigma: 0.5, probe: 0.5 };

function worldsRange(records) {
  const lowest = Math.min(...records.map(record => record.valueRange[0]));
  const highest = Math.max(...records.map(record => record.valueRange[1]));
  return [lowest, highest, niceTicks(lowest, highest, 4).filter(value => value >= lowest && value <= highest)];
}

/** One degree's eight fitted curves, on the vertical scale shared by all three. */
function WorldsPanel({ record, range, probe }) {
  const [lowest, highest, yTicks] = range;
  const describe = `${degreeNames[record.degree]}, degree ${record.degree}: the ${record.worldCount} least-squares curves fitted to the ${record.worldCount} equally likely training datasets, the true mean curve and the average fitted curve, with the probe at x = ${round(probe, 2)}. Mean prediction ${round(record.meanPrediction, 4)} against truth ${round(record.probeTruth, 4)}; squared bias ${round(record.squaredBias, 4)}, variance ${round(record.variance, 4)}.`;
  const plotHeight = W => Math.max(130, Math.min(230, W * 0.5));
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => 2 * fs + 6 + plotHeight(W) + fs + 22}>{({ width: W, fs }) => {
    const padL = Math.max(...yTicks.map(value => textWidth(round(value, 2), fs))) + 12;
    const box = { left: padL, right: W - 8, top: 2 * fs + 6, bottom: 2 * fs + 6 + plotHeight(W) };
    const { x, y } = scales({ ...box, domain: [-1.5, 1.5], range: [lowest, highest] });
    const curve = values => points(record.grid.map((gx, position) => [gx, values[position]]), x, y);
    return <>
      <Label x={2} y={fs}>{degreeNames[record.degree]}, degree {record.degree}</Label>
      {record.curves.map((values, worldIndex) => <polyline key={worldIndex} fill="none" stroke={ink.worldFaint} strokeWidth="1.2" points={curve(values)} />)}
      <polyline fill="none" stroke={ink.truth} strokeWidth="2.4" points={curve(record.truthCurve)} />
      <polyline fill="none" stroke={ink.average} strokeWidth="2.4" strokeDasharray="7 4" points={curve(record.averageCurve)} />
      <line stroke={ink.focus} strokeWidth="1.6" strokeDasharray="3 3" x1={x(probe)} x2={x(probe)} y1={box.top} y2={box.bottom} />
      {record.probePredictions.map((value, worldIndex) => <circle key={worldIndex} cx={x(probe)} cy={y(value)} r="3.2" fill={ink.world} />)}
      <circle cx={x(probe)} cy={y(record.probeTruth)} r="7" fill="none" stroke={ink.truth} strokeWidth="1.8" />
      <rect x={x(probe) - 4.5} y={y(record.meanPrediction) - 4.5} width="9" height="9" fill={ink.average} />
      <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1]} yTicks={yTicks} fs={fs} width={W} formatX={value => round(value, 2)} />
    </>;
  }}</Canvas>;
}

/** Expected error at the probe for each degree, as bias² + variance + noise. */
function WorldsBars({ records, probe }) {
  const describe = `Expected squared error at x = ${round(probe, 2)}, one bar per degree, each split into squared bias, variance and noise: ${records.map(record => `${degreeNames[record.degree]} ${round(record.squaredBias, 4)} + ${round(record.variance, 4)} + ${round(record.noiseVariance, 4)} = ${round(record.expectedError, 4)}`).join('; ')}.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => 1.2 * fs + 0.6 * fs + 3 * 1.8 * fs + 8}>{({ width: W, fs }) => {
    const barsTop = 1.2 * fs;
    const gutter = textWidth('quadratic', fs) + 10;
    const valueW = Math.max(...records.map(record => textWidth(round(record.expectedError, 4), fs))) + 12;
    const maxTotal = Math.max(...records.map(record => record.expectedError), 1e-12);
    const scale = (W - gutter - valueW - 4) / maxTotal;
    return <>
      <Label x={2} y={barsTop}>expected error at x = {round(probe, 2)}</Label>
      {records.map((record, index) => {
        const yRow = barsTop + 0.6 * fs + index * 1.8 * fs;
        const parts = [[record.squaredBias, termInk.bias], [record.variance, termInk.variance], [record.noiseVariance, termInk.noise]];
        let cursor = gutter;
        return <g key={record.degree}>
          <Label x={2} y={yRow + 0.95 * fs}>{degreeNames[record.degree]}</Label>
          {parts.map(([value, colour], part) => {
            const rect = <rect key={part} x={cursor} y={yRow + 0.2 * fs} width={Math.max(0, value * scale)} height={fs} fill={colour} />;
            cursor += value * scale;
            return rect;
          })}
          <Label x={cursor + 6} y={yRow + 0.95 * fs} fill={ink.truth}>{round(record.expectedError, 4)}</Label>
        </g>;
      })}
    </>;
  }}</Canvas>;
}

/** Enumerate every possible tiny training set. */
export function WorldsLab() {
  const [settings, setSettings] = useState(worldsStart);
  const base = { trainX: fixtures.threeInputs, curvature: settings.curvature, sigma: settings.sigma, probe: settings.probe };
  const records = [0, 1, 2].map(degree => finiteExperiment({ ...base, degree }));
  const range = worldsRange(records);
  const best = records.reduce((winner, record) => (record.expectedError < winner.expectedError - 1e-12 ? record : winner), records[0]);
  const tied = records.filter(record => Math.abs(record.expectedError - best.expectedError) <= 1e-10).map(record => degreeNames[record.degree]);
  const set = patch => setSettings(current => ({ ...current, ...patch }));
  return <Investigation id="finite-worlds" kicker="Investigation" title="Enumerate every possible tiny training set">
    <Key items={[
      { name: 'one fitted curve per training dataset', colour: ink.worldFaint },
      { name: 'average fitted curve', colour: ink.average, dash: '7 4' },
      { name: 'true mean 1 + x + cx²', colour: ink.truth },
      { name: 'probe', colour: ink.focus, dash: '3 3' },
      { name: 'squared bias', colour: termInk.bias, line: false, mark: 'block' },
      { name: 'variance', colour: termInk.variance, line: false, mark: 'block' },
      { name: 'noise', colour: termInk.noise, line: false, mark: 'block' },
    ]} />
    <div className="bv-triple">
      {records.map(record => <WorldsPanel key={record.degree} record={record} range={range} probe={settings.probe} />)}
    </div>
    <div className="bv-controls">
      <NumberSlider label="True curvature c" value={settings.curvature} min={limits.curvature.minimum} max={limits.curvature.maximum}
        step={0.05} onChange={curvature => set({ curvature })} />
      <NumberSlider label="Training noise σ" value={settings.sigma} min={limits.sigma.minimum} max={limits.sigma.maximum}
        step={0.05} onChange={sigma => set({ sigma })} />
      <NumberSlider label="Probe input x" value={settings.probe} min={limits.probe.minimum} max={limits.probe.maximum}
        step={0.05} onChange={probe => set({ probe })} />
      <button type="button" className="bv-reset" onClick={() => setSettings(worldsStart)}>Reset</button>
    </div>
    <WorldsBars records={records} probe={settings.probe} />
    <p className="bv-readout" aria-live="polite">
      At x = {round(settings.probe, 2)} the true mean is {round(records[0].probeTruth, 4)}.{' '}
      {tied.length === 3 ? 'All three fits have the same expected error here' : tied.length === 2 ? `The ${tied.join(' and the ')} tie for the lowest expected error` : `The ${tied[0]} has the lowest expected error`},
      {' '}{round(best.expectedError, 4)}. {records.map(record => `${degreeNames[record.degree]}: squared bias ${round(record.squaredBias, 4)}, variance ${round(record.variance, 4)}`).join('; ')}; noise {round(records[0].noiseVariance, 4)} for every fit.
      {settings.sigma === 0 && ' With σ = 0 every training dataset has the same targets, so each fit has one curve and no prediction variance.'}
    </p>
    <Table caption={`Expected squared error at x = ${round(settings.probe, 2)} over the ${records[0].worldCount} equally likely training datasets`}
      headings={['fit', 'mean prediction', 'squared bias', 'variance', 'noise σ²', 'expected error']}
      rows={records.map(record => [degreeNames[record.degree], round(record.meanPrediction, 4), round(record.squaredBias, 4),
        round(record.variance, 4), round(record.noiseVariance, 4), round(record.expectedError, 4)])} />
    <Table caption={`Each fit predicts at x = ${round(settings.probe, 2)} as a fixed weighted sum of the three training targets; σ² times the sum of squared weights is its variance`}
      headings={['fit', 'weight on y at −1', 'weight on y at 0', 'weight on y at 1', 'sum', 'σ² × Σw²']}
      rows={records.map(record => [degreeNames[record.degree], ...record.weights.map(value => round(value, 4)),
        round(record.weightSum, 6), round(record.varianceFromWeights, 4)])} />
    <Table caption={`All ${records[0].worldCount} training datasets and each fit's prediction at x = ${round(settings.probe, 2)}`}
      headings={['dataset', 'noise signs', 'targets at −1, 0, 1', 'constant', 'line', 'quadratic']}
      rows={records[0].worlds.map((world, index) => [String(index + 1), world.signs.map(value => (value > 0 ? '+' : '−')).join(' '),
        world.targets.map(value => round(value, 3)).join(', '),
        ...records.map(record => round(record.worlds[index].probePrediction, 4))])} />
  </Investigation>;
}
