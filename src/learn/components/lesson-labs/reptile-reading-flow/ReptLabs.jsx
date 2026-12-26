import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink } from './ReptShared.jsx';
import { ANA, BO, MIDDLE, covered, discomfort, rest, twoRides } from '../../../data/reptile-model.js';

/* Labs of the Reptile lesson. Everything is computed in the page. */

export const RULES = [['joint', 'joint', ink.joint, 'square'], ['reptile', 'Reptile', ink.reptile, 'diamond'], ['first', 'first-order', ink.first, 'triangle'], ['maml', 'MAML', ink.maml, 'circle']];

export function SeatLab() {
  const [tries, setTries] = useState(2), [aBo, setABo] = useState(0.2);
  const riders = [ANA, { ...BO, a: aBo }];
  const rows = RULES.filter(([rule]) => rule !== 'first').map(([rule, name, c, shape]) => { const place = rest(riders, rule, tries); return { rule, name, c, shape, place, left: discomfort(riders, place, tries) }; });
  const [joint, reptile, maml] = rows, middle = discomfort(riders, MIDDLE, tries);
  return <FlowLab id="rept-seat-lab" label="Where does the seat come to rest?">
    <Canvas label={`With ${tries} tries Reptile rests at ${fixed(reptile.place, 2)}, joint training at ${fixed(joint.place, 2)}, MAML at ${fixed(maml.place, 2)}.`} height={176} max={300}>
      {E => { const x0 = 58, xs = v => x0 + (v - 64) / 12 * (E - x0 - 12), w1 = E - 6; return <g>
        <L plain c={ink.muted} dash="3 3" p={[[xs(70), 18], [xs(70), 76]]} />
        <T x={xs(70)} y={12} c={ink.neutral}>middle</T>
        {rows.map((r, i) => { const y = 26 + 19 * i; return <g key={r.rule}><T x={2} y={y + 3.5} a="start" c={r.c}>{r.name}</T><L plain c={ink.axis} sw={1} p={[[xs(64), y], [xs(76), y]]} /><Mark x={xs(r.place)} y={y} shape={r.shape} c={r.c} size={4.4} /></g>; })}
        {[64, 67, 70, 73, 76].map(v => <T key={v} x={xs(v)} y={90} c={v === 64 ? ink.ana : v === 76 ? ink.bo : ink.muted}>{v}</T>)}
        <T x={2} y={90} a="start" c={ink.muted}>cm</T>
        <T x={2} y={114} a="start" c={ink.muted}>share of the way covered by the tries</T>
        {riders.map((r, i) => { const y = 121 + 26 * i, s = covered(r, tries), c = i ? ink.bo : ink.ana, xe = x0 + s * (w1 - x0); return <g key={i}>
          <T x={2} y={y + 14} a="start" c={c}>{i ? 'Bo' : 'Ana'}</T><R x={x0} y={y} w={w1 - x0} h={20} r={0} c={ink.axis} /><R x={x0} y={y} w={xe - x0} h={20} r={0} c={c} fill={c} o={0.25} />
          <T x={s > 0.5 ? xe - 5 : xe + 5} y={y + 14} a={s > 0.5 ? 'end' : 'start'} c={ink.text}>{fixed(s, 2)}</T>
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Tries J" value={tries} onChange={setTries} min={1} max={20} step={1} format={v => fixed(v, 0)} />
      <FlowSlider name="Bo’s sensitivity" value={aBo} onChange={setABo} min={0.05} max={1} step={0.05} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Reptile’s seat rests at <strong>{fixed(reptile.place, 2)}</strong>. Discomfort left after the tries: joint training {fixed(joint.left, 2)}, Reptile <strong>{fixed(reptile.left, 2)}</strong>, the plain middle {fixed(middle, 2)}, MAML {fixed(maml.left, 2)}.</FlowReadout>
    <Key items={RULES.filter(([rule]) => rule !== 'first').map(([, name, c, shape]) => ({ name: `${name} rests here`, shape, c }))} />
  </FlowLab>;
}

export function RidesLab() {
  const [angle, setAngle] = useState(45), [alpha, setAlpha] = useState(0.1);
  const s = twoRides(angle, alpha), change = s.after - s.before;
  const same = Math.abs(s.product) < 1e-9, verb = same ? 'does not touch' : s.after < s.before - 1e-9 ? 'helps' : 'harms';
  const miss = Math.hypot(s.sum[0] - s.mean[0], s.sum[1] - s.mean[1]);
  return <FlowLab id="rept-rides-lab" label="When does learning from one ride help the other?">
    <Canvas label={`Two walks of two steps, one for each order of the rides, and the straight sum of the two slopes at the start. A step on ride 1 ${verb} ride 2.`} height={146} max={300}>
      {E => { const all = [[0, 0], s.d1, s.d2, s.sum, ...s.ends], [loX, hiX, loY, hiY] = [0, 1].flatMap(i => [Math.min(...all.map(p => p[i])), Math.max(...all.map(p => p[i]))]); const k = Math.min((E - 40) / (hiX - loX), 106 / Math.max(1, hiY - loY)), left = (E - k * (hiX - loX)) / 2, top = 20 + (106 - k * (hiY - loY)) / 2, at = ([x, y]) => [left + (x - loX) * k, top + (hiY - y) * k], O = at([0, 0]); return <g>
        <L plain c={ink.axis} sw={1} dash="1 4" p={[[2, O[1]], [E - 2, O[1]]]} /><L plain c={ink.axis} sw={1} dash="1 4" p={[[O[0], 2], [O[0], 144]]} />
        <L c={ink.joint} sw={2.2} dash="7 4" p={[O, at(s.sum)]} />
        <L c={ink.reptile} sw={2.4} p={[O, at(s.d1), at(s.ends[0])]} /><L c={ink.reptile} sw={1.4} p={[O, at(s.d2), at(s.ends[1])]} />
        <C x={O[0]} y={O[1]} r={3.6} c={ink.truth} fill={ink.ground} />
        <Mark x={at(s.sum)[0]} y={at(s.sum)[1]} shape="square" c={ink.joint} size={4.6} hollow /><Mark x={at(s.mean)[0]} y={at(s.mean)[1]} shape="diamond" c={ink.reptile} size={3.4} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Angle between the rides" value={angle} onChange={setAngle} min={0} max={180} step={15} format={v => `${v}°`} />
      <FlowSlider name="Step size α" value={alpha} onChange={setAlpha} min={0.02} max={0.5} step={0.02} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>A step on ride 1 {verb} ride 2: its discomfort goes from {fixed(s.before, 2)} to <strong>{fixed(s.after, 2)}</strong>, a change of {fixed(change, 2)}. The product predicts <strong>{fixed(s.predicted, 2)}</strong>. The mean walk {miss < 0.005 ? 'ends where the straight sum ends' : `ends ${fixed(miss, 2)} away from the straight sum`}.</FlowReadout>
    <Key items={[{ name: 'both slopes taken at the start, added up (joint training)', shape: 'square', hollow: true, c: ink.joint }, { name: 'the walk; thick: ride 1 first, thin: ride 2 first', line: true, c: ink.reptile }, { name: 'mean end of the two walks', shape: 'diamond', c: ink.reptile }]} />
  </FlowLab>;
}
