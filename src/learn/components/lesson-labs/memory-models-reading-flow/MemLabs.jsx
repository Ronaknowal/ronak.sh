import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, T, fixed } from './MemShared.jsx';
import { Plot } from './MemFigures.jsx';
import { memory } from '../../../data/memory-models-results.js';
import { WM, readers, rng, trial } from '../../../data/memory-models-model.js';

/* Labs of the lesson Computational Models of Memory.
 * Lab A runs memory-models-model.js (the equations of wm.py); Lab B reads the saved grid of episodic.py; Lab C reads
 * the saved training traces of semantic.py.  check_labs.mjs compares Lab A's model with the Python program. */

const pct = v => fixed(100 * v, 0);

/* ---------------------------------------------------------------- Lab A: delay memory */

export function DelayLab() {
  const [arm, setArm] = useState('silent');
  const [delay, setDelay] = useState(1.5);
  const [dAmp, setDAmp] = useState(0);
  const [wipe, setWipe] = useState('off');
  const probe = WM.cue_off + delay, T = probe + 0.15;
  const wipeAt = wipe === 'on' ? probe - delay / 2 - 0.1 : null, distAt = dAmp > 0 ? probe - delay / 2 - 0.125 : null;
  const one = useMemo(() => trial({ arm, item: 1, other: 2, T, probe, wipe: wipeAt, distract: distAt, dAmp, r: rng(7), every: 10 }), [arm, delay, dAmp, wipe]);
  const res = useMemo(() => readers({ arm, delay, wipe: wipe === 'on', dAmp, seed: 11 }), [arm, delay, dAmp, wipe]);
  const peak = Math.max(20, ...one.rates.flatMap(r => r)), top = peak > 40 ? 80 : 40;
  const colour = i => (i === 1 ? ink.E : i === 2 && dAmp > 0 ? ink.warn : ink.other[i === 0 ? 0 : i === 2 ? 1 : 2]);
  return <FlowLab id="mem-delay-lab" label="Delay memory: one trial's rates and release probabilities, and how often the two readers name the cued item">
    <Plot label={`One trial, ${arm} mechanism, cue to item 2, delay ${fixed(delay, 1)} s${dAmp ? `, distractor of strength ${dAmp} to item 3` : ''}${wipe === 'on' ? ', a wipe in the middle of the delay' : ''}: rates of the four populations.`}
      height={170} xlo={0} xhi={T} ylo={0} yhi={top} xticks={[0, 1, 2, 3, 4].filter(v => v <= T)} yticks={[0, top]} xname="time (s)" yname="rate (Hz)" fit
      draw={(x, y, f) => [
        ...(wipeAt !== null ? [<R key="w" x={x(wipeAt)} y={f.top} w={x(wipeAt + 0.2) - x(wipeAt)} h={f.bot - f.top} c="none" fill={ink.I} o={0.18} />] : []),
        <L key="pg" plain c={ink.neutral} sw={1} dash="3 3" p={[[x(probe), f.top], [x(probe), f.bot]]} />,
        ...[0, 2, 3, 1].map(i => <L key={`r${i}`} plain c={colour(i)} sw={i === 1 ? 2 : 1.3} p={one.times.map((t, k) => [x(t), y(one.rates[k][i])])} />)]} />
    {arm === 'silent' && <Plot label="The same trial: release probability p_rel of the four synapse groups."
      height={120} xlo={0} xhi={T} ylo={0} yhi={1} xticks={[0, 1, 2, 3, 4].filter(v => v <= T)} yticks={[0, 1]} xname="time (s)" yname="p_rel" fit
      draw={(x, y, f) => [<L key="pg" plain c={ink.neutral} sw={1} dash="3 3" p={[[x(probe), f.top], [x(probe), f.bot]]} />,
        ...[0, 2, 3, 1].map(i => <L key={`p${i}`} plain c={i === 1 ? ink.model : colour(i)} sw={i === 1 ? 2 : 1.3} p={one.times.map((t, k) => [x(t), y(one.prel[k][i])])} />)]} />}
    <Key items={[{ name: 'item 2 (cued)', c: ink.E, line: true }, ...(dAmp > 0 ? [{ name: 'item 3 (distractor)', c: ink.warn, line: true }] : []), { name: 'ping time (dashed)', c: ink.neutral, line: true, dash: '3 3' }]} />
    <FlowControls>
      <FlowChoice label="Mechanism" options={[['persistent', 'persistent'], ['silent', 'silent']]} value={arm} onChange={setArm} />
      <FlowSlider name="Delay (s)" value={delay} min={0.5} max={4} step={0.5} onChange={v => setDelay(Math.round(v * 2) / 2)} format={v => fixed(v, 1)} />
      <FlowSlider name="Distractor strength (cue = 25)" value={dAmp} min={0} max={25} step={5} onChange={v => setDAmp(Math.round(v / 5) * 5)} format={v => fixed(v, 0)} />
      <FlowChoice label="Wipe in mid-delay" options={[['off', 'off'], ['on', 'on']]} value={wipe} onChange={setWipe} />
    </FlowControls>
    <FlowReadout>Over 50 test trials (50 others to learn from) the <strong>delay decoder</strong> names the cued item in <strong>{pct(res.delay.first)} %</strong>, the <strong>ping decoder</strong> in <strong>{pct(res.ping.first)} %</strong>{dAmp > 0 ? <> and the distractor in {pct(res.ping.distractor)} %</> : null}; chance is 25 %. These are 100 trials of one draw, so they move by several points from the five-seed table.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: recall from a fragment */

const bits = hex => hex.split('').flatMap(h => parseInt(h, 16).toString(2).padStart(4, '0').split('').map(Number));
const LAB_ARMS = [['direct', 'direct store'], ['dense', 'dense expansion'], ['sparse', 'sparse expansion'], ['fresh', 'fresh random code']];

export function RecallLab() {
  const [arm, setArm] = useState('direct');
  const [shared, setShared] = useState(0.6);
  const [damage, setDamage] = useState(0.3);
  const st = memory.eplab.find(s => Math.abs(s.shared - shared) < 1e-9 && Math.abs(s.damage - damage) < 1e-9);
  const a = st.arms[arm], ev = bits(st.event), cue = bits(st.cue), out = bits(a.out), proto = bits(st.proto);
  const rows = [['event', ev, ink.E], ['cue', cue, ink.warn], ['recalled', out, ink.text], ['typical', proto, ink.model]];
  return <FlowLab id="mem-recall-lab" label="Recall from a fragment: a stored event, its damaged cue, what the store returns, and the context's typical pattern">
    <Canvas label={`Event 1 of 100 (10 contexts of 10 events), first 100 of 400 input units: the event, the cue with ${pct(damage)} % of its active units moved, what the ${arm} arm returns, and the context's typical pattern. Over all 100 events the arm returns the right event for ${pct(a.identity)} %.`} height={4 * 44 + 10} fit>
      {E => {
        const o = [], x0 = 70, cell = (E - x0 - 4) / 50;
        rows.forEach(([n, v, c], r) => {
          const y = 6 + r * 44;
          o.push(<T key={n} x={x0 - 6} y={y + 14} a="end" c={c}>{n}</T>);
          v.forEach((b, i) => { const xx = x0 + (i % 50) * cell, yy = y + (i < 50 ? 0 : 18); o.push(<R key={`${n}${i}`} x={xx} y={yy} w={Math.max(1, cell - 1)} h={14} c="none" fill={b ? c : ink.axis} o={b ? 1 : 0.35} r={0.5} />); });
        });
        return o;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Separation stage" options={LAB_ARMS} value={arm} onChange={setArm} />
      <FlowSlider name="Shared share of the context" value={shared} min={0} max={0.9} step={0.1} onChange={v => setShared(Math.round(v * 10) / 10)} format={v => fixed(v, 1)} />
      <FlowSlider name="Cue damage" value={damage} min={0} max={0.6} step={0.1} onChange={v => setDamage(Math.round(v * 10) / 10)} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Over the 100 stored events, the {LAB_ARMS.find(q => q[0] === arm)[1]} returns the right event for <strong>{pct(a.identity)} %</strong>; what it returns overlaps the event by {fixed(a.overlap, 2)} and the typical pattern by {fixed(a.blend, 2)}. The lookup returns the right event for {pct(st.arms.lookup.identity)} %. One world (3301); the table above averages ten.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: teach a new dish */

const SCHED = [['focused', 'focused'], ['interleaved', 'interleaved'], ['small-store replay', 'small store'], ['own-answer replay', 'own answers']];

export function NewDishLab() {
  const [sch, setSch] = useState('focused');
  const tr = memory.sem.trace_3301[sch], run = memory.sem.runs.find(r => r.seed === 3301), s = run.schedules[sch];
  const top = Math.max(1, ...Object.values(memory.sem.trace_3301).flat());
  const ep = tr.map((_, i) => 10 * (i + 1));
  return <FlowLab id="mem-dish-lab" label="Teaching the network gazpacho: wrong attributes per old question during training, for each schedule">
    <Plot label={`Seed 3301, ${sch}: wrong attributes per old question every 10 epochs, ${tr.map(v => fixed(v, 2)).join(', ')}.`}
      height={180} xlo={0} xhi={Math.max(...ep)} ylo={0} yhi={top} xticks={[0, ...ep.filter((_, i) => i % 2 === 1)]} yticks={[0, top / 2, top]} fmty={v => fixed(v, 2)} xname="epochs of learning gazpacho" yname="wrong per old question" fit
      draw={(x, y) => [<L key="l" plain c={sch === 'focused' ? ink.warn : ink.E} sw={2} p={tr.map((v, i) => [x(ep[i]), y(v)])} />,
        ...tr.map((v, i) => <Mark key={`m${i}`} x={x(ep[i])} y={y(v)} c={sch === 'focused' ? ink.warn : ink.E} size={2.6} />)]} />
    <FlowControls>
      <FlowChoice label="Schedule" options={SCHED} value={sch} onChange={setSch} />
    </FlowControls>
    <FlowReadout>After {run.epochs} epochs gazpacho is answered with {fixed(s.new_wrong, 2)} wrong attributes per question and the old dishes with <strong>{fixed(s.old_wrong, 2)}</strong>. {s.broken.length ? <>Broken old facts: {s.broken.map(([i, r]) => `${i} (${r})`).join(', ')}.</> : 'No old fact is broken.'}</FlowReadout>
  </FlowLab>;
}
