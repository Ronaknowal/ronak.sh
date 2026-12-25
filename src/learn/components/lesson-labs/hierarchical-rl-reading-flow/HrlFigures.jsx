import { C, Canvas, Figure, Key, L, R, T, fixed, ink } from './HrlShared.jsx';
import { GATES, PLAN, START, TROUGH, WHISTLES, at, cells, way } from '../../../data/hierarchical-rl-model.js';
import { ending, shares, solvedCurves } from '../../../data/hierarchical-rl-results.js';

/* Drawings of the hierarchical RL lesson. */

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

export const CELL = 15.4;
export const WIDE = CELL * 15, TALL = CELL * 13;
/** The four fields. `tint(s)` returns [colour, strength] or null. `goal` is ringed. x is the left edge. */
export function Fields({ x, y = 2, tint, goal, children, names = true, clear = false, onPick }) {
  const mid = s => [x + (cells[s][1] + 0.5) * CELL, y + (cells[s][0] + 0.5) * CELL];
  const letter = (s, text, c) => { const [a, b] = mid(s); return <T x={a} y={b + 3.6} c={c} b>{text}</T>; };
  const [gx, gy] = goal === undefined ? [0, 0] : mid(goal);
  return <g>
    {PLAN.flatMap((row, r) => [...row].map((ch, c) => ch === '#' && <R key={`${r}:${c}`} x={x + c * CELL} y={y + r * CELL} w={CELL} h={CELL} r={0} c={ink.wall} fill={ink.wall} sw={0.5} />))}
    {cells.map(([r, c], s) => { const t = tint && tint(s); return <g key={s} onClick={onPick && (() => onPick(s))} style={onPick && { cursor: 'pointer' }}><R x={x + c * CELL} y={y + r * CELL} w={CELL} h={CELL} r={0} c="#2b2824" fill={t ? t[0] : ink.ground} o={t ? t[1] : 1} sw={0.8} /></g>; })}
    {children && children(mid)}
    {goal !== undefined && <C x={gx} y={gy} r={7} c={ink.goal} fill="none" sw={2.6} />}
    {names && <>{letter(START, 'D', ink.text)}{goal !== TROUGH && letter(TROUGH, 'T', ink.goal)}{Object.entries(GATES).map(([k, s]) => <g key={k}>{clear && <C x={mid(s)[0]} y={mid(s)[1]} r={5.6} c="none" fill={ink.ground} />}{letter(s, k, ink.neutral)}</g>)}</>}
  </g>;
}
const between = E => (E - WIDE) / 2;
/** Starts a line beside a letter, not on it. */
const fromEdge = ([[x0, y0], [x1, y1], ...rest], gap = 7) => [[x0 + gap * Math.sign(x1 - x0), y0 + gap * Math.sign(y1 - y0)], [x1, y1], ...rest];
const toEdge = p => fromEdge([...p].reverse()).reverse();

/* ------------------------------------------------ section 1 */

export function FieldsFigure() {
  const first = way(WHISTLES[2], START);
  return <Figure id="fields">
    <Canvas label="Plan of a farm: four fields, two above and two below, divided by hedges. Each hedge has one gate: n between the upper fields, w between the left fields, e between the right fields, s between the lower fields. The dog starts at D in the upper left corner. The trough T stands inside the lower right field. A line shows the whistle to gate w: eight single steps from D." height={TALL + 4} max={236}>
      {E => <Fields x={between(E)}>{mid => <L c={ink.whistle} sw={2.6} p={toEdge(fromEdge(first.map(mid)))} />}</Fields>}
    </Canvas>
    <Key items={[{ name: 'one whistle, “go to gate w”: 8 steps, 1 decision', line: true, c: ink.whistle }]} />
    <p className="hrl-caption-note">D is where the dog starts, T the trough. The letters n, w, e and s mark the four gates.</p>
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function ThreeWaysFigure() {
  const to = (goal, s) => { const o = WHISTLES.find(x => x.target === goal && (x.start.has(s))); return way(o, s); };
  const s = at(3, 5);
  /* A straight or once bent way inside one field. acrossFirst: first along the row. */
  const line = (a, b, acrossFirst = false) => {
    const p = [a], [r2, c2] = cells[b];
    let [r, c] = cells[a];
    const down = () => { while (r !== r2) { r += Math.sign(r2 - r); p.push(at(r, c)); } }, across = () => { while (c !== c2) { c += Math.sign(c2 - c); p.push(at(r, c)); } };
    if (acrossFirst) { across(); down(); } else { down(); across(); }
    return p;
  };
  const join = parts => parts.reduce((p, q) => [...p, ...q.slice(1)]);
  const tree1 = at(3, 3), tree2 = at(9, 3), { n, w, e, s: south } = GATES;
  const panels = [
    ['best: 15 steps', ink.whistle, join([to(w, s), to(south, w), line(south, TROUGH, true)])],
    ['nearest gate first: 17', ink.warn, join([to(n, s), to(e, n), line(e, TROUGH)])],
    ['by the trees: 19', ink.tree, join([line(s, tree1), to(w, tree1), line(w, at(9, 4)), [at(9, 4), tree2], line(tree2, at(10, 3)), line(at(10, 3), south), line(south, TROUGH, true)])],
  ];
  return <Figure id="ways">
    {panels.map(([title, c, path]) => <Canvas key={title} label={`The fields with a way of ${path.length - 1} steps from row 3, column 5 to the trough. ${title}.`} height={TALL + 20} max={236}>
      {E => <g><T x={between(E)} y={12} a="start" c={c} b>{title}</T>
        <Fields x={between(E)} y={18} clear>{mid => <g>{c === ink.tree && [tree1, tree2].map(t => <R key={t} x={mid(t)[0] - 6} y={mid(t)[1] - 6} w={12} h={12} c={ink.tree} />)}
          <C x={mid(s)[0]} y={mid(s)[1]} r={3.4} c={c} fill={c} /><L c={c} sw={2.6} p={toEdge(path.map(mid))} /></g>}</Fields></g>}
    </Canvas>)}
    <p className="hrl-caption-note">The dot is the start, row 3, column 5. In the last map the squares are the two trees.</p>
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function AgreeFigure() {
  const row = (y, name, what, yes) => <g key={name}><T x={2} y={y} a="start" c={ink.text}>{name}</T><T x={84} y={y} a="start" c={ink.muted}>{what}</T>
    <T x={234} y={y} a="end" c={yes ? ink.whistle : ink.muted} b={yes}>{yes ? 'updated' : 'not'}</T></g>;
  return <Figure id="agree">
    <Canvas label="The dog stands in row 3, column 3 and steps down. The move down is updated. The whistle to gate w would also have gone down here, so it is updated. The whistle to gate n would have gone down as well, so it is updated too." height={150} max={236}>
      {E => { const x = (E - 236) / 2, a = 34; return <g>
        {[0, 1].map(i => <R key={i} x={x + a} y={8 + i * 26} w={26} h={26} r={0} c={ink.line} />)}
        <T x={x + a + 13} y={25} c={ink.text} b>S</T><L c={ink.move} sw={3} p={[[x + a + 13, 29], [x + a + 13, 50]]} />
        <T x={x + 76} y={25} a="start">one step down,</T><T x={x + 76} y={40} a="start">whoever chose it</T>
        <g>{row(86, 'move down', '', true)}{row(104, 'to gate w', 'would go down', true)}{row(122, 'to gate n', 'would go down', true)}{row(140, 'move left', '', false)}</g>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 6 */

const lines = [['moves', 'moves', ink.move], ['moves, replay', 'moves, walk replayed backwards', ink.tree, '2 3'], ['gates', 'moves and whistles, only moves learned', ink.whistle, '7 4'], ['gates, whole', 'moves and whistles, whistles learned as a whole', ink.whistle]];
export function SolvedFigure() {
  const panel = (goal, title) => <Canvas key={goal} label={`${title}. Share of 100 runs that have solved the task, against steps. ${lines.map(([k, name]) => `${name}: ${solvedCurves[goal][k][20]} after 10,000 steps and ${solvedCurves[goal][k].at(-1)} after 60,000`).join('. ')}.`} height={170} max={300}>
    {E => { const x0 = 32, x1 = E - 10, y0 = 34, y1 = 136, xs = v => x0 + (v / 60000) * (x1 - x0), ys = v => y1 - (v / 100) * (y1 - y0); return <g>
      <T x={E - 4} y={11} a="end" c={ink.text} b>{title}</T>
      <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [50, '50'], [100, '100']]} xTicks={[[0, '0'], [30000, '30,000'], [60000, '60,000', 'end']]} xName="steps" yName="runs solved" />
      {lines.map(([k, , c, dash]) => <L key={k} plain c={c} dash={dash} sw={2.4} p={solvedCurves[goal][k].map((v, i) => [xs(500 * i), ys(v)])} />)}
    </g>; }}
  </Canvas>;
  return <Figure id="solved">{panel('trough', 'goal: the trough')}{panel('gate', 'goal: gate s')}
    <Key items={lines.map(([, name, c, dash]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

export function RelabelFigure() {
  const strip = (E, y, title, c, rewards, end) => { const w = (E - 4) / 5; return <g key={title}>
    <T x={2} y={y} a="start" c={c} b>{title}</T>
    {rewards.map((r, i) => <g key={i}><R x={2 + i * w} y={y + 7} w={w} h={22} r={0} c={i === 4 && r === '1' ? c : ink.line} sw={i === 4 && r === '1' ? 2.4 : 1.2} /><T x={2 + (i + 0.5) * w} y={y + 21.6} c={r === '1' ? c : ink.neutral}>{r}</T></g>)}
    <T x={E - 2} y={y + 43} a="end" c={c}>{end}</T>
  </g>; };
  return <Figure id="relabel">
    <Canvas label="One walk of five steps, written down twice. For the goal trough every reward is 0 and the walk was cut. For the goal oak the last reward is 1 and the walk ended there." height={158} max={270}>
      {E => { const w = (E - 4) / 5; return <g>
        {['step 1', '2', '3', '4', '5'].map((t, i) => <T key={t} x={2 + (i + 0.5) * w} y={11} c={ink.muted}>{t}</T>)}
        {strip(E, 32, 'goal: the trough', ink.move, ['0', '0', '0', '0', '0'], 'cut at the oak')}
        {strip(E, 106, 'goal: the oak', ink.goal, ['0', '0', '0', '0', '1'], 'ended at the oak')}
      </g>; }}
    </Canvas>
    <p className="hrl-caption-note">Each box is one step of the same walk; the number in it is the reward for that goal.</p>
  </Figure>;
}

const arms = [['later', 'its own goal and 4 later goals', ink.goal], ['random', 'its own goal and 4 random goals', ink.whistle, '7 4'], ['older', 'its own goal and 4 rows of older walks', ink.tree, '2 3'], ['own', 'its own goal only', ink.move]];
export function ShareFigure() {
  return <Figure id="shares">
    <Canvas label={`Share of all pairs of start and goal that arrive, against steps, median of 30 runs. After 40,000 steps: ${arms.map(([k, name]) => `${name} ${fixed(shares[k].at(-1), 2)}`).join('; ')}.`} height={158} max={300}>
      {E => { const x0 = 32, x1 = E - 10, y0 = 24, y1 = 124, xs = v => x0 + (v / 40000) * (x1 - x0), ys = v => y1 - (v / 0.5) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.25, '0.25'], [0.5, '0.5']]} xTicks={[[0, '0'], [20000, '20,000'], [40000, '40,000', 'end']]} xName="steps" yName="share of pairs that arrive" />
        {arms.map(([k, , c, dash]) => <L key={k} plain c={c} dash={dash} sw={2.4} p={[[xs(0), ys(0)], ...shares[k].map((v, i) => [xs(1000 * (i + 1)), ys(v)])]} />)}
      </g>; }}
    </Canvas>
    <Key items={arms.map(([, name, c, dash]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}

/* ------------------------------------------------ section 10 */

export function NotebookFigure() {
  const bar = (E, y, name, n, v, c) => { const x0 = 2, w = E - 4; return <g key={name}>
    <T x={2} y={y} a="start" c={ink.text}>{name}</T><T x={E - 2} y={y} a="end" c={c} b>{n}</T>
    <R x={x0} y={y + 6} w={w} h={13} r={0} c={ink.axis} sw={1} /><R x={x0} y={y + 6} w={w * v} h={13} r={0} c={c} fill={c} o={0.4} />
  </g>; };
  return <Figure id="notebook">
    <Canvas label="Share of whistles after which the dog arrived. 100 old rows: 0.2. 20 new rows: 0.9. All 120 rows together: 0.317, far from the dog of today." height={106} max={270}>
      {E => <g>{bar(E, 12, '100 old rows', '0.2', 0.2, ink.move)}{bar(E, 48, '20 new rows', '0.9', 0.9, ink.whistle)}{bar(E, 84, 'all 120 rows', '0.317', 0.31667, ink.warn)}</g>}
    </Canvas>
    <p className="hrl-caption-note">Each bar is the share of whistles after which the dog reached the gate; a full bar would be all of them.</p>
  </Figure>;
}

const margins = [['0.0', 'no margin', ink.warn], ['0.01', 'margin 0.01', ink.tree, '7 4'], ['0.05', 'margin 0.05', ink.whistle]];
export function EndingFigure() {
  return <Figure id="ending">
    <Canvas label={`Mean chance that an option ends in the next cell, against updates. After 400 updates: ${margins.map(([k, name]) => `${name} ${fixed(ending[k].at(-1), 2)}`).join('; ')}.`} height={150} max={300}>
      {E => { const x0 = 32, x1 = E - 10, y0 = 24, y1 = 116, xs = v => x0 + (v / 400) * (x1 - x0), ys = v => y1 - (v / 0.6) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.3, '0.3'], [0.6, '0.6']]} xTicks={[[0, '0'], [200, '200'], [400, '400', 'end']]} xName="updates" yName="chance to end, per step" />
        {margins.map(([k, , c, dash]) => <L key={k} plain c={c} dash={dash} sw={2.4} p={ending[k].map((v, i) => [xs(10 * i), ys(v)])} />)}
      </g>; }}
    </Canvas>
    <Key items={margins.map(([, name, c, dash]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}
