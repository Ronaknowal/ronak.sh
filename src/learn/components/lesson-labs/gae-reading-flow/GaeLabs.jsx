import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Bar, C, Canvas, Key, L, Mark, T, Tc, fixed, ink, num } from './GaeShared.jsx';
import { PushRows } from './GaeFigures.jsx';
import { backwardPass, baselineMoments, bestLambda, creditTruth, gradientMoments, lambdaGrid, rollout, squaredError } from '../../../data/gae-model.js';

/* Labs of the baselines and GAE lesson. Each is an exact calculation. */

export function BaselineLab() {
  const [base, setBase] = useState(0), [p, setP] = useState(0.25);
  const m = baselineMoments(p, base), curve = Array.from({ length: 61 }, (_, i) => [i / 2, baselineMoments(p, i / 2).variance]), top = 75;
  return <FlowLab id="gae-baseline-lab" label="What moves and what stays when the baseline changes?">
    <Canvas label={`Baseline ${num(base, 2)}, chance of carrying ${fixed(p, 2)}. Average push: carry ${fixed(m.push[0], 2)}, leave ${fixed(m.push[1], 2)}, over all walks ${fixed(m.mean, 3)}. Variance ${fixed(m.variance, 2)}, at least ${fixed(baselineMoments(p, m.best).variance, 2)} with the best baseline ${fixed(m.best, 2)}.`} height={196} max={330}>
      {E => { const x0 = 34, k = (E - x0 - 8) / 30, x = b => x0 + b * k, y = v => 174 - v / top * 92; return <g>
        <PushRows E={E} lo={-19} hi={19} mean={m.mean} rows={[{ title: 'average push', push: m.push }]} />
        <T x={2} y={74} a="start" c={ink.text} b>variance</T>
        {[0, 30, 60].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[x0, y(v)], [E - 8, y(v)]]} /><T x={x0 - 9} y={y(v) + 3.6} a="end">{v}</T></g>)}
        <L plain c={ink.guess} sw={2.2} p={curve.map(([b, v]) => [x(b), y(v)])} />
        <Mark x={x(m.value)} y={y(baselineMoments(p, m.value).variance)} shape="square" hollow c={ink.text} size={4} /><Mark x={x(m.best)} y={y(baselineMoments(p, m.best).variance)} shape="triangle" c={ink.warn} size={4} />
        <C x={x(base)} y={y(m.variance)} r={5} c={ink.text} fill={ink.guess} />
        <T x={x0} y={190} a="start">0</T><T x={(x0 + E) / 2} y={190}>baseline</T><T x={E - 4} y={190} a="end">30</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'average over all walks', line: true, dash: '3 2', c: ink.truth }, { name: 'your baseline', shape: 'circle', c: ink.guess }, { name: `the value, ${num(m.value, 2)}`, shape: 'square', c: ink.text, hollow: true }, { name: `least variance, ${num(m.best, 2)}`, shape: 'triangle', c: ink.warn }]} />
    <FlowControls>
      <FlowSlider name="Baseline" value={base} min={0} max={30} step={0.25} onChange={setBase} format={v => num(v, 2)} />
      <FlowSlider name="Chance of carrying" value={p} min={0.05} max={0.95} step={0.05} onChange={setP} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Average of the estimate: <strong>{fixed(m.mean, 3)}</strong>, for every baseline. Variance with this one: <strong>{fixed(m.variance, 2)}</strong>. With no baseline it is {fixed(baselineMoments(p, 0).variance, 2)}, with the value {fixed(baselineMoments(p, m.value).variance, 2)}, and at least {fixed(baselineMoments(p, m.best).variance, 2)}.</FlowReadout>
  </FlowLab>;
}

const amounts = [1, 3, 10, 30, 100, 1000];
export function LambdaLab() {
  const [lam, setLam] = useState(0), [sees, setSees] = useState(0), [index, setIndex] = useState(4);
  const share = sees / 100, walks = amounts[index], m = gradientMoments(share, lam), now = squaredError(share, lam, walks), best = bestLambda(share, walks);
  const rows = lambdaGrid.map(l => [l, squaredError(share, l, walks)]), top = Math.max(...rows.map(([, r]) => r.bias2 + r.noise));
  const credit = Math.abs(m.credit) < 0.005 ? 0 : m.credit;
  const amount = v => (v < 1e-12 ? '0' : v < 0.0995 ? v.toFixed(1 - Math.floor(Math.log10(v))) : v.toFixed(2));
  return <FlowLab id="gae-lambda-lab" label="When is a small lambda worth its bias?">
    <Canvas label={`Lambda ${fixed(lam, 2)}, critic sees ${sees}% of the rope, ${walks} walks. Average credit of carrying ${fixed(credit, 2)}, true 3. Squared bias ${amount(now.bias2)}, variance divided by walks ${amount(now.noise)}. Best lambda ${best}.`} height={190} max={330}>
      {E => { const x = v => 14 + (v + 2.4) * (E - 28) / 5.8, w = (E - 8) / 21, base = 166, k = 84 / top; return <g>
        <T x={2} y={11} a="start" c={ink.text} b>credit of carrying</T>
        <L plain c={ink.axis} p={[[8, 36], [E - 8, 36]]} /><L plain c={ink.axis} p={[[x(0), 29], [x(0), 43]]} /><L plain c={ink.truth} dash="3 2" sw={2} p={[[x(creditTruth), 30], [x(creditTruth), 43]]} />
        <T x={x(0)} y={56}>0</T><T x={x(creditTruth)} y={56}>3</T><Mark x={x(credit)} y={36} shape="diamond" c={credit < 0 ? ink.warn : ink.carry} size={5.5} />
        <Tc x={x(credit)} y={26} lo={4} hi={E - 22} c={credit < 0 ? ink.warn : ink.carry} b>{fixed(credit, 2)}</Tc>
        <T x={2} y={75} a="start" c={ink.text} b>expected squared error</T><T x={E - 4} y={75} a="end">{`tallest: ${amount(top)}`}</T>
        {rows.map(([l, r], i) => { const b = r.bias2 * k, v = r.noise * k, at = 4 + i * w; return <g key={l}><Bar x={at + 1} y={base - b} w={w - 2} h={b} c={ink.guess} striped sw={1} /><Bar x={at + 1} y={base - b - v} w={w - 2} h={v} c={ink.real} sw={1} />
          {l === best && <Mark x={at + w / 2} y={base + 6} shape="triangle" c={ink.warn} size={3} />}</g>; })}
        {(() => { const i = Math.round(lam * 20); return <L plain c={ink.carry} sw={2} close p={[[4 + i * w, 79], [4 + (i + 1) * w, 79], [4 + (i + 1) * w, base], [4 + i * w, base]]} />; })()}
        <T x={4} y={186} a="start">λ = 0</T><T x={E - 4} y={186} a="end">λ = 1</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'squared bias', shape: 'square', c: ink.guess, hollow: true }, { name: 'variance / walks', shape: 'square', c: ink.real }, { name: 'your lambda', shape: 'square', c: ink.carry, hollow: true }, { name: 'least error', shape: 'triangle', c: ink.warn }, { name: 'true credit', line: true, dash: '3 2', c: ink.truth }]} />
    <FlowControls>
      <FlowSlider name="lambda" value={lam} min={0} max={1} step={0.05} onChange={setLam} format={v => fixed(v, 2)} />
      <FlowSlider name="The critic sees" value={sees} min={0} max={100} step={10} onChange={setSees} format={v => `${v}% of the rope`} />
      <FlowSlider name="Walks averaged" value={index} min={0} max={5} step={1} onChange={setIndex} format={i => amounts[i].toLocaleString('en-US')} />
    </FlowControls>
    <FlowReadout>Carrying gets the credit <strong>{fixed(credit, 2)}</strong>; the truth is 3. {credit < 0 ? 'The sign is wrong: the walker learns to leave the rope. ' : ''}Squared bias {amount(now.bias2)}, noise {amount(now.noise)}. Least error at lambda = <strong>{num(best, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

const kindNames = { on: 'goes on', ended: 'ended', cut: 'cut' };
export function BoundaryLab() {
  const [kinds, setKinds] = useState(rollout.kinds), [row, setRow] = useState(1), [lam, setLam] = useState(0.5);
  const r = backwardPass(kinds, lam), now = kinds[row], last = row === 5;
  const link = t => (kinds[t] === 'on' && t === 5 ? 'out' : kinds[t]);
  const say = { on: 'the next guess is used, and the later errors flow back.', ended: 'no value after it and nothing flows back across it.', cut: `the guess ${rollout.cutValue[row]} for the last observation is used, but nothing flows back across it.`, out: `the piece runs out: the guess ${rollout.cutValue[row]} is used, and the sum starts from 0.` }[link(row)];
  return <FlowLab id="gae-boundary-lab" label="Which link does each boundary cut?">
    <Canvas label={r.advantage.map((a, t) => `Step ${t}, ${link(t) === 'out' ? 'runs out' : kindNames[kinds[t]]}: reward ${rollout.reward[t]}, guess ${rollout.value[t]}, guess after ${kinds[t] === 'ended' ? 'none' : r.after[t]}, TD error ${num(r.delta[t], 2)}, advantage ${num(a, 2)}`).join('. ')} height={212} max={340}>
      {E => { const x0 = 60, w = (E - x0 - 12) / 6, x = t => x0 + (t + 0.5) * w; return <g>
        <T x={2} y={14} a="start">step</T><T x={2} y={30} a="start">reward</T><T x={2} y={64} a="start" c={ink.guess}>guess V</T><T x={2} y={124} a="start" c={ink.warn}>TD error</T><T x={2} y={164} a="start" c={ink.carry}>advantage</T>
        {rollout.reward.map((v, t) => { const k = link(t), edge = x0 + (t + 1) * w; return <g key={t}>
          {t === row && <L plain close c={ink.text} sw={1.4} p={[[x(t) - w / 2 + 1, 2], [x(t) + w / 2 - 1, 2], [x(t) + w / 2 - 1, 208], [x(t) - w / 2 + 1, 208]]} />}
          <T x={x(t)} y={14} c={ink.text} b>{t}</T><T x={x(t)} y={30}>{v}</T><T x={x(t)} y={64} c={ink.guess}>{rollout.value[t]}</T>
          {k !== 'ended' && <L c={ink.guess} dash={k === 'on' ? undefined : '3 2'} sw={1.7} head={4.5} p={k === 'on' ? [[x(t + 1), 69], [x(t + 1), 90], [x(t) + 4, 90], [x(t) + 4, 110]] : [[edge - 3, 98], [x(t) + 4, 98], [x(t) + 4, 110]]} />}
          {k !== 'on' && k !== 'ended' && <T x={edge - 5} y={88} c={ink.guess}>{rollout.cutValue[t]}</T>}
          <T x={x(t)} y={124} c={ink.warn}>{num(r.delta[t], 2)}</T><T x={x(t)} y={164} c={ink.carry} b>{num(r.advantage[t], 1)}</T>
          <L c={ink.warn} sw={1.7} head={4.5} p={[[x(t), 129], [x(t), 150]]} />
          {k === 'on' && <L c={ink.carry} sw={1.7} head={4.5} p={[[x(t + 1) - 3, 170], [x(t + 1) - 3, 180], [x(t) + 3, 180], [x(t) + 3, 169]]} />}
          {k === 'ended' && <g><L plain c={ink.warn} sw={3} p={[[edge, 74], [edge, 188]]} /><Mark x={edge} y={196} shape="square" c={ink.warn} size={3.6} /></g>}
          {k === 'cut' && <g><L plain c={ink.guess} dash="4 3" sw={2.4} p={[[edge, 106], [edge, 188]]} /><Mark x={edge} y={196} shape="square" hollow c={ink.guess} size={3.6} /></g>}
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'ended', shape: 'square', c: ink.warn }, { name: 'cut', shape: 'square', c: ink.guess, hollow: true }, { name: 'guess passed to the step before', line: true, c: ink.guess }, { name: 'later errors passed back', line: true, c: ink.carry }]} />
    <FlowControls>
      <FlowSlider name="Step" value={row} min={0} max={5} step={1} onChange={setRow} />
      <FlowSlider name="lambda" value={lam} min={0} max={1} step={0.1} onChange={setLam} format={v => fixed(v, 1)} />
      <FlowChoice label={`After step ${row}`} options={[['on', last ? 'piece runs out' : 'goes on'], ['ended', 'ended'], ['cut', 'cut']]} value={now} onChange={k => setKinds(kinds.map((old, t) => (t === row ? k : old)))} />
    </FlowControls>
    <FlowReadout>Step {row}: {say} TD error {num(r.delta[row], 2)}, advantage <strong>{num(r.advantage[row], 2)}</strong>. All advantages: {r.advantage.map(a => num(a, 2)).join(', ')}.</FlowReadout>
  </FlowLab>;
}
