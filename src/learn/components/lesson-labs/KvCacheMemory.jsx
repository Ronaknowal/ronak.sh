import { useId, useState } from 'react';
import { cacheColors, workCounts, allocation, deviceBudget, movedRecord } from '../../data/kv-cache-models.js';
import { Figure, Controls, Range, Check, Select, Scroll, Table, Matrix, Pair, Arrow, Tokens,
  Bars, VectorPlot, fmt, vec, useCacheObservations, ObservationStatus } from './KvCacheShared.jsx';

const group = value => Number(value).toLocaleString('en-US');

function TensorDrawing({ payload, route }) {
  const layer = payload.layers[0];
  const occupied = payload.length;
  const backing = layer.keys[2];
  const left = 132, width = 400;
  const hatch = useId().replaceAll(':', '');
  const bar = slots => width * slots / backing;
  const block = (name, top, color) => <g key={name}>
    <text x="8" y={top + 26}>{name}</text>
    {[0, 1, 2, 3].map(head => <g key={head}>
      <rect x={left} y={top + head * 30} width={bar(occupied)} height="22" fill={color} opacity=".75" />
      {backing > occupied && <rect x={left + bar(occupied)} y={top + head * 30} width={bar(backing - occupied)} height="22"
        fill={`url(#${hatch})`} stroke="#9499ab" strokeDasharray="4 3" />}
    </g>)}
    <text x="8" y={top + 56}>4 heads</text>
  </g>;
  return <Scroll label="One layer's K and V tensors">
    <svg className="kv-tensor-drawing" viewBox="0 0 560 344" role="img"
      aria-label={`One of six layers, ${route} cache: K and V each have shape [${layer.keys.join(', ')}]; ${occupied} occupied slots of ${backing}.`}>
      <defs><pattern id={hatch} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="#1b1c21" /><line x1="0" y1="0" x2="0" y2="8" stroke="#8d92a3" strokeWidth="3" /></pattern></defs>
      <text x="8" y="26">one of 6 layers · head row = {backing} slots</text>
      {block('K', 48, cacheColors[0])}
      {block('V', 178, cacheColors[1])}
      <path d={`M${left} 302V312H${left + bar(occupied)}V302`} stroke="#e5b356" fill="none" strokeWidth="2" />
      <text x={left} y="338" style={{ fill: '#e5b356' }}>{occupied} occupied slots</text>
      {backing > occupied && <text x={left + width} y="338" textAnchor="end">{backing - occupied} reserved</text>}
    </svg>
  </Scroll>;
}

function NativeStorage({ data }) {
  const [source, setSource] = useState('chunks');
  const [arm, setArm] = useState('static');
  const chunk = data.study.native_contracts.chunk_cases.find(value => value.kind === arm);
  const study = data.study.cases.find(value => source !== 'chunks' && value.prompt_length === Number(source) && value.arm === arm);
  const payload = source === 'chunks' ? chunk.payload : study.payload;
  const comparison = source === 'chunks' ? chunk.comparison : study.numerical_comparison;
  const maximum = source === 'chunks' ? chunk.comparison.max_absolute_error : study.maximum_absolute_error;
  return <Figure id="D10b" caption="Pythia-14M in FP32 on a CPU. A dynamic cache's tensors are exactly as long as the processed history; a static cache keeps its full capacity, so the hatched slots are allocated but hold no request history. Every layer has the same pair of shapes.">
    <TensorDrawing payload={payload} route={arm} />
    <Controls>
      <Select label="Processed history" value={source} onChange={setSource}
        options={[['chunks', '12 IDs · chunks [4, 3, 5]'], ['8', 'prompt 8 + 7 fed'], ['32', 'prompt 32 + 7 fed'], ['96', 'prompt 96 + 7 fed']]} />
      <Select label="Cache type" value={arm} onChange={setArm} options={[['dynamic', 'DynamicCache'], ['static', 'StaticCache']]} />
    </Controls>
    <p>K and V shapes per layer: [{payload.layers[0].keys.join(', ')}]. Across six layers: <span className="kv-number">{group(payload.occupied_bytes)}</span> occupied bytes, <span className="kv-number">{group(payload.backing_bytes)}</span> backing bytes.</p>
    <p>Cached logits against one full forward: maximum absolute error {fmt(maximum)}; {group(comparison.mismatched_elements)} of {group(comparison.compared_elements)} elements lie outside atol = rtol = 0.0002, so the elementwise criterion {comparison.tolerance_passed ? 'passes' : 'fails'}.</p>
  </Figure>;
}

function NativeInputs({ data }) {
  const [prompt, setPrompt] = useState(8);
  const [input, setInput] = useState(0);
  const firstInput = Math.floor(input / 8) * 8;
  return <Figure id="D10" caption="The same saved Alice token IDs enter every route: full recomputation, DynamicCache and StaticCache.">
    <Tokens title={`Saved Alice prompt IDs · positions ${firstInput}–${Math.min(prompt - 1, firstInput + 7)} of ${prompt}`} offset={firstInput}
      items={data.study.protocol.token_ids.slice(firstInput, Math.min(prompt, firstInput + 8))} selected={input - firstInput} />
    <Controls>
      <Select label="Prompt tokens" value={prompt} options={[[8, '8'], [32, '32'], [96, '96']]} onChange={value => { setPrompt(Number(value)); setInput(0); }} />
      <Range label="Input position" value={input} min={0} max={prompt - 1} onChange={setInput} />
    </Controls>
    <p>Input position {input}: ID {data.study.protocol.token_ids[input]}, tokenizer piece <code>{data.study.protocol.tokens[input]}</code>. The tokenizer's visible Ġ marks a leading space.</p>
  </Figure>;
}

function NativeOutputs({ data }) {
  const [prompt, setPrompt] = useState(8);
  const [arm, setArm] = useState('dynamic');
  const [step, setStep] = useState(0);
  const row = data.study.cases.find(value => value.prompt_length === prompt && value.arm === arm);
  const comparison = row.numerical_comparison;
  return <Figure id="D10c" caption="All six cached teacher-forced arrays fail the elementwise tolerance, yet every tested argmax and all eight greedy IDs agree with full recomputation.">
    <Tokens title={`Eight greedy output IDs · ${arm} route, prompt ${prompt}`} items={row.greedy_ids} selected={step} offset={prompt} />
    <Controls>
      <Select label="Prompt tokens" value={prompt} options={[[8, '8'], [32, '32'], [96, '96']]} onChange={value => setPrompt(Number(value))} />
      <Select label="Execution route" value={arm} options={['full', 'dynamic', 'static'].map(value => [value, value])} onChange={setArm} />
      <Range label="Output index" value={step} min={0} max={7} onChange={setStep} />
    </Controls>
    <p>Output step {step + 1}: ID {row.greedy_ids[step]}; top-two score margin {fmt(row.greedy_top2_margins[step])}. {row.payload.length
      ? `The cache ends with ${row.payload.length} processed positions; the last emitted ID is never fed.`
      : 'Full recomputation keeps no past keys or values; it recomputes each complete prefix.'}</p>
    <p>{arm === 'full' ? 'This is the reference route.' : <>Teacher-forced logits against full recomputation: maximum absolute error {fmt(row.maximum_absolute_error)}, maximum relative error {fmt(row.maximum_relative_error)}; {group(comparison.mismatched_elements)} elements lie outside atol = rtol = 0.0002, so the elementwise criterion {comparison.tolerance_passed ? 'passes' : 'fails'}.</>} Tested top-1 IDs: {row.top1_matches_full ? 'all agree' : 'disagreement'}; eight greedy IDs: {row.greedy_matches_full ? 'all agree' : 'disagreement'}.</p>
  </Figure>;
}

export function KvNativeCache() {
  const { data, error, retry } = useCacheObservations();
  if (!data) return <Figure id="D10" caption="Saved native cache observations."><ObservationStatus error={error} retry={retry} /></Figure>;
  return <><NativeStorage data={data} /><NativeInputs data={data} /><NativeOutputs data={data} /></>;
}

function WorkDrawing({ title, lengths, pairs, prefill = false, maximum }) {
  const height = 30 + lengths.length * 30;
  return <div><p>{title}</p><Scroll label={title}>
    <svg className="kv-work-drawing" viewBox={`0 0 480 ${height}`} role="img" aria-label={`${title}: rows per call ${vec(lengths)}; legal pairs ${vec(pairs)}`}>
      {lengths.map((length, index) => <g key={index}>
        <text x="5" y={28 + index * 30}>call {index + 1}</text>
        <rect x="88" y={12 + index * 30} width={210 * length / maximum} height="18" fill={cacheColors[index % 5]} opacity=".8" />
        <text x={306} y={28 + index * 30}>{length} · {pairs[index]}</text>
      </g>)}
    </svg></Scroll><p>{prefill ? 'One prefill, then one new row per call.' : 'The complete growing prefix is processed on every call.'} Labels: rows · legal query–key pairs.</p></div>;
}

export function KvWork() {
  const [prompt, setPrompt] = useState(3);
  const [generated, setGenerated] = useState(4);
  const counts = workCounts(prompt, generated);
  return <Figure id="D11" caption="Analytic counts, not elapsed time or a hardware FLOP counter. Legal query–key pairs form a triangle for prefill/full-prefix calls and one growing row for each cached decode call. Masked dense kernels may still do extra arithmetic.">
    <Matrix compact corner="query" identity={false} title={prompt > 5 ? `First call (prefill) · first 5 of ${prompt} rows and columns; one legal pair per ● cell` : 'First call (prefill) · one legal query–key pair per ● cell'}
      rows={Array.from({ length: Math.min(prompt, 5) }, (_, row) => Array.from({ length: Math.min(prompt, 5) }, (_, column) => column <= row ? '●' : '×'))}
      columnLabels={Array.from({ length: Math.min(prompt, 5) }, (_, index) => String(index))}
      permitted={Array.from({ length: Math.min(prompt, 5) }, (_, row) => Array.from({ length: Math.min(prompt, 5) }, (_, column) => column <= row))} />
    <WorkDrawing title="Full-prefix projection rows" lengths={counts.lengths} pairs={counts.fullPairs} maximum={prompt + generated - 1} />
    <Controls>
      <Range label="Prompt P" value={prompt} min={1} max={8} onChange={setPrompt} />
      <Range label="Emitted outputs G" value={generated} min={1} max={8} onChange={setGenerated} />
    </Controls>
    <p>Prefill alone has {prompt * (prompt + 1) / 2} legal pairs. Projection rows: {counts.fullRows} full versus {counts.newRows} cached. Legal attention pairs: {counts.fullAttention} full versus {counts.cachedAttention} cached.</p>
    <WorkDrawing title="Cached projection rows" lengths={counts.cachedRows} pairs={counts.cachedPairs} maximum={prompt + generated - 1} prefill />
  </Figure>;
}

export function KvTimings() {
  const { data, error, retry } = useCacheObservations();
  const [metric, setMetric] = useState('total');
  const [prompt, setPrompt] = useState(8);
  const [repeat, setRepeat] = useState(0);
  if (!data) return <Figure id="D12" caption="All 45 CPU observations."><ObservationStatus error={error} retry={retry} /></Figure>;
  const valueOf = row => (metric === 'total' ? row.end_to_end_ns : metric === 'prefill' ? row.prefill_ns : row.decode_ns.reduce((sum, value) => sum + value, 0)) / 1e6;
  const maximum = Math.max(...data.study.timings.map(valueOf)) * 1.08;
  const arms = ['full', 'dynamic', 'static'];
  const x = value => 118 + 430 * value / maximum;
  const detail = data.study.timings.filter(row => row.prompt_length === prompt && row.repeat === repeat);
  const ms = value => Math.round(value / 1e4) / 100;
  return <Figure id="D12" caption="One warmup plus five cyclically ordered measured repetitions per arm and prompt. Every measured point is shown, including the 185.0851 ms full-route outlier. Shared x scale across prompt panels; these are CPU observations, not a GPU forecast.">
    <Controls>
      <Select label="Plot measurement" value={metric} options={['total', 'prefill', 'decode'].map(value => [value, value])} onChange={setMetric} />
    </Controls>
    {[8, 32, 96].map(length => <div key={length}><p>Prompt {length} · {metric} milliseconds</p>
      <Scroll label={`Measured ${metric} timings for ${length} prompt tokens`}><svg data-timing-plot="" viewBox="0 0 600 180" role="img" aria-label={`All 15 timings at prompt ${length}`}>
        <line x1="118" y1="145" x2="548" y2="145" stroke="#999" />
        {[0, .25, .5, .75, 1].map(fraction => <g key={fraction}><line x1={118 + 430 * fraction} x2={118 + 430 * fraction} y1="20" y2="145" stroke="#454752" />
          <text x={118 + 430 * fraction} y="172" textAnchor="middle">{fmt(maximum * fraction, 1)}</text></g>)}
        {arms.map((arm, index) => <g key={arm}><text x="4" y={47 + 43 * index}>{arm}</text>
          {data.study.timings.filter(row => row.prompt_length === length && row.arm === arm).map(row => <circle key={row.repeat}
            cx={x(valueOf(row))} cy={39 + 43 * index + (row.repeat - 2) * 3} r="5" fill={cacheColors[index]}
            stroke={row.repeat === repeat && length === prompt ? '#fff' : 'none'} strokeWidth="2"><title>repeat {row.repeat + 1}: {fmt(valueOf(row))} ms</title></circle>)}
        </g>)}
      </svg></Scroll></div>)}
    <Controls>
      <Select label="Detailed prompt" value={prompt} options={[[8, '8'], [32, '32'], [96, '96']]} onChange={value => setPrompt(Number(value))} />
      <Range label="Detailed repeat index" value={repeat} min={0} max={4} onChange={setRepeat} />
    </Controls>
    <Matrix compact digits={1} corner="" identity={false} title={`Repeat ${repeat + 1} at prompt ${prompt} (white ring in the plots), milliseconds; build = cache construction, decode = all seven decode calls, dyn. = DynamicCache`}
      columnLabels={detail.map(row => row.arm === 'dynamic' ? 'dyn.' : row.arm)} rowLabels={['build', 'prefill', 'decode', 'total']}
      rows={[detail.map(row => ms(row.construction_ns)), detail.map(row => ms(row.prefill_ns)), detail.map(row => ms(row.decode_ns.reduce((a, b) => a + b, 0))), detail.map(row => ms(row.end_to_end_ns))]} />
    <Table label="Median ratio · full median / arm median (baseline 1)" headers={['prompt', 'arm', 'ratio']}
      rows={data.study.summary.map(row => [row.prompt_length, row.arm, row.full_over_arm_median])} />
  </Figure>;
}

export function KvPayloadFactors() {
  return <Figure id="D13" caption="Tensor payload counts stored coordinates, not Python object size or process RSS. The factor 2 applies only when K and V have the same coordinate width.">
    <Pair><Matrix compact title="One token in one head · width 3 + width 3" identity={false} rowLabels={['K', 'V']} rows={[[1, 0, 2], [.5, 1, -1]]} />
      <div className="kv-stage"><p>6 coordinates × 2 bytes = 12 bytes</p><p>2 stored heads × 12 = 24 bytes / layer / token</p><p>3 layers × 24 = 72 bytes / token</p></div></Pair>
    <Arrow>same tensor pair at every stored token position</Arrow>
    <AllocationRows title="Two requests, every slot occupied" rows={[{ name: 'A', used: 3, slots: 3 }, { name: 'B', used: 5, slots: 5 }]} width={5} />
    <p>8 stored positions × 72 bytes = 576 bytes. In general: L × Hₖᵥ × (dₖ + dᵥ) × bytes per coordinate × sum of request lengths.</p>
  </Figure>;
}

function AllocationRows({ title, rows, page = 0, width = 16 }) {
  const cell = 28, left = 64;
  const hatch = useId().replaceAll(':', '');
  const x = index => left + index * cell + (page ? Math.floor(index / page) * 5 : 0);
  const height = 44 + rows.length * 38;
  return <div><p>{title}</p><Scroll label={title}>
    <svg className="kv-alloc-drawing" viewBox={`0 0 ${Math.max(560, x(width) + 10)} ${height}`} role="img"
      aria-label={`${title}: ${rows.map(row => `request ${row.name} ${row.used} occupied of ${row.slots} slots${row.missing ? `, ${row.missing} without a slot` : ''}`).join('; ')}`}>
      {rows.map((row, index) => <g key={row.name}>
        <text x="6" y={30 + index * 38}>{row.name}</text>
        {Array.from({ length: row.slots + (row.missing || 0) }, (_, slot) => {
          const missing = slot >= row.slots, used = slot < row.used;
          return <rect key={slot} x={x(slot)} y={12 + index * 38} width={cell - 4} height="26"
            fill={missing ? 'none' : used ? cacheColors[index] : `url(#${hatch})`} opacity={used ? .8 : 1}
            stroke={missing ? '#e898ae' : used ? cacheColors[index] : '#8d92a3'} strokeDasharray={used ? undefined : '4 3'} strokeWidth="2" />;
        })}
      </g>)}
      <defs><pattern id={hatch} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="#1b1c21" /><line x1="0" y1="0" x2="0" y2="8" stroke="#8d92a3" strokeWidth="3" /></pattern></defs>
    </svg></Scroll></div>;
}

function LengthControls({ lengths, setLengths, names }) {
  return <>{lengths.map((length, index) => <Range key={index} label={`Request ${names[index]} length`} value={length} min={1} max={12}
    onChange={value => setLengths(previous => previous.map((old, at) => at === index ? value : old))} />)}</>;
}

function PagedAllocation() {
  const [lengths, setLengths] = useState([3, 5, 8]);
  const [block, setBlock] = useState(4);
  const state = allocation(lengths, 8, block);
  const names = ['A', 'B', 'C'];
  return <Figure id="D14b" caption="Blocks (pages) of a fixed size: each request allocates whole pages, so only its last page can hold unused slack. Metadata and a reusable free-page pool are separate costs.">
    <AllocationRows title={`Blocks of ${block}`} page={block} width={Math.max(...state.allocated)}
      rows={lengths.map((length, index) => ({ name: names[index], used: length, slots: state.allocated[index] }))} />
    <Controls>
      <Range label="Page size" value={block} min={1} max={8} onChange={setBlock} />
      <LengthControls lengths={lengths} setLengths={setLengths} names={names} />
    </Controls>
    <Matrix compact corner="layout" identity={false} title={`Paged accounting · ${state.perToken} bytes per token`} columnLabels={['slots', 'payload bytes']}
      rowLabels={['occupied', 'paged', 'page-tail slack']}
      rows={[[state.live, state.liveBytes], [state.paged, state.pagedBytes], [state.slack, state.slack * state.perToken]]} />
  </Figure>;
}

export function KvAllocation() {
  const [lengths, setLengths] = useState([3, 5, 8]);
  const [capacity, setCapacity] = useState(8);
  const state = allocation(lengths, capacity, 4);
  const names = ['A', 'B', 'C'];
  const widest = Math.max(capacity, ...lengths);
  return <><Figure id="D14" caption="Same occupied records under a ragged and a static rectangular layout. Filled cells hold request history; hatched cells are allocated but unused; outlined cells in the static layout are records with no allocated slot.">
    <AllocationRows title="Ragged occupied storage" rows={lengths.map((length, index) => ({ name: names[index], used: length, slots: length }))} width={widest} />
    <AllocationRows title={`Static rectangular storage · capacity ${capacity}`} width={widest}
      rows={lengths.map((length, index) => ({ name: names[index], used: Math.min(capacity, length), slots: capacity, missing: Math.max(0, length - capacity) }))} />
    <Controls>
      <LengthControls lengths={lengths} setLengths={setLengths} names={names} />
      <Range label="Static capacity" value={capacity} min={1} max={12} onChange={setCapacity} />
    </Controls>
    {!state.validCapacity && <p role="status">The static capacity is smaller than a request. Outlined cells show records that cannot fit, so this static allocation is infeasible.</p>}
    <Matrix compact corner="layout" identity={false} title={`Static accounting · ${state.perToken} bytes per token`} columnLabels={['slots', 'payload bytes']}
      rowLabels={['occupied', 'static requested']}
      rows={[[state.live, state.liveBytes], [state.reserved, state.staticBytes]]} />
  </Figure><PagedAllocation /></>;
}

export function KvDeviceBudget() {
  const [requests, setRequests] = useState(2);
  const [length, setLength] = useState(8192);
  const [replicated, setReplicated] = useState(false);
  const [capacity, setCapacity] = useState(24);
  const state = deviceBudget({ requests, length, replicated, capacityGiB: capacity });
  return <Figure id="D15" caption="Hypothetical per-device budget, not a measured 70B deployment. Each of two devices has these weights, workspace and reserve assumptions. Negative remaining space is a visible deficit; feasible request capacity is clamped at zero, not the signed remainder.">
    <Bars title={`Each device · ${capacity} GiB available · GiB`} names={['weights', 'workspace', 'safety', 'K/V', 'remaining / deficit']}
      values={[14, 2, 1, state.cacheGiB, state.freeGiB]} maximum={Math.max(24, Math.abs(state.freeGiB), state.cacheGiB)} signed />
    <Controls>
      <Range label="Simultaneous requests" value={requests} min={1} max={12} onChange={setRequests} />
      <Range label="Stored tokens / request" value={length} min={1024} max={16384} step={1024} onChange={setLength} />
      <Range label="Device capacity GiB" value={capacity} min={12} max={32} onChange={setCapacity} />
      <Check label="Replicate all eight KV heads on both devices" checked={replicated} onChange={setReplicated} />
    </Controls>
    <Matrix compact corner="per device" identity={false} title="Declared ownership" columnLabels={['value']}
      rowLabels={['KV heads owned', 'global GiB / request', 'device GiB / request', 'max requests', 'signed remaining GiB']}
      rows={[[state.ownedHeads], [fmt(state.globalPerRequest / 2 ** 30)], [fmt(state.perRequest / 2 ** 30)], [state.maxRequests], [fmt(state.freeGiB)]]} />
  </Figure>;
}

export function KvGroupedHeads() {
  const [heads, setHeads] = useState(2);
  return <Figure id="D16" caption="Four query readers keep their identities while stored head count changes. The output still has four query-head results; unrelated projection weights are not claimed equivalent.">
    <Scroll label="Query readers and stored key/value heads"><svg viewBox="0 0 520 210" className="kv-dependency" role="img" aria-label={`4 query heads connect to ${heads} KV heads`}>
      {[0, 1, 2, 3].map(query => {
        const target = 260 + (Math.floor(query * heads / 4) - (heads - 1) / 2) * 116;
        return <g key={query}><line x1={95 + 110 * query} y1="58" x2={target} y2="130" stroke={cacheColors[query]} strokeWidth="2" />
          <circle cx={95 + 110 * query} cy="35" r="23" fill="#202127" stroke={cacheColors[query]} />
          <text x={95 + 110 * query} y="43" textAnchor="middle">Q{query}</text></g>;
      })}
      {Array.from({ length: heads }, (_, head) => {
        const center = 260 + (head - (heads - 1) / 2) * 116;
        return <g key={head}>
          <rect x={center - 52} y="130" width="104" height="60" fill="#202127" stroke={cacheColors[head]} />
          <text x={center} y="157" textAnchor="middle">K{head} / V{head}</text>
          <path d={`M${center - 42} 170h84m-84 10h84`} stroke={cacheColors[head]} />
        </g>;
      })}
    </svg></Scroll>
    <Controls reset={() => setHeads(2)}><Select label="Stored KV heads" value={heads} onChange={value => setHeads(Number(value))} options={[[4, '4 · MHA'], [2, '2 · GQA'], [1, '1 · MQA']]} /></Controls>
    <p>Two shown token rows per stored head. K/V row pairs: {heads * 2}, versus 8 in four-head MHA. Each pair still has its coordinate width.</p>
  </Figure>;
}

export function KvInvalidation() {
  const [position, setPosition] = useState(1);
  const [same, setSame] = useState(false);
  const [modelChanged, setModelChanged] = useState(false);
  const first = modelChanged ? 0 : same ? 5 : position;
  return <Figure id="D17" caption="A changed earlier input can affect every later hidden row. Repeating the same token spelling later does not recover its previous context-dependent state.">
    <Tokens title="Old token sequence" items={['the', 'cat', 'sat', 'the', 'cat']} />
    <Arrow>edit input → follow causal dependencies to the right</Arrow>
    <Tokens title="Cache validity after the change" items={['the', 'cat', 'sat', 'the', 'cat'].map((word, index) => index === position && !same ? 'new ID' : word)} valid={first} selected={position} invalidLabel="recompute" />
    <Controls reset={() => { setPosition(1); setSame(false); setModelChanged(false); }}>
      <Range label="Edited position" value={position} min={0} max={4} onChange={setPosition} />
      <Check label="Replace with the identical ID" checked={same} onChange={setSame} />
      <Check label="Change model or adapter identity" checked={modelChanged} onChange={setModelChanged} />
    </Controls>
    <p>{first === 5 ? 'Same model and same ID: all five records stay valid.' : `Recompute from position ${first}. Earlier ${first} records remain reusable.`}</p>
  </Figure>;
}

export function KvPositionMove() {
  const [angle, setAngle] = useState(30);
  const [slot, setSlot] = useState(4);
  const [wrong, setWrong] = useState(false);
  const record = movedRecord(angle * Math.PI / 180, wrong);
  return <Figure id="D18" caption="The query is at logical position 3, the stored key at position 1. A physical move keeps the rotated vector. Reinterpreting that record as logical position 0 changes the function. At θ = 0 the positional difference vanishes.">
    <VectorPlot title="Query and key vectors" vectors={[
      { label: 'query R(3θ)[1,0]', value: record.query, color: cacheColors[3] },
      { label: 'stored key R(θ)[1,0]', value: record.key, color: cacheColors[1] },
      { label: wrong ? 'wrong key at logical 0' : 'moved key, logical 1', value: record.readKey, color: cacheColors[2] },
    ]} />
    <Controls reset={() => { setAngle(30); setSlot(4); setWrong(false); }}>
      <Range label="Angle θ in degrees" value={angle} min={0} max={60} onChange={setAngle} />
      <Range label="Physical destination slot" value={slot} min={0} max={5} onChange={setSlot} />
      <Check label="Wrongly reinterpret key at logical position 0" checked={wrong} onChange={setWrong} />
    </Controls>
    <p>θ = {angle}°. Score with the logical position kept: {fmt(record.correct)}; current score {fmt(record.current)}.</p>
    <Tokens title="Physical slots · the complete record moves" items={Array.from({ length: 6 }, (_, index) => index === slot ? 'key @ 1' : 'empty')} selected={slot} />
  </Figure>;
}

export function KvRetention() {
  const grids = [
    ['Full causal attention', (query, key) => key <= query],
    ['Architectural window of 3', (query, key) => key <= query && key >= query - 2],
    ['Altered sink + recent 2', (query, key) => key <= query && (key === 0 || key >= query - 1)],
  ];
  return <Figure id="D19" caption="The permission rule determines which records are needed. A true local architecture can discard records outside future dependencies. Imposing sink/window deletion on full attention changes its function.">
    {grids.map(([title, allowed]) => <Matrix compact corner="query" key={title} title={`${title} · rows are queries, columns keys; ✓ read, × not read`} identity={false}
      rows={Array.from({ length: 6 }, (_, query) => Array.from({ length: 6 }, (_, key) => allowed(query, key) ? '✓' : '×'))}
      rowLabels={Array.from({ length: 6 }, (_, index) => String(index))}
      columnLabels={Array.from({ length: 6 }, (_, index) => String(index))}
      permitted={Array.from({ length: 6 }, (_, query) => Array.from({ length: 6 }, (_, key) => allowed(query, key)))} />)}
  </Figure>;
}
