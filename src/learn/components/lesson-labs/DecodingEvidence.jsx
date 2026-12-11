import React, { useEffect, useMemo, useRef, useState } from 'react';
import { softmax, filter, temperature, sum } from '../../data/decoding-strategies-models.js';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Strip,
  Readout,
  Table,
  Canvas,
  SeriesBars,
  T,
  colours,
  fmt,
} from './DecodingElements.jsx';
const asset = '/learn-assets/decoding-strategies/';
const evidence = '/learn-code/decoding-strategies/evidence/';
const cache = new Map();
export function Recorded({ url, children }) {
  return (
    <RecordedSource key={url} url={url}>
      {children}
    </RecordedSource>
  );
}
function RecordedSource({ url, children }) {
  const ref = useRef(null),
    [near, setNear] = useState(false),
    [attempt, setAttempt] = useState(0),
    [state, setState] = useState({ data: cache.get(url), error: false });
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    if (cache.has(url)) {
      setState({ data: cache.get(url), error: false });
      return undefined;
    }
    const controller = new AbortController();
    setState({ data: null, error: false });
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok || !response.headers.get('content-type')?.includes('json'))
          throw Error('Evidence unavailable');
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          cache.set(url, data);
          setState({ data, error: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ data: null, error: true });
      });
    return () => controller.abort();
  }, [url, near, attempt]);
  return (
    <div ref={ref}>
      {state.data ? (
        children(state.data)
      ) : state.error ? (
        <p role="alert">
          Saved evidence could not load.{' '}
          <button type="button" onClick={() => setAttempt((a) => a + 1)}>
            Retry
          </button>
        </p>
      ) : (
        <p role="status">
          {near ? 'Loading saved evidence…' : 'Saved evidence loads as this figure approaches.'}
        </p>
      )}
    </div>
  );
}
export function CorpusCounts() {
  return (
    <Figure id="D21" label="Fitted bigram counts">
      <Recorded url={asset + 'counts.json'}>{(data) => <CountRows data={data} />}</Recorded>
    </Figure>
  );
}
function CountRows({ data }) {
  const [context, setContext] = useState('455');
  const rows = data.counts[context] || {},
    total = sum(Object.values(rows)),
    denominator = total + data.alpha * data.vocabulary.length;
  const ids = Object.keys(rows)
    .map(Number)
    .sort((a, b) => rows[b] - rows[a] || a - b);
  const show = ids.slice(0, 8);
  if (context === '455' && !show.includes(data.vocabulary.indexOf('rabbit')))
    show.push(data.vocabulary.indexOf('rabbit'));
  if (!show.length) show.push(0, 1, 2, 3, 4);
  const probabilities = show.map((id) => ((rows[id] || 0) + data.alpha) / denominator);
  return (
    <>
      <p>Actual training text begins: “Alice was beginning to get very tired”.</p>
      <Strip values={['alice', 'was', 'beginning', 'to', 'get', 'very', 'tired']} />
      <Strip
        arrows={false}
        values={['adjacent pairs:', 'alice → was', 'was → beginning', '… count context → next']}
      />
      <SeriesBars
        label="Smoothed probabilities of the selected next tokens"
        names={show.map((id) => data.vocabulary[id])}
        series={[{ tag: '', values: probabilities, opacity: 0.8 }]}
        maximum={Math.max(...probabilities) * 1.05}
      />
      <Table
        label="Counts and smoothed probabilities for the selected context"
        headers={['Next token / ID', 'Observed count', 'Smoothed count', 'p']}
        rows={show.map((id, k) => [
          `${data.vocabulary[id]} / ${id}`,
          rows[id] || 0,
          fmt((rows[id] || 0) + data.alpha),
          fmt(probabilities[k]),
        ])}
      />
      <Controls reset={() => setContext('455')}>
        <Select
          label="Observed context"
          value={context}
          onChange={setContext}
          options={['455', '32', '22', '0', 'BOS'].map((id) => [
            id,
            id === 'BOS' ? 'BOS' : `${data.vocabulary[Number(id)]} (ID ${id})`,
          ])}
        />
      </Controls>
      <Readout>
        Vocabulary {data.vocabulary.length}; α = {data.alpha}; total observed outgoing count {total}
        ; denominator {total} + {data.alpha} × {data.vocabulary.length} = {fmt(denominator)}.{' '}
        {total === 0 ? 'Unseen context: uniform output row.' : ''} The bars and table show a
        selected slice; normalization includes every vocabulary entry.
      </Readout>
    </>
  );
}
const models = [
  ['count', 'Count model'],
  ['native', 'Pythia-14M'],
];
const methods = [
  'greedy',
  'beam2',
  'beam4',
  'temperature07',
  'temperature10',
  'temperature13',
  'top_k20',
  'top_p09',
  'min_p005',
];
function RecordPicker({
  records,
  model,
  setModel,
  prompt,
  setPrompt,
  method,
  setMethod,
  seed,
  setSeed,
  fixedModel = false,
}) {
  const selected = records.filter(
    (r) => r.model === (model === 'count' ? 'smoothed_word_bigram' : 'pythia-14m'),
  );
  const prompts = [...new Map(selected.map((r) => [r.prompt.id, r.prompt])).values()];
  const available = [...new Set(selected.map((r) => r.method.name))];
  const seeds = selected
    .filter((r) => r.prompt.id === prompt && r.method.name === method)
    .map((r) => r.seed);
  return (
    <>
      {!fixedModel && <Select label="Model" value={model} onChange={setModel} options={models} />}
      <Select
        label="Prompt"
        value={prompt}
        onChange={setPrompt}
        options={prompts.map((p) => [p.id, p.id])}
      />
      <Select
        label="Method"
        value={method}
        onChange={setMethod}
        options={available.map((m) => [m, m])}
      />
      {seeds.some((s) => s !== null) && (
        <Select
          label="Seed"
          value={seed}
          onChange={(v) => setSeed(Number(v))}
          options={seeds.map((s) => [s, s])}
        />
      )}
    </>
  );
}
function choose(records, model, prompt, method, seed) {
  return records.find(
    (r) =>
      r.model === (model === 'count' ? 'smoothed_word_bigram' : 'pythia-14m') &&
      r.prompt.id === prompt &&
      r.method.name === method &&
      (r.seed === null || r.seed === seed),
  );
}
export function ScratchTrace() {
  return (
    <Figure id="D22" label="Actual count-model decoding trace">
      <Recorded url={asset + 'outputs.json'}>
        {(records) => <ScratchChoice records={records} />}
      </Recorded>
    </Figure>
  );
}
function ScratchChoice({ records }) {
  const [prompt, setPrompt] = useState('heldout-line-2'),
    [method, setMethod] = useState('greedy'),
    [seed, setSeed] = useState(17),
    [step, setStep] = useState(0);
  const row = choose(records, 'count', prompt, method, seed);
  const picker = (record) => (
    <Controls
      reset={() => {
        setPrompt('heldout-line-2');
        setMethod('greedy');
        setSeed(17);
        setStep(0);
      }}
    >
      {record && (
        <Slider
          label="Token step"
          min={0}
          max={record.steps.length - 1}
          step={1}
          value={Math.min(step, record.steps.length - 1)}
          onChange={setStep}
        />
      )}
      <RecordPicker
        records={records}
        model="count"
        fixedModel
        setModel={() => {}}
        prompt={prompt}
        setPrompt={setPrompt}
        method={method}
        setMethod={setMethod}
        seed={seed}
        setSeed={setSeed}
      />
    </Controls>
  );
  if (!row) return picker(null);
  return (
    <Recorded url={evidence + 'count/' + row.run_id + '.json'}>
      {(record) => (
        <Recorded url={asset + 'counts.json'}>
          {(counts) => {
            const i = Math.min(step, record.steps.length - 1),
              s = record.steps[i],
              prefix = s.prefix_ids || record.prompt_ids,
              context = prefix.at(-1);
            const top = s.top || [];
            return (
              <>
                <p>Prompt: {record.prompt.prompt}</p>
                <Strip
                  arrows={false}
                  values={record.ids.map((id) => counts.vocabulary[id])}
                  identities={record.ids}
                  selected={i}
                />
                {picker(record)}
                <p>
                  Stop: {record.stop_reason}. {record.ids.length} generated tokens.{' '}
                  {record.beam
                    ? `Beam width ${record.beam.width}; the complete saved file holds its ancestry and frontier, and beam q is not a local categorical distribution. `
                    : ''}
                  <a href={evidence + 'count/' + row.run_id + '.json'}>Complete saved trace</a>.
                  Saved text:
                </p>
                <pre className="decoding-output">
                  {record.text || '(Empty printed content; emitted EOS.)'}
                </pre>
                <Readout>
                  Step {i}: selected “{counts.vocabulary[s.selected_id]}”, model p ={' '}
                  {fmt(Math.exp(s.log_p))}
                  {s.log_q === null
                    ? '; beam search has no categorical q'
                    : `, decoder q = ${fmt(Math.exp(s.log_q))}`}
                  {s.uniform === null || s.uniform === undefined
                    ? ''
                    : `, uniform draw u = ${fmt(s.uniform)}`}
                  ; support {s.support}. Accumulated log p ={' '}
                  {fmt(sum(record.steps.slice(0, i + 1).map((x) => x.log_p)))}
                  {s.log_q === null
                    ? ''
                    : `; accumulated log q = ${fmt(sum(record.steps.slice(0, i + 1).map((x) => x.log_q)))}`}
                  . Prefix: {prefix.length} IDs ending {prefix.slice(-4).join(', ')}; last context “
                  {counts.vocabulary[context]}”.
                </Readout>
                {top.length > 0 && (
                  <SeriesBars
                    label="The eight most likely next tokens at this step: model p and decoder q"
                    names={top.map((t) => `${counts.vocabulary[t.id]} (${t.id})`)}
                    series={
                      top.some((t) => t.q !== null && t.q !== undefined)
                        ? [
                            { tag: 'p', values: top.map((t) => t.p), opacity: 0.45 },
                            {
                              tag: 'q',
                              values: top.map((t) => (t.q > 0 ? t.q : null)),
                              opacity: 0.9,
                            },
                          ]
                        : [{ tag: 'p', values: top.map((t) => t.p), opacity: 0.6 }]
                    }
                  />
                )}
              </>
            );
          }}
        </Recorded>
      )}
    </Recorded>
  );
}
export function NativePipeline() {
  return (
    <Figure id="D24" label="Actual native first-step pipeline">
      <Recorded url={asset + 'index.json'}>
        {(index) => (
          <>
            <NativeChoice index={index} />
            <p className="decoding-legend">Inspect any token ID in one saved row and strategy:</p>
            <NativeInspector index={index} />
          </>
        )}
      </Recorded>
    </Figure>
  );
}
const strategies = methods.filter((m) => !m.startsWith('beam') && m !== 'greedy');
function processRow(data, method) {
  const p = softmax(data.logits),
    t = method === 'temperature07' ? 0.7 : method === 'temperature13' ? 1.3 : 1;
  const heated = temperature(p, t);
  const rule =
    method === 'top_k20'
      ? ['k', 20]
      : method === 'top_p09'
        ? ['p', 0.9]
        : method === 'min_p005'
          ? ['min', 0.05]
          : null;
  const filtered = rule ? filter(heated, ...rule) : { q: heated, mask: p.map(() => true), mass: 1 };
  const top = p
    .map((value, i) => [value, i])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 8)
    .map((r) => r[1]);
  return { p, t, heated, ...filtered, top };
}
function RowControls({ index, prompt, setPrompt, method, setMethod, reset, children }) {
  return (
    <Controls reset={reset}>
      <Select
        label="Saved prompt row"
        value={prompt}
        onChange={(v) => setPrompt(Number(v))}
        options={index.first_steps.map((p, i) => [i, p.id])}
      />
      <Select
        label="Sampling strategy"
        value={method}
        onChange={setMethod}
        options={strategies.map((m) => [m, m])}
      />
      {children}
    </Controls>
  );
}
function NativeChoice({ index }) {
  const [prompt, setPrompt] = useState(0),
    [method, setMethod] = useState('temperature10');
  return (
    <Recorded url={index.first_steps[prompt].url}>
      {(data) => (
        <NativeRow
          data={data}
          method={method}
          controls={
            <RowControls
              index={index}
              prompt={prompt}
              setPrompt={setPrompt}
              method={method}
              setMethod={setMethod}
              reset={() => {
                setPrompt(0);
                setMethod('temperature10');
              }}
            />
          }
          link={index.first_steps[prompt].url}
        />
      )}
    </Recorded>
  );
}
function NativeRow({ data, method, controls, link }) {
  const result = useMemo(() => processRow(data, method), [data, method]);
  return (
    <>
      <p>{data.prompt.prompt}</p>
      <Strip
        values={[
          '50,304 logits',
          `temperature ${result.t}`,
          method === 'top_k20' ? 'top-k 20' : 'top-k off',
          method === 'top_p09' ? 'top-p 0.9' : 'top-p off',
          method === 'min_p005' ? 'min-p 0.05' : 'min-p off',
          'normalize q',
        ]}
      />
      {controls}
      <Readout>
        Kept support {result.mask.filter(Boolean).length} of 50,304 IDs; mass kept before
        renormalizing {fmt(result.mass)}. The bars show the eight most likely IDs; every probability
        uses the complete row.
      </Readout>
      <SeriesBars
        label="Model p and processed q for the eight most likely IDs"
        names={result.top.map((i) => `ID ${i}`)}
        series={[
          { tag: 'p', values: result.top.map((i) => result.p[i]), opacity: 0.45 },
          {
            tag: 'q',
            values: result.top.map((i) => (result.mask[i] ? result.q[i] : null)),
            opacity: 0.9,
          },
        ]}
      />
      <p>
        <a href={link}>Full 50,304-score row</a> · reconstructed in browser double precision, no
        model call.
      </p>
    </>
  );
}
function NativeInspector({ index }) {
  const [prompt, setPrompt] = useState(0),
    [method, setMethod] = useState('top_k20'),
    [id, setId] = useState(436);
  return (
    <Recorded url={index.first_steps[prompt].url}>
      {(data) => {
        const result = processRow(data, method);
        const selected = Math.max(0, Math.min(data.logits.length - 1, id));
        return (
          <>
            <RowControls
              index={index}
              prompt={prompt}
              setPrompt={setPrompt}
              method={method}
              setMethod={setMethod}
              reset={() => {
                setPrompt(0);
                setMethod('top_k20');
                setId(436);
              }}
            >
              <label>
                <span>Token ID</span>
                <input
                  type="number"
                  min="0"
                  max="50303"
                  step="1"
                  value={selected}
                  onChange={(e) => {
                    if (e.target.value !== '' && e.target.checkValidity())
                      setId(Number(e.target.value));
                  }}
                />
              </label>
            </RowControls>
            <Readout>
              ID {selected}: raw score {fmt(data.logits[selected])}; processed score{' '}
              {result.mask[selected] ? fmt(data.logits[selected] / result.t) : '−∞ (excluded)'};
              model p {fmt(result.p[selected])}, q {fmt(result.q[selected])}. Kept support{' '}
              {result.mask.filter(Boolean).length}.
            </Readout>
            <Table
              label="The eight most likely IDs and the inspected ID"
              headers={['ID', 'raw logit', 'model p', 'after T', 'kept?', 'q']}
              rows={[...new Set([...result.top, selected])].map((i) => [
                i,
                fmt(data.logits[i]),
                fmt(result.p[i]),
                fmt(result.heated[i]),
                result.mask[i] ? 'yes' : 'no',
                fmt(result.q[i]),
              ])}
            />
          </>
        );
      }}
    </Recorded>
  );
}
export function BeamAncestry() {
  return (
    <Figure id="D25" label="Native beam ancestry">
      <Recorded url={asset + 'beam.json'}>{(data) => <BeamRecord data={data} />}</Recorded>
    </Figure>
  );
}
function BeamRecord({ data }) {
  const [step, setStep] = useState(7);
  const s = data.steps[step];
  const n = data.steps.length;
  return (
    <>
      <Canvas
        label="Time steps following the native parent beam index of each emitted token"
        max={820}
        render={(width) => {
          const cw = (width - 76) / (n - 1);
          if (cw >= 92) {
            const x = (i) => 38 + i * cw,
              y = (b) => 60 + b * 46;
            return {
              height: 240,
              body: data.steps.map((row, i) => (
                <g key={i}>
                  {i > 0 && (
                    <path
                      d={`M${x(i - 1)} ${y(data.steps[i - 1].parent_beam)}L${x(i)} ${y(row.parent_beam)}`}
                      stroke={i <= step ? 'white' : '#888'}
                      strokeWidth="2"
                    />
                  )}
                  <circle
                    cx={x(i)}
                    cy={y(row.parent_beam)}
                    r="9"
                    fill={colours[row.parent_beam % 5]}
                    stroke={i === step ? 'white' : colours[row.parent_beam % 5]}
                    strokeWidth="3"
                  />
                  <T x={x(i)} y={22} anchor="middle" size={14}>
                    t = {i}
                  </T>
                  <T x={x(i)} y={196} anchor="middle" size={14}>
                    ID {row.selected_id}
                  </T>
                  <T x={x(i)} y={220} anchor="middle" size={14}>
                    parent {row.parent_beam}
                  </T>
                </g>
              )),
            };
          }
          const x = (b) => 64 + b * 40,
            y = (i) => 44 + i * 34;
          return {
            height: y(n - 1) + 16,
            body: (
              <>
                <T x={0} y={14} size={13}>
                  step
                </T>
                {[0, 1, 2].map((b) => (
                  <T key={b} x={x(b)} y={14} anchor="middle" size={13}>
                    {b}
                  </T>
                ))}
                <T x={160} y={14} size={13}>
                  ← parent beam
                </T>
                {data.steps.map((row, i) => (
                  <g key={i}>
                    {i > 0 && (
                      <path
                        d={`M${x(data.steps[i - 1].parent_beam)} ${y(i - 1)}L${x(row.parent_beam)} ${y(i)}`}
                        stroke={i <= step ? 'white' : '#888'}
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      cx={x(row.parent_beam)}
                      cy={y(i)}
                      r="8"
                      fill={colours[row.parent_beam % 5]}
                      stroke={i === step ? 'white' : colours[row.parent_beam % 5]}
                      strokeWidth="3"
                    />
                    <T x={0} y={y(i) + 5} size={14}>
                      t = {i}
                    </T>
                    <T x={160} y={y(i) + 5} size={14}>
                      ID {row.selected_id} · parent {row.parent_beam}
                    </T>
                  </g>
                ))}
              </>
            ),
          };
        }}
      />
      <Controls reset={() => setStep(7)}>
        <Slider label="Inspect step" min={0} max={7} step={1} value={step} onChange={setStep} />
      </Controls>
      <Readout>
        Step {step}: parent beam {s.parent_beam}, ID {s.selected_id}. Eight generated tokens,
        capped; α = 1. Returned score {fmt(data.sequence_score, 9)}, reconstructed{' '}
        {fmt(data.reconstructed_sequence_score, 9)}. Beam q is not categorical. The drawn line
        follows the returned final path, not every discarded native hypothesis.
      </Readout>
      <Table
        label="Returned path: parent beam, token, raw log p and processed score per step"
        headers={['Step', 'Parent', 'ID', 'Native raw log p', 'Processed score']}
        rows={data.steps.map((r) => [
          r.position,
          r.parent_beam,
          r.selected_id,
          fmt(r.log_p, 5),
          fmt(r.processed_transition_score, 5),
        ])}
      />
    </>
  );
}
export function OutputComparison() {
  return (
    <Figure id="D26" label="Actual output comparison">
      <Recorded url={asset + 'outputs.json'}>{(records) => <Outputs records={records} />}</Recorded>
    </Figure>
  );
}
function OutputText({ row }) {
  return (
    <div>
      <p>
        {row.method.name} · seed {row.seed ?? 'not used'} · {row.stop_reason} · {row.ids.length}{' '}
        generated tokens
      </p>
      <pre className="decoding-output">
        {row.text || '(Empty printed continuation: EOS emitted.)'}
      </pre>
    </div>
  );
}
function OutputIds({ row }) {
  const pairs = row.ids.slice(0, -1).map((x, i) => `${x},${row.ids[i + 1]}`),
    repeated = new Set(pairs.filter((p, i) => pairs.indexOf(p) !== i));
  return (
    <p className="decoding-id-text decoding-id-bounded" role="region" tabIndex={0} aria-label={`${row.method.name} token IDs`}>
      {row.method.name} token IDs by position:{' '}
      {row.ids.map((id, i) => {
        const text = `${i}:${id}`;
        return (
          <React.Fragment key={i}>
            {repeated.has(pairs[i]) || repeated.has(pairs[i - 1]) ? <mark>{text}</mark> : text}
            {i < row.ids.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </p>
  );
}
function Outputs({ records }) {
  const [model, setModel] = useState('count'),
    [prompt, setPrompt] = useState('heldout-line-2'),
    [method, setMethod] = useState('greedy'),
    [other, setOther] = useState('beam4'),
    [seed, setSeed] = useState(17);
  const a = choose(records, model, prompt, method, seed),
    b = choose(records, model, prompt, other, seed);
  const available = [...new Set(records.map((r) => r.method.name))];
  return (
    <>
      <p>Prompt: {a?.prompt.prompt}</p>
      <div className="decoding-columns">
        {a && <OutputText row={a} />} {b && <OutputText row={b} />}
      </div>
      <Controls
        reset={() => {
          setModel('count');
          setPrompt('heldout-line-2');
          setMethod('greedy');
          setOther('beam4');
          setSeed(17);
        }}
      >
        <RecordPicker
          records={records}
          model={model}
          setModel={setModel}
          prompt={prompt}
          setPrompt={setPrompt}
          method={method}
          setMethod={setMethod}
          seed={seed}
          setSeed={setSeed}
        />
        <Select
          label="Compare method"
          value={other}
          onChange={setOther}
          options={available.map((m) => [m, m])}
        />
      </Controls>
      <Readout>
        These are saved outputs; nothing is generated in the browser and no quality score is
        assigned. EOS counts as a generated token, but is excluded from content diversity.
      </Readout>
      <div className="decoding-columns">
        {a && <OutputIds row={a} />} {b && <OutputIds row={b} />}
      </div>
      <p>
        Amber, underlined positions belong to a repeated token-ID bigram. IDs expose actual
        boundaries; the complete returned text above keeps its whitespace.
      </p>
    </>
  );
}
export function MeasuredTradeoffs() {
  return (
    <Figure id="D27" label="Every per-output measurement">
      <Recorded url={asset + 'observations.json'}>
        {(data) => <Measurements data={data} />}
      </Recorded>
    </Figure>
  );
}
function DataPoint({ x, y, index, selected, label }) {
  const common = { fill: colours[index % 5], stroke: selected ? 'white' : 'none', strokeWidth: 2 };
  return index < 5 ? (
    <circle cx={x} cy={y} r={selected ? 7 : 4} {...common}>
      <title>{label}</title>
    </circle>
  ) : (
    <rect
      x={x - (selected ? 6 : 3)}
      y={y - (selected ? 6 : 3)}
      width={selected ? 12 : 6}
      height={selected ? 12 : 6}
      {...common}
    >
      <title>{label}</title>
    </rect>
  );
}
function scatter({ points, xmax, ymax, xlabel, ylabel, yticks, footer }) {
  return (width) => {
    const left = 52,
      right = width - 16,
      top = 30,
      bottom = top + Math.round(Math.min(250, width * 0.55));
    const x = (v) => left + ((right - left) * v) / xmax,
      y = (v) => bottom - ((bottom - top) * v) / ymax;
    return {
      height: bottom + (footer ? 74 : 52),
      body: (
        <>
          <path d={`M${left} ${top - 6}V${bottom}H${right}`} fill="none" stroke="#aaa" />
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <T x={left - 8} y={y(t * ymax) + 5} anchor="end" size={13}>
                {yticks(t * ymax)}
              </T>
              <T x={x(t * xmax)} y={bottom + 20} anchor="middle" size={13}>
                {fmt(t * xmax, 1)}
              </T>
            </g>
          ))}
          <T x={4} y={16} size={14}>
            {ylabel}
          </T>
          <T x={(left + right) / 2} y={bottom + 44} anchor="middle" size={14}>
            {xlabel}
          </T>
          {points.map((pt) => (
            <DataPoint key={pt.key} {...pt} x={x(pt.vx)} y={y(pt.vy)} />
          ))}
          {footer && (
            <T x={4} y={bottom + 68} size={14}>
              {footer}
            </T>
          )}
        </>
      ),
    };
  };
}
const outputName = (r) =>
  `${r.prompt_id}, ${r.method}${r.seed === null || r.seed === undefined ? '' : `, seed ${r.seed}`}`;
function Measurements({ data }) {
  const [model, setModel] = useState('count'),
    [method, setMethod] = useState('all'),
    [prompt, setPrompt] = useState('all'),
    [selected, setSelected] = useState(0),
    [shown, setShown] = useState('saved');
  const source = data.rows.filter(
    (r) => r.model === (model === 'count' ? 'smoothed_word_bigram' : 'pythia-14m'),
  );
  const methodNames = [...new Set(source.map((r) => r.method))],
    prompts = [...new Set(source.map((r) => r.prompt_id))];
  const rows = source.filter(
    (r) =>
      (method === 'all' || r.method === method) && (prompt === 'all' || r.prompt_id === prompt),
  );
  const row = rows[Math.min(selected, rows.length - 1)],
    xmax = Math.max(1, ...rows.map((r) => r.mean_model_nll)) * 1.08;
  const undefinedRows = rows.filter((r) => r.distinct_2 === null);
  const eligible = rows.filter((r) => r.mean_local_entropy !== null),
    maxH = Math.max(1, ...eligible.map((r) => r.mean_local_entropy)) * 1.08,
    maxS = Math.max(1, ...eligible.map((r) => r.mean_support)) * 1.08;
  const controls = (
    <Controls
      reset={() => {
        setModel('count');
        setMethod('all');
        setPrompt('all');
        setSelected(0);
        setShown('saved');
      }}
    >
      <Select
        label="Model vocabulary"
        value={model}
        onChange={(v) => {
          setModel(v);
          setSelected(0);
        }}
        options={models}
      />
      <Select
        label="Method filter"
        value={method}
        onChange={(v) => {
          setMethod(v);
          setSelected(0);
        }}
        options={[['all', 'All'], ...methodNames.map((m) => [m, m])]}
      />
      <Select
        label="Prompt filter"
        value={prompt}
        onChange={(v) => {
          setPrompt(v);
          setSelected(0);
        }}
        options={[['all', 'All'], ...prompts.map((p) => [p, p])]}
      />
      <Slider
        label="Inspect actual point"
        min={0}
        max={Math.max(0, rows.length - 1)}
        step={1}
        value={Math.min(selected, rows.length - 1)}
        onChange={setSelected}
        disabled={shown !== 'saved'}
      />
      <Select
        label="Data shown"
        value={shown}
        onChange={setShown}
        options={[
          ['saved', 'Saved outputs'],
          ['empty', 'Empty text'],
          ['one', 'One token'],
        ]}
      />
    </Controls>
  );
  if (shown !== 'saved')
    return (
      <>
        <Readout>
          Constructed {shown === 'empty' ? 'empty' : 'one-token'} content has zero bigram positions,
          so distinct-2 is not defined. This is a definition check, not an additional experimental
          output.
        </Readout>
        {controls}
      </>
    );
  // The method legend serves both plots and sits above them, so the fields under the second
  // plot stay within one screen of the first.
  return (
    <>
      <div className="decoding-token-row" aria-label="Method legend">
        {methodNames.map((name, i) => (
          <span key={name} style={{ color: colours[i % 5] }}>
            {i < 5 ? '●' : '■'} {name}
          </span>
        ))}
      </div>
      <Canvas
        label="Per-output NLL and distinct bigram ratio; every point is one actual output"
        max={720}
        render={scatter({
          points: rows
            .filter((r) => r.distinct_2 !== null)
            .map((r) => ({
              key: r.run_id,
              vx: r.mean_model_nll,
              vy: r.distinct_2,
              selected: r === row,
              index: methodNames.indexOf(r.method),
              label: outputName(r),
            })),
          xmax,
          ymax: 1,
          xlabel: 'model NLL, nats per token',
          ylabel: 'distinct-2 (content token IDs)',
          yticks: (v) => fmt(v, 2),
          footer: `${undefinedRows.length} outputs lack a distinct-2 value`,
        })}
      />
      <Canvas
        label="Mean local support versus mean local decision entropy"
        max={720}
        render={scatter({
          points: eligible.map((r) => ({
            key: r.run_id,
            vx: r.mean_local_entropy,
            vy: r.mean_support,
            selected: r === row,
            index: methodNames.indexOf(r.method),
            label: outputName(r),
          })),
          xmax: maxH,
          ymax: maxS,
          xlabel: 'mean local decision entropy, nats',
          ylabel: 'mean eligible support, token IDs',
          yticks: (v) => fmt(v, 0),
          footer: `${rows.length - eligible.length} beam outputs have no local entropy`,
        })}
      />
      {controls}
      <pre className="decoding-output">{row?.text || '(Empty printed content.)'}</pre>
      <Readout>
        {rows.length} actual outputs match these filters; without a defined distinct-2:{' '}
        {undefinedRows.map(outputName).join('; ') || 'none'}.{' '}
        {row
          ? `Selected ${outputName(row)}: NLL ${fmt(row.mean_model_nll)}, distinct-2 ${fmt(row.distinct_2)}, local entropy ${row.mean_local_entropy === null ? 'not applicable (beam)' : fmt(row.mean_local_entropy)}, support ${fmt(row.mean_support)}.`
          : ''}{' '}
        Each model has different token units; do not compare per-token NLL across models. No
        human-quality labels were collected.
      </Readout>
    </>
  );
}
