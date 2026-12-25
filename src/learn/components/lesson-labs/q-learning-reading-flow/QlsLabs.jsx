import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, STYLE, T, ink, num } from './QlsShared.jsx';
import { BestArrows, Board, ReturnPlot, blocks } from './QlsFigures.jsx';
import { ACTIONS, EPISODES, LEARNERS, ROADS, bestQ, buildCliff, follow, oneTable, readBoth, roadReturn, trainRun, twoTables } from '../../../data/q-learning-models.js';

const ROAD_NAME = { '-13': 'edge', '-15': 'middle', '-17': 'top' };

/* ------------------------------------------------------------ section 3 */

const START_VALUES = [-9, -101, -11, -8];
export function TargetsLab() {
  const [values, setValues] = useState(START_VALUES), [drawn, setDrawn] = useState(3), [epsilon, setEpsilon] = useState(0.1);
  const top = Math.max(...values), best = values.map(v => v === top), ties = best.filter(Boolean).length;
  const chance = best.map(b => epsilon / 4 + (b ? (1 - epsilon) / ties : 0)), average = readBoth(values, 0, epsilon);
  const spread = Math.sqrt(values.reduce((sum, v, a) => sum + chance[a] * (v - average) ** 2, 0));
  const rows = [
    { name: 'SARSA', reads: 'the drawn action', on: a => a === drawn, value: values[drawn], note: () => '' },
    { name: 'expected SARSA', reads: 'the average', on: a => chance[a] > 0, value: average, note: a => `${num(chance[a] * 100, 1)}%` },
    { name: 'Q-learning', reads: 'the largest', on: a => best[a], value: top, note: () => '' },
  ];
  return <FlowLab id="qls-targets-lab" label="What does each method read from the next state?">
    {rows.map(({ name, reads, on, value, note }, i) => <div key={name}><p className="qls-name"><strong style={{ color: STYLE[name].c }}>{name}</strong>, {reads}: −1 {value < 0 ? '−' : '+'} {num(Math.abs(value), 3)} = <strong>{num(value - 1, 3)}</strong></p>
      <Canvas label={`${name}: from the next state, lines lead to the four actions with values ${values.map((v, a) => `${ACTIONS[a]} ${num(v)}`).join(', ')}. It reads ${ACTIONS.filter((_, a) => on(a)).join(', ')}.`} max={330} height={note(0) ? 90 : 76}>
        {E => { const w = E / 4, x = a => (a + 0.5) * w;
          return <g>{values.map((v, a) => <g key={a}>
            <L plain c={on(a) ? STYLE[name].c : ink.axis} sw={on(a) ? (name === 'expected SARSA' ? 1.2 + 4 * chance[a] : 3.4) : 1} dash={on(a) ? undefined : '3 3'} p={[[E / 2 + (x(a) - E / 2) * 0.1, 19.5], [x(a), 38]]} />
            <C x={x(a)} y={40} r={4.4} c={on(a) ? STYLE[name].c : ink.axis} fill={on(a) ? STYLE[name].c : ink.ground} />
            <T x={x(a)} y={57} c={on(a) ? ink.text : ink.muted}>{ACTIONS[a]}</T><T x={x(a)} y={70} c={on(a) ? ink.text : ink.muted} b={on(a)}>{num(v)}</T>
            {note(a) && <T x={x(a)} y={84} c={ink.muted}>{note(a)}</T>}</g>)}
            <C x={E / 2} y={10} r={9} c={ink.point} /><T x={E / 2} y={13.4} c={ink.text}>s′</T></g>; }}
      </Canvas>
      {i === 0 && <FlowControls>
        <FlowChoice label="Next action drawn" options={ACTIONS.map((name, a) => [a, name])} value={drawn} onChange={setDrawn} />
      </FlowControls>}
      {i === 1 && <FlowControls><FlowSlider name={`Value of “${ACTIONS[drawn]}”`} value={values[drawn]} min={-120} max={0} step={1} onChange={v => setValues(values.map((old, a) => (a === drawn ? v : old)))} /><FlowSlider name="Exploration ε" value={epsilon} min={0} max={1} step={0.05} onChange={setEpsilon} format={v => num(v, 2)} /></FlowControls>}</div>)}
    <FlowReadout>Over many draws SARSA’s target averages <strong>{num(average - 1, 3)}</strong>, the same as expected SARSA’s, with a spread (standard deviation) of <strong>{num(spread, 1)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export const EPSILONS = [0, 0.002, 0.004, 0.006, 0.008, 0.01, 0.02, 0.03, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14, 0.16, 0.18, 0.2, 0.25, 0.3];
export const FALLS = [-1, -5, -20, -50, -100, -200];
export function RoadLab() {
  const [e, setE] = useState(11), [f, setF] = useState(4), epsilon = EPSILONS[e], fall = FALLS[f];
  const { Q, drive, value, roads } = useMemo(() => { const world = buildCliff(fall), table = bestQ(epsilon, world);
    return { Q: table, drive: follow(table, world), value: readBoth(table, 144, epsilon), roads: ROADS.map(({ name, row }) => [name, roadReturn(row, epsilon, world)]) }; }, [epsilon, fall]);
  const name = ROAD_NAME[drive.score], on = new Set(drive.cells);
  return <FlowLab id="qls-road-lab" label="When does the short road stop being the best one?">
    <Canvas label={`Best action in every cell for a cart that explores with chance ${epsilon} and pays ${num(-fall)} for a fall. From the start the arrows lead along the ${name} road.`} max={430} height={E => (E - 2) / 3 + 2}>
      {E => <Board E={E}>{(X, Y, u) => <g>{[...on].filter(s => s < 36).map(s => <R key={s} x={X(s % 12) - u / 2} y={Y(Math.floor(s / 12)) - u / 2} w={u} h={u} r={0} c="none" fill={ink.point} o={0.17} />)}<BestArrows Q={Q} X={X} Y={Y} u={u} on={on} /></g>}</Board>}
    </Canvas>
    <Key items={[{ name: 'best road from S', shape: 'square', c: '#5f5b54' }, { name: 'best action (two arrows: equally good)', line: true, c: ink.axis }]} />
    <FlowControls>
      <FlowSlider name="Exploration ε" value={e} min={0} max={EPSILONS.length - 1} step={1} onChange={setE} format={i => String(EPSILONS[i])} />
      <FlowSlider name="Pay for a fall" value={f} min={0} max={FALLS.length - 1} step={1} onChange={setF} format={i => num(FALLS[i])} />
    </FlowControls>
    <FlowReadout>Best: the <strong>{name}</strong> road, with an expected return of <strong>{num(value, 2)}</strong>. Driving by a fixed rule along each road earns: {roads.map(([road, v]) => `${road} ${num(v, 2)}`).join(', ')}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export const STEPS = [0.1, 0.3, 0.5, 0.7, 0.9], EXPLORE = [0, 0.02, 0.05, 0.1, 0.2, 0.3];
export function LearnLab() {
  const [a, setA] = useState(2), [e, setE] = useState(3), [seed, setSeed] = useState(1), alpha = STEPS[a], epsilon = EXPLORE[e];
  const runs = useMemo(() => { const world = buildCliff(); return LEARNERS.map(name => { const { Q, returns } = trainRun(name, alpha, epsilon, seed, world), tail = returns.slice(-100);
    return { name, points: blocks(returns, 20), last: tail.reduce((x, y) => x + y, 0) / tail.length, score: follow(Q, world).score }; }); }, [alpha, epsilon, seed]);
  return <FlowLab id="qls-learn-lab" label="Do the two scores rank the learners the same way?">
    <Canvas label={`Training return of one run of each learner, averaged over blocks of 20 episodes. ${runs.map(r => `${r.name} ends at ${num(r.last, 1)}`).join('; ')}.`} max={430} height={180}>
      {E => <ReturnPlot E={E} top={8} bottom={146} lowest={Math.min(...runs.flatMap(r => r.points.map(p => p[1])))} width={EPISODES} ticks={[0, 250, 500]} series={runs} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step size α" value={a} min={0} max={STEPS.length - 1} step={1} onChange={setA} format={i => String(STEPS[i])} />
      <FlowSlider name="Exploration ε" value={e} min={0} max={EXPLORE.length - 1} step={1} onChange={setE} format={i => String(EXPLORE[i])} />
      <button type="button" onClick={() => setSeed(seed % 6 + 1)}>Another run ({seed} of 6)</button>
    </FlowControls>
    <div aria-live="polite"><Key items={runs.map(({ name, last, score }) => ({ name: <><strong>{name}</strong>: training {num(last, 1)}, evaluation {score === null ? 'never arrives' : `${num(score)}${ROAD_NAME[score] ? ` (${ROAD_NAME[score]})` : ''}`}</>, line: true, ...STYLE[name] }))} /></div>
  </FlowLab>;
}

/* ------------------------------------------------------------ sections 8 and 9 */

export const SAMPLES = [2, 4, 6, 8, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100];
export function GuessLab() {
  const [options, setOptions] = useState(10), [n, setN] = useState(6), [lead, setLead] = useState(0), samples = SAMPLES[n];
  const { one, two } = useMemo(() => ({ one: oneTable(options, samples, lead), two: twoTables(options, samples, lead) }), [options, samples, lead]);
  const bars = [['one table', one, ink.max], ['two tables', two, ink.neutral]], say = v => (Math.abs(v) < 0.005 ? 'no error' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`);
  return <FlowLab id="qls-guess-lab" label="When does one table guess too high, and when do two guess too low?">
    <Canvas label={`Average error of the value given to the best option. One table: ${say(one)}. Two tables: ${say(two)}.`} max={400} height={112}>
      {E => { const X = v => 12 + (v + 0.7) / 2.1 * (E - 24);
        return <g>{[-0.5, 0, 0.5, 1].map(v => <g key={v}><L plain c={v ? '#3a3631' : ink.text} sw={v ? 0.8 : 1.4} p={[[X(v), 18], [X(v), 34]]} /><L plain c={v ? '#3a3631' : ink.text} sw={v ? 0.8 : 1.4} p={[[X(v), 58], [X(v), 82]]} /><T x={X(v)} y={96} c={ink.muted}>{num(v)}</T></g>)}
          {bars.map(([name, v, c], i) => <g key={name}><T x={E - 2} y={14 + i * 40} a="end" c={c}>{name}</T><R x={X(Math.min(0, v))} y={19 + i * 40} w={Math.max(1.6, Math.abs(X(v) - X(0)))} h={14} r={0} c={c} fill={c} o={0.55} /></g>)}
          <T x={E / 2} y={110} c={ink.muted}>average error</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Options" value={options} min={1} max={20} step={1} onChange={setOptions} />
      <FlowSlider name="Samples of each option" value={n} min={0} max={SAMPLES.length - 1} step={1} onChange={setN} format={i => String(SAMPLES[i])} />
      <FlowSlider name="Lead of the best option" value={lead} min={0} max={1} step={0.1} onChange={setLead} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>One table: <strong>{say(one)}</strong>. Two tables with {samples / 2} samples of each option in each: <strong>{say(two)}</strong>. One sample has a spread of 1.</FlowReadout>
  </FlowLab>;
}
