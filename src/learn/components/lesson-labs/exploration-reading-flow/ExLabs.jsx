import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, shapeOf } from './ExShared.jsx';
import { Axes, Route } from './ExFigures.jsx';
import { LAB_PULLS, LAB_RUNS, UCB1, betaDensity, bonusTable, chanceBest, constantEpsilon, decayingEpsilon, epsilonRuns, gaps, routes, totalOf, winners } from '../../../data/exploration-model.js';
import { changeRuns } from '../../../data/exploration-results.js';

/* Labs of the exploration lesson. */

const percent = p => (p > 0 && p < 0.005 ? 'under 1%' : `${Math.round(100 * p)}%`);

/** Lab A: epsilon-greedy, computed in the page. */
export function EpsilonLab() {
  const [kind, setKind] = useState('constant'), [epsilon, setEpsilon] = useState(0.1), [c, setC] = useState(5);
  const at = kind === 'constant' ? constantEpsilon(epsilon) : decayingEpsilon(c);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const x = useMemo(() => epsilonRuns(at), [kind, epsilon, c]);
  return <FlowLab id="exp-epsilon-lab" label="What does exploring cost?">
    <Canvas label={`Mean pulls of each route: ${routes.map((r, i) => `${r} ${Math.round(x.pulls[i])}`).join(', ')}. Regret ${fixed(x.regret, 1)}.`} height={140} max={300}>
      {E => { const x0 = 66, w = E - x0 - 42; return <g>
        {routes.map((r, i) => { const y = 20 + i * 40, n = x.pulls[i]; return <g key={r}><Route x={0} y={y + 14} name={r} />
          <R x={x0} y={y} w={w} h={20} r={0} c={ink.axis} sw={1} /><R x={x0} y={y} w={Math.max(1, (n / LAB_PULLS) * w)} h={20} r={0} c={ink[r]} fill={ink[r]} o={0.4} />
          <T x={E - 2} y={y + 14} a="end" c={ink.text}>{fixed(n * gaps[i], 1)}</T><T x={x0 + 2} y={y + 32} a="start" c={ink.muted}>{Math.round(n)} pulls × gap {gaps[i]}</T></g>; })}
        <T x={E - 2} y={12} a="end" c={ink.muted}>regret</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="ε" value={kind} onChange={setKind} options={[['constant', 'stays the same'], ['decaying', 'shrinks']]} />
      {kind === 'constant' ? <FlowSlider name="ε" value={epsilon} onChange={setEpsilon} min={0} max={1} step={0.02} format={v => fixed(v, 2)} />
        : <FlowSlider name="c" value={c} onChange={setC} min={1} max={60} step={1} />}
    </FlowControls>
    <FlowReadout>Regret after {LAB_PULLS.toLocaleString('en-US')} pulls: <strong>{fixed(x.regret, 1)}</strong>, the mean of {LAB_RUNS.toLocaleString('en-US')} runs. In <strong>{percent(x.stuck)}</strong> of the runs, Market got less than half of the pulls.{kind === 'decaying' ? ` ε is 1 for the first ${3 * c} pulls and ${fixed((3 * c) / LAB_PULLS, 3)} at the end.` : ''}</FlowReadout>
  </FlowLab>;
}

/** Lab B: one table of counts, asked by three rules. */
export function CountsLab() {
  const [good, setGood] = useState([2, 6, 3]), [late, setLate] = useState([2, 4, 3]), [at, setAt] = useState(2), [cBonus, setBonus] = useState(1.4);
  const c = Math.abs(cBonus - 1.4) < 1e-9 ? UCB1 : cBonus;
  const rows = bonusTable(good, late, c), beliefs = good.map((g, a) => [1 + g, 1 + late[a]]);
  const chance = useMemo(() => chanceBest(good.map((g, a) => [1 + g, 1 + late[a]])), [good, late]);
  const change = set => v => set(old => old.map((x, a) => (a === at ? v : x)));
  const say = list => list.map(a => routes[a]).join(' or '), best = winners(rows.map(r => (r.n ? r.average : Infinity))), next = winners(rows.map(totalOf));
  const points = Array.from({ length: 61 }, (_, i) => Math.min(0.9995, Math.max(0.0005, i / 60)));
  const top = Math.max(...beliefs.flatMap(([x, y]) => points.map(p => betaDensity(p, x, y))));
  return <FlowLab id="exp-counts-lab" label="Which route does each rule want?">
    <Canvas label={routes.map((r, a) => `${r}: ${good[a]} on time, ${late[a]} late; ${rows[a].n ? `average ${fixed(rows[a].average, 2)}, total ${fixed(totalOf(rows[a]), 2)}` : 'never tried'}; chance of the largest draw ${percent(chance[a])}`).join('. ')} height={214} max={300}>
      {E => { const x0 = 66, x1 = E - 8, xs = v => x0 + (v / 3) * (x1 - x0); return <g>
        {routes.map((r, a) => { const base = 52 + a * 64, row = rows[a], end = Math.min(3, totalOf(row)), [x, y] = beliefs[a]; return <g key={r}>
          <Route x={0} y={base - 18} name={r} /><T x={0} y={base - 4} a="start" c={ink.muted}>{good[a]} of {row.n}</T>
          <L plain close c={ink[r]} fill={ink[r]} o={0.2} sw={1.4} p={[[xs(0), base], ...points.map(p => [xs(p), base - (betaDensity(p, x, y) / top) * 38]), [xs(1), base]]} />
          {row.n > 0 && <><L plain c={ink[r]} sw={2} dash="4 3" p={[[xs(row.average), base + 7], [xs(end), base + 7]]} /><L plain c={ink[r]} sw={3} p={[[xs(end), base + 2], [xs(end), base + 12]]} /><Mark x={xs(row.average)} y={base + 7} size={3.8} shape={shapeOf[r]} c={ink[r]} /></>}
          <T x={E - 2} y={base - 8} a="end" c={ink.text}>{row.n ? `total ${fixed(totalOf(row), 2)}` : 'try it first'}</T></g>; })}
        {[0, 1, 2, 3].map(v => <T key={v} x={xs(v)} y={208} c={ink.muted}>{v}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Change" value={at} onChange={setAt} options={routes.map((r, a) => [a, r])} />
      <FlowSlider name="On time" value={good[at]} onChange={change(setGood)} min={0} max={10} step={1} />
      <FlowSlider name="Late" value={late[at]} onChange={change(setLate)} min={0} max={10} step={1} />
      <FlowSlider name="Bonus constant" value={cBonus} onChange={setBonus} min={0} max={2} step={0.1} format={v => (Math.abs(v - 1.4) < 1e-9 ? '√2 (UCB1)' : fixed(v, 1))} />
    </FlowControls>
    <FlowReadout>Best average: <strong>{say(best)}</strong>. Average plus bonus: <strong>{say(next)}</strong>. One draw per route takes {routes.map((r, a) => <span key={r}>{a ? ', ' : ''}{r} <strong>{percent(chance[a])}</strong></span>)} of the time.</FlowReadout>
  </FlowLab>;
}

/** Lab C: saved runs of a world that changes. */
export function ChangeLab() {
  const [world, setWorld] = useState('Market falls'), [rule, setRule] = useState('thompson'), [place, setPlace] = useState({ thompson: 0, epsilon: 0 });
  const list = changeRuns[rule], row = list[place[rule]], x = row[world];
  const memory = v => (rule === 'thompson' ? (list[v].memory === '1' ? '1 (nothing fades)' : list[v].memory) : list[v].memory === 'average' ? '1/n (plain average)' : list[v].memory);
  const news = { 'Market falls': 'Market falls to 0.3', 'Hill rises': 'Hill rises to 0.9', 'no change': 'nothing changes' }[world];
  return <FlowLab id="exp-change-lab" label="How fast should old mornings fade?">
    <Canvas label={`Share of runs on each route over 2,000 pulls. After pull 1,000 ${news}. In the last 50 pulls: ${routes.map((r, a) => `${r} ${percent(x.share.at(-1)[a])}`).join(', ')}.`} height={184} max={300}>
      {E => { const x0 = 32, x1 = E - 6, y0 = 34, y1 = 152, xs = v => x0 + (v / 2000) * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <T x={xs(1000)} y={11} c={ink.text}>{news}</T><L plain c={ink.text} sw={1.2} dash="3 3" p={[[xs(1000), 16], [xs(1000), y1]]} />
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xTicks={[[0, '0'], [1000, '1,000'], [2000, '2,000', 'end']]} xName="pulls" yName="share" />
        {routes.map((r, a) => <g key={r}><L plain c={ink[r]} sw={2.2} p={x.share.map((s, i) => [xs(25 + i * 50), ys(s[a])])} />
          {x.share.map((s, i) => i % 9 === 4 + a && <Mark key={i} x={xs(25 + i * 50)} y={ys(s[a])} size={3.8} shape={shapeOf[r]} c={ink[r]} />)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={routes.map(r => ({ name: r, shape: shapeOf[r], c: ink[r] }))} />
    <FlowControls>
      <FlowChoice label="After pull 1,000" value={world} onChange={setWorld} options={[['Market falls', 'Market falls to 0.3'], ['Hill rises', 'Hill rises to 0.9'], ['no change', 'nothing changes']]} />
      <FlowChoice label="Rule" value={rule} onChange={setRule} options={[['thompson', 'Thompson, counts fade'], ['epsilon', 'ε = 0.1, step size']]} />
      <FlowSlider name={rule === 'thompson' ? 'keep' : 'step size α'} value={place[rule]} onChange={v => setPlace(old => ({ ...old, [rule]: v }))} min={0} max={list.length - 1} step={1} format={memory} />
    </FlowControls>
    <FlowReadout>Regret of the last 1,000 pulls: <strong>{fixed(x.late, 1)}</strong> (95% interval {fixed(x.interval[0], 1)} to {fixed(x.interval[1], 1)}, 1,000 runs). All 2,000 pulls: {fixed(x.all, 1)}.</FlowReadout>
  </FlowLab>;
}
