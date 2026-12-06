import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, C, Canvas, Cells, Figure, Key, L, Mark, Node, Op, R, T, Wire, hues, ink, num, vec } from './MessageShared.jsx';
import { PaperValue, mul, upTo } from './MessageBasics.jsx';
import { normal } from './MessageConvolution.jsx';
import { chebyshevTrace, compensationTrace, depthReadoutTrace, renormalizationTrace, routedTrace } from '../../../data/message-propagation-flow-models.js';

/* Section 7: what repeated mixing keeps, loses and squeezes, and what can bring it back. */

const path = [[0, 1, 0], [1, 0, 1], [0, 1, 0]], start = [1, 2, 4], S = normal(path).s;
const rounds = (matrix, x, n) => { const h = [x]; for (let t = 0; t < n; t++) h.push(mul(matrix, h[t])); return h; };
/** Dark blue for 1 up to bright amber for 4, the same scale in every copy of the graph. */
const heat = v => { const t = Math.max(0, Math.min(1, (v - 1) / 3)), a = [28, 44, 74], b = [226, 150, 40]; return `rgb(${a.map((p, i) => Math.round(p + t * (b[i] - p))).join(',')})`; };

export function SmoothFigure() {
  const h = rounds(S, start, 8);
  return <Figure id="colors-grow-alike"><Canvas label="The three papers after 0, 1, 2 and 8 rounds. Their values start at 1, 2 and 4 and end at 2.12, 2.61 and 2.13, so their colors become nearly the same" height={222}>
    {E => { const x = (E - 236) / 2, at = [76, 146, 216]; return <g>
      {[0, 1, 2, 8].map((t, k) => { const y = 18 + k * 46; return <g key={t}><T x={x} y={y + 3.6} a="start">round {t}</T>
        <Wire both r={17} a={[x + 76, y]} b={[x + 146, y]} /><Wire both r={17} a={[x + 146, y]} b={[x + 216, y]} />
        {at.map((c, i) => <g key={i}><C x={x + c} y={y} r={16} c={ink.line} fill={heat(h[t][i])} sw={1} /><T x={x + c} y={y + 3.6} c={ink.text} b>{num(h[t][i], 2)}</T></g>)}</g>; })}
      <T x={x + 52} y={204} a="end" c={ink.muted}>1</T>{upTo(24).map(([i]) => <R key={i} x={x + 58 + i * 6.5} y={194} w={7} h={12} r={0} c="none" fill={heat(1 + i / 23 * 3)} />)}<T x={x + 222} y={204} a="start" c={ink.muted}>4</T>
    </g>; }}
  </Canvas></Figure>;
}

export function ModesFigure() {
  const modes = [['same', [Math.SQRT2, Math.sqrt(3), Math.SQRT2].map(v => v / Math.sqrt(7)), 1], ['× 1/2', [1, 0, -1].map(v => v / Math.SQRT2), 0.5], ['× −1/6', [Math.sqrt(3), -2 * Math.SQRT2, Math.sqrt(3)].map(v => v / Math.sqrt(14)), -1 / 6]];
  return <Figure id="three-patterns"><Canvas label="One round keeps the first pattern, halves the second, and shrinks the third to a sixth with its sign turned over" height={268}>
    {E => { const x = (E - 236) / 2; return <g><T x={x + 46} y={12}>pattern</T><T x={x + 124} y={12} c={ink.muted}>one round</T><T x={x + 196} y={12}>result</T>
      {modes.map(([name, u, g], k) => { const y = 52 + k * 78; return <g key={name}>{[[10, u], [160, u.map(v => v * g)]].map(([dx, v]) => <g key={dx}><L plain c={ink.axis} sw={1} p={[[x + dx, y], [x + dx + 72, y]]} />{v.map((q, i) => <R key={i} x={x + dx + 4 + i * 23} y={q < 0 ? y : y - q * 34} w={18} h={Math.max(0.8, Math.abs(q) * 34)} r={0} c="none" fill={hues[i]} />)}</g>)}
        <L p={[[x + 92, y], [x + 150, y]]} /><T x={x + 120} y={y - 8} c={ink.text} b>{name}</T></g>; })}
      {[10, 160].flatMap(dx => [0, 1, 2].map(i => <T key={`${dx}${i}`} x={x + dx + 13 + i * 23} y={262} c={hues[i]}>{i}</T>))}</g>; }}
  </Canvas></Figure>;
}

/** Values of the papers over rounds. */
function Lines({ E, y, h = 86, series, lo, hi, at, name, ticks }) {
  const n = series.length - 1, X = t => 30 + t / n * (E - 42), Y = v => y + 24 + (hi - v) / (hi - lo) * h;
  return <g><T x={0} y={y + 11} a="start">{name}</T>{ticks.map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[30, Y(v)], [E - 8, Y(v)]]} /><T x={24} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
    {at !== undefined && <L plain dash="4 3" c={ink.text} sw={1.2} p={[[X(at), y + 24], [X(at), y + 24 + h]]} />}
    {series[0].map((_, i) => <g key={i}><L plain c={hues[i]} sw={2.2} p={series.map((row, t) => [X(t), Y(row[i])])} />{at !== undefined && <Mark x={X(at)} y={Y(series[at][i])} c={hues[i]} size={3.8} shape={['circle', 'diamond', 'square'][i]} />}</g>)}</g>;
}

export function MixLab() {
  const [x, setX] = useState(start), [w, setW] = useState(1), [t, setT] = useState(2), op = normal([[0, 1, 0], [1, 0, w], [0, w, 0]]), h = rounds(op.s, x, 12), d = op.d.map(Math.sqrt), part = h.map(row => row.map((v, i) => v / d[i]));
  return <FlowLab id="message-mixing" label="Do the papers end with the same value?">
    <Canvas label={`Round ${t}: values ${vec(h[t])}; divided by the square root of the degree ${vec(part[t])}`} max={420} height={268}>
      {E => <g><Lines E={E} y={0} series={h} lo={0} hi={8} at={t} name="value" ticks={[0, 4, 8]} /><Lines E={E} y={122} series={part} lo={0} hi={6} at={t} name="value ÷ √degree" ticks={[0, 3, 6]} />
        {[0, 4, 8, 12].map(v => <T key={v} x={30 + v / 12 * (E - 42)} y={249} c={ink.muted}>{v}</T>)}<T x={E / 2} y={264}>round</T></g>}
    </Canvas>
    <Key items={h[t].map((v, i) => ({ name: `paper ${i}: ${num(v)}, divided ${num(part[t][i])}`, shape: ['circle', 'diamond', 'square'][i], c: hues[i] }))} />
    <FlowControls><FlowSlider name="Round" value={t} min={0} max={12} step={1} onChange={setT} /><PaperValue values={x} onChange={setX} min={0} max={6} /><FlowSlider name="Strength of 1—2" value={w} min={0} max={4} step={0.5} onChange={setW} /></FlowControls>
    <FlowReadout>{w ? <>The degrees are {vec(op.d)}. The divided values close in on one number; the raw values end in the ratio <strong>{d.map(v => num(v, 2)).join(' : ')}</strong>.</> : 'Paper 2 is cut off, so it keeps its own value while papers 0 and 1 settle together.'}</FlowReadout>
  </FlowLab>;
}

export function ExceptionsFigure() {
  const swap = rounds([[0, 1], [1, 0]], [1, 4], 4), two = rounds([[0.5, 0.5, 0, 0], [0.5, 0.5, 0, 0], [0, 0, 0.5, 0.5], [0, 0, 0.5, 0.5]], [1, 3, 4, 8], 4);
  return <Figure id="mixing-exceptions"><Canvas label="Two nodes without self-loops swap 1 and 4 forever. Two separate pairs settle at 2 and at 6" max={420} height={246}>
    {E => <g><Lines E={E} y={0} h={70} series={swap} lo={0} hi={8} name="one pair, no self-loops" ticks={[0, 8]} /><Lines E={E} y={112} h={70} series={two} lo={0} hi={8} name="two separate pairs" ticks={[0, 8]} />
      {[0, 1, 2, 3, 4].map(v => <T key={v} x={30 + v / 4 * (E - 42)} y={226} c={ink.muted}>{v}</T>)}<T x={E / 2} y={242}>round</T></g>}
  </Canvas></Figure>;
}

export function FrequencyLab() {
  const [p, setP] = useState(1), g = v => (1 - v) ** p, dots = [[0, 'circle'], [0.5, 'square'], [7 / 6, 'triangle'], [2, 'diamond']];
  return <FlowLab id="message-frequency" label="Are the fastest-changing patterns always damped the most?">
    <Canvas label={`Gain after ${p} rounds at the frequencies 0, 0.5, 1.167 and 2: ${dots.map(([v]) => num(g(v))).join(', ')}`} max={420} height={176}>
      {E => { const X = v => 30 + v / 2 * (E - 42), Y = v => 84 - v * 57, grid = upTo(81).map(([i]) => i / 40); return <g><T x={0} y={11} a="start">gain</T>
        {[-1, 0, 1].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[30, Y(v)], [E - 8, Y(v)]]} /><T x={24} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        <L plain c={ink.muted} dash="4 4" sw={1.8} p={grid.map(v => [X(v), Y(Math.abs(g(v)))])} /><L plain c={ink.computed} sw={2.2} p={grid.map(v => [X(v), Y(g(v))])} />
        {dots.map(([v, shape], i) => <Mark key={v} x={X(v)} y={Y(g(v))} shape={shape} c={[...hues.slice(0, 3), ink.text][i]} size={4.4} />)}
        {[0, 1, 2].map(v => <T key={v} x={X(v)} y={157} c={ink.muted}>{v}</T>)}<T x={(E + 22) / 2} y={172}>graph frequency</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'gain', line: true, c: ink.computed }, { name: 'size of the gain', line: true, dash: '4 4', c: ink.muted }, ...dots.map(([v, shape], i) => ({ name: `${['unchanging pattern', 'halved pattern', 'sign-changing pattern', 'two swapping nodes'][i]}: ${num(g(v))}`, shape, c: [...hues.slice(0, 3), ink.text][i] }))]} />
    <FlowControls><FlowSlider name="Rounds" value={p} min={1} max={6} step={1} onChange={setP} /></FlowControls>
    <FlowReadout>The pattern with the highest frequency keeps its full size: its gain is <strong>{num(g(2))}</strong>.</FlowReadout>
  </FlowLab>;
}

const column = v => v.map(n => [num(n)]);
export function BranchesFigure() {
  const h = rounds(S, start, 2), out = start.map((_, i) => h[0][i] + h[1][i] / 2 + h[2][i] / 4);
  return <Figure id="three-ranges"><Canvas label="The input, half of the one-round values and a quarter of the two-round values add up to 2.099, 4.001 and 6.037" height={98}>
    {E => { const x = (E - 236) / 2; return <g>{[['x', ink.input], ['Sx / 2', ink.computed], ['S²x / 4', ink.computed]].map(([n, c], k) => <g key={n}><T x={x + 24 + k * 62} y={12} c={c}>{n}</T><Cells x={x + 4 + k * 62} y={20} w={41} h={22} rows={column(h[k].map(v => v / 2 ** k))} c={c} /><T x={x + 55 + k * 62} y={56.6}>{k < 2 ? '+' : '='}</T></g>)}
      <T x={x + 214} y={12} b c={ink.text}>sum</T><Cells x={x + 192} y={20} w={42} h={22} rows={column(out)} sw={2.6} c={ink.text} /></g>; }}
  </Canvas></Figure>;
}

export function ReachDegreeLab() {
  const [k, setK] = useState(2), chain = normal([[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]).s, h = rounds(chain, [0, 0, 0, 1], 3), out = [0, 1, 2, 3].map(i => h.slice(0, k + 1).reduce((s, row, p) => s + row[i] / 2 ** p, 0));
  return <FlowLab id="message-polynomial" label="Which power brings paper 3 to paper 0?">
    <Canvas label={`With powers up to ${k}, paper 0 receives ${num(out[0], 4)} from paper 3`} height={142}>
      {E => { const s = (E - 232) / 2; return <g>{[0, 1, 2, 3].map(i => <Node key={i} x={s + 70 + i * 46} y={12} c={hues[i]}>{i}</Node>)}{[0, 1, 2].map(i => <Wire key={i} both a={[s + 70 + i * 46, 12]} b={[s + 116 + i * 46, 12]} />)}
        {h.map((row, p) => <g key={p}><T x={s} y={41 + p * 21} a="start" c={p <= k ? ink.neutral : ink.axis}>{['x', 'Sx/2', 'S²x/4', 'S³x/8'][p]}</T><Cells x={s + 48} y={28 + p * 21} w={46} rows={[row.map(v => (p <= k ? (v ? num(v / 2 ** p) : '0') : ''))]} c={p <= k ? ink.computed : ink.axis} sw={1} dash={p <= k ? undefined : '3 3'} /></g>)}
        <T x={s} y={131} a="start" b c={ink.text}>sum</T><Cells x={s + 48} y={117} w={46} h={20} rows={[out.map(v => (v ? num(v) : '0'))]} c={ink.text} sw={2.2} /></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Highest power" value={k} min={0} max={3} step={1} onChange={setK} /></FlowControls>
    <FlowReadout>{k < 3 ? <>Paper 0 is three edges from paper 3 and still gets <strong>0</strong>.</> : <>The third power reaches paper 0, which now gets <strong>{num(out[0], 4)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

export function ChebyshevFigure() {
  const t = chebyshevTrace();
  return <Figure id="chebyshev-terms"><Canvas label="The terms x, minus Sx and 2 S squared x minus x, weighted by 1.125, minus 0.5 and 0.125, add up to the same three values" height={116}>
    {E => { const x = (E - 236) / 2; return <g>{t.basis.map((row, k) => <g key={k}><T x={x + 24 + k * 62} y={12} c={ink.computed}>{['x', '−Sx', '2S²x−x'][k]}</T><T x={x + 24 + k * 62} y={27} c={ink.param}>×{num(t.coefficients[k])}</T><Cells x={x + 2 + k * 62} y={34} w={44} h={22} rows={column(row)} /><T x={x + 55 + k * 62} y={71}>{k < 2 ? '+' : '='}</T></g>)}
      <T x={x + 214} y={27} b c={ink.text}>sum</T><Cells x={x + 192} y={34} w={42} h={22} rows={column(t.output)} c={ink.text} sw={2.6} /></g>; }}
  </Canvas></Figure>;
}

export function RenormalizationFigure() {
  const t = renormalizationTrace();
  return <Figure id="own-branch-or-self-loop"><Canvas label="With a separate own branch, paper 1 adds its full value to its neighbors times 0.707. With self-loops counted first, its own weight is 0.333 and the neighbors' weights are 0.408" height={214}>
    {E => { const x = (E - 236) / 2; return <g>{[['own value added', ['0.707', '1', '0.707'], t.ownPlusOpen], ['self-loops counted first', ['0.408', '0.333', '0.408'], t.closedOutput]].map(([name, w, out], k) => { const y = k * 110; return <g key={name}><T x={x} y={y + 12} a="start" b c={ink.text}>{name}</T>
      {start.map((v, u) => { const cy = y + 32 + u * 26; return <g key={u}><Node x={x + 10} y={cy} c={hues[u]}>{u}</Node><Cells x={x + 24} y={cy - 9} rows={[[v]]} c={ink.input} /><T x={x + 54} y={cy + 3.6} a="start" c={u === 1 ? ink.param : ink.neutral}>× {w[u]}</T><L plain p={[[x + 104, cy], [x + 136, y + 58]]} /></g>; })}
      <Op x={x + 142} y={y + 58} /><L p={[[x + 149, y + 58], [x + 168, y + 58]]} /><Cells x={x + 170} y={y + 48} w={42} h={20} rows={[[num(out[1])]]} sw={2.6} /><Node x={x + 225} y={y + 58} c={hues[1]}>1</Node></g>; })}</g>; }}
  </Canvas></Figure>;
}

export function TreeLab() {
  const [v, setV] = useState(1), at = [[118, 20], [60, 78], [176, 78], [30, 140], [90, 140], [146, 140], [206, 140]], links = [[1, 0], [2, 0], [3, 1], [4, 1], [5, 2], [6, 2]];
  return <FlowLab id="message-bottleneck" label="How much of one leaf arrives at the root?">
    <Canvas label={`Leaf 3 holds ${num(v)}; node 1 receives ${num(v / Math.sqrt(8))}; the root receives ${num(v / Math.sqrt(96))}`} height={178}>
      {E => { const s = (E - 236) / 2; return <g>{links.map(([a, b]) => { const on = (a === 3 && b === 1) || (a === 1 && b === 0); return <Wire key={a} a={[s + at[a][0], at[a][1]]} b={[s + at[b][0], at[b][1]]} c={on ? ink.text : ink.axis} sw={on ? 2.8 : 1.2} />; })}
        {at.map(([x, y], i) => <Node key={i} x={s + x} y={y} c={[3, 1, 0].includes(i) ? ink.text : ink.line}>{i}</Node>)}
        <Cells x={s + 2} y={156} w={56} rows={[[num(v)]]} c={ink.input} /><T x={s} y={114} a="start">÷√8</T><T x={s} y={82} a="start" c={ink.computed} b>{num(v / Math.sqrt(8))}</T><T x={s + 78} y={44} a="end">÷√12</T><T x={s + 134} y={24} a="start" c={ink.computed} b>{num(v / Math.sqrt(96))}</T></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Value of leaf 3" value={v} min={-2} max={2} step={0.25} onChange={setV} /></FlowControls>
    <FlowReadout>After one round the root has nothing from leaf 3. After two it has <strong>{num(v / Math.sqrt(96))}</strong>, about a tenth of the leaf’s value.</FlowReadout>
  </FlowLab>;
}

export function ShortcutsFigure() {
  return <Figure id="three-shortcuts"><Canvas label="Three shortcuts. The first adds the input again after every round. The second adds the current state around one round. The third keeps every state and joins them at the end" height={248}>
    {E => { const x = (E - 236) / 2, box = (dx, y) => <Box x={x + dx} y={y - 9} w={26}>mix</Box>; return <g>
      <T x={x} y={12} a="start" b c={ink.text}>the input comes back</T><C x={x + 12} y={48} r={6} c={ink.input} /><L p={[[x + 19, 48], [x + 40, 48]]} />{box(42, 48)}<L p={[[x + 70, 48], [x + 88, 48]]} /><Op x={x + 96} y={48} /><L p={[[x + 104, 48], [x + 126, 48]]} />{box(128, 48)}<L p={[[x + 156, 48], [x + 174, 48]]} /><Op x={x + 182} y={48} /><L p={[[x + 190, 48], [x + 214, 48]]} /><C x={x + 221} y={48} r={6} c={ink.computed} />
      <L c={ink.input} p={[[x + 12, 41], [x + 12, 24], [x + 96, 24], [x + 96, 39]]} /><L c={ink.input} p={[[x + 96, 24], [x + 182, 24], [x + 182, 39]]} />
      <T x={x} y={88} a="start" b c={ink.text}>the current state skips one round</T><C x={x + 12} y={124} r={6} c={ink.input} /><L p={[[x + 19, 124], [x + 40, 124]]} />{box(42, 124)}<L p={[[x + 70, 124], [x + 88, 124]]} /><Op x={x + 96} y={124} /><L p={[[x + 104, 124], [x + 126, 124]]} />{box(128, 124)}<L p={[[x + 156, 124], [x + 174, 124]]} /><Op x={x + 182} y={124} /><L p={[[x + 190, 124], [x + 214, 124]]} /><C x={x + 221} y={124} r={6} c={ink.computed} />
      <L c={ink.input} p={[[x + 28, 124], [x + 28, 100], [x + 96, 100], [x + 96, 115]]} /><L c={ink.computed} p={[[x + 114, 124], [x + 114, 100], [x + 182, 100], [x + 182, 115]]} />
      <T x={x} y={164} a="start" b c={ink.text}>every state is kept</T><C x={x + 12} y={186} r={6} c={ink.input} /><L p={[[x + 19, 186], [x + 40, 186]]} />{box(42, 186)}<L p={[[x + 70, 186], [x + 88, 186]]} /><C x={x + 96} y={186} r={6} c={ink.computed} /><L p={[[x + 103, 186], [x + 126, 186]]} />{box(128, 186)}<L p={[[x + 156, 186], [x + 174, 186]]} /><C x={x + 182} y={186} r={6} c={ink.computed} />
      {[12, 96, 182].map(c => <L key={c} p={[[x + c, 194], [x + c, 216]]} />)}<Box x={x + 4} y={218} w={186} h={20}>join all three</Box><L p={[[x + 192, 228], [x + 226, 228]]} />
    </g>; }}
  </Canvas></Figure>;
}

export function ResidualLab() {
  const [a, setA] = useState(0.2), h = [start]; for (let t = 0; t < 8; t++) h.push(mul(S, h[t]).map((v, i) => (1 - a) * v + a * start[i]));
  return <FlowLab id="message-initial-residual" label="How far apart do the papers stay when the input comes back every round?">
    <Canvas label={`After 8 rounds the values are ${vec(h[8])}`} max={420} height={144}>{E => <g><Lines E={E} y={0} series={h} lo={0} hi={4.2} name="value" ticks={[0, 2, 4]} />{[0, 4, 8].map(v => <T key={v} x={30 + v / 8 * (E - 42)} y={125} c={ink.muted}>{v}</T>)}<T x={E / 2} y={140}>round</T></g>}</Canvas>
    <Key items={h[8].map((v, i) => ({ name: `paper ${i}: ${num(v)} after 8 rounds`, line: true, c: hues[i] }))} />
    <FlowControls><FlowSlider name="Share of the input" value={a} min={0} max={1} step={0.05} onChange={setA} /></FlowControls>
    <FlowReadout>{a === 0 ? 'With no input coming back, this is plain mixing.' : a === 1 ? 'Every round returns the input, so nothing is mixed.' : <>After 8 rounds papers 0 and 2 differ by <strong>{num(h[8][2] - h[8][0])}</strong>; plain mixing leaves {num(mul(S, rounds(S, start, 7)[7])[2] - rounds(S, start, 8)[8][0])}.</>}</FlowReadout>
  </FlowLab>;
}

const table = rows => rows.map(r => r.map(v => num(v, 2)));
export function CompensateLab() {
  const [g, setG] = useState(2), t = compensationTrace(g);
  return <FlowLab id="message-compensate" label="Can a channel map undo what mixing did?">
    <Canvas label={`Mixing halves the second column; the map multiplies it by ${num(g)}`} height={92}>
      {E => { const x = (E - 236) / 2; return <g>{[['input', t.input, ink.input], ['mixed', t.mixed, ink.computed], [`col 2 ×${num(g)}`, t.output, ink.param]].map(([n, rows, c], k) => <g key={n}><T x={x + 35 + k * 83} y={12} c={c}>{n}</T><Cells x={x + k * 83} y={20} w={35} h={22} rows={table(rows)} c={c} />{k < 2 && <L p={[[x + 71 + k * 83, 53], [x + 82 + k * 83, 53]]} />}</g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Gain of the second channel" value={g} min={0} max={3} step={0.25} onChange={setG} /></FlowControls>
    <FlowReadout>{g === 2 ? <>The result is <strong>the input again</strong>.</> : g === 0 ? 'The second column is gone.' : <>The second column is {g < 2 ? 'smaller' : 'larger'} than at the start, by a factor of <strong>{num(g / 2)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

export function ScaleFigure() {
  const rows = [['total size', l => 4 ** l + 1, 'circle', ink.computed], ['variation', () => 0.5, 'square', ink.param], ['variation ÷ size', l => 0.5 / (4 ** l + 1), 'triangle', ink.backward]];
  return <Figure id="size-and-variation"><Canvas label="Over six rounds the total size grows from 2 to 4097, the variation stays at 0.5, and their ratio falls from 0.25 to 0.00012" max={420} height={196}>
    {E => { const X = l => 46 + l / 6 * (E - 60), Y = v => 78 - Math.log10(v) * 17.5; return <g>{[[10000, '10⁴'], [100, '100'], [1, '1'], [0.01, '0.01'], [0.0001, '10⁻⁴']].map(([v, n]) => <g key={n}><L plain c="#2b2824" sw={1} p={[[46, Y(v)], [E - 8, Y(v)]]} /><T x={40} y={Y(v) + 3.6} a="end" c={ink.muted}>{n}</T></g>)}
      {rows.map(([n, f, shape, c]) => <g key={n}><L plain c={c} sw={1.6} p={upTo(7).map(([l]) => [X(l), Y(f(l))])} />{upTo(7).map(([l]) => <Mark key={l} x={X(l)} y={Y(f(l))} shape={shape} c={c} size={3.6} />)}</g>)}
      {[0, 2, 4, 6].map(l => <T key={l} x={X(l)} y={175} c={ink.muted}>{l}</T>)}<T x={(E + 38) / 2} y={191}>round</T></g>; }}
  </Canvas><Key items={rows.map(([name, , shape, c]) => ({ name, shape, c }))} /></Figure>;
}

export function WhitenLab() {
  const [r, setR] = useState(0), before = [1, 0.5, 0], after = [1 / Math.sqrt(1 + r), 0.5 / Math.sqrt(0.25 + r), 0];
  return <FlowLab id="message-whiten" label="Which columns can be brought back to length 1?">
    <Canvas label={`Column lengths 1, 0.5 and 0 become ${after.map(v => num(v)).join(', ')}`} max={420} height={166}>
      {E => { const X = v => v / 1.05 * E; return <g><L plain dash="4 3" c={ink.text} sw={1.2} p={[[X(1), 4], [X(1), 144]]} />{['first column', 'second column', 'erased column'].map((n, i) => { const y = 12 + i * 48; return <g key={n}><T x={0} y={y} a="start" c={hues[i]}>{n}</T><R x={0} y={y + 7} w={Math.max(1, X(before[i]))} h={7} r={0} c="none" fill={ink.line} /><R x={0} y={y + 17} w={Math.max(1, X(after[i]))} h={9} r={0} c="none" fill={hues[i]} /></g>; })}<T x={X(1)} y={161} a="end">length 1</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'grey: length after mixing', shape: 'square', c: ink.line }, { name: `colored: after whitening, ${after.map(v => num(v)).join(', ')}`, shape: 'square', c: hues[0] }]} />
    <FlowControls><FlowSlider name="Ridge" value={r} min={0} max={0.5} step={0.01} onChange={setR} /></FlowControls>
    <FlowReadout>{r ? <>The ridge leaves the weaker column shorter: <strong>{num(after[1])}</strong> instead of 1.</> : 'Both remaining columns reach length 1.'} The erased column stays at 0.</FlowReadout>
  </FlowLab>;
}

export function RouteLab() {
  const [e, setE] = useState(0.001), t = routedTrace(e), at = [[24, 22], [118, 60], [212, 60], [24, 98]];
  return <FlowLab id="message-routing" label="What happens when the unwanted sender is turned down?">
    <Canvas label={`Node 2 receives ${num(t.target)}; without gates it would receive 9`} height={142}>
      {E => { const s = (E - 236) / 2, p = at.map(([x, y]) => [s + x, y]); return <g><Wire a={p[0]} b={p[1]} c={hues[0]} sw={1 + 5 * (1 - e)} hs={1.6} r={13} /><Wire a={p[3]} b={p[1]} c={hues[3]} sw={1 + 5 * e} r={13} /><Wire a={p[1]} b={p[2]} c={ink.text} sw={1 + 5 * (1 - e)} hs={1.6} r={13} />
        {p.map(([x, y], i) => <Node key={i} x={x} y={y} c={hues[i]}>{i}</Node>)}
        <T x={s + 40} y={14} a="start">wanted 2</T><T x={s + 40} y={114} a="start">unwanted 7</T><T x={s + 165} y={44}>×{num(1 - e)}</T><T x={s + 118} y={88} c={ink.computed}>{num(t.first[1], 4)}</T><T x={s + 204} y={88} c={ink.computed} b>{num(t.target, 4)}</T><T x={s} y={138} a="start" c={ink.muted}>gates: {num(1 - e)} and {num(e)}</T></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="How far each gate is from 0 or 1" value={e} min={0} max={0.5} step={0.001} onChange={setE} /></FlowControls>
    <FlowReadout>Node 2 receives <strong>{num(t.target, 4)}</strong>. With no gates it would receive 9.</FlowReadout>
  </FlowLab>;
}

export function DepthReadoutLab() {
  const [q, setQ] = useState(0.5), t = depthReadoutTrace(0.001, q);
  return <FlowLab id="message-depth-readout" label="What if the output mixes several depths?">
    <Canvas label={`Weights ${t.weights.map(v => num(v)).join(', ')} give ${t.output.map(v => num(v)).join(', ')}`} height={110}>
      {E => { const s = (E - 236) / 2; return <g>{[0, 1, 2, 3].map(i => <Node key={i} x={s + 92 + i * 40} y={10} c={hues[i]}>{i}</Node>)}
        {t.history.map((row, k) => <g key={k}><T x={s} y={38 + k * 20} a="start" c={ink.param}>{num(t.weights[k])} ×</T><Cells x={s + 72} y={25 + k * 20} w={40} rows={[row.map(v => num(v, 2))]} sw={1} /></g>)}<T x={s} y={102} a="start" b c={ink.text}>sum</T><Cells x={s + 72} y={88} w={40} h={20} rows={[t.output.map(v => num(v, 2))]} c={ink.text} sw={2.2} /></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Weight of the last round" value={q} min={0} max={1} step={0.05} onChange={setQ} /></FlowControls>
    <FlowReadout>Node 2 ends with <strong>{num(t.output[2])}</strong>. Only the last round has anything for it.</FlowReadout>
  </FlowLab>;
}
