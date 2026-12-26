import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Tc, fixed, ink } from './JextShared.jsx';
import { HAND, SIZE2, SharesPanel, keptOf } from './JextFigures.jsx';
import { results } from '../../../data/jepa-ext-results.js';

/* Labs of the lesson on planning in a learned description. Both read recorded runs
 * (jepa-ext-results.js); nothing is simulated in the page. */

const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const NAMES = ['trolley', 'claw', 'lamp'];

/* ------------------------------------------------ 1. which numbers may the notebook keep? */

export function KeepLab() {
  const [keep, setKeep] = useState({ trolley: true, claw: false, lamp: true });
  const [hall, setHall] = useState('draught');
  const name = NAMES.filter(n => keep[n]).join('+');
  const r = name ? results.subsets[hall][name] : null;
  const closed = r && r.ten_steps < 0.05, enough = keep.claw;
  const p = r?.play0, goal = p?.goal;
  return <FlowLab id="jext-keep-lab" label="Which numbers may Jun's notebook keep?">
    <Key items={[{ name: 'trolley', line: true, c: ink.trolley }, { name: 'claw', line: true, c: ink.claw }, { name: 'goal', line: true, c: ink.neutral, dash: '1 3' }]} />
    <Canvas label={r ? `Notebook keeps ${name.replace(/\+/g, ' and ')}, ${hall} hall. One recorded play: the claw drops ${fixed(Math.abs(p.miss), 2)} from the goal. Over 100 plays the root mean square miss is ${fixed(r.rms, 3)}.` : 'The notebook keeps nothing.'} height={152} fit={0.4} max={300}>
      {E => {
        if (!r) return <Tc x={6} y={60} a="start" hi={E - 4} c={ink.rule}>keep at least one number</Tc>;
        const vals = [...p.path.flat(), goal], lo = Math.min(...vals) - 0.3, hi = Math.max(...vals) + 0.3;
        const x0 = 8, x1 = E - 8, X = t => x0 + t / 20 * (x1 - x0), Y = v => 128 - (v - lo) / (hi - lo) * 116;
        return <g>
          <L plain c={ink.neutral} dash="1 3" sw={1.2} p={[[x0, Y(goal)], [x1, Y(goal)]]} />
          <L plain c={ink.trolley} sw={2} p={p.path.map((s, t) => [X(t), Y(s[0])])} />
          <L plain c={ink.claw} sw={2} p={p.path.map((s, t) => [X(t), Y(s[1])])} />
          <Tc x={x0} y={144} a="start" hi={E - 4} c={ink.muted}>one recorded play, 20 steps</Tc>
        </g>;
      }}
    </Canvas>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Numbers kept">
        <span className="flow-choice-label">Keeps</span>
        {NAMES.map(n => <button key={n} type="button" aria-pressed={keep[n]} onClick={() => setKeep({ ...keep, [n]: !keep[n] })}>{n}</button>)}
      </div>
      <FlowChoice label="Hall" value={hall} onChange={setHall} options={[['calm', 'calm'], ['draught', 'draughty']]} />
    </FlowControls>
    <FlowReadout>{r ? <>
      <strong>{closed ? 'Closed' : 'Not closed'}</strong> (unexplained ten steps ahead {fixed(r.ten_steps, 5)}, one step ahead {fixed(r.one_step, 5)}; the average alone leaves 1; “closed” here means a ten-step error under 0.05) and <strong>{enough ? 'enough for the task' : 'not enough for the task'}</strong> ({enough ? 'the claw’s place is one of its numbers' : 'the claw’s place is not in it'}).
      Its plans miss by <strong>{fixed(r.rms, 3)}</strong> over 100 plays, {Math.round(100 * r.grabs)}% grabs; the hand-made pair (trolley and claw) misses by {fixed(results.subsets[hall]['trolley+claw'].rms, 3)} here.
      Promised distance at the drop {fixed(r.promised, 3)}, seen afterwards {fixed(r.seen, 3)} (means over plays).</> : 'Switch on at least one number.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 2. draught and lamp */

export function DraughtLab() {
  const [hall, setHall] = useState('draught');
  const [placement, setPlacement] = useState('between');
  const kept = keptOf(hall, placement), planned = placement === 'between';
  const claw = placement === 'between' ? results.reads[hall].map(r => r.claw) : hall === 'draught' ? results.placements.draught[placement].map(r => r.claw) : results.placements.calmTuning[placement].map(r => r.claw);
  const n = claw.length, without = claw.filter(c => c < 0.5).length;
  const lines = [[HAND, 'hand-made', ink.rule], ['raw readings, as they are', 'raw', ink.rule], ['reflex, four dials, polished', 'tuned reflex', ink.rule]];
  return <FlowLab id="jext-draught-lab" label="Draught and lamp: what does the objective keep, and what does it cost?">
    <Canvas label={`${hall} hall, lamp placed ${placement}. The objective's best two-number description keeps ${Object.entries(kept.count).map(([k, c]) => `${k.replace(/\+/g, ' and ')} in ${c} of ${n} seeds`).join(', ')}.${planned ? ` Its plans miss by a median of ${fixed(median(results.rms[hall][SIZE2]), 3)}; hand-made ${fixed(median(results.rms[hall][HAND]), 3)}.` : ' Not planned at this placement.'}`} height={planned ? 168 : 78} fit={0.45} max={300}>
      {E => <g>
        <SharesPanel hall={hall} placement={placement} E={E} y0={4} />
        {planned && (() => {
          const v = results.rms[hall][SIZE2], lo = -2.1, hi = 0.4, x0 = 8, x1 = E - 8, X = m => x0 + (Math.max(lo, Math.min(hi, Math.log10(m))) - lo) / (hi - lo) * (x1 - x0);
          return <g>
            <Tc x={4} y={78} a="start" hi={E - 4} c={ink.text}>miss per seed, log scale</Tc>
            {lines.map(([a, nm, c], i) => { const m = median(results.rms[hall][a]); return <g key={a}><L plain c={c} sw={1.4} dash={['4 3', '1 3', '6 2'][i]} p={[[X(m), 84], [X(m), 138]]} /></g>; })}
            {results.floor[hall] > 0 && <L plain c={ink.muted} sw={1.4} p={[[X(results.floor[hall]), 84], [X(results.floor[hall]), 138]]} />}
            {v.map((m, j) => <Mark key={j} x={X(m)} y={100 + (j % 3) * 14} size={3.4} c={ink.learned} hollow />)}
            {[0.01, 0.1, 1].map(t => <Tc key={t} x={X(t)} y={154} hi={E - 2} c={ink.muted}>{String(t)}</Tc>)}
          </g>;
        })()}
      </g>}
    </Canvas>
    {planned && <Key items={[{ name: 'size 2, one seed', shape: 'circle', c: ink.learned, hollow: true }, { name: 'hand-made', line: true, c: ink.rule, dash: '4 3' }, { name: 'raw', line: true, c: ink.rule, dash: '1 3' }, { name: 'tuned reflex', line: true, c: ink.rule, dash: '6 2' }, ...(results.floor[hall] > 0 ? [{ name: 'floor', line: true, c: ink.muted }] : [])]} />}
    <FlowControls>
      <FlowChoice label="Hall" value={hall} onChange={setHall} options={[['calm', 'calm'], ['draught', 'draughty']]} />
      <FlowChoice label="Lamp's wander" value={placement} onChange={setPlacement} options={[['below', 'below'], ['between', 'between'], ['above', 'above']]} />
    </FlowControls>
    <FlowReadout>The objective’s best two-number description is <strong>without the claw in {without} of {n}</strong> {placement === 'between' || hall === 'draught' ? 'final' : 'tuning'} seeds (claw readout median {fixed(median(claw), 3)}).
      {planned ? <> A local search from 20 random starts ended without the claw in {results.lines.L1b.total[hall]} of 200 starts. Plans in the objective’s best description miss by a median of <strong>{fixed(median(results.rms[hall][SIZE2]), 3)}</strong>, against {fixed(median(results.rms[hall][HAND]), 3)} for the hand-made numbers, {fixed(median(results.rms[hall]['raw readings, as they are']), 3)} for the raw readings and {fixed(median(results.rms[hall]['reflex, four dials, polished']), 3)} for the tuned reflex.</>
        : <> Only the encoder was run at this placement; plans were made only with the lamp placed between.</>}</FlowReadout>
  </FlowLab>;
}
