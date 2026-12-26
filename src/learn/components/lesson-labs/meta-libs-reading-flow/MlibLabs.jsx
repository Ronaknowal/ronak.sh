import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, T, fixed, ink, signed } from './MlibShared.jsx';
import { SOUR, SWEET, kitchen, memory } from '../../../data/mlib-model.js';

/* Labs of the Meta-Learning Libraries lesson. Everything is computed in the page. */

export const PROGRAMS = [['right', 'right'], ['unrecorded', 'slope not recorded'], ['overwritten', 'start overwritten'], ['backward', 'inner .backward()'], ['trial', 'judged on trial pot'], ['both', 'adapts on both pots']];
const say = slope => (Math.abs(slope) < 0.005 ? 'stay' : slope > 0 ? 'lower it' : 'raise it');
const farmInk = { sour: ink.sour, sweet: ink.sweet };

export function LinksLab() {
  const [program, setProgram] = useState('unrecorded'), [wall, setWall] = useState(6);
  const run = kitchen(wall, program), right = kitchen(wall), size = Math.max(1, Math.abs(run.slope), Math.abs(right.slope));
  return <FlowLab id="mlib-links-lab" label="What does each program print?">
    <Canvas label={`Number on the wall ${fixed(wall, 2)}. This program hands out the slope ${signed(run.slope, 2)}, the right one ${signed(right.slope, 2)}.`} height={176} max={300}>
      {E => { const xs = v => 46 + (v - 3.8) / 5.4 * (E - 54), mid = E / 2, bar = v => mid + v / size * (E / 2 - 8); return <g>
        {run.rows.map((r, i) => { const y = 16 + 32 * i, c = farmInk[r.name]; return <g key={r.name}>
          <T x={2} y={y + 3.5} a="start" c={c}>{r.name}</T><L plain c={ink.axis} sw={1} p={[[xs(3.8), y], [xs(9.2), y]]} />
          <Mark x={xs(r.needs)} y={y} shape="diamond" c={c} size={3.6} hollow />
          <L c={c} sw={2.4} p={[[xs(r.from), y - 6], [xs(r.phi), y - 6]]} head={Math.min(5.5, Math.abs(xs(r.phi) - xs(r.from)))} /><C x={xs(r.from)} y={y} r={2.6} c={ink.truth} fill={ink.truth} />
        </g>; })}
        {[4, 5, 6, 7, 8, 9].map(v => <T key={v} x={xs(v)} y={69} c={ink.muted}>{v}</T>)}
        <L plain c={ink.axis} p={[[mid, 86], [mid, 166]]} />
        {[['this program', run.slope, ink.program], ['the right one', right.slope, ink.truth]].map(([name, v, c], i) => { const y = 96 + 42 * i; return <g key={name}>
          <T x={2} y={y} a="start" c={c}>{name}</T><T x={E - 2} y={y} a="end" c={c}>{signed(v, 2)} {say(v)}</T>
          <L plain c={c} sw={9} p={[[mid, y + 13], [bar(v), y + 13]]} />
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Program" options={PROGRAMS} value={program} onChange={setProgram} />
      <FlowSlider name="Number on the wall" value={wall} onChange={setWall} min={4} max={9} step={0.25} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>It prints the miss <strong>{fixed(run.miss, 2)}</strong> (the right one {fixed(right.miss, 2)}) and says: <strong>{say(run.slope)}</strong>. {program === 'right' ? 'This is the right program.' : `The right program says: ${say(right.slope)}.`}{program === 'overwritten' ? ` Afterwards ${fixed(run.wall, 2)} hangs on the wall.` : ''}</FlowReadout>
    <Key items={[{ name: 'where the farm’s correction starts', shape: 'circle', c: ink.truth }, { name: 'sugar the farm needs', shape: 'diamond', hollow: true, c: ink.neutral }, { name: 'the correction', line: true, c: ink.neutral }]} />
  </FlowLab>;
}

export function MemoryLab() {
  const [shared, setShared] = useState(true), [momentum, setMomentum] = useState(0.9);
  const orders = [['sour farm first', [SOUR, SWEET]], ['sweet farm first', [SWEET, SOUR]]].map(([name, farms]) => ({ name, ...memory(6, momentum, shared, farms) }));
  const gap = Math.abs(orders[0].slope - orders[1].slope);
  return <FlowLab id="mlib-memory-lab" label="Does the order of the farms matter?">
    <Canvas label={`Two steps for each farm. Sour farm first: slope ${signed(orders[0].slope, 2)}. Sweet farm first: slope ${signed(orders[1].slope, 2)}.`} height={196} max={300}>
      {E => { const xs = v => 46 + (v - 4.8) / 3.6 * (E - 56); return <g>
        {orders.map((order, k) => <g key={order.name}>
          <T x={2} y={12 + 88 * k} a="start" c={ink.text}>{order.name}</T><T x={E - 2} y={12 + 88 * k} a="end" c={ink.program}>{signed(order.slope, 2)}</T>
          {order.rows.map((r, i) => { const y = 34 + 88 * k + 28 * i, c = farmInk[r.name]; return <g key={r.name}>
            <T x={2} y={y + 3.5} a="start" c={c}>{r.name}</T><L plain c={ink.axis} sw={1} p={[[xs(4.8), y], [xs(8.4), y]]} />
            {[0, 1].map(j => <L key={j} c={c} sw={2.2} p={[[xs(r.walk[j]), y - 5 + 10 * j], [xs(r.walk[j + 1]), y - 5 + 10 * j]]} head={Math.max(0.5, Math.min(5.5, Math.abs(xs(r.walk[j + 1]) - xs(r.walk[j]))))} />)}
            <C x={xs(6)} y={y} r={2.6} c={ink.truth} fill={ink.truth} />
          </g>; })}
        </g>)}
        {[5, 6, 7, 8].map(v => <T key={v} x={xs(v)} y={190} c={ink.muted}>{v}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Memory" options={[[true, 'carried to the next farm'], [false, 'fresh for each farm']]} value={shared} onChange={setShared} />
      <FlowSlider name="Momentum" value={momentum} onChange={setMomentum} min={0} max={0.9} step={0.1} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Slope at the wall: <strong>{signed(orders[0].slope, 2)}</strong> with the sour farm first, <strong>{signed(orders[1].slope, 2)}</strong> with the sweet farm first. {gap < 1e-9 ? 'The order does not matter.' : 'The order matters, so something is left over from one farm to the next.'}</FlowReadout>
    <Key items={[{ name: 'number on the wall, 6', shape: 'circle', c: ink.truth }, { name: 'first step (drawn higher), second step', line: true, c: ink.neutral }]} />
  </FlowLab>;
}
