import React, { useEffect, useRef, useState } from 'react';
import { Figure, Controls, Choice, Select, Readout, Note, Bars, Brk, ResetScope, useSavedJson, Loading, n } from './CostPrimitives.jsx';
const source = '/learn/examples/inference-cost/native-observations.json';
function Observations({
  children
}) {
  const state = useSavedJson(source);
  return state.data ? children(state.data) : <Loading state={state} />;
}
export function DeferredObservation({
  kind
}) {
  const ref = useRef(null),
    [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true);
        observer.disconnect();
      }
    }, {
      rootMargin: '600px'
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="cost-observation-slot">{near ? <Observations>{data => kind === 'tensors' ? <TensorObservation data={data} /> : <ForwardObservation data={data} />}</Observations> : <Figure id={kind === 'tensors' ? 'D28' : 'D29'} label="Saved native observation"><p>Saved CPU observations load as this part of the lesson approaches.</p></Figure>}</div>;
}
// Short, learner-readable names for the model's modules; the full tensor name is shown in the drawing.
const parts = [['input_layernorm', 'LN1'], ['post_attention_layernorm', 'LN2'], ['attention.query_key_value', 'QKV'], ['attention.dense', 'Attn out'], ['mlp.dense_h_to_4h', 'MLP up'], ['mlp.dense_4h_to_h', 'MLP down']];
function groupOf(name) {
  const layer = name.match(/layers\.(\d+)\./);
  if (layer) return `Layer ${layer[1]}`;
  if (name.includes('embed_in')) return 'Embedding';
  if (name.includes('final_layer_norm')) return 'Final norm';
  if (name.includes('rotary_emb')) return 'Rotary buffers';
  if (name.startsWith('lm_head')) return 'Output head';
  return 'Other';
}
function partOf(name) {
  const hit = parts.find(([key]) => name.includes(`.${key}`));
  const tail = name.split('.').pop();
  if (!hit) return ['weight', 'bias'].includes(tail) || tail.includes('freq') ? tail : name;
  return ['weight', 'bias'].includes(tail) ? `${hit[1]} ${tail}` : hit[1];
}
function groups(rows) {
  const out = [];
  rows.forEach((row, index) => {
    const g = groupOf(row.name);
    let entry = out.find(e => e.name === g);
    if (!entry) out.push(entry = {
      name: g,
      rows: []
    });
    entry.rows.push(index);
  });
  return out;
}
function TensorObservation({
  data
}) {
  return <><ResetScope component={ResidentTensors} props={{
    data
  }} label="D28 resident tensors" /><ResetScope component={CacheTensors} props={{
    data
  }} label="D28 cache tensors" /></>;
}
function ResidentTensors({
  data
}) {
  const [kind, setKind] = useState('parameters'),
    [group, setGroup] = useState('0'),
    [part, setPart] = useState('0');
  const tensors = kind === 'parameters' ? data.parameters.tensors : data.resident_tensors.tensors;
  const grouped = groups(tensors),
    g = grouped[Math.min(Number(group), grouped.length - 1)],
    index = g.rows[Math.min(Number(part), g.rows.length - 1)],
    item = tensors[index];
  const parameterCount = data.parameters.tensors.reduce((sum, row) => sum + row.elements, 0);
  return <Figure id="D28" label="Actual named tensor storage"><div className="cost-observed-tensor"><strong className="cost-tensor-name"><Brk text={item.name} /></strong><div className="cost-shape">{item.shape.map((size, i) => <span key={i}>axis {i}<br /><b>{n(size)}</b></span>)}<span>× {item.element_bytes} bytes per element</span></div><p className="cost-axis">{n(item.elements)} elements × {item.element_bytes} = {n(item.logical_bytes)} logical bytes; backing {n(item.backing_bytes)} bytes; {item.first_storage_occurrence ? 'first occurrence of this storage' : 'shared storage already counted'}.</p></div><Controls><Choice name="Named resident set" value={kind} onChange={v => {
        setKind(v);
        setGroup('0');
        setPart('0');
      }} options={[['parameters', 'Parameters'], ['resident', 'With buffers']]} /><Select name="Model part" value={group} onChange={v => {
        setGroup(v);
        setPart('0');
      }} options={grouped.map((row, i) => [String(i), row.name])} /><Select name="Tensor" value={part} onChange={setPart} options={g.rows.map((row, i) => [String(i), partOf(tensors[row].name)])} /></Controls><Readout>{n(parameterCount)} parameters; {n(data.parameters.logical_bytes)} parameter bytes; {n(data.resident_tensors.logical_bytes - data.parameters.logical_bytes)} additional buffer bytes. Unique resident backing {n(data.resident_tensors.unique_storage_bytes)} bytes.</Readout><Bars rows={[{
      label: 'All parameter logical bytes',
      value: data.parameters.logical_bytes,
      color: '#b595ff'
    }, {
      label: 'Parameters and buffers',
      value: data.resident_tensors.logical_bytes,
      color: '#ffc04d'
    }]} unit="bytes" /><Note>Pinned Pythia-14M, CPU float32, two threads. LN1/LN2 are the two layer norms, QKV the joint query-key-value projection, Attn out the attention output projection, MLP up/down the feed-forward projections. Counts describe these actual tensors; they exclude process RSS, allocator metadata, peak workspace and a GPU budget.</Note></Figure>;
}
function CacheTensors({
  data
}) {
  const [request, setRequest] = useState('0'),
    [step, setStep] = useState('0'),
    [tensor, setTensor] = useState('0');
  const saved = data.requests[Number(request)].steps[Number(step)],
    kv = saved.cache.tensors[Number(tensor)];
  return <Figure id="D28-cache" label="Actual cache tensor storage"><div className="cost-observed-kv" style={{
      borderColor: kv.name.endsWith('.K') ? '#5da9ff' : '#59d9ed'
    }}><strong>{kv.name} · {data.requests[Number(request)].request_id} · step {step}</strong><div className="cost-shape">{kv.shape.map((size, i) => <span key={i}>{['batch', 'KV heads', 'positions', 'width'][i]}<br /><b>{size}</b></span>)}</div><span>{n(kv.elements)} elements × {kv.element_bytes} bytes = {n(kv.logical_bytes)} logical bytes; {n(kv.backing_bytes)} backing bytes.</span></div><Controls><Select name="Saved request" value={request} onChange={setRequest} options={data.requests.map((row, i) => [String(i), row.request_id])} /><Choice name="Step" value={step} onChange={setStep} options={[['0', 'Prefill'], ['1', 'First decode'], ['2', 'Final inspection']]} /><Select name="Cache tensor" value={tensor} onChange={setTensor} options={saved.cache.tensors.map((row, i) => [String(i), row.name])} /></Controls><Readout>Cache after this forward: {n(saved.cache.logical_bytes)} logical bytes and {n(saved.cache.unique_storage_bytes)} unique backing bytes across {saved.cache.tensors.length} K/V tensors.</Readout></Figure>;
}
const projectionNames = [['attention.query_key_value', 'QKV'], ['attention.dense', 'Attn out'], ['mlp.dense_h_to_4h', 'MLP up'], ['mlp.dense_4h_to_h', 'MLP down']];
function ForwardObservation({
  data
}) {
  return <><ResetScope component={Forwards} props={{
      data
    }} label="D29" /><ResetScope component={LinearCalls} props={{
      data
    }} label="D29 Linear calls" /></>;
}
function Forwards({
  data
}) {
  const [request, setRequest] = useState('0'),
    [step, setStep] = useState('0');
  const row = data.requests[Number(request)],
    s = row.steps[Number(step)];
  return <Figure id="D29" label="Actual forward calls and output positions"><Controls><Select name="Saved request" value={request} onChange={setRequest} options={data.requests.map((r, i) => [String(i), r.request_id])} /></Controls><Readout>{row.request_id} emits IDs {row.emitted_ids.join(', ')}.</Readout><div className="cost-recorded-steps">{row.steps.map(record => <button type="button" key={record.step} aria-pressed={String(record.step) === step} onClick={() => setStep(String(record.step))}><strong>Forward {record.step}</strong><span>{record.query_positions} query · cache {record.cache_positions}</span><span>{record.selected_output_id === null ? 'inspection only' : `selects ID ${record.selected_output_id}`}</span></button>)}</div><div className="cost-token-sequence cost-query-ids" role="group" aria-label="Query IDs in this forward">{s.query_ids.map((id, i) => <span key={i}><span>{i}</span><code>{id}</code></span>)}</div><Bars rows={[{
      label: 'Cache logical bytes after this forward',
      value: s.cache.logical_bytes,
      color: '#5da9ff'
    }, {
      label: 'Logits logical bytes',
      value: s.logits.logical_bytes,
      color: '#ff83ad'
    }]} unit="bytes" /><Note>Saved run: twelve forwards and eight emitted tokens; parameter digests before and after match. These records do not measure latency, throughput, peak memory or answer quality.</Note></Figure>;
}
function LinearCalls({
  data
}) {
  const [step, setStep] = useState('0'),
    [layer, setLayer] = useState('0'),
    [proj, setProj] = useState('0');
  const s = data.requests[0].steps[Number(step)],
    flops = s.linear_operations.reduce((sum, item) => sum + item.nominal_flops, 0);
  const layerOptions = [...[0, 1, 2, 3, 4, 5].map(k => [String(k), `Layer ${k}`]), ['head', 'Output head']];
  const linear = layer === 'head' ? s.linear_operations.find(op => op.name === 'lm_head') : s.linear_operations.find(op => op.name === `gpt_neox.layers.${layer}.${projectionNames[Number(proj)][0]}`);
  return <Figure id="D29-linear" label="Counted Linear calls in one forward"><div className="cost-linear-call"><strong><Brk text={linear.name} /></strong><div className="cost-shape"><span>input [{linear.input_shape.join(', ')}]</span><span>→ Linear →</span><span>output [{linear.output_shape.join(', ')}]</span></div></div><Controls><Choice name="Forward" value={step} onChange={setStep} options={[['0', 'Prefill'], ['1', 'Forward 1'], ['2', 'Forward 2']]} /><Select name="Block" value={layer} onChange={setLayer} options={layerOptions} />{layer !== 'head' && <Select name="Projection" value={proj} onChange={setProj} options={projectionNames.map(([, label], i) => [String(i), label])} />}</Controls><Readout>Nominal multiply/add operations for this call: {n(linear.nominal_flops)}. All {s.linear_operations.length} Linear calls in this forward: {n(flops)}.</Readout><Note>The four saved requests have identical Linear shapes at each forward. Hooks count this stated arithmetic subset only, excluding attention products and other operations.</Note></Figure>;
}
