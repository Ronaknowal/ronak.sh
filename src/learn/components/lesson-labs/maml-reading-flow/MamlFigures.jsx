import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MamlShared.jsx';
import { GRID, HARBOUR, HILL, corrected, displeasure, rest } from '../../../data/maml-model.js';
import { LEVELS, LINES, PUSH } from '../../../data/maml-results.js';

/* Drawings of the MAML lesson. */

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 9} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}
const cafes = [HARBOUR, HILL];

/* ------------------------------------------------ section 1 */

/** Both bowls over the dial, and the correction from one start. */
export function BowlsFigure() {
  const panel = (E, top, start, title) => {
    const x0 = 22, x1 = E - 6, y0 = top + 36, y1 = top + 118, xs = v => x0 + (v / 12) * (x1 - x0), ys = v => y1 - (v / 20) * (y1 - y0);
    const bowl = (cafe, from = 0, to = 12, n = 60) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n).filter(d => displeasure(cafe, d) <= 20).map(d => [xs(d), ys(displeasure(cafe, d))]);
    return <g key={title}>
      <T x={2} y={top + 11} a="start" c={ink.text} b>{title}</T>
      <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[0, 2, 4, 6, 8, 10, 12].map(v => [v, String(v)])} yTicks={[[0, '0'], [10, '10'], [20, '20']]} xName="dial" yName="displeasure" />
      <L plain c={ink.harbour} sw={1.6} p={bowl(HARBOUR)} /><L plain c={ink.hill} sw={1.6} dash="6 3" p={bowl(HILL)} />
      <L plain c={ink.muted} dash="2 3" p={[[xs(start), y0], [xs(start), y1]]} />
      {[[HARBOUR, ink.harbour, 'square'], [HILL, ink.hill, 'triangle']].map(([cafe, c, shape]) => <g key={shape}>
        {Math.abs(xs(corrected(cafe, start, 0.5)) - xs(start)) < 12
          ? <g><L c={c} sw={1.6} head={3.5} p={[[xs(start), ys(displeasure(cafe, start)) - 14], [xs(corrected(cafe, start, 0.5)), ys(displeasure(cafe, start)) - 14]]} /><T x={xs(corrected(cafe, start, 0.5)) + 6} y={ys(displeasure(cafe, start)) - 10} a="start" c={c}>to {corrected(cafe, start, 0.5).toFixed(2)}</T></g>
          : <L c={c} sw={3.4} head={8} p={bowl(cafe, start, corrected(cafe, start, 0.5), 12)} />}<Mark x={xs(start)} y={ys(displeasure(cafe, start))} shape={shape} c={c} size={3.6} hollow />
      </g>)}
    </g>;
  };
  return <Figure id="bowls">
    <Canvas label="Displeasure against the dial for both cafes. Harbour is a steep bowl with its lowest point at 2, Hill a flat bowl with its lowest point at 8. From start 3.2 one correction leads to 2.24 at Harbour and only to 4.16 at Hill. From start 6.8 it leads to 2.96 at Harbour and 7.04 at Hill." height={306} max={300}>
      {E => <g>{panel(E, 0, 3.2, 'Start 3.2: mean 2.88, then 1.50')}{panel(E, 158, 6.8, 'Start 6.8: mean 9.36, then 0.46')}</g>}
    </Canvas>
    <Key items={[{ name: 'Harbour, best at 2', line: true, c: ink.harbour }, { name: 'Hill, best at 8', line: true, dash: '6 3', c: ink.hill }, { name: 'empty marks: at the start; the arrow is one correction (drawn above the mark if very short)', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function SlopeFigure() {
  const column = (x, name, c, v) => <g key={name}>
    <L c={c} p={[[x < 118 ? x + 22 : x - 22, 24], [x, 46]]} />
    <T x={x} y={58} c={c} b>{name}</T><T x={x} y={73}>slope here {v.here}</T>
    <L c={c} p={[[x, 79], [x, 93]]} />
    <R x={x - 26} y={95} w={52} h={18} c={c} /><T x={x} y={108} c={ink.text}>dial {v.phi}</T>
    <L c={ink.maml} dash="4 3" p={[[x, 115], [x, 129]]} />
    <T x={x} y={142}>slope there {v.there}</T>
    <L c={ink.maml} dash="4 3" p={[[x, 148], [x, 162]]} />
    <T x={x} y={175}>times {v.factor}</T><T x={x} y={191} c={ink.maml} b>{v.felt}</T>
  </g>;
  return <Figure id="slope">
    <Canvas label="From the start 4 the correction leads to dial 2.4 at Harbour and 4.8 at Hill. The slopes there are 0.64 and minus 1.28. Carried back through the correction they count 0.2 and 0.8 times, that is 0.128 and minus 1.024. Their mean is minus 0.448, so the start moves up to 4.448." height={246} max={300}>
      {E => { const l = E / 4, r = E * 3 / 4, m = E / 2; return <g>
        <R x={m - 28} y={4} w={56} h={19} c={ink.text} /><T x={m} y={17} c={ink.text} b>start 4</T>
        {column(l, 'Harbour', ink.harbour, { here: '3.2', phi: '2.4', there: '0.64', factor: '0.2', felt: '0.128' })}
        {column(r, 'Hill', ink.hill, { here: '−1.6', phi: '4.8', there: '−1.28', factor: '0.8', felt: '−1.024' })}
        <L c={ink.maml} dash="4 3" p={[[l, 196], [m - 34, 211]]} /><L c={ink.maml} dash="4 3" p={[[r, 196], [m + 34, 211]]} />
        <T x={m} y={222} c={ink.maml} b>mean −0.448</T><T x={m} y={239} c={ink.text}>next start 4 + 0.448 = 4.448</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'forward: the correction', line: true, c: ink.neutral }, { name: 'back: what a small move of the start would change', line: true, dash: '4 3', c: ink.maml }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function EpisodeFigure() {
  return <Figure id="episode">
    <Canvas label="One task. The start theta and the support points give a slope and the adapted weights phi. Phi and the query points give the loss. A dashed way leads back from the loss to phi as the slope v, and through the correction to theta, where it becomes v minus alpha times H v." height={214} max={300}>
      {E => { const x = E / 2 - 26, back = E - 56; return <g>
        <R x={x - 30} y={4} w={60} h={20} c={ink.text} /><T x={x} y={18} c={ink.text} b>start θ</T>
        <L c={ink.neutral} p={[[x, 25], [x, 51]]} />
        <R x={x - 62} y={53} w={124} h={34} c={ink.neutral} /><T x={x} y={67}>one step down</T><T x={x} y={81}>φ = θ − α · slope</T>
        <T x={2} y={43} a="start" c={ink.muted}>support points</T><L c={ink.muted} p={[[20, 47], [x - 48, 52]]} head={4} />
        <L c={ink.neutral} p={[[x, 88], [x, 107]]} />
        <R x={x - 36} y={109} w={72} h={20} c={ink.text} /><T x={x} y={123} c={ink.text} b>adapted φ</T>
        <L c={ink.neutral} p={[[x, 130], [x, 169]]} />
        <T x={2} y={156} a="start" c={ink.muted}>query points</T><L c={ink.muted} p={[[20, 160], [x - 32, 176]]} head={4} />
        <R x={x - 30} y={171} w={60} h={20} c={ink.text} /><T x={x} y={185} c={ink.text} b>loss</T>
        <L c={ink.maml} dash="4 3" sw={2} p={[[x + 32, 181], [back, 181], [back, 119], [x + 39, 119]]} /><T x={back + 5} y={154} a="start" c={ink.maml}>v</T>
        <L c={ink.maml} dash="4 3" sw={2} p={[[x + 39, 113], [back, 113], [back, 14], [x + 33, 14]]} /><T x={back + 5} y={64} a="start" c={ink.maml}>v − αHv</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'forward', line: true, c: ink.neutral }, { name: 'back: first the slope v of the query loss at φ, then the same slope seen from θ', line: true, dash: '4 3', c: ink.maml }]} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function RestFigure() {
  const rows = [['first', ink.first, 'diamond', 'first-order'], ['maml', ink.maml, 'circle', 'MAML'], ['joint', ink.joint, 'square', 'joint']];
  return <Figure id="rest">
    <Canvas label="Where the three rules come to rest. Step size 0.5: joint training 3.2, first-order 5, MAML 6.8. Step size 0.7: joint training 3.2, first-order 20, far beyond the end of the dial at 12, MAML 7.4." height={196} max={300}>
      {E => { const x0 = 78, xs = v => x0 + v / 21 * (E - x0 - 14); return <g>{[0.5, 0.7].map((alpha, i) => { const top = i * 96; return <g key={alpha}>
        <T x={2} y={top + 11} a="start" c={ink.text} b>{`step size ${alpha}`}</T>
        <R x={xs(0)} y={top + 18} w={xs(12) - xs(0)} h={52} c={ink.axis} fill={ink.line} o={0.12} r={0} />
        {rows.map(([rule, c, shape, name], j) => { const v = rest(cafes, alpha, rule).place, y = top + 27 + 17 * j; return <g key={rule}>
          <T x={2} y={y + 3.5} a="start" c={c}>{name}</T><L plain c={c} sw={1} dash="1 3" p={[[xs(0), y], [v > 15 ? xs(v) - 36 : xs(v), y]]} /><Mark x={xs(v)} y={y} shape={shape} c={c} size={3.6} />
          <T x={v > 15 ? xs(v) - 8 : xs(v) + 8} y={y + 3.5} a={v > 15 ? 'end' : 'start'} c={c}>{fixed(v, 1)}</T>
        </g>; })}
        {[0, 4, 8, 12, 16, 20].map(v => <T key={v} x={xs(v)} y={top + 83} c={ink.muted}>{v}</T>)}
      </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the box is the dial, 0 to 12', shape: 'square', c: ink.line, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

const FAMILY = [[4.5, 0.4], [3.2, 2.9], [1.2, 1.4], [2.4, 0.9], [4.0, 2.0], [0.6, 2.6], [3.6, 1.2], [1.8, 0.1]];
export function FamilyFigure() {
  return <Figure id="family">
    <Canvas label="Eight curves of the family, with different heights and shifts, and the average of all curves, which is minus 1.623 times cosine x." height={166} max={300}>
      {E => { const x0 = 24, x1 = E - 6, y0 = 24, y1 = 130, xs = v => x0 + (v + 5) / 10 * (x1 - x0), ys = v => (y0 + y1) / 2 - v / 6 * (y1 - y0) / 2; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} yTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} xName="x" yName="y" />
        {FAMILY.map(([A, b]) => <L key={A} plain c={ink.line} sw={1.3} p={GRID.map(x => [xs(x), ys(A * Math.sin(x - b))])} />)}
        <L plain c={ink.truth} sw={3} dash="7 4" p={GRID.map(x => [xs(x), ys(-1.6234 * Math.cos(x))])} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'eight tasks', line: true, c: ink.line }, { name: 'the average of all tasks', line: true, dash: '7 4', c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

const STEPS = [0, 1, 5, 10, 100, 1000];
export function StepsFigure() {
  return <Figure id="steps">
    <Canvas label="Error against the number of steps on a new curve, with 5 and with 10 points. Every thin line is one run of MAML or of joint training. MAML falls steeply at the first step; joint training falls slowly. Two flat lines show the smooth curve and the learned curves, which take no steps." height={356} max={320}>
      {E => <g>{[5, 10].map((K, i) => { const x0 = 32, x1 = E - 8, y0 = 28 + 178 * i, y1 = y0 + 116, xs = j => x0 + 8 + j / 5 * (x1 - x0 - 16), ys = v => y1 - (Math.log10(v) + 2) / 3 * (y1 - y0); return <g key={K}>
        <T x={E - 4} y={y0 - 9} a="end" c={ink.text} b>{K} points</T>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={STEPS.map((s, j) => [j, String(s)])} yTicks={[[0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10']]} xName="steps" yName="error" />
        <L plain c={ink.neutral} sw={2} dash="1 4" p={[[x0, ys(LEVELS[K].smooth)], [x1, ys(LEVELS[K].smooth)]]} />
        <L plain c={ink.truth} sw={2} dash="9 4" p={[[x0, ys(LEVELS[K].curves)], [x1, ys(LEVELS[K].curves)]]} />
        {LINES[K].joint.map((run, r) => <L key={`j${r}`} plain c={ink.joint} sw={1.1} dash="5 3" p={run.map((v, j) => [xs(j), ys(v)])} />)}
        {LINES[K].maml.map((run, r) => <L key={`m${r}`} plain c={ink.maml} sw={1.1} p={run.map((v, j) => [xs(j), ys(v)])} />)}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'MAML, ten runs', line: true, c: ink.maml }, { name: 'joint training, ten runs', line: true, dash: '5 3', c: ink.joint }, { name: 'smooth curve', line: true, dash: '1 4', c: ink.neutral }, { name: 'learned curves from 1,000 past tasks', line: true, dash: '9 4', c: ink.truth }]} />
  </Figure>;
}

export function PushFigure() {
  const rows = [['scratch', 'untrained', ink.neutral, undefined], ['joint', 'joint training', ink.joint, undefined], ['maml', 'MAML', ink.maml, undefined]];
  return <Figure id="push">
    <Canvas label="How the whole curve moves after one step that asks for a higher value at x = 2 only. The untrained network and joint training move mostly around the pushed place or in one broad slope. MAML moves in a wave close to the cosine that a curve of the family would follow." height={302} max={300}>
      {E => <g>{rows.map(([id, name, c], i) => { const x0 = 24, x1 = E - 6, y0 = 18 + 92 * i, y1 = y0 + 66, xs = v => x0 + (v + 5) / 10 * (x1 - x0), ys = v => (y0 + y1) / 2 - v / 1.8 * (y1 - y0) / 2, at = PUSH[id][70]; return <g key={id}>
        <T x={x0 + 2} y={y0 - 6} a="start" c={c} b>{name}</T>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1]]} /><L plain c={ink.axis} p={[[x0, ys(0)], [x1, ys(0)]]} />
        {[1, 0, -1].map(v => <T key={v} x={x0 - 4} y={ys(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 0)}</T>)}
        <L plain c={ink.truth} sw={1.8} dash="6 4" p={GRID.map(x => [xs(x), ys(Math.cos(x - 2))])} />
        <L plain c={c} sw={2.6} p={GRID.map((x, j) => [xs(x), ys(PUSH[id][j] / at)])} /><C x={xs(2)} y={ys(1)} r={3.6} c={ink.truth} fill={ink.ground} />
        {i === 2 && [-5, 0, 2, 5].map(v => <T key={v} x={v === 5 ? xs(5) - 3 : xs(v)} y={y1 + 14} c={ink.muted}>{fixed(v, 0)}</T>)}
      </g>; })}<T x={E - 6} y={296} a="end" c={ink.muted}>x</T></g>}
    </Canvas>
    <Key items={[{ name: 'what a curve of the family would do', line: true, dash: '6 4', c: ink.truth }, { name: 'the pushed place, x = 2', shape: 'circle', c: ink.truth, hollow: true }]} />
  </Figure>;
}
