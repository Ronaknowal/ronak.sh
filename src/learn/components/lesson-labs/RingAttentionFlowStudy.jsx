import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, ink, num, owners, tiny, vec } from './RingAttentionFlowShared.jsx';
import * as m from '../../data/ring-attention-models.js';
import examples from '../../data/ring-attention-examples.json';

/* Labs of section 10: one saved hand-movement classifier, run whole and in parts. */

const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
const paths = examples.real.map(e => ({ source: e.source, label: e.label, points: e.points }));
/** Corner of the half-unit window each path is drawn in. */
const corner = [[0.3, 0.05], [0.2, 0.45]];
const pathOptions = paths.map((p, i) => [i, `recording ${p.source}`]);

let saved = null;
const loadModel = () => {
  saved ??= fetch('/learn-assets/ring-attention-sequence-parallelism/movement-attention-model.json')
    .then(response => { if (!response.ok) throw Error('unavailable'); return response.json(); })
    .catch(error => { saved = null; throw error; });
  return saved;
};

/** Loads the saved model when the lab comes near the screen. */
function ModelLab({ id, label, children }) {
  const ref = useRef(null), [near, setNear] = useState(false), [packet, setPacket] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    let active = true; setFailed(false);
    loadModel().then(value => active && setPacket(value), () => active && setFailed(true));
    return () => { active = false; };
  }, [near, attempt]);
  return <div ref={ref}><FlowLab id={id} label={label}>
    {packet ? children(packet) : failed ? <><p role="alert">The saved model could not load.</p><FlowControls><button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button></FlowControls></> : <p role="status">Loading the saved model…</p>}
  </FlowLab></div>;
}

/** The recording measures y downwards, so y = 0 is at the top. */
const place = which => ([x, y]) => [38 + (x - corner[which][0]) * 384, 34 + (y - corner[which][1]) * 384];
function Path({ label, which, points, reference, children }) {
  const at = place(which), [first, last] = [at(points[0]), at(points[44])];
  return <Canvas label={label} height={246}>
    {() => <g>
      <L plain p={[[38, 226], [38, 34], [230, 34]]} c={ink.axis} />
      {[0, 0.2, 0.4].map(v => <g key={v}><T x={38 + v * 384} y={28} c={ink.muted}>{num(corner[which][0] + v, 2)}</T><T x={32} y={(v ? 37.6 : 42) + v * 384} a="end" c={ink.muted}>{num(corner[which][1] + v, 2)}</T></g>)}
      <T x={222} y={28} c={ink.neutral}>x</T><T x={2} y={240} a="start" c={ink.neutral}>y, measured from the top</T>
      {reference && <L plain p={reference.map(at)} c={ink.muted} dash="4 4" sw={1.2} />}
      <L plain p={points.map(at)} c={ink.input} sw={1.8} />
      <Mark x={first[0]} y={first[1]} shape="square" size={4} hollow c={ink.input} /><Mark x={last[0]} y={last[1]} shape="triangle" size={4.6} c={ink.input} />
      {children}
    </g>}
  </Canvas>;
}
const ends = [{ name: 'first point', shape: 'square', hollow: true, c: ink.input }, { name: 'last point', shape: 'triangle', c: ink.input }];

export function HandPathLab() {
  const [which, setWhich] = useState(0), [at, setAt] = useState(34), path = paths[which], point = path.points[at], [cx, cy] = place(which)(point);
  return <FlowLab id="ring-hand-path" label="Follow a recorded hand path">
    <Path label={`The recorded hand path ${path.source}, drawn with y measured from the top`} which={which} points={path.points}><C x={cx} y={cy} r={7} c={ink.text} fill="none" sw={2.4} /></Path>
    <Key items={ends} />
    <FlowControls><FlowChoice label="Show" options={pathOptions} value={which} onChange={setWhich} /><FlowSlider name="Point" value={at} min={0} max={44} step={1} onChange={setAt} /></FlowControls>
    <FlowReadout>Recording {path.source} belongs to class {path.label}. Point <strong>{at}</strong> is at x = {num(point[0], 3)}, y = {num(point[1], 3)}.</FlowReadout>
  </FlowLab>;
}

const linear = (row, weight) => weight.map(w => m.dot(row, w));
export function RowTraceLab() {
  const [at, setAt] = useState(22);
  return <ModelLab id="ring-row-trace" label="Follow one point's numbers through the attention layer">
    {packet => <RowTrace packet={packet} at={at} setAt={setAt} />}
  </ModelLab>;
}
function RowTrace({ packet, at, setAt }) {
  const run = useMemo(() => m.movementInference(paths[0].points, packet), [packet]);
  const joined = run.dense.output.flatMap(head => head[at]), mapped = linear(joined, packet.state_dict['mixer.output.weight']);
  const pair = name => run[name].flatMap(head => head[at]);
  const rows = [['features', run.features[at]], ['query', pair('query')], ['key', pair('key')], ['value', pair('value')], ['what the two heads read', joined], ['after the output map', mapped], ['plus the saved features', mapped.map((v, c) => v + run.features[at][c])]];
  return <>
    <Canvas label={`Seven strips of 24 numbers for point ${at}, from its features to its output`} height={208}>
      {() => <g>{rows.map(([name, values], i) => { const y = 11 + i * 29, most = Math.max(...values.map(Math.abs)); return <g key={name}><T x={0} y={y} a="start">{name}</T>
        {values.map((v, c) => <R key={c} x={1 + c * 9.6 + (i > 0 && i < 5 && c > 11 ? 5 : 0)} y={y + 5} w={8.4} h={10} r={0} sw={0.8} c={ink.axis} fill={v < 0 ? ink.input : ink.param} o={0.1 + 0.9 * Math.abs(v) / most} />)}</g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'positive', shape: 'square', c: ink.param }, { name: 'negative', shape: 'square', c: ink.input }]} />
    <FlowControls><FlowSlider name="Point" value={at} min={0} max={44} step={1} onChange={setAt} /></FlowControls>
    <FlowReadout>Point <strong>{at}</strong> of recording 77 keeps its own row at every step. In each strip the strongest colour marks the largest number.</FlowReadout>
  </>;
}

export function PointAttentionLab() {
  const [state, setState] = useState({ which: 0, query: 34, head: 0, donor: 44 });
  return <ModelLab id="ring-point-attention" label="Which points does one query read">
    {packet => <PointAttention packet={packet} s={state} set={(name, value) => setState(all => ({ ...all, [name]: value }))} />}
  </ModelLab>;
}
function PointAttention({ packet, s, set }) {
  const points = paths[s.which].points, run = useMemo(() => m.movementInference(points, packet), [points, packet]), weights = run.dense.weights[s.head][s.query];
  const mark = i => place(s.which)(points[i]), [qx, qy] = mark(s.query), [dx, dy] = mark(s.donor);
  return <>
    <Path label={`Disks on the hand path show how much query point ${s.query} reads from each point in head ${s.head}`} which={s.which} points={points}>
      {weights.map((w, i) => <C key={i} x={mark(i)[0]} y={mark(i)[1]} r={26 * Math.sqrt(w)} c={ink.computed} fill="none" sw={1.2} />)}
      <C x={qx} y={qy} r={7} c={ink.text} fill="none" sw={2.6} /><Mark x={dx} y={dy} shape="cross" size={7} c={ink.param} />
    </Path>
    <Key items={[{ name: 'query point', shape: 'circle', hollow: true, c: ink.text }, { name: 'weight, as circle area', shape: 'circle', hollow: true, c: ink.computed }, { name: 'point it reads', shape: 'cross', c: ink.param }]} />
    <FlowControls>
      <FlowChoice label="Show" options={pathOptions} value={s.which} onChange={value => set('which', value)} /><FlowChoice label="Head" options={[[0, '0'], [1, '1']]} value={s.head} onChange={value => set('head', value)} />
      <FlowSlider name="Query point" value={s.query} min={0} max={44} step={1} onChange={value => set('query', value)} /><FlowSlider name="Point it reads" value={s.donor} min={0} max={44} step={1} onChange={value => set('donor', value)} />
    </FlowControls>
    <FlowReadout>Query {s.query} gives point {s.donor} a score of {num(run.dense.scores[s.head][s.query][s.donor], 3)} and a weight of <strong>{weights[s.donor] < 1e-4 ? tiny(weights[s.donor]) : weights[s.donor].toFixed(4)}</strong>. All 45 weights add to 1.</FlowReadout>
  </>;
}

/* ------------------------------------------------------------ the same layer, split over owners */

export function ExecutionLab() {
  const [state, setState] = useState({ P: 4, kind: 'contiguous', direction: 1, channel: 0 });
  return <ModelLab id="ring-execution" label="Run the saved layer on one or more owners">
    {packet => <Execution packet={packet} s={state} set={(name, value) => setState(all => ({ ...all, [name]: value }))} />}
  </ModelLab>;
}
function Execution({ packet, s, set }) {
  const ids = m.ownership(45, s.P, s.kind), run = m.movementInference(paths[0].points, packet, ids, s.direction, { head: 0, query: 22 }), trace = run.ring.trace;
  return <>
    <Canvas label={`Each row is one round of ${s.P}. Filled cells are points whose keys query 22 has read; the number is the running answer of the chosen channel`} height={20 + s.P * 20}>
      {() => <g><T x={0} y={11} a="start" c={ink.muted}>points 0 to 44</T><T x={236} y={11} a="end" c={ink.muted}>answer</T>
        {trace.map((t, r) => { const y = 18 + r * 20; return <g key={r}>{times(45, i => { const seen = trace.slice(0, r + 1).some(q => q.ids.includes(i)), now = t.ids.includes(i); return <R key={i} x={i * 3.9 + 0.5} y={y} w={3.2} h={13} r={0} sw={0.6} c={seen ? owners[m.ownerOf(ids, i)] : ink.axis} fill={seen ? owners[m.ownerOf(ids, i)] : 'none'} o={now ? 0.95 : 0.35} />; })}
          <T x={236} y={y + 10.4} a="end" c={r === s.P - 1 ? ink.text : ink.neutral} b={r === s.P - 1}>{t.output[s.channel].toFixed(3).replace('-', '−')}</T></g>; })}</g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Owners" value={s.P} min={1} max={8} step={1} onChange={value => set('P', value)} /><FlowSlider name="Answer channel" value={s.channel} min={0} max={11} step={1} onChange={value => set('channel', value)} />
      <FlowChoice label="Layout" options={[['contiguous', 'runs'], ['striped', 'stripes']]} value={s.kind} onChange={value => set('kind', value)} /><FlowChoice label="Send" options={[[1, 'forward'], [-1, 'back']]} value={s.direction} onChange={value => set('direction', value)} />
    </FlowControls>
    <FlowReadout>Each colour marks one owner’s points, and bright cells have just arrived. After the last round, the answer is <strong>{num(trace.at(-1).output[s.channel], 6)}</strong>; the single-device run gives {num(run.dense.output[0][22][s.channel], 6)}. Over the whole layer the two runs differ by at most {tiny(run.error)}.</FlowReadout>
  </>;
}

/* ------------------------------------------------------------ changing the input instead */

const nudge = which => paths[which].points.map((p, i) => (i === (which ? 9 : 22) ? [Math.min(1, Math.max(0, p[0] + (which ? -0.15 : 0.1))), p[1]] : [...p]));
export function EditPointLab() {
  const [state, setState] = useState({ which: 0, at: 22, points: nudge(0) });
  return <ModelLab id="ring-edit-point" label="Move one recorded point and compare the class probabilities">
    {packet => <EditPoint packet={packet} s={state} setState={setState} />}
  </ModelLab>;
}
function EditPoint({ packet, s, setState }) {
  const original = paths[s.which].points, before = useMemo(() => m.movementInference(original, packet), [original, packet]), after = useMemo(() => m.movementInference(s.points, packet), [s.points, packet]);
  const p = before.original.probabilities, q = after.original.probabilities, change = q.map((v, i) => v - p[i]), most = Math.max(...change.map(Math.abs)), best = q.indexOf(Math.max(...q)) + 1;
  const move = (c, value) => setState(all => ({ ...all, points: all.points.map((row, i) => (i === all.at ? row.map((v, j) => (j === c ? value : v)) : row)) }));
  const [x, y] = s.points[s.at], [cx, cy] = place(s.which)([x, y]), [x0, y0] = corner[s.which];
  return <>
    <Path label={`Hand path ${paths[s.which].source} with point ${s.at} marked; the dashed line is the recorded path`} which={s.which} points={s.points} reference={original}><C x={cx} y={cy} r={7} c={ink.text} fill="none" sw={2.4} /></Path>
    <Key items={[{ name: 'path now', line: true, c: ink.input }, { name: 'recorded path', line: true, dash: '4 4', c: ink.muted }, { name: 'chosen point', shape: 'circle', hollow: true, c: ink.text }]} />
    <FlowControls>
      <FlowChoice label="Show" options={pathOptions} value={s.which} onChange={which => setState({ which, at: which ? 9 : 22, points: nudge(which) })} /><FlowSlider name="Point" value={s.at} min={0} max={44} step={1} onChange={at => setState(all => ({ ...all, at }))} />
      <FlowSlider name="Its x" value={x} min={x0 + 0.03} max={x0 + 0.47} step={0.005} format={v => num(v, 3)} onChange={value => move(0, value)} /><FlowSlider name="Its y" value={y} min={y0 + 0.03} max={y0 + 0.47} step={0.005} format={v => num(v, 3)} onChange={value => move(1, value)} />
      <button type="button" onClick={() => setState(all => ({ ...all, points: original.map(row => [...row]) }))}>Reset path</button>
    </FlowControls>
    <Canvas label="Change of each of the fifteen class probabilities, as bars above or below zero" height={112}>
      {() => <g><T x={0} y={11} a="start">change of probability, by class</T><L plain p={[[0, 56], [236, 56]]} c={ink.axis} />
        {change.map((v, i) => { const h = most ? 34 * Math.abs(v) / most : 0; return <g key={i}><R x={3 + i * 15.6} y={v < 0 ? 56 : 56 - h} w={11} h={h} r={0} sw={h ? 1 : 0} c={v < 0 ? ink.input : ink.param} fill={v < 0 ? ink.input : ink.param} o={0.6} />{i % 2 === 0 && <T x={8.5 + i * 15.6} y={107} c={ink.muted}>{i + 1}</T>}</g>; })}</g>}
    </Canvas>
    <FlowReadout>The model now chooses class <strong>{best}</strong>, with probability {Math.max(...q).toFixed(4)} (recorded path: {p[best - 1].toFixed(4)}). The largest change of any class is <strong>{most < 1e-4 && most ? tiny(most) : num(most, 4)}</strong>. The single-device run and the ring run of the path you see differ by at most {tiny(m.maxError(after.original.probabilities, after.partitioned.probabilities))}.</FlowReadout>
  </>;
}
