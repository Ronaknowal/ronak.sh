import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { Table } from './RwkvShared.jsx';
import { num } from './rwkv-drawing-specs.js';
import { kernelSummary, weightedMemory, deltaMemory, gooseUpdate, dot } from '../../data/rwkv-memory-models.js';
import { RwkvTranscriptDrawing, RwkvSummaryDrawing, RwkvChunkDrawing, RwkvWeightedDrawing, RwkvDeltaDrawing, RwkvAddressDrawing, RwkvGooseDrawing, RwkvRowGateDrawing, RwkvCacheDrawing } from './RwkvFlowDrawings.jsx';

/* Every lab keeps its own copy of the worked case, so it changes only its own drawing. */
const workedSummary = () => ({
  queries: [[1, 1], [2, 1], [1, 2], [3, 1]], keys: [[1, 0], [0, 1], [1, 1], [2, 1]], values: [2, 8, -1, 5],
});
const workedWeighted = () => ({ keys: [0, Math.log(2), 0, Math.log(4)], values: [2, 8, -1, 5], retention: 0.5, bonus: Math.log(2), offset: 0 });
const workedAddress = () => ({ angles: [0, 90, 0], values: [2, 7, 5], initial: [0, 0], rate: 1 });
const vector = angle => [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)];
const list = values => `[${values.map(num).join(', ')}]`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const replaceAt = (items, index, value) => items.map((item, i) => (i === index ? value : item));
const numbers = count => Array.from({ length: count }, (_, i) => [i, `${i + 1}`]);

export function RwkvTranscriptFlow() {
  const [scores, setScores] = useState([0, Math.log(2), 0]);
  const values = [2, 8, -1];
  const mass = scores.map(v => Math.exp(v - Math.max(...scores)));
  const total = mass.reduce((a, b) => a + b, 0);
  return <FlowLab id="rwkv-transcript" label="How does compatibility change the returned mixture?">
    <RwkvTranscriptDrawing scores={scores} values={values} />
    <FlowControls>{scores.map((score, i) => <FlowSlider key={i} name={`Score ${i + 1}`} value={score} min={-4} max={4} step={0.05} format={num} onChange={v => setScores(replaceAt(scores, i, v))} />)}</FlowControls>
    <FlowReadout>The weights are <strong>{list(mass.map(m => m / total))}</strong> and the answer is <strong>{num(dot(mass, values) / total)}</strong>.</FlowReadout>
  </FlowLab>;
}

/** The drawing of one position of a summary stream. */
function SummaryAt({ stream, position }) {
  const rows = kernelSummary(stream);
  const before = position ? rows[position - 1] : { state: [0, 0], normalizer: [0, 0] };
  return <RwkvSummaryDrawing keyVector={stream.keys[position]} value={stream.values[position]} query={stream.queries[position]} before={before.state} priorNormalizer={before.normalizer} />;
}
const answerText = row => (row.output === null ? 'no answer, because the total weight is 0' : num(row.output));

export function RwkvSummaryFlow({ study }) {
  const [stream, setStream] = useState(workedSummary);
  const [position, setPosition] = useState(1);
  const [common, setCommon] = useState(4);
  const [chunk, setChunk] = useState(3);
  const [pin, setPin] = useState(null);
  const source = study === 'constant' ? { ...stream, values: stream.values.map(() => common) } : stream;
  const rows = kernelSummary(source);
  const at = study === 'extent' ? source.values.length - 1 : position;
  const row = rows[at];
  const edit = (field, value) => setStream({ ...stream, [field]: replaceAt(stream[field], position, value) });
  const pair = (field, name) => ['First', 'Second'].map((which, i) => <FlowSlider key={which} name={`${which} ${name} number`} value={stream[field][position][i]} min={0} max={4} step={0.05} format={num} onChange={v => edit(field, replaceAt(stream[field][position], i, v))} />);
  const start = Math.floor(position / chunk) * chunk;
  const saved = start ? rows[start - 1] : { state: [0, 0], normalizer: [0, 0] };
  return <FlowLab id={`rwkv-summary-${study}`} label={`Running summary: ${study}`}>
    {study === 'chunk'
      ? <RwkvChunkDrawing {...source} start={start} stop={Math.min(source.values.length, start + chunk)} position={position} state={saved.state} normalizer={saved.normalizer} />
      : <SummaryAt stream={source} position={at} />}
    <FlowControls>
      {['key', 'value', 'query', 'pin', 'chunk'].includes(study) && <FlowChoice label="Position" options={numbers(stream.values.length)} value={position} onChange={setPosition} />}
      {study === 'key' && pair('keys', 'key')}
      {study === 'query' && pair('queries', 'query')}
      {(study === 'value' || study === 'pin') && <FlowSlider name="Value" value={stream.values[position]} min={-12} max={12} step={0.1} format={num} onChange={v => edit('values', v)} />}
      {study === 'constant' && <FlowSlider name="Value written every time" value={common} min={-12} max={12} step={0.1} format={num} onChange={setCommon} />}
      {study === 'chunk' && <FlowSlider name="Positions per chunk" value={chunk} min={1} max={4} step={1} onChange={setChunk} />}
      {study === 'extent' && <>
        <button type="button" disabled={stream.values.length >= 12} onClick={() => setStream({ queries: [...stream.queries, [1, 1]], keys: [...stream.keys, [1, 1]], values: [...stream.values, 2] })}>Add a write</button>
        <button type="button" disabled={stream.values.length <= 1} onClick={() => setStream({ queries: stream.queries.slice(0, -1), keys: stream.keys.slice(0, -1), values: stream.values.slice(0, -1) })}>Remove the last write</button>
        <button type="button" disabled={same(stream, workedSummary())} onClick={() => setStream(workedSummary())}>Reset</button>
      </>}
      {study === 'pin' && <button type="button" disabled={same(pin, stream)} onClick={() => setPin(structuredClone(stream))}>Pin this stream</button>}
    </FlowControls>
    <FlowReadout>Position {at + 1} reads {num(row.numerator)} over total weight {num(row.denominator)}: <strong>{answerText(row)}</strong>.
      {study === 'extent' && <> All answers so far are in the table.</>}
      {study === 'pin' && <> {pin ? <>The four pinned answers are {list(kernelSummary(pin).map(r => r.output))}; the current ones are {list(rows.map(r => r.output))}.</> : 'Nothing is pinned yet.'}</>}
    </FlowReadout>
    {study === 'extent' && <Table caption="Every position in order" headers={['Position', 'Query', 'Key', 'Value', 'Answer']} rows={rows.map((r, i) => [i + 1, list(source.queries[i]), list(source.keys[i]), num(source.values[i]), answerText(r)])} />}
  </FlowLab>;
}

export function RwkvWeightedFlow({ study }) {
  const [stream, setStream] = useState(workedWeighted);
  const [token, setToken] = useState(1);
  const [common, setCommon] = useState(7);
  const source = study === 'constant' ? { ...stream, values: stream.values.map(() => common) } : stream;
  const rows = weightedMemory(source.keys, source.values, source.retention, source.bonus, source.offset);
  const at = study === 'extent' ? source.values.length - 1 : token;
  const row = rows[at];
  const prior = at ? rows[at - 1] : { a: 0, b: 0, p: -Infinity };
  // Raw exp(key) overflows for a large shared offset, so that drawing uses one common unit.
  const unit = study === 'scale' ? Math.max(prior.p, source.keys[at] + source.offset) : 0;
  const old = Math.exp(prior.p - unit);
  const edit = (field, value) => setStream({ ...stream, [field]: value });
  const position = <FlowChoice label="Position" options={numbers(stream.values.length)} value={token} onChange={setToken} />;
  return <FlowLab id={`rwkv-weighted-${study}`} label={`Weighted memory: ${study}`}>
    <RwkvWeightedDrawing value={source.values[at]} keyWeight={Math.exp(source.keys[at] + source.offset - unit)} bonusWeight={Math.exp(source.bonus)} retention={source.retention} oldA={old * prior.a} oldB={old * prior.b} />
    <FlowControls>
      {['write', 'bonus', 'retention'].includes(study) && position}
      {study === 'write' && <><FlowSlider name="Log key" value={stream.keys[token]} min={-4} max={4} step={0.05} format={num} onChange={v => edit('keys', replaceAt(stream.keys, token, v))} />
        <FlowSlider name="Value" value={stream.values[token]} min={-12} max={12} step={0.1} format={num} onChange={v => edit('values', replaceAt(stream.values, token, v))} /></>}
      {study === 'bonus' && <FlowSlider name="Log bonus u" value={stream.bonus} min={-4} max={4} step={0.05} format={num} onChange={v => edit('bonus', v)} />}
      {study === 'retention' && <FlowSlider name="Retention λ" value={stream.retention} min={0.01} max={1} step={0.01} format={num} onChange={v => edit('retention', v)} />}
      {study === 'scale' && <FlowSlider name="Amount added to every log key" value={stream.offset} min={-1000} max={1000} step={1} format={num} onChange={v => edit('offset', v)} />}
      {study === 'constant' && <FlowSlider name="Value written every time" value={common} min={-12} max={12} step={0.1} format={num} onChange={setCommon} />}
      {study === 'extent' && <>
        <button type="button" disabled={stream.values.length >= 12} onClick={() => setStream({ ...stream, keys: [...stream.keys, 0], values: [...stream.values, 2] })}>Add a token</button>
        <button type="button" disabled={stream.values.length <= 1} onClick={() => setStream({ ...stream, keys: stream.keys.slice(0, -1), values: stream.values.slice(0, -1) })}>Remove the last token</button>
        <button type="button" disabled={same(stream, workedWeighted())} onClick={() => setStream(workedWeighted())}>Reset</button>
      </>}
    </FlowControls>
    <FlowReadout>Position {at + 1} answers <strong>{num(row.output)}</strong>.
      {study === 'retention' && <> {stream.retention === 1 ? 'At λ = 1 nothing is forgotten.' : `Half of an old contribution is left after ${num(Math.log(0.5) / Math.log(stream.retention))} later ${stream.retention === 0.5 ? 'update' : 'updates'}.`}</>}
      {study === 'scale' && <> Its raw weight exp({num(stream.keys[at] + stream.offset)}) {stream.keys[at] + stream.offset > 709 ? 'is too large for a 64-bit number' : stream.keys[at] + stream.offset < -745 ? 'is too small for a 64-bit number' : 'still fits a 64-bit number'}. The drawing shows each pair divided by one common scale.</>}
    </FlowReadout>
    {study === 'extent' && <Table caption="Each answer and the pair saved after it" headers={['Position', 'Answer', 'Saved A', 'Saved B']} rows={rows.map((r, i) => [i + 1, num(r.output), num(r.a * Math.exp(r.p)), num(r.b * Math.exp(r.p))])} />}
  </FlowLab>;
}

export function RwkvAddressFlow({ study }) {
  const [memory, setMemory] = useState(workedAddress);
  const [write, setWrite] = useState(2);
  const [query, setQuery] = useState(30);
  const rows = deltaMemory(memory.angles.map(vector), memory.values, memory.rate, memory.initial);
  const at = study === 'extent' ? rows.length - 1 : study === 'initial' ? 0 : write;
  const row = rows[at];
  const final = rows.at(-1).delta;
  const edit = (field, value) => setMemory({ ...memory, [field]: value });
  return <FlowLab id={`rwkv-address-${study}`} label={`Editable memory: ${study}`}>
    {study === 'query' ? <RwkvAddressDrawing query={query} /> : <RwkvDeltaDrawing before={row.before} keyVector={row.key} target={row.target} rate={memory.rate} />}
    <FlowControls>
      {study === 'write' && <><FlowChoice label="Write" options={numbers(memory.values.length)} value={write} onChange={setWrite} />
        <FlowSlider name="Address angle" format={v => `${num(v)}°`} value={memory.angles[write]} min={-180} max={180} step={1} onChange={v => edit('angles', replaceAt(memory.angles, write, v))} />
        <FlowSlider name="Target" value={memory.values[write]} min={-12} max={12} step={0.1} format={num} onChange={v => edit('values', replaceAt(memory.values, write, v))} /></>}
      {study === 'query' && <FlowSlider name="Query angle in degrees" value={query} min={-180} max={180} step={1} onChange={setQuery} />}
      {study === 'rate' && <FlowSlider name="Rate β" value={memory.rate} min={0} max={1} step={0.01} format={num} onChange={v => edit('rate', v)} />}
      {study === 'initial' && ['First', 'Second'].map((name, i) => <FlowSlider key={name} name={`${name} starting number`} value={memory.initial[i]} min={-6} max={6} step={0.1} format={num} onChange={v => edit('initial', replaceAt(memory.initial, i, v))} />)}
      {study === 'extent' && <>
        <button type="button" disabled={memory.values.length >= 10} onClick={() => setMemory({ ...memory, angles: [...memory.angles, 0], values: [...memory.values, 2] })}>Add a write</button>
        <button type="button" disabled={memory.values.length <= 1} onClick={() => setMemory({ ...memory, angles: memory.angles.slice(0, -1), values: memory.values.slice(0, -1) })}>Remove the last write</button>
        <button type="button" disabled={same(memory, workedAddress())} onClick={() => setMemory(workedAddress())}>Reset</button>
      </>}
    </FlowControls>
    <FlowReadout>{study === 'query'
      ? <>The memory after all three writes is {list(final)}. This query reads <strong>{num(dot(final, vector(query)))}</strong>.</>
      : <>After all {rows.length} {rows.length === 1 ? 'write' : 'writes'}, address A reads <strong>{num(final[0])}</strong> and address B reads <strong>{num(final[1])}</strong>.</>}</FlowReadout>
    {study === 'extent' && <Table caption="Every write in order" headers={['Write', 'Address', 'Target', 'Error before', 'Memory after']} rows={rows.map((r, i) => [i + 1, list(r.key), num(r.target), num(r.residual), list(r.delta)])} />}
  </FlowLab>;
}

export function RwkvNonunitFlow() {
  const [radius, setRadius] = useState(2);
  const [rate, setRate] = useState(1);
  const read = rate * 3 * radius ** 2;
  return <FlowLab id="rwkv-nonunit" label="How does address length change the correction?">
    <RwkvDeltaDrawing before={[0, 0]} keyVector={[radius, 0]} target={3} rate={rate} />
    <FlowControls><FlowSlider name="Address length" value={radius} min={0} max={3} step={0.05} format={num} onChange={setRadius} /><FlowSlider name="Rate β" value={rate} min={0} max={1} step={0.01} format={num} onChange={setRate} /></FlowControls>
    <FlowReadout>Reading the same address again returns <strong>{num(read)}</strong>; the target is 3. {radius === 0 && 'An address of length 0 can never be corrected.'}</FlowReadout>
  </FlowLab>;
}

export function RwkvGooseFlow() {
  const [angle, setAngle] = useState(0);
  const removal = vector(angle);
  const result = gooseUpdate(removal);
  return <FlowLab id="rwkv-goose-removal" label="Which address direction is removed?">
    <RwkvGooseDrawing result={result} removal={removal} />
    <FlowControls><FlowSlider name="Removal angle in degrees" value={angle} min={-180} max={180} step={1} onChange={setAngle} /></FlowControls>
    <FlowReadout>The new rows are <strong>{list(result.next[0])}</strong> and <strong>{list(result.next[1])}</strong>.</FlowReadout>
  </FlowLab>;
}

export function RwkvRowGateFlow() {
  const [gates, setGates] = useState([0.5, 0.5]);
  const { queries, keys, values } = workedSummary();
  let state = [0, 0];
  const outputs = values.map((value, t) => {
    state = state.map((entry, i) => entry * (t === 2 ? gates[i] : 0.5) + keys[t][i] * value);
    return dot(queries[t], state);
  });
  return <FlowLab id="rwkv-row-gates" label="Which address row forgets at the third write?">
    <RwkvRowGateDrawing gates={gates} state={[1, 8]} query={queries[2]} value={-1} keyVector={keys[2]} />
    <FlowControls>{['First', 'Second'].map((name, i) => <FlowSlider key={name} name={`${name} row gate`} value={gates[i]} min={0} max={1} step={0.01} format={num} onChange={v => setGates(replaceAt(gates, i, v))} />)}</FlowControls>
    <FlowReadout>The four answers are <strong>{list(outputs)}</strong>. The first two never change, because the gates act at the third write.</FlowReadout>
  </FlowLab>;
}

export function RwkvCacheFlow() {
  const [positions, setPositions] = useState(4096);
  const full = positions * 24576 / 2 ** 20;
  const grouped = full / 4;
  return <FlowLab id="rwkv-cache-bytes" label="How does saved state grow with context?">
    <RwkvCacheDrawing positions={positions} bars={[['matrix memory', 1.5, '1.5 MiB'], ['RWKV-4 slots', 120 / 1024, '120 KiB'], ['full attention', full, `${num(full)} MiB`], ['grouped attention', grouped, `${num(grouped)} MiB`]]} />
    <FlowControls><FlowSlider name="Tokens stored" value={positions} min={0} max={8192} step={1} onChange={setPositions} /></FlowControls>
    <FlowReadout>With {positions} stored tokens, full attention keeps <strong>{num(full)} MiB</strong> and grouped attention {num(grouped)} MiB.</FlowReadout>
  </FlowLab>;
}
