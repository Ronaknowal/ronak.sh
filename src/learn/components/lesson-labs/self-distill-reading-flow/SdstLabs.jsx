import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Math as Sym } from '../../content/Math.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './SdstShared.jsx';
import { LAB, endOf, labRun, roots } from '../../../data/self-distill-model.js';
import { ARMS, DRAWER_ARMS, RIVALS } from '../../../data/self-distill-results.js';

/* Labs of the lesson on self-distillation. */

const LONG = LAB.time;
export function NumbersLab() {
  const [s, set] = useState({ rho: 0.8, w: 0.3, p: 0.1, decay: 0, forecast: true, oneSided: true, slow: true });
  const put = key => value => set({ ...s, [key]: value });
  const path = labRun(s), [, w, p] = path[path.length - 1], under = Math.min(...path.map(q => q[1])) < -0.005;
  const rest = roots(s.rho, s.decay), whole = s.forecast && s.oneSided;
  // With all parts and no decay the formula says where the strength ends; a start just inside the lost region creeps to 0 too slowly for any run to show it.
  const end = whole && s.decay === 0 ? endOf(s.w, s.p, s.rho) : null;
  const gone = w < 0.02, doomed = end === null ? labRun(s, { time: 6000, step: 0.05 }).at(-1)[1] < 0.02 : end < 0.02;
  const small = whole && s.decay > 0 && rest && doomed && s.p >= 0 && s.p <= s.rho;
  const why = !s.oneSided ? 'The answer is corrected too, and that always ends empty. The answer is then today’s network itself, so there is no slow copy.'
    : !s.forecast ? (s.slow ? 'Without a forecast the strength only shrinks. The slow copy makes it take longer.' : 'Without a forecast the strength only shrinks.')
      : small ? 'Too small a start: the decay is stronger than the growth from here.'
        : doomed && s.decay > 0 && s.p >= 0 && s.p <= s.rho ? 'With this much decay no start would do.'
          : doomed ? (s.p < 0 ? 'The start is bad: the forecast begins on the wrong side, and the strength is used up before the trust has crossed 0.' : 'The start is bad: the trust begins too far above the agreement for this strength, and the strength is used up before the trust has come down.')
            : 'The forecast moves to the agreement, and the strength settles.';
  return <FlowLab id="sdst-numbers-lab" label="Does the question stay in the book?">
    <Canvas max={320} height={150} label={`Strength of the question over time: starts at ${fixed(s.w, 2)}, is ${fixed(w, 2)} after ${LONG} units of time. Trust of the forecast: starts at ${fixed(path[0][2], 2)}, ends at ${fixed(p, 2)}.`}>
      {E => { const x0 = 30, x = t => x0 + t / LONG * (E - x0 - 4), y = v => 104 - v * 64; return <g>
        <L plain c={ink.axis} p={[[x0, 6], [x0, 126]]} /><L plain c={ink.axis} p={[[x0, y(0)], [E - 4, y(0)]]} />
        {[1.5, 1, 0.5, 0].map(v => <T key={v} x={x0 - 4} y={y(v) + 3.6} a="end">{v}</T>)}
        <L plain sw={1.8} dash="5 3" c={ink.neutral} p={path.map(q => [x(q[0]), y(Math.max(LAB.bottom, Math.min(LAB.top, q[2])))])} />
        <L plain sw={3} c={ink.amber} p={path.map(q => [x(q[0]), y(Math.max(LAB.bottom, Math.min(LAB.top, q[1])))])} />
        <T x={x0} y={143}>0</T><T x={E - 4} y={143} a="end">{`time ${LONG}`}</T></g>; }}
    </Canvas>
    <Key items={[{ name: `strength w: ${fixed(w, 2)}`, line: true, c: ink.amber }, { name: `trust p: ${fixed(p, 2)}`, line: true, dash: '5 3', c: ink.neutral }]} />
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Parts">{[['forecast', 'forecast'], ['oneSided', 'one-sided correction'], ['slow', 'slow copy']].map(([k, text]) => <button key={k} type="button" disabled={k === 'slow' && !s.oneSided} aria-pressed={k === 'slow' ? s.slow && s.oneSided : s[k]} onClick={() => put(k)(!s[k])}>{text}</button>)}</div>
      <FlowSlider name="Agreement ρ" value={s.rho} {...LAB.rho} onChange={put('rho')} format={v => v.toFixed(2)} />
      <FlowSlider name="Weight decay η" value={s.decay} {...LAB.decay} onChange={put('decay')} format={v => v.toFixed(2)} />
      <FlowSlider name="Strength at the start" value={s.w} {...LAB.w} onChange={put('w')} format={v => v.toFixed(2)} />
      {s.forecast && <FlowSlider name="Trust at the start" value={s.p} {...LAB.p} onChange={put('p')} format={v => fixed(v, 2)} />}
    </FlowControls>
    <FlowReadout><strong>{!whole && s.rho === 1 && s.oneSided && !doomed ? 'Kept.' : doomed ? (gone ? 'Gone.' : 'On its way to 0.') : 'Kept.'}</strong> {!whole && !doomed ? (s.decay === 0 ? 'Two photographs that never disagree give nothing to smooth away.' : 'It holds for now.') : why}{end > 0.02 ? ` By the formula w ends at ${fixed(end, 3)}.` : ''}{under ? ' For a while the strength is below 0: the student then writes the opposite of what the slow copy still holds.' : ''}</FlowReadout>
  </FlowLab>;
}

const WHAT = {
  'all parts': 'Forecast, one-sided correction, slow copy.',
  'no slow copy': 'The answer comes from the network as it is now, but that side is not corrected.',
  'no forecast': 'The student is compared with the older self directly.',
  'no forecast, faster copy': 'The same, but the older self takes over a tenth of the student in every step, not a hundredth.',
  'both sides corrected': 'The forecast is there, but the answer side is corrected too.',
  'neither part': 'No forecast and no slow copy.',
  'fixed random copy': 'The answers come from a network that is never trained. The lines show that network, not the student.',
  'fixed random copy, same photograph': 'The same, but it is asked about the photograph the student sees.',
  'all parts, plain start': 'All parts, but the first weights were left as drawn.',
  'all parts, plain start, batch normalisation': 'All parts, first weights as drawn, and the hidden layers of head and forecaster standardised over the batch.',
};
export function PartsLab() {
  const [name, setName] = useState('all parts'), arm = ARMS[name], few = arm.few;
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const last = arm.curves.map(c => c.at(-1)), all = [...few, RIVALS.untrained, RIVALS['hand rule']];
  return <FlowLab id="sdst-parts-lab" label="What happens to the book when a part is missing?">
    <Canvas max={330} height={218} label={`${name}: spread of the older self's rows over 4,800 steps in ten towns; at the end between ${fixed(Math.min(...last), 2)} and ${fixed(Math.max(...last), 2)}. Share right from 8 and 8 labels: ${few.map(v => fixed(v, 2)).join(', ')}.`}>
      {E => { const x0 = 30, x = t => x0 + t / 4800 * (E - x0 - 6), y = v => 114 - v * 94, sx = v => 14 + (v - 0.5) / 0.45 * (E - 28); return <g>
        <T x={x0} y={11} a="start" c={ink.text}>spread of the rows</T>
        <L plain c={ink.axis} p={[[x0, 20], [x0, 114], [E - 4, 114]]} />{[0, 0.5, 1].map(v => <T key={v} x={x0 - 4} y={y(v) + 3.6} a="end">{v}</T>)}
        {arm.curves.map((c, i) => <L key={i} plain sw={1.6} c={ink.blue} p={c.map((v, k) => [x(arm.steps[k]), y(v)])} />)}
        <T x={x0} y={128} a="start">0</T><T x={E - 4} y={128} a="end">4,800 steps</T>
        <T x={2} y={148} a="start" c={ink.text}>share right, 8 + 8 labels</T>
        <L plain c={ink.axis} p={[[14, 190], [E - 14, 190]]} />{[0.5, 0.6, 0.7, 0.8, 0.9].map(v => <g key={v}><L plain c={ink.axis} p={[[sx(v), 190], [sx(v), 194]]} /><T x={sx(v)} y={206}>{v.toFixed(1)}</T></g>)}
        {few.map((v, i) => <Mark key={i} x={sx(v)} y={i % 2 ? 184 : 177} c={ink.amber} size={3} hollow />)}
        <Mark x={sx(RIVALS.untrained)} y={162} shape="triangle" c={ink.neutral} size={4} /><Mark x={sx(RIVALS['hand rule'])} y={162} shape="square" c={ink.text} size={4} /><Mark x={sx(RIVALS['linear CCA'])} y={162} shape="diamond" c={ink.text} size={4.6} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'older self, one line for each town', line: true, c: ink.blue }, { name: 'student, one ring for each town', shape: 'circle', hollow: true, c: ink.amber }, { name: `untrained network, mean ${fixed(RIVALS.untrained, 2)}`, shape: 'triangle', c: ink.neutral }, { name: `hand rule, mean ${fixed(RIVALS['hand rule'], 2)}`, shape: 'square', c: ink.text }, { name: `linear CCA, mean ${fixed(RIVALS['linear CCA'], 2)}`, shape: 'diamond', c: ink.text }]} />
    <FlowControls><FlowChoice label="Training" options={Object.keys(ARMS).map(k => [k, k])} value={name} onChange={setName} /></FlowControls>
    <FlowReadout>{WHAT[name]} <strong>Spread of the older self’s rows at the end {fixed(Math.min(...last), 2)} to {fixed(Math.max(...last), 2)}, share right {fixed(mean(few), 2)}.</strong> The table below gives the spread of the student’s rows.</FlowReadout>
  </FlowLab>;
}

const PUSH = {
  'centred and sharp': 'Each photograph is sure of its drawer, and the town uses several: the gap is what a drawer tells.',
  'sharp only': 'Every photograph is sure, and in nine of ten towns all name the same drawer: both lines lie at 0. In the tenth most of them do.',
  'centred only': 'Every photograph puts a little into every drawer. Both lines lie at the top.',
  'neither push': 'All photographs get nearly the same shares, spread over some of the drawers.',
  'no slow copy': 'Both pushes are there, but the older self is today’s network. It ends like “centred only”.',
};
export function PushesLab() {
  const [name, setName] = useState('centred and sharp'), arm = DRAWER_ARMS[name], mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const own = mean(arm.own.map(c => c.at(-1))), every = mean(arm.every.map(c => c.at(-1)));
  return <FlowLab id="sdst-pushes-lab" label="Which push stops which failure?">
    <Canvas max={330} height={158} label={`${name}: entropies of the older self's shares over 2,400 steps in ten towns. At the end, on average, one photograph ${fixed(own, 2)}, all photographs together ${fixed(every, 2)}, gap ${fixed(every - own, 2)}; the largest possible value is 4.16.`}>
      {E => { const x0 = 24, x = t => x0 + t / 2400 * (E - x0 - 6), y = v => 134 - v / 4.159 * 108; return <g>
        <L plain c={ink.axis} p={[[x0, 20], [x0, 134], [E - 4, 134]]} /><L plain c={ink.axis} dash="2 3" p={[[x0, y(4.159)], [E - 4, y(4.159)]]} /><T x={E - 4} y={y(4.159) - 6} a="end">ln 64 = 4.16</T>
        {[0, 2, 4].map(v => <T key={v} x={x0 - 4} y={y(v) + 3.6} a="end">{v}</T>)}
        {arm.every.map((c, i) => <L key={i} plain sw={1.6} c={ink.text} p={c.map((v, k) => [x(arm.steps[k]), y(v)])} />)}
        {arm.own.map((c, i) => <L key={i} plain sw={1.8} dash="4 3" c={ink.blue} p={c.map((v, k) => [x(arm.steps[k]), y(v)])} />)}
        <T x={x0} y={150} a="start">0</T><T x={E - 4} y={150} a="end">2,400 steps</T></g>; }}
    </Canvas>
    <Key items={[{ name: <><Sym>{'H_{\\text{all}}'}</Sym>, all photographs together: {fixed(every, 2)}</>, line: true, c: ink.text }, { name: <><Sym>{'H_{\\text{own}}'}</Sym>, one photograph: {fixed(own, 2)}</>, line: true, dash: '4 3', c: ink.blue }]} />
    <FlowControls><FlowChoice label="Training" options={Object.keys(DRAWER_ARMS).map(k => [k, k])} value={name} onChange={setName} /></FlowControls>
    <FlowReadout><strong>Told: {fixed(every - own, 2)} nats.</strong> {PUSH[name]}</FlowReadout>
  </FlowLab>;
}
