import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import { Box, Canvas, Cells, Figure, L, Key, Mark, Node, Op, Pick, R, T, Wire, hues, ink, num, vec } from './MessageShared.jsx';
import { PaperValue, mul, upTo } from './MessageBasics.jsx';

/* Section 3: degrees, the normalized sum, channels, bias and one parameter update. */

const path = [[0, 1, 0], [1, 0, 1], [0, 1, 0]], start = [1, 2, 4];
export const normal = (a, loops = true) => {
  const b = a.map((row, i) => row.map((w, j) => w + (loops && i === j ? 1 : 0))), d = b.map(row => row.reduce((s, w) => s + w, 0));
  return { b, d, s: b.map((row, i) => row.map((w, j) => (w ? w / Math.sqrt(d[i] * d[j]) : 0))) };
};
const S = normal(path).s;
/** A self-loop drawn above a node. */
export const Loop = ({ x, y, c, ...style }) => <L c={c} {...style} p={Array.from({ length: 13 }, (_, i) => { const t = (-0.22 + i * 1.44 / 12) * Math.PI; return [x + 8 * Math.cos(t), y - 16 - 7 * Math.sin(t) + (i === 12 ? 2 : 0)]; })} />;

export function LoopsFigure() {
  return <Figure id="self-loops"><Canvas label="Without self-loops the three papers read 1, 2 and 1 papers. With a self-loop at each paper they read 2, 3 and 2" height={150}>
    {E => { const x = (E - 236) / 2, at = [40, 118, 196]; return <g>
      {[['neighbors only', 30, [1, 2, 1]], ['with self-loops', 110, [2, 3, 2]]].map(([name, y, d], k) => <g key={name}>
        {at.map((c, i) => <g key={i}><Node x={x + c} y={y} c={hues[i]}>{i}</Node>{k ? <Loop x={x + c} y={y} c={hues[i]} /> : null}<T x={x + c} y={y + 23}>reads {d[i]}</T></g>)}
        <Wire both a={[x + 40, y]} b={[x + 118, y]} /><Wire both a={[x + 118, y]} b={[x + 196, y]} />
        <T x={x + 118} y={k ? 75 : 12} c={k ? ink.text : ink.muted}>{name}</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

export function GcnReadLab() {
  const [x, setX] = useState(start), [r, setR] = useState(1), { b, d } = normal(path), out = mul(S, x);
  return <FlowLab id="message-gcn-read" label="How much does each paper contribute to the receiver?">
    <Canvas label={`Paper ${r} becomes ${num(out[r])}`} height={128}>
      {E => { const s = (E - 236) / 2; return <g>
        <T x={s + 42} y={12} c={ink.input}>value</T><T x={s + 116} y={12}>× weight</T><T x={s + 206} y={12} c={ink.computed}>product</T>
        {x.map((v, u) => { const y = 31 + u * 26; return <g key={u}><Node x={s + 10} y={y} c={hues[u]}>{u}</Node><Cells x={s + 24} y={y - 9} w={36} rows={[[num(v)]]} c={ink.input} />
          {b[r][u] ? <><T x={s + 66} y={y + 3.6} a="start">× 1/√({d[r]}·{d[u]})</T><L p={[[s + 150, y], [s + 173, y]]} c={hues[u]} sw={1 + 6 * S[r][u]} /><Cells x={s + 176} y={y - 9} w={60} rows={[[num(v * S[r][u])]]} c={hues[u]} /></>
            : <T x={s + 66} y={y + 3.6} a="start" c={ink.muted}>not read</T>}</g>; })}
        <T x={s + 168} y={119} a="end">new value of {r}</T><Cells x={s + 176} y={105} w={60} h={20} rows={[[num(out[r])]]} sw={2.6} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Receiver" options={upTo(3)} value={r} onChange={setR} /><PaperValue values={x} onChange={setX} /></FlowControls>
    <FlowReadout>All three new values: <strong>{vec(out)}</strong>. Changing a value leaves every weight as it was.</FlowReadout>
  </FlowLab>;
}

export function GcnEdgeLab() {
  const pairs = [[0, 1], [1, 2], [0, 2]], [w, setW] = useState([1, 1, 0]), [k, setK] = useState(2), [loops, setLoops] = useState(true);
  const a = [[0, w[0], w[2]], [w[0], 0, w[1]], [w[2], w[1], 0]], op = normal(a, loops), out = mul(op.s, start), empty = op.d.flatMap((v, i) => (v ? [] : [i]));
  return <FlowLab id="message-gcn-edge" label="Which weights change when one relationship changes?">
    <Canvas label={`Degrees ${op.d.map(v => num(v)).join(', ')} and new values ${out.map(v => num(v)).join(', ')}`} height={90}>
      {E => { const s = (E - 236) / 2; return <g>
        <T x={s + 13} y={12} c={ink.muted}>deg</T><T x={s + 84} y={12}>weights S</T><T x={s + 165} y={12} c={ink.input}>x</T><T x={s + 214} y={12} c={ink.computed}>new</T>
        <Cells x={s} y={20} w={26} h={22} rows={op.d.map(v => [num(v)])} c={ink.axis} /><Cells x={s + 30} y={20} w={36} h={22} rows={op.s.map(row => row.map(v => num(v, 2)))} c={ink.param} />
        <T x={s + 147} y={56.6}>×</T><Cells x={s + 155} y={20} w={20} h={22} rows={start.map(v => [v])} c={ink.input} /><T x={s + 184} y={56.6}>=</T><Cells x={s + 193} y={20} w={42} h={22} rows={out.map(v => [num(v, 2)])} />
        {[pairs[k], [...pairs[k]].reverse()].map(([i, j]) => <R key={i} x={s + 30 + j * 36} y={20 + i * 22} w={36} h={22} r={0} c={ink.text} sw={2.6} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Pair" options={pairs.map((p, i) => [i, p.join('—')])} value={k} onChange={setK} />
      <FlowSlider name="Strength" value={w[k]} min={0} max={4} step={0.5} onChange={v => setW(w.map((old, i) => (i === k ? v : old)))} />
      <FlowChoice label="Self-loops" options={[[true, 'on'], [false, 'off']]} value={loops} onChange={setLoops} />
    </FlowControls>
    <FlowReadout>{empty.length ? <>Paper {empty.join(' and ')} reads nothing, so its new value is <strong>0</strong>; it cannot be divided by its degree.</> : <>The degrees are now <strong>{vec(op.d)}</strong>. Every weight in a row or column of a changed degree moves with them.</>}</FlowReadout>
  </FlowLab>;
}

export function CoordinatesFigure() {
  const d = [2, 3, 2].map(Math.sqrt), col = v => v.map(n => [num(n)]), sx = mul(S, start), f = start.map((v, i) => v / d[i]);
  return <Figure id="two-coordinates"><Canvas label="Mixing with S and then dividing by the square root of the degrees gives the same three values as dividing first and then averaging with P" height={172}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 34} y={12} c={ink.input}>x</T><T x={x + 200} y={12} c={ink.computed}>Sx</T>
      <Cells x={x + 10} y={18} w={48} rows={col(start)} c={ink.input} /><L p={[[x + 64, 45], [x + 170, 45]]} /><T x={x + 117} y={38}>mix with S</T><Cells x={x + 174} y={18} w={52} rows={col(sx)} />
      <L p={[[x + 34, 76], [x + 34, 108]]} /><L p={[[x + 200, 76], [x + 200, 108]]} /><T x={x + 117} y={95}>÷ √degree</T>
      <Cells x={x + 10} y={112} w={48} rows={col(f)} c={ink.input} /><L p={[[x + 64, 139], [x + 170, 139]]} /><T x={x + 117} y={132}>mix with P</T><Cells x={x + 174} y={112} w={52} rows={col(sx.map((v, i) => v / d[i]))} />
    </g>; }}
  </Canvas></Figure>;
}

export function ChannelLab() {
  const [w, setW] = useState(0.5), x = [[1, 0], [2, 1], [4, -1]], W = [[1, w], [-1, 2]], z = x.map(row => W.map(m => m[0] * row[0] + m[1] * row[1]));
  const mixed = S.map(row => [0, 1].map(c => row.reduce((s, a, u) => s + a * z[u][c], 0))), t = rows => rows.map(row => row.map(v => num(v, 2)));
  return <FlowLab id="message-channels" label="Which step mixes channels, and which mixes papers?">
    <Canvas label={`The shared map gives ${z.map(r => vec(r)).join(' ')}; mixing papers gives ${mixed.map(r => vec(r, 2)).join(' ')}`} height={186}>
      {E => { const s = (E - 236) / 2; return <g>
        <T x={s + 42} y={12} c={ink.input}>rows</T><T x={s + 112} y={12} c={ink.param}>map W</T><T x={s + 200} y={12} c={ink.computed}>mapped</T>
        {[0, 1, 2].map(i => <Node key={i} x={s + 8} y={29 + i * 20} r={7.5} c={hues[i]}>{i}</Node>)}
        <Cells x={s + 20} y={19} h={20} w={22} rows={t(x)} c={ink.input} /><T x={s + 73} y={52}>×</T><Cells x={s + 82} y={29} h={20} w={30} rows={t(W)} c={ink.param} /><T x={s + 152} y={52}>=</T>
        <Cells x={s + 162} y={19} h={20} w={37} rows={t(z)} />
        <L p={[[s + 199, 82], [s + 199, 94], [s + 12, 94], [s + 12, 121]]} /><T x={s + 22} y={108} a="start">S mixes the papers</T>
        {[0, 1, 2].map(i => <Node key={i} x={s + 12} y={133 + i * 20} r={7.5} c={hues[i]}>{i}</Node>)}
        <Cells x={s + 25} y={123} h={20} w={40} rows={t(mixed)} /><L p={[[s + 108, 153], [s + 152, 153]]} /><T x={s + 130} y={146}>ReLU</T>
        <Cells x={s + 155} y={123} h={20} w={40} rows={t(mixed.map(r => r.map(v => Math.max(0, v))))} sw={2.4} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Top right entry of W" value={w} min={-2} max={2} step={0.25} onChange={setW} /></FlowControls>
    <FlowReadout>The one entry {num(w)} changes the first mapped channel of <strong>papers 1 and 2</strong>. Paper 0 has a 0 there, so its mapped row stays the same.</FlowReadout>
  </FlowLab>;
}

export function BiasLab() {
  const [b, setB] = useState(1), before = mul(S, start.map(v => v + b)), after = mul(S, start).map(v => v + b);
  return <FlowLab id="message-bias" label="Does it matter whether the bias is added before or after mixing?">
    <Canvas label={`Bias before mixing: ${vec(before)}. Bias after mixing: ${vec(after)}`} max={420} height={138}>
      {E => { const X = v => 34 + (v + 1.6) / 6.4 * (E - 46); return <g>
        {[0, 1, 2].map(i => <g key={i}><Node x={12} y={20 + i * 36} c={hues[i]}>{i}</Node><L plain c={ink.axis} sw={1} p={[[X(-1.6), 20 + i * 36], [X(4.8), 20 + i * 36]]} />
          <L plain c={ink.text} sw={2.4} p={[[X(before[i]), 20 + i * 36], [X(after[i]), 20 + i * 36]]} />
          <Mark x={X(before[i])} y={20 + i * 36} c={ink.computed} /><Mark x={X(after[i])} y={20 + i * 36} shape="diamond" c={ink.param} size={4} /></g>)}
        {[-1, 0, 1, 2, 3, 4].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[X(v), 108], [X(v), 113]]} /><T x={X(v)} y={126} c={ink.muted}>{num(v)}</T></g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Bias" value={b} min={-2} max={2} step={0.25} onChange={setB} /></FlowControls>
    <Key items={[{ name: `bias added before mixing: ${vec(before)}`, shape: 'circle', c: ink.computed }, { name: `bias added after mixing: ${vec(after)}`, shape: 'diamond', c: ink.param }]} />
    <FlowReadout>{b ? <>At paper 1 the two results differ by <strong>{num(before[1] - after[1])}</strong>.</> : 'With bias 0 the two routes agree.'}</FlowReadout>
  </FlowLab>;
}

export function UpdateFigure() {
  const a = mul(S, start)[0], p = a * 0.5;
  return <Figure id="one-update"><Canvas label="Forward: the mixed value 1.316 times the weight 0.5 gives the prediction 0.658, compared with the target 1. Backward: the slope minus 0.342 becomes minus 0.450 at the weight" height={144}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 22} y={50} c={ink.computed}>mixed</T><Cells x={x} y={55} w={44} rows={[[num(a)]]} />
      <T x={x + 102} y={12} c={ink.param}>weight w</T><Cells x={x + 82} y={17} w={40} rows={[['0.5']]} c={ink.param} />
      <L p={[[x + 46, 64], [x + 92, 64]]} /><L p={[[x + 98, 37], [x + 98, 55]]} /><Op sign="×" x={x + 100} y={64} /><L p={[[x + 108, 64], [x + 128, 64]]} />
      <Cells x={x + 130} y={55} w={44} rows={[[num(p)]]} /><T x={x + 152} y={50} c={ink.computed}>guess</T>
      <L p={[[x + 176, 64], [x + 190, 64]]} /><Box x={x + 192} y={54} w={40} h={20}>loss</Box>
      <L p={[[x + 212, 37], [x + 212, 52]]} /><T x={x + 212} y={12} c={ink.input}>target</T><Cells x={x + 200} y={17} rows={[['1']]} c={ink.input} />
      <L dash="4 3" c={ink.backward} p={[[x + 212, 76], [x + 212, 98], [x + 154, 98]]} /><Cells x={x + 106} y={89} w={46} rows={[[num(p - 1)]]} c={ink.backward} />
      <L dash="4 3" c={ink.backward} p={[[x + 104, 98], [x + 70, 98]]} /><Cells x={x + 18} y={89} w={50} rows={[[num(a * (p - 1))]]} c={ink.backward} sw={2.6} />
      <T x={x + 43} y={122} c={ink.backward}>slope at w</T><T x={x + 150} y={122} c={ink.backward}>slope at guess</T>
    </g>; }}
  </Canvas></Figure>;
}

export function StepLab() {
  const [r, setR] = useState(1), [w, setW] = useState(0.5), [y, setY] = useState(1), [eta, setEta] = useState(0.5), a = mul(S, start)[r];
  const loss = v => 0.5 * (a * v - y) ** 2, slope = a * (a * w - y), next = w - eta * slope, inside = next >= -0.25 && next <= 1.25;
  return <FlowLab id="message-step" label="Does this step lower the loss?">
    <Canvas label={`At weight ${num(w)} the loss is ${num(loss(w))}. The step leads to weight ${num(next)} with loss ${num(loss(next))}`} max={420} height={206}>
      {E => { const X = v => 30 + (v + 0.25) / 1.5 * (E - 44), Y = v => 166 - Math.min(v, 3.8) / 3.8 * 146, pts = Array.from({ length: 121 }, (_, i) => -0.25 + i * 1.5 / 120).filter(v => loss(v) <= 3.8); return <g>
        <T x={0} y={12} a="start" c={ink.muted}>loss</T>
        {[0, 1, 2, 3].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[30, Y(v)], [E - 14, Y(v)]]} /><T x={22} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[0, 0.5, 1].map(v => <T key={v} x={X(v)} y={184} c={ink.muted}>{v}</T>)}<T x={(E + 16) / 2} y={201} c={ink.param}>weight w</T>
        <L plain c={ink.backward} sw={2.2} p={pts.map(v => [X(v), Y(loss(v))])} />
        {inside && Math.abs(X(next) - X(w)) > 12 ? <L c={ink.text} dash="4 3" p={[[X(w), Y(loss(w))], [X(next), Y(loss(next))]]} /> : null}
        <Mark x={X(w)} y={Y(loss(w))} c={ink.param} />{inside ? <Mark x={X(next)} y={Y(loss(next))} shape="diamond" hollow c={ink.text} size={4.4} /> : null}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step size" value={eta} min={0} max={1} step={0.05} onChange={setEta} />
      <FlowSlider name="Weight" value={w} min={-0.25} max={1.25} step={0.01} onChange={setW} />
      <FlowSlider name="Target" value={y} min={0} max={2} step={0.25} onChange={setY} />
      <FlowChoice label="Paper" options={upTo(3)} value={r} onChange={setR} />
      <button type="button" disabled={!inside || next === w} onClick={() => setW(next)}>Take the step</button>
    </FlowControls>
    <FlowReadout>{Math.abs(next - w) < 1e-12 ? 'The weight does not move.' : loss(next) < loss(w) ? <>The loss <strong>falls</strong> from {num(loss(w))} to {num(loss(next))}.</> : <>The step overshoots: the loss <strong>rises</strong> from {num(loss(w))} to {num(loss(next))}.</>}</FlowReadout>
    <Key items={[{ name: `now: weight ${num(w)}, loss ${num(loss(w))}`, shape: 'circle', c: ink.param }, { name: `after the step: weight ${num(next)}, loss ${num(loss(next))}${inside ? '' : ' (off the plot)'}`, shape: 'diamond', c: ink.text, hollow: true }]} />
  </FlowLab>;
}
