import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './AnilShared.jsx';
import { DayAxes, Plane } from './AnilFigures.jsx';
import { REGIONS, meanMiss } from '../../../data/anil-model.js';
import { EXAMPLES } from '../../../data/anil-results.js';

/* Labs. The first is computed in the page; the second shows saved drawings of trained networks. */

export function StepsLab() {
  const [link, setLink] = useState('later'), [ap, setAp] = useState(0.012), [ah, setAh] = useState(0.01);
  const pools = REGIONS[link], miss = meanMiss(pools, [ap, ah]), none = meanMiss(pools, [0, 0]);
  return <FlowLab id="anil-steps-lab" label="Which two step sizes suit these past pools?">
    <Canvas label={`One step from the start for ${pools.length} past pools. Mean miss ${fixed(miss, 2)}.`} height={E => Math.min(E - 30, 190) + 52} max={250}>
      {E => { const w = Math.min(E - 30, 190), x0 = (E - w) / 2 + 6; return <g><T x={x0 - 14} y={11} a="start" c={ink.muted}>opening hour h</T><Plane E={E} x0={x0} w={w} y0={18} pools={pools} a={[ap, ah]} c={ink.sgd} /><T x={x0 + w} y={18 + w + 26} a="end" c={ink.muted}>swimmers an hour p</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Busier pools open" options={[['later', 'later'], ['earlier', 'earlier'], ['none', 'any time']]} value={link} onChange={setLink} />
      <FlowSlider name="Step for p" value={ap} onChange={setAp} min={0} max={0.03} step={0.001} format={v => fixed(v, 3)} />
      <FlowSlider name="Step for h" value={ah} onChange={setAh} min={-0.1} max={0.06} step={0.005} format={v => fixed(v, 3)} />
    </FlowControls>
    <FlowReadout>Mean miss over the day: <strong>{fixed(miss, 2)}</strong> after the step, {fixed(none, 2)} without one.</FlowReadout>
    <Key items={[{ name: 'a past pool', shape: 'circle', c: ink.truth, hollow: true }, { name: 'the step from (2, 2), cut off at the frame', line: true, c: ink.sgd }]} />
  </FlowLab>;
}

const HOURS = Array.from({ length: 101 }, (_, i) => i / 10);
export function PartsLab() {
  const [region, setRegion] = useState('own'), [arm, setArm] = useState('block'), [which, setWhich] = useState(1), [keep, setKeep] = useState('both');
  const data = EXAMPLES[region], pool = data.pools[which], a = data.arms[arm], c = arm === 'maml' ? ink.maml : ink.block, curve = a.curves[keep][which], error = curve.reduce((s, v, i) => s + (v - pool.day[i]) ** 2, 0) / 101;
  const all = [pool.day, ...Object.values(a.curves).map(v => v[which])].flat(), hi = Math.ceil(Math.max(...all)), lo = Math.min(-1, Math.floor(Math.min(...all)));
  return <FlowLab id="anil-parts-lab" label="What does each part of one step do?">
    <Canvas label={`A new pool: its true day, five counts, and what the network draws. Error ${fixed(error, 2)}.`} height={156} max={320}>
      {E => { const x0 = 18, x1 = E - 8, y0 = 10, y1 = 136, xs = v => x0 + v / 10 * (x1 - x0), ys = v => y1 - (v - lo) / (hi - lo) * (y1 - y0); return <g>
        <DayAxes {...{ x0, x1, y0, y1, xs, ys }} top={hi} />
        <L plain c={ink.axis} sw={1} dash="1 4" p={[[x0, ys(0)], [x1, ys(0)]]} />
        <L plain c={ink.line} sw={1.3} p={HOURS.map((x, i) => [xs(x), ys(a.curves.none[which][i])])} />
        <L plain c={ink.truth} sw={1.5} dash="2 3" p={HOURS.map((x, i) => [xs(x), ys(pool.day[i])])} />
        <L plain c={c} sw={2.6} p={HOURS.map((x, i) => [xs(x), ys(curve[i])])} />
        {pool.x.map((x, i) => <Mark key={i} x={xs(x)} y={ys(pool.y[i])} c={ink.truth} size={3.4} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Keep the move of" options={[['both', 'both'], ['body', 'the body'], ['head', 'the head']]} value={keep} onChange={setKeep} />
      <FlowChoice label="Region" options={[['same', 'same clock'], ['own', 'own clock']]} value={region} onChange={setRegion} />
      <FlowChoice label="Network" options={[['maml', 'MAML'], ['block', 'per block']]} value={arm} onChange={setArm} />
      <FlowChoice label="Pool" options={[[0, 'A'], [1, 'B'], [2, 'C'], [3, 'D']]} value={which} onChange={setWhich} />
    </FlowControls>
    <FlowReadout>Error at this pool: <strong>{fixed(error, 2)}</strong>.</FlowReadout>
    <Key items={[{ name: 'before the step', line: true, c: ink.line }, { name: 'after it', line: true, c }, { name: 'the true day and five counts', line: true, dash: '2 3', c: ink.truth }]} />
  </FlowLab>;
}
