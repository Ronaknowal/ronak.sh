import { useState } from 'react';
import { colors, sum, traceCheck, cost } from '../../data/distillation-models.js';
import { Figure, Controls, Range, Check, Select, Choice, Table, Bars, Arrow, Drawing, ArrowLine, Box, fmt, count, useEvidence, EvidenceState } from './DistillationShared.jsx';

export function DistillTrace() {
  const [intermediate, setIntermediate] = useState(6);
  const [product, setProduct] = useState(20);
  const [answer, setAnswer] = useState(20);
  const [malformed, setMalformed] = useState(false);
  const result = traceCheck(2, 3, 4, intermediate, product, answer);
  const trace = (s, p, a, role, missing = false) => <div className="distill-vector" style={{ '--role': role }}>
    <span>sum {missing ? 'missing' : s}</span><span>× 4 → product {p}</span><span>copy → answer {a}</span><span>EOS</span></div>;
  const mark = value => value ? 'pass' : 'fail';
  return <Figure id="D19" caption="The independently calculated task answer is 20. Local step consistency asks a different question from that external answer check. The last trace is editable; an absent integer causes structural rejection before semantic checks.">
    <p>Prompt: (2 + 3) × 4 → true sum 5 → true answer 20</p>
    <p>Correct trace</p>{trace(5, 20, 20, colors.fixed)}
    <p>Consistent with a wrong first step</p>{trace(6, 24, 24, colors.fixed)}
    <p>Editable trace</p>{trace(intermediate, product, answer, colors.student, malformed)}
    <Controls reset={() => { setIntermediate(6); setProduct(20); setAnswer(20); setMalformed(false); }}>
      <Range label="Reported sum" value={intermediate} min={0} max={10} step={1} onChange={setIntermediate} />
      <Range label="Reported product" value={product} min={0} max={40} step={1} onChange={setProduct} />
      <Range label="Reported final answer" value={answer} min={0} max={40} step={1} onChange={setAnswer} />
      <Check label="Omit the sum integer (malformed)" checked={malformed} onChange={setMalformed} /></Controls>
    <Table compact label="Checks on the editable trace" headers={['check', 'result']}
      rows={[
        ['Structure valid', mark(!malformed)],
        ['Sum = 2 + 3', mark(!malformed && intermediate === 5)],
        ['Product = sum × 4', mark(!malformed && product === intermediate * 4)],
        ['Answer = product', mark(!malformed && answer === product)],
        ['Answer = true 20', mark(!malformed && result.final)],
        ['All steps right', mark(!malformed && result.steps)],
      ]} />
  </Figure>;
}
export function DistillFiltering() {
  const state = useEvidence();
  const [filter, setFilter] = useState('final_correct');
  const [chosen, setChosen] = useState('3:3:3/sample');
  if (!state.data) return <Figure id="D20" caption="Saved candidate filtering"><EvidenceState state={state} /></Figure>;
  const rows = state.data.candidates;
  const kept = rows.filter(row => filter === 'none' || filter !== 'empty' && row.check[filter]);
  const parents = new Set(kept.map(row => row.parent_id));
  const selected = rows.find(row => row.id === chosen);
  const final = kept.filter(row => row.check.final_correct).length;
  const steps = kept.filter(row => row.check.all_steps_correct).length;
  return <Figure id="D20" caption="All 256 generated candidates stay in the denominator and the inspector. Counts come from the saved parser and independent arithmetic checks. Rejecting everything is a constructed boundary case applied to the same candidates.">
    <div className="distill-vector" style={{ '--role': colors.teacher }}><span>128 parent prompts</span><span>× 2 decoding routes</span><span>256 candidates</span></div>
    <Arrow>↓ selected check</Arrow>
    <Controls><Choice label="Keep candidates that pass" value={filter} options={[
      ['none', 'no check (keep all)'], ['structural', 'valid structure + EOS'], ['final_correct', 'correct final answer'],
      ['all_steps_correct', 'all steps correct'], ['empty', 'nothing (reject all)']]} onChange={setFilter} /></Controls>
    <Bars title="Kept / all candidates" values={[kept.length, rows.length - kept.length]} names={['kept', 'rejected']} maximum={256} color={colors.teacher} />
    <Bars title="Parent coverage" values={[parents.size, 128 - parents.size]} names={['present', 'missing']} maximum={128} color={colors.fixed} />
    <p>Kept-set final precision {kept.length ? `${final}/${kept.length} = ${fmt(final / kept.length)}` : 'undefined (0 kept)'}; kept-set full-step precision {kept.length ? `${steps}/${kept.length} = ${fmt(steps / kept.length)}` : 'undefined (0 kept)'}.</p>
    <Controls><Select label="Inspect a candidate" value={chosen} options={rows.map(row => [row.id, row.id])} onChange={setChosen} /></Controls>
    <p>{selected.id}: <code>{selected.text}</code>. Structure {String(selected.check.structural)}; final {String(selected.check.final_correct)}; all steps {String(selected.check.all_steps_correct)}; under the selected check it is {kept.includes(selected) ? 'kept' : 'rejected'}.</p>
  </Figure>;
}
export function DistillR1Recipe() {
  const bases = ['Qwen2.5-Math-1.5B', 'Qwen2.5-Math-7B', 'Qwen2.5-14B', 'Qwen2.5-32B', 'Llama-3.1-8B', 'Llama-3.3-70B-Instruct'];
  const top = 380;
  return <Figure id="D21" caption="Published R1 paper, second arXiv version (4 January 2026), App. B.3.3. The R1 pipeline's own reinforcement learning happens upstream and is a different operation; the released students are trained only by SFT on the selected text. Mixture sizes are approximate; 804,745 is the exact Table 5 total.">
    <Drawing size={[360, top + 6 * 42 + 6]} label="DeepSeek-R1 distillation data: the checkpoint of the R1 pipeline's first-stage RL training generates reasoning text by rejection sampling; rule checks and a DeepSeek-V3 judge reject some samples, leaving about 600,000 reasoning samples. A separate lane reuses DeepSeek-V3 SFT data plus chain-of-thought written by V3 for about 200,000 other samples. Together they form an 804,745-sample corpus; six separate dense student bases are each fine-tuned on it with SFT.">
      <Box x={10} y={8} w={196} h={46} lines={['R1 pipeline:', 'first-stage RL']} stroke={colors.fixed} dash="5 4" color={colors.fixed} />
      <ArrowLine x1={108} y1={54} x2={108} y2={74} />
      <Box x={10} y={76} w={196} h={46} lines={['RL checkpoint:', 'rejection sampling']} stroke={colors.teacher} width={2.5} />
      <ArrowLine x1={108} y1={122} x2={108} y2={142} color={colors.teacher} />
      <Box x={10} y={144} w={196} h={46} lines={['rule checks', '+ V3 judge']} />
      <path d="M206 167H224V196" stroke={colors.blocked} fill="none" strokeWidth="2" strokeDasharray="5 4" />
      <path d="M219 195L224 205L229 195Z" fill={colors.blocked} />
      <text x="232" y="214" style={{ fill: colors.blocked }}>rejected</text>
      <Box x={222} y={8} w={128} h={66} lines={['V3 SFT data', '+ CoT written', 'by V3']} stroke={colors.fixed} />
      <ArrowLine x1={330} y1={74} x2={330} y2={246} />
      <ArrowLine x1={108} y1={190} x2={108} y2={246} color={colors.teacher} />
      <rect x="10" y="248" width="255" height="34" fill="#1d3247" stroke={colors.teacher} strokeWidth="2" />
      <rect x="265" y="248" width="85" height="34" fill="#22252c" stroke={colors.fixed} strokeWidth="2" />
      <text x="34" y="304">≈600k reasoning</text>
      <text x="350" y="304" textAnchor="end">≈200k other</text>
      <text x="34" y="328">corpus: 804,745 samples</text>
      <path d={`M24 282V${top + 5 * 42 + 15}`} stroke={colors.student} strokeWidth="2" fill="none" />
      <text x="34" y={top - 18}>six separate student bases</text>
      {bases.map((base, j) => <g key={base}>
        <ArrowLine x1={24} y1={top + j * 42 + 15} x2={96} y2={top + j * 42 + 15} color={colors.student} />
        <text x="58" y={top + j * 42 + 8} textAnchor="middle">SFT</text>
        <Box x={98} y={top + j * 42} w={252} h={30} lines={base} stroke={colors.student} />
      </g>)}
    </Drawing>
    <p>The ≈600k reasoning samples come from rejection sampling on the checkpoint of the R1 pipeline's first-stage RL training and are kept only when rule checks or a DeepSeek-V3 judgment accept them. The ≈200k other samples reuse DeepSeek-V3 SFT data plus chain-of-thought written by V3 and do not pass through that filter. Each student route: SFT only, 2–3 epochs, context 32,768, batch size 64. The published 32B comparison supports its stated experiment; it is not a universal result for every small model.</p>
  </Figure>;
}
const splitInk = { train: '#8f97a5', dev: '#e2e5ec', test: colors.target };
const splitShort = { train: 'tr', dev: 'dv', test: 'te' };
export function DistillExperiment() {
  const state = useEvidence();
  const [family, setFamily] = useState('1:3');
  if (!state.data) return <Figure id="D22" caption="Saved family split"><EvidenceState state={state} /></Figure>;
  const families = ['train', 'dev', 'test'].flatMap(split => [...new Set(state.data.records[split].map(row => row.family))].map(id => ({ id, split })));
  const byId = Object.fromEntries(families.map(row => [row.id, row]));
  const selected = byId[family];
  const records = state.data.records[selected.split].filter(row => row.family === family);
  const splitName = { train: 'train', dev: 'development', test: 'test' };
  return <Figure id="D22" caption="The 45 unordered (a,b) families were split before fitting; all four training-range c variants stay together. Selecting a family only inspects its fixed assignment. Shift cases use c=5,6 for the same held-out test families.">
    <p className="distill-key"><span style={{ color: splitInk.train }}>tr = train</span><span style={{ color: splitInk.dev }}>dv = development</span><span style={{ color: splitInk.test }}>te = test</span></p>
    <div className="distill-family-grid" role="group" aria-label="Families a:b with a in rows and b in columns; choose one to inspect">
      <span aria-hidden="true">a\b</span>{Array.from({ length: 9 }, (_, b) => <span key={b} aria-hidden="true">{b + 1}</span>)}
      {Array.from({ length: 9 }, (_, a) => [<span key={`r${a}`} aria-hidden="true">{a + 1}</span>,
        ...Array.from({ length: 9 }, (_, b) => {
          const id = `${a + 1}:${b + 1}`;
          const row = byId[id];
          if (!row) return <span key={id} />;
          return <button type="button" key={id} onClick={() => setFamily(id)} aria-pressed={family === id} aria-label={`family ${id}, ${splitName[row.split]}`}
            style={{ '--role': splitInk[row.split] }} className={family === id ? 'is-selected' : undefined}>{family === id ? '◆' : splitShort[row.split]}</button>;
        })])}
    </div>
    <p>Selected family {family}: {splitName[selected.split]}. Its records {records.map(row => row.id).join(', ')} have answers {records.map(row => row.answer).join(', ')}.</p>
    <p>Counts: 32 train families / 6 development / 7 test; 128 / 24 / 28 records.</p>
    <Arrow>Train families → teacher fit → development selection → frozen teacher</Arrow>
    <Arrow color={colors.teacher}>once-generated training corpus → 5 arms × 3 seeds → development selection</Arrow>
    <Arrow color={colors.target}>all 15 terminal outcomes → selection seal → test + shift once</Arrow>
  </Figure>;
}
function SavedTargetRows({ data }) {
  const [chosen, setChosen] = useState('3:3:3/sample');
  const example = data.examples.find(row => row.id === chosen);
  return <Figure id="D23" caption="All text here is the frozen neural teacher's saved candidates. The five inspectable examples include all four defective samples and one ordinary correct greedy trace. No teacher is rerun in the browser.">
    <Controls><Select label="Saved candidate" value={chosen} options={data.examples.map(row => [row.id, row.id])} onChange={setChosen} /></Controls>
    <p>Prompt ({example.record.a}+{example.record.b})×{example.record.c}; candidate {example.id}</p>
    <div className="distill-vector" style={{ '--role': colors.teacher }}>{example.ids.map((id, j) => <span key={j}>{j}: {data.vocabulary[id]}</span>)}</div>
    <Table compact label="Different supervision from the same candidate" headers={['arm', 'target or decision']}
      rows={[
        ['hard', example.check.structural ? example.text : 'Excluded: malformed structure'],
        ['soft', example.check.structural ? 'All 121 probabilities at each kept target prefix' : 'Excluded: malformed structure'],
        ['answer only', example.check.structural ? `${example.check.answer} <eos>` : 'Excluded: no parsed answer'],
        ['verified', example.check.all_steps_correct ? 'Keep all nine target tokens' : 'Reject: not all arithmetic steps correct'],
      ]} />
  </Figure>;
}
function SavedTargetProbabilities({ data }) {
  const [chosen, setChosen] = useState('3:3:3/sample');
  const [position, setPosition] = useState(1);
  const [event, setEvent] = useState(9);
  const example = data.examples.find(row => row.id === chosen);
  const probabilities = example.log_probs[position].map(Math.exp);
  const top = probabilities.map((value, index) => ({ value, index })).sort((a, b) => b.value - a.value).slice(0, 4);
  const remainder = sum(probabilities) - sum(top.map(row => row.value));
  const vocabulary = data.vocabulary;
  return <Figure id="D23b" caption="Each target position of a saved candidate has a complete 121-event teacher row; the outlined token is the target at the chosen position.">
    <div className="distill-vector" style={{ '--role': colors.teacher }}>{example.ids.map((id, j) =>
      <span key={j} style={{ outline: position === j ? '2px solid white' : undefined }}>{j}: {vocabulary[id]}</span>)}</div>
    <Controls><Range label="Target position (outlined above)" value={position} min={0} max={8} step={1} onChange={setPosition} />
      <Select label="Saved candidate" value={chosen} options={data.examples.map(row => [row.id, row.id])} onChange={setChosen} /></Controls>
    <Bars title={`Saved q at predictor position ${example.record.prompt_ids.length - 1 + position}: four largest masses plus all others`}
      values={[...top.map(row => row.value), remainder]} names={[...top.map(row => `${row.index}: ${vocabulary[row.index]}`), 'remaining 117 events']}
      color={colors.teacher} />
    <Controls><Select label="Inspect any vocabulary event" value={String(event)} options={vocabulary.map((word, j) => [String(j), `${j}: ${word}`])} onChange={value => setEvent(Number(value))} /></Controls>
    <p>Candidate {example.id}. Event {event} ({vocabulary[event]}): probability {fmt(probabilities[event], 9)}; log probability {fmt(example.log_probs[position][event])}. Full mass sum {fmt(sum(probabilities), 7)}.</p>
  </Figure>;
}
export function DistillSavedTargets() {
  const state = useEvidence();
  if (!state.data) return <Figure id="D23" caption="Saved teacher targets"><EvidenceState state={state} /></Figure>;
  return <><SavedTargetRows data={state.data} /><SavedTargetProbabilities data={state.data} /></>;
}
export function DistillLayerCopy() {
  const embedding = 50304 * 128;
  const block = (14067712 - 2 * embedding - 256) / 6;
  const y = index => 40 + index * 44;
  return <Figure id="D24" caption="Base blocks 0, 2 and 4 initialize the three-block student; the fine-tuned teacher is a distinct frozen model. Both embeddings and the untied vocabulary head keep their full width and vocabulary. Cache addresses are renumbered 0, 1, 2 without changing copied tensors.">
    <Drawing size={[360, 348]} label="Base layers zero, two and four map into student cache slots zero, one and two">
      <text x="80" y="22" textAnchor="middle">Pretrained base</text><text x="285" y="22" textAnchor="middle">Student</text>
      {[0, 1, 2, 3, 4, 5].map(index => <g key={index}>
        <Box x={10} y={y(index)} w={140} h={32} lines={`block ${index}`} stroke={index % 2 ? '#6b707a' : colors.fixed} dash={index % 2 ? '4 3' : undefined} />
        {index % 2 === 0 && <><ArrowLine x1={150} y1={y(index) + 16} x2={218} y2={y(index) + 16} color={colors.student} />
          <Box x={220} y={y(index)} w={130} h={32} lines={`cache layer ${index / 2}`} stroke={colors.student} /></>}
      </g>)}
      <text x="10" y="316">width 128 in every block</text>
      <text x="10" y="338">vocabulary 50,304 in both models</text>
    </Drawing>
    <p>Dashed base blocks 1, 3 and 5 are not copied.</p>
    <Table label="Actual parameter accounting" headers={['parameter part', 'teacher count', 'student count']}
      rows={[
        ['Input embeddings', count(embedding), count(embedding)], ['Untied output head', count(embedding), count(embedding)],
        ['Decoder blocks', count(6 * block), count(3 * block)], ['Final normalization', '256', '256'],
        ['Total', '14,067,712', '13,472,896'],
      ]} />
    <p>Reduction {(100 * (14067712 - 13472896) / 14067712).toFixed(2)}%; half the blocks keep approximately 95.77% of these parameters.</p>
  </Figure>;
}
export function DistillChunks() {
  const [batch, setBatch] = useState(2);
  const [length, setLength] = useState(5);
  const [chunk, setChunk] = useState(4);
  const valid = batch * (length - 2);
  const chunks = Array.from({ length: Math.ceil(valid / chunk) }, (_, j) => Math.min(chunk, valid - j * chunk));
  const cell = Math.min(40, 300 / length);
  const width = Math.min(40, 330 / chunk);
  const groupWidth = Math.max(chunk * width, 84);
  const perLine = Math.max(1, Math.floor((356 + 10) / (groupWidth + 10)));
  const lines = Math.ceil(chunks.length / perLine);
  const gridHeight = 30 + batch * 34;
  return <Figure id="D25" caption="Constructed dimensions expose memory structure. Each batch row has two non-target positions and L−2 valid targets. Packing valid positions keeps their event rows; the tail chunk's unused rows are masked. The native program separately checks full-model loss and gradients.">
    <p>Full logical logits: teacher and student each B × L × V, V = 50,304</p>
    <Drawing size={[360, gridHeight + 34 + lines * 58]} label={`${batch} by ${length} predictor positions, ${valid} valid; packed into ${chunks.length} chunks of capacity ${chunk}`}>
      {Array.from({ length }, (_, t) => <text key={t} x={44 + t * cell + cell / 2} y="20" textAnchor="middle">{t}</text>)}
      {Array.from({ length: batch }, (_, b) => <g key={b}>
        <text x="8" y={30 + b * 34 + 21}>b{b}</text>
        {Array.from({ length }, (_, t) => <rect key={t} x={44 + t * cell + 2} y={30 + b * 34} width={cell - 4} height="28"
          fill={t < 2 ? 'none' : '#3d3120'} stroke={t < 2 ? '#6b707a' : colors.student} strokeWidth="1.5" strokeDasharray={t < 2 ? '4 3' : undefined} />)}
      </g>)}
      <text x="8" y={gridHeight + 24}>packed chunks (cell = b,t)</text>
      {chunks.map((size, j) => {
        const x0 = 4 + (j % perLine) * (groupWidth + 10);
        const y0 = gridHeight + 34 + Math.floor(j / perLine) * 58;
        return <g key={j}>
          <text x={x0} y={y0 + 16}>chunk {j}</text>
          {Array.from({ length: chunk }, (_, k) => {
            const index = j * chunk + k;
            const live = k < size;
            return <g key={k}><rect x={x0 + k * width + 1} y={y0 + 24} width={width - 2} height="28" fill={live ? '#1d3247' : 'none'}
              stroke={live ? colors.teacher : '#6b707a'} strokeWidth="1.5" strokeDasharray={live ? undefined : '4 3'} />
              {live && width >= 34 && <text x={x0 + k * width + width / 2} y={y0 + 44} textAnchor="middle">{Math.floor(index / (length - 2))},{2 + index % (length - 2)}</text>}</g>;
          })}
        </g>;
      })}
    </Drawing>
    <div className="distill-key"><span style={{ color: colors.student }}>filled: valid target</span><span>dashed: masked or unused tail</span><span style={{ color: colors.teacher }}>blue: packed row</span></div>
    <Controls reset={() => { setBatch(2); setLength(5); setChunk(4); }}>
      <Range label="Batch B" value={batch} min={1} max={4} step={1} onChange={setBatch} />
      <Range label="Positions L" value={length} min={3} max={8} step={1} onChange={setLength} />
      <Range label="Chunk capacity C" value={chunk} min={1} max={8} step={1} onChange={setChunk} /></Controls>
    <p>Pack {valid} valid rows into {chunks.length} chunks. Two full logit arrays: {count(2 * batch * length * 50304)} scalar entries. Two capacity-C logit arrays: {count(2 * chunk * 50304)}. Final chunk has {chunks.at(-1)} valid rows; padded tail {chunk - chunks.at(-1)}. Other model activations and backward storage are separate costs.</p>
  </Figure>;
}
export function DistillOutcomes() {
  const state = useEvidence();
  const [split, setSplit] = useState('test');
  const [metric, setMetric] = useState('correct');
  if (!state.data) return <Figure id="D26" caption="All saved arithmetic outcomes"><EvidenceState state={state} /></Figure>;
  const teacher = state.data.teacher[split];
  const students = state.data.students;
  const maximum = metric === 'reference_nll' ? Math.max(teacher.reference_nll, ...students.map(row => row.results[split].reference_nll)) * 1.05 : teacher.records;
  const teacherValue = teacher[metric];
  const rowH = 30;
  return <Figure id="D26" caption="All fifteen selected outcomes stay visible, including selected step-zero models and invalid generations. A correct-count or invalid-count dot uses the same split denominator; NLL is separately measured on the reference format.">
    <Drawing size={[600, 76 + students.length * rowH]} narrow={[360, 76 + students.length * rowH]} label={`All method and seed results for ${split}, ${metric}; teacher vertical reference shown`}>
      {narrow => {
        const left = narrow ? 124 : 160, right = narrow ? 294 : 520;
        const px = value => left + (right - left) * value / maximum;
        return <g>
          <path d={`M${px(teacherValue)} 6V${16 + students.length * rowH}`} stroke={colors.teacher} strokeWidth="2" strokeDasharray="6 4" />
          {students.map((row, j) => <g key={`${row.arm}-${row.seed}`}>
            <text x={left - 10} y={26 + j * rowH} textAnchor="end">{row.arm} {row.seed}</text>
            <path d={`M${left} ${20 + j * rowH}H${right}`} stroke="#353943" />
            <circle cx={px(row.results[split][metric])} cy={20 + j * rowH} r="5.5" fill={colors.student} />
            <text x={right + 10} y={26 + j * rowH}>{fmt(row.results[split][metric], 2)}</text>
          </g>)}
          <text x={left} y={40 + students.length * rowH} textAnchor="middle">0</text>
          <text x={right} y={40 + students.length * rowH} textAnchor="middle">{fmt(maximum, 2)}</text>
          <text x={(left + right) / 2} y={66 + students.length * rowH} textAnchor="middle">{metric === 'reference_nll' ? 'reference NLL (nats/target)' : `${metric} / ${teacher.records} records`}</text>
        </g>;
      }}
    </Drawing>
    <div className="distill-key"><span style={{ color: colors.student }}>● student outcome</span><span style={{ color: colors.teacher }}>╍ teacher reference</span></div>
    <Controls><Choice label="Held-out split" value={split} options={[['test', 'test (28)'], ['shift', 'shift (14)']]} onChange={setSplit} />
      <Choice label="Metric" value={metric} options={[['correct', 'correct'], ['invalid', 'invalid'], ['reference_nll', 'reference NLL']]} onChange={setMetric} /></Controls>
    <p>Teacher reference: {fmt(teacherValue)} {metric === 'reference_nll' ? 'nats per target' : `/ ${teacher.records}`}. No interpolation or new checkpoint selection.</p>
    <Table label="All selected models, both held-out splits" headers={['arm / seed', 'selected step', 'test correct', 'test invalid', 'test NLL', 'shift correct', 'shift invalid', 'shift NLL']}
      rows={students.map(row => [row.arm + ' / ' + row.seed, row.selected_step,
        `${row.results.test.correct}/${row.results.test.records}`, row.results.test.invalid, row.results.test.reference_nll,
        `${row.results.shift.correct}/${row.results.shift.records}`, row.results.shift.invalid, row.results.shift.reference_nll])} />
  </Figure>;
}
export function DistillCosts() {
  const [queries, setQueries] = useState(3000);
  const [upfront, setUpfront] = useState(60);
  const [student, setStudent] = useState(.01);
  const result = cost(queries, upfront, .03, student);
  return <Figure id="D27" caption="The cost bars are a constructed scenario in consistent abstract cost units. The saved generation and training token counts below are observations, not the scenario's prices and not measured serving speedups.">
    <Bars title="Constructed total cost" values={[result.teacher, result.student]} names={['Teacher on every query', 'Upfront transfer + student queries']}
      maximum={Math.max(result.teacher, result.student, 1)} color={colors.fixed} />
    <Controls reset={() => { setQueries(3000); setUpfront(60); setStudent(.01); }}>
      <Range label="Deployment queries N" value={queries} min={0} max={10000} step={100} onChange={setQueries} />
      <Range label="Upfront cost" value={upfront} min={0} max={200} step={10} onChange={setUpfront} />
      <Range label="Student cost / query" value={student} min={.005} max={.04} step={.005} onChange={setStudent} /></Controls>
    <p>Teacher price = .03/query. Equal-cost query count = {result.breakEven == null ? 'no positive-cost saving threshold: student is not cheaper per query' : fmt(result.breakEven)}. Quality requirements must still be met.</p>
    <Table label="Arithmetic study work" headers={['stage', 'observed quantity']}
      rows={[
        ['Teacher fitting', '1,200 updates; 19,200 examples; 172,800 target tokens'],
        ['Once-generated corpus', '256 candidates; 2,304 generated tokens; 255 structural; 252 all-step correct'],
        ['Each gold/hard/soft student', '600 updates; 9,563 examples; 86,067 targets'],
        ['Each answer-only student', '600 updates; 9,563 examples; 19,126 targets'],
        ['Each verified student', '600 updates; 9,452 examples; 85,068 targets'],
      ]} />
  </Figure>;
}
export function DistillRoute() {
  const [vectors, setVectors] = useState(true);
  const [same, setSame] = useState(true);
  const [studentPrefix, setStudentPrefix] = useState(false);
  const direct = vectors && same;
  return <Figure id="D28" caption="Choose the available supervision signal before naming an objective. Literal text can be retokenized; direct per-token KL needs corresponding vocabulary events. Student-prefix feedback additionally needs a teacher that can be queried at those states.">
    <Drawing size={[360, 318]} label={`Decision: if the teacher exposes full vectors over the same events, use a distribution KL or JSD; otherwise retokenize literal text and use response cross-entropy. Current answer: ${direct ? 'yes' : 'no'}.`}>
      <Box x={30} y={8} w={300} h={38} lines="Teacher information available" stroke={colors.teacher} />
      <ArrowLine x1={180} y1={46} x2={180} y2={64} />
      <path d="M180 66L300 112L180 158L60 112Z" fill="#1c1f25" stroke={colors.teacher} strokeWidth="1.5" />
      <text x="180" y="106" textAnchor="middle">full vectors and</text>
      <text x="180" y="127" textAnchor="middle">same events?</text>
      <ArrowLine x1={60} y1={112} x2={86} y2={196} color={direct ? colors.student : colors.fixed} width={direct ? 3 : 1.5} />
      <ArrowLine x1={300} y1={112} x2={274} y2={196} color={!direct ? colors.target : colors.fixed} width={!direct ? 3 : 1.5} />
      <text x="54" y="164" textAnchor="end">yes</text><text x="306" y="164">no</text>
      <Box x={10} y={198} w={160} h={50} lines={['distribution', 'KL or JSD']} stroke={direct ? colors.student : colors.fixed} width={direct ? 3 : 1.5} />
      <Box x={190} y={198} w={160} h={50} lines={['retokenized text', '→ response CE']} stroke={!direct ? colors.target : colors.fixed} width={!direct ? 3 : 1.5} />
      <text x="180" y="284" textAnchor="middle">Target quality and task evaluation</text>
      <text x="180" y="306" textAnchor="middle">are separate checks.</text>
    </Drawing>
    <Controls><Check label="Teacher exposes full vocabulary vectors" checked={vectors} onChange={setVectors} />
      <Check label="Teacher/student events correspond" checked={same} onChange={setSame} />
      <Check label="Use prefixes sampled from the student" checked={studentPrefix} onChange={setStudentPrefix} /></Controls>
    <p>{direct ? `Direct soft loss is available at ${studentPrefix ? 'student-visited' : 'teacher/data'} prefixes. ${studentPrefix ? 'Query the teacher at each visited prefix; sampling remains detached in ordinary local imitation.' : 'The fixed target path defines the visited prefixes.'}`
      : 'Direct per-token KL is blocked. With literal teacher completions, retokenize each complete response and use response-only CE.'}</p>
  </Figure>;
}
