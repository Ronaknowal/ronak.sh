import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, Canvas, Cells, Figure, Key, L, Mark, Node, Op, R, T, Wire, fixed, hues, ink, num, vec } from './MessageShared.jsx';
import { replace, upTo } from './MessageBasics.jsx';
import { Loop, normal } from './MessageConvolution.jsx';
import { softmax } from '../../../data/message-passing-models.js';
import { dynamicAttentionTrace, graphHeadTrace, paperAttentionTrace, sampledContextTrace, stableSoftplus } from '../../../data/message-aggregation-flow-models.js';

/* Section 4, second half: graph attention and a label-free objective. */

const leaky = (v, s = 0.2) => (v >= 0 ? v : s * v);
const papers = [[1, 0], [2, 1], [4, -1]];

export function EdgeScoreFigure() {
  return <Figure id="edge-scores"><Canvas label="For paper 1, the receiver part 2 is added to the sender parts 1, 2 and 4, giving the scores 3, 4 and 6" height={102}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 48} y={12} c={ink.input}>row</T><T x={x + 125} y={12}>sender</T><T x={x + 170} y={12} c={hues[1]}>own</T><T x={x + 218} y={12} c={ink.computed}>score</T>
      {papers.map((row, u) => { const y = 32 + u * 26; return <g key={u}><Node x={x + 10} y={y} c={hues[u]}>{u}</Node><Cells x={x + 24} y={y - 9} rows={[row.map(v => num(v))]} c={ink.input} /><L p={[[x + 75, y], [x + 111, y]]} />
        <Cells x={x + 113} y={y - 9} rows={[[row[0]]]} c={hues[u]} /><T x={x + 147} y={y + 3.6}>+</T><Cells x={x + 157} y={y - 9} rows={[['2']]} c={hues[1]} /><L p={[[x + 183, y], [x + 204, y]]} /><Cells x={x + 206} y={y - 9} rows={[[row[0] + 2]]} sw={2.4} /></g>; })}
    </g>; }}
  </Canvas></Figure>;
}

export function RankLab() {
  const [r, setR] = useState(0), [b, setB] = useState(2), [slope, setSlope] = useState(0.2), terms = [1, b], scores = terms.map(s => leaky(r + s, slope)), w = softmax(scores);
  return <FlowLab id="message-static-rank" label="Can the receiver change which sender scores highest?">
    <Canvas label={`Sender A scores ${num(scores[0])} and sender B scores ${num(scores[1])}`} max={420} height={176}>
      {E => { const X = v => 30 + (v + 8) / 16 * (E - 42), Y = v => 138 - (v + 8) / 16 * 128; return <g>
        {[-8, -4, 0, 4, 8].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[X(v), Y(-8)], [X(v), Y(8)]]} /><T x={X(v)} y={155} c={ink.muted}>{num(v)}</T><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[X(-8), Y(v)], [X(8), Y(v)]]} /><T x={18} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        <L plain c={ink.text} sw={1.8} p={[[X(-8), Y(-8 * slope)], [X(0), Y(0)], [X(8), Y(8)]]} /><T x={E / 2} y={172}>receiver part + sender part</T>
        <Mark x={X(r + 1)} y={Y(scores[0])} c={hues[0]} /><Mark x={X(r + b)} y={Y(scores[1])} c={hues[1]} shape="diamond" size={4.6} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: `sender A: score ${num(scores[0])}, share ${fixed(w[0], 3)}`, shape: 'circle', c: hues[0] }, { name: `sender B: score ${num(scores[1])}, share ${fixed(w[1], 3)}`, shape: 'diamond', c: hues[1] }]} />
    <FlowControls>
      <FlowSlider name="Receiver part" value={r} min={-4} max={4} step={0.5} onChange={setR} />
      <FlowSlider name="Part of sender B" value={b} min={-4} max={4} step={0.5} onChange={setB} />
      <FlowSlider name="Slope below zero" value={slope} min={0} max={1} step={0.1} onChange={setSlope} />
    </FlowControls>
    <FlowReadout>{scores[0] === scores[1] ? 'The two senders tie.' : <>Sender <strong>{scores[1] > scores[0] ? 'B' : 'A'}</strong> scores higher. Moving the receiver part slides both marks along one line, so it never swaps them.</>}</FlowReadout>
  </FlowLab>;
}

export function ReadLab() {
  const [s, setS] = useState(Math.log(3)), [v, setV] = useState([1, 5]), [open, setOpen] = useState('both'), allowed = [open !== 'B' && open !== 'none', open !== 'A' && open !== 'none'], scores = [0, s], w = softmax(scores, allowed), out = w ? w[0] * v[0] + w[1] * v[1] : null;
  return <FlowLab id="message-read" label="How do scores turn into one returned value?">
    <Canvas label={w ? `Shares ${w.map(n => num(n)).join(' and ')} return ${num(out)}` : 'No sender is allowed, so there is nothing to return'} height={128}>
      {E => { const x = (E - 236) / 2, top = Math.max(...scores.filter((_, i) => allowed[i])); return <g>
        {['score', 'mass', 'share', 'value', 'part'].map((n, i) => <T key={n} x={x + 37 + i * 44} y={12} c={i === 3 ? ink.input : ink.computed}>{n}</T>)}
        {[0, 1].map(i => <g key={i}><T x={x} y={34 + i * 24} a="start" c={hues[i]} b>{'AB'[i]}</T>
          {(allowed[i] ? [scores[i], Math.exp(scores[i] - top), w[i], v[i], w[i] * v[i]] : [scores[i], null, null, v[i], null]).map((n, j) => <Cells key={j} x={x + 16 + j * 44} y={21 + i * 24} w={42} rows={[[num(n, 3)]]} c={allowed[i] ? (j === 3 ? ink.input : hues[i]) : ink.axis} dash={allowed[i] ? undefined : '3 3'} />)}</g>)}
        {w ? <><R x={x + 16} y={78} w={218 * w[0]} h={12} c={hues[0]} fill={hues[0]} r={0} /><R x={x + 16 + 218 * w[0]} y={78} w={218 * w[1]} h={12} c={hues[1]} fill={hues[1]} r={0} /></> : null}
        <T x={x + 184} y={117} a="end">returned value</T><Cells x={x + 192} y={103} w={42} h={20} rows={[[num(out)]]} sw={2.6} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Score of B" value={s} min={-3} max={3} step={0.01} onChange={setS} format={n => num(n, 2)} />
      <FlowSlider name="Value of A" value={v[0]} min={-8} max={8} step={0.5} onChange={n => setV([n, v[1]])} />
      <FlowSlider name="Value of B" value={v[1]} min={-8} max={8} step={0.5} onChange={n => setV([v[0], n])} />
      <FlowChoice label="Allowed" options={[['both', 'both'], ['A', 'only A'], ['B', 'only B'], ['none', 'none']]} value={open} onChange={setOpen} />
    </FlowControls>
    <FlowReadout>{!w ? 'There are no shares over an empty list.' : open === 'both' ? <>B gets <strong>{fixed(100 * w[1], 1)}%</strong> of the reading, and the receiver gets {num(out)}.</> : <>The one allowed sender gets share 1, so its value <strong>{num(out)}</strong> is returned.</>}</FlowReadout>
  </FlowLab>;
}

export function GatLab() {
  const [x, setX] = useState(papers), [r, setR] = useState(1), [p, setP] = useState(2), t = paperAttentionTrace(x), at = [40, 118, 196], read = [0, 1, 2].filter(u => t.allowed[r][u]);
  const best = [...read].sort((a, b) => t.coefficients[r][b] - t.coefficients[r][a])[0];
  return <FlowLab id="message-gat" label="Which papers does the receiver listen to?">
    <Canvas label={`Paper ${r} reads ${read.map(u => `paper ${u} with share ${num(t.coefficients[r][u])}`).join(', ')} and returns ${vec(t.output[r])}`} height={176}>
      {E => { const s = (E - 236) / 2, pt = u => [s + at[u], 44]; return <g>
        {[0, 1, 2].map(u => { const w = t.coefficients[r][u]; return <g key={u}>
          {t.allowed[r][u] ? (u === r ? <Loop x={s + at[u]} y={44} c={hues[u]} sw={0.8 + 4 * w} hs={1 + 0.3 * w} /> : <Wire a={pt(u)} b={pt(r)} r={12} c={hues[u]} sw={0.8 + 6 * w} hs={1 + 1.2 * w} />) : null}
          <Node x={s + at[u]} y={44} c={hues[u]} sw={u === r ? 3.4 : 2}>{u}</Node>
          <Cells x={s + at[u] - 28} y={62} w={28} rows={[x[u].map(v => num(v))]} c={ink.input} />
          {t.allowed[r][u] ? <><T x={s + at[u]} y={96} c={ink.muted}>score {num(t.scores[r][u], 1)}</T><T x={s + at[u]} y={111} c={hues[u]} b>share {num(w, 2)}</T></> : <T x={s + at[u]} y={96} c={ink.muted}>not read</T>}</g>; })}
        <T x={s + 118} y={137} c={ink.computed}>new row of paper {r}</T>
        <Cells x={s + 64} y={146} w={54} h={20} rows={[t.output[r].map(v => num(v))]} sw={2.6} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Receiver" options={upTo(3)} value={r} onChange={setR} />
      <FlowChoice label="Change paper" options={upTo(3)} value={p} onChange={setP} />
      {[0, 1].map(c => <FlowSlider key={c} name={`Its ${c ? 'second' : 'first'} number`} value={x[p][c]} min={-4} max={6} step={0.5} onChange={v => setX(replace(x, p, replace(x[p], c, v)))} />)}
    </FlowControls>
    <FlowReadout>Paper {r} listens most to <strong>{best === r ? 'itself' : `paper ${best}`}</strong>, with share {num(t.coefficients[r][best], 2)}.</FlowReadout>
  </FlowLab>;
}

export function ThreeLayersFigure() {
  const S = normal([[0, 1, 0], [1, 0, 1], [0, 1, 0]]).s[1], G = paperAttentionTrace(papers).coefficients[1], order = [0, 2, 1];
  const rows = [['GCN', [S[0], S[2], S[1]], 'weights from degrees'], ['GraphSAGE', [0.5, 0.5, 1], 'mean, and own map'], ['GAT', [G[0], G[2], G[1]], 'weights from the rows']];
  return <Figure id="three-layers"><Canvas label="Paper 1 reads papers 0 and 2 and itself in three ways. GCN uses the fixed weights 0.41, 0.41 and 0.33. GraphSAGE averages the two neighbors and gives paper 1 its own map. GAT uses the computed shares 0.04, 0.84 and 0.11" height={312}>
    {E => { const x = (E - 236) / 2; return <g>{rows.map(([name, w, why], k) => { const y = k * 108; return <g key={name}>
      <T x={x} y={y + 12} a="start" b c={ink.text}>{name}</T><T x={x + 236} y={y + 12} a="end" c={ink.muted}>{why}</T>
      {order.map((u, i) => { const cy = y + 32 + i * 25, split = k === 1 && i === 2; return <g key={u}><Node x={x + 10} y={cy} c={hues[u]}>{u}</Node>
        {split ? <><L p={[[x + 22, cy], [x + 132, cy]]} c={hues[u]} sw={1.8} /><Box x={x + 134} y={cy - 9} w={34} c={ink.param} text={ink.param}>own</Box><L plain p={[[x + 170, cy], [x + 184, y + 63]]} /></>
          : <><T x={x + 24} y={cy + 3.6} a="start" c={k === 2 ? ink.computed : ink.neutral}>×{num(w[i], 2)}</T><L plain c={hues[u]} sw={0.8 + 6 * w[i]} p={[[x + 62, cy], [x + 108, y + (k === 1 ? 44 : 57)]]} /></>}</g>; })}
      {k === 1 ? <><Op x={x + 115} y={y + 44} /><L p={[[x + 122, y + 44], [x + 132, y + 44]]} /><Box x={x + 134} y={y + 35} w={34} c={ink.param} text={ink.param}>near</Box><L plain p={[[x + 170, y + 44], [x + 184, y + 53]]} /><Op x={x + 189} y={y + 58} /><L p={[[x + 196, y + 58], [x + 207, y + 58]]} /></>
        : <><Op x={x + 115} y={y + 57} /><L p={[[x + 122, y + 57], [x + 132, y + 57]]} /><Box x={x + 134} y={y + 48} w={34} c={ink.param} text={ink.param}>map</Box><L p={[[x + 170, y + 57], [x + 207, y + 57]]} /></>}
      <Node x={x + 219} y={y + (k === 1 ? 58 : 57)} c={hues[1]}>1</Node>
    </g>; })}</g>; }}
  </Canvas></Figure>;
}

export function HeadsLab() {
  const [n, setN] = useState(2), [merge, setMerge] = useState('join'), t = graphHeadTrace(papers, n), colors = [ink.computed, ink.input, ink.param];
  return <FlowLab id="message-heads" label="What do several heads do to the output row?">
    <Canvas label={`${n} heads, ${merge === 'join' ? `joined into ${2 * n} channels` : 'averaged into 2 channels'}`} height={162}>
      {E => { const s = (E - 236) / 2; return <g>
        {t.heads.map((h, k) => <g key={k}><T x={s + 55 + k * 73} y={12} c={colors[k]}>head {k + 1}</T><Cells x={s + 20 + k * 73} y={18} w={35} rows={h.output.map(r => r.map(v => num(v, 1)))} c={colors[k]} /></g>)}
        {[0, 1].flatMap(b => [0, 1, 2].map(i => <Node key={`${b}${i}`} x={s + 8} y={27 + b * 86 + i * 18} r={7.5} c={hues[i]}>{i}</Node>))}
        <L p={[[s + 55, 75], [s + 55, 101]]} /><T x={s + 65} y={92} a="start">{merge === 'join' ? 'side by side' : 'average'}</T>
        {merge === 'join' ? t.heads.map((h, k) => <Cells key={k} x={s + 20 + k * 70} y={104} w={35} rows={h.output.map(r => r.map(v => num(v, 1)))} c={colors[k]} />)
          : <Cells x={s + 20} y={104} w={35} rows={t.averaged.map(r => r.map(v => num(v, 1)))} c={ink.text} />}
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Heads" options={[[1, 1], [2, 2], [3, 3]]} value={n} onChange={setN} /><FlowChoice label="Merge" options={[['join', 'join'], ['mean', 'average']]} value={merge} onChange={setMerge} /></FlowControls>
    <FlowReadout>Each paper ends with <strong>{merge === 'join' ? 2 * n : 2}</strong> channels. There are still three papers.</FlowReadout>
  </FlowLab>;
}

export function DynamicLab() {
  const [r, setR] = useState(-1), t = dynamicAttentionTrace(r), w = softmax([-1, 1].map(k => leaky(r + k)));
  const panels = [['GAT', (q, k) => leaky(q + k)], ['GATv2', (q, k) => -Math.abs(q - k)]];
  return <FlowLab id="message-dynamic-rank" label="Can two receivers rank the same senders differently?">
    <Canvas label={`Receiver ${num(r)}: GAT shares ${w.map(v => num(v)).join(', ')}; GATv2 shares ${t.coefficients.map(v => num(v)).join(', ')}`} max={420} height={262}>
      {E => { const X = q => 30 + (q + 1.5) / 3 * (E - 44), grid = Array.from({ length: 61 }, (_, i) => -1.5 + i * 0.05); return <g>
        {panels.map(([name, f], p) => { const Y = v => 22 + p * 114 + (2.6 - v) / 5.2 * 88; return <g key={name}>
          <T x={0} y={12 + p * 114} a="start" b c={ink.text}>{name} scores</T>
          {[-2, 0, 2].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[30, Y(v)], [E - 14, Y(v)]]} /><T x={24} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={ink.text} dash="4 3" sw={1.2} p={[[X(r), Y(2.6)], [X(r), Y(-2.6)]]} />
          {[-1, 1].map((k, i) => <g key={k}><L plain c={hues[i]} sw={2.2} p={grid.map(q => [X(q), Y(f(q, k))])} /><Mark x={X(r)} y={Y(f(r, k))} c={hues[i]} size={4} shape={i ? 'diamond' : 'circle'} /></g>)}</g>; })}
        {[-1, 0, 1].map(v => <T key={v} x={X(v)} y={241} c={ink.muted}>{num(v)}</T>)}<T x={(E + 16) / 2} y={257}>receiver value</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: `sender −1: share ${num(w[0])} in GAT, ${num(t.coefficients[0])} in GATv2`, shape: 'circle', c: hues[0] }, { name: `sender +1: share ${num(w[1])} in GAT, ${num(t.coefficients[1])} in GATv2`, shape: 'diamond', c: hues[1] }]} />
    <FlowControls><FlowSlider name="Receiver value" value={r} min={-1.5} max={1.5} step={0.25} onChange={setR} /></FlowControls>
    <FlowReadout>{r === 0 ? 'At 0 the two GATv2 scores tie.' : <>GATv2 prefers sender <strong>{r < 0 ? '−1' : '+1'}</strong> here. GAT prefers sender +1 for every receiver.</>}</FlowReadout>
  </FlowLab>;
}

export function ContextLab() {
  const [n, setN] = useState(-1), t = sampledContextTrace(n);
  return <FlowLab id="message-context" label="Which pairs does the objective push together, and which apart?">
    <Canvas label={`The neighbor pair costs ${num(t.positiveLoss)} and the random pair costs ${num(t.negativeLoss)}`} max={420} height={176}>
      {E => { const X = v => 30 + (v + 4) / 8 * (E - 44), Y = v => 138 - v / 4.2 * 118, grid = Array.from({ length: 49 }, (_, i) => -4 + i / 6); return <g>
        <T x={0} y={12} a="start" c={ink.muted}>loss</T>
        {[0, 2, 4].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[26, Y(v)], [E - 14, Y(v)]]} /><T x={20} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[-4, -2, 0, 2, 4].map(v => <T key={v} x={X(v)} y={156} c={ink.muted}>{num(v)}</T>)}<T x={(E + 12) / 2} y={172}>dot product</T>
        <L plain c={ink.computed} sw={2.2} p={grid.map(v => [X(v), Y(stableSoftplus(-v))])} /><L plain c={ink.backward} sw={2.2} p={grid.map(v => [X(v), Y(stableSoftplus(v))])} />
        <Mark x={X(2)} y={Y(t.positiveLoss)} c={ink.computed} /><Mark x={X(n)} y={Y(t.negativeLoss)} c={ink.backward} shape="diamond" size={4.6} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: `neighbor pair: product 2, loss ${num(t.positiveLoss)}`, shape: 'circle', c: ink.computed }, { name: `random pair: product ${num(n)}, loss ${num(t.negativeLoss)}`, shape: 'diamond', c: ink.backward }]} />
    <FlowControls><FlowSlider name="Value of the random node" value={n} min={-4} max={4} step={0.5} onChange={setN} /></FlowControls>
    <FlowReadout>The total loss is <strong>{num(t.loss)}</strong>. Making the anchor larger would {t.derivative < 0 ? 'lower' : 'raise'} it.</FlowReadout>
  </FlowLab>;
}
