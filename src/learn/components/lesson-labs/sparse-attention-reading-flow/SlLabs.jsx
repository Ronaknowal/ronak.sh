import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Hit, Key, L, Mark, R, T, ink, num, vec } from './SlShared.jsx';
import { GraphDrawing, MemoryDrawing, ReadDrawing, routeKey } from './SlFigures.jsx';
import { blockOccupancy, causalEdges, graphReach, projectedRead, randomFeatureRead, sparseRead } from '../../../data/sparse-attention-models.js';
import { sparseFeatureMemory, sparseQuotientGradient } from '../../../data/sparse-attention-reading-traces.js';
import data from '../../../data/sparse-attention-reading-data.json';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const edit = (rows, row, column, value) => replace(rows, row, replace(rows[row], column, value));
const two = value => num(value, 2);
const ids = n => Array.from({ length: n }, (_, i) => [i, String(i)]);

/* ---------------------------------------------------------------- section 2 */

const sources = { scores: [0, 1, 0.5, 1.5], values: [[-2], [1], [3], [0]] };
const shown = (read, keep) => keep.map((on, j) => (on && read.weights ? read.weights[j] : null));

export function SourceLab() {
  const [state, setState] = useState({ ...sources, keep: [true, true, true, true] }), [i, setI] = useState(1);
  const read = sparseRead(state.scores, state.values, state.keep);
  return <FlowLab id="sla-source" label="Remove a source, change its score or change its message">
    <ReadDrawing label="Four sources, their shares of one total and their weighted messages; removed sources are marked out" mark={i} scores={state.scores} values={state.values} weights={shown(read, state.keep)} full={read.denseWeights} output={read.output} />
    <FlowControls>
      <FlowChoice label="Source" options={ids(4)} value={i} onChange={setI} />
      <FlowChoice label={`Source ${i} is`} options={[[true, 'kept'], [false, 'removed']]} value={state.keep[i]} onChange={value => setState({ ...state, keep: replace(state.keep, i, value) })} />
      <FlowSlider name="Its score" value={state.scores[i]} min={-3} max={3} step={0.1} format={two} onChange={value => setState({ ...state, scores: replace(state.scores, i, value) })} />
      <FlowSlider name="Its message" value={state.values[i][0]} min={-4} max={4} step={0.5} format={two} onChange={value => setState({ ...state, values: replace(state.values, i, [value]) })} />
    </FlowControls>
    <FlowReadout>{read.output ? <>All four sources together answer <strong>{num(read.dense[0])}</strong>; the kept sources answer <strong>{num(read.output[0])}</strong>.</> : 'Nothing is kept, so there is no total to divide by and no answer.'}</FlowReadout>
  </FlowLab>;
}

export function ShiftLab() {
  const [shift, setShift] = useState(0), [same, setSame] = useState(false);
  const scores = sources.scores.map(v => v + shift), values = same ? [[2], [2], [2], [2]] : sources.values, keep = [true, false, true, true];
  const read = sparseRead(scores, values, keep);
  return <FlowLab id="sla-shift" label="Add the same number to every score, or send the same message everywhere">
    <ReadDrawing label="The same four sources with source 1 removed" scores={scores} values={values} weights={shown(read, keep)} full={read.denseWeights} output={read.output} />
    <FlowControls>
      <FlowSlider name="Add to every score" value={shift} min={0} max={100} step={1} onChange={setShift} />
      <FlowChoice label="Messages" options={[[false, 'different'], [true, 'all equal to 2']]} value={same} onChange={setSame} />
    </FlowControls>
    <FlowReadout>The kept sources answer <strong>{num(read.output[0])}</strong>; all four answer <strong>{num(read.dense[0])}</strong>.</FlowReadout>
  </FlowLab>;
}

export function RouteLab() {
  const [window, setWindow] = useState(2), [hub, setHub] = useState(-1), [source, setSource] = useState(1), [target, setTarget] = useState(9), [layers, setLayers] = useState(2);
  const mask = causalEdges(10, window, hub), path = graphReach(mask, source, layers).paths[target];
  return <FlowLab id="sla-route" label="Can one position reach another through these layers?">
    <GraphDrawing label={`Ten positions, window ${window}, ${hub < 0 ? 'no hub' : `hub at ${hub}`}, ${layers} layers`} mask={mask} source={source} target={target} layers={layers} />
    <FlowControls>
      <FlowSlider name="Window, including itself" value={window} min={1} max={5} step={1} onChange={setWindow} />
      <FlowSlider name="Layers" value={layers} min={1} max={4} step={1} onChange={setLayers} />
      <FlowSlider name="Global hub" value={hub} min={-1} max={9} step={1} format={value => (value < 0 ? 'none' : `position ${value}`)} onChange={setHub} />
      <FlowSlider name="From" value={source} min={0} max={9} step={1} onChange={setSource} />
      <FlowSlider name="To" value={target} min={0} max={9} step={1} onChange={setTarget} />
    </FlowControls>
    <FlowReadout>{path ? <>Yes: <strong>{path.join(' → ')}</strong>.</> : <>No: nothing from position {source} can arrive at position {target} in {layers} {layers === 1 ? 'layer' : 'layers'}.</>}</FlowReadout>
    <Key items={routeKey} />
  </FlowLab>;
}

export function ExtraEdgeLab() {
  const [from, setFrom] = useState(0), [to, setTo] = useState(5);
  const legal = from <= to, mask = causalEdges(10, 2);
  if (legal) mask[to][from] = true;
  const path = graphReach(mask, 1, 3).paths[9];
  return <FlowLab id="sla-edge" label="Add one connection so that position 1 reaches position 9">
    <GraphDrawing label={`Ten positions, window 2, three layers, and one extra connection from ${from} to ${to}`} mask={mask} source={1} target={9} layers={3} extra={legal ? [from, to] : undefined} />
    <FlowControls>
      <FlowSlider name="Extra connection from" value={from} min={0} max={9} step={1} onChange={setFrom} />
      <FlowSlider name="to" value={to} min={0} max={9} step={1} onChange={setTo} />
    </FlowControls>
    <FlowReadout>{!legal ? `Position ${from} comes after position ${to}, so this connection would read the future. It is not added.` : path ? <>Position 1 now reaches position 9: <strong>{path.join(' → ')}</strong>.</> : 'Position 1 still cannot reach position 9 in three layers.'}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- section 3 */

const records = { query: [1, 3], keys: [[1, 2], [2, 1], [1, 1]], values: [[1, -1], [0, 2], [3, 1]] };
export function MemoryLab() {
  const [memory, setMemory] = useState(records), [what, setWhat] = useState('query');
  const read = sparseFeatureMemory(memory.query, memory.keys, memory.values), start = sparseFeatureMemory(records.query, records.keys, records.values);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), i = Number(what);
  return <FlowLab id="sla-memory" label="Which edits change the stored memory?">
    <MemoryDrawing label="Three records are added into S and z, and one query reads them" {...memory} mark={what === 'query' ? 'query' : i} read={read} />
    <FlowControls>
      <FlowChoice label="Change" options={[['query', 'the query'], ['0', 'record 0'], ['1', 'record 1'], ['2', 'record 2']]} value={what} onChange={setWhat} />
      {what === 'query' ? [0, 1].map(d => <FlowSlider key={`q${d}`} name={`Query feature ${d}`} value={memory.query[d]} min={0} max={4} step={1} onChange={value => setMemory({ ...memory, query: replace(memory.query, d, value) })} />)
        : <>{[0, 1].map(d => <FlowSlider key={`k${d}`} name={`Key feature ${d}`} value={memory.keys[i][d]} min={0} max={4} step={1} onChange={value => setMemory({ ...memory, keys: edit(memory.keys, i, d, value) })} />)}
          {[0, 1].map(d => <FlowSlider key={`v${d}`} name={`Message coordinate ${d}`} value={memory.values[i][d]} min={-4} max={4} step={1} onChange={value => setMemory({ ...memory, values: edit(memory.values, i, d, value) })} />)}</>}
    </FlowControls>
    <FlowReadout>S {same(read.matrix, start.matrix) ? 'is as it began' : <strong>has changed</strong>}; z {same(read.normalizer, start.normalizer) ? 'is as it began' : <strong>has changed</strong>}. {read.output ? <>The answer is <strong>{vec(read.output)}</strong>; it began as {vec(start.output)}.</> : 'The query matches nothing, so there is no answer.'}</FlowReadout>
  </FlowLab>;
}

export function EvictionLab() {
  const [kept, setKept] = useState([false, true, true]);
  const on = [0, 1, 2].filter(i => kept[i]);
  const read = sparseFeatureMemory(records.query, on.map(i => records.keys[i]), on.map(i => records.values[i]));
  return <FlowLab id="sla-eviction" label="Take records out of the memory and put them back">
    <MemoryDrawing label={`The memory holds ${on.length ? `records ${on.join(', ')}` : 'no records'}`} {...records} kept={kept} read={read} />
    <FlowControls>{[0, 1, 2].map(i => <button key={i} type="button" aria-pressed={kept[i]} onClick={() => setKept(replace(kept, i, !kept[i]))}>{kept[i] ? `Remove record ${i}` : `Add record ${i}`}</button>)}</FlowControls>
    <FlowReadout>{read.output ? <>With {on.length} {on.length === 1 ? 'record' : 'records'} in memory the answer is <strong>{vec(read.output)}</strong>.</> : 'The memory is empty. S and z are all zero, and the answer is undefined.'}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- section 4 */

function SharesDrawing({ read, receiver }) {
  return <Canvas label={`Exact shares and sampled shares of receiver ${receiver} over four sources`} max={360} height={152}>
    {E => { const W = E - 64; return <g>
      <T x={18} y={12} a="start">share of each source</T>
      {[0, 1, 2, 3].map(j => { const y = 20 + j * 32, on = j <= receiver, a = read.exactWeights[receiver][j], b = read.weights[receiver]?.[j] ?? 0; return <g key={j}>
        <T x={4} y={y + 16} a="start" c={on ? ink.text : ink.muted}>{j}</T>
        {on ? <><R x={18} y={y + 1} w={Math.max(0.6, W * a)} h={10} r={0} c={ink.neutral} /><R x={18} y={y + 13} w={Math.max(0.6, W * b)} h={10} r={0} c={ink.computed} fill={ink.computed} o={0.7} />
          <T x={E} y={y + 10} a="end">{a.toFixed(3)}</T><T x={E} y={y + 23} a="end" c={ink.computed}>{b.toFixed(3)}</T></> : <T x={18} y={y + 16} a="start" c={ink.muted}>future source</T>}
      </g>; })}
    </g>; }}
  </Canvas>;
}
const sharesKey = [{ name: 'exact softmax share', shape: 'square', c: ink.neutral, hollow: true }, { name: 'share from sampled features', shape: 'square', c: ink.computed }];

export function FeatureCountLab() {
  const [features, setFeatures] = useState(8), [receiver, setReceiver] = useState(3);
  const { query, keys, values, projections } = data.random, read = randomFeatureRead(query, keys, values, projections.slice(0, features));
  return <FlowLab id="sla-features" label="More features from the same fixed draw">
    <SharesDrawing read={read} receiver={receiver} />
    <FlowControls>
      <FlowSlider name="Sampled features" value={features} min={4} max={64} step={4} onChange={setFeatures} />
      <FlowChoice label="Receiver" options={ids(4)} value={receiver} onChange={setReceiver} />
    </FlowControls>
    <FlowReadout>Exact answer {vec(read.exact[receiver])}; sampled answer <strong>{vec(read.output[receiver])}</strong>. Over all four receivers the relative error is <strong>{num(read.relativeError)}</strong>.</FlowReadout>
    <Key items={sharesKey} />
  </FlowLab>;
}

export function SampledEditLab() {
  const [state, setState] = useState(() => ({ q: data.random.query[3], k: data.random.keys, v: data.random.values })), [what, setWhat] = useState('q'), [source, setSource] = useState(1);
  const read = randomFeatureRead(replace(data.random.query, 3, state.q), state.k, state.v, data.random.projections.slice(0, 16));
  const row = what === 'q' ? state.q : state[what][source];
  const set = (d, value) => setState({ ...state, [what]: what === 'q' ? replace(state.q, d, value) : edit(state[what], source, d, value) });
  return <FlowLab id="sla-sampled-edit" label="Change the query, a key or a message while the draw stays fixed">
    <SharesDrawing read={read} receiver={3} />
    <FlowControls>
      <FlowChoice label="Change" options={[['q', 'the query'], ['k', 'a key'], ['v', 'a message']]} value={what} onChange={setWhat} />
      {what !== 'q' && <FlowChoice label="Source" options={ids(4)} value={source} onChange={setSource} />}
      {[0, 1].map(d => <FlowSlider key={d} name={`Coordinate ${d}`} value={row[d]} min={-2} max={3} step={0.1} format={two} onChange={value => set(d, value)} />)}
    </FlowControls>
    <FlowReadout>Exact answer {vec(read.exact[3])}; sampled answer <strong>{read.output[3] ? vec(read.output[3]) : 'undefined, because every match rounds to 0'}</strong>.</FlowReadout>
    <Key items={sharesKey} />
  </FlowLab>;
}

/* ---------------------------------------------------------------- section 5 */

export function LeakLab() {
  const [values, setValues] = useState([4, -2, 3, 8]), [mix, setMix] = useState([0.25, 0.5, 0, 0.25]), [t, setT] = useState(1), [i, setI] = useState(3);
  const read = projectedRead(values, mix, t);
  return <FlowLab id="sla-leak" label="Which summary contains records from after the query?">
    <Canvas label={`Four messages, their coefficients and products; one bracket spans every record and one spans records 0 to ${t}`} height={172}>
      {E => { const x = (E - 236) / 2, at = j => x + 52 + j * 46; return <g>
        <T x={x} y={12} a="start">record</T>
        {values.map((_, j) => <T key={j} x={at(j) + 22} y={12} b={j === i} c={j === i ? ink.text : ink.muted}>{j}</T>)}
        {[['message', values, ink.input], ['mix', mix, ink.param], ['product', read.contributions, ink.computed]].map(([name, row, c], r) => <g key={name}><T x={x} y={31 + r * 22} a="start" c={c}>{name}</T>{row.map((v, j) => <Cells key={j} x={at(j)} y={18 + r * 22} w={44} rows={[[num(v, 2)]]} c={j > t ? ink.axis : c} dash={j > t ? '3 3' : undefined} />)}</g>)}
        <L plain c={ink.computed} sw={2} p={[[at(0), 88], [at(0), 94], [at(t) + 44, 94], [at(t) + 44, 88]]} />
        <T x={at(0)} y={110} a="start" c={ink.computed}>prefix summary {num(read.prefix, 2)}</T>
        <L plain c={ink.param} sw={2} p={[[at(0), 122], [at(0), 128], [at(3) + 44, 128], [at(3) + 44, 122]]} />
        <T x={at(0)} y={144} a="start" c={ink.param}>full summary {num(read.full, 2)}</T>
        <T x={at(0)} y={166} a="start" c={ink.muted}>{t < 3 ? 'dashed: after the query' : 'no record is later'}</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Query position" value={t} min={0} max={3} step={1} onChange={setT} />
      <FlowChoice label="Record to change" options={ids(4)} value={i} onChange={setI} />
      <FlowSlider name="Its message" value={values[i]} min={-9} max={9} step={1} onChange={value => setValues(replace(values, i, value))} />
      <FlowSlider name="Its coefficient" value={mix[i]} min={-2} max={2} step={0.25} onChange={value => setMix(replace(mix, i, value))} />
    </FlowControls>
    <FlowReadout>At position {t} the full summary is <strong>{num(read.full, 2)}</strong> and the prefix summary is <strong>{num(read.prefix, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- section 6 */

const layouts = { clustered: (r, c) => (r < 4 ? c === r % 2 : c === 4 + (r % 2)), diagonal: (r, c) => r === c, scattered: (r, c) => c === (2 * r) % 8, empty: () => false };
const layout = name => Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => layouts[name](r, c)));
export function TileLab() {
  const [mask, setMask] = useState(() => layout('diagonal')), [name, setName] = useState('diagonal'), [size, setSize] = useState(2), [row, setRow] = useState(0), [column, setColumn] = useState(1);
  const count = blockOccupancy(mask, size), eight = [0, 1, 2, 3, 4, 5, 6, 7];
  const toggle = (r, c) => { setName(''); setMask(edit(mask, r, c, !mask[r][c])); }, step = v => Math.min(7, Math.max(0, v));
  const onKey = event => {
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!move && event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (move) { setRow(step(row + move[0])); setColumn(step(column + move[1])); } else toggle(row, column);
  };
  return <FlowLab id="sla-tiles" label="How many tiles do eight connections occupy?">
    <div role="application" tabIndex={0} aria-label={`Mask editor. Arrow keys move the white frame, now at receiver ${row}, source ${column}. Space adds or removes a connection.`} className="sl-mask" onKeyDown={onKey}>
    <Canvas label={`${count.edges} connections in an eight by eight mask occupy ${count.occupied} tiles of ${size} by ${size} cells`} height={214}>
      {E => { const w = 21, x = E / 2 - 62, y = 40; return <g>
        <T x={x + 84} y={12} c={ink.input}>source</T><T x={x - 4} y={32} a="end" c={ink.text}>receiver</T>
        {eight.map(j => <g key={j}><T x={x + (j + 0.5) * w} y={32} c={j === column ? ink.text : ink.muted} b={j === column}>{j}</T><T x={x - 12} y={y + j * w + 14} c={j === row ? ink.text : ink.muted} b={j === row}>{j}</T></g>)}
        {count.tiles.flatMap((tiles, r) => tiles.map((on, c) => on && <R key={`t${r}${c}`} x={x + c * size * w} y={y + r * size * w} w={size * w} h={size * w} r={0} c={ink.param} fill={ink.param} o={0.25} sw={0.5} />))}
        {[...eight, 8].map(j => <g key={j}><L plain c={j % size ? '#34312c' : ink.line} sw={j % size ? 1 : 1.6} p={[[x + j * w, y], [x + j * w, y + 8 * w]]} /><L plain c={j % size ? '#34312c' : ink.line} sw={j % size ? 1 : 1.6} p={[[x, y + j * w], [x + 8 * w, y + j * w]]} /></g>)}
        {mask.flatMap((cells, r) => cells.map((on, c) => on && <Mark key={`m${r}${c}`} x={x + (c + 0.5) * w} y={y + (r + 0.5) * w} c={ink.text} size={4.5} />))}
        <R x={x + column * w} y={y + row * w} w={w} h={w} c={ink.text} sw={2.6} r={0} />
        {mask.flatMap((cells, r) => cells.map((_, c) => <Hit key={`h${r}${c}`} x={x + c * w} y={y + r * w} w={w} onClick={() => { setRow(r); setColumn(c); toggle(r, c); }} />))}
      </g>; }}
    </Canvas>
    </div>
    <FlowControls>
      <FlowChoice label="Layout" options={Object.keys(layouts).map(key => [key, key])} value={name} onChange={key => { setName(key); setMask(layout(key)); }} />
      <FlowChoice label="Tile side" options={[1, 2, 4, 8].map(v => [v, String(v)])} value={size} onChange={setSize} />
    </FlowControls>
    <FlowReadout>{count.edges} {count.edges === 1 ? 'connection lies' : 'connections lie'} in <strong>{count.occupied}</strong> {count.occupied === 1 ? 'tile' : 'tiles'}, which hold {count.candidates} cells.</FlowReadout>
    <Key items={[{ name: 'connection', shape: 'circle', c: ink.text }, { name: 'tile that must be computed', shape: 'square', c: ink.param }]} />
  </FlowLab>;
}

/* ---------------------------------------------------------------- section 8 */

/** The same boxes twice: forward values, then the credit that flows back through them. */
function CircuitPanel({ x, y, title, S, a, z, n, b, o, back }) {
  const c = back ? ink.backward : ink.computed, f = v => num(v, back ? 3 : 2), w = 40;
  const line = (...p) => <L c={back ? ink.backward : ink.line} dash={back ? '5 4' : undefined} p={back ? p.reverse() : p} />;
  return <g>
    <T x={x} y={y + 12} a="start" b c={ink.text}>{title}</T>
    <T x={x + 40} y={y + 32} c={c}>S</T><T x={x + 122} y={y + 32} c={back ? c : ink.input}>query</T><T x={x + 204} y={y + 32} c={c}>z</T>
    <Cells x={x} y={y + 37} w={w} rows={S.map(r => r.map(f))} c={c} /><Cells x={x + 102} y={y + 37} w={w} rows={a.map(v => [f(v)])} c={back ? c : ink.input} /><Cells x={x + 184} y={y + 37} w={w} rows={z.map(v => [f(v)])} c={c} />
    {line([x + 34, y + 75], [x + 34, y + 102])}{line([x + 110, y + 75], [x + 72, y + 102])}{line([x + 134, y + 75], [x + 184, y + 102])}{line([x + 208, y + 75], [x + 208, y + 102])}
    <Cells x={x} y={y + 104} w={w + 4} rows={[n.map(f)]} c={c} /><Cells x={x + 176} y={y + 104} w={48} rows={[[f(b)]]} c={c} />
    <T x={x + 132} y={y + 117}>÷</T>
    {line([x + 44, y + 124], [x + 84, y + 150])}{line([x + 200, y + 124], [x + 152, y + 150])}
    <Cells x={x + 74} y={y + 152} w={w + 4} rows={[o.map(f)]} c={c} sw={2.4} /><T x={x + 66} y={y + 165} a="end" c={c}>answer</T>
  </g>;
}
export function GradientLab() {
  const [g, setG] = useState([1, -0.5]);
  const t = sparseQuotientGradient(records.query, records.keys, records.values, g), r = t.read;
  return <FlowLab id="sla-gradient" label="Send credit back through one memory read">
    <Canvas label="One memory read forward, and the same boxes with the credit that flows back to them" max={510} height={E => (E >= 480 ? 174 : 358)}>
      {E => { const wide = E >= 480, x = wide ? 0 : (E - 228) / 2; return <g>
        <CircuitPanel x={x} y={0} title="Forward" S={r.matrix} a={records.query} z={r.normalizer} n={r.numerator} b={r.denominator} o={r.output} />
        <CircuitPanel back x={wide ? E - 228 : x} y={wide ? 0 : 184} title="Credit back" S={t.stateGradient} a={t.queryGradient} z={t.normalizerGradient} n={t.numeratorGradient} b={t.denominatorGradient} o={g} />
      </g>; }}
    </Canvas>
    <FlowControls>{[0, 1].map(d => <FlowSlider key={d} name={`Credit for answer coordinate ${d}`} value={g[d]} min={-2} max={2} step={0.5} onChange={value => setG(replace(g, d, value))} />)}</FlowControls>
    <FlowReadout>The query receives <strong>{vec(t.queryGradient)}</strong>. Record 0 receives <strong>{vec(t.keyGradients[0])}</strong> for its key features and <strong>{vec(t.valueGradients[0])}</strong> for its message.</FlowReadout>
  </FlowLab>;
}

const bytes = v => (v < 1024 ? `${v} B` : v < 2 ** 20 ? `${num(v / 1024, 1)} KiB` : `${num(v / 2 ** 20, 1)} MiB`);
export function BudgetLab() {
  const [power, setPower] = useState(10), [window, setWindow] = useState(5), [m, setM] = useState(8);
  const length = 2 ** power, kept = Math.min(length, window);
  const rows = [['dense', 3 * length * 16 * 4, ink.input], ['window', 3 * kept * 16 * 4, ink.param], ['feature memory', 3 * m * 9 * 4, ink.computed]];
  const pairs = { dense: length * (length + 1) / 2, window: kept * (kept + 1) / 2 + (length - kept) * kept };
  return <FlowLab id="sla-budget" label="What must stay in memory as the sequence grows?">
    <Canvas label={`Stored bytes for ${length} positions: ${rows.map(([name, v]) => `${name} ${bytes(v)}`).join(', ')}`} max={420} height={146}>
      {E => <g>
        {rows.map(([name, v, c], i) => <g key={name}><T x={0} y={14 + i * 40} a="start" c={c}>{name}</T><T x={E} y={14 + i * 40} a="end" c={ink.text} b>{bytes(v)}</T>
          {[0, 1, 2, 3, 4, 5].map(k => <L key={k} plain c={ink.axis} sw={1} p={[[1 + k * (E - 2) / 5, 18 + i * 40], [1 + k * (E - 2) / 5, 36 + i * 40]]} />)}
          <R x={1} y={20 + i * 40} w={(E - 2) * (Math.log10(v) - 2) / 5} h={14} r={0} c={c} fill={c} o={0.6} /></g>)}
        <T x={0} y={142} a="start" c={ink.muted}>each mark: 10 times more</T>
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Positions L" value={power} min={6} max={15} step={1} format={v => (2 ** v).toLocaleString('en-US')} onChange={setPower} />
      <FlowSlider name="Window W" value={window} min={1} max={64} step={1} onChange={setWindow} />
      <FlowSlider name="Features m" value={m} min={2} max={64} step={1} onChange={setM} />
    </FlowControls>
    <FlowReadout>One head compares <strong>{pairs.dense.toLocaleString('en-US')}</strong> pairs with dense attention and <strong>{pairs.window.toLocaleString('en-US')}</strong> with the window.</FlowReadout>
  </FlowLab>;
}
