import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber as number } from './LessonFlow.jsx';
import StateTable from './StateSpaceTable.jsx';
import { StateRetentionDrawing, StatePathsDrawing, StateHeldDrawing, StateImpulseDrawing, StateOscillatorDrawing, StateMatrixWriteDrawing } from './StateSpaceDrawings.jsx';
import { retainedTrace } from '../../data/state-space-intuition.js';
import { systemDefault, linearSystem, selectionDefault, selectiveMemory, ssdDefault, ssdOperator } from '../../data/state-space-models.js';
import './state-space-flow.css';
import { StateGateInjectionDrawing } from './StateSpaceStructureDrawings.jsx';
import { StateSSDFactorDrawing, StateSSDChunkDrawing, StateSSDCarryDrawing, StateChunkExtentDrawing, StateSystemLedgerDrawing, StateEventDrawing } from './StateSpaceArchitectureDrawings.jsx';
import { StateSystemDrawing, StateSelectionDrawing } from './StateSpaceSystemDrawings.jsx';
import { StateEndpointsDrawing } from './StateSpaceExtensionDrawings.jsx';

// Every lab owns its state: a control changes only the drawing, readout and table beside it.
const vector = values => `[${values.map(value => number(value)).join(', ')}]`;
const positions = values => values.map((_, i) => [i, String(i)]);
const replace = (values, index, value) => values.map((item, i) => i === index ? value : item);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const gap = value => value === 0 ? '0' : value < 1e-12 ? 'less than 10⁻¹²' : value < 1e-9 ? 'less than 10⁻⁹' : number(value, 9);

export function StateRetentionFlow() {
  const [retention, setRetention] = useState(.8),
    [step, setStep] = useState(1);
  const trace = retainedTrace(retention),
    current = trace[step];
  return <FlowLab id="ssm-retention" label="What survives a zero reading?">
    <StateRetentionDrawing previous={current.previous} input={current.input} retention={retention} step={step} />
    <FlowControls><FlowSlider name="Old fraction kept" value={retention} onChange={setRetention} min={0} max={1} step={.01} />
      <FlowChoice label="Step" value={step} onChange={setStep} options={positions(trace)} />
    </FlowControls>
    <FlowReadout>Keep {number(current.retained)} and write {number(current.written)}: the new summary is <strong>{number(current.state)}</strong>. {retention === 1 ? 'Nothing is ever written, so a zero start stays zero.' : retention === 0 ? 'The summary is just the newest reading.' : ''}</FlowReadout>
    <StateTable caption="The same three readings under three memory rules" headers={['Step', 'Reading', 'Latest only', 'Average so far', 'Keep and write']} rows={trace.map(row => [row.step, row.input, row.input, number(row.average, 4), number(row.state, 4)])} />
  </FlowLab>;
}
export function StatePathsFlow() {
  const [read, setRead] = useState(2),
    [direct, setDirect] = useState(.25);
  return <FlowLab id="ssm-four-jobs" label="Does reporting change memory?">
    <StatePathsDrawing read={read} direct={direct} />
    <FlowControls><FlowSlider name="Read multiplier" value={read} onChange={setRead} min={-3} max={3} step={.1} /><FlowSlider name="Direct multiplier" value={direct} onChange={setDirect} min={-1} max={1} step={.05} /></FlowControls>
    <FlowReadout>The state stays 3.5. Reading contributes {number(read * 3.5)}, the direct input contributes {number(direct * 3)}, and the output is <strong>{number(read * 3.5 + direct * 3)}</strong>.</FlowReadout>
  </FlowLab>;
}
export function StateHeldFlow({
  comparison = false
}) {
  const [interval, setInterval] = useState(comparison ? 2 : 1),
    [input, setInput] = useState(1),
    [rate, setRate] = useState(-1);
  const exact = rate === 0 ? interval * input : Math.expm1(rate * interval) / rate * input,
    approximate = interval / (1 - interval * rate / 2) * input;
  return <FlowLab id={comparison ? 'ssm-bilinear' : 'ssm-held'} label={comparison ? 'How do the two sampling rules differ?' : 'What does waiting longer do?'}>
    <StateHeldDrawing interval={interval} input={input} rate={rate} bilinear={comparison} />
    <FlowControls><FlowSlider name="Interval Δ" value={interval} onChange={setInterval} min={0} max={3} step={.05} /><FlowSlider name="Held reading u" value={input} onChange={setInput} min={0} max={2} step={.1} />{comparison && <FlowSlider name="Continuous rate A" value={rate} onChange={setRate} min={-3} max={0} step={.1} />}</FlowControls>
    <FlowReadout>{comparison ? <>The exact memory is {number(exact)}; the bilinear rule gives {number(approximate)}. They differ by <strong>{number(approximate - exact)}</strong>.</> : <>After {number(interval)} time {interval === 1 ? 'unit' : 'units'} the memory is <strong>{number(exact)}</strong>. A memory from before the interval would keep {number(Math.exp(rate * interval))} of its value.</>}</FlowReadout>
  </FlowLab>;
}
export function StateEulerFlow() {
  const [interval, setInterval] = useState(1),
    [rate, setRate] = useState(-1);
  const retained = 1 + interval * rate;
  return <FlowLab id="ssm-euler" label="Does a straight-line step preserve stable decay?">
    <StateRetentionDrawing previous={1} input={0} retention={retained} writeFraction={interval} title="One straight-line step, then one sum" />
    <FlowControls><FlowSlider name="Euler interval Δ" value={interval} onChange={setInterval} min={0} max={3} step={.05} /><FlowSlider name="Continuous rate A" value={rate} onChange={setRate} min={-3} max={0} step={.1} /></FlowControls>
    <FlowReadout>The straight-line step keeps {number(retained)}; exact evolution keeps {number(Math.exp(rate * interval))}. {Math.abs(retained) > 1 + 1e-12 ? 'Repeating this step makes the disturbance grow.' : Math.abs(Math.abs(retained) - 1) < 1e-12 ? 'Its size never shrinks.' : 'The disturbance shrinks.'}{retained < 0 ? ' The sign flips at every step.' : ''}</FlowReadout>
  </FlowLab>;
}
export function StateImpulseFlow() {
  const [selected, setSelected] = useState(2),
    [inputs, setInputs] = useState([2, 0, 1, 0]);
  const output = inputs.reduce((sum, input, birth) => birth <= selected ? sum + input * .5 ** (selected - birth) : sum, 0);
  return <FlowLab id="ssm-impulse" label="Which arrival contributes to this output?">
    <StateImpulseDrawing inputs={inputs} selected={selected} />
    <FlowControls><FlowChoice label="Position" value={selected} options={positions(inputs)} onChange={setSelected} />
      <FlowSlider name={`Input ${selected}`} value={inputs[selected]} onChange={value => setInputs(replace(inputs, selected, value))} min={-4} max={4} step={.25} />
    </FlowControls>
    <FlowReadout>The outlined row adds to output {selected}: <strong>{number(output)}</strong>. Later inputs have no route into it.</FlowReadout>
  </FlowLab>;
}

const startSystem = () => ({
  ...systemDefault(),
  inputs: [2, 0, 1, 0]
});
const systemTable = (system, result) => <StateTable caption="Three ways to calculate the same outputs" headers={['Step', 'Input', 'From the starting memory', 'Recurrence', 'Convolution', 'FFT']} rows={system.inputs.map((input, i) => [i, number(input), number(result.initialResponse[i], 5), number(result.recurrent[i], 5), number(result.directConvolution[i], 5), number(result.frequencyConvolution[i], 5)])} />;
export function StateSystemInputFlow() {
  const [system, setSystem] = useState(startSystem),
    [step, setStep] = useState(2);
  const result = useMemo(() => linearSystem(system), [system]);
  return <FlowLab id="ssm-system-input" label="Change one input and follow its row">
    <StateSystemLedgerDrawing system={system} result={result} selected={step} />
    <FlowControls><FlowChoice label="Position" value={step} options={positions(system.inputs)} onChange={setStep} />
      <FlowSlider name={`Input ${step}`} value={system.inputs[step]} min={-10} max={10} step={.25} onChange={value => setSystem({
        ...system,
        inputs: replace(system.inputs, step, value)
      })} />
    </FlowControls>
    <FlowReadout>At position {step} the memory read is {number(result.memory[step])} and the direct input is {number(system.direct * system.inputs[step])}, so the output is <strong>{number(result.recurrent[step])}</strong>. The three calculations differ by {gap(result.difference)}.</FlowReadout>
    {systemTable(system, result)}
  </FlowLab>;
}
const systemParts = {
  inputs: 'Input',
  initial: 'Start',
  direct: 'Direct D',
  length: 'Length',
  rates: 'Rate A',
  interval: 'Interval Δ',
  write: 'Write B',
  read: 'Read C'
};
const perMode = {
  initial: ['starts at', -5, 5],
  rates: ['rate', -3, 0],
  write: ['write', -2, 2],
  read: ['read', -2, 2]
};
// One drawing and one lab for every question about the two-mode system.
export function StateSystemFlow({
  id,
  label,
  parts
}) {
  const [system, setSystem] = useState(startSystem),
    [part, setPart] = useState(parts[0]),
    [mode, setMode] = useState(0),
    [chosen, setChosen] = useState(2);
  const result = useMemo(() => linearSystem(system), [system]);
  const step = Math.min(chosen, system.inputs.length - 1);
  const change = (key, value) => setSystem({
    ...system,
    [key]: value
  });
  const limits = perMode[part];
  return <FlowLab id={id} label={label}>
    <StateSystemDrawing system={system} result={result} />
    <FlowControls><FlowChoice label="Change" value={part} onChange={setPart} options={parts.map(key => [key, systemParts[key]])} />
      {limits && <><FlowChoice label="Memory" value={mode} onChange={setMode} options={[[0, 'Mode 0'], [1, 'Mode 1']]} />
        <FlowSlider name={`${systemParts[part]}, mode ${mode}`} value={system[part][mode]} min={limits[1]} max={limits[2]} step={.05} onChange={value => change(part, replace(system[part], mode, value))} /></>}
      {part === 'inputs' && <><FlowSlider name="Position" value={step} min={0} max={system.inputs.length - 1} step={1} onChange={setChosen} /><FlowSlider name={`Input ${step}`} value={system.inputs[step]} min={-10} max={10} step={.25} onChange={value => change('inputs', replace(system.inputs, step, value))} /></>}
      {part === 'direct' && <FlowSlider name="Direct D" value={system.direct} min={-2} max={2} step={.05} onChange={value => change('direct', value)} />}
      {part === 'interval' && <FlowSlider name="Interval Δ" value={system.interval} format={value => number(value, 4)} min={.05} max={2} step={.05} onChange={value => change('interval', value)} />}
      {part === 'length' && <><button type="button" disabled={system.inputs.length >= 16} onClick={() => change('inputs', [...system.inputs, 0])}>Add a zero input</button><button type="button" disabled={system.inputs.length <= 1} onClick={() => change('inputs', system.inputs.slice(0, -1))}>Remove the last input</button></>}
      <button type="button" disabled={same(system, startSystem())} onClick={() => setSystem(startSystem())}>Reset</button>
    </FlowControls>
    <FlowReadout>{part === 'length' ? <>There are {system.inputs.length} steps. A zero input still advances memory.</>
      : part === 'read' || part === 'direct' ? <>Both memory trails stay the same; only the output plot moves.</>
        : part === 'initial' ? <>The memory starts at {vector(system.initial)}. Its trace fades into every output.</>
          : part === 'inputs' ? <>Output {step} is <strong>{number(result.recurrent[step])}</strong>.</>
            : <>Each step keeps {vector(result.transitions)} of the two memories and writes {vector(result.injections)} per input unit.</>}</FlowReadout>
    {parts.includes('rates') ? <StateTable caption="The two memory modes" headers={['Mode', 'Rate A', 'Kept per step', 'Written per unit', 'Read C', `State at step ${step}`]} rows={[0, 1].map(i => [i, number(system.rates[i]), number(result.transitions[i]), number(result.injections[i]), number(system.read[i]), number(result.states[step][i])])} /> : systemTable(system, result)}
  </FlowLab>;
}
export function StateRotationFlow() {
  const [damping, setDamping] = useState(.2),
    [frequency, setFrequency] = useState(2);
  return <FlowLab id="ssm-rotation" label="Turn and shrink a two-number memory">
    <StateOscillatorDrawing damping={damping} frequency={frequency} />
    <FlowControls><FlowSlider name="Damping" value={damping} onChange={setDamping} min={0} max={2} step={.05} /><FlowSlider name="Angular rate" value={frequency} onChange={setFrequency} min={-4} max={4} step={.1} /></FlowControls>
    <FlowReadout>In 0.25 time units the memory turns by {number(.25 * frequency)} radians and keeps {number(Math.exp(-.25 * damping))} of its length. {frequency < 0 ? 'A negative rate turns clockwise.' : damping === 0 ? 'Without damping the length never changes.' : ''}</FlowReadout>
  </FlowLab>;
}

const startSelection = () => ({
  ...selectionDefault(),
  inputs: [4, 9, -7, 6]
});
export function StateSelectionEventFlow() {
  const [settings, setSettings] = useState(startSelection),
    [step, setStep] = useState(1);
  const trace = selectiveMemory(settings),
    row = trace[step];
  return <FlowLab id="ssm-selection-events" label="Which observations deserve to be remembered?">
    <StateEventDrawing settings={settings} trace={trace} selected={step} />
    <FlowControls><FlowChoice label="Event" value={step} options={positions(trace)} onChange={setStep} /><FlowSlider name={`Value of event ${step}`} value={settings.inputs[step]} min={-10} max={10} step={.25} onChange={value => setSettings({
        ...settings,
        inputs: replace(settings.inputs, step, value)
      })} /><button type="button" aria-pressed={settings.marked[step]} onClick={() => setSettings({
        ...settings,
        marked: replace(settings.marked, step, !settings.marked[step])
      })}>{settings.marked[step] ? 'Unmark this event' : 'Mark this event'}</button></FlowControls>
    <FlowReadout>{row.target === null ? 'No event has been marked yet.' : <>After event {step}, the value to remember is <strong>{number(row.target)}</strong>.</>}</FlowReadout>
    <StateTable caption="Events and the value to remember" headers={['Event', 'Value', 'Marked', 'Remember']} rows={trace.map((item, i) => [i, number(item.input), settings.marked[i] ? 'yes' : 'no', item.target === null ? 'nothing yet' : number(item.target)])} />
  </FlowLab>;
}
export function StateSelectionGateFlow({
  independent = false
}) {
  const [settings, setSettings] = useState(() => independent ? {
      ...startSelection(),
      gates: [.99, 0, .01, .99],
      independent: true
    } : startSelection()),
    [step, setStep] = useState(1);
  const trace = selectiveMemory(settings),
    row = trace[step],
    previous = step ? trace[step - 1].state : settings.initial;
  return <FlowLab id={independent ? 'ssm-selection-independent' : 'ssm-selection-gates'} label={independent ? 'Can memory decay while writing is closed?' : 'Keep or overwrite at this event?'}>
    <StateRetentionDrawing previous={previous} input={settings.inputs[step]} retention={independent ? settings.retention : 1 - settings.gates[step]} writeFraction={settings.gates[step]} title={`Event ${step}: keep and write, then add`} />
    <FlowControls><FlowChoice label="Event" value={step} options={positions(trace)} onChange={setStep} />
      <FlowSlider name="Write gate g" value={settings.gates[step]} min={0} max={1} step={.01} onChange={value => setSettings({
        ...settings,
        gates: replace(settings.gates, step, value)
      })} />
      {independent && <FlowSlider name="Retention a" value={settings.retention} min={0} max={1} step={.01} onChange={value => setSettings({
        ...settings,
        retention: value
      })} />}
    </FlowControls><FlowReadout>Keeping {number(row.retained)} and writing {number(row.incoming)} gives <strong>{number(row.state)}</strong>. {independent ? `Here a = ${number(settings.retention)} and g = ${number(settings.gates[step])} are set separately.` : 'The two fractions, g and 1−g, always add to one.'}</FlowReadout>
  </FlowLab>;
}
const selectionParts = {
  value: 'Events',
  gates: 'Gate per event',
  constant: 'Fixed gate',
  length: 'Length'
};
export function StateSelectionFlow({
  id,
  label,
  parts
}) {
  const [settings, setSettings] = useState(startSelection),
    [part, setPart] = useState(parts[0]),
    [chosen, setChosen] = useState(1);
  const trace = selectiveMemory(settings),
    step = Math.min(chosen, trace.length - 1),
    byMarker = settings.marked.map(marked => marked ? .99 : .01),
    picksEvent = part === 'value' || part === 'gates';
  const change = update => setSettings({
    ...settings,
    ...update
  });
  return <FlowLab id={id} label={label}>
    <StateSelectionDrawing settings={settings} trace={trace} selected={picksEvent ? step : undefined} />
    <FlowControls><FlowChoice label="Change" value={part} onChange={setPart} options={parts.map(key => [key, selectionParts[key]])} />
      {picksEvent && <FlowSlider name="Event" value={step} min={0} max={trace.length - 1} step={1} onChange={setChosen} />}
      {part === 'value' && <><FlowSlider name={`Value of event ${step}`} value={settings.inputs[step]} min={-10} max={10} step={.25} onChange={value => change({
          inputs: replace(settings.inputs, step, value)
        })} /><button type="button" aria-pressed={settings.marked[step]} onClick={() => change({
          marked: replace(settings.marked, step, !settings.marked[step])
        })}>{settings.marked[step] ? 'Unmark this event' : 'Mark this event'}</button></>}
      {part === 'gates' && <><FlowSlider name={`Gate at event ${step}`} value={settings.gates[step]} min={0} max={1} step={.01} onChange={value => change({
          gates: replace(settings.gates, step, value)
        })} /><button type="button" disabled={same(settings.gates, byMarker)} onClick={() => change({
          gates: byMarker
        })}>Open gates at marked events only</button></>}
      {part === 'constant' && <FlowSlider name="Fixed gate" value={settings.constant} min={0} max={1} step={.01} onChange={value => change({
        constant: value
      })} />}
      {part === 'length' && <><button type="button" disabled={trace.length >= 16} onClick={() => change({
          inputs: [...settings.inputs, 0],
          marked: [...settings.marked, false],
          gates: [...settings.gates, .01]
        })}>Add a distraction</button><button type="button" disabled={trace.length <= 1} onClick={() => change({
          inputs: settings.inputs.slice(0, -1),
          marked: settings.marked.slice(0, -1),
          gates: settings.gates.slice(0, -1)
        })}>Remove the last event</button></>}
      <button type="button" disabled={same(settings, startSelection())} onClick={() => setSettings(startSelection())}>Reset</button></FlowControls>
    <FlowReadout>After the last event the gated memory is <strong>{number(trace.at(-1).state)}</strong> and the fixed-gate memory is <strong>{number(trace.at(-1).fixed)}</strong>{trace.at(-1).target === null ? '.' : `; the value to remember is ${number(trace.at(-1).target)}.`}</FlowReadout>
    <StateTable caption="Every update and its distance from the value to remember" headers={['Event', 'Kept', 'Written', 'Gated memory', 'Fixed-gate memory', 'Remember', 'Gated error', 'Fixed error']} rows={trace.map((row, i) => [i, number(row.retained, 4), number(row.incoming, 4), number(row.state, 4), number(row.fixed, 4), row.target === null ? null : number(row.target), row.error === null ? null : number(row.error, 4), row.fixedError === null ? null : number(row.fixedError, 4)])} />
  </FlowLab>;
}
export function StateSelectionInitialFlow() {
  const [initial, setInitial] = useState(4);
  const kept = .99 * initial;
  return <FlowLab id="ssm-selection-initial" label="What survives from before this stream?">
    <StateRetentionDrawing previous={initial} input={9} retention={.99} writeFraction={.01} title="The first event is a distraction" />
    <FlowControls><FlowSlider name="Memory before the stream" value={initial} min={-5} max={5} step={.25} onChange={setInitial} /></FlowControls>
    <FlowReadout>The nearly closed gate keeps {number(kept)} and writes 0.09, so the stream begins with <strong>{number(kept + .09)}</strong> in memory.</FlowReadout>
  </FlowLab>;
}

const startSSD = () => {
  const settings = ssdDefault();
  settings.values[2] = [1, 2];
  settings.chunkSize = 2;
  return settings;
};
const update = (settings, result, step) => ({
  old: step ? result.states[step - 1] : settings.initial,
  decay: settings.decay[step],
  write: settings.write[step],
  read: settings.read[step],
  values: settings.values[step]
});
export function StateSSDStepFlow() {
  const [step, setStep] = useState(2);
  const settings = startSSD(),
    result = ssdOperator(settings);
  return <FlowLab id="ssm-ssd-state" label="Trace one matrix-memory update">
    <StateMatrixWriteDrawing {...update(settings, result, step)} />
    <FlowControls><FlowChoice label="Step" value={step} options={positions(settings.decay)} onChange={setStep} /></FlowControls>
    <FlowReadout>At step {step} the two-number output is <strong>{vector(result.recurrent[step])}</strong>.</FlowReadout>
  </FlowLab>;
}
const fields = {
  write: ['Write b', 'Writing changes the memory, so it can change this output and later ones.'],
  read: ['Read c', 'Reading changes only this output; the memory stays the same.'],
  values: ['Value v', 'This output and later ones can move; earlier ones cannot.']
};
export function StateSSDEditFlow() {
  const [settings, setSettings] = useState(startSSD),
    [step, setStep] = useState(2),
    [field, setField] = useState('write'),
    [entry, setEntry] = useState(0);
  const result = ssdOperator(settings);
  return <FlowLab id="ssm-ssd-edit" label="Which outputs move when one operand changes?">
    <StateMatrixWriteDrawing {...update(settings, result, step)} outputs={result.recurrent} position={step} />
    <FlowControls><FlowChoice label="Step" value={step} options={positions(settings.decay)} onChange={setStep} />
      <FlowChoice label="Change" value={field} options={Object.entries(fields).map(([key, text]) => [key, text[0]])} onChange={setField} />
      <FlowChoice label="Entry" value={entry} options={[[0, '0'], [1, '1']]} onChange={setEntry} />
      <FlowSlider name={`${fields[field][0]}, entry ${entry}`} value={settings[field][step][entry]} min={-8} max={8} step={.25} onChange={value => setSettings({
        ...settings,
        [field]: replace(settings[field], step, replace(settings[field][step], entry, value))
      })} />
      <button type="button" disabled={same(settings, startSSD())} onClick={() => setSettings(startSSD())}>Reset</button></FlowControls>
    <FlowReadout>Output {step} is <strong>{vector(result.recurrent[step])}</strong>. {fields[field][1]}</FlowReadout>
  </FlowLab>;
}
export function StateSSDMemoryFlow() {
  const [decay, setDecay] = useState(.5),
    [initial, setInitial] = useState([[2, 1], [0, 0]]),
    [entry, setEntry] = useState(0);
  const row = Math.floor(entry / 2),
    column = entry % 2;
  const output = [0, 1].map(j => decay * (initial[0][j] + initial[1][j]) + [3, -1][j]);
  return <FlowLab id="ssm-ssd-memory" label="Erase or preset the incoming memory">
    <StateMatrixWriteDrawing old={initial} decay={decay} />
    <FlowControls><FlowSlider name="Decay a" value={decay} min={0} max={1} step={.05} onChange={setDecay} />
      <FlowChoice label="Old S, row and column" value={entry} options={[0, 1, 2, 3].map(index => [index, `${Math.floor(index / 2)}, ${index % 2}`])} onChange={setEntry} />
      <FlowSlider name={`Old S, row ${row}, column ${column}`} value={initial[row][column]} min={-5} max={5} step={.25} onChange={value => setInitial(replace(initial, row, replace(initial[row], column, value)))} /></FlowControls>
    <FlowReadout>The output is <strong>{vector(output)}</strong>. {decay === 0 ? 'The old memory is gone; the new write is still there.' : 'The old memory and the new write arrive separately.'}</FlowReadout>
  </FlowLab>;
}
function useChunks() {
  const [chunkSize, setChunkSize] = useState(2),
    [inspected, setInspected] = useState(1);
  const result = ssdOperator({
    ...startSSD(),
    chunkSize
  });
  const index = Math.min(inspected, result.chunks.length - 1);
  return {
    result,
    chunkSize,
    chunk: result.chunks[index],
    controls: <FlowControls><FlowSlider name="Chunk size q" value={chunkSize} min={1} max={4} step={1} onChange={setChunkSize} />
      <FlowChoice label="Show positions" value={index} options={result.chunks.map((item, i) => [i, item.start === item.stop - 1 ? String(item.start) : `${item.start}–${item.stop - 1}`])} onChange={setInspected} /></FlowControls>
  };
}
export function StateSSDChunkFlow() {
  const {
    result,
    chunkSize,
    chunk,
    controls
  } = useChunks();
  return <FlowLab id="ssm-ssd-chunks" label="Change the grouping without changing the answer">
    <StateSSDChunkDrawing chunk={chunk} length={result.recurrent.length} chunkSize={chunkSize} />
    {controls}
    <FlowReadout>Recurrence, the full matrix and the chunks differ by <strong>{gap(result.difference)}</strong>.</FlowReadout>
    <StateTable caption="Local writes plus incoming memory" headers={['Step', 'Local writes', 'Incoming memory', 'Output']} rows={chunk.total.map((row, i) => [chunk.start + i, vector(chunk.local[i]), vector(chunk.incoming[i]), vector(row)])} />
  </FlowLab>;
}
export function StateSSDBoundaryFlow() {
  const {
    chunk,
    controls
  } = useChunks();
  return <FlowLab id="ssm-ssd-boundary" label="What does one chunk hand to the next?">
    <StateSSDCarryDrawing chunk={chunk} />
    {controls}
    <FlowReadout>This chunk multiplies its incoming memory by <strong>{number(chunk.totalDecay)}</strong> and adds its own writes.</FlowReadout>
    <StateTable caption="Memory handed to the next chunk" headers={['Memory row', 'Incoming', 'Own writes', 'Handed on']} rows={chunk.carry.map((row, i) => [i, vector(row), vector(chunk.ownFinal[i]), vector(row.map((value, j) => chunk.totalDecay * value + chunk.ownFinal[i][j]))])} />
  </FlowLab>;
}
export function StateSSDExtentFlow() {
  const start = () => ({
    ...startSSD(),
    chunkSize: 3
  });
  const [settings, setSettings] = useState(start);
  const result = ssdOperator(settings),
    keys = ['decay', 'write', 'read', 'values'];
  const extra = {
    decay: .5,
    write: [1, 0],
    read: [1, 0],
    values: [0, 0]
  };
  return <FlowLab id="ssm-ssd-extent" label="Does a short last chunk still work?">
    <StateChunkExtentDrawing result={result} chunkSize={3} />
    <FlowControls><button type="button" disabled={settings.decay.length >= 8} onClick={() => setSettings({
        ...settings,
        ...Object.fromEntries(keys.map(key => [key, [...settings[key], extra[key]]]))
      })}>Add a position</button><button type="button" disabled={settings.decay.length <= 1} onClick={() => setSettings({
        ...settings,
        ...Object.fromEntries(keys.map(key => [key, settings[key].slice(0, -1)]))
      })}>Remove the last position</button><button type="button" disabled={same(settings, start())} onClick={() => setSettings(start())}>Reset</button></FlowControls>
    <FlowReadout>{settings.decay.length} {settings.decay.length === 1 ? 'position' : 'positions'}; the last chunk holds {settings.decay.length % 3 || 3}. The three calculations differ by {gap(result.difference)}.</FlowReadout>
    <StateTable caption="Outputs from three calculations" headers={['Position', 'Recurrence', 'Full matrix', 'Chunks']} rows={result.recurrent.map((row, i) => [i, vector(row), vector(result.matrix[i]), vector(result.chunked[i])])} />
  </FlowLab>;
}
export function StateInjectionFlow() {
  const [interval, setInterval] = useState(Math.log(4)),
    [input, setInput] = useState(10);
  const a = Math.exp(-interval);
  return <FlowLab id="ssm-injection" label="Two write conventions with the same retention">
    <StateGateInjectionDrawing interval={interval} value={input} />
    <FlowControls><FlowSlider name="Interval Δ" value={interval} format={value => number(value, 4)} min={0} max={2} step={.05} onChange={setInterval} /><FlowSlider name="Input u" value={input} min={-10} max={10} step={.25} onChange={setInput} /></FlowControls>
    <FlowReadout>Exact hold gives <strong>{number(a * 2 + (1 - a) * input)}</strong>; the ΔB write gives <strong>{number(a * 2 + interval * input)}</strong>. Both keep {number(2 * a)} of the old memory.</FlowReadout>
  </FlowLab>;
}
export function StateSSDInfluenceFlow() {
  const result = ssdOperator(startSSD());
  const table = (caption, matrix) => <StateTable caption={caption} headers={['Output', ...matrix.map((_, i) => `Input ${i}`)]} rows={matrix.map((row, i) => [i, ...row.map((value, j) => j > i && matrix !== result.content ? '—' : number(value))])} />;
  return <><StateSSDFactorDrawing influence={result.influence} />
    {table('Match between read and write, c · b', result.content)}
    {table('Product of the later decays, L', result.mask)}
    {table('Their product: the influence of each input', result.influence)}
  </>;
}
export function StateEndpointFlow() {
  const [mixture, setMixture] = useState(.5),
    [current, setCurrent] = useState(6);
  return <FlowLab id="ssm-endpoints" label="Which endpoint supplies the write?">
    <StateEndpointsDrawing mixture={mixture} current={current} />
    <FlowControls><FlowSlider name="Current endpoint share λ" value={mixture} min={0} max={1} step={.05} onChange={setMixture} /><FlowSlider name="Current input" value={current} min={-10} max={10} step={.25} onChange={setCurrent} /></FlowControls>
    <FlowReadout>Old memory adds 0.5, the previous endpoint adds {number(1 - mixture)} and the current one adds {number(mixture * current)}: <strong>{number(.5 + (1 - mixture) + mixture * current)}</strong>.</FlowReadout>
  </FlowLab>;
}
