import { C, Canvas, Figure, Key, L, Mark, R, T, Waiting, ink, num, useSaved } from './RlcShared.jsx';
import { ACTIONS, PLANKS, iqm, mean, planScore, planWithClock } from '../../../data/rl-contracts-models.js';

/** The mark of a boundary: solid square = ended, open square on a dashed line = cut. */
export function End({ x, y, kind, size = 6 }) {
  const ended = kind === 'ended' || kind === 'both', stopped = kind === 'stopped' || kind === 'both';
  return <g>{stopped && <L plain c={ink.stopped} sw={1.8} dash="4 3" p={[[x, y - 2.4 * size], [x, y + 2.4 * size]]} />}
    <R x={x - size} y={y - size} w={2 * size} h={2 * size} r={0} sw={2} c={ended ? ink.ended : ink.stopped} fill={ended ? ink.ended : ink.ground} /></g>;
}
const BOUNDARY_KEY = [
  { name: 'ended: terminated', shape: 'square', c: ink.ended },
  { name: 'cut: truncated', shape: 'square', c: ink.stopped, hollow: true },
];

/** The last step of an episode and what lies behind it. */
export function StepTrack({ E, kind, reward }) {
  const ends = kind === 'ended' || kind === 'both', x = [E * 0.16, E * 0.5, E * 0.84], y = 34;
  return <g><C x={x[0]} y={y} r={5} c={ink.point} /><L c={ink.neutral} p={[[x[0] + 6, y], [x[1] - 9, y]]} /><T x={(x[0] + x[1]) / 2} y={y - 8} c={ink.text}>pays {reward}</T>
    {kind === 'on' ? <C x={x[1]} y={y} r={5} c={ink.point} /> : <End x={x[1]} y={y} kind={kind} />}
    <T x={x[0]} y={y + 22}>pile</T><T x={x[1]} y={y + 26} c={ink.text}>{ends ? 'ferry' : 'pile'}</T>
    {ends ? <T x={x[2]} y={y + 3.4} c={ink.muted}>nothing</T> : <><L c={ink.line} dash={kind === 'on' ? undefined : '3 4'} p={[[x[1] + 9, y], [x[2] - 16, y]]} /><T x={x[2]} y={y + 3.4} c={ink.muted}>more</T></>}
  </g>;
}

/* ------------------------------------------------------------ opening */

export function DockFigure() {
  return <Figure id="dock"><Canvas label="A dock of five planks, numbered 0 to 4. On plank 4 lies a pile that pays 3 for every step spent loading. Right of plank 4 a ferry pays 30 once, and the work is over." max={330} height={96}>
    {E => { const u = (E - 4) / 6;
      return <g><R x={2 + 5 * u} y={34} w={u} h={36} r={0} c="none" fill={ink.water} />
        {[0, 1, 2, 3, 4].map(k => <g key={k}><R x={2 + k * u} y={34} w={u} h={22} r={0} c={ink.line} fill={ink.fill} /><T x={2 + (k + 0.5) * u} y={49} c={ink.text}>{k}</T></g>)}
        <L plain close c={ink.keeps} fill={ink.keeps} o={0.35} p={[[2 + 4.2 * u, 33], [2 + 4.5 * u, 19], [2 + 4.8 * u, 33]]} />
        <T x={2 + 4.5 * u} y={12} c={ink.keeps}>+3 a step</T>
        <L plain close c={ink.ended} fill={ink.ended} o={0.25} p={[[2 + 5.1 * u, 46], [2 + 5.95 * u, 46], [2 + 5.8 * u, 60], [2 + 5.25 * u, 60]]} />
        <T x={E - 2} y={84} a="end" c={ink.ended}>ferry: +30, the end</T><T x={2} y={84} a="start">planks</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 1 */

export function ExchangeFigure() {
  return <Figure id="exchange"><Canvas label="A time line. Reset gives observation S0. The agent sends A0; step returns reward R1 and observation S1. It sends A1; step returns R2 and S2, together with the two flags and info. S2 is seen, but no action follows it." max={400} height={132}>
    {E => { const x = [0.12, 0.5, 0.88].map(f => f * E), y = 58;
      return <g>{x.map((v, t) => <g key={t}><C x={v} y={y} r={12} c={t === 2 ? ink.stopped : ink.point} /><T x={v} y={y + 3.6} c={ink.text}>S{'₀₁₂'[t]}</T></g>)}
        {[0, 1].map(t => <g key={t}><L c={ink.neutral} p={[[x[t] + 13, y], [x[t + 1] - 13, y]]} /><T x={(x[t] + x[t + 1]) / 2} y={y - 9} c={ink.keeps}>A{'₀₁'[t]}</T><T x={(x[t] + x[t + 1]) / 2} y={y + 17} c={ink.text}>R{'₁₂'[t]}</T></g>)}
        <L c={ink.neutral} p={[[x[0], 20], [x[0], y - 13]]} /><T x={2} y={12} a="start" c={ink.keeps}>reset()</T>
        <T x={(x[0] + x[1]) / 2} y={30} c={ink.keeps}>step(A₀)</T><T x={(x[1] + x[2]) / 2} y={30} c={ink.keeps}>step(A₁)</T>
        <L plain c={ink.stopped} sw={1.2} p={[[x[2], y + 13], [x[2], 96]]} /><T x={E - 2} y={108} a="end" c={ink.stopped}>last observation:</T><T x={E - 2} y={122} a="end" c={ink.stopped}>seen, no action follows</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function TwoStopsFigure() {
  const rows = [['ended', 'boards the ferry', ['R', 'R', 'S', 'R'], [0, 0, 3, 30]], ['stopped', 'shift of 4 steps is over', ['R', 'R', 'S', 'S'], [0, 0, 3, 3]]];
  return <Figure id="two-stops"><Canvas label="Two episodes of four steps from plank 2. The first pays 0, 0, 3, 30 and ends at the ferry; behind it every reward is 0 for ever. The second pays 0, 0, 3, 3 and is cut by the clock; behind it loading would have gone on paying 3 a step, unseen." max={430} height={170}>
    {E => rows.map(([kind, why, acts, pays], i) => { const y = 38 + i * 86, u = (E - 14) / 7.2, X = k => 8 + k * u;
      return <g key={kind}><T x={2} y={y - 22} a="start" c={ink[kind]} b>{kind === 'ended' ? 'terminated' : 'truncated'}</T><T x={E - 2} y={y - 22} a="end">{why}</T>
        {acts.map((_, k) => <g key={k}><C x={X(k)} y={y} r={3.4} c={ink.point} /><L c={ink.neutral} p={[[X(k) + 4, y], [X(k + 1) - (k === 3 ? 8 : 4), y]]} /><T x={X(k + 0.5)} y={y + 16} c={ink.text}>{pays[k]}</T></g>)}
        <End x={X(4)} y={y} kind={kind} />
        {[4, 5, 6].map(k => <g key={k}><L plain c={ink.axis} dash="2 4" p={[[X(k) + (k === 4 ? 8 : 0), y], [X(k + 1), y]]} /><T x={X(k + 0.5)} y={y + 16} c={kind === 'ended' ? ink.ended : ink.stopped}>{kind === 'ended' ? '0' : '3?'}</T></g>)}
        <T x={X(5.5)} y={y + 31} c={ink.muted}>{kind === 'ended' ? 'nothing more' : 'never seen'}</T></g>; })}
  </Canvas><Key items={BOUNDARY_KEY} /></Figure>;
}

/* ------------------------------------------------------------ section 5 */

const SHORT = ['L', 'S', 'R'];
export function ClockFigure() {
  const { V, best } = planWithClock(6), fill = { L: ink.neutral, S: ink.keeps, R: ink.ended };
  return <Figure id="clock"><p className="rlc-name">Best action. Columns: plank. Rows: steps left.</p><Canvas label={`Best action for each plank and number of steps left. ${[6, 5, 4, 3, 2, 1].map(h => `${h} left: ${best[h].map((a, s) => `plank ${s} ${a.length === 3 ? 'any' : a.map(k => ACTIONS[k]).join(' or ')}, worth ${V[h][s]}`).join('; ')}`).join('. ')}.`} max={330} height={184}>
    {E => { const x0 = 62, w = (E - x0 - 2) / PLANKS, h0 = 26;
      return <g>{[0, 1, 2, 3, 4].map(s => <T key={s} x={x0 + (s + 0.5) * w} y={24 - 2} c={ink.neutral}>{s}</T>)}
        {[6, 5, 4, 3, 2, 1].map((h, r) => <g key={h}><T x={40} y={h0 + 26 * r + 17} c={ink.text}>{h}</T>
          {best[h].map((a, s) => { const any = a.length === 3, name = any ? '–' : a.map(k => SHORT[k]).join('/'), c = any ? ink.muted : fill[SHORT[a[a.length - 1]]];
            return <g key={s}><R x={x0 + s * w} y={h0 + 26 * r} w={w} h={26} r={0} c={ink.axis} fill={any ? ink.fill : c} o={any ? 1 : 0.16} /><T x={x0 + (s + 0.5) * w} y={h0 + 26 * r + 17} c={any ? ink.muted : ink.text}>{name}</T></g>; })}</g>)}</g>; }}
  </Canvas><Key items={[{ name: 'S: stay (load)', shape: 'square', c: ink.keeps }, { name: 'R: right (on plank 4: board)', shape: 'square', c: ink.ended }, { name: '–: nothing can be earned any more', shape: 'square', c: ink.axis, hollow: true }]} /></Figure>;
}

/* ------------------------------------------------------------ section 6 */

const LANES = {
  'next step': [['o', 'o', 'e', 'x', 'o', 'o'], ['o', 'o', 'o', 'o', 'e', 'x']],
  'same step': [['o', 'o', 'n', 'o', 'o', 'n'], ['o', 'o', 'o', 'o', 'n', 'o']],
  disabled: [['o', 'o', 'e', 'r', 'o', 'e'], ['o', 'o', 'o', 'o', 'e', 'r']],
};
const RULE = { 'next step': 'last one is returned; next row is not a step', 'same step': 'last one is in info; a new one is returned', disabled: 'last one is returned; you reset by mask' };
export function BatchFigure() {
  return <Figure id="batch"><p className="rlc-name">Each line is one copy. Each column is one call of <code>step</code>.</p>{Object.entries(LANES).map(([rule, lanes]) => <div key={rule}><p className="rlc-name"><strong>{rule}</strong>: {RULE[rule]}</p>
    <Canvas label={`${rule}: ${RULE[rule]}. Two environments over six calls.`} max={400} height={58}>
      {E => lanes.map((lane, i) => lane.map((cell, k) => { const w = (E - 4) / 6, x = 2 + (k + 0.5) * w, y = 15 + i * 28;
        return <g key={`${i}-${k}`}>{k < 5 && !['e', 'n'].includes(cell) && cell !== 'x' && lane[k + 1] !== 'r' && <L plain c={ink.axis} p={[[x + 6, y], [x + w - 6, y]]} />}
          {cell === 'o' && <C x={x} y={y} r={5} c={ink.point} />}{cell === 'e' && <End x={x} y={y} kind="stopped" size={5} />}
          {cell === 'n' && <><C x={x + 7} y={y} r={5} c={ink.point} fill={ink.point} /><End x={x - 7} y={y} kind="stopped" size={4} /></>}
          {(cell === 'x' || cell === 'r') && <><C x={x} y={y} r={5} c={ink.point} fill={ink.point} />{cell === 'x' && <L plain c={ink.ended} sw={2} p={[[x - 9, y + 9], [x + 9, y - 9]]} />}</>}</g>; }))}
    </Canvas></div>)}
    <Key items={[{ name: 'last observation of an episode', shape: 'square', c: ink.stopped, hollow: true }, { name: 'first observation of the next one', shape: 'circle', c: ink.point }, { name: 'row to leave out', line: true, c: ink.ended }]} /></Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function HorizonFigure() {
  const top = 90, X = (E, L) => 34 + (L / 30) * (E - 44), Y = v => 150 - (v / top) * 130, lengths = Array.from({ length: 30 }, (_, i) => i + 1);
  const line = plan => lengths.filter(L => planScore(plan, L) <= top);
  return <Figure id="horizon"><p className="rlc-name">Score of each plan, mean over the five starts</p><Canvas label="Mean score of the two plans against the length of the test. At 6 steps loading scores 12 and boarding 30. The lines meet at 12 steps. At 30 steps loading scores 84 and boarding still 30." max={400} height={184}>
    {E => <g><L plain c={ink.axis} p={[[34, 14], [34, 150], [E - 6, 150]]} />{[0, 30, 60, 90].map(v => <T key={v} x={29} y={Y(v) + 3.5} a="end">{v}</T>)}
      {[6, 12, 20, 30].map(L0 => <g key={L0}><L plain c={ink.axis} p={[[X(E, L0), 150], [X(E, L0), 154]]} /><T x={X(E, L0)} y={165}>{L0}</T></g>)}<T x={E - 6} y={180} a="end">steps in the test</T>
      {[['load', ink.keeps], ['board', ink.stops]].map(([plan, c]) => <L key={plan} plain c={c} sw={2.4} dash={plan === 'board' ? '6 4' : undefined} p={line(plan).map(n => [X(E, n), Y(planScore(plan, n))])} />)}
      <L plain c={ink.line} dash="2 3" p={[[X(E, 6), 150], [X(E, 6), Y(30)]]} /><Mark x={X(E, 6)} y={Y(12)} c={ink.keeps} size={3.6} /><Mark x={X(E, 6)} y={Y(30)} c={ink.stops} size={3.6} shape="square" />
      <T x={X(E, 24)} y={Y(78)} a="end" c={ink.keeps}>loads</T><T x={X(E, 24)} y={Y(30) + 14} c={ink.stops}>boards</T></g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ sections 8 to 10: saved scores */

const STEPS = { CartPole: 30000, Pendulum: 60000, 'Mountain Car': 60000, Grid: 1000 };
export const scoresOf = (data, task, limit, copy, constant = 0) => data.final[`${task} ${limit} ${copy} ${constant} ${STEPS[task]}`].scores;
export const ARMS = [['keeps', ink.keeps, 'circle'], ['stops', ink.stops, 'square']];

/** Every run as one dot, stacked in columns of equal width. */
export function RunsFigure() {
  const { data, error } = useSaved('scores.json');
  if (!data) return <Waiting error={error} what="saved scores" />;
  const width = 12, most = 504;
  const columns = scores => { const n = Array(most / width).fill(0); return scores.map(v => { const k = Math.min(n.length - 1, Math.floor(v / width)); return [k, n[k]++]; }); };
  return <Figure id="runs">{ARMS.map(([copy, c, shape]) => { const scores = scoresOf(data, 'CartPole', 50, copy), dots = columns(scores), tall = Math.max(...dots.map(d => d[1])) + 1, step = 3.1, h = Math.max(60, tall * step + 6);
    return <div key={copy}><p className="rlc-name"><strong style={{ color: c }}>{copy}</strong>, 200 runs: mean {num(mean(scores), 0)}, lowest {num(Math.min(...scores), 0)}, highest {num(Math.max(...scores), 0)}</p>
      <Canvas label={`${copy}: 200 runs of the same program on CartPole, one dot each, scores from ${num(Math.min(...scores), 0)} to ${num(Math.max(...scores), 0)}.`} max={400} height={h + 32}>
        {E => { const X = v => 10 + (v / most) * (E - 20);
          return <g>{dots.map(([k, up], i) => <Mark key={i} x={X((k + 0.5) * width)} y={h - 2.5 - up * step} c={c} size={1.35} shape={shape} />)}
            <L plain c={ink.axis} p={[[10, h], [E - 10, h]]} />{[0, 100, 200, 300, 400, 500].map(v => <g key={v}><L plain c={ink.axis} p={[[X(v), h], [X(v), h + 4]]} /><T x={X(v)} y={h + 15}>{v}</T></g>)}
            <L plain c={ink.point} sw={2} p={[[X(mean(scores)), h - 1], [X(mean(scores)), h + 6]]} /><T x={E - 4} y={h + 29} a="end">evaluation return</T></g>; }}
      </Canvas></div>; })}
    <Key items={[{ name: 'one run of keeps', shape: 'circle', c: ink.keeps }, { name: 'one run of stops', shape: 'square', c: ink.stops }, { name: 'mean (short upright mark)', line: true, c: ink.point }]} /></Figure>;
}

/** Eight runs in order; the outer quarters are left out of the average. */
export function MiddleFigure() {
  const { data, error } = useSaved('scores.json');
  if (!data) return <Waiting error={error} what="saved scores" />;
  const x = scoresOf(data, 'CartPole', 50, 'keeps').slice(0, 8).map(v => Math.round(v)).sort((a, b) => a - b), top = Math.max(...x), m = iqm(x);
  return <Figure id="middle"><p className="rlc-name">Score of each run, from lowest to highest</p><Canvas label={`Eight runs in order: ${x.join(', ')}. The lowest two and the highest two are left out. The middle four average ${num(m, 1)}.`} max={360} height={150}>
    {E => { const w = (E - 8) / 8, Y = v => 116 - (v / top) * 88;
      return <g>{x.map((v, i) => { const inside = i > 1 && i < 6, cx = 4 + (i + 0.5) * w; return <g key={i}><R x={cx - w * 0.32} y={Y(v)} w={w * 0.64} h={116 - Y(v)} r={0} c={inside ? ink.keeps : ink.axis} fill={inside ? ink.keeps : ink.ground} o={inside ? 0.45 : 1} dash={inside ? undefined : '3 3'} /><T x={cx} y={Y(v) - 5} c={inside ? ink.text : ink.muted}>{v}</T></g>; })}
        <L plain c={ink.axis} p={[[4, 116], [E - 4, 116]]} /><T x={4 + w} y={130} c={ink.muted}>dropped</T><T x={4 + 4 * w} y={130} c={ink.keeps}>mean {num(m, 1)}</T><T x={4 + 7 * w} y={130} c={ink.muted}>dropped</T></g>; }}
  </Canvas></Figure>;
}

export const FOUR = [['CartPole', 50], ['CartPole', 500], ['Pendulum', 50], ['Mountain Car', 200], ['Grid', 20]];
export const REFERENCE = { CartPole: [21.7, 500], Pendulum: [-1202.6, -146.1], 'Mountain Car': [-999.8, -119.3], Grid: [-34.1, 3.1] };
const normal = (task, v) => (v - REFERENCE[task][0]) / (REFERENCE[task][1] - REFERENCE[task][0]);

export function TasksFigure() {
  const { data, error } = useSaved('scores.json');
  if (!data) return <Waiting error={error} what="saved scores" />;
  return <Figure id="tasks"><p className="rlc-name">Normalised score: random moves 0, simple rule 1</p>{FOUR.map(([task, limit]) => <div key={task + limit}><p className="rlc-name"><strong>{task === 'Grid' ? 'Courier grid' : task}</strong>, training limit {limit}</p>
    <Canvas label={`${task}, training limit ${limit}: 200 runs of each learner on a scale where random moves are 0 and a simple rule is 1. ${ARMS.map(([copy]) => `${copy}: middle-half mean ${num(iqm(scoresOf(data, task, limit, copy).map(v => normal(task, v))), 2)}`).join('; ')}.`} max={400} height={62}>
      {E => { const X = v => 44 + ((v + 0.25) / 1.35) * (E - 50);
        return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash="2 3" p={[[X(v), 2], [X(v), 48]]} /><T x={X(v)} y={60} c={ink.muted}>{v}</T></g>)}
          {ARMS.map(([copy, c, shape], j) => { const xs = scoresOf(data, task, limit, copy).map(v => normal(task, v)), y = 13 + j * 23;
            return <g key={copy}><T x={2} y={y + 3.5} a="start" c={c}>{copy}</T>{xs.map((v, i) => <Mark key={i} x={X(v)} y={y + ((i * 0.618) % 1 - 0.5) * 13} c={c} size={1.1} shape={shape} />)}
              <L plain c={ink.point} sw={2.4} p={[[X(iqm(xs)), y - 9], [X(iqm(xs)), y + 9]]} /></g>; })}</g>; }}
    </Canvas></div>)}
    <Key items={[{ name: 'one run', shape: 'circle', c: ink.neutral }, { name: 'IQM of the 200 runs (upright line)', line: true, c: ink.point }]} /></Figure>;
}

export function ProfileFigure() {
  const { data, error } = useSaved('scores.json');
  if (!data) return <Waiting error={error} what="saved scores" />;
  const levels = Array.from({ length: 111 }, (_, i) => i / 100), tasks = FOUR.filter(([task, limit]) => !(task === 'CartPole' && limit === 500));
  const share = copy => { const groups = tasks.map(([task, limit]) => scoresOf(data, task, limit, copy).map(v => normal(task, v))); return levels.map(x => mean(groups.map(g => g.filter(v => v > x).length / g.length))); };
  return <Figure id="profile"><p className="rlc-name">Share of runs that score above each level</p><Canvas label="Performance profile: the share of runs, averaged over four tasks, that score above each level from 0 to 1.1, one falling line per learner." max={400} height={176}>
    {E => { const X = x => 34 + (x / 1.1) * (E - 42), Y = s => 142 - s * 128;
      return <g><L plain c={ink.axis} p={[[34, 12], [34, 142], [E - 8, 142]]} />{[0, 0.5, 1].map(s => <T key={s} x={29} y={Y(s) + 3.5} a="end">{s}</T>)}<L plain c={ink.axis} sw={1} dash="2 3" p={[[34, Y(0.5)], [E - 8, Y(0.5)]]} />
        {[0, 0.25, 0.5, 0.75, 1].map(x => <T key={x} x={X(x)} y={156}>{x}</T>)}<T x={E - 8} y={171} a="end">normalised score</T>
        {ARMS.map(([copy, c]) => <L key={copy} plain c={c} sw={2.3} dash={copy === 'stops' ? '6 4' : undefined} p={share(copy).map((s, i) => [X(levels[i]), Y(s)])} />)}</g>; }}
  </Canvas><Key items={[{ name: 'keeps', line: true, c: ink.keeps }, { name: 'stops', line: true, c: ink.stops, dash: '6 4' }]} /></Figure>;
}

/** Scores against the constant that was added to every reward. */
export function ConstantFigure() {
  const { data, error } = useSaved('scores.json');
  if (!data) return <Waiting error={error} what="saved scores" />;
  const panels = [['Pendulum', [0, 5, 17], [-1200, -700], [-1200, -1000, -800]], ['CartPole', [0, -1, -2], [60, 180], [60, 100, 140, 180]]];
  return <Figure id="constant"><p className="rlc-name">The three constants stand at equal distances, not to scale.</p><div className="rlc-pair">{panels.map(([task, constants, [low, high], ticks]) => <div key={task}><p className="rlc-name"><strong>{task}</strong>, training limit 50: mean score</p>
    <Canvas label={`${task}: mean score of 200 runs. ${constants.map(c => `Constant ${num(c)}: ${ARMS.map(([copy]) => `${copy} ${num(mean(scoresOf(data, task, 50, copy, c)), 0)}`).join(', ')}`).join('. ')}.`} max={300} height={168}>
      {E => { const X = i => 66 + i * (E - 92) / 2, Y = v => 134 - ((v - low) / (high - low)) * 122;
        return <g><L plain c={ink.axis} p={[[42, 8], [42, 134], [E - 4, 134]]} />{ticks.map(v => <T key={v} x={37} y={Y(v) + 3.5} a="end">{num(v)}</T>)}
          {constants.map((c, i) => <T key={c} x={X(i)} y={148}>{num(c)}</T>)}<T x={E - 4} y={163} a="end">constant added</T>
          {ARMS.map(([copy, color, shape], j) => { const points = constants.map((c, i) => { const s = scoresOf(data, task, 50, copy, c), m = mean(s), half = 1.96 * Math.sqrt(mean(s.map(v => (v - m) ** 2)) / s.length); return [X(i) + (j ? 5 : -5), m, half]; });
            return <g key={copy}><L plain c={color} sw={1.6} dash={copy === 'stops' ? '6 4' : undefined} p={points.map(([x, m]) => [x, Y(m)])} />{points.map(([x, m, half], i) => <g key={i}><L plain c={color} sw={2} p={[[x, Y(m - half)], [x, Y(m + half)]]} /><Mark x={x} y={Y(m)} c={color} size={3.6} shape={shape} /></g>)}</g>; })}</g>; }}
    </Canvas></div>)}</div><Key items={[{ name: 'keeps', shape: 'circle', c: ink.keeps }, { name: 'stops', shape: 'square', c: ink.stops }, { name: 'upright line: mean ± 1.96 standard errors', line: true, c: ink.neutral }]} /></Figure>;
}
