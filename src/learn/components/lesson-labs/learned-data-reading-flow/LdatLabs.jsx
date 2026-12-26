import { placeLabels } from './place.js';
import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './LdatShared.jsx';
import { Bars, scale } from './LdatFigures.jsx';
import { averages, checked, copies, fit, learned, miss, oneStep, random, says, slips, together } from '../../../data/learned-data-model.js';

/* Labs of the lesson Meta-Learned Data Augmentation & Curriculum. */
const g0 = v => fixed(v, 0), clip = (v, a, b) => Math.max(a, Math.min(b, v));

export function StepLab() {
  const [third, setThird] = useState(3), [phi, setPhi] = useState(1), [step, setStep] = useState(0.3), slip = [[1, 2], [2, 1], [1, third]], judge = [1, 2], r = oneStep(slip, judge, phi, step);
  return <FlowLab id="ldat-step-lab" label="One step with learned weights">
    <Canvas label={`Line y = phi x, before and after one step. Weights ${r.w.map(v => fixed(v, 2)).join(', ')}.`} height={175} fit max={300}>
      {E => { const x = scale(0, 2.3, 24, E - 40), y = scale(0, 5, 150, 26), line = p => { const t = Math.min(2.3, 5 / Math.max(p, 1e-9)); return p >= 0 ? [[x(0), y(0)], [x(t), y(p * t)]] : null; };
        const before = line(phi), after = line(r.next), axes = [[[x(0), 8], [x(0), y(0)]], [[x(0), y(0)], [E - 6, y(0)]]], marks = slip.map(([a, b], i) => [x(a) + (i === 0 ? -5 : 0), y(b), 2.6 + 6 * r.w[i]]);
        const names = placeLabels([...marks.map(([a, b, d]) => [a, b, d + 1]), [x(1) + 6, y(2), 6]], [before, after, ...axes].filter(Boolean), E, y(0)); return <g>
        <L plain c={ink.axis} p={[[x(0), 8], [x(0), y(0)], [E - 6, y(0)]]} />{[1, 2].map(v => <T key={v} x={x(v)} y={169}>{v}</T>)}{[1, 2, 3, 4].map(v => <T key={v} x={18} y={y(v) + 3.5} a="end">{v}</T>)}<T x={E - 6} y={169} a="end">x</T>
        <L plain c={ink.muted} dash="4 4" sw={2} p={before} />{after && <L plain c={ink.truth} sw={2.6} p={after} />}
        {marks.map(([a, b, d], i) => <g key={i}>{names.to[i] && <L plain c={ink.line} sw={1.2} p={names.to[i]} />}<Mark x={a} y={b} size={d} c={r.w[i] > 0 ? ink.slip : ink.wrong} shape={r.w[i] > 0 ? 'circle' : 'cross'} /><T x={names.at[i][0]} y={names.at[i][1]} a="start" c={ink.text}>{`slip ${i + 1}`}</T></g>)}
        <Mark x={x(1) + 6} y={y(2)} size={4} shape="diamond" c={ink.judge} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'checked hen', c: ink.judge, shape: 'diamond' }, { name: 'slip, larger with more weight', c: ink.slip }, { name: 'slip with weight 0', c: ink.wrong, shape: 'cross' }, { name: 'rule before', c: ink.muted, dash: '4 4', line: true }, { name: 'after', c: ink.truth, line: true }]} />
    <FlowControls>
      <FlowSlider name="Weight on slip 3, kg" value={third} min={0} max={5} step={0.5} onChange={setThird} format={v => fixed(v, 1)} />
      <FlowSlider name="φ before" value={phi} min={0} max={3} step={0.25} onChange={setPhi} format={v => fixed(v, 2)} />
      <FlowSlider name="Step α" value={step} min={0.1} max={0.6} step={0.1} onChange={setStep} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Products {r.h.map(v => fixed(v, 2)).join(', ')}; weights <strong>{r.w.map(v => fixed(v, 2)).join(', ')}</strong>. φ goes to {fixed(r.next, 2)}; checked loss {fixed(r.before, 3)} → {fixed(r.after, 3)}. Equal weights: {fixed(r.afterEqual, 3)}.{r.next < 0 && ' The new line falls below the frame.'}</FlowReadout>
  </FlowLab>;
}

const MANY = 100, FLOCKS = [1, 2, 3, 4, 5, 6];
export function JudgeLab() {
  const [flock, setFlock] = useState(5), [kind, setKind] = useState('same'), [steps, setSteps] = useState(30);
  const base = useMemo(() => { const rng = random(flock), slip = slips(rng, 60, 0.4), all = checked(rng, 12 * MANY), part = (a, b) => ({ x: all.x.slice(a, b), y: all.y.slice(a, b) }); return { slip, part, one: miss(together(slip, Array(60).fill(1), part(0, 12), 8)) }; }, [flock]);
  const run = useMemo(() => { const { slip, part } = base, hold = part(0, kind === 'more' ? 48 : 12), w = learned(slip, kind === 'new' ? t => part(12 * t - 12, 12 * t) : () => hold, MANY), rules = w.map(v => fit(slip.x, slip.y, v)); return { w, truth: rules.map(miss), judge: rules.map((t, k) => says(t, kind === 'new' ? part(12 * Math.min(k, MANY - 1), 12 * Math.min(k, MANY - 1) + 12) : hold)) }; }, [base, kind]);
  const top = Math.max(300, ...run.truth, ...run.judge) * 1.03, w = run.w[steps], mean = f => { const v = w.filter((_, i) => base.slip.bad[i] === f); return v.reduce((a, b) => a + b, 0) / v.length; };
  return <FlowLab id="ldat-judge-lab" label="Let the judge go on">
    <Canvas label={`After ${steps} steps the true miss is ${g0(run.truth[steps])} grams, the judge says ${g0(run.judge[steps])}.`} height={176} fit max={330}>
      {E => { const x = scale(0, MANY, 32, E - 8), y = scale(0, top, 104, 8), lx = v => scale(-3, 3, 32, E - 8)(clip(Math.log2(v), -3, 3)); return <g>
        {[0, 100, 200, 300].map(v => <g key={v}><L plain c={ink.axis} sw={0.7} p={[[32, y(v)], [E - 8, y(v)]]} /><T x={26} y={y(v) + 3.5} a="end">{v}</T></g>)}
        <L plain c={ink.judge} sw={kind === 'new' ? 1.2 : 2.2} dash="6 4" p={run.judge.map((v, t) => [x(t), y(v)])} /><L plain c={ink.truth} sw={2.6} p={run.truth.map((v, t) => [x(t), y(v)])} />
        <L plain c={ink.muted} dash="1 3" sw={1.6} p={[[x(steps), 8], [x(steps), 104]]} /><Mark x={x(steps)} y={y(run.truth[steps])} size={3.6} c={ink.truth} />
        {[0, 50, 100].map(v => <T key={v} x={v === 100 ? E - 14 : x(v)} y={117}>{v}</T>)}
        <L plain c={ink.axis} p={[[32, 144], [E - 8, 144]]} />{w.map((v, i) => <Mark key={i} x={lx(v)} y={base.slip.bad[i] ? 150 : 138} size={2.5} c={base.slip.bad[i] ? ink.wrong : ink.slip} shape={base.slip.bad[i] ? 'cross' : 'circle'} />)}
        {[['1/8', 0.125], ['1', 1], ['8', 8]].map(([t, v]) => <T key={t} x={v === 8 ? E - 11 : v < 1 ? 40 : lx(v)} y={167}>{t}</T>)}<T x={28} y={147} a="end">w</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'true miss, grams', c: ink.truth, line: true }, { name: 'the judge says', c: ink.judge, dash: '6 4', line: true }, { name: 'weight of a right slip', c: ink.slip }, { name: 'of a wrong slip', c: ink.wrong, shape: 'cross' }]} />
    <FlowControls>
      <FlowSlider name="Learning steps" value={steps} min={0} max={MANY} step={1} onChange={setSteps} />
      <FlowChoice label="Judge" options={[['same', 'same 12'], ['more', 'same 48'], ['new', '12 new each step']]} value={kind} onChange={setKind} />
      <FlowChoice label="Flock" options={FLOCKS.map(v => [v, String(v)])} value={flock} onChange={setFlock} />
    </FlowControls>
    <FlowReadout>True miss <strong>{g0(run.truth[steps])} g</strong>, the judge says {g0(run.judge[steps])} g. Right slips weigh {fixed(mean(false), 2)} on average, wrong ones {fixed(mean(true), 2)}. No learning, slips and 12 checked hens together, each hen counted 8 times: {g0(base.one)} g.</FlowReadout>
  </FlowLab>;
}

export function PolicyLab() {
  const [flock, setFlock] = useState(1), [turn, setTurn] = useState(1), [step, setStep] = useState(0), [loud, setLoud] = useState(0);
  const base = useMemo(() => { const rng = random(100 + flock), slip = slips(rng, 20, 0); return { av: averages(slip.x, slip.y), judge: checked(rng, 12) }; }, [flock]);
  const rule = copies(base.av, { turn, step, far: 1, loud, gain: 0.5 }), none = copies(base.av, { turn: 0, step: 0, far: 1, loud: 0, gain: 0.5 }), truth = miss(rule), say = says(rule, base.judge), start = miss(none), top = Math.max(0.7, ...rule.slice(0, 8), ...none.slice(0, 8)), low = Math.min(0, ...rule.slice(0, 8), ...none.slice(0, 8));
  return <FlowLab id="ldat-policy-lab" label="Build a policy">
    <Canvas label={`The eight numbers of the rule from left to right: ${rule.slice(0, 8).map(v => fixed(v, 2)).join(', ')}. True miss ${g0(truth)} grams.`} height={118} fit max={300}>
      {E => { const w = (E - 34) / 8, y = scale(low, top, 98, 10); return <g><L plain c={ink.axis} p={[[28, y(0)], [E - 4, y(0)]]} /><T x={24} y={y(0) + 3.5} a="end">0</T>
        {rule.slice(0, 8).map((v, j) => <g key={j}><R x={30 + j * w + 2} y={Math.min(y(v), y(0))} w={w - 4} h={Math.abs(y(v) - y(0))} c="none" sw={0} fill={ink.dial} r={0.5} /><L plain c={ink.text} sw={1.4} p={[[30 + j * w + 1, y(none[j])], [30 + (j + 1) * w - 1, y(none[j])]]} /></g>)}
        <T x={30} y={114} a="start">left post</T><T x={E - 4} y={114} a="end">right post</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'the rule’s number for each feeler', c: ink.dial, shape: 'square' }, { name: 'without copies', c: ink.text, line: true }]} />
    <FlowControls>
      <FlowSlider name="Turned copies per slip" value={turn} min={0} max={2} step={0.25} onChange={setTurn} format={v => fixed(v, 2)} />
      <FlowSlider name="Stepped aside" value={step} min={0} max={2} step={0.25} onChange={setStep} format={v => fixed(v, 2)} />
      <FlowSlider name="Louder" value={loud} min={0} max={2} step={0.25} onChange={setLoud} format={v => fixed(v, 2)} />
      <FlowChoice label="Flock" options={FLOCKS.map(v => [v, String(v)])} value={flock} onChange={setFlock} />
    </FlowControls>
    <FlowReadout>True miss <strong>{g0(truth)} g</strong>; twelve checked hens say {g0(say)} g. Without copies: {g0(start)} g.</FlowReadout>
  </FlowLab>;
}
