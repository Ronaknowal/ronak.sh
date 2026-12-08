import { useState } from 'react';
import { argmax, candidateColors as colors, intentNames, letters, softmaxTrace } from '../../data/typed-decision-models.js';
import { Arrow, Bars, Breakable, Check, Choice, Controls, EvidenceState, Figure, fmt, Matrix, Pair, Plot, Range, sci,
  Select, SvgTable, Table, useObservations } from './TypedDecisionShared.jsx';

const questionNames = ['intent', 'urgency', 'refund'];
function answerText(answer) {
  return answer.type === 'choice' ? answer.choice : answer.type === 'score' ? `expected index ${answer.score}` : `P(true) = ${answer.noul}`;
}
function nativeProbability(answer) {
  return answer.probabilities ? Object.values(answer.probabilities) : [1 - answer.noul, answer.noul];
}
function nativeNames(answer) {
  return answer.probabilities ? Object.keys(answer.probabilities) : ['false', 'true'];
}
function ArrowHead({ x, y, angle = 90, color = '#ccc' }) {
  return <path d="M0 0L-9 -5L-9 5Z" fill={color} transform={`translate(${x} ${y}) rotate(${angle})`} />;
}
const muted = { fill: '#b9bbc2' };

function NativeDrawing({ k, nativeT, externalT }) {
  const boxes = [
    ['encoded request + option markers', 'typed batch: 6 rows × 131 tokens'],
    ['ModernBERT-large, width 1,024', 'scratch model: 2 blocks, width 32'],
    ['+ question-type embedding', 'scratch model: none'],
    ['two head Transformer layers', 'scratch model: none'],
    [`gather K = ${k} marker rows: ${k} × 1,024`, `scratch model: K × 32`],
    [`shared scorer → ${k} raw logits`, 'scratch model: shared 32 → 1'],
  ];
  return <svg viewBox="0 0 360 566" className="typed-drawing typed-svg-15" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label="Native Laya architecture from encoded request to raw logits, then separate native and external temperature branches">
    {boxes.map(([title, note], i) => { const y = 10 + 72 * i; return <g key={i}>
      <rect x="30" y={y} width="300" height="50" fill="#21232a" stroke={i === 1 ? colors[2] : '#6b6f7a'} />
      <text x="180" y={y + 21} textAnchor="middle">{title}</text>
      <text x="180" y={y + 41} textAnchor="middle" style={muted}>{note}</text>
      {i < boxes.length - 1 && <><path d={`M180 ${y + 50}V${y + 65}`} stroke="#ccc" /><ArrowHead x={180} y={y + 72} /></>}
    </g>; })}
    <path d="M180 420V434M92 434H268M92 434V449M268 434V449" stroke="#ccc" fill="none" />
    <ArrowHead x={92} y={456} /><ArrowHead x={268} y={456} />
    <rect x="12" y="456" width="160" height="72" fill="#21232a" stroke={colors[3]} />
    <text x="92" y="476" textAnchor="middle">native bucket</text>
    <text x="92" y="496" textAnchor="middle">T = {fmt(nativeT, 5)}</text>
    <text x="92" y="516" textAnchor="middle" style={muted}>clamp, 4-dp round</text>
    <rect x="188" y="456" width="160" height="72" fill="#21232a" stroke={colors[4]} />
    {externalT == null ? <><text x="268" y="476" textAnchor="middle">external T</text><text x="268" y="496" textAnchor="middle" style={muted}>not fitted for</text><text x="268" y="516" textAnchor="middle" style={muted}>this question</text></>
      : <><text x="268" y="476" textAnchor="middle">external</text><text x="268" y="496" textAnchor="middle">T = {fmt(externalT, 5)}</text><text x="268" y="516" textAnchor="middle" style={muted}>full precision</text></>}
    <text x="92" y="552" textAnchor="middle" style={muted}>Agent output</text>
    <text x="268" y="552" textAnchor="middle" style={muted}>our evaluation</text>
  </svg>;
}

export function DecisionNativeArchitecture() {
  const state = useObservations();
  const [question, setQuestion] = useState('intent');
  if (!state.data) return <Figure id="D30" caption="Saved native checkpoint interface"><EvidenceState state={state} /></Figure>;
  const data = state.data;
  const index = questionNames.indexOf(question);
  const answer = data.typed.native[0].answers[question];
  const logits = data.typed.raw_logits[index];
  const temperature = question === 'intent' ? data.nativeRuntime.native_temperature_by_options['choice:6-10']
    : question === 'urgency' ? data.nativeRuntime.native_temperature_by_options['score:3-5'] : data.nativeRuntime.native_temperature_by_options['noul:2'];
  const externalT = question === 'intent' ? data.calibration.methods.laya.temperature : null;
  return <Figure id="D30" caption="Pinned English Laya: ModernBERT width 1,024, a question-type embedding, two head Transformer layers and a shared scalar scorer, with the scratch model's sizes beside each stage. The saved run stores raw rows and batch shapes, not all encoded token IDs. Native rounded output and external full-precision calibration are distinct branches; the external temperature was fitted on 120 calibration rows for the six-intent choice only and never installed into the Agent.">
    <p>State: {data.typed.states[0].state}</p>
    <NativeDrawing k={logits.length} nativeT={temperature} externalT={externalT} />
    <Controls reset={() => setQuestion('intent')}><Select label="Question type" value={question} options={questionNames.map(x => [x, x])} onChange={setQuestion} /></Controls>
    <p>Question: {data.typed.questions[question].instructions}</p>
    <p>Native answer: {answerText(answer)}; confidence {answer.confidence}; answer confidence {answer.answer_confidence}.</p>
    <Matrix label={question === 'intent' ? 'Raw logits, A–F in bar order' : 'Raw logits'} values={[logits]} rowNames={[question]} colNames={question === 'intent' ? letters.slice(0, logits.length) : nativeNames(answer)} signed />
    <Pair><Bars title="Native returned probabilities" values={nativeProbability(answer)} names={nativeNames(answer)} />
      {externalT != null && <Bars title="Full-precision external probability calculation" values={softmaxTrace(logits, undefined, externalT).probabilities} names={nativeNames(answer)} />}</Pair>
  </Figure>;
}

export function DecisionNativeBatch() {
  const state = useObservations();
  const [selected, setSelected] = useState(0);
  if (!state.data) return <Figure id="D31" caption="Actual six-row typed batch"><EvidenceState state={state} /></Figure>;
  const data = state.data.typed;
  const event = data.forward_events[0];
  const s = Math.floor(selected / 3);
  const q = questionNames[selected % 3];
  const answer = data.native[s].answers[q];
  return <Figure id="D31" caption="Two input states × three questions become six encoder rows in one saved forward call. Candidate widths differ; answers are grouped back under the requesting state and question IDs. Multiple questions still consume separate rows.">
    <Matrix label={`Actual candidate mask, marker tensor ${event.marker_shape.join(' × ')}`} values={event.widths.map(width => Array.from({ length: 6 }, (_, j) => Number(j < width)))}
      rowNames={event.widths.map((_, i) => `state ${Math.floor(i / 3)} / ${questionNames[i % 3]}`)} colNames={Array.from({ length: 6 }, (_, i) => `slot ${i}`)} selected={selected} />
    <Controls reset={() => setSelected(0)}><Select label="Inspect restored answer" value={selected} options={event.widths.map((_, i) => [i, `state ${Math.floor(i / 3)} / ${questionNames[i % 3]}`])} onChange={x => setSelected(Number(x))} /></Controls>
    <Arrow>row {selected} → state {s} → question {q}</Arrow>
    <p>{data.states[s].state}</p>
    <p>{answerText(answer)}. Full input shape {event.input_shape.join(' × ')}; gradient recording {String(event.grad_enabled)}.</p>
    <Bars title="Actual native returned row" values={nativeProbability(answer)} names={nativeNames(answer)} />
  </Figure>;
}

export function DecisionNativeCost() {
  const state = useObservations();
  const [batch, setBatch] = useState('1');
  if (!state.data) return <Figure id="D32" caption="Measured local CPU costs"><EvidenceState state={state} /></Figure>;
  const data = state.data.nativeRuntime;
  const row = data.warm[batch];
  return <Figure id="D32" caption="Actual local end-to-end calls on the shared CPU host. Download time is excluded. RSS is one after-run snapshot, not peak allocation. Cold loading and warm calls have separate scales; this is not a vendor comparison.">
    <Bars title="Cold stages, seconds" values={[data.cold_load_seconds, data.first_batch4_seconds]} names={['checkpoint loading', 'first batch of 4']} max={60} />
    <Plot series={[{ name: `warm batch ${batch}`, values: row.seconds.map((x, i) => [i + 1, x]) }]} points xLabel="timed call" yLabel="End-to-end seconds" xDomain={[1, row.seconds.length]} />
    <Controls reset={() => setBatch('1')}><Select label="Warm calls: examples per call" value={batch} options={[['1', 'batch 1'], ['4', 'batch 4']]} onChange={setBatch} /></Controls>
    <p>N = {row.n}; median {fmt(row.median_seconds)} s; p95 {fmt(row.p95_seconds)} s; {fmt(row.examples_per_second)} examples/s.</p>
    <Table caption="Measured workload" headers={['Field', 'Value']} rows={[
      ['Parameters', data.parameters.toLocaleString('en-US')], ['Threads', data.threads], ['dtype / backend', `${data.dtype} / ${data.backend}`],
      ['RSS after run', `${data.rss_after_bytes.toLocaleString('en-US')} bytes`], ['Processor', data.hardware.processor], ['Platform', data.hardware.platform],
    ]} />
  </Figure>;
}

function alignedShift(data, index, native) {
  const row = data.shifts.rows[index];
  const parentIndex = data.test.findIndex(item => item.id === row.parent_id);
  const parent = data.test[parentIndex];
  const base = data.calibration.methods[native ? 'laya' : 'seed-17'].test_calibrated.probabilities[parentIndex];
  const changed = native ? softmaxTrace(data.nativeShifts[index].raw_logits[0], undefined, data.calibration.methods.laya.temperature).probabilities
    : data.replay['seed-17'].shifts[index].probabilities;
  const identity = option => row.identity_map?.[option.id] || option.id;
  const aligned = parent.options.map(option => changed[row.options.findIndex(other => identity(other) === option.id)]);
  return { row, parent, base, aligned, delta: aligned.map((x, i) => x - base[i]) };
}
function ShiftDrawing({ base, aligned, delta }) {
  const x = p => 8 + 344 * p;
  const rowH = 74, axis = 6 + rowH * base.length + 4;
  return <svg viewBox={`0 0 360 ${axis + 28}`} className="typed-drawing" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label={`Before and after probabilities for each event, aligned by ID: ${base.map((v, i) => `${letters[i]} ${fmt(v, 3)} to ${fmt(aligned[i], 3)}`).join('; ')}`}>
    {base.map((value, i) => { const y = 6 + rowH * i; return <g key={i}>
      <text x="8" y={y + 14} style={{ fill: colors[i] }}>{letters[i]} {intentNames[i]}</text>
      <text x="352" y={y + 14} textAnchor="end">Δ {delta[i] > 0 ? '+' : delta[i] < 0 ? '−' : ''}{fmt(Math.abs(delta[i]), 4)}</text>
      <text x="8" y={y + 34} style={{ fill: '#b9bbc2', fontSize: '15px' }}>{fmt(value, 3)} → {fmt(aligned[i], 3)}</text>
      <path d={`M8 ${y + 46}H352`} stroke="#30323a" strokeWidth="8" />
      <rect x="8" y={y + 42.5} width={Math.max(1, x(value) - 8)} height="7" fill="none" stroke={colors[i]} strokeWidth="1.5" />
      <rect x="8" y={y + 54} width={Math.max(1, x(aligned[i]) - 8)} height="10" fill={colors[i]} />
    </g>; })}
    <path d={`M8 ${axis}H352`} stroke="#9c9fa6" />
    <text x="8" y={axis + 22}>0</text><text x="180" y={axis + 22} textAnchor="middle">probability</text><text x="352" y={axis + 22} textAnchor="end">1</text>
  </svg>;
}
export function DecisionSchemaShift() {
  const state = useObservations();
  const [index, setIndex] = useState(0);
  const [native, setNative] = useState(false);
  if (!state.data) return <Figure id="D33" caption="Saved controlled schema changes"><EvidenceState state={state} /></Figure>;
  const data = state.data;
  const eligible = data.shifts.rows.map((row, i) => [row, i]).filter(([row]) => ['reverse', 'paraphrase', 'rename-ids'].includes(row.intervention));
  const result = alignedShift(data, index, native);
  const position = Math.max(0, eligible.findIndex(([, i]) => i === index));
  return <Figure id="D33" caption="Real saved model outputs, aligned back to the requesting test case's event identities. Positive-temperature arithmetic uses the fitted external T diagnostically; a changed schema has not been recalibrated. Scratch IDs are outside the encoded text; native IDs are inside it.">
    <ShiftDrawing base={result.base} aligned={result.aligned} delta={result.delta} />
    <div className="typed-key"><span>outline bar = before the change</span><span>filled bar = after the change, aligned by ID</span></div>
    <Controls reset={() => { setIndex(0); setNative(false); }}>
      <Range label="Saved schema change" value={position} min={0} max={eligible.length - 1} step={1} onChange={x => setIndex(eligible[x][1])} display={`test ${result.row.parent_id.replace('test:', '')} · ${result.row.intervention.replace('rename-ids', 'rename IDs')}`} />
      <Check label="Inspect native checkpoint instead" checked={native} onChange={setNative} /></Controls>
    <p><Breakable text={result.row.id} />: {native ? 'native Laya' : 'scratch seed 17'} · {result.row.intervention}</p>
    <SvgTable caption="Identity correspondence through the change" rows={result.parent.options.map((option, i) => {
      const slot = result.row.options.findIndex(x => (result.row.identity_map?.[x.id] || x.id) === option.id);
      return { lines: [[[option.id, 6, 'start', colors[i]]], [[`→ slot ${slot} · ${result.row.options[slot].id}`, 6, 'start', '#b9bbc2']]] };
    })} />
  </Figure>;
}

export function DecisionTokenBudget() {
  const state = useObservations();
  const [end, setEnd] = useState(false);
  const [budget, setBudget] = useState(512);
  if (!state.data) return <Figure id="D34" caption="Actual long-input truncation records"><EvidenceState state={state} /></Figure>;
  const index = end ? 19 : 18;
  const data = state.data;
  const row = data.shifts.rows[index];
  const observed = data.nativeShifts[index];
  const usage = observed.native[0].usage;
  const kept = usage.state_tokens - usage.state_tokens_dropped;
  const overhead = usage.input_tokens - kept;
  const hypotheticalKept = Math.max(0, Math.min(usage.state_tokens, budget - overhead));
  return <Figure id="D34" caption="The actual native run uses a 512-token input cap. The lower ruler is a constructed count-only budget calculation with observed non-state overhead held fixed; moving it does not produce another model prediction or retokenize text.">
    <p>{row.intervention}. Actual state tokens {usage.state_tokens}; kept {kept}; dropped {usage.state_tokens_dropped}; non-state tokens {overhead}.</p>
    <div className="typed-budget"><i style={{ width: `${100 * kept / usage.state_tokens}%`, background: colors[4] }} /><i style={{ width: `${100 * usage.state_tokens_dropped / usage.state_tokens}%`, background: '#66616c' }} /></div>
    <div className="typed-key"><span style={{ color: colors[4] }}>kept state prefix</span><span>discarded suffix</span></div>
    <Controls><Check label="Put the linking clue at the end" checked={end} onChange={setEnd} /></Controls>
    <p>Beginning: “{row.state.slice(0, 60)}…”</p><p>Ending: “…{row.state.slice(-60)}”</p>
    <p>Native answer: {observed.native[0].answers.intent.choice}; truncated {String(usage.truncated)} ({usage.truncated_questions.join(', ')}).</p>
    <p>Constructed total budget {budget}: {hypotheticalKept} state tokens kept if the observed {overhead}-token overhead stays fixed.</p>
    <div className="typed-budget"><i style={{ width: `${100 * hypotheticalKept / usage.state_tokens}%`, background: colors[0] }} /><i style={{ width: `${100 * (usage.state_tokens - hypotheticalKept) / usage.state_tokens}%`, background: '#444852' }} /></div>
    <Controls reset={() => { setEnd(false); setBudget(512); }}><Range label="Constructed total budget" value={budget} min={128} max={1152} step={32} onChange={setBudget} /></Controls>

  </Figure>;
}

const originalIds = ['card_arrival', 'card_delivery_estimate', 'card_linking', 'card_not_working', 'lost_or_stolen_card', 'card_payment_not_recognised'];
function ShiftEvidenceDrawing({ row, scratch, native, identityColor }) {
  const scratchPick = scratch ? argmax(scratch) : -1;
  const nativePick = row.options.findIndex(option => option.id === native.choice);
  const height = 50 * row.options.length + 8;
  return <svg viewBox={`0 0 360 ${height}`} className="typed-drawing typed-svg-15" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label="Scratch and native probabilities for every candidate in the changed request">
    {row.options.map((option, i) => { const y = 4 + 50 * i; const s = scratch?.[i]; const n = native.probabilities[option.id]; const color = identityColor(option.id); return <g key={option.id}>
      <text x="8" y={y + 15} style={{ fill: color }}>{option.id}</text>
      <text x="352" y={y + 15} textAnchor="end">{fmt(s, 3)} / {fmt(n, 3)}</text>
      <rect x="8" y={y + 22} width={Math.max(1, 344 * (s ?? 0))} height="10" fill={color} stroke={i === scratchPick ? '#fff' : 'none'} strokeWidth="2" />
      <rect x="8" y={y + 35} width={Math.max(1, 344 * (n ?? 0))} height="8" fill={color} fillOpacity=".35" stroke={i === nativePick ? '#fff' : color} strokeWidth={i === nativePick ? 2 : 1} />
    </g>; })}
  </svg>;
}
export function DecisionShiftEvidence() {
  const state = useObservations();
  const [index, setIndex] = useState(21);
  const [seed, setSeed] = useState('seed-17');
  if (!state.data) return <Figure id="D35" caption="All controlled shift observations"><EvidenceState state={state} /></Figure>;
  const data = state.data;
  const row = data.shifts.rows[index];
  const scratch = data.replay[seed].shifts[index];
  const native = data.nativeShifts[index].native[0].answers.intent;
  const identityColor = id => colors[originalIds.indexOf(row.identity_map?.[id] || id)] || '#a8aab2';
  const shown = row.state.length > 120 ? `${row.state.slice(0, 70)} … ${row.state.slice(-40)}` : row.state;
  return <Figure id="D35" caption="All 24 prespecified interventions remain inspectable. Colours follow event identities through reordering, omission and ID renaming; extra distractors are grey. These individual cases do not estimate population robustness. A missing correct candidate forces a choice among wrong options; schema validity cannot detect the omitted event. The English checkpoint's Hindi outputs are not a multilingual competence claim.">
    <Controls><Range label="Prespecified intervention" value={index} min={0} max={23} step={1} onChange={setIndex} display={`${index} · ${row.intervention}`} /></Controls>
    <p>Correct candidate slot: {row.target == null ? 'absent from the candidate set' : row.target}. Scratch (every seed): {scratch.status === 'rejected' ? `rejected (${scratch.reason})` : 'predicted; its choice has the white frame'}. Native: chose {native.choice}.</p>
    <p><strong><Breakable text={row.id} /></strong>: {shown}</p>
    {row.english_meaning && <p>Given English meaning: {row.english_meaning}</p>}
    <ShiftEvidenceDrawing row={row} scratch={scratch.status === 'rejected' ? null : scratch.probabilities} native={native} identityColor={identityColor} />
    <div className="typed-key"><span>solid bar = scratch {seed.replace('-', ' ')}</span><span>pale bar = native rounded</span><span>white frame = that model's choice</span><span>numbers = scratch / native</span></div>
    <Controls reset={() => { setIndex(21); setSeed('seed-17'); }}><Select label="Scratch seed" value={seed} options={['seed-17', 'seed-29', 'seed-43'].map(x => [x, x])} onChange={setSeed} /></Controls>
    <Table caption="All interventions (scratch status is the same for all three seeds)" bounded headers={['Index', 'Intervention', 'Scratch status', 'Native choice']} rows={data.shifts.rows.map((r, i) => [i, r.intervention, data.replay['seed-17'].shifts[i].status, <Breakable key="c" text={data.nativeShifts[i].native[0].answers.intent.choice} />])} />
  </Figure>;
}

export function DecisionArtifact() {
  const state = useObservations();
  const [change, setChange] = useState('none');
  if (!state.data) return <Figure id="D36" caption="Saved artifact dependencies and replay"><EvidenceState state={state} /></Figure>;
  const data = state.data;
  const artifact = data.artifact.payload;
  const items = [[['checkpoint'], 60, 20, 104], [['tokenizer'], 180, 20, 104], [['candidate', 'schema'], 300, 20, 104], [['cached raw logits'], 180, 110, 200],
    [['external T'], 90, 196, 150], [['cost policy'], 270, 196, 150], [['decision output'], 180, 282, 200]];
  const marked = change === 'description' ? [2, 3, 4, 6] : change === 'cost' ? [5, 6] : [];
  const edges = [[60, 64, 166, 104], [180, 64, 180, 104], [300, 64, 194, 104], [160, 146, 104, 190], [200, 146, 256, 190], [90, 232, 166, 276], [270, 232, 194, 276]];
  return <Figure id="D36" caption="The package binds the pipeline's dependencies, not just weights. Changing a description invalidates the requested schema and downstream calibration; changing costs changes the decision policy without retraining weights. Coral frames mark what a change invalidates. These are dependency demonstrations, not model runs.">
    <svg viewBox="0 0 360 324" className="typed-drawing typed-svg-15" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label="Model and schema feed cached logits, then external temperature and cost policy feed the final decision">
      {edges.map(([x1, y1, x2, y2], i) => { const angle = Math.atan2(y2 - y1, x2 - x1); return <g key={i}>
        <path d={`M${x1} ${y1}L${x2 - 7 * Math.cos(angle)} ${y2 - 7 * Math.sin(angle)}`} stroke="#aaa" />
        <ArrowHead x={x2} y={y2} angle={angle * 180 / Math.PI} color="#aaa" /></g>; })}
      {items.map(([lines, x, y, w], i) => <g key={lines.join(' ')}><rect x={x - w / 2} y={y} width={w} height={lines.length > 1 ? 44 : 36} fill="#21232a" stroke={marked.includes(i) ? '#ff997e' : colors[i % colors.length]} strokeWidth={marked.includes(i) ? 3 : 1} />
        {lines.map((line, j) => <text key={line} x={x} y={y + (lines.length > 1 ? 18 + 18 * j : 23)} textAnchor="middle">{line}</text>)}</g>)}
    </svg>
    <Controls reset={() => setChange('none')}><Select label="Changed dependency" value={change} options={[['none', 'nothing changed'], ['description', 'a description'], ['cost', 'an action cost']]} onChange={setChange} /></Controls>
    <p>{change === 'none' ? 'Unchanged package: native cached float64 vector replay is bitwise equal.' : change === 'description' ? 'Changed description: the loader rejects mismatched candidate schema. Recompute predictions and assess calibration on the changed interface.' : 'Changed cost: keep the learned weights and probability model; save the updated policy and reassess action costs.'}</p>
    <p>Native cached equality: {String(data.replay.laya_external.bitwise_cached_vector_replay)}. Scratch live replay maximum errors: {['seed-17', 'seed-29', 'seed-43'].map(seed => `${seed} ${sci(data.replay[seed].replayed_batch_max_error, 3)}`).join('; ')}.</p>
    <p className="typed-hash">Artifact payload: {data.artifact.payload_sha256}</p>
    <Table caption="Exact selected dependency identities" bounded headers={['Object', 'SHA-256']} rows={Object.entries(artifact.dependencies).map(([name, value]) => [<Breakable key="n" text={name} />, <span className="typed-hash" key={name}>{value.sha256}</span>])} />
  </Figure>;
}
