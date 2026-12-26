import { C, Canvas, Figure, Key, L, Mark, T, Tc, fixed, ink } from './ReptShared.jsx';
import { ANA, BO, LINES3, leftAt, rest, walk3 } from '../../../data/reptile-model.js';
import { EXAMPLE, LEVELS, RUNS } from '../../../data/reptile-results.js';

/* Drawings of the Reptile lesson. */

const GRID = Array.from({ length: 101 }, (_, i) => -5 + i / 10);

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 9} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/* ------------------------------------------------ section 1 */

/** A seat on its post, seen from the side; (x, y) is the top of the post. */
const Seat = ({ x, y, c, hollow }) => <g><L plain sw={2.4} c={c} p={[[x, y], [x, y + 11]]} /><L plain close sw={1.6} c={c} fill={hollow ? ink.ground : c} p={[[x - 9, y - 4], [x - 6, y - 5], [x + 9, y - 2.5], [x + 9, y - 0.5], [x + 1, y + 0.5], [x - 8, y]]} /></g>;

export function EveningFigure() {
  const ana = [70, leftAt(ANA, 70, 1), leftAt(ANA, 70, 2)], first = (70 + ana[2]) / 2, bo = [first, leftAt(BO, first, 1), leftAt(BO, first, 2)], second = (first + bo[2]) / 2;
  return <Figure id="evening">
    <Canvas label="Height of the seat over two days. On day one Ana finds it at 70 centimetres, moves it to 67 and to 65.5. In the evening it is moved half of the way, to 67.75. On day two Bo finds 67.75, moves it to 68.58 and 69.32. In the evening it is moved to 68.53." height={214} max={300}>
      {E => { const x0 = 26, ys = v => 26 + (77 - v) * 11.4, xs = i => x0 + 20 + i * (E - x0 - 40) / 6, at = (i, v) => [xs(i), ys(v)]; return <g>
        <L plain c={ink.axis} p={[[x0, 20], [x0, 180]]} /><T x={2} y={11} a="start" c={ink.muted}>cm</T>
        {[64, 67, 70, 73, 76].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        <L plain c={ink.ana} sw={1.2} dash="2 4" p={[[x0, ys(64)], [E - 6, ys(64)]]} /><T x={E - 6} y={ys(64) + 13} a="end" c={ink.ana}>best for Ana</T>
        <L plain c={ink.bo} sw={1.2} dash="2 4" p={[[x0, ys(76)], [E - 6, ys(76)]]} /><T x={E - 6} y={ys(76) - 6} a="end" c={ink.bo}>best for Bo</T>
        <L c={ink.ana} sw={2} p={[at(0, ana[0]), at(1, ana[1])]} /><L c={ink.ana} sw={2} p={[at(1, ana[1]), at(2, ana[2])]} />
        <L c={ink.bo} sw={2} p={[at(3, bo[0]), at(4, bo[1])]} /><L c={ink.bo} sw={2} p={[at(4, bo[1]), at(5, bo[2])]} />
        <L c={ink.reptile} sw={2} dash="4 3" p={[at(2, ana[2]), at(3, first)]} /><L c={ink.reptile} sw={2} dash="4 3" p={[at(5, bo[2]), at(6, second)]} />
        <Seat x={xs(0)} y={ys(70)} c={ink.truth} hollow /><Seat x={xs(2)} y={ys(ana[2])} c={ink.ana} /><Seat x={xs(3)} y={ys(first)} c={ink.reptile} hollow /><Seat x={xs(5)} y={ys(bo[2])} c={ink.bo} /><Seat x={xs(6)} y={ys(second)} c={ink.reptile} hollow />
        <T x={xs(0)} y={ys(70) - 9} c={ink.text}>70</T><T x={xs(2) - 13} y={ys(ana[2]) + 12} a="end" c={ink.ana}>65.5</T><T x={xs(3)} y={ys(first) + 25} c={ink.reptile}>67.75</T><T x={xs(5)} y={ys(bo[2]) - 10} c={ink.bo}>69.32</T><Tc x={xs(6)} y={ys(second) + 25} hi={E - 1} c={ink.reptile}>68.53</Tc>
        <T x={xs(1)} y={206} c={ink.ana} b>Ana’s day</T><T x={xs(4)} y={206} c={ink.bo} b>Bo’s day</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'two tries of the rider', line: true, c: ink.neutral }, { name: 'the caretaker, in the evening', line: true, dash: '4 3', c: ink.reptile }]} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function RestFigure() {
  const rows = [['reptile', ink.reptile, 'diamond'], ['first', ink.first, 'triangle'], ['maml', ink.maml, 'circle']];
  return <Figure id="rest">
    <Canvas label="Where the seat comes to rest. Joint training always at 66. Reptile at 66, 66.43, 67.57 and 69.61 for 1, 2, 5 and 20 tries, towards the plain middle 70. First-order MAML at 67.18, 68.72, 73.49 and 76. MAML at 68.72, 72.13, 75.83 and 76." height={186} max={300}>
      {E => { const x0 = 62, xs = v => x0 + (v - 64) / 12 * (E - x0 - 12); return <g>
        <L plain c={ink.joint} sw={1.8} dash="7 4" p={[[xs(66), 20], [xs(66), 160]]} /><T x={xs(66)} y={12} c={ink.joint}>joint 66</T>
        <L plain c={ink.muted} sw={1.4} dash="2 3" p={[[xs(70), 20], [xs(70), 160]]} /><T x={xs(70) + 8} y={12} a="start">middle 70</T>
        {[1, 2, 5, 20].map((J, i) => { const y = 38 + 35 * i; return <g key={J}>
          <T x={2} y={y + 3.5} a="start" c={ink.text}>{J === 1 ? '1 try' : `${J} tries`}</T><L plain c={ink.axis} sw={1} p={[[xs(64), y], [xs(76), y]]} />
          {rows.map(([rule, c, shape], j) => <Mark key={rule} x={xs(rest([ANA, BO], rule, J))} y={y + [0, -8, 8][j]} shape={shape} c={c} size={4.2} />)}
        </g>; })}
        {[64, 66, 70, 73, 76].map(v => <T key={v} x={xs(v)} y={176} c={ink.muted}>{v}</T>)}<T x={2} y={176} a="start" c={ink.muted}>cm</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'Reptile', shape: 'diamond', c: ink.reptile }, { name: 'first-order MAML', shape: 'triangle', c: ink.first }, { name: 'MAML', shape: 'circle', c: ink.maml }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

const TASKS3 = [ink.ana, ink.bo, ink.other], START3 = [1, 3], ALPHA3 = 0.2;
export function WalkFigure() {
  const paths = LINES3.map(task => walk3(task, START3, 4, ALPHA3)), ends = paths.map(p => p[4]);
  const mean = [0, 1].map(k => ends.reduce((s, e) => s + e[k], 0) / 3), next = START3.map((v, k) => v + 0.5 * (mean[k] - v));
  return <Figure id="walk">
    <Canvas label="A plane of two weights with the start theta. Three tasks, each with a line of perfect settings, pull the weights in three directions. Each walk has four steps that become shorter. The mean of the three end points is marked, and the start moves half of the way to it." height={E => 12 + (E - 12) * 4.7 / 5.6} max={280}>
      {E => { const k = (E - 12) / 5.6, at = ([x, y]) => [6 + (x + 0.7) * k, 6 + (3.7 - y) * k], [O, M, N] = [START3, mean, next].map(at); return <g>
        <L plain c={ink.ana} sw={1.1} dash="2 4" p={[at([4, 3.6]), at([4, -0.9])]} /><L plain c={ink.bo} sw={1.1} dash="2 4" p={[at([-0.6, 2.6]), at([2.9, -0.9])]} /><L plain c={ink.other} sw={1.1} dash="2 4" p={[at([-0.6, 0]), at([4.8, 0])]} />
        {paths.map((path, i) => path.slice(1).map((p, j) => <L key={`${i}${j}`} c={TASKS3[i]} sw={2} head={4.6} p={[at(path[j]), at(p)]} />))}
        {ends.map((e, i) => <L key={i} plain c={ink.muted} sw={1} dash="1 3" p={[at(e), M]} />)}
        <L c={ink.reptile} sw={3} head={7} p={[O, N]} /><C x={O[0]} y={O[1]} r={4} c={ink.truth} fill={ink.ground} /><Mark x={M[0]} y={M[1]} shape="diamond" c={ink.reptile} hollow size={4} />
        <T x={O[0]} y={O[1] - 9} c={ink.text} b>start θ</T>
        {ends.map((e, i) => { const [x, y] = at(e); return <T key={i} x={i === 1 ? x + 1 : x + 6} y={i === 1 ? y - 9 : i ? y + 12 : y + 15} a={i === 1 ? 'end' : i ? 'start' : 'end'} c={TASKS3[i]}>φ{'₁₂₃'[i]}</T>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'three walks of four steps, one for each task', line: true, c: ink.neutral }, { name: 'where a task would be content', line: true, dash: '2 4', c: ink.neutral }, { name: 'mean end point', shape: 'diamond', c: ink.reptile, hollow: true }, { name: 'the start moves part of the way', line: true, c: ink.reptile }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function LegsFigure() {
  const legs = [['slope at the start', 'joint training', ink.joint], ['slope after 1 step', 'first-order MAML, 1 step', ink.first], ['slope after 2 steps', 'first-order MAML, 2 steps', ink.first]];
  return <Figure id="legs">
    <Canvas label="A walk of three steps. The first step follows the slope at the start, which is joint training. The second follows the slope after one step, which is first-order MAML with one inner step. The third follows the slope after two steps, which is first-order MAML with two inner steps." height={174} max={300}>
      {() => { const p = [[16, 12], [30, 58], [22, 106], [40, 150]]; return <g>
        {legs.map(([what, method, c], j) => { const y = (p[j][1] + p[j + 1][1]) / 2; return <g key={what}><L c={c} sw={3} head={8} dash={j ? undefined : '7 4'} p={[p[j], p[j + 1]]} /><T x={52} y={y - 2} a="start" c={ink.text}>{what}</T><T x={52} y={y + 12} a="start" c={c}>{method}</T></g>; })}
        <C x={16} y={12} r={4} c={ink.truth} fill={ink.ground} /><T x={28} y={14} a="start" c={ink.text} b>start θ</T><T x={40} y={168} c={ink.text} b>φ</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 6 */

const tick = { 0.01: '0.01', 0.1: '0.1', 1: '1', 10: '10' };
/** One mark per training run on a logarithmic scale; rivals as lines across. */
function RunsPlot({ arms, K, label, id }) {
  const row = 24;
  return <Figure id={id}>
    <Canvas label={label} height={44 + row * arms.length * 2 + 60} max={320}>
      {E => <g>{K.map((k, q) => { const x0 = 84, x1 = E - 8, top = 26 + q * (row * arms.length + 46), bottom = top + row * arms.length, xs = v => x0 + (Math.log10(v) + 2) / 2.7 * (x1 - x0); return <g key={k}>
        <T x={2} y={top - 11} a="start" c={ink.text} b>{k} points</T>
        <L plain c={ink.axis} p={[[x0, bottom], [x1, bottom]]} />
        {Object.entries(tick).filter(([v]) => v < 5).map(([v, t]) => <g key={t}><L plain c={ink.axis} sw={1} p={[[xs(+v), bottom], [xs(+v), bottom + 3]]} /><T x={xs(+v)} y={bottom + 14} c={ink.muted}>{t}</T></g>)}
        {q === 1 && <T x={x1} y={bottom + 27} a="end" c={ink.muted}>error</T>}
        <L plain c={ink.truth} sw={1.8} dash="9 4" p={[[xs(LEVELS[k].curves), top - 5], [xs(LEVELS[k].curves), bottom]]} /><L plain c={ink.neutral} sw={1.8} dash="1 4" p={[[xs(LEVELS[k].smooth), top - 5], [xs(LEVELS[k].smooth), bottom]]} />
        {arms.map(([arm, name, c, shape], i) => { const y = top + row * (i + 0.5); return <g key={arm}><T x={2} y={y + 3.5} a="start" c={c}>{name}</T>
          {RUNS[k][arm].map((v, r) => <Mark key={r} x={xs(v)} y={y + ((r * 4) % 10 - 4.5) * 0.9} shape={shape} c={c} size={2.4} hollow />)}</g>; })}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'one mark for each of ten training runs', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'smooth curve', line: true, dash: '1 4', c: ink.neutral }, { name: 'learned curves from 1,000 past tasks', line: true, dash: '9 4', c: ink.truth }]} />
  </Figure>;
}
export const OneChangeFigure = () => <RunsPlot id="one-change" K={[5, 10]} label="Error on new curves after ten steps, for each training run. Taking the second slope after a step on the same task lowers the error by far more than taking it after a step on another task."
  arms={[['joint', 'at the start', ink.joint, 'square'], ['other', 'other task', ink.other, 'circle'], ['reptile2', 'same task', ink.reptile, 'diamond']]} />;
export const EqualCallsFigure = () => <RunsPlot id="equal-calls" K={[5, 10]} label="Error on new curves after ten steps, for each training run of five learners that were trained with the same number of gradient calls."
  arms={[['reptile2', 'Reptile, 2', ink.reptile, 'diamond'], ['reptile5', 'Reptile, 5', ink.reptile, 'diamond'], ['reptile10', 'Reptile, 10', ink.reptile, 'diamond'], ['first', 'first-order', ink.first, 'triangle'], ['maml', 'MAML', ink.maml, 'circle']]} />;

export function CurvesFigure() {
  const truth = x => EXAMPLE.A * Math.sin(x - EXAMPLE.b), all = [...Object.values(EXAMPLE.joint.curves), ...Object.values(EXAMPLE.reptile2.curves)].flat(), top = Math.ceil(Math.max(...all.map(Math.abs), EXAMPLE.A));
  return <Figure id="curves">
    <Canvas label="One new curve with five points. From the start of joint training the drawing changes little in one step and still misses the curve after ten. From Reptile’s start it moves as a whole after one step and follows the curve after ten." height={304} max={320}>
      {E => <g>{[['joint', 'start: joint training', ink.joint], ['reptile2', 'start: Reptile', ink.reptile]].map(([arm, name, c], i) => { const x0 = 24, x1 = E - 6, y0 = 22 + 146 * i, y1 = y0 + 104, xs = v => x0 + (v + 5) / 10 * (x1 - x0), ys = v => (y0 + y1) / 2 - v / top * (y1 - y0) / 2, line = s => GRID.map((x, j) => [xs(x), ys(EXAMPLE[arm].curves[s][j])]); return <g key={arm}>
        <T x={E - 6} y={y0 - 9} a="end" c={c} b>{name}</T>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} yTicks={[0, top].map(v => [v, fixed(v, 0)])} xName={i ? 'x' : ''} yName="y" />
        <L plain c={ink.truth} sw={1.5} dash="2 3" p={GRID.map(x => [xs(x), ys(truth(x))])} />
        <L plain c={c} sw={1.1} p={line(0)} /><L plain c={c} sw={1.8} dash="7 4" p={line(1)} /><L plain c={c} sw={2.8} p={line(10)} />
        {EXAMPLE.x.map((x, j) => <Mark key={x} x={xs(x)} y={ys(EXAMPLE.y[j])} c={ink.truth} size={3.2} />)}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'before', line: true, c: ink.line }, { name: 'after 1 step', line: true, dash: '7 4', c: ink.neutral }, { name: 'after 10 steps (thick)', line: true, c: ink.neutral }, { name: 'the true curve and its five points', line: true, dash: '2 3', c: ink.truth }]} />
  </Figure>;
}
