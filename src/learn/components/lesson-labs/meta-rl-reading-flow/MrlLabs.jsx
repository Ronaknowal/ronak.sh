import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink, signed } from './MrlShared.jsx';
import { START, afterReeds, bestPlan, oneStep, planValue, softmax, trainReeds } from '../../../data/meta-rl-model.js';
import results from '../../../data/meta-rl-results.js';

/* Labs of the lesson Meta-Reinforcement Learning. */

const planNames = [['favourite', 'north always', 'to row north every morning'], ['turn', 'in turn', 'to try the bays in turn'], ['climb', 'climb first', 'to climb first']];

export function PlanLab() {
  const [mornings, setMornings] = useState(4), [north, setNorth] = useState(2);
  const shares = [north, 1, 1, 1, 1], best = bestPlan(shares, mornings), values = planNames.map(([k]) => planValue(k, shares, mornings)), top = 2 * mornings;
  const winners = planNames.filter((_, i) => values[i] > best.fish - 1e-9).map(([, name]) => name);
  return <FlowLab id="mrl-plan-lab" label="Which first morning is best?">
    <Canvas label={`${mornings} mornings, north on ${north} of ${north + 4} lakes. Fish on average: ${planNames.map(([, name], i) => `${name} ${fixed(values[i], 2)}`).join(', ')}, best plan ${fixed(best.fish, 2)}.`} height={118} fit max={340}>
      {E => { const x0 = 90, w = E - x0 - 36; return <g>
        {[...planNames.map(([, name], i) => [name, values[i], i === 2 ? ink.look : ink.fish]), ['best plan', best.fish, ink.text]].map(([name, v, c], i) => <g key={name}>
          <T x={84} y={18 + 26 * i} a="end" c={ink.text}>{name}</T><R x={x0} y={7 + 26 * i} w={w} h={15} c={ink.axis} r={0} sw={1} /><R x={x0} y={7 + 26 * i} w={w * v / top} h={15} c="none" fill={c} o={0.75} r={0} />
          <T x={E - 2} y={18 + 26 * i} a="end" c={ink.text}>{fixed(v, 2)}</T></g>)}
        <T x={x0} y={113} a="start">0</T><T x={x0 + w} y={113} a="end">{`${top} fish`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Mornings on the lake" value={mornings} min={1} max={8} step={1} onChange={setMornings} />
      <FlowSlider name="Past lakes with fish in the north" value={north} min={1} max={8} step={1} onChange={setNorth} format={v => `${v} of ${v + 4}`} />
    </FlowControls>
    <FlowReadout>The best plan starts with <strong>{best.first === 'climb' ? 'the climb' : north > 1 ? 'the north bay' : 'any bay: all are equally likely'}</strong> and catches {fixed(best.fish, 2)} fish on average. {winners.length > 1 ? <>Equally good plans: {winners.join(' and ')}.</> : winners.length ? <>That is the plan “{winners[0]}”.</> : <>None of the three plans is as good: it rows to a bay first and climbs later if that bay is empty.</>} Someone who knew the bay would catch {top}.</FlowReadout>
  </FlowLab>;
}

const tries = [['north0', 'north, nothing', 0, 0], ['north2', 'north, 2 fish', 0, 2], ['east0', 'east, nothing', 1, 0], ['east2', 'east, 2 fish', 1, 2], ['hill', 'the hill, 0 fish', 5, 0]];
const places = ['north', 'east', '3rd', '4th', '5th', 'hill'];
export function StepLab() {
  const [key, setKey] = useState('east2'), [base, setBase] = useState(1), [alpha, setAlpha] = useState(4);
  const [, name, choice, pay] = tries.find(t => t[0] === key), { push, after } = oneStep(START, choice, pay, base, alpha);
  const most = Math.max(...after), alike = after.filter(v => most - v < 1e-9).length > 1, top = after.findIndex(v => most - v < 1e-9), still = Math.abs(pay - base) < 1e-9;
  return <FlowLab id="mrl-step-lab" label="What does one step make of the first morning?">
    <Canvas label={`First morning: ${name}. Chances before: ${START.map(v => fixed(v, 2)).join(', ')}. After: ${after.map((v, i) => `${places[i]} ${fixed(v, 2)}`).join(', ')}.`} height={150} fit max={340}>
      {E => { const w = E / 6; return <g>{places.map((place, i) => { const x = w * (i + 0.5), c = i === 5 ? ink.look : ink.fish; return <g key={place}>
        <R x={x - 13} y={118 - 96 * START[i]} w={11} h={96 * START[i]} c={ink.line} r={0} /><R x={x + 1} y={118 - 96 * after[i]} w={11} h={96 * after[i]} c={c} fill={c} o={0.75} r={0} sw={1} />
        <T x={x} y={Math.min(118 - 96 * Math.max(START[i], after[i]) - 5, 113)} c={ink.text}>{fixed(after[i], 2)}</T><T x={x} y={131} c={i === choice ? ink.text : ink.neutral} b={i === choice}>{place}</T><T x={x} y={145} c={ink.step}>{signed(push[i], 1)}</T></g>; })}
        <L plain c={ink.line} p={[[2, 118], [E - 2, 118]]} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'chance before', shape: 'square', c: ink.line, hollow: true }, { name: 'chance after (number on top)', shape: 'square', c: ink.fish }, { name: 'last row: the push on each number', line: true, c: ink.step }]} />
    <FlowControls>
      <FlowChoice label="First morning" options={tries.map(([k, n]) => [k, n])} value={key} onChange={setKey} />
      <FlowSlider name="Base" value={base} min={-1} max={2} step={0.5} onChange={setBase} />
      <FlowSlider name="Step size" value={alpha} min={0} max={12} step={1} onChange={setAlpha} />
    </FlowControls>
    <FlowReadout>{still ? <>Pay and base are equal: <strong>no step at all</strong>.</> : alpha === 0 ? <>A step of size 0 changes nothing.</> : <>{pay} fish, base {fixed(base, 1)}: <strong>{pay > base ? 'more' : 'less'}</strong> of what was done. Likeliest now: <strong>{alike ? 'any bay that was not tried' : top === 5 ? 'the hill' : `the ${places[top]} bay`}</strong>, chance {fixed(after[top], 2)}{alike ? ' each' : ''}.</>} {choice === 5 ? 'These chances are the same on every lake.' : ''}</FlowReadout>
  </FlowLab>;
}

const arms = { without: 'without credit', with: 'with credit', sent: 'without, but sent to the reeds' };
const option = { without: { credit: false }, with: {}, sent: { credit: false, sent: true } };
export function CreditLab() {
  const [arm, setArm] = useState('with'), [run, setRun] = useState(2), [step, setStep] = useState(1000);
  const states = useMemo(() => { const [size, rate] = results.reeds[arm].best; return trainReeds([...results.starts[run - 1], Math.log(size), 0.5], { rate, ...option[arm] }); }, [arm, run]);
  const now = states[step / 20], choice = ['west', 'east', 'reeds'], first = arm === 'sent' ? [0, 0, 1] : now.first;
  const colours = [ink.fish, ink.step, ink.look], read = [softmax(afterReeds(now.p, 1))[0], softmax(afterReeds(now.p, 0))[1]];
  return <FlowLab id="mrl-credit-lab" label="Does training find the reeds?">
    <Canvas label={`Run ${run}, ${arms[arm]}, after ${step} training steps: ${fixed(now.fish, 2)} fish on the second morning. First morning at the reeds with chance ${fixed(first[2], 2)}. After a morning at the reeds, the right bay with chance ${fixed(read[0], 2)} in west lakes and ${fixed(read[1], 2)} in east lakes.`} height={180} fit max={340}>
      {E => { const x = t => 24 + t / 1000 * (E - 34), y = v => 91 - (v - 0.5) * 66, bar = 92, w = E - bar - 4; return <g>
        <T x={2} y={10} a="start">fish on the second morning</T>
        {[0.75, 1.3125, 1.5].map(v => <L key={v} plain c={ink.axis} dash="3 4" p={[[24, y(v)], [E - 8, y(v)]]} />)}{[0.5, 1, 1.5].map(v => <T key={v} x={20} y={y(v) + 3.5} a="end">{v === 0.5 ? '.5' : v === 1 ? '1' : '1.5'}</T>)}
        <L plain c={ink.tries} sw={2.2} p={states.map(s => [x(s.step), y(Math.max(0.42, s.fish))])} /><L plain c={ink.text} p={[[x(step), 25], [x(step), 95]]} />
        {[['first morning', first], ['then, west lake', now.later[0]], ['then, east lake', now.later[1]]].map(([name, p], i) => { let at = bar; return <g key={name}><T x={2} y={118 + 24 * i} a="start" c={ink.text}>{name}</T>
          {p.map((v, k) => { const left = at; at += v * w; return <g key={k}><R x={left} y={106 + 24 * i} w={v * w} h={17} c={ink.ground} fill={colours[k]} o={0.7} r={0} sw={1} />{v * w > 36 && <T x={left + v * w / 2} y={118 + 24 * i} c={ink.text}>{choice[k]}</T>}</g>; })}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'fish while training', line: true, c: ink.tries }, { name: 'plans of one line: .75, 1.31, 1.5', line: true, dash: '3 4', c: ink.axis }, ...choice.map((name, k) => ({ name, shape: 'square', c: colours[k] }))]} />
    <FlowControls>
      <FlowChoice label="Training" options={Object.entries(arms)} value={arm} onChange={setArm} />
      <FlowSlider name="Training steps" value={step} min={0} max={1000} step={20} onChange={setStep} />
      <FlowSlider name="Run" value={run} min={1} max={40} step={1} onChange={setRun} format={v => `${v} of 40`} />
    </FlowControls>
    <FlowReadout>Run {run}, {arms[arm]}, after {step.toLocaleString('en-US')} steps: <strong>{fixed(now.fish, 2)} fish</strong>. {arm === 'sent' ? 'It is sent to the reeds' : <>It goes to the reeds first with chance <strong>{fixed(first[2], 2)}</strong></>}. After a morning <em>at the reeds</em> it rows to the right bay with chance <strong>{fixed(read[0], 2)}</strong> in west lakes and <strong>{fixed(read[1], 2)}</strong> in east lakes.{arm === 'sent' ? '' : <> Over all its first mornings (the bars): {fixed(now.later[0][0], 2)} and {fixed(now.later[1][1], 2)}.</>}</FlowReadout>
  </FlowLab>;
}
