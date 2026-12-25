import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './RshShared.jsx';
import { PLAN, RING, START, TV, cells, wander } from '../../../data/reward-shaping-model.js';
import { televisions } from '../../../data/reward-shaping-results.js';

/* Drawings of the reward shaping lesson. */

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

export const CELL = 18;
/** The house. `tint(s)` gives the strength of a cell's shade between 0 and 1. x is the left edge. */
export function House({ x, y = 2, tint, shade = ink.bonus, children }) {
  const at = s => [x + (cells[s][1] + 0.5) * CELL, y + (cells[s][0] + 0.5) * CELL];
  const [sx, sy] = at(START), [rx, ry] = at(RING), [tx, ty] = at(TV);
  return <g>
    {PLAN.flatMap((row, r) => [...row].map((ch, c) => ch === '#' && <R key={`${r}:${c}`} x={x + c * CELL} y={y + r * CELL} w={CELL} h={CELL} r={0} c={ink.wall} fill={ink.wall} sw={0.5} />))}
    {cells.map(([r, c], s) => <R key={s} x={x + c * CELL} y={y + r * CELL} w={CELL} h={CELL} r={0} c="#2b2824" fill={tint ? shade : ink.ground} o={tint ? tint(s) : 1} sw={0.8} />)}
    {children && children(at)}
    <T x={sx} y={sy + 3.6} c={ink.text} b>S</T>
    <C x={rx} y={ry} r={5} c={ink.real} fill="none" sw={3} />
    <R x={tx - 8} y={ty - 6.5} w={16} h={13} c={ink.tv} fill={ink.ground} /><T x={tx} y={ty + 3.6} c={ink.tv} b>TV</T>
  </g>;
}
export const houseKey = [{ name: 'the ring; S is the start, TV the television', shape: 'circle', c: ink.real, hollow: true }];

/* ------------------------------------------------ section 1 */

export function WanderFigure() {
  const visits = wander(), top = Math.max(...visits);
  return <Figure id="house">
    <Canvas label="Plan of the house: six rooms, three above and three below. The robot starts at S in the upper left room. The television stands in the lower left room, the ring lies in the lower right room. The shade shows where 100 random steps are spent: almost all of it lies in the two left rooms and the upper middle room." height={184} max={236}>
      {E => <House x={(E - 234) / 2} tint={s => 0.75 * Math.sqrt(visits[s] / top)} />}
    </Canvas>
    <Key items={[...houseKey, { name: 'darker violet: fewer visits in a random evening (the shade follows the square root of the number)', shape: 'square', c: ink.bonus }]} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function PacingFigure() {
  const panel = (x, title, paces, note) => <g key={title}>
    <T x={x + 50} y={11} c={ink.text}>{title}</T>
    {[0, 1, 2].flatMap(r => [0, 1, 2].map(c => <R key={`${r}${c}`} x={x + 5 + c * 30} y={20 + r * 30} w={30} h={30} r={0} c={ink.axis} fill={ink.ground} sw={1} />))}
    <C x={x + 80} y={95} r={8} c={ink.real} fill="none" sw={3.4} />
    {paces ? <><L c={ink.warn} sw={2.6} p={[[x + 45, 92], [x + 45, 65]]} /><L c={ink.warn} sw={2.6} p={[[x + 55, 65], [x + 55, 92]]} /></>
      : <L c={ink.real} sw={2.6} p={[[x + 50, 65], [x + 50, 95], [x + 70, 95]]} />}
    <T x={x + 50} y={126} c={paces ? ink.warn : ink.real}>{note}</T>
  </g>;
  return <Figure id="pacing">
    <Canvas label="The ring's room, drawn twice. With a payment of 0.10 the robot steps down and then right onto the ring. With a payment of 0.12 it steps down beside the ring, up again, down again, and never takes the ring." height={132} max={290}>
      {E => { const gap = (E - 200) / 3; return <g>{panel(gap, 'payment 0.10', false, 'takes the ring')}{panel(2 * gap + 100, 'payment 0.12', true, 'paces for ever')}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function EndsFigure() {
  const row = (E, y, name, last, note, c) => { const w = (E - 12) / 4, x = i => 6 + i * w, score = [0.2, 0.5, 0.7]; return <g key={name}>
    <T x={2} y={y} a="start" c={ink.text} b>{name}</T>
    <L plain c={ink.axis} p={[[4, y + 62], [E - 4, y + 62]]} />
    {[...score, last].map((v, i) => <g key={i}><R x={x(i) + 4} y={y + 62 - 44 * v} w={w - 8} h={Math.max(1.2, 44 * v)} r={0} c={i === 3 ? c : ink.bonus} fill={i === 3 ? c : ink.bonus} o={0.35} /></g>)}
    <T x={E - 4} y={y + 76} a="end" c={c}>{note}</T>
  </g>; };
  return <Figure id="ends">
    <Canvas label="Two evenings of four places. Bars show the score of each place: 0.2, 0.5, 0.7. In the first evening the fourth place is a real ending: its score is set to 0. In the second the evening is only cut there: the score of the place stays." height={184} max={300}>
      {E => <g>{row(E, 12, 'the evening ends', 0, 'score 0, value 0', ink.warn)}{row(E, 104, 'the evening is cut', 0.9, 'keep score and value', ink.learned)}</g>}
    </Canvas>
    <p className="rsh-caption-note">Each bar is one place on the robot’s way, from left to right; its height is the score Φ of that place. The last bar is where the evening stops.</p>
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function ReachFigure() {
  const row = (E, y, name, values, c) => { const w = Math.min(44, (E - 8) / 5), x = 4; return <g key={name}>
    <T x={x} y={y} a="start" c={ink.text}>{name}</T>
    {values.map((v, i) => <g key={i}><R x={x + i * w} y={y + 7} w={w} h={28} r={0} c={ink.line} fill={v ? c : ink.ground} o={v ? 0.1 + 0.35 * v ** 6 : 1} /><T x={x + (i + 0.5) * w} y={y + 25} c={v ? ink.text : ink.muted}>{v ? fixed(v, 2) : '0'}</T></g>)}
  </g>; };
  return <Figure id="reach">
    <Canvas label="A row of five places, the new door at the right end. Paid at the choice: only the place beside the door shows 1, the four others show 0. Paid in the reward, after five passes: 0.81, 0.86, 0.90, 0.95 and 1, so the first place already points to the door." height={102} max={236}>
      {E => <g>{row(E, 12, 'paid at the choice', [0, 0, 0, 0, 1], ink.bonus)}{row(E, 64, 'paid in the reward', [0.95 ** 4, 0.95 ** 3, 0.95 ** 2, 0.95, 1], ink.bonus)}</g>}
    </Canvas>
    <p className="rsh-caption-note">Each box is one place in a corridor; the unknown door is beyond the right end. The number is what the action “go right” gains there, after five passes with step size 1 and a bonus held at 1.</p>
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function WiringFigure() {
  const box = (x, y, w, text, trained) => <g key={text + x + y}><R x={x} y={y} w={w} h={20} c={trained ? ink.learned : ink.line} fill={ink.fill} sw={trained ? 2.2 : 1.4} dash={trained ? undefined : '4 3'} /><T x={x + w / 2} y={y + 13.6} c={ink.text}>{text}</T></g>;
  const arrow = (a, b) => <L key={`${a}${b}`} p={[a, b]} c={ink.line} />;
  const out = (E, y) => <><L plain c={ink.bonus} sw={2.6} p={[[E - 34, y + 10], [E - 34, y + 54]]} /><T x={E - 28} y={y + 36} a="start" c={ink.bonus} b>gap</T></>;
  return <Figure id="wiring">
    <Canvas label="Three ways to make a bonus. Forward guess: a trained network turns the picture and the action into a guess, which is compared with the next picture. ICM: the same, but both pictures first pass through learned features. RND: only the next picture is used; a trained copy is compared with a frozen random network." height={286} max={250}>
      {E => { const r = E - 38; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>forward guess</T>
        <T x={2} y={32} a="start">now, action</T>{arrow([76, 28.5], [92, 28.5])}{box(94, 18, r - 94, 'guess', true)}
        <T x={2} y={68} a="start">next</T>{arrow([32, 64.5], [r, 64.5])}{out(E, 18)}
        <T x={2} y={104} a="start" c={ink.text} b>ICM</T>
        <T x={2} y={125} a="start">now</T>{arrow([25, 121.5], [38, 121.5])}{box(40, 111, 50, 'feat', true)}{arrow([90, 121.5], [106, 121.5])}{box(108, 111, r - 108, 'guess', true)}
        <T x={99} y={106}>action</T>
        <T x={2} y={161} a="start">next</T>{arrow([31, 157.5], [38, 157.5])}{box(40, 147, 50, 'feat', true)}{arrow([90, 157.5], [r, 157.5])}{out(E, 111)}
        <T x={2} y={198} a="start" c={ink.text} b>RND</T>
        <T x={2} y={237} a="start">next</T>{arrow([32, 229], [48, 215.5])}{arrow([32, 237], [48, 251.5])}
        {box(50, 205, r - 50, 'copy', true)}{box(50, 241, r - 50, 'frozen, random', false)}{out(E, 205)}
        <T x={2} y={278} a="start" c={ink.muted}>the gap is the bonus</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'trained network', shape: 'square', c: ink.learned, hollow: true }, { name: 'dashed frame: never trained', line: true, dash: '4 3', c: ink.line }, { name: '“now” and “next”: the observation before and after the step; “feat”: learned features', shape: 'diamond', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

const names = { none: 'no bonus', count: 'count of cell', forward: 'forward guess', icm: 'ICM', rnd: 'RND' };
const sets = [['off', 'no television'], ['fresh', 'fresh pictures'], ['few', 'few pictures'], ['remote', 'a remote']];
export function TelevisionFigure() {
  return <Figure id="television">
    {sets.map(([kind, title]) => <Canvas key={kind} label={`${title}: share of the last 5,000 steps in the television room, median of 20 runs. ${Object.entries(names).map(([k, n]) => `${n} ${Math.round(100 * televisions[k][kind].median)}%`).join(', ')}.`} height={kind === 'remote' ? 152 : 122} max={330}>
      {E => { const x0 = 88, x1 = E - 36, xs = v => x0 + v * (x1 - x0); return <g>
        <T x={2} y={11} a="start" c={ink.text} b>{title}</T>
        <L plain c={ink.muted} dash="3 3" sw={1.2} p={[[xs(0.121), 18], [xs(0.121), 118]]} />
        {Object.entries(names).map(([k, n], i) => { const y = 27 + i * 20, row = televisions[k][kind]; return <g key={k}>
          <T x={x0 - 6} y={y + 3.5} a="end">{n}</T><L plain c={ink.wall} sw={1} p={[[x0, y], [x1, y]]} />
          {row.runs.map((v, j) => <Mark key={j} x={xs(v)} y={y + ((j % 5) - 2) * 1.6} size={1.7} shape="circle" c={ink.tv} hollow />)}
          <L plain c={ink.text} sw={2.8} p={[[xs(row.median), y - 7], [xs(row.median), y + 7]]} />
          <T x={E - 2} y={y + 3.5} a="end" c={ink.text}>{Math.round(100 * row.median)}%</T></g>; })}
        {kind === 'remote' && <g>{[[0, '0'], [0.5, '50%'], [1, '100%']].map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), 118], [xs(v), 122]]} /><T x={xs(v)} y={133} c={ink.muted}>{text}</T></g>)}<T x={x1} y={147} a="end" c={ink.muted}>share of steps in the TV room</T></g>}
      </g>; }}
    </Canvas>)}
    <Key items={[{ name: 'one run', shape: 'circle', c: ink.tv, hollow: true }, { name: 'median of 20 runs, printed at the right', line: true, c: ink.text }, { name: 'dashed: 12.1%, the share of a robot that moves at random', line: true, dash: '3 3', c: ink.muted }]} />
  </Figure>;
}

/* ------------------------------------------------ section 9 */

export function StreamsFigure() {
  return <Figure id="streams">
    <Canvas label="Two evenings in a row with a fall between them. The stream of real reward stops at the fall and starts again. The stream of bonus runs on through the fall into the next evening." height={124} max={300}>
      {E => { const m = E * 0.52; return <g>
        <T x={(m + 4) / 2} y={11}>evening 1</T><T x={(m + E) / 2} y={11}>evening 2</T>
        <L plain c={ink.warn} dash="4 3" sw={1.6} p={[[m, 16], [m, 100]]} /><T x={m} y={116} c={ink.warn}>a fall ends it</T>
        <T x={2} y={32} a="start" c={ink.real}>real reward</T><L c={ink.real} sw={3} p={[[4, 44], [m - 6, 44]]} /><L plain c={ink.real} sw={3} p={[[m - 5, 37], [m - 5, 51]]} /><L c={ink.real} sw={3} p={[[m + 8, 44], [E - 4, 44]]} />
        <T x={2} y={72} a="start" c={ink.bonus}>bonus</T><L c={ink.bonus} sw={3} p={[[4, 84], [E - 4, 84]]} />
      </g>; }}
    </Canvas>
  </Figure>;
}
