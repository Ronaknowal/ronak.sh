import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowSlider, FlowReadout, flowNumber as number } from './LessonFlow.jsx';
import { OdeSelect, OdeNumber, OdeFixtureActions } from './NeuralOdeFlowLabs.jsx';
import { OdeArray, OdeOperation, OdeWire, OdeCoordinates, OdeTable, odeFlowRoles } from './NeuralOdeFlowFigures.jsx';
import { odeClassifier } from '../../data/neural-ode-models.js';
import { fieldEvaluation, validateOdeModels } from '../../data/neural-ode-flow-models.js';
import { odeStudy } from '../../data/neural-ode-study.js';

const base = '/learn-assets/neural-ode-continuous-depth-models/';
const ModelsContext = createContext(null);
const kinds = [['linear', 'Linear readout'], ['residual', 'Residual, 4 fields'],
  ['neural_ode', 'Neural ODE'], ['augmented_ode', 'Augmented ODE']];
const kindName = kind => kinds.find(([key]) => key === kind)?.[1] ?? kind;
const featureNames = ['sepal length', 'sepal width', 'petal length', 'petal width'];
const source = id => odeStudy.sources.find(row => row.id === id);
const defaultCase = { kind: 'neural_ode', seed: 37, sourceId: 70, method: 'rk4', intervals: 4, endpoint: 1,
  selected: 0, probe: 0, horizontal: 0, vertical: 1, hidden: 0, rate: 0, readout: 0 };
const clone = value => JSON.parse(JSON.stringify(value));
const freshCase = () => ({ ...clone(defaultCase), raw: [...source(70).features] });

// Loads the twelve saved models once; every investigation below keeps its own case.
export function OdeStudyContext({ children }) {
  const [enabled, setEnabled] = useState(false);
  const [models, setModels] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    setFailed(false);
    fetch(base + 'fitted-models.json', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Saved weights unavailable.');
      const data = await response.json();
      if (!validateOdeModels(data)) throw new Error('Saved weight identity or dimensions are invalid.');
      return data;
    }).then(data => { if (!controller.signal.aborted) setModels(data); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [enabled, attempt]);
  return <ModelsContext.Provider value={{ models, failed, enabled, enable: () => setEnabled(true),
    retry: () => setAttempt(value => value + 1) }}>{children}</ModelsContext.Provider>;
}

function useStudyCase(overrides = {}) {
  const { models } = useContext(ModelsContext);
  const initial = () => ({ ...freshCase(), ...overrides });
  const [fixture, setFixture] = useState(initial);
  const [pinned, setPinned] = useState(null);
  const [epoch, setEpoch] = useState(0);
  const [error, setError] = useState('');
  const snapshot = models?.find(model => model.kind === fixture.kind && model.seed === fixture.seed);
  const result = useMemo(() => snapshot ? odeClassifier(snapshot, fixture.raw, odeStudy.metadata,
    fixture.intervals, fixture.method, fixture.endpoint) : null, [snapshot, fixture]);
  const recorded = useMemo(() => snapshot ? odeClassifier(snapshot, source(fixture.sourceId).features,
    odeStudy.metadata, fixture.intervals, fixture.method, fixture.endpoint) : null, [snapshot, fixture]);
  const reference = useMemo(() => snapshot ? odeClassifier(snapshot, fixture.raw, odeStudy.metadata, 4, 'rk4', 1) : null,
    [snapshot, fixture.raw]);
  const pinSnapshot = models?.find(model => model.kind === pinned?.kind && model.seed === pinned?.seed);
  const pinnedResult = useMemo(() => pinSnapshot ? odeClassifier(pinSnapshot, pinned.raw, odeStudy.metadata,
    pinned.intervals, pinned.method, pinned.endpoint) : null, [pinSnapshot, pinned]);
  return { fixture, snapshot, result, recorded, reference, pinnedResult, models, pinned, error,
    resetEpoch: epoch, reject: setError,
    change: update => { setFixture(old => typeof update === 'function' ? update(old) : { ...old, ...update }); setError(''); },
    reset: () => { setFixture(initial()); setEpoch(value => value + 1); setError(''); },
    restore: () => { if (pinned) { setFixture(clone(pinned)); setEpoch(value => value + 1); setError(''); } },
    pin: () => setPinned(clone(fixture)) };
}

function StudyView({ label, context, children }) {
  const loading = useContext(ModelsContext);
  const element = useRef(null);
  useEffect(() => {
    if (loading.enabled) return undefined;
    if (!('IntersectionObserver' in window)) { loading.enable(); return undefined; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { loading.enable(); observer.disconnect(); }
    }, { rootMargin: '220px' });
    if (element.current) observer.observe(element.current);
    return () => observer.disconnect();
  }, [loading.enabled]);
  return <div ref={element} className="ode-flow-study-view">
    {loading.failed ? <p role="alert">The saved models could not be loaded.
      {' '}<button type="button" className="ode-flow-retry" onClick={loading.retry}>Retry saved models</button></p>
      : context.result ? <FlowLab label={label}>{children(context)}</FlowLab>
        : <p role="status">{loading.enabled ? 'Loading the twelve saved small models; no fitting runs in your browser.' : 'Saved weights load as this part of the page approaches.'}</p>}
  </div>;
}

// Raw measurements and their standardized values, one row per coordinate; the edited row is amber.
function StandardizeDrawing({ raw, standardized, selected }) {
  const rowHeight = 40;
  const height = 44 + raw.length * rowHeight;
  return <figure aria-label="Each raw measurement in centimeters is standardized with the fitting-set mean and spread.">
    <p>Each arrow applies (raw − fit μ) / fit σ with fitting-set statistics. Amber: the measurement selected below.</p>
    <svg className="ode-flow-scene" viewBox={`0 0 360 ${height}`} role="img"
      aria-label={raw.map((value, index) => `${featureNames[index]} ${number(value, 4)} cm, standardized ${number(standardized[index], 4)}`).join('; ')}>
      <text x="8" y="22">measurement</text>
      <text x="206" y="22" textAnchor="end">raw cm</text>
      <text x="352" y="22" textAnchor="end">standardized</text>
      {raw.map((value, index) => {
        const y = 60 + index * rowHeight;
        const color = index === selected ? odeFlowRoles.parameter : odeFlowRoles.input;
        return <g key={index}>
          <text x="8" y={y} fill={index === selected ? odeFlowRoles.parameter : undefined}>{featureNames[index]}</text>
          <text x="206" y={y} textAnchor="end" fill={color}>{number(value, 4)}</text>
          <path d={`M216 ${y - 5} H252`} />
          <polygon points={`252,${y - 10} 262,${y - 5} 252,${y}`} fill="#858585" />
          <text x="352" y={y} textAnchor="end" fill={odeFlowRoles.computed}>{number(standardized[index], 4)}</text>
        </g>;
      })}
    </svg>
  </figure>;
}

// Three class probabilities drawn as bars: gray outline for the comparison, violet for the current computation.
function ProbabilityBars({ current, compare, compareLabel }) {
  const classes = odeStudy.metadata.classes;
  const left = 104;
  const width = 190;
  const rowHeight = compare ? 62 : 44;
  return <figure aria-label={`Class probabilities${compare ? ` compared with ${compareLabel}` : ''}.`}>
    <svg className="ode-flow-scene" viewBox={`0 0 360 ${classes.length * rowHeight + 34}`} role="img"
      aria-label={classes.map((name, index) => `${name} ${number(current[index], 4)}`).join(', ')}>
      <path d={`M${left} 12 V${classes.length * rowHeight + 8}`} />
      <text x={left} y={classes.length * rowHeight + 28} textAnchor="middle">0</text>
      <text x={left + width} y={classes.length * rowHeight + 28} textAnchor="middle">1</text>
      <path d={`M${left + width} 12 V${classes.length * rowHeight + 8}`} stroke="#3a3a3a" strokeDasharray="2 4" />
      {classes.map((name, index) => {
        const top = 14 + index * rowHeight;
        return <g key={name}>
          <text x={left - 8} y={top + 17} textAnchor="end">{name}</text>
          {compare && <>
            <rect x={left} y={top} width={Math.max(.5, width * compare[index])} height="14" fill="none" stroke="#a8a8a8" />
            <text x="304" y={top + 13} fill="#a8a8a8">{number(compare[index], 3)}</text>
          </>}
          <rect x={left} y={top + (compare ? 20 : 4)} width={Math.max(.5, width * current[index])} height="16" fill={odeFlowRoles.computed} fillOpacity=".85" />
          <text x="304" y={top + (compare ? 34 : 18)} fill={odeFlowRoles.computed}>{number(current[index], 3)}</text>
        </g>;
      })}
    </svg>
    {compare && <p>Gray outline: {compareLabel}. Violet bar: the current computation.</p>}
  </figure>;
}

function ProbabilityTable({ caption, current, logits, compare, compareName }) {
  return <OdeTable caption={caption} columns={['species', compareName, 'current logit', 'current P', 'difference']}
    rows={odeStudy.metadata.classes.map((name, index) => ({ head: name, cells: [number(compare[index], 9),
      number(logits[index], 9), number(current[index], 9), number(current[index] - compare[index], 9)] }))} />;
}

export function OdeStudyModelLab() {
  const context = useStudyCase();
  return <StudyView label="Choose a saved model, fitting seed and validation measurement" context={context}>{({ fixture, snapshot, result, change, pinnedResult }) => <>
    <ProbabilityBars current={result.probabilities} />
    <FlowControls><OdeSelect label="Saved architecture" value={fixture.kind}
      onChange={kind => change({ kind })} options={kinds} />
      <OdeSelect label="Fitting seed" value={fixture.seed}
        onChange={seed => change({ seed: Number(seed) })} options={[13, 37, 61].map(seed => [String(seed), `seed ${seed}`])} />
      <OdeSelect label="Validation row" value={fixture.sourceId} onChange={id => {
        const row = source(Number(id));
        change({ sourceId: row.id, raw: [...row.features] });
      }} options={odeStudy.sources.map(row => [String(row.id), `${row.id}: ${row.species}`])} />
    </FlowControls>
    <OdeFixtureActions context={context} />
    <FlowReadout>{kindName(snapshot.kind)}, seed {snapshot.seed}, selected update {snapshot.selected_step}. Row {fixture.sourceId} is recorded as {source(fixture.sourceId).species}.
      {pinnedResult && <> Pinned case: {pinnedResult.probabilities.map(value => number(value, 4)).join(', ')}.</>}</FlowReadout>
    <OdeTable caption="Exact values for the current model and row" columns={['species', 'logit', 'probability']}
      rows={odeStudy.metadata.classes.map((name, index) => ({ head: name, cells: [number(result.logits[index], 9), number(result.probabilities[index], 9)] }))} />
  </>}</StudyView>;
}

export function OdeWorkedStudyDrawing() {
  const { models } = useContext(ModelsContext);
  const context = { result: models };
  return <StudyView label="Follow validation row 64 through the saved seed-37 Neural ODE" context={context}>{() => <WorkedStudy />}</StudyView>;
}

function WorkedStudy() {
  const { models } = useContext(ModelsContext);
  const row = source(64);
  const snapshot = models.find(model => model.kind === 'neural_ode' && model.seed === 37);
  const result = odeClassifier(snapshot, row.features, odeStudy.metadata, 4, 'rk4', 1);
  const edited = odeClassifier(snapshot, row.features.map((value, index) => index === 2 ? value + .6 : value), odeStudy.metadata, 4, 'rk4', 1);
  return <figure aria-label="Validation row 64 passes through fitting-set standardization, the full hidden state and the readout.">
    <OdeArray values={row.features} names={featureNames.map(name => `${name} (cm)`)} role="input" />
    <OdeWire /><OdeArray values={odeStudy.metadata.mean} names={featureNames.map(name => `${name}: fit mean μ`)} role="parameter" />
    <OdeArray values={odeStudy.metadata.scale} names={featureNames.map(name => `${name}: fit σ`)} role="parameter" />
    <OdeWire /><OdeOperation name="(raw − fit μ) / fit σ" />
    <OdeArray values={result.standardized} names={result.standardized.map((_, index) => `initial z${index + 1}`)} />
    <OdeWire /><OdeOperation name="same saved 4D field, four RK4 intervals">16 field evaluations with their actual clock inputs</OdeOperation>
    <OdeArray values={result.endpoint} names={result.endpoint.map((_, index) => `final z${index + 1}`)} />
    <OdeWire /><OdeOperation name="saved Wz + b → softmax" />
    <OdeArray values={result.logits} names={odeStudy.metadata.classes.map(name => `${name} logit`)} />
    <OdeArray values={result.probabilities} names={odeStudy.metadata.classes.map(name => `${name} probability`)} />
    <p>Adding 0.6 cm to row 64’s petal length, with everything else fixed, gives probabilities
      {' '}{edited.probabilities.map(value => number(value, 5)).join(', ')}.</p>
  </figure>;
}

export function OdeStudyFeatureLab() {
  const context = useStudyCase();
  const [coordinate, setCoordinate] = useState(2);
  return <StudyView label="Edit one raw flower measurement with every fitted weight fixed" context={context}>{({ fixture, result, recorded, change, resetEpoch, reject }) => <>
    <StandardizeDrawing raw={fixture.raw} standardized={result.standardized} selected={coordinate} />
    <ProbabilityBars current={result.probabilities} compare={recorded.probabilities} compareLabel={`recorded row ${fixture.sourceId}`} />
    <FlowControls><OdeSelect label="Measurement" value={coordinate} onChange={value => setCoordinate(Number(value))}
      options={featureNames.map((name, index) => [String(index), name])} />
      <OdeNumber key={coordinate} label="Value in cm" value={fixture.raw[coordinate]}
        min={Math.min(odeStudy.bounds[coordinate][0], source(fixture.sourceId).features[coordinate] - .6)}
        max={Math.max(odeStudy.bounds[coordinate][1], source(fixture.sourceId).features[coordinate] + .6)}
        epoch={resetEpoch} reject={reject} onChange={value => change({
          raw: fixture.raw.map((old, index) => index === coordinate ? value : old) })} />
    </FlowControls>
    <OdeFixtureActions context={context} />
    <FlowReadout>The seed-37 Neural ODE turns the current measurements into probabilities
      {' '}{result.probabilities.map(value => number(value, 9)).join(', ')}.
      This is local input sensitivity, not a verified causal intervention or improved accuracy.</FlowReadout>
    <ProbabilityTable caption={`Same weights and solve: current input versus recorded row ${fixture.sourceId}`}
      current={result.probabilities} logits={result.logits} compare={recorded.probabilities} compareName="recorded P" />
  </>}</StudyView>;
}

export function OdeStudySolverLab() {
  const context = useStudyCase();
  return <StudyView label="Change the numerical solve while keeping saved weights and raw input" context={context}>{({ fixture, result, reference, change }) => <>
    <ProbabilityBars current={result.probabilities} compare={reference.probabilities} compareLabel="the training solve (RK4, 4 intervals, depth 1)" />
    <FlowControls><OdeSelect label="Inference method" value={fixture.method}
      onChange={method => change({ method })} options={[['rk4', 'Classical RK4'], ['euler', 'Euler']]} />
      <FlowSlider name="Inference intervals" min={1} max={64} step={1} value={fixture.intervals}
        onChange={intervals => change({ intervals })} />
      <FlowSlider name="Final depth" min={0} max={2} step={.05} value={fixture.endpoint}
        onChange={endpoint => change({ endpoint })} />
    </FlowControls>
    <FlowReadout>This forward pass of the seed-37 Neural ODE makes {result.nfe} field calls at depth {number(fixture.endpoint)};
      {' '}every saved parameter stays fixed. Versicolor probability: {number(result.probabilities[1], 7)}.</FlowReadout>
    <ProbabilityTable caption="Same weights and input: current solve versus the training solve"
      current={result.probabilities} logits={result.logits} compare={reference.probabilities} compareName="training-solve P" />
  </>}</StudyView>;
}

// All hidden coordinates on one clock axis, labelled at their ends, with the selected state marked.
function TracePlot({ trace, clocks, selected }) {
  const values = trace.flat();
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = high - low || 1;
  const end = clocks.at(-1) || 1;
  const px = t => 52 + 236 * t / end;
  const py = v => 250 - 210 * (v - low) / span;
  const dims = trace[0].length;
  const ends = Array.from({ length: dims }, (_, d) => ({ d, y: py(trace.at(-1)[d]) })).sort((a, b) => a.y - b.y);
  ends.forEach(item => { item.y = Math.min(256, Math.max(36, item.y)); });
  for (let pass = 0; pass < 20; pass++) {
    for (let i = 1; i < ends.length; i++) {
      if (ends[i].y - ends[i - 1].y < 22) {
        const shift = (22 - (ends[i].y - ends[i - 1].y)) / 2;
        ends[i - 1].y -= shift;
        ends[i].y += shift;
      }
    }
    const overTop = 30 - ends[0].y;
    if (overTop > 0) ends.forEach(item => { item.y += overTop; });
    const overBottom = ends.at(-1).y - 262;
    if (overBottom > 0) ends.forEach(item => { item.y -= overBottom; });
  }
  const dashes = [undefined, '7 4', '2 4', '10 3 2 3', '4 2', '12 5'];
  return <svg className="ode-flow-scene" viewBox="0 0 360 312" role="img"
    aria-label={`All ${dims} hidden coordinates against representation depth; the selected accepted state is marked.`}>
    <path d="M52 30 V250 H288" />
    <text x="8" y="20">hidden coordinates</text>
    <text x="46" y="254" textAnchor="end">{number(low, 2)}</text>
    <text x="46" y="44" textAnchor="end">{number(high, 2)}</text>
    <text x="52" y="274" textAnchor="middle">0</text>
    <text x="288" y="274" textAnchor="middle">{number(end, 2)}</text>
    <text x="170" y="300" textAnchor="middle">representation depth</text>
    <path d={`M${px(clocks[selected])} 30 V250`} stroke={odeFlowRoles.parameter} strokeDasharray="4 3" strokeWidth="2" />
    {Array.from({ length: dims }, (_, d) => <g key={d}>
      <polyline points={trace.map((row, i) => `${px(clocks[i])},${py(row[d])}`).join(' ')}
        stroke={odeFlowRoles.computed} strokeDasharray={dashes[d]} />
      {trace.map((row, i) => <circle key={i} cx={px(clocks[i])} cy={py(row[d])} r={i === selected ? 4 : 2.5} fill={odeFlowRoles.computed} />)}
    </g>)}
    {ends.map(item => <g key={item.d}>
      <path d={`M${px(end)} ${py(trace.at(-1)[item.d])} L304 ${item.y - 5}`} stroke="#6f6f6f" strokeWidth="1" />
      <text x="308" y={item.y} fill={odeFlowRoles.computed}>z{item.d + 1}</text>
    </g>)}
  </svg>;
}

const studyClock = (fixture, i) => fixture.kind.includes('ode') ? fixture.endpoint * i / fixture.intervals
  : fixture.kind === 'residual' ? i / 4 : 0;

export function OdeStudyTraceLab() {
  const context = useStudyCase();
  return <StudyView label="Inspect every full hidden-state coordinate and one accepted state" context={context}>{({ fixture, result, change }) => {
    const index = Math.min(fixture.selected, result.trace.length - 1);
    const clocks = result.trace.map((_, i) => studyClock(fixture, i));
    return <>
      <figure aria-label="Every hidden coordinate of the selected model at each accepted clock.">
        <TracePlot trace={result.trace} clocks={clocks} selected={index} />
        <p>Amber dashed line: the selected accepted state. Each line is one hidden coordinate; its name sits at its right end.</p>
      </figure>
      <FlowControls>
        <OdeSelect label="Saved shared-field model" value={fixture.kind} onChange={kind => change({ kind })}
          options={[['neural_ode', 'Neural ODE (4D)'], ['augmented_ode', 'Augmented (6D)']]} />
        <FlowSlider name="Accepted state" min={0} max={result.trace.length - 1} step={1}
          value={index} onChange={selected => change({ selected })} />
      </FlowControls>
      <FlowReadout>Selected state {index} is at representation depth {number(clocks[index])}.
        {' '}Every coordinate belongs to the full hidden state; these are not growing flower measurements.</FlowReadout>
      <OdeArray values={result.trace[index]} names={result.trace[index].map((_, i) => `selected z${i + 1}`)} />
    </>;
  }}</StudyView>;
}

export function OdeStudyProjectionLab() {
  const context = useStudyCase();
  return <StudyView label="Inspect a two-coordinate projection without hiding the full state" context={context}>{({ fixture, result, change }) => {
    const horizontal = Math.min(fixture.horizontal, result.endpoint.length - 1);
    const vertical = Math.min(fixture.vertical, result.endpoint.length - 1);
    const values = result.trace.map(row => [row[horizontal], row[vertical]]);
    return <>
      <OdeCoordinates series={[{ label: 'accepted hidden-state path', color: odeFlowRoles.computed, dots: true, values }]}
        xLabel={`hidden z${horizontal + 1}`} yLabel={`hidden z${vertical + 1}`} />
      <FlowControls><OdeSelect label="Horizontal coordinate" value={horizontal}
        onChange={value => change({ horizontal: Number(value) })}
        options={result.endpoint.map((_, index) => [String(index), `z${index + 1}`])} />
        <OdeSelect label="Vertical coordinate" value={vertical}
          onChange={value => change({ vertical: Number(value) })}
          options={result.endpoint.map((_, index) => [String(index), `z${index + 1}`])} /></FlowControls>
      <FlowReadout>This is only the selected projection of the seed-37 Neural ODE. It contains {result.trace.length} accepted states;
        {' '}a crossing here need not be a meeting of full states. Choosing the same coordinate on both axes gives a diagonal view.</FlowReadout>
    </>;
  }}</StudyView>;
}

// One field evaluation as a grid: each cell is one input (or hidden unit) with its weight and product.
function ContributionGrid({ names, inputs, weights, title }) {
  const columns = 4;
  const rows = Math.ceil(inputs.length / columns);
  const cell = { w: 86, h: 100 };
  const largest = Math.max(1e-9, ...inputs.map((value, index) => Math.abs(value * weights[index])));
  return <svg className="ode-flow-scene" viewBox={`0 0 ${columns * cell.w + 8} ${rows * cell.h + 30}`} role="img"
    aria-label={`${title}: ${names.map((name, index) => `${name} ${number(inputs[index], 3)} × ${number(weights[index], 3)}`).join('; ')}.`}>
    <text x="4" y="18">{title}</text>
    {inputs.map((value, index) => {
      const x = 4 + (index % columns) * cell.w;
      const y = 26 + Math.floor(index / columns) * cell.h;
      const product = value * weights[index];
      return <g key={index}>
        <rect x={x + 2} y={y + 2} width={cell.w - 4} height={cell.h - 4} rx="4"
          fill={product >= 0 ? odeFlowRoles.computed : odeFlowRoles.derivative} fillOpacity={.08 + .3 * Math.abs(product) / largest}
          stroke="#4a4a4a" />
        <text x={x + 10} y={y + 23} fill={odeFlowRoles.input}>{names[index]}</text>
        <text x={x + 10} y={y + 45} fill={odeFlowRoles.input}>{number(value, 3)}</text>
        <text x={x + 10} y={y + 67} fill={odeFlowRoles.parameter}>×{number(weights[index], 3)}</text>
        <text x={x + 10} y={y + 89}>={number(product, 3)}</text>
      </g>;
    })}
  </svg>;
}

const modelOptions = [['neural_ode', 'Neural ODE (4D)'], ['augmented_ode', 'Augmented (6D)']];

export function OdeStudyFieldLab() {
  const context = useStudyCase();
  return <StudyView label="Inspect one hidden unit of a saved field evaluation at a chosen probe" context={context}>{({ fixture, result, snapshot, change }) => {
    const step = Math.min(fixture.selected, fixture.intervals - 1);
    const probe = Math.min(fixture.probe, result.stages[step].length - 1);
    const stage = result.stages[step][probe];
    const field = fieldEvaluation(snapshot, stage.time, stage.state, 'field');
    const unit = Math.min(fixture.hidden, field.hidden.length - 1);
    const inputNames = field.inputs.map((_, index) => index === field.inputs.length - 1 ? 'clock' : `z${index + 1}`);
    return <>
      <figure aria-label="One saved input-weight row multiplies the stage state and clock; the sum plus bias passes through tanh.">
        <ContributionGrid title={`hidden unit ${unit + 1}: input × saved weight`} names={inputNames}
          inputs={field.inputs} weights={field.inputWeights[unit]} />
        <OdeOperation name="sum the products + bias, then tanh">bias {number(field.inputBias[unit], 4)};
          {' '}sum {number(field.sums[unit], 6)}; tanh {number(field.hidden[unit], 6)}</OdeOperation>
      </figure>
      <FlowControls>
        <OdeSelect label="Saved shared-field model" value={fixture.kind} onChange={kind => change({ kind })} options={modelOptions} />
        <FlowSlider name="Accepted interval (from 0)" min={0} max={fixture.intervals - 1} step={1}
          value={step} onChange={selected => change({ selected })} />
        <FlowSlider name="Rate evaluation (from 1)" min={1} max={4} step={1}
          value={probe + 1} onChange={value => change({ probe: value - 1 })} />
        <OdeSelect label="Hidden unit" value={unit} onChange={value => change({ hidden: Number(value) })}
          options={field.hidden.map((_, index) => [String(index), `hidden unit ${index + 1}`])} />
      </FlowControls>
      <FlowReadout>Probe {probe + 1} of interval {step}, clock {number(stage.time)}: hidden unit {unit + 1} sum
        {' '}{number(field.sums[unit], 9)}, tanh {number(field.hidden[unit], 9)}. A tentative probe state is not an extra accepted endpoint.</FlowReadout>
    </>;
  }}</StudyView>;
}

export function OdeStudyRateLab() {
  const context = useStudyCase();
  return <StudyView label="Inspect one derivative row reading all sixteen hidden outputs" context={context}>{({ fixture, result, snapshot, change }) => {
    const stage = result.stages[0][0];
    const field = fieldEvaluation(snapshot, stage.time, stage.state, 'field');
    const rate = Math.min(fixture.rate, field.velocity.length - 1);
    return <>
      <figure aria-label="All sixteen hidden outputs times one saved output-weight row, plus its bias, give one state rate.">
        <ContributionGrid title={`state rate ${rate + 1}: hidden q × saved weight`}
          names={field.hidden.map((_, index) => `q${index + 1}`)} inputs={field.hidden} weights={field.outputWeights[rate]} />
        <OdeOperation name="sum all 16 products + bias">bias {number(field.outputBias[rate], 4)};
          {' '}rate {rate + 1} = {number(field.velocity[rate], 6)}</OdeOperation>
      </figure>
      <FlowControls>
        <OdeSelect label="Saved shared-field model" value={fixture.kind} onChange={kind => change({ kind })} options={modelOptions} />
        <OdeSelect label="Output row" value={rate} onChange={value => change({ rate: Number(value) })}
          options={field.velocity.map((_, index) => [String(index), `state rate ${index + 1}`])} />
      </FlowControls>
      <FlowReadout>At the first evaluation (clock 0, the standardized input of row 70), output row {rate + 1} reads all
        {' '}{field.hidden.length} hidden outputs and gives rate {number(field.velocity[rate], 9)}.</FlowReadout>
      <OdeArray values={field.velocity} names={field.velocity.map((_, index) => `state rate ${index + 1}`)} />
    </>;
  }}</StudyView>;
}

export function OdeStudyReadoutLab() {
  const context = useStudyCase();
  return <StudyView label="Inspect the full saved class readout and normalization" context={context}>{({ fixture, result, snapshot, change }) => {
    const weights = snapshot.state['readout.weight'];
    const bias = snapshot.state['readout.bias'];
    const selected = fixture.readout;
    const shift = Math.max(...result.logits);
    const exponentials = result.logits.map(value => Math.exp(value - shift));
    return <>
      <figure aria-label="The final state times one saved class row, plus its bias, gives that class's logit.">
        <OdeArray values={result.endpoint} names={result.endpoint.map((_, index) => `final z${index + 1}`)} />
        <OdeWire /><ContributionGrid title={`${odeStudy.metadata.classes[selected]} row: final z × saved weight`}
          names={result.endpoint.map((_, index) => `z${index + 1}`)} inputs={result.endpoint} weights={weights[selected]} />
        <OdeOperation name="Wz + b">bias {number(bias[selected], 4)}; {odeStudy.metadata.classes[selected]} logit {number(result.logits[selected], 6)}</OdeOperation>
      </figure>
      <FlowControls><OdeSelect label="Class row" value={selected}
        onChange={value => change({ readout: Number(value) })} options={odeStudy.metadata.classes.map((name, index) => [String(index), name])} /></FlowControls>
      <FlowReadout>{odeStudy.metadata.classes[selected]} has logit {number(result.logits[selected], 9)},
        {' '}exponential {number(exponentials[selected], 9)} after the shared shift, and probability
        {' '}{number(result.probabilities[selected], 9)}. An edited input has no recorded label for a loss calculation.</FlowReadout>
      <figure aria-label="All three logits pass through softmax into three probabilities.">
        <OdeArray values={result.logits} names={odeStudy.metadata.classes.map(name => `${name} logit`)} />
        <OdeWire /><OdeOperation name="subtract max → exp → sum → divide">shared max {number(shift)}; sum {number(exponentials.reduce((sum, value) => sum + value, 0))}</OdeOperation>
        <OdeArray values={result.probabilities} names={odeStudy.metadata.classes.map(name => `${name} probability`)} />
      </figure>
      <OdeTable caption="All three saved class rows" role="parameter" columns={['class', ...result.endpoint.map((_, index) => `z${index + 1}`), 'bias']}
        rows={weights.map((row, index) => ({ head: odeStudy.metadata.classes[index], cells: [...row.map(value => number(value, 4)), number(bias[index], 4)] }))} />
    </>;
  }}</StudyView>;
}

export function OdeHistoryDrawing() {
  const [selected, setSelected] = useState('neural_ode');
  const runs = odeStudy.runs.filter(run => run.kind === selected);
  return <FlowLab label="Read the validation histories and assessment outcomes of all twelve fits">
    <OdeCoordinates series={runs.map((run, index) => ({
      label: `seed ${run.seed}: validation cross-entropy`, color: [odeFlowRoles.input, odeFlowRoles.computed, odeFlowRoles.parameter][index],
      dashed: index === 1, values: run.curves.map(point => [point.step, point.validation.cross_entropy]),
    }))} xDomain={[1, 300]} yLabel="validation cross-entropy" xLabel="AdamW update" />
    <FlowControls><OdeSelect label="Model histories" value={selected} onChange={setSelected} options={kinds} /></FlowControls>
    <FlowReadout>These are the three seeds for the {kindName(selected)} model; the table keeps all twelve outcomes.
      {' '}Validation selects checkpoints. Different parameter counts and three paired seeds do not establish a universal architecture ranking.</FlowReadout>
    <OdeTable caption="All models and seeds; correct counts are out of 29" role="computed"
      columns={['model', 'seed', 'parameters', 'selected update', 'assessment cross-entropy', 'correct']}
      rows={odeStudy.runs.map(run => ({ head: kindName(run.kind), cells: [String(run.seed), String(run.parameters),
        String(run.selected_step), number(run.assessment.cross_entropy, 5), `${run.assessment.correct} / 29`] }))} />
  </FlowLab>;
}

export function OdeVisibleProgram({ file }) {
  return <RemoteCodeBlock source={base + file} filename={file} language="python"
    title={`Read the complete ${file}`} />;
}
