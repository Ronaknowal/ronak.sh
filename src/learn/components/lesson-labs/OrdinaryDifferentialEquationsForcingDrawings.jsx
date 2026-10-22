import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { scalarPulse } from '../../data/ordinary-differential-equations-reading-models.js';
import { SpringObject } from './OrdinaryDifferentialEquationsMotionDrawings.jsx';
import { OdeFigure, OdeScene, OdePlot, OdeLabel, OdeArrow, OdeTable,
  odeSamples, odeFormat as f, odeColours as colour } from './OrdinaryDifferentialEquationsReadingPrimitives.jsx';

export function PropagatedInputTimeline() {
  const impulses = [{ time: .5, mass: 1 }, { time: 1.5, mass: 1 }];
  return <OdeFigure id="E41" caption="In y′=−y+b, each ideal unit impulse is a jump of 1 at its own time: cyan at s=0.5 and violet at s=1.5, while rose is the separately evolved initial state y₀=1. Its later contribution decays for the remaining age t−s. These impulse responses illustrate the kernel; a continuous input is accumulated by integrating it.">
    <OdePlot label="Two equal impulse responses and the separately evolved initial state"
      xDomain={[0, 2]} yDomain={[0, 1.25]} xLabel="physical time t" yLabel="individual state contribution"
      series={[{ points: odeSamples(0, 2, time => Math.exp(-time)), colour: colour.comparison },
        ...impulses.map((impulse, index) => ({ points: odeSamples(impulse.time, 2, time => Math.exp(-(time - impulse.time))), colour: index ? colour.second : colour.input }))]}>
      {({ x, y }) => <>{impulses.map((impulse, index) => <g key={impulse.time}>
        <OdeArrow x1={x(impulse.time)} y1={y(0)} x2={x(impulse.time)} y2={y(1)} colour={index ? colour.second : colour.input} />
        <OdeLabel x={x(impulse.time) + 8} y={y(1.1)}>s={impulse.time}</OdeLabel>
      </g>)}</>}
    </OdePlot>
    <OdeTable label="Equal inputs have different ages at the same final time T=2"
      columns={['Contribution', 'Age', 'Final value']} rows={[
        ['initial y₀=1 (rose)', 2, f(Math.exp(-2))],
        ...impulses.map(impulse => [`unit impulse at s=${impulse.time}`, 2 - impulse.time, f(Math.exp(-(2 - impulse.time)))])]} />
  </OdeFigure>;
}

function PulseDrawing({ height = 2, start = 0, comparison = false, horizon = 2 }) {
  const selected = scalarPulse(horizon, height, start);
  const pulse = from => [[0, 0], [from, 0], [from, height], [from + .5, height], [from + .5, 0], [horizon, 0]];
  const T = horizon === 2 ? 'T=2' : 't=1';
  return <>
    <OdePlot label="Held pulse height and its exact propagated interval contributions"
      xDomain={[0, horizon]} yDomain={[0, 4.5]} xLabel="input time s" yLabel="input u(s)"
      series={[{ points: pulse(start), colour: colour.input },
        ...(comparison ? [{ points: pulse(1), colour: colour.comparison, dashed: true }] : [])]}>
      {({ x, y }) => <>{selected.slabs.map((slab, index) => <rect key={index} x={x(slab.left)} y={y(height)}
        width={x(slab.right) - x(slab.left)} height={y(0) - y(height)} fill={colour.input}
        fillOpacity={index % 2 ? .18 : .09} stroke={colour.input} strokeOpacity={.35} />)}</>}
    </OdePlot>
    <OdePlot label="The exact state response before, during and after the pulse"
      xDomain={[0, horizon]} yDomain={[0, 1.8]} xLabel="physical time t" yLabel="state y(t), y₀=0"
      series={[{ points: odeSamples(0, horizon, time => scalarPulse(time, height, start).contribution) },
        ...(comparison ? [{ points: odeSamples(0, horizon, time => scalarPulse(time, height, 1).contribution), colour: colour.comparison, dashed: true }] : [])]} />
    <OdeTable label={`Each cyan interval contributes its exact integral at ${T}; the drawn rectangles show input, not a quadrature approximation`}
      columns={['Input interval', 'Age of its right end', `Exact contribution at ${T}`]}
      rows={[...selected.slabs.map(slab => [`[${f(slab.left, 2)}, ${f(slab.right, 2)}]`, f(horizon - slab.right, 2), f(slab.contribution)]),
        ['Sum of five contributions', 'initial contribution 0', f(selected.contribution)],
        ...(comparison ? [['rose pulse starting at 1', 'same height and width', f(scalarPulse(horizon, height, 1).contribution)]] : [])]} />
  </>;
}

export function SeparateInputIntervals() {
  return <OdeFigure id="E42" caption="One horizon, t=1. The cyan input is 2 on [0, 0.5] and 0 afterwards; the shaded strips split it into five held intervals, and the amber curve is the state. At 0.5 the response is 2(1−e⁻⁰·⁵); at 1 it is that accumulated response multiplied by e⁻⁰·⁵. The later zero-input interval adds 0 while evolving what is already stored.">
    <PulseDrawing horizon={1} />
    <OdeTable label="Two held intervals, evaluated at t=1" columns={['Term', 'Value']}
      rows={[
        ['initial response', 0], ['first interval [0, 0.5] contribution', f(2 * (Math.exp(-.5) - Math.exp(-1)))],
        ['second interval [0.5, 1] contribution', 0], ['total y(1)', f(scalarPulse(1).contribution)],
        ['state at switching time y(0.5)', f(scalarPulse(.5).contribution)],
      ]} />
  </OdeFigure>;
}

export function ResonantAccumulation() {
  const time = Math.PI / 4, position = time * Math.sin(2 * time) / 4;
  const velocity = Math.sin(2 * time) / 4 + time * Math.cos(2 * time) / 2;
  return <OdeFigure id="E43" caption="A mass of 1 and spring stiffness 4 have angular frequency 2. The amber displacement grows inside the grey dashed envelope ±t/4 while the cyan force repeats at that frequency. The input cos(2t) repeats at that frequency. With zero initial position and velocity, q=t sin(2t)/4 has the growing envelope ±t/4. This undamped displacement example does not locate every damped response peak.">
    <SpringObject position={position} velocity={velocity} damping={0} />
    <OdePlot label="Matched force cycles and the resulting accumulating displacement"
      xDomain={[0, 8]} yDomain={[-2.2, 2.2]} xLabel="physical time t" yLabel="displacement q (m)"
      references={[{ value: 0 }]} series={[
        { points: odeSamples(0, 8, t => t * Math.sin(2 * t) / 4, 200) },
        { points: [[0, 0], [8, 2]], colour: '#888', dashed: true },
        { points: [[0, 0], [8, -2]], colour: '#888', dashed: true },
      ]} />
    <OdePlot label="The actual forcing frequency and phase" xDomain={[0, 8]} yDomain={[-1.2, 1.2]}
      xLabel="physical time t" yLabel="force cos(2t) (N)"
      series={[{ points: odeSamples(0, 8, t => Math.cos(2 * t), 200), colour: colour.input }]} />
    <OdePlot label="The resonantly driven spring follows an expanding phase path"
      xDomain={[-2.5, 2.5]} yDomain={[-4.5, 4.5]} xLabel="position q (m)" yLabel="velocity v (m/time)"
      series={[{ points: odeSamples(0, 8, t => t).map(([t]) => [t * Math.sin(2 * t) / 4, Math.sin(2 * t) / 4 + t * Math.cos(2 * t) / 2]) }]} />
  </OdeFigure>;
}

export function PulseTimingLab() {
  const [height, setHeight] = useState(2), [start, setStart] = useState(0);
  return <FlowLab id="ode-E44" label="Earlier and later held inputs age differently before T=2">
    <OdeFigure id="E44"><PulseDrawing height={height} start={start} comparison /></OdeFigure>
    <FlowControls>
      <FlowSlider name="Pulse height" value={height} min={0} max={4} step={.25} onChange={setHeight} />
      <FlowSlider name="Pulse start" value={start} min={0} max={1.5} step={.1} onChange={setStart} />
      <button type="button" onClick={() => { setHeight(2); setStart(0); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Width stays 0.5 and T stays 2. Cyan is the selected pulse and amber its state; rose dashed is the same-height pulse starting at 1 and its state. A zero-height pulse has zero contribution throughout.</FlowReadout>
  </FlowLab>;
}

export function AugmentedHeldInput() {
  return <OdeFigure id="E45" caption="For x′=u with u held constant, extend the state to (x, u): amber is the stored state and cyan the held input, which feeds the state while staying fixed itself. The augmented generator is [0,1; 0,0], so its finite transition over h=0.5 is [1,0.5; 0,1] and acts on both coordinates. The upper-right 0.5 is the integrated input map Γ, even though A=0 has no inverse.">
    <OdeScene label="Stored position receives a held input while the input coordinate stays fixed" width={440} height={265}>
      <rect x={20} y={70} width={150} height={120} fill={colour.state} fillOpacity={.1} stroke={colour.state} />
      <OdeLabel x={95} y={118} anchor="middle">state x</OdeLabel>
      <OdeLabel x={95} y={156} anchor="middle" colour={colour.state}>0 → 1</OdeLabel>
      <rect x={270} y={70} width={150} height={120} fill={colour.input} fillOpacity={.1} stroke={colour.input} />
      <OdeLabel x={345} y={118} anchor="middle">held input u</OdeLabel>
      <OdeLabel x={345} y={156} anchor="middle" colour={colour.input}>2 → 2</OdeLabel>
      <OdeArrow x1={262} y1={105} x2={178} y2={105} colour={colour.input} />
      <OdeLabel x={220} y={58} anchor="middle">x′=u=2</OdeLabel>
      <OdeLabel x={20} y={230}>Over h=0.5: Γu=0.5×2=1; u′=0.</OdeLabel>
    </OdeScene>
    <OdeTable label="Actual augmented matrix entries" columns={['Block', 'Generator', 'Finite transition']}
      rows={[['state-to-state', 'A=0', 'Φ=1'], ['input-to-state', 'B=1', 'Γ=0.5'], ['state-to-input', 0, 0], ['input-to-input', 0, 1]]} />
  </OdeFigure>;
}

export function HeldAccelerationAreas() {
  return <OdeFigure id="E46" caption="For q′=v and v′=u, hold u=2 over h=0.5 from (q,v)=(0,0). Integrating the cyan acceleration gives v=1; integrating the growing violet velocity gives q=0.25. The exact input map is Γ=(h²/2, h)=(0.125, 0.5).">
    <OdePlot label="Acceleration is a rectangle whose integral is the velocity increment"
      xDomain={[0, .5]} yDomain={[0, 2.5]} xLabel="elapsed time" yLabel="acceleration u (m/time²)"
      series={[{ points: [[0, 2], [.5, 2]], colour: colour.input }]}>
      {({ x, y }) => <><rect x={x(0)} y={y(2)} width={x(.5) - x(0)} height={y(0) - y(2)} fill={colour.input} fillOpacity={.12} />
        <OdeLabel x={x(.25)} y={y(1)} anchor="middle">area 2×0.5=1</OdeLabel></>}
    </OdePlot>
    <OdePlot label="Velocity grows linearly so its integral is a triangular displacement"
      xDomain={[0, .5]} yDomain={[0, 1.25]} xLabel="elapsed time" yLabel="velocity v (m/time)"
      series={[{ points: [[0, 0], [.5, 1]], colour: colour.second }]}>
      {({ x, y }) => <><polygon points={`${x(0)},${y(0)} ${x(.5)},${y(1)} ${x(.5)},${y(0)}`} fill={colour.second} fillOpacity={.12} />
        <OdeLabel x={x(.35)} y={y(.25)} anchor="middle">area 0.25</OdeLabel></>}
    </OdePlot>
    <OdeTable label="Both coordinates receive the same held input through different integrals"
      columns={['Object', 'Exact value']} rows={[
        ['Φ', '[1, 0.5; 0, 1]'], ['Γ', '(0.125, 0.5)'], ['Γ×u', '(0.25, 1)'], ['final (q, v)', '(0.25, 1)'],
      ]} />
  </OdeFigure>;
}
