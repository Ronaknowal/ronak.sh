import { useEffect, useId, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider, flowNumber as f } from './LessonFlow.jsx';
import { lionTrace, sampledCurvature, hessianProbes, prodigyTrace, scheduleFreeTrace } from '../../data/advanced-optimizer-models.js';
import { LionBalanceDrawing, OptimizerChangeLanes, OptimizerSignedRulers, OptimizerUpdateDrawing, OptimizerTable, optimizerOpening, optimizerVector, SophiaClipDrawing, HessianMatrixDrawing, HessianProbeDrawing, SampledBatchDrawing, ProdigyGlobalDrawing, ScheduleFreePointsDrawing, ScheduleFreeCircuitDrawing, ScheduleFreeWarmupDrawing, OptimizerTraceDrawing, OptimizerMemoryDrawing, OptimizerFactorShapeDrawing, optimizerScientific } from './AdvancedOptimizerFlowFigures.jsx';
import './advanced-optimizer-flow.css';

// Every lab below owns its state. No control in one lab changes a drawing,
// readout or table in another lab.

// Fixed 'en-US' grouping so readouts do not depend on the reader's locale.
export const optimizerCount = value => value.toLocaleString('en-US');
// Field limits and kept values: true minus; tiny limits as ×10ⁿ so they never round to 0.
const fieldNumber = value => value !== 0 && Math.abs(value) < 1e-3 ? optimizerScientific(value, 3).replace(/^(−?\d)\.00×/, '$1×') : value.toLocaleString('en-US', {
  maximumFractionDigits: 6
}).replace('-', '−');
export function OptimizerFlowNumber({
  name,
  value,
  onChange,
  min,
  max,
  integer = false,
  resetToken = 0
}) {
  const id = useId(),
    errorId = `${id}-error`;
  const [draft, setDraft] = useState(String(value)),
    [error, setError] = useState('');
  useEffect(() => {
    setDraft(String(value));
    setError('');
  }, [value, resetToken]);
  const change = text => {
    setDraft(text);
    const number = Number(text);
    if (text.trim() === '' || !Number.isFinite(number) || number < min || number > max || integer && !Number.isInteger(number)) {
      setError(`Use a ${integer ? 'whole ' : ''}number from ${fieldNumber(min)} to ${fieldNumber(max)}. The drawing keeps the last valid value, ${fieldNumber(value)}.`);
      return;
    }
    setError('');
    onChange(number);
  };
  return <div className="optimizer-flow-field">
    <label htmlFor={id}>{name}</label>
    <input id={id} type="text" inputMode={integer ? 'numeric' : 'decimal'} value={draft} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={event => change(event.target.value)} />
    {error && <p id={errorId} className="optimizer-flow-error" role="status">{error}</p>}
  </div>;
}
export function OptimizerFlowSelect({
  name,
  value,
  onChange,
  options
}) {
  const id = useId();
  return <div className="optimizer-flow-field optimizer-flow-field--select"><label htmlFor={id}>{name}</label><select id={id} value={value} onChange={event => onChange(event.target.value)}>{options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>;
}
// A lab-local copy of the inputs plus a reset token; resetting restores the
// defaults and redraws every text field.
function useLabState(defaults) {
  const [state, setState] = useState(() => structuredClone(defaults)),
    [token, setToken] = useState(0);
  const update = (key, value) => setState(previous => ({
    ...previous,
    [key]: value
  }));
  const reset = () => {
    setState(structuredClone(defaults));
    setToken(value => value + 1);
  };
  return [state, update, reset, token, setState];
}
// compact: short visible labels on one row (the full label stays the accessible name).
function LabActions({
  onReset,
  onPin,
  pinLabel,
  resetLabel,
  pinned,
  compact = false
}) {
  return <><div className="optimizer-flow-actions">{onPin && <button type="button" onClick={onPin} aria-label={compact ? pinLabel : undefined}>{compact ? 'Pin' : pinLabel}</button>}<button type="button" onClick={onReset} aria-label={compact ? resetLabel : undefined}>{compact ? 'Reset' : resetLabel}</button></div>{pinned && <FlowReadout>{pinned}</FlowReadout>}</>;
}
export function OptimizerOpeningFlowLab() {
  const [rate, setRate] = useState(.1),
    state = useMemo(() => optimizerOpening(rate), [rate]);
  return <FlowLab id="optimizer-opening-update" label="Change the scale of one complete classifier update"><OptimizerUpdateDrawing state={state} /><FlowControls><FlowSlider name="Learning rate η" value={rate} min={0} max={1} step={.01} onChange={setRate} /></FlowControls><FlowReadout>At η=<strong>{f(rate)}</strong>, class 0's probability changes from <strong>{f(state.probabilities[0], 6)}</strong> to <strong>{f(state.nextProbabilities[0], 6)}</strong>; all four weights use the same gradient.</FlowReadout></FlowLab>;
}
export function LionWorkedFlowFigure() {
  const row = lionTrace({
    initial: .5,
    momentum: .2,
    gradients: [-1],
    rate: .01,
    decay: .2
  })[0];
  return <><LionBalanceDrawing row={row} /><LionBalanceDrawing row={row} view="memory" /></>;
}
const lionDefaults = Object.freeze({
  initial: -.4,
  momentum: -.3,
  gradient: 2,
  rate: .02,
  decay: .1,
  beta1: .9,
  beta2: .99
});
// One Lion update: the direction blend and the memory blend.
export function LionFlowLab() {
  const [lion, update, reset, token] = useLabState(lionDefaults);
  const row = lionTrace({
    ...lion,
    gradients: [lion.gradient]
  })[0];
  const field = (key, name, min, max) => <OptimizerFlowNumber name={name} value={lion[key]} min={min} max={max} resetToken={token} onChange={value => update(key, value)} />;
  return <FlowLab id="optimizer-lion-update" label="One Lion update: the direction blend and the memory blend">
    <LionBalanceDrawing row={row} beta1={lion.beta1} beta2={lion.beta2} />
    <FlowControls>{field('gradient', 'Current gradient g', -10, 10)}{field('momentum', 'Old momentum m', -2, 2)}{field('beta1', 'Direction blend β₁', 0, .999)}</FlowControls>
    <FlowReadout>Blend <strong>{f(row.blend, 6)}</strong>, direction <strong>{f(row.direction)}</strong>; stored memory <strong>{f(row.nextMemory, 6)}</strong>.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the blends" />
    <LionBalanceDrawing row={row} beta1={lion.beta1} beta2={lion.beta2} view="memory" />
    <FlowControls>{field('beta2', 'Memory blend β₂', 0, .999)}</FlowControls>
  </FlowLab>;
}
const lionWeightDefaults = Object.freeze({
  initial: -.4,
  rate: .02,
  decay: .1,
  direction: -1
});
// The weight change of one Lion update: decay, then the signed step.
export function LionWeightFlowLab() {
  const [state, update, reset, token] = useLabState(lionWeightDefaults);
  const shrunk = state.initial * (1 - state.rate * state.decay),
    next = shrunk - state.rate * state.direction;
  const field = (key, name, min, max) => <OptimizerFlowNumber name={name} value={state[key]} min={min} max={max} resetToken={token} onChange={value => update(key, value)} />;
  return <FlowLab id="optimizer-lion-weight" label="Decay, then the signed step, change the weight">
    <OptimizerChangeLanes label="Decay, then the signed step, change the weight" description={`Weight ${state.initial} is multiplied by 1−ηλ to ${shrunk}, then the signed step subtracts η times ${state.direction} to give ${next}. Each lane's axis spans only its own change.`} lanes={[{
      title: 'decay × (1 − ηλ)',
      from: state.initial,
      to: shrunk
    }, {
      title: `signed step − η × (${state.direction > 0 ? '+1' : state.direction < 0 ? '−1' : '0'})`,
      from: shrunk,
      to: next
    }]} />
    <FlowControls>{field('initial', 'Weight θ', -2, 2)}{field('rate', 'Learning rate η', 0, .2)}{field('decay', 'Decay λ', 0, 1)}<FlowChoice label="Direction" value={state.direction} onChange={value => update('direction', value)} options={[[-1, '−1'], [0, '0'], [1, '+1']]} /></FlowControls>
    <FlowReadout>Weight <strong>{f(state.initial, 6)}</strong> → <strong>{f(shrunk, 6)}</strong> → <strong>{f(next, 6)}</strong>; total change <strong>{f(next - state.initial, 6)}</strong>.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the weight change" />
  </FlowLab>;
}
const lionSequenceDefaults = Object.freeze({
  gradients: [2, 2, 2],
  selected: 0
});
// A chronology from one fixed initial state: θ=−0.4, m=−0.3, η=0.02, λ=0.1, β₁=0.9, β₂=0.99.
export function LionSequenceFlowLab() {
  const [sequence, update, reset, token, setSequence] = useLabState(lionSequenceDefaults);
  const [pin, setPin] = useState(null);
  const rows = useMemo(() => lionTrace({
    initial: -.4,
    momentum: -.3,
    gradients: sequence.gradients
  }), [sequence.gradients]);
  const selected = Math.min(sequence.selected, rows.length - 1);
  return <FlowLab id="optimizer-lion-sequence" label="A Lion chronology from one initial state">
    <OptimizerTraceDrawing label="Weight and stored memory after each Lion update" description={`Initial weight −0.4 and memory −0.3; gradients ${sequence.gradients.join(', ')}. Weights after each update: ${rows.map(row => row.next).join(', ')}. Memories: ${rows.map(row => row.nextMemory).join(', ')}.`} yLabel="value after the update" zero series={[{
      name: 'weight θ',
      points: [[0, -.4], ...rows.map(row => [row.step, row.next])]
    }, {
      name: 'memory m',
      dashed: true,
      points: [[0, -.3], ...rows.map(row => [row.step, row.nextMemory])]
    }]} xTicks={[0, rows.length]} />
    <FlowControls>
      <OptimizerFlowSelect name="Update to edit" value={selected} onChange={value => update('selected', Number(value))} options={rows.map((row, i) => [i, `Update ${row.step}`])} />
      <OptimizerFlowNumber name={`Gradient at update ${selected + 1}`} value={sequence.gradients[selected]} min={-10} max={10} resetToken={token} onChange={value => setSequence(previous => ({
        ...previous,
        gradients: previous.gradients.map((old, i) => i === selected ? value : old)
      }))} />
    </FlowControls>
    <div className="optimizer-flow-actions"><button type="button" disabled={rows.length >= 12} onClick={() => setSequence(previous => ({
        gradients: [...previous.gradients, 0],
        selected: previous.gradients.length
      }))}>Append a zero gradient</button><button type="button" disabled={rows.length <= 1} onClick={() => setSequence(previous => ({
        gradients: previous.gradients.filter((_, i) => i !== selected),
        selected: Math.max(0, selected - 1)
      }))}>Remove update {selected + 1}</button></div>
    {/* Pin/Reset sit between the fields and the readout, within one screen of the drawing above and of the table or drawing below. */}
    <LabActions compact onPin={() => setPin({
      gradients: [...sequence.gradients],
      final: rows.at(-1).next
    })} pinLabel="Pin this sequence" onReset={() => {
      reset();
      setPin(null);
    }} resetLabel="Reset the sequence" pinned={pin && <>Pinned gradients {optimizerVector(pin.gradients, 4)} ended at weight <strong>{f(pin.final, 7)}</strong>; the current final weight differs by <strong>{f(rows.at(-1).next - pin.final, 7)}</strong>.</>} />
    <FlowReadout>After {rows.length} updates: weight <strong>{f(rows.at(-1).next, 7)}</strong>, memory <strong>{f(rows.at(-1).nextMemory, 7)}</strong>. Update {selected + 1}: blend <strong>{f(rows[selected].blend, 6)}</strong>, direction <strong>{f(rows[selected].direction)}</strong>.</FlowReadout>
    <OptimizerTable caption="Every update starts from the state the previous one stored" headers={['Update', 'Old θ', 'Old m', 'g', 'Blend', 'Sign', 'After decay', 'Next θ', 'Next m']} rows={rows.map(row => [row.step, ...['parameter', 'memory', 'gradient', 'blend', 'direction', 'shrunk', 'next', 'nextMemory'].map(name => f(row[name], 7))])} />
  </FlowLab>;
}
const sophiaDefaults = Object.freeze({
  momentum: [.2, -.3, 0],
  diagonal: [5, .1, 0],
  rho: .5,
  rate: .1,
  decay: .2,
  coordinate: 0
});
const sophiaResult = clip => {
  const directions = clip.momentum.map((value, i) => Math.max(-1, Math.min(1, value / Math.max(clip.rho * clip.diagonal[i], 1e-12)))),
    old = [1, 2, 3],
    shrinkage = old.map(value => value * (1 - clip.rate * clip.decay)),
    next = shrinkage.map((value, i) => value - clip.rate * directions[i]);
  return {
    directions,
    old,
    shrinkage,
    next
  };
};
export function SophiaClipFlowLab() {
  const [clip, update, reset, token, setClip] = useLabState(sophiaDefaults);
  const [pin, setPin] = useState(null);
  const {
    directions,
    old,
    shrinkage,
    next
  } = sophiaResult(clip);
  const coordinate = clip.coordinate;
  const editCoordinate = (name, value) => setClip(previous => ({
    ...previous,
    [name]: previous[name].map((oldValue, i) => i === coordinate ? value : oldValue)
  }));
  const scalar = (key, name, min, max) => <OptimizerFlowNumber name={name} value={clip[key]} min={min} max={max} resetToken={token} onChange={value => update(key, value)} />;
  return <FlowLab id="optimizer-sophia-clipping" label="One Sophia update: floor, divide, clip, then change the weights">
    <SophiaClipDrawing momentum={clip.momentum} diagonal={clip.diagonal} rho={clip.rho} />
    <FlowControls>
      <OptimizerFlowSelect name="Coordinate to edit" value={coordinate} onChange={value => update('coordinate', Number(value))} options={old.map((_, i) => [i, `Coordinate ${i + 1}`])} />
      <OptimizerFlowNumber name={`Momentum m, coordinate ${coordinate + 1}`} value={clip.momentum[coordinate]} min={-3} max={3} resetToken={token} onChange={value => editCoordinate('momentum', value)} />
      <OptimizerFlowNumber name={`Curvature h, coordinate ${coordinate + 1}`} value={clip.diagonal[coordinate]} min={-6} max={6} resetToken={token} onChange={value => editCoordinate('diagonal', value)} />
      {scalar('rho', 'Curvature scale ρ', .01, 2)}
    </FlowControls>
    {/* Pin/Reset sit between the fields and the readout, within one screen of the drawing above and of the table or drawing below. */}
    <LabActions compact onPin={() => setPin({
      inputs: structuredClone(clip),
      next
    })} pinLabel="Pin this Sophia update" onReset={() => {
      reset();
      setPin(null);
    }} resetLabel="Reset this Sophia update" pinned={pin && <>The pinned m {optimizerVector(pin.inputs.momentum)} and h {optimizerVector(pin.inputs.diagonal)}, with ρ {f(pin.inputs.rho)}, η {f(pin.inputs.rate)} and λ {f(pin.inputs.decay)}, gave <strong>{optimizerVector(pin.next, 6)}</strong>; the current result is <strong>{optimizerVector(next, 6)}</strong>.</>} />
    <FlowReadout>Clipped direction <strong>{optimizerVector(directions, 6)}</strong>; next parameters <strong>{optimizerVector(next, 6)}</strong>.</FlowReadout>
    <OptimizerChangeLanes label="Decay, then the clipped step, change each parameter" description={`Old weights ${old.join(', ')}, after decay ${shrinkage.join(', ')}, next ${next.join(', ')}. Each lane's axis spans only its own change.`} lanes={old.flatMap((value, i) => [{
      title: `θ${'₁₂₃'[i]}: decay × (1 − ηλ)`,
      from: value,
      to: shrinkage[i]
    }, {
      title: `θ${'₁₂₃'[i]}: step − η × ${f(directions[i], 4)}`,
      from: shrinkage[i],
      to: next[i]
    }])} />
    <FlowControls>{scalar('rate', 'Learning rate η', 0, .4)}{scalar('decay', 'Decay λ', 0, 1)}</FlowControls>
  </FlowLab>;
}
const probeDefaults = Object.freeze({
  matrix: [4, -2, 1],
  probe: 0
});
export function HessianProbeFlowLab() {
  const [state, update, reset, token, setState] = useLabState(probeDefaults);
  const probes = useMemo(() => hessianProbes(...state.matrix), [state.matrix]);
  return <FlowLab id="optimizer-hessian-probe" label="Edit a symmetric Hessian and compare one probe with all four">
    <HessianMatrixDrawing matrix={state.matrix} />
    <FlowControls>{['H₁₁', 'H₁₂ = H₂₁', 'H₂₂'].map((name, i) => <OptimizerFlowNumber key={name} name={name} value={state.matrix[i]} min={-6} max={6} resetToken={token} onChange={value => setState(previous => ({
        ...previous,
        matrix: previous.matrix.map((old, j) => j === i ? value : old)
      }))} />)}</FlowControls>
    <FlowReadout>Probe {optimizerVector(probes.values[state.probe].u)} estimates <strong>{optimizerVector(probes.values[state.probe].estimate)}</strong>; the four probes average to <strong>{optimizerVector(probes.mean)}</strong>; eigenvalues <strong>{optimizerVector(probes.eigenvalues, 6)}</strong>.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the Hessian" />
    <HessianProbeDrawing matrix={state.matrix} probe={probes.values[state.probe].u} />
    <FlowControls><OptimizerFlowSelect name="Sign probe u" value={state.probe} onChange={value => update('probe', Number(value))} options={probes.values.map((row, i) => [i, optimizerVector(row.u)])} /></FlowControls>
  </FlowLab>;
}
const sampleDefaults = Object.freeze({
  inputs: [3, 1],
  probabilities: [.25, .6],
  labels: [1, 0],
  example: 0
});
export function SampledCurvatureFlowLab() {
  const [sample, update, reset, token, setSample] = useLabState(sampleDefaults);
  const enumeration = useMemo(() => sampledCurvature(sample.inputs, sample.probabilities, sample.labels), [sample]);
  const example = sample.example;
  const edit = (name, value) => setSample(previous => ({
    ...previous,
    [name]: previous[name].map((old, i) => i === example ? value : old)
  }));
  const derivatives = sample.inputs.map((x, i) => x * (sample.probabilities[i] - sample.labels[i]));
  return <FlowLab id="optimizer-sampled-example" label="Change the examples and compare the sampled expectation with real-label gradients">
    <SampledBatchDrawing inputs={sample.inputs} probabilities={sample.probabilities} labels={sample.labels} />
    <FlowControls>
      <OptimizerFlowSelect name="Example to edit" value={example} onChange={value => update('example', Number(value))} options={[[0, 'Example 1'], [1, 'Example 2']]} />
      <OptimizerFlowNumber name={`Feature x, example ${example + 1}`} value={sample.inputs[example]} min={-5} max={5} resetToken={token} onChange={value => edit('inputs', value)} />
      <OptimizerFlowNumber name={`Probability p, example ${example + 1}`} value={sample.probabilities[example]} min={.01} max={.99} resetToken={token} onChange={value => edit('probabilities', value)} />
      <OptimizerFlowSelect name={`Real label, example ${example + 1}`} value={sample.labels[example]} onChange={value => edit('labels', Number(value))} options={[[0, 'Class 0'], [1, 'Class 1']]} />
    </FlowControls>
    <LabActions onReset={reset} resetLabel="Reset both examples" />
    <OptimizerSignedRulers label="The real-label derivatives are a separate calculation" description={`Real-label derivatives ${derivatives.join(', ')}; their mean ${(derivatives[0] + derivatives[1]) / 2}. The sampled expectation above depends on the features and probabilities, not on these labels.`} rows={sample.inputs.map((x, i) => ({
      name: `example ${i + 1}; real label ${sample.labels[i]}`,
      points: [{
        name: 'x(p − y)',
        value: derivatives[i],
        role: 'derivative'
      }]
    }))} />
    <FlowReadout>The batch-scaled sampled expectation is <strong>{f(enumeration.expectation, 8)}</strong>, equal to the analytic mean curvature <strong>{f(enumeration.exact, 8)}</strong>; without N it would be <strong>{f(enumeration.expectation / 2, 8)}</strong>. The real-label mean gradient squared is <strong>{f(enumeration.trueSquare, 8)}</strong>.</FlowReadout>
  </FlowLab>;
}
const globalDefaults = Object.freeze({
  gradients: [-1, 2],
  displacements: [-.5, -.25],
  coordinate: 0
});
export function ProdigyGlobalFlowLab() {
  const [global, update, reset, token, setGlobal] = useLabState(globalDefaults);
  const coordinate = global.coordinate;
  const sum = global.gradients.reduce((total, value, i) => total + value * global.displacements[i], 0),
    absolute = global.gradients.reduce((total, value, i) => total + Math.abs(value * global.displacements[i]), 0);
  const edit = (key, value) => setGlobal(previous => ({
    ...previous,
    [key]: previous[key].map((old, i) => i === coordinate ? value : old)
  }));
  return <FlowLab id="optimizer-prodigy-global" label="Keep signed contributions until the global sum">
    <ProdigyGlobalDrawing gradients={global.gradients} displacements={global.displacements} />
    <FlowControls>
      <OptimizerFlowSelect name="Coordinate to edit" value={coordinate} onChange={value => update('coordinate', Number(value))} options={[[0, 'Coordinate 1'], [1, 'Coordinate 2']]} />
      <OptimizerFlowNumber name={`Gradient g, coordinate ${coordinate + 1}`} value={global.gradients[coordinate]} min={-5} max={5} resetToken={token} onChange={value => edit('gradients', value)} />
      <OptimizerFlowNumber name={`Displacement θ₀ − θ, coordinate ${coordinate + 1}`} value={global.displacements[coordinate]} min={-5} max={5} resetToken={token} onChange={value => edit('displacements', value)} />
    </FlowControls>
    <FlowReadout>The signed dot product is <strong>{f(sum, 6)}</strong>; taking absolute values first would give <strong>{f(absolute, 6)}</strong>, a different statistic.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset both coordinates" />
  </FlowLab>;
}
const prodigyDefaults = Object.freeze({
  initial: 1,
  target: -2,
  distance: .01,
  rate: .3,
  steps: 12
});
export function ProdigyWorkedFlowFigure() {
  const rows = prodigyTrace(0, 3, .01, 1, 12).rows;
  return <><OptimizerTraceDrawing label="The worked adapting scale includes its overshoot" description="Paper Algorithm 4 on the quadratic with initial value 0, target 3, d=0.01, γ=1 and 12 updates; every computed parameter is plotted." series={[{
      name: 'calculated θ',
      points: [[0, 0], ...rows.map(row => [row.step, row.after])]
    }, {
      name: 'objective target a=3',
      role: 'input',
      dashed: true,
      points: [[0, 3], [12, 3]]
    }]} /><OptimizerTable caption="Worked trace: the scale used now and the scale stored for the next update" headers={['Update', 'θ after', 'Loss', 'd now', 'd next']} rows={rows.map(row => [row.step, f(row.after, 7), f(row.loss, 7), f(row.distance_used, 8), f(row.distance_next, 8)])} /></>;
}
export function ProdigyFlowLab() {
  const [settings, update, reset, token] = useLabState(prodigyDefaults);
  const [pin, setPin] = useState(null);
  const result = useMemo(() => prodigyTrace(settings.initial, settings.target, settings.distance, settings.rate, settings.steps), [settings]);
  const field = (key, name, min, max, integer = false) => <OptimizerFlowNumber name={name} value={settings[key]} min={min} max={max} integer={integer} resetToken={token} onChange={value => update(key, value)} />;
  const final = result.rows.at(-1)?.after ?? settings.initial,
    firstIncrease = result.rows.find(row => row.distance_next > row.distance_used + 1e-15)?.step;
  return <FlowLab id="optimizer-prodigy-objective" label="Change the objective, the initial scale and the multiplier">
    <OptimizerTraceDrawing label="The current objective and adapting state produce the whole trajectory" description={`Initial value ${settings.initial}, target ${settings.target}, initial d ${settings.distance}, γ ${settings.rate}, ${settings.steps} updates. Only finite states are plotted; the target enters only through the gradient.`} series={[{
      name: 'calculated θ',
      points: [[0, settings.initial], ...result.rows.map(row => [row.step, row.after])]
    }, {
      name: 'objective target a',
      role: 'input',
      dashed: true,
      points: [[0, settings.target], [settings.steps, settings.target]]
    }]} />
    <FlowControls>{field('initial', 'Initial weight θ₀', -5, 5)}{field('target', 'Target a', -5, 5)}{field('distance', 'Initial scale d₀', 1e-6, .1)}{field('rate', 'Multiplier γ', .1, 1)}{field('steps', 'Number of updates', 1, 24, true)}</FlowControls>
    {/* Pin/Reset sit between the fields and the readout, within one screen of the drawing above and of the table or drawing below. */}
    <LabActions compact onPin={() => setPin({
      settings: {
        ...settings
      },
      final
    })} pinLabel="Pin this Prodigy case" onReset={() => {
      reset();
      setPin(null);
    }} resetLabel="Reset this Prodigy case" pinned={pin && <>Pinned θ₀ {f(pin.settings.initial)}, a {f(pin.settings.target)}, d₀ {f(pin.settings.distance, 8)} and γ {f(pin.settings.rate)} ended at <strong>{f(pin.final, 7)}</strong>; current minus pinned is <strong>{f(final - pin.final, 7)}</strong>.</>} />
    <FlowReadout>{result.stopped ? <>Nonfinite at update {result.stopped}. </> : null}Final θ <strong>{f(final, 7)}</strong>; d first grows after update <strong>{firstIncrease ?? 'none'}</strong>.</FlowReadout>
    <OptimizerTable caption="Every finite state of the current recurrence" headers={['Update', 'θ before', 'g', 'θ after', 'Loss', 'd now', 'd next', 'r', '‖s‖₁']} excerpt={12} rows={result.rows.map(row => [row.step, ...['before', 'gradient', 'after', 'loss', 'distance_used', 'distance_next'].map(key => f(row[key], 8)), optimizerScientific(row.numerator, 6), optimizerScientific(row.denominator, 6)])} />
  </FlowLab>;
}
export function ScheduleFreeWorkedFlowFigure() {
  const rows = scheduleFreeTrace(2, 0, [1, -1, .5, -.5], .9, .2);
  return <><ScheduleFreePointsDrawing row={rows[2]} /><ScheduleFreeCircuitDrawing row={rows[2]} /></>;
}
const averagingDefaults = Object.freeze({
  initial: -1,
  target: 1,
  rate: .2,
  beta: .9,
  perturbed: true
});
const averagingNoise = [-.5, .5, 1, -1];
export function ScheduleFreeFlowLab() {
  const [settings, update, reset, token] = useLabState(averagingDefaults);
  const noise = settings.perturbed ? averagingNoise : [0, 0, 0, 0];
  const rows = useMemo(() => scheduleFreeTrace(settings.initial, settings.target, noise, settings.beta, settings.rate), [settings]);
  const row = rows.at(-1);
  const field = (key, name, min, max) => <OptimizerFlowNumber name={name} value={settings[key]} min={min} max={max} resetToken={token} onChange={value => update(key, value)} />;
  return <FlowLab id="optimizer-averaging-objective" label="Change the objective, the interpolation and the rate">
    <ScheduleFreePointsDrawing row={row} />
    <FlowControls>{field('initial', 'Start x = z', -5, 5)}{field('target', 'Target a', -5, 5)}{field('beta', 'Interpolation β', 0, 1)}{field('rate', 'Rate η', 0, .4)}<FlowChoice label="Perturbations" value={settings.perturbed} onChange={value => update('perturbed', value)} options={[[true, '−.5, .5, 1, −1'], [false, 'none']]} /></FlowControls>
    <FlowReadout>Update 4: y <strong>{f(row.training, 7)}</strong>, z <strong>{f(row.oldFast, 7)}</strong> → <strong>{f(row.fast, 7)}</strong>, average x <strong>{f(row.average, 7)}</strong>.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the objective and rates" />
    <OptimizerTable caption="Same objective, rate and perturbations; only β changes" headers={['β', 'Final x', 'Loss at x']} rows={[0, settings.beta, 1].map((beta, i) => {
      const end = scheduleFreeTrace(settings.initial, settings.target, noise, beta, settings.rate).at(-1);
      return [i === 1 ? `${f(beta)} (current)` : f(beta), f(end.average, 7), f(end.loss, 7)];
    })} />
  </FlowLab>;
}
const perturbationDefaults = Object.freeze({
  noise: [-.5, .5, 1, -1],
  selected: 2
});
// Fixed start −1, target 1, β 0.9 and η 0.2; only the perturbation sequence changes.
export function ScheduleFreeSequenceFlowLab() {
  const [state, update, reset, token, setState] = useLabState(perturbationDefaults);
  const [pin, setPin] = useState(null);
  const rows = useMemo(() => scheduleFreeTrace(-1, 1, state.noise, .9, .2), [state.noise]);
  const selected = Math.min(state.selected, rows.length - 1),
    row = rows[selected];
  return <FlowLab id="optimizer-averaging-perturbation" label="Edit the perturbation sequence and follow all three points">
    <OptimizerTraceDrawing label="Average x, fast z and gradient point y after each update" description={`Start −1, target 1, β 0.9, η 0.2, perturbations ${state.noise.join(', ')}. x after each update: ${rows.map(current => current.average).join(', ')}; z: ${rows.map(current => current.fast).join(', ')}.`} yLabel="parameter location" series={[{
      name: 'average x',
      points: [[0, -1], ...rows.map(current => [current.step, current.average])]
    }, {
      name: 'fast z',
      dashed: true,
      points: [[0, -1], ...rows.map(current => [current.step, current.fast])]
    }, {
      name: 'next gradient point y',
      dash: '1 3',
      points: [[0, -1], ...rows.map(current => [current.step, current.nextTraining])]
    }]} xTicks={[0, rows.length]} />
    <FlowControls>
      <OptimizerFlowSelect name="Update to edit" value={selected} onChange={value => update('selected', Number(value))} options={rows.map((current, i) => [i, `Update ${current.step}`])} />
      <OptimizerFlowNumber name={`Perturbation at update ${selected + 1}`} value={state.noise[selected]} min={-2} max={2} resetToken={token} onChange={value => setState(previous => ({
        ...previous,
        noise: previous.noise.map((old, i) => i === selected ? value : old)
      }))} />
    </FlowControls>
    <div className="optimizer-flow-actions"><button type="button" disabled={rows.length >= 12} onClick={() => setState(previous => ({
        noise: [...previous.noise, 0],
        selected: previous.noise.length
      }))}>Append a zero perturbation</button><button type="button" disabled={rows.length <= 1} onClick={() => setState(previous => ({
        noise: previous.noise.filter((_, i) => i !== selected),
        selected: Math.max(0, selected - 1)
      }))}>Remove update {selected + 1}</button></div>
    {/* Pin/Reset sit between the fields and the readout, within one screen of the drawing above and of the table or drawing below. */}
    <LabActions compact onPin={() => setPin({
      noise: [...state.noise],
      final: rows.at(-1).average
    })} pinLabel="Pin this sequence" onReset={() => {
      reset();
      setPin(null);
    }} resetLabel="Reset the sequence" pinned={pin && <>Pinned perturbations {optimizerVector(pin.noise, 4)} gave x=<strong>{f(pin.final, 7)}</strong>; current minus pinned is <strong>{f(rows.at(-1).average - pin.final, 7)}</strong>.</>} />
    <FlowReadout>Update {row.step}: gradient <strong>{f(row.training - 1, 7)}</strong> + perturbation <strong>{f(state.noise[selected])}</strong> = <strong>{f(row.gradient, 7)}</strong>; final x <strong>{f(rows.at(-1).average, 7)}</strong> after {rows.length} updates.</FlowReadout>
    <OptimizerTable caption="Every update of the current sequence" headers={['Update', 'y', 'g', 'Next z', 'Next x', 'Next y', 'Coefficient']} rows={rows.map(current => [current.step, ...['training', 'gradient', 'fast', 'average', 'nextTraining', 'coefficient'].map(key => f(current[key], 7))])} />
  </FlowLab>;
}
const warmupDefaults = Object.freeze({
  rates: [.1, .2, .3],
  index: 0
});
export function ScheduleFreeWarmupFlowLab() {
  const [state, update, reset, token, setState] = useLabState(warmupDefaults);
  const total = state.rates.reduce((sum, value) => sum + value ** 2, 0);
  return <FlowLab id="optimizer-averaging-weights" label="Squared rates set the averaging weights">
    <ScheduleFreeWarmupDrawing rates={state.rates} />
    <FlowControls>
      <OptimizerFlowSelect name="Update to edit" value={state.index} onChange={value => update('index', Number(value))} options={state.rates.map((_, i) => [i, `Update ${i + 1}`])} />
      <OptimizerFlowNumber name={`Rate η at update ${state.index + 1}`} value={state.rates[state.index]} min={0} max={1} resetToken={token} onChange={value => setState(previous => ({
        ...previous,
        rates: previous.rates.map((old, i) => i === previous.index ? value : old)
      }))} />
    </FlowControls>
    <FlowReadout>{total > 0 ? <>Final weights are <strong>{optimizerVector(state.rates.map(value => value ** 2 / total), 7)}</strong>; each insertion coefficient divides by the sum of squared rates available at that update.</> : <>All rates are zero: no normalized weight exists, and an implementation keeps its previous average.</>}</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the rates" />
  </FlowLab>;
}
const payloadDefaults = Object.freeze({
  billions: 70,
  buffers: 2,
  bytes: 4
});
const allocationsFor = (billions, buffers, bytes, ranks, shard) => [['Model weights', billions * 1e9 * 2, shard === 'all'], ['Gradients', billions * 1e9 * 4, shard === 'all'], ['Optimizer buffers', billions * 1e9 * buffers * bytes, shard !== 'none']].map(([name, total, sharded]) => ({
  name,
  total,
  sharded,
  local: total / (sharded ? ranks : 1)
}));
export function OptimizerPayloadFlowLab() {
  const [settings, update, reset, token] = useLabState(payloadDefaults);
  const allocations = allocationsFor(settings.billions, settings.buffers, settings.bytes, 1, 'none');
  const choice = (key, name, options) => <OptimizerFlowSelect name={name} value={settings[key]} options={options} onChange={value => update(key, Number(value))} />;
  return <FlowLab id="optimizer-memory-payload" label="Count parameter-sized buffers with their entry width">
    <OptimizerMemoryDrawing allocations={allocations} ranks={1} global />
    <FlowControls>
      <OptimizerFlowNumber name="Parameters, billions" value={settings.billions} min={.001} max={1000} resetToken={token} onChange={value => update('billions', value)} />
      {choice('buffers', 'Optimizer buffers', [[1, '1: Lion'], [2, '2: AdamW, Sophia'], [3, '3: readable Schedule-Free'], [4, '4: paper Prodigy']])}
      {choice('bytes', 'Bytes per buffer entry', [[2, '2: BF16'], [4, '4: FP32'], [8, '8: float64']])}
    </FlowControls>
    <LabActions onReset={reset} resetLabel="Reset the payload" />
    <FlowReadout>The global optimizer-buffer payload is <strong>{f(settings.billions * settings.buffers * settings.bytes, 3)} GB</strong>, separate from the BF16 weights and FP32 gradients. No activation, workspace or master-copy size is included.</FlowReadout>
  </FlowLab>;
}
const ownershipDefaults = Object.freeze({
  ranks: 8,
  shard: 'moments'
});
// Fixed payload: 70 billion parameters, BF16 weights, FP32 gradients and two FP32 moments.
export function OptimizerOwnershipFlowLab() {
  const [settings, update, reset, token] = useLabState(ownershipDefaults);
  const allocations = allocationsFor(70, 2, 4, settings.ranks, settings.shard),
    total = allocations.reduce((sum, row) => sum + row.local, 0);
  return <FlowLab id="optimizer-memory-ownership" label="Divide only the arrays that have distributed owners">
    <OptimizerMemoryDrawing allocations={allocations} ranks={settings.ranks} />
    <FlowControls>
      <OptimizerFlowNumber name="Sharding ranks" value={settings.ranks} min={1} max={128} integer resetToken={token} onChange={value => update('ranks', value)} />
      <OptimizerFlowSelect name="Arrays evenly sharded" value={settings.shard} onChange={value => update('shard', value)} options={[['none', 'None (all replicated)'], ['moments', 'Optimizer buffers'], ['all', 'All three arrays']]} />
    </FlowControls>
    <FlowReadout>The listed one-rank sum is <strong>{f(total / 1e9, 3)} GB</strong> ({f(total / 2 ** 30, 3)} GiB); replicated arrays stay whole as the rank count changes.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the ownership" />
    <OptimizerTable caption="Global and one-rank payload" headers={['Array', 'Global GB', 'Per-rank GB', 'Per-rank GiB']} rows={allocations.map(row => [row.name, f(row.total / 1e9, 3), f(row.local / 1e9, 3), f(row.local / 2 ** 30, 3)])} />
  </FlowLab>;
}
const shapeDefaults = Object.freeze({
  rows: 4096,
  columns: 4096
});
export function OptimizerFactorFlowLab() {
  const [settings, update, reset, token] = useLabState(shapeDefaults);
  return <FlowLab id="optimizer-memory-factors" label="Compare dense entries with row and column factor lengths">
    <OptimizerFactorShapeDrawing rows={settings.rows} columns={settings.columns} />
    <FlowControls>
      <OptimizerFlowNumber name="Rows n" value={settings.rows} min={1} max={16384} integer resetToken={token} onChange={value => update('rows', value)} />
      <OptimizerFlowNumber name="Columns m" value={settings.columns} min={1} max={16384} integer resetToken={token} onChange={value => update('columns', value)} />
    </FlowControls>
    <FlowReadout>A dense FP32 second moment needs <strong>{optimizerCount(4 * settings.rows * settings.columns)} bytes</strong>; its two factor vectors need <strong>{optimizerCount(4 * (settings.rows + settings.columns))} bytes</strong>. This counts these arrays only.</FlowReadout>
    <LabActions onReset={reset} resetLabel="Reset the shape" />
  </FlowLab>;
}
