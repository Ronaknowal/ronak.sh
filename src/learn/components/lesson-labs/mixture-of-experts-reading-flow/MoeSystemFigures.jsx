import { Canvas, Cells, Figure, Key, L, R, T, experts, ink } from './MoeReaderShared.jsx';
import { Box, Op } from './MoeRoutingFigures.jsx';

/* Sections 4 to 6: gathering work, capacity, objectives, and the cost of storing and running experts. */

const chosen = [[0, 1], [0, 1], [0, 2], [0, 2]];

/** Section 4: choose, group by expert, return by token. */
export function DispatchFigure() {
  return <Figure id="dispatch"><Canvas label="Four tokens choose two experts each; every expert receives its tokens as one small batch; the answers go back to the tokens and add up" height={238}>
    {E => { const x = (E - 236) / 2, col = t => x + 4 + t * 60, trace = t => (t === 2 ? ink.text : ink.input); return <g>
      <T x={x} y={12} a="start" b c={ink.text}>1 choose</T>
      {chosen.map((pair, t) => <g key={t}><Cells x={col(t) + 12} y={19} rows={[[`T${t}`]]} c={trace(t)} sw={t === 2 ? 2.8 : 1.4} />
        {pair.map((e, s) => <Cells key={s} x={col(t) + s * 24} y={39} rows={[[`E${e}`]]} c={experts[e]} />)}</g>)}
      <T x={x} y={82} a="start" b c={ink.text}>2 group and run</T>
      {[0, 1, 2].map(e => { const list = chosen.map((p, t) => [t, p]).filter(([, p]) => p.includes(e)).map(([t]) => t), y = 89 + e * 22; return <g key={e}>
        <T x={x + 4} y={y + 12.6} a="start" c={experts[e]}>expert {e}</T>
        {list.map((t, i) => <Cells key={t} x={x + 64 + i * 26} y={y} rows={[[`T${t}`]]} c={trace(t)} sw={t === 2 ? 2.8 : 1.4} />)}</g>; })}
      <T x={x} y={176} a="start" b c={ink.text}>3 return and add</T>
      {chosen.map((pair, t) => <g key={t}>{pair.map((e, s) => <Cells key={s} x={col(t) + s * 24} y={183} rows={[[`E${e}`]]} c={experts[e]} />)}
        <L c={ink.computed} p={[[col(t) + 24, 202], [col(t) + 24, 215]]} /><Cells x={col(t) + 12} y={216} rows={[[`T${t}`]]} c={t === 2 ? ink.text : ink.computed} sw={t === 2 ? 2.8 : 1.4} /></g>)}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 4: two places per expert. */
export function CapacityFigure() {
  const kept = [['T0', 'T1'], ['T0', 'T1'], ['T2', 'T3']], outputs = ['E0 + E1', 'E0 + E1', 'E2', 'E2'];
  return <Figure id="capacity"><Canvas label="Every expert has two places. Expert 0 takes tokens 0 and 1 and turns away tokens 2 and 3, which keep their places at expert 2" height={156}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 64} y={12} c={ink.text}>two places</T><T x={x + 180} y={12} c={ink.muted}>turned away</T>
      {kept.map((row, e) => { const y = 20 + e * 26; return <g key={e}>
        <T x={x} y={y + 12.6} a="start" c={experts[e]}>E{e}</T><Cells x={x + 34} y={y} w={30} rows={[row]} c={experts[e]} sw={2} />
        {e === 0 && ['T2', 'T3'].map((t, i) => <Cells key={t} x={x + 148 + i * 34} y={y} w={30} rows={[[t]]} c={ink.muted} text={ink.muted} dash="3 3" />)}
      </g>; })}
      {outputs.map((o, t) => <g key={t}><T x={x + 28 + t * 60} y={120} c={ink.input}>T{t}</T><T x={x + 28 + t * 60} y={136} c={ink.text}>{o}</T><T x={x + 28 + t * 60} y={152} c={ink.computed}>1.5</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 4: equal-sized buffers against exact-sized groups. */
export function PaddingFigure() {
  const loads = [4, 2, 2];
  return <Figure id="padding"><Canvas label="Padded storage reserves four places for each of three experts, twelve in all; exact groups store only the eight used places" height={84}>
    {E => { const x = (E - 236) / 2; return [['padded: 12', 4], ['exact: 8', 0]].map(([name, size], i) => { const c = x + i * 128; return <g key={name}>
      <T x={c + 20} y={12} a="start" b c={ink.text}>{name}</T>
      {loads.map((load, e) => <g key={e}><T x={c} y={33 + e * 22} a="start" c={experts[e]}>E{e}</T>
        {Array.from({ length: size || load }, (_, j) => <R key={j} x={c + 20 + j * 22} y={21 + e * 22} w={20} h={17} c={j < load ? experts[e] : ink.muted} fill={j < load ? experts[e] : ink.ground} o={j < load ? 0.4 : 1} dash={j < load ? undefined : '3 3'} />)}</g>)}
    </g>; }); }}
  </Canvas></Figure>;
}

/** Section 4: a later token takes the only place. */
export function DisplacementFigure() {
  return <Figure id="later-token"><Canvas label="Expert 0 has one place. With only token 0 present it takes token 0; when token 1 arrives with a higher score, token 1 takes the place" height={104}>
    {E => { const x = (E - 236) / 2; return [['only T0', [0.6], 'T0'], ['T0, then T1', [0.6, 0.9], 'T1']].map(([name, scores, winner], i) => { const c = x + i * 124; return <g key={name}>
      <T x={c} y={12} a="start" b c={ink.text}>{name}</T>
      {scores.map((s, t) => <g key={t}><T x={c} y={33 + t * 22} a="start" c={ink.input}>T{t}</T><R x={c + 18} y={22 + t * 22} w={64 * s} h={14} c={ink.computed} fill={ink.computed} o={winner === `T${t}` ? 0.75 : 0.2} r={0} /><T x={c + 88} y={33 + t * 22} a="start" c={ink.computed}>{s}</T></g>)}
      <T x={c} y={96} a="start" c={experts[0]}>E0 takes</T><Cells x={c + 54} y={83} w={26} rows={[[winner]]} c={experts[0]} sw={2.4} />
    </g>; }); }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 5 */

/** Section 5: the same four rows averaged in three ways. */
export function ScopeFigure() {
  const picks = [0, 0, 1, 2], scopes = [['all four', [[0, 4, '1.0125']], '1.0125'], ['pairs', [[0, 2, '1.65'], [2, 2, '1.275']], '1.4625'], ['one each', [[0, 1, '1.8'], [1, 1, '1.5'], [2, 1, '2.1'], [3, 1, '2.1']], '1.875']];
  return <Figure id="balance-scope"><Canvas label="Balance losses of the same four tokens: 1.0125 over all four, a mean of 1.4625 over two pairs, and a mean of 1.875 when each token is its own group" height={136}>
    {E => { const x = (E - 236) / 2; return scopes.map(([name, groups, mean], i) => { const c = x + i * 82; return <g key={name}>
      <T x={c} y={12} a="start" b c={ink.text}>{name}</T>
      {picks.map((e, t) => <R key={t} x={c} y={22 + t * 22} w={18} h={18} c={experts[e]} fill={experts[e]} o={0.45} />)}
      {groups.map(([from, size, value]) => { const top = 22 + from * 22, bottom = top + size * 22 - 4, mid = (top + bottom) / 2; return <g key={from}>
        <L plain p={[[c + 21, top], [c + 25, top], [c + 25, bottom], [c + 21, bottom]]} /><T x={c + 30} y={mid + 3.6} a="start" c={ink.computed}>{value}</T></g>; })}
      <T x={c} y={130} a="start" c={ink.muted}>mean</T><T x={c + 28} y={130} a="start" c={ink.computed} b>{mean}</T>
    </g>; }); }}
  </Canvas>
  <Key items={[0, 1, 2].map(e => ({ name: `token sent to expert ${e}`, shape: 'square', c: experts[e] }))} /></Figure>;
}

/** Section 5: three terms, three scales. */
export function TotalFigure() {
  const rows = [['task', '1.2', '1', 1.2], ['balance', '1.0125', '0.01', 0.010125], ['z-loss', '9', '0.001', 0.009]];
  return <Figure id="total-loss"><Canvas label="Task loss 1.2, balance loss 1.0125 times 0.01 and z-loss 9 times 0.001 add up to 1.219125" height={110}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 88} y={12} c={ink.computed}>loss</T><T x={x + 144} y={12} c={ink.neutral}>weight</T><T x={x + 236} y={12} a="end" c={ink.text}>adds</T>
      {rows.map(([name, value, w, part], i) => { const y = 32 + i * 22; return <g key={name}><T x={x} y={y} a="start">{name}</T><T x={x + 88} y={y} c={ink.computed}>{value}</T><T x={x + 116} y={y} a="start">× {w}</T><T x={x + 236} y={y} a="end" c={ink.text}>{part}</T></g>; })}
      <L plain p={[[x + 172, 86], [x + 236, 86]]} /><T x={x + 236} y={103} a="end" b c={ink.text}>1.219125</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 6 */

/** Section 6: two projections multiply before a third map. */
export function SwigluFigure() {
  return <Figure id="swiglu"><Canvas label="The input 1, 2 goes through a gate map and SiLU and, separately, through a value map. The two results multiply coordinate by coordinate to 1.462 and minus 3.523, and a down map turns them into minus 2.061 and 4.985" height={296}>
    {E => { const x = (E - 236) / 2, a = x + 52, b = x + 184, m = x + 118; return <g>
      <Cells x={m - 24} y={2} rows={[['1', '2']]} c={ink.input} />
      <L p={[[m - 14, 21], [a, 40]]} /><L p={[[m + 14, 21], [b, 40]]} />
      <Box x={a - 42} y={42} w={84} c={ink.param}>gate map</Box><Box x={b - 42} y={42} w={84} c={ink.param}>value map</Box>
      <L p={[[a, 61], [a, 76]]} /><L p={[[b, 61], [b, 112]]} />
      <Cells x={a - 24} y={78} rows={[['1', '2']]} /><L p={[[a, 97], [a, 112]]} />
      <Box x={a - 42} y={114} w={84}>SiLU</Box><Cells x={b - 24} y={114} rows={[['2', '−2']]} />
      <L p={[[a, 133], [a, 148]]} /><Cells x={a - 48} y={150} w={48} rows={[['0.731', '1.762']]} />
      <L plain p={[[a, 169], [a, 180], [m - 8, 180]]} /><L plain p={[[b, 133], [b, 180], [m + 8, 180]]} /><Op x={m} y={180} sign="×" r={8} />
      <L p={[[m, 189], [m, 200]]} /><Cells x={m - 48} y={202} w={48} rows={[['1.462', '−3.523']]} />
      <L p={[[m, 221], [m, 236]]} /><Box x={m - 42} y={238} w={84} c={ink.param}>down map</Box><L p={[[m, 257], [m, 272]]} />
      <Cells x={m - 48} y={274} w={48} rows={[['−2.061', '4.985']]} sw={2.6} />
    </g>; }}
  </Canvas></Figure>;
}

/** Stored experts as rectangles (width m, height d); filled ones run for one token. */
export function BankDrawing({ d = 64, m = 128, n = 8, k = 2, shared = 0, dMax = 64, mMax = 128 }) {
  const all = n + shared, rows = Math.ceil(all / 8);
  return <Canvas label={`${all} stored experts of width ${m}; ${k + shared} of them run for one token`} max={300} height={rows * 34}>
    {E => Array.from({ length: all }, (_, i) => { const col = E / 8, x = (i % 8) * col + 2, y = Math.floor(i / 8) * 34 + 2, w = Math.max(3, (col - 4) * m / mMax), h = Math.max(3, 30 * d / dMax), on = i < k + shared;
      return <R key={i} x={x} y={y} w={w} h={h} r={1} c={i < shared ? ink.text : on ? ink.param : ink.axis} fill={on ? ink.param : ink.fill} o={on ? 0.6 : 1} sw={on ? 2 : 1.2} />; })}
  </Canvas>;
}
const bankKey = [{ name: 'run for this token', shape: 'square', c: ink.param }, { name: 'stored only', shape: 'square', hollow: true, c: ink.axis }];
export function BankCostFigure({ fine = false }) {
  return <Figure id={fine ? 'fine-bank' : 'coarse-bank'}><BankDrawing {...(fine ? { m: 64, n: 16, k: 4 } : {})} /><Key items={bankKey} /></Figure>;
}

/** Section 6: the vector travels to the device that holds the expert, and the answer travels back. */
export function DevicesFigure() {
  return <Figure id="devices"><Canvas label="Device 0 sends a token vector to device 1, which holds expert 5, and receives the expert's answer" height={112}>
    {E => { const x = (E - 236) / 2; return <g>
      {[0, 1].map(d => <g key={d}><R x={x + 1 + d * 146} y={2} w={88} h={106} r={4} /><T x={x + 45 + d * 146} y={17} c={ink.muted}>device {d}</T></g>)}
      <Cells x={x + 33} y={30} rows={[['T0']]} c={ink.input} /><Cells x={x + 33} y={80} rows={[['T0']]} c={ink.computed} />
      <L c={ink.input} p={[[x + 59, 39], [x + 190, 39], [x + 190, 48]]} /><T x={x + 118} y={30} c={ink.input}>input</T>
      <Box x={x + 156} y={50} w={68} c={experts[0]} fill>expert 5</Box>
      <L c={ink.computed} p={[[x + 190, 69], [x + 190, 89], [x + 60, 89]]} /><T x={x + 118} y={80} c={ink.computed}>answer</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Section 6: four ways to split one model over two devices. */
export function ParallelFigure() {
  const grid = (x, y, part) => [0, 1, 2, 3].map(i => { const on = part === 'all' || (part === 'a' ? i % 2 === 0 : i % 2 === 1); return <R key={i} x={x + (i % 2) * 13} y={y + (i >> 1) * 13} w={12} h={12} r={0} c={on ? ink.param : ink.axis} fill={on ? ink.param : ink.ground} o={on ? 0.6 : 1} dash={on ? undefined : '2 2'} sw={1.2} />; });
  const kinds = ['data', 'tensor', 'pipeline', 'expert'];
  return <Figure id="parallelism"><Canvas label="Data parallelism copies the whole map and splits the examples; tensor parallelism splits one map; pipeline parallelism splits the layers; expert parallelism splits the experts" height={196}>
    {E => kinds.map((kind, i) => { const x = (E - 236) / 2 + (i % 2) * 124, y = (i >> 1) * 102; return <g key={kind}>
      <T x={x} y={y + 12} a="start" b c={ink.text}>{kind}</T>
      {[0, 1].map(d => { const bx = x + d * 60; return <g key={d}><R x={bx + 1} y={y + 20} w={50} h={64} r={3} />
        {kind === 'data' && <>{grid(bx + 13.5, y + 26, 'all')}<T x={bx + 26} y={y + 74} c={ink.input}>x{d ? '₁' : '₀'}</T></>}
        {kind === 'tensor' && <>{grid(bx + 13.5, y + 26, d ? 'b' : 'a')}<T x={bx + 26} y={y + 74} c={ink.input}>x</T></>}
        {kind === 'pipeline' && <><T x={bx + 26} y={y + 47} c={ink.param}>layer</T><T x={bx + 26} y={y + 63} c={ink.param}>{d + 1}</T></>}
        {kind === 'expert' && <><T x={bx + 26} y={y + 47} c={experts[2 * d]}>E{2 * d}</T><T x={bx + 26} y={y + 63} c={experts[2 * d + 1]}>E{2 * d + 1}</T></>}
      </g>; })}
      {kind === 'pipeline' && <L p={[[x + 51, y + 52], [x + 61, y + 52]]} />}
    </g>; })}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 7 */

/** Section 7: two tokens, two experts, one place each. */
export function MatchingFigure() {
  const s = [['3', '2'], ['2.9', '0']];
  return <Figure id="matching"><Canvas label="Two ways to give two tokens one expert each: the diagonal scores add up to 3, the crossed scores to 4.9" height={94}>
    {E => { const x = (E - 236) / 2; return [['3 + 0 = 3', (t, e) => t === e], ['2 + 2.9 = 4.9', (t, e) => t !== e]].map(([sum, on], i) => { const c = x + i * 128; return <g key={sum}>
      {[0, 1].map(e => <T key={e} x={c + 41 + e * 38} y={12} c={experts[e]}>E{e}</T>)}
      {s.map((row, t) => <g key={t}><T x={c} y={34 + t * 24} a="start" c={ink.input}>T{t}</T>{row.map((v, e) => <Cells key={e} x={c + 23 + e * 38} y={20 + t * 24} w={36} h={20} rows={[[v]]} c={on(t, e) ? experts[e] : ink.axis} text={on(t, e) ? ink.text : ink.muted} sw={on(t, e) ? 2.8 : 1} />)}</g>)}
      <T x={c + 60} y={88} c={i ? ink.text : ink.muted} b={!!i}>{sum}</T>
    </g>; }); }}
  </Canvas></Figure>;
}

/** Section 7: measured loads move the next batch's selection biases. */
export function BiasUpdateFigure() {
  return <Figure id="bias-update"><Canvas label="Experts 0, 1 and 2 received 4, 1 and 1 tokens, a mean of 2. The bias of expert 0 falls by 0.1; the other two rise by 0.1" height={104}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 22} y={12} a="start">tokens received</T><T x={x + 236} y={12} a="end" c={ink.computed}>next bias</T>
      {[4, 1, 1].map((n, e) => { const y = 24 + e * 22; return <g key={e}><T x={x} y={y + 12} a="start" c={experts[e]}>E{e}</T>
        {Array.from({ length: n }, (_, j) => <R key={j} x={x + 22 + j * 26} y={y + 1} w={22} h={14} c={experts[e]} fill={experts[e]} o={0.5} />)}
        <T x={x + 236} y={y + 12} a="end" c={ink.computed} b>{e ? '+0.1' : '−0.1'}</T></g>; })}
      <L plain c={ink.text} dash="4 3" p={[[x + 72, 19], [x + 72, 89]]} /><T x={x + 72} y={101} c={ink.text}>mean 2</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Section 7: only the experts of one node may be chosen. */
export function NodeFigure() {
  return <Figure id="node-limit"><Canvas label="Node 0 holds experts 0 and 1 and is allowed; node 1 holds experts 2 and 3 and is not, although expert 2 scores 0.8" height={116}>
    {E => { const x = (E - 236) / 2, s = [0.9, 0.4, 0.8, 0.2], g = ['0.692', '0.308']; return <g>
      {[0, 1].map(n => { const c = x + n * 122; return <g key={n}><R x={c + 1} y={2} w={112} h={68} r={4} c={n ? ink.axis : ink.text} dash={n ? '4 3' : undefined} sw={n ? 1.2 : 2} />
        <T x={c + 57} y={18} c={n ? ink.muted : ink.text}>node {n}{n ? ': closed' : ''}</T>
        {[0, 1].map(j => { const e = 2 * n + j; return <g key={j}><T x={c + 31 + j * 52} y={37} c={n ? ink.muted : experts[e]}>E{e}</T><Cells x={c + 13 + j * 52} y={43} w={36} rows={[[String(s[e])]]} c={n ? ink.axis : experts[e]} text={n ? ink.muted : ink.text} /></g>; })}</g>; })}
      {[0, 1].map(e => <g key={e}><L c={experts[e]} p={[[x + 31 + e * 52, 71], [x + 31 + e * 52, 91]]} /><Cells x={x + 8 + e * 52} y={93} w={46} rows={[[g[e]]]} c={experts[e]} sw={2.4} /></g>)}
      <T x={x + 124} y={106} a="start" c={ink.computed}>gates</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Section 7: experts that read mixtures of tokens. */
export function SoftSlotsFigure() {
  return <Figure id="soft-slots"><Canvas label="Two slots mix the two tokens, each slot passes through its expert, and the answers are mixed back into two tokens" height={174}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 48} y={12} c={ink.computed}>mix in</T><T x={x + 130} y={12}>slots</T><T x={x + 206} y={12}>answers</T>
      {[0, 1].map(s => <T key={s} x={x} y={33.6 + s * 20} a="start" c={experts[s]}>S{s}</T>)}
      <Cells x={x + 18} y={20} w={30} h={20} rows={[['.75', '.25'], ['.25', '.75']]} /><L p={[[x + 80, 40], [x + 97, 40]]} />
      <Cells x={x + 100} y={20} w={30} h={20} rows={[['.75', '.25'], ['.25', '.75']]} c={ink.neutral} /><L p={[[x + 162, 40], [x + 173, 40]]} />
      {[0, 1].map(s => <Cells key={s} x={x + 176} y={20 + s * 20} w={30} h={20} rows={[s ? ['.5', '1.5'] : ['.75', '.25']]} c={experts[s]} />)}
      <T x={x + 48} y={100} c={ink.computed}>mix out</T><T x={x + 172} y={100} c={ink.computed}>tokens out</T>
      {[0, 1].map(t => <T key={t} x={x} y={121.6 + t * 20} a="start" c={ink.input}>T{t}</T>)}
      <Cells x={x + 18} y={108} w={30} h={20} rows={[['.75', '.25'], ['.25', '.75']]} /><L p={[[x + 80, 128], [x + 113, 128]]} />
      <Cells x={x + 116} y={108} w={56} h={20} rows={[['.6875', '.5625'], ['.5625', '1.1875']]} sw={2.4} />
      <L p={[[x + 206, 62], [x + 206, 78], [x + 96, 78], [x + 96, 121]]} /><T x={x} y={170} a="start" c={ink.muted}>rows of weights add up to 1</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 9 */

/** Section 9: one trained FFN becomes three identical experts and a new router. */
export function UpcyclingFigure() {
  return <Figure id="upcycling"><Canvas label="One trained network is copied into three experts. Two of them are chosen with gates 2/3 and 1/3; their equal answers 2, minus 3 add up to 2, minus 3" height={166}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={12} a="start" c={ink.text}>dense FFN</T><Box x={x} y={66} w={44} h={26} c={ink.param} fill>F</Box>
      {[0, 1, 2].map(e => { const y = 28 + e * 42, on = e < 2; return <g key={e}>
        <L c={ink.param} p={[[x + 45, 79], [x + 76, y + 10]]} />
        <T x={x + 80} y={y - 4} a="start" c={on ? experts[e] : ink.muted}>E{e}</T><Box x={x + 78} y={y} w={32} h={20} c={experts[e]} on={on} fill>F</Box>
        {on && <><L c={experts[e]} p={[[x + 111, y + 10], [x + 122, y + 10]]} /><Cells x={x + 124} y={y + 1} w={26} rows={[['2', '−3']]} c={experts[e]} /></>}
        {on && <T x={x + 182} y={y + 13.6} a="start" c={ink.computed}>× {e ? '1/3' : '2/3'}</T>}
      </g>; })}
      <T x={x + 120} y={160} a="end" c={ink.text}>sum</T><Cells x={x + 124} y={146} w={26} rows={[['2', '−3']]} sw={2.6} />
    </g>; }}
  </Canvas></Figure>;
}

/** Section 9: distillation trains a separate, smaller network. */
export function DistillFigure() {
  const bars = (x, y, ps, c) => ps.map((p, i) => <R key={i} x={x + i * 22} y={y + 40 - p * 40} w={18} h={p * 40} r={0} c={c} fill={c} o={0.6} sw={1} />);
  return <Figure id="distillation"><Canvas label="One input goes to a large frozen teacher and a small student. The student is trained to match the teacher's probabilities and the true label" height={190}>
    {E => { const x = (E - 236) / 2; return <g>
      <Box x={x + 92} y={2} w={52} c={ink.input}>input</Box><L p={[[x + 104, 21], [x + 60, 38]]} /><L p={[[x + 132, 21], [x + 184, 46]]} />
      <Box x={x + 4} y={40} w={104} h={34} c={ink.muted}>teacher, frozen</Box><Box x={x + 148} y={48} w={72} h={20} c={ink.param} fill>student</Box>
      <L p={[[x + 56, 75], [x + 56, 88]]} /><L p={[[x + 184, 69], [x + 184, 88]]} />
      {bars(x + 25, 92, [0.7, 0.2, 0.1], ink.computed)}{bars(x + 153, 92, [0.5, 0.3, 0.2], ink.computed)}
      <L p={[[x + 92, 122], [x + 148, 122]]} plain /><T x={x + 120} y={114} c={ink.text}>match</T>
      <L c={ink.backward} dash="4 3" p={[[x + 184, 136], [x + 184, 152], [x + 230, 152], [x + 230, 58], [x + 222, 58]]} />
      <T x={x + 56} y={150} c={ink.muted}>target</T><Box x={x + 4} y={164} w={104} c={ink.input}>true label</Box><L p={[[x + 109, 173], [x + 170, 173], [x + 170, 137]]} />
    </g>; }}
  </Canvas></Figure>;
}

/** Section 9: a task name picks a fixed subset that can be taken out. */
export function TaskFigure() {
  return <Figure id="task-routing"><Canvas label="The task English to French always uses experts 0 and 2, so a small network with only those two can be taken out" height={104}>
    {E => { const x = (E - 236) / 2, rows = [['en → fr', [0, 2]], ['en → de', [1, 2]], ['en → ja', [0, 3]]]; return <g>
      {[0, 1, 2, 3].map(e => <T key={e} x={x + 78 + e * 30} y={12} c={experts[e]}>E{e}</T>)}
      {rows.map(([task, use], i) => <g key={task}><T x={x} y={34 + i * 26} a="start" c={i ? ink.muted : ink.input}>{task}</T>
        {[0, 1, 2, 3].map(e => <R key={e} x={x + 66 + e * 30} y={21 + i * 26} w={24} h={18} c={use.includes(e) ? experts[e] : ink.axis} fill={use.includes(e) ? experts[e] : ink.fill} o={use.includes(e) ? 0.5 : 1} dash={use.includes(e) ? undefined : '3 3'} />)}
        {i === 0 && <L p={[[x + 184, 30], [x + 196, 30]]} />}</g>)}
      <T x={x + 200} y={26} a="start" c={ink.text}>take</T><T x={x + 200} y={41} a="start" c={ink.text}>out 2</T>
    </g>; }}
  </Canvas></Figure>;
}
