import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MarShared.jsx';
import { ACTS, DARK, averages, circling } from '../../../data/marl-model.js';
import { armNames, armOrder, finalReturns, crossTables, HAND_RULE } from '../../../data/marl-results.js';

/* Drawings of the multi-agent lesson. */

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 9} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

export function Hand({ x, y, who, r = 9 }) {
  const c = who === 'M' ? ink.mira : ink.joss;
  return <g><C x={x} y={y} r={r} c={c} fill={ink.ground} sw={2} /><T x={x} y={y + 3.6} c={c} b>{who}</T></g>;
}
const Box = ({ x, y, w, h, c = ink.line, dash, children }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.ground} dash={dash} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={c === ink.line ? ink.text : c}>{children}</T></g>;

/* ------------------------------------------------ opening */

export function StageFigure() {
  return <Figure id="stage">
    <Canvas label="The dark stage from above. Mira, M, waits in the left wing and Joss, J, in the right wing. Between them stand the long backdrop, a wagon and three stools." height={108} max={280}>
      {E => { const a = 34, b = E - 34, m = E / 2; return <g>
        <R x={a} y={4} w={b - a} h={100} c={ink.wall} fill={ink.fill} />
        <R x={m - 50} y={12} w={100} h={9} c={ink.text} fill={ink.wall} /><T x={m} y={34}>backdrop</T>
        <R x={m - 44} y={50} w={30} h={18} c={ink.text} fill={ink.wall} /><T x={m - 29} y={82}>wagon</T>
        {[0, 1, 2].map(i => <R key={i} x={m + 12 + i * 12} y={56} w={8} h={8} c={ink.text} fill={ink.wall} />)}<T x={m + 28} y={82}>stools</T>
        <Hand x={16} y={54} who="M" /><Hand x={E - 16} y={54} who="J" />
        <T x={a + 3} y={99} a="start" c={ink.muted}>left wing</T><T x={b - 3} y={99} a="end" c={ink.muted}>right wing</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 1 */

export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="Above: Mira and Joss each send an act to the world, and the world sends each a reward. Below: the same picture with a dashed frame around the world and Joss together. For Mira this frame is the world she faces." height={236} max={250}>
      {E => { const m = E / 2, pair = (y, framed) => <g key={y}>
        {framed && <R x={m - 28} y={y - 30} w={E - m + 27} h={92} c={ink.mira} dash="5 4" />}
        <Box x={m - 22} y={y - 14} w={44} h={60}>world</Box>
        <Hand x={14} y={y + 16} who="M" r={11} /><Hand x={E - 19} y={y + 16} who="J" r={11} />
        <L c={ink.mira} p={[[28, y + 6], [m - 23, y + 6]]} /><L c={ink.mira} p={[[m - 23, y + 28], [28, y + 28]]} />
        <L c={ink.joss} p={[[E - 33, y + 6], [m + 23, y + 6]]} /><L c={ink.joss} p={[[m + 23, y + 28], [E - 33, y + 28]]} />
        <T x={(28 + m - 23) / 2} y={y} c={ink.mira}>act</T><T x={(E - 33 + m + 23) / 2} y={y} c={ink.joss}>act</T>
        <T x={(28 + m - 26) / 2} y={y + 42} c={ink.mira}>reward</T><T x={(E - 33 + m + 23) / 2} y={y + 42} c={ink.joss}>reward</T>
      </g>; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>Two learners, one world</T>{pair(38, false)}
        <T x={2} y={118} a="start" c={ink.text} b>What Mira faces</T>{pair(162, true)}
      </g>; }}
    </Canvas>
  </Figure>;
}

export function RopeFigure() {
  return <Figure id="rope">
    <Canvas label="Mira lifts the free rope. With a Joss who lifts 9 times in 10, it stays free with chance 0.9 and she earns 9 on average. With a Joss who lifts 1 time in 10, it stays free with chance 0.1 and she earns 1." height={104} max={290}>
      {E => { const w = E - 8, row = (y, p, title, note) => <g key={y}>
        <T x={4} y={y} a="start" c={ink.joss}>{title}</T>
        <R x={4} y={y + 6} w={w * p} h={16} r={0} c={ink.team} fill={ink.team} o={0.45} /><R x={4 + w * p} y={y + 6} w={w * (1 - p)} h={16} r={0} c={ink.team} />
        <T x={4} y={y + 36} a="start" c={ink.neutral}>{note}</T></g>;
      return <g>{row(11, 0.9, 'Joss lifts 9 times in 10', 'stays free 0.9, reward 9')}{row(64, 0.1, 'Joss lifts 1 time in 10', 'stays free 0.1, reward 1')}</g>; }}
    </Canvas>
    <Key items={[{ name: 'filled: chance that the rope stays free after Mira lifts', shape: 'square', c: ink.team }, { name: 'empty: chance that it tangles', shape: 'square', c: ink.team, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

/** The dark change as a grid; `mark` gives an outline colour per cell; children(at) draws on top. */
export function DarkTable({ E, top = 0, mark = () => null, children }) {
  const left = 62, w = (E - left - 4) / 3, h = 38, y0 = top + 26;
  const at = (i, j) => [left + (j + 0.5) * w, y0 + (i + 0.5) * h];
  const short = w < 56 ? ['backdr.', 'wagon', 'stool'] : ACTS;
  return <g>
    {ACTS.map((name, i) => <g key={name}><T x={left - 5} y={y0 + (i + 0.5) * h + 3.6} a="end" c={ink.mira}>{name}</T><T x={left + (i + 0.5) * w} y={y0 - 6} c={ink.joss}>{short[i]}</T></g>)}
    {DARK.flatMap((r, i) => r.map((v, j) => <R key={`${i}${j}`} x={left + j * w} y={y0 + i * h} w={w} h={h} r={0} c={ink.wall} fill={ink.fill} />))}
    {DARK.flatMap((r, i) => r.map((v, j) => { const c = mark(i, j); return <g key={`m${i}${j}`}>{c && <R x={left + j * w + 2} y={y0 + i * h + 2} w={w - 4} h={h - 4} c={c} sw={2.4} />}<T x={at(i, j)[0]} y={at(i, j)[1] + 3.6} c={ink.text}>{fixed(v, 0)}</T></g>; }))}
    {children && children(at, w, h)}
  </g>;
}

export function ArrowsFigure() {
  const up = j => DARK.map(r => r[j]).indexOf(Math.max(...DARK.map(r => r[j]))), across = i => DARK[i].indexOf(Math.max(...DARK[i]));
  return <Figure id="arrows">
    <Canvas label="The table of the dark change. In each cell an amber arrow shows which way Mira would move if she could change alone, and a blue arrow which way Joss would. Two cells have no arrow: both at the backdrop, worth 11, and both at the wagon, worth 7." height={144} max={270}>
      {E => <DarkTable E={E} mark={(i, j) => (up(j) === i && across(i) === j ? ink.team : null)}>{(at, w, h) => DARK.flatMap((r, i) => r.map((_, j) => { const [x, y] = at(i, j), di = Math.sign(up(j) - i), dj = Math.sign(across(i) - j); return <g key={`${i}${j}`}>
        {di !== 0 && <L c={ink.mira} head={5} p={[[x - w / 2 + 8, y - di * 11], [x - w / 2 + 8, y + di * 11]]} />}
        {dj !== 0 && <L c={ink.joss} head={5} p={[[x - dj * 11, y + h / 2 - 5], [x + dj * 11, y + h / 2 - 5]]} />}
      </g>; }))}</DarkTable>}
    </Canvas>
    <Key items={[{ name: 'Mira would change her row', line: true, c: ink.mira }, { name: 'Joss would change his column', line: true, c: ink.joss }, { name: 'nobody would change alone', shape: 'square', c: ink.team, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function CrossingFigure() {
  return <Figure id="crossing">
    <Canvas label="The child's average pay against the usher's chance of guarding the door. Going to the door falls from 1 to 0, going to the window rises from 0 to 0.6. The lines cross at chance 0.625 and pay 0.375." height={166} max={290}>
      {E => { const x0 = 34, x1 = E - 8, y0 = 24, y1 = 134, xs = v => x0 + v * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.6, '0.6'], [1, '1']]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1', 'end']]} xName="usher’s chance of the door" yName="child’s average pay" />
        <L plain c={ink.child} sw={2.6} p={[[xs(0), ys(1)], [xs(1), ys(0)]]} /><L plain c={ink.child} sw={2.6} dash="6 4" p={[[xs(0), ys(0)], [xs(1), ys(0.6)]]} />
        <C x={xs(0.625)} y={ys(0.375)} r={4.5} c={ink.text} fill={ink.ground} sw={2.4} /><T x={xs(0.625)} y={ys(0.375) - 26} c={ink.text}>0.625, 0.375</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'the child goes to the door', line: true, c: ink.child }, { name: 'the child goes to the window', line: true, dash: '6 4', c: ink.child }]} />
  </Figure>;
}

export function CirclingFigure() {
  const { now, mean } = circling(8000, 10);
  return <Figure id="circling">
    <Canvas label="Chances of the two learners over 8,000 steps. The path circles the balance point in widening loops. The average of all chances so far moves into the balance point." height={250} max={270}>
      {E => { const x0 = 34, side = Math.min(E - 44, 200), x1 = x0 + side, y0 = 24, y1 = y0 + side * 0.94, xs = v => x0 + v * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1', 'end']]} xName="child’s chance of the door" yName="usher’s chance of the door" />
        <L plain c={ink.muted} sw={1.1} p={now.map(([a, b]) => [xs(a), ys(b)])} /><L plain c={ink.team} sw={2.6} p={mean.map(([a, b]) => [xs(a), ys(b)])} />
        <Mark x={xs(0.375)} y={ys(0.625)} shape="cross" c={ink.text} size={5} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'where the two are, step by step (8,000 steps, one point in 10)', line: true, c: ink.muted }, { name: 'their average so far', line: true, c: ink.team }, { name: 'the balance', shape: 'cross', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function Bars({ E, y, rows, scale = 32, c = ink.mira, digits = 2, on = -1, positive = false }) {
  const left = 62, right = E - 40, zero = positive ? left + 2 : left + (right - left) * 0.68, k = (positive ? right - zero : zero - left) / scale;
  return <g>{rows.map(([name, v], i) => { const top = y + i * 22, x = zero + Math.max(-scale, Math.min(v, positive ? scale : scale * 0.45)) * k; return <g key={name}>
    <T x={left - 5} y={top + 11} a="end" c={i === on ? c : ink.neutral} b={i === on}>{name}</T>
    <R x={Math.min(x, zero)} y={top + 2} w={Math.max(1, Math.abs(x - zero))} h={13} r={0} c={c} fill={c} o={i === on ? 0.7 : 0.2} />
    <T x={E - 2} y={top + 11} a="end" c={ink.text}>{fixed(v, digits)}</T></g>; })}
    <L plain c={ink.axis} p={[[zero, y - 2], [zero, y + 22 * rows.length]]} /></g>;
}
export function ShadowFigure() {
  const rows = averages(0, 0, 1).map((v, i) => [ACTS[i], v]);
  return <Figure id="shadow">
    <Canvas label="Mira's average reward against a partner who tries everything equally often: backdrop minus 6.33, wagon minus 5.67, stool 1.67." height={70} max={290}>{E => <Bars E={E} y={2} rows={rows} scale={8} on={2} />}</Canvas>
    <p className="mar-caption-note">Bar length: Mira’s average reward for the act. The upright line is 0.</p>
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function OrderFigure() {
  const tables = [['sum', [[1, 3, 4], [2, 4, 5], [4, 6, 7]], 'parallel'], ['monotone mix', [[0, 1, 1], [1, 3, 4], [1, 4, 8]], 'same order'], ['dark change', DARK, 'they cross']];
  return <Figure id="order">
    <Canvas label="Three small plots of tables. One line per act of Mira, over the three acts of Joss. For a sum the lines are parallel. For a monotone mix they keep their order. For the dark change they cross." height={136} max={320}>
      {E => { const w = (E - 4) / 3; return <g>{tables.map(([name, table, note], k) => { const lo = Math.min(...table.flat()), hi = Math.max(...table.flat()), x = j => 2 + k * w + 10 + j * (w - 20) / 2, y = v => 104 - (v - lo) / (hi - lo) * 78; return <g key={name}>
        {k === 2 ? <T x={E - 2} y={11} a="end" c={ink.text}>dark change</T> : <T x={2 + (k + 0.5) * w} y={11} c={ink.text}>{name === 'monotone mix' ? 'mix' : name}</T>}
        <R x={4 + k * w} y={18} w={w - 4} h={94} r={0} c={ink.wall} />
        {table.map((r, i) => <L key={i} plain c={ink.mira} sw={2.2} dash={[null, '7 4', '2 3'][i]} p={r.map((v, j) => [x(j), y(v)])} />)}
        {[0, 1, 2].map(j => <L key={j} plain c={ink.joss} sw={1.6} p={[[x(j), 109], [x(j), 115]]} />)}
        <T x={2 + (k + 0.5) * w} y={129} c={ink.muted}>{note === 'same order' && w < 82 ? 'in order' : note}</T></g>; })}</g>; }}
    </Canvas>
    <p className="mar-caption-note">Each line is one act of Mira; the three blue marks are Joss’s acts; height is the team’s value. Each plot has its own scale. The first two tables are examples: rows (1, 3, 4), (2, 4, 5), (4, 6, 7), and rows (0, 1, 1), (1, 3, 4), (1, 4, 8).</p>
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export function RehearsalFigure() {
  return <Figure id="rehearsal">
    <Canvas label="Rehearsal: the critic is wired to the whole stage and to both hands, and sends each a signal. Show: the critic is gone. Each hand is wired only to its own view." height={216} max={260}>
      {E => { const m = E / 2, a = 40, b = E - 40; const wing = y => <g><Box x={2} y={y} w={76} h={20} c={ink.mira}>view of M</Box><Box x={E - 78} y={y} w={76} h={20} c={ink.joss}>view of J</Box></g>; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>In rehearsal</T>
        <Box x={m - 34} y={22} w={68} h={22} c={ink.team}>critic</Box>
        <Hand x={a} y={62} who="M" r={10} /><Hand x={b} y={62} who="J" r={10} />
        <L c={ink.team} dash="4 3" p={[[m - 34, 38], [a + 11, 57]]} /><L c={ink.team} dash="4 3" p={[[m + 34, 38], [b - 11, 57]]} />
        <L c={ink.mira} p={[[a, 94], [a, 73]]} /><L c={ink.joss} p={[[b, 94], [b, 73]]} />{wing(94)}
        <L c={ink.team} p={[[m, 94], [m, 45]]} /><T x={m} y={108} c={ink.team}>stage</T>
        <L plain c={ink.axis} sw={1} p={[[2, 126], [E - 2, 126]]} />
        <T x={2} y={142} a="start" c={ink.text} b>At the show</T>
        <Hand x={a} y={162} who="M" r={10} /><Hand x={b} y={162} who="J" r={10} />
        <L c={ink.mira} p={[[a, 192], [a, 173]]} /><L c={ink.joss} p={[[b, 192], [b, 173]]} />{wing(192)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'dashed: the signal that teaches, only in rehearsal', line: true, dash: '4 3', c: ink.team }, { name: 'what is read', line: true, c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

export function LeavingFigure() {
  return <Figure id="leaving">
    <Canvas label="Four steps of one night. Joss acts in all four. Mira acts in the first and then leaves. The team is paid minus 1, minus 1, minus 1 and 10. The value flows back from step 4 to step 1, past Mira's exit." height={132} max={280}>
      {E => { const x0 = 44, w = (E - x0 - 4) / 4, x = i => x0 + (i + 0.5) * w; return <g>
        {[1, 2, 3, 4].map(i => <T key={i} x={x(i - 1)} y={11} c={ink.muted}>step {i}</T>)}
        <T x={2} y={35} a="start" c={ink.mira}>Mira</T><T x={2} y={63} a="start" c={ink.joss}>Joss</T><T x={2} y={91} a="start" c={ink.team}>team</T>
        {[0, 1, 2, 3].map(i => <g key={i}><R x={x(i) - w / 2 + 2} y={20} w={w - 4} h={22} c={i ? ink.wall : ink.mira} dash={i ? '3 3' : undefined} fill={ink.ground} /><T x={x(i)} y={35} c={i ? ink.muted : ink.mira}>{i ? 'gone' : 'acts'}</T>
          <R x={x(i) - w / 2 + 2} y={48} w={w - 4} h={22} c={ink.joss} fill={ink.ground} /><T x={x(i)} y={63} c={ink.joss}>acts</T><T x={x(i)} y={91} c={ink.text}>{['−1', '−1', '−1', '10'][i]}</T></g>)}
        <L c={ink.team} sw={2.4} p={[[x(3), 104], [x(0), 104]]} /><T x={(x(0) + x(3)) / 2} y={122} c={ink.team}>value flows back</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 10 */

export function RunsFigure() {
  const all = Object.values(finalReturns).flat(2), lo = Math.min(1.5, Math.floor(Math.min(...all) * 2) / 2), hi = 3.6, bottom = 340;
  const ticks = [];
  for (let v = lo; v <= 3.5; v += 0.5) ticks.push(v);
  return <Figure id="runs">
    <Canvas label={`Evaluation return of all ${all.length} final runs, one dot per run. Each of the four programs has two rows, one for each batch of 20 runs. A dashed line marks the hand rule at 3.51.`} height={380} max={330}>
      {E => { const x0 = 16, x1 = E - 8, xs = v => x0 + (v - lo) / (hi - lo) * (x1 - x0); return <g>
        <L plain c={ink.text} sw={1.6} dash="5 4" p={[[xs(HAND_RULE), 16], [xs(HAND_RULE), bottom]]} /><T x={xs(HAND_RULE) + 6} y={11} a="end" c={ink.text}>hand rule</T>
        {armOrder.map((arm, k) => { const top = 32 + k * 79, c = arm[1] === '1' ? ink.team : ink.mira; return <g key={arm}><T x={2} y={top} a="start" c={ink.neutral}>{armNames[arm]}</T>
          {finalReturns[arm].map((runs, b) => { const y = top + 30 + b * 30, bins = {}; runs.forEach(v => { const bin = Math.round(xs(v) / 6); bins[bin] = (bins[bin] || 0) + 1; }); const seen = {};
            return <g key={b}>{[...runs].sort((p, q) => p - q).map((v, i) => { const bin = Math.round(xs(v) / 6); seen[bin] = (seen[bin] || 0) + 1; return <Mark key={i} x={xs(v)} y={y - 4 - Math.min(6.2, 21 / Math.max(1, bins[bin] - 1)) * (seen[bin] - 1)} size={b ? 1.9 : 2.3} hollow={b === 0} c={c} />; })}
              <L plain c={ink.wall} sw={1} p={[[x0, y], [x1, y]]} /></g>; })}</g>; })}
        <L plain c={ink.axis} p={[[x0, bottom], [x1, bottom]]} />
        {ticks.map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[xs(v), bottom], [xs(v), bottom + 4]]} /><T x={xs(v)} y={bottom + 15} c={ink.muted}>{fixed(v, 1)}</T></g>)}<T x={x1} y={bottom + 28} a="end" c={ink.muted}>evaluation return</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'first batch, seeds 1000 to 1019 (upper row of each pair)', c: ink.neutral, hollow: true }, { name: 'second batch, seeds 2000 to 2019 (lower row)', c: ink.neutral }]} />
    <p className="mar-caption-note">Each dot is one run after 150 updates. Dots are stacked where they would cover each other; height has no other meaning. Violet rows have the all-seeing critic.</p>
  </Figure>;
}

/* ------------------------------------------------ section 11 */

export function CrossFigure() {
  const all = Object.values(crossTables).flat(2), lo = Math.min(...all), hi = Math.max(...all);
  return <Figure id="cross">
    <Canvas label="Four square tables, one per arm. Rows: Mira of each run. Columns: Joss of each run. A brighter cell is a higher return. On the diagonal the partners trained together; its cells are brighter on average." height={E => 2 * ((E - 14) / 2 + 24)} max={300}>
      {E => { const side = (E - 14) / 2; return <g>{armOrder.map((arm, k) => { const table = crossTables[arm], n = table.length, c = side / n, x = (k % 2) * (side + 14), y = 16 + Math.floor(k / 2) * (side + 24); return <g key={arm}>
        <T x={x} y={y - 5} a="start" c={ink.neutral}>{armNames[arm].replace('separate', 'sep.')}</T>
        <R x={x} y={y} w={side} h={side} r={0} c={ink.wall} fill={ink.ground} />
        {table.flatMap((r, i) => r.map((v, j) => <R key={`${i}:${j}`} x={x + j * c} y={y + i * c} w={c} h={c} r={0} c="none" sw={0} fill={ink.team} o={0.06 + 0.94 * ((v - lo) / (hi - lo)) ** 2} />))}
      </g>; })}</g>; }}
    </Canvas>
    <p className="mar-caption-note">Rows: Mira of runs 1 to 20. Columns: Joss of the same runs. On the diagonal they trained together. Brightness: evaluation return, from {fixed(lo, 2)} (darkest) to {fixed(hi, 2)} (brightest), stretched so that high returns stand out.</p>
  </Figure>;
}
