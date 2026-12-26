import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Key, R, T, fixed, ink, num } from './CmlShared.jsx';
import { AFTER, BEFORE, PAIRS, START, fillState, pairCurve, shelfState } from '../../../data/compose-meta-model.js';

/* Labs of the lesson Compositional Meta-Learning. Both are exact: no training, no random numbers. */

const startSeen = () => { const seen = BEFORE.map(() => AFTER.map(() => false)); START.forEach(([i, j]) => { seen[i][j] = true; }); return seen; };

export function FillLab() {
  const [seen, setSeen] = useState(startSeen), [rule, setRule] = useState('one'), [curtain, setCurtain] = useState(false);
  const s = fillState(rule, curtain, seen), fixedCount = s.hidden - s.open;
  const toggle = (i, j) => setSeen(seen.map((row, p) => row.map((v, q) => (p === i && q === j ? !v : v))));
  const describe = (i, j) => `${BEFORE[i]} then ${AFTER[j]}: ${seen[i][j] ? `timed, ${num(s.truth[i][j], 1)} minutes` : `not timed. ${s.fixed[i][j] ? `Sum says ${num(s.sum[i][j], 1)}` : 'A sum leaves it open'}, nearest seen says ${s.seen ? num(s.near[i][j], 1) : 'nothing'}, the truth is ${num(s.truth[i][j], 1)}`}. Press to ${seen[i][j] ? 'hide' : 'time'} it.`;
  return <FlowLab id="cml-fill-lab" label="Which unseen squares do the seen ones fix, and what do a sum and the nearest seen squares say about them?">
    <Canvas label={`A grid of four pieces before the interval by four after it. ${s.seen} changes are timed, ${s.hidden} are not; a sum fixes ${fixedCount} of those.`} height={186} fit={0.42} max={330}>
      {E => { const x0 = 62, w = Math.min(64, (E - x0 - 2) / 4), h = 40, y0 = 18; return <g>
        {AFTER.map((name, j) => <T key={name} x={x0 + w * (j + 0.5)} y={12} c={ink.text}>{name}</T>)}
        {BEFORE.map((name, i) => <T key={name} x={2} y={y0 + h * i + 24} a="start" c={ink.text}>{name}</T>)}
        {s.truth.map((row, i) => row.map((v, j) => { const x = x0 + w * j, y = y0 + h * i, mid = x + w / 2, odd = curtain && i === 1 && j === 2;
          return <g key={`${i}${j}`} className="cml-square" role="button" tabIndex={0} aria-pressed={seen[i][j]} aria-label={describe(i, j)} onClick={() => toggle(i, j)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(i, j); } }}>
            <R x={x + 1.5} y={y + 1.5} w={w - 3} h={h - 3} c={odd ? ink.reader : seen[i][j] ? ink.neutral : ink.axis} fill={seen[i][j] ? '#2b2925' : ink.ground} o={1} dash={seen[i][j] ? undefined : '4 3'} sw={odd ? 2.2 : 1.3} />
            {seen[i][j] ? <T x={mid} y={y + 24} c={ink.text} b>{num(v, 1)}</T> : <>
              <T x={mid} y={y + 13} c={ink.told} b>{s.fixed[i][j] ? num(s.sum[i][j], 1) : 'open'}</T>
              <T x={mid} y={y + 24} c={ink.alone}>{s.seen ? num(s.near[i][j], 1) : '—'}</T>
              <T x={mid} y={y + 35} c={ink.muted}>({num(v, 1)})</T></>}
          </g>; }))}</g>; }}
    </Canvas>
    <Key items={[{ name: 'sum, or “open”', shape: 'square', c: ink.told }, { name: 'nearest seen', shape: 'square', c: ink.alone }, { name: '(truth)', shape: 'square', c: ink.muted }]} />
    <FlowControls>
      <FlowChoice label="Crews" options={[['one', 'one'], ['two', 'two']]} value={rule} onChange={setRule} />
      <FlowChoice label="Curtain" options={[[false, 'off'], [true, 'on']]} value={curtain} onChange={setCurtain} />
      <div className="flow-choice" role="group" aria-label="Start again"><button type="button" onClick={() => setSeen(startSeen())}>start again</button></div>
    </FlowControls>
    <FlowReadout>{s.hidden === 0 ? 'All 16 squares are timed.' : s.seen === 0 ? 'Nothing is timed: all 16 squares are open.' : <><strong>{fixedCount}</strong> of {s.hidden} hidden squares fixed.{' '}
      {fixedCount > 0 ? <>Sum misses by <strong>{fixed(s.sumMiss, 2)}</strong>, nearest seen by <strong>{fixed(s.nearMiss, 2)}</strong>.</> : <>Nearest seen misses by <strong>{fixed(s.nearMiss, 2)}</strong>.</>}</>}
      {s.misfit > 0.005 && <> Warning: no sum fits the timed squares (off by <strong>{fixed(s.misfit, 2)}</strong>).</>}</FlowReadout>
  </FlowLab>;
}

export function ShelfLab() {
  const [pair, setPair] = useState('A+D'), [opened, setOpened] = useState(1), [unseen, setUnseen] = useState(false);
  const s = shelfState(pair, opened, unseen), left = PAIRS.filter((_, i) => s.fits[i]);
  const sure = s.shelfLeft === 1;
  return <FlowLab id="cml-shelf-lab" label="Which pairs of crews still fit the timings of tonight?">
    <Canvas label={`Tonight's first ${opened} timings: ${s.evening.slice(0, opened).join(', ') || 'none yet'}. Pairs on the shelf that still fit: ${left.join(', ')}.`} height={128} fit max={320}>
      {E => { const cx = k => 92 + 44 * k; return <g>
        <T x={2} y={11} a="start">pair</T>{[0, 1, 2].map(k => <T key={k} x={cx(k)} y={11}>{['flats', 'steps', 'drapes'][k]}</T>)}
        <T x={2} y={30} a="start" c={ink.text} b>tonight</T>{[0, 1, 2].map(k => <T key={k} x={cx(k)} y={30} c={ink.text} b>{k < opened ? s.evening[k] : '?'}</T>)}
        {PAIRS.map((p, i) => { const y = 38 + 21 * i, never = unseen && p === pair; return <g key={p}>
          <R x={0.8} y={y} w={E - 1.6} h={18} c={s.fits[i] ? ink.past : '#3a3631'} fill={s.fits[i] ? ink.past : 'none'} o={0.14} sw={s.fits[i] ? 1.8 : 1} />
          <T x={6} y={y + 13} a="start" c={s.fits[i] ? ink.text : ink.muted} b={s.fits[i]}>{p}</T>
          {pairCurve(p).map((v, k) => <T key={k} x={cx(k)} y={y + 13} c={s.fits[i] ? ink.text : ink.muted}>{v}</T>)}
          <T x={E - 5} y={y + 13} a="end" c={never ? ink.reader : s.fits[i] ? ink.past : ink.muted}>{never ? 'new' : s.fits[i] ? 'fits' : 'out'}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Tonight" options={PAIRS.map(p => [p, p])} value={pair} onChange={setPair} />
      <FlowChoice label="Timings" options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} value={opened} onChange={setOpened} />
      <FlowChoice label="Worked together before" options={[[false, 'yes'], [true, 'never']]} value={unseen} onChange={setUnseen} />
    </FlowControls>
    <FlowReadout><strong>{s.shelfLeft}</strong> of 4 pairs fit: {left.join(', ')}.{sure && <> Shelf forecast: <strong>{s.evening.join(', ')}</strong>.</>}
      {unseen && (s.memoryLeft === 0 ? <> No past evening fits; the shelf builds {pair} as ({s.cornerFrom[0]}) + ({s.cornerFrom[1]}) − ({s.cornerFrom[2]}).</> : <> Past evenings: {s.memoryLeft} fit, none is tonight’s.</>)}</FlowReadout>
  </FlowLab>;
}
