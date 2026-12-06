import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import {
  hybridFlowInitialRecords, hybridFlowMemory, hybridFlowBudget, hybridFlowRouter,
  hybridTinySelectiveStep, hybridFlowDiscretization,
} from '../../data/hybrid-memory-flow-models.js';
import { jambaOriginalBudget } from '../../data/hybrid-jamba-models.js';
import {
  HybridRecordsDrawing, HybridSummaryStepDrawing, HybridAddressDrawing,
  HybridFlowDrawing, HybridFlowLabel, HybridFlowWire, HybridFlowValue, HybridCells,
  HybridFlowMatrix, HybridFlowTable, HybridSelectiveObjectsDrawing,
  HybridSelectiveCoefficientsDrawing, HybridSelectiveStateDrawing, HybridSoftmaxCircuit, HybridGateOutputCircuitFor,
  hybridFlowRoles, number, sub,
} from './HybridMemoryFlowFigures.jsx';

/* Every investigation owns its state: no control changes a figure in another section. */

const originalScores = [Math.log(4), Math.log(2), 0, 0];
const originalOutputs = [[2, -1], [0, 3], [-2, 0], [1, 1]];
const startRecords = () => structuredClone(hybridFlowInitialRecords);
const memoryResult = (records, query = 'A', decay = .5, scoreGap = Math.log(9)) => hybridFlowMemory(records, query, decay, scoreGap);
const grouped = value => BigInt(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');


export function HybridFlowSelect({ name, value, onChange, options }) {
  return <label className="hybrid-flow-select"><span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={String(key)} value={key}>{label}</option>)}
    </select>
  </label>;
}

/* ---------------------------------------------------------------- §1 memory */

export function HybridRecordEditFlow() {
  const [records, setRecords] = useState(startRecords), [selected, setSelected] = useState(1), [pin, setPin] = useState(null);
  const index = Math.min(selected, records.length - 1), record = records[index];
  const edit = (field, value) => setRecords(current => current.map((row, position) => position === index ? { ...row, [field]: value } : row));
  const result = memoryResult(records), pinned = pin ? memoryResult(pin) : null;
  return <FlowLab id="hybrid-record-edit" label="Edit a record that both memory routes read">
    <HybridRecordsDrawing records={records} selected={index} />
    <FlowControls>
      <HybridFlowSelect name="Record to edit" value={index} onChange={value => setSelected(Number(value))} options={records.map((row, position) => [position, `arrival ${position + 1}`])} />
      <HybridFlowSelect name="Its key" value={record.key} onChange={value => edit('key', value)} options={['A', 'B', 'C', 'D'].map(key => [key, key])} />
      <FlowSlider name="Its value" value={record.value} min={-10} max={10} step={.1} onChange={value => edit('value', value)} />
      <button type="button" onClick={() => setPin(structuredClone(records))}>Pin these records</button>
      <button type="button" onClick={() => { setRecords(startRecords()); setPin(null); setSelected(1); }}>Reset</button>
    </FlowControls>
    <FlowReadout>With λ = 0.5, the recency summary is <strong>{number(result.summary)}</strong>; the query-A read is <strong>{number(result.attention)}</strong>. {pinned ? `Since the pin, the summary changed by ${number(result.summary - pinned.summary)} and the query-A read by ${number(result.attention - pinned.attention)}.` : 'Relabelling a record changes only the route that reads keys.'}</FlowReadout>
    {pin && <p className="hybrid-flow-pinned">Pinned records: {pin.map(row => `${row.key}:${number(row.value)}`).join(', ')}.</p>}
  </FlowLab>;
}

export function HybridSummaryFlow() {
  const records = hybridFlowInitialRecords;
  const [decay, setDecay] = useState(.5), [position, setPosition] = useState(1);
  const result = memoryResult(records, 'A', decay);
  return <FlowLab id="hybrid-summary-read" label="Follow one coupled numerator and normalizer update">
    <HybridSummaryStepDrawing records={records} decay={decay} position={position} />
    <FlowControls>
      <FlowSlider name="Recency multiplier λ" value={decay} min={0} max={1} step={.01} onChange={setDecay} />
      <FlowSlider name="Arrival to trace" value={position + 1} min={1} max={records.length} step={1} onChange={value => setPosition(value - 1)} />
    </FlowControls>
    <FlowReadout>After arrival {position + 1}, the registers are s = {number(result.states[position][0])} and n = {number(result.states[position][1])}; their ratio is <strong>{number(result.states[position][2])}</strong>. After all three arrivals the summary is {number(result.summary)}.</FlowReadout>
  </FlowLab>;
}

export function HybridAddressFlow() {
  const records = hybridFlowInitialRecords;
  const [query, setQuery] = useState('A'), [scoreGap, setScoreGap] = useState(Math.log(9));
  const result = memoryResult(records, query, .5, scoreGap);
  const matched = records.some(row => row.key === query);
  return <FlowLab id="hybrid-address-read" label="Change the query and follow every signed attention contribution">
    <HybridAddressDrawing records={records} query={query} scoreGap={scoreGap} part="circuit" />
    <FlowControls>
      <HybridFlowSelect name="Query key" value={query} onChange={setQuery} options={[['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D (no record has it)']]} />
      <FlowSlider name="Score gap: matched minus others" value={scoreGap} min={-6} max={6} step={.01} onChange={setScoreGap} />
    </FlowControls>
    <FlowReadout>The weighted contributions sum to <strong>{number(result.attention)}</strong>; the key-blind summary stays {number(result.summary)}. {matched ? 'The matching record receives the score gap; the others score 0.' : 'No key matches, so every score is 0 and the read is a uniform mixture rather than an absence flag.'}</FlowReadout>
    <HybridAddressDrawing records={records} query={query} scoreGap={scoreGap} part="table" />
  </FlowLab>;
}

export function HybridRecordOrderFlow() {
  const [records, setRecords] = useState(startRecords), [selected, setSelected] = useState(0);
  const index = Math.min(selected, records.length - 1);
  const move = direction => {
    setRecords(current => {
      const next = [...current];
      [next[index], next[index + direction]] = [next[index + direction], next[index]];
      return next;
    });
    setSelected(index + direction);
  };
  const result = memoryResult(records);
  const weights = records.map((_, position) => .5 ** (records.length - 1 - position));
  return <FlowLab id="hybrid-record-order" label="Reorder the records without changing their fields">
    <HybridRecordsDrawing records={records} selected={index} weights={weights} />
    <FlowControls>
      <HybridFlowSelect name="Record to move" value={index} onChange={value => setSelected(Number(value))} options={records.map((row, position) => [position, `arrival ${position + 1}: ${row.key}:${number(row.value)}`])} />
      <button type="button" disabled={index === 0} onClick={() => move(-1)}>Move earlier</button>
      <button type="button" disabled={index === records.length - 1} onClick={() => move(1)}>Move later</button>
      <button type="button" onClick={() => { setRecords(startRecords()); setSelected(0); }}>Reset order</button>
    </FlowControls>
    <FlowReadout>The summary is now <strong>{number(result.summary)}</strong>. The query-A read stays <strong>{number(result.attention)}</strong>: reordering these key/value records only permutes the terms of a position-free sum.</FlowReadout>
  </FlowLab>;
}

function HybridGrowthDrawing({ records, result }) {
  const rows = Math.ceil(records.length / 4), last = result.states.at(-1);
  return <HybridFlowDrawing id="memory-growth" label="The summary keeps two registers while the record bank keeps one row per arrival" height={150 + rows * 50}
    caption="Violet: the two summary registers. Cyan: one stored key/value row per arrival. Only the bank grows with the stream.">
    <HybridFlowLabel x={10} y={24} role="computed">summary: 2 registers</HybridFlowLabel>
    <HybridCells x={10} y={38} rows={[[`s ${number(last[0], 3)}`, `n ${number(last[1], 3)}`]]} w={150} h={40} />
    <HybridFlowLabel x={10} y={118} role="input">record bank: {records.length} {records.length === 1 ? 'row' : 'rows'}</HybridFlowLabel>
    <HybridCells x={10} y={132} rows={Array.from({ length: rows }, (_, row) => records.slice(row * 4, row * 4 + 4).map(record => `${record.key}:${number(record.value)}`))} w={106} h={46} role="input" fill="#0d1a22" />
  </HybridFlowDrawing>;
}

export function HybridMemoryCaseFlow() {
  const [records, setRecords] = useState(startRecords);
  const result = memoryResult(records);
  return <FlowLab id="hybrid-memory-case" label="Change the stream length and compare what each memory stores">
    <HybridGrowthDrawing records={records} result={result} />
    <FlowControls>
      <FlowSlider name="Number of arrivals" value={records.length} min={1} max={8} step={1} onChange={length => setRecords(current => Array.from({ length }, (_, position) => current[position] ?? hybridFlowInitialRecords[position] ?? { key: 'A', value: 0 }))} />
    </FlowControls>
    <FlowReadout>The summary still holds two numbers (current ratio {number(result.summary)}); the record bank holds <strong>{records.length}</strong> key/value {records.length === 1 ? 'pair' : 'pairs'}. Arrivals after the third are A:0 records.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- §3 selective state */

export function HybridTinyStateFlow({ view = 'state' }) {
  const [input, setInput] = useState([2, -1]);
  if (view === 'objects') return <HybridSelectiveObjectsDrawing />;
  if (view === 'coefficients') return <HybridSelectiveCoefficientsDrawing />;
  if (view === 'state') return <HybridSelectiveStateDrawing />;
  const trace = hybridTinySelectiveStep({ input });
  return <FlowLab id="hybrid-tiny-output" label="Change the mixer input while the learned weights and old state stay fixed">
    <HybridGateOutputCircuitFor trace={trace} />
    <FlowControls>{input.map((value, channel) => <FlowSlider key={channel} name={<span>Mixer input x{sub(channel)}</span>} value={value} min={-4} max={4} step={.05} onChange={next => setInput(current => current.map((old, index) => index === channel ? next : old))} />)}</FlowControls>
    <FlowReadout>The projected, convolved, selectively written and gated output is <strong>[{trace.output.map(value => number(value)).join(', ')}]</strong>. The old state, both history slots and every learned matrix stay as drawn in this section; only the input changed.</FlowReadout>
    <HybridFlowMatrix matrix={[trace.input, trace.projected, trace.convolution, trace.transformed, trace.delta, trace.writeNorm.values, trace.readNorm.values, trace.state[0], trace.state[1], trace.value, trace.gate]}
      rowNames={['input x', 'projected', 'convolution sum', 'u = SiLU(sum)', 'Δ = softplus', 'B (normalized)', 'C (normalized)', 'new H, channel 0', 'new H, channel 1', 'read + skip', 'gate precursor']} columnNames={['index 0', 'index 1']}
      label="Every intermediate quantity for the current input (Δ, u and gate are per channel; B and C are per state coordinate)" />
  </FlowLab>;
}

export function HybridDiscretizationFlow() {
  const [interval, setInterval] = useState(1), [rate, setRate] = useState(-1);
  const result = hybridFlowDiscretization(rate, interval, 2, 1);
  return <FlowLab id="hybrid-discretization" label="Compare exact constant-input integration with the Δ times input write">
    <HybridFlowDrawing id="discretization" label="One old state receives the same exponential retention and two different constant-input writes" height={350}
      caption="Both branches multiply the old state by the same retention factor exp(AΔ). They differ only in the write added for the constant input f = 2.">
      <HybridFlowValue x={220} y={50} value={1} name="old state" nameAt="right" role="input" />
      {[['exact ZOH', result.exactWrite, result.exactState, 110], ['Δ × input', result.approximateWrite, result.approximateState, 330]].map(([name, write, state, x]) => <g key={name}>
        <HybridFlowWire points={[[220, 79], [220, 98], [x, 98], [x, 117]]} />
        <rect x={x - 95} y={121} width={190} height={78} rx={8} fill="#080808" stroke={hybridFlowRoles.operation} />
        <HybridFlowLabel x={x} y={152} anchor="middle">retain ×{number(result.decay, 5)}</HybridFlowLabel>
        <HybridFlowLabel x={x} y={184} role="computed" anchor="middle">write +{number(write, 5)}</HybridFlowLabel>
        <HybridFlowWire points={[[x, 200], [x, 232]]} />
        <HybridFlowValue x={x} y={268} value={state} radius={36} name={name} nameAt="below" />
      </g>)}
    </HybridFlowDrawing>
    <FlowControls>
      <FlowSlider name="Step interval Δ" value={interval} min={0} max={2} step={.01} onChange={setInterval} />
      <FlowSlider name="Continuous rate A" value={rate} min={-3} max={0} step={.01} onChange={setRate} />
    </FlowControls>
    <FlowReadout>With constant input 2 and starting state 1, exact integration gives <strong>{number(result.exactState)}</strong>; the common selective-model write gives <strong>{number(result.approximateState)}</strong>. Their signed difference is {number(result.approximateState - result.exactState)}. At A = 0 both writes equal Δ times the input; at Δ = 0 both leave the state unchanged.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- §5 request storage */

export function HybridCacheStorageDrawing({ config, rows = ['H', 'history', 'kv'], explain = false }) {
  const result = hybridFlowBudget(config), recurrent = config.layers - config.attentionLayers, channels = config.width * config.expand;
  const all = {
    H: ['H (recurrent state)', `${config.batch} × ${recurrent} × ${grouped(channels)} × ${config.stateSize} × ${config.stateBytes}`, grouped(result.recurrent)],
    history: ['short history', `${config.batch} × ${recurrent} × ${grouped(channels)} × ${config.convWidth} × ${config.convBytes}`, grouped(result.convolution)],
    kv: ['K and V banks', `${config.batch} × ${config.attentionLayers} × 2 × ${config.kvHeads} × ${grouped(result.retained)} × ${config.headWidth} × ${config.kvBytes}`, grouped(result.kv)],
  };
  return <HybridFlowTable caption={explain ? 'Request storage: multiply each row’s factors, then add the rows. H and history: requests × selective layers × channels (d × e) × slots × bytes per scalar. K/V: requests × attention layers × 2 × stored heads × positions × head width × bytes per scalar.' : 'Request storage, factors in the same order as above'}
    headings={['object', 'factors', 'bytes']} rows={[...rows.map(row => all[row]), ['total request', 'sum of all rows', grouped(result.total)]]} />;
}

const budgetViews = {
  request: [['length', 'Input positions', 0, 262144, 1], ['batch', 'Concurrent requests', 1, 32, 1], ['attentionLayers', 'Attention layers (of 32)', 0, 32, 1]],
  state: [['width', 'Model coordinates d', 32, 8192, 32], ['expand', 'Expansion factor e', 1, 4, 1], ['stateSize', 'State coordinates N', 1, 256, 1]],
  heads: [['kvHeads', 'Stored K/V heads', 1, 64, 1], ['headWidth', 'Coordinates per K/V head', 8, 256, 8], ['layers', 'Total depth layers', 4, 96, 1]],
  history: [['convWidth', 'Reserved history slots C', 1, 8, 1], ['stateBytes', 'H bytes per scalar', 1, 4, 1], ['convBytes', 'History bytes per scalar', 1, 4, 1]],
};
const budgetRows = { request: ['H', 'history', 'kv'], state: ['H', 'history'], heads: ['kv'], history: ['H', 'history'] };

export function HybridBudgetFlow({ view = 'request' }) {
  const [budget, setBudget] = useState(() => ({ ...jambaOriginalBudget })), [pin, setPin] = useState(null);
  const result = hybridFlowBudget(budget), pinned = pin ? hybridFlowBudget(pin) : null;
  return <FlowLab id={`hybrid-budget-${view}`} label={`Change the ${view} dimensions of a request budget`}>
    <HybridCacheStorageDrawing config={budget} rows={budgetRows[view]} explain={view === 'request'} />
    <FlowControls>
      {budgetViews[view].map(([key, name, min, max, step]) => <FlowSlider key={key} name={name} value={budget[key]} min={min} max={max} step={step} onChange={value => setBudget(current => ({ ...current, [key]: value }))} />)}
      {view === 'request' && <><button type="button" onClick={() => setPin({ ...budget })}>Pin this budget</button>
        <button type="button" onClick={() => { setBudget({ ...jambaOriginalBudget }); setPin(null); }}>Reset to Jamba-v0.1</button></>}
    </FlowControls>
    <FlowReadout>This request stores <strong>{grouped(result.total)} bytes</strong> ({number(Number(result.total) / 2 ** 30, 6)} GiB). {pinned ? `That is ${grouped(result.total - pinned.total).replace('-', '−')} bytes more than the pinned budget.` : 'The other dimensions stay at the Jamba-v0.1 values.'}</FlowReadout>
  </FlowLab>;
}

export function HybridWindowFlow() {
  const [budget, setBudget] = useState(() => ({ ...jambaOriginalBudget, window: 6 }));
  const result = hybridFlowBudget(budget);
  const expired = budget.length - result.retained;
  const sample = Array.from({ length: Math.min(8, budget.length) }, (_, position) => budget.length - Math.min(8, budget.length) + position);
  const reach = budget.window === null ? budget.length : Math.min(budget.length, budget.window);
  return <FlowLab id="hybrid-budget-window" label="Count the rows kept after applying an attention window">
    <HybridFlowDrawing id="window-records" label="The last integer positions are marked available or expired under the current retention rule" height={150}
      caption={`The last eight of ${grouped(budget.length)} positions. Blue cells are directly addressable; dashed grey cells are outside the window.`}>
      {sample.map((position, index) => {
        const x = 10 + (index % 4) * 107, y = 10 + Math.floor(index / 4) * 70, on = position >= expired;
        return <g key={position}>
          <rect x={x} y={y} width={100} height={56} fill={on ? '#152a3a' : '#151515'} stroke={on ? hybridFlowRoles.input : '#777'} strokeDasharray={on ? undefined : '5 4'} />
          <HybridFlowLabel x={x + 50} y={y + 34} anchor="middle" color={on ? hybridFlowRoles.input : '#999'}>{position}</HybridFlowLabel>
        </g>;
      })}
    </HybridFlowDrawing>
    <FlowControls>
      <HybridFlowSelect name="Retention rule" value={budget.window === null ? 'full' : 'window'} onChange={value => setBudget(current => ({ ...current, window: value === 'full' ? null : 6 }))} options={[['full', 'Full causal bank'], ['window', 'Fixed window W']]} />
      {budget.window !== null && <FlowSlider name="Window positions W" value={budget.window} min={1} max={262144} step={1} onChange={window => setBudget(current => ({ ...current, window }))} />}
      <FlowSlider name="K/V bytes per scalar" value={budget.kvBytes} min={1} max={4} step={1} onChange={kvBytes => setBudget(current => ({ ...current, kvBytes }))} />
    </FlowControls>
    <FlowReadout>K/V keeps <strong>{grouped(reach)}</strong> positions per attention layer and occupies {grouped(result.kv)} bytes; {grouped(expired)} earlier positions are outside direct reach. H still occupies {grouped(result.recurrent)} bytes. A window changes which representations can be read; it is not an exact compression of full attention.</FlowReadout>
  </FlowLab>;
}


/* ---------------------------------------------------------------- §7 router */

export function HybridRouterScoreFlow() {
  const [scores, setScores] = useState(() => [...originalScores]), [k, setK] = useState(2), [selected, setSelected] = useState(2);
  const result = hybridFlowRouter(scores, originalOutputs, k).retained;
  return <FlowLab id="hybrid-router-scores" label="Change one expert's score and the number of selected experts">
    <HybridSoftmaxCircuit scores={scores} labels={scores.map((_, index) => `expert E${sub(index)}`)} inputRole="input" selected={result.selected} />
    <FlowControls>
      <HybridFlowSelect name="Expert score to change" value={selected} onChange={value => setSelected(Number(value))} options={[0, 1, 2, 3].map(index => [index, `E${index}`])} />
      <FlowSlider name={<span>E{sub(selected)} score</span>} value={scores[selected]} min={-8} max={8} step={.01} onChange={value => setScores(current => current.map((score, index) => index === selected ? value : score))} />
      <FlowSlider name="Selected experts k" value={k} min={1} max={4} step={1} onChange={setK} />
      <button type="button" onClick={() => { setScores([...originalScores]); setK(2); }}>Reset scores</button>
    </FlowControls>
    <FlowReadout>Selected {result.selected.map(index => `E${index}`).join(', ')} with weights {result.weights.map(value => number(value, 4)).join(', ')} give output <strong>[{result.output.map(value => number(value, 4)).join(', ')}]</strong>. {result.boundaryTie ? 'A tie sits at the selection boundary; this implementation takes the lower expert ID first.' : 'Changing an unselected score still changes the shared denominator.'}</FlowReadout>
    <HybridFlowMatrix matrix={originalOutputs} rowNames={['E0 output', 'E1 output', 'E2 output', 'E3 output']} columnNames={['coordinate 0', 'coordinate 1']} label="The four expert output vectors used here (fixed in this investigation)" />
  </FlowLab>;
}

function HybridExpertMixDrawing({ values, result }) {
  return <HybridFlowDrawing id="expert-mix" label="Each selected expert output is multiplied by its weight and added; unselected outputs are not used" height={400}>
    <HybridFlowLabel x={125} y={22} role="input">output</HybridFlowLabel>
    <HybridFlowLabel x={322} y={22} role="computed">weighted</HybridFlowLabel>
    {values.map((row, index) => {
      const y = 40 + index * 70, rank = result.selected.indexOf(index), on = rank >= 0;
      return <g key={index}>
        {on && <rect x={4} y={y - 6} width={432} height={52} fill="none" stroke="#eee" />}
        <HybridFlowLabel x={12} y={y + 26} color={on ? '#eee' : '#aaa'}>E{sub(index)}</HybridFlowLabel>
        <HybridFlowLabel x={50} y={y + 26} role="computed">p {number(result.probabilities[index], 3)}</HybridFlowLabel>
        <HybridCells x={125} y={y} rows={[row]} w={48} h={40} role={on ? 'input' : 'operation'} fill="#0d0d0d" dash={on ? undefined : '4 4'} digits={1} />
        {on ? <><HybridFlowLabel x={228} y={y + 26} role="computed">× {number(result.weights[rank], 3)}</HybridFlowLabel>
          <HybridCells x={322} y={y} rows={[result.contributions[rank]]} w={56} h={40} digits={2} /></>
          : <HybridFlowLabel x={228} y={y + 26} color="#aaa">not used</HybridFlowLabel>}
      </g>;
    })}
    <HybridFlowLabel x={228} y={356}>sum</HybridFlowLabel>
    <HybridCells x={322} y={330} rows={[result.output]} w={56} h={40} digits={2} />
  </HybridFlowDrawing>;
}

export function HybridRouterValueFlow() {
  const [values, setValues] = useState(() => structuredClone(originalOutputs)), [k, setK] = useState(2);
  const [target, setTarget] = useState(4), [renormalize, setRenormalize] = useState(false);
  const expert = Math.floor(target / 2), coordinate = target % 2;
  const results = hybridFlowRouter(originalScores, values, k), result = renormalize ? results.renormalized : results.retained;
  return <FlowLab id="hybrid-router-values" label="Change one expert output, the number of selected experts or the weighting rule">
    <HybridExpertMixDrawing values={values} result={result} />
    <FlowControls>
      <HybridFlowSelect name="Output coordinate to change" value={target} onChange={value => setTarget(Number(value))} options={[0, 1, 2, 3].flatMap(index => [[2 * index, `E${index}, coordinate 0`], [2 * index + 1, `E${index}, coordinate 1`]])} />
      <FlowSlider name={<span>E{sub(expert)} coordinate {coordinate}</span>} value={values[expert][coordinate]} min={-10} max={10} step={.1} onChange={value => setValues(current => current.map((row, index) => row.map((old, column) => index === expert && column === coordinate ? value : old)))} />
      <FlowSlider name="Selected experts k" value={k} min={1} max={4} step={1} onChange={setK} />
      <HybridFlowSelect name="Selected-weight rule" value={renormalize ? 'renormalized' : 'retained'} onChange={value => setRenormalize(value === 'renormalized')} options={[['retained', 'Full probabilities (Jamba)'], ['renormalized', 'Renormalized weights']]} />
      <button type="button" onClick={() => { setValues(structuredClone(originalOutputs)); setK(2); setRenormalize(false); }}>Reset</button>
    </FlowControls>
    <FlowReadout>The mixture is <strong>[{result.output.map(value => number(value, 4)).join(', ')}]</strong> (full probabilities give [{results.retained.output.map(value => number(value, 4)).join(', ')}]; renormalized weights give [{results.renormalized.output.map(value => number(value, 4)).join(', ')}]). {result.selected.includes(expert) ? `E${expert} is selected, so its edited coordinate enters the sum.` : `E${expert} is not selected, so editing its output alone changes nothing.`} {k === 4 ? 'All four experts are selected, so the selected mass is 1 and the two rules coincide.' : ''}</FlowReadout>
  </FlowLab>;
}

