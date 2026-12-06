import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, C, Canvas, Cells, Figure, Key, L, Mark, Node, Op, T, hues, ink, num, vec } from './MessageShared.jsx';
import { replace, upTo } from './MessageBasics.jsx';
import { graphMemoryTrace, orderedNeighborTrace } from '../../../data/message-aggregation-flow-models.js';

/* Section 4, first half: GraphSAGE and other ways to read a list of neighbors. */

const avg = v => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

export function SageLab() {
  const [own, setOwn] = useState(4), [a, setA] = useState(2), [b, setB] = useState(1), out = a * own + b * 3;
  return <FlowLab id="message-sage" label="What does each of the two branches add?">
    <Canvas label={`Own branch ${num(a)} times ${num(own)}, neighbor branch ${num(b)} times 3, together ${num(out)}`} height={132}>
      {E => { const s = (E - 236) / 2; return <g>
        <T x={s + 14} y={12} c={ink.input}>near</T><T x={s + 78} y={36}>mean</T><T x={s + 126} y={36} c={ink.param}>weight</T>
        {[1, 3, 5].map((v, i) => <g key={i}><Cells x={s + 4} y={19 + i * 22} rows={[[v]]} c={ink.input} /><L plain p={[[s + 30, 28 + i * 22], [s + 62, 50]]} /></g>)}
        <Cells x={s + 64} y={41} w={28} rows={[['3']]} /><L p={[[s + 94, 50], [s + 105, 50]]} /><Cells x={s + 107} y={41} w={38} rows={[[`×${num(b)}`]]} c={ink.param} />
        <T x={s + 16} y={96} c={ink.input}>own</T><Cells x={s + 1} y={101} w={30} rows={[[num(own)]]} c={ink.input} /><L p={[[s + 33, 110], [s + 105, 110]]} /><Cells x={s + 107} y={101} w={38} rows={[[`×${num(a)}`]]} c={ink.param} />
        <L plain p={[[s + 147, 50], [s + 164, 74]]} /><L plain p={[[s + 147, 110], [s + 164, 84]]} /><Op x={s + 169} y={79} /><L p={[[s + 176, 79], [s + 186, 79]]} />
        <Cells x={s + 188} y={69} w={48} h={20} rows={[[num(out)]]} sw={2.6} /><T x={s + 212} y={64} c={ink.computed}>new</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Own value" value={own} min={-8} max={8} step={0.5} onChange={setOwn} />
      <FlowSlider name="Own weight" value={a} min={-4} max={4} step={0.5} onChange={setA} />
      <FlowSlider name="Neighbor weight" value={b} min={-4} max={4} step={0.5} onChange={setB} />
    </FlowControls>
    <FlowReadout>The own branch adds {num(a * own)} and the neighbor branch adds {num(b * 3)}: together <strong>{num(out)}</strong>.</FlowReadout>
  </FlowLab>;
}

/** Values as weights on a ruler; the mean is where the ruler balances. */
export function Ruler({ values, E, y, lo, hi, mean = null, pick = -1, top = false, c = ink.input }) {
  const X = v => 10 + (v - lo) / (hi - lo) * (E - 20), seen = {}, max = Math.max(...values);
  return <g><L plain c={ink.line} p={[[X(lo), y], [X(hi), y]]} />
    {values.map((v, i) => { const k = seen[v] = (seen[v] || 0) + 1; return <C key={i} x={X(v)} y={y + 4 - k * 10.5} r={4.6} c={i === pick ? ink.text : c} fill={top && v === max ? c : ink.fill} sw={i === pick ? 2.8 : 1.8} />; })}
    {mean !== null && <L plain close fill={ink.computed} c={ink.computed} p={[[X(mean), y + 2], [X(mean) - 5, y + 11], [X(mean) + 5, y + 11]]} />}</g>;
}

export function NeighborListLab() {
  const [v, setV] = useState([1, 3, 5]), [k, setK] = useState(2), i = Math.min(k, v.length - 1), m = avg(v);
  return <FlowLab id="message-neighbor-list" label="How does the mean respond when a neighbor is added, removed or repeated?">
    <Canvas label={`${v.length} neighbors with mean ${num(m)}`} max={420} height={104}>
      {E => <g><Ruler values={v} E={E} y={74} lo={-8} hi={8} mean={v.length ? m : null} pick={i} />
        {[-8, -4, 0, 4, 8].map(t => <T key={t} x={10 + (t + 8) / 16 * (E - 20)} y={99} c={ink.muted}>{num(t)}</T>)}</g>}
    </Canvas>
    <Key items={[{ name: v.length ? `neighbors: ${v.map(n => num(n)).join(', ')}` : 'no neighbors', shape: 'circle', c: ink.input, hollow: true }, { name: v.length ? `mean: ${num(m)}` : 'summary of an empty list: 0', shape: 'triangle', c: ink.computed }]} />
    <FlowControls>
      {v.length > 0 && <><FlowChoice label="Neighbor" options={upTo(v.length, n => n + 1)} value={i} onChange={setK} /><FlowSlider name="Its value" value={v[i]} min={-8} max={8} step={0.5} onChange={n => setV(replace(v, i, n))} /></>}
      <button type="button" disabled={v.length > 5} onClick={() => setV([...v, v.length ? v[i] : 0])}>{v.length ? 'Repeat it' : 'Add one'}</button>
      <button type="button" disabled={!v.length} onClick={() => setV(v.filter((_, j) => j !== i))}>Remove it</button>
      <button type="button" disabled={!v.length || v.length > 3} onClick={() => setV([...v, ...v])}>Repeat all</button>
    </FlowControls>
    <FlowReadout>{v.length ? <>The list balances at <strong>{num(m)}</strong>.</> : 'With no neighbors the summary is 0 and only the own branch acts.'}</FlowReadout>
  </FlowLab>;
}

export function PoolLab() {
  const [d, setD] = useState(-2), x = [d, 1, 3], rows = x.map(v => [Math.max(0, v), Math.max(0, -v)]), top = [0, 1].map(c => Math.max(...rows.map(r => r[c]))), raw = Math.max(...x);
  return <FlowLab id="message-pool" label="What survives when every neighbor is mapped before the maximum?">
    <Canvas label={`Mapping first gives ${vec(top)}; taking the maximum first gives ${vec([Math.max(0, raw), Math.max(0, -raw)])}`} height={142}>
      {E => { const s = (E - 236) / 2; return <g>
        <T x={s + 18} y={12} c={ink.input}>near</T><T x={s + 98} y={12}>map each</T><T x={s + 200} y={12} c={ink.computed}>maximum</T>
        {x.map((v, i) => <g key={i}><Cells x={s} y={20 + i * 22} w={36} rows={[[num(v)]]} c={ink.input} /><L p={[[s + 38, 29 + i * 22], [s + 60, 29 + i * 22]]} />
          {rows[i].map((n, c) => <Cells key={c} x={s + 62 + c * 36} y={20 + i * 22} w={36} rows={[[num(n)]]} c={n === top[c] && n ? ink.text : ink.axis} sw={n === top[c] && n ? 2.6 : 1.2} />)}</g>)}
        <L p={[[s + 137, 51], [s + 162, 51]]} /><Cells x={s + 164} y={41} w={36} h={20} rows={[top.map(v => num(v))]} sw={2.6} />
        <T x={s} y={108} a="start" c={ink.muted}>maximum first, map afterwards</T>
        <Cells x={s + 62} y={117} w={36} rows={[[num(raw)]]} /><L p={[[s + 100, 126], [s + 162, 126]]} /><Cells x={s + 164} y={116} w={36} h={20} rows={[[num(Math.max(0, raw)), num(Math.max(0, -raw))]]} c={ink.backward} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="First neighbor" value={d} min={-5} max={5} step={1} onChange={setD} /></FlowControls>
    <FlowReadout>{top[1] ? <>Mapping first keeps the negative neighbor’s size <strong>{num(top[1])}</strong>. Taking the maximum first loses it.</> : 'No neighbor is negative, so both orders agree.'}</FlowReadout>
  </FlowLab>;
}

export function PoolLibraryFigure() {
  return <Figure id="library-pool"><Canvas label="Each neighbor gets an extra zero channel, so a layer that keeps two channels can still produce the two wanted features before the maximum" height={112}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 15} y={12} c={ink.input}>value</T><T x={x + 77} y={12} c={ink.input}>add 0</T><T x={x + 150} y={12} c={ink.param}>map</T><T x={x + 212} y={12} c={ink.computed}>max</T>
      {[['−2', '0', '2'], ['1', '1', '0'], ['3', '3', '0']].map((r, i) => <g key={i}><Cells x={x + 2} y={20 + i * 24} w={26} rows={[[r[0]]]} c={ink.input} /><L p={[[x + 30, 29 + i * 24], [x + 50, 29 + i * 24]]} />
        <Cells x={x + 52} y={20 + i * 24} w={26} rows={[[r[0], '0']]} c={ink.input} /><L p={[[x + 106, 29 + i * 24], [x + 126, 29 + i * 24]]} /><Cells x={x + 128} y={20 + i * 24} w={22} rows={[[r[1], r[2]]]} />
        <L plain p={[[x + 174, 29 + i * 24], [x + 188, 53]]} /></g>)}
      <Cells x={x + 190} y={44} w={22} rows={[['3', '2']]} sw={2.6} /><T x={x + 118} y={106} c={ink.muted}>two channels in, two channels out</T>
    </g>; }}
  </Canvas></Figure>;
}

export function UnitLab() {
  const [m, setM] = useState(1);
  return <FlowLab id="message-unit-length" label="What does row normalization remove?">
    <Canvas label={`The row ${vec([3 * m, 4 * m])} has length ${num(5 * m)}; its normalized row is ${m ? '0.6, 0.8' : '0, 0'}`} height={196}>
      {E => { const s = (E - 170) / 2, X = v => s + 22 + v * 22, Y = v => 172 - v * 19; return <g>
        {[0, 2, 4, 6].map(v => <g key={v}><T x={X(v)} y={188} c={ink.muted}>{v}</T><L plain c="#2b2824" sw={1} p={[[X(v), 174], [X(v), 8]]} /></g>)}
        {[0, 2, 4, 6, 8].map(v => <g key={v}><T x={s + 14} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T><L plain c="#2b2824" sw={1} p={[[X(0), Y(v)], [X(6.6), Y(v)]]} /></g>)}
        <L plain c={ink.computed} dash="3 3" p={Array.from({ length: 19 }, (_, i) => [X(Math.cos(i * Math.PI / 36)), Y(Math.sin(i * Math.PI / 36))])} />
        {m > 0 && <><L c={ink.input} sw={1.8} p={[[X(0), Y(0)], [X(3 * m), Y(4 * m)]]} /><Mark x={X(0.6)} y={Y(0.8)} c={ink.computed} size={4} /></>}
      </g>; }}
    </Canvas>
    <Key items={[{ name: `row ${vec([3 * m, 4 * m])}, length ${num(5 * m)}`, line: true, c: ink.input }, { name: m ? 'normalized row [0.6, 0.8], length 1' : 'a zero row stays [0, 0]', shape: 'circle', c: ink.computed }]} />
    <FlowControls><FlowSlider name="Size of the row" value={m} min={0} max={2} step={0.25} onChange={setM} /></FlowControls>
    <FlowReadout>{m ? <>Scaling the row moves the arrow’s tip, but the normalized row stays at <strong>[0.6, 0.8]</strong>.</> : 'A zero row has no direction to keep.'}</FlowReadout>
  </FlowLab>;
}

export function OrderLab() {
  const [first, setFirst] = useState(1), up = orderedNeighborTrace(first), down = orderedNeighborTrace(first, true);
  return <FlowLab id="message-order" label="Does an LSTM return the same summary when the list is reversed?">
    <Canvas label={`Reading forwards ends at ${num(up.hidden)}; reading backwards ends at ${num(down.hidden)}`} max={420} height={180}>
      {E => { const X = i => 40 + i * (E - 64) / 3, Y = v => 148 - (v + 1) / 2 * 126; return <g>
        <T x={0} y={12} a="start" c={ink.muted}>summary</T>
        {[-1, 0, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[34, Y(v)], [E, Y(v)]]} /><T x={28} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        {['start', '1st', '2nd', '3rd'].map((n, i) => <T key={n} x={X(i) + (i ? 0 : 4)} y={168} c={ink.muted}>{n}</T>)}
        {[[up, ink.input, 'circle'], [down, ink.param, 'diamond']].map(([t, c, shape]) => { const h = [0, ...t.steps.map(q => q.hidden)]; return <g key={shape}><L plain c={c} sw={2.2} p={h.map((v, i) => [X(i), Y(v)])} />{h.map((v, i) => (i ? <Mark key={i} x={X(i)} y={Y(v)} c={c} shape={shape} size={4} /> : null))}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: `reads ${num(first)}, 3, 5: ends at ${num(up.hidden, 4)}`, shape: 'circle', c: ink.input }, { name: `reads 5, 3, ${num(first)}: ends at ${num(down.hidden, 4)}`, shape: 'diamond', c: ink.param }]} />
    <FlowControls><FlowSlider name="First neighbor" value={first} min={-5} max={5} step={1} onChange={setFirst} /></FlowControls>
    <FlowReadout>{Math.abs(up.hidden - down.hidden) < 1e-9 ? 'The list reads the same both ways, so the summaries agree.' : <>Reversing the list changes the summary by <strong>{num(Math.abs(up.hidden - down.hidden))}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

export function MemoryLab() {
  const [z, setZ] = useState(0.5), t = graphMemoryTrace(z);
  return <FlowLab id="message-memory" label="How much of its old value does the paper keep?">
    <Canvas label={`Candidate ${num(t.candidate)}, old value 2, new value ${num(t.next)}`} max={420} height={150}>
      {E => { const s = (E - 236) / 2, X = v => 20 + v / 2.2 * (E - 34); return <g>
        <Node x={s + 10} y={14} c={hues[0]}>0</Node><Cells x={s + 24} y={5} rows={[['1']]} c={ink.input} /><Node x={s + 10} y={42} c={hues[2]}>2</Node><Cells x={s + 24} y={33} rows={[['4']]} c={ink.input} />
        <L plain p={[[s + 50, 14], [s + 70, 25]]} /><L plain p={[[s + 50, 42], [s + 70, 31]]} /><Op x={s + 76} y={28} /><L p={[[s + 83, 28], [s + 93, 28]]} /><Cells x={s + 95} y={19} rows={[['5']]} />
        <L p={[[s + 121, 28], [s + 145, 28]]} /><Box x={s + 147} y={18} w={36} h={20}>GRU</Box><L p={[[s + 185, 28], [s + 195, 28]]} /><Cells x={s + 197} y={19} w={39} rows={[[num(t.next)]]} sw={2.4} />
        <Node x={s + 115} y={66} c={hues[1]}>1</Node><Cells x={s + 129} y={57} rows={[['2']]} c={ink.input} /><L p={[[s + 155, 66], [s + 166, 66], [s + 166, 40]]} />
        <L plain c={ink.axis} sw={1} p={[[X(0), 108], [X(2.2), 108]]} /><L plain c={ink.computed} sw={3} p={[[X(t.candidate), 108], [X(2), 108]]} />
        <Mark x={X(t.candidate)} y={108} c={ink.param} shape="square" size={4} /><Mark x={X(2)} y={108} c={ink.input} /><Mark x={X(t.next)} y={108} c={ink.text} shape="diamond" hollow size={5} />
        {[0, 1, 2].map(v => <T key={v} x={X(v)} y={132} c={ink.muted}>{v}</T>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'old value 2', shape: 'circle', c: ink.input }, { name: `candidate ${num(t.candidate)}`, shape: 'square', c: ink.param }, { name: `new value ${num(t.next)}`, shape: 'diamond', c: ink.text, hollow: true }]} />
    <FlowControls><FlowSlider name="Retain gate" value={z} min={0} max={1} step={0.05} onChange={setZ} /></FlowControls>
    <FlowReadout>The new value is {num(z)} × 2 + {num(1 - z)} × {num(t.candidate)} = <strong>{num(t.next)}</strong>.</FlowReadout>
  </FlowLab>;
}
