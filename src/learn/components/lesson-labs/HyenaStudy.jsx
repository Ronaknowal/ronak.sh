import { useEffect, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Arrow, Bars, DnaStrip, Drawing, Exact, HyenaTable, Label, Op, Plot, Value, f, input, learned, positionLabel, short } from './HyenaDrawingKit.jsx';
import { FilterNetworkFigure } from './HyenaFlowFigures.jsx';
import { alphabet, classes, generateFilter, prepareHyenaModel, spliceForward } from '../../data/hyena-convolution-models.js';
import { hyenaExamples as examples } from '../../data/hyena-example-inputs.js';

const base = '/learn-code/hyena-long-convolution-models/';
const models = [['gated_29', 'gated, 29'], ['gated_71', 'gated, 71'], ['ungated_29', 'ungated, 29'], ['linear_29', 'linear, 29']];
const assets = new Map(), prepared = new WeakMap();
function loadAsset(name) {
  if (!assets.has(name)) {
    const promise = fetch(base + name).then(r => { if (!r.ok) throw Error('Saved file unavailable'); return r.json(); }).catch(error => { assets.delete(name); throw error; });
    assets.set(name, promise);
  }
  return assets.get(name);
}
function run(sequence, model, options = {}) {
  if (!prepared.has(model)) prepared.set(model, prepareHyenaModel(model));
  return spliceForward(sequence, model, { ...options, preparedFilters: prepared.get(model) });
}
function useNear() {
  const ref = useRef(null), [near, setNear] = useState(false);
  useEffect(() => {
    if (!globalThis.IntersectionObserver) { setNear(true); return; }
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, near];
}
function useAsset(name, enabled) {
  const [state, setState] = useState({}), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    loadAsset(name).then(data => { if (active) setState({ name, data }); }).catch(() => { if (active) setState({ name, error: true }); });
    return () => { active = false; };
  }, [name, enabled, attempt]);
  // Until another file arrives, keep showing the last one that loaded.
  return { data: state.data, error: state.error && state.name === name, retry: () => setAttempt(n => n + 1) };
}
function Waiting({ error, retry }) {
  return error ? <p role="alert">The saved model could not load. <button type="button" onClick={retry}>Try again</button></p> : <p role="status">Loading the saved model…</p>;
}

export function LearnedFilterFigure() {
  const [ref, near] = useNear(), [block, setBlock] = useState(0), [channel, setChannel] = useState(0), asset = useAsset('model-gated_29.json', near);
  const filter = useMemo(() => asset.data && generateFilter(asset.data, block), [asset.data, block]);
  const curve = rows => rows.map((row, r) => [r, row[channel]]);
  return <FlowLab label="One trained filter"><div ref={ref}>
    <FilterNetworkFigure />
    {filter ? <>
      <Plot title="A trained filter: raw values × envelope = coefficients" xLabel="lag r" yLabel="value" series={[{ label: 'coefficient h', values: curve(filter.kernel) }, { label: 'raw network value', values: curve(filter.raw) }, { label: 'positive envelope', values: curve(filter.window) }]} />
      <FlowControls><FlowSlider name="Block" value={block} min={0} max={1} step={1} onChange={setBlock} /><FlowSlider name="Channel" value={channel} min={0} max={15} step={1} onChange={setChannel} /></FlowControls>
      <FlowReadout>Block {block}, channel {channel}: the current input has coefficient {f(filter.kernel[0][channel], 4)} and the input 30 places back has <strong>{f(filter.kernel[30][channel], 4)}</strong>. Every channel uses the same ruler.</FlowReadout>
    </> : <Waiting {...asset} />}
  </div></FlowLab>;
}

export function DnaStudy({ view = 'edit' }) {
  return view === 'edit' ? <EditLab /> : view === 'model' ? <ModelLab /> : <TraceLab />;
}
const start = examples.freshSequence;
function EditLab() {
  const [ref, near] = useNear(), model = useAsset('model-gated_29.json', near), data = useAsset('validation-sequences.json', near);
  const [s, setState] = useState({ row: 1, source: start.source_id, label: 'EI', original: start.sequence, sequence: start.sequence, from: 30, to: 31 }), edit = patch => setState(old => ({ ...old, ...patch }));
  const original = useMemo(() => model.data && run(s.original, model.data), [model.data, s.original]), current = useMemo(() => model.data && run(s.sequence, model.data), [model.data, s.sequence]);
  const changed = [...s.sequence].flatMap((c, i) => c !== s.original[i] ? [i] : []), span = s.sequence.slice(s.from, s.to + 1), same = [...span].every(c => c === span[0]);
  const chooseRow = row => { const r = data.data.rows[row]; edit({ row, source: r.sourceId, label: r.label, original: r.sequence, sequence: r.sequence }); };
  const fill = symbol => symbol && edit({ sequence: [...s.sequence].map((c, i) => i >= s.from && i <= s.to ? symbol : c).join('') });
  return <FlowLab id="hyena-dna-edit" label="Edit a DNA window and watch the class"><div ref={ref}>{current && data.data ? <>
    <DnaStrip title="The window the model reads" sequence={s.sequence} reference={s.original} selected={[s.from, s.to]} note={null} />
    <FlowControls>
      <FlowSlider name="Validation row" value={s.row} min={0} max={459} step={1} onChange={chooseRow} />
      <FlowSlider name="From index" value={s.from} min={0} max={59} step={1} onChange={from => edit({ from, to: Math.max(from, s.to) })} /><FlowSlider name="To index" value={s.to} min={0} max={59} step={1} onChange={to => edit({ to, from: Math.min(to, s.from) })} />
      <label className="hy-field"><span>Replace with</span><select value={same ? span[0] : ''} onChange={e => fill(e.target.value)}>{!same && <option value="" disabled>choose</option>}{[...alphabet].map(c => <option key={c}>{c}</option>)}</select></label>
      <button type="button" disabled={!changed.length} onClick={() => edit({ sequence: s.original })}>Undo all edits</button>
    </FlowControls>
    <FlowReadout>The model now says <strong>{classes[current.prediction]}</strong>. {changed.length ? <>{changed.length} {changed.length === 1 ? 'symbol' : 'symbols'} edited; no class was measured for this window.</> : <>Source row {s.source}; observed class {s.label}.</>}</FlowReadout>
    <Bars title="Class probabilities" current={current.probabilities} reference={original.probabilities} />
  </> : <Waiting error={model.error || data.error} retry={() => { model.retry(); data.retry(); }} />}</div></FlowLab>;
}

function ModelLab() {
  const [ref, near] = useNear(), [s, setState] = useState({ text: start.sequence, sequence: start.sequence, id: 'gated_29', taps: 60, open: false, kept: null }), edit = patch => setState(old => ({ ...old, ...patch })), model = useAsset(`model-${s.id}.json`, near);
  const kind = model.data?.kind, normal = useMemo(() => model.data && run(s.sequence, model.data), [model.data, s.sequence]), current = useMemo(() => model.data && run(s.sequence, model.data, { kernelLimit: s.taps, gatesOff: s.open }), [model.data, s.sequence, s.taps, s.open]);
  const type = value => { const text = value.toUpperCase().replace(/\s/g, ''), valid = text.length === 60 && [...text].every(c => alphabet.includes(c)); edit(valid ? { text, sequence: text } : { text }); };
  const reference = s.kept || normal?.probabilities;
  return <FlowLab id="hyena-dna-model" label="Change the model instead of the sequence"><div ref={ref}>{current ? <>
    <Bars title="Class probabilities for the typed window" current={current.probabilities} reference={reference} note={`Filled bars: with your changes. White outlines: ${s.kept ? 'the result you kept' : 'the same model, unchanged'}.`} />
    <FlowControls>
      <label className="hy-field"><span>Saved model and its seed</span><select value={s.id} onChange={e => edit({ id: e.target.value })}>{models.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <FlowSlider name="Filter taps to keep" value={s.taps} min={1} max={60} step={1} onChange={taps => edit({ taps })} />
      <label className="hy-check"><input type="checkbox" checked={s.open} onChange={e => edit({ open: e.target.checked })} />Set every gate to 1</label>
      <button type="button" onClick={() => edit({ kept: s.kept ? null : [...current.probabilities] })}>{s.kept ? 'Stop comparing' : 'Keep this result to compare'}</button>
      <label className="hy-field"><span>Sixty symbols</span><textarea value={s.text} rows={2} spellCheck={false} aria-invalid={s.text !== s.sequence} onChange={e => type(e.target.value)} />{s.text !== s.sequence && <small role="alert">Use exactly 60 symbols from A, C, G, T, D, N, R and S. The last valid window is still shown.</small>}</label>
    </FlowControls>
    <FlowReadout>The model says <strong>{classes[current.prediction]}</strong>; unchanged it says {classes[normal.prediction]}. {kind === 'linear' ? 'The linear model has no filter or gates, so those two controls do nothing.' : kind === 'ungated' ? 'This model was trained with every gate at 1, so that box does nothing.' : 'The weights were not trained again after these changes.'}</FlowReadout>
    <Exact summary="Scores before and after softmax"><HyenaTable headers={['Class', 'Score before softmax', 'Probability']} rows={classes.map((c, i) => [c, f(current.logits[i], 4), f(current.probabilities[i], 5)])} /></Exact>
  </> : <Waiting {...model} />}</div></FlowLab>;
}

function Trace({ block, channel, j, skip }) {
  const z = block.transmitted[j][channel], h = block.kernel[59 - j][channel], y = i => 18 + i * 62;
  return <Drawing title={`Sender ${j} to position 59, channel ${channel}`} height={516} note="Values are rounded to fit.">
    <Value x={50} y={y(0)} value={`k = ${short(block.key[j][channel])}`} color={input} /><Value x={190} y={y(0)} value={`v = ${short(block.value[j][channel])}`} color={input} /><Arrow x1={50} y1={33} x2={106} y2={65} /><Arrow x1={190} y1={33} x2={134} y2={65} />
    <Op x={120} y={y(1)} symbol="×" /><Arrow x1={120} y1={95} x2={120} y2={127} /><Value x={120} y={y(2)} value={`sent ${short(z)}`} />
    <Arrow x1={120} y1={157} x2={120} y2={189} /><Label x={136} y={178} anchor="start" color={learned}>lag {59 - j}: × {f(h, 4)}</Label><Value x={120} y={y(3)} value={`adds ${short(z * h)}`} />
    <Arrow x1={120} y1={219} x2={120} y2={251} /><Op x={120} y={y(4)} symbol="+ all other senders" /><Arrow x1={120} y1={281} x2={120} y2={313} /><Value x={120} y={y(5)} value={`total ${short(block.convolved[59][channel])}`} />
    <Arrow x1={120} y1={343} x2={120} y2={375} /><Op x={120} y={y(6)} symbol="+" /><Value x={234} y={y(6)} value={`skip ${short(skip * block.transmitted[59][channel])}`} /><Arrow x1={188} y1={y(6)} x2={137} y2={y(6)} />
    <Arrow x1={120} y1={405} x2={120} y2={437} /><Op x={120} y={y(7)} symbol="×" /><Value x={234} y={y(7)} value={`q = ${short(block.query[59][channel])}`} color={input} /><Arrow x1={188} y1={y(7)} x2={137} y2={y(7)} />
    <Arrow x1={120} y1={467} x2={120} y2={485} /><Value x={120} y={500} value={`out ${short(block.mixed[59][channel])}`} />
  </Drawing>;
}
function TraceLab() {
  const [ref, near] = useNear(), model = useAsset('model-gated_29.json', near), [s, setState] = useState({ block: 0, channel: 0, j: 30 }), edit = patch => setState(old => ({ ...old, ...patch }));
  const result = useMemo(() => model.data && run(start.sequence, model.data), [model.data]), block = result?.blocks[s.block];
  const adds = block?.transmitted.map((r, j) => [j, r[s.channel] * block.kernel[59 - j][s.channel]]);
  return <FlowLab id="hyena-dna-trace" label="Follow one symbol to the last position"><div ref={ref}>{block ? <>
    <Trace block={block} channel={s.channel} j={s.j} skip={model.data.parameters[`blocks.${s.block}.skip`][s.channel]} />
    <FlowControls><FlowSlider name="Sender position" value={s.j} min={0} max={59} step={1} onChange={j => edit({ j })} /><FlowSlider name="Block" value={s.block} min={0} max={1} step={1} onChange={block => edit({ block })} /><FlowSlider name="Channel" value={s.channel} min={0} max={15} step={1} onChange={channel => edit({ channel })} /></FlowControls>
    <FlowReadout>Sender {s.j} adds <strong>{f(adds[s.j][1], 5)}</strong> to a total of {f(block.convolved[59][s.channel], 5)} at position 59.</FlowReadout>
    <Plot title="What every sender adds at position 59" xLabel="sender position" yLabel="amount added" series={[{ label: 'h × k × v', values: adds }]} points={[{ series: 0, x: s.j, y: adds[s.j][1], label: `sender ${s.j}` }]} />
    <Exact summary="Values at all 60 positions"><HyenaTable headers={['Position', 'q', 'k', 'v', 'after filter']} rows={block.query.map((_, t) => [t, ...['query', 'key', 'value', 'convolved'].map(key => f(block[key][t][s.channel], 5))])} /></Exact>
  </> : <Waiting {...model} />}</div></FlowLab>;
}

export function HyenaProgram({ filename, title }) {
  return <RemoteCodeBlock source={base + filename} language="python" filename={filename} title={title || filename} />;
}
