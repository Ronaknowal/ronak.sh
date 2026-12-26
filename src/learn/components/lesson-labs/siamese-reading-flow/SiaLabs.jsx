import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Photo, R, T, fixed, ink, num } from './SiaShared.jsx';
import { keys, scale } from './SiaFigures.jsx';
import data from '../../../data/siamese-results.js';
import { countPond, pick, pushes } from '../../../data/siamese-model.js';

/* Labs of the lesson Siamese Networks. The arithmetic is in siamese-model.js, the distances are from the lesson's programs. */

const NEWT = Array.from({ length: 12 }, (_, i) => Math.floor(i / 3)), NAMES = NEWT.map((n, i) => 'ABCD'[n] + (i % 3 + 1));
export function StrangersLab() {
  const [k, setK] = useState(1), [strangers, setStrangers] = useState('all');
  const table = data.batch.tables[k], p = pushes(table, NEWT, strangers), step = data.batch.steps[k];
  return <FlowLab id="sia-strangers-lab" label="Which strangers push?">
    <Canvas label={`Distances between twelve photos of four newts after ${step} steps. ${p.pushing} of ${p.size} stranger cells in use still push.`} height={242} max={250} cap={350}>
      {E => { const s = (E - 18) / 12, h = 222 / 12; return <g>
        {NAMES.map((n, i) => <g key={n}><T x={18 + (i + 0.5) * s} y={10}>{n}</T><T x={0} y={18 + (i + 0.5) * h + 3.5} a="start">{n}</T></g>)}
        {table.map((row, i) => row.map((d, j) => { const same = NEWT[i] === NEWT[j], x = 18 + j * s, y = 16 + i * h, on = p.force[i][j] > 0; return <g key={`${i}-${j}`}>
          <R x={x + 0.6} y={y + 0.6} w={s - 1.2} h={h - 1.2} r={1} sw={same ? 1.6 : on ? 1.8 : 0.6} c={i === j ? '#2e2b27' : same ? ink.same : on ? ink.other : '#3a3631'} fill={on ? ink.other : 'none'} o={on ? 0.12 + 0.6 * p.force[i][j] / p.strongest : 0} />
          {i !== j && <T x={x + s / 2} y={y + h / 2 + 3.5} c={same ? ink.same : on ? ink.text : ink.muted}>{Math.floor(10 * d)}</T>}</g>; }))}</g>; }}
    </Canvas>
    <Key items={[{ name: 'same newt: pulled together', shape: 'square', hollow: true, c: ink.same }, { name: 'stranger that pushes; fuller is harder', shape: 'square', c: ink.other }]} />
    <FlowControls>
      <FlowSlider name="Training steps done" value={k} min={0} max={3} step={1} onChange={setK} format={v => data.batch.steps[v]} />
      <FlowChoice label="Strangers used" options={[['all', 'all'], ['nearest', 'nearest of each photo'], ['separate', 'separate pairs']]} value={strangers} onChange={setStrangers} />
    </FlowControls>
    <FlowReadout>{p.pushing ? <>{p.pushing} of the {p.size} strangers in use still push. Mean force: <strong>{fixed(p.mean, 2)}</strong>.</> : <>None of the {p.size} strangers in use pushes: <strong>they teach nothing now</strong>.</>}</FlowReadout>
  </FlowLab>;
}

export function PondLab() {
  const [cut, setCut] = useState(0.6), [visit, setVisit] = useState(0);
  const { rows } = data.pond[visit], c = countPond(rows, cut, 40);
  return <FlowLab id="sia-pond-lab" label="Count the pond">
    <Canvas label={`${c.matches} matches between 40 cards and 40 photos, ${c.wrong} of them false. The estimate is ${Math.round(c.estimate)} newts; there are 100.`} height={181} max={320} cap={330}>
      {E => { const x = scale(8, E - 8, 0, 39), g = scale(8, E - 24, 0, 400), e = Math.min(400, c.estimate); return <g>
        <T x={2} y={10} a="start">40 cards</T>
        {rows.map((_, j) => <Mark key={j} x={x(j)} y={20} size={2} c={ink.neutral} />)}
        {c.out.map((o, i) => (o.matched ? <L key={i} plain c={o.kind === 'right' ? ink.same : ink.warn} dash={o.kind === 'right' ? undefined : '3 2'} sw={o.kind === 'right' ? 2 : 1.4} p={[[x(o.best), 24], [x(i), 82]]} /> : null))}
        {c.out.map((o, i) => <Mark key={i} x={x(i)} y={87} size={o.kind === 'missed' ? 3 : 2} hollow={o.kind === 'missed'} c={o.kind === 'missed' ? ink.warn : ink.neutral} />)}
        <T x={2} y={104} a="start">40 photos of the second visit</T>
        <L plain c={ink.axis} p={[[g(0), 142], [g(400), 142]]} />{[0, 100, 200, 300, 400].map(v => <T key={v} x={g(v)} y={161}>{v}</T>)}
        <L plain c={ink.same} sw={2.4} p={[[g(100), 132], [g(100), 146]]} /><T x={g(100)} y={128} c={ink.same}>truth</T>
        <Mark x={g(e)} y={142} size={4.5} shape="diamond" c={ink.other} /><T x={E / 2} y={176}>estimated newts in the pond</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'right match', line: true, c: ink.same }, { name: 'false match', line: true, dash: '3 2', c: ink.warn }, { name: 'has a card, not matched', shape: 'circle', hollow: true, c: ink.warn }, { name: `estimate${c.estimate > 400 ? ' (beyond the axis)' : ''}`, shape: 'diamond', c: ink.other }]} />
    <FlowControls>
      <FlowSlider name="Cut-off" value={cut} min={0.2} max={1} step={0.02} onChange={setCut} format={v => fixed(v, 2)} />
      <div className="flow-choice" role="group" aria-label="Visit"><button type="button" onClick={() => setVisit((visit + 1) % data.pond.length)}>Another visit</button><span>visit {visit + 1} of {data.pond.length}</span></div>
    </FlowControls>
    <FlowReadout>{c.matches} {c.matches === 1 ? 'match' : 'matches'}, {c.wrong} of them false; {c.missed} of the 16 old friends not recognised. Estimate: <strong>{Math.round(c.estimate)}</strong> newts, truly 100.</FlowReadout>
  </FlowLab>;
}

export function PickLab() {
  const [n, setN] = useState(20), [q, setQ] = useState(0), [has, setHas] = useState('yes');
  const { d, own, photo } = data.pick.questions[q], cut = data.cut, r = pick(d, own, n, has === 'yes', cut), right = r.forced === own;
  return <FlowLab id="sia-pick-lab" label="Pick the card">
    <Canvas label={`Tonight's photo and the nearest of ${n} cards.`} height={E => 0.6 * (E - 15) / 4 * 2 + 92} max={320} cap={350}>
      {E => { const w = (E - 15) / 4, h = 0.6 * w, x = scale(8, E - 8, 0, 2), y = 2 * h + 58; return <g>
        <Photo src={photo} x={0} y={0} w={w} c={ink.text} /><T x={w + 6} y={12} a="start">tonight’s photo</T><T x={2} y={h + 14} a="start">nearest cards</T>
        {r.order.slice(0, 4).map((j, i) => <g key={j}><Photo src={data.pick.cards[j]} x={i * (w + 5)} y={h + 19} w={w} c={j === own ? ink.same : ink.other} dash={j === own ? undefined : '4 3'} /><T x={i * (w + 5) + w / 2} y={2 * h + 31} c={j === own ? ink.same : ink.neutral}>{fixed(d[j], 2)}</T></g>)}
        <L plain c={ink.axis} p={[[8, y], [E - 8, y]]} />{r.order.filter(j => j !== own).map(j => <L key={j} plain c={ink.other} sw={1.2} p={[[x(d[j]), y - 7], [x(d[j]), y + 1]]} />)}{r.order.includes(own) && <Mark x={x(d[own])} y={y - 4} size={4} c={ink.same} />}
        <L plain c={ink.cut} dash="5 4" sw={2} p={[[x(cut), y - 16], [x(cut), y + 4]]} />{[0, 0.5, 1, 1.5, 2].map(v => <T key={v} x={x(v)} y={y + 14}>{num(v)}</T>)}<T x={E / 2} y={y + 28}>distance to each card</T></g>; }}
    </Canvas>
    <Key items={[{ ...keys.same, name: 'its own card' }, { name: 'another newt’s card', line: true, dash: '4 3', c: ink.other }, { ...keys.cut, name: `cut-off ${fixed(cut, 2)}` }]} />
    <FlowControls>
      <FlowSlider name="Cards in the box N" value={n} min={2} max={99} step={1} onChange={setN} />
      <FlowChoice label="This newt has a card" options={[['yes', 'yes'], ['no', 'no']]} value={has} onChange={setHas} />
      <div className="flow-choice" role="group" aria-label="Newt"><button type="button" onClick={() => setQ((q + 1) % data.pick.questions.length)}>Next newt</button><span>{q + 1} of {data.pick.questions.length}</span></div>
    </FlowControls>
    <FlowReadout>Must name a card: <strong>{right ? 'the right one' : 'a wrong one'}</strong>. May say “none of these”: <strong>{r.open === null ? (has === 'yes' ? 'none, a wrong refusal' : 'none, correct') : r.open === own ? 'the right card' : 'a wrong card'}</strong>.</FlowReadout>
  </FlowLab>;
}
