import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Bar, Canvas, Key, L, T, fixed, ink, num } from './MctShared.jsx';
import { LookBars, lookKey } from './MctFigures.jsx';
import { backwardView, batchAnswers, finishedSheet, forwardView, pile, sizeOf, stateNames, targetMoments, trueValues, viewSheets } from '../../../data/mc-td-model.js';

/* Labs of the Monte Carlo and TD lesson. */

const lookName = n => (n === 9 ? 'to the end' : num(n));
export function LookLab() {
  const [start, setStart] = useState(2), [n, setN] = useState(3), [quality, setQuality] = useState(0);
  const look = n === 9 ? Infinity : n, share = quality / 100, m = targetMoments(start, look, trueValues.map(v => v * share));
  const all = [1, 2, 3, 4, 5, 6, 7, 8, Infinity].map(k => { const t = targetMoments(start, k, trueValues.map(v => v * share)); return [k, t.bias ** 2 + t.variance]; });
  const least = Math.min(...all.map(a => a[1])), best = all.filter(a => a[1] < least + 1e-6).map(a => (a[0] === Infinity ? 'to the end' : a[0]));
  return <FlowLab id="mct-look-lab" label="When is a long look worth its noise?">
    <Canvas label={`Squared bias and variance of the target from ${stateNames[start]} for every n, with V at ${quality}% of the true values. Chosen: ${lookName(n)}, squared bias ${fixed(m.bias ** 2, 2)}, variance ${fixed(m.variance, 2)}.`} height={178} max={330}>
      {E => <g><LookBars E={E} start={start} share={share} picked={look} /><T x={E / 2} y={174}>steps looked ahead, n</T></g>}
    </Canvas><Key items={lookKey} />
    <FlowControls>
      <FlowSlider name="Steps ahead, n" value={n} min={1} max={9} step={1} onChange={setN} format={lookName} />
      <FlowSlider name="V as a share of the truth" value={quality} min={0} max={100} step={10} onChange={setQuality} format={v => `${v}%`} />
      <FlowChoice label="Start at" options={stateNames.map((s, i) => [i, s])} value={start} onChange={setStart} />
    </FlowControls>
    <FlowReadout>From {stateNames[start]} the true value is {trueValues[start]}. The target averages {fixed(m.mean, 2)}, so its bias is {fixed(m.bias, 2)}, and its variance is {fixed(m.variance, 2)}. Squared error: <strong>{fixed(m.bias ** 2 + m.variance, 2)}</strong>. Least error here: n = {best.length > 1 ? `${best.slice(0, -1).join(', ')} or ${best[best.length - 1]}` : best[0]}.</FlowReadout>
  </FlowLab>;
}

const all = pile.map(() => true);
export function PileLab() {
  const [on, setOn] = useState(all), [post, setPost] = useState(0);
  const jobs = pile.map(([s, k], i) => [s, i ? k : post]), used = jobs.filter((_, i) => on[i]).map(([s, k]) => finishedSheet(s, k));
  const { N, mc, td, tests, failed, gaps, errors } = batchAnswers(used), show = v => (v === null ? 'no visits' : fixed(v, 2)), top = 15;
  return <FlowLab id="mct-pile-lab" label="How can the same sheets give two final answers?">
    <Canvas label={stateNames.map((s, i) => `${s}: ${mc[i] === null ? 'no visits' : `Monte Carlo ${show(mc[i])}, TD ${show(td[i])}`}, true value ${trueValues[i]}`).join('. ')} height={186} max={330}>
      {E => { const x0 = 54, k = (E - x0 - 40) / top; return <g>{stateNames.map((s, i) => { const y = 4 + i * 42; return <g key={s}>
        <T x={2} y={y + 20} a="start" c={ink.text} b>{s}</T>
        {mc[i] === null ? <T x={x0 + trueValues[i] * k + 6} y={y + 20} a="start" c={ink.muted}>no visits</T> : <g><Bar x={x0} y={y + 2} w={mc[i] * k} h={12} c={ink.real} /><T x={x0 + Math.max(mc[i], trueValues[i]) * k + 6} y={y + 12} a="start" c={ink.real}>{show(mc[i])}</T>
          <Bar x={x0} y={y + 18} w={td[i] * k} h={12} c={ink.guess} striped /><T x={x0 + Math.max(td[i], trueValues[i]) * k + 6} y={y + 28} a="start" c={ink.guess}>{show(td[i])}</T></g>}
        <L plain sw={2} c={ink.truth} dash="3 2" p={[[x0 + trueValues[i] * k, y - 1], [x0 + trueValues[i] * k, y + 33]]} /></g>; })}
        <L plain c={ink.axis} p={[[x0, 2], [x0, 166]]} /><T x={x0} y={181} a="start">value, in hours</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'Monte Carlo', shape: 'square', c: ink.real }, { name: 'TD(0)', shape: 'square', c: ink.guess, hollow: true }, { name: 'true value', line: true, dash: '3 2', c: ink.truth }]} />
    <FlowControls>
      <FlowSlider name="Failed tests on the Post sheet" value={post} min={0} max={4} step={1} onChange={setPost} format={v => num(v)} />
      <div className="flow-choice mct-sheets" role="group" aria-label="Sheets in the pile, by failed tests"><span className="flow-choice-label">Sheets in the pile (failed tests)</span>
        {jobs.map(([s, k], i) => <button key={i} type="button" aria-pressed={on[i]} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}>{stateNames[s]}: {k}</button>)}
        <button type="button" onClick={() => { setOn(all); setPost(0); }}>start again</button></div>
    </FlowControls>
    <FlowReadout>{used.length ? <>{N[0] ? <>Post: Monte Carlo <strong>{show(mc[0])}</strong>, TD <strong>{show(td[0])}</strong>.</> : 'No sheet from Post, so neither method has a value for it.'} The pile shows {failed} failed {failed === 1 ? 'test' : 'tests'} in {tests}. Squared gaps to the returns: {fixed(gaps.mc, 1)} for Monte Carlo and {fixed(gaps.td, 1)} for TD. Squared TD errors: {fixed(errors.mc, 1)} and {fixed(errors.td, 1)}.</> : 'The pile is empty, so there is nothing to learn from.'}</FlowReadout>
  </FlowLab>;
}

const zero = [0, 0, 0, 0], sheetStates = { repeat: [0, 2, 3], once: [0, 2] };
export function ViewsLab() {
  const [kind, setKind] = useState('repeat'), [step, setStep] = useState(1), [lam, setLam] = useState(0.8), [alpha, setAlpha] = useState(0.5), [online, setOnline] = useState(true);
  const sheet = viewSheets[kind], at = Math.min(step, sheet.length), rows = backwardView(sheet, zero, alpha, lam, online), row = rows[at - 1];
  const goal = forwardView(sheet, zero, alpha, lam), done = at === sheet.length;
  const gap = sizeOf(goal.map((g, i) => g - rows[rows.length - 1].change[i])) / sizeOf(goal), states = sheetStates[kind], top = 2.6;
  const name = t => stateNames[sheet[t][0]];
  return <FlowLab id="mct-views-lab" label="When do the two views agree?">
    <Canvas label={`After step ${at}. ${states.map(s => `${stateNames[s]}: trace ${fixed(row.z[s], 2)}, change so far ${fixed(row.change[s], 3)}, forward view ${fixed(goal[s], 3)}`).join('. ')}.`} height={160} max={330}>
      {E => { const xz = 42, wz = E * 0.24, xc = xz + wz + 38, wc = E - xc - 6, k = wc / top; return <g>
        <T x={xz} y={11} a="start" c={ink.real}>trace z</T><T x={xc} y={11} a="start" c={ink.neutral}>change in V</T>
        {states.map((s, i) => { const y = 22 + i * 46; return <g key={s}><T x={2} y={y + 15} a="start" c={ink.text} b>{stateNames[s]}</T>
          <Bar x={xz} y={y + 4} w={row.z[s] / 2 * wz} h={12} c={ink.real} /><T x={xz + row.z[s] / 2 * wz + 4} y={y + 14} a="start" c={ink.real}>{fixed(row.z[s], 2)}</T>
          <Bar x={xc} y={y} w={goal[s] * k} h={10} c={ink.guess} striped /><Bar x={xc} y={y + 13} w={Math.max(0, row.change[s]) * k} h={10} c={ink.warn} />
          <T x={xc} y={y + 35} a="start" c={ink.neutral}>{fixed(goal[s], 2)} / {fixed(row.change[s], 2)}</T>
          <L plain c={ink.axis} p={[[xz, y - 2], [xz, y + 24]]} /><L plain c={ink.axis} p={[[xc, y - 2], [xc, y + 24]]} /></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'first number: forward view', shape: 'square', c: ink.guess, hollow: true }, { name: 'second: backward view so far', shape: 'square', c: ink.warn }]} />
    <FlowControls>
      <FlowSlider name="Step of the sheet" value={at} min={1} max={sheet.length} step={1} onChange={setStep} format={v => `${v}, ${name(v - 1)}`} />
      <FlowSlider name="lambda" value={lam} min={0} max={1} step={0.1} onChange={setLam} format={v => fixed(v, 1)} />
      <FlowSlider name="Step size" value={alpha} min={0.05} max={0.5} step={0.05} onChange={setAlpha} format={v => fixed(v, 2)} />
      <FlowChoice label="V changes" options={[[true, 'after every step'], [false, 'at the end']]} value={online} onChange={setOnline} />
      <FlowChoice label="Sheet" options={[['repeat', 'one failed test'], ['once', 'passed at once']]} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>Step {at}, {name(at - 1)}: the TD error is {fixed(row.delta, 3)}. {done ? <>The sheet is finished: <strong>{gap < 1e-9 ? 'both views give the same change.' : `the two changes differ by ${fixed(100 * gap, 1)}% of the forward one.`}</strong></> : 'The backward view is still collecting.'}</FlowReadout>
  </FlowLab>;
}
