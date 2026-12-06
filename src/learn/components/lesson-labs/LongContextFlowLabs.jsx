import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout, flowNumber as f } from './LessonFlow.jsx';
import { NeuralPlot } from './NeuralLessonElements.jsx';
import { longContextDefaults, retainedRead, recurrenceTrace, latentRead } from '../../data/long-context-models.js';
import { LongSegmentDrawing, LongRecurrenceDrawing, LongLatentReadDrawing, LongCausalDrawing, LongPositionPolicyDrawing, LongTable } from './LongContextDrawings.jsx';
import './long-context-flow.css';
import { useLongContextResource } from './LongContextLabs.jsx';

const update = (items, selected, change) => items.map((item, i) => i === selected ? { ...item, ...change } : item);
const list = count => Array.from({ length: count }, (_, i) => [i, String(i)]);
const nextId = (items, letter) => letter + (Math.max(...items.map(item => Number(item.id.slice(1)))) + 1);
const swap = (items, i, j) => { const copy = [...items]; [copy[i], copy[j]] = [copy[j], copy[i]]; return copy; };
// State that can tell whether there is anything to reset.
function useLabState(create) {
  const [state, setState] = useState(create);
  const initial = useMemo(() => JSON.stringify(create()), []);
  return [state, change => setState(old => ({ ...old, ...(typeof change === 'function' ? change(old) : change) })), JSON.stringify(state) !== initial, () => setState(create())];
}
export function LongSelect({ name, value, onChange, options }) {
  return <label className="flow-select"><span>{name}</span><select aria-label={name} value={value} onChange={e => onChange(typeof value === 'number' ? Number(e.target.value) : e.target.value)}>{options.map(([v, label]) => <option value={v} key={v}>{label}</option>)}</select></label>;
}
const Act = ({ label, onClick, disabled, children }) => <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}>{children}</button>;

const memoryStart = () => ({ records: longContextDefaults(), memory: 2, segment: 2, query: 4, record: 2, beta: 0, excluded: [] });
export function LongMemoryFlowLab() {
  const [s, set, changed, reset] = useLabState(memoryStart), [mode, setMode] = useState('window');
  const last = s.records.length - 1, query = Math.min(s.query, last), record = Math.min(s.record, last);
  const read = retainedRead(s.records, s.segment, s.memory, query, s.beta, s.excluded), selected = read.rows[record];
  // A changed window or record list can make an excluded donor the only legal one, so exclusions restart.
  const reshape = change => set({ ...change, excluded: [] });
  const excluded = s.excluded.includes(selected.id);
  const recordSelect = <LongSelect name="Record" value={record} onChange={value => set({ record: value })} options={s.records.map((r, i) => [i, `${r.id}, position ${i}`])} />;
  const querySelect = <LongSelect name="Query position" value={query} onChange={value => reshape({ query: value })} options={list(s.records.length)} />;
  return <FlowLab id="long-context-memory" label="Which stored records can one query read?">
    <LongSegmentDrawing name="memory-lab" records={s.records} memory={s.memory} segment={s.segment} query={query} beta={s.beta} excluded={s.excluded} selected={mode === 'record' || mode === 'list' ? record : -1} />
    <FlowControls>
      <LongSelect name="Change" value={mode} onChange={setMode} options={[['window', 'Window'], ['record', 'One record'], ['distance', 'Distance'], ['list', 'Record list']]} />
      {mode === 'window' && <><FlowSlider name="Segment length L" value={s.segment} onChange={v => reshape({ segment: v })} min={1} max={8} step={1} /><FlowSlider name="Kept rows M" value={s.memory} onChange={v => reshape({ memory: v })} min={0} max={16} step={1} />{querySelect}</>}
      {mode === 'record' && <>{recordSelect}<FlowSlider name="Key" value={s.records[record].key} format={v => f(v, 3)} onChange={v => set({ records: update(s.records, record, { key: v }) })} min={-4} max={4} step={.05} /><FlowSlider name="Value" value={s.records[record].value} onChange={v => set({ records: update(s.records, record, { value: v }) })} min={-10} max={10} step={.1} /></>}
      {mode === 'distance' && <><FlowSlider name="Distance penalty β" value={s.beta} onChange={v => set({ beta: v })} min={0} max={1} step={.01} />{querySelect}</>}
      {mode === 'list' && <>{recordSelect}<div className="long-actions">
        <Act label="Move the record one position earlier" disabled={record === 0} onClick={() => reshape({ records: swap(s.records, record - 1, record), record: record - 1 })}>Up</Act>
        <Act label="Move the record one position later" disabled={record === last} onClick={() => reshape({ records: swap(s.records, record + 1, record), record: record + 1 })}>Down</Act>
        <Act label="Add a record at the end" disabled={s.records.length >= 16} onClick={() => reshape({ records: [...s.records, { id: nextId(s.records, 'R'), key: 0, value: 0 }] })}>Add</Act>
        <Act label="Remove the record" disabled={s.records.length <= 1} onClick={() => reshape({ records: s.records.filter((_, i) => i !== record) })}>Remove</Act>
        <Act label={excluded ? 'Let the query read this record again' : 'Exclude this record from the read'} disabled={!excluded && (selected.status !== 'legal' || read.legalIds.length === 1)} onClick={() => set({ excluded: excluded ? s.excluded.filter(id => id !== selected.id) : [...s.excluded, selected.id] })}>{excluded ? 'Restore' : 'Exclude'}</Act>
      </div></>}
      <button type="button" onClick={reset} disabled={!changed}>Reset</button>
    </FlowControls>
    <FlowReadout>Query {query} reads {read.legalIds.length} of {s.records.length} records and returns <strong>{f(read.output, 4)}</strong>.</FlowReadout>
    <LongTable caption="How each readable record contributes" cards={24} limit={12} headers={['Record', 'Score', 'Share', 'Share × value']} rows={read.rows.filter(row => row.status === 'legal').map(row => [row.id, f(row.score, 4), f(row.weight, 4), f(row.contribution, 4)])} />
  </FlowLab>;
}

const recurrenceStart = () => ({ events: Array.from({ length: 6 }, (_, i) => ({ x: i ? 0 : 1, input: 1, recurrence: .125 })), event: 1, base: .8, initial: 0 });
export function LongRecurrenceFlowLab() {
  const [s, set, changed, reset] = useLabState(recurrenceStart), [mode, setMode] = useState('event');
  const event = Math.min(s.event, s.events.length - 1), e = s.events[event];
  const trace = useMemo(() => recurrenceTrace(s.events, s.base, s.initial), [s.events, s.base, s.initial]);
  const edit = change => set({ events: update(s.events, event, change) });
  const eventSelect = <LongSelect name="Event" value={event} onChange={value => set({ event: value })} options={s.events.map((_, i) => [i, `Event ${i + 1}`])} />;
  return <FlowLab id="long-context-recurrence" label="What does each event leave in the state?">
    <LongRecurrenceDrawing events={s.events} base={s.base} initial={s.initial} event={event} />
    <FlowControls>
      <LongSelect name="Change" value={mode} onChange={setMode} options={[['event', 'One event'], ['start', 'Start and base'], ['order', 'Event order']]} />
      {mode === 'event' && <>{eventSelect}<FlowSlider name="Input x" value={e.x} onChange={v => edit({ x: v })} min={-3} max={3} step={.05} /><FlowSlider name="Input gate i" value={e.input} onChange={v => edit({ input: v })} min={0} max={1} step={.01} /><FlowSlider name="Gate r" value={e.recurrence} onChange={v => edit({ recurrence: v })} min={0} max={1} step={.001} /></>}
      {mode === 'start' && <><FlowSlider name="Initial state" value={s.initial} onChange={v => set({ initial: v })} min={-3} max={3} step={.05} /><FlowSlider name="Decay base" value={s.base} onChange={v => set({ base: v })} min={.05} max={.999} step={.001} /></>}
      {mode === 'order' && <>{eventSelect}<div className="long-actions">
        <Act label="Reverse the events together with their gates" onClick={() => set({ events: [...s.events].reverse() })}>Reverse</Act>
        <Act label="Add a silent event at the end" disabled={s.events.length >= 16} onClick={() => set({ events: [...s.events, { x: 0, input: 1, recurrence: .125 }] })}>Add</Act>
        <Act label="Remove the selected event" disabled={s.events.length <= 1} onClick={() => set({ events: s.events.filter((_, i) => i !== event) })}>Remove</Act>
      </div></>}
      <button type="button" onClick={reset} disabled={!changed}>Reset</button>
    </FlowControls>
    <FlowReadout>After {trace.length} {trace.length === 1 ? 'event' : 'events'} the state is <strong>{f(trace.at(-1).state, 6)}</strong>.</FlowReadout>
    <LongTable caption="Every update, and what each event still adds to the final state" cards={34} limit={12} headers={['Event', 'x, i, r', 'Kept', 'Written', 'State', 'Left at the end']} rows={trace.map((r, i) => [i + 1, `${f(s.events[i].x)}, ${f(s.events[i].input)}, ${f(s.events[i].recurrence)}`, f(r.retained, 4), f(r.injection, 4), f(r.state, 4), f(trace.at(-1).contributions[i], 4)])} />
  </FlowLab>;
}

const latentStart = () => ({ records: [-1, 0, 1].map((position, i) => ({ id: `P${i}`, position, value: 2 + 4 * i, comparison: 6 * i })), queries: [-Math.log(2), Math.log(2)], record: 0, latent: 0 });
export function LongLatentFlowLab() {
  const [s, set, changed, reset] = useLabState(latentStart), [mode, setMode] = useState('question');
  const record = Math.min(s.record, s.records.length - 1), latent = Math.min(s.latent, s.queries.length - 1), selected = s.records[record];
  const reads = latentRead(s.records, s.queries), comparison = latentRead(s.records.map(r => ({ ...r, value: r.comparison })), s.queries);
  const edit = change => set({ records: update(s.records, record, change) });
  const gap = Math.max(...reads.map((r, i) => Math.abs(r.output - comparison[i].output)));
  const recordSelect = <LongSelect name="Record" value={record} onChange={value => set({ record: value })} options={s.records.map((r, i) => [i, `Record ${i + 1}`])} />;
  return <FlowLab id="long-context-latent" label="What can a few question rows tell apart?">
    <LongLatentReadDrawing records={s.records} queries={s.queries} latent={latent} reads={reads} comparison={comparison} selected={mode === 'question' ? -1 : record} />
    <FlowControls>
      <LongSelect name="Change" value={mode} onChange={setMode} options={[['question', 'Questions'], ['record', 'One record'], ['list', 'Record list']]} />
      {mode === 'question' && <><LongSelect name="Question row" value={latent} onChange={value => set({ latent: value })} options={s.queries.map((_, i) => [i, `Row ${i + 1}`])} /><FlowSlider name="Query q" value={s.queries[latent]} format={v => f(v, 3)} onChange={v => set({ queries: s.queries.map((q, i) => i === latent ? v : q) })} min={-3} max={3} step={.01} /><div className="long-actions">
        <Act label="Add a question row" disabled={s.queries.length >= 4} onClick={() => set({ queries: [...s.queries, 1], latent: s.queries.length })}>Add row</Act>
        <Act label="Remove this question row" disabled={s.queries.length <= 1} onClick={() => set({ queries: s.queries.filter((_, i) => i !== latent) })}>Remove</Act>
        <Act label="Use one uniform question" disabled={s.queries.length === 1 && s.queries[0] === 0} onClick={() => set({ queries: [0], latent: 0 })}>One uniform</Act>
      </div></>}
      {mode === 'record' && <>{recordSelect}<FlowSlider name="Tag" value={selected.position} onChange={v => edit({ position: v })} min={-2} max={2} step={.05} /><FlowSlider name="Value A" value={selected.value} onChange={v => edit({ value: v })} min={-12} max={12} step={.1} /><FlowSlider name="Value B" value={selected.comparison} onChange={v => edit({ comparison: v })} min={-12} max={12} step={.1} /></>}
      {mode === 'list' && <>{recordSelect}<div className="long-actions">
        <Act label="Rotate whole records: tags move with their values" disabled={s.records.length < 2} onClick={() => set({ records: [s.records.at(-1), ...s.records.slice(0, -1)] })}>Rotate records</Act>
        <Act label="Rotate only the values under fixed tags" disabled={s.records.length < 2} onClick={() => set({ records: s.records.map((r, i) => { const from = s.records[(i + s.records.length - 1) % s.records.length]; return { ...r, value: from.value, comparison: from.comparison }; }) })}>Rotate values</Act>
        <Act label="Add a record with tag 0 and values 0" disabled={s.records.length >= 8} onClick={() => set({ records: [...s.records, { id: nextId(s.records, 'P'), position: 0, value: 0, comparison: 0 }] })}>Add</Act>
        <Act label="Remove the selected record" disabled={s.records.length <= 1} onClick={() => set({ records: s.records.filter((_, i) => i !== record) })}>Remove</Act>
      </div></>}
      <button type="button" onClick={reset} disabled={!changed}>Reset</button>
    </FlowControls>
    <FlowReadout>{gap < 5e-7 ? <><strong>Streams A and B now give identical answers.</strong></> : <>The answers for A and B differ by up to <strong>{f(gap, 4)}</strong>.</>}</FlowReadout>
    <LongTable caption="What every question row returns" cards={20} headers={['Question row', 'q', 'Stream A', 'Stream B']} rows={reads.map((r, i) => [i + 1, f(s.queries[i], 3), f(r.output, 6), f(comparison[i].output, 6)])} />
  </FlowLab>;
}

export function LongCausalFlowLab() {
  const [crossMask, setCross] = useState(true), [selfMask, setSelf] = useState(true), [future, setFuture] = useState(4);
  const values = [0, 1, 2, 3, future];
  const first = (crossMask ? values.slice(0, 4) : values).reduce((a, b) => a + b, 0) / (crossMask ? 4 : 5);
  const later = values.reduce((a, b) => a + b, 0) / 5, final = selfMask ? first : (first + later) / 2;
  return <FlowLab id="long-context-causal" label="Close direct and indirect future paths">
    <LongCausalDrawing crossMask={crossMask} selfMask={selfMask} />
    <FlowControls><label className="long-check"><input type="checkbox" checked={crossMask} onChange={e => setCross(e.target.checked)} /><span>Hide input 4 from z₃</span></label><label className="long-check"><input type="checkbox" checked={selfMask} onChange={e => setSelf(e.target.checked)} /><span>Hide z₄ from z₃</span></label><FlowSlider name="Value of input 4" value={future} onChange={setFuture} min={-10} max={10} step={.1} /></FlowControls>
    <FlowReadout>z₃ reads the inputs as {f(first, 4)}, z₄ reads {f(later, 4)}, and z₃ returns <strong>{f(final, 4)}</strong> for token 4. {crossMask && selfMask ? 'Input 4 cannot change it.' : 'Input 4 can change it: the answer leaks.'}</FlowReadout>
  </FlowLab>;
}

export function LongPositionPolicyFlowLab() {
  const [pair, setPair] = useState(0), [factor, setFactor] = useState(2), [prefix, setPrefix] = useState(3);
  const theta = pair ? .01 : 1, first = 2 * theta / (2 < prefix ? 1 : factor), second = 4 * theta / (4 < prefix ? 1 : factor);
  return <FlowLab id="long-context-position-policy" label="Compare a rotary pair across an unscaled prefix boundary">
    <LongPositionPolicyDrawing pair={pair} factor={factor} prefix={prefix} />
    <FlowControls><LongSelect name="Coordinate pair" value={pair} onChange={setPair} options={[[0, 'Pair 1, θ=1'], [1, 'Pair 2, θ=.01']]} /><FlowSlider name="Extension factor" value={factor} onChange={setFactor} min={1} max={8} step={.1} /><FlowSlider name="Prefix threshold" value={prefix} onChange={setPrefix} min={0} max={5} step={1} /></FlowControls>
    <FlowReadout>Position 2 turns by {f(first, 6)} rad and position 4 by {f(second, 6)} rad. The cosine of the difference between them is <strong>{f(Math.cos(second - first), 6)}</strong>.</FlowReadout>
  </FlowLab>;
}

// Load a saved file only when its figure is near the screen.
export function useNear() {
  const [near, setNear] = useState(false), region = useRef(null);
  useEffect(() => {
    if (!globalThis.IntersectionObserver) { setNear(true); return; }
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '500px' });
    if (region.current) observer.observe(region.current);
    return () => observer.disconnect();
  }, []);
  return [region, near];
}
export function LongMeasuredHistory() {
  const [region, near] = useNear(), [selected, setSelected] = useState(0);
  const resource = useLongContextResource('trajectory-results.json', near, true);
  const run = resource.data?.models[selected];
  return <div ref={region}><FlowLab id="long-context-recorded-history" label="Fit and validation loss for the four latent models">
    {resource.error ? <><p role="alert">{resource.error}</p><FlowControls><button type="button" onClick={resource.retry}>Retry loading the loss histories</button></FlowControls></> : !run ? <p role="status">Loading the four 80-epoch loss histories…</p> : <>
      <NeuralPlot title={`Loss by epoch: N=${run.latents}, seed ${run.seed}`} xLabel="full-batch epoch" yLabel="mean cross-entropy" xDomain={[1, 80]} yDomain={[0, Math.max(...run.history.flatMap(r => [r[1], r[2]])) * 1.03]} series={[{ label: 'Fit loss', color: '#baa1e3', values: run.history.map(r => [r[0], r[1]]) }, { label: 'Validation loss', color: '#dedede', dashed: true, values: run.history.map(r => [r[0], r[2]]) }]} />
      <FlowControls><LongSelect name="Fitted model" value={selected} onChange={setSelected} options={resource.data.models.map((r, i) => [i, `N=${r.latents}, seed ${r.seed}`])} /></FlowControls>
      <FlowReadout>Validation loss is lowest at epoch <strong>{run.best_epoch}</strong>, where fit loss is {f(run.history[run.best_epoch - 1][1], 4)} and validation loss {f(run.history[run.best_epoch - 1][2], 4)}.</FlowReadout>
    </>}
  </FlowLab></div>;
}
