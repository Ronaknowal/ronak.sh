import { useState } from 'react';
import { chunkGeometry, simulate, servingRequests, pipeline, PagePool, segmentedAttention, pageAttention, requestColor } from '../../data/continuous-batching-models.js';
import { Figure, Controls, Range, Select, Choice, Check, Table, Matrix, Tokens, Drawing, Reveal, textWidth, fmt, vec, useBatchingObservations, ObservationStatus } from './ContinuousBatchingShared.jsx';
import { Pool, Timeline, Identity, Head } from './ContinuousBatchingStructures.jsx';
const chunkColor = i => requestColor('ABCDEG'[i]);
function ChunkMask({ chunk }) {
  const result = chunkGeometry(12, chunk);
  return <Drawing label={`12-position causal mask split into ${chunk}-row chunks; ${result.pairs} permitted query-key pairs. ${result.blocks.map((b, i) => `chunk ${i}: query positions ${b.begin} to ${b.begin + b.rows - 1}`).join('; ')}`}>{({ width, size }) => {
    const left = textWidth('11', size) + 8, right = textWidth('chunk 0', size) + 22;
    const cell = Math.min(size * 2.4, (width - left - right) / 12);
    const top = 2 * size * 1.3 + 6;
    const every = cell >= textWidth('11', size) + 3 ? 1 : 2;
    const body = <g>
      <text x={0} y={size * 1.1}>query ↓</text>
      <text x={textWidth('query ↓', size) + 16} y={size * 1.1}>key position →</text>
      {Array.from({ length: 12 }, (_, k) => k % every ? null : <text key={`k${k}`} x={left + k * cell + cell / 2} y={top - 6} textAnchor="middle">{k}</text>)}
      {Array.from({ length: 12 }, (_, q) => <g key={q}>
        <text x={left - 6} y={top + q * cell + cell / 2 + size * .35} textAnchor="end">{q}</text>
        {Array.from({ length: 12 }, (_, k) => <g key={k}>
          <rect x={left + k * cell} y={top + q * cell} width={cell - 1.5} height={cell - 1.5} fill={k <= q ? chunkColor(Math.floor(q / chunk)) : '#252832'} fillOpacity={k <= q ? .72 : 1} stroke="#666b78" strokeWidth=".75" />
          {k > q && <path d={`M${left + k * cell + 3} ${top + (q + 1) * cell - 4}l${cell - 8} ${-(cell - 8)}`} stroke="#9296a3" />}
        </g>)}
      </g>)}
      {result.blocks.map((row, i) => <g key={`c${i}`}>
        {i > 0 && <path d={`M${left} ${top + row.begin * cell - .75}H${left + 12 * cell - 1.5}`} stroke="white" strokeWidth="2" />}
        <path d={`M${left + 12 * cell + 4} ${top + row.begin * cell + 2}h6v${row.rows * cell - 5}h-6`} stroke={chunkColor(i)} fill="none" strokeWidth="3" />
        <text x={left + 12 * cell + 16} y={top + (row.begin + row.rows / 2) * cell + size * .35} style={{ fill: chunkColor(i) }}>chunk {i}</text>
      </g>)}
    </g>;
    return { height: top + 12 * cell + 4, body };
  }}</Drawing>;
}
export function CbChunks() {
  const [chunk, setChunk] = useState(4);
  const observation = useBatchingObservations();
  const result = chunkGeometry(12, chunk);
  return <>
    <Figure id="D20" caption="Each chunk reads an old-prefix rectangle plus its own causal triangle. The union remains the same 78 query-key pairs; chunking changes boundaries, not causal permission.">
      <p>Each numbered chunk has one stable color. Query positions run downward and key positions 0–11 run across. Hatching marks future keys that the query cannot read.</p>
      <ChunkMask chunk={chunk} />
      <Controls reset={() => setChunk(4)}><Select label="Chunk rows" value={chunk} options={[2, 3, 4, 6, 12].map(n => [n, n])} onChange={v => setChunk(Number(v))} /></Controls>
      <p>Total permitted pairs: {result.pairs}.</p>
      <Table label="Pair counts by the same numbered, color-coded chunk" headers={['quantity', ...result.blocks.map((_, i) => <span key={i} style={{ color: chunkColor(i) }}>chunk {i}</span>)]}
        rows={[['query positions', ...result.blocks.map(row => `${row.begin}–${row.begin + row.rows - 1}`)], ['new rows', ...result.blocks.map(row => row.rows)], ['old-prefix rectangle', ...result.blocks.map(row => row.oldPairs)], ['local triangle', ...result.blocks.map(row => row.triangle)]]} />
    </Figure>
    {observation.data ? <Table label="Saved full-decoder comparison (A has 6 tokens, B has 5)"
      headers={['attention route', 'packed calls', 'maximum absolute logit error']}
      rows={observation.data.decoder.comparisons.map(record => [record.sdpa ? 'PyTorch SDPA' : 'manual', record.chunks.length, Math.max(...record.errors.map(row => row.max_absolute))])} /> : <ObservationStatus {...observation} />}
  </>;
}
export function CbQueryAllocation() {
  const [budget, setBudget] = useState(6);
  const [decodes, setDecodes] = useState(2);
  const [finished, setFinished] = useState(false);
  const active = Math.max(0, decodes - Number(finished && decodes > 0));
  const prefill = Math.min(4, budget - active);
  return <Figure id="D21" caption="Decode rows are selected first at this boundary, then the prefill gets at most its four-row chunk limit. A finished decode disappears before the next assembly.">
    <div className="cb-token-row">{Array.from({ length: budget }, (_, i) => {
      const id = i < active ? 'AB'[i] : i < active + prefill ? 'long' : null;
      return <div key={i} className={`cb-token ${id ? '' : 'cb-invalid'}`} style={{ '--cb-identity': id ? requestColor(id) : '#9498a6' }}>
        <small>query slot {i}</small><span>{id || 'unused'}</span><small>{i < active ? 'decode' : id ? 'prefill' : 'chunk limit'}</small>
      </div>;
    })}</div>
    <Controls reset={() => {
      setBudget(6);
      setDecodes(2);
      setFinished(false);
    }}>
      <Range label="Query budget" value={budget} min={3} max={8} onChange={setBudget} />
      <Range label="Decode requests before completion" value={decodes} min={0} max={2} onChange={setDecodes} />
      <Check label="Last decode finished at preceding boundary" checked={finished} onChange={setFinished} disabled={decodes === 0} />
    </Controls>
    <p>{active} decode + {prefill} prefill = {active + prefill} ≤ {budget} query rows. {budget - active - prefill} unused.</p>
    <Table label="Rows attach to request histories, not global packed positions" headers={['request', 'cached', 'new positions']}
      rows={[...Array.from({ length: active }, (_, i) => ['AB'[i], '0–2', '3 (decode)']), ['long', 'none yet', `0–${prefill - 1}`]]} />
    <p>If decodes alone could exhaust the budget while the oldest request is still prefilling, the full simulator protects that oldest request's progress.</p>
  </Figure>;
}
export function CbModeledTime() {
  const [chunk, setChunk] = useState(4);
  const [cost, setCost] = useState(.05);
  const [single, setSingle] = useState(false);
  const requests = single ? [servingRequests[2]] : servingRequests;
  const result = simulate(requests, { chunk, linear: cost });
  const ids = requests.map(r => r.identity);
  const intervals = result.iterations.flatMap(iteration => iteration.work.map(row => ({ id: row.id, slot: ids.indexOf(row.id), begin: iteration.begin, end: iteration.end })));
  return <Figure id="D22" caption="Iteration duration = 0.2 + selected rows × row cost + attention pairs × 0.001 seconds. These stated coefficients model scheduling tradeoffs; pair count is not a measurement of physical memory traffic.">
    <Timeline title="Modeled scheduled work; white ticks mark emissions" intervals={intervals} slots={ids.length} maximum={result.finish} unit="modeled seconds" laneNames={ids}
      events={result.events.filter(row => row.event === 'emit').map(row => ({ ...row, slot: ids.indexOf(row.id) }))} />
    <Controls reset={() => {
      setChunk(4);
      setCost(.05);
      setSingle(false);
    }}>
      <Select label="Maximum prefill chunk" value={chunk} options={[2, 4, 6, 64].map(n => [n, n])} onChange={v => setChunk(Number(v))} />
      <Range label="Seconds per selected query row" value={cost} min={.01} max={.1} step={.01} onChange={setCost} />
      <Check label="Only the long request" checked={single} onChange={setSingle} />
    </Controls>
    <Table label="Emission clocks (modeled seconds) and work" headers={['quantity', ...Object.keys(result.requests)]} rows={[['emissions', ...Object.values(result.requests).map(row => `[${row.emissions.map(t => fmt(t, 2)).join(', ')}]`)], ['TTFT', ...Object.values(result.requests).map(row => fmt(row.ttft, 3))], ['new rows', ...Object.values(result.requests).map(row => row.useful_rows)], ['repeated rows', ...Object.values(result.requests).map(row => row.repeated_rows)]]} />
    <p>Total query rows {result.iterations.reduce((sum, it) => sum + it.work.reduce((s, r) => s + r.rows, 0), 0)}; attention pairs {result.iterations.reduce((sum, it) => sum + it.work.reduce((s, r) => s + r.attention_pairs, 0), 0)}. The six-row budget still bounds a chunk of 64.{single ? ' No other request’s decode can be delayed here.' : ''}</p>
  </Figure>;
}
function SavedChoice({ budget, setBudget, id, setId, data, reset }) {
  return <Controls reset={reset}>
    <Select label="Query budget of the saved run" value={budget} options={[16, 32, 64].map(n => [n, n])} onChange={v => setBudget(Number(v))} />
    <Select label="Request ID" value={id} options={Object.keys(data.study.references).map(key => [key, key])} onChange={setId} />
  </Controls>;
}
function ManagerDrawing({ ids, outputs, selected }) {
  const order = Object.keys(outputs);
  const color = key => requestColor('ABCDEF'[order.indexOf(key)]);
  const label = `Request identities through the manager. Display order ${ids.join(', ')}. Each request enters with its prompt and returns 6 outputs under the same ID; ${selected} is highlighted.`;
  return <Drawing label={label}>{({ width, size }) => {
    const line = size * 1.6, labelW = textWidth('alice-64', size) + 12;
    const longest = Math.max(...order.map(key => outputs[key].prompt_ids.length));
    const barMax = width - labelW - textWidth('64 IDs', size) - 16;
    const top = line;
    const boxTop = top + ids.length * line + 26, boxH = 2 * line;
    const outTop = boxTop + boxH + 30 + line;
    const body = <g>
      <text x={0} y={size * 1.1}>prompts (bar length = prompt IDs)</text>
      {ids.map((key, i) => {
        const y = top + i * line, n = outputs[key].prompt_ids.length, w = barMax * n / longest;
        return <g key={key}>
          <text x={0} y={y + line * .7} style={{ fill: color(key) }}>{key}</text>
          <rect x={labelW} y={y + line * .2} width={w} height={line * .6} fill={color(key)} fillOpacity=".8" />
          <text x={labelW + w + 6} y={y + line * .7}>{n} IDs</text>
        </g>;
      })}
      <path d={`M${width / 2} ${top + ids.length * line + 4}V${boxTop - 2}`} stroke="#bfc1cb" strokeWidth="2" />
      <Head x={width / 2} y={boxTop} color="#bfc1cb" />
      <rect x={0} y={boxTop} width={width} height={boxH} fill="#242731" stroke="#bfc1cb" />
      <text x={width / 2} y={boxTop + line * .65} textAnchor="middle">manager: queue → forward</text>
      <text x={width / 2} y={boxTop + line * 1.55} textAnchor="middle" style={{ fill: '#bfc1cb' }}>results keyed by request ID</text>
      <path d={`M${width / 2} ${boxTop + boxH}V${outTop - line - 4}`} stroke="#bfc1cb" strokeWidth="2" />
      <Head x={width / 2} y={outTop - line - 2} color="#bfc1cb" />
      {ids.map((key, i) => {
        const y = outTop - line + i * line;
        return <g key={`o${key}`}>
          {key === selected && <rect x={1} y={y + 2} width={Math.min(width - 2, textWidth(`${key}: 6 outputs`, size) + 14)} height={line - 4} fill="none" stroke="#fafafa" strokeWidth="2" />}
          <text x={7} y={y + line * .68} style={{ fill: color(key) }}>{key}: 6 outputs</text>
        </g>;
      })}
    </g>;
    return { height: outTop - line + ids.length * line + 4, body };
  }}</Drawing>;
}
export function CbManager() {
  const observation = useBatchingObservations();
  const [reverse, setReverse] = useState(false);
  const [id, setId] = useState('alice-8');
  if (!observation.data) return <Figure id="D23" caption="Saved CPU request manager"><ObservationStatus {...observation} /></Figure>;
  const arm = observation.data.study.arms[0], selected = arm.outputs[id];
  const ids = Object.keys(arm.outputs);
  if (reverse) ids.reverse();
  const color = requestColor('ABCDEF'[Object.keys(arm.outputs).indexOf(id)]);
  return <Figure id="D23" caption="These are saved outputs from the actual CPU manager, keyed by persistent request ID. Rearranging this display does not rerun inference or change a saved response.">
    <p>API identity routing. Bar length encodes each saved prompt's length; IDs enter the manager and come back keyed, whatever the display order. The drawing shows identity, not execution timing.</p>
    <ManagerDrawing ids={ids} outputs={arm.outputs} selected={id} />
    <Controls reset={() => {
      setReverse(false);
      setId('alice-8');
    }}>
      <Select label="Inspect request ID" value={id} options={Object.keys(arm.outputs).map(key => [key, key])} onChange={setId} />
      <Check label="Reverse request display order" checked={reverse} onChange={setReverse} />
    </Controls>
    <p>Status: {selected.status_name}. Error: {selected.error ?? 'none'}.</p>
    <Tokens indexLabel="output" title={`${id}: generated IDs`} items={selected.generated_tokens} color={color} />
    <Reveal summary={`Show ${id}'s ${selected.prompt_ids.length} saved prompt IDs`}><p className="cb-id-list">{selected.prompt_ids.join(', ')}</p></Reveal>
  </Figure>;
}
export function CbLifecycle() {
  const observation = useBatchingObservations();
  const [step, setStep] = useState(0);
  if (!observation.data) return <Figure id="D24" caption="Saved native lifecycle"><ObservationStatus {...observation} /></Figure>;
  const record = observation.data.lifecycle;
  const steps = ['queue three', 'cancel pending C', 'start and finish', 'stop and destroy'];
  return <Figure id="D24" caption="The bounded native preflight removed pending C without returning a terminal GenerationOutput for C. It did not exercise a cancellation race during a running forward.">
    <Tokens indexLabel="operation" title="Actual operation order" items={steps} selected={step} />
    <Controls reset={() => setStep(0)}><Range label="Lifecycle operation" value={step} min={0} max={3} onChange={setStep} /></Controls>
    <div className="cb-lanes">{[['waiting', step < 2 ? step === 0 ? ['A', 'B', 'C'] : ['A', 'B'] : []], ['finished', step >= 2 ? ['A', 'B'] : []], ['removed', step >= 1 ? ['C'] : []]].map(([name, ids]) => <div className="cb-lane" key={name}><span>{name}</span><div className="cb-rail">{ids.map(id => <Identity key={id} id={id} />)}</div></div>)}</div>
    <p>Manager thread: {step < 2 ? 'not started' : step === 2 ? 'completion observed; awaiting explicit stop' : 'stopped'}.
      Processor: {step < 2 ? 'initialized, no forward yet' : step === 2 ? 'two forwards performed' : 'cleared by stop'}.</p>
    <Table label="Saved native observations" headers={['quantity', 'observed']} rows={[['forward calls after completion', record.forward_calls], ['short-A generated IDs', vec(record.outputs['short-A'].generated_tokens)], ['short-B generated IDs', vec(record.outputs['short-B'].generated_tokens)], ['C terminal output', Object.hasOwn(record.outputs, 'C') ? 'present' : 'absent'], ['warmup performed', record.post_completion_state.warmup_performed ? 'yes' : 'no'], ['post-completion active IDs', vec(record.post_completion_state.active_ids)], ['stop / destroy', 'thread stopped; processor cleared; repeated destroy safe']]} />
  </Figure>;
}
export function CbNativeParity() {
  const observation = useBatchingObservations();
  const [budget, setBudget] = useState(16), [id, setId] = useState('alice-8');
  if (!observation.data) return <Figure id="D25" caption="Saved full-prefix versus manager outputs"><ObservationStatus {...observation} /></Figure>;
  const arm = observation.data.study.arms.find(row => row.budget === budget), comparison = arm.comparisons[id];
  return <Figure id="D25" caption="All 18 saved request runs finished and all 108 manager output IDs matched their full-prefix references. This fixed study is an output comparison, not a claim about every cache or device.">
    <Table label={`${id}: generated IDs, in order`} headers={['source', 'six IDs']} rows={[['independent full-prefix reference', vec(comparison.expected)], [`manager, query budget ${budget}`, vec(comparison.actual)]]} />
    <SavedChoice {...{ budget, setBudget, id, setId }} data={observation.data} reset={() => {
      setBudget(16);
      setId('alice-8');
    }} />
    <p>First divergence: {comparison.first_divergence ?? 'none'}. Terminal: {comparison.finished ? 'FINISHED' : 'not finished'}.</p>
    <Table label="All six requests × all three query budgets" headers={['request', 'budget 16', 'budget 32', 'budget 64']} rows={Object.keys(observation.data.study.references).map(key => [key, ...observation.data.study.arms.map(record => {
      const r = record.comparisons[key];
      return `${r.finished ? 'FINISHED' : 'unfinished'} · ${r.actual.length} IDs · ${r.matches ? 'match' : 'differ'}${record.budget === budget && key === id ? ' ← selected' : ''}`;
    })])} />
  </Figure>;
}
export function CbNativeClocks() {
  const observation = useBatchingObservations();
  const [budget, setBudget] = useState(16), [id, setId] = useState('alice-8');
  if (!observation.data) return <Figure id="D26" caption="Saved framework clocks"><ObservationStatus {...observation} /></Figure>;
  const arm = observation.data.study.arms.find(row => row.budget === budget), row = arm.outputs[id];
  const letter = 'ABCDEF'[Object.keys(arm.outputs).indexOf(id)];
  const events = [['creation', row.created_relative], ['lifespan start', row.lifespan_relative[0]], ...row.timestamps_relative.map((t, i) => [`emission ${i + 1}`, t]), ['lifespan end', row.lifespan_relative[1]]];
  return <Figure id="D26" caption="Times are relative to this arm's manager origin. Creation and framework lifespan are observed fields; external arrival was not measured. Each inclusive manager elapsed time is one observation, not a benchmark ranking.">
    <Timeline title={`${id}: saved lifespan; white ticks mark actual emissions`} intervals={[{ id: letter, label: id, slot: 0, begin: row.lifespan_relative[0], end: row.lifespan_relative[1] }]} slots={1} maximum={arm.manager_elapsed_seconds} unit="seconds from arm origin" laneNames={[id]}
      events={row.timestamps_relative.map(time => ({ id: letter, slot: 0, time }))} />
    <SavedChoice {...{ budget, setBudget, id, setId }} data={observation.data} reset={() => {
      setBudget(16);
      setId('alice-8');
    }} />
    <Table label="Derived from the saved clocks" headers={['quantity', 'seconds']} rows={[['first emission − creation', row.timestamps_relative[0] - row.created_relative], ['emission gaps', vec(row.timestamps_relative.slice(1).map((t, i) => t - row.timestamps_relative[i]))], ['inclusive manager elapsed', arm.manager_elapsed_seconds]]} />
    <p>Actual event timestamps, in seconds: {events.map(([name, time]) => `${name} ${fmt(time)}`).join(' · ')}.</p>
    <p>External-arrival TTFT is unavailable because external arrival was not measured. Manager thread stopped: {arm.thread_stopped ? 'yes' : 'no'}.</p>
  </Figure>;
}
// Scheduler on top, two workers below; thin dashed control paths, one thick tensor path between workers.
function WorkersDrawing({ split }) {
  const shard = worker => split === 'heads' ? `heads ${worker * 2}–${worker * 2 + 1}, all layers` : `layers ${worker * 2}–${worker * 2 + 1}, all heads`;
  const transfer = split === 'heads' ? 'all-reduce of partial outputs' : 'activations, stage 0 → 1';
  const label = `Scheduler sends request A positions 8–9, request B position 4 and page-table decisions to worker 0 (${shard(0)}) and worker 1 (${shard(1)}) on thin dashed control paths. Each worker stores its own K/V shard for A and B. Thick tensor path between workers: ${transfer}.`;
  return <Drawing label={label}>{({ width, size }) => {
    const line = size * 1.3;
    const fields = ['A: positions 8–9', 'B: position 4', 'page tables'];
    const schedH = (fields.length + 1) * line + 10;
    const gap = Math.max(size * 3, 40);
    const workerW = (width - gap) / 2;
    const narrow = workerW < textWidth('layers 0–1,', size) + 16;
    const workerTop = schedH + line * 2 + 16;
    const workerX = i => narrow ? 0 : i * (workerW + gap);
    const wW = narrow ? width : workerW;
    const workerH = 5.6 * line + 12;
    const workerY = i => narrow ? workerTop + i * (workerH + gap + line) : workerTop;
    const shardLines = worker => split === 'heads' ? [`heads ${worker * 2}–${worker * 2 + 1},`, 'all layers'] : [`layers ${worker * 2}–${worker * 2 + 1},`, 'all heads'];
    const body = <g>
      <rect x={width / 2 - Math.min(width, Math.max(...fields.map(f => textWidth(f, size))) + 30) / 2} y={2} width={Math.min(width, Math.max(...fields.map(f => textWidth(f, size))) + 30)} height={schedH - 4} fill="#242731" stroke="#ffc04d" />
      <text x={width / 2} y={line} textAnchor="middle" style={{ fill: '#ffd27a' }}>scheduler decision</text>
      {fields.map((f, i) => <text key={f} x={width / 2} y={line * (i + 2)} textAnchor="middle" style={{ fill: i === 2 ? '#e3e4eb' : requestColor('AB'[i]) }}>{f}</text>)}
      {[0, 1].map(worker => {
        const cx = workerX(worker) + wW / 2, ty = workerY(worker);
        const pathD = narrow
          ? `M${width / 2 + 10} ${schedH - 2}V${schedH + 8}H${width - 6}V${ty + line * .6}H${wW - 12}`
          : `M${width / 2} ${schedH - 2}V${schedH + 10}H${cx}V${ty - 2}`;
        return <g key={worker}>
          <path d={pathD} stroke="#ffc04d" strokeWidth="1.5" strokeDasharray="5 4" fill="none" />
          {narrow ? <Head x={wW - 14} y={ty + line * .6} dx={-1} dy={0} color="#ffc04d" size={7} /> : <Head x={cx} y={ty} color="#ffc04d" size={7} />}
          <rect x={workerX(worker)} y={ty} width={wW - (narrow ? 14 : 0)} height={workerH} fill="#1b1d24" stroke="#8a8e9b" />
          <text x={workerX(worker) + 8} y={ty + line} style={{ fill: '#e3e4eb', fontWeight: 600 }}>worker {worker}</text>
          {shardLines(worker).map((t, i) => <text key={i} x={workerX(worker) + 8} y={ty + line * (i + 2)} style={{ fill: '#bfc1cb' }}>{t}</text>)}
          {['A', 'B'].map((id, k) => <g key={id}>
            <rect x={workerX(worker) + 8} y={ty + line * (3.25 + k * 1.15)} width={Math.min(wW - 30, textWidth('B K/V shard', size) + 12)} height={line} fill={requestColor(id)} fillOpacity=".2" stroke={requestColor(id)} />
            <text x={workerX(worker) + 14} y={ty + line * (4.02 + k * 1.15)} style={{ fill: requestColor(id) }}>{id} K/V shard</text>
          </g>)}
        </g>;
      })}
      {narrow ? <g>
        <path d={`M${22} ${workerY(0) + workerH + 2}V${workerY(1) - 4}`} stroke="#b595ff" strokeWidth="6" />
        <Head x={22} y={workerY(1)} color="#b595ff" size={12} />
        {split === 'heads' && <Head x={22} y={workerY(0) + workerH} dx={0} dy={-1} color="#b595ff" size={12} />}
        <text x={22 + 14} y={workerY(0) + workerH + gap / 2 + size * .35 + line / 2} style={{ fill: '#cdb7ff' }}>{transfer}</text>
      </g> : <g>
        <path d={`M${workerW + 4} ${workerTop + workerH * .62}H${workerW + gap - 4}`} stroke="#b595ff" strokeWidth="6" />
        <Head x={workerW + gap} y={workerTop + workerH * .62} dx={1} dy={0} color="#b595ff" size={12} />
        {split === 'heads' && <Head x={workerW} y={workerTop + workerH * .62} dx={-1} dy={0} color="#b595ff" size={12} />}
        <text x={width / 2} y={workerTop + workerH + line + 4} textAnchor="middle" style={{ fill: '#cdb7ff' }}>{transfer}</text>
      </g>}
    </g>;
    const height = narrow ? workerY(1) + workerH + 4 : workerTop + workerH + line + 10;
    return { height, body };
  }}</Drawing>;
}
export function CbWorkers() {
  const [split, setSplit] = useState('heads');
  return <Figure id="D27" caption="Illustration only: a shared logical decision identifies requests and positions across workers, while each worker owns its assigned tensors. Thin dashed paths carry control; the thick path carries tensors between workers.">
    <WorkersDrawing split={split} />
    <Controls reset={() => setSplit('heads')}><Choice label="Illustrated partition" value={split} options={[['heads', 'head shards'], ['layers', 'layer stages']]} onChange={setSplit} /></Controls>
    <p>{split === 'heads' ? 'Each worker holds every layer for half of the heads; a collective combines their partial attention outputs.' : 'Each worker holds half of the layers for every head; worker 0 sends activations to worker 1.'}</p>
  </Figure>;
}
export function CbPipeline() {
  const [count, setCount] = useState(2);
  const result = pipeline(count);
  const intervals = result.intervals.map(row => ({ ...row, label: `M${'ABC'.indexOf(row.id) + 1}` }));
  return <Figure id="D28" caption="Stage 1 takes two units and stage 2 takes three per microbatch. A downstream interval begins only after its input exists and its own stage becomes free. Dark gaps expose fill and drain.">
    <Timeline title="Two-stage dependency schedule; dashed paths carry each ready input" intervals={intervals} slots={2} maximum={result.finish} unit="constructed time units" laneNames={['stage 1', 'stage 2']}
      dependencies={Array.from({ length: count }, (_, i) => ({ id: 'ABC'[i], from: result.intervals[2 * i].end, to: result.intervals[2 * i + 1].begin, fromSlot: 0, toSlot: 1 }))} />
    <Controls reset={() => setCount(2)}><Range label="Microbatches" value={count} min={2} max={3} onChange={setCount} /></Controls>
    <p>Makespan: {result.finish}. Microbatch colors remain the same on both stages.</p>
  </Figure>;
}
export function CbDiagnosis() {
  const [bug, setBug] = useState('correct');
  const pool = new PagePool(bug === 'atomic' ? 2 : 3, 3);
  pool.create('A');
  pool.append('A', [1, 2, 3, 4, 5]);
  pool.fork('A', 'B', 4);
  const correctParent = pool.dense('A');
  let refusal = null;
  if (bug === 'tail') {
    pool.keys[pool.tables.B[1]][2] = 99;
    pool.values[pool.tables.B[1]][2] = -99;
    pool.lengths.B = 6;
  } else if (bug === 'atomic') {
    pool.keys[pool.tables.A[1]][2] = 99;
    try {
      pool.append('B', [99]);
    } catch (error) {
      refusal = error.message;
    }
  } else pool.append('B', [99]);
  const attention = segmentedAttention(1, bug === 'mask');
  const referenceAttention = segmentedAttention(1, false);
  const normalized = pageAttention([1, 2, 3, 4].map(Math.log), [2, 0, 4, 1]);
  const outputs = Object.entries(attention.keyed).map(([id, value]) => [bug === 'swap' ? id.startsWith('A') ? `B (wrong destination for ${id})` : `A (wrong destination for ${id})` : id, value]);
  return <Figure id="D29" caption="Each injected fault changes a real mapping, stored cell, mask or normalization. Inspect the first broken invariant before attributing a disagreement to scheduling speed.">
    <Pool pool={pool} />
    <Matrix title="Request-aware attention permission (1 = may read)" rows={attention.mask.map(row => row.map(value => Number(value)))} rowLabels={attention.rows.map(r => `${r.id}${r.position}`)} columnLabels={attention.rows.map(r => `${r.id}${r.position}`)} permitted={attention.mask} colors={attention.rows.map(r => requestColor(r.id))} />
    <Controls reset={() => setBug('correct')}><Choice label="Mechanism state" value={bug} options={[['correct', 'correct'], ['swap', 'row-ID swap'], ['tail', 'wrong fork offset'], ['atomic', 'mutate, then refuse'], ['mask', 'cross-request mask'], ['softmax', 'page-average softmax']]} onChange={setBug} /></Controls>
    <Table label="Observed results" headers={['quantity', 'observed']} rows={[['child actual', vec(pool.dense('B'))], ['failed-append physical tail', refusal ? `K at page 1, offset 2 changed 0 → 99 before refusal: ${refusal}` : 'no partial mutation'], ['parent actual', vec(pool.dense('A'))], ...outputs, ['page-attention output', bug === 'softmax' ? 31 / 21 : normalized.output]]} />
    <Table label="Expected under correct mechanisms" headers={['quantity', 'expected']} rows={[['request outputs', Object.entries(referenceAttention.keyed).map(([key, value]) => `${key}: ${fmt(value)}`).join('; ')], ['page-attention output', normalized.output], ['parent', vec(correctParent)], ['child after a successful append', '[1, 2, 3, 4, 99]']]} />
  </Figure>;
}
export function CbBindingLimit() {
  const [mode, setMode] = useState('pages');
  const [extra, setExtra] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [spareSlots, setSpareSlots] = useState(0);
  const ledger = mode === 'pages' ? { slots: [1, 3], queries: [2, 6], pages: [4, 4 + extra] } : mode === 'queries' ? { slots: [2, 3], queries: [6, 6 + extra], pages: [3, 8] } : { slots: [0, 3], queries: [0, 6], pages: [0, 8] };
  ledger.slots[1] += spareSlots;
  const eligible = mode === 'arrival' ? arrived : extra > 0;
  const names = { slots: 'request slots', queries: 'query rows', pages: 'pages' };
  return <Figure id="D30" caption="Find the binding unit before changing capacity. Empty request slots cannot manufacture pages, and unused pages cannot make a not-yet-arrived request eligible.">
    <Table label="Boundary resource ledger" headers={['resource', 'used', 'capacity', 'remaining']} rows={Object.entries(ledger).map(([name, [used, capacity]]) => [names[name], used, capacity, capacity - used])} />
    <Controls reset={() => {
      setMode('pages');
      setExtra(0);
      setArrived(false);
      setSpareSlots(0);
    }}>
      <Choice label="Scenario" value={mode} options={[['pages', 'no free pages'], ['queries', 'query budget exhausted'], ['arrival', 'no arrived work']]} onChange={v => {
        setMode(v);
        setExtra(0);
        setArrived(false);
      }} />
      <Range label={mode === 'pages' ? 'Additional pages' : 'Additional query rows'} value={extra} min={0} max={3} onChange={setExtra} disabled={mode === 'arrival'} />
      <Range label="Additional nonbinding request slots" value={spareSlots} min={0} max={2} onChange={setSpareSlots} />
      <Check label="Advance to A's arrival" checked={arrived} onChange={setArrived} disabled={mode !== 'arrival'} />
    </Controls>
    <Tokens indexLabel="candidate" title="Candidate work" color={requestColor(mode === 'arrival' ? 'A' : 'C')} items={[mode === 'arrival' ? arrived ? 'A arrived: eligible' : 'A arrives at t = 3' : 'C next input: needs one new row and one free page']} />
    <p>{eligible ? 'Candidate is now eligible; assemble its next row.' : mode === 'pages' ? 'Binding limit: no free page, although request slots are spare. Next possible change: a last-reference release or more pages.' : mode === 'queries' ? 'Binding limit: this iteration has no query-row budget left, although pages are spare. Next possible change: a forward boundary or a larger budget.' : 'No work has arrived. Next event: arrival at t = 3; adding resources alone changes nothing.'}</p>
    {spareSlots > 0 && <p>Adding {spareSlots} spare request slots changes that capacity, but leaves the candidate's eligibility unchanged: request slots were not binding.</p>}
  </Figure>;
}
