import { useState } from 'react';
import { displayRangeValue, fenwickAdd, fenwickBlocks, fenwickPrefix, fenwickState, lazyRangeOperation, lazyState, parseRangeValues, rangeReadings, segmentAssign, segmentQuery, segmentState, sparseMinimum, weightedIncreasingPlan } from '../../data/range-query-models.js';
import { ArrowDefs, BoundaryAxis, Bracket, CellRow, Drawing, FenwickLanes, Field, GLYPH, IntervalTree, Lab, Measured, Steps, clamp, labelSizes, minus, textWidth } from './RangeQueryDrawings.jsx';
import './range-query-labs.css';

/* See RangeQueryDrawings.jsx for this lesson's drawing vocabulary. */

export function rangeInteger(text) {
  if (!/^-?\d+$/.test(String(text).trim())) throw new Error('Enter a whole number in each numeric field; a blank is not zero.');
  const value = Number(text);
  if (!Number.isSafeInteger(value)) throw new Error('Use an integer within the displayed teaching bounds.');
  return value;
}
const show = value => displayRangeValue(value).replace(/^-/, '−');
const treeLabels = state => state.tree.map(show);
const isPadding = state => node => node.left >= state.values.length;

/* ---------- Section 2: segment tree ---------- */

export function SegmentCoverFigure() {
  const state = segmentState([2, 1, 3, 4], 'sum');
  return <figure className="rq-figure">
    <IntervalTree size={state.size} labels={treeLabels(state)} marks={{ taken: [5, 3] }} bracket={{ left: 1, right: 4, text: 'query [1,4)' }}
      label="Sum tree over [2,1,3,4]. Root [0,4) holds 10; its halves [0,2) and [2,4) hold 3 and 7; leaves hold 2, 1, 3, 4. Query [1,4) takes leaf [1,2) with 1 and the whole right half [2,4) with 7." />
  </figure>;
}

export function SegmentStorageFigure({ mode = 'padding' }) {
  if (mode === 'padding') {
    const state = segmentState([2, 1, 3, 4, 0, 5], 'sum');
    return <figure className="rq-figure">
      <IntervalTree size={state.size} labels={treeLabels(state)} storage marks={{ padding: isPadding(state) }} cellAxis
        label="Storage layout for six readings [2,1,3,4,0,5] in a sum tree of size 8. Node 1 is the root [0,8) with 15. Node p has children 2p and 2p+1: node 2 [0,4) 10, node 3 [4,8) 5, nodes 4 to 7 hold 3, 7, 5, 0. Leaves 8 to 13 hold the readings at external indices 0 to 5; leaves 14 and 15 are padding holding the identity 0." />
    </figure>;
  }
  const state = segmentState(rangeReadings, 'sum');
  const trace = segmentQuery(state, 1, 7);
  const last = trace.frames.at(-1);
  const order = {};
  let count = 0;
  trace.frames.forEach(frame => { if (frame.phase.startsWith('take')) order[frame.current] = `#${++count}`; });
  const bounds = trace.frames.filter(frame => (frame.phase === 'start' || frame.phase === 'ascend') && frame.low < frame.high).map(frame => ({ level: frame.level, low: frame.low, high: frame.high }));
  return <figure className="rq-figure">
    <IntervalTree size={state.size} labels={treeLabels(state)} storage bounds={bounds} tags={order} marks={{ taken: [...last.leftNodes, ...last.rightNodes] }} bracket={{ left: 1, right: 7, text: 'query [1,7)' }}
      label="Query [1,7) on the eight readings. At the leaf level L starts at storage boundary 9 and R at 15: node 9 is taken first, then node 14. One level up L is 5 and R is 7: node 5 is taken third and node 6 fourth. The boundaries then meet. before holds node 9 then node 5; after holds node 6 then node 14." />
    <p className="rq-readout">before: node 9 (1), then node 5 (7) → 8 · after: node 6 (5), then node 14 (2) → 7 · result 8 + 7 = <strong>15</strong></p>
  </figure>;
}

export function SegmentRangeLab() {
  const [draft, setDraft] = useState('2, 1, 3, 4');
  const [operation, setOperation] = useState('sum');
  const [left, setLeft] = useState('1');
  const [right, setRight] = useState('4');
  const [trace, setTrace] = useState(() => segmentQuery(segmentState(), 1, 4));
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  const state = frame.state;
  function run() {
    try {
      const next = segmentState(parseRangeValues(draft), operation);
      setTrace(segmentQuery(next, rangeInteger(left), rangeInteger(right)));
      setStep(0);
      setError('');
    } catch (problem) { setError(problem.message); }
  }
  function reset() {
    setDraft('2, 1, 3, 4'); setOperation('sum'); setLeft('1'); setRight('4');
    setTrace(segmentQuery(segmentState(), 1, 4)); setStep(0); setError('');
  }
  const bounds = frame.low < frame.high && frame.phase !== 'done' ? [{ level: frame.level, low: frame.low, high: frame.high }] : [];
  const n = state.values.length;
  return <Lab name="segment-query" title="Cover a query once, in array order">
    <IntervalTree size={state.size} labels={treeLabels(state)} storage bounds={bounds} valueChars={3}
      marks={{ current: frame.current, taken: [...frame.leftNodes, ...frame.rightNodes], padding: isPadding(state) }}
      bracket={{ left: trace.left, right: trace.right, text: trace.left === trace.right ? `empty [${trace.left},${trace.right})` : `query [${trace.left},${trace.right})` }}
      label={`${state.operation} tree over ${n} values, padded to ${state.size} leaves. Query [${trace.left},${trace.right}). Taken so far: ${[...frame.leftNodes, ...frame.rightNodes].join(', ') || 'none'}.`} />
    <p className="rq-readout">before = <strong>{show(frame.leftValue)}</strong> (nodes {frame.leftNodes.join(' → ') || 'none'}) · after = <strong>{show(frame.rightValue)}</strong> (nodes {frame.rightNodes.join(' → ') || 'none'})</p>
    <p className="rq-status" role="status">{frame.message}</p>
    <Steps step={step} count={trace.frames.length} setStep={setStep} />
    <div className="rq-controls">
      <Field label="Values (up to 8, −99…99)" value={draft} onChange={setDraft} wide />
      <Field label="Combine" value={operation} onChange={setOperation}><option value="sum">sum</option><option value="min">minimum</option><option value="max">maximum</option></Field>
      <Field label="left" value={left} onChange={setLeft} />
      <Field label="right (excluded)" value={right} onChange={setRight} />
      <button type="button" onClick={run}>Run query</button>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    {error && <p role="alert" className="rq-error">{error}</p>}
  </Lab>;
}

export function SegmentAssignLab() {
  const initial = () => segmentAssign(segmentState(rangeReadings, 'sum'), 4, 3);
  const [trace, setTrace] = useState(initial);
  const [step, setStep] = useState(0);
  const [index, setIndex] = useState('4');
  const [value, setValue] = useState('3');
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  const state = frame.state;
  const path = [];
  for (let node = state.size + trace.index; node >= 1; node = Math.floor(node / 2)) path.push(node);
  const at = frame.current === null ? (frame.phase === 'done' ? path.length : -1) : path.indexOf(frame.current);
  const pending = path.slice(at + 1);
  const repaired = at > 0 ? path.slice(0, at) : [];
  function run() {
    try {
      setTrace(segmentAssign(trace.state, rangeInteger(index), rangeInteger(value)));
      setStep(0);
      setError('');
    } catch (problem) { setError(problem.message); }
  }
  return <Lab name="segment-assign" title="Repair one ancestor path after an assignment">
    <IntervalTree size={state.size} labels={treeLabels(state)} storage cellAxis valueChars={3}
      marks={{ current: frame.current, pending, taken: frame.phase === 'done' ? path : repaired }}
      label={`Sum tree over ${state.values.join(', ')}. Assigning index ${trace.index} to ${trace.value} changes leaf ${state.size + trace.index} and its ancestors ${path.slice(1).join(', ')}.`} />
    <p className="rq-status" role="status">{frame.message}</p>
    <Steps step={step} count={trace.frames.length} setStep={setStep} />
    <div className="rq-controls">
      <Field label="index" value={index} onChange={setIndex} />
      <Field label="new value" value={value} onChange={setValue} />
      <button type="button" onClick={run}>Assign</button>
      <button type="button" onClick={() => { setTrace(initial()); setStep(0); setIndex('4'); setValue('3'); setError(''); }}>Reset</button>
    </div>
    {error && <p role="alert" className="rq-error">{error}</p>}
  </Lab>;
}

/* ---------- Section 1: prefix cancellation ---------- */

export function PrefixCancellationFigure() {
  const values = rangeReadings;
  return <figure className="rq-figure"><Measured>{(width, base) => {
    const margin = Math.ceil(clamp(base * 0.7, 12, 19) * 0.4) + 6;
    const colW = (width - 2 * margin) / values.length;
    const { s, v } = labelSizes(base, colW, 2);
    const cellH = Math.round(v * 1.6 + 8);
    const axisY = 4 + cellH + 6;
    const barH = Math.round(s * 1.6 + 8);
    const bar1 = axisY + s * 1.3 + 14;
    const bar2 = bar1 + barH + 6;
    const bracketY = bar2 + barH + 8;
    const height = Math.ceil(bracketY + s * 1.4 + 16);
    const p1 = 'P[1] = 2', p7 = 'P[7] = 17';
    const p1Inside = textWidth(p1, s) + 8 <= colW - 3;
    return <Drawing width={width} height={height} label="Readings 2,1,3,4,0,5,2,1 with boundaries 0 to 8. Prefix P[7], the sum before boundary 7, is 17. Prefix P[1] is 2. The range [1,7) is P[7] minus P[1], 15.">
      <CellRow x0={margin} y={4} colW={colW} h={cellH} values={values} s={s} v={v} cls={i => (i >= 1 && i < 7 ? 'is-pending' : '')} />
      <BoundaryAxis x0={margin} y={axisY} colW={colW} count={values.length} s={s} strong={[1, 7]} />
      <g className="rq-bar"><rect x={margin + 1.5} y={bar1} width={7 * colW - 3} height={barH} rx="2" /><text className="rq-s" x={margin + 3.5 * colW} y={bar1 + barH / 2 + s * 0.36} textAnchor="middle" style={{ fontSize: s }}>{p7}</text></g>
      <g className="rq-bar is-cancel"><rect x={margin + 1.5} y={bar2} width={colW - 3} height={barH} rx="2" /><text className="rq-s" x={p1Inside ? margin + colW / 2 : margin + colW + 6} y={bar2 + barH / 2 + s * 0.36} textAnchor={p1Inside ? 'middle' : 'start'} style={{ fontSize: s }}>{p1}</text></g>
      <Bracket x0={margin} colW={colW} left={1} right={7} y={bracketY} s={s} text="P[7] − P[1] = 15" minX={2} maxX={width - 2} />
    </Drawing>;
  }}</Measured></figure>;
}

/* ---------- Section 3: Fenwick ---------- */

function fenwickLanesFor(state, frame, kind) {
  const n = state.values.length;
  const chain = [];
  if (frame.cursor > 0 && frame.cursor <= n) {
    if (kind === 'prefix') for (let i = frame.cursor; i > 0; i -= i & -i) chain.push(i);
    else for (let i = frame.cursor; i <= n; i += i & -i) chain.push(i);
  }
  return fenwickBlocks(state).map(block => ({
    internal: block.internal, left: block.left, right: block.right, value: block.value,
    head: [`${block.internal} · ${block.binary}`, `lowbit ${block.lowbit}`],
    cls: frame.current === block.internal ? 'is-current' : frame.visited.includes(block.internal) ? 'is-taken' : chain.includes(block.internal) ? 'is-pending' : '',
  }));
}

export function FenwickBlockLab() {
  const [trace, setTrace] = useState(() => fenwickPrefix(fenwickState(), 7));
  const [step, setStep] = useState(0);
  const [end, setEnd] = useState('7');
  const [index, setIndex] = useState('4');
  const [delta, setDelta] = useState('3');
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  function run(action) {
    try { setTrace(action()); setStep(0); setError(''); } catch (problem) { setError(problem.message); }
  }
  const lanes = fenwickLanesFor(frame.state, frame, trace.kind);
  return <Lab name="fenwick" title="Read a prefix backward; update containing blocks forward">
    <FenwickLanes values={frame.state.values} lanes={lanes} tick={trace.kind === 'prefix' ? trace.end : null} valueCls={i => (trace.kind === 'add' && i === trace.index ? 'is-current' : '')}
      label={`Fenwick cells over ${frame.state.values.join(', ')}. Cell i owns [i − lowbit(i), i). ${trace.kind === 'prefix' ? `Prefix ${trace.end}` : `Add ${trace.delta} at index ${trace.index}`}; visited cells ${frame.visited.join(', ') || 'none'}.`} />
    <p className="rq-readout">visited {frame.visited.join(' → ') || 'none'} · next index {frame.cursor}{trace.kind === 'prefix' ? <> · sum so far <strong>{frame.result}</strong></> : null}</p>
    <p className="rq-status" role="status">{frame.message}</p>
    <Steps step={step} count={trace.frames.length} setStep={setStep} />
    <div className="rq-controls">
      <Field label="prefix end" value={end} onChange={setEnd} />
      <button type="button" onClick={() => run(() => fenwickPrefix(trace.state, rangeInteger(end)))}>Read prefix</button>
      <Field label="index" value={index} onChange={setIndex} />
      <Field label="add (−20…20)" value={delta} onChange={setDelta} />
      <button type="button" onClick={() => run(() => fenwickAdd(trace.state, rangeInteger(index), rangeInteger(delta)))}>Add</button>
      <button type="button" onClick={() => { setEnd('7'); setIndex('4'); setDelta('3'); run(() => fenwickPrefix(fenwickState(), 7)); }}>Reset</button>
    </div>
    {error && <p role="alert" className="rq-error">{error}</p>}
  </Lab>;
}

export function FenwickSelectFigure() {
  const counts = [2, 0, 3, 1];
  const state = fenwickState(counts);
  const notes = { 4: ['try 1: keep', 'is-padding'], 2: ['try 2: skip', 'is-taken'], 3: ['try 3: keep', 'is-padding'], 1: ['not tried', ''] };
  const lanes = fenwickBlocks(state).map(block => ({
    internal: block.internal, left: block.left, right: block.right, value: block.value,
    head: [`${block.internal} · ${block.binary.slice(1)}`, notes[block.internal][0]], cls: notes[block.internal][1],
  }));
  return <figure className="rq-figure">
    <FenwickLanes values={counts} lanes={lanes} tick={2} valueCls={i => (i === 2 ? 'is-current' : '')}
      label="Counts 2,0,3,1 with Fenwick cells 1 [0,1) 2, 2 [0,2) 2, 3 [2,3) 3, 4 [0,4) 6. Selecting occurrence 4: try cell 4 first, 6 is not below 4, keep; try cell 2, 2 is below 4, skip it and 2 occurrences remain; try cell 3, 3 is not below 2, keep. The accepted prefix ends at boundary 2, so occurrence 4 is in bucket 2." />
  </figure>;
}

/* ---------- Section 4: differences ---------- */

export function DifferenceBoundaryFigure() {
  const deltas = [0, 3, 0, 0, -3, 0];
  const added = [0, 3, 3, 3, 0];
  return <figure className="rq-figure"><Measured>{(width, base) => {
    const s0 = clamp(base * 0.7, 12, 19);
    const headW = Math.ceil(5 * GLYPH * s0 + 10);
    const x0 = 6 + headW;
    const colW = (width - x0 - Math.ceil(s0 * 0.4) - 6) / deltas.length;
    const { s, v } = labelSizes(base, colW, 2);
    const cellH = Math.round(v * 1.6 + 8);
    const row2 = 4 + cellH + 8;
    const axisY = row2 + cellH + 6;
    const bracketY = axisY + s * 1.3 + 12;
    const height = Math.ceil(bracketY + s * 1.4 + 16);
    return <Drawing width={width} height={height} label="Difference boundaries d[0] to d[5] for a five-element array: 0, +3, 0, 0, −3, 0. Running totals give the additions 0, 3, 3, 3, 0: positions 1, 2 and 3 receive 3. Boundary 5 lies outside the array.">
      <text className="rq-s rq-head-text is-strong" x={6} y={4 + cellH / 2 + s * 0.36} style={{ fontSize: s }}>d</text>
      <CellRow x0={x0} y={4} colW={colW} h={cellH} values={deltas.map(d => (d > 0 ? `+${d}` : d))} s={s} v={v} cls={i => (i === 1 || i === 4 ? 'is-current' : i === 5 ? 'is-padding' : '')} />
      <text className="rq-s rq-head-text is-strong" x={6} y={row2 + cellH / 2 + s * 0.36} style={{ fontSize: s }}>added</text>
      <CellRow x0={x0} y={row2} colW={colW} h={cellH} values={added} s={s} v={v} cls={i => (i >= 1 && i < 4 ? 'is-pending' : '')} />
      <BoundaryAxis x0={x0} y={axisY} colW={colW} count={added.length} s={s} strong={[1, 4]} />
      <Bracket x0={x0} colW={colW} left={1} right={4} y={bracketY} s={s} text="+3 on [1,4)" minX={2} maxX={width - 2} />
    </Drawing>;
  }}</Measured></figure>;
}

export function DifferenceTriangleFigure() {
  const d = [2, -1, 2, 1];
  const a = [2, 1, 3, 4];
  const t = d.length;
  return <figure className="rq-figure"><Measured>{(width, base) => {
    const s0 = clamp(base * 0.7, 12, 19);
    const headW = Math.ceil(7 * GLYPH * s0 + 10);
    const sumW = Math.ceil(3 * GLYPH * s0 + 12);
    const x0 = 6 + headW;
    const colW = (width - x0 - sumW - 6) / t;
    const { s, v } = labelSizes(base, colW, 2);
    const cellH = Math.round(v * 1.5 + 8);
    const rows = [];
    let y = 4;
    const row = (name, kind, values, cls = () => '', right = null) => { rows.push({ name, kind, values, cls, right, y }); y += cellH + 5; };
    row('j', 'index', d.map((_, j) => j));
    row('d[j]', 'cells', d);
    a.forEach((value, i) => row(`a[${i}]`, 'cells', d.map((dj, j) => (j <= i ? dj : '')), j => (j <= i ? 'is-taken' : 'is-padding'), `= ${minus(value)}`));
    row('count', 'cells', d.map((_, j) => t - j), () => 'is-pending');
    row('product', 'cells', d.map((dj, j) => (t - j) * dj), () => 'is-current');
    const height = Math.ceil(y + 2);
    return <Drawing width={width} height={height} label="Prefix of length 4 over [2,1,3,4] with differences d = 2, −1, 2, 1. Row a[i] contains d[0] through d[i], so column j is used by 4 − j rows: counts 4, 3, 2, 1. Products (4 − j)·d[j] are 8, −3, 4, 1 and add to 10, the sum of [2,1,3,4].">
      {rows.map(r => <g key={r.name}>
        <text className="rq-s rq-head-text is-strong" x={6} y={r.y + cellH / 2 + s * 0.36} style={{ fontSize: s }}>{r.name}</text>
        {r.kind === 'index'
          ? r.values.map(j => <text key={j} className="rq-s" x={x0 + (j + 0.5) * colW} y={r.y + cellH / 2 + s * 0.36} textAnchor="middle" style={{ fontSize: s }}>{j}</text>)
          : <CellRow x0={x0} y={r.y} colW={colW} h={cellH} values={r.values} s={s} v={v} cls={r.cls} />}
        {r.right && <text className="rq-s" x={x0 + t * colW + 8} y={r.y + cellH / 2 + s * 0.36} style={{ fontSize: s }}>{r.right}</text>}
      </g>)}
    </Drawing>;
  }}</Measured></figure>;
}

/* ---------- Section 5: lazy propagation ---------- */

function lazyMarks(frame) {
  const state = frame.state;
  const tags = {};
  const pending = new Set(frame.dirty);
  const stale = new Set();
  const tagged = id => state.multipliers[id] !== 1 || state.additions[id] !== 0;
  const label = id => (state.multipliers[id] === 0 ? `set ${minus(state.additions[id])}` : `add ${minus(state.additions[id])}`);
  for (let id = 1; id < state.size * 2; id++) {
    let ancestor = Math.floor(id / 2);
    while (ancestor >= 1) { if (tagged(ancestor)) { stale.add(id); break; } ancestor = Math.floor(ancestor / 2); }
  }
  for (let id = 1; id < state.size * 2; id++) {
    if (frame.dirty.includes(id)) tags[id] = 'repair';
    else if (id < state.size && tagged(id)) tags[id] = label(id);
    else if (stale.has(id)) tags[id] = 'stale';
    if (id < state.size && tagged(id) && !frame.dirty.includes(id)) pending.add(id);
  }
  return { tags, pending, stale };
}

export function LazyPushFigure() {
  const before = lazyRangeOperation(lazyState(), 'add', 0, 4, 3);
  const pushed = lazyRangeOperation(before.state, 'query', 0, 2).frames.find(frame => frame.phase === 'push');
  const panel = (frame, arrows, label) => {
    const { tags, pending, stale } = lazyMarks({ ...frame, dirty: [] });
    return <IntervalTree size={frame.state.size} labels={treeLabels(frame.state)} tags={tags} marks={{ pending, stale, tagRoom: true }} arrows={arrows} roomy label={label} />;
  };
  return <figure className="rq-figure rq-panels">
    <div><p className="rq-panel-title">Before the push</p>{panel({ state: before.state }, [], 'Before the push: root [0,4) holds 22 with tag add 3. Its children [0,2) and [2,4) still hold 3 and 7, and the leaves 2, 1, 3, 4: all stale.')}</div>
    <div><p className="rq-panel-title">After pushing the root's tag</p>{panel(pushed, [[1, 2], [1, 3]], 'After the push: the root still holds 22 and has no tag. The tag moved to both children: [0,2) now holds 9 with add 3, and [2,4) holds 13 with add 3. The leaves are still stale.')}</div>
  </figure>;
}

export function LazyRangeLab() {
  const initial = () => lazyRangeOperation(lazyState(), 'add', 0, 4, 3);
  const [trace, setTrace] = useState(initial);
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState('set');
  const [left, setLeft] = useState('1');
  const [right, setRight] = useState('3');
  const [amount, setAmount] = useState('5');
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  const { tags, pending, stale } = lazyMarks(frame);
  function run() {
    try {
      setTrace(lazyRangeOperation(trace.state, kind, rangeInteger(left), rangeInteger(right), kind === 'query' ? 0 : rangeInteger(amount)));
      setStep(0);
      setError('');
    } catch (problem) { setError(problem.message); }
  }
  const active = frame.effective.map((_, i) => i).filter(i => trace.left <= i && i < trace.right);
  return <Lab name="lazy" title="A current parent can have stale children">
    <IntervalTree size={frame.state.size} labels={treeLabels(frame.state)} tags={tags} marks={{ current: frame.current, taken: frame.taken, pending, stale, tagRoom: true }}
      bracket={{ left: trace.left, right: trace.right, text: `${trace.kind}${trace.kind === 'query' ? '' : ` ${minus(trace.amount)}`} [${trace.left},${trace.right})` }}
      logical={frame.effective} logicalActive={active}
      label={`Lazy sum tree over four values. Current values with every pending tag applied: ${frame.effective.join(', ')}. Operation ${trace.kind} on [${trace.left},${trace.right}).`} />
    <p className="rq-readout">{trace.kind === 'query' ? <>sum consumed <strong>{frame.result}</strong> · </> : null}parents awaiting repair: {frame.dirty.join(', ') || 'none'}</p>
    <p className="rq-status" role="status">{frame.message}</p>
    <Steps step={step} count={trace.frames.length} setStep={setStep} />
    <div className="rq-controls">
      <Field label="operation" value={kind} onChange={setKind}><option value="set">set</option><option value="add">add</option><option value="query">query sum</option></Field>
      <Field label="left" value={left} onChange={setLeft} />
      <Field label="right (excluded)" value={right} onChange={setRight} />
      {kind !== 'query' && <Field label="amount (−20…20)" value={amount} onChange={setAmount} />}
      <button type="button" onClick={run}>Run</button>
      <button type="button" onClick={() => { setTrace(initial()); setStep(0); setKind('set'); setLeft('1'); setRight('3'); setAmount('5'); setError(''); }}>Reset</button>
    </div>
    {error && <p role="alert" className="rq-error">{error}</p>}
  </Lab>;
}

/* ---------- Section 6: sparse table ---------- */

export function SparseOverlapFigure() {
  const values = rangeReadings;
  const plan = sparseMinimum(values, 1, 7);
  const sumOf = (l, r) => values.slice(l, r).reduce((total, value) => total + value, 0);
  return <figure className="rq-figure"><Measured>{(width, base) => {
    const s0 = clamp(base * 0.7, 12, 19);
    const headW = Math.ceil(3 * GLYPH * s0 + 10);
    const x0 = 6 + headW;
    const colW = (width - x0 - Math.ceil(s0 * 0.4) - 6) / values.length;
    const { s, v } = labelSizes(base, colW, 2);
    const cellH = Math.round(v * 1.6 + 8);
    const axisY = 4 + cellH + 6;
    const barH = Math.round(s * 1.6 + 8);
    const barA = axisY + s * 1.3 + 14;
    const barB = barA + barH + 6;
    const overlapY = barB + barH + 8;
    const levelsY = overlapY + s * 1.4 + 22;
    const height = Math.ceil(levelsY + plan.levels.length * (cellH + 5) + 2);
    const [[l1, r1], [l2, r2]] = plan.blocks;
    const bar = (l, r, y, text) => <g className="rq-bar is-pending"><rect x={x0 + l * colW + 1.5} y={y} width={(r - l) * colW - 3} height={barH} rx="2" /><text className="rq-s" x={x0 + (l + r) / 2 * colW} y={y + barH / 2 + s * 0.36} textAnchor="middle" style={{ fontSize: s }}>{text}</text></g>;
    const fits = text => textWidth(text, s) + 8 <= 4 * colW - 3;
    const label1 = fits(`min ${plan.levels[2][l1]} · sum ${sumOf(l1, r1)}`) ? `min ${plan.levels[2][l1]} · sum ${sumOf(l1, r1)}` : `sum ${sumOf(l1, r1)}`;
    const label2 = fits(`min ${plan.levels[2][l2]} · sum ${sumOf(l2, r2)}`) ? `min ${plan.levels[2][l2]} · sum ${sumOf(l2, r2)}` : `sum ${sumOf(l2, r2)}`;
    return <Drawing width={width} height={height} label={`Readings 2,1,3,4,0,5,2,1. Query [1,7) uses two length-4 blocks, [1,5) and [3,7), overlapping on [3,5). Both blocks have minimum 0, so the minimum is 0. Their sums are 8 and 11; adding them gives 19 because 4 and 0 are counted twice; the real sum is 15. Sparse levels below: k = 0 holds the readings; k = 1 holds minima of length 2 starting at each position, 1,1,3,0,0,2,1; k = 2 holds minima of length 4, 1,0,0,0,0; k = 3 holds the minimum of all eight, 0. The query reads level 2 at starts 1 and 3.`}>
      <text className="rq-s rq-head-text is-strong" x={6} y={4 + cellH / 2 + s * 0.36} style={{ fontSize: s }}>a</text>
      <CellRow x0={x0} y={4} colW={colW} h={cellH} values={values} s={s} v={v} cls={i => (i >= 3 && i < 5 ? 'is-current' : '')} />
      <BoundaryAxis x0={x0} y={axisY} colW={colW} count={values.length} s={s} strong={[1, 7]} />
      {bar(l1, r1, barA, label1)}
      {bar(l2, r2, barB, label2)}
      <Bracket x0={x0} colW={colW} left={l2} right={r1} y={overlapY} s={s} text={`[${l2},${r1}) counted twice`} minX={2} maxX={width - 2} className="is-amber" />
      {plan.levels.map((level, k) => {
        const y = levelsY + k * (cellH + 5);
        return <g key={k}>
          <text className="rq-s rq-head-text is-strong" x={6} y={y + cellH / 2 + s * 0.36} style={{ fontSize: s }}>{`k=${k}`}</text>
          <CellRow x0={x0} y={y} colW={colW} h={cellH} values={level} s={s} v={v} cls={i => (k === plan.power && (i === l1 || i === l2) ? 'is-current' : '')} />
        </g>;
      })}
    </Drawing>;
  }}</Measured></figure>;
}

/* ---------- Section 8: compressed ranks ---------- */

export function WeightedRankFigure() {
  const plan = weightedIncreasingPlan();
  const ranks = plan.coordinates;
  const record = item => (item.endpoint === null ? '0' : `${item.score}@${item.endpoint}`);
  const atSecondTwo = plan.frames[2].byRank;
  const tree = Array(8).fill({ score: 0, endpoint: null });
  atSecondTwo.forEach((item, rank) => { tree[4 + rank] = item; });
  const better = (x, y) => (x.score !== y.score ? (x.score > y.score ? x : y) : x.endpoint === null ? x : y.endpoint === null ? y : (x.endpoint <= y.endpoint ? x : y));
  for (let node = 3; node >= 1; node--) tree[node] = better(tree[2 * node], tree[2 * node + 1]);
  return <figure className="rq-figure rq-panels">
    <Measured>{(width, base) => {
      const n = plan.values.length;
      const margin = 6;
      const colW = (width - 2 * margin) / n;
      const rankW = (width - 2 * margin) / ranks.length;
      const { s, v } = labelSizes(base, colW, 4);
      const inH = Math.round(s * 2.6 + v * 1.2 + 10);
      const arcTop = 6;
      const arcH = Math.round(s * 2 + 14);
      const inY = arcTop + arcH;
      const rankY = inY + inH + Math.round(s * 3 + 20);
      const rankH = Math.round(v * 1.3 + s * 1.3 + 12);
      const height = Math.ceil(rankY + rankH + 4);
      const cx = i => margin + (i + 0.5) * colW;
      const rx = r => margin + (r + 0.5) * rankW;
      const uid = 'rq-rank';
      const witness = plan.witness;
      return <Drawing width={width} height={height} label={`Input in time order: values 3,1,2,2,4 with weights 4,2,5,20,3 at indices 0 to 4. Each occurrence drops to its value rank: 1 is rank 0, 2 is rank 1, 3 is rank 2, 4 is rank 3; indices 2 and 3 share rank 1. Backward parent arrows recover the witness ${witness.join(', ')}: 4 points to 3 and 3 points to 1.`}>
        <ArrowDefs id={uid} />
        {witness.slice(1).map((to, k) => {
          const from = witness[k];
          const x1 = cx(to), x2 = cx(from);
          return <path key={to} className="rq-parent" d={`M${x1} ${inY - 2} C${x1} ${arcTop + 4} ${x2} ${arcTop + 4} ${x2 + (x2 > x1 ? -4 : 4)} ${inY - 4}`} markerEnd={`url(#${uid}-blue)`} />;
        })}
        {plan.values.map((value, i) => <g key={i} className={`rq-cell${witness.includes(i) ? ' is-pending' : ''}`}>
          <rect x={cx(i) - colW / 2 + 1.5} y={inY} width={colW - 3} height={inH} rx="2" />
          <text className="rq-s" x={cx(i)} y={inY + 3 + s} textAnchor="middle" style={{ fontSize: s }}>{`i=${i}`}</text>
          <text className="rq-v" x={cx(i)} y={inY + 4 + s * 1.3 + v * 0.95} textAnchor="middle" style={{ fontSize: v }}>{value}</text>
          <text className="rq-s" x={cx(i)} y={inY + inH - 6} textAnchor="middle" style={{ fontSize: s }}>{`w=${plan.weights[i]}`}</text>
        </g>)}
        {plan.values.map((value, i) => <line key={`drop-${i}`} className="rq-drop" x1={cx(i)} y1={inY + inH + 3} x2={rx(ranks.indexOf(value))} y2={rankY - 6} markerEnd={`url(#${uid}-plain)`} />)}
        {ranks.map((value, r) => <g key={r} className="rq-cell">
          <rect x={rx(r) - rankW / 2 + 1.5} y={rankY} width={rankW - 3} height={rankH} rx="2" />
          <text className="rq-v" x={rx(r)} y={rankY + 4 + v * 0.95} textAnchor="middle" style={{ fontSize: v }}>{value}</text>
          <text className="rq-s" x={rx(r)} y={rankY + rankH - 6} textAnchor="middle" style={{ fontSize: s }}>{`rank ${r}`}</text>
        </g>)}
      </Drawing>;
    }}</Measured>
    <p className="rq-panel-title">Max tree over ranks, just before index 3 (the second 2) is processed</p>
    <IntervalTree size={4} labels={tree.map(record)} valueChars={4} marks={{ taken: [4], current: 5 }} bracket={{ left: 0, right: 1, text: 'query ranks [0,1)' }}
      label={`Maximum tree over ranks 0 to 3, each leaf storing score@endpoint before index 3 is processed: rank 0 holds ${record(tree[4])}, rank 1 holds ${record(tree[5])}, rank 2 holds ${record(tree[6])}, rank 3 is empty, 0. The query [0,1) covers only rank 0, giving 2@1; the candidate 2 + 20 = 22 then replaces rank 1's 7@2 with 22@3.`} />
  </figure>;
}
