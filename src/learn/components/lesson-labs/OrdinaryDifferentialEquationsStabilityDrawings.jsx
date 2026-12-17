import { useId, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { linearSystemState } from '../../data/ordinary-differential-equations-models.js';
import { CoupledCompartments } from './OrdinaryDifferentialEquationsLinearDrawings.jsx';
import {
  OdeFigure, OdeScene, OdePanels, OdePlot, OdeLabel, OdeArrow, OdeTable,
  odeSamples, odeClipRuns, odeFormat as f, odeColours as colour,
} from './OrdinaryDifferentialEquationsReadingPrimitives.jsx';

const norm = vector => Math.hypot(...vector);
const vectorText = vector => `(${vector.map(value => f(value, 4)).join(', ')})`;

const pale = '#ded5bf';

// One phase portrait on the square [−2, 2]²: about twelve exact trajectories with a direction
// arrowhead each, real eigenlines as pale solid lines, and the eigenvalues named.
function PhasePortrait({ title, eigenvalues, verdict, matrix, starts, duration, eigenlines = [], circles = [] }) {
  const clipId = useId();
  const X = value => 150 + value * 62, Y = value => 196 - value * 62;
  const inBox = ([a, b]) => Math.abs(a) <= 2.05 && Math.abs(b) <= 2.05;
  const paths = [
    ...starts.map(start => odeSamples(0, duration(start), t => t, 160).map(([t]) => linearSystemState(matrix, start, t).state)),
    ...circles.map(radius => odeSamples(0, 2 * Math.PI, t => t, 120).map(([t]) => [radius * Math.cos(t), radius * Math.sin(t)])),
  ];
  return <OdeScene label={`${title}: ${eigenvalues}`} width={300} height={376}>
    <OdeLabel x={10} y={22}>{title}</OdeLabel>
    <OdeLabel x={10} y={42} colour="#bbb">{eigenvalues}</OdeLabel>
    <defs><clipPath id={clipId}><rect x={X(-2)} y={Y(2)} width={X(2) - X(-2)} height={Y(-2) - Y(2)} /></clipPath></defs>
    <rect x={X(-2)} y={Y(2)} width={X(2) - X(-2)} height={Y(-2) - Y(2)} fill="none" stroke="#333" />
    <line x1={X(-2)} x2={X(2)} y1={Y(0)} y2={Y(0)} stroke="#555" />
    <line x1={X(0)} x2={X(0)} y1={Y(-2)} y2={Y(2)} stroke="#555" />
    {eigenlines.map(([a, b], index) => <line key={index} x1={X(-2 * a)} y1={Y(-2 * b)} x2={X(2 * a)} y2={Y(2 * b)}
      stroke={pale} strokeWidth={3} strokeOpacity={.55} clipPath={`url(#${clipId})`} />)}
    <g clipPath={`url(#${clipId})`}>
      {paths.flatMap((points, index) => odeClipRuns(points.map(([a, b]) => [X(a), Y(b)]),
        { left: X(-2), right: X(2), top: Y(2), bottom: Y(-2) }).map((run, part) => <polyline key={`${index}/${part}`}
        points={run.map(point => point.join(',')).join(' ')} fill="none" stroke={colour.state} strokeWidth={1.6} />))}
    </g>
    {paths.map((points, index) => {
      const visible = points.map((point, at) => [point, at]).filter(([point]) => inBox(point));
      if (visible.length < 4) return null;
      // The arrowhead sits halfway along the drawn length, not halfway through the samples.
      const lengths = visible.map((_, k) => k ? Math.hypot(X(visible[k][0][0]) - X(visible[k - 1][0][0]), Y(visible[k][0][1]) - Y(visible[k - 1][0][1])) : 0);
      const total = lengths.reduce((sum, value) => sum + value, 0);
      let run = 0, middle = 0;
      while (middle < visible.length - 1 && run + lengths[middle + 1] < total / 2) { middle += 1; run += lengths[middle]; }
      const [[a, b], at] = visible[middle];
      const next = points[Math.min(at + 2, points.length - 1)];
      const angle = Math.atan2(Y(next[1]) - Y(b), X(next[0]) - X(a));
      const tip = [X(a) + 5 * Math.cos(angle), Y(b) + 5 * Math.sin(angle)];
      const head = [[tip[0], tip[1]], [tip[0] - 9 * Math.cos(angle - .45), tip[1] - 9 * Math.sin(angle - .45)],
        [tip[0] - 9 * Math.cos(angle + .45), tip[1] - 9 * Math.sin(angle + .45)]];
      return <polygon key={index} points={head.map(point => point.join(',')).join(' ')} fill={colour.state} />;
    })}
    <OdeLabel x={X(2) + 5} y={Y(0) + 5} colour="#bbb">x₁</OdeLabel>
    <OdeLabel x={X(0)} y={Y(2) - 7} anchor="middle" colour="#bbb">x₂</OdeLabel>
    <OdeLabel x={X(-2)} y={Y(-2) + 22} colour="#bbb">−2</OdeLabel>
    <OdeLabel x={X(2)} y={Y(-2) + 22} anchor="end" colour="#bbb">2</OdeLabel>
    <OdeLabel x={10} y={366}>{verdict}</OdeLabel>
  </OdeScene>;
}

export function StabilityPortraits() {
  const ring = Array.from({ length: 12 }, (_, index) => {
    const angle = (index + .5) * Math.PI / 6;
    return [2.6 * Math.cos(angle), 2.6 * Math.sin(angle)];
  });
  const saddleStarts = [.12, .5, 1.3].flatMap(c => [[2.4, c / 2.4], [-2.4, c / 2.4], [2.4, -c / 2.4], [-2.4, -c / 2.4]]);
  const shearStarts = [.35, .75, 1.15, 1.55, 1.9].flatMap(level => [[-2.4, level], [2.4, -level]]);
  return <OdeFigure id="E36" caption="Four constant 2×2 systems on the same square −2 ≤ x₁, x₂ ≤ 2. Amber curves are exact trajectories with an arrowhead showing the direction of time; pale solid lines are the real eigenlines. Stable node diag(−1,−2): every path decays and bends into the slow e₁ line. Saddle diag(−1,1): paths come in along e₁ and leave along e₂. Centre, the rotation [0,−1; 1,0]: closed circles, bounded but not decaying. Jordan block [0,1; 0,0]: the x₁ axis is fixed, while every other point slides along its horizontal line, right above the axis and left below, so its distance grows without bound.">
    <OdePanels>
      <PhasePortrait title="stable node" eigenvalues="λ = −1, −2" verdict="asymptotically stable"
        matrix={[[-1, 0], [0, -2]]} starts={ring} duration={() => 6} eigenlines={[[1, 0], [0, 1]]} />
      <PhasePortrait title="saddle" eigenvalues="λ = −1 and 1" verdict="unstable"
        matrix={[[-1, 0], [0, 1]]} starts={saddleStarts} duration={() => 6} eigenlines={[[1, 0], [0, 1]]} />
      <PhasePortrait title="centre (rotation)" eigenvalues="λ = ±i, semisimple" verdict="bounded, not decaying"
        matrix={[[0, -1], [1, 0]]} starts={[]} duration={() => 0} circles={[.45, .9, 1.35, 1.8]} />
      <PhasePortrait title="Jordan block at 0" eigenvalues="λ = 0, 0; one eigenvector" verdict="unstable: linear growth"
        matrix={[[0, 1], [0, 0]]} starts={shearStarts} duration={start => 5 / Math.abs(start[1])} eigenlines={[[1, 0]]} />
    </OdePanels>
    <OdeTable label="Conditions apply to every initial state, beyond the illustrated window"
      columns={['Example', 'Relevant structure', 'Long-time statement']}
      rows={[
        ['diagonal(−1,−2)', 'both real parts negative', 'all states tend to 0'],
        ['diagonal(−1,1)', 'a positive real part', 'some states grow'],
        ['rotation', 'imaginary-axis modes semisimple', 'bounded, not decaying'],
        ['nilpotent shear', 'nontrivial Jordan block at 0', 'linear growth exists'],
      ]} />
  </OdeFigure>;
}

export function HiddenGrowingMode() {
  const matrix = [[-1, 0], [0, 1]];
  return <OdeFigure id="E37" caption="The amber start (1, 0) contains no growing component. The nearby rose start (1, 0.01) does; the violet arrow marks the growing e₂ direction. Their first coordinates agree, so observing only that coordinate hides the unstable mode.">
    <OdePlot label="One stable-direction trajectory and a nearby trajectory containing the growing mode"
      xDomain={[-.1, 1.6]} yDomain={[-.1, 1.6]} height={640}
      xLabel="first coordinate x₁" yLabel="second coordinate x₂"
      series={[[1, 0], [1, .01]].map((initial, index) => ({
        points: odeSamples(0, 5, t => t).map(([t]) => linearSystemState(matrix, initial, t).state),
        colour: index ? colour.comparison : colour.state,
      }))}>
      {({ x, y }) => <>
        <OdeArrow x1={x(.85)} y1={y(0)} x2={x(.25)} y2={y(0)} colour={colour.state} />
        <OdeArrow x1={x(0)} y1={y(.25)} x2={x(0)} y2={y(1.3)} colour={colour.second} />
        <OdeLabel x={x(.4)} y={y(.25)}>decaying e₁ direction</OdeLabel>
        <OdeLabel x={x(.15)} y={y(1.3)} colour={colour.second}>growing e₂ direction</OdeLabel>
      </>}
    </OdePlot>
    <OdeTable label="A small initial component becomes a different full state at t=5"
      columns={['Initial', 'x₁(5)', 'x₂(5)']}
      rows={[[vectorText([1, 0]), f(Math.exp(-5)), 0], [vectorText([1, .01]), f(Math.exp(-5)), f(.01 * Math.exp(5))]]} />
  </OdeFigure>;
}

export function StableTransientShape() {
  const matrix = [[-1, 4], [0, -1]], selected = linearSystemState(matrix, [0, 1], .5);
  const circle = odeSamples(0, 2 * Math.PI, angle => angle, 128).map(([angle]) => [Math.cos(angle), Math.sin(angle)]);
  const transformed = circle.map(initial => linearSystemState(matrix, initial, .5).state);
  return <OdeFigure id="E38" caption="The grey dashed unit circle is sheared and decayed into the cyan ellipse at t=0.5. Some images lie outside the original circle even though both eigenvalues are −1. The amber path eventually returns to zero; its Euclidean length need not decrease monotonically.">
    <OdePlot label="A stable sheared flow, its image of the unit circle and one exact trajectory"
      xDomain={[-1.8, 1.8]} yDomain={[-1.8, 1.8]} height={640}
      xLabel="coordinate x₁" yLabel="coordinate x₂"
      series={[
        { points: circle, colour: '#777', dashed: true },
        { points: transformed, colour: colour.input },
        { points: odeSamples(0, 3, t => t).map(([t]) => linearSystemState(matrix, [0, 1], t).state) },
        { points: [selected.state], dots: true, connect: false },
      ]}>
      {({ x, y }) => <>
        <line x1={x(selected.state[0])} y1={y(selected.state[1])} x2={x(.8)} y2={y(1.45)} stroke={colour.state} />
        <OdeLabel x={x(.8)} y={y(1.55)} anchor="end">t=0.5, norm={f(norm(selected.state), 4)}</OdeLabel>
      </>}
    </OdePlot>
    <OdeTable label="The same initial unit vector in the declared Euclidean norm"
      columns={['Time', 'State', 'Length']}
      rows={[0, .5, 1].map(time => { const state = linearSystemState(matrix, [0, 1], time).state; return [time, vectorText(state), f(norm(state))]; })} />
  </OdeFigure>;
}

function angleStart(angle) {
  if (angle === 0) return [1, 0];
  if (angle === 90) return [0, 1];
  if (angle === 180) return [-1, 0];
  return [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)];
}

export function TransientGainLab() {
  const [coupling, setCoupling] = useState(4);
  const [angle, setAngle] = useState(90);
  const [time, setTime] = useState(.5);
  const initial = angleStart(angle), matrix = [[-1, coupling], [0, -1]];
  const coupled = linearSystemState(matrix, initial, time);
  const uncoupled = linearSystemState([[-1, 0], [0, -1]], initial, time);
  const length = norm(coupled.state);
  const lengthRate = coupled.state.reduce((sum, value, index) => sum + value * coupled.derivative[index], 0) / length;
  return <FlowLab id="ode-E39" label="A common initial direction reveals or removes transient gain">
    <OdeFigure id="E39">
      <OdePlot label="Matched coupled and uncoupled complete-state paths"
        xDomain={[-3, 3]} yDomain={[-3, 3]} height={640} xLabel="coordinate x₁" yLabel="coordinate x₂"
        series={[
          { points: odeSamples(0, 3, t => t).map(([t]) => linearSystemState(matrix, initial, t).state) },
          { points: odeSamples(0, 3, t => t).map(([t]) => linearSystemState([[-1, 0], [0, -1]], initial, t).state), colour: colour.comparison, dashed: true },
          { points: [coupled.state], dots: true, connect: false },
          { points: [uncoupled.state], dots: true, connect: false, colour: colour.comparison },
        ]} />
      <OdePlot label="Matched Euclidean lengths against the same physical time"
        xDomain={[0, 3]} yDomain={[0, 3]} xLabel="time" yLabel="Euclidean length"
        references={[{ value: 1, colour: '#777' }]}
        series={[
          { points: odeSamples(0, 3, t => norm(linearSystemState(matrix, initial, t).state)) },
          { points: odeSamples(0, 3, t => Math.exp(-t)), colour: colour.comparison, dashed: true },
        ]} />
      <OdeTable label="Matched initial data, current lengths and the coupled length rate"
        columns={['Initial unit vector', 'Time', 'Coupled length', 'b=0 length', 'Coupled length rate']}
        rows={[[vectorText(initial), time, f(length), f(norm(uncoupled.state)), f(lengthRate)]]} />
    </OdeFigure>
    <FlowControls>
      <FlowSlider name="Coupling b" value={coupling} min={0} max={6} step={.1} onChange={setCoupling} />
      <FlowSlider name="Initial angle θ (degrees)" value={angle} min={0} max={180} step={1} onChange={setAngle} />
      <FlowSlider name="Selected time" value={time} min={0} max={3} step={.05} onChange={setTime} />
      <button type="button" onClick={() => { setCoupling(4); setAngle(90); setTime(.5); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Amber uses coupling b; rose dashed uses b=0 with identical initial data and time. Both flows eventually decay. A positive current length rate describes this direction and norm, rather than all starts.</FlowReadout>
  </FlowLab>;
}

export function ConservedAmount() {
  const matrix = [[-1, 2], [1, -2]];
  const rows = [0, .25, .5, 1, 3].map(time => linearSystemState(matrix, [9, 0], time));
  return <OdeFigure id="E40" caption="The rates cancel in x₁+x₂ because (1,1)A=0. Below the compartments, the amber trajectory stays on the grey dashed same-total line and approaches the rose equilibrium (6,3). The same-total line remains fixed while transfers approach (6,3). At equilibrium both opposing transfers are 6, so net rates vanish without transfer stopping.">
    <CoupledCompartments first={6} second={3} />
    <OdePlot label="The complete trajectory remains on the conserved total 9 line"
      xDomain={[0, 10]} yDomain={[0, 10]} height={640}
      xLabel="amount x₁ (units)" yLabel="amount x₂ (units)"
      series={[
        { points: [[0, 9], [9, 0]], colour: '#777', dashed: true },
        { points: odeSamples(0, 3, t => t).map(([t]) => linearSystemState(matrix, [9, 0], t).state) },
        { points: [[6, 3]], dots: true, connect: false, colour: colour.comparison },
      ]}>
      {({ x, y }) => <>
        <OdeLabel x={x(.8)} y={y(8.8)}>x₁+x₂=9</OdeLabel>
        <OdeLabel x={x(5.4)} y={y(4)} colour={colour.comparison}>equilibrium (6,3)</OdeLabel>
      </>}
    </OdePlot>
    <OdeTable label="Literal evolving amounts preserve the same total"
      columns={['Time', 'x₁', 'x₂', 'Total']}
      rows={rows.map(row => [row.time, f(row.state[0]), f(row.state[1]), f(row.state[0] + row.state[1])])} />
  </OdeFigure>;
}
