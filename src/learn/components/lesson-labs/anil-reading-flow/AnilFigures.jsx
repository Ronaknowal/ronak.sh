import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './AnilShared.jsx';
import { REGIONS, START, count, day, meanMiss, step } from '../../../data/anil-model.js';
import { LEVELS, MOVES, RUNS } from '../../../data/anil-results.js';

/* Drawings of the ANIL and Meta-SGD lesson. */

const HOURS = Array.from({ length: 101 }, (_, i) => i / 10);
export const CLOCK = [[0, '9:00'], [5, '14:00'], [10, '19:00']];

/** Axes of one day: hours below, swimmers in tens on the left. */
export function DayAxes({ x0, x1, y0, y1, xs, ys, top, ticks = CLOCK }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {[0, top].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 0)}</T>)}
    {ticks.map(([v, text], i) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} a={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} c={ink.muted}>{text}</T></g>)}
  </g>;
}

/* ------------------------------------------------ opening */

const PAST = { same: [[1.2, 5.1], [5.4, 0.9], [3.1, 3.4], [4.6, 5.6], [0.8, 1.9], [2.2, 4.2]], own: [[2.6, -2.6], [3.7, -1.3], [2.2, 0.2], [3.1, 1.4], [3.8, 2.6], [2.9, -0.4]] };
const NEW = { same: [[4.1, 2.3], [2.6, 3.5, 5.1, 6.5, 8.2]], own: [[3.3, 1.9], [1.4, 4.4, 5.6, 7.3, 8.6]] };
export function RegionsFigure() {
  return <Figure id="regions">
    <Canvas label="Swimmers in the water over the day at six past pools in each of two regions. In the first region every pool has a crowd at 12:00 and one at 16:00, and only their sizes differ. In the second region the pattern is always the same, a large crowd and four hours later a smaller one, but each pool has it at another time. Beside them stand five counts of a new pool." height={270} max={320}>
      {E => <g>{[['same', 'same clock: other sizes'], ['own', 'own clock: other hours']].map(([region, name], i) => { const x0 = 18, x1 = E - 8, y0 = 24 + 134 * i, y1 = y0 + 86, xs = v => x0 + v / 10 * (x1 - x0), ys = v => y1 - v / 6 * (y1 - y0), [pool, at] = NEW[region]; return <g key={region}>
        <T x={2} y={y0 - 12} a="start" c={ink.text} b>{name}</T>
        <DayAxes {...{ x0, x1, y0, y1, xs, ys }} top={6} />
        {PAST[region].map((q, j) => <L key={j} plain c={ink.line} sw={1.1} p={HOURS.map(x => [xs(x), ys(day[region](q, x))])} />)}
        {at.map(x => <Mark key={x} x={xs(x)} y={ys(day[region](pool, x))} c={ink.truth} size={3.6} />)}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'the day at six past pools (swimmers, in tens)', line: true, c: ink.line }, { name: 'five counts at a new pool', shape: 'circle', c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ section 1 */

export function TwoMovesFigure() {
  const bell = (a, u, x) => a * Math.exp(-0.5 * ((x - u) / 1.1) ** 2);
  const cells = [
    ['p: more an hour', x => count([1, 2], x), x => count([1.8, 2], x)], ['h: opens later', x => count([1.4, 2], x), x => count([1.4, 5], x)],
    ['more swimmers', x => bell(6, 5, x), x => bell(12, 5, x)], ['same, but later', x => bell(9, 3.4, x), x => bell(9, 6.8, x)]];
  return <Figure id="two-moves">
    <Canvas label="Four small drawings. Upper row, a line that starts at the opening hour: a larger p makes it steeper, a larger h slides its corner to the right. Lower row, a bell-shaped crowd: more swimmers make it higher, another hour slides it to the right." height={226} max={320}>
      {E => { const w = (E - 16) / 2; return <g>{cells.map(([name, before, after], i) => { const x0 = 2 + (i % 2) * (w + 12), y0 = 22 + Math.floor(i / 2) * 106, y1 = y0 + 78, at = f => HOURS.map(x => [x0 + x / 10 * w, y1 - f(x) / 15 * 76]); return <g key={name}>
        <T x={x0} y={y0 - 9} a="start" c={ink.text}>{name}</T><L plain c={ink.axis} p={[[x0, y1], [x0 + w, y1]]} />
        <L plain c={ink.line} sw={1.6} dash="4 3" p={at(before)} /><L plain c={ink.truth} sw={2.4} p={at(after)} />
      </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'before', line: true, dash: '4 3', c: ink.line }, { name: 'after', line: true, c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ sections 2 and 5: which block moves, and who sets the step */

const GROUPS = {
  maml: ['MAML', ink.maml, [1, 1, 1, 1, 1, 1], 'one step'], anil: ['ANIL', ink.anil, [0, 0, 0, 0, 1, 1], 'one step'],
  head: ['head, 2 sizes', ink.head, [0, 0, 0, 0, 1, 2], '2 learned'], block: ['per block', ink.block, [1, 2, 3, 4, 5, 6], '6 learned'], sgd: ['Meta-SGD', ink.sgd, [9, 9, 9, 9, 9, 9], '1,761 learned'],
};
/** Fill of one block: plain = the common step, another hatch = its own step, dots = a step for every weight. */
function Cell({ x, y, w, h, kind, c }) {
  if (!kind) return <R x={x} y={y} w={w} h={h} r={0} c={ink.axis} dash="2 2" />;
  const lines = { 2: [[0.33, 0, 0.33, 1], [0.67, 0, 0.67, 1]], 3: [[0, 0.33, 1, 0.33], [0, 0.67, 1, 0.67]], 4: [[0, 1, 1, 0]], 5: [[0, 0.5, 0.5, 0], [0.5, 1, 1, 0.5]], 6: [[0, 1, 1, 0], [0, 0, 1, 1]] }[kind] || [];
  const dots = kind === 9 ? [0.25, 0.5, 0.75].flatMap(a => (h > w * 0.3 ? [0.2, 0.5, 0.8] : [0.5]).map(b => [a, b])) : [];
  return <g><R x={x} y={y} w={w} h={h} r={0} c={c} fill={c} o={0.22} />{lines.map((q, i) => <L key={i} plain c={c} sw={1.3} p={[[x + q[0] * w, y + q[1] * h], [x + q[2] * w, y + q[3] * h]]} />)}{dots.map(([a, b], i) => <C key={i} x={x + a * w} y={y + b * h} r={1.2} c={c} fill={c} sw={0.5} />)}</g>;
}
export function BlocksFigure({ arms, id }) {
  return <Figure id={id}>
    <Canvas label={`The six blocks of the network, a weight table and a row of biases for each of three layers, and what moves in the inner loop. ${arms.map(a => `${GROUPS[a][0]}: ${GROUPS[a][2].some(v => !v) ? 'only the last layer' : 'all blocks'}, ${GROUPS[a][3]}`).join('. ')}.`} height={42 + arms.length * 47} max={300}>
      {E => { const x0 = 92, w = (E - x0 - 14) / 3; return <g>
        <T x={x0 + w - 2} y={11} c={ink.muted}>body</T><T x={x0 + 2 * w + 14 + w / 2 - 4} y={11} c={ink.muted}>head</T>
        <L plain c={ink.axis} p={[[x0, 17], [x0 + 2 * w - 6, 17]]} /><L plain c={ink.axis} p={[[x0 + 2 * w + 10, 17], [E - 4, 17]]} />
        {arms.map((arm, i) => { const [name, c, kinds, what] = GROUPS[arm], y = 26 + 47 * i; return <g key={arm}>
          <T x={2} y={y + 13} a="start" c={c} b>{name}</T><T x={2} y={y + 27} a="start" c={ink.neutral}>{what}</T>
          {[0, 1, 2].map(l => { const x = x0 + l * w + (l === 2 ? 10 : 0), v = w - 6; return <g key={l}><Cell x={x} y={y} w={v} h={23} kind={kinds[2 * l]} c={c} /><Cell x={x} y={y + 26} w={v} h={8} kind={kinds[2 * l + 1]} c={c} /></g>; })}
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'large box: weights of a layer; thin box: its biases', line: true, c: ink.neutral }, { name: 'dashed and empty: stays still in the inner loop', line: true, dash: '2 2', c: ink.axis }, ...(arms.includes('block') ? [{ name: 'another pattern: a step size of its own', line: true, c: ink.block }] : [])]} />
  </Figure>;
}

/* ------------------------------------------------ section 3: every run */

const ARMS = [['maml', 'MAML', ink.maml, 'circle'], ['anil', 'ANIL', ink.anil, 'square'], ['head', 'head, 2 sizes', ink.head, 'diamond'], ['block', 'per block', ink.block, 'triangle'], ['sgd', 'Meta-SGD', ink.sgd, 'circle'], ['ridge', 'head solved', ink.other, 'square']];
export function RunsFigure() {
  const row = 24, tall = row * ARMS.length;
  return <Figure id="runs">
    <Canvas label="Error on 600 new pools after one step, one mark for each of ten training runs, for both regions. With the same clock all arms lie close together. With the own clock ANIL is worst, the head with two learned step sizes lies between, and one learned step size for each block and Meta-SGD are better. A head solved exactly is best of the networks. Learned curves by least squares are far ahead in both regions." height={2 * (tall + 52) + 14} max={320}>
      {E => <g>{[['same', 'same clock'], ['own', 'own clock']].map(([region, name], q) => { const x0 = 92, x1 = E - 8, top = 24 + q * (tall + 52), bottom = top + tall, xs = v => x0 + v / 0.7 * (x1 - x0); return <g key={region}>
        <T x={2} y={top - 11} a="start" c={ink.text} b>{name}</T><L plain c={ink.axis} p={[[x0, bottom], [x1, bottom]]} />
        {[0, 0.2, 0.4, 0.6].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[xs(v), bottom], [xs(v), bottom + 3]]} /><T x={xs(v)} y={bottom + 14} c={ink.muted}>{fixed(v, v ? 1 : 0)}</T></g>)}
        {q === 1 && <T x={x1} y={bottom + 27} a="end" c={ink.muted}>error</T>}
        <L plain c={ink.truth} sw={1.8} dash="9 4" p={[[xs(LEVELS[region].curves), top - 5], [xs(LEVELS[region].curves), bottom]]} />
        {ARMS.map(([arm, text, c, shape], i) => { const y = top + row * (i + 0.5); return <g key={arm}><T x={2} y={y + 3.5} a="start" c={c}>{text}</T>{RUNS[region].one[arm].map((v, r) => <Mark key={r} x={xs(v)} y={y + ((r * 4) % 10 - 4.5) * 0.9} shape={shape} c={c} size={2.4} hollow />)}</g>; })}
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'after one step, one mark for each of ten training runs', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'learned curves by least squares, no network', line: true, dash: '9 4', c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4: moved, used */

export function MovedFigure() {
  const rows = [['start', 'no step'], ['full', 'whole step'], ['only head', 'body put back'], ['swapped body', 'body swapped']], tall = 20 * rows.length;
  return <Figure id="moved">
    <Canvas label={`Own clock, mean of ten runs. ${[['maml', 'MAML'], ['block', 'One step for each block']].map(([a, n]) => `${n}: error ${rows.map(([k, t]) => `${fixed(MOVES.own[a][k], 2)} with ${t}`).join(', ')}; similarity ${fixed(MOVES.own[a].similarity, 2)} for the own and for the swapped move`).join('. ')}.`} height={2 * (tall + 44) + 12} max={320}>
      {E => <g>{[['maml', 'MAML', ink.maml], ['block', 'one step per block', ink.block]].map(([arm, name, c], q) => { const x0 = 90, x1 = E - 36, top = 24 + q * (tall + 44), xs = v => x0 + v / 1.1 * (x1 - x0), m = MOVES.own[arm]; return <g key={arm}>
        <T x={2} y={top - 9} a="start" c={c} b>{name}</T>
        {rows.map(([k, text], i) => { const y = top + 20 * i; return <g key={k}><T x={2} y={y + 11} a="start" c={ink.neutral}>{text}</T><R x={x0} y={y + 1} w={xs(m[k]) - x0} h={13} r={0} c={c} fill={c} o={k === 'full' ? 0.55 : 0.15} dash={k === 'swapped body' ? '3 2' : undefined} /><T x={xs(m[k]) + 5} y={y + 11} a="start" c={ink.text}>{fixed(m[k], 2)}</T></g>; })}
        <T x={2} y={top + tall + 11} a="start" c={ink.muted}>{`similarity, own or swapped: ${fixed(m.similarity, 2)}`}</T>
      </g>; })}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 5: a step that turns round */

export function Plane({ E, x0, w, y0, pools, a, c, small = false }) {
  const xs = p => x0 + (p - 0.5) / 3 * w, ys = h => y0 + w - (h - 0.5) / 3 * w, S = [xs(START[0]), ys(START[1])];
  return <g>
    <R x={x0} y={y0} w={w} h={w} r={0} c={ink.axis} />
    {[1, 2, 3].map(v => <g key={v}><T x={xs(v)} y={y0 + w + 13} c={ink.muted}>{v}</T>{!small && <T x={x0 - 6} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>}</g>)}
    {pools.map(pool => { const end = step(START, pool, a), d = end.map((v, i) => v - START[i]), cut = Math.min(1, ...d.map(v => 1.45 / Math.max(1e-9, Math.abs(v)))), e = [xs(START[0] + cut * d[0]), ys(START[1] + cut * d[1])], far = Math.hypot(e[0] - S[0], e[1] - S[1]) > 7; return <g key={pool.join()}>
      <Mark x={xs(pool[0])} y={ys(pool[1])} c={ink.truth} size={4.6} hollow />{far ? <L c={c} sw={2} head={6} p={[S, e]} /> : <Mark x={e[0]} y={e[1]} shape="diamond" c={c} size={2.4} />}</g>; })}
    <Mark x={S[0]} y={S[1]} c={ink.text} size={2.4} />
  </g>;
}
export function TurnFigure() {
  const pools = REGIONS.later;
  return <Figure id="turn">
    <Canvas label={`Plane of p and opening hour h with three past pools on a rising line. From the start in the middle, one count at hour 10. With one common step the arrows run across the line and miss: ${fixed(meanMiss(pools, [0.0121, 0.0121]), 2)}. With two free step sizes, the one for h negative, they land on the pools: ${fixed(meanMiss(pools, [0.0184, -0.07]), 2)}.`} height={E => (E - 26) / 2 + 62} max={320}>
      {E => { const w = (E - 30) / 2; return <g>
        <T x={2} y={11} a="start" c={ink.muted}>h</T>
        <T x={18 + w / 2} y={11} c={ink.maml} b>common step</T><T x={E - 2 - w / 2} y={11} c={ink.sgd} b>two step sizes</T>
        <Plane E={E} x0={18} w={w} y0={18} pools={pools} a={[0.0121, 0.0121]} c={ink.maml} /><Plane E={E} x0={E - 2 - w} w={w} y0={18} pools={pools} a={[0.0184, -0.07]} c={ink.sgd} small />
        <T x={E - 2} y={18 + w + 27} a="end" c={ink.muted}>p</T>
        <T x={18} y={18 + w + 27} a="start" c={ink.maml}>{`miss ${fixed(meanMiss(pools, [0.0121, 0.0121]), 2)}`}</T><T x={E - 2 - w} y={18 + w + 27} a="start" c={ink.sgd}>{`miss ${fixed(meanMiss(pools, [0.0184, -0.07]), 2)}`}</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'a past pool', shape: 'circle', c: ink.truth, hollow: true }, { name: 'one step from the start (2, 2)', line: true, c: ink.neutral }]} />
  </Figure>;
}
