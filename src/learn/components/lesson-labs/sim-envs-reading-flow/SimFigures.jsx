import { Canvas, Clip, Dot, Figure, Key, L, Mark, R, T, XAxis, YAxis, box, ink, num } from './SimShared.jsx';
import { G, KEEP, bounceSpread, correctedStep, dropBall, exactDrop, softContact, springStep, stackForces } from '../../../data/sim-envs-models.js';
import { FLOORS, SPEEDS, TUNED } from '../../../data/sim-envs-results.js';

/* Drawings of the simulation environments lesson, computed with the same models as the labs. */

const RULE = { 'move first': ink.coral, 'speed first': ink.cyan, 'runge-kutta': ink.violet };

/* ------------------------------------------------------------ section 1 */

/** One control step: 25 physics steps of 2 ms, spring contact of 20 ms. */
export const TRACE = (() => {
  const states = [[0.19, -3, 0.1]], contact = softContact(0.02);
  for (let i = 0; i < 25; i++) states.push(springStep(states[i], 0.6, 0.002, contact));
  return states;
})();
export function OneStepFigure() {
  const touching = TRACE.map((s, i) => (s[0] < s[2] ? i : -1)).filter(i => i >= 0), first = touching[0], last = touching[touching.length - 1];
  return <Figure id="sme-one-step">
    <Canvas label={`Height against time during one control step of 50 milliseconds. The ball falls from 0.19 metres, meets the rising paddle after ${2 * first} milliseconds, sinks slightly into it and leaves again. The motion is made of 25 dots, one per physics step. The action enters at 0 milliseconds; observation and reward leave at 50.`} max={360} height={226}>
      {E => { const b = box(0, 50, 0.06, 0.22, 34, E - 12, 44, 176);
        return <g>
          <T x={b.left - 6} y={12} a="start" c={ink.text}>action in</T><L c={ink.text} sw={1.4} p={[[b.left, 17], [b.left, 38]]} />
          <T x={E - 2} y={12} a="end" c={ink.text}>observation,</T><T x={E - 2} y={24} a="end" c={ink.text}>reward out</T><L c={ink.text} sw={1.4} p={[[b.right, 40], [b.right, 28]]} />
          <R x={b.X(2 * first)} y={b.top} w={b.X(2 * last) - b.X(2 * first)} h={b.bottom - b.top} r={0} c="none" fill={ink.cyan} o={0.13} />
          <T x={(b.X(2 * first) + b.X(2 * last)) / 2} y={b.top + 13} c={ink.cyan}>contact</T>
          <L plain c={ink.paddle} sw={4} p={TRACE.map((s, i) => [b.X(2 * i), b.Y(s[2])])} />
          {TRACE.map((s, i) => <Dot key={i} x={b.X(2 * i)} y={b.Y(s[0])} r={2.2} c={ink.ball} o={1} />)}
          <YAxis b={b} ticks={[0.1, 0.15, 0.2]} /><XAxis b={b} ticks={[0, 10, 20, 30, 40, 50]} label="time, ms" />
          <T x={0} y={34} a="start" c={ink.muted}>m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'ball, one dot per physics step', shape: 'circle', c: ink.ball }, { name: 'top of the paddle', line: true, c: ink.paddle }]} />
  </Figure>;
}

/** The 64 x 64 picture of PaddleBall.render(): 32 pixels per metre, row 60 at height 0. */
function Pixels({ z, y, at, top, size }) {
  const s = size / 64, ball = 60 - Math.round(32 * z), paddle = 60 - Math.round(32 * y);
  return <g><R x={at} y={top} w={size} h={size} r={0} c={ink.line} fill="#000" sw={1} />
    <R x={at + 16 * s} y={top + paddle * s} w={32 * s} h={2 * s} r={0} c="none" fill="#c8c8c8" />
    <R x={at + 30 * s} y={top + (ball - 4) * s} w={4 * s} h={4 * s} r={0} c="none" fill="#fff" /></g>;
}
export function StateFigure() {
  const states = [[0.8, 2, 0.2], [0.8, -2, 0.2]];
  return <Figure id="sme-state">
    <Canvas label="Two states with the ball at 0.8 metres and the paddle at 0.2 metres. In the first the ball rises at 2 metres per second, in the second it falls at 2 metres per second. The numbers differ, the two pictures of 64 by 64 pixels are identical." max={330} height={E => 58 + (E - 20) / 2 + 16}>
      {E => { const w = (E - 20) / 2;
        return <g>{states.map(([z, u, y], i) => { const x = i * (w + 20); return <g key={i}>
          <T x={x} y={10} a="start" c={ink.text}>{i ? 'falling' : 'rising'}</T>
          <T x={x} y={26} a="start">z 0.8 m, y 0.2 m</T><T x={x} y={40} a="start" c={ink.ball} b>{`u ${num(u)} m/s`}</T>
          <Pixels z={z} y={y} at={x} top={50} size={w} />
        </g>; })}<T x={E / 2} y={50 + w + 15} c={ink.muted}>the same picture twice</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function OrdersFigure() {
  const h = 0.1, runs = ['move first', 'speed first'].map(rule => {
    const states = [[1, 0, -9]];
    for (let i = 0; i < 4; i++) states.push(springStep(states[i], 0, h, { k: 0, c: 0 }, rule));
    return { rule, states };
  });
  return <Figure id="sme-orders">
    <Canvas label={`A ball falls from 1 metre for 0.4 seconds in four steps of 0.1 seconds. Exact end height 0.215 metres. Moving first ends at ${num(runs[0].states[4][0], 3)}, too high; speed first ends at ${num(runs[1].states[4][0], 3)}, too low by the same amount.`} max={360} height={206}>
      {E => { const b = box(0, 0.4, 0, 1.05, 34, E - 14, 18, 166), exact = Array.from({ length: 41 }, (_, i) => [b.X(i / 100), b.Y(1 - G * (i / 100) ** 2 / 2)]);
        return <g>
          <L plain c={ink.exact} sw={2} p={exact} />
          {runs.map(({ rule, states }) => <g key={rule}><L plain c={RULE[rule]} sw={1.3} dash={rule === 'move first' ? undefined : '5 3'} p={states.map((s, i) => [b.X(i * h), b.Y(s[0])])} />
            {states.map((s, i) => <Mark key={i} x={b.X(i * h)} y={b.Y(s[0])} shape={rule === 'move first' ? 'square' : 'circle'} c={RULE[rule]} size={3.2} />)}</g>)}
          <YAxis b={b} ticks={[0, 0.5, 1]} /><XAxis b={b} ticks={[0, 0.1, 0.2, 0.3, 0.4]} label="time, s" /><T x={0} y={11} a="start" c={ink.muted}>height, m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'exact', line: true, c: ink.exact }, { name: 'move first', shape: 'square', c: ink.coral }, { name: 'speed first', shape: 'circle', c: ink.cyan }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

function contactRun(h) {
  const contact = softContact(0.02), speed = -Math.sqrt(2 * G), rows = [];
  // Both runs start 3.5 ms before the touch, so the coarse one meets the paddle inside a step.
  let state = [-speed * 0.0035, speed, 0], t = -3.5;
  while (t < 27) {
    const sunk = -state[0], push = sunk > 0 ? Math.max(0, contact.k * sunk - contact.c * state[1]) : 0;
    rows.push([t, 1000 * state[0], push / G]);
    state = springStep(state, 0, h, contact);
    t += 1000 * h;
  }
  return rows;
}
export function ContactFigure() {
  const fine = contactRun(0.00002), coarse = contactRun(0.005), least = Math.min(...fine.map(r => r[1])), most = Math.max(...fine.map(r => r[2]));
  return <Figure id="sme-contact">
    <Canvas label={`A 20 millisecond contact after a drop from 1 metre. Top: the ball sinks ${num(-least, 0)} millimetres into the paddle and comes out again. Bottom: the push rises to about ${num(most, 0)} times the ball's weight. With a physics step of 5 milliseconds only a handful of dots describe the whole contact.`} max={380} height={308}>
      {E => { const a = box(-4, 28, -48, 30, 36, E - 12, 22, 134), f = box(-4, 28, 0, 90, 36, E - 12, 170, 268), clip = rows => rows.filter(r => r[0] <= 28 && r[1] <= 30);
        return <g>
          <T x={0} y={10} a="start" c={ink.text}>height above the paddle, mm</T>
          <R x={a.left} y={a.Y(0)} w={a.right - a.left} h={a.bottom - a.Y(0)} r={0} c="none" fill={ink.paddle} o={0.14} />
          <L plain c={ink.exact} sw={1.8} p={clip(fine).map(r => [a.X(r[0]), a.Y(r[1])])} />
          {clip(coarse).map(r => <Mark key={r[0]} x={a.X(r[0])} y={a.Y(r[1])} c={ink.cyan} size={3.6} />)}
          <YAxis b={a} ticks={[-20, 0, 20]} /><T x={a.right - 2} y={a.bottom - 5} a="end" c={ink.muted}>inside the paddle</T>
          <T x={0} y={158} a="start" c={ink.text}>push, in weights of the ball</T>
          <L plain c={ink.exact} sw={1.8} p={fine.filter(r => r[0] <= 28).map(r => [f.X(r[0]), f.Y(r[2])])} />
          {coarse.filter(r => r[0] <= 28).map(r => <Mark key={r[0]} x={f.X(r[0])} y={f.Y(r[2])} c={ink.cyan} size={3.6} />)}
          <YAxis b={f} ticks={[0, 40, 80]} /><XAxis b={f} ticks={[0, 10, 20]} label="time since the touch, ms" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'step 0.02 ms', line: true, c: ink.exact }, { name: 'step 5 ms, speed first', shape: 'circle', c: ink.cyan }]} />
  </Figure>;
}

export function BouncesFigure() {
  const wanted = Array.from({ length: 7 }, (_, i) => KEEP ** (2 * i));
  const runs = [['move first', 0.001, 'square'], ['move first', 0.0005, 'triangle'], ['speed first', 0.001, 'circle']]
    .map(([rule, h, shape]) => ({ name: `${rule}, ${num(1000 * h)} ms`, shape, c: RULE[rule], hollow: shape === 'triangle', rises: [1, ...dropBall(rule, h, 1, 8).rises.slice(0, 6)] }));
  return <Figure id="sme-bounces">
    <Canvas label={`Height reached after each of six bounces. Wanted: 0.64, 0.41, 0.26 and so on. ${runs.map(r => `${r.name}: ${r.rises.slice(1).map(v => num(v, 2)).join(', ')}`).join('. ')}.`} max={360} height={206}>
      {E => { const b = box(0, 6, 0, 1.55, 30, E - 12, 18, 166);
        return <g>
          <L plain c={ink.exact} sw={2} p={wanted.map((v, i) => [b.X(i), b.Y(v)])} />
          {runs.map(r => <g key={r.name}><L plain c={r.c} sw={1} dash="4 3" p={r.rises.map((v, i) => [b.X(i), b.Y(v)])} />{r.rises.map((v, i) => (i ? <Mark key={i} x={b.X(i)} y={b.Y(v)} shape={r.shape} hollow={r.hollow} c={r.c} size={3.4} /> : null))}</g>)}
          <YAxis b={b} ticks={[0, 0.5, 1, 1.5]} /><XAxis b={b} ticks={[0, 1, 2, 3, 4, 5, 6]} label="bounce" /><T x={0} y={10} a="start" c={ink.muted}>height reached, m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'what we asked for', line: true, c: ink.exact }, ...runs]} />
  </Figure>;
}

const SPREAD = ['speed first', 'runge-kutta'].map(rule => ({ rule, dots: bounceSpread(rule, 0.005) }));
export function SpreadFigure() {
  return <Figure id="sme-spread">
    <Canvas label={`Height after one bounce divided by drop height, for 101 drops between 0.5 and 1.5 metres and a step of 5 milliseconds. The wanted value is 0.64. ${SPREAD.map(({ rule, dots }) => `${rule === 'speed first' ? 'Speed first' : 'Runge–Kutta'} runs from ${num(Math.min(...dots.map(d => d[1])), 2)} to ${num(Math.max(...dots.map(d => d[1])), 2)}`).join('; ')}. The dots jump about from one drop height to the next.`} max={380} height={200}>
      {E => { const b = box(0.5, 1.5, 0.5, 0.9, 34, E - 14, 26, 160);
        return <g>
          <L plain c={ink.exact} sw={1.8} p={[[b.left, b.Y(0.64)], [b.right, b.Y(0.64)]]} />
          {SPREAD.map(({ rule, dots }) => dots.map(([x, v]) => <Mark key={rule + x} x={b.X(x)} y={b.Y(v)} shape={rule === 'speed first' ? 'circle' : 'diamond'} c={RULE[rule]} size={1.7} />))}
          <YAxis b={b} ticks={[0.6, 0.7, 0.8, 0.9]} /><XAxis b={b} ticks={[0.5, 1, 1.5]} label="drop height, m" /><T x={0} y={10} a="start" c={ink.muted}>share of the height returned</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'wanted, 0.64', line: true, c: ink.exact }, { name: 'speed first', shape: 'circle', c: ink.cyan }, { name: 'Runge–Kutta', shape: 'diamond', c: ink.violet }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const TOUCH = Math.sqrt(2 / G);
const WAYS = (() => {
  const exact = exactDrop(1, TOUCH + 0.05, 1200).map(([t, z]) => [1000 * (t - TOUCH), 100 * z]);
  const spring = dropBall('speed first', 0.0002, 1, TOUCH + 0.05).path.map(([t, z]) => [1000 * (t - TOUCH), 100 * z]);
  const steps = [[-1000 * TOUCH, 100]];
  let state = [1, 0, 0];
  for (let t = 0.01; t < TOUCH + 0.05; t += 0.01) { state = correctedStep(state, 0, 0.01); steps.push([1000 * (t - TOUCH), 100 * state[0]]); }
  const window = rows => rows.filter(([t]) => t > -32 && t < 45);
  return [{ name: 'spring and damper', c: ink.cyan, rows: window(spring) }, { name: 'exact moment', c: ink.exact, rows: window(exact) }, { name: 'speed corrected once per step', c: ink.ball, rows: window(steps), dots: true }].map(w => ({ ...w, exact: window(exact) }));
})();
export function WaysFigure() {
  return <Figure id="sme-ways">
    <Canvas label="The same bounce in three treatments, height in centimetres against time around the touch. Spring and damper: the ball sinks about 2.6 centimetres into the paddle for 20 milliseconds and leaves late. Exact moment: a sharp V. Speed corrected once per step of 10 milliseconds: the ball turns round at the end of a step, about 3 centimetres above the paddle and 12 milliseconds early." max={380} height={344}>
      {E => <g>{WAYS.map((w, i) => { const top = 18 + 104 * i, b = box(-32, 45, -4, 15, 30, E - 12, top, top + 78);
        return <g key={w.name}>
          <T x={0} y={top - 6} a="start" c={ink.text}>{w.name}</T>
          <R x={b.left} y={b.Y(0)} w={b.right - b.left} h={b.bottom - b.Y(0)} r={0} c="none" fill={ink.paddle} o={0.16} />
          <Clip x={b.left} y={b.top} w={b.right - b.left} h={b.bottom - b.top}>
            {i !== 1 && <L plain c={ink.muted} sw={1.2} dash="4 3" p={w.exact.map(([t, z]) => [b.X(t), b.Y(z)])} />}
            <L plain c={w.c} sw={2} p={w.rows.map(([t, z]) => [b.X(t), b.Y(z)])} />
            {w.dots && w.rows.map(([t, z]) => <Mark key={t} x={b.X(t)} y={b.Y(z)} c={w.c} size={3} />)}
          </Clip>
          <YAxis b={b} ticks={[0, 10]} />
          {i === 2 && <XAxis b={b} ticks={[-20, 0, 20, 40]} label="time around the exact touch, ms" />}
        </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'exact motion, for comparison', line: true, dash: '4 3', c: ink.muted }, { name: 'the paddle, height in cm', shape: 'square', c: '#4a4843' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function StackFigure() {
  const columns = [['1 sweep', 1], ['5 sweeps', 5], ['20 sweeps', 20], ['true', null]].map(([name, count]) => ({ name, force: count ? stackForces(5, count, 1) : [5, 4, 3, 2, 1] }));
  return <Figure id="sme-stack">
    <Canvas label={`Five equal boxes in a pile; the number under each box is the force that holds it up, in box weights, from the floor upwards. ${columns.map(c => `${c.name}: ${c.force.map(f => num(f, 1)).join(', ')}`).join('. ')}.`} max={360} height={239}>
      {E => { const w = (E - 18) / 4;
        return <g>{columns.map((c, j) => { const x = j * (w + 6), size = 30; return <g key={c.name}>
          <T x={x + w / 2} y={10} c={j === 3 ? ink.exact : ink.text}>{c.name}</T>
          {c.force.map((f, i) => { const y = 197 - i * 38; return <g key={i}>
            <R x={x + 4} y={y - size} w={w - 8} h={size} r={1} c={ink.line} fill={ink.fill} />
            <R x={x + 4} y={y + 1} w={(w - 8) * f / 5} h={5} r={0} c="none" fill={j === 3 ? ink.exact : ink.cyan} />
            <T x={x + w / 2} y={y - 11} c={j === 3 ? ink.exact : ink.cyan}>{f.toFixed(1)}</T></g>; })}
          <L plain c={ink.paddle} sw={2.4} p={[[x, 206], [x + w, 206]]} />
        </g>; })}<T x={E / 2} y={225} c={ink.muted}>the floor</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'force below the box; a full bar is 5 box weights', line: true, c: ink.cyan }]} />
  </Figure>;
}
export function FrictionFigure() {
  return <Figure id="sme-friction">
    <Canvas label="Friction force against sliding speed. The true law jumps from minus to plus its limit at speed zero and can take any value in between while the box is still. The smoothed law is a steep curve through zero: at speed zero it gives no force at all." max={340} height={176}>
      {E => { const b = box(-0.06, 0.06, -1.2, 1.2, 34, E - 10, 18, 132), smooth = Array.from({ length: 81 }, (_, i) => { const v = -0.06 + 0.12 * i / 80; return [b.X(v), b.Y(Math.tanh(v / 0.01))]; });
        return <g>
          <L plain c={ink.axis} sw={1} dash="3 3" p={[[b.left, b.Y(0)], [b.right, b.Y(0)]]} />
          <L plain c={ink.exact} sw={2.2} p={[[b.left, b.Y(-1)], [b.X(0), b.Y(-1)], [b.X(0), b.Y(1)], [b.right, b.Y(1)]]} />
          <L plain c={ink.cyan} sw={2} dash="6 3" p={smooth} />
          <YAxis b={b} ticks={[-1, 0, 1]} /><XAxis b={b} ticks={[-0.05, 0, 0.05]} label="sliding speed, m/s" /><T x={0} y={10} a="start" c={ink.muted}>friction / its limit</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'dry friction', line: true, c: ink.exact }, { name: 'smoothed over 0.01 m/s', line: true, dash: '6 3', c: ink.cyan }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function ClocksFigure() {
  const rows = [['paddle ball', 50, 1], ['HalfCheetah', 50, 10], ['CartPole', 20, 20]];
  return <Figure id="sme-clocks">
    <Canvas label="Three time lines of 100 milliseconds. Paddle ball acts every 50 milliseconds and takes 50 physics steps of 1 millisecond in between. HalfCheetah acts every 50 milliseconds with 5 physics steps of 10. CartPole acts every 20 milliseconds with one physics step." max={400} height={188}>
      {E => { const b = box(0, 100, 0, 1, 8, E - 10, 0, 1);
        return <g>{rows.map(([name, control, h], i) => { const y = 34 + 46 * i; return <g key={name}>
          <T x={b.left} y={y - 20} a="start" c={ink.text}>{`${name}: ${control / h} × ${h} ms`}</T>
          <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
          {Array.from({ length: Math.round(100 / h) + 1 }, (_, j) => <L key={j} plain c={ink.cyan} sw={1} p={[[b.X(j * h), y - 4], [b.X(j * h), y]]} />)}
          {Array.from({ length: Math.floor(100 / control) + 1 }, (_, j) => <L key={j} plain c={ink.ball} sw={3} p={[[b.X(j * control), y - 10], [b.X(j * control), y + 7]]} />)}
        </g>; })}<XAxis b={b} y={148} ticks={[0, 50, 100]} label="time, ms" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'a new action', line: true, c: ink.ball }, { name: 'a physics step', line: true, c: ink.cyan }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

/** Interquartile mean of 20 runs: without the 5 lowest and the 5 highest. */
const middle = values => [...values].sort((a, b) => a - b).slice(5, 15).reduce((a, b) => a + b, 0) / 10;
export function TunedFigure() {
  return <Figure id="sme-tuned">
    <Canvas label={`Score in the exact world of policies tuned in eight simulators, 20 tuning seeds each. Middle means: ${TUNED.map(r => `${r.name} ${num(middle(r.scores), 2)}`).join('; ')}. Paddle held down scores ${num(FLOORS.down, 2)}, random actions ${num(FLOORS.random, 2)}.`} max={420} height={TUNED.length * 32 + 42}>
      {E => { const b = box(0, 1, 0, 1, 6, E - 8, 8, TUNED.length * 32 + 4);
        return <g>
          {TUNED.map((r, i) => { const y = 27 + 32 * i, m = b.X(middle(r.scores)); return <g key={r.name}>
            <T x={b.left} y={y - 9} a="start" c={i ? ink.neutral : ink.exact}>{r.name}</T>
            <L plain c={ink.axis} sw={0.8} p={[[b.left, y], [b.right, y]]} />
            {r.scores.map((v, j) => <Dot key={j} x={b.X(v)} y={y} r={2.6} c={ink.ball} o={0.45} />)}
            <L plain c={ink.coral} sw={2} p={[[b.X(FLOORS.random), y - 5], [b.X(FLOORS.random), y + 5]]} />
            <L plain c={ink.exact} sw={2.4} p={[[m, y - 6], [m, y + 6]]} /></g>; })}
          <XAxis b={b} ticks={[0, 0.25, 0.5, 0.75, 1]} label="reward per step, exact world" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one tuning seed', shape: 'circle', c: ink.ball }, { name: 'middle mean of 20', line: true, c: ink.exact }, { name: 'random actions', line: true, c: ink.coral }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

const FORMS = { python: { c: ink.exact, dash: '5 3' }, numpy: { c: ink.ball, shape: 'square' }, jax: { c: ink.cyan, shape: 'circle' }, card: { c: ink.violet, shape: 'triangle' } };
const short = v => (v >= 1e6 ? `${num(v / 1e6)}M` : v >= 1e3 ? `${num(v / 1e3)}k` : num(v));
export function SpeedFigure() {
  const log = Math.log10, one = SPEEDS.python[0].speed;
  return <Figure id="sme-speed">
    <Canvas label={`Control steps per second against the number of balls, both axes logarithmic. Plain Python with one ball: ${short(Math.round(one / 1000) * 1000)}. ${['numpy', 'jax', 'card'].map(key => `${{ numpy: 'NumPy', jax: 'JAX compiled', card: 'PyTorch on the card' }[key]}: ${SPEEDS[key].map(p => `${p.n} balls ${short(Number(p.speed.toPrecision(2)))}`).join(', ')}`).join('. ')}.`} max={400} height={262}>
      {E => { const b = box(0, 6.1, 1.4, 8, 36, E - 12, 20, 222);
        return <g>
          {[2, 3, 4, 5, 6, 7, 8].map(v => <L key={v} plain c="#2a2825" sw={1} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} />)}
          <L plain c={ink.exact} sw={1.6} dash="5 3" p={[[b.left, b.Y(log(one))], [b.right, b.Y(log(one))]]} />
          {['numpy', 'jax', 'card'].map(key => <g key={key}><L plain c={FORMS[key].c} sw={1.6} p={SPEEDS[key].map(p => [b.X(log(p.n)), b.Y(log(p.speed))])} />
            {SPEEDS[key].map(p => <g key={p.n}><L plain c={FORMS[key].c} sw={1.2} p={[[b.X(log(p.n)), b.Y(log(p.low))], [b.X(log(p.n)), b.Y(log(p.high))]]} /><Mark x={b.X(log(p.n))} y={b.Y(log(p.speed))} shape={FORMS[key].shape} c={FORMS[key].c} size={3.2} /></g>)}</g>)}
          <YAxis b={b} ticks={[2, 3, 4, 5, 6, 7, 8]} name={v => short(10 ** v)} /><XAxis b={b} ticks={[0, 2, 4, 6]} name={v => short(10 ** v)} label="balls advanced together, N" />
          <T x={0} y={10} a="start" c={ink.muted}>control steps per second, all balls</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'plain Python, one ball', line: true, dash: '5 3', c: ink.exact }, { name: 'NumPy', shape: 'square', c: ink.ball }, { name: 'JAX, compiled', shape: 'circle', c: ink.cyan }, { name: 'PyTorch on the graphics card', shape: 'triangle', c: ink.violet }]} />
  </Figure>;
}
