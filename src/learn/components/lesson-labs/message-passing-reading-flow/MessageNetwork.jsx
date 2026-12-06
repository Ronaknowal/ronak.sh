import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, C, Canvas, Cells, Figure, Key, L, Mark, Node, Op, Pick, R, T, Table, Wire, hues, ink, num, vec } from './MessageShared.jsx';
import { upTo } from './MessageBasics.jsx';
import { normal } from './MessageConvolution.jsx';
import examples from '../../../data/message-passing-examples.json';
import { sparsePathComparison } from '../../../data/message-sparse-flow-models.js';

/* Sections 5 and 6: what a model may see, the observed network, the fits and sparse messages. */

export function KnownGraphLab() {
  const [v, setV] = useState(4), [seen, setSeen] = useState(true), out = 2 + 1 + (seen ? v : 0), at = [40, 118, 196];
  return <FlowLab id="message-known-graph" label="What reaches paper 1, and what reaches the loss?">
    <Canvas label={`Paper 1 becomes ${num(out)}. Only the label of paper 1 enters the loss`} height={172}>
      {E => { const s = (E - 236) / 2; return <g>
        <T x={s + 118} y={12} c={ink.input}>available values</T>
        {at.map((c, i) => { const on = i < 2 || seen; return <g key={i}><Node x={s + c} y={30} c={on ? hues[i] : ink.axis}>{i}</Node><Cells x={s + c - 18} y={46} w={36} rows={[[on ? num([1, 2, v][i]) : '—']]} c={on ? ink.input : ink.axis} dash={on ? undefined : '3 3'} />
          {on ? <L c={hues[i]} p={[[s + c, 67], [s + (i === 1 ? 118 : i ? 144 : 92), 84]]} /> : null}</g>; })}
        <Cells x={s + 91} y={87} w={54} h={20} rows={[[num(out)]]} sw={2.4} /><T x={s + 152} y={101} a="start" c={ink.computed}>new 1</T>
        <L p={[[s + 118, 109], [s + 118, 122]]} /><Box x={s + 91} y={124} w={54} h={20}>loss</Box>
        <T x={s + 34} y={134} c={ink.muted}>labels of</T><T x={s + 34} y={148} c={ink.muted}>0 and 2:</T><T x={s + 34} y={162} c={ink.muted}>hidden</T>
        <L p={[[s + 170, 134], [s + 147, 134]]} /><T x={s + 204} y={131} c={ink.param}>label</T><T x={s + 204} y={145} c={ink.param}>of 1</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Paper 2 is" options={[[true, 'available'], [false, 'not available']]} value={seen} onChange={setSeen} />
      <FlowSlider name="Value of paper 2" value={v} min={-4} max={6} step={1} onChange={setV} />
    </FlowControls>
    <FlowReadout>Paper 1 becomes <strong>{num(out)}</strong>. {seen ? 'It reads the value of paper 2, but never its label.' : 'Paper 2 sends nothing, so its value no longer matters.'}</FlowReadout>
  </FlowLab>;
}

export function ArrivingFigure() {
  return <Figure id="arriving-paper"><Canvas label="The layer is fitted on papers 0 and 1. Later paper 2 arrives; the same learned map is used on the larger graph, with degrees counted again" height={170}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={12} a="start">while fitting</T>
      <Wire both a={[x + 24, 36]} b={[x + 104, 36]} />{[0, 1].map(i => <g key={i}><Node x={x + 24 + i * 80} y={36} c={hues[i]}>{i}</Node><T x={x + 24 + i * 80} y={60} c={ink.muted}>deg 2</T></g>)}
      <L p={[[x + 116, 36], [x + 166, 36]]} /><Box x={x + 168} y={26} w={66} h={20} c={ink.param} text={ink.param}>fit map W</Box>
      <L p={[[x + 201, 48], [x + 201, 94]]} c={ink.param} /><T x={x + 193} y={76} a="end" c={ink.param}>same W</T>
      <T x={x} y={100} a="start">later</T>
      <Wire both a={[x + 24, 124]} b={[x + 84, 124]} /><Wire both a={[x + 84, 124]} b={[x + 144, 124]} />{[0, 1, 2].map(i => <g key={i}><Node x={x + 24 + i * 60} y={124} c={hues[i]}>{i}</Node><T x={x + 24 + i * 60} y={148} c={i === 1 ? ink.text : ink.muted}>deg {[2, 3, 2][i]}</T></g>)}
      <L p={[[x + 156, 124], [x + 166, 124]]} /><Box x={x + 168} y={97} w={66} h={54} c={ink.param} text={ink.param}>use W</Box>
    </g>; }}
  </Canvas></Figure>;
}

export function CutoffLab() {
  const [late, setLate] = useState(0), [link, setLink] = useState(1), on = Boolean(late && link), deg = [1, on ? 2 : 1, on ? 1 : 0];
  return <FlowLab id="message-cutoff" label="What may be used when the prediction is made?">
    <Canvas label={`At ${late ? 't1' : 't0'} the degrees are ${deg.join(', ')}`} height={146}>
      {E => { const s = (E - 236) / 2, at = [40, 118, 196]; return <g>
        <T x={s + 157} y={12} c={late ? ink.text : ink.backward}>{late ? (link ? 'observed' : 'no link') : 'to predict'}</T>
        <Wire both a={[s + 40, 32]} b={[s + 118, 32]} />{on ? <Wire both a={[s + 118, 32]} b={[s + 196, 32]} /> : <Wire plain dash="4 4" c={ink.backward} a={[s + 118, 32]} b={[s + 196, 32]} />}
        {at.map((c, i) => <g key={i}><Node x={s + c} y={32} c={hues[i]}>{i}</Node><T x={s + c} y={57} c={ink.muted}>degree</T><Cells x={s + c - 12} y={63} rows={[[deg[i]]]} c={i && on ? ink.text : ink.axis} sw={i && on ? 2.6 : 1.4} /></g>)}
        <L p={[[s + 10, 112], [s + 230, 112]]} />{['t₀', 't₁'].map((n, i) => <g key={n}><L plain p={[[s + 70 + i * 90, 106], [s + 70 + i * 90, 118]]} c={i === late ? ink.text : ink.axis} sw={i === late ? 3.4 : 1.4} /><T x={s + 70 + i * 90} y={133} c={i === late ? ink.text : ink.muted}>{n}</T></g>)}
        <T x={s + 70 + late * 90} y={101} c={ink.text}>inputs up to here</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Use information up to" options={[[0, 't₀'], [1, 't₁']]} value={late} onChange={setLate} /><FlowChoice label="Link 1—2 appears at t₁" options={[[1, 'yes'], [0, 'no']]} value={link} onChange={setLink} /></FlowControls>
    <FlowReadout>{on ? <>The link is now in the graph, and <strong>two degrees</strong> changed with it. A forecast made at t₀ could not know either.</> : late ? 'No link appeared, so the inputs are the same at both times.' : 'At t₀ the link 1—2 is the question, so it is in neither the messages nor the degrees.'}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- the observed network */

const { graph, roles, summary } = examples;
const place = [[156.5, 110.5], [124.9, 141], [157.3, 158.4], [178.1, 142.7], [141, 47.7], [172.2, 95], [113.4, 81.5], [180.5, 116], [135.5, 71.9], [164.9, 193.3], [162.6, 73.1], [176.3, 170.9], [200.2, 145.1], [38.5, 166.6], [40.5, 203.3], [36.6, 121.2], [192, 85.2], [130.3, 196.5], [58.6, 127.2], [26.1, 186.2], [116.6, 236.8], [99.3, 99.5], [163.1, 48.1], [79.3, 135.4], [142.5, 238.6], [131.7, 218.8], [56.7, 237.5], [147.8, 178.4], [32.5, 143.1], [77.9, 225.8], [96.4, 121.6], [94.4, 209.7], [63.3, 204.3], [93.1, 177.5]].map(([x, y]) => [10 + (x - 26.1) * 1.24, 10 + (y - 47.7) * 1.4]);
export const clubs = ['#83b4e8', '#e4b752'];
const roleOf = id => (roles.fit.includes(id) ? 'fit' : roles.development.includes(id) ? 'development' : 'assessment');

export function KarateFigure() {
  return <Figure id="karate-club"><Canvas label="The 34 club members and their 78 relationships. Squares are the ten members whose club is known while fitting" height={288}>
    {E => { const x = (E - 236) / 2, at = i => [x + place[i][0], place[i][1]]; return <g>
      {graph.edges.map(([a, b]) => <Wire key={`${a}-${b}`} plain r={8} sw={1} c="#57524a" a={at(a)} b={at(b)} />)}
      {graph.nodes.map(({ id, club }) => { const [cx, cy] = at(id), role = roleOf(id); return <g key={id}>
        {role === 'fit' ? <R x={cx - 8} y={cy - 8} w={16} h={16} c={clubs[club]} fill={ink.fill} sw={2.6} r={1} /> : <C x={cx} y={cy} r={8} c={clubs[club]} sw={role === 'development' ? 2.6 : 1.3} />}
        <T x={cx} y={cy + 3.6} c={ink.text}>{id}</T></g>; })}
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'joined Mr. Hi’s club', line: true, c: clubs[0] }, { name: 'joined the officers’ club', line: true, c: clubs[1] }, { name: 'square: club known while fitting (10)', shape: 'square', c: ink.text, hollow: true }, { name: 'thick circle: development (6); thin circle: assessment (18)', shape: 'circle', c: ink.text, hollow: true }]} /></Figure>;
}

const near = id => graph.edges.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : [])).sort((a, b) => a - b);
const linked = new Set(graph.edges.map(([a, b]) => `${a}-${b}`));
export const members = graph.nodes.map(({ id, degree }) => [id, `member ${id} (${degree} ${degree === 1 ? 'friend' : 'friends'})`]);
/** One member, its friends in a column, and arcs between friends who know each other. */
export function Ego({ E, id, gone = [], arcs = true, children }) {
  const list = near(id), x = (E - 236) / 2, y = i => 14 + i * 18, mid = y((list.length - 1) / 2);
  return <g>
    {arcs && list.flatMap((a, i) => list.slice(i + 1).map((b, j) => (linked.has(`${a}-${b}`) ? <Wire key={`${a}-${b}`} plain c={ink.param} sw={1.5} r={8.5} bend={-(9 + 5.2 * (j + 1))} a={[x + 106, y(i)]} b={[x + 106, y(i + j + 1)]} /> : null)))}
    {list.map((f, i) => <g key={f}><Wire plain r={9} a={[x + 14, mid]} b={[x + 106, y(i)]} c={gone.includes(f) ? ink.backward : ink.line} dash={gone.includes(f) ? '3 4' : undefined} sw={1.3} /><Node x={x + 106} y={y(i)} r={8} sw={1.4} c={gone.includes(f) ? ink.backward : ink.input}>{f}</Node></g>)}
    <Node x={x + 14} y={mid} r={10} c={ink.text} sw={2.8}>{id}</Node>{children}</g>;
}
export const egoHeight = id => Math.max(60, near(id).length * 18 + 12);

export function MemberLab() {
  const [id, setId] = useState(0), n = near(id).length, node = graph.nodes[id], possible = n * (n - 1) / 2, known = Math.round(node.clustering * possible);
  return <FlowLab id="message-member-row" label="Which three numbers describe this member?">
    <Canvas label={`Member ${id} has ${n} friends; ${known} of ${possible} pairs of friends know each other`} height={egoHeight(id)}>{E => <Ego E={E} id={id} />}</Canvas>
    <FlowControls><Pick label="Member" value={id} options={members} onChange={v => setId(Number(v))} /></FlowControls>
    <Key items={[{ name: 'two friends who also know each other', line: true, c: ink.param }]} />
    <FlowReadout>{n} {n === 1 ? 'friend' : 'friends'}; {known} of {possible} pairs of friends know each other. The row is <strong>[1, {num(n / 33)}, {num(node.clustering)}]</strong>.</FlowReadout>
  </FlowLab>;
}

export function PipelineFigure() {
  const u = 3, top = 34;
  const slab = (x, w, c) => <g><R x={x} y={top} w={w * u} h={34 * u} c={c} fill={ink.fill} r={0} sw={1.6} />{upTo(w - 1).map(([i]) => <L key={i} plain sw={0.6} c={c} p={[[x + (i + 1) * u, top], [x + (i + 1) * u, top + 34 * u]]} />)}</g>;
  return <Figure id="two-layer-model"><Canvas label="A table of 34 members by 3 features becomes 34 by 16 hidden values and then 34 by 2 class scores. Only the rows of the ten fitting members reach the loss" height={166}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 12} y={26} c={ink.input}>34×3</T>{slab(x + 7, 3, ink.input)}<L p={[[x + 20, 85], [x + 32, 85]]} />
      <Box x={x + 34} y={64} w={34} h={42} text={ink.param} c={ink.param}>GCN</Box><L p={[[x + 70, 85], [x + 80, 85]]} />
      <T x={x + 106} y={26} c={ink.computed}>34×16</T>{slab(x + 82, 16, ink.computed)}<L p={[[x + 132, 85], [x + 142, 85]]} />
      <Box x={x + 144} y={64} w={34} h={42} text={ink.param} c={ink.param}>GCN</Box><L p={[[x + 180, 85], [x + 188, 85]]} />
      <T x={x + 194} y={26} c={ink.computed}>34×2</T>{slab(x + 190, 2, ink.computed)}
      {roles.fit.map(i => <L key={i} plain c={ink.text} sw={1.6} p={[[x + 190, top + (i + 0.5) * u], [x + 206, top + (i + 0.5) * u]]} />)}
      <L p={[[x + 208, 85], [x + 214, 85], [x + 214, 142]]} /><Box x={x + 190} y={144} w={46} h={20}>loss</Box>
      <T x={x + 182} y={158} a="end">10 known clubs</T>
    </g>; }}
  </Canvas></Figure>;
}

const families = ['mlp', 'gcn', 'sage', 'gat'];
export const familyNames = { mlp: 'MLP', gcn: 'GCN', sage: 'GraphSAGE', gat: 'GAT' };
const marks = [['circle', ink.input], ['square', ink.param], ['triangle', ink.computed]];

export function ResultsFigure() {
  return <Figure id="assessment-results"><Canvas label="Assessment members classified correctly out of 18. MLP 10, 10, 10. GCN 8, 8, 8. GraphSAGE 10, 11, 9. GAT 9, 9, 9. Majority class 9. Label propagation 16" max={420} height={218}>
    {E => { const X = v => 14 + v / 18 * (E - 28); return <g>
      {[0, 6, 12, 18].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[X(v), 4], [X(v), 182]]} /><T x={X(v)} y={197} c={ink.muted}>{v}</T></g>)}
      <L plain c={ink.backward} dash="4 3" p={[[X(9), 4], [X(9), 182]]} /><L plain c={ink.text} dash="4 3" p={[[X(16), 4], [X(16), 182]]} />
      {families.map((f, k) => { const y = 26 + k * 45; return <g key={f}><T x={18} y={y - 8} a="start" c={ink.text}>{familyNames[f]}</T>
        {summary.filter(r => r.model === f).map((r, i) => <Mark key={r.seed} x={X(r.correct.assessment)} y={y - 6 + i * 11} shape={marks[i][0]} c={marks[i][1]} size={4} />)}</g>; })}
      <T x={E / 2} y={213}>correct out of 18</T>
    </g>; }}
  </Canvas>
  <Key items={[...[11, 29, 47].map((s, i) => ({ name: `seed ${s}`, shape: marks[i][0], c: marks[i][1] })), { name: 'always guess the larger club: 9', line: true, dash: '4 3', c: ink.backward }, { name: 'label propagation: 16', line: true, dash: '4 3', c: ink.text }]} /></Figure>;
}

export function LossLab() {
  const [f, setF] = useState('gcn'), runs = summary.filter(r => r.model === f), epochs = [1, 10, 50, 100, 300];
  return <FlowLab id="message-fit-loss" label="Did the model learn its ten known answers?">
    <Canvas label={`${familyNames[f]}: fitting loss at epochs 1, 10, 50, 100 and 300 for three seeds`} max={420} height={186}>
      {E => { const X = e => 34 + Math.sqrt((e - 1) / 299) * (E - 52), Y = v => 146 - v / 0.8 * 124; return <g>
        <T x={0} y={12} a="start" c={ink.muted}>fitting loss</T>
        {[0, 0.4, 0.8].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[34, Y(v)], [E - 12, Y(v)]]} /><T x={28} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {epochs.map(e => <T key={e} x={X(e)} y={165} c={ink.muted}>{e}</T>)}<T x={(E + 22) / 2} y={181}>epoch</T>
        {runs.map((r, i) => <g key={r.seed}><L plain c={marks[i][1]} sw={1.6} p={r.history.map(h => [X(h.epoch), Y(h.fit_loss)])} />{r.history.map(h => <Mark key={h.epoch} x={X(h.epoch)} y={Y(h.fit_loss)} shape={marks[i][0]} c={marks[i][1]} size={3.6} />)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Model" options={families.map(k => [k, familyNames[k]])} value={f} onChange={setF} /></FlowControls>
    <Key items={runs.map((r, i) => ({ name: `seed ${r.seed}: loss ${num(r.history[4].fit_loss)} after 300 epochs`, shape: marks[i][0], c: marks[i][1] }))} />
    <Table caption={`${familyNames[f]}: correct answers in each group`} headings={['Seed', 'Fitting', 'Development', 'Assessment']} rows={runs.map(r => [r.seed, `${r.correct.fit} of 10`, `${r.correct.development} of 6`, `${r.correct.assessment} of 18`])} />
  </FlowLab>;
}

/* ---------------------------------------------------------------- sparse messages */

export function SparseLab() {
  const [kind, setKind] = useState('gcn'), [edge, setEdge] = useState(true), [v, setV] = useState(4), t = sparsePathComparison(edge, v);
  const open = t.openRoutes || [], rows = [0, 1, 2].map(r => (kind === 'gcn' ? t.gcnRoutes.filter(q => q.receiver === r).map(q => [q.sender, q.coefficient]) : kind === 'gat' ? t.gat[r].routes.map(q => [q.sender, q.coefficient]) : open.filter(q => q[1] === r).map((q, i, all) => [q[0], 1 / all.length])).sort((a, b) => a[0] - b[0]));
  const lines = rows.map(g => Math.max(1, g.length)), total = lines.reduce((a, b) => a + b, 0);
  return <FlowLab id="message-sparse" label="How does a list of messages replace the square matrix?">
    <Canvas label={`${rows.flat().length} messages are added up at three receivers`} height={150}>
      {E => { const s = (E - 236) / 2; let y = 20; return <g>
        <T x={s + 24} y={12}>message</T><T x={s + 78} y={12} c={ink.param}>weight</T><T x={s + 122} y={12} c={ink.input}>value</T><T x={s + 166} y={12}>part</T><T x={s + 216} y={12} c={ink.computed}>sum</T>
        {rows.map((g, r) => { const y0 = y; y += lines[r] * 18 + 1; const sum = g.reduce((a, [u, w]) => a + w * t.features[u], 0); return <g key={r}>
          {g.length ? g.map(([u, w], i) => <g key={u}><T x={s + 24} y={y0 + i * 18 + 12.6} c={hues[u]}>{u} → {r}</T><Cells x={s + 58} y={y0 + i * 18} w={40} rows={[[num(w)]]} c={ink.param} sw={1} /><Cells x={s + 104} y={y0 + i * 18} w={36} rows={[[num(t.features[u])]]} c={ink.input} sw={1} /><Cells x={s + 146} y={y0 + i * 18} w={42} rows={[[num(w * t.features[u])]]} c={hues[u]} sw={1} /></g>)
            : <T x={s + 8} y={y0 + 12.6} a="start" c={ink.muted}>no message to {r}</T>}
          <Cells x={s + 194} y={y0} w={42} h={lines[r] * 18} rows={[[num(sum)]]} sw={2.2} /></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Weights of" options={[['gcn', 'GCN'], ['sage', 'GraphSAGE'], ['gat', 'GAT']]} value={kind} onChange={setKind} />
      <FlowChoice label="Edge 1—2" options={[[true, 'keep'], [false, 'remove']]} value={edge} onChange={setEdge} />
      <FlowSlider name="Value of paper 2" value={v} min={-8} max={8} step={1} onChange={setV} />
    </FlowControls>
    <FlowReadout>{total && kind === 'gcn' ? (edge ? <>The messages give {vec(t.sparseOutput)}, exactly what the square matrix gives.</> : <>The weights were rebuilt. The old ones would still give paper 1 the value <strong>{num(t.cachedOutput[1])}</strong> instead of {num(t.sparseOutput[1])}.</>) : kind === 'sage' ? 'Each sum is the mean of the neighbors. The own branch is added afterwards.' : 'The weights into each receiver add up to 1.'}</FlowReadout>
  </FlowLab>;
}

export function DirectedFigure() {
  return <Figure id="two-edge-lists"><Canvas label="Four nodes. Graph A joins 0 and 1 and leaves 2 and 3 alone. Graph B also has a message from 3 to 1" height={146}>
    {E => { const x = (E - 236) / 2, at = [[30, 0], [90, 0], [150, 0], [210, 0]]; return <g>{['graph A', 'graph B'].map((name, k) => { const y = 36 + k * 74; return <g key={name}>
      <T x={x + 120} y={y - 24} c={ink.text}>{name}</T>
      <Wire both a={[x + 30, y]} b={[x + 90, y]} />{k ? <Wire a={[x + 210, y]} b={[x + 90, y]} bend={-22} c={hues[3]} sw={2.4} /> : null}
      {at.map(([c], i) => <Node key={i} x={x + c} y={y} c={hues[i]}>{i}</Node>)}</g>; })}</g>; }}
  </Canvas></Figure>;
}
