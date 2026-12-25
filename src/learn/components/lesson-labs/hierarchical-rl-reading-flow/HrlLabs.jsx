import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink, num } from './HrlShared.jsx';
import { Fields, TALL, WIDE } from './HrlFigures.jsx';
import { GATES, S, START, TROUGH, cells, crossings, next, plan, timed } from '../../../data/hierarchical-rl-model.js';
import { waits } from '../../../data/hierarchical-rl-results.js';

/* Labs of the hierarchical RL lesson. */

const count = n => Math.round(n).toLocaleString('en-US');

export function TimeLab() {
  const [a, setA] = useState(3), [b, setB] = useState(5), [gamma, setGamma] = useState(0.9);
  const x = timed(a, b, gamma);
  return <FlowLab id="hrl-time-lab" label="What does the time inside a choice do to its value?">
    <Canvas label={`Two time lines. One whistle takes ${a} steps, the other time ${b}. Bars show how much each step and the gate count. Value ${fixed(x.value, 2)}.`} height={134} max={290}>
      {E => { const w = (E - 34) / 9, line = (y, { k, discount }, name) => <g key={y}><T x={2} y={y - 34} a="start" c={ink.muted}>{name}</T>
        {Array.from({ length: k }, (_, i) => <R key={i} x={2 + i * w + 1.5} y={y - 28 * gamma ** i} w={w - 3} h={28 * gamma ** i} r={0} c={ink.move} fill={ink.move} o={0.35} />)}
        <L plain c={ink.axis} p={[[2, y], [E - 2, y]]} />
        <R x={2 + k * w + 1.5} y={y - 28 * discount} w={w - 3} h={28 * discount} r={0} c={ink.goal} fill={ink.goal} o={0.5} />
        <T x={6 + (k + 1) * w} y={y - 6} a="start" c={ink.goal}>gate</T></g>;
      return <g>{line(46, x.rows[0], `${a} ${a === 1 ? 'step' : 'steps'}, chance 1/2`)}{line(118, x.rows[1], `${b} ${b === 1 ? 'step' : 'steps'}, chance 1/2`)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Steps, one time" value={a} onChange={setA} min={1} max={7} step={1} />
      <FlowSlider name="Steps, other time" value={b} onChange={setB} min={1} max={7} step={1} />
      <FlowSlider name="Discount γ" value={gamma} onChange={setGamma} min={0.5} max={1} step={0.05} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Costs {fixed(x.reward, 2)}, and the gate counts {fixed(x.discount, 3)} of its 10. Value of the whistle: <strong>{fixed(x.value, 2)}</strong>. With one γ for the whole whistle: <strong>{fixed(x.wrong, 2)}</strong>.</FlowReadout>
    <p className="hrl-caption-note">Blue bars are steps, the amber bar is the gate. The height is the weight: γ once less for each step to the left.</p>
  </FlowLab>;
}

const sets = [['moves', 'moves'], ['gates', 'moves and gates'], ['only', 'gates only'], ['corners', 'moves and corners']];
export function PlanLab() {
  const [goal, setGoal] = useState('trough'), [set, setSet] = useState('moves'), [sweep, setSweep] = useState(3);
  const target = goal === 'trough' ? TROUGH : GATES.s;
  const x = useMemo(() => plan(target, set, 0), [target, set]);
  const n = Math.min(sweep, x.sweeps), right = x.right[n], known = right.filter(Boolean).length - 1, end = x.right.at(-1).filter(Boolean).length - 1;
  return <FlowLab id="hrl-plan-lab" label="How far does the value travel in one sweep?">
    <Canvas label={`The fields after ${n} sweeps: ${known} of 123 cells have their final value.`} height={TALL + 4} max={236}>
      {E => <Fields x={(E - WIDE) / 2} goal={target} tint={s => (right[s] && s !== target ? [ink.goal, 0.3] : null)} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Goal" value={goal} onChange={setGoal} options={[['trough', 'the trough'], ['gate', 'gate s']]} />
      <FlowChoice label="Choices" value={set} onChange={setSet} options={sets} />
      <FlowSlider name="Sweeps" value={sweep} onChange={setSweep} min={0} max={20} step={1} />
    </FlowControls>
    <FlowReadout>After {n} {n === 1 ? 'sweep' : 'sweeps'}{n < sweep ? ' nothing changes any more, and' : ''} <strong>{known} of 123</strong> cells have the right value. {end === 123 ? 'All have it' : `Only ${end} ever get it. That is settled`} after {x.sweeps} {x.sweeps === 1 ? 'sweep' : 'sweeps'} of {x.choices} choices: <strong>{count(x.sweeps * x.choices)}</strong> choices looked at.</FlowReadout>
    <Key items={[{ name: 'cell with its final, right value; the amber ring is the goal', shape: 'square', c: ink.goal }]} />
  </FlowLab>;
}

const helpers = [['gates', 'gates'], ['keep', 'keep going'], ['corners', 'corners']];
const step = (goal, move) => next[goal][move];
const gap = ratio => { const times = num(Math.max(ratio, 1 / ratio), 1); return times === '1' ? 'less than 5% apart' : `${times} times ${ratio < 1 ? 'sooner' : 'later'}`; };
export function ArrivalLab() {
  const [goal, setGoal] = useState(TROUGH), [set, setSet] = useState('gates');
  const move = a => { let z = step(goal, a); if (z === START) z = step(z, a); if (z !== START) setGoal(z); };
  const moves = waits.moves[goal], other = waits[set][goal], faster = waits[set].filter((v, s) => s !== START && v < waits.moves[s]).length;
  const [r, c] = cells[goal], ratio = other / moves;
  return <FlowLab id="hrl-arrival-lab" label="For which goals do whistles shorten the search?">
    <Canvas label={`The fields; the goal is in row ${r}, column ${c}. Cells that a random dog finds sooner with these whistles are shaded: ${faster} of 123.`} height={TALL + 4} max={236}>
      {E => <Fields x={(E - WIDE) / 2} goal={goal} onPick={s => s !== START && setGoal(s)} tint={s => (s !== START && waits[set][s] < waits.moves[s] ? [ink.whistle, 0.34] : null)} />}
    </Canvas>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Move the goal"><span className="flow-choice-label">Move the goal</span>
        {[['up', 0], ['down', 1], ['left', 2], ['right', 3]].map(([name, a]) => { const z = step(goal, a), off = z === goal || z === START; return <button key={name} type="button" disabled={off} onClick={() => move(a)}>{name}</button>; })}</div>
      <FlowChoice label="Whistles beside the moves" value={set} onChange={setSet} options={helpers} />
    </FlowControls>
    <FlowReadout>Goal in row {r}, column {c}. Mean steps to the first arrival: <strong>{count(moves)}</strong> with moves, <strong>{count(other)}</strong> with whistles too, {gap(ratio)}. The whistles are sooner for {faster} of 123 goals.</FlowReadout>
    <Key items={[{ name: 'goals found sooner with these whistles; the amber ring is your goal', shape: 'square', c: ink.whistle }]} />
  </FlowLab>;
}

export function CrossingLab() {
  const [p, setP] = useState(0.5), [m, setM] = useState(4), [kind, setKind] = useState('later');
  const x = crossings(p, m, kind), plank = x.estimate > x.bridge, right = p > x.bridge;
  return <FlowLab id="hrl-crossing-lab" label="When does the dog take the plank by mistake?">
    <Canvas label={`Believed worth of the plank ${fixed(x.estimate, 3)}, true worth ${fixed(p, 2)}, bridge ${fixed(x.bridge, 3)}. The dog takes the ${plank ? 'plank' : 'bridge'}.`} height={142} max={290}>
      {E => { const w = E - 4, all = x.won + x.lost, bar = (y, name, v, c, text) => <g key={name}><T x={2} y={y} a="start" c={ink.neutral}>{name}</T><T x={E - 2} y={y} a="end" c={c} b>{text}</T><R x={2} y={y + 5} w={w} h={12} r={0} c={ink.axis} sw={1} /><R x={2} y={y + 5} w={w * v} h={12} r={0} c={c} fill={c} o={0.4} /></g>;
        return <g>{bar(12, 'rows that arrived', x.won / all, ink.move, `${Math.round(x.won)} of ${Math.round(x.won) + Math.round(x.lost)}`)}{bar(48, 'plank, believed', x.estimate, ink.warn, fixed(x.estimate, 3))}{bar(84, 'plank, in truth', p, ink.move, fixed(p, 2))}{bar(120, 'bridge', x.bridge, ink.goal, fixed(x.bridge, 3))}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Chance that the plank holds" value={p} onChange={setP} min={0.1} max={1} step={0.05} format={v => fixed(v, 2)} />
      <FlowSlider name="Extra goals m" value={m} onChange={setM} min={0} max={8} step={1} />
      <FlowChoice label="Extra goals are" value={kind} onChange={setKind} options={[['later', 'reached later'], ['random', 'random']]} />
    </FlowControls>
    <FlowReadout>From 100 crossings the table for “far bank” gets {Math.round(x.won)} rows that arrived and {Math.round(x.lost)} that fell. The dog takes the <strong>{plank ? 'plank' : 'bridge'}</strong>, {plank === right ? 'the right choice' : 'the wrong choice'}.</FlowReadout>
  </FlowLab>;
}
