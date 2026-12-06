import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { C, Canvas, Cells, Key, L, Mark, R, T, ink, num, owners, tiny, vec } from './RingAttentionFlowShared.jsx';
import * as model from '../../data/ring-attention-models.js';
import examples from '../../data/ring-attention-examples.json';

/* Labs of sections 1 to 4 and 9. Every lab keeps its own state. */

const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const product = (row, map) => map[0].map((_, c) => row.reduce((total, v, i) => total + v * map[i][c], 0));
const maps = [['Q', [[1, 0], [0, 1]]], ['K', [[1, 1], [0, 1]]], ['V', [[2, -1], [0, 3]]]];
const text2 = rows => rows.map(row => row.map(v => num(v, Math.abs(v) < 9.995 ? 2 : 1)));

/* ------------------------------------------------------------ section 1 */

export function ProjectionLab() {
  const [rows, setRows] = useState([[1, 0], [0, 1]]), [row, setRow] = useState(0);
  const results = maps.map(([, map]) => rows.map(values => product(values, map)));
  return <FlowLab id="ring-projections" label="Change one input row and rebuild its query, key and value">
    <Canvas label="The same two input rows are multiplied by three learned maps to give queries, keys and values" height={186}>
      {() => <g>
        <T x={0} y={76} a="start" c={ink.input}>input X</T><Cells x={0} y={82} w={28} rows={text2(rows)} c={ink.input} />
        {maps.map(([name, map], i) => { const y = 18 + i * 64; return <g key={name}>
          <L p={[[58, 100], [74, 100], [74, y + 18], [90, y + 18]]} /><T x={92} y={y - 5} a="start" c={ink.param}>{name} map</T><Cells x={92} y={y} w={28} rows={text2(map)} c={ink.param} />
          <L p={[[150, y + 18], [178, y + 18]]} /><T x={180} y={y - 5} a="start" c={ink.computed}>{name}</T><Cells x={180} y={y} w={28} rows={text2(results[i])} c={ink.computed} />
          <R x={180} y={y + row * 18} w={56} h={18} c={ink.text} sw={2.6} r={0} />
        </g>; })}
        <R x={0} y={82 + row * 18} w={56} h={18} c={ink.text} sw={2.6} r={0} />
      </g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Input row" options={[[0, 'row 0'], [1, 'row 1']]} value={row} onChange={setRow} />
      {['First number', 'Second number'].map((name, c) => <FlowSlider key={name} name={name} value={rows[row][c]} min={-2} max={2} step={0.5} onChange={value => setRows(all => replace(all, row, replace(all[row], c, value)))} />)}
    </FlowControls>
    <FlowReadout>Input row {row} is {vec(rows[row])}. The maps turn it into query <strong>{vec(results[0][row])}</strong>, key <strong>{vec(results[1][row])}</strong> and value <strong>{vec(results[2][row])}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ReadLab() {
  const [query, setQuery] = useState([1, 0]), keys = [[1, 1], [0, 1]], values = [[2, -1], [0, 3]];
  const scores = keys.map(key => model.dot(query, key) / Math.SQRT2), weights = model.softmax(scores);
  const parts = values.map((v, i) => v.map(x => x * weights[i])), out = [0, 1].map(c => parts[0][c] + parts[1][c]);
  return <FlowLab id="ring-one-read" label="Change the query and follow its read">
    <Canvas label="One query is compared with two keys; the scores become weights; each weight multiplies its value; the products add to the output" height={210}>
      {() => <g>
        <T x={74} y={15.6} a="end" c={ink.text}>query</T><Cells x={90} y={2} w={28} rows={text2([query])} />
        <L p={[[90, 11], [80, 11], [80, 36]]} /><L p={[[146, 11], [204, 11], [204, 36]]} />
        {keys.map((key, i) => { const x = i * 124; return <g key={i}>
          <T x={x} y={51.6} a="start">key {i}</T><Cells x={x + 48} y={38} w={32} rows={text2([key])} />
          <T x={x} y={74} a="start">score</T><T x={x + 112} y={74} a="end">{num(scores[i], 3)}</T>
          <T x={x} y={91} a="start" c={ink.text}>weight</T><T x={x + 112} y={91} a="end" c={ink.text}>{weights[i].toFixed(3)}</T>
          <R x={x} y={96} w={112} h={6} r={0} c={ink.axis} sw={1} /><R x={x} y={96} w={112 * weights[i]} h={6} r={0} sw={0.5} c={ink.computed} fill={ink.computed} />
          <T x={x} y={123.6} a="start">value {i}</T><Cells x={x + 48} y={110} w={32} rows={text2([values[i]])} />
          <T x={x} y={149.6} a="start">product</T><Cells x={x + 48} y={136} w={32} rows={text2([parts[i]])} />
        </g>; })}
        <L p={[[80, 155], [80, 170], [118, 170], [118, 186]]} /><L plain p={[[204, 155], [204, 170], [118, 170]]} />
        <T x={80} y={201.6} a="end" c={ink.text}>output</T><Cells x={86} y={188} w={32} rows={text2([out])} c={ink.text} />
      </g>}
    </Canvas>
    <FlowControls>{['Query, first number', 'Query, second number'].map((name, c) => <FlowSlider key={name} name={name} value={query[c]} min={-2} max={2} step={0.5} onChange={value => setQuery(all => replace(all, c, value))} />)}</FlowControls>
    <FlowReadout>The two weights are {weights.map(w => w.toFixed(4)).join(' and ')}. They add to 1, so raising one lowers the other. The output is <strong>{vec(out, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 2 */

const seats = { 1: [[118, 100]], 2: [[43, 100], [193, 100]], 3: [[118, 27], [193, 100], [43, 100]], 4: [[118, 27], [193, 100], [118, 173], [43, 100]] };
const routes = {
  1: [], 2: [[[87, 90], [149, 90]], [[149, 110], [87, 110]]],
  3: [[[162, 27], [193, 27], [193, 72]], [[149, 100], [87, 100]], [[43, 73], [43, 27], [74, 27]]],
  4: [[[162, 27], [193, 27], [193, 72]], [[193, 128], [193, 173], [162, 173]], [[74, 173], [43, 173], [43, 128]], [[43, 72], [43, 27], [74, 27]]],
};
export function RingLab() {
  const [P, setP] = useState(4), [step, setStep] = useState(1), [direction, setDirection] = useState(1);
  const ids = model.ownership(8, P), round = Math.min(step, P - 1), from = (rank, s) => (rank - direction * s + P * 8) % P;
  const span = list => (list.length > 1 ? `${list[0]}–${list.at(-1)}` : list[0]);
  const ownerOf = id => model.ownerOf(ids, id), seen = rank => times(round + 1, s => from(rank, s));
  return <FlowLab id="ring-circulation" label="Queries stay; key and value blocks travel around the ring">
    <Canvas label={`${P} owners in round ${round}. Each keeps its queries and reads the block that has reached it. Below, filled cells show which keys each owner has read`} height={222 + P * 16}>
      {() => <g>
        {routes[P].map((p, i) => <L key={i} p={direction === 1 ? p : [...p].reverse()} c={round < P - 1 ? ink.text : ink.axis} sw={2} dash={round < P - 1 ? undefined : '4 4'} />)}
        {seats[P].map(([x, y], rank) => <g key={rank}><R x={x - 42} y={y - 25} w={84} h={50} c={owners[rank]} fill={ink.fill} r={4} sw={2} />
          <T x={x} y={y - 11} b c={owners[rank]}>owner {rank}</T><T x={x} y={y + 4} c={owners[rank]}>keeps Q {span(ids[rank])}</T><T x={x} y={y + 19} c={owners[from(rank, round)]}>has KV {span(ids[from(rank, round)])}</T></g>)}
        <T x={0} y={216} a="start" c={ink.muted}>key</T>{times(8, i => <T key={i} x={70 + i * 22} y={216} c={ink.muted}>{i}</T>)}
        {ids.map((_, rank) => <g key={rank}><T x={0} y={231.6 + rank * 16} a="start" c={owners[rank]}>owner {rank}</T>
          {times(8, id => { const now = ownerOf(id) === from(rank, round), done = seen(rank).includes(ownerOf(id)); return <R key={id} x={60 + id * 22} y={222 + rank * 16} w={20} h={12} r={0} c={now ? ink.text : done ? owners[ownerOf(id)] : ink.axis} sw={now ? 2.2 : 1} fill={done ? owners[ownerOf(id)] : 'none'} o={0.5} />; })}</g>)}
      </g>}
    </Canvas>
    <Key items={[{ name: 'being read now', shape: 'square', c: ink.text, hollow: true }, { name: 'read already', shape: 'square', c: owners[0] }]} />
    <FlowControls>
      <FlowSlider name="Round" value={round} min={0} max={Math.max(1, P - 1)} step={1} onChange={value => setStep(Math.min(value, P - 1))} />
      <FlowSlider name="Owners" value={P} min={1} max={4} step={1} onChange={setP} />
      <FlowChoice label="Blocks move to" options={[[1, 'the next owner'], [-1, 'the previous owner']]} value={direction} onChange={setDirection} />
    </FlowControls>
    <FlowReadout>{P === 1 ? 'One owner holds everything, so nothing has to travel.' : <>{P} owners need {P} reads each and {P - 1} {P === 2 ? 'transfer' : 'transfers'}. In round {round}, owner 0 has read <strong>{seen(0).reduce((total, o) => total + ids[o].length, 0)} of 8</strong> keys. {round === P - 1 ? 'Its answer is complete, so no further transfer is needed.' : 'The arrows show the next transfer.'}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const worked = { weights: [1, 2, 4, 1], values: [2, 8, 1, -2] };
const sums = (ids, weights, values) => ({ mass: model.sum(ids.map(i => weights[i])), total: model.sum(ids.map(i => weights[i] * values[i])) });

export function MergeLab() {
  const [weights, setWeights] = useState(worked.weights), [values, setValues] = useState(worked.values), [record, setRecord] = useState(0);
  const a = sums([0, 1], weights, values), b = sums([2, 3], weights, values), mass = a.mass + b.mass;
  const right = (a.total + b.total) / mass, equal = (a.total / a.mass + b.total / b.mass) / 2;
  const x = v => 12 + (v + 10) * 10.6, lefts = weights.map((_, i) => 236 * model.sum(weights.slice(0, i)) / mass);
  return <FlowLab id="ring-merge" label="Merge two separately normalized blocks">
    <Canvas label="A bar shows how much weight each record holds. Below it, a number line places both block answers, their plain average and the correct answer" height={114}>
      {() => <g>
        <T x={0} y={11} a="start" c={owners[0]}>block A holds {a.mass}</T><T x={236} y={11} a="end" c={owners[1]}>block B holds {b.mass}</T>
        {weights.map((w, i) => { const left = lefts[i], width = 236 * w / mass; return <g key={i}><R x={left + 1} y={17} w={width - 2} h={18} r={0} c={i === record ? ink.text : owners[i < 2 ? 0 : 1]} sw={i === record ? 2.6 : 1.2} fill={owners[i < 2 ? 0 : 1]} o={0.3} /><T x={left + width / 2} y={29.6} c={ink.text}>{w}</T></g>; })}
        <L plain p={[[12, 66], [224, 66]]} c={ink.axis} />{[-10, 0, 10].map(v => <g key={v}><L plain p={[[x(v), 80], [x(v), 86]]} c={ink.axis} /><T x={x(v)} y={102}>{num(v)}</T></g>)}
        <Mark x={x(a.total / a.mass)} y={66} shape="square" size={6.5} hollow c={owners[0]} /><Mark x={x(b.total / b.mass)} y={66} shape="diamond" size={6.5} hollow c={owners[1]} />
        <Mark x={x(equal)} y={66} shape="cross" size={5} c={ink.backward} /><Mark x={x(right)} y={66} size={4.5} c={ink.text} />
      </g>}
    </Canvas>
    <Key items={[{ name: `block A alone: ${num(a.total / a.mass)}`, shape: 'square', hollow: true, c: owners[0] }, { name: `block B alone: ${num(b.total / b.mass)}`, shape: 'diamond', hollow: true, c: owners[1] }, { name: `plain average: ${num(equal)}`, shape: 'cross', c: ink.backward }, { name: `correct answer: ${num(right)}`, shape: 'circle', c: ink.text }]} />
    <FlowControls>
      <FlowChoice label="Record" options={times(4, i => [i, String(i)])} value={record} onChange={setRecord} />
      <FlowSlider name="Its weight" value={weights[record]} min={1} max={8} step={1} onChange={value => setWeights(all => replace(all, record, value))} />
      <FlowSlider name="Its value" value={values[record]} min={-10} max={10} step={1} onChange={value => setValues(all => replace(all, record, value))} />
    </FlowControls>
    <FlowReadout>({num(a.total)} + {num(b.total)}) ÷ ({a.mass} + {b.mass}) = <strong>{num(right)}</strong>. {Math.abs(right - equal) < 5e-4 ? 'For these numbers the plain average happens to agree.' : 'The plain average of the two block answers is wrong because the blocks hold different weight.'}</FlowReadout>
  </FlowLab>;
}

export function RescaleLab() {
  const [split, setSplit] = useState(2), [offset, setOffset] = useState(0), [first, setFirst] = useState('A');
  const scores = worked.weights.map(w => Math.log(w)), blocks = [times(split, i => i), times(4 - split, i => i + split)];
  const r = model.scalarMerge(scores, worked.values, first === 'A' ? blocks : [...blocks].reverse(), undefined, offset);
  const terms = first === 'A' ? r.parallel.terms : [...r.parallel.terms].reverse();
  const cell = (x, y, name, value, c) => <g><T x={x + 4} y={y + 12.6}>{name}</T><Cells x={x + 18} y={y} w={84} rows={[[num(value, 3)]]} c={c} /></g>;
  return <FlowLab id="ring-rescale" label="Bring two block summaries to one reference before adding them">
    <Canvas label="Each block keeps its maximum m, mass ℓ and weighted sum u. Both sums are multiplied by the same factor before the blocks are added" height={212}>
      {() => <g>{terms.map((t, i) => { const x = i * 134; return <g key={i}><T x={x} y={11} a="start" b c={owners[i]}>block {'AB'[i]}</T>
        {cell(x, 18, 'm', t.maximum, owners[i])}{cell(x, 38, 'ℓ', t.total, owners[i])}{cell(x, 58, 'u', t.numerator, owners[i])}
        <L p={[[x + 30, 78], [x + 30, 102]]} c={owners[i]} /><T x={x + 42} y={94} a="start" c={ink.text}>× {num(t.alpha, 3)}</T>
        {cell(x, 104, 'ℓ', t.total * t.alpha, ink.computed)}{cell(x, 124, 'u', t.numerator * t.alpha, ink.computed)}
        <L p={[[x + 60, 144], [x + 60, 164]]} /></g>; })}
        <Cells x={18} y={166} w={109} rows={[[`ℓ = ${num(r.parallel.total, 3)}`, `u = ${num(r.parallel.numerator, 3)}`]]} c={ink.computed} /><T x={127} y={203} b c={ink.text}>u ÷ ℓ = {num(r.output, 3)}</T>
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Records in block A" value={split} min={1} max={3} step={1} onChange={setSplit} />
      <FlowSlider name="Add to every score" value={offset} min={0} max={1000} step={50} onChange={setOffset} />
      <FlowChoice label="Arrives first" options={[['A', 'block A'], ['B', 'block B']]} value={first} onChange={setFirst} />
    </FlowControls>
    <FlowReadout>After block {first} alone the running answer is {num(r.trace[0].output)}. After both blocks it is <strong>{num(r.output)}</strong>. Adding the two blocks without the factors gives {num((terms[0].numerator + terms[1].numerator) / (terms[0].total + terms[1].total))}.</FlowReadout>
  </FlowLab>;
}

export function EmptyBlockLab() {
  const [allowed, setAllowed] = useState([true, true, false, false]);
  const stage = n => sums(times(n, i => i).filter(i => allowed[i]), worked.weights, worked.values);
  const rows = [['first block', stage(2)], ['second block', stage(4)]];
  return <FlowLab id="ring-empty-block" label="Forbid records and watch the running sums">
    <Canvas label="Two blocks of two records arrive in turn. A forbidden record is crossed out and adds nothing to the running weight or sum" height={104}>
      {() => <g>{rows.map(([name, s], b) => { const y = 18 + b * 56; return <g key={name}><T x={0} y={y - 6} a="start" c={owners[b]}>{name}</T>
        {[0, 1].map(j => { const i = b * 2 + j; return <g key={j}><Cells x={1 + j * 34} y={y} w={32} h={24} rows={[[allowed[i] ? String(worked.weights[i]) : '']]} c={allowed[i] ? owners[b] : ink.axis} />
          {!allowed[i] && <><L plain p={[[j * 34 + 11, y + 6], [j * 34 + 23, y + 18]]} c={ink.backward} sw={2.2} /><L plain p={[[j * 34 + 23, y + 6], [j * 34 + 11, y + 18]]} c={ink.backward} sw={2.2} /></>}</g>; })}
        <L p={[[70, y + 12], [92, y + 12]]} /><T x={98} y={y + 8.6} a="start">weight {num(s.mass)}, sum {num(s.total)}</T><T x={98} y={y + 24} a="start" c={ink.text}>{s.mass ? `answer ${num(s.total / s.mass)}` : 'no answer yet'}</T></g>; })}</g>}
    </Canvas>
    <FlowControls><div className="flow-choice" role="group" aria-label="Allowed records"><span className="flow-choice-label">Allowed records</span>
      {allowed.map((on, i) => <button key={i} type="button" aria-pressed={on} onClick={() => setAllowed(all => replace(all, i, !on))}>{i}</button>)}</div></FlowControls>
    <FlowReadout>{stage(4).mass === 0 ? <>Every record is forbidden, so no weighted average exists. The programs return <strong>0</strong> for this row and treat it as a special case.</> : stage(2).mass === stage(4).mass ? <>The second block has no allowed record. The answer stays <strong>{num(stage(4).total / stage(4).mass)}</strong>.</> : <>Both stages count only allowed records. The final answer is <strong>{num(stage(4).total / stage(4).mass)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

const order = { document: [0, 1, 2, 3, 4, 5, 6], dealt: [0, 3, 6, 1, 4, 2, 5] };
const startRecords = () => times(7, i => ({ position: i, document: i < 3 ? 0 : 1, valid: true }));
export function RecordsLab() {
  const [records, setRecords] = useState(startRecords), [id, setId] = useState(4), [storage, setStorage] = useState('document');
  const mask = model.recordMask(records), list = order[storage], r = records[id], edit = (name, value) => setRecords(all => replace(all, id, { ...r, [name]: value }));
  const reads = times(7, k => k).filter(k => mask[id][k]), readBy = times(7, q => q).filter(q => mask[q][id]), say = ids => (ids.length ? ids.join(', ') : 'none');
  return <FlowLab id="ring-records" label="Change a record's document, position or validity">
    <Canvas label="A seven by seven grid of query and key records. Filled cells are allowed pairs. Reordering storage moves rows and columns together" height={190}>
      {() => <g><T x={118} y={11} c={ink.muted}>key records</T>
        {list.map((k, c) => <T key={k} x={47 + c * 24} y={28} b={k === id} c={k === id ? ink.text : owners[records[k].document]}>{k}</T>)}
        {list.map((q, row) => <g key={q}><T x={24} y={48.6 + row * 22} b={q === id} c={q === id ? ink.text : owners[records[q].document]}>{q}</T>
          {list.map((k, c) => <R key={k} x={36 + c * 24} y={35 + row * 22} w={22} h={20} r={0} c={q === id || k === id ? ink.text : ink.axis} sw={q === id || k === id ? 1.8 : 1} fill={mask[q][k] ? ink.computed : 'none'} o={0.5} />)}</g>)}
      </g>}
    </Canvas>
    <Key items={[{ name: 'allowed pair', shape: 'square', c: ink.computed }]} />
    <FlowControls>
      <FlowSlider name="Record" value={id} min={0} max={6} step={1} onChange={setId} />
      <FlowSlider name="Its document" value={r.document} min={0} max={2} step={1} onChange={value => edit('document', value)} />
      <FlowSlider name="Its position" value={r.position} min={0} max={12} step={1} onChange={value => edit('position', value)} />
      <FlowChoice label="It is" options={[[true, 'real'], [false, 'padding']]} value={r.valid} onChange={value => edit('valid', value)} />
      <FlowChoice label="Stored" options={[['document', 'in order'], ['dealt', 'dealt out']]} value={storage} onChange={setStorage} />
    </FlowControls>
    <FlowReadout>Record {id} reads records <strong>{say(reads)}</strong> and is read by <strong>{say(readBy)}</strong>. The storage order moves rows and columns but changes no pair.</FlowReadout>
  </FlowLab>;
}

const seven = startRecords(), arrays = examples.tiny, threeOwners = model.ownership(7, 3);
const ruleMasks = {
  right: model.recordMask(seven), position: model.recordMask(seven, { packed: false }),
  local: model.recordMask(seven, { localWrong: true, packed: false, owners: threeOwners }),
};
export function WrongMaskLab() {
  const [rule, setRule] = useState('position'), [query, setQuery] = useState(4);
  const run = mask => model.denseAttention(arrays.query, arrays.key, arrays.value, mask), right = run(ruleMasks.right), dense = run(ruleMasks[rule]);
  const ring = model.ringAttention(arrays.query, arrays.key, arrays.value, threeOwners, ruleMasks[rule]);
  const a = right.weights[0][query], b = dense.weights[0][query], error = model.maxError(dense.output[0][query], right.output[0][query]);
  return <FlowLab id="ring-wrong-mask" label="Two runs can agree on a wrong mask">
    <Canvas label={`Attention weights of query ${query} over the seven records under the chosen rule, with the correct weights marked`} height={118}>
      {() => <g><L plain p={[[0, 94], [236, 94]]} c={ink.axis} />
        {times(7, i => { const x = 4 + i * 33; return <g key={i}><R x={x} y={94 - 80 * b[i]} w={26} h={80 * b[i]} r={0} c={owners[seven[i].document]} fill={owners[seven[i].document]} o={0.45} sw={b[i] ? 1.2 : 0} />
          <L plain p={[[x - 3, 94 - 80 * a[i]], [x + 29, 94 - 80 * a[i]]]} c={ink.text} sw={2.6} /><T x={x + 13} y={111} c={i === query ? ink.text : owners[seven[i].document]} b={i === query}>{i}</T></g>; })}
      </g>}
    </Canvas>
    <Key items={[{ name: 'weight on document 0', shape: 'square', c: owners[0] }, { name: 'weight on document 1', shape: 'square', c: owners[1] }, { name: 'correct weight', line: true, c: ink.text }]} />
    <FlowControls>
      <FlowChoice label="Rule" options={[['right', 'document and position'], ['position', 'position only'], ['local', 'triangle in each block']]} value={rule} onChange={setRule} />
      <FlowSlider name="Query record" value={query} min={0} max={6} step={1} onChange={setQuery} />
    </FlowControls>
    <FlowReadout>With this rule, the single-device run and the ring run differ by at most {tiny(model.maxError(dense.output, ring.output))}. Against the correct rule, this query’s output is off by <strong>{num(error, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

export function ScoreCreditLab() {
  const [values, setValues] = useState(worked.values), [record, setRecord] = useState(1);
  const shares = worked.weights.map(w => w / 8), mean = model.dot(shares, values), credit = shares.map((p, i) => p * (values[i] - mean));
  return <FlowLab id="ring-score-credit" label="How much each score moves the answer">
    <Canvas label="For each record: its share, its value minus the answer, and their product drawn as a signed bar" height={112}>
      {() => <g><T x={0} y={11} a="start" c={ink.muted}>record</T><T x={84} y={11} a="end" c={ink.muted}>share</T><T x={134} y={11} a="end" c={ink.muted}>gap</T><T x={190} y={11} c={ink.backward}>credit</T>
        <L plain p={[[190, 16], [190, 108]]} c={ink.axis} />
        {values.map((v, i) => { const y = 20 + i * 23, w = Math.abs(credit[i]) * 8.6; return <g key={i}><T x={4} y={y + 11.6} a="start" b={i === record} c={i === record ? ink.text : ink.neutral}>{i}</T><T x={84} y={y + 11.6} a="end">{num(shares[i])}</T><T x={134} y={y + 11.6} a="end">{num(v - mean, 2)}</T>
          <R x={credit[i] < 0 ? 190 - w : 190} y={y} w={w} h={15} r={0} c={ink.backward} fill={ink.backward} o={0.5} sw={w ? 1.2 : 0} /></g>; })}
      </g>}
    </Canvas>
    <FlowControls><FlowChoice label="Record" options={times(4, i => [i, String(i)])} value={record} onChange={setRecord} /><FlowSlider name="Its value" value={values[record]} min={-10} max={10} step={1} onChange={value => setValues(all => replace(all, record, value))} /></FlowControls>
    <FlowReadout>The answer is {num(mean)}. The four score credits are <strong>{vec(credit, 4)}</strong>, and they add to 0.</FlowReadout>
  </FlowLab>;
}

export function GradientReturnLab() {
  const [key, setKey] = useState(3), [target, setTarget] = useState('dK'), [channel, setChannel] = useState(0), [factor, setFactor] = useState(1);
  const r = useMemo(() => {
    const upstream = arrays.upstream.map(head => head.map((row, i) => row.map(v => (threeOwners[2].includes(i) ? v * factor : v))));
    return model.attentionBackward(arrays.query, arrays.key, arrays.value, threeOwners, ruleMasks.right, upstream, { head: 0, key });
  }, [key, factor]);
  const home = model.ownerOf(threeOwners, key), route = times(3, i => (home + i) % 3), parts = route.map(o => r.partials[o][target][channel]);
  const packet = parts.map((_, i) => model.sum(parts.slice(0, i + 1)));
  return <FlowLab id="ring-gradient-return" label="A gradient packet collects every owner's part and returns home">
    <Canvas label={`The packet for record ${key} starts at owner ${home}, gains a part at each owner and returns home with the sum`} height={164}>
      {() => <g><T x={104} y={11} c={ink.muted}>own part</T><T x={196} y={11} c={ink.muted}>packet</T>
        {route.map((o, i) => { const y = 18 + i * 42; return <g key={o}><T x={0} y={y + 12.6} a="start" c={owners[o]}>owner {o}</T>
          <Cells x={74} y={y} w={60} rows={[[num(parts[i], 3)]]} c={owners[o]} /><L p={[[136, y + 9], [164, y + 9]]} c={ink.backward} /><Cells x={166} y={y} w={60} rows={[[num(packet[i], 3)]]} c={ink.backward} />
          <L p={[[196, y + 20], [196, y + 40]]} c={ink.backward} /></g>; })}
        <T x={0} y={156.6} a="start" c={owners[home]}>home at owner {home}</T><Cells x={166} y={144} w={60} rows={[[num(packet[2], 3)]]} c={ink.text} sw={2.6} />
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Record" value={key} min={0} max={6} step={1} onChange={setKey} />
      <FlowSlider name="Scale owner 2’s loss signal" value={factor} min={-2} max={2} step={0.5} onChange={setFactor} />
      <FlowChoice label="Gradient of" options={[['dK', 'its key'], ['dV', 'its value']]} value={target} onChange={setTarget} />
      <FlowChoice label="Channel" options={times(3, i => [i, String(i)])} value={channel} onChange={setChannel} />
    </FlowControls>
    <FlowReadout>The complete gradient is <strong>{num(packet[2], 4)}</strong>. Counting only the queries on owner {home} would give {num(parts[0], 4)}.{Math.abs(packet[2] - parts[0]) < 5e-5 ? ' They agree here because no other owner adds anything for this record.' : ''}</FlowReadout>
  </FlowLab>;
}

const steps = times(11, i => 10 ** -(i + 1));
export function StepSizeLab() {
  const [field, setField] = useState('key'), [at, setAt] = useState(5);
  const { analytic, estimates } = useMemo(() => {
    const mask = ruleMasks.right, back = model.attentionBackward(arrays.query, arrays.key, arrays.value, threeOwners, mask, arrays.upstream);
    const objective = e => {
      const moved = { query: arrays.query, key: arrays.key, value: arrays.value };
      moved[field] = moved[field].map((head, h) => head.map((row, i) => row.map((v, c) => (h === 0 && i === 4 && c === 0 ? v + e : v))));
      return model.sum(model.denseAttention(moved.query, moved.key, moved.value, mask).output.flatMap((head, h) => head.flatMap((row, i) => row.map((v, c) => v * arrays.upstream[h][i][c]))));
    };
    return { analytic: back[{ query: 'dQ', key: 'dK', value: 'dV' }[field]][0][4][0], estimates: steps.map(e => (objective(e) - objective(-e)) / (2 * e)) };
  }, [field]);
  const errors = estimates.map(v => Math.max(1e-14, Math.abs(v - analytic))), x = i => 50 + i * 17.6, y = e => 14 - Math.log10(e) * 8.6;
  return <FlowLab id="ring-step-size" label="Check one gradient by moving its input a little">
    <Canvas label="Error of the numerical slope for step sizes from one tenth down to ten to the minus eleven. It falls, then rises again" height={170}>
      {() => <g><L plain p={[[42, 8], [42, 138], [236, 138]]} c={ink.axis} />
        {[['1', 0], ['10⁻⁴', 4], ['10⁻⁸', 8], ['10⁻¹²', 12]].map(([name, p]) => <T key={name} x={38} y={17.6 + p * 8.6} a="end">{name}</T>)}
        <L plain p={errors.map((e, i) => [x(i), y(e)])} c={ink.computed} />{errors.map((e, i) => <C key={i} x={x(i)} y={y(e)} r={i === at - 1 ? 5.5 : 2.6} c={i === at - 1 ? ink.text : ink.computed} fill={i === at - 1 ? ink.text : ink.computed} />)}
        <T x={x(0) + 4} y={152}>10⁻¹</T><T x={x(5)} y={152}>10⁻⁶</T><T x={x(10) - 8} y={152}>10⁻¹¹</T><T x={138} y={167} c={ink.muted}>step size</T>
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step size" value={at} min={1} max={11} step={1} format={v => tiny(10 ** -v).replace('1.0 × ', '')} onChange={setAt} />
      <FlowChoice label="Move one number of" options={[['query', 'a query'], ['key', 'a key'], ['value', 'a value']]} value={field} onChange={setField} />
    </FlowControls>
    <FlowReadout>The backward pass gives {num(analytic, 8)}. Moving the number up and down gives {num(estimates[at - 1], 8)}. They differ by <strong>{tiny(Math.abs(estimates[at - 1] - analytic))}</strong>.</FlowReadout>
  </FlowLab>;
}

const input = [[1, 0], [1, 1]];
export function MapGradientLab() {
  const [G, setG] = useState([[1, -0.5], [0.5, 0.5]]);
  const projected = maps.map(([, map]) => [input.map(row => product(row, map))]);
  const r = model.attentionBackward(...projected, [[0], [1]], [[true, true], [true, true]], [G]), d = [r.dQ[0], r.dK[0], r.dV[0]];
  const dW = d.map(g => [0, 1].map(c => [0, 1].map(j => model.sum(input.map((row, i) => row[c] * g[i][j])))));
  const branches = d.map((g, k) => g.map(row => maps[k][1].map(w => model.dot(row, w)))), dX = [0, 1].map(i => [0, 1].map(c => model.sum(branches.map(p => p[i][c]))));
  return <FlowLab id="ring-map-gradients" label="Gradients of the shared maps and of the input">
    <Canvas label="The transposed input multiplies each projected gradient and gives the gradient of that shared map" height={180}>
      {() => <g>{maps.map(([name], i) => { const y = 18 + i * 62; return <g key={name}>
        <T x={1} y={y - 5} a="start" c={ink.input}>Xᵀ</T><Cells x={1} y={y} w={33} rows={text2([[input[0][0], input[1][0]], [input[0][1], input[1][1]]])} c={ink.input} /><T x={76.5} y={y + 21.6}>×</T>
        <T x={85} y={y - 5} a="start" c={ink.backward}>d{name}</T><Cells x={85} y={y} w={33} rows={text2(d[i])} c={ink.backward} /><T x={160} y={y + 21.6}>=</T>
        <T x={168} y={y - 5} a="start" c={ink.param}>{name} map</T><Cells x={168} y={y} w={33} rows={text2(dW[i])} c={ink.param} /></g>; })}</g>}
    </Canvas>
    <FlowControls>{times(4, n => { const i = n >> 1, c = n % 2; return <FlowSlider key={n} name={`G, row ${i}, channel ${c}`} value={G[i][c]} min={-2} max={2} step={0.5} onChange={value => setG(all => replace(all, i, replace(all[i], c, value)))} />; })}</FlowControls>
    <Canvas label="Each number of the input receives three gradients, through the query, key and value maps, and their sum" height={92}>
      {() => <g><T x={0} y={11} a="start" c={ink.input}>input</T>{['via Q', 'via K', 'via V', 'sum'].map((name, j) => <T key={name} x={80 + j * 44} y={11} c={j === 3 ? ink.text : ink.muted}>{name}</T>)}
        {times(4, n => { const i = n >> 1, c = n % 2; return <g key={n}><T x={0} y={30.6 + n * 18} a="start" c={ink.input}>X[{i}, {c}]</T><Cells x={58} y={18 + n * 18} w={44} rows={[[...branches.map(p => num(p[i][c], 2)), num(dX[i][c], 2)]]} c={ink.backward} /></g>; })}</g>}
    </Canvas>
    <FlowReadout>G is the loss signal at the two outputs, and the drawings round to two digits. With G = [{G.map(row => vec(row)).join(', ')}], the query map’s gradient is <strong>[{dW[0].map(row => vec(row, 2)).join(', ')}]</strong>.</FlowReadout>
  </FlowLab>;
}
