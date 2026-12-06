import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Cells, Curve, Figure, Key, L, Mark, Node, Op, Pick, R, T, Table, clubs, fixed, hues, ink, num } from './GtShared.jsx';
import * as m from '../../../data/geometric-graph-models.js';
import examples from '../../../data/geometric-graph-examples.json';

/* Section 8: the karate network, the trained models and the packed graphs. */

const a0 = m.adjacency(34, examples.graph.edges), club = examples.graph.nodes.map(n => n.club), roleOf = i => Object.keys(examples.roles).find(k => examples.roles[k].includes(i));
const order = [...Array(34).keys()].sort((i, j) => club[i] - club[j] || i - j), place = order.reduce((all, id, k) => { all[id] = k; return all; }, []);
const names = { gcn: 'GCN', set: 'no graph', distance: 'distances', walk: 'walks' }, models = Object.entries(names), attentive = models.slice(1);
const shapes = ['circle', 'square', 'triangle'], seedHue = ['#83b4e8', '#f0a0bd', '#efe6cf'], clubNames = ['Mr. Hi', 'the officer'];
const small = v => (v === 0 ? '0' : Math.abs(v) < 0.001 ? v.toExponential(1).replace(/-/g, '−') : num(v));

/* ---------------------------------------------------------------- loading */

const cache = new Map();
const load = file => {
  if (!cache.has(file)) cache.set(file, fetch(`/learn-assets/graph-transformers-geometric-deep-learning/${file}`).then(response => {
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('unavailable');
    return response.json();
  }).catch(error => { cache.delete(file); throw error; }));
  return cache.get(file);
};
/** Loads a file when the lab comes near the screen, and keeps the last drawing while another file loads. */
function WithFile({ id, label, file, children }) {
  const host = useRef(null), [data, setData] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect(); setFailed(false);
      load(file).then(value => live && setData(value), () => live && setFailed(true));
    }, { rootMargin: '900px' });
    observer.observe(host.current);
    return () => { live = false; observer.disconnect(); };
  }, [file, attempt]);
  return <div ref={host}><FlowLab id={id} label={label}>
    {failed ? <><FlowReadout>The saved model could not load.</FlowReadout><FlowControls><button type="button" onClick={() => setAttempt(v => v + 1)}>Try again</button></FlowControls></>
      : data ? children(data) : <FlowReadout>Loading the saved model…</FlowReadout>}
  </FlowLab></div>;
}

/* ------------------------------------------------------------ the network */

const spot = (E, i, r = 105) => { const t = -Math.PI / 2 + 2 * Math.PI * (place[i] + 0.5) / 34; return [E / 2 + r * Math.cos(t), 118 + r * Math.sin(t)]; };
/** All people on a circle, sorted by club. Lines run inside the circle, so they never cross a number. */
function Ring({ label, lines, chosen = [] }) {
  return <Canvas label={label} height={236}>{E => <g>
    {lines.map(([i, j, sw, c, o]) => <Curve key={`${i}-${j}`} from={spot(E, i, 94)} to={spot(E, j, 94)} pull={spot(E, i, 0)} c={c} sw={sw} o={o} />)}
    {order.map(i => { const [x, y] = spot(E, i), role = roleOf(i); return <Node key={i} x={x} y={y} r={9} c={chosen.includes(i) ? ink.text : clubs[club[i]]} sw={chosen.includes(i) ? 3.6 : role === 'fit' ? 3 : 1}>{i}</Node>; })}
  </g>}</Canvas>;
}
export function NetworkFigure() {
  return <Figure id="gt-network">
    <Ring label="The 34 club members on a circle, with their 78 ties. Most ties stay inside one of the two later clubs" lines={examples.graph.edges.map(([i, j]) => [i, j, 1, club[i] === club[j] ? clubs[club[i]] : ink.text, 0.65])} />
    <Key items={[{ name: 'joined Mr. Hi', shape: 'circle', c: clubs[0], hollow: true }, { name: 'joined the officer', shape: 'circle', c: clubs[1], hollow: true }, { name: 'tie between the groups', line: true, c: ink.text }, { name: 'thick ring: one of the ten labels used for training', shape: 'circle', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/** Widths drawn to scale: one row per person, one column per number. */
export function PipelineFigure() {
  const stages = [[3, 'features', ink.input], [16, 'first map', ink.computed], [16, 'block 1', ink.computed], [16, 'block 2', ink.computed], [2, 'scores', ink.computed]];
  return <Figure id="gt-pipeline">
    <Canvas label="34 rows of 3 features become 34 rows of 16 numbers, pass two transformer blocks and end as 34 rows of 2 scores" height={122}>
      {E => { const x = (E - 236) / 2 + 6, left = [0, 36, 90, 144, 206]; return <g>{stages.map(([w, name, c], k) => { const dx = x + left[k], width = w * 2.2, mid = dx + width / 2; return <g key={name}>
        <T x={mid} y={12} c={ink.text}>{w}</T><R x={dx} y={18} w={width} h={74.8} r={0} c={c} fill={c} o={0.16} />{Array.from({ length: w - 1 }, (_, i) => <L key={i} plain sw={0.5} c={c} p={[[dx + (i + 1) * 2.2, 18], [dx + (i + 1) * 2.2, 92.8]]} />)}
        {k < 4 && <L p={[[dx + width + 2, 55], [x + left[k + 1] - 2, 55]]} />}<T x={k === 0 ? x - 6 : k === 4 ? x + 230 : mid} y={k === 1 ? 119 : 106} a={k === 0 ? 'start' : k === 4 ? 'end' : 'middle'} c={c}>{name}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ results */

export function ResultsFigure() {
  return <Figure id="gt-results">
    <Canvas label={`Correct answers of 18 test members: ${examples.summary.map(r => `${names[r.kind]} ${r.correct.assessment}`).join(', ')}`} max={420} height={176}>
      {E => { const px = v => 72 + v / 18 * (E - 82); return <g>
        {[0, 6, 12, 18].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[px(v), 22], [px(v), 140]]} /><T x={px(v)} y={155} c={ink.muted}>{v}</T></g>)}<T x={px(9)} y={171} c={ink.muted}>correct of 18</T>
        <L plain c={ink.text} dash="4 4" p={[[px(9), 18], [px(9), 140]]} /><T x={px(9)} y={12} c={ink.text}>guess</T><L plain c={ink.param} dash="4 4" p={[[px(16), 18], [px(16), 140]]} /><T x={px(16)} y={12} c={ink.param}>ties</T>
        {models.map(([kind, name], k) => <g key={kind}><T x={0} y={44 + k * 29} a="start">{name}</T>{examples.summary.filter(r => r.kind === kind).map((r, s) => <Mark key={s} x={px(r.correct.assessment)} y={32 + k * 29 + s * 8} shape={shapes[s]} c={seedHue[s]} size={3.2} />)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[11, 29, 47].map((seed, s) => ({ name: `run with seed ${seed}`, shape: shapes[s], c: seedHue[s] }))} />
  </Figure>;
}
export function RunsTable() {
  return <Table caption="Correct answers in all twelve runs" headings={['Model', 'Seed', 'Parameters', 'Training, of 10', 'Validation, of 6', 'Test, of 18']} rows={examples.summary.map(r => [names[r.kind], r.seed, r.parameters.toLocaleString('en-US'), r.correct.fit, r.correct.development, r.correct.assessment])} />;
}

export function LossLab() {
  const [kind, setKind] = useState('distance'), runs = examples.summary.filter(r => r.kind === kind);
  return <FlowLab id="gt-loss" label="How far does the training loss fall?">
    <Canvas label={`Training loss of three runs after ${runs[0].history.map(h => h.epoch).join(', ')} epochs`} max={420} height={168}>
      {E => { const px = e => 42 + Math.log(e) / Math.log(300) * (E - 56), py = v => 22 - Math.log10(v) / 5 * 108; return <g>
        <T x={0} y={12} a="start">training loss</T>{[0, 1, 2, 3, 4, 5].map(k => <g key={k}><L plain c="#2b2824" sw={1} p={[[34, py(10 ** -k)], [E - 14, py(10 ** -k)]]} /><T x={30} y={py(10 ** -k) + 3.6} a="end" c={ink.muted}>{k ? `10${['', '⁻¹', '⁻²', '⁻³', '⁻⁴', '⁻⁵'][k]}` : '1'}</T></g>)}
        {[1, 10, 50, 100, 300].map(e => <T key={e} x={px(e)} y={146} c={ink.muted}>{e}</T>)}<T x={E / 2} y={163} c={ink.muted}>training steps</T>
        {runs.map((r, s) => <g key={r.seed}><L plain c={seedHue[s]} p={r.history.map(h => [px(h.epoch), py(h.pre_update_fit_loss)])} />{r.history.map(h => <Mark key={h.epoch} x={px(h.epoch)} y={py(h.pre_update_fit_loss)} shape={shapes[s]} c={seedHue[s]} size={3.4} />)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Model" options={models} value={kind} onChange={setKind} /></FlowControls>
    <Key items={runs.map((r, s) => ({ name: `seed ${r.seed}: ends at ${r.history.at(-1).pre_update_fit_loss.toFixed(r.history.at(-1).pre_update_fit_loss < 0.01 ? 6 : 3)}`, shape: shapes[s], c: seedHue[s] }))} />
  </FlowLab>;
}

export function MemberLab() {
  const [k, setK] = useState(0), [edited, setEdited] = useState(false), id = examples.roles.assessment[k];
  return <WithFile id="gt-member" label="Do twelve runs agree about one club member?" file="recorded-probabilities.json">{runs => <>
    <Canvas label={`The probability that member ${id} joined the officer, in twelve runs`} max={420} height={148}>
      {E => { const px = v => 78 + v * (E - 88); return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={v === 0.5 ? ink.text : '#2b2824'} dash={v === 0.5 ? '4 4' : undefined} sw={1} p={[[px(v), 4], [px(v), 124]]} /><T x={px(v)} y={141} c={ink.muted}>{v}</T></g>)}
        {models.map(([kind, name], r) => <g key={kind}><T x={0} y={22 + r * 30} a="start">{name}</T>{runs.filter(q => q.kind === kind).map((q, s) => <Mark key={s} x={px((edited ? q.edge_removed_probabilities : q.probabilities)[id][1])} y={10 + r * 30 + s * 8} shape={shapes[s]} c={seedHue[s]} size={3.2} />)}</g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Test member" value={k} min={0} max={17} step={1} format={i => examples.roles.assessment[i]} onChange={setK} /><FlowChoice label="Tie 0–1" options={[[false, 'present'], [true, 'removed']]} value={edited} onChange={setEdited} /></FlowControls>
    <FlowReadout>Member {id} joined <strong>{clubNames[club[id]]}</strong>. The marks show the probability of the officer’s club.</FlowReadout>
  </>}</WithFile>;
}

/* ------------------------------------------------------------ inside a saved model */

const useRun = model => useMemo(() => m.inferGraphTransformer(model, examples.features, a0), [model]);
const layers = [[0, 'first'], [1, 'second']], heads = [[0, '0'], [1, '1']];

export function AttentionLab() {
  const [kind, setKind] = useState('distance'), [layer, setLayer] = useState(1), [head, setHead] = useState(0), [i, setI] = useState(19);
  return <WithFile id="gt-attention" label="Whom does one member listen to?" file={`${kind}-11.json`}>{model => <Listen model={model} layer={layer} head={head} i={i}>
    <FlowSlider name="Listening member" value={i} min={0} max={33} step={1} onChange={setI} />
    <FlowChoice label="Head" options={heads} value={head} onChange={setHead} /><FlowChoice label="Block" options={layers} value={layer} onChange={setLayer} /><FlowChoice label="Model" options={attentive} value={kind} onChange={setKind} />
  </Listen>}</WithFile>;
}
function Listen({ model, layer, head, i, children }) {
  const run = useRun(model), w = run.trace[layer].weights[head][i], top = w.map((v, j) => [v, j]).sort((p, q) => q[0] - p[0]).slice(0, 3);
  return <>
    <Ring label={`Member ${i} listens most to ${top.map(([, j]) => j).join(', ')}`} chosen={[i]} lines={w.flatMap((v, j) => (j === i ? [] : [[j, i, Math.max(0.4, 36 * v), ink.computed, 0.75]]))} />
    <FlowControls>{children}</FlowControls>
    <FlowReadout>Largest weights: {top.map(([v, j], k) => <span key={j}>{k ? ', ' : ''}{j === i ? 'itself' : `member ${j}`} (<strong>{fixed(v, 3)}</strong>)</span>)}. Equal weights would be 0.029.</FlowReadout>
  </>;
}

const learned = [[0.162, 0.181, -0.335, 0.109, 0.098, 0.101], [-0.282, -0.491, 0.543, -0.3, -0.046, 0.236]];
export function LearnedBiasFigure() {
  return <Figure id="gt-learned-bias">
    <Canvas label={`Learned distance biases. Head 0: ${learned[0].join(', ')}. Head 1: ${learned[1].join(', ')}`} max={420} height={228}>
      {E => { const w = (E - 8) / 6; return <g>{learned.map((row, k) => { const y0 = 58 + k * 94; return <g key={k}><T x={0} y={12 + k * 98} a="start" c={ink.text}>head {k}</T><L plain c={ink.axis} p={[[0, y0], [E, y0]]} />
        {row.map((v, d) => <g key={d}><R x={4 + d * w + w / 2 - 9} y={v > 0 ? y0 - 44 * v : y0} w={18} h={44 * Math.abs(v)} r={0} c={v > 0 ? ink.param : hues[0]} fill={v > 0 ? ink.param : hues[0]} o={0.6} /><T x={4 + (d + 0.5) * w} y={v > 0 ? y0 - 44 * v - 5 : y0 + 44 * -v + 13}>{fixed(v, 2)}</T></g>)}</g>; })}
        {[0, 1, 2, 3, 4, 5].map(d => <T key={d} x={4 + (d + 0.5) * w} y={208} c={ink.muted}>{d}</T>)}<T x={E / 2} y={224} c={ink.muted}>steps between the two members</T></g>; }}
    </Canvas>
  </Figure>;
}

export function ScoreLab() {
  const [i, setI] = useState(19), [j, setJ] = useState(33), [head, setHead] = useState(0);
  return <WithFile id="gt-score" label="Where does one attention weight come from?" file="distance-11.json">{model => <Score model={model} i={i} j={j} head={head}>
    <FlowSlider name="Listening member" value={i} min={0} max={33} step={1} onChange={setI} /><FlowSlider name="Member listened to" value={j} min={0} max={33} step={1} onChange={setJ} /><FlowChoice label="Head" options={heads} value={head} onChange={setHead} />
  </Score>}</WithFile>;
}
function Score({ model, i, j, head, children }) {
  const run = useRun(model), t = run.trace[1], products = Array.from({ length: 8 }, (_, c) => t.q[i][8 * head + c] * t.k[j][8 * head + c]), match = m.sum(products) / Math.sqrt(8), d = run.structure.distances[i][j], bias = model.state['bias.weight'][d][head], top = Math.max(0.5, ...products.map(Math.abs));
  return <>
    <Canvas label={`Eight products add up to the match ${num(match)}; the bias for ${d} steps is ${num(bias)}; the weight is ${num(t.weights[head][i][j])}`} max={420} height={148}>
      {E => { const w = (E - 4) / 8; return <g><T x={0} y={12} a="start" c={ink.computed}>eight products of query and key</T><L plain c={ink.axis} p={[[0, 80], [E, 80]]} />
        {products.map((v, c) => <g key={c}><R x={2 + c * w + w / 2 - 8} y={v > 0 ? 80 - 40 * v / top : 80} w={16} h={40 * Math.abs(v) / top} r={0} c={v > 0 ? ink.param : hues[0]} fill={v > 0 ? ink.param : hues[0]} o={0.6} /><T x={2 + (c + 0.5) * w} y={v > 0 ? 80 - 40 * v / top - 4 : 80 + 40 * -v / top + 12}>{fixed(v, 1)}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls>{children}</FlowControls>
    <FlowReadout>The sum divided by √8 is the match, {num(match)}. The members are {d} {d === 1 ? 'step' : 'steps'} apart, which adds the bias {num(bias)}. After softmax over all 34 members, the weight is <strong>{num(t.weights[head][i][j], 4)}</strong>.</FlowReadout>
  </>;
}

export function MapLab() {
  const [layer, setLayer] = useState(1), [head, setHead] = useState(0), [i, setI] = useState(19);
  return <WithFile id="gt-map" label="What does the whole attention table look like?" file="distance-11.json">{model => <WeightMap model={model} layer={layer} head={head} i={i}>
    <FlowSlider name="Outlined row: member" value={i} min={0} max={33} step={1} onChange={setI} /><FlowChoice label="Head" options={heads} value={head} onChange={setHead} /><FlowChoice label="Block" options={layers} value={layer} onChange={setLayer} />
  </WeightMap>}</WithFile>;
}
function WeightMap({ model, layer, head, i, children }) {
  const w = useRun(model).trace[layer].weights[head], top = Math.max(...w.flat());
  const cells = useMemo(() => order.flatMap((r, y) => order.map((c, x) => [x, y, w[r][c] / top])), [w, top]);
  return <>
    <Canvas label={`34 by 34 attention weights, sorted by club; the brightest cell is ${num(top)}`} height={238}>
      {E => { const s = 6.4, x0 = (E - 34 * s) / 2; return <g><T x={E / 2} y={12} c={ink.muted}>listened to</T>
        {cells.map(([x, y, o]) => <R key={`${x}-${y}`} x={x0 + x * s} y={18 + y * s} w={s} h={s} r={0} sw={0.3} c="#24211d" fill={ink.computed} o={o} />)}
        <R x={x0 - 1} y={17 + place[i] * s} w={34 * s + 2} h={s + 2} r={0} c={ink.text} sw={2} />{[0, 1].map(k => <R key={k} x={x0 - 9} y={18 + k * 17 * s + 1} w={4} h={17 * s - 2} r={0} c={clubs[k]} fill={clubs[k]} />)}</g>; }}
    </Canvas>
    <FlowControls>{children}</FlowControls>
    <FlowReadout>The strongest cell has weight <strong>{num(top)}</strong>; an empty cell is close to 0. Members are sorted by club: Mr. Hi’s first (blue), then the officer’s (amber).</FlowReadout>
  </>;
}

function Predictions({ label, before, after, chosen }) {
  return <Canvas label={label} max={420} height={160}>{E => { const px = i => 22 + (place[i] + 0.5) * (E - 26) / 34, py = p => 126 - 104 * p; return <g>
    <T x={0} y={12} a="start">probability of the officer’s club</T>{[0, 0.5, 1].map(v => <g key={v}><L plain c={v === 0.5 ? ink.text : '#2b2824'} dash={v === 0.5 ? '4 4' : undefined} sw={1} p={[[22, py(v)], [E, py(v)]]} /><T x={18} y={py(v) + 3.6} a="end" c={ink.muted}>{v ? String(v).replace('0.', '.') : 0}</T></g>)}
    {order.map(i => Math.abs(before[i][1] - after[i][1]) > 0.004 && <L key={`l${i}`} plain c={ink.muted} sw={1.4} p={[[px(i), py(before[i][1])], [px(i), py(after[i][1])]]} />)}
    {order.map(i => <C key={i} x={px(i)} y={py(after[i][1])} r={i === chosen ? 4.4 : 2.8} c={i === chosen ? ink.text : clubs[club[i]]} fill={clubs[club[i]]} sw={i === chosen ? 2 : 1} />)}
    <T x={px(order[8])} y={154} c={clubs[0]}>Mr. Hi</T><T x={px(order[25])} y={154} c={clubs[1]}>officer</T>
  </g>; }}</Canvas>;
}
const chance = p => (p > 0.9999 ? 'over 0.9999' : p < 0.0001 ? 'under 0.0001' : num(p, 4));
const biggest = (before, after) => before.reduce((best, p, i) => (Math.abs(p[1] - after[i][1]) > Math.abs(before[best][1] - after[best][1]) ? i : best), 0);
function Outcome({ before, after }) {
  const i = biggest(before, after), change = Math.abs(before[i][1] - after[i][1]);
  return change < 1e-9 ? <>No prediction changes.</> : <>Largest change: member {i}, from {chance(before[i][1])} to <strong>{chance(after[i][1])}</strong>.</>;
}

export function FeatureLab() {
  const [kind, setKind] = useState('distance'), [i, setI] = useState(2), [channel, setChannel] = useState(1), [shift, setShift] = useState(0.5);
  return <WithFile id="gt-feature" label="What happens when one member's feature changes?" file={`${kind}-11.json`}>{model => <FeatureRun model={model} i={i} channel={channel} shift={shift}>
    <FlowSlider name="Member" value={i} min={0} max={33} step={1} onChange={setI} /><FlowSlider name="Add to the feature" value={shift} min={-2} max={2} step={0.25} onChange={setShift} />
    <FlowChoice label="Feature" options={[[0, 'constant'], [1, 'number of ties'], [2, 'clustering']]} value={channel} onChange={setChannel} /><FlowChoice label="Model" options={models} value={kind} onChange={setKind} />
  </FeatureRun>}</WithFile>;
}
function FeatureRun({ model, i, channel, shift, children }) {
  const before = useRun(model).probabilities, after = useMemo(() => m.inferGraphTransformer(model, examples.features.map((r, n) => r.map((v, c) => (n === i && c === channel ? v + shift : v))), a0).probabilities, [model, i, channel, shift]);
  return <><Predictions label="Predictions for all members after the feature change" before={before} after={after} chosen={i} /><FlowControls>{children}</FlowControls><FlowReadout><Outcome before={before} after={after} /></FlowReadout></>;
}

const ties = [...examples.graph.edges.map(([u, v], k) => [String(k), `${u}–${v}`]), ['all', 'all ties']];
export function TieLab() {
  const [kind, setKind] = useState('distance'), [tie, setTie] = useState('0'), [fresh, setFresh] = useState(false);
  return <WithFile id="gt-tie" label="Which model notices a missing tie?" file={`${kind}-11.json`}>{model => <TieRun model={model} tie={tie} fresh={fresh}>
    <Pick label="Remove the tie" value={tie} options={ties} onChange={setTie} /><FlowChoice label="Member features" options={[[false, 'keep'], [true, 'recompute']]} value={fresh} onChange={setFresh} /><FlowChoice label="Model" options={models} value={kind} onChange={setKind} />
  </TieRun>}</WithFile>;
}
function TieRun({ model, tie, fresh, children }) {
  const before = useRun(model).probabilities, after = useMemo(() => { const a = tie === 'all' ? m.zeros(34) : m.adjacency(34, examples.graph.edges.filter((_, k) => k !== Number(tie))); return m.inferGraphTransformer(model, fresh ? m.scalarFeatures(a) : examples.features, a).probabilities; }, [model, tie, fresh]);
  return <><Predictions label="Predictions for all members after the tie is removed" before={before} after={after} chosen={biggest(before, after)} /><FlowControls>{children}</FlowControls><FlowReadout><Outcome before={before} after={after} /></FlowReadout></>;
}

/* ------------------------------------------------------------ packed graphs */

const pack = examples.gps, gps = (value, merged) => m.gpsForward(pack.features.map((r, i) => r.map((v, c) => (i === 3 && c === 0 ? value : v))), pack.edges, merged ? Array(6).fill(0) : pack.batch, pack.state).output;
export function PackLab() {
  const [value, setValue] = useState(2), [merged, setMerged] = useState(false), before = gps(0.3, merged), after = gps(value, merged);
  const change = before.map((r, i) => m.maximumError(r, after[i]));
  return <FlowLab id="gt-pack" label="Can one graph influence another in the same batch?">
    <Canvas label={`Allowed pairs of six packed nodes; changes ${change.map(v => num(v, 2)).join(', ')}`} height={164}>
      {E => { const x = (E - 236) / 2, s = 20; return <g><T x={x + 88} y={12} c={ink.text}>may read</T><T x={x + 236} y={12} a="end" c={ink.computed}>change</T>
        {pack.batch.map((g, i) => <g key={i}><Node x={x + 12} y={49 + i * s} r={8} c={hues[g]} sw={i === 3 ? 3.4 : 1.6}>{i}</Node><T x={x + 38 + i * s} y={31} c={hues[g]}>{i}</T>
          {pack.batch.map((k, j) => { const on = merged || g === k; return <R key={j} x={x + 28 + j * s} y={39 + i * s} w={s} h={s} r={0} sw={1} c={ink.axis} fill={on ? (g === k ? hues[g] : ink.text) : ink.fill} o={on ? 0.5 : 1} />; })}
          <T x={x + 236} y={53 + i * s} a="end" c={change[i] > 1e-9 ? ink.text : ink.muted} b={change[i] > 1e-9}>{change[i] > 1e-9 ? small(change[i]) : 'none'}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="First feature of node 3" value={value} min={-4} max={4} step={0.5} onChange={setValue} /><FlowChoice label="Graph numbers" options={[[false, 'given'], [true, 'left out']]} value={merged} onChange={setMerged} /></FlowControls>
    <FlowReadout>{merged ? 'Without graph numbers, all six nodes count as one graph, and every output reacts.' : 'Only nodes 3 and 4 react. They form the second graph.'}</FlowReadout>
  </FlowLab>;
}

export function SumLab() {
  const [i, setI] = useState(4), [c, setC] = useState(0), r = m.gpsForward(pack.features, pack.edges, pack.batch, pack.state), x = pack.features[i][c], l = r.local[i][c], g = r.global[i][c], h = r.combined[i][c], f = r.output[i][c] - h, n = v => num(v, 2);
  return <FlowLab id="gt-sum" label="How many copies of the input reach the sum?">
    <Canvas label={`Input ${n(x)}; local step ${n(l)}; attention ${n(g)}; sum ${n(h)}; output ${n(r.output[i][c])}`} height={258}>
      {E => { const a = (E - 236) / 2, q = a + 118; return <g>
        <T x={q + 30} y={21} a="start" c={ink.input}>input x</T><Cells x={q - 22} y={8} w={44} rows={[[n(x)]]} c={ink.input} />
        {[[a + 62, 'edges only', l, -1], [a + 174, 'all nodes', g, 1]].map(([cx, name, v, side]) => <g key={name}>
          <L p={[[q + side * 10, 27], [cx, 52]]} /><C x={cx} y={56} r={2} c={ink.text} fill={ink.text} /><L p={[[cx, 56], [cx, 72]]} /><R x={cx - 36} y={74} w={72} h={20} c={ink.text} /><T x={cx} y={87.6} c={ink.text}>{name}</T>
          <L p={[[cx, 95], [cx, 106]]} /><Cells x={cx - 22} y={108} w={44} rows={[[n(v)]]} /><L p={[[cx, 127], [cx, 138]]} /><Op x={cx} y={147}>+</Op>
          <L c={ink.text} p={[[cx, 56], [cx + side * 50, 56], [cx + side * 50, 147], [cx + side * 10, 147]]} /><L p={[[cx - side * 7, 153], [q + side * 10, 174]]} /></g>)}
        <Op x={q} y={178}>+</Op><T x={q + 14} y={182} a="start" c={ink.text}>sum: {n(h)}</T><L p={[[q, 187], [q, 206]]} />
        <R x={q - 74} y={208} w={148} h={20} c={ink.param} fill={ink.param} o={0.14} /><T x={q} y={221.6} c={ink.text}>feed-forward: {n(f)}</T><L p={[[q, 229], [q, 238]]} /><T x={q} y={252} c={ink.computed}>output {n(h)} + {n(f)[0] === '−' ? `(${n(f)})` : n(f)} = {n(r.output[i][c])}</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Node" options={[0, 1, 2, 3, 4, 5].map(k => [k, String(k)])} value={i} onChange={setI} /><FlowChoice label="Feature" options={[0, 1, 2, 3].map(k => [k, String(k + 1)])} value={c} onChange={setC} /></FlowControls>
  </FlowLab>;
}
