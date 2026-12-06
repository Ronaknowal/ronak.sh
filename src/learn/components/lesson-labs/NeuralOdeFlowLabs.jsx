import { useMemo, useState, useId, useEffect } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout, flowNumber as number } from './LessonFlow.jsx';
import { linearOdeComparison, scalarOdeGradient } from '../../data/neural-ode-models.js';
import { adaptiveFlow, observedFlow } from '../../data/neural-ode-flow-models.js';
import { OdePlane, OdeArray, OdeOperation, OdeWire, OdeCoordinates, OdeTable,
  OdeLiftDrawing, OdeObservationPlot, OdeObservationEvents, odeFlowRoles } from './NeuralOdeFlowFigures.jsx';

// Every investigation owns its case: a control here never changes another section's drawing.
const fixedDefault = { matrix: [[0, -1], [1, 0]], initial: [.6, .8], endpoint: 1.2,
  intervals: 8, method: 'rk4', selected: 0, probe: 0 };
const adaptiveDefault = { rates: [-2, -50], initial: [1, .3], endpoint: .4,
  relative: .01, absolute: .0001, selected: 0 };
const gradientDefault = { rate: .3, initial: .8, target: 1, endpoint: .7, intervals: 3, method: 'euler' };
const liftDefault = { points: [-2, 0, 1], endpoint: .4, threshold: .5 };
const observationDefault = { events: [{ time: .1, value: 1 }, { time: .7, value: -1 },
  { time: 1.4, value: .5 }], decay: .5, mixing: .3, query: 1.6, omit: -1 };
const clone = value => JSON.parse(JSON.stringify(value));

function useCase(initial, calculate) {
  const [fixture, setFixture] = useState(() => clone(initial));
  const [pinned, setPinned] = useState(null);
  const [resetEpoch, setResetEpoch] = useState(0);
  const [error, setError] = useState('');
  const result = useMemo(() => calculate(fixture), [fixture, calculate]);
  const change = update => {
    const next = typeof update === 'function' ? update(fixture) : { ...fixture, ...update };
    try {
      calculate(next);
      setFixture(next);
      setError('');
      return true;
    } catch (failure) { setError(failure.message); return false; }
  };
  const reset = () => {
    setFixture(clone(initial));
    setError('');
    setResetEpoch(epoch => epoch + 1);
  };
  const restore = () => {
    if (!pinned) return;
    setFixture(clone(pinned));
    setError('');
    setResetEpoch(epoch => epoch + 1);
  };
  return { fixture, change, result, pinned, resetEpoch, error,
    reset, restore, pin: () => setPinned(clone(fixture)), reject: setError };
}

const calculateFixed = fixture => linearOdeComparison(fixture.matrix, fixture.initial,
  fixture.endpoint, fixture.intervals, fixture.method);
const calculateAdaptive = fixture => adaptiveFlow(fixture);
const calculateGradient = fixture => scalarOdeGradient(fixture.rate, fixture.initial,
  fixture.target, fixture.endpoint, fixture.intervals, fixture.method);
const calculateLift = fixture => ({ heights: fixture.points.map(value => fixture.endpoint * value * value) });
const calculateObservations = fixture => observedFlow(fixture);

// Kept for compatibility with older imports; each lab now holds its own state.
export function OdeFlowContexts({ children }) {
  return children;
}

export function OdeSelect({ label, value, onChange, options }) {
  const id = useId();
  return <label className="ode-flow-select" htmlFor={id}><span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
    </select>
  </label>;
}

export function OdeNumber({ label, value, onChange, min, max, integer = false,
  epoch = 0, reject }) {
  const id = useId();
  const errorId = `${id}-error`;
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value, epoch]);
  return <label className="ode-flow-number" htmlFor={id}><span>{label}</span>
    <input id={id} type="text" inputMode={integer ? 'numeric' : 'decimal'} value={draft}
      aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}
      onChange={event => {
        const next = event.target.value;
        setDraft(next);
        const parsed = Number(next);
        if (!next.trim() || !Number.isFinite(parsed) || parsed < min || parsed > max ||
            (integer && !Number.isInteger(parsed))) {
          const message = `Use ${integer ? 'an integer' : 'a number'} from ${number(min)} to ${number(max)}. The last valid result stays shown.`;
          setError(message);
          reject?.(message);
          return;
        }
        const accepted = onChange(parsed);
        setError(accepted === false ? 'This edit cannot form a valid case. The last valid result stays shown.' : '');
      }} />
    {error && <span id={errorId} role="alert">{error}</span>}
  </label>;
}

export function OdeFixtureActions({ context, children }) {
  const { pin, reset, restore, pinned, error } = context;
  return <>
    <div className="ode-flow-actions">
      {children}
      <button type="button" onClick={pin}>Pin this case</button>
      <button type="button" onClick={reset}>Reset this case</button>
      {pinned && <button type="button" onClick={restore}>Restore pinned case</button>}
    </div>
    {error && <p role="alert">{error}</p>}
  </>;
}

function FixedLab({ label, context, stages = false, children }) {
  const { fixture, result, pinned } = context;
  const baseline = pinned ? calculateFixed(pinned) : null;
  const stageRow = stages ? result.stages[Math.min(fixture.selected, fixture.intervals - 1)] : null;
  const probeIndex = stageRow ? Math.min(fixture.probe, stageRow.length - 1) : 0;
  const probeStage = stageRow ? { ...stageRow[probeIndex], index: probeIndex } : null;
  return <FlowLab label={label}>
    <OdePlane matrix={fixture.matrix} initial={fixture.initial} endpoint={fixture.endpoint}
      steps={fixture.intervals} method={fixture.method}
      stageIndex={stages ? fixture.selected : null} probe={fixture.probe} live />
    <FlowControls>{children}</FlowControls>
    <OdeFixtureActions context={context} />
    <FlowReadout>At depth {number(fixture.endpoint)}, {fixture.method === 'rk4' ? 'classical RK4' : 'Euler'} reaches
      {' '}({result.endpoint.map(value => number(value)).join(', ')}), using {result.nfe} rate evaluations.
      {' '}The exact linear endpoint is ({result.exact.map(value => number(value)).join(', ')}),
      {' '}with endpoint error {number(result.error, 9)}.
      {baseline && <> The pinned case has endpoint error {number(baseline.error, 9)}.</>}
      {probeStage && <> The thick orange probe is evaluation {probeStage.index + 1} at clock {number(probeStage.time)}, state
        {' '}({probeStage.state.map(value => number(value)).join(', ')}), rate ({probeStage.derivative.map(value => number(value)).join(', ')});
        {' '}it is not an accepted step.</>}
    </FlowReadout>
  </FlowLab>;
}

const coefficientNames = [['0', 'x rate from x'], ['1', 'x rate from y'], ['2', 'y rate from x'], ['3', 'y rate from y']];

export function OdeFixedFieldLab() {
  const context = useCase(fixedDefault, calculateFixed);
  const { fixture, change, resetEpoch, reject } = context;
  const [entry, setEntry] = useState(0);
  const [coordinate, setCoordinate] = useState(0);
  const row = Math.floor(entry / 2);
  const column = entry % 2;
  return <FixedLab label="Change a field coefficient or the starting state" context={context}>
    <OdeSelect label="Field coefficient" value={entry} onChange={value => setEntry(Number(value))}
      options={coefficientNames} />
    <OdeNumber key={`m${entry}`} label="Coefficient value (−4 to 4)" value={fixture.matrix[row][column]}
      min={-4} max={4} epoch={resetEpoch} reject={reject}
      onChange={value => change({ matrix: fixture.matrix.map((values, index) => index === row
        ? values.map((old, place) => place === column ? value : old) : values) })} />
    <OdeSelect label="Starting coordinate" value={coordinate} onChange={value => setCoordinate(Number(value))}
      options={[['0', 'x'], ['1', 'y']]} />
    <OdeNumber key={`s${coordinate}`} label="Starting value (−2 to 2)" value={fixture.initial[coordinate]} min={-2} max={2}
      epoch={resetEpoch} reject={reject} onChange={value => change({
        initial: fixture.initial.map((old, index) => index === coordinate ? value : old) })} />
  </FixedLab>;
}

export function OdeFixedResolutionLab() {
  const context = useCase(fixedDefault, calculateFixed);
  const { fixture, change } = context;
  return <FixedLab label="Change depth, interval count and method" context={context}>
    <FlowSlider name="Final depth T" value={fixture.endpoint} min={0} max={3} step={.05}
      onChange={endpoint => change({ endpoint })} />
    <FlowSlider name="Accepted intervals" value={fixture.intervals} min={1} max={128} step={1}
      onChange={intervals => change({ intervals })} />
    <OdeSelect label="Numerical method" value={fixture.method} onChange={method => change({ method })}
      options={[['euler', 'Euler (1 rate)'], ['rk4', 'RK4 (4 rates)']]} />
  </FixedLab>;
}

export function OdeFixedStageLab() {
  const context = useCase(fixedDefault, calculateFixed);
  const { fixture, change } = context;
  const probes = fixture.method === 'rk4' ? 4 : 1;
  return <FixedLab label="Inspect one accepted interval and one of its probes" context={context} stages>
    <FlowSlider name="Accepted interval (from 0)" min={0} max={fixture.intervals - 1} step={1}
      value={Math.min(fixture.selected, fixture.intervals - 1)} onChange={selected => change({ selected })} />
    <FlowSlider name="Rate evaluation (from 1)" min={1} max={probes} step={1}
      value={Math.min(fixture.probe + 1, probes)} onChange={probe => change({ probe: probe - 1 })} />
  </FixedLab>;
}

function AdaptiveLab({ label, context, inspect = false, firstAttempt = false, children }) {
  const { fixture, result } = context;
  const baseline = context.pinned ? calculateAdaptive(context.pinned) : null;
  const selected = firstAttempt ? 0 : Math.min(fixture.selected, Math.max(0, result.attempts.length - 1));
  const attempt = result.attempts[selected];
  const focus = inspect || firstAttempt;
  const endpointError = Math.max(...result.endpoint.map((value, index) => Math.abs(value - result.exact[index])));
  const first = Math.max(0, selected - 5);
  const window = result.attempts.slice(first, selected + 6);
  const bar = ratio => 100 * Math.min(2, ratio) / 2;
  return <FlowLab label={label}>
    <figure aria-label="Every accepted state is plotted against its actual clock; rejected attempts are not appended to the state path.">
      {inspect && attempt && <p>Amber lines mark the selected attempt's start (dashed) and proposed end (dotted). Bars below: cyan accepted, orange rejected, capped at r = 2; the amber outline is the selected attempt.</p>}
      {firstAttempt && attempt && <p>Amber lines mark the first attempt's start (dashed) and proposed end (dotted). Bars below show the error ratios of the first six attempts: cyan accepted, orange rejected, capped at r = 2; the amber outline is attempt 0.</p>}
      <OdeCoordinates series={fixture.initial.map((_, coordinate) => ({
        label: `accepted coordinate ${coordinate + 1}`, dashed: coordinate === 1,
        color: coordinate === 0 ? odeFlowRoles.input : odeFlowRoles.computed,
        values: result.trace.map(row => [row.time, row.state[coordinate]]),
      }))} xDomain={[0, Math.max(.001, fixture.endpoint)]}>
        {focus && attempt ? ({ x }) => <>
          <path d={`M${x(attempt.time)} 30 V245`} stroke={odeFlowRoles.parameter} strokeDasharray="4 3" strokeWidth="2" />
          <path d={`M${x(Math.min(fixture.endpoint, attempt.time + attempt.step))} 30 V245`} stroke={odeFlowRoles.parameter} strokeDasharray="1 4" strokeWidth="2" />
        </> : undefined}
      </OdeCoordinates>
      {focus && attempt && <svg className="ode-flow-scene" viewBox="0 0 360 180" role="img"
        aria-label={`Error ratios of attempts ${first} to ${first + window.length - 1}: ${window.map((row, index) => `${first + index} ${number(row.ratio, 3)} ${row.accepted ? 'accepted' : 'rejected'}`).join(', ')}.`}>
        <text x="4" y="16">error ratio r of nearby attempts</text>
        <path d="M40 130 H356" />
        <path d={`M40 ${130 - bar(1)} H356`} stroke={odeFlowRoles.parameter} strokeDasharray="5 4" />
        <text x="34" y={134 - bar(1)} textAnchor="end" fill={odeFlowRoles.parameter}>r=1</text>
        {window.map((row, index) => <g key={index}>
          <rect x={44 + 28 * index} y={130 - bar(row.ratio)} width="20" height={Math.max(1, bar(row.ratio))}
            fill={row.accepted ? odeFlowRoles.input : odeFlowRoles.derivative}
            stroke={first + index === selected ? odeFlowRoles.parameter : 'none'} strokeWidth="3" />
          <text x={54 + 28 * index} y="152" textAnchor="middle" className="ode-flow-small-text">{first + index}</text>
        </g>)}
        <text x="198" y="170" textAnchor="middle" className="ode-flow-small-text">attempt number</text>
      </svg>}
    </figure>
    <FlowControls>{children}</FlowControls>
    <OdeFixtureActions context={context} />
    <FlowReadout>{inspect && attempt ? <>Attempt {selected} of {result.attempts.length}: clock {number(attempt.time)}, h = {number(attempt.step)},
      {' '}ratio {number(attempt.ratio)}, {attempt.accepted ? 'accepted: it advances the state' : 'rejected: state and clock stay put'}.
      {' '}The solve to depth {number(fixture.endpoint)} spends {result.nfe} rate evaluations.</> : <>At depth {number(fixture.endpoint)}, the solve uses {result.accepted} accepted and
      {' '}{result.rejected} rejected attempts, {result.nfe} rate evaluations. Its endpoint is
      {' '}({result.endpoint.map(value => number(value)).join(', ')}); exact is
      {' '}({result.exact.map(value => number(value)).join(', ')}), so the largest endpoint error is {number(endpointError, 9)}.
      {firstAttempt && attempt && <> Attempt 0 tries h = {number(attempt.step)} from the start: scales
        {' '}({attempt.scales.map(value => number(value, 6)).join(', ')}), normalized error ratio {number(attempt.ratio)},
        {' '}{attempt.accepted ? 'accepted' : 'rejected'}.</>}</>}
      {baseline && <> The pinned case reaches ({baseline.endpoint.map(value => number(value)).join(', ')})
        {' '}using {baseline.nfe} rate evaluations.</>}
    </FlowReadout>
    {inspect && attempt && <>
      <OdeTable caption={`Attempt ${selected}: candidate arithmetic`} role="computed"
        columns={['quantity', 'coordinate 1', 'coordinate 2']}
        rows={[['state before', attempt.before], ['Euler candidate', attempt.euler], ['Heun candidate', attempt.heun],
          ['error scale', attempt.scales], ['scaled Heun − Euler', attempt.standardized]]
          .map(([head, values]) => ({ head, cells: values.map(value => number(value)) }))} />
    </>}
  </FlowLab>;
}

export function OdeAdaptiveCaseLab() {
  const context = useCase(adaptiveDefault, calculateAdaptive);
  const { fixture, change, resetEpoch, reject } = context;
  const [rateCoordinate, setRateCoordinate] = useState(0);
  const [startCoordinate, setStartCoordinate] = useState(0);
  return <AdaptiveLab label="Change one decay rate or one starting value" context={context}>
    <OdeSelect label="Decay coordinate" value={rateCoordinate} onChange={value => setRateCoordinate(Number(value))}
      options={[['0', 'coordinate 1'], ['1', 'coordinate 2']]} />
    <OdeNumber key={`r${rateCoordinate}`} label="Rate (−150 to 0)" value={fixture.rates[rateCoordinate]} min={-150} max={0}
      epoch={resetEpoch} reject={reject} onChange={value => change({ rates: fixture.rates.map((old, index) => index === rateCoordinate ? value : old) })} />
    <OdeSelect label="Starting coordinate" value={startCoordinate} onChange={value => setStartCoordinate(Number(value))}
      options={[['0', 'coordinate 1'], ['1', 'coordinate 2']]} />
    <OdeNumber key={`i${startCoordinate}`} label="Starting value (−2 to 2)" value={fixture.initial[startCoordinate]} min={-2} max={2}
      epoch={resetEpoch} reject={reject} onChange={value => change({ initial: fixture.initial.map((old, index) => index === startCoordinate ? value : old) })} />
  </AdaptiveLab>;
}

export function OdeAdaptiveTolerancesLab() {
  const context = useCase(adaptiveDefault, calculateAdaptive);
  const { fixture, change } = context;
  return <AdaptiveLab label="Change the relative and absolute allowances" context={context} firstAttempt>
    <FlowSlider name="Relative tolerance" min={.001} max={.05} step={.001} value={fixture.relative}
      onChange={relative => change({ relative })} />
    <FlowSlider name="Absolute tolerance" min={.00001} max={.005} step={.00001} value={fixture.absolute}
      onChange={absolute => change({ absolute })} />
  </AdaptiveLab>;
}

export function OdeAdaptiveInspectLab() {
  const context = useCase(adaptiveDefault, calculateAdaptive);
  const { fixture, change, result } = context;
  return <AdaptiveLab label="Inspect any attempted move" context={context} inspect>
    <FlowSlider name="Final depth" min={0} max={1} step={.01} value={fixture.endpoint}
      onChange={endpoint => change({ endpoint })} />
    <FlowSlider name="Attempt (from 0)" min={0} max={Math.max(0, result.attempts.length - 1)} step={1}
      value={Math.min(fixture.selected, Math.max(0, result.attempts.length - 1))} onChange={selected => change({ selected })} />
  </AdaptiveLab>;
}

function GradientLab({ label, context, children }) {
  const { fixture, result } = context;
  const baseline = context.pinned ? calculateGradient(context.pinned) : null;
  return <FlowLab label={label}>
    <OdeArray values={[result.gradient, result.centralDifference, result.exactGradient, result.continuousAccumulator]}
      names={['finite-program gradient', 'finite-loss central difference', 'exact continuous gradient', 'continuous backsolve from the finite endpoint']} role="derivative" />
    <OdeOperation name="finite gradient = residual × sensitivity">finite endpoint {number(result.prediction)}:
      {' '}({number(result.prediction)} − {number(fixture.target)}) × {number(result.sensitivity)}</OdeOperation>
    <FlowControls>{children}</FlowControls>
    <OdeFixtureActions context={context} />
    <FlowReadout>The {fixture.method === 'rk4' ? 'classical RK4' : 'Euler'} program (θ = {number(fixture.rate)}, start {number(fixture.initial)}, target {number(fixture.target)},
      {' '}depth {number(fixture.endpoint)}, {fixture.intervals} intervals) has parameter gradient
      {' '}{number(result.gradient, 9)}, checked against its finite loss at {number(result.centralDifference, 9)}.
      {' '}The exact continuous endpoint is {number(result.exactPrediction, 9)},
      {' '}with continuous-loss gradient {number(result.exactGradient, 9)}.
      {' '}The RK4 continuous backsolve starts from the finite endpoint and its own terminal residual;
      {' '}it gives {number(result.continuousAccumulator, 9)}, including both forward-endpoint and backward-solve approximation.
      {baseline && <> The pinned case has finite endpoint {number(baseline.prediction, 9)} and finite-program gradient {number(baseline.gradient, 9)}.</>}
    </FlowReadout>
  </FlowLab>;
}

export function OdeGradientLab() {
  const context = useCase(gradientDefault, calculateGradient);
  const { fixture, change } = context;
  return <GradientLab label="Change the field weight, the initial state or the loss target" context={context}>
    <FlowSlider name="Field weight θ" min={-2} max={1} step={.05} value={fixture.rate} onChange={rate => change({ rate })} />
    <FlowSlider name="Initial state" min={-2} max={2} step={.05} value={fixture.initial} onChange={initial => change({ initial })} />
    <FlowSlider name="Loss target" min={-2} max={2} step={.05} value={fixture.target} onChange={target => change({ target })} />
  </GradientLab>;
}

export function OdeGradientMethodLab() {
  const context = useCase(gradientDefault, calculateGradient);
  const { fixture, change } = context;
  return <GradientLab label="Change the depth, the finite method or the interval count" context={context}>
    <FlowSlider name="Final depth T" min={0} max={2} step={.05} value={fixture.endpoint} onChange={endpoint => change({ endpoint })} />
    <OdeSelect label="Finite method" value={fixture.method} onChange={method => change({ method })}
      options={[['euler', 'Euler'], ['rk4', 'Classical RK4']]} />
    <FlowSlider name="Intervals" min={1} max={64} step={1} value={fixture.intervals}
      onChange={intervals => change({ intervals })} />
  </GradientLab>;
}

export function OdeLiftLab() {
  const context = useCase(liftDefault, calculateLift);
  const { fixture, change, resetEpoch, reject } = context;
  const [selected, setSelected] = useState(0);
  return <FlowLab label="Move a starting point, the depth or the readout threshold in the constructed augmented flow">
    <OdeLiftDrawing points={fixture.points} endpoint={fixture.endpoint} threshold={fixture.threshold} />
    <FlowControls><OdeSelect label="Starting point" value={selected} onChange={value => setSelected(Number(value))}
      options={[['0', 'point 1'], ['1', 'point 2'], ['2', 'point 3']]} />
      <OdeNumber key={selected} label="Horizontal start (−3 to 3)" value={fixture.points[selected]} min={-3} max={3}
        epoch={resetEpoch} reject={reject} onChange={value => change({ points: fixture.points.map((old, index) => index === selected ? value : old) })} />
      <FlowSlider name="Depth T" min={0} max={1} step={.05} value={fixture.endpoint} onChange={endpoint => change({ endpoint })} />
      <FlowSlider name="Height threshold" min={0} max={3} step={.05} value={fixture.threshold} onChange={threshold => change({ threshold })} />
    </FlowControls>
    <OdeFixtureActions context={context} />
    <FlowReadout>The points keep their x positions and reach heights
      {' '}{fixture.points.map(value => number(fixture.endpoint * value * value)).join(', ')}; the strict height rule assigns classes
      {' '}{fixture.points.map(value => Number(fixture.endpoint * value * value > fixture.threshold)).join(', ')}.
      {' '}Moving the threshold changes decisions, not trajectories.
      {context.pinned && <> Pinned heights are {context.pinned.points.map(value => number(context.pinned.endpoint * value * value)).join(', ')}
        {' '}at depth {number(context.pinned.endpoint)} and threshold {number(context.pinned.threshold)}.</>}
    </FlowReadout>
  </FlowLab>;
}

function ObservationLab({ label, context, actions, children }) {
  const { fixture, result } = context;
  const baseline = context.pinned ? calculateObservations(context.pinned) : null;
  return <FlowLab label={label}>
    <figure aria-label="Hidden-state decay between measurements and jumps at each available measurement, with the amber query line.">
      <OdeObservationPlot {...fixture} />
    </figure>
    <FlowControls>{children}</FlowControls>
    <OdeFixtureActions context={context}>{actions}</OdeFixtureActions>
    <FlowReadout>The query at {number(fixture.query)} uses {result.updates.length} available, non-omitted observations
      {' '}and returns hidden state {number(result.state, 9)}. Measurements after the query do not contribute.
      {baseline && <> The pinned case returns {number(baseline.state, 9)} at its query {number(context.pinned.query)}.</>}
    </FlowReadout>
    <OdeObservationEvents {...fixture} />
  </FlowLab>;
}

export function OdeObservationEventsLab() {
  const context = useCase(observationDefault, calculateObservations);
  const { fixture, change, resetEpoch, reject } = context;
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, Math.max(0, fixture.events.length - 1));
  const last = fixture.events.at(-1)?.time ?? 0;
  const actions = <>
    <button type="button" disabled={fixture.events.length >= 8 || last >= 3}
      onClick={() => change({ events: [...fixture.events, { time: Math.min(3, Math.round((last + .2) * 100) / 100), value: 0 }] })}>Add measurement</button>
    <button type="button" disabled={!fixture.events.length} onClick={() => change({
      events: fixture.events.filter((_, i) => i !== index), omit: -1 })}>Remove selected</button>
  </>;
  return <ObservationLab label="Edit, add or remove measurements" context={context} actions={actions}>
    {fixture.events.length ? <>
      <OdeSelect label="Measurement" value={index} onChange={value => setSelected(Number(value))}
        options={fixture.events.map((_, eventIndex) => [String(eventIndex), `event ${eventIndex + 1}`])} />
      <OdeNumber key={`${index}-time`} label="Clock time (0 to 3)" value={fixture.events[index].time} min={0} max={3}
        epoch={resetEpoch} reject={reject} onChange={time => change({ events: fixture.events.map((event, i) => i === index ? { ...event, time } : event) })} />
      <OdeNumber key={`${index}-value`} label="Measured value (−3 to 3)" value={fixture.events[index].value} min={-3} max={3}
        epoch={resetEpoch} reject={reject} onChange={value => change({ events: fixture.events.map((event, i) => i === index ? { ...event, value } : event) })} />
    </> : <p>The history is empty. Add a measurement to edit its clock and value.</p>}
  </ObservationLab>;
}

export function OdeObservationRuleLab() {
  const context = useCase(observationDefault, calculateObservations);
  const { fixture, change } = context;
  return <ObservationLab label="Change decay, query time, mixing weight or omit an update" context={context}>
    <FlowSlider name="Decay coefficient" min={0} max={2} step={.05} value={fixture.decay} onChange={decay => change({ decay })} />
    <FlowSlider name="Query clock" min={0} max={3} step={.05} value={fixture.query} onChange={query => change({ query })} />
    <FlowSlider name="Mixing weight" min={0} max={1} step={.05} value={fixture.mixing} onChange={mixing => change({ mixing })} />
    <OdeSelect label="Omit an update" value={fixture.omit} onChange={value => change({ omit: Number(value) })}
      options={[['-1', 'keep all'], ...fixture.events.map((_, index) => [String(index), `omit event ${index + 1}`])]} />
  </ObservationLab>;
}
