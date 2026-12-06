import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Cells, L, Node, Pick, R, T, Toggles, between, hues, ink, num, vec } from './GtShared.jsx';
import * as m from '../../../data/geometric-graph-models.js';
import fixtures from '../../../data/geometric-graph-neural-fixtures.json';

/* Labs of sections 1 to 5. Every lab keeps its own state. */

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const upTo = n => Array.from({ length: n }, (_, i) => [i, String(i)]);
const path = [[0, 1], [1, 2]];

/* ------------------------------------------------------------ section 1 */

export function RowsLab() {
  const [H, setH] = useState([[1, 2], [0, 1], [2, -1]]), [node, setNode] = useState(0);
  const out = H.map(([a, b]) => [Math.max(0, 0.5 * a - b + 1), Math.max(0, a + 0.5 * b - 1)]);
  return <FlowLab id="gt-rows" label="Which outputs change when one node's features change?">
    <Canvas label={`Features ${H.map(r => vec(r)).join(', ')} give outputs ${out.map(r => vec(r)).join(', ')}`} height={90}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 46} y={12} c={ink.input}>features</T><T x={x + 202} y={12} c={ink.computed}>output</T>
        {H.map((row, i) => { const y = 18 + i * 24; return <g key={i}><T x={x} y={y + 13} a="start" c={i === node ? ink.text : hues[i]} b={i === node}>{i}</T>
          <Cells x={x + 14} y={y} w={32} rows={[row.map(v => num(v))]} c={ink.input} sw={i === node ? 2.6 : 1.4} /><L p={[[x + 81, y + 9], [x + 93, y + 9]]} />
          <R x={x + 95} y={y} w={56} h={18} c={ink.param} fill={ink.param} o={0.14} /><T x={x + 123} y={y + 12.6} c={ink.text}>W and b</T>
          <L p={[[x + 153, y + 9], [x + 165, y + 9]]} /><Cells x={x + 168} y={y} w={34} rows={[out[i].map(v => num(v))]} sw={i === node ? 2.6 : 1.4} /></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Node" options={upTo(3)} value={node} onChange={setNode} />
      {[0, 1].map(c => <FlowSlider key={c} name={`Feature ${c + 1} of node ${node}`} value={H[node][c]} min={-3} max={3} step={0.5} onChange={v => setH(replace(H, node, replace(H[node], c, v)))} />)}
    </FlowControls>
  </FlowLab>;
}

const views = {
  given: { at: [[40, 46], [118, 18], [196, 46]], order: [0, 1, 2], edges: path, say: 'This is the starting point: a path from node 0 over node 1 to node 2.' },
  moved: { at: [[150, 48], [48, 34], [190, 16]], order: [0, 1, 2], edges: path, say: 'Only the picture moved. No table changed, so no prediction can change.' },
  stored: { at: [[40, 46], [118, 18], [196, 46]], order: [2, 0, 1], edges: path, say: 'The rows of both tables moved, and so did the columns of the second. It is still the same graph, so every node must keep its own prediction.' },
  wired: { at: [[40, 46], [118, 18], [196, 46]], order: [0, 1, 2], edges: [[0, 2], [1, 2]], say: 'This is a different graph. Predictions may change.' },
};
export function TablesLab() {
  const [key, setKey] = useState('given'), view = views[key], a = m.adjacency(3, view.edges), x0 = m.adjacency(3, path), H = [[1, 2], [0, 1], [2, -1]];
  return <FlowLab id="gt-tables" label="Which changes are real changes of the graph?">
    <Canvas label={`Edges ${view.edges.map(e => e.join('–')).join(' and ')}; nodes stored in the order ${view.order.join(', ')}`} height={148}>
      {E => { const x = (E - 236) / 2, at = view.at.map(([u, v]) => [x + u, v]); return <g>
        {view.edges.map(([u, v]) => <L key={`${u}${v}`} plain sw={2} p={between(at[u], at[v], 9, 9)} />)}
        {at.map(([u, v], i) => <Node key={i} x={u} y={v} c={hues[i]}>{i}</Node>)}
        <T x={x + 52} y={76} c={ink.input}>features H</T><T x={x + 180} y={76} c={ink.input}>edges A</T>
        {view.order.map((i, r) => <g key={i}><T x={x + 8} y={107 + r * 18} c={hues[i]}>{i}</T><T x={x + 136} y={107 + r * 18} c={hues[i]}>{i}</T><T x={x + 157 + r * 24} y={91} c={hues[i]}>{i}</T>
          <Cells x={x + 22} y={94 + r * 18} w={32} rows={[H[i].map(v => num(v))]} c={ink.input} sw={i === r ? 1.4 : 2.8} />
          {view.order.map((j, c) => <Cells key={j} x={x + 145 + c * 24} y={94 + r * 18} rows={[[a[i][j]]]} c={a[i][j] === x0[r][c] ? ink.line : ink.text} sw={a[i][j] === x0[r][c] ? 1.2 : 2.6} />)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Change" options={[['given', 'none'], ['moved', 'move the drawing'], ['stored', 'store as 2, 0, 1'], ['wired', 'swap edge 0–1 for 0–2']]} value={key} onChange={setKey} /></FlowControls>
    <FlowReadout>{view.say}</FlowReadout>
  </FlowLab>;
}

export function AtomLab() {
  const [x, setX] = useState(1);
  return <FlowLab id="gt-atom" label="What changes when a measured position changes?">
    <Canvas label={`Atom 0 is at 0 and atom 1 at ${num(x)}; the squared distance is ${num(x * x)}`} max={420} height={76}>
      {E => { const px = v => E / 2 + v / 3 * (E / 2 - 14); return <g>
        <L plain c={ink.axis} p={[[px(-3), 40], [px(3), 40]]} />{[-3, -2, -1, 0, 1, 2, 3].map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), 49], [px(v), 54]]} /><T x={px(v)} y={67} c={ink.muted}>{num(v)}</T></g>)}
        <L plain c={ink.text} sw={3} p={[[px(0), 40], [px(x), 40]]} /><C x={px(0)} y={40} r={7} c={hues[0]} fill={hues[0]} /><C x={px(x)} y={40} r={5} c={hues[1]} fill={hues[1]} />
        <T x={px(x)} y={20} c={hues[1]}>atom 1</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Position of atom 1" value={x} min={-2.5} max={2.5} step={0.25} onChange={setX} /></FlowControls>
    <FlowReadout>The bond is the same. The squared distance to atom 0 (the large blue disc) is <strong>{num(x * x, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 2 */

const read = fixtures.attention;
export function MatchLab() {
  const [i, setI] = useState(0), q = read.query[i];
  return <FlowLab id="gt-match" label="How does one node turn matches and biases into weights?">
    <Canvas label={`Node ${i} reads with weights ${read.weights[i].map(v => num(v)).join(', ')}`} height={112}>
      {E => { const x = (E - 236) / 2, f = v => v.toFixed(2).replace('-', '−'); return <g>
        {[[54, 'match', ink.computed], [94, 'bias', ink.param], [144, 'weight', ink.text]].map(([dx, t, c]) => <T key={t} x={x + dx} y={12} a="end" c={c}>{t}</T>)}<T x={x + 196} y={12} c={ink.computed}>value</T>
        {[0, 1, 2].map(j => { const y = 19 + j * 23, on = read.allowed[i][j]; return <g key={j}><T x={x} y={y + 13} a="start" c={hues[j]} b>{j}</T>
          <T x={x + 54} y={y + 13} a="end">{f(m.dot(q, read.key[j]) / Math.SQRT2)}</T><T x={x + 94} y={y + 13} a="end">{f(read.bias[i][j])}</T>
          <T x={x + 144} y={y + 13} a="end" c={on ? ink.text : ink.muted} b={on}>{on ? f(read.weights[i][j]) : 'none'}</T><Cells x={x + 156} y={y} w={40} rows={[read.value[j].map(f)]} c={on ? ink.computed : ink.axis} text={on ? ink.text : ink.muted} dash={on ? undefined : '3 3'} /></g>; })}
        <T x={x + 144} y={105} a="end" c={ink.text}>result of node {i}</T><Cells x={x + 156} y={92} w={40} rows={[read.output[i].map(f)]} c={ink.text} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Reading node" options={upTo(3)} value={i} onChange={setI} /></FlowControls>
  </FlowLab>;
}

export function DistanceLab() {
  const [edges, setEdges] = useState([true, true, false]), [from, setFrom] = useState(0), pairs = [[0, 1], [1, 2], [0, 2]];
  const r = m.structuralRead({ a: m.adjacency(3, pairs.filter((_, e) => edges[e])), receiver: from });
  return <FlowLab id="gt-distance" label="How do edges become distances, and distances become weights?">
    <Canvas label={`Distances from node ${from}: ${r.distance.map(d => (Number.isFinite(d) ? d : 'no path')).join(', ')}`} height={142}>
      {E => { const x = (E - 236) / 2, at = [[x + 30, 54], [x + 118, 18], [x + 206, 54]]; return <g>
        {pairs.map(([u, v], e) => <L key={e} plain c={edges[e] ? ink.neutral : ink.axis} sw={edges[e] ? 2.4 : 1} dash={edges[e] ? undefined : '3 4'} p={between(at[u], at[v], 9, 9)} />)}
        {at.map(([u, v], i) => <Node key={i} x={u} y={v} c={hues[i]} sw={i === from ? 3.4 : 1.6}>{i}</Node>)}
        {r.distance.map((d, j) => { const y = 74 + j * 23; return <g key={j}><T x={x} y={y + 13} a="start" c={hues[j]} b>{j}</T><T x={x + 14} y={y + 13} a="start">{Number.isFinite(d) ? `${d} step${d === 1 ? '' : 's'}` : 'no path'}</T>
          <R x={x + 66} y={y + 1} w={126 * r.weights[j]} h={16} c={hues[j]} fill={hues[j]} o={0.6} r={0} /><T x={x + 236} y={y + 13} a="end" c={ink.text}>{r.weights[j].toFixed(3)}</T></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <Toggles label="Edges" items={pairs.map(([u, v], e) => [`${u}–${v}`, edges[e], () => setEdges(replace(edges, e, !edges[e]))])} />
      <FlowChoice label="Reading node" options={upTo(3)} value={from} onChange={setFrom} />
    </FlowControls>
  </FlowLab>;
}

export function ValuesLab() {
  const [values, setValues] = useState([1, 2, 4]), [node, setNode] = useState(2), [pull, setPull] = useState(1);
  const all = m.structuralRead({ values, preference: pull }), near = m.structuralRead({ values, preference: pull, local: true });
  return <FlowLab id="gt-values" label="How does a distant value reach node 0?">
    <Canvas label={`Weights ${all.weights.map(v => num(v)).join(', ')} and values ${values.join(', ')} give ${num(all.output)}. Reading neighbours only gives ${num(near.output)}`} height={142}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 14} y={12} a="start" c={ink.computed}>weight</T><T x={x + 152} y={12} c={ink.input}>value</T><T x={x + 236} y={12} a="end" c={ink.text}>product</T>
        {values.map((v, j) => { const y = 19 + j * 23; return <g key={j}><T x={x} y={y + 13} a="start" c={hues[j]} b>{j}</T>
          <R x={x + 14} y={y + 1} w={62 * all.weights[j]} h={16} c={hues[j]} fill={hues[j]} o={0.6} r={0} /><T x={x + 112} y={y + 13} a="end">{all.weights[j].toFixed(3)}</T>
          <T x={x + 123} y={y + 13}>×</T><Cells x={x + 134} y={y} w={36} rows={[[num(v)]]} c={ink.input} sw={j === node ? 2.8 : 1.4} /><T x={x + 182} y={y + 13}>=</T><T x={x + 236} y={y + 13} a="end">{num(all.products[j])}</T></g>; })}
        <L plain c={ink.axis} p={[[x, 92], [x + 236, 92]]} />
        <T x={x} y={110} a="start" c={ink.text}>all nodes</T><T x={x + 236} y={110} a="end" c={ink.text} b>{num(all.output)}</T>
        <T x={x} y={132} a="start" c={ink.computed}>neighbours only</T><T x={x + 236} y={132} a="end" c={ink.computed} b>{num(near.output)}</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Node" options={upTo(3)} value={node} onChange={setNode} />
      <FlowSlider name={`Value of node ${node}`} value={values[node]} min={-12} max={12} step={1} onChange={v => setValues(replace(values, node, v))} />
      <FlowSlider name="Distance penalty λ" value={pull} min={0} max={4} step={0.25} onChange={setPull} />
    </FlowControls>
  </FlowLab>;
}

export function AccessLab() {
  const [bias, setBias] = useState(-3), [may, setMay] = useState([true, true, true]);
  const r = m.structuralRead({ a: m.adjacency(3, [[0, 1]]), allowed: may, unreachable: bias });
  return <FlowLab id="gt-access" label="Is a low score the same as a closed door?">
    <Canvas label={r.weights ? `Weights ${r.weights.map(v => num(v, 5)).join(', ')}` : 'No node may be read'} height={108}>
      {E => { const x = (E - 236) / 2, at = [[x + 12, 16], [x + 70, 16], [x + 224, 16]]; return <g>
        <L plain sw={2.4} c={ink.neutral} p={between(at[0], at[1], 9, 9)} />{at.map(([u, v], i) => <Node key={i} x={u} y={v} c={hues[i]} sw={i ? 1.6 : 3.4}>{i}</Node>)}<T x={x + 146} y={20} c={ink.muted}>no path</T>
        {may.map((on, j) => { const y = 38 + j * 23, w = r.weights?.[j] ?? 0; return <g key={j}><T x={x} y={y + 13} a="start" c={hues[j]} b>{j}</T>
          {on ? <R x={x + 16} y={y + 1} w={140 * w} h={16} c={hues[j]} fill={hues[j]} o={0.6} r={0} /> : <T x={x + 16} y={y + 13} a="start" c={ink.muted}>not allowed</T>}
          <T x={x + 236} y={y + 13} a="end" c={on ? ink.text : ink.muted}>{on ? (w < 0.001 ? w.toExponential(1).replace('-', '−') : w.toFixed(4)) : '—'}</T></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Bias for “no path”" value={bias} min={-12} max={0} step={1} onChange={setBias} />
      <Toggles label="Node 0 may read" items={may.map((on, j) => [String(j), on, () => setMay(replace(may, j, !on))])} />
    </FlowControls>
    <FlowReadout>{!r.weights ? 'Node 0 may read nothing. There are no weights to share out, so the result is not defined.' : may[2] ? <>Node 2 still gets weight, however low its bias is.</> : <>Node 2 is not allowed, so it gets no weight at all. The other weights share the whole.</>}</FlowReadout>
  </FlowLab>;
}

export function DiamondLab() {
  const [swap, setSwap] = useState(false), [both, setBoth] = useState(false), names = swap ? [2, 1] : [1, 2], first = names.indexOf(1), means = [1, 3];
  return <FlowLab id="gt-diamond" label="Can renaming two nodes change an edge bias?">
    <Canvas label={`Two shortest paths from node 0 to node 3. The bias uses ${both ? 'both' : `the path over node ${names[first]}`} and is ${both ? 2 : means[first]}`} height={112}>
      {E => { const x = E / 2, at = [[x - 100, 56], [x, 18], [x, 94], [x + 100, 56]], tags = [0, ...names, 3]; return <g>
        {[0, 1].map(p => { const on = both || p === first; return <g key={p}>{[[0, p + 1], [p + 1, 3]].map(([u, v]) => <L key={u} plain c={on ? ink.param : ink.axis} sw={on ? 4 : 1.4} p={between(at[u], at[v], 9, 9)} />)}
          {[-58, 58].map(d => <T key={d} x={x + d} y={p ? 92 : 27} c={on ? ink.param : ink.muted}>{means[p]}</T>)}</g>; })}
        {at.map(([u, v], i) => <Node key={i} x={u} y={v} c={hues[tags[i]]}>{tags[i]}</Node>)}<T x={x} y={60} c={ink.text}>mean {both ? 2 : means[first]}</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <Toggles label="Names" items={[['swap 1 and 2', swap, () => setSwap(!swap)]]} />
      <FlowChoice label="Path" options={[[false, 'lowest number first'], [true, 'average both']]} value={both} onChange={setBoth} />
    </FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

function WalkDrawing({ a, start, returns, step, edge = [] }) {
  const n = a.length;
  return <Canvas label={`A graph of ${n} nodes. The chances of being back at node ${start} after 1 to 5 steps are ${returns.map(v => num(v)).join(', ')}`} max={420} height={134}>
    {E => { const x = (E - 236) / 2, at = Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + 2 * Math.PI * i / n; return [x + 54 + 42 * Math.cos(t), 66 + 42 * Math.sin(t)]; }); return <g>
      {a.flatMap((row, i) => row.map((v, j) => (v && j > i ? <L key={`${i}${j}`} plain sw={1.6} p={between(at[i], at[j], 8, 8)} /> : null)))}
      {at.map(([u, v], i) => <Node key={i} x={u} y={v} r={8} c={i === start ? ink.text : edge.includes(i) ? ink.param : ink.computed} sw={i === start ? 3.2 : edge.includes(i) ? 2.6 : 1.5}>{i}</Node>)}
      {returns.map((v, k) => { const y = 8 + k * 25; return <g key={k}><T x={x + 124} y={y + 13} a="end" c={k + 1 === step ? ink.text : ink.muted} b={k + 1 === step}>{k + 1}</T>
        <R x={x + 132} y={y + 1} w={Math.max(0.5, 60 * v)} h={16} r={0} c={ink.computed} fill={ink.computed} o={0.55} /><T x={x + 236} y={y + 13} a="end">{num(v)}</T></g>; })}
    </g>; }}
  </Canvas>;
}
export function ReturnLab() {
  const [n, setN] = useState(6), [step, setStep] = useState(3), a = m.cycle(n), back = m.graphStructure(a, 5).returns[0], routes = m.walkRoutes(a, 0, step), total = 2 ** step;
  return <FlowLab id="gt-return" label="How often is a random walk back at its start?">
    <WalkDrawing a={a} start={0} returns={back} step={step} />
    <FlowControls><FlowSlider name="Nodes in the ring" value={n} min={3} max={8} step={1} onChange={setN} /><FlowSlider name="Steps" value={step} min={1} max={5} step={1} onChange={setStep} /></FlowControls>
    <FlowReadout><strong>{routes.length}</strong> of {total} equally likely walks of {step} {step === 1 ? 'step' : 'steps'} end at node 0.{routes.length ? ` One of them is ${routes[0].path.join(' → ')}.` : ''}</FlowReadout>
  </FlowLab>;
}

const triangles = m.adjacency(6, [[0, 1], [1, 2], [0, 2], [3, 4], [4, 5], [3, 5]]);
const pairs6 = [0, 1, 2, 3, 4, 5].flatMap(u => [1, 2, 3, 4, 5].filter(v => v > u).map(v => [`${u}–${v}`, `${u}–${v}`]));
export function WalkGraphLab() {
  const [a, setA] = useState(triangles), [start, setStart] = useState(0), [edge, setEdge] = useState('2–3'), [u, v] = edge.split('–').map(Number);
  const back = m.graphStructure(a, 5).returns[start];
  const toggle = () => setA(a.map((row, i) => row.map((z, j) => ((i === u && j === v) || (i === v && j === u) ? 1 - z : z))));
  return <FlowLab id="gt-walk-graph" label="What do return chances reveal about the surroundings of a node?">
    <WalkDrawing a={a} start={start} returns={back} edge={[u, v]} />
    <FlowControls>
      <FlowSlider name="Start at node" value={start} min={0} max={5} step={1} onChange={setStart} />
      <Pick label="Edge" value={edge} options={pairs6} onChange={setEdge} />
      <button type="button" onClick={toggle}>{a[u][v] ? 'Remove' : 'Add'} {edge}</button>
      <button type="button" onClick={() => setA(m.cycle(6))}>One ring</button>
      <button type="button" onClick={() => setA(triangles)}>Two triangles</button>
      <button type="button" onClick={() => setA(m.zeros(6))}>No edges</button>
    </FlowControls>
  </FlowLab>;
}
const lonely = m.adjacency(4, [[0, 1], [1, 2], [0, 2]]);
export function AloneLab() {
  const [stay, setStay] = useState(false);
  return <FlowLab id="gt-alone" label="What happens to a walk that starts at a node without edges?">
    <WalkDrawing a={lonely} start={3} returns={Array(5).fill(stay ? 1 : 0)} />
    <FlowControls><FlowChoice label="The walker" options={[[false, 'gets lost'], [true, 'stays']]} value={stay} onChange={setStay} /></FlowControls>
  </FlowLab>;
}

const bars = (x, y, values, w, top) => values.map((v, i) => <g key={i}><L plain c={ink.axis} p={[[x + i * w, y], [x + i * w + w - 4, y]]} />{Math.abs(v) > 1e-9 && <R x={x + i * w + 4} y={v > 0 ? y - top * v : y} w={w - 12} h={top * Math.abs(v)} r={0} c={v > 0 ? ink.param : hues[0]} fill={v > 0 ? ink.param : hues[0]} o={0.6} />}</g>);
const h = Math.SQRT1_2, modes = [[[0.5, 0.5, 0.5, 0.5], 0], [[h, 0, -h, 0], 2], [[0, h, 0, -h], 2], [[0.5, -0.5, 0.5, -0.5], 4]];
const square4 = m.laplacian(m.cycle(4));
export function ModeLab() {
  const [k, setK] = useState(1), [u, value] = modes[k], after = m.matvec(square4, u);
  return <FlowLab id="gt-mode" label="Which patterns does the Laplacian only stretch?">
    <Canvas label={`Pattern ${vec(u)} becomes ${vec(after)}, which is ${value} times the pattern`} height={184}>
      {E => { const x = (E - 236) / 2 + 52, w = 46; return <g>
        {[0, 1, 2].map(i => <L key={i} plain p={[[x + 29 + i * w, 12], [x + 13 + (i + 1) * w, 12]]} />)}<L plain p={[[x + 21, 20], [x + 21, 27], [x + 21 + 3 * w, 27], [x + 21 + 3 * w, 20]]} />
        {[0, 1, 2, 3].map(i => <Node key={i} x={x + 21 + i * w} y={12} r={8} c={hues[i]}>{i}</Node>)}
        <T x={x - 8} y={58} a="end" c={ink.text}>pattern</T>{bars(x, 54, u, w, 22)}{u.map((v, i) => <T key={i} x={x + 21 + i * w} y={v > 0 ? 66 : 50}>{num(v, 2)}</T>)}
        <T x={x - 8} y={133} a="end" c={ink.text}>after L</T>{bars(x, 129, after, w, 20)}{after.map((v, i) => <T key={i} x={x + 21 + i * w} y={v > 1e-9 ? 141 : 125}>{num(v, 2)}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Pattern" options={upTo(4).map(([i]) => [i, String(i + 1)])} value={k} onChange={setK} /></FlowControls>
    <FlowReadout>Every number is multiplied by <strong>{value}</strong>, the eigenvalue of this pattern.</FlowReadout>
  </FlowLab>;
}

const cut = m.adjacency(4, [[1, 2], [2, 3], [0, 3]]), cutModes = m.eigenSymmetric(m.laplacian(cut));
export function BasisLab() {
  const [angle, setAngle] = useState(0), [keep, setKeep] = useState(2), [whole, setWhole] = useState(true);
  const basis = whole ? [0, 1, 2, 3].map(i => [modes[1][0][i], modes[2][0][i]]) : cutModes.vectors.map(r => r.slice(1, 3)), values = whole ? [2, 2] : cutModes.values.slice(1, 3);
  const table = U => U.map(a => U.map(b => m.dot(a.slice(0, keep), b.slice(0, keep)))), now = m.basisRotation(basis, angle * Math.PI / 180).rotated, P = table(now), change = m.maximumError(P, table(basis));
  const L4 = whole ? square4 : m.laplacian(cut), miss = Math.max(...[0, 1].map(c => { const u = now.map(r => r[c]), Lu = m.matvec(L4, u), lam = m.dot(u, Lu); return m.maximumError(Lu, u.map(v => lam * v)); }));
  const shade = v => (v > 1e-9 ? ink.param : hues[0]), grid = (rows, x, y, w) => rows.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}><R x={x + j * w} y={y + i * 20} w={w} h={20} r={0} c={ink.axis} fill={Math.abs(v) < 1e-9 ? ink.fill : shade(v)} o={Math.abs(v) < 1e-9 ? 1 : 0.12 + 0.4 * Math.abs(v)} /><T x={x + (j + 0.5) * w} y={y + i * 20 + 13.8} c={keep === 1 && rows === now && j ? ink.axis : ink.text}>{v.toFixed(1).replace('-', '−').replace('−0.0', '0.0')}</T></g>));
  return <FlowLab id="gt-basis" label="What survives when the two patterns are mixed?">
    <Canvas label={`Node features from two mixed patterns, turned by ${angle} degrees, and the four by four table made from ${keep === 2 ? 'both' : 'the first'}`} height={112}>
      {E => { const x = (E - 228) / 2; return <g><T x={x + 37} y={12} c={ink.computed}>features</T><T x={x + 158} y={12} c={ink.computed}>pair table</T>
        {[0, 1, 2, 3].map(i => <T key={i} x={x} y={37 + i * 20 - 4} a="start" c={hues[i]}>{i}</T>)}{grid(now, x + 11, 19, 30)}{grid(P, x + 94, 19, 33)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Mix the two patterns by" value={angle} min={0} max={180} step={5} format={v => `${v}°`} onChange={setAngle} />
      <FlowChoice label="Build the table from" options={[[2, 'both'], [1, 'the first']]} value={keep} onChange={setKeep} />
      <FlowChoice label="Graph" options={[[true, 'four-node ring'], [false, 'ring without edge 0–1']]} value={whole} onChange={setWhole} />
    </FlowControls>
    <FlowReadout>{change < 1e-9 ? 'The pair table has not changed.' : <>An entry of the pair table has changed by up to <strong>{num(change, 2)}</strong>.</>} {miss < 1e-9 ? 'Both columns are still eigenvectors.' : `The columns are no longer eigenvectors: their eigenvalues ${num(values[0], 2)} and ${num(values[1], 2)} differ.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export function EqualLab() {
  const [v, setV] = useState(7), values = [7, 7, v], all = m.structuralRead({ values }), near = m.structuralRead({ values, local: true });
  return <FlowLab id="gt-equal" label="Can two different reads give the same answer?">
    <Canvas label={`Values 7, 7 and ${v}. Reading all nodes gives ${num(all.output)}; reading neighbours only gives ${num(near.output)}`} max={420} height={128}>
      {E => { const rows = [['all nodes', all, ink.text], ['neighbours only', near, ink.computed]]; return <g>
        {rows.map(([name, r, c], k) => { let left = 0; return <g key={name}><T x={0} y={12 + k * 64} a="start" c={c}>{name}</T><T x={E} y={12 + k * 64} a="end" c={c} b>{num(r.output)}</T>
          {r.weights.map((w, j) => { const x = left; left += w * E; return w ? <g key={j}><R x={x + 1} y={20 + k * 64} w={w * E - 2} h={18} r={0} c={hues[j]} fill={hues[j]} o={0.3} /><T x={x + w * E / 2} y={33 + k * 64} c={ink.text}>{values[j]}</T></g> : null; })}</g>; })}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Value of node 2" value={v} min={0} max={21} step={1} onChange={setV} /></FlowControls>
    <FlowReadout>{Math.abs(all.output - near.output) < 1e-9 ? 'Different weights, same answer.' : 'Now the answers differ, because the values differ.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
export function SensorLab() {
  const [x, setX] = useState([1, 2, 4, 8]), [site, setSite] = useState(0), [turn, setTurn] = useState(0), [mirror, setMirror] = useState(true), [tied, setTied] = useState(false);
  const r = m.squareAction(x, (mirror ? 4 : 0) + turn, tied), same = r.inputError < 1e-9;
  return <FlowLab id="gt-sensor" label="Does it matter whether you move the square before or after the filter?">
    <Canvas label={`Readings ${x.join(', ')}. Moving first gives ${vec(r.before)}; filtering first gives ${vec(r.after)}`} height={76}>
      {E => { const x0 = (E - 236) / 2; return <g>
        {[['readings', x, ink.input], ['move first', r.before, ink.text], ['filter first', r.after, ink.computed]].map(([name, v, c], k) => <g key={name}><T x={x0 + 36 + k * 82} y={12} c={c}>{name}</T>
          {[0, 1].map(s => <g key={s}><L plain c={ink.axis} p={[[x0 + 18 + k * 82 + s * 36, 39], [x0 + 18 + k * 82 + s * 36, 49]]} /><L plain c={ink.axis} p={[[x0 + 34.5 + k * 82, 29 + s * 30], [x0 + 37.5 + k * 82, 29 + s * 30]]} /></g>)}
          {corners.map(([u, w], i) => <Cells key={i} x={x0 + 2 + k * 82 + u * 36} y={20 + w * 30} w={32} rows={[[num(v[i])]]} c={k === 0 && i === site ? ink.text : c} sw={k === 0 && i === site ? 2.8 : 1.4} />)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Filter" options={[[false, 'previous corner'], [true, 'mean of neighbours']]} value={tied} onChange={setTied} />
      <FlowSlider name="Turn" value={turn} min={0} max={3} step={1} format={k => `${k * 90}°`} onChange={setTurn} />
      <FlowChoice label="Mirror" options={[[false, 'no'], [true, 'yes']]} value={mirror} onChange={setMirror} />
      <FlowSlider name="Corner" value={site} min={0} max={3} step={1} format={k => ['top left', 'top right', 'bottom right', 'bottom left'][k]} onChange={setSite} />
      <FlowSlider name="Its reading" value={x[site]} min={0} max={9} step={1} onChange={v => setX(replace(x, site, v))} />
      <button type="button" onClick={() => setX([5, 5, 5, 5])}>Four equal readings</button>
    </FlowControls>
    <FlowReadout>{r.matrixError < 1e-9 ? 'Both orders agree for every possible set of readings.' : same ? 'Both orders agree for these readings, but not for all readings.' : 'The two orders disagree.'}</FlowReadout>
  </FlowLab>;
}
