import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Canvas, Cells, Key, L, R, T, Table, big, ink, num, owners } from './RingAttentionFlowShared.jsx';
import * as m from '../../data/ring-attention-models.js';

/* Labs of sections 5 to 8. Every lab keeps its own state. */

const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
const layouts = [['contiguous', 'neighbours'], ['striped', 'striped'], ['zigzag', 'zigzag']];

/* ------------------------------------------------------------ section 5 */

export function WorkGridLab() {
  const [kind, setKind] = useState('contiguous'), [P, setP] = useState(4);
  const ids = m.ownership(16, P, kind), list = ids.flat(), counts = m.workCounts(ids), s = 11.6, left = 17, top = 28;
  return <FlowLab id="ring-work-grid" label="Which owner has how much allowed work">
    <Canvas label={`Sixteen queries by sixteen keys, stored by ${P} owners. Filled cells are allowed pairs; the right column counts each owner's pairs`} height={218}>
      {() => <g>
        {list.map((id, c) => <T key={id} x={left + (c + 0.5) * s} y={c % 2 ? 24 : 11} c={owners[m.ownerOf(ids, id)]}>{id}</T>)}
        {list.map((q, r) => <g key={q}><T x={left - 3} y={top + (r + 0.5) * s + 3.4} a="end" c={owners[m.ownerOf(ids, q)]}>{q}</T>
          {list.map((k, c) => <R key={k} x={left + c * s} y={top + r * s} w={s - 1.2} h={s - 1.2} r={0} sw={0.8} c={k <= q ? owners[m.ownerOf(ids, q)] : ink.axis} fill={k <= q ? owners[m.ownerOf(ids, q)] : 'none'} o={0.5} />)}</g>)}
        {counts.totals.map((total, o) => <T key={o} x={236} y={top + (o + 0.5) * (16 / P) * s + 3.4} a="end" b c={owners[o]}>{total}</T>)}
      </g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Each owner gets" options={[['contiguous', 'neighbouring positions'], ['striped', 'every P-th position'], ['zigzag', 'an early and a late piece']]} value={kind} onChange={setKind} />
      <FlowChoice label="Owners" options={[[2, '2'], [4, '4'], [8, '8']]} value={P} onChange={setP} />
    </FlowControls>
    <FlowReadout>The owners have <strong>{counts.totals.join(', ')}</strong> allowed pairs. They always add to {counts.usefulTotal}.</FlowReadout>
  </FlowLab>;
}

function Rounds({ counts }) {
  return <Canvas label="For each of four rounds, four bars show the cells each owner runs; the solid part is allowed work. The tallest bar sets the round's length" height={116}>
    {() => <g><L plain p={[[0, 96], [236, 96]]} c={ink.axis} />
      {counts.rounds.map((row, r) => { const x = r * 60, most = Math.max(...row.map(o => o.executed)); return <g key={r}>
        <T x={x + 27} y={111} c={ink.muted}>round {r}</T><T x={x + 27} y={88 - most * 4.2} c={ink.text}>{most}</T>
        {row.map((o, i) => <g key={i}><R x={x + 1 + i * 13} y={96 - o.executed * 4.2} w={11} h={o.executed * 4.2} r={0} c={owners[i]} sw={o.executed ? 1.4 : 0} /><R x={x + 1 + i * 13} y={96 - o.useful * 4.2} w={11} h={o.useful * 4.2} r={0} c={owners[i]} fill={owners[i]} o={0.5} sw={0} /></g>)}
      </g>; })}</g>}
  </Canvas>;
}
const ownerKey = times(4, i => ({ name: `owner ${i}`, shape: 'square', c: owners[i] }));

export function RoundWorkLab() {
  const [kind, setKind] = useState('contiguous'), [tile, setTile] = useState(1), counts = m.workCounts(m.ownership(16, 4, kind), tile);
  return <FlowLab id="ring-round-work" label="The busiest owner sets the length of each round">
    <Rounds counts={counts} /><Key items={[...ownerKey, { name: 'run, but not allowed', shape: 'square', hollow: true, c: ink.neutral }]} />
    <FlowControls><FlowChoice label="Layout" options={layouts} value={kind} onChange={setKind} /><FlowChoice label="Tile size" options={[[1, '1 × 1'], [2, '2 × 2'], [4, '4 × 4']]} value={tile} onChange={setTile} /></FlowControls>
    <FlowReadout>The tallest bars add to {counts.rounds.map(row => Math.max(...row.map(o => o.executed))).join(' + ')} = <strong>{counts.critical}</strong> cells. The allowed work is always {counts.usefulTotal} pairs.</FlowReadout>
  </FlowLab>;
}

export function SwapLab() {
  const [ids, setIds] = useState(m.ownership(16, 4)), [a, setA] = useState(3), [b, setB] = useState(12);
  const counts = m.workCounts(ids), swap = () => setIds(all => all.map(list => list.map(id => (id === a ? b : id === b ? a : id))));
  return <FlowLab id="ring-swap" label="Exchange two positions between owners">
    <Canvas label="Four owners each hold four numbered positions; the number of allowed pairs stands at the end of each row" height={98}>
      {() => <g>{ids.map((list, o) => { const y = 2 + o * 24; return <g key={o}><T x={0} y={y + 12.6} a="start" c={owners[o]}>owner {o}</T>
        {list.map((id, j) => <Cells key={j} x={50 + j * 30} y={y} w={28} rows={[[String(id)]]} c={id === a || id === b ? ink.text : owners[o]} sw={id === a || id === b ? 2.8 : 1.4} />)}
        <T x={236} y={y + 12.6} a="end" b c={owners[o]}>{counts.totals[o]} pairs</T></g>; })}</g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="First position" value={a} min={0} max={15} step={1} onChange={setA} /><FlowSlider name="Second position" value={b} min={0} max={15} step={1} onChange={setB} />
      <button type="button" disabled={a === b} onClick={swap}>Exchange them</button><button type="button" onClick={() => setIds(all => [all[3], ...all.slice(0, 3)])}>Rename the owners</button><button type="button" onClick={() => setIds(m.ownership(16, 4))}>Start again</button>
    </FlowControls>
    <FlowReadout>Over the four rounds the busiest owners run <strong>{counts.critical}</strong> cells. The total stays {counts.usefulTotal}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function TimelineLab() {
  const [P, setP] = useState(4), [c, setC] = useState(4), [d, setD] = useState(7);
  const r = m.timeline(P, c, d), end = Math.max(r.serial, 1e-9), x = t => 1 + t * 234 / end;
  const bar = (key, y, start, length, colour, name) => { const w = length * 234 / end; return w > 0 && <g key={key}><R x={x(start)} y={y} w={Math.max(0.4, w - 1)} h={16} r={0} sw={0.8} c={colour} fill={colour} o={0.4} />{name !== undefined && w > 9 && <T x={x(start) + w / 2} y={y + 11.6} c={ink.text}>{name}</T>}</g>; };
  return <FlowLab id="ring-timeline" label="Overlap computing and transferring">
    <Canvas label="Upper part: computing and transferring overlap, and dashed gaps show waiting. Lower part: the same work one step after another" height={124}>
      {() => <g><T x={0} y={11} a="start">overlapping</T>
        {r.compute.map((q, i) => <g key={i}>{i > 0 && d > c && <R x={x(q.start - (d - c))} y={18} w={Math.max(0, (d - c) * 234 / end - 1)} h={16} r={0} sw={1} dash="3 3" c={ink.muted} />}{bar('c', 18, q.start, c, ink.computed, i)}</g>)}
        {r.transfer.map((q, i) => bar(i, 38, q.start, d, ink.input))}
        <T x={0} y={74} a="start">one after another</T>
        {times(P, i => bar(i, 81, i * (c + d), c, ink.computed, i))}{times(P - 1, i => bar(i, 81, i * (c + d) + c, d, ink.input))}
        <L plain p={[[0, 103], [236, 103]]} c={ink.axis} /><T x={0} y={117} a="start" c={ink.muted}>0</T><T x={236} y={117} a="end" c={ink.muted}>{num(r.serial)} µs</T>
      </g>}
    </Canvas>
    <Key items={[{ name: 'compute, with round number', shape: 'square', c: ink.computed }, { name: 'transfer K and V', shape: 'square', c: ink.input }, ...(d > c && P > 1 ? [{ name: 'waiting for data', shape: 'square', hollow: true, c: ink.muted }] : [])]} />
    <FlowControls>
      <FlowSlider name="Compute C, µs" value={c} min={0} max={20} step={0.25} onChange={setC} /><FlowSlider name="Transfer D, µs" value={d} min={0} max={20} step={0.25} onChange={setD} /><FlowSlider name="Owners P" value={P} min={1} max={8} step={1} onChange={setP} />
    </FlowControls>
    <FlowReadout>Overlapping takes <strong>{num(r.overlap)} µs</strong> and one after another takes {num(r.serial)} µs. Computing alone takes {num(r.computeOnly)} µs. {P === 1 ? 'One owner has nothing to transfer.' : c >= d ? 'Each transfer finishes while the owner computes.' : 'Each round after the first has to wait for its data.'}</FlowReadout>
  </FlowLab>;
}

const power = v => big(2 ** v);
const bytesNames = { Q: 'queries', currentKV: 'keys, values now', nextKV: 'keys, values next', FP32Numerator: 'running sums u', FP32RowStatistics: 'm and ℓ', distinctOutput: 'output', FP32ScoreTile: 'score tile' };
export function BytesLab() {
  const [local, setLocal] = useState(10), [Hq, setHq] = useState(8), [Hkv, setHkv] = useState(2), [bytes, setBytes] = useState(2);
  const cost = m.resourceCost({ local: 2 ** local, ranks: 4, Hq, Hkv, bytes }), rows = Object.entries(cost.inventory).map(([k, v]) => [bytesNames[k], Number(v)]), most = Math.max(...rows.map(r => r[1]));
  return <FlowLab id="ring-bytes" label="Which buffers one owner holds">
    <Canvas label="One bar per buffer, all on the same byte scale" height={150}>
      {() => <g>{rows.map(([name, value], i) => { const y = 11 + i * 20.8; return <g key={name}><T x={0} y={y} a="start">{name}</T><T x={236} y={y} a="end" c={ink.text}>{big(value)}</T><R x={1} y={y + 4} w={234 * value / most} h={5} r={0} sw={value ? 1 : 0} c={ink.computed} fill={ink.computed} o={0.5} /></g>; })}</g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Part c" value={local} min={7} max={14} step={1} format={power} onChange={setLocal} />
      <FlowChoice label="Query heads" options={[[8, '8'], [16, '16'], [32, '32']]} value={Hq} onChange={setHq} /><FlowChoice label="K, V heads" options={[[1, '1'], [2, '2'], [8, '8']]} value={Hkv} onChange={setHkv} />
      <FlowChoice label="Bytes per number" options={[[2, '2'], [4, '4']]} value={bytes} onChange={setBytes} />
    </FlowControls>
    <FlowReadout>These buffers hold <strong>{big(Number(cost.totalBytes))} bytes</strong>. One transfer of keys and values sends {big(Number(cost.payload))} bytes.</FlowReadout>
  </FlowLab>;
}

const sizes = times(7, i => 2 ** (7 + i));
export function CrossingLab() {
  const [flops, setFlops] = useState(100), [bandwidth, setBandwidth] = useState(50), [latency, setLatency] = useState(2);
  const rows = sizes.map(local => m.resourceCost({ local, flops, bandwidth, latency })), x = i => 48 + i * 30, y = t => 14 + (5 - Math.log10(t)) * 17;
  const first = rows.findIndex(r => r.C >= r.D);
  return <FlowLab id="ring-crossing" label="When does computing cover the transfer">
    <Canvas label="Compute and transfer time for 128 to 8,192 positions per owner, both on logarithmic axes. Compute time rises faster" height={176}>
      {() => <g><L plain p={[[42, 8], [42, 142], [236, 142]]} c={ink.axis} />
        {[['10⁴', 4], ['100', 2], ['1', 0], ['0.01', -2]].map(([name, p]) => <T key={name} x={38} y={y(10 ** p) + 3.6} a="end">{name}</T>)}
        <L plain p={rows.map((r, i) => [x(i), y(r.D)])} c={ink.input} sw={2.4} dash="6 4" /><L plain p={rows.map((r, i) => [x(i), y(r.C)])} c={ink.computed} sw={2.4} />
        {[[0, 0], [2, 0], [4, 0], [6, -11]].map(([i, dx]) => <T key={i} x={x(i) + dx} y={156}>{big(sizes[i])}</T>)}<T x={138} y={171} c={ink.muted}>positions per owner</T>
        <T x={48} y={11} a="start" c={ink.muted}>µs</T>
      </g>}
    </Canvas>
    <Key items={[{ name: 'compute one block', line: true, c: ink.computed }, { name: 'transfer one block', line: true, dash: '6 4', c: ink.input }]} />
    <FlowControls>
      <FlowSlider name="Computing speed, TFLOP/s" value={flops} min={20} max={1000} step={20} onChange={setFlops} /><FlowSlider name="Link speed, GB/s" value={bandwidth} min={10} max={400} step={10} onChange={setBandwidth} /><FlowSlider name="Start-up delay, µs" value={latency} min={0} max={20} step={1} onChange={setLatency} />
    </FlowControls>
    <FlowReadout>{first < 0 ? 'At every size shown, the transfer takes longer than the computing.' : <>From <strong>{big(sizes[first])}</strong> positions per owner upwards, computing one block takes at least as long as transferring the next.</>} These speeds are assumptions, not measurements of a device.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function ScalingLab() {
  const [fixed, setFixed] = useState('total'), [size, setSize] = useState(12);
  const rows = [1, 2, 4, 8, 16].map(P => ({ P, ...m.resourceCost({ ranks: P, local: fixed === 'total' ? 2 ** size / P : 2 ** size }) })), most = Math.max(...rows.map(r => r.overlap));
  return <FlowLab id="ring-scaling" label="Add owners to the same job or to a growing job">
    <Canvas label="Calculated time for 1, 2, 4, 8 and 16 owners, as bars on one scale" height={130}>
      {() => <g><T x={0} y={11} a="start" c={ink.muted}>owners</T><T x={236} y={11} a="end" c={ink.muted}>time, µs</T>
        {rows.map((r, i) => { const y = 18 + i * 22; return <g key={r.P}><T x={0} y={y + 11.6} a="start">{r.P}</T><R x={20} y={y} w={Math.max(1, 144 * r.overlap / most)} h={16} r={0} c={ink.computed} fill={ink.computed} o={0.45} /><T x={236} y={y + 11.6} a="end" c={ink.text}>{r.overlap.toFixed(1)}</T></g>; })}</g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Keep fixed" options={[['total', 'the whole sequence L'], ['local', 'each owner’s part c']]} value={fixed} onChange={setFixed} />
      <FlowSlider name={fixed === 'total' ? 'Whole sequence L' : 'Each owner’s part c'} value={size} min={9} max={15} step={1} format={power} onChange={setSize} />
    </FlowControls>
    <FlowReadout>With 16 owners the sequence has <strong>{big(rows[4].global)}</strong> positions and each owner keeps {big(rows[4].global / 16)}. {fixed === 'total' ? 'It is the same job, cut into smaller parts.' : 'It is a 16 times longer job than with one owner.'}</FlowReadout>
    <Table key={fixed + size} caption={fixed === 'total' ? 'The same sequence on more owners' : 'A longer sequence on more owners'} headings={['Owners P', 'Sequence L', 'Part c', 'Compute µs', 'Transfer µs']} rows={rows.map(r => [r.P, big(r.global), big(r.global / r.P), r.C.toFixed(3), r.P === 1 ? 'none' : r.D.toFixed(3)])} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

export function ReshardLab() {
  const [token, setToken] = useState(5), [head, setHead] = useState(1), [P, setP] = useState(2), [swapped, setSwapped] = useState(false);
  const board = (x, title, hue, marks) => <g><T x={x + 28} y={11} c={ink.text}>{title}</T>{times(4, h => <T key={h} x={x + 7 + h * 14} y={27} c={ink.muted}>{h}</T>)}
    {times(32, i => { const t = i >> 2, h = i % 4, a = x + h * 14, y = 33 + t * 14, wrong = marks && swapped && h === 0 && (t === 0 || t === 7); return <g key={i}><R x={a} y={y} w={12.6} h={12.6} r={0} sw={1} c={owners[hue(t, h)]} fill={owners[hue(t, h)]} o={0.35} />
      {wrong && <><L plain p={[[a + 3, y + 3], [a + 9.6, y + 9.6]]} c={ink.backward} sw={2.4} /><L plain p={[[a + 9.6, y + 3], [a + 3, y + 9.6]]} c={ink.backward} sw={2.4} /></>}</g>; })}
    <R x={x + head * 14 - 0.8} y={33 + token * 14 - 0.8} w={14.2} h={14.2} r={0} c={ink.text} sw={2.8} /></g>;
  const byToken = t => Math.floor(t / (8 / P)), byHead = (t, h) => Math.floor(h / (4 / P));
  return <FlowLab id="ring-reshard" label="Follow one token and head cell through both exchanges">
    <Canvas label="Three boards of eight tokens by four heads. First each owner holds some tokens, then some heads, then the same tokens again" height={152}>
      {() => <g>{times(8, t => <T key={t} x={4} y={43 + t * 14} c={ink.muted}>{t}</T>)}
        {board(12, 'by token', byToken)}{board(96, 'by head', byHead)}{board(180, 'by token', byToken, true)}
        <L p={[[70, 89], [92, 89]]} /><L p={[[154, 89], [176, 89]]} /></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="On the way back" options={[[false, 'every cell returns to its place'], [true, 'two cells change places']]} value={swapped} onChange={setSwapped} /><FlowChoice label="Owners" options={[[2, '2'], [4, '4']]} value={P} onChange={setP} />
      <FlowSlider name="Token" value={token} min={0} max={7} step={1} onChange={setToken} /><FlowSlider name="Head" value={head} min={0} max={3} step={1} onChange={setHead} />
    </FlowControls>
    <Key items={[...times(P, i => ({ name: `owner ${i}`, shape: 'square', c: owners[i] })), { name: 'the cell you follow', shape: 'square', hollow: true, c: ink.text }, ...(swapped ? [{ name: 'wrong content', shape: 'cross', c: ink.backward }] : [])]} />
    <FlowReadout>Token {token}, head {head} moves from owner <strong>{byToken(token)}</strong> to owner <strong>{byHead(token, head)}</strong> and back. Each owner holds {32 / P} cells at every stage.{swapped ? ' Every board still has the right shape, but two cells of head 0 now belong to the wrong tokens.' : ''}</FlowReadout>
  </FlowLab>;
}

export function MeshLab() {
  const [rank, setRank] = useState(0), [axis, setAxis] = useState(3), names = ['DP', 'TP', 'PP', 'CP'], bits = r => [3, 2, 1, 0].map(b => (r >> b) & 1), me = bits(rank);
  return <FlowLab id="ring-mesh" label="Find one communication group among sixteen processes">
    <Canvas label={`Sixteen processes in a grid. The outlined pair differs only in its ${names[axis]} coordinate`} height={134}>
      {() => <g>{times(4, c => <g key={c}><T x={84 + c * 44} y={11} c={ink.muted}>PP {c >> 1}</T><T x={84 + c * 44} y={25} c={ink.muted}>CP {c & 1}</T></g>)}
        {times(4, r => <T key={r} x={0} y={46.6 + r * 25} a="start" c={ink.muted}>DP{r >> 1} TP{r & 1}</T>)}
        {times(16, r => { const on = bits(r).every((v, i) => i === axis || v === me[i]); return <Cells key={r} x={64 + (r & 3) * 44} y={33 + (r >> 2) * 25} w={40} h={20} rows={[[String(r)]]} c={on ? ink.text : ink.axis} sw={on ? 3 : 1.2} text={on ? ink.text : ink.muted} />; })}</g>}
    </Canvas>
    <FlowControls><FlowSlider name="Process" value={rank} min={0} max={15} step={1} onChange={setRank} /><FlowChoice label="Group along" options={names.map((n, i) => [i, n])} value={axis} onChange={setAxis} /></FlowControls>
    <FlowReadout>Process {rank} works with process <strong>{rank ^ (1 << (3 - axis))}</strong>. {['They hold copies of the model and see different examples.', 'They hold different parts of the same layer.', 'They hold different layers.', 'They hold different positions of the same sequence.'][axis]}</FlowReadout>
  </FlowLab>;
}
