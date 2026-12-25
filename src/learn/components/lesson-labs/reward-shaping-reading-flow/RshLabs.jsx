import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink } from './RshShared.jsx';
import { Axes, House, houseKey } from './RshFigures.jsx';
import { VIEWS, hall, marks, movingTarget, paidWalk, smooth, television } from '../../../data/reward-shaping-model.js';

/* Labs of the reward shaping lesson. Everything is computed in the page. */

/** The path starts at the edge of the letter S, not on it. */
const fromEdge = ([[x0, y0], [x1, y1], ...rest]) => [[x0 + 8 * Math.sign(x1 - x0), y0 + 8 * Math.sign(y1 - y0)], [x1, y1], ...rest];

export function PaymentLab() {
  const [kind, setKind] = useState('nearer'), [c, setC] = useState(0.1);
  const x = useMemo(() => paidWalk(kind, c), [kind, c]);
  return <FlowLab id="rsh-payment-lab" label="Which payments change where the robot goes?">
    <Canvas label={x.reached ? `The best way leads from S to the ring in ${x.steps} steps.` : 'The best way leads to the cell beside the ring, then up and down without end.'} height={184} max={236}>
      {E => <House x={(E - 234) / 2}>{at => <L c={x.reached ? ink.real : ink.warn} sw={3} p={fromEdge(x.path.slice(0, 19).map(at))} plain={x.reached} />}</House>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Payment" value={kind} onChange={setKind} options={[['nearer', 'for each step nearer'], ['score', 'for the change in a score']]} />
      <FlowSlider name="Size" value={c} onChange={setC} min={0} max={0.3} step={0.01} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>{x.reached ? <>The best robot takes the ring after <strong>{x.steps} steps</strong>.</> : <>The best robot <strong>never takes the ring</strong>.</>} Real return: <strong>{fixed(x.real, 2)}</strong>. Beside the ring, taking it is worth {fixed(x.take, 3)} and stepping away {fixed(x.away, 3)}.</FlowReadout>
    <Key items={houseKey} />
  </FlowLab>;
}

export function HallLab() {
  const [score, setScore] = useState(1.2), [rule, setRule] = useState('kept');
  const x = hall(rule === 'kept' ? score : 0);
  return <FlowLab id="rsh-hall-lab" label="What must the score be at the end?">
    <Canvas label={`A hall with a street door at the left, three places and the ring at the right. Going out is worth ${fixed(x.out, 2)}, the ring ${fixed(x.ring, 2)}. The robot ${x.leaves ? 'leaves by the door' : 'walks to the ring'}.`} height={92} max={270}>
      {E => { const w = (E - 4) / 5, mid = i => 2 + (i + 0.5) * w; return <g>
        {['door', '1', '2', '3', 'ring'].map((name, i) => <g key={name}><R x={2 + i * w} y={22} w={w} h={34} r={0} c={i === 0 ? ink.warn : i === 4 ? ink.real : ink.line} fill={ink.ground} sw={i % 4 ? 1.2 : 2.2} /><T x={mid(i)} y={14} c={i === 0 ? ink.warn : i === 4 ? ink.real : ink.muted}>{name}</T></g>)}
        {x.leaves ? <L c={ink.warn} sw={3} p={[[mid(1), 39], [mid(0) - 6, 39]]} /> : <L c={ink.real} sw={3} p={[[mid(1), 39], [mid(4) + 6, 39]]} />}
        <T x={2} y={72} a="start" c={ink.warn}>out: {fixed(x.out, 2)}</T><T x={E - 2} y={72} a="end" c={ink.real}>ring: {fixed(x.ring, 2)}</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="When the door ends the evening" value={rule} onChange={setRule} options={[['kept', 'keep its score'], ['zero', 'use score 0']]} />
      <FlowSlider name="Score written on the door" value={score} onChange={setScore} min={0} max={2} step={0.1} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>From place 1 the best robot <strong>{x.leaves ? 'walks out of the door' : 'goes to the ring'}</strong>. Its real return is {x.leaves ? '0' : '0.90'}.</FlowReadout>
  </FlowLab>;
}

const methods = [['count', 'count of the picture'], ['forward', 'forward guess'], ['rnd', 'RND']];
const howMany = [[1, '1'], [2, '2'], [8, '8'], [32, '32'], [0, 'no end']];
export function PictureLab() {
  const [method, setMethod] = useState('forward'), [different, setDifferent] = useState(8);
  const curve = useMemo(() => smooth(television(different)[method]), [method, different]);
  return <FlowLab id="rsh-picture-lab" label="Which bonus dies away?">
    <Canvas label={`Bonus over ${VIEWS} looks at the television: ${fixed(curve[0], 2)} at the start, ${fixed(curve.at(-1), 2)} at the end.`} height={168} max={300}>
      {E => { const x0 = 30, x1 = E - 6, y0 = 24, y1 = 136, xs = v => x0 + (v / VIEWS) * (x1 - x0), ys = v => y1 - (v / 1.25) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xTicks={[[0, '0'], [200, '200'], [400, '400', 'end']]} xName="looks at the television" yName="bonus" />
        <L plain c={ink.bonus} sw={2.6} p={curve.map((v, i) => [xs(10 + 20 * i), ys(v)])} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Bonus" value={method} onChange={setMethod} options={methods} />
      <FlowChoice label="Different pictures" value={different} onChange={setDifferent} options={howMany} />
    </FlowControls>
    <FlowReadout>Mean bonus of the first 20 looks: <strong>{fixed(curve[0], 2)}</strong>. Of the last 20: <strong>{fixed(curve.at(-1), 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function TargetLab() {
  const [rate, setRate] = useState('1/k'), [pay, setPay] = useState('steady'), [ahead, setAhead] = useState('yes');
  const x = useMemo(() => movingTarget(rate, pay === 'fades', ahead === 'yes' ? 0.95 : 0), [rate, pay, ahead]);
  const top = Math.max(...x.learned, ...x.truth) * 1.08, ticks = top > 10 ? [10, 20] : top > 2 ? [2] : [0.5];
  return <FlowLab id="rsh-target-lab" label="Which step size follows the bonus?">
    <Canvas label={`Learned and true value over 10,000 visits. At the end the true value is ${fixed(x.truth.at(-1), 2)} and the learned value ${fixed(x.learned.at(-1), 2)}.`} height={172} max={300}>
      {E => { const x0 = 30, x1 = E - 8, y0 = 24, y1 = 140, xs = v => x0 + (Math.log10(v) / 4) * (x1 - x0), ys = v => y1 - (v / top) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], ...ticks.map(v => [v, String(v)])]} xTicks={[[1, '1'], [100, '100'], [10000, '10,000', 'end']]} xName="visits k (each mark × 100)" yName="value" />
        <L plain c={ink.bonus} sw={2.4} dash="5 4" p={marks.map((k, i) => [xs(k), ys(x.truth[i])])} />
        <L plain c={ink.learned} sw={2.4} p={marks.map((k, i) => [xs(k), ys(x.learned[i])])} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Bonus" value={pay} onChange={setPay} options={[['steady', 'always 1'], ['fades', '1/√k']]} />
      <FlowChoice label="Looks ahead" value={ahead} onChange={setAhead} options={[['yes', 'γ = 0.95'], ['no', 'γ = 0']]} />
      <FlowChoice label="Step size" value={rate} onChange={setRate} options={['0.5', '0.1', '1/k', '20/(19 + k)'].map(r => [r, r])} />
    </FlowControls>
    <FlowReadout>After 10,000 visits the true value is <strong>{fixed(x.truth.at(-1), 2)}</strong> and the learned value <strong>{fixed(x.learned.at(-1), 2)}</strong>.</FlowReadout>
    <Key items={[{ name: 'dashed: true value of the bonuses to come', line: true, dash: '5 4', c: ink.bonus }, { name: 'learned value', line: true, c: ink.learned }]} />
  </FlowLab>;
}
