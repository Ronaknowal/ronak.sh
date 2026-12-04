import { useId } from 'react';
import { ensembleProductNumber, residualCombination } from '../../data/ensemble-combination-flow-models.js';
import { errorBlendPresets, ensembleNumber } from '../../data/ensemble-methods-models.js';
import { EnsembleQuantity, EnsembleVectorEntry, useEnsembleResiduals } from './EnsembleFlowControls.jsx';
import { EnsembleFlowCanvas, EnsembleFlowFigure } from './EnsembleFlowCombination.jsx';

const colors = { a: '#7fc9ba', b: '#b2b7e1', mixture: '#e8bb60' };
const number = value => ensembleNumber(value, 7);
const short = text => {
  const value = Number(text);
  if (!Number.isFinite(value) || value === 0) return text;
  if (Math.abs(value) >= 1e5 || Math.abs(value) < 1e-3) return value.toExponential(2);
  return String(Number(value.toPrecision(4)));
};

export function ResidualRowsFigure() {
  const context = useEnsembleResiduals();
  const state = residualCombination(context.a, context.b, context.weight);
  const selectorId = useId();
  const centre = 190, half = 130;
  const blockTop = index => 64 + index * 118;
  return <EnsembleFlowFigure job="D07" title="Signed residuals keep their side of each target">
    <EnsembleFlowCanvas title="Four rows compare A, B and mixed residual distances from their target origin" width={420} height={560}>
      <text x={centre - half} y={24} textAnchor="middle">−</text>
      <text x={centre} y={24} textAnchor="middle">0 = target</text>
      <text x={centre + half} y={24} textAnchor="middle">+</text>
      <text x={16} y={46} fill="#a5a5ae">forecast below</text>
      <text x={330} y={46} textAnchor="end" fill="#a5a5ae">above</text>
      {state.rows.map((row, index) => <g key={row.id}>
        <text x={16} y={blockTop(index) + 6}>Row {row.id}</text>
        <path d={`M${centre},${blockTop(index) + 12} V${blockTop(index) + 104}`} stroke="#777782" strokeDasharray="4 4" />
        {['a', 'b', 'mixture'].map((member, memberIndex) => {
          const y = blockTop(index) + 30 + memberIndex * 28;
          const scaledValue = row[member === 'a' ? 'scaledA' : member === 'b' ? 'scaledB' : 'scaledMixture'];
          const x = centre + scaledValue * half;
          const value = member === 'mixture' ? ensembleProductNumber([state.lossScale, scaledValue]) : number(row[member]);
          return <g key={member}>
            <text x={16} y={y + 5} fill={colors[member]}>{member === 'mixture' ? 'mix' : member.toUpperCase()}</text>
            <path d={`M${centre},${y} H${x}`} stroke={colors[member]} strokeWidth={2} fill="none" />
            {scaledValue !== 0 && <path d={`M${x - Math.sign(scaledValue) * 7},${y - 4} L${x},${y} L${x - Math.sign(scaledValue) * 7},${y + 4}`} fill="none" stroke={colors[member]} />}
            <circle cx={x} cy={y} r={3} fill={colors[member]} />
            <text x={412} y={y + 5} textAnchor="end" fill={colors[member]}>{short(value)} h</text>
          </g>;
        })}
      </g>)}
      <text x={16} y={548}>Shared scale · residual = forecast − outcome</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Weight on A" value={context.weight} min={0} max={1}
        onChange={weight => context.setResiduals(old => ({ ...old, weight }))} revision={context.revision} />
      <label htmlFor={selectorId}>Residual pattern
        <select id={selectorId} value={context.preset} onChange={event => {
          const preset = event.target.value;
          const selected = errorBlendPresets[preset];
          context.setResiduals(old => ({ ...old, preset, a: [...selected.a], b: [...selected.b] }));
        }}>
          {Object.entries(errorBlendPresets).map(([id, preset]) => <option value={id} key={id}>{preset.label}</option>)}
          {context.preset === 'custom' && <option value="custom" disabled>Edited vectors</option>}
        </select>
      </label>
      <button type="button" onClick={context.reset}>Reset</button>
    </div>
    <p aria-live="polite">At weight {number(context.weight)} on A, the mixed residuals of rows 1–4 are [{state.rows.map(row => ensembleProductNumber([state.lossScale, row.scaledMixture])).join(', ')}] hours. Their mean square is {ensembleProductNumber([state.lossScale, state.lossScale, state.scaledMixtureLoss])} hours².</p>
  </EnsembleFlowFigure>;
}

const termNames = [['member', 'A'], ['member', 'B'], ['mix', 'error'], ['spread', 'A'], ['spread', 'B']];

export function AmbiguityAreasFigure() {
  const context = useEnsembleResiduals();
  const state = residualCombination(context.a, context.b, context.weight);
  const terms = state.rows.map(row => [
    { side: Math.sqrt(context.weight) * Math.abs(row.scaledA), color: colors.a },
    { side: Math.sqrt(1 - context.weight) * Math.abs(row.scaledB), color: colors.b },
    { side: Math.abs(row.scaledMixture), color: colors.mixture },
    { side: Math.sqrt(context.weight) * Math.abs(row.scaledA - row.scaledMixture), color: colors.a },
    { side: Math.sqrt(1 - context.weight) * Math.abs(row.scaledB - row.scaledMixture), color: colors.b }
  ]);
  const largest = Math.max(...terms.flatMap(row => row.map(term => term.side)));
  const columnX = column => 64 + column * 72;
  const rowTop = index => 78 + index * 112;
  return <EnsembleFlowFigure job="D08" title="The same area scale exposes error and disagreement">
    <EnsembleFlowCanvas title="Four rows each have five weighted square contributions on one area scale" width={430} height={540}>
      {termNames.map(([upper, lower], column) => <g key={column}>
        <text x={columnX(column) + 28} y={24} textAnchor="middle" fill={terms[0][column].color}>{upper}</text>
        <text x={columnX(column) + 28} y={46} textAnchor="middle" fill={terms[0][column].color}>{lower}</text>
      </g>)}
      {terms.map((row, rowIndex) => <g key={state.rows[rowIndex].id}>
        <text x={16} y={rowTop(rowIndex) + 34}>{state.rows[rowIndex].id}</text>
        {row.map((term, column) => {
          const side = largest === 0 ? 0 : term.side / largest * 56;
          const x = columnX(column);
          const y = rowTop(rowIndex);
          return <g key={column}>
            <path d={`M${x},${y} V${y + 56} H${x + 56}`} stroke="#666671" fill="none" />
            <rect x={x} y={y + 56 - side} width={side} height={side} fill={term.color} fillOpacity={.55} stroke={side === 0 ? 'none' : term.color} />
            <text x={x + 28} y={y + 80} textAnchor="middle">{short(ensembleProductNumber([state.lossScale, state.lossScale, term.side, term.side]))}</text>
          </g>;
        })}
      </g>)}
      <text x={16} y={530}>Area in h² · one shared scale · zero stays zero</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleVectorEntry label="Member A residuals" values={context.a} revision={context.revision}
        onChange={a => context.setResiduals(old => ({ ...old, a, preset: 'custom' }))} />
      <EnsembleVectorEntry label="Member B residuals" values={context.b} revision={context.revision}
        onChange={b => context.setResiduals(old => ({ ...old, b, preset: 'custom' }))} />
      <button type="button" onClick={context.reset}>Reset</button>
    </div>
    <p aria-live="polite">At weight {number(context.weight)} on A, the weighted member loss {ensembleProductNumber([state.lossScale, state.lossScale, state.scaledMemberLoss])} equals the mix error {ensembleProductNumber([state.lossScale, state.lossScale, state.scaledMixtureLoss])} plus the weighted spread {ensembleProductNumber([state.lossScale, state.lossScale, state.scaledDisagreement])}, all in hours² averaged over the four rows.</p>
  </EnsembleFlowFigure>;
}

export function TwoMemberLossFigure() {
  const context = useEnsembleResiduals();
  const state = residualCombination(context.a, context.b, context.weight);
  const samples = Array.from({ length: 61 }, (_, index) => {
    const weight = index / 60;
    return { weight, loss: residualCombination(context.a, context.b, weight).scaledMixtureLoss };
  });
  const optimum = state.constrainedOptimum;
  const best = optimum === null ? null : residualCombination(context.a, context.b, optimum).scaledMixtureLoss;
  const maximum = Math.max(...samples.map(sample => sample.loss));
  const extent = maximum === 0 ? 1 : maximum;
  const x = weight => 74 + weight * 320;
  const y = loss => 300 - loss / extent * 230;
  const actualLoss = normalized => ensembleProductNumber([state.lossScale, state.lossScale, normalized], 4);
  const axisLoss = normalized => maximum === 0 ? short(String(normalized)) : short(ensembleProductNumber([state.lossScale, state.lossScale, normalized], 6));
  return <EnsembleFlowFigure job="D09" title="The current four rows define this fitted-weight question">
    <EnsembleFlowCanvas title="Mean squared residual against the weight on A, with the current choice and the permitted minimum" width={420} height={400}>
      <path d="M74,60 V300 H398" stroke="#a0a0aa" fill="none" />
      <text x={16} y={30}>Mean squared residual · h²</text>
      {[0, .25, .5, .75, 1].map(tick => <g key={tick}>
        <path d={`M${x(tick)},300 v8`} stroke="#a0a0aa" />
        <text x={x(tick)} y={330} textAnchor="middle">{number(tick)}</text>
      </g>)}
      {[0, .5, 1].map(fraction => <g key={fraction}>
        <path d={`M68,${y(fraction * extent)} H74`} stroke="#a0a0aa" />
        <text x={64} y={y(fraction * extent) + 5} textAnchor="end">{axisLoss(fraction * extent)}</text>
      </g>)}
      <path d={samples.map((sample, index) => `${index === 0 ? 'M' : 'L'}${x(sample.weight)},${y(sample.loss)}`).join(' ')} stroke={colors.mixture} fill="none" strokeWidth={2} />
      <path d={`M74,${y(samples[0].loss)} H394`} stroke={colors.b} strokeDasharray="5 5" />
      <path d={`M74,${y(samples.at(-1).loss)} H394`} stroke={colors.a} strokeDasharray="3 5" />
      <circle cx={x(context.weight)} cy={y(state.scaledMixtureLoss)} r={5} fill={colors.mixture} />
      {optimum !== null && <circle cx={x(optimum)} cy={y(best)} r={8} stroke="#ededf0" fill="none" />}
      <text x={74} y={358}>weight on A: 0 = B only, 1 = A only</text>
      <text x={74} y={388}>{optimum === null ? 'Rows coincide: every weight ties.' : `minimum at w = ${number(optimum)}`}</text>
    </EnsembleFlowCanvas>
    <p><span style={{ color: colors.a }}>Dotted line: A alone, {actualLoss(samples.at(-1).loss)} h².</span>{' '}
      <span style={{ color: colors.b }}>Dashed line: B alone, {actualLoss(samples[0].loss)} h².</span>{' '}
      {optimum !== null && <>The white ring marks the permitted minimum, {actualLoss(best)} h². </>}
      {maximum === 0 && 'Every residual is zero; the axis reserves 0–1 h² and the curve stays at zero.'}</p>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Weight on A" value={context.weight} min={0} max={1} revision={context.revision}
        onChange={weight => context.setResiduals(old => ({ ...old, weight }))} />
      <button type="button" onClick={context.reset}>Reset</button>
    </div>
    <p aria-live="polite">{state.denominator === 0 && state.differenceScale !== 0 ?
      `The direct squared difference is below floating-point range. Scaled numerator ${number(state.scaledNumerator)} and curvature ${number(state.scaledCurvature)} still define a curved problem.` :
      `Derivative numerator ${number(state.numerator)} and curvature sum ${number(state.denominator)}.`}{' '}
      {optimum === null ? 'All four member pairs coincide, so every weight gives the same loss.' :
        `${Number.isFinite(state.unrestrictedOptimum) ? `Unrestricted weight ${number(state.unrestrictedOptimum)}` : 'The unrestricted weight lies beyond floating-point range'}; permitted weight ${number(optimum)}.`}{' '}
      The current weight has loss {actualLoss(state.scaledMixtureLoss)} h².</p>
  </EnsembleFlowFigure>;
}
