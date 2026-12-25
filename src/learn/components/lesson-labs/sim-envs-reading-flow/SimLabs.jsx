import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Clip, Key, L, Mark, R, T, XAxis, YAxis, box, ink, num } from './SimShared.jsx';
import { G, KEEP, RULES, dropBall, exactDrop, playEpisode, softContact, stackError, stackForces } from '../../../data/sim-envs-models.js';

const ms = v => `${num(v, 2)} ms`;
const metres = v => (v > 100 ? 'more than 100 m' : `${num(v, v < 0.1 ? 3 : 2)} m`);
const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;
/** A slider over a list of allowed values. */
function ListSlider({ name, list, index, onChange, format }) {
  return <FlowSlider name={name} value={index} min={0} max={list.length - 1} step={1} onChange={onChange} format={i => format(list[i])} />;
}

/* ------------------------------------------------------------ section 3: how small must the step be? */

const DROP_STEPS = [0.2, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12];
export function DropLab() {
  const [rule, setRule] = useState('move first'), [at, setAt] = useState(2), [drop, setDrop] = useState(1);
  const h = DROP_STEPS[at], seconds = 2.4;
  const run = useMemo(() => dropBall(rule, h / 1000, drop, seconds), [rule, h, drop]);
  const exact = useMemo(() => exactDrop(drop, seconds), [drop]);
  const first = run.rises[0], wanted = KEEP ** 2 * drop, tail = run.rises[1], gone = run.path.some(p => p[1] > 2);
  const path = run.path.filter((p, i) => i % Math.max(1, Math.round(2 / h)) === 0 || p[1] < 0.02);
  return <FlowLab id="sme-drop-lab" label="How small must the step be before the bounce is right?">
    <Canvas label={`Height of a ball dropped from ${num(drop, 1)} metres over 2.4 seconds, step ${ms(h)}, ${rule}. After the first bounce it reaches ${metres(first)}; it should reach ${metres(wanted)}.`} max={420} height={208}>
      {E => { const b = box(0, seconds, -0.05, 2, 30, E - 12, 26, 168);
        return <g>
          <R x={b.left} y={b.Y(0)} w={b.right - b.left} h={b.bottom - b.Y(0)} r={0} c="none" fill={ink.paddle} o={0.3} />
          <Clip x={b.left} y={b.top} w={b.right - b.left} h={b.bottom - b.top}>
            <L plain c={ink.exact} sw={1.5} dash="5 3" p={exact.map(([t, z]) => [b.X(t), b.Y(z)])} />
            <L plain c={ink.ball} sw={2} p={path.map(([t, z]) => [b.X(t), b.Y(Math.max(-1, Math.min(z, 5)))])} />
          </Clip>
          <YAxis b={b} ticks={[0, 0.5, 1, 1.5, 2]} /><XAxis b={b} ticks={[0, 0.5, 1, 1.5, 2]} label="time, s" /><T x={0} y={10} a="start" c={ink.muted}>height, m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'simulated ball', line: true, c: ink.ball }, { name: 'exact motion', line: true, dash: '5 3', c: ink.exact }]} />
    <FlowControls>
      <FlowChoice label="Rule" options={RULES} value={rule} onChange={setRule} />
      <ListSlider name="Physics step h" list={DROP_STEPS} index={at} onChange={setAt} format={ms} />
      <FlowSlider name="Drop height" value={drop} min={0.5} max={1.5} step={0.1} onChange={v => setDrop(Math.round(v * 10) / 10)} format={v => `${num(v, 1)} m`} />
    </FlowControls>
    <FlowReadout>The first contact covers <strong>{plural(run.touching, 'physics step')}</strong>. The ball comes back to <strong>{metres(first)}</strong> and should reach {metres(wanted)}.{tail !== undefined && tail > first ? ` The second bounce goes higher still: ${metres(tail)}.` : ''}{gone ? ' It leaves the picture at the top.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: what does a softer contact buy and cost? */

const CONTACTS = [2, 3, 5, 8, 10, 15, 20, 30, 40], SOFT_STEPS = [0.1, 0.2, 0.5, 1, 2, 5];
const TOUCH = Math.sqrt(2 / G);
export function SoftLab() {
  const [hard, setHard] = useState(6), [at, setAt] = useState(3);
  const time = CONTACTS[hard], h = SOFT_STEPS[at], { k } = softContact(time / 1000);
  const run = useMemo(() => dropBall('speed first', h / 1000, 1, TOUCH + 0.1, time / 1000), [h, time]);
  const exact = useMemo(() => exactDrop(1, TOUCH + 0.1, 1600), []);
  const near = (rows, margin) => rows.map(([t, z]) => [1000 * (t - TOUCH), 100 * z]).filter(([t]) => t > -20 - margin && t < 60 + margin);
  const dots = near(run.path, 6), shown = run.rises[0], tooFew = run.touching < 10;
  return <FlowLab id="sme-soft-lab" label="What does a softer contact buy, and what does it cost?">
    <Canvas label={`A bounce after a 1 metre drop. Contact time ${time} milliseconds, step ${ms(h)}. The ball sinks ${num(-100 * run.deepest, 1)} centimetres and then reaches ${metres(shown)}; it should reach 0.64 metres.`} max={420} height={204}>
      {E => { const b = box(-20, 60, -7, 14, 30, E - 12, 18, 164);
        return <g>
          <R x={b.left} y={b.Y(0)} w={b.right - b.left} h={b.bottom - b.Y(0)} r={0} c="none" fill={ink.paddle} o={0.18} />
          <Clip x={b.left} y={b.top} w={b.right - b.left} h={b.bottom - b.top}>
            <L plain c={ink.exact} sw={1.5} dash="5 3" p={near(exact, 1).map(([t, z]) => [b.X(t), b.Y(z)])} />
            <L plain c={ink.ball} sw={1.6} p={dots.map(([t, z]) => [b.X(t), b.Y(z)])} />
            {h >= 1 && dots.map(([t, z]) => <Mark key={t} x={b.X(t)} y={b.Y(z)} c={ink.ball} size={2.2} />)}
          </Clip>
          <YAxis b={b} ticks={[-5, 0, 5, 10]} /><XAxis b={b} ticks={[-20, 0, 20, 40, 60]} label="time around the exact touch, ms" /><T x={0} y={10} a="start" c={ink.muted}>height above the paddle, cm</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: h >= 1 ? 'soft contact, one dot per physics step' : 'soft contact', line: true, c: ink.ball }, { name: 'exact motion', line: true, dash: '5 3', c: ink.exact }]} />
    <FlowControls>
      <ListSlider name="Contact time" list={CONTACTS} index={hard} onChange={setHard} format={ms} />
      <ListSlider name="Physics step h" list={SOFT_STEPS} index={at} onChange={setAt} format={ms} />
    </FlowControls>
    <FlowReadout>The ball sinks <strong>{num(-100 * run.deepest, 1)} cm</strong> in the bounce, and {num(1000 * G / k, 3)} mm when it rests. The contact covers {plural(run.touching, 'physics step')}; it returns the ball to <strong>{metres(shown)}</strong> instead of 0.64 m. One second of motion costs {plural(Math.round(1000 / h), 'step')}.{tooFew ? ' Fewer than ten steps in a contact: the height now depends on where in a step the ball touches.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: how many sweeps does a pile need? */

const SWEEPS = [1, 2, 3, 5, 10, 20, 50, 100, 200], WARM = [['1', 'from zero, first step'], ['10', 'from the last answer, 10th step']];
export function StackLab() {
  const [boxes, setBoxes] = useState(8), [at, setAt] = useState(4), [warm, setWarm] = useState('1');
  const sweeps = SWEEPS[at], force = stackForces(boxes, sweeps, Number(warm)), error = stackError(force);
  return <FlowLab id="sme-stack-lab" label="How many sweeps does a pile of boxes need?">
    <Canvas label={`${plural(boxes, 'box')} in a pile after ${plural(sweeps, 'sweep')}. Forces from the floor upwards in box weights: ${force.map(f => num(f, 2)).join(', ')}. True forces: ${force.map((_, i) => boxes - i).join(', ')}.`.replace('boxs', 'boxes')} max={400} height={boxes * 18 + 46}>
      {E => { const b = box(0, 12.5, 0, 1, 60, E - 12, 4, boxes * 18 + 4);
        return <g>{force.map((f, i) => { const y = b.bottom - 9 - 18 * i; return <g key={i}>
          <T x={0} y={y + 3.5} a="start">{i ? `box ${i + 1}` : 'floor'}</T>
          <R x={b.left} y={y - 5} w={b.X(f) - b.left} h={10} r={0} c="none" fill={ink.cyan} o={0.75} />
          <L plain c={ink.exact} sw={2.4} p={[[b.X(boxes - i), y - 7], [b.X(boxes - i), y + 7]]} /></g>; })}
          <XAxis b={b} ticks={[0, 4, 8, 12]} label="force from below, box weights" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'solver’s force', line: true, c: ink.cyan }, { name: 'true force', line: true, c: ink.exact }]} />
    <FlowControls>
      <FlowChoice label="Each solve starts" options={WARM} value={warm} onChange={setWarm} />
      <FlowSlider name="Boxes" value={boxes} min={1} max={12} step={1} onChange={setBoxes} />
      <ListSlider name="Sweeps per physics step" list={SWEEPS} index={at} onChange={setAt} format={String} />
    </FlowControls>
    <FlowReadout>The floor carries <strong>{num(force[0], 2)} of {boxes}</strong>. The worst force is off by <strong>{error < 0.0005 ? 'less than 0.1' : num(100 * error, 1)}%</strong>.{boxes === 1 ? ' One box is right after one sweep.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: act less often, or compute more finely? */

const INTERVALS = [12.5, 25, 50, 100, 200, 400], PHYSICS = [['exact', 'exact'], ['0.5', '0.5 ms'], ['2.5', '2.5 ms']];
export function ClockLab() {
  const [at, setAt] = useState(2), [physics, setPhysics] = useState('exact');
  const control = INTERVALS[at], h = physics === 'exact' ? null : Number(physics) / 1000;
  const run = useMemo(() => playEpisode(control / 1000, h), [control, h]);
  const seconds = 2, path = run.path.filter(p => p[0] <= seconds + 1e-9), thin = Math.max(1, Math.round(path.length / 700));
  return <FlowLab id="sme-clock-lab" label="What changes when the agent acts less often, and what when the physics is finer?">
    <Canvas label={`The first 2 seconds of paddle ball under one fixed policy. A new action every ${ms(control)}, physics ${physics === 'exact' ? 'exact' : `in steps of ${physics} ms`}. Mean reward over 10 seconds ${num(run.score, 3)}.`} max={420} height={222}>
      {E => { const b = box(0, seconds, 0, 1.6, 30, E - 12, 18, 164), ticks = run.actions.filter(a => a[0] <= seconds);
        const line = i => path.filter((_, j) => j % thin === 0 || j === path.length - 1).map(p => [b.X(p[0]), b.Y(Math.min(p[i], 3))]);
        return <g>
          <L plain c={ink.axis} sw={1} dash="3 3" p={[[b.left, b.Y(1)], [b.right, b.Y(1)]]} />
          <Clip x={b.left} y={b.top - 4} w={b.right - b.left} h={b.bottom - b.top + 6}><L plain c={ink.paddle} sw={3} p={line(2)} /><L plain c={ink.ball} sw={2} p={line(1)} /></Clip>
          <YAxis b={b} ticks={[0, 0.5, 1, 1.5]} />
          {ticks.map(([t]) => <L key={t} plain c={ink.ball} sw={1.2} p={[[b.X(t), b.bottom + 2], [b.X(t), b.bottom + 9]]} />)}
          <XAxis b={b} y={b.bottom + 10} ticks={[0, 0.5, 1, 1.5, 2]} label="time, s; one tick per action" /><T x={0} y={10} a="start" c={ink.muted}>height, m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'ball', line: true, c: ink.ball }, { name: 'paddle', line: true, c: ink.paddle }]} />
    <FlowControls>
      <FlowChoice label="Physics" options={PHYSICS} value={physics} onChange={setPhysics} />
      <ListSlider name="Control interval" list={INTERVALS} index={at} onChange={setAt} format={ms} />
    </FlowControls>
    <FlowReadout>Mean reward <strong>{num(run.score, 3)}</strong> over 10 s, with <strong>{plural(run.steps, 'action')}</strong>{h ? <> and {plural(run.physicsSteps, 'physics step')}, {Math.round(run.physicsSteps / run.steps)} per action</> : ' and no physics steps at all'}.</FlowReadout>
  </FlowLab>;
}
