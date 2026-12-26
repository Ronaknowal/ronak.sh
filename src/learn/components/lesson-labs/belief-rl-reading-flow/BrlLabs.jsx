import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './BrlShared.jsx';
import { EVEN, PAST, belief, learnedBelief, playWeek, weekValue } from '../../../data/belief-rl-model.js';
import results from '../../../data/belief-rl-results.js';

/* Labs of the lesson Meta-RL: PEARL, VariBAD & Context-Based Adaptation. */

const plans = [['held', 'guess drawn, held'], ['dropped', 'guess drawn, dropped'], ['list', 'list by share'], ['map', 'wall map first']];
const drawn = rule => rule === 'held' || rule === 'dropped';
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function WeekLab() {
  const [rule, setRule] = useState('held'), [door, setDoor] = useState(3), [week, setWeek] = useState(1);
  const played = playWeek(rule, door - 1, 40 * week + door), tea = played.reduce((s, d) => s + d.tea, 0), found = played.findIndex(d => d.tea > 0 || d.walks.some(w => w[0] === door - 1));
  return <FlowLab id="brl-week-lab" label="Play a week at a school">
    <Canvas label={`Tea behind door ${door}, plan: ${plans.find(p => p[0] === rule)[1]}. ${played.map((d, i) => `${days[i]}: ${d.walks.map(([to]) => (to === 'map' ? 'wall map' : `door ${to + 1}`)).join(', ')}, tea ${d.tea} minutes`).join('. ')}.`} height={188} fit max={360}>
      {E => { const x0 = 74, x = t => x0 + t * (E - x0 - 4) / 8; return <g><T x={2} y={10} a="start" c={ink.belief}>belief</T><T x={x0} y={10} a="start">the break, 8 minutes</T>
        {played.map((d, k) => { const y = 18 + 34 * k; return <g key={k}>
          <L plain c={ink.axis} p={[[4, y + 24], [64, y + 24]]} />{d.before.map((p, i) => (p > 0 ? <R key={i} x={6 + 15 * i} y={y + 24 - 22 * p} w={11} h={22 * p} c={ink.belief} fill={ink.belief} o={0.55} r={0} sw={1} /> : <Mark key={i} x={11.5 + 15 * i} y={y + 19} shape="cross" size={2.4} c={ink.muted} />))}
          {d.walks.map(([to, a, b]) => { const c = to === 'map' ? ink.map : ink.guess; return <g key={a}><R x={x(a)} y={y + 4} w={x(b) - x(a) - 1.5} h={20} c={c} fill={c} o={0.2} r={1} /><T x={(x(a) + x(b)) / 2} y={y + 17.5} c={ink.text}>{to === 'map' ? 'm' : to + 1}</T></g>; })}
          {d.tea > 0 ? <g><R x={x(d.end)} y={y + 4} w={x(8) - x(d.end)} h={20} c={ink.tea} fill={ink.tea} o={0.35} r={1} /><T x={(x(d.end) + x(8)) / 2} y={y + 17.5} c={ink.text}>{d.tea}</T></g> : d.end < 8 && <R x={x(d.end)} y={y + 4} w={x(8) - x(d.end)} h={20} c={ink.muted} dash="3 3" r={1} />}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'walk to a door (number)', shape: 'square', c: ink.guess, hollow: true }, { name: 'walk to the map (m)', shape: 'square', c: ink.map, hollow: true }, { name: 'tea, in minutes', shape: 'square', c: ink.tea }]} />
    <FlowControls>
      <FlowChoice label="Plan" options={plans} value={rule} onChange={setRule} />
      <FlowSlider name="Tea is behind door" value={door} min={1} max={4} step={1} onChange={setDoor} />
      {drawn(rule) && <FlowSlider name="Another week, other draws" value={week} min={1} max={12} step={1} onChange={setWeek} />}
    </FlowControls>
    <FlowReadout><strong>{tea} minutes</strong> with tea this week, door found {found < 0 ? 'in none of the five breaks' : `on ${days[found]}`}. Mean over all schools{drawn(rule) ? ' and draws' : ''}: <strong>{fixed(weekValue(rule), 2)}</strong> of 30.</FlowReadout>
  </FlowLab>;
}

const bars = [['held', 'guess held', ink.guess], ['dropped', 'guess dropped', ink.guess], ['list', 'list by share', ink.tea], ['map', 'map first', ink.map]];
export function LookLab() {
  const [extra, setExtra] = useState(1), [minutes, setMinutes] = useState(8), [breaks, setBreaks] = useState(5), [shares, setShares] = useState('past');
  const o = { shares: shares === 'past' ? PAST : EVEN, minutes, extra, breaks }, v = bars.map(([r]) => weekValue(r, o)), top = weekValue('known', o), best = weekValue('best', o), look = v[3] - v[2];
  return <FlowLab id="brl-look-lab" label="Should you look at the map first?">
    <Canvas label={`${breaks} breaks of ${minutes} minutes, map ${extra} minutes out of the way, ${shares === 'past' ? 'past' : 'even'} shares. ${bars.map(([, name], i) => `${name} ${fixed(v[i], 2)}`).join(', ')}, best plan ${fixed(best, 2)}, door known ${top}.`} height={122} fit max={360}>
      {E => { const x0 = 92, w = E - x0 - 40; return <g>{bars.map(([, name, c], i) => <g key={name}><T x={86} y={18 + 24 * i} a="end" c={ink.text}>{name}</T><R x={x0} y={7 + 24 * i} w={w} h={15} c={ink.axis} r={0} sw={1} /><R x={x0} y={7 + 24 * i} w={w * v[i] / top} h={15} c="none" fill={c} o={0.7} r={0} />
        <T x={E - 2} y={18 + 24 * i} a="end" c={ink.text} b={v[i] > best - 1e-9}>{fixed(v[i], 2)}</T></g>)}<T x={x0} y={115} a="start">0</T><T x={x0 + w} y={115} a="end">{`door known: ${top}`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="The map costs" value={extra} min={0} max={4} step={1} onChange={setExtra} format={n => `${n} min extra`} />
      <FlowSlider name="Minutes in a break" value={minutes} min={3} max={12} step={1} onChange={setMinutes} />
      <FlowSlider name="Breaks left" value={breaks} min={1} max={5} step={1} onChange={setBreaks} />
      <FlowChoice label="Shares of the doors" options={[['past', '4, 3, 2, 1 of 10'], ['even', 'all equal']]} value={shares} onChange={setShares} />
    </FlowControls>
    <FlowReadout><strong>{Math.abs(look) < 1e-9 ? 'It makes no difference.' : look > 0 ? 'Look first.' : 'Do not look first.'}</strong> {Math.abs(look) < 1e-9 ? 'Map first and list by share are worth the same' : `${look > 0 ? 'The map gains' : 'The map loses'} ${fixed(Math.abs(look), 2)} minutes against the list`}. The best plan gets {fixed(best, 2)}, holding a drawn guess {fixed(v[0], 2)}.</FlowReadout>
  </FlowLab>;
}

const ways = { all: 'at every moment, next door', late: 'only after two empty doors', week: 'list, doors of the whole week' };
const records = [['', 'nothing yet', []], ['0', 'door 1 empty', [0]], ['01', 'doors 1, 2 empty', [0, 1]], ['2', 'door 3 empty', [2]]];
export function LearnLab() {
  const [way, setWay] = useState('all'), [i, setI] = useState(results.steps.length - 1), [record, setRecord] = useState('');
  const empty = records.find(r => r[0] === record)[2], learned = learnedBelief(results.saved[way][i], empty), right = belief(PAST, empty), gap = Math.max(...learned.map((p, d) => Math.abs(p - right[d])));
  const top = learned.indexOf(Math.max(...learned)) + 1, best = right.indexOf(Math.max(...right)) + 1;
  return <FlowLab id="brl-learn-lab" label="Learn the belief by foretelling">
    <Canvas label={`${ways[way]}, after ${results.steps[i] * 64} past weeks, record: ${records.find(r => r[0] === record)[1]}. Learned ${learned.map(p => fixed(p, 2)).join(', ')}; exact ${right.map(p => fixed(p, 2)).join(', ')}.`} height={138} fit max={340}>
      {E => { const w = E / 4; return <g>{learned.map((p, d) => { const x = w * (d + 0.5); return <g key={d}>
        <R x={x - 21} y={112 - 92 * p} w={20} h={92 * p} c={ink.belief} fill={ink.belief} o={0.6} r={0} sw={1} /><R x={x + 1} y={112 - 92 * right[d]} w={20} h={92 * right[d]} c={ink.neutral} r={0} />
        <T x={x} y={112 - 92 * Math.max(p, right[d]) - 5} c={ink.text}>{fixed(p, 2)}</T><T x={x} y={126}>{`door ${d + 1}`}</T></g>; })}<L plain c={ink.axis} p={[[2, 112], [E - 2, 112]]} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'learned (number on top)', shape: 'square', c: ink.belief }, { name: 'exact', shape: 'square', c: ink.neutral, hollow: true }]} />
    <FlowControls>
      <FlowChoice label="Scored" options={Object.entries(ways)} value={way} onChange={setWay} />
      <FlowChoice label="Record so far" options={records.map(([k, n]) => [k, n])} value={record} onChange={setRecord} />
      <FlowSlider name="Past weeks" value={i} min={0} max={results.steps.length - 1} step={1} onChange={setI} format={k => (results.steps[k] * 64).toLocaleString('en-US')} />
    </FlowControls>
    <FlowReadout>Largest error: <strong>{fixed(gap, 2)}</strong>. {gap < 0.05 ? 'The learned belief is as good as exact here.' : i === 0 ? 'Nothing learned yet.' : way === 'week' && record === '2' ? 'The list never makes this record: the network was never asked.' : top === best ? `Door ${best} is rightly the likeliest, but the numbers are off.` : `Door ${top} looks likeliest; the exact belief says door ${best}.`}</FlowReadout>
  </FlowLab>;
}
