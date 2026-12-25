import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink } from './MbrShared.jsx';
import { COLS, F, HEDGE, PLAN, S, TRUE, cell, walk } from '../../../data/model-based-rl-model.js';
import { doubt, paperPractice, race, waits } from '../../../data/model-based-rl-results.js';

/* Drawings of the lesson on learned models. */

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

export const SIDE = 24;
/** The maze. `tint(i)` gives the strength of a cell's shade between 0 and 1; `children(at)` draws on top. */
export function Maze({ x, y = 2, tint, shade = ink.value, children }) {
  const at = i => [x + ((i % COLS) + 0.5) * SIDE, y + (Math.floor(i / COLS) + 0.5) * SIDE];
  return <g>
    {PLAN.flatMap((row, r) => [...row].map((ch, c) => { const i = cell(r, c), hedge = ch === '#';
      return <R key={i} x={x + c * SIDE} y={y + r * SIDE} w={SIDE} h={SIDE} r={0} sw={0.8} c={hedge ? ink.wall : '#2b2824'} fill={hedge ? ink.wall : tint ? shade : ink.ground} o={hedge || !tint ? 1 : tint(i)} />; }))}
    {children && children(at)}
    {!tint && <R x={at(S)[0] - 6} y={at(S)[1] - 7} w={12} h={14} r={0} sw={0} c="none" fill={ink.ground} />}
    <T x={at(S)[0]} y={at(S)[1] + 3.6} c={ink.text} b>S</T>
    <C x={at(F)[0]} y={at(F)[1]} r={9.5} c={ink.real} fill={ink.ground} sw={2.4} /><T x={at(F)[0]} y={at(F)[1] + 3.6} c={ink.real} b>F</T>
  </g>;
}
export const mazeHeight = SIDE * PLAN.length + 4;
export const mazeLeft = E => (E - SIDE * COLS) / 2;
/** A track that starts and stops at the edge of the letters, not on them. */
export const track = (path, at) => {
  const p = path.map(at), cut = ([x0, y0], [x1, y1], d) => [x0 + d * Math.sign(x1 - x0), y0 + d * Math.sign(y1 - y0)];
  if (p.length < 2) return p;
  p[0] = cut(p[0], p[1], 9);
  if (path.at(-1) === F) p[p.length - 1] = cut(p.at(-1), p.at(-2), 11);
  return p;
};

/* ------------------------------------------------ section 1 */

export function MazeFigure() {
  const path = walk(TRUE.Q), [gr, gc] = [Math.floor(HEDGE / COLS), HEDGE % COLS];
  return <Figure id="maze">
    <Canvas label="Plan of the hedge maze, seven rows of nine cells. S is in the middle of the top row, the fountain F in the middle of the fifth row. The shortest way leads right along the top, down the right side, left along the bottom and up to F. A dashed cell marks the hedge just left of F." height={mazeHeight} max={236}>
      {E => <Maze x={mazeLeft(E)}>{at => <>
        <L c={ink.real} sw={2.6} p={track(path, at)} />
        <R x={mazeLeft(E) + gc * SIDE + 2} y={2 + gr * SIDE + 2} w={SIDE - 4} h={SIDE - 4} r={0} c={ink.warn} dash="4 3" sw={2} />
      </>}</Maze>}
    </Canvas>
    <Key items={[{ name: 'the shortest way, 16 moves', c: ink.real, line: true }, { name: 'the hedge where the notebook will show a gap', shape: 'square', c: ink.warn, hollow: true }]} />
  </Figure>;
}

export function LoopFigure() {
  const box = (x, y, w, text, c, dash) => <g><R x={x} y={y} w={w} h={24} c={c} fill={ink.fill} sw={2} dash={dash} /><T x={x + w / 2} y={y + 15.6} c={ink.text}>{text}</T></g>;
  return <Figure id="loop">
    <Canvas label="The loop of Dyna. A real move goes two ways: straight to the values, and into the notebook. From the notebook come N paper moves for each real move, and they go to the values too. The values choose the next real move." height={150} max={236}>
      {E => { const l = 4, r = E - 84; return <g>
        {box(l, 18, 80, 'real move', ink.real)}{box(r, 18, 80, 'values Q', ink.value)}{box(l, 112, 80, 'notebook', ink.model, '5 3')}
        <L c={ink.real} sw={2} p={[[l + 80, 26], [r - 2, 26]]} /><L c={ink.value} sw={2} p={[[r, 38], [l + 83, 38]]} />
        <T x={(l + r + 80) / 2} y={20} c={ink.real}>1 update</T><T x={(l + r + 80) / 2} y={52} c={ink.value}>choose</T>
        <L c={ink.real} sw={2} p={[[l + 40, 42], [l + 40, 110]]} /><T x={l + 46} y={80} a="start" c={ink.real}>write down</T>
        <L c={ink.model} sw={2} p={[[l + 80, 124], [r + 40, 124], [r + 40, 44]]} /><T x={(l + r + 120) / 2} y={142} c={ink.model}>N paper updates</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Wait after the first arrival: median and interval for the four learners that were good in nearly every run. */
export function WaitFigure() {
  const top = Math.max(...waits.map(w => w.high)) * 1.12, step = top > 2000 ? 1000 : top > 900 ? 500 : 200;
  return <Figure id="waits">
    <Canvas label={`Median number of real steps between the first arrival and the first good check, with intervals. ${waits.map(w => `${w.name}: ${w.middle} from ${w.low} to ${w.high}`).join('; ')}.`} height={waits.length * 34 + 36} max={300}>
      {E => { const x0 = 6, x1 = E - 10, xs = v => x0 + (v / top) * (x1 - x0), y1 = waits.length * 34 + 4; return <g>
        {waits.map((w, i) => { const y = 34 * i + 24, c = w.model ? ink.model : ink.real; return <g key={w.name}>
          <T x={x0} y={y - 11} a="start" c={c}>{w.name}</T><R x={xs(w.low)} y={y - 5} w={xs(w.high) - xs(w.low)} h={10} r={0} sw={1.4} c={c} fill={c} o={0.35} /><L plain c={ink.text} sw={2.4} p={[[xs(w.middle), y - 7], [xs(w.middle), y + 7]]} />
        </g>; })}
        <L plain c={ink.axis} p={[[x0, y1], [x1, y1]]} />
        {Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><Tc x={xs(v)} y={y1 + 14} hi={E} c={ink.muted}>{v.toLocaleString('en-US')}</Tc></g>)}
        <T x={x1} y={y1 + 27} a="end" c={ink.muted}>real steps</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'upright line: median', c: ink.text, line: true }, { name: 'box: 95% bootstrap interval, violet for the notebook, yellow for the pile', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function GateFigure() {
  const panel = (y, name, lines, note, c) => <g key={name}>
    <T x={4} y={y + 10} a="start" c={ink.text} b>{name}</T>
    <R x={4} y={y + 18} w={54} h={24} c={ink.line} fill={ink.fill} /><T x={31} y={y + 33.6} c={ink.text}>push</T>
    {lines.map(([text, dy, weight], i) => <g key={i}><L c={c} sw={weight} p={[[58, y + 30], [92, y + 30 + dy]]} /><T x={97} y={y + 33.6 + dy} a="start" c={ink.neutral}>{text}</T></g>)}
    <T x={4} y={y + 58} a="start" c={c}>{note}</T>
  </g>;
  return <Figure id="gate">
    <Canvas label="Three notebooks for a push that gave way 7 times in 10. Last seen: it gives way, always. Counts: through with 0.7, stays with 0.3. Average place: 0.7 of the way through the hedge, a place that does not exist." height={210} max={236}>
      {() => <g>
        {panel(2, 'last seen', [['through, always', 0, 2.6]], 'forgets the chance', ink.warn)}
        {panel(74, 'counts', [['through, 0.7', -8, 3], ['stays, 0.3', 9, 1.4]], 'keeps the chance', ink.model)}
        {panel(146, 'average place', [['0.7 inside a hedge', 0, 2.6]], 'no such place', ink.warn)}
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 4 */

const fan = Array.from({ length: 9 }, (_, j) => { let y = 0, slope = (j - 4) * 0.22; return Array.from({ length: 7 }, (_, i) => { if (i) { slope += 0.42 * Math.sin(2.1 * j + 1.7 * i); y += slope; } return [i, y]; }); });
export function FanFigure() {
  const kept = 6;
  return <Figure id="fan">
    <Canvas label="From the present state nine imagined plans spread out over six steps. One of them scores best. Only its first move is played; then a new fan starts from the state that was really reached." height={150} max={300}>
      {E => { const x = i => 16 + i * ((E - 40) / 6), y = v => 70 - 11 * v; return <g>
        {fan.map((p, j) => j !== kept && <L key={j} plain c={ink.model} sw={1.2} dash="4 3" p={p.map(([i, v]) => [x(i), Math.max(8, Math.min(128, y(v)))])} />)}
        <L plain c={ink.model} sw={3} p={fan[kept].map(([i, v]) => [x(i), Math.max(8, Math.min(128, y(v)))])} />
        <L c={ink.real} sw={3.6} p={fan[kept].slice(0, 2).map(([i, v]) => [x(i), y(v)])} />
        <Mark x={x(0)} y={y(0)} c={ink.real} size={5} />
        <T x={E - 4} y={145} a="end" c={ink.muted}>steps ahead</T><T x={4} y={145} a="start" c={ink.real}>now</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'imagined plans', c: ink.model, line: true, dash: '4 3' }, { name: 'the best of them', c: ink.model, line: true }, { name: 'the only move that is really made', c: ink.real, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function PlansFigure() {
  const worth = [10, 9, 8, 7], shown = [9, 9, 9, 11];
  return <Figure id="plans">
    <Canvas label="Four plans. True worth 10, 9, 8, 7. The model shows 9, 9, 9, 11. The fourth plan is chosen, because it is shown highest; it is truly the worst." height={156} max={280}>
      {E => { const w = (E - 12) / 4, y = v => 132 - 9.6 * v; return <g>
        {worth.map((v, i) => { const x = 6 + i * w, m = x + w / 2, chosen = i === 3; return <g key={i}>
          <R x={m - 15} y={y(v)} w={30} h={132 - y(v)} r={0} c={ink.real} fill={ink.real} o={0.3} /><T x={m} y={125} c={ink.text}>{v}</T>
          <L plain c={ink.model} sw={3.4} p={[[m - 21, y(shown[i])], [m + 21, y(shown[i])]]} /><T x={m} y={y(shown[i]) + (shown[i] < v ? 13 : -5)} c={ink.model} b>{shown[i]}</T>
          <T x={m} y={148} c={chosen ? ink.warn : ink.neutral} b={chosen}>{chosen ? 'chosen' : `plan ${i + 1}`}</T>
        </g>; })}
        <L plain c={ink.axis} p={[[4, 132], [E - 4, 132]]} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'true worth', shape: 'square', c: ink.real }, { name: 'what the model shows', c: ink.model, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

const cases = [['all inputs, speeds seen', 'circle', ink.model, false], ['all inputs, speeds never seen', 'circle', ink.model, true], ['push hidden, speeds seen', 'triangle', ink.warn, false], ['push hidden, speeds never seen', 'triangle', ink.warn, true]];
export function DoubtFigure() {
  const lo = Math.log10(0.0002), hi = Math.log10(0.6);
  return <Figure id="doubt">
    <Canvas label="Error of five networks against their disagreement, both on a logarithmic scale, ten seeds for each of four cases. With the push hidden, all points lie well above the line where error and disagreement are equal, also where the data are." height={236} max={300}>
      {E => { const x0 = 42, x1 = E - 8, y0 = 22, y1 = 200, xs = v => x0 + ((Math.log10(v) - lo) / (hi - lo)) * (x1 - x0), ys = v => y1 - ((Math.log10(v) - lo) / (hi - lo)) * (y1 - y0), ticks = [[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1']]; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={ticks} yTicks={ticks} xName="disagreement" yName="error of the mean" />
        <L plain c={ink.axis} sw={1.4} dash="4 3" p={[[xs(0.0002), ys(0.0002)], [xs(0.6), ys(0.6)]]} />
        {doubt.flatMap((row, i) => cases.map(([name, shape, c, hollow], k) => <Mark key={`${i}${name}`} x={xs(Math.max(0.00022, row[2 * k + 1]))} y={ys(Math.max(0.00022, row[2 * k]))} shape={shape} c={c} hollow={hollow} size={3.6} />))}
      </g>; }}
    </Canvas>
    <Key items={[...cases.map(([name, shape, c, hollow]) => ({ name, shape, c, hollow })), { name: 'error and disagreement equal', c: ink.axis, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ------------------------------------------------ section 9 */

export function PracticeFigure() {
  const { rounds, promised, received } = paperPractice, upto = rounds.findIndex(r => r === 100) + 1;
  return <Figure id="practice">
    <Canvas label="Practising with the false line. The promised value rises from 0.004 to 0.569 in 100 rounds. The received value reaches about 0.012 after 5 rounds and then falls to 0." height={200} max={300}>
      {E => { const x0 = 30, x1 = E - 8, xs = v => x0 + (Math.log2(1 + v) / Math.log2(101)) * (x1 - x0);
        const plot = (y0, y1, top, rows, c, ticks, name, xTicks) => { const ys = v => y1 - (v / top) * (y1 - y0); return <g key={name}><Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={ticks} xTicks={xTicks} xName={xTicks.length ? 'rounds on paper' : ''} yName={name} /><L plain c={c} sw={2.8} p={rows.slice(0, upto).map((v, i) => [xs(rounds[i]), ys(v)])} />{rows.slice(0, upto).map((v, i) => <Mark key={i} x={xs(rounds[i])} y={ys(v)} c={c} size={2.4} />)}</g>; };
        return <g>{plot(24, 80, 0.6, promised, ink.model, [[0, '0'], [0.5, '.5']], 'promised', [])}{plot(112, 168, 0.015, received, ink.real, [[0, '0'], [0.01, '.01']], 'received (scale 40 times finer)', [[0, '0'], [10, '10'], [100, '100', 'end']])}</g>; }}
    </Canvas>
  </Figure>;
}

export function LatentFigure() {
  const node = (x, y, w, text, c, dash) => <g key={`${x}${y}`}><R x={x} y={y} w={w} h={22} c={c} fill={ink.fill} sw={1.8} dash={dash} /><T x={x + w / 2} y={y + 14.6} c={ink.text}>{text}</T></g>;
  return <Figure id="latent">
    <Canvas label="A latent world model. Above: a real step. The picture and the memory give a code. Below: imagined steps. Memory and action give a guessed code, a reward and the chance to continue, and the guessed code goes back into the memory. No picture is needed." height={222} max={260}>
      {E => { const w = 66, g = (E - 3 * w - 8) / 2, x = i => 4 + i * (w + g); const go = (a, b, c = ink.line) => <L key={`${a}${b}`} p={[a, b]} c={c} sw={1.7} />; return <g>
        <T x={4} y={12} a="start" c={ink.real} b>a real step</T>
        {node(x(0), 22, w, 'picture', ink.real)}{node(x(1), 22, w, 'code', ink.model)}{node(x(2), 22, w, 'memory', ink.model)}
        {go([x(0) + w, 33], [x(1) - 1, 33])}{go([x(1) + w, 33], [x(2) - 1, 33])}
        <L c={ink.line} sw={1.7} p={[[x(2) + 48, 44], [x(2) + 48, 56], [x(1) + w / 2, 56], [x(1) + w / 2, 45]]} />
        <T x={4} y={84} a="start" c={ink.model} b>imagined steps</T>
        {node(x(0), 96, w, 'action', ink.value)}{node(x(1), 96, w, 'memory', ink.model)}{node(x(2), 96, w, 'code', ink.model, '4 3')}
        {go([x(0) + w, 107], [x(1) - 1, 107])}{go([x(1) + w, 107], [x(2) - 1, 107])}
        <L c={ink.line} sw={1.7} p={[[x(2) + w / 2, 118], [x(2) + w / 2, 130], [x(1) + 48, 130], [x(1) + 48, 119]]} />
        {node(x(0), 158, w, 'reward', ink.model, '4 3')}{node(x(1), 158, w, 'goes on?', ink.model, '4 3')}{node(x(2), 158, w, 'value', ink.value)}
        <L plain c={ink.line} sw={1.7} p={[[x(1) + 18, 118], [x(1) + 18, 143]]} /><L plain c={ink.line} sw={1.7} p={[[x(0) + w / 2, 143], [x(2) + w / 2, 143]]} />
        {[0, 1, 2].map(i => go([x(i) + w / 2, 143], [x(i) + w / 2, 157]))}
        <T x={4} y={200} a="start">solid frame: worked out</T><T x={4} y={215} a="start">dashed: guessed by the model</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 11 */

const arms = [['model', 'learned model', ink.model, undefined], ['sac', `SAC, ${race.updates} updates`, ink.other, '6 3']];
export function RaceFigure() {
  const bottom = -1600, plot = (E, top, key, max, ticks, name, title) => { const x0 = 44, x1 = E - 8, y0 = top + 22, y1 = top + 142, xs = v => x0 + (v / max) * (x1 - x0), ys = v => y1 - ((Math.max(v, bottom) - bottom) / -bottom) * (y1 - y0); return <g key={key}>
    <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [-200, ''], [-800, '−800'], [-1600, '−1,600']]} xTicks={ticks} xName={name} yName={title} />
    <L plain c={ink.real} sw={1.5} dash="2 3" p={[[x0, ys(-200)], [x1, ys(-200)]]} />
    {[...arms].reverse().flatMap(([arm, , c, dash]) => race[arm].map((run, i) => <L key={`${arm}${i}`} plain c={c} sw={1.3} dash={dash} p={run.checks.filter(q => key === 'steps' || q[2] <= max).map(q => [xs(key === 'steps' ? q[0] : q[2]), ys(q[1])])} />))}
  </g>; };
  return <Figure id="race">
    <Canvas label={`Mean return of every run, above against real steps, below against gradient steps. ${race.summary}`} height={352} max={300}>
      {E => <g>{plot(E, 0, 'steps', 2000, [[0, '0'], [1000, '1,000'], [2000, '2,000', 'end']], 'real steps', 'mean return')}{plot(E, 178, 'gradient', race.maxGradient, race.gradientTicks, 'gradient steps, the first 20,000', 'mean return')}</g>}
    </Canvas>
    <Key items={[...arms.map(([, name, c, dash]) => ({ name: `${name}, ten runs`, c, line: true, dash })), { name: 'the success number, −200', c: ink.real, line: true, dash: '2 3' }]} />
  </Figure>;
}
