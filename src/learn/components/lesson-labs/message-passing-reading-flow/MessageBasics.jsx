import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, Canvas, Cells, Figure, Key, L, Mark, Node, Op, Pick, R, T, Wire, hues, ink, num, vec } from './MessageShared.jsx';

/* Sections 1 and 2: the graph, its storage, one message-passing round and its reach. */

export const replace = (list, i, value) => list.map((old, j) => (j === i ? value : old));
export const upTo = (n, name = v => v) => Array.from({ length: n }, (_, i) => [i, name(i)]);
export const mul = (matrix, x) => matrix.map(row => row.reduce((s, a, j) => s + a * x[j], 0));
const path = [[0, 1, 0], [1, 0, 1], [0, 1, 0]];
const features = [[1, 0], [2, 1], [4, -1]];
/** One value slider for a chosen paper. */
export function PaperValue({ values, onChange, min = -8, max = 8, step = 0.5, name = 'Paper', start = 2 }) {
  const [paper, setPaper] = useState(start);
  return <><FlowChoice label={name} options={upTo(values.length)} value={paper} onChange={setPaper} />
    <FlowSlider name={`Value of ${name.toLowerCase()} ${paper}`} value={values[paper]} min={min} max={max} step={step} onChange={v => onChange(replace(values, paper, v))} /></>;
}

/** Section 1: papers, rows, edges, and where a graph layer sits. */
export function AnatomyFigure() {
  return <Figure id="paper-graph"><Canvas label="Three papers joined by two edges, each with a row of two numbers. A graph layer gives every paper a new row from its own row and the rows of the papers it is joined to; a prediction layer turns each new row into subject scores" height={238}>
    {E => { const x = (E - 236) / 2, at = [34, 118, 202]; return <g>
      <T x={x + 76} y={12} c={ink.muted}>edge</T><T x={x + 160} y={12} c={ink.muted}>edge</T>
      <Wire both a={[x + 34, 24]} b={[x + 118, 24]} /><Wire both a={[x + 118, 24]} b={[x + 202, 24]} />
      {at.map((c, i) => <g key={i}><Node x={x + c} y={24} c={hues[i]}>{i}</Node>
        <Cells x={x + c - 24} y={44} rows={[features[i].map(v => num(v))]} c={ink.input} />
        <Cells x={x + c - 24} y={130} rows={[['?', '?']]} />
        <L p={[[x + c, 150], [x + c, 190]]} /><Box x={x + c - 31} y={192} w={62} h={20} c={ink.computed}>scores</Box></g>)}
      <T x={x + 118} y={77} c={ink.input}>rows of features</T>
      {at.map((to, v) => at.map((from, u) => (Math.abs(u - v) < 2 ? <L key={`${u}${v}`} c={hues[u]} p={[[x + from + (v - u) * 5, 84], [x + to - (v - u) * 8, 127]]} /> : null)))}
      <T x={x + 76} y={174} c={ink.computed}>new</T><T x={x + 160} y={174} c={ink.computed}>rows</T>
      <T x={x + 118} y={232} c={ink.muted}>one prediction per paper</T>
    </g>; }}
  </Canvas></Figure>;
}

const pairs = [[0, 1], [1, 0], [1, 2], [2, 1], [0, 2], [2, 0]];
export function DirectionLab() {
  const [a, setA] = useState(path), [pair, setPair] = useState(0), [both, setBoth] = useState(false), [u, v] = pairs[pair];
  const edit = w => setA(a.map((row, i) => row.map((old, j) => ((i === v && j === u) || (both && i === u && j === v) ? w : old))));
  const link = on => { setBoth(on); if (on) setA(a.map((row, i) => row.map((w, j) => Math.max(w, a[j][i])))); };
  const list = pairs.filter(([s, r]) => a[r][s] > 0), at = [30, 118, 206];
  return <FlowLab id="message-direction" label="Which cell permits a message, and how much does it carry?">
    <Canvas label={`Messages: ${list.map(([s, r]) => `${s} to ${r} with strength ${num(a[r][s])}`).join(', ') || 'none'}`} height={268}>
      {E => { const x = (E - 236) / 2, p = at.map(c => [x + c, 48]); return <g>
        {list.map(([s, r]) => <Wire key={`${s}${r}`} a={p[s]} b={p[r]} bend={Math.abs(s - r) === 2 ? 34 : 7} sw={0.8 + a[r][s] * 0.8} c={s === u && r === v ? ink.text : hues[s]} />)}
        {p.map(([c, y], i) => <Node key={i} x={c} y={y} c={hues[i]}>{i}</Node>)}
        <T x={x + 118} y={108} c={ink.muted}>from paper</T>
        {[0, 1, 2].map(i => <g key={i}><T x={x + 92 + i * 28} y={122} c={hues[i]}>{i}</T><T x={x + 70} y={141 + i * 20} a="end" c={hues[i]}>to {i}</T></g>)}
        <Cells x={x + 78} y={127} w={28} h={20} rows={a.map(row => row.map(w => num(w)))} c={ink.axis} />
        <R x={x + 78 + u * 28} y={127 + v * 20} w={28} h={20} c={ink.text} sw={2.8} r={0} />
        {['from', 'to'].map((name, k) => <g key={name}><T x={x + 34} y={226 + k * 20} a="end" c={ink.muted}>{name}</T>
          {list.map((e, i) => <Cells key={i} x={x + 42 + i * 26} y={213 + k * 20} w={26} h={20} rows={[[e[k]]]} c={hues[e[k]]} />)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Message" value={pair} options={pairs.map(([s, r], i) => [i, `from ${s} to ${r}`])} onChange={i => setPair(Number(i))} />
      <FlowSlider name="Strength" value={a[v][u]} min={0} max={4} step={0.5} onChange={edit} />
      <FlowChoice label="Change" options={[[false, 'this direction'], [true, 'both directions']]} value={both} onChange={link} />
    </FlowControls>
    <FlowReadout>Row {v}, column {u} holds <strong>{num(a[v][u])}</strong>, so paper {v} {a[v][u] ? `reads paper ${u}` : `cannot read paper ${u}`}. The reverse cell holds {num(a[u][v])}.</FlowReadout>
  </FlowLab>;
}

export function GrowLab() {
  const [n, setN] = useState(4);
  return <FlowLab id="message-graph-size" label="What grows when the graph has more papers?">
    <Canvas label={`${n} papers, ${n} rows of two numbers and a ${n} by ${n} matrix. The four messages stay the same`} height={34 + n * 18}>
      {E => { const x = (E - 218) / 2; return <g>
        <T x={x + 46} y={12} c={ink.input}>rows</T><T x={x + 100 + n * 9} y={12} c={ink.muted}>who reads whom</T>
        {upTo(n).map(([i]) => <g key={i}><Node x={x + 9} y={31 + i * 18} r={7.5} c={hues[i]}>{i}</Node>
          <Cells x={x + 22} y={22 + i * 18} rows={[(features[i] || [0, 0]).map(v => num(v))]} c={ink.input} />
          <Cells x={x + 100} y={22 + i * 18} w={18} rows={[upTo(n).map(([j]) => (i < 3 && j < 3 ? path[i][j] : 0))]} c={ink.axis} /></g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Papers" value={n} min={3} max={6} step={1} onChange={setN} /></FlowControls>
    <FlowReadout>The matrix now has <strong>{n * n}</strong> cells, but only 4 messages are permitted.</FlowReadout>
  </FlowLab>;
}

export function TaskFigure() {
  const row = (x, y, i, key) => <g key={key}><Node x={x + 9} y={y} r={7.5} c={hues[i]}>{i}</Node><Cells x={x + 22} y={y - 9} rows={[features[i].map(v => num(v))]} c={ink.input} /></g>;
  return <Figure id="prediction-units"><Canvas label="A node task scores every paper. An edge task scores one pair of papers. A graph task adds all rows and scores the whole graph once" height={248}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={12} a="start" c={ink.text}>one answer per node</T>
      {[0, 1, 2].map(i => <g key={i}>{row(x, 28 + i * 20, i)}<L p={[[x + 74, 28 + i * 20], [x + 158, 28 + i * 20]]} /><Cells x={x + 160} y={19 + i * 20} w={62} rows={[['scores']]} /></g>)}
      <T x={x} y={96} a="start" c={ink.text}>one answer per pair</T>
      {[0, 2].map((i, k) => <g key={i}>{row(x, 112 + k * 22, i)}<L plain p={[[x + 74, 112 + k * 22], [x + 110, 123]]} /></g>)}
      <L p={[[x + 110, 123], [x + 158, 123]]} /><Cells x={x + 160} y={114} w={62} rows={[['0—2 ?']]} />
      <T x={x} y={164} a="start" c={ink.text}>one answer per graph</T>
      {[0, 1, 2].map(i => <g key={i}>{row(x, 182 + i * 22, i)}<L plain p={[[x + 74, 182 + i * 22], [x + 95, 204]]} /></g>)}
      <Op x={x + 102} y={204} /><L p={[[x + 109, 204], [x + 119, 204]]} /><Cells x={x + 120} y={195} w={18} rows={[['7', '0']]} /><L p={[[x + 157, 204], [x + 167, 204]]} /><Cells x={x + 169} y={195} w={62} rows={[['answer']]} />
    </g>; }}
  </Canvas></Figure>;
}

export function StorageLab() {
  const orders = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]], [k, setK] = useState(1), [edges, setEdges] = useState(true), q = orders[k], x = [1, 2, 4];
  const right = mul(path, x).map((s, i) => s + x[i]), h = q.map(i => x[i]), a = edges ? q.map(i => q.map(j => path[i][j])) : path;
  const out = mul(a, h).map((s, i) => s + h[i]), bad = q.filter((id, i) => out[i] !== right[id]);
  return <FlowLab id="message-storage" label="Does a paper keep its result when its row moves?">
    <Canvas label={`Rows stored in the order ${q.join(', ')} give ${out.join(', ')}`} height={92}>
      {E => { const s = (E - 220) / 2; return <g>
        <T x={s + 10} y={12} c={ink.muted}>row</T><T x={s + 46} y={12} c={ink.input}>value</T><T x={s + 110} y={12} c={ink.muted}>reads</T><T x={s + 200} y={12} c={ink.computed}>result</T>
        {q.map((id, i) => <g key={id}><Node x={s + 10} y={30 + i * 24} c={hues[id]}>{id}</Node><Cells x={s + 34} y={21 + i * 24} rows={[[h[i]]]} c={ink.input} />
          <Cells x={s + 74} y={21 + i * 24} rows={[a[i]]} c={ink.axis} /><L p={[[s + 150, 30 + i * 24], [s + 176, 30 + i * 24]]} />
          <Cells x={s + 180} y={21 + i * 24} w={34} rows={[[out[i]]]} c={out[i] === right[id] ? ink.computed : ink.backward} sw={out[i] === right[id] ? 1.6 : 3} /></g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Stored order" options={orders.map((o, i) => [i, o.join(' ')])} value={k} onChange={setK} />
      <FlowChoice label="Reorder" options={[[true, 'rows and edges'], [false, 'rows only']]} value={edges} onChange={setEdges} />
    </FlowControls>
    <FlowReadout>{bad.length ? <>Paper{bad.length > 1 ? 's' : ''} <strong>{bad.join(', ')}</strong> now read{bad.length > 1 ? '' : 's'} the wrong papers.</> : <>Every paper has its own result: 3 for paper 0, 7 for paper 1, 6 for paper 2. The total is <strong>16</strong>.</>}</FlowReadout>
  </FlowLab>;
}

export function RoundLab() {
  const [x, setX] = useState([1, 2, 4]), [r, setR] = useState(1), sums = mul(path, x), out = sums.map((s, i) => s + x[i]);
  return <FlowLab id="message-round" label="Where does each part of a paper's new value come from?">
    <Canvas label={`Paper ${r} adds the messages ${num(sums[r])} to its own ${num(x[r])} and becomes ${num(out[r])}`} height={130}>
      {E => { const s = (E - 236) / 2, y = i => 30 + i * 40; return <g>
        <T x={s + 44} y={12} c={ink.input}>old</T><T x={s + 125} y={12} c={ink.computed} b>{num(sums[r])}</T><T x={s + 214} y={56} c={ink.computed}>new</T>
        {x.map((v, i) => <g key={i}><Node x={s + 10} y={y(i)} c={hues[i]}>{i}</Node><Cells x={s + 25} y={y(i) - 9} w={38} rows={[[num(v)]]} c={i === r ? ink.text : ink.input} />
          {path[r][i] ? <L c={hues[i]} p={[[s + 65, y(i)], [s + 118, 27 + i * 2]]} /> : null}</g>)}
        <L c={hues[r]} p={[[s + 65, y(r)], [s + 164, 70 + (r - 1) * 3]]} />
        <Op x={s + 125} y={27} /><L p={[[s + 130, 32], [s + 167, 64]]} /><Op x={s + 172} y={70} /><L p={[[s + 179, 70], [s + 193, 70]]} />
        <Cells x={s + 195} y={61} w={40} rows={[[num(out[r])]]} sw={2.6} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Receiver" options={upTo(3)} value={r} onChange={setR} /><PaperValue values={x} onChange={setX} /></FlowControls>
    <FlowReadout>The messages add up to {num(sums[r])}; with its own {num(x[r])}, paper {r} becomes <strong>{num(out[r])}</strong>. All three papers: {vec(out)}.</FlowReadout>
  </FlowLab>;
}

export function OverwriteLab() {
  const [b, setB] = useState(3), m = (1 + b) / 2, rows = [['both read old', [1, b], null, [m, m]], ['0 goes first', [1, b], [m, b], [m, (m + b) / 2]], ['1 goes first', [1, b], [1, m], [(1 + m) / 2, m]]];
  return <FlowLab id="message-overwrite" label="What goes wrong when one node reads a value that has already changed?">
    <Canvas label={`Reading old values gives ${num(m)} and ${num(m)}. Overwriting gives a different second value`} height={146}>
      {E => { const s = (E - 236) / 2; return <g>
        {rows.map(([name, a, mid, end], i) => { const y = 16 + i * 46; return <g key={name}>
          <T x={s} y={y - 4} a="start" c={i ? ink.backward : ink.text}>{name}</T>
          <Cells x={s} y={y + 2} w={30} rows={[a.map(v => num(v))]} c={ink.input} />
          {mid ? <><L p={[[s + 62, y + 11], [s + 79, y + 11]]} /><Cells x={s + 81} y={y + 2} w={32} rows={[mid.map(v => num(v))]} /><L p={[[s + 147, y + 11], [s + 155, y + 11]]} /></> : <L p={[[s + 62, y + 11], [s + 155, y + 11]]} />}
          <Cells x={s + 157} y={y + 2} w={38} rows={[end.map(v => num(v))]} c={i && b !== 1 ? ink.backward : ink.computed} sw={2.4} /></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Old value of node 1" value={b} min={-3} max={7} step={1} onChange={setB} /></FlowControls>
    <FlowReadout>{b === 1 ? 'Both nodes start equal, so even the faulty orders give the right answer.' : <>The correct answer is <strong>{num(m)}</strong> twice. Each faulty order spoils the node that goes second.</>}</FlowReadout>
  </FlowLab>;
}

const overwrite = (x, reverse) => { const v = [...x]; for (const i of reverse ? [2, 1, 0] : [0, 1, 2]) v[i] += path[i].reduce((s, a, j) => s + a * v[j], 0); return v; };
export function RepeatedOverwriteLab() {
  const [rounds, setRounds] = useState(2), [reverse, setReverse] = useState(false), good = [[1, 2, 4]], bad = [[1, 2, 4]];
  for (let t = 0; t < 4; t++) { const g = good[t]; good.push(mul(path, g).map((s, i) => s + g[i])); bad.push(overwrite(bad[t], reverse)); }
  return <FlowLab id="message-overwrite-rounds" label="How far apart are the two results after several rounds?">
    <Canvas label={`After ${rounds} rounds the separate table holds ${good[rounds].join(', ')} and the overwritten table holds ${bad[rounds].join(', ')}`} height={174}>
      {E => { const s = (E - 222) / 2; return <g>
        {[['separate new table', good, ink.computed], ['overwritten table', bad, ink.backward]].map(([name, h, c], k) => <g key={name}>
          <T x={s + 22} y={26 + k * 78} a="start" c={c}>{name}</T>
          {[0, 1, 2].map(i => <Node key={i} x={s + 9} y={40 + k * 78 + i * 18} r={7.5} c={hues[i]}>{i}</Node>)}
          {h.map((v, t) => <Cells key={t} x={s + 22 + t * 40} y={31 + k * 78} w={40} rows={v.map(n => [t <= rounds ? n : ''])} c={t === rounds ? ink.text : c} sw={t === rounds ? 2.4 : 1} />)}</g>)}
        <T x={s + 22} y={11} a="start" c={ink.muted}>rounds 0 to 4</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Rounds" value={rounds} min={0} max={4} step={1} onChange={setRounds} /><FlowChoice label="Overwrite from" options={[[false, 'paper 0'], [true, 'paper 2']]} value={reverse} onChange={setReverse} /></FlowControls>
    <FlowReadout>{rounds ? <>Paper 2 holds <strong>{good[rounds][2]}</strong> with a separate table and <strong>{bad[rounds][2]}</strong> when the table is overwritten.</> : 'Before any round the two tables are equal.'}</FlowReadout>
  </FlowLab>;
}

const run = start => { const h = [start]; for (let t = 0; t < 2; t++) h.push(mul(path, h[t]).map((s, i) => s + h[t][i])); return h; };
export function ReachLab() {
  const [v, setV] = useState(4), [kept, setKept] = useState(4), now = run([1, 2, v]), old = run([1, 2, kept]), at = [80, 144, 208], far = t => (t === 0 ? [2] : t === 1 ? [1, 2] : [0, 1, 2]);
  return <FlowLab id="message-reach" label="How many rounds does paper 2 need to reach paper 0?">
    <Canvas label={`With paper 2 at ${num(v)}, paper 0 goes ${now.map(r => num(r[0])).join(', ')} over two rounds`} height={170}>
      {E => { const s = (E - 236) / 2; return <g>
        {at.map((c, i) => <Node key={i} x={s + c} y={10} c={hues[i]}>{i}</Node>)}
        {now.map((row, t) => <g key={t}><T x={s} y={41 + t * 60} a="start" c={ink.muted}>round {t}</T>
          {t ? at.map((to, i) => at.map((from, j) => (Math.abs(i - j) < 2 ? <L key={`${i}${j}`} c={far(t - 1).includes(j) ? hues[2] : ink.axis} sw={far(t - 1).includes(j) ? 2.6 : 1.2} p={[[s + from + (i - j) * 10, 48 + (t - 1) * 60], [s + to + (j - i) * 14, 84 + (t - 1) * 60]]} /> : null))) : null}
          {at.map((c, i) => <Cells key={i} x={s + c - 26} y={26 + t * 60} w={26} h={20} rows={[[num(row[i]), num(old[t][i])]]} c={far(t).includes(i) ? ink.text : ink.axis} sw={far(t).includes(i) ? 2.2 : 1.2} />)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'first cell: this run; second cell: the kept run', shape: 'square', c: ink.text, hollow: true }, { name: 'carries information from paper 2', line: true, c: hues[2] }]} />
    <FlowControls><FlowSlider name="Start value of paper 2" value={v} min={-8} max={8} step={1} onChange={setV} /><button type="button" onClick={() => setKept(v)}>Keep this run</button></FlowControls>
    <FlowReadout>Compared with the kept run, paper 0 differs by {num(now[1][0] - old[1][0])} after one round and by <strong>{num(now[2][0] - old[2][0])}</strong> after two.</FlowReadout>
  </FlowLab>;
}
