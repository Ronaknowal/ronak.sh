import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, C, Canvas, Cells, Figure, Key, L, Mark, Node, Op, R, T, Wire, hues, ink, num, vec } from './MessageShared.jsx';
import { replace, upTo } from './MessageBasics.jsx';
import { Ruler } from './MessageAggregation.jsx';
import { sampleTree } from '../../../data/message-passing-models.js';
import { refinementTrace } from '../../../data/message-expressiveness-flow-models.js';
import { independentBatchTrace, pairSamplingTrace, programTrace, sampledSageTrace, trafficTrace, typedLibraryTrace } from '../../../data/message-applications-flow-models.js';

/* Sections 8 and 9: what a reducer can tell apart, sampling, batching and typed messages. */

const add = v => v.reduce((a, b) => a + b, 0), squares = v => add(v.map(n => n * n));

export function TwoListsLab() {
  const [v, setV] = useState([[1, 3], [2, 2]]), [l, setL] = useState(0), [k, setK] = useState(0), i = Math.min(k, v[l].length - 1), s = v.map(add), q = v.map(squares), colors = [ink.input, ink.param];
  return <FlowLab id="message-two-lists" label="Can a sum tell these two neighborhoods apart?">
    <Canvas label={`List A sums to ${num(s[0])}, list B to ${num(s[1])}`} max={420} height={172}>
      {E => <g>{[0, 1].map(n => <g key={n}><T x={0} y={12 + n * 80} a="start" c={colors[n]} b>list {'AB'[n]}</T><Ruler values={v[n]} E={E} y={70 + n * 80} lo={-8} hi={8} pick={n === l ? i : -1} c={colors[n]} /></g>)}
        {[-8, -4, 0, 4, 8].map(t => <T key={t} x={10 + (t + 8) / 16 * (E - 20)} y={168} c={ink.muted}>{num(t)}</T>)}</g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="List" options={[[0, 'A'], [1, 'B']]} value={l} onChange={setL} />
      <FlowChoice label="Neighbor" options={upTo(v[l].length, n => n + 1)} value={i} onChange={setK} />
      <FlowSlider name="Its value" value={v[l][i]} min={-8} max={8} step={1} onChange={n => setV(replace(v, l, replace(v[l], i, n)))} />
      <button type="button" disabled={v[l].length > 5} onClick={() => setV(replace(v, l, [...v[l], 0]))}>Add one</button>
      <button type="button" disabled={v[l].length < 2} onClick={() => setV(replace(v, l, v[l].filter((_, j) => j !== i)))}>Remove it</button>
      <button type="button" onClick={() => setV([v[0], [...v[0]].reverse()])}>Copy A into B, reversed</button>
    </FlowControls>
    <Key items={[0, 1].map(n => ({ name: `${'AB'[n]}: sum ${num(s[n])}; sum of squares ${num(q[n])}`, shape: 'circle', c: colors[n], hollow: true }))} />
    <FlowReadout>{s[0] !== s[1] ? 'The plain sums already differ.' : q[0] !== q[1] ? <>The plain sums are equal, but the <strong>sums of squares</strong> differ.</> : 'Both sums agree.'}</FlowReadout>
  </FlowLab>;
}

export function ReducersLab() {
  const [v, setV] = useState([1, 3]), rows = [['sum', add(v), 'square', ink.param], ['mean', add(v) / v.length, 'triangle', ink.computed], ['maximum', Math.max(...v), 'diamond', ink.input]];
  return <FlowLab id="message-reducers" label="Which reducers notice a repeated neighbor?">
    <Canvas label={rows.map(([n, x]) => `${n} ${num(x)}`).join(', ')} max={420} height={126}>
      {E => { const X = t => 74 + t / 18 * (E - 84); return <g><T x={0} y={12} a="start">list {v.join(', ')}</T>{rows.map(([n, x, shape, c], i) => <g key={n}><T x={0} y={38 + i * 24} a="start" c={c}>{n}</T><L plain c={ink.axis} sw={1} p={[[X(0), 34 + i * 24], [X(18), 34 + i * 24]]} /><Mark x={X(x)} y={34 + i * 24} shape={shape} c={c} /></g>)}{[0, 6, 12, 18].map(t => <T key={t} x={X(t) - (t > 9 ? 4 : 0)} y={114} c={ink.muted}>{t}</T>)}</g>; }}
    </Canvas>
    <FlowControls><button type="button" disabled={v.length > 3} onClick={() => setV([...v, ...v])}>Repeat the whole list</button><button type="button" disabled={v.length > 5 || add(v) > 15} onClick={() => setV([...v, 3])}>One more 3</button><button type="button" disabled={v.length === 2} onClick={() => setV([1, 3])}>Reset</button></FlowControls>
    <FlowReadout>Sum <strong>{num(rows[0][1])}</strong>, mean <strong>{num(rows[1][1])}</strong>, maximum <strong>{num(rows[2][1])}</strong>.</FlowReadout>
  </FlowLab>;
}

export function GinLab() {
  const [e, setE] = useState(0), [a, setA] = useState(1), own = (1 + e) * 2, t = own + a + 3;
  return <FlowLab id="message-gin" label="How do the own value and the neighbors enter one sum?">
    <Canvas label={`Own part ${num(own)} plus neighbors ${num(a + 3)} gives ${num(t)}`} height={122}>
      {E => { const s = (E - 236) / 2; return <g><T x={s + 18} y={12} c={ink.input}>near</T>{[a, 3].map((v, i) => <g key={i}><Cells x={s} y={19 + i * 22} w={36} rows={[[num(v)]]} c={ink.input} /><L plain p={[[s + 38, 28 + i * 22], [s + 122, 55]]} /></g>)}
        <T x={s + 18} y={82} c={ink.input}>own</T><Cells x={s} y={88} w={36} rows={[['2']]} c={ink.input} /><L p={[[s + 38, 97], [s + 52, 97]]} /><Cells x={s + 54} y={88} w={42} rows={[[`×${num(1 + e)}`]]} c={ink.param} /><L plain p={[[s + 98, 97], [s + 123, 63]]} />
        <Op x={s + 129} y={58} /><L p={[[s + 136, 58], [s + 150, 58]]} /><Box x={s + 152} y={48} w={32} h={20} c={ink.param} text={ink.param}>MLP</Box><L p={[[s + 186, 58], [s + 196, 58]]} /><Cells x={s + 198} y={48} w={38} h={20} rows={[[num(t)]]} sw={2.6} /></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="ε" value={e} min={-1} max={2} step={0.25} onChange={setE} /><FlowSlider name="First neighbor" value={a} min={-8} max={8} step={1} onChange={setA} /></FlowControls>
    <FlowReadout>The own part is <strong>{num(own)}</strong> and the neighbors add {num(a + 3)}, so the MLP reads {num(t)}.</FlowReadout>
  </FlowLab>;
}

export function GinLibraryFigure() {
  const steps = [['row', ['1.8', '0.5'], ink.input], ['× 1.17', ['2.106', '0.585'], ink.computed], ['hidden', ['0.925', '0', '1.014'], ink.computed], ['output', ['0.530', '0.222'], ink.text]];
  return <Figure id="gin-isolated-node"><Canvas label="The node without neighbors: its row 1.8, 0.5 is scaled by 1.17, passes through three hidden values and returns 0.530, 0.222" height={92}>
    {E => { const x = (E - 236) / 2; return <g>{steps.map(([n, v, c], k) => <g key={n}><T x={x + 22 + k * 64} y={12} c={c}>{n}</T><Cells x={x + k * 64} y={22 + (3 - v.length) * 11} w={44} h={22} rows={v.map(q => [q])} c={c} />{k < 3 && <L p={[[x + 46 + k * 64, 55], [x + 62 + k * 64, 55]]} />}</g>)}</g>; }}
  </Canvas></Figure>;
}

export function RefineLab() {
  const [t, setT] = useState(1), r = refinementTrace(t), names = r.current.map(v => (t ? 'ABCDEFGH'[v] : 'A')), at = [[[14, 60], [42, 60], [70, 60], [98, 60]], [[180, 60], [180, 24], [148, 84], [212, 84]]];
  const count = part => Object.entries(part.reduce((o, n) => ({ ...o, [n]: (o[n] || 0) + 1 }), {})).sort().map(([n, c]) => `${c}×${n}`).join(', ');
  return <FlowLab id="message-refinement" label="When do the labels tell the path and the star apart?">
    <Canvas label={`After ${t} rounds: path ${count(names.slice(0, 4))}; star ${count(names.slice(4))}`} height={100}>
      {E => { const s = (E - 236) / 2, p = at.map(g => g.map(([x, y]) => [s + x + 4, y])); return <g><T x={s + 60} y={12}>path</T><T x={s + 184} y={10}>star</T>
        {[0, 1, 2].map(i => <Wire key={i} plain a={p[0][i]} b={p[0][i + 1]} />)}{[1, 2, 3].map(i => <Wire key={i} plain a={p[1][0]} b={p[1][i]} />)}
        {p.map((g, k) => g.map(([x, y], i) => { const n = names[k * 4 + i]; return <Node key={`${k}${i}`} x={x} y={y} c={hues['ABCDEFGH'.indexOf(n)]}>{n}</Node>; }))}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Rounds" value={t} min={0} max={3} step={1} onChange={setT} /></FlowControls>
    <FlowReadout>Path: {count(names.slice(0, 4))}. Star: {count(names.slice(4))}. {t ? <>The counts <strong>differ</strong>, so the graphs are different.</> : 'The counts agree so far.'}</FlowReadout>
  </FlowLab>;
}

export function SixNodesLab() {
  const [t, setT] = useState(1), ring = upTo(6).map(([i]) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [56 + 42 * Math.cos(a), 62 + 42 * Math.sin(a)]; }), tri = [[150, 20], [128, 56], [172, 56], [206, 68], [184, 104], [228 - 2, 104]];
  return <FlowLab id="message-six-nodes" label="How many rounds does it take to notice that one graph is in two pieces?">
    <Canvas label={`Every node of both graphs holds ${3 ** t}`} height={122}>
      {E => { const s = (E - 236) / 2, sh = g => g.map(([x, y]) => [s + x - 4, y]), a = sh(ring), b = sh(tri); return <g>{a.map((p, i) => <Wire key={i} plain r={12} a={p} b={a[(i + 1) % 6]} />)}{[[0, 1], [1, 2], [0, 2], [3, 4], [4, 5], [3, 5]].map(([i, j]) => <Wire key={`${i}${j}`} plain r={12} a={b[i]} b={b[j]} />)}
        {[...a, ...b].map(([x, y], i) => <Node key={i} x={x} y={y} r={11} c={ink.computed}>{3 ** t}</Node>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Rounds" value={t} min={0} max={5} step={1} onChange={setT} /></FlowControls>
    <FlowReadout>After {t} {t === 1 ? 'round' : 'rounds'}, every node holds <strong>{3 ** t}</strong> in both graphs.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- sampling */

export function SampleTreeLab() {
  const [f, setF] = useState([4, 3]), [again, setAgain] = useState(true), t = sampleTree(f, again);
  return <FlowLab id="message-sample-tree" label="How many reads does one prediction need?">
    <Canvas label={`Levels of ${t.levels.map(l => l.length).join(', ')} reads, ${t.occurrences} in all, from ${t.distinct} different nodes`} height={20 + t.levels.length * 46}>
      {E => { const s = (E - 236) / 2, cap = Math.max(...t.levels.map(l => l.length)) > 12 ? 10 : 12, place = l => { const n = Math.min(l.length, cap), w = l.length > cap ? 190 : 236; return i => [s + (i + 0.5) * w / n, 0]; }; return <g>
        {t.levels.map((l, k) => { const at = place(l), up = k && place(t.levels[k - 1]), y = 14 + k * 46; return <g key={k}>
          {l.slice(0, cap).map((n, i) => { const parent = k ? t.levels[k - 1].findIndex(q => q.path === n.parent) : -1; return <g key={i}>{k && parent < cap ? <Wire r={10} a={[at(i)[0], y]} b={[up(parent)[0], y - 46]} sw={1.1} /> : null}<Node x={at(i)[0]} y={y} c={hues[n.id]}>{n.id}</Node></g>; })}
          {l.length > cap && <T x={s + 236} y={y + 3.6} a="end">+{l.length - cap}</T>}</g>; })}
        <T x={s + 118} y={11 + t.levels.length * 46} c={ink.muted}>{t.levels.map(l => l.length).join(' + ')} reads</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Layers" value={f.length} min={1} max={3} step={1} onChange={n => setF(upTo(n).map(([i]) => f[i] ?? 2))} />
      {f.map((v, i) => <FlowSlider key={i} name={`Neighbors per read, step ${i + 1}`} value={v} min={0} max={8} step={1} onChange={n => setF(replace(f, i, n))} />)}
      <FlowChoice label="The same neighbor twice" options={[[true, 'allowed'], [false, 'not allowed']]} value={again} onChange={setAgain} />
    </FlowControls>
    <FlowReadout><strong>{t.occurrences}</strong> reads come from only {t.distinct} different nodes.</FlowReadout>
  </FlowLab>;
}

export function BlocksLab() {
  const [seed, setSeed] = useState(7), t = sampledSageTrace([2, 1], seed), [b1, b2] = t.blocks;
  return <FlowLab id="message-blocks" label="Which rows does each layer need?">
    <Canvas label={`First table: nodes ${b1.sources.join(', ')}. Second table: nodes ${b1.targets.join(', ')}. Output: node 1 with ${num(t.logit, 4)}`} height={196}>
      {E => { const s = (E - 236) / 2, X = (n, i) => s + 118 + (i - (n - 1) / 2) * 58, rows = [[b1.sources, b1.sources.map(i => t.features[i])], [b1.targets, t.stages[0].output.map(r => r[0])], [b2.targets, [t.logit]]]; return <g>
        {rows.map(([ids, v], k) => ids.map((id, i) => <g key={`${k}${id}`}><Node x={X(ids.length, i)} y={10 + k * 74} c={hues[id]}>{id}</Node><Cells x={X(ids.length, i) - 22} y={22 + k * 74} w={44} rows={[[num(v[i], 2)]]} c={k ? ink.computed : ink.input} /></g>))}
        {[b1, b2].map((b, k) => <g key={k}>{b.targets.map((id, i) => <L key={id} dash="3 3" c={ink.muted} p={[[X(b.sources.length, i), 42 + k * 74], [X(b.targets.length, i) - 5, 72 + k * 74]]} />)}{b.edges.map(([u, v], i) => <L key={i} c={hues[b.sources[u]]} sw={2} p={[[X(b.sources.length, u), 42 + k * 74], [X(b.targets.length, v) + 5, 72 + k * 74]]} />)}</g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'sampled neighbor', line: true, c: ink.input }, { name: 'the node’s own earlier row', line: true, dash: '3 3', c: ink.muted }]} />
    <FlowControls><FlowSlider name="Random seed" value={seed} min={1} max={20} step={1} onChange={setSeed} /></FlowControls>
    <FlowReadout>The first layer reads nodes {b1.sources.join(', ')}; the second reads nodes {b2.sources.join(', ')}. Node 1 gets <strong>{num(t.logit, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function PairMeansLab() {
  const [v, setV] = useState(9), t = pairSamplingTrace(v);
  return <FlowLab id="message-pair-means" label="Does squaring a sampled mean give the right answer on average?">
    <Canvas label={`The six sampled means average ${num(t.expectedMean)}. Their squares average ${num(t.expectedSquare)}, but the square of the full mean is ${num(t.squareFull)}`} max={420} height={178}>
      {E => { const X = n => 10 + n / 9 * (E - 20), Z = n => 10 + n / 75 * (E - 20); return <g><T x={0} y={12} a="start">six sampled means</T><Ruler values={t.pairs.map(p => p.mean)} E={E} y={62} lo={0} hi={9} mean={t.full} />{[0, 3, 6, 9].map(n => <T key={n} x={X(n)} y={87} c={ink.muted}>{n}</T>)}
        <T x={0} y={114} a="start">their squares</T><L plain c={ink.line} p={[[Z(0), 138], [Z(75), 138]]} />{t.pairs.map((p, i) => <Mark key={i} x={Z(p.square)} y={138} c={ink.input} hollow size={3.6} />)}<Mark x={Z(t.expectedSquare)} y={138} shape="diamond" c={ink.param} /><Mark x={Z(t.squareFull)} y={138} shape="triangle" c={ink.computed} />{[0, 25, 50, 75].map(n => <T key={n} x={Z(n) - (n > 60 ? 2 : 0)} y={162} c={ink.muted}>{n}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: `full mean ${num(t.full)}, squared ${num(t.squareFull)}`, shape: 'triangle', c: ink.computed }, { name: `average of the six squares ${num(t.expectedSquare)}`, shape: 'diamond', c: ink.param }]} />
    <FlowControls><FlowSlider name="Last neighbor" value={v} min={0} max={12} step={1} onChange={setV} /></FlowControls>
    <FlowReadout>The means are right on average ({num(t.expectedMean)}). The squares are too large by <strong>{num(t.gap)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function BatchLab() {
  const [b, setB] = useState(8), [ok, setOk] = useState(true), t = independentBatchTrace(b, ok), side = i => (i < 3 ? ink.input : ink.param);
  return <FlowLab id="message-batch" label="Can two graphs share one table without mixing?">
    <Canvas label={`Outputs ${t.output.map(v => num(v)).join(', ')}`} height={144}>
      {E => { const s = (E - 236) / 2; return <g><T x={s + 34} y={12} c={ink.input}>value</T><T x={s + 124} y={12}>reads</T><T x={s + 214} y={12} c={ink.computed}>result</T>
        {t.features.map((v, i) => <g key={i}><T x={s + 2} y={34 + i * 24} a="start" c={side(i)} b>{i < 3 ? 'A' : 'B'}</T><Cells x={s + 18} y={20 + i * 24} w={32} h={22} rows={[[num(v)]]} c={side(i)} />{t.adjacency[i].map((w, j) => <Cells key={j} x={s + 64 + j * 24} y={20 + i * 24} h={22} rows={[[w]]} c={w ? (i < 3 === j < 3 ? side(i) : ink.backward) : ink.axis} sw={w ? 2.4 : 0.8} text={w ? ink.text : ink.muted} />)}
          <Cells x={s + 196} y={20 + i * 24} w={38} h={22} rows={[[num(t.output[i])]]} c={Math.abs(t.output[i] - t.expected[i]) > 1e-9 ? ink.backward : ink.computed} sw={Math.abs(t.output[i] - t.expected[i]) > 1e-9 ? 2.8 : 1.4} /></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Graph B starts at row" options={[[true, '3 (correct)'], [false, '2 (bug)']]} value={ok} onChange={setOk} /><FlowSlider name="First value of B" value={b} min={-4} max={12} step={1} onChange={setB} /></FlowControls>
    <FlowReadout>{ok ? <>Graph A keeps <strong>{t.output.slice(0, 3).map(v => num(v)).join(', ')}</strong> whatever B holds.</> : <>A message now crosses between the graphs, and the outlined results are wrong.</>}</FlowReadout>
  </FlowLab>;
}

export function TypedLab() {
  const [a, setA] = useState(1), [swap, setSwap] = useState(false), maps = swap ? [-1, 2] : [2, -1], parts = [a * maps[0], 3 * maps[1]], kinds = [['single', ink.param], ['double', ink.computed]], of = i => kinds[swap ? 1 - i : i];
  return <FlowLab id="message-bonds" label="What changes when the two bonds trade places?">
    <Canvas label={`Messages ${parts.map(v => num(v)).join(' and ')} add up to ${num(add(parts))}`} height={104}>
      {E => { const s = (E - 236) / 2; return <g><T x={s + 18} y={12} c={ink.input}>atom</T><T x={s + 94} y={12}>bond</T>{[a, 3].map((v, i) => { const y = 32 + i * 46; return <g key={i}><Node x={s + 18} y={y} r={14} c={ink.input}>{num(v)}</Node><L plain c={of(i)[1]} p={[[s + 33, y - 2], [s + 62, y - 2]]} sw={2} />{of(i)[0] === 'double' && <L plain c={of(i)[1]} p={[[s + 33, y + 3], [s + 62, y + 3]]} sw={2} />}
        <Cells x={s + 64} y={y - 9} w={58} rows={[[`${of(i)[0]}`]]} c={of(i)[1]} /><L p={[[s + 124, y], [s + 176, 55 + (i ? 5 : -5)]]} /></g>; })}
        <T x={s + 150} y={22} c={ink.computed}>{num(parts[0])}</T><T x={s + 150} y={99} c={ink.computed}>{num(parts[1])}</T><Op x={s + 183} y={55} /><L p={[[s + 190, 55], [s + 198, 55]]} /><Cells x={s + 200} y={45} w={36} h={20} rows={[[num(add(parts))]]} sw={2.6} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'single bond: multiplies by 2', shape: 'square', c: ink.param, hollow: true }, { name: 'double bond: multiplies by −1', shape: 'square', c: ink.computed, hollow: true }]} />
    <FlowControls><FlowChoice label="Bonds" options={[[false, 'as drawn'], [true, 'traded']]} value={swap} onChange={setSwap} /><FlowSlider name="First atom" value={a} min={-4} max={6} step={1} onChange={setA} /></FlowControls>
    <FlowReadout>The receiver gets {num(parts[0])} + ({num(parts[1])}) = <strong>{num(add(parts))}</strong>.</FlowReadout>
  </FlowLab>;
}

export function TypedLibraryFigure() {
  const t = typedLibraryTrace(), f = rows => rows.map(r => r.map(v => num(v, 2)));
  return <Figure id="bond-matrices"><Canvas label="Each sender row is multiplied by the matrix of its own bond, and the two messages are added" height={184}>
    {E => { const x = (E - 236) / 2; return <g><T x={x + 46} y={12} c={ink.param}>bond matrix</T><T x={x + 120} y={12} c={ink.input}>row</T><T x={x + 184} y={12} c={ink.computed}>message</T>
      {t.maps.map((m, k) => { const y = 20 + k * 66; return <g key={k}><Cells x={x + 4} y={y} w={40} rows={f(m)} c={k ? ink.computed : ink.param} /><T x={x + 95} y={y + 30}>×</T><Cells x={x + 108} y={y + 9} rows={t.donors[k].map(v => [num(v)])} c={ink.input} /><T x={x + 146} y={y + 30}>=</T><Cells x={x + 162} y={y} w={44} rows={t.messages[k].map(v => [num(v, 2)])} /></g>; })}
      <T x={x + 118} y={172} a="end" b c={ink.text}>sum</T>{t.output.map((v, i) => <Cells key={i} x={x + 126 + i * 36} y={158} w={36} h={20} rows={[[num(v, 2)]]} c={ink.text} sw={2.2} />)}</g>; }}
  </Canvas></Figure>;
}

export function ProgramLab() {
  const [a, setA] = useState(2), [t, setT] = useState(2), row = programTrace(a).history[t], at = [[34, 20], [34, 92], [118, 56], [206, 56]];
  return <FlowLab id="message-program" label="When does a change in a reach d?">
    <Canvas label={`Round ${t}: a ${num(row[0])}, b ${num(row[1])}, c ${num(row[2])}, d ${num(row[3])}`} height={128}>
      {E => { const s = (E - 236) / 2, p = at.map(([x, y]) => [s + x, y]); return <g>{[[0, 2, '×1'], [1, 2, '×1'], [2, 3, '×2']].map(([u, v, w], i) => <g key={i}><Wire a={p[u]} b={p[v]} c={hues[u]} sw={2} /><T x={s + [86, 86, 160][i]} y={[26, 94, 49][i]} c={ink.param}>{w}</T></g>)}
        {p.map(([x, y], i) => <g key={i}><Node x={x} y={y} c={hues[i]}>{'abcd'[i]}</Node><Cells x={x - 18} y={y + 12} w={36} rows={[[num(row[i])]]} c={i > 1 ? ink.computed : ink.input} /></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Value of a" value={a} min={-5} max={5} step={1} onChange={setA} /><FlowSlider name="Round" value={t} min={0} max={2} step={1} onChange={setT} /></FlowControls>
    <FlowReadout>{['Only a and b have values.', <>c is {num(row[2])}, but d still read the old c: <strong>0</strong>.</>, <>d is now <strong>{num(row[3])}</strong>, as in the program.</>][t]}</FlowReadout>
  </FlowLab>;
}

export function TrafficLab() {
  const [lag, setLag] = useState(4), [back, setBack] = useState(false), t = trafficTrace(lag, back), v = [[lag, 6], [8, 10], [12, 14]];
  return <FlowLab id="message-traffic" label="Which readings may the forecast for B use?">
    <Canvas label={`The forecast for B is ${num(t.output)} vehicles per minute`} height={136}>
      {E => { const s = (E - 236) / 2, at = [40, 118, 196]; return <g>{[0, 1].map(i => <Wire key={i} a={[s + at[back ? i + 1 : i], 12]} b={[s + at[back ? i : i + 1], 12]} sw={2} />)}
        {at.map((c, i) => <g key={i}><Node x={s + c} y={12} c={hues[i]}>{'ABC'[i]}</Node><Cells x={s + c - 34} y={44} w={34} rows={[v[i].map(n => num(n))]} c={ink.axis} sw={1} /><T x={s + c - 17} y={38} c={ink.muted}>t₀</T><T x={s + c + 17} y={38} c={ink.muted}>t₁</T></g>)}
        {[[t.source, 0], [1, 1]].map(([i, k]) => <g key={k}><R x={s + at[i] - 34 + k * 34} y={44} w={34} h={18} r={0} c={ink.text} sw={2.8} /><L p={[[s + at[i] - 17 + k * 34, 64], [s + 118 + (k ? 5 : i ? 14 : -9), 98]]} c={hues[i]} /></g>)}
        <Cells x={s + 96} y={101} w={44} h={20} rows={[[num(t.output)]]} sw={2.6} /><T x={s + 90} y={115} a="end">B at t₂</T><T x={s + 146} y={115} a="start" c={ink.muted}>half each</T></g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Traffic flows" options={[[false, 'A to C'], [true, 'C to A']]} value={back} onChange={setBack} /><FlowSlider name="Earlier reading of A" value={lag} min={0} max={20} step={1} onChange={setLag} /></FlowControls>
    <FlowReadout>B uses its own reading 10 and the earlier reading of {back ? 'C' : 'A'}: the forecast is <strong>{num(t.output)}</strong>.</FlowReadout>
  </FlowLab>;
}
