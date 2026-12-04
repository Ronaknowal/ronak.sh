import { useState } from 'react';
import { boostingPresets, ensembleNumber, signedBoostingTrace } from '../../data/ensemble-methods-models.js';
import { exponentialLineSearch, suppliedEdgeBounds } from '../../data/ensemble-boosting-flow-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity } from './EnsembleFlowControls.jsx';
import { useRetainedBoosting } from './EnsembleFlowBoostingControls.jsx';
import './ensemble-flow-boosting.css';

// Signed classes in §§5–6: +1 blue, −1 violet. Amber marks a wrong stump sign.
const plusOne = '#80b3e8';
const minusOne = '#c4a2e0';
const correctMass = '#bdbdc5';
const wrongMass = '#db96af';
const mix = '#e8bb60';
const bagHues = ['#7fc9ba', '#b2b7e1', '#db96af'];
const number = value => ensembleNumber(value, 8);
const sign = value => value > 0 ? '+1' : '−1';
const rowID = index => String.fromCharCode(65 + index);
const classHue = label => label > 0 ? plusOne : minusOne;
const subscript = value => String(value).split('').map(digit => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)] ?? digit).join('');

function Connection({ x1, y1, x2, y2, color = '#92929b' }) {
  const middle = (x1 + x2) / 2;
  return <g stroke={color} fill="none">
    <path d={`M${x1},${y1} H${middle} V${y2} H${x2}`} />
    <path d={`M${x2 - 7},${y2 - 4} L${x2},${y2} L${x2 - 7},${y2 + 4}`} />
  </g>;
}

const stripX = index => 80 + index * 44;

function RowStrip({ y }) {
  return <g>{Array.from({ length: 6 }, (_, index) => <text key={index} x={stripX(index) + 20} y={y} textAnchor="middle" fill="#a5a5ae">{rowID(index)}</text>)}</g>;
}

export function EnsembleMechanismsFigure() {
  const bags = [[2, 0, 1, 2, 0, 1], [0, 1, 2, 0, 2, 1], [1, 2, 0, 1, 2, 0]];
  const trace = signedBoostingTrace('mixed', 3).frames;
  const folds = [[0, 3], [1, 4], [2, 5]];
  const foldOf = row => folds.findIndex(fold => fold.includes(row));
  return <EnsembleFlowFigure job="D17" title="Bagging, boosting and stacking act on the same six training rows in different ways">
    <EnsembleFlowCanvas title="Bagging: three independent bags with row multiplicities, three parallel fits and their mean" width={420} height={262}>
      <text x={16} y={24}>Bagging · independent bags</text>
      <RowStrip y={54} />
      {bags.map((counts, bag) => {
        const y = 66 + bag * 46;
        return <g key={bag}>
          <text x={16} y={y + 22} fill={bagHues[bag]}>bag {bag + 1}</text>
          {counts.map((count, row) => <g key={row}>
            <rect x={stripX(row)} y={y} width={40} height={32} fill={bagHues[bag]} fillOpacity={count ? .16 + .14 * count : 0}
              stroke={count ? bagHues[bag] : '#55555e'} strokeDasharray={count ? undefined : '3 3'} />
            <text x={stripX(row) + 20} y={y + 22} textAnchor="middle">{count}</text>
          </g>)}
          <path d={`M340,${y + 16} H350`} stroke={bagHues[bag]} />
          <path d={`M344,${y + 12} L350,${y + 16} L344,${y + 20}`} stroke={bagHues[bag]} fill="none" />
          <circle cx={366} cy={y + 16} r={14} fill="#17171b" stroke={bagHues[bag]} />
          <text x={366} y={y + 22} textAnchor="middle" fill={bagHues[bag]}>f{subscript(bag + 1)}</text>
          <path d={`M380,${y + 16} H398`} stroke="#92929b" />
        </g>;
      })}
      <path d="M398,82 V222" stroke="#92929b" fill="none" />
      <path d="M394,216 L398,222 L402,216" stroke="#92929b" fill="none" />
      <text x={404} y={248} textAnchor="end" fill={mix}>mean of f₁, f₂, f₃</text>
      <text x={16} y={248}>cell = copies drawn</text>
    </EnsembleFlowCanvas>
    <EnsembleFlowCanvas title="Boosting: each fitted stump's mistakes move row mass before the next fit" width={420} height={300}>
      <text x={16} y={24}>Boosting · one fit after another</text>
      <RowStrip y={54} />
      {trace.map((frame, round) => {
        const y = 66 + round * 76;
        const wrong = frame.stump.predictions.map((prediction, index) => prediction !== boostingPresets.mixed.y[index]);
        return <g key={round}>
          <text x={16} y={y + 26}>D{subscript(round + 1)}</text>
          {frame.before.map((mass, row) => {
            const height = mass / .5 * 40;
            return <g key={row}>
              <rect x={stripX(row)} y={y} width={40} height={44} fill="none" stroke={wrong[row] ? mix : '#55555e'} strokeWidth={wrong[row] ? 2 : 1} />
              <rect x={stripX(row) + 8} y={y + 44 - height} width={24} height={height} fill={classHue(boostingPresets.mixed.y[row])} />
            </g>;
          })}
          <path d={`M340,${y + 22} H350`} stroke="#92929b" />
          <path d={`M344,${y + 18} L350,${y + 22} L344,${y + 26}`} stroke="#92929b" fill="none" />
          <circle cx={366} cy={y + 22} r={14} fill="#17171b" stroke={mix} />
          <text x={366} y={y + 28} textAnchor="middle" fill={mix}>h{subscript(round + 1)}</text>
          {round < 2 && <g stroke="#92929b" fill="none">
            <path d={`M366,${y + 36} V${y + 54} H30 V${y + 70}`} />
            <path d={`M26,${y + 64} L30,${y + 70} L34,${y + 64}`} />
          </g>}
        </g>;
      })}
      <text x={16} y={290}>bar = row mass · amber = that stump's mistakes</text>
    </EnsembleFlowCanvas>
    <EnsembleFlowCanvas title="Stacking: each fold fits on four rows, predicts its two held rows, and the filled matrix trains a combiner" width={420} height={290}>
      <text x={16} y={24}>Stacking · held folds feed a combiner</text>
      <RowStrip y={54} />
      {folds.map((held, fold) => {
        const y = 66 + fold * 46;
        return <g key={fold}>
          <text x={16} y={y + 22}>fold {fold + 1}</text>
          {Array.from({ length: 6 }, (_, row) => <rect key={row} x={stripX(row)} y={y} width={40} height={32}
            fill={held.includes(row) ? 'none' : '#4a4a53'} stroke={held.includes(row) ? mix : '#6a6a73'} strokeWidth={held.includes(row) ? 2 : 1} />)}
        </g>;
      })}
      <text x={16} y={226}>P</text>
      {Array.from({ length: 6 }, (_, row) => <g key={row}>
        <rect x={stripX(row)} y={204} width={40} height={32} fill="#17171b" stroke={mix} />
        <text x={stripX(row) + 20} y={226} textAnchor="middle" fill={mix}>{foldOf(row) + 1}</text>
      </g>)}
      <path d="M340,220 H350" stroke={mix} />
      <path d="M344,216 L350,220 L344,224" stroke={mix} fill="none" />
      <text x={354} y={226} fill={mix}>meta</text>
      <text x={16} y={278}>grey = fit rows · digit = writing fold</text>
    </EnsembleFlowCanvas>
  </EnsembleFlowFigure>;
}

export function WeightedStumpFigure() {
  const state = useRetainedBoosting();
  const frame = state.frame;
  const min = Math.min(...state.x) - .5;
  const max = Math.max(...state.x) + .5;
  const px = value => 60 + 340 * (value - min) / (max - min);
  const split = px(frame.stump.threshold);
  const wrong = frame.stump.predictions.flatMap((prediction, index) => prediction !== state.y[index] ? [index] : []);
  const distinct = [...new Set(state.x)];
  const lineY = label => label > 0 ? 96 : 214;
  const stackIndex = index => state.x.slice(0, index).filter((x, earlier) => x === state.x[index] && state.y[earlier] === state.y[index]).length;
  return <EnsembleFlowFigure job="D18" title="Fit a threshold using the current row masses">
    <EnsembleFlowCanvas title={`Round ${frame.round}: signed labels, masses before the fit and the selected weighted stump`} width={420} height={372}>
      <text x={16} y={24}>Masses D{subscript(frame.round)} before this fit</text>
      <line x1={60} x2={400} y1={96} y2={96} stroke="#414148" />
      <line x1={60} x2={400} y1={214} y2={214} stroke="#414148" />
      <text x={16} y={102} fill={plusOne}>+1</text><text x={16} y={220} fill={minusOne}>−1</text>
      <line x1={split} x2={split} y1={58} y2={262} stroke={mix} strokeDasharray="5 5" />
      <text x={Math.max(70, Math.min(350, split))} y={52} textAnchor="middle" fill={mix}>x ≤ {number(frame.stump.threshold)}</text>
      {state.x.map((x, index) => {
        const y = lineY(state.y[index]) - 34 * stackIndex(index);
        const radius = Math.max(3, 30 * Math.sqrt(frame.before[index]));
        return <g key={index}>
          <circle cx={px(x)} cy={y} r={radius} fill={classHue(state.y[index])}
            stroke={wrong.includes(index) ? mix : '#ededf0'} strokeWidth={wrong.includes(index) ? 3 : 1} />
          <text x={px(x)} y={lineY(state.y[index]) + 44} textAnchor="middle">{state.x.filter((value, other) => value === x && state.y[other] === state.y[index]).length > 1 && stackIndex(index) ? '' : state.x.map((value, other) => value === x && state.y[other] === state.y[index] ? rowID(other) : null).filter(Boolean).join(',')}</text>
        </g>;
      })}
      {distinct.map(x => <g key={x}>
        <line x1={px(x)} x2={px(x)} y1={268} y2={276} stroke="#92929b" />
        <text x={px(x)} y={296} textAnchor="middle">{x}</text>
      </g>)}
      <line x1={60} x2={400} y1={268} y2={268} stroke="#92929b" />
      <text x={16} y={296}>x</text>
      <text x={16} y={330}>left {sign(frame.stump.polarity)} · right {sign(-frame.stump.polarity)}</text>
      <text x={16} y={360} fill={mix}>weighted error ε = {number(frame.stump.error)}</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Training rows<select value={state.fixture} onChange={event => state.changeFixture(event.target.value)}>
        {Object.entries(boostingPresets).map(([id, fixture]) => <option key={id} value={id}>{fixture.label}</option>)}
      </select></label>
      <button type="button" disabled={state.stage <= 1} onClick={() => state.setStage(value => value - 1)}>Back one round</button>
      <button type="button" disabled={state.stage === state.frames.length} onClick={() => state.setStage(value => value + 1)}>Next round</button>
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">Round {frame.round} of {state.frames.length}. The stump is fitted with masses D{subscript(frame.round)}, not the updated masses.
      Its wrong rows are {wrong.length ? wrong.map(index => `${rowID(index)} (${number(frame.before[index])})`).join(', ') : 'none'}, so ε = {number(frame.stump.error)}.
      Circle area is row mass, not a class probability.
      {frame.status === 'perfect' && ' Error zero: the stump is perfect and no finite coefficient exists.'}
      {frame.status === 'no-edge' && ' Error one half: no positive edge, so no vote is added.'}</p>
    <EnsembleFitTable label="Signed row labels, masses before the fit and the stump's outputs">
      <table><caption>Exact masses behind the circle areas</caption>
        <thead><tr><th>Row</th><th>x / true y</th><th>Mass D</th><th>Stump h</th><th>Wrong mass</th></tr></thead>
        <tbody>{state.x.map((x, index) => <tr key={index}><th scope="row">{rowID(index)}</th>
          <td>{x} / {sign(state.y[index])}</td><td>{number(frame.before[index])}</td>
          <td>{sign(frame.stump.predictions[index])}</td><td>{wrong.includes(index) ? number(frame.before[index]) : '0'}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>
  </EnsembleFlowFigure>;
}

export function BoostingUpdateFigure() {
  const state = useRetainedBoosting();
  const frame = state.frame;
  if (state.stage === 0 || frame.status !== 'accepted') {
    const message = state.stage === 0 ? 'No update yet (round 0)' : frame.status === 'perfect' ? 'Perfect stump: ε = 0, no finite α' : 'No edge: ε = .5, α = 0';
    return <EnsembleFlowFigure job="D19" title="An unavailable update stays separate from the masses used for fitting">
      <EnsembleFlowCanvas title="Current masses; no multiply-and-normalize update is stored" width={420} height={84 + state.x.length * 42}>
        <text x={16} y={24}>{message}</text>
        {frame.before.map((mass, index) => <g key={index}>
          <text x={16} y={70 + 42 * index}>{rowID(index)} · D = {number(mass)}</text>
          <circle cx={210} cy={64 + 42 * index} r={Math.max(2, 22 * Math.sqrt(mass))} fill={classHue(state.y[index])} />
          <text x={250} y={70 + 42 * index}>after: unavailable</text>
        </g>)}
      </EnsembleFlowCanvas>
      <p>{state.stage === 0 ? 'The first masses are ready for fitting; no update has been stored.' :
        frame.status === 'perfect' ? 'The perfect stump decides inference by itself instead of receiving an invented finite α.' : 'The votes already stored remain; a stump without an edge does not create another update.'}</p>
    </EnsembleFlowFigure>;
  }
  const products = frame.before.map((mass, index) => {
    const signedCorrectness = state.y[index] * frame.stump.predictions[index];
    const factor = Math.exp(-frame.alpha * signedCorrectness);
    return { mass, signedCorrectness, factor, unnormalized: mass * factor, after: frame.after[index] };
  });
  const n = state.x.length;
  const firstTop = 70;
  const pitch = 46;
  const zTop = firstTop + n * pitch + 18;
  const secondTop = zTop + 120;
  return <EnsembleFlowFigure job="D19" title="Multiply each row, sum u into Z, then divide each contribution">
    <EnsembleFlowCanvas title={`Round ${frame.round}: masses, exponential factors, unnormalized masses, their sum and the normalized next masses`} width={420} height={secondTop + n * pitch + 26}>
      <text x={16} y={24}>Round {frame.round} · α = {number(frame.alpha)}</text>
      <text x={16} y={52} fill="#a5a5ae">row</text><text x={70} y={52} fill="#a5a5ae">D</text>
      <text x={174} y={52} fill="#a5a5ae">× factor</text><text x={300} y={52} fill="#a5a5ae">= u</text>
      {products.map((row, index) => {
        const y = firstTop + pitch * index;
        const color = classHue(state.y[index]);
        return <g key={index}>
          <text x={16} y={y + 5}>{rowID(index)}</text>
          <circle cx={50} cy={y} r={Math.max(2, 16 * Math.sqrt(row.mass))} fill={color} />
          <text x={70} y={y + 5}>{number(row.mass)}</text>
          <text x={174} y={y + 5} fill={row.signedCorrectness < 0 ? mix : '#ededf0'}>{number(row.factor)}</text>
          <text x={300} y={y + 5}>{number(row.unnormalized)}</text>
        </g>;
      })}
      <path d={`M300,${firstTop + n * pitch - 22} V${zTop}`} stroke={mix} fill="none" />
      <path d={`M296,${zTop - 6} L300,${zTop} L304,${zTop - 6}`} stroke={mix} fill="none" />
      <rect x={16} y={zTop} width={388} height={64} fill="#17171b" stroke={mix} />
      <text x={28} y={zTop + 26} fill={mix}>Σ u = Z = {number(frame.normalizer)}</text>
      <text x={28} y={zTop + 52}>divide every u by Z</text>
      <path d={`M300,${zTop + 64} V${secondTop - 22}`} stroke={mix} fill="none" />
      <path d={`M296,${secondTop - 28} L300,${secondTop - 22} L304,${secondTop - 28}`} stroke={mix} fill="none" />
      <text x={16} y={secondTop - 6} fill="#a5a5ae">next masses u / Z</text>
      {products.map((row, index) => {
        const y = secondTop + 20 + pitch * index;
        return <g key={index}>
          <text x={16} y={y + 5}>{rowID(index)}</text>
          <circle cx={50} cy={y} r={Math.max(2, 16 * Math.sqrt(row.after))} fill={classHue(state.y[index])} />
          <text x={70} y={y + 5}>{number(row.after)}</text>
        </g>;
      })}
    </EnsembleFlowCanvas>
    <p aria-live="polite">Round {frame.round}: α = {number(frame.alpha)} and Z = {number(frame.normalizer)}. Amber factors belong to wrong rows. The next masses sum to {number(frame.after.reduce((sum, value) => sum + value, 0))}, and the wrong rows hold {number(products.reduce((sum, row) => sum + (row.signedCorrectness < 0 ? row.after : 0), 0))} of them, a share of mass rather than a fraction of rows.</p>
  </EnsembleFlowFigure>;
}

export function SavedBoostingVoteFigure() {
  const state = useRetainedBoosting();
  const pitch = 66;
  const listBottom = 48 + Math.max(1, state.votes.length) * pitch;
  const height = listBottom + 110 + (state.dominant ? 30 : 0);
  return <EnsembleFlowFigure job="D20" title="A new query reads saved branches and their vote coefficients">
    <EnsembleFlowCanvas title="Each saved stump's sign times its alpha, summed; a score of zero or more predicts +1" width={420} height={height}>
      <text x={16} y={24}>Query x = {number(state.query)} · saved votes only</text>
      {state.votes.map((vote, index) => {
        const y = 62 + index * pitch;
        return <g key={vote.round}>
          <text x={16} y={y}>h{subscript(vote.round)}: x ≤ {number(vote.threshold)}? → <tspan fill={classHue(vote.sign)}>{sign(vote.sign)}</tspan></text>
          <text x={36} y={y + 26}>× α{subscript(vote.round)} {number(vote.alpha)} = <tspan fill={classHue(vote.sign)}>{number(vote.contribution)}</tspan></text>
          <path d={`M300,${y + 20} H404`} stroke={mix} fill="none" />
        </g>;
      })}
      {!state.votes.length && !state.dominant && <text x={16} y={62}>No saved votes → F = 0 → +1</text>}
      {state.votes.length > 0 && <>
        <path d={`M404,82 V${listBottom + 10}`} stroke={mix} fill="none" />
        <path d={`M400,${listBottom + 4} L404,${listBottom + 10} L408,${listBottom + 4}`} stroke={mix} fill="none" />
      </>}
      <rect x={16} y={listBottom + 12} width={388} height={64} fill="#17171b" stroke={mix} />
      <text x={28} y={listBottom + 38} fill={mix}>F = Σ αh = {number(state.score)}</text>
      <text x={28} y={listBottom + 64}>{state.dominant ? 'perfect stump decides' : 'F ≥ 0 → +1, F < 0 → −1'}: {sign(state.prediction)}</text>
      {state.dominant && <text x={16} y={listBottom + 104}>Perfect h{subscript(state.dominant.round)}: x ≤ {state.dominant.stump.threshold} returns {sign(state.prediction)}</text>}
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Query x" value={state.query} onChange={state.setQuery} min={-1} max={6} step={.1} revision={state.revision} />
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">Round {state.stage}: {state.dominant ? `the perfect stump h${subscript(state.dominant.round)} decides` : `${state.votes.length} saved votes give F = ${number(state.score)}`}, so the predicted class is {sign(state.prediction)}. In this program an exact zero vote predicts +1.</p>
  </EnsembleFlowFigure>;
}

export function ExponentialLineSearchFigure() {
  const [alpha, setAlpha] = useState(.5 * Math.log(5));
  const [error, setError] = useState(1 / 6);
  const [revision, setRevision] = useState(0);
  const state = exponentialLineSearch(error, alpha);
  const samples = Array.from({ length: 81 }, (_, index) => exponentialLineSearch(error, index * 1.6 / 80));
  const ymax = Math.max(1, Math.ceil(Math.max(...samples.map(row => row.total))));
  const px = x => 62 + x / 1.6 * 340;
  const py = y => 300 - y / ymax * 220;
  return <EnsembleFlowFigure job="D21" title="Correct and wrong mass contributions form the coefficient objective">
    <EnsembleFlowCanvas title="Correct and wrong exponential contributions and their sum against the coefficient alpha" width={420} height={410}>
      <text x={16} y={24}>Z(α) at ε = {number(error)}</text>
      <text x={62} y={52} fill={correctMass}>(1−ε)e⁻ᵅ</text>
      <text x={182} y={52} fill={wrongMass}>εeᵅ</text>
      <text x={262} y={52} fill={mix}>sum Z(α)</text>
      {[0, ymax / 2, ymax].map(value => <g key={value}>
        <line x1={62} x2={402} y1={py(value)} y2={py(value)} stroke="#414148" />
        <text x={52} y={py(value) + 5} textAnchor="end">{number(value)}</text>
      </g>)}
      {[0, .4, .8, 1.2, 1.6].map(value => <g key={value}>
        <line x1={px(value)} x2={px(value)} y1={300} y2={307} stroke="#92929b" />
        <text x={px(value)} y={328} textAnchor="middle">{value}</text>
      </g>)}
      <text x={232} y={354} textAnchor="middle">coefficient α</text>
      {[['correct', correctMass], ['wrong', wrongMass], ['total', mix]].map(([key, color]) => <g key={key}>
        <path d={samples.map((row, index) => `${index ? 'L' : 'M'}${px(row.alpha)},${py(row[key])}`).join(' ')} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={px(alpha)} cy={py(state[key])} r={4} fill={color} />
      </g>)}
      <line x1={px(alpha)} x2={px(alpha)} y1={72} y2={300} stroke="#bdbdc5" strokeDasharray="4 4" />
      {state.optimum !== null && state.optimum <= 1.6 && <>
        <circle cx={px(state.optimum)} cy={py(state.optimumZ)} r={7} fill="none" stroke={mix} />
        <text x={16} y={394}>minimum α* = {number(state.optimum)}</text>
      </>}
      {(state.optimum === null || state.optimum > 1.6) && <text x={16} y={394}>{state.optimum === null ? 'ε = 0: no finite minimum' : `α* = ${number(state.optimum)}, beyond 1.6`}</text>}
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Coefficient α" value={alpha} onChange={setAlpha} min={0} max={1.6} step={.02} revision={revision} />
      <EnsembleQuantity label="Weighted error ε" value={error} onChange={setError} min={0} max={.5} step={.01} revision={revision} />
      <button type="button" onClick={() => { setAlpha(.5 * Math.log(5)); setError(1 / 6); setRevision(value => value + 1); }}>Reset</button>
    </div>
    <p aria-live="polite">At α = {number(alpha)}, the correct contribution {number(state.correct)} and the wrong contribution {number(state.wrong)} sum to Z = {number(state.total)}, with slope Z′ = {number(state.derivative)}.
      {state.status === 'perfect-no-finite-minimum' ? ' With error 0 there is no finite minimizing coefficient.' :
        state.status === 'no-positive-edge' ? ' With error .5 the minimum is at α* = 0: no positive edge.' : ` The minimum is at α* = ${number(state.optimum)}, where the two contributions are equal and Z* = ${number(state.optimumZ)}.`}</p>
  </EnsembleFlowFigure>;
}

export function BoostingProductBoundFigure() {
  const state = useRetainedBoosting();
  const sequences = suppliedEdgeBounds();
  const accepted = state.committed.filter(frame => frame.status === 'accepted');
  const product = accepted.reduce((value, frame) => value * frame.normalizer, 1);
  const rowsBottom = 40 + Math.max(1, accepted.length) * 32;
  const px = round => 62 + (round - 1) * 30;
  const py = value => 290 - value * 210;
  return <EnsembleFlowFigure job="D22" title="Products of training normalizers need an explicit edge assumption">
    <EnsembleFlowCanvas title="Each stored round's normalizer feeds the product that equals the exponential training loss" width={420} height={rowsBottom + 130}>
      {accepted.map((frame, index) => <g key={frame.round}>
        <text x={16} y={40 + index * 32}>Round {frame.round}: Z{subscript(frame.round)} = {number(frame.normalizer)}</text>
        <path d={`M300,${35 + index * 32} H330`} stroke={mix} fill="none" />
      </g>)}
      {!accepted.length && <text x={16} y={40}>No stored round: empty product 1</text>}
      {accepted.length > 0 && <path d={`M330,35 V${rowsBottom + 12}`} stroke={mix} fill="none" />}
      <path d={`M326,${rowsBottom + 6} L330,${rowsBottom + 12} L334,${rowsBottom + 6}`} stroke={mix} fill="none" />
      <rect x={16} y={rowsBottom + 14} width={388} height={92} fill="#17171b" stroke={mix} />
      <text x={28} y={rowsBottom + 40} fill={mix}>Π Z = {number(product)}</text>
      <text x={28} y={rowsBottom + 66}>{state.dominant ? 'perfect stump: loss and bound 0' : `= training exp loss ${number(state.stage ? state.frame.loss : 1)}`}</text>
      <text x={28} y={rowsBottom + 92}>≥ training error · not future error</text>
    </EnsembleFlowCanvas>
    <EnsembleFlowCanvas title="Two assumed edge sequences and their product and exponential training bounds" width={420} height={420}>
      <text x={16} y={24} fill={plusOne}>γ = 1/8 every round</text>
      <text x={16} y={50} fill={minusOne}>γₜ = 1/[4(t+1)], shrinking</text>
      {[0, .5, 1].map(value => <g key={value}>
        <line x1={62} x2={402} y1={py(value)} y2={py(value)} stroke="#414148" />
        <text x={52} y={py(value) + 5} textAnchor="end">{value}</text>
      </g>)}
      {[1, 4, 8, 12].map(round => <text key={round} x={px(round)} y={314} textAnchor="middle">{round}</text>)}
      <text x={232} y={340} textAnchor="middle">rounds T</text>
      {Object.entries(sequences).map(([name, rows]) => <g key={name}>
        <path d={rows.map((row, index) => `${index ? 'L' : 'M'}${px(row.round)},${py(row.product)}`).join(' ')} fill="none" stroke={name === 'uniform' ? plusOne : minusOne} strokeWidth={2} />
        <path d={rows.map((row, index) => `${index ? 'L' : 'M'}${px(row.round)},${py(row.exponentialUpper)}`).join(' ')} fill="none" stroke={name === 'uniform' ? plusOne : minusOne} strokeDasharray="5 5" />
      </g>)}
      <text x={16} y={376}>solid: Π√(1−4γₜ²)</text>
      <text x={16} y={404}>dashed: exp(−2Σγₜ²)</text>
    </EnsembleFlowCanvas>
    <EnsembleFitTable label="Exact assumed edge-sequence factors and cumulative bounds">
      <table><caption>Two assumed edge sequences, not measured runs</caption>
        <thead><tr><th>Round</th><th>Constant γ / Z / product</th><th>Shrinking γ / Z / product</th><th>Shrinking Σγ² / exp bound</th></tr></thead>
        <tbody>{sequences.uniform.map((row, index) => <tr key={row.round}>
          <th scope="row">{row.round}</th><td>{number(row.edge)} / {number(row.normalizer)} / {number(row.product)}</td>
          <td>{number(sequences.shrinking[index].edge)} / {number(sequences.shrinking[index].normalizer)} / {number(sequences.shrinking[index].product)}</td>
          <td>{number(sequences.shrinking[index].squaredEdges)} / {number(sequences.shrinking[index].exponentialUpper)}</td>
        </tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <p>After 12 rounds the constant edges have Σγ² = {number(sequences.uniform.at(-1).squaredEdges)} and still growing; the shrinking edges have Σγ² = {number(sequences.shrinking.at(-1).squaredEdges)}, and their series converges. Every round has a positive edge, yet the shrinking curve levels off instead of falling to zero.</p>
  </EnsembleFlowFigure>;
}

export function NormalizedMarginFigure() {
  const state = useRetainedBoosting();
  const px = margin => 62 + (margin + 1) * 170;
  const py = fraction => 300 - fraction * 220;
  const segments = [];
  if (state.margins) {
    let fraction = 0;
    let x = px(-1);
    for (const group of state.groups) {
      segments.push(`M${x},${py(fraction)} H${px(group.margin)} V${py(group.cdf)}`);
      x = px(group.margin);
      fraction = group.cdf;
    }
    segments.push(`M${x},${py(fraction)} H${px(1)}`);
  }
  return <EnsembleFlowFigure job="D23" title="Each signed vote total gives one normalized-margin observation per row">
    <EnsembleFlowCanvas title="Cumulative fraction of training rows with normalized margin at most theta" width={420} height={380}>
      <text x={16} y={24}>Σα = {number(state.totalAlpha)} (round {state.stage})</text>
      <text x={62} y={60}>fraction with margin ≤ θ</text>
      {[0, .5, 1].map(value => <g key={value}>
        <line x1={62} x2={402} y1={py(value)} y2={py(value)} stroke="#414148" />
        <text x={52} y={py(value) + 5} textAnchor="end">{value}</text>
      </g>)}
      {[-1, -.5, 0, .5, 1].map(value => <text x={px(value)} y={326} key={value} textAnchor="middle">{value}</text>)}
      <text x={232} y={356} textAnchor="middle">normalized threshold θ</text>
      {state.margins ? <>
        <path d={segments.join(' ')} fill="none" stroke={mix} strokeWidth={2} />
        {state.groups.map((group, index) => <circle key={index} cx={px(group.margin)} cy={py(group.cdf)} r={4} fill={mix} />)}
      </> : <text x={62} y={150}>{state.dominant ? 'perfect stump: no finite Σα' : 'no vote mass: unavailable'}</text>}
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Stored rounds<select value={state.stage} onChange={event => state.setStage(Number(event.target.value))}>
        {Array.from({ length: state.frames.length + 1 }, (_, index) => <option key={index} value={index}>{index === 0 ? '0: no votes' : `${index}: ${state.frames[index - 1].status}`}</option>)}
      </select></label>
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">{state.margins ? `${state.margins.length} row margins. The curve counts rows with margin ≤ θ, so equal margins rise together; at θ = 0 the fraction is ${number(state.nonpositiveFraction)}.` :
      state.dominant ? 'A perfect stump has no finite vote total, so normalized margins are undefined here.' : 'With no stored vote mass the normalized margins are unavailable, not zero.'}</p>
    {state.margins && <EnsembleFitTable label="Row identity, signed vote numerator and normalized margin">
      <table><caption>Each row's y·F divided by the same vote total Σα; the dots above mark these margins</caption>
        <thead><tr><th>Row</th><th>y</th><th>F</th><th>yF</th><th>Margin</th></tr></thead>
        <tbody>{state.margins.map(row => <tr key={row.id}><th scope="row">{row.id}</th><td>{sign(row.label)}</td>
          <td>{number(row.score)}</td><td>{number(row.numerator)}</td><td>{number(row.margin)}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>}
  </EnsembleFlowFigure>;
}
