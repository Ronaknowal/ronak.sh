import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink } from './ArmtShared.jsx';
import { ARM, BUDGETS, Curve, Frame, across, level, points, up } from './ArmtFigures.jsx';
import data from '../../../data/arch-meta-results.js';

/* Labs of the lesson Meta-Learned Architectures. Both read the same results file as the tables. */

const BOOKS = [['likeness 0', '0'], ['likeness 0.5', '0.5'], ['likeness 0.9', '0.9'], ['likeness 0.5, 10 jobs', '0.5 · 10'], ['likeness 0.9, 10 jobs', '0.9 · 10'], ['likeness 0.5, 120 jobs', '0.5 · 120']];
const SEARCHES = [[ARM.shapesRecord, 'record’s order', ink.order, 'triangle', false], [ARM.shapesRandom, 'random order', ink.whole, 'circle', true], [ARM.allJobs, '308 all-jobs', ink.allJobs, 'circle', true], [ARM.padded, 'all 924', ink.padded, 'square', false]];

export function searchLabState(book, index) {
  const budget = BUDGETS[index];
  return { budget, winner: level(book, ARM.winner, 1), soft: level(book, ARM.soft, 1), searches: SEARCHES.map(([arm]) => level(book, arm, budget)) };
}

export function SearchLab() {
  const [book, setBook] = useState('likeness 0.5'), [index, setIndex] = useState(3);
  const state = searchLabState(book, index), top = 6, height = 118, max = 0.65;
  return <FlowLab id="armt-search-lab" label="Trainings, likeness and the size of the book">
    <Canvas fit max={340} height={152} label={`${book}, ${state.budget} trainings. Old winner unchanged ${fixed(state.winner, 3)}, even soft sheet ${fixed(state.soft, 3)}. ${SEARCHES.map(([, name], i) => `${name} ${fixed(state.searches[i], 3)}`).join(', ')}.`}>
      {E => { const x = across(E), y = up(top, height, max); return <g>
        <Frame E={E} top={top} height={height} max={max} ticks={[0, 0.2, 0.4, 0.6]} />
        <L plain c={ink.muted} sw={1} dash="1 3" p={[[x(state.budget), top], [x(state.budget), top + height]]} />
        <L plain c={ink.winner} sw={1.3} dash="5 3" p={[[30, y(state.winner)], [E - 10, y(state.winner)]]} />
        <L plain c={ink.soft} sw={1.3} dash="1 3" p={[[30, y(state.soft)], [E - 10, y(state.soft)]]} />
        {[...SEARCHES].reverse().map(([arm, name, c, shape, hollow]) => <Curve key={name} E={E} top={top} height={height} max={max} rows={points(book, arm)} c={c} shape={shape} hollow={hollow} />)}</g>; }}
    </Canvas>
    <Key items={[...SEARCHES.map(([, name, c, shape, hollow]) => ({ name, c, shape, hollow, line: true })), { name: `old winner ${fixed(state.winner, 3)}`, c: ink.winner, line: true, dash: '5 3' }, { name: `even soft sheet ${fixed(state.soft, 3)}`, c: ink.soft, line: true, dash: '1 3' }]} />
    <FlowControls>
      <FlowSlider name="Trainings" value={index} min={0} max={BUDGETS.length - 1} step={1} format={i => BUDGETS[i]} onChange={setIndex} />
      <FlowChoice label="Likeness · jobs" options={BOOKS} value={book} onChange={setBook} />
    </FlowControls>
    <FlowReadout>At <strong>{state.budget}</strong>: record’s order <strong>{fixed(state.searches[0], 3)}</strong>, random order {fixed(state.searches[1], 3)}, all-jobs {fixed(state.searches[2], 3)}, all 924 {fixed(state.searches[3], 3)}.</FlowReadout>
  </FlowLab>;
}

export function billLabState(likeness, paid, future) {
  const row = data.bill.by_condition[likeness], perTask = row.as_good_from, record = paid ? data.bill.record_trainings : 0;
  return { perTask, whole: data.bill.whole_search_trainings * future, withRecord: record + perTask * future, breakEven: paid ? row.break_even_new_tasks : 1 };
}

export function BillLab() {
  const [likeness, setLikeness] = useState('likeness 0.5'), [paid, setPaid] = useState(true), [future, setFuture] = useState(20);
  const s = billLabState(likeness, paid, future), most = data.bill.whole_search_trainings * 120;
  return <FlowLab id="armt-bill-lab" label="The bill in trainings">
    <Canvas fit max={340} height={84} label={`${future} future kinds of job at ${likeness}. Whole search every time: ${s.whole} trainings. With the record, ${s.perTask} trainings each${paid ? ' and 672 for the record' : ''}: ${s.withRecord} trainings.`}>
      {E => { const x = v => 6 + (E - 6 - 46) * v / most; return <g>
        <T x={6} y={11} a="start" c={ink.neutral}>all 28 shapes every time</T>
        <R x={6} y={16} w={Math.max(1, x(s.whole) - 6)} h={12} c={ink.whole} fill={ink.whole} o={0.7} r={1} /><T x={x(s.whole) + 5} y={26} a="start" c={ink.text}>{s.whole}</T>
        <T x={6} y={51} a="start" c={ink.neutral}>record’s order, {s.perTask} each</T>
        {paid && <R x={6} y={56} w={x(data.bill.record_trainings) - 6} h={12} c={ink.muted} fill={ink.muted} o={0.6} r={1} />}
        <R x={paid ? x(data.bill.record_trainings) : 6} y={56} w={Math.max(1, x(s.withRecord) - (paid ? x(data.bill.record_trainings) : 6))} h={12} c={ink.order} fill={ink.order} o={0.75} r={1} /><T x={x(s.withRecord) + 5} y={66} a="start" c={ink.text}>{s.withRecord}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'whole search', c: ink.whole, line: true }, { name: 'the record', c: ink.muted, line: true }, { name: 'record’s order', c: ink.order, line: true }]} />
    <FlowControls>
      <FlowSlider name="Future kinds of job" value={future} min={1} max={120} step={1} format={v => v} onChange={setFuture} />
      <FlowChoice label="Likeness" options={[['likeness 0', '0'], ['likeness 0.5', '0.5'], ['likeness 0.9', '0.9']]} value={likeness} onChange={setLikeness} />
      <FlowChoice label="The record" options={[[true, 'built for this'], [false, 'free']]} value={paid} onChange={setPaid} />
    </FlowControls>
    <FlowReadout>Whole search <strong>{s.whole}</strong>, with the record <strong>{s.withRecord}</strong> trainings: {s.withRecord < s.whole ? 'the record is ahead' : s.withRecord === s.whole ? 'level' : 'the whole search is ahead'}.{paid ? ` Level at ${s.breakEven} kinds of job.` : ''}</FlowReadout>
  </FlowLab>;
}
