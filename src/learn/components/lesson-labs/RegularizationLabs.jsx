import { useState } from 'react';
import { coordinateFit, dropoutEnumeration, modelPrediction, scalarObjective, scalarSolution, termsTouchedBy } from '../../data/regularization-models';
import { featureNames, inferenceFixture, ridgeModel } from '../../data/regularization-data';
import { Choice, Lab, Plot, Slider, Table, coefficientText, curve, fixed, round, signed } from './RegularizationShared.jsx';
import './regularization-labs.css';

const familyRatio = { ridge: 0, 'elastic net, ρ = 0.5': 0.5, lasso: 1 };
const subscript = ['₁', '₂'];

/* ====================================================== §2 · threshold */

/** Where does a coefficient disappear? Drawing, then three sliders, then the readout. */
export function ThresholdLab() {
  const [z, setZ] = useState(0.4);
  const [strength, setStrength] = useState(1);
  const [ratio, setRatio] = useState(1);
  const solution = scalarSolution(z, strength, ratio);
  const span = [-4.5, 4.5];
  const parts = w => scalarObjective(w, z, strength, ratio);
  const best = parts(solution.coefficient);
  const zSpan = [-4, 4];
  const mapped = value => scalarSolution(value, strength, ratio).coefficient;
  const families = Object.entries(familyRatio).map(([name, value]) => ({ name, value, solution: scalarSolution(z, strength, value) }));
  const smoothAtZero = -z;
  return <Lab title="Where does a coefficient become exactly zero?">
    <p className="rg-key" aria-hidden="true">
      <span><i style={{ borderColor: 'var(--rg-amber)' }} />total objective</span>
      <span><i className="is-dashed" style={{ borderColor: 'var(--rg-blue)' }} />data cost ½(w − z)²</span>
      <span><i className="is-dotted" style={{ borderColor: 'var(--rg-rose)' }} />penalty</span>
    </p>
    <Plot width={300} height={206} domain={span} range={[0, 8]} ticks={[-4, -2, 0, 2, 4]} valueTicks={[0, 4, 8]} xLabel="w" yLabel="cost"
      padding={{ left: 40, right: 14, top: 26, bottom: 44 }}
      describe={`The objective along the coefficient w for z = ${round(z, 2)}, λ = ${round(strength, 2)}, ρ = ${round(ratio, 2)}: the data cost, the penalty and their sum. The sum is smallest at w = ${round(solution.coefficient, 6)}, where it equals ${round(best.total, 6)}.`}>
      {(scaleX, scaleY) => <>
        <polyline className="rg-curve is-data" points={curve(scaleX, scaleY, span, w => parts(w).data)} />
        <polyline className="rg-curve is-penalty" points={curve(scaleX, scaleY, span, w => parts(w).penalty)} />
        <polyline className="rg-curve is-total" points={curve(scaleX, scaleY, span, w => parts(w).total)} />
        <circle className="rg-mark" cx={scaleX(solution.coefficient)} cy={scaleY(best.total)} r="5" />
      </>}
    </Plot>
    <p className="rg-caption">The dot is the smallest total, at w* = {coefficientText(solution.coefficient, 4)}. Below, the same rule applied to every data preference z from −4 to 4; the dot is the current z.</p>
    <Plot width={300} height={216} domain={zSpan} range={[-4, 4]} ticks={[-4, -2, 0, 2, 4]} valueTicks={[-4, 0, 4]} xLabel="z" yLabel="w*"
      padding={{ left: 40, right: 14, top: 30, bottom: 44 }}
      describe={`The fitted coefficient against the data preference z. Between −${round(solution.threshold, 4)} and ${round(solution.threshold, 4)} the fitted coefficient is exactly zero. The current z is ${round(z, 2)}, giving ${round(solution.coefficient, 6)}.`}
      overlay={scaleX => solution.threshold > 0 && <text x={scaleX(0)} y={14} textAnchor="middle" className="is-small">zero band ±{round(solution.threshold, 2)}</text>}>
      {(scaleX, scaleY) => <>
        {solution.threshold > 0 && <rect className="rg-band" x={scaleX(-solution.threshold)} y={scaleY(4)} width={Math.max(0, scaleX(solution.threshold) - scaleX(-solution.threshold))} height={scaleY(-4) - scaleY(4)} />}
        <line className="rg-axis" x1={scaleX(-4)} x2={scaleX(4)} y1={scaleY(0)} y2={scaleY(0)} />
        <polyline className="rg-curve is-total" points={curve(scaleX, scaleY, zSpan, mapped, 401)} />
        <circle className="rg-mark" cx={scaleX(z)} cy={scaleY(solution.coefficient)} r="5" />
      </>}
    </Plot>
    <div className="rg-controls">
      <Slider label="Data preference z" value={z} min={-4} max={4} step={0.1} onChange={setZ} format={v => round(v, 2)} />
      <Slider label="Strength λ" value={strength} min={0} max={3} step={0.1} onChange={setStrength} format={v => round(v, 2)} />
      <Slider label="Mixing fraction ρ" value={ratio} min={0} max={1} step={0.1} onChange={setRatio} format={v => round(v, 2)} />
    </div>
    <p className="rg-readout" aria-live="polite">
      Threshold λρ = {round(solution.threshold, 4)}; denominator 1 + λ(1 − ρ) = {round(solution.denominator, 4)}.
      {' '}S({round(z, 2)}, {round(solution.threshold, 4)}) = {round(solution.thresholded, 6)}, so w* = {coefficientText(solution.coefficient, 6)}.
      {solution.coefficient === 0
        ? ` At w = 0 the data cost slopes by ${round(smoothAtZero, 4)}, which lies inside [−${round(solution.threshold, 4)}, ${round(solution.threshold, 4)}]: the corner of the penalty absorbs it, so zero is the minimum.`
        : ` |z| exceeds the threshold, so the coefficient survives, shrunk toward zero.`}
      {strength === 0 && ' With λ = 0 there is no penalty and w* = z for every ρ.'}
    </p>
    <Table caption="The same z and λ under the three families: minima of three different objectives" headings={['family', 'ρ', 'threshold λρ', 'denominator', 'w*']}
      rows={families.map(entry => [entry.name, entry.value, round(entry.solution.threshold, 4), round(entry.solution.denominator, 4), coefficientText(entry.solution.coefficient, 6)])} />
  </Lab>;
}

/* ====================================================== §3 · coordinate descent */

export const coordinateRowSets = {
  orthogonal: {
    label: 'orthogonal rows',
    X: [[1, 1], [1, -1], [-1, 1], [-1, -1]], y: [3.4, 2.6, -2.6, -3.4],
  },
  correlated: {
    label: 'correlated rows',
    X: [[3, 2], [3, 1], [1, 1], [1, 0]], y: [13.4, 11, 9, 6.6],
  },
};

/** Cells and the coefficient readout use a short fixed format: three decimals,
 * so round-off left after convergence (below 0.0005) prints as 0 and every
 * value fits its cell. */
const short = (value, digits) => {
  const text = (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return (text === '-0' ? '0' : text).replace('-', '−');
};
const cellText = value => short(value, 3);

const final0 = fit => fit.weights;

function CoordinateDrawing({ fit, Z, target, visit, path }) {
  const step = visit.step;
  const column = step.column;
  const before = visit.residualBefore;
  const cols = [
    { head: 'Z₁', values: Z.map(row => row[0]), selected: column === 0 },
    { head: 'Z₂', values: Z.map(row => row[1]), selected: column === 1 },
    { head: 'r', values: before },
    { head: `r${subscript[column]}`, values: step.partial, changed: true },
    { head: 'r′', values: step.residual, changed: true },
  ];
  const left = 30;
  const width = 56;
  const gap = 5;
  const cx = index => left + index * (width + gap);
  const top = 64;
  const rowHeight = 26;
  // The plane is scaled to the range this fit visits (equal aspect, origin
  // included), and stays fixed while the visits are stepped.
  const plane = { x: 40, y: 206, size: 160 };
  const xs = [0, final0(fit)[0], ...path.map(point => point[0])];
  const ys = [0, final0(fit)[1], ...path.map(point => point[1])];
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1) * 1.25;
  const lowX = (Math.max(...xs) + Math.min(...xs)) / 2 - span / 2;
  const lowY = (Math.max(...ys) + Math.min(...ys)) / 2 - span / 2;
  const px = value => plane.x + plane.size * (value - lowX) / span;
  const py = value => plane.y + plane.size - plane.size * (value - lowY) / span;
  const tickStep = span > 2.6 ? 1 : 0.5;
  const ticksFrom = low => Array.from({ length: 12 }, (_, index) => Math.ceil((low + 0.04 * span) / tickStep) * tickStep + index * tickStep)
    .filter(value => value <= low + 0.96 * span);
  const shown = path.slice(0, visit.index + 2);
  const final = fit.weights;
  const current = shown.at(-1);
  return <svg className="rg-svg is-wide" viewBox="0 0 340 402" role="img"
    aria-label={`Visit ${visit.index + 1}, sweep ${visit.sweep}, feature ${column + 1}. Centred columns Z₁ and Z₂, the residual r before the visit, the partial residual r${subscript[column]} that adds feature ${column + 1}'s old contribution back, and the residual r′ after the update. Below, the coefficient plane: the path of (w₁, w₂) one axis-parallel move per visit, now at (${round(current[0], 4)}, ${round(current[1], 4)}); the converged fit is (${round(final[0], 4)}, ${round(final[1], 4)}).`}>
    <text x={cx(2) + width + gap / 2} y={16} textAnchor="middle" className="is-small">r{subscript[column]} = r + Z{subscript[column]}·w{subscript[column]} (before)</text>
    <text x={246} y={34} textAnchor="middle" className="is-small">r′ = r{subscript[column]} − Z{subscript[column]}·w{subscript[column]} (after)</text>
    {cols.map((col, index) => <text key={col.head} x={cx(index) + width / 2} y={56} textAnchor="middle" className={col.selected || col.changed ? 'is-strong' : undefined}>{col.head}</text>)}
    {[0, 1, 2, 3].map(row => <text key={row} x={4} y={top + row * rowHeight + 17} className="is-muted">{row}</text>)}
    {cols.map((col, index) => col.values.map((value, row) => <g key={`${index}-${row}`}>
      <rect className={`rg-cell${col.selected ? ' is-selected' : ''}${col.changed ? ' is-changed' : ''}`} x={cx(index)} y={top + row * rowHeight} width={width} height={rowHeight - 3} />
      <text x={cx(index) + width - 5} y={top + row * rowHeight + 17} textAnchor="end">{cellText(value)}</text>
    </g>))}
    <text x={4} y={top + 4 * rowHeight + 18} className="is-muted">t = ({target.map(cellText).join(', ')})</text>
    {/* coefficient plane */}
    <line className="rg-axis" x1={plane.x} x2={plane.x + plane.size} y1={py(0)} y2={py(0)} />
    <line className="rg-axis" x1={px(0)} x2={px(0)} y1={plane.y} y2={plane.y + plane.size} />
    <rect x={plane.x} y={plane.y} width={plane.size} height={plane.size} fill="none" stroke="var(--rg-grid)" />
    {ticksFrom(lowX).map(value => <text key={`x${value}`} x={px(value)} y={plane.y + plane.size + 15} textAnchor="middle" className="is-small">{round(value, 1)}</text>)}
    {ticksFrom(lowY).map(value => <text key={`y${value}`} x={plane.x - 6} y={py(value) + 4} textAnchor="end" className="is-small">{round(value, 1)}</text>)}
    <text x={plane.x + plane.size} y={plane.y + plane.size + 31} textAnchor="end" className="is-small">w₁</text>
    <text x={plane.x - 6} y={plane.y - 4} textAnchor="end" className="is-small">w₂</text>
    <polyline className="rg-curve is-faint" points={path.map(point => `${px(point[0]).toFixed(2)},${py(point[1]).toFixed(2)}`).join(' ')} />
    <polyline className="rg-curve is-total" points={shown.map(point => `${px(point[0]).toFixed(2)},${py(point[1]).toFixed(2)}`).join(' ')} />
    <circle className="rg-mark is-hollow" cx={px(final[0])} cy={py(final[1])} r="7" />
    <circle className="rg-mark" cx={px(current[0])} cy={py(current[1])} r="4.5" />
    <text x={214} y={plane.y + 14}>now</text>
    <text x={214} y={plane.y + 32}>w₁ = {cellText(current[0])}</text>
    <text x={214} y={plane.y + 50}>w₂ = {cellText(current[1])}</text>
    <text x={214} y={plane.y + 80} className="is-muted">ring:</text>
    <text x={214} y={plane.y + 98} className="is-muted">converged</text>
    <text x={214} y={plane.y + 116} className="is-muted">({cellText(final[0])}, {cellText(final[1])})</text>
    <text x={214} y={plane.y + 146} className="is-muted">sweep {visit.sweep}</text>
  </svg>;
}

export function CoordinateLab() {
  const [set, setSet] = useState('orthogonal');
  const [strength, setStrength] = useState(1);
  const [position, setPosition] = useState(1);
  const rows = coordinateRowSets[set];
  const fit = coordinateFit(rows.X, rows.y, strength, 1, { order: [0, 1] });
  const Z = rows.X.map(row => row.map((value, index) => value - fit.featureMeans[index]));
  const target = rows.y.map(value => value - fit.targetMean);
  const visits = [];
  const path = [[0, 0]];
  let residual = target.slice();
  fit.history.forEach(entry => entry.steps.forEach(step => {
    const previous = path.at(-1).slice();
    previous[step.column] = step.weight;
    path.push(previous);
    visits.push({ index: visits.length, sweep: entry.sweep, step, residualBefore: residual, kkt: entry.kktResidual, last: false });
    residual = step.residual;
  }));
  visits.at(-1).last = true;
  const count = visits.length;
  const shownPosition = Math.min(position, count);
  const visit = visits[shownPosition - 1];
  const { step } = visit;
  const j = subscript[step.column];
  const weights = path[shownPosition];
  const intercept = fit.targetMean - fit.featureMeans[0] * weights[0] - fit.featureMeans[1] * weights[1];
  const sweepEnd = (shownPosition % 2 === 0) || visit.last;
  return <Lab title="One coordinate update, visit by visit">
    <CoordinateDrawing fit={fit} Z={Z} target={target} visit={visit} path={path} />
    <div className="rg-controls">
      <Choice label="Rows" value={set} options={Object.entries(coordinateRowSets).map(([key, entry]) => [key, entry.label])}
        onChange={value => { setSet(value); setPosition(1); }} />
      <Slider label="Lasso strength λ" value={strength} min={0} max={3} step={0.1} format={v => round(v, 2)}
        onChange={value => { setStrength(value); }} />
      <Slider label="Coordinate visit" value={shownPosition} min={1} max={count} step={1} format={v => `${v} of ${count}`}
        onChange={setPosition} />
    </div>
    <p className="rg-readout" aria-live="polite">
      Visit {shownPosition} is sweep {visit.sweep}, feature {step.column + 1}. Adding back its old contribution gives
      r{j} = ({step.partial.map(cellText).join(', ')}). Then a{j} = {short(step.curvature, 4)}, c{j} = Z{j}·r{j}/4 = {short(step.association, 4)},
      and w{j} = S({short(step.association, 4)}, {round(step.threshold, 2)})/{short(step.denominator, 4)} = {step.weight === 0 ? 'exactly 0' : short(step.weight, 4)}.
      {' '}The residual becomes ({step.residual.map(cellText).join(', ')}); the intercept ȳ − x̄ᵀw is now {short(intercept, 4)}.
      {sweepEnd && (visit.last
        ? ` This completes sweep ${visit.sweep}: every optimality condition now holds to within ${round(fit.tolerance, 12)}, so the fit has converged after ${fit.sweeps} sweep${fit.sweeps === 1 ? '' : 's'}.`
        : ` After sweep ${visit.sweep} the largest optimality violation is ${round(visit.kkt, 4)}, so another sweep follows.`)}
    </p>
  </Lab>;
}

/* ====================================================== §5 · one airfoil prediction */

const symbols = ['f', 'α', 'c', 'U', 'δ'];
const termSymbols = (() => {
  const names = [...symbols];
  for (let i = 0; i < 5; i += 1) for (let k = i; k < 5; k += 1) names.push(i === k ? `${symbols[i]}²` : `${symbols[i]}·${symbols[k]}`);
  return names;
})();
const frequencyRange = [200, 4000];
const withFrequency = frequency => [frequency, ...inferenceFixture.rawFeatures.slice(1)];
const chain = trace => {
  let level = trace.intercept;
  return trace.contributions.map(value => { const start = level; level += value; return [start, level]; });
};
const ruler = (() => {
  let low = Infinity;
  let high = -Infinity;
  for (let frequency = frequencyRange[0]; frequency <= frequencyRange[1]; frequency += 50) {
    const trace = modelPrediction(ridgeModel, withFrequency(frequency));
    chain(trace).flat().concat(trace.intercept).forEach(value => { low = Math.min(low, value); high = Math.max(high, value); });
  }
  return [Math.floor(low / 5) * 5, Math.ceil(high / 5) * 5];
})();
const touchedByFrequency = new Set(termsTouchedBy(0));

function AirfoilDrawing({ trace, base, frequency }) {
  const rowHeight = 15;
  const top = 92;
  const left = 50;
  const right = 330;
  const x = value => left + (right - left) * (value - ruler[0]) / (ruler[1] - ruler[0]);
  const steps = chain(trace);
  const baseSteps = chain(base);
  const ticks = [];
  for (let value = ruler[0]; value <= ruler[1]; value += 10) ticks.push(value);
  const height = top + (steps.length + 2) * rowHeight + 10;
  const changed = frequency !== inferenceFixture.rawFeatures[0];
  const raw = withFrequency(frequency);
  const rawText = [String(frequency), '17.4', '0.0254', '31.7', '0.01766'];
  return <svg className="rg-svg is-wide" viewBox={`0 0 340 ${height}`} role="img"
    aria-label={`Five measurements, frequency ${frequency} hertz and the other four fixed, feed twenty terms. Each term's contribution in decibels is drawn as a step on one decibel ruler, starting at the intercept ${round(trace.intercept, 3)} and ending at the prediction ${round(trace.prediction, 3)}. The six terms that contain frequency are outlined.${changed ? ` Thin grey outlines show the same steps at 1,250 hertz, which end at ${round(base.prediction, 3)}.` : ''}`}>
    {symbols.map((symbol, index) => <g key={symbol}>
      <rect className={`rg-cell${index === 0 ? ' is-selected' : ''}`} x={4 + index * 67} y={4} width={62} height={40} />
      <text x={35 + index * 67} y={20} textAnchor="middle" className={index === 0 ? 'is-strong' : 'is-muted'}>{symbol}</text>
      <text x={35 + index * 67} y={37} textAnchor="middle" className="is-small">{rawText[index]}</text>
    </g>)}
    <text x={4} y={62} className="is-small is-muted">twenty terms, standardized, × coefficient (dB)</text>
    {ticks.map(value => <g key={value}>
      <line className="rg-grid" x1={x(value)} x2={x(value)} y1={top - 6} y2={height - 8} />
      <text x={x(value)} y={top - 10} textAnchor="middle" className="is-small">{value}</text>
    </g>)}
    <text x={4} y={top + 11} className="is-muted">b</text>
    <line className="rg-mark" stroke="var(--rg-amber)" strokeWidth="3" x1={x(trace.intercept)} x2={x(trace.intercept)} y1={top} y2={top + rowHeight - 3} />
    {steps.map(([start, end], index) => {
      const y = top + (index + 1) * rowHeight;
      const touched = touchedByFrequency.has(index);
      const [baseStart, baseEnd] = baseSteps[index];
      return <g key={index}>
        <text x={4} y={y + 11} className={touched ? 'is-strong is-small' : 'is-muted is-small'}>{termSymbols[index]}</text>
        {changed && touched && <rect x={Math.min(x(baseStart), x(baseEnd))} y={y + 1} width={Math.max(1, Math.abs(x(baseEnd) - x(baseStart)))} height={rowHeight - 5} fill="none" stroke="#9aa0a6" strokeDasharray="2 2" />}
        <rect x={Math.min(x(start), x(end))} y={y + 2} width={Math.max(1.2, Math.abs(x(end) - x(start)))} height={rowHeight - 7}
          fill={end >= start ? 'var(--rg-blue)' : 'var(--rg-rose)'} stroke={touched ? 'var(--rg-amber)' : 'none'} strokeWidth="1.4" />
        <line style={{ stroke: '#5b6168' }} x1={x(end)} x2={x(end)} y1={y + rowHeight - 4} y2={y + rowHeight + 2} />
      </g>;
    })}
    <text x={4} y={top + (steps.length + 1) * rowHeight + 11} className="is-strong">ŷ</text>
    <circle className="rg-mark" cx={x(trace.prediction)} cy={top + (steps.length + 1) * rowHeight + 6} r="5" />
    {changed && <circle fill="none" style={{ stroke: '#9aa0a6', strokeWidth: 1.8 }} cx={x(base.prediction)} cy={top + (steps.length + 1) * rowHeight + 6} r="5" />}
  </svg>;
}

export function AirfoilTraceLab() {
  const [frequency, setFrequency] = useState(inferenceFixture.rawFeatures[0]);
  const trace = modelPrediction(ridgeModel, withFrequency(frequency));
  const base = modelPrediction(ridgeModel, inferenceFixture.rawFeatures);
  const change = trace.prediction - base.prediction;
  return <Lab title="Follow one airfoil prediction through its twenty terms">
    <p className="rg-key" aria-hidden="true">
      <span><i style={{ borderColor: 'var(--rg-blue)' }} />raises the prediction</span>
      <span><i style={{ borderColor: 'var(--rg-rose)' }} />lowers it</span>
      <span><i style={{ borderColor: 'var(--rg-amber)' }} />term contains f</span>
    </p>
    <AirfoilDrawing trace={trace} base={base} frequency={frequency} />
    <div className="rg-controls">
      <Slider label="Frequency f (Hz)" value={frequency} min={frequencyRange[0]} max={frequencyRange[1]} step={50}
        format={v => v.toLocaleString('en-US')} onChange={setFrequency} />
      <button type="button" onClick={() => setFrequency(inferenceFixture.rawFeatures[0])}>Back to 1,250 Hz</button>
    </div>
    <p className="rg-readout" aria-live="polite">
      At f = {frequency.toLocaleString('en-US')} Hz the intercept {fixed(trace.intercept, 3)} dB plus the twenty contributions
      ({signed(trace.total, 3)} dB) gives a prediction of <strong>{fixed(trace.prediction, 6)} dB</strong>.
      {Math.abs(change) < 1e-9
        ? ' This is the measured row itself; its observed level is 128.306 dB.'
        : ` That is ${signed(change, 6)} dB from the 1,250 Hz prediction, and all of the change comes from the six terms that contain f; the other fourteen steps keep their length.`}
    </p>
    <Table caption={`The twenty-term trace at ${frequency.toLocaleString('en-US')} Hz`}
      headings={['term', 'raw value', 'training mean', 'training scale', 'standardized', 'coefficient', 'contribution (dB)']}
      rows={featureNames.map((name, index) => [termSymbols[index], round(trace.terms[index], 6), round(ridgeModel.scaleMean[index], 6), round(ridgeModel.scaleScale[index], 6), round(trace.standardized[index], 6), round(ridgeModel.coefficients[index], 6), round(trace.contributions[index], 6)])}
      rowClass={index => (touchedByFrequency.has(index) ? 'is-selected' : undefined)} />
  </Lab>;
}

/* ====================================================== §6 · dropout masks */

const dropoutSetup = { inputs: [2, 1], weights: [1, -1], target: 1 };
const inputColour = ['var(--rg-blue)', 'var(--rg-rose)'];

function MiniUnit({ branch, x, y }) {
  const nodes = [[x + 26, y + 34], [x + 26, y + 70]];
  const sum = [x + 112, y + 52];
  return <g>
    <text x={x + 4} y={y + 15} className="is-small">mask ({branch.mask.join(', ')})</text>
    {nodes.map(([nx, ny], index) => <g key={index}>
      <line className={`rg-edge${branch.mask[index] ? '' : ' is-dropped'}`} stroke={inputColour[index]} x1={nx} y1={ny} x2={sum[0]} y2={sum[1]} />
      <circle cx={nx} cy={ny} r="5" fill={inputColour[index]} />
      <text x={x + 4} y={ny + 4} className="is-small is-muted">x{subscript[index]}</text>
    </g>)}
    <circle cx={sum[0]} cy={sum[1]} r="6" fill="#e9ecef" />
    <text x={x + 4} y={y + 98} className="is-small">ŷ = {round(branch.prediction, 3)}, loss {round(branch.halfSquaredLoss, 3)}</text>
    <text x={x + 4} y={y + 116} className="is-small">p = {round(branch.probability, 4)}</text>
    <rect x={x + 82} y={y + 107} width={(76 * branch.probability).toFixed(1)} height="9" fill="#c9ccd0" />
    <rect x={x + 82} y={y + 107} width="76" height="9" fill="none" stroke="var(--rg-line)" />
  </g>;
}

function DropoutDrawing({ enumeration, keep, training }) {
  const gateText = index => (training ? `m${subscript[index]}/q` : '× 1');
  const rowsY = [34, 98];
  const height = training ? 156 + 2 * 126 + 8 : 150;
  return <svg className="rg-svg is-wide" viewBox={`0 0 340 ${height}`} role="img"
    aria-label={training
      ? `A linear unit with inputs x₁ = 2 and x₂ = 1, each passed through a mask gate m divided by q = ${round(keep, 2)}, then weighted by w₁ = 1 and w₂ = −1 and summed. Below, the four masks as four copies of the unit with dropped edges dashed: ${enumeration.branches.map(branch => `mask ${branch.mask.join(' and ')} gives ${round(branch.prediction, 4)}, half-loss ${round(branch.halfSquaredLoss, 4)}, probability ${round(branch.probability, 4)}`).join('; ')}.`
      : 'The same unit in evaluation: each gate passes its input unchanged, so the output is the clean prediction 1 with half-loss 0.'}>
    {[0, 1].map(index => <g key={index}>
      <text x={4} y={rowsY[index] + 5}>x{subscript[index]} = {dropoutSetup.inputs[index]}</text>
      <circle cx={70} cy={rowsY[index]} r="6" fill={inputColour[index]} />
      <line className="rg-edge" stroke={inputColour[index]} x1={76} y1={rowsY[index]} x2={104} y2={rowsY[index]} />
      <rect className="rg-cell is-selected" x={104} y={rowsY[index] - 13} width={58} height={26} />
      <text x={133} y={rowsY[index] + 5} textAnchor="middle" className="is-small">{gateText(index)}</text>
      <line className="rg-edge" stroke={inputColour[index]} x1={162} y1={rowsY[index]} x2={248} y2={66} />
    </g>)}
    <text x={196} y={22} textAnchor="middle" className="is-small">w₁ = 1</text>
    <text x={196} y={124} textAnchor="middle" className="is-small">w₂ = −1</text>
    <circle cx={258} cy={66} r="11" fill="none" stroke="#e9ecef" strokeWidth="1.6" />
    <text x={258} y={71} textAnchor="middle">Σ</text>
    <line className="rg-arrow" x1={270} y1={66} x2={296} y2={66} />
    <polygon className="rg-arrow-head" points="296,61 304,66 296,71" />
    <text x={308} y={71}>ŷ</text>
    {training && <>
      <text x={4} y={150} className="is-muted is-small">training: four possible masks</text>
      {enumeration.branches.map((branch, index) => <MiniUnit key={branch.mask.join('')} branch={branch} x={(index % 2) * 172} y={156 + Math.floor(index / 2) * 126} />)}
    </>}
  </svg>;
}

export function DropoutLab() {
  const [keep, setKeep] = useState(0.5);
  const [training, setTraining] = useState(true);
  const enumeration = dropoutEnumeration(dropoutSetup.inputs, dropoutSetup.weights, dropoutSetup.target, keep);
  return <Lab title="Every mask, with its probability">
    <DropoutDrawing enumeration={enumeration} keep={keep} training={training} />
    <div className="rg-controls">
      <Slider label="Keep probability q" value={keep} min={0.05} max={1} step={0.05} format={v => round(v, 2)} onChange={setKeep} />
      <button type="button" aria-pressed={training} onClick={() => setTraining(true)}>Training masks</button>
      <button type="button" aria-pressed={!training} onClick={() => setTraining(false)}>Evaluation</button>
    </div>
    <p className="rg-readout" aria-live="polite">
      {training
        ? <>Mean noisy output Σ p·ŷ = {round(enumeration.expectedPrediction, 6)}, the same as the clean output {round(enumeration.cleanPrediction, 6)}.
          Expected half-loss Σ p·loss = {round(enumeration.expectedLoss, 6)} against the clean {round(enumeration.cleanLoss, 6)}; the excess
          {' '}(1 − q)/(2q)·Σ(wⱼxⱼ)² = {round(enumeration.analyticExtra, 6)}.{keep === 1 && ' At q = 1 only the mask (1, 1) can occur, and the three others have probability 0.'}</>
        : <>In evaluation the gates pass every input unchanged: ŷ = wᵀx = {round(enumeration.cleanPrediction, 6)} and the half-loss is {round(enumeration.cleanLoss, 6)}. The keep probability plays no part.</>}
    </p>
    {training && <Table caption="Every mask: its probability, output and contribution to the expected loss" headings={['mask', 'probability p', 'noisy output', 'half-squared loss', 'p × loss']}
      rows={enumeration.branches.map(branch => [`(${branch.mask.join(', ')})`, round(branch.probability, 6), round(branch.prediction, 6), round(branch.halfSquaredLoss, 6), round(branch.probability * branch.halfSquaredLoss, 6)])}
      rowClass={index => (enumeration.branches[index].possible ? undefined : 'is-zero')} />}
  </Lab>;
}
