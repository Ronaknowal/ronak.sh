import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, signed } from './SplShared.jsx';
import { CIRCLE, PLANS, WIN, expected, planName, play, population, split, tableOf, worlds } from '../../../data/self-play-model.js';
import { armNames, armOrder, exactMedians, finalGaps, leagueCurves, psroTrace } from '../../../data/self-play-results.js';

/* Drawings of the self-play lesson. */

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 6} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}
const Box = ({ x, y, w, h, c = ink.line, dash, children }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} dash={dash} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={c === ink.line ? ink.text : c}>{children}</T></g>;
/** n scouts in a row around x. */
const Scouts = ({ x, y, n, c }) => <g>{Array.from({ length: n }, (_, k) => <C key={k} x={x + (k - (n - 1) / 2) * 11} y={y} r={4} c={c} fill={c} />)}{n === 0 && <T x={x} y={y + 3.6} c={ink.muted}>none</T>}</g>;

/* ------------------------------------------------ opening and section 1 */

export function DayFigure() {
  const ours = [3, 2, 0], theirs = [2, 1, 2], posts = ['boathouse', 'old oak', 'stone ring'];
  return <Figure id="day">
    <Canvas label="One Saturday. Our camp sends 3, 2 and 0 scouts to the boathouse, the old oak and the stone ring. The other camp sends 2, 1 and 2. We take the boathouse and the oak, they take the ring, so the day is ours." height={128} max={280}>
      {E => { const w = (E - 6) / 3; return <g>
        {posts.map((post, k) => { const x = 3 + (k + 0.5) * w, won = ours[k] > theirs[k]; return <g key={post}>
          <R x={x - w / 2 + 3} y={2} w={w - 6} h={106} c={won ? ink.ours : ink.theirs} dash={won ? undefined : '5 4'} />
          <Scouts x={x} y={20} n={ours[k]} c={ink.ours} /><T x={x} y={58} c={ink.text}>{post}</T><Scouts x={x} y={90} n={theirs[k]} c={ink.theirs} />
          <T x={x} y={122} c={won ? ink.ours : ink.theirs}>{won ? 'ours' : 'theirs'}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'our scouts, plan 3‑2‑0', shape: 'circle', c: ink.ours }, { name: 'their scouts, plan 2‑1‑2', shape: 'circle', c: ink.theirs }]} />
  </Figure>;
}

export function EveningsFigure() {
  const evenings = [[3, 2, 0], [1, 3, 1], [2, 1, 2], [3, 2, 0]];
  return <Figure id="evenings">
    <Canvas label="Four evenings. The plans are 3-2-0, 1-3-1, 2-1-2 and again 3-2-0. Each beats the plan of the evening before. The first and the fourth plan are the same." height={110} max={290}>
      {E => { const w = E / 4; return <g>{evenings.map((p, k) => { const x = (k + 0.5) * w, same = k % 3 === 0; return <g key={k}>
        <T x={x} y={10} c={ink.muted}>{E < 300 && k ? String(k + 1) : `evening ${k + 1}`}</T>
        <R x={x - 21} y={17} w={42} h={50} c={same ? ink.ours : ink.line} sw={same ? 2.4 : 1.4} />
        {p.map((n, i) => <g key={i}>{Array.from({ length: n }, (_, j) => <C key={j} x={x + (i - 1) * 12} y={59 - j * 11} r={3.6} c={ink.ours} fill={ink.ours} />)}</g>)}
        <T x={x} y={81} c={same ? ink.ours : ink.text} b={same}>{planName(p)}</T>
        {k > 0 && <><L c={ink.text} head={4.5} p={[[x - 16, 92], [x - w + 16, 92]]} /><T x={x - w / 2} y={103} c={ink.neutral}>beats</T></>}
      </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

const past = play(worlds.circle.win, 60, 'all');
export function TriangleFigure() {
  const c = [0, 0, 0], path = past.used.map(j => { c[j]++; const n = c[0] + c[1] + c[2]; return c.map(v => v / n); });
  return <Figure id="triangle">
    <Canvas label="A triangle with one plan at each corner. The average of all plans used so far starts at the corner 3-2-0 and turns inwards round the middle in smaller and smaller loops over 60 rounds. The newest plan is always one of the corners." height={214} max={260}>
      {E => { const m = E / 2, top = 20, low = 188, half = Math.min(92, m - 24), corner = [[m, top], [m + half, low], [m - half, low]], at = v => [0, 1].map(k => v.reduce((s, x, i) => s + x * corner[i][k], 0)); return <g>
        <L plain close c={ink.line} p={corner} />
        <L plain c={ink.pool} sw={2.2} p={path.map(at)} />
        {corner.map(([x, y], k) => <g key={k}><Mark x={x} y={y} shape="square" c={ink.ours} /><T x={x} y={k ? y + 19 : y - 9} c={ink.ours}>{planName(CIRCLE[k])}</T></g>)}
        <Mark x={at([1 / 3, 1 / 3, 1 / 3])[0]} y={at([1 / 3, 1 / 3, 1 / 3])[1]} shape="cross" c={ink.text} size={4.5} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'average of all plans so far, rounds 1 to 60', line: true, c: ink.pool }, { name: 'the newest plan is always at a corner', shape: 'square', c: ink.ours }, { name: 'one third each: no plan beats this mix', shape: 'cross', c: ink.text }]} />
  </Figure>;
}

export function GapPlot({ last, average, scale = 1, now, max = 60 }) {
  return E => { const x0 = 32, x1 = E - 8, y0 = 24, y1 = 124, xs = v => x0 + (v - 1) / (max - 1) * (x1 - x0), ys = v => y1 - v / scale * (y1 - y0); return <g>
    <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [scale / 2, fixed(scale / 2, scale / 2 % 1 ? 1 : 0)], [scale, fixed(scale, 0)]]} xTicks={[[1, '1'], [20, '20'], [40, '40'], [60, '60', 'end']]} xName="evening" yName="gap to the best answer" />
    <L plain c={ink.ours} sw={2} dash="5 4" p={last.map((v, k) => [xs(k + 1), ys(v)])} />
    <L plain c={ink.pool} sw={2.4} p={average.map((v, k) => [xs(k + 1), ys(v)])} />
    {now && <><Mark x={xs(now)} y={ys(last[now - 1])} shape="square" c={ink.ours} size={4.4} /><Mark x={xs(now)} y={ys(average[now - 1])} c={ink.pool} size={4.6} /></>}
  </g>; };
}
export function GapFigure() {
  return <Figure id="gap">
    <Canvas label="Gap against evenings when each new plan answers all old ones. The newest plan stays at 1. The average falls from 1 to 0.111 at evening 9, jumps to 0.2 at evening 10, and goes on falling with smaller jumps to 0.067 at evening 60." height={154} max={290}>
      {GapPlot({ last: past.last, average: past.average })}
    </Canvas>
    <Key items={[{ name: 'the newest plan', line: true, dash: '5 4', c: ink.ours }, { name: 'the average of all plans so far', line: true, c: ink.pool }]} />
  </Figure>;
}

/* ------------------------------------------------ sections 3 and 4 */

export function EloFigure() {
  const r = [1200, 1200, 1200], line = [[...r]];
  for (let g = 0; g < 9; g++) { const a = g % 3, b = (g + 1) % 3, change = 32 * (1 - expected(r[a], r[b])); r[a] += change; r[b] -= change; line.push([...r]); }
  const look = [[ink.ours, undefined], [ink.theirs, '7 4'], [ink.pool, '2 4']];
  return <Figure id="elo">
    <Canvas label="Ratings of the three plans over nine games in which each beats the next. They move between about 1183 and 1216 and come together again after every third game, near 1200." height={156} max={290}>
      {E => { const x0 = 40, x1 = E - 8, y0 = 24, y1 = 126, xs = v => x0 + v / 9 * (x1 - x0), ys = v => y1 - (v - 1180) / 40 * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[1180, '1180'], [1200, '1200'], [1220, '1220']]} xTicks={[[0, '0'], [3, '3'], [6, '6'], [9, '9', 'end']]} xName="games played" yName="rating" />
        {look.map(([c, dash], k) => <L key={k} plain c={c} dash={dash} sw={2.4} p={line.map((v, g) => [xs(g), ys(v[k])])} />)}
      </g>; }}
    </Canvas>
    <Key items={look.map(([c, dash], k) => ({ name: planName(CIRCLE[k]), line: true, c, dash }))} />
  </Figure>;
}

const four = [...CIRCLE, [5, 0, 0]], fourWin = tableOf(four), parts = split(fourWin);
export function SplitFigure() {
  const grids = [['average result, row against column', fourWin, ink.text], ['= the part that ranks', parts.ranks, ink.ours], ['+ the part that circles', parts.circles, ink.theirs]];
  return <Figure id="split">
    <Canvas label="Three tables of four plans. The results are the sum of two tables. The first holds the difference of the row averages 0, 0.25, 0.25 and minus 0.5. The second holds what is left; each of its rows adds to 0." height={306} max={260}>
      {E => { const left = 40, w = (E - left - 2) / 4; return <g>{grids.map(([title, grid, c], g) => { const y = g * 103; return <g key={title}>
        <T x={2} y={y + 11} a="start" c={c} b>{title}</T>
        {four.map((p, k) => <g key={k}><T x={left - 5} y={y + 41 + k * 17} a="end" c={ink.neutral}>{planName(p)}</T><T x={left + (k + 0.5) * w} y={y + 25} c={ink.muted}>{planName(p)}</T></g>)}
        {grid.flatMap((r, i) => r.map((v, j) => <g key={`${i}${j}`}><R x={left + j * w} y={y + 29} w={w} h={0} r={0} sw={0} /><R x={left + j * w} y={y + 29 + i * 17} w={w} h={17} r={0} c={ink.axis} sw={0.8} fill={c} o={Math.min(0.3, Math.abs(v) * 0.24)} /><T x={left + (j + 0.5) * w} y={y + 41 + i * 17} c={ink.text}>{v === 0 ? '0' : g ? signed(v, 2) : signed(v, 0)}</T></g>))}
      </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ sections 5 and 6 */

export function PoolsFigure() {
  const rows = [['the present self', k => (k === 9 ? 1 : 0)], ['the later half', k => (k >= 5 ? 0.2 : 0)], ['every old self', () => 0.1], ['a chosen mix', k => [0, 0, 0.35, 0, 0, 0.25, 0, 0, 0.4, 0][k]]];
  return <Figure id="pools">
    <Canvas label="Ten saved selves from the oldest to the newest. Four ways to choose the next opponent: always the newest; one of the newest five; one of all ten; or a mix that was computed, here with weight on three of them." height={214} max={270}>
      {E => { const w = (E - 8) / 10; return <g>{rows.map(([title, share], r) => { const y = r * 49; return <g key={title}>
        <T x={4} y={y + 11} a="start" c={ink.text}>{title}</T>
        {Array.from({ length: 10 }, (_, k) => { const h = 24 * Math.sqrt(share(k)); return <g key={k}><R x={6 + k * w} y={y + 40 - h} w={w - 4} h={Math.max(h, 0.6)} r={0} c={ink.pool} fill={ink.pool} o={0.5} sw={h ? 1.4 : 0.8} /></g>; })}
      </g>; })}<L plain c={ink.axis} p={[[4, 191], [E - 4, 191]]} /><T x={4} y={207} a="start" c={ink.muted}>oldest self</T><T x={E - 4} y={207} a="end" c={ink.muted}>newest self</T></g>; }}
    </Canvas>
    <p className="spl-caption-note">One column for each saved self. The taller the bar, the more often this self is the opponent (height drawn as the square root, so that small shares stay visible).</p>
  </Figure>;
}

export function PsroFigure() {
  const n = psroTrace.length;
  return <Figure id="psro">
    <Canvas label={`True gap for each size of the population: ${psroTrace.map((s, k) => `${k + 1} plans ${fixed(s.gap, 3)}`).join(', ')}. The gap inside the population is 0 at every size.`} height={156} max={290}>
      {E => { const x0 = 32, x1 = E - 10, y0 = 24, y1 = 126, xs = v => x0 + (v - 1) / (n - 1) * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xTicks={[[1, '1'], [Math.round(n / 2), String(Math.round(n / 2))], [n, String(n), 'end']]} xName="plans in the population" yName="gap of its balanced mix" />
        <L plain c={ink.theirs} sw={2.4} dash="6 4" p={[[xs(1), y1], [xs(n), y1]]} />
        <L plain c={ink.pool} sw={2.4} p={psroTrace.map((s, k) => [xs(k + 1), ys(s.gap)])} />{psroTrace.map((s, k) => <Mark key={k} x={xs(k + 1)} y={ys(s.gap)} c={ink.pool} size={3.6} />)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'true gap: best answer among all 21 plans', line: true, c: ink.pool }, { name: 'gap inside: best answer from the population', line: true, dash: '6 4', c: ink.theirs }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

/** All 21 plans on a triangle; neighbours differ by one scout. */
export function Board({ E, main, path = [], beats = [] }) {
  const m = E / 2, dx = Math.min(42, (E - 24) / 5), dy = 33, top = 26;
  const at = i => { const [a, , c] = PLANS[i], row = 5 - a; return [m + (c - row / 2) * dx, top + row * dy]; };
  const near = PLANS.flatMap((p, i) => PLANS.flatMap((q, j) => (j > i && p.reduce((s, v, k) => s + Math.abs(v - q[k]), 0) === 2 ? [[i, j]] : [])));
  return <g>
    {near.map(([i, j]) => <L key={`${i}-${j}`} plain c="#3d3932" sw={1.2} p={[at(i), at(j)]} />)}
    {PLANS.map((p, i) => { const [x, y] = at(i); return <g key={i}>{beats.includes(i) ? <Mark x={x} y={y} shape="square" c={ink.warn} size={5} hollow /> : <C x={x} y={y} r={3.4} c={ink.line} />}</g>; })}
    {path.slice(1).map((j, k) => { const [x0, y0] = at(path[k]), [x1, y1] = at(j), d = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / d, (y1 - y0) / d]; return <L key={k} c={ink.theirs} sw={2.6} p={[[x0 + u[0] * 6, y0 + u[1] * 6], [x1 - u[0] * 7, y1 - u[1] * 7]]} />; })}
    {path.length > 0 && <Mark x={at(path[0])[0]} y={at(path[0])[1]} c={ink.theirs} size={5} />}
    <Mark x={at(main)[0]} y={at(main)[1]} shape="diamond" c={ink.ours} size={5.6} />
    <T x={m} y={13} c={ink.neutral}>5-0-0</T><T x={at(15)[0] - 8} y={top + 5 * dy + 19} a="start" c={ink.neutral}>0-5-0</T><T x={at(20)[0] + 8} y={top + 5 * dy + 19} a="end" c={ink.neutral}>0-0-5</T>
  </g>;
}
export const boardKey = [{ name: 'main player’s plan', shape: 'diamond', c: ink.ours }, { name: 'exploiter: start and moves', shape: 'circle', c: ink.theirs }, { name: 'plans that beat the main player', shape: 'square', c: ink.warn, hollow: true }];
export function BoardFigure() {
  const main = PLANS.findIndex(p => planName(p) === '2-2-1');
  return <Figure id="board">
    <Canvas label="All 21 plans as points of a triangle, with lines between plans that differ by one scout. The main player stands at 2-2-1. Two plans beat it, 3-0-2 and 0-3-2, and neither is next to it. The exploiter starts at 5-0-0 and walks over 4-0-1 to 3-0-2." height={214} max={260}>
      {E => <Board E={E} main={main} path={[0, 2, 5]} beats={PLANS.flatMap((_, i) => (WIN[i][main] > 0 ? [i] : []))} />}
    </Canvas>
    <Key items={boardKey} />
  </Figure>;
}

export function LeagueFigure() {
  return <Figure id="league">
    <Canvas label="A league. The main player plays itself and the pool of frozen copies. The main exploiter plays only the main player. The league exploiter plays the pool. Frozen copies of all three go into the pool. The two exploiters start afresh from time to time." height={202} max={280}>
      {E => { const w = 74, a = 2, b = E - w - 2, m = E / 2; return <g>
        <Box x={m - 40} y={4} w={80} h={30} c={ink.ours}>main player</Box><L c={ink.text} sw={2} p={[[m + 41, 11], [m + 58, 11], [m + 58, 27], [m + 42, 27]]} />
        <Box x={a} y={78} w={w + 16} h={34} c={ink.theirs}> </Box><T x={a + (w + 16) / 2} y={92} c={ink.theirs}>main</T><T x={a + (w + 16) / 2} y={105} c={ink.theirs}>exploiter</T>
        <Box x={b - 16} y={78} w={w + 16} h={34} c={ink.theirs}> </Box><T x={b - 16 + (w + 16) / 2} y={92} c={ink.theirs}>league</T><T x={b - 16 + (w + 16) / 2} y={105} c={ink.theirs}>exploiter</T>
        <R x={a} y={168} w={E - 4} h={30} c={ink.pool} fill={ink.fill} /><T x={m} y={187} c={ink.pool}>pool of frozen copies</T>
        <L c={ink.text} sw={2} p={[[a + 45, 77], [m - 41, 27]]} />
        <L c={ink.text} sw={2} p={[[m, 35], [m, 167]]} /><L c={ink.text} sw={2} p={[[b + 28, 113], [b + 28, 167]]} />
        <L c={ink.pool} sw={1.6} dash="4 3" p={[[a + 20, 113], [a + 20, 167]]} /><L c={ink.pool} sw={1.6} dash="4 3" p={[[b + 50, 113], [b + 50, 167]]} /><L c={ink.pool} sw={1.6} dash="4 3" p={[[m + 14, 35], [m + 14, 167]]} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'plays against', line: true, c: ink.text }, { name: 'leaves a frozen copy', line: true, dash: '4 3', c: ink.pool }]} />
    <p className="spl-caption-note">Both exploiters start afresh from time to time.</p>
  </Figure>;
}

export function RaceFigure() {
  const look = { 'main player only': [ink.ours, undefined], 'with a main exploiter': [ink.theirs, '2 3'], 'with a league exploiter': [ink.pool, undefined], 'with both': [ink.text, '7 4'] };
  return <Figure id="race">
    <Canvas label={`Share of runs whose pool has no hole left, against climbs. After 60 climbs: ${Object.keys(look).map(k => `${k} ${fixed(100 * leagueCurves[k].at(-1), 1)} percent`).join(', ')}.`} height={156} max={290}>
      {E => { const x0 = 38, x1 = E - 8, y0 = 24, y1 = 126, xs = v => x0 + v / 60 * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xTicks={[[0, '0'], [20, '20'], [40, '40'], [60, '60', 'end']]} xName="climbs, all players together" yName="runs with a gap of 0" />
        {Object.entries(look).map(([k, [c, dash]]) => <L key={k} plain c={c} dash={dash} sw={2.4} p={[[xs(0), ys(0)], ...leagueCurves[k].map((v, t) => [xs(t + 1), ys(v)])]} />)}
      </g>; }}
    </Canvas>
    <Key items={Object.entries(look).map(([name, [c, dash]]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

export function RunsFigure() {
  const all = armOrder.flatMap(k => finalGaps[k]), top = Math.max(0.35, Math.ceil(Math.max(...all) * 20) / 20);
  return <Figure id="runs">
    <Canvas label={`Gap of the average self for 100 runs of each of six programs. ${armOrder.map(k => `${armNames[k]}: ${fixed(Math.min(...finalGaps[k]), 3)} to ${fixed(Math.max(...finalGaps[k]), 3)}`).join('; ')}. The line of success is at 0.15, the even draw at 0.286.`} height={armOrder.length * 37 + 34} max={290}>
      {E => { const x0 = 6, x1 = E - 8, xs = v => x0 + v / top * (x1 - x0), low = armOrder.length * 37; return <g>
        {armOrder.map((k, i) => { const y = i * 37; return <g key={k}><T x={x0} y={y + 10} a="start" c={ink.text}>{armNames[k]}</T>
          <L plain c={ink.text} dash="4 3" p={[[xs(0.2857), y + 14], [xs(0.2857), y + 34]]} />
          <L plain c={ink.warn} p={[[xs(0.15), y + 14], [xs(0.15), y + 34]]} />
          {finalGaps[k].map((v, j) => <C key={j} x={xs(v)} y={y + 24 + ((j * 7) % 11 - 5) * 1.3} r={1.7} c={k.startsWith('fresh') ? ink.ours : ink.theirs} fill={k.startsWith('fresh') ? ink.ours : ink.theirs} sw={0.6} />)}
          <Mark x={xs(exactMedians[k.split('-')[1]])} y={y + 24} shape="triangle" c={ink.text} size={4.4} hollow />
        </g>; })}
        <L plain c={ink.axis} p={[[x0, low], [x1, low]]} />{[0, 0.1, 0.2, 0.3].map(v => <g key={v}><L plain c={ink.axis} p={[[xs(v), low], [xs(v), low + 3]]} /><T x={xs(v) + (v ? 0 : -3)} y={low + 14} a={v ? 'middle' : 'start'} c={ink.muted}>{String(v)}</T></g>)}
        <T x={x1} y={low + 28} a="end" c={ink.muted}>gap of the average self</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'one run, fresh start', shape: 'circle', c: ink.ours }, { name: 'one run, weights carried on', shape: 'circle', c: ink.theirs }, { name: 'the exact game with random ties, median', shape: 'triangle', c: ink.text, hollow: true }, { name: 'success: 0.15 or less', line: true, c: ink.warn }, { name: 'the even draw, 0.286', line: true, dash: '4 3', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------ section 9 */

/** Step size of every learner over time; the history of the winner is thick, copies are thin uprights. */
export function LanesPlot({ result }) {
  return E => { const x0 = 50, x1 = E - 8, y0 = 24, y1 = 144, xs = t => x0 + t / 200 * (x1 - x0), ys = s => y1 - (Math.log10(Math.max(1e-4, Math.min(1, s))) + 4) / 4 * (y1 - y0); const thin = rows => rows.filter((_, k) => k % 5 === 0 || k === rows.length - 1); return <g>
    <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0.0001, '0.0001'], [0.01, '0.01'], [1, '1']]} xTicks={[[0, '0'], [100, '100'], [200, '200', 'end']]} xName="steps" yName="step size of each learner" />
    {result.seen.map((row, i) => <L key={i} plain c={ink.muted} sw={1.1} p={row.flatMap((s, t) => (t === 0 || s !== row[t - 1] ? [...(t ? [[xs(t), ys(row[t - 1])]] : []), [xs(t), ys(s)]] : t === 199 ? [[xs(200), ys(s)]] : []))} />)}
    <L plain c={ink.ours} sw={3} p={thin(result.schedule.map((s, t) => [xs(t), ys(s)]))} />
    <Mark x={xs(200)} y={ys(result.schedule.at(-1))} shape="diamond" c={ink.ours} size={4.6} />
  </g>; };
}
const shown = population('change', 8, 10, 3);
export function LanesFigure() {
  return <Figure id="lanes">
    <Canvas label={`Step sizes of eight learners over 200 steps in one draw. They begin spread between 0.001 and 1. At each copy a lane jumps to the value of a better learner and changes a little. At the end all lanes lie close together. The history behind the winner is drawn thick, from ${fixed(shown.schedule[0], 3)} to ${fixed(shown.schedule.at(-1), 3)}.`} height={174} max={290}>
      {LanesPlot({ result: shown })}
    </Canvas>
    <Key items={[{ name: 'one learner', line: true, c: ink.muted }, { name: 'the history behind the winner', line: true, c: ink.ours }]} />
  </Figure>;
}
