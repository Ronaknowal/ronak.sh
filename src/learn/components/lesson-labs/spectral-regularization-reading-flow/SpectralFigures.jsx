import { Canvas, C, Figure, Grid, Key, L, Mark, Node, Op, Planes, Plot, R, T, between, ink, num } from './SpectralShared.jsx';
import { matvec, penaltyValue, powerTrace } from '../../../data/spectral-regularization-models.js';

export const ring = Array.from({ length: 73 }, (_, i) => [Math.cos(i * Math.PI / 36), Math.sin(i * Math.PI / 36)]);
/** The unit circle (dashed cyan) and the shape a map makes of it (violet). */
export const Shapes = ({ px, py, map, shift = [0, 0] }) => <g>
  <L plain c={ink.input} dash="4 3" p={ring.map(([a, b]) => [px(a), py(b)])} />
  <L plain c={ink.computed} sw={2.2} p={ring.map(v => matvec(map, v)).map(([a, b]) => [px(a + shift[0]), py(b + shift[1])])} />
</g>;
const dashed = { c: ink.backward, dash: '4 3' };
export const shapeKey = [{ name: 'inputs of length 1', line: true, dash: '4 3', c: ink.input }, { name: 'their outputs', line: true, c: ink.computed }];

/* ------------------------------------------------------------ section 1 */

export function CriticRouteFigure() {
  return <Figure id="critic-route">
    <Canvas label="Random input z goes down through the generator to a sample x, then through the critic to a score s. The derivative of the score returns up the same route to the generator weights" height={172}>
      {E => { const x = E / 2 + 12, names = [['random input z', 14], ['generator', 50], ['generated sample x', 86], ['critic', 122], ['score s', 158]]; return <g>
        {names.map(([name, y]) => <T key={name} x={x - 20} y={y + 3.6} a="end">{name}</T>)}
        {[[24, 40], [60, 76], [96, 112], [132, 148]].map(([a, b]) => <L key={a} p={[[x + 4, a], [x + 4, b]]} />)}
        {[[148, 132], [112, 96], [76, 60]].map(([a, b]) => <L key={a} {...dashed} p={[[x - 5, a], [x - 5, b]]} />)}
        <Node x={x} y={14} r={10} c={ink.input}>z</Node><Op x={x} y={50}>G</Op><Node x={x} y={86} r={10}>x</Node><Op x={x} y={122}>f</Op><Node x={x} y={158} r={10}>s</Node>
        <Node x={x + 62} y={50} r={10} c={ink.param}>θ</Node><Node x={x + 62} y={122} r={10} c={ink.param}>φ</Node>
        <T x={x + 62} y={34} c={ink.param}>weights</T><T x={x + 62} y={106} c={ink.param}>weights</T>
        <L c={ink.param} p={[[x + 51, 46], [x + 11, 46]]} /><L c={ink.param} p={[[x + 51, 122], [x + 11, 122]]} />
        <L {...dashed} p={[[x + 11, 55], [x + 51, 55]]} /><T x={x + 14} y={78} a="start" c={ink.backward}>derivative</T>
      </g>; }}
    </Canvas></Figure>;
}

export function DirectionFigure() {
  return <Figure id="update-direction">
    <Canvas label="The generated sample starts at 2. The correct sign moves it to 1.9, towards the recorded sample at 0; the reversed sign moves it to 2.1" height={98}>
      {E => { const m = E / 2, at = v => m + (v - 2) * 670; return <g>
        <T x={at(1.9)} y={12} c={ink.computed}>correct sign</T><T x={at(2.1)} y={12} c={ink.neutral}>reversed sign</T>
        <L plain c={ink.axis} p={[[m - 114, 46], [m + 114, 46]]} />
        <L c={ink.computed} sw={2} p={[[at(2) - 6, 30], [at(1.9), 30]]} /><L c={ink.neutral} dash="4 3" p={[[at(2) + 6, 30], [at(2.1), 30]]} />
        <Mark x={at(2)} y={46} c={ink.computed} /><Mark x={at(1.9)} y={46} c={ink.computed} hollow /><Mark x={at(2.1)} y={46} c={ink.neutral} hollow />
        {[1.9, 2, 2.1].map(v => <T key={v} x={at(v)} y={65} c={ink.muted}>{num(v)}</T>)}
        <L c={ink.input} p={[[m - 92, 86], [m - 114, 86]]} /><T x={m - 86} y={89.6} a="start" c={ink.input}>recorded sample at 0</T>
      </g>; }}
    </Canvas></Figure>;
}

export function TwoJobsFigure() {
  return <Figure id="two-jobs">
    <Canvas label="Critic job. A generated and a recorded sample enter the same critic with shared weights. The derivative of generated minus recorded score reaches only those weights" height={202}>
      {E => { const m = E / 2, a = m - 68, b = m + 68; return <g>
        <T x={m} y={10} c={ink.text}>Job 1: update the critic</T>
        <L p={[[a, 42], [a, 58]]} /><L p={[[a + 4, 78], [a + 4, 104]]} /><L p={[[b - 4, 78], [b - 4, 104]]} />
        <L {...dashed} plain p={[[a - 5, 104], [a - 5, 93]]} /><L plain c={ink.text} sw={3} p={[[a - 11, 91], [a, 91]]} /><T x={a - 15} y={94.6} a="end" c={ink.text}>stop</T>
        <Op x={a} y={32}>G</Op><T x={a + 16} y={35.6} a="start">generator</T><Node x={a} y={68} c={ink.computed}>x</Node><Node x={b} y={68} c={ink.input}>x</Node>
        <T x={a + 14} y={71.6} a="start">generated</T><T x={b} y={52}>recorded</T>
        <Op x={a} y={114}>f</Op><Op x={b} y={114}>f</Op><Node x={m} y={114} r={10} c={ink.param}>φ</Node><T x={m} y={138} c={ink.param}>shared weights</T>
        <L c={ink.param} p={[[m - 11, 110], [a + 11, 110]]} /><L c={ink.param} p={[[m + 11, 110], [b - 11, 110]]} />
        <L {...dashed} p={[[a + 11, 119], [m - 11, 119]]} /><L {...dashed} p={[[b - 11, 119], [m + 11, 119]]} />
        <L p={[[a + 4, 124], [a + 4, 160], [m - 11, 160]]} /><L p={[[b - 4, 124], [b - 4, 160], [m + 11, 160]]} />
        <L {...dashed} p={[[m - 11, 168], [a - 5, 168], [a - 5, 125]]} /><L {...dashed} p={[[m + 11, 168], [b + 5, 168], [b + 5, 125]]} />
        <T x={m - 36} y={154}>score</T><T x={m + 36} y={154}>score</T><Op x={m} y={164}>−</Op><T x={m} y={192}>generated − recorded</T>
      </g>; }}
    </Canvas>
    <Canvas label="Generator job. The critic weights are frozen, but the derivative still passes through the critic to the sample and to the generator weights" height={126}>
      {E => { const x = (E - 236) / 2, [g, s, f, n] = [x + 28, x + 88, x + 148, x + 208]; return <g>
        <T x={x + 118} y={10} c={ink.text}>Job 2: update the generator</T>
        {[[g, 'generator'], [s, 'sample'], [f, 'critic'], [n, '−score']].map(([at, name]) => <T key={name} x={at} y={32}>{name}</T>)}
        {[[g, s], [s, f], [f, n]].map(([p, q]) => <g key={p}><L p={[[p + 11, 47], [q - 11, 47]]} /><L {...dashed} p={[[q - 11, 56], [p + 11, 56]]} /></g>)}
        <Op x={g} y={51}>G</Op><Node x={s} y={51} r={10}>x</Node><Op x={f} y={51}>f</Op><Op x={n} y={51}>−</Op>
        <L c={ink.param} p={[[g - 4, 88], [g - 4, 62]]} /><L {...dashed} p={[[g + 5, 62], [g + 5, 88]]} /><L c={ink.muted} p={[[f, 88], [f, 62]]} />
        <Node x={g} y={99} r={10} c={ink.param}>θ</Node><Node x={f} y={99} r={10} c={ink.muted}>φ</Node>
        <T x={g + 16} y={102.6} a="start" c={ink.param}>updated</T><T x={f + 16} y={102.6} a="start" c={ink.muted}>frozen</T>
      </g>; }}
    </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function SensitivityFigure() {
  const p = [0.005, 0.015], q = [0.025, 0.075];
  return <Figure id="sensitivity"><Plot label="On the straight graph f(x) = 3x, an input move of 0.02 gives an output move of 0.06" x={[0, 0.03]} y={[0, 0.09]} xTicks={[0, 0.01, 0.02, 0.03]} yTicks={[0, 0.03, 0.06, 0.09]} xName="input x" yName="output f(x)" h={130} grid={false}>
    {(px, py) => <g><L plain c={ink.text} sw={1.8} p={[[px(0), py(0)], [px(0.03), py(0.09)]]} />
      <L c={ink.input} sw={2.4} p={[[px(p[0]), py(p[1])], [px(q[0]), py(p[1])]]} /><L c={ink.computed} sw={2.4} p={[[px(q[0]), py(p[1])], [px(q[0]), py(q[1])]]} />
      <T x={px(0.0165)} y={py(p[1]) + 12} c={ink.input}>move 0.02</T><T x={px(q[0]) - 6} y={py(0.032)} a="end" c={ink.computed}>move 0.06</T></g>}
  </Plot></Figure>;
}

const A = [[3, 0], [0, 1 / 3]], identity = [[1, 0], [0, 1]], pink = '#f0a0bd';
export function CompositionFigure() {
  const draw = map => (px, py) => <g><Shapes px={px} py={py} map={map} />
    {[[[1, 0], ink.param], [[0, 1], pink]].map(([v, c]) => { const [a, b] = matvec(map, v); return <g key={c}><L plain c={c} sw={2.6} p={[[px(0), py(0)], [px(a), py(b)]]} /><Mark x={px(a)} y={py(b)} c={c} size={2.4} /></g>; })}</g>;
  return <Figure id="composition">
    <Planes label="A circle of inputs, the long flat ellipse after map A, and the circle again after map B" reach={3.5} ticks={[-3, 0, 3]} xName="first coordinate" yName="second coordinate"
      items={[{ title: 'input', draw: draw(identity) }, { title: 'after A', draw: draw(A) }, { title: 'after B', draw: draw(identity) }]} />
    <Key items={[{ name: 'first direction', line: true, c: ink.param }, { name: 'second direction', line: true, c: pink }, shapeKey[0], { name: 'shape at this step', line: true, c: ink.computed }]} />
  </Figure>;
}

export function BypassFigure() {
  return <Figure id="bypass"><Canvas label="Input x forks. One route copies it, the other multiplies it by one half, and the sum is 1.5 x" height={118}>
    {E => { const x = (E - 236) / 2; return <g>
      <L p={[[x + 25, 58], [x + 46, 58], [x + 46, 22], [x + 178, 22], [x + 178, 47]]} /><L p={[[x + 46, 58], [x + 46, 94], [x + 94, 94]]} /><L p={[[x + 130, 94], [x + 178, 94], [x + 178, 69]]} /><L p={[[x + 189, 58], [x + 206, 58]]} />
      <Node x={x + 14} y={58} r={10} c={ink.input}>x</Node><Op x={x + 112} y={94} w={34}>× ½</Op><Op x={x + 178} y={58}>+</Op><T x={x + 210} y={61.6} a="start" c={ink.computed}>1.5x</T>
      <T x={x + 112} y={14}>bypass: x</T><T x={x + 112} y={76}>branch: ½x</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 3 */

/** A 2 by 2 matrix with its rows and columns named. */
const Named = ({ x, y, rows, title }) => <g><T x={x + 63} y={y} c={ink.text}>{title}</T><T x={x + 46} y={y + 15} c={ink.muted}>in 1</T><T x={x + 80} y={y + 15} c={ink.muted}>in 2</T>
  <T x={x - 4} y={y + 32.6} a="start" c={ink.muted}>out1</T><T x={x - 4} y={y + 50.6} a="start" c={ink.muted}>out2</T><Grid x={x + 29} y={y + 20} rows={rows} /></g>;
export function CircleFigure() {
  const map = [[3, 0], [0, 1]], half = [[1, 0], [0, 1 / 3]], show = m => ({ px, py }) => <Shapes px={px} py={py} map={m} />;
  return <Figure id="circle">
    <Planes label="The map diag(3, 1) turns the unit circle into an ellipse with half-widths 3 and 1. Divided by 3, it gives half-widths 1 and one third" reach={3.5} ticks={[-3, 0, 3]} xName="first output" yName="second output"
      items={[{ title: 'W', draw: (px, py) => show(map)({ px, py }) }, { title: 'W divided by 3', draw: (px, py) => show(half)({ px, py }) }]} />
    <Canvas label="The numbers of W and of W divided by 3" height={70}>{E => <g><Named x={(E - 226) / 2} y={10} rows={map} title="W" /><Named x={(E - 226) / 2 + 124} y={10} rows={half} title="W / 3" /></g>}</Canvas>
    <Key items={shapeKey} />
  </Figure>;
}

const unit = [Math.SQRT1_2, Math.SQRT1_2], round = powerTrace([[3, 0], [0, 1]], unit, 1).records[0];
export function OneRoundFigure() {
  const columns = [['u', unit, ink.computed], ['Wᵀu', round.wtU, ink.input], ['v', round.v, ink.input], ['Wv', round.wV, ink.computed], ['next u', round.u, ink.computed]];
  const steps = ['× Wᵀ', `÷ ${num(Math.hypot(...round.wtU), 2)}`, '× W', `÷ ${num(round.estimate, 2)}`];
  return <Figure id="one-round"><Canvas label="One round of power iteration for diag(3, 1), from u to the next u" height={72}>
    {E => { const x = (E - 235) / 2; return <g>
      {columns.map(([name, values, c], i) => <g key={name}><T x={x + 15 + i * 51 - (i === 4 ? 3 : 0)} y={10} c={c}>{name}</T><Grid x={x + i * 51} y={16} w={30} rows={values.map(v => [v])} c={c} /></g>)}
      {steps.map((name, i) => <g key={name}><L p={[[x + 32 + i * 51, 34], [x + 49 + i * 51, 34]]} /><T x={x + 40.5 + i * 51} y={68}>{name}</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

export function QuotientFigure() {
  return <Figure id="quotient"><Canvas label="The weights W reach the division directly and through their largest stretch. Derivatives return along both routes" height={92}>
    {E => { const x = (E - 236) / 2; return <g>
      <L p={[[x + 10, 53], [x + 10, 20], [x + 95, 20]]} /><L p={[[x + 129, 20], [x + 182, 20], [x + 182, 53]]} /><L p={[[x + 25, 61], [x + 167, 61]]} /><L p={[[x + 189, 65], [x + 206, 65]]} />
      <L {...dashed} p={[[x + 167, 70], [x + 25, 70]]} /><L {...dashed} p={[[x + 173, 53], [x + 173, 29], [x + 130, 29]]} /><L {...dashed} p={[[x + 95, 29], [x + 19, 29], [x + 19, 53]]} />
      <Node x={x + 14} y={65} r={10} c={ink.param}>W</Node><Op x={x + 112} y={24} w={32}>σ₁</Op><Op x={x + 178} y={65}>÷</Op><T x={x + 209} y={68.6} a="start" c={ink.computed}>W/σ₁</T>
      <T x={x + 96} y={51}>largest stretch</T><T x={x + 96} y={88} c={ink.backward}>derivative of the loss</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 4 */

/** Inputs above, outputs below; a line for every non-zero number of the whole map. */
export function Windows({ input, result, marked }) {
  const n = input.length, k = result.output.length;
  return <Canvas label={`${n} inputs connected to ${k} outputs by one repeated kernel`} height={136}>
    {E => { const gap = Math.min(52, E / n), x0 = (E - gap * n) / 2, wide = 32, X = i => x0 + (i + 0.5) * gap, Y = i => E / 2 + (i - (k - 1) / 2) * gap; return <g>
      {result.matrix.flatMap((row, i) => { const start = i * result.stride; return [0, 1].map(tap => { const j = (start + tap) % n; return row[j] !== 0 && <L key={`${i}:${tap}`} plain c={tap ? ink.computed : ink.param} dash={tap ? '4 3' : undefined} sw={j === marked ? 3 : 1.6} p={[[X(j), 36], [Y(i), 98]]} />; }); })}
      {input.map((v, j) => <g key={j}><T x={X(j)} y={10} c={ink.input}>x{'₁₂₃₄₅₆'[j]}</T><R x={X(j) - wide / 2} y={17} w={wide} h={18} r={0} c={j === marked ? ink.text : ink.input} sw={j === marked ? 3 : 1.4} fill={ink.fill} /><T x={X(j)} y={29.6} c={ink.text}>{num(v, 1)}</T></g>)}
      {result.output.map((v, i) => <g key={i}><R x={Y(i) - wide / 2} y={99} w={wide} h={18} r={0} c={ink.computed} fill={ink.fill} /><T x={Y(i)} y={111.6} c={ink.text}>{num(v, 1)}</T><T x={Y(i)} y={130} c={ink.computed}>y{'₁₂₃₄₅₆'[i]}</T></g>)}
    </g>; }}
  </Canvas>;
}
export const tapKey = [{ name: 'first kernel number', line: true, c: ink.param }, { name: 'second kernel number', line: true, dash: '4 3', c: ink.computed }];

/* ------------------------------------------------------------ section 5 */

export function ProbeFigure() {
  return <Figure id="probe"><Canvas label="The probe lies between a recorded and a generated sample. The derivative there has components 3 and 4, so its length is 5" height={168}>
    {E => { const x = (E - 236) / 2, o = [x + 72, 146]; return <g>
      <L plain c={ink.axis} p={[[x + 30, 14], [x + 204, 14]]} /><Mark x={x + 30} y={14} c={ink.input} /><Mark x={x + 204} y={14} shape="square" c={ink.computed} size={4.4} /><Mark x={x + 117} y={14} shape="diamond" c={ink.text} hollow />
      <T x={x + 30} y={36} c={ink.input}>recorded</T><T x={x + 117} y={36} c={ink.text}>probe</T><T x={x + 204} y={36} c={ink.computed}>generated</T>
      <T x={x + 118} y={66}>derivative at the probe</T>
      <L plain c={ink.axis} sw={1.2} dash="2 3" p={[[o[0], o[1]], [o[0] + 54, o[1]], [o[0] + 54, o[1] - 72]]} /><L c={ink.backward} sw={2.4} p={[o, [o[0] + 54, o[1] - 72]]} />
      <T x={o[0] + 27} y={162}>first input: 3</T><T x={o[0] + 62} y={o[1] - 32} a="start">second input: 4</T><T x={o[0] + 14} y={o[1] - 40} a="end" c={ink.backward}>length 5</T>
    </g>; }}
  </Canvas></Figure>;
}

const kinds = [['target-one', '(r − 1)²', ink.param], ['one-sided', 'max(0, r − 1)²', ink.input, '5 4'], ['zero', 'r²', ink.computed]];
export function ObjectivesFigure() {
  const at = Array.from({ length: 61 }, (_, i) => i / 20);
  return <Figure id="three-penalties"><Plot label="Three penalties against the gradient length r" x={[0, 3]} y={[0, 4]} xTicks={[0, 1, 2, 3]} yTicks={[0, 1, 2, 3, 4]} xName="gradient length r" yName="penalty" max={380}>
    {(px, py) => kinds.flatMap(([kind, , c, dash]) => between(at.map(r => [r, penaltyValue(r, kind)]), 0, 4).map((part, i) => <L key={kind + i} plain c={c} dash={dash} sw={dash ? 3 : 2} p={part.map(([a, b]) => [px(a), py(b)])} />))}
  </Plot><Key items={kinds.map(([, name, c, dash]) => ({ name, c, dash, line: true }))} /></Figure>;
}

export function BatchFigure() {
  const blue = '#83b4e8';
  return <Figure id="batch"><Canvas label="Each of two inputs reaches both centred scores, with factor one half to its own score and minus one half to the other" height={142}>
    {E => { const x = (E - 236) / 2, [a, b] = [x + 14, x + 152]; return <g>
      <L c={ink.param} p={[[a + 11, 32], [b - 11, 32]]} /><L c={ink.param} p={[[a + 11, 112], [b - 11, 112]]} /><L c={blue} dash="4 3" p={[[a + 9, 38], [b - 10, 105]]} /><L c={blue} dash="4 3" p={[[a + 9, 106], [b - 10, 39]]} />
      <Node x={a} y={32} r={10} c={ink.input}>x₁</Node><Node x={a} y={112} r={10} c={ink.input}>x₂</Node><Node x={b} y={32} r={10}>f₁</Node><Node x={b} y={112} r={10}>f₂</Node>
      <T x={(a + b) / 2} y={24} c={ink.param}>+½</T><T x={(a + b) / 2} y={128} c={ink.param}>+½</T><T x={a + 30} y={75.6} c={blue}>−½</T><T x={b - 30} y={75.6} c={blue}>−½</T>
      <L p={[[b + 11, 32], [x + 212, 32], [x + 212, 61]]} /><L p={[[b + 11, 112], [x + 212, 112], [x + 212, 83]]} /><Op x={x + 212} y={72}>+</Op><T x={x + 196} y={75.6} a="end">sum</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function SavedStateFigure() {
  return <Figure id="saved-state"><Canvas label="The stored weights and the saved directions u and v give the estimate; the division gives the weights that the layer uses" height={122}>
    {E => { const x = (E - 236) / 2; return <g>
      <L p={[[x + 29, 34], [x + 157, 34]]} /><L p={[[x + 48, 34], [x + 48, 85], [x + 75, 85]]} /><L p={[[x + 33, 94], [x + 75, 94]]} /><L p={[[x + 121, 90], [x + 168, 90], [x + 168, 45]]} /><L p={[[x + 179, 34], [x + 205, 34]]} />
      <Node x={x + 18} y={34} r={10} c={ink.param}>W</Node><Op x={x + 18} y={94} w={28}>u, v</Op><Op x={x + 98} y={90} w={44}>uᵀWv</Op><Op x={x + 168} y={34}>÷</Op><Node x={x + 216} y={34} r={10}>W̄</Node>
      <T x={x} y={14} a="start" c={ink.param}>optimizer trains</T><T x={x + 236} y={14} a="end" c={ink.computed}>layer uses</T><T x={x} y={118} a="start">saved, not trained</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 7 */

/** Two dense networks; every dot is one number and every line one weight. */
export function NetworksFigure() {
  const column = n => Array.from({ length: n }, (_, i) => 88 + (i - (n - 1) / 2) * (n > 2 ? 5.6 : 30));
  return <Figure id="networks">{[['Generator', 2, ['random', 'ReLU', 'ReLU', 'sigmoid']], ['Critic', 1, ['sample', 'leaky', 'leaky', 'score']]].map(([name, out, under]) => <Canvas key={name} max={420} label={`${name}: 2 inputs, two layers of 24 numbers, ${out} output${out > 1 ? 's' : ''}`} height={190}>
    {E => { const xs = [20, 82 + (E - 236) / 3, 148 + (E - 236) * 2 / 3, E - 24], sizes = [2, 24, 24, out], ys = sizes.map(column); return <g>
      {[0, 1, 2].flatMap(k => ys[k].map((a, i) => <L key={`${k}:${i}`} plain c="#6e675c" sw={0.3} p={ys[k + 1].flatMap(b => [[xs[k], a], [xs[k + 1], b]])} />))}
      {ys.flatMap((col, k) => col.map((y, i) => <C key={`${k}:${i}`} x={xs[k]} y={y} r={k % 3 ? 2 : 4} c={k ? ink.computed : ink.input} fill={k ? ink.computed : ink.input} sw={0.5} />))}
      {sizes.map((n, k) => <g key={k}><T x={xs[k]} y={10} c={ink.text}>{n}</T><T x={xs[k]} y={174}>{under[k]}</T></g>)}<T x={E / 2} y={188} c={ink.text}>{name}</T>
    </g>; }}
  </Canvas>)}</Figure>;
}

export function DistanceFigure() {
  return <Figure id="projected-distance"><Canvas label="Two recorded values 0 and 0.5 are paired in order with two generated values 0 and 0.75; only the second pair is apart, by 0.25" height={126}>
    {E => { const x = (E - 236) / 2 + 20, at = v => x + v * 250; return <g>
      <T x={x - 18} y={10} a="start" c={ink.input}>recorded values</T><T x={x - 18} y={122} a="start" c={ink.computed}>generated values</T>
      <L plain c={ink.axis} p={[[at(0) - 14, 42], [at(0.8), 42]]} /><L plain c={ink.axis} p={[[at(0) - 14, 82], [at(0.8), 82]]} />
      <L plain c={ink.param} sw={2} dash="4 3" p={[[at(0), 42], [at(0), 82]]} /><L plain c={ink.param} sw={2} dash="4 3" p={[[at(0.5), 42], [at(0.75), 82]]} />
      {[0, 0.5].map(v => <g key={v}><Mark x={at(v)} y={42} c={ink.input} /><T x={at(v)} y={30}>{num(v)}</T></g>)}{[0, 0.75].map(v => <g key={v}><Mark x={at(v)} y={82} shape="square" size={4.4} c={ink.computed} /><T x={at(v)} y={101}>{num(v)}</T></g>)}
      <T x={at(0) + 8} y={65.6} a="start" c={ink.param}>moves 0</T><T x={at(0.5) - 2} y={65.6} a="end" c={ink.param}>moves 0.25</T>
    </g>; }}
  </Canvas></Figure>;
}
