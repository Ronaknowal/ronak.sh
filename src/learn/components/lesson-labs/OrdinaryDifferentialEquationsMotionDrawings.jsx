import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { oscillatorState } from '../../data/ordinary-differential-equations-models.js';
import {
  OdeFigure, OdeScene, OdePlot, OdeLabel, OdeArrow, OdeTable,
  odeSamples, odeFormat as f, odeColours as colour,
} from './OrdinaryDifferentialEquationsReadingPrimitives.jsx';

export function SpringObject({ position = 1, velocity = -.5, damping = 2 }) {
  const rest = 230, left = rest + 35 * position, center = left + 35;
  const springForce = -4 * position, dampingForce = -damping * velocity;
  // Arrow lengths are drawn to scale but kept inside the drawing; values are printed in full.
  const reach = value => Math.max(-90, Math.min(90, value));
  const coil = Array.from({ length: 13 }, (_, index) => [
    40 + index * (left - 52) / 12,
    index === 0 || index === 12 ? 145 : 145 + (index % 2 ? 11 : -11),
  ]);
  return <OdeScene label="Wall, spring, damper and one complete displacement-velocity state" width={480} height={350}>
    <line x1={20} y1={95} x2={20} y2={255} stroke="#aaa" strokeWidth={5} />
    <line x1={20} y1={145} x2={40} y2={145} stroke={colour.state} />
    <polyline points={coil.map(point => point.join(',')).join(' ')} fill="none" stroke={colour.state} strokeWidth={2} />
    <line x1={left - 12} y1={145} x2={left} y2={145} stroke={colour.state} />
    <rect x={left} y={118} width={70} height={72} rx={5} fill={colour.state} fillOpacity={.12} stroke={colour.state} />
    <OdeLabel x={center} y={160} anchor="middle">m</OdeLabel>
    <OdeLabel x={left + 76} y={180}>1 kg</OdeLabel>
    <line x1={20} y1={222} x2={95} y2={222} stroke={colour.second} />
    <path d={`M95 206V238H160V206 M128 222H${center}V190`} fill="none" stroke={colour.second} strokeWidth={2} />
    <OdeLabel x={40} y={124}>k=4 N/m</OdeLabel>
    <OdeLabel x={30} y={262}>c={f(damping)} N·s/m</OdeLabel>
    <line x1={rest + 35} y1={108} x2={rest + 35} y2={114} stroke="#999" strokeWidth={2} />
    <line x1={rest + 35} y1={194} x2={rest + 35} y2={200} stroke="#999" strokeWidth={2} />
    <line x1={rest + 35} y1={306} x2={rest + 35} y2={326} stroke="#999" strokeWidth={2} />
    <OdeLabel x={20} y={28} colour={colour.second}>velocity v={f(velocity, 3)} m/s</OdeLabel>
    {velocity !== 0 && <OdeArrow x1={center} y1={50} x2={center + reach(velocity * 50)} y2={50} colour={colour.second} />}
    <OdeLabel x={20} y={80} colour={colour.state}>spring −kq={f(springForce, 3)} N</OdeLabel>
    {springForce !== 0 && <OdeArrow x1={center} y1={100} x2={center + reach(springForce * 12)} y2={100} colour={colour.state} />}
    {dampingForce !== 0 && <OdeArrow x1={center} y1={262} x2={center + reach(dampingForce * 20)} y2={262} colour={colour.second} />}
    <OdeLabel x={20} y={296} colour={colour.second}>damper −cv={f(dampingForce, 3)} N</OdeLabel>
    {position !== 0 && <OdeArrow x1={rest + 35} y1={318} x2={center} y2={318} colour={colour.state} />}
    <OdeLabel x={20} y={346} colour={colour.state}>q={f(position, 3)} m from the rest marks</OdeLabel>
  </OdeScene>;
}

export function CompleteMotionState() {
  return <OdeFigure id="E24" caption="The spring (amber) senses displacement q and the damper (violet) senses velocity v; each force arrow starts at the mass and is labelled with its value. Equal positions with different velocities therefore produce different future motion. With no external force, both values determine the state rate.">
    <SpringObject />
    <OdeTable label="One complete unforced state and its two rate coordinates"
      columns={['q (m)', 'v (m/s)', 'q′ (m/s)', 'v′ (m/s²)', 'Needed initial numbers']}
      rows={[[1, -.5, -.5, -3, 'q₀ and v₀']]} />
  </OdeFigure>;
}

export function DampingRoots() {
  const cases = [
    { damping: 0, roots: [[0, 2], [0, -2]], label: 'grey undamped: ±2i', colour: '#ddd' },
    { damping: 2, roots: [[-1, Math.sqrt(3)], [-1, -Math.sqrt(3)]], label: 'amber underdamped: −1±√3i', colour: colour.state },
    { damping: 4, roots: [[-2, 0]], label: 'cyan critical: repeated −2', colour: colour.input },
    { damping: 6, roots: [[-3 + Math.sqrt(5), 0], [-3 - Math.sqrt(5), 0]], label: 'violet overdamped: −3±√5', colour: colour.second },
  ];
  return <OdeFigure id="E25" caption="The same m=1, k=4 and q₀=1, v₀=0 produce different histories as c changes: grey c=0 (undamped), amber c=2 (underdamped), cyan c=4 (critical) and violet c=6 (overdamped), in both the root plane and the phase plane. Complex-conjugate roots correspond to real oscillation; the repeated critical root produces a time-times-exponential term.">
    <OdePlot label="Characteristic roots of λ²+cλ+4 in the real-imaginary plane"
      xDomain={[-6, .5]} yDomain={[-2.5, 2.5]} height={519}
      xLabel="real part Re λ (1/s)" yLabel="imaginary part Im λ (1/s)"
      references={[{ value: 0 }, { axis: 'x', value: 0 }]}
      series={cases.map(item => ({ points: item.roots, colour: item.colour, dots: true, connect: false }))} />
    <OdePlot label="Matching full real displacement-velocity paths for the four damping regimes"
      xDomain={[-1.1, 1.1]} yDomain={[-2.2, 2.2]} xLabel="displacement q (m)" yLabel="velocity v (m/s)"
      series={cases.map(item => ({ points: odeSamples(0, 3, t => t).map(([t]) => {
        const state = oscillatorState(t, item.damping);
        return [state.position, state.velocity];
      }), colour: item.colour }))}>
      {({ x, y }) => cases.map(item => {
        const state = oscillatorState(.4, item.damping);
        return <OdeArrow key={item.damping} x1={x(state.position)} y1={y(state.velocity)}
          x2={x(state.position + .1 * state.velocity)} y2={y(state.velocity + .1 * state.derivative[1])}
          colour={item.colour} />;
      })}
    </OdePlot>
    <OdeTable label="Root identities continue into the matching histories"
      columns={['c (N·s/m)', 'Roots and colour', 'Discriminant c²−16', 'q(1)']}
      rows={cases.map(item => [item.damping, item.label, item.damping ** 2 - 16, f(oscillatorState(1, item.damping).position)])} />
  </OdeFigure>;
}

function MotionTraces({ damping, initialVelocity, time }) {
  const rows = odeSamples(0, 3, t => t).map(([t]) => oscillatorState(t, damping, 1, initialVelocity));
  const selected = oscillatorState(time, damping, 1, initialVelocity);
  const x = t => 60 + t * 120;
  const q = value => 110 - value * 48;
  const v = value => 320 - value * 23;
  return <OdeScene label="Aligned displacement and velocity time traces with independent unit scales" width={440} height={440}>
    {[[q, 'q (m)', 1.5, -1.5, colour.state], [v, 'v (m/s)', 3, -3, colour.second]].map(([y, label, maximum, minimum, identity]) => <g key={label}>
      <line x1={x(0)} x2={x(3)} y1={y(0)} y2={y(0)} stroke="#444" />
      <line x1={x(0)} x2={x(3)} y1={y(minimum)} y2={y(minimum)} stroke={colour.axis} />
      <line x1={x(0)} x2={x(0)} y1={y(maximum)} y2={y(minimum)} stroke={colour.axis} />
      <OdeLabel x={10} y={y(maximum) - 14} colour={identity}>{label}</OdeLabel>
      {[maximum, 0, minimum].map(value => <OdeLabel key={value} x={50} y={y(value) + 5} anchor="end">{f(value)}</OdeLabel>)}
      {[0, 1, 2, 3].map(t => <OdeLabel key={t} x={x(t)} y={y(minimum) + 23} anchor="middle">{t}</OdeLabel>)}
    </g>)}
    <polyline points={rows.map(row => `${x(row.time)},${q(row.position)}`).join(' ')} fill="none" stroke={colour.state} strokeWidth={2} />
    <polyline points={rows.map(row => `${x(row.time)},${v(row.velocity)}`).join(' ')} fill="none" stroke={colour.second} strokeWidth={2} />
    <line x1={x(time)} x2={x(time)} y1={q(1.5)} y2={q(-1.5)} stroke={colour.comparison} strokeDasharray="5 4" />
    <line x1={x(time)} x2={x(time)} y1={v(3)} y2={v(-3)} stroke={colour.comparison} strokeDasharray="5 4" />
    <circle cx={x(time)} cy={q(selected.position)} r={5} fill={colour.state} />
    <circle cx={x(time)} cy={v(selected.velocity)} r={5} fill={colour.second} />
    <OdeLabel x={240} y={432} anchor="middle">time t (s), shared by both traces</OdeLabel>
  </OdeScene>;
}

export function DampedMotionLab() {
  const [damping, setDamping] = useState(2);
  const [initialVelocity, setInitialVelocity] = useState(0);
  const [time, setTime] = useState(1);
  const current = oscillatorState(time, damping, 1, initialVelocity);
  const path = odeSamples(0, 3, t => t).map(([t]) => oscillatorState(t, damping, 1, initialVelocity));
  return <FlowLab id="ode-E26" label="Damping changes motion, its full state and energy">
    <OdeFigure id="E26">
      <SpringObject position={current.position} velocity={current.velocity} damping={damping} />
      <MotionTraces damping={damping} initialVelocity={initialVelocity} time={time} />
      <OdePlot label="The same full displacement-velocity path and local state-rate direction"
        xDomain={[-1.6, 1.6]} yDomain={[-3, 3]} xLabel="q (m)" yLabel="v (m/s)"
        series={[{ points: path.map(row => [row.position, row.velocity]) },
          { points: [[current.position, current.velocity]], dots: true, connect: false, colour: colour.comparison }]}>
        {({ x, y }) => <OdeArrow x1={x(current.position)} y1={y(current.velocity)}
          x2={x(current.position + .1 * current.velocity)} y2={y(current.velocity + .1 * current.derivative[1])}
          colour={colour.input} />}
      </OdePlot>
      <OdeTable label="One selected physical state and energy balance"
        columns={['Time (s)', 'q (m)', 'v (m/s)', 'Energy (J)', 'E′ (W)']}
        rows={[[time, f(current.position), f(current.velocity), f(current.energy), f(current.energyRate)]]} />
    </OdeFigure>
    <FlowControls>
      <FlowSlider name="Damping c (N·s/m)" value={damping} min={0} max={6} step={.1} onChange={setDamping} />
      <FlowSlider name="Initial v₀ (m/s)" value={initialVelocity} min={-2} max={2} step={.1} onChange={setInitialVelocity} />
      <FlowSlider name="Selected time (s)" value={time} min={0} max={3} step={.1} onChange={setTime} />
      {[0, 4, 6].map(value => <button type="button" key={value} onClick={() => setDamping(value)}>c={value}</button>)}
      <button type="button" onClick={() => { setDamping(2); setInitialVelocity(0); setTime(1); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Both traces, the phase point and the physical object use the same time and complete state. Unforced damping removes <strong>cv²</strong> watts; q and v can still change sign.</FlowReadout>
  </FlowLab>;
}

export function EnergyExchange() {
  const path = odeSamples(0, 3, t => t).map(([t]) => oscillatorState(t, 2, 1, 2));
  return <OdeFigure id="E27" caption="Start at q₀=1 m, v₀=2 m/s with c=2: amber is spring energy, violet kinetic energy and cyan dashed their total. Displacement initially increases, while kinetic plus spring energy decreases. Spring exchange cancels in the total derivative; damping alone removes energy here.">
    <OdePlot label="Separate kinetic, spring and total energies along one exact phase history"
      xDomain={[0, 3]} yDomain={[0, 4.2]} xLabel="time (s)" yLabel="energy (J)"
      series={[
        { points: path.map(row => [row.time, 2 * row.position ** 2]) },
        { points: path.map(row => [row.time, .5 * row.velocity ** 2]), colour: colour.second },
        { points: path.map(row => [row.time, row.energy]), colour: colour.input, dashed: true },
      ]} />
    <OdeTable label="Roles in the energy derivative at the initial state"
      columns={['Quantity', 'Value', 'Unit', 'Meaning']}
      rows={[
        ['spring energy (amber)', 2, 'J', 'kq²/2'],
        ['kinetic energy (violet)', 2, 'J', 'mv²/2'],
        ['total energy (cyan dashed)', 4, 'J', 'sum of both stores'],
        ['damping loss', -8, 'W', '−cv² at v=2'],
        ['position rate', 2, 'm/s', 'positive despite total loss'],
      ]} />
  </OdeFigure>;
}

export function HigherOrderState() {
  const identities = [colour.state, colour.second, colour.comparison];
  const names = ['x₁=q', 'x₂=q′', 'x₃=q″'];
  const rateNames = ['x₁′', 'x₂′', 'x₃′'];
  const sources = ['rate x₂', 'rate x₃', 'rate −x₂−2x₃'];
  const state = [1, -.5, .25], rates = [state[1], state[2], -state[1] - 2 * state[2]];
  return <OdeFigure id="E28" caption="For q‴+2q″+q′=0, the complete state has three coordinates and therefore three initial data: amber x₁=q, violet x₂=q′ and rose x₃=q″. The first two rates shift the existing coordinates; the final rate uses the original equation. Together they form one first-order system.">
    <OdeScene label="Third-order motion state and its actual coordinate dependencies" width={440} height={290}>
      {names.map((name, index) => <g key={name}>
        <circle cx={75 + index * 145} cy={75} r={42} fill={identities[index]} fillOpacity={.1} stroke={identities[index]} />
        <OdeLabel x={75 + index * 145} y={70} anchor="middle" colour={identities[index]}>{name}</OdeLabel>
        <OdeLabel x={75 + index * 145} y={95} anchor="middle">{f(state[index])}</OdeLabel>
        <OdeArrow x1={75 + index * 145} y1={128} x2={75 + index * 145} y2={188} colour={identities[index]} />
        <OdeLabel x={75 + index * 145} y={220} anchor="middle">{rateNames[index]}={f(rates[index])}</OdeLabel>
        <OdeLabel x={75 + index * 145} y={256} anchor="middle">{sources[index]}</OdeLabel>
      </g>)}
    </OdeScene>
  </OdeFigure>;
}
