import { BOTTOM_ROUTE, CELLS, GOAL, PIT, START, TOP_ROUTE, bestPolicy, gridWorld, returnTable, valueOf } from '../../../data/mdp-models.js';
import { Battery, C, Canvas, Figure, GridMap, Key, L, R, T, arrowIn, bend, cellName, ink, mapSize, num, valueTint, wide } from './MdpShared.jsx';

const world = gridWorld(-1), G = 0.9;
const top = valueOf(TOP_ROUTE, world, G), bottom = valueOf(BOTTOM_ROUTE, world, G), best = bestPolicy(world, G);

/* ------------------------------------------------------------ section 1: two plans */

export function PlansFigure() {
  const plans = [
    { first: 'easy', now: 3, p: 0.8, total: '0.8 × 8 + 0.2 × 3 = 7.0', ends: [8, 3] },
    { first: 'rush', now: 5, p: 0.3, total: '0.3 × 10 + 0.7 × 5 = 6.5', ends: [10, 5] },
  ];
  return <Figure id="mdp-plans">
    <Canvas max={360} height={214} label="Two first choices from a charged battery with two hours left. Riding easy earns 3 and leaves the battery charged with chance 0.8; the totals 8 and 3 average to 7.0. Rushing earns 5 and leaves it charged with chance 0.3; the totals 10 and 5 average to 6.5.">
      {E => { const x = (E - 236) / 2, dot = x + 92, next = x + 142;
        return plans.map(({ first, now, p, total, ends }, i) => { const y = 108 * i + 42, c = ink[first];
          return <g key={first}>
            <Battery x={x} y={y - 6.5} state="charged" />
            <L p={[[x + 30, y], [dot - 5, y]]} c={c} sw={2.4} />
            <T x={x + 58} y={y - 7} c={c}>{first}</T><T x={x + 58} y={y + 15} c={c}>+{now}</T>
            <C x={dot} y={y} r={4} c={c} fill={c} />
            {['charged', 'low'].map((state, j) => { const yy = y + (j ? 24 : -24), chance = j ? 1 - p : p, last = j ? 'easy +0' : 'rush +5';
              return <g key={state}><L p={[[dot + 4, y + (j ? 3 : -3)], [next - 4, yy]]} c={ink.line} sw={wide(chance)} />
                <T x={dot + 15} y={yy + (j ? 6 : 1)} c={ink.text}>{num(chance, 1)}</T>
                <Battery x={next} y={yy - 6.5} state={state} />
                <T x={next + 32} y={yy - 2} a="start" c={j ? ink.easy : ink.rush}>{last}</T>
                <T x={next + 32} y={yy + 11} a="start" c={ink.text}>total {ends[j]}</T></g>; })}
            <T x={E / 2} y={y + 53} c={ink.text} b>{total}</T></g>; }); }}
    </Canvas>
    <Key items={[{ name: 'charged battery', battery: 'charged' }, { name: 'low battery', battery: 'low' }]} />
    <figcaption>Hour 1 is on the left, hour 2 on the right. Each arrow after the dot carries its chance, and a likelier one is thicker. In hour 2 only the better action is drawn: rush if charged, easy if low.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: loop and time line, transition graph */

export function LoopFigure() {
  return <Figure id="mdp-loop">
    <Canvas max={400} height={232} label="The agent sends an action to the environment. The environment answers with a reward and the next state. Below, the same exchange on a time line: S0, A0, then R1 and S1, A1, then R2 and S2.">
      {E => { const w = 116, x = (E - w) / 2, l = 26, r = E - 26, s = (E - 18) / 7;
        const items = [['S₀', 'state'], ['A₀', 'action'], ['R₁', 'reward'], ['S₁', 'state'], ['A₁', 'action'], ['R₂', 'reward'], ['S₂', 'state']];
        const hue = { state: ink.charged, action: ink.rush, reward: ink.text };
        return <g>
          <R x={x} y={8} w={w} h={30} c={ink.rush} fill={ink.fill} /><T x={E / 2} y={26.5} c={ink.rush} b>agent</T>
          <R x={x} y={96} w={w} h={30} c={ink.charged} fill={ink.fill} /><T x={E / 2} y={114.5} c={ink.charged} b>environment</T>
          <L p={[[x + w, 23], [r, 23], [r, 111], [x + w + 1, 111]]} c={ink.rush} sw={2} /><T x={r - 5} y={70} a="end" c={ink.rush}>action</T>
          <L p={[[x, 104], [l + 12, 104], [l + 12, 30], [x - 1, 30]]} c={ink.text} sw={2} />
          <L p={[[x, 118], [l, 118], [l, 16], [x - 1, 16]]} c={ink.charged} sw={2} />
          <T x={l + 18} y={64} a="start" c={ink.text}>reward</T><T x={l + 18} y={78} a="start" c={ink.charged}>next state</T>
          <L p={[[4, 176], [E - 2, 176]]} c={ink.line} />
          {items.map(([name, kind], i) => <g key={name}><L plain p={[[9 + s * (i + 0.5), 172], [9 + s * (i + 0.5), 180]]} c={hue[kind]} sw={2.5} /><T x={9 + s * (i + 0.5)} y={166} c={hue[kind]} b>{name}</T></g>)}
          {[1, 4].map(i => { const a = 9 + s * i + 4, b = 9 + s * (i + 3) - 4; return <g key={i}><L plain p={[[a, 190], [a, 196], [b, 196], [b, 190]]} c={ink.axis} /><T x={(a + b) / 2} y={210} c={ink.neutral}>{i === 1 ? 'step 0' : 'step 1'}</T></g>; })}
          <T x={E / 2} y={227} c={ink.muted}>time →</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'S: state', line: true, c: ink.charged }, { name: 'A: action', line: true, c: ink.rush }, { name: 'R: reward', line: true, c: ink.text }]} />
    <figcaption>One turn of the loop, and two turns laid out in time. The reward for action A₀ is called R₁, because it arrives together with S₁.</figcaption>
  </Figure>;
}

export function BatteryGraphFigure() {
  return <Figure id="mdp-battery-graph">
    <Canvas max={300} height={330} label="The battery world as a graph. Charged, easy: reward 3, back to charged 0.8, to low 0.2. Charged, rush: reward 5, back to charged 0.3, to low 0.7. Low, easy: reward 0, to charged 0.4, stays low 0.6. Low, rush: plus 5 with chance 0.4 or minus 5 with chance 0.6, always stays low.">
      {E => { const m = E / 2, a = 36, b = E - 36, top_ = 46, low = 226;
        const node = (y, state) => <g><C x={m} y={y} r={27} c={ink[state]} sw={2.4} /><Battery x={m - 12} y={y - 15} state={state} /><T x={m} y={y + 13} c={ink[state]} b>{state}</T></g>;
        const dot = (x, y, c) => <C x={x} y={y} r={5} c={c} fill={c} />;
        return <g>
          <L plain p={[[m - 27, top_ - 4], [a, top_ - 4]]} c={ink.easy} sw={2} /><L plain p={[[m + 27, top_ - 4], [b, top_ - 4]]} c={ink.rush} sw={2} />
          <T x={a - 12} y={top_ - 27} a="start" c={ink.easy}>easy</T><T x={a - 12} y={top_ - 14} a="start" c={ink.text}>+3</T>
          <T x={b + 12} y={top_ - 27} a="end" c={ink.rush}>rush</T><T x={b + 12} y={top_ - 14} a="end" c={ink.text}>+5</T>
          <L p={bend([a + 3, top_ + 1], [a + 22, top_ + 26], [m - 23, top_ + 16])} c={ink.line} sw={wide(0.8)} head={8} /><T x={a + 21} y={top_ + 33} c={ink.text}>0.8</T>
          <L p={bend([b - 3, top_ + 1], [b - 22, top_ + 26], [m + 23, top_ + 16])} c={ink.line} sw={wide(0.3)} head={7} /><T x={b - 21} y={top_ + 33} c={ink.text}>0.3</T>
          <L p={bend([a - 1, top_ + 2], [a - 8, low - 50], [m - 26, low - 9])} c={ink.line} sw={wide(0.2)} head={7} /><T x={a - 10} y={143} c={ink.text}>0.2</T>
          <L p={bend([b + 1, top_ + 2], [b + 8, low - 50], [m + 26, low - 9])} c={ink.line} sw={wide(0.7)} head={8} /><T x={b + 12} y={143} c={ink.text}>0.7</T>
          <L plain p={[[m, low - 27], [m, 138]]} c={ink.easy} sw={2} />
          <L p={[[m, 134], [m, top_ + 29]]} c={ink.line} sw={wide(0.4)} head={7} /><T x={m - 7} y={104} a="end" c={ink.text}>0.4</T>
          <L p={bend([m + 4, 140], [m + 34, 158], [m + 14, low - 25])} c={ink.line} sw={wide(0.6)} head={8} /><T x={m + 31} y={175} a="start" c={ink.text}>0.6</T>
          <T x={m - 9} y={138} a="end" c={ink.easy}>easy</T><T x={m - 9} y={151} a="end" c={ink.text}>+0</T>
          <L plain p={[[m, low + 27], [m, 290]]} c={ink.rush} sw={2} />
          <L p={bend([m - 4, 293], [m - 44, 282], [m - 20, low + 20])} c={ink.line} sw={wide(0.4)} head={7} /><T x={m - 38} y={282} a="end" c={ink.text}>0.4: +5</T>
          <L p={bend([m + 4, 293], [m + 44, 282], [m + 20, low + 20])} c={ink.line} sw={wide(0.6)} head={8} /><T x={m + 38} y={282} a="start" c={ink.text}>0.6: −5</T>
          <T x={m} y={312} c={ink.rush}>rush</T>
          {dot(a, top_ - 4, ink.easy)}{dot(b, top_ - 4, ink.rush)}{dot(m, 138, ink.easy)}{dot(m, 292, ink.rush)}
          {node(top_, 'charged')}{node(low, 'low')}</g>; }}
    </Canvas>
    <figcaption>Large circles are states, dots are actions. From a state the agent picks a dot. From the dot, chance picks the arrow. Every dot’s arrows have chances that add up to 1.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: a dark light */

export function DarkFigure() {
  const rows = [{ first: 'easy', n: 8, scores: { easy: 2.4, rush: 3.8 } }, { first: 'rush', n: 3, scores: { easy: 0.9, rush: 0.8 } }];
  return <Figure id="mdp-dark">
    <Canvas max={360} height={196} label="After an easy hour, 8 of 10 batteries are charged and rushing is worth 3.8 against 2.4. After a rush, 3 of 10 are charged and rushing is worth 0.8 against 0.9.">
      {E => rows.map(({ first, n, scores }, i) => { const y = 100 * i, w = (E - 6) / 10, unit = (E - 80) / 4;
        return <g key={first}><T x={0} y={y + 11} a="start" c={ink.text}>after {first === 'easy' ? 'an easy hour' : 'a rush'}: light dark</T>
          {Array.from({ length: 10 }, (_, j) => <Battery key={j} x={w * j + 1} y={y + 20} w={w - 7} state={j < n ? 'charged' : 'low'} />)}
          {['easy', 'rush'].map((a, j) => { const yy = y + 45 + 20 * j; return <g key={a}><T x={0} y={yy + 9.5} a="start" c={ink[a]}>{a}</T>
            <R x={34} y={yy} w={unit * scores[a]} h={12} c={ink[a]} fill={a === 'rush' ? ink.rush : 'none'} r={1} /><T x={40 + unit * scores[a]} y={yy + 9.5} a="start" c={ink.text}>{num(scores[a], 1)}</T></g>; })}</g>; })}
    </Canvas>
    <figcaption>Ten imagined couriers per row, all looking at the same dark light. The bars give the expected reward of the last hour.</figcaption>
  </Figure>;
}

export function NewsFigure() {
  const rows = [['light broken', [], '6.8'], ['light after hour 1', [0.5], '7.0'], ['forecast, then light', [0.1, 0.5], '7.9']];
  return <Figure id="mdp-news">
    <Canvas max={360} height={152} label="Three time lines. With a broken light the best total is 6.8; with the light seen between the two choices 7.0; with a forecast before the first choice as well 7.9.">
      {E => { const end = E - 38; return rows.map(([name, news, total], i) => { const y = 50 * i + 32; return <g key={name}>
        <T x={0} y={y - 17} a="start" c={ink.text}>{name}</T><L p={[[0, y], [end, y]]} c={ink.line} />
        {[0.28, 0.74].map((t, j) => <g key={t}><R x={end * t - 4} y={y - 6} w={26} h={12} c={ink.rush} fill={ink.fill} /><T x={end * t + 9} y={y + 3.5} c={ink.rush}>A{j ? '₁' : '₀'}</T></g>)}
        {news.map(t => <L key={t} plain close p={[[end * t + 6, y - 6], [end * t + 12, y], [end * t + 6, y + 6], [end * t, y]]} c={ink.charged} fill={ink.charged} />)}
        <T x={E} y={y + 3.5} a="end" c={ink.text} b>{total}</T></g>; }); }}
    </Canvas>
    <Key items={[{ name: 'the courier chooses', box: true, hollow: true, c: ink.rush }, { name: 'news arrives', diamond: true, c: ink.charged }]} />
    <figcaption>Same world, same two choices. Only the arrival of the news differs. On the right: the best expected total.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the grid */

export function MapFigure() {
  return <Figure id="mdp-map">
    <Canvas max={330} height={E => mapSize(E).height} label="The courier grid: three rows and four columns, a wall at row 1 column 1, the drop-off at row 0 column 3, the pit at row 1 column 3, the start at row 2 column 0. The move right from row 0 column 2 is opened: 0.8 to the right, 0.1 up against the edge, 0.1 down.">
      {E => { const { left, top: t, cell } = mapSize(E), x = left + 2.5 * cell, y = t + 0.5 * cell;
        return <g><GridMap E={E} inside={(s, cx, cy) => s === START && <T x={cx} y={cy + 3.5} c={ink.text}>start</T>} />
          <C x={x} y={y} r={4} c={ink.text} fill={ink.text} />
          <L p={[[x + 4, y], [x + 0.55 * cell, y]]} c={ink.text} sw={wide(0.8)} head={9} /><L p={[[x, y - 4], [x, y - 0.44 * cell]]} c={ink.text} sw={wide(0.1)} head={6} /><L p={[[x, y + 4], [x, y + 0.72 * cell]]} c={ink.text} sw={wide(0.1)} head={6} />
          <T x={x + 0.24 * cell} y={y + 14} c={ink.text}>0.8</T><T x={x - 5} y={y - 9} a="end" c={ink.text}>0.1</T><T x={x - 5} y={y + 19} a="end" c={ink.text}>0.1</T></g>; }}
    </Canvas>
    <figcaption>Cells are named (row, column), counted from the top left, both from 0. The arrows show what the action <em>right</em> does from (0, 2). The slip upwards hits the edge, so the courier stays.</figcaption>
  </Figure>;
}

export function ReturnsFigure() {
  const route = [5, 3, 0, 1, 2], rewards = [-1, -1, -1, -1, 9], returns = [];
  for (let t = 4; t >= 0; t -= 1) returns[t] = rewards[t] + G * (returns[t + 1] ?? 0);
  return <Figure id="mdp-returns">
    <Canvas max={420} height={134} label="One episode in five moves: rewards minus 1 four times, then plus 9. Returns from the end backwards: 9, 7.1, 5.39, 3.85, 2.47.">
      {E => { const w = E / 6; return <g>
        {[...route, GOAL].map((s, t) => <g key={t}><R x={w * t + 2} y={4} w={w - 4} h={24} c={s === GOAL ? ink.goal : ink.axis} fill={ink.fill} /><T x={w * (t + 0.5)} y={19.5} c={s === GOAL ? ink.goal : ink.text}>{s === GOAL ? 'end' : cellName(s).replace('\u00a0', '')}</T></g>)}
        {rewards.map((r, t) => <g key={t}><L p={[[w * (t + 0.5), 32], [w * (t + 0.5), 38], [w * (t + 1.5) - 6, 38], [w * (t + 1.5) - 6, 31]]} c={ink.line} head={4.5} /><T x={w * (t + 1) - 3} y={52} c={ink.text}>{r > 0 ? `+${r}` : num(r)}</T></g>)}
        <T x={0} y={76} a="start" c={ink.muted}>return from here on</T>
        {[...returns, 0].map((g, t) => <T key={t} x={w * (t + 0.5)} y={95} c={ink.charged} b>{num(g, 2)}</T>)}
        {returns.map((_, t) => <L key={t} p={[[w * (t + 1.5) - 2, 101], [w * (t + 1.5) - 2, 108], [w * (t + 0.5) + 2, 108], [w * (t + 0.5) + 2, 101]]} c={ink.charged} head={4.5} />)}
        <T x={E / 2} y={127} c={ink.neutral}>reward + 0.9 × the return after it</T></g>; }}
    </Canvas>
    <figcaption>The rewards run forwards. The returns are filled in from the end: 9, then −1 + 0.9 × 9 = 7.1, and so on back to the start.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: value of a policy */

/** state, two actions, two next states each. `max` draws the arc of a choice. */
function Tree({ root, first, second, last, max, label }) {
  return <Canvas max={260} height={176} label={label}>
    {E => { const m = E / 2, xs = [m - 56, m + 56]; return <g>
      <C x={m} y={26} r={8} c={ink.charged} sw={2.4} /><T x={m} y={11} c={ink.charged} b>{root}</T>
      {xs.map((x, i) => <g key={x}><L p={[[m + (i ? 6 : -6), 32], [x + (i ? -3 : 3), 77]]} c={ink.rush} sw={2} /><C x={x} y={82} r={5} c={ink.rush} fill={ink.rush} />
        {[x - 28, x + 28].map((e, j) => <g key={e}><L p={[[x + (j ? 3 : -3), 86], [e + (j ? -3 : 3), 133]]} c={ink.line} sw={1.8} /><C x={e} y={141} r={7} c={ink.charged} sw={2} /></g>)}</g>)}
      {max && <><L plain p={bend([m - 25, 49], [m, 62], [m + 25, 49])} c={ink.text} sw={2.4} /><T x={m} y={70} c={ink.text} b>max</T></>}
      <T x={0} y={57} a="start" c={ink.rush}>{first}</T><T x={m} y={111} c={ink.neutral}>{second}</T><T x={m} y={170} c={ink.charged}>{last}</T></g>; }}
  </Canvas>;
}
export function BackupFigure() {
  return <Figure id="mdp-backup"><div className="mdp-pair">
    <div><p>In general</p><Tree root="v(s)" first="π(a|s)" second="p, r" last="s′, worth v(s′)" label="Backup drawing of the value of a policy. From state s the policy’s chances lead to the actions; from each action the world’s chances lead to a reward and a next state, whose value is already known." /></div>
    <div><p>At the start of the grid, bottom route</p>
      <Canvas max={280} height={176} label="At the start the policy always moves right. Reward minus 1. Then 0.8 to cell (2, 1) with value 0.57, 0.1 to cell (1, 0) with value 2.10, 0.1 stay with value minus 0.44.">
        {E => { const m = E / 2, w = E / 3, ends = [['(2,1)', 0.8, bottom[6]], ['(1,0)', 0.1, bottom[3]], ['stay', 0.1, bottom[START]]]; return <g>
          <C x={m} y={26} r={8} c={ink.charged} sw={2.4} /><T x={m} y={11} c={ink.charged} b>{num(bottom[START], 2, true)}</T>
          <L p={[[m, 34], [m, 72]]} c={ink.rush} sw={wide(1)} head={8} /><C x={m} y={77} r={5} c={ink.rush} fill={ink.rush} /><T x={m + 12} y={57} a="start" c={ink.rush}>right, chance 1</T><T x={m + 12} y={80} a="start" c={ink.text}>reward −1</T>
          {ends.map(([name, p, v], i) => { const x = w * (i + 0.5); return <g key={name}><L p={[[m + 5 * (i - 1), 82], [x, 126]]} c={ink.line} sw={wide(p)} head={7} /><T x={i === 1 ? m + 7 : x + (i ? 4 : -4)} y={i === 1 ? 116 : 108} a={i ? 'start' : 'end'} c={ink.text}>{num(p, 1)}</T>
            <C x={x} y={134} r={7} c={ink.charged} sw={2} /><T x={x} y={156} c={ink.neutral}>{name}</T><T x={x} y={170} c={ink.charged} b>{num(v, 2, true)}</T></g>; })}</g>; }}
      </Canvas></div></div>
    <figcaption>Read both from top to bottom to see what can happen, and from bottom to top to compute: multiply each value by γ, add its reward, average.</figcaption>
  </Figure>;
}

export function SystemFigure() {
  const A = CELLS.map((_, s) => CELLS.map((__, t) => (s === t ? 1 : 0) - G * world.P[s][BOTTOM_ROUTE[s]][t]));
  return <Figure id="mdp-system">
    <Canvas max={330} height={E => { const c = (E - 88) / 9; return 14 + 9 * c + 20; }} label="The nine equations as a 9 by 9 matrix times the column of nine unknown values equals the column of nine expected rewards. The row of the start is outlined.">
      {E => { const c = (E - 88) / 9, y0 = 14, xv = 9 * c + 14, xr = xv + 44; return <g>
        <T x={4.5 * c} y={10} c={ink.neutral}>I − γP</T><T x={xv + 9} y={10} c={ink.charged}>v</T><T x={xr + 26} y={10} a="end" c={ink.neutral}>r</T>
        {A.map((row, s) => <g key={s}>{row.map((a, t) => <R key={t} x={t * c + 0.7} y={y0 + s * c + 0.7} w={c - 1.4} h={c - 1.4} r={0.6} c="#3a3631" sw={0.8} fill={Math.abs(a) < 1e-12 ? 'none' : a > 0 ? ink.charged : ink.low} o={Math.max(0.16, Math.abs(a))} />)}
          <R x={xv} y={y0 + s * c + 0.7} w={18} h={c - 1.4} r={0.6} c={ink.charged} sw={1.2} fill={ink.charged} o={0.12} />
          <T x={xr + 26} y={y0 + (s + 0.5) * c + 3.5} a="end" c={ink.text}>{num(world.r[s][BOTTOM_ROUTE[s]], 0)}</T></g>)}
        <T x={xv + 31} y={y0 + 4.5 * c + 3.5} c={ink.text}>=</T>
        <R x={-0.5 + 1} y={y0 + START * c} w={E - 1} h={c} c="#ffffff" sw={2.4} r={1} />
        <T x={0} y={y0 + 9 * c + 15} a="start" c={ink.neutral}>outlined row: the start</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'positive entry', box: true, c: ink.charged }, { name: 'negative entry', box: true, c: ink.low }, { name: 'zero', box: true, hollow: true, c: '#6e675c' }]} />
    <figcaption>One row for each cell, from (0, 0) to (2, 3) in reading order, for the bottom route. Most entries are zero, because one move reaches only a few cells.</figcaption>
  </Figure>;
}

export function SpreadFigure() {
  const bins = moves => { const count = Array(14).fill(0); returnTable(moves, world, G).forEach(({ value, chance }) => { count[Math.floor(value) + 11] += chance; }); return count; };
  const rows = [['top route', bins(TOP_ROUTE), top[START]], ['bottom route', bins(BOTTOM_ROUTE), bottom[START]]];
  return <Figure id="mdp-spread">
    <Canvas max={420} height={226} label="Chance of each return from the start. Both routes return between 2 and 3 in 37 percent of episodes. The bottom route has a larger bar near minus 11, the pit. The means are 0.62 and minus 0.44.">
      {E => { const w = E / 14, X = value => (value + 11) * w; return <g>
        {rows.map(([name, count, mean], i) => { const y = 92 + 100 * i, c = i ? ink.rush : ink.easy; return <g key={name}>
          <T x={0} y={y - 74} a="start" c={c}>{name}</T>
          {count.map((p, j) => <R key={j} x={j * w + 1} y={y - 170 * p} w={w - 2} h={170 * p} c={c} fill={i ? c : 'none'} r={0} sw={1.2} />)}
          <L plain p={[[0, y], [E, y]]} c={ink.axis} />
          {count.map((p, j) => (j === 13 || j === 0) && <T key={j} x={j ? E : 0} y={y - 170 * p - 4} a={j ? 'end' : 'start'} c={ink.text}>{num(100 * p, 0)}%</T>)}
          <L plain p={[[X(mean), y - 60], [X(mean), y]]} c={ink.charged} sw={2.4} dash="5 3" /><T x={X(mean) - 5} y={y - 57} a="end" c={ink.charged}>mean {num(mean)}</T></g>; })}
        {[-10, -5, 0].map(v => <T key={v} x={X(v)} y={207} c={ink.muted}>{num(v)}</T>)}
        <T x={E / 2} y={223} c={ink.neutral}>return from the start</T></g>; }}
    </Canvas>
    <figcaption>Exact chances, not a simulation. Each bar covers returns from one whole number to the next.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: best values */

export function BestFigure() {
  return <Figure id="mdp-best"><div className="mdp-pair">
    <div><p>Best value of each cell, with its best move</p>
      <Canvas max={330} height={E => mapSize(E).height} label={`Best values. ${CELLS.map((_, s) => `${cellName(s)} ${num(best.v[s])}`).join(', ')}.`}>
        {E => <GridMap E={E} tint={valueTint(best.v)} inside={(s, x, y, cell) => <g><T x={x} y={y - 6} c={ink.text} b>{num(best.v[s], 2, true)}</T><L p={arrowIn(x, y + 11, best.moves[s], best.moves[s] < 2 ? 18 : 0.45 * cell)} c={ink.text} sw={2.2} /></g>} />}
      </Canvas></div>
    <div><p>Best action values, one per side of the cell</p>
      <Canvas max={330} height={E => mapSize(E).height} label="Action values under best play afterwards, one per direction in each cell, rounded to one decimal. The largest in each cell is the best value.">
        {E => <GridMap E={E} inside={(s, x, y, cell) => { const h = cell / 2 - 1; return <g>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => <L key={`${i}${j}`} plain p={[[x + i * h, y + j * h], [x + 0.6 * i * h, y + 0.6 * j * h]]} c={ink.axis} sw={1} />)}
          {[[0, -h + 11, 'middle'], [0, h - 4, 'middle'], [-h + 2, 3.5, 'start'], [h - 2, 3.5, 'end']].map(([dx, dy, a], move) => { const on = best.moves[s] === move; return <T key={move} x={x + dx} y={y + dy} a={a} c={on ? ink.charged : ink.neutral} b={on}>{num(best.q[s][move], 1, true)}</T>; })}</g>; }} />}
      </Canvas></div></div>
    <figcaption>Left or upper map: v<sub>*</sub>, two decimals. The other map: q<sub>*</sub>, one decimal, with the largest number of each cell in bold amber. It equals the cell’s value in the first map. There a stronger tint means a value further from zero.</figcaption>
  </Figure>;
}
export function MaxFigure() {
  return <Figure id="mdp-max"><div className="mdp-pair">
    <div><p>Value of a state under best play</p><Tree root="v∗(s)" first="choose" second="p, r" last="s′, worth v∗(s′)" max label="Backup drawing of the best state value: at the state the largest action value is taken, then the world’s chances are averaged." /></div>
    <div><p>Value of an action under best play</p>
      <Canvas max={260} height={176} label="Backup drawing of the best action value: first the world’s chances lead to next states, then the largest action value is taken at each.">
        {E => { const m = E / 2; return <g><C x={m} y={26} r={5} c={ink.rush} fill={ink.rush} /><T x={m} y={11} c={ink.rush} b>q∗(s, a)</T>
          {[m - 56, m + 56].map((x, i) => <g key={x}><L p={[[m + (i ? 4 : -4), 30], [x + (i ? -5 : 5), 77]]} c={ink.line} sw={1.8} /><C x={x} y={84} r={8} c={ink.charged} sw={2.4} />
            {[x - 28, x + 28].map((e, j) => <g key={e}><L p={[[x + (j ? 5 : -5), 91], [e + (j ? -3 : 3), 134]]} c={ink.rush} sw={2} /><C x={e} y={140} r={5} c={ink.rush} fill={ink.rush} /></g>)}
            <L plain p={bend([x - 14, 105], [x, 114], [x + 14, 105])} c={ink.text} sw={2.4} /><T x={x} y={124} c={ink.text} b>max</T></g>)}
          <T x={0} y={57} a="start" c={ink.neutral}>p, r</T><T x={m} y={166} c={ink.rush}>a′, worth q∗(s′, a′)</T></g>; }}
      </Canvas></div></div>
    <figcaption>The arc marks a choice: take the largest. Without an arc, average. The first drawing differs from the one of section 7 only in its first layer.</figcaption>
  </Figure>;
}
