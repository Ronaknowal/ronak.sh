import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './AmetShared.jsx';
import { HeatMap, centre, scale } from './AmetFigures.jsx';
import data from '../../../data/automl-meta-results.js';
import { averages, coveringList, settingName, singlesInOrder } from '../../../data/automl-meta-model.js';

/* Labs of the lesson AutoML as Meta-Learning. */

const SMALL = [[4, 5, 1, 2], [10, 15, 14, 11], [38, 28, 48, 40]], EXTRA = [60, 12, 45];
const KINDS = { mean: ['mean error', 40, 1], rank: ['mean rank', 5, 2], regret: ['mean normalised regret', 1, 2] };
export function AveragesLab() {
  const [kind, setKind] = useState('mean'), [extra, setExtra] = useState(false);
  const table = SMALL.map((row, i) => (extra ? [...row, EXTRA[i]] : row)), value = averages(table)[kind], low = value.indexOf(Math.min(...value)), [name, top, digits] = KINDS[kind];
  return <FlowLab id="amet-averages-lab" label="Which average picks the default?">
    <Canvas label={`${name}: ${value.map((v, j) => `${'PQRTU'[j]} ${fixed(v, digits)}`).join(', ')}. Lowest: ${'PQRTU'[low]}.`} height={112} fit max={330}>
      {E => { const x = scale(0, top, 18, E - 40); return <g>{value.map((v, j) => <g key={j}>
        <T x={6} y={14 + j * 21} c={j === low ? ink.single : ink.neutral} b={j === low}>{'PQRTU'[j]}</T>
        <R x={18} y={4 + j * 21} w={x(v) - 18} h={13} c={j === low ? ink.single : ink.line} fill={j === low ? ink.single : ink.line} o={j === low ? 0.75 : 0.35} />
        <T x={x(v) + 5} y={14 + j * 21} a="start" c={j === low ? ink.text : ink.neutral}>{fixed(v, digits)}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Average" options={[['mean', 'error'], ['rank', 'rank'], ['regret', 'normalised regret']]} value={kind} onChange={setKind} />
      <FlowChoice label="Setting U in the table" options={[[false, 'no'], [true, 'yes']]} value={extra} onChange={setExtra} />
    </FlowControls>
    <FlowReadout>Lowest {name}: setting <strong>{'PQRTU'[low]}</strong> with {fixed(value[low], digits)}.</FlowReadout>
  </FlowLab>;
}

export function CoverLab() {
  const { errors, settings } = data.coverLab, [size, setSize] = useState(3), [way, setWay] = useState('cover');
  const chosen = way === 'cover' ? coveringList(errors, size) : singlesInOrder(errors, size);
  const low = errors.map(row => Math.min(...chosen.map(j => row[j]))), floor = errors.map(row => Math.min(...row)), mean = v => v.reduce((a, b) => a + b) / v.length;
  return <FlowLab id="amet-cover-lab" label="Fill a list">
    <Canvas label={`Twelve past datasets, one line each. Mean of the lowest errors in the list: ${fixed(mean(low), 2)}%; with all twelve settings ${fixed(mean(floor), 2)}%.`} height={150} fit max={350}>
      {E => { const top = 45, x = scale(0, top, 8, E - 8); return <g>
        {low.map((v, i) => <g key={i}><L plain c={ink.axis} sw={1} p={[[x(floor[i]), 7 + i * 10], [x(v), 7 + i * 10]]} /><Mark x={x(floor[i])} y={7 + i * 10} size={2.6} c={ink.random} hollow /><Mark x={x(v)} y={7 + i * 10} size={3.2} c={ink.list} /></g>)}
        <L plain c={ink.axis} p={[[8, 123], [E - 8, 123]]} />{[0, 10, 20, 30, 40].map(v => <T key={v} x={v ? x(v) : 8} y={135}>{v}</T>)}<T x={E / 2} y={147}>error in percent</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'lowest error in the list', shape: 'circle', c: ink.list }, { name: 'lowest of all twelve settings', shape: 'circle', c: ink.random, hollow: true }]} />
    <FlowControls>
      <FlowSlider name="Settings in the list" value={size} min={1} max={6} step={1} onChange={setSize} />
      <FlowChoice label="Fill it with" options={[['cover', 'settings that cover'], ['singles', 'the best singles']]} value={way} onChange={setWay} />
    </FlowControls>
    <FlowReadout>Mean <strong>{fixed(mean(low), 2)}%</strong>, with all twelve {fixed(mean(floor), 2)}%. Added last: {settingName(settings[chosen[size - 1]])}.</FlowReadout>
  </FlowLab>;
}

export function TriesLab() {
  const [which, setWhich] = useState(3), [way, setWay] = useState('list'), [tries, setTries] = useState(2);
  const set = data.tryLab[which], order = set.orders[way].slice(0, tries), low = Math.min(...set.fresh);
  const kept = order.reduce((best, j) => (set.cv[j] < set.cv[best] ? j : best), order[0]), regret = set.fresh.map(v => v - low);
  return <FlowLab id="amet-tries-lab" label="A few tries on one Monday">
    <Canvas label={`Map of 72 settings on ${set.name}, gamma to the right, C upward, bright is good. Tries in order: ${order.map(j => settingName(j)).join('; ')}. Kept: ${settingName(kept)}, ${fixed(regret[kept], 1)} points above the best.`} height={151} fit max={330}>
      {E => { const w = (E - 40) / 8, h = 13; return <g>
        <HeatMap x={34} y={4} w={w} h={h} regret={regret} />
        {order.map((j, i) => { const [a, b] = centre(j, 34, 4, w, h); return <g key={i}>
          <R x={a - 8} y={b - 5.6} w={16} h={11.2} r={2} c={j === kept ? ink.single : ink.ground} fill={ink.ground} sw={2} /><T x={a} y={b + 3.6} c={j === kept ? ink.single : ink.text} b>{i + 1}</T></g>; })}
        {[[0, '0.1'], [2, '1'], [4, '10'], [6, '100'], [8, '1000']].map(([c, t]) => <T key={t} x={31} y={4 + (8 - c) * h + 10} a="end">{t}</T>)}
        {[[1, '0.01'], [3, '0.1'], [5, '1'], [7, '10']].map(([g, t]) => <T key={t} x={34 + (g + 0.5) * w} y={133}>{t}</T>)}
        <T x={34 + 4 * w} y={146}>gamma (C upward)</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Monday" options={data.tryLab.map((s, i) => [i, s.short])} value={which} onChange={setWhich} />
      <FlowChoice label="Start with" options={[['library', 'library, then random'], ['list', 'covering list'], ['table', 'past table']]} value={way} onChange={setWay} />
      <FlowSlider name="Tries" value={tries} min={1} max={8} step={1} onChange={setTries} />
    </FlowControls>
    <FlowReadout>Kept (red frame): {settingName(kept)}. Error on fresh rows {fixed(set.fresh[kept], 1)}%, <strong>{fixed(regret[kept], 1)} points</strong> above the best.</FlowReadout>
  </FlowLab>;
}
