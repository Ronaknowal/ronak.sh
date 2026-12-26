import { C, Canvas, Figure, Key, L, Mark, T, ink } from './ImamShared.jsx';
import { BERTA, LOTTE, evening } from '../../../data/imaml-model.js';
import { COPIES, ERRORS } from '../../../data/imaml-results.js';

/* Drawings of the Implicit MAML lesson. */

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 9} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/** A goat from the side; (x, y) is the ground under her. Horns, beard and tail make her one. */
export const Goat = ({ x, y, c, left = false }) => {
  const m = left ? -1 : 1, at = rows => rows.map(([a, b]) => [x + m * a, y + b]);
  return <g>
    <L plain close c={c} fill={c} o={0.3} sw={1.5} p={at([[-9, -14], [5, -14], [9, -20], [14, -17], [13, -14], [9, -13], [6, -7], [-8, -7]])} />
    {[-7, -4, 3, 6].map(v => <L key={v} plain c={c} sw={1.5} p={at([[v, -7], [v, 0]])} />)}
    <L plain c={c} sw={1.5} p={at([[9, -20], [7, -24], [3, -25]])} /><L plain c={c} sw={1.5} p={at([[-9, -14], [-12, -17]])} /><L plain c={c} sw={1.3} p={at([[12, -14], [11, -10]])} />
  </g>;
};
const Clover = ({ x, y }) => <g><L plain c={ink.other} sw={1.3} p={[[x, y], [x, y - 7]]} />{[[-3, -9], [3, -9], [0, -13]].map(([a, b]) => <C key={`${a}${b}`} x={x + a} y={y + b} r={2.8} c={ink.other} fill={ink.ground} sw={1.3} />)}</g>;
const Peg = ({ x, y }) => <L plain sw={3.2} c={ink.truth} p={[[x, y + 3], [x, y - 13]]} />;
/** The rope as a zigzag between two places. */
const Rope = ({ from, to, y }) => { const n = 10; return <L plain c={ink.end} sw={1.5} p={Array.from({ length: n + 1 }, (_, i) => [from + (to - from) * i / n, y + (i === 0 || i === n ? 0 : i % 2 ? -2.4 : 2.4)])} />; };

/* ------------------------------------------------ section 1 */

export function MeadowFigure() {
  const rows = [['Berta’s day', BERTA, ink.berta], ['Lotte’s day', LOTTE, ink.lotte]];
  return <Figure id="meadow">
    <Canvas label="The meadow on two days, with the peg at 4 metres. Berta’s clover is at 9 metres; she ends at 8 and is wanted at 7. Lotte’s clover is at 0; she ends at 2 and is wanted at 4." height={196} max={300}>
      {E => { const xs = v => 14 + v / 9 * (E - 34); return <g>{rows.map(([name, goat, c], i) => { const y = 62 + 92 * i, end = evening(goat, 4, 1); return <g key={name}>
        <T x={2} y={y - 44} a="start" c={c} b>{name}</T>
        <L plain c={ink.axis} p={[[6, y], [E - 4, y]]} />
        {[0, 2, 4, 7, 8, 9].map(v => <T key={v} x={xs(v)} y={y + 14} c={v === end ? c : ink.muted}>{v}</T>)}
        <Clover x={xs(goat.c)} y={y} /><Rope from={xs(4)} to={xs(end) + (i ? 8 : -9)} y={y - 11} /><Peg x={xs(4)} y={y} /><Goat x={xs(end)} y={y} c={c} left={i === 1} />
        <Mark x={xs(goat.q)} y={y + 21} shape="triangle" c={c} hollow size={3.6} />
      </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'rope, from the peg at 4', line: true, c: ink.end }, { name: 'where the farmer wants her', shape: 'triangle', c: ink.neutral, hollow: true }]} />
    <p className="imam-caption-note">Metres along the hedge. The clover stands at 9 on Berta’s side and at 0 on Lotte’s.</p>
  </Figure>;
}

export function WaysFigure() {
  const ways = [['small steps', 0.05, 0, ''], ['larger steps', 0.18, 0, '7 4'], ['steps with a run-up', 0.06, 0.75, '2 3']].map(([name, size, run, dash]) => {
    const p = [4]; let speed = 0;
    for (let j = 0; j < 40; j += 1) { speed = run * speed - size * (4 * (p[j] - 9) + (p[j] - 4)); p.push(p[j] + speed); }
    return { name, dash, p };
  });
  return <Figure id="ways">
    <Canvas label="Three ways in which Berta may walk during the day. One creeps up to 8 metres, one gets there quickly, one runs past and comes back. All end at 8 metres." height={168} max={300}>
      {E => { const x0 = 24, x1 = E - 6, y0 = 22, y1 = 134, xs = j => x0 + j / 40 * (x1 - x0), ys = v => y1 - (v - 3) / 7.5 * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[[0, '0'], [20, '20'], [40, '40']]} yTicks={[[4, '4'], [8, '8']]} xName="steps" yName="Berta’s place, metres" />
        {ways.map(({ name, dash, p }) => <L key={name} plain c={ink.berta} sw={2} dash={dash || undefined} p={p.map((v, j) => [xs(j), ys(v)])} />)}
      </g>; }}
    </Canvas>
    <Key items={ways.map(({ name, dash }) => ({ name, line: true, dash: dash || undefined, c: ink.berta }))} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function BackFigure() {
  return <Figure id="back">
    <Canvas label="The two slopes on their way back to the peg. Berta’s slope 1 is multiplied by her share 0.2 and arrives as 0.2. Lotte’s slope minus 2 is multiplied by her share 0.5 and arrives as minus 1. Their mean is minus 0.4." height={148} max={280}>
      {E => { const right = E - 34, left = 58, rows = [['Berta', ink.berta, 34, '1', '× 0.2', '0.2'], ['Lotte', ink.lotte, 78, '−2', '× 0.5', '−1']]; return <g>
        <T x={right} y={10} c={ink.muted}>at the goat</T><T x={left - 16} y={10} c={ink.muted}>at the peg</T>
        {rows.map(([name, c, y, there, by, felt]) => <g key={name}>
          <T x={right} y={y - 3} c={c}>{name}</T><T x={right} y={y + 11} c={ink.text} b>{there}</T>
          <L c={ink.end} sw={2} p={[[right - 24, y + 4], [left + 6, y + 4]]} /><T x={(right + left) / 2 - 8} y={y - 4} c={ink.end}>{by}</T>
          <T x={left - 16} y={y + 8} c={ink.text} b>{felt}</T>
        </g>)}
        <L plain c={ink.axis} p={[[20, 98], [left + 4, 98]]} /><T x={left - 16} y={114} c={ink.text} b>−0.4</T><T x={left + 14} y={114} a="start" c={ink.neutral}>mean: move the peg up</T>
        <T x={2} y={138} a="start" c={ink.muted}>The factor is the share that arrives.</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 4 */

const log = (v, lo, hi, a, b) => a + (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (b - a);

export function ErrorFigure() {
  const lines = [['first-order', 'first-order version', ink.first, '2 3'], ['2 rounds', 'end point, 2 rounds', ink.other, undefined], ['5 rounds', 'end point, 5 rounds', ink.end, '7 4'], ['solved', 'end point, solved exactly', ink.end, undefined], ['walk back', 'backpropagation through the walk', ink.back, '7 4']];
  return <Figure id="errors">
    <Canvas label="Relative error against the exact slope at the balance point, for walks of 1 to 100 steps. The first-order version stays near 0.48, two rounds near 0.33, five rounds near 0.05. The exact solution and backpropagation fall towards 0." height={196} max={320}>
      {E => { const x0 = 46, x1 = E - 14, y0 = 22, y1 = 162, xs = v => log(v, 1, 100, x0, x1), ys = v => log(Math.max(v, 0.001), 0.001, 1, y1, y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[1, 2, 5, 10, 20, 50, 100].map(v => [v, String(v)])} yTicks={[[1, '1'], [0.1, '0.1'], [0.01, '0.01'], [0.001, '0.001']]} xName="steps of the walk" yName="error" />
        {lines.map(([key, , c, dash]) => { const p = ERRORS.steps.map((s, i) => [s, ERRORS.balance[key][i]]).filter(([, v]) => v >= 0.001); return <g key={key}><L plain c={c} sw={2.2} dash={dash} p={p.map(([s, v]) => [xs(s), ys(v)])} /></g>; })}
      </g>; }}
    </Canvas>
    <Key items={lines.map(([, name, c, dash]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}

export function CopiesFigure() {
  const lines = [['backpropagation', 'backpropagation', ink.back, '7 4', 'square'], ['keep every place', 'keep every place, compute again', ink.again, undefined, 'diamond'], ['keep every tenth', 'keep every tenth place, compute again', ink.again, '2 3', 'triangle'], ['end point', 'end point', ink.end, undefined, 'circle']];
  return <Figure id="copies">
    <Canvas label="Numbers held for the way back, in copies of the weights, for walks of 20, 100 and 400 steps on 1,000 examples. Backpropagation rises from 1,464 to 28,359. Keeping every place rises from 94 to 474, keeping every tenth from 86 to 124. The end point stays at 76." height={186} max={320}>
      {E => { const x0 = 44, x1 = E - 12, y0 = 22, y1 = 152, xs = v => log(v, 20, 400, x0 + 8, x1), ys = v => log(v, 50, 50000, y1, y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[[20, '20'], [100, '100'], [400, '400']]} yTicks={[[100, '100'], [1000, '1,000'], [10000, '10,000']]} xName="steps of the walk" yName="copies" />
        {lines.map(([key, , c, dash, shape]) => { const p = COPIES.steps.map((s, i) => [xs(s), ys(COPIES.many[key][i])]); return <g key={key}><L plain c={c} sw={2} dash={dash} p={p} />{p.map(([x, y]) => <Mark key={x} x={x} y={y} shape={shape} c={c} size={3} />)}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={lines.map(([, name, c, dash, shape]) => ({ name, c, shape }))} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

/** The goal along the hedge, for two pegs: a smooth bowl moves its lowest place, a crease holds it. */
export function CreaseFigure() {
  const goal = (p, peg, ditch) => 2 * (p - 9) ** 2 + (p - peg) ** 2 / 2 + (ditch ? 3 * Math.abs(p - 7) : 0), grid = Array.from({ length: 121 }, (_, i) => 5 + i / 30);
  const panels = [['open field', false, [7.2, 7.4]], ['ditch at 7', true, [7, 7]]], pegs = [[0, undefined], [1, '7 4']];
  return <Figure id="crease">
    <Canvas label="Berta’s goal along the hedge with the peg at 0 and at 1. In the open field the lowest place moves from 7.2 to 7.4. With a ditch at 7 the lowest place is the crease at 7 for both pegs." height={275} max={300}>
      {E => <g>{panels.map(([name, ditch, ends], i) => { const y0 = 26 + 130 * i, y1 = y0 + 76, xs = v => 12 + (v - 5) / 4 * (E - 24), values = pegs.map(([peg]) => grid.map(p => goal(p, peg, ditch) - goal(ends[0], 0, ditch))), top = 14, ys = v => y1 - Math.min(v, top) / top * (y1 - y0) * 0.94 - 3; return <g key={name}>
        <T x={2} y={y0 - 12} a="start" c={ink.text} b>{name}</T>
        {values.map((row, j) => { const low = Math.min(...row); return <L key={pegs[j][0]} plain c={ink.berta} sw={2} dash={pegs[j][1]} p={grid.map((p, k) => [xs(p), row[k] - low + (j ? 1.6 : 0)]).filter(([, v]) => v <= top).map(([x, v]) => [x, ys(v)])} />; })}
        {ends.map((p, j) => <Mark key={j} x={xs(p)} y={ys(j ? 1.6 : 0)} shape={j ? 'square' : 'circle'} c={ink.truth} hollow={j === 1} size={3} />)}
        <L plain c={ink.axis} p={[[8, y1 + 4], [E - 6, y1 + 4]]} />{[5, 6, 7, 8, 9].map(v => <T key={v} x={xs(v)} y={y1 + 18} c={ink.muted}>{v}</T>)}
      </g>; })}<T x={E - 2} y={270} a="end" c={ink.muted}>metres</T></g>}
    </Canvas>
    <Key items={[{ name: 'goal with the peg at 0', line: true, c: ink.berta }, { name: 'goal with the peg at 1, drawn a little higher', line: true, dash: '7 4', c: ink.berta }, { name: 'lowest place, peg at 0', shape: 'circle', c: ink.truth }, { name: 'lowest place, peg at 1', shape: 'square', hollow: true, c: ink.truth }]} />
  </Figure>;
}
