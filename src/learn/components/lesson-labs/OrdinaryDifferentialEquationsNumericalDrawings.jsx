import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { odeStep, numericalCooling, integrateScalar } from '../../data/ordinary-differential-equations-models.js';
import { OdeFigure, OdeScene, OdePlot, OdeLabel, OdeArrow, OdeTable,
  odeSamples, odeFormat as f, odeColours as colour } from './OrdinaryDifferentialEquationsReadingPrimitives.jsx';

const methods = [['euler', 'Euler'], ['midpoint', 'Explicit midpoint'], ['rk4', 'Classical RK4']];
const coefficients = (first, second) => {
  const values = [first, second, 0];
  for (let n = 1; n <= 13; n += 1) values[n + 2] = values[n - 1] / ((n + 2) * (n + 1));
  return values;
};

const subscript = number => String(number).replace(/\d/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);

function SeriesChain({ title, first, identity, values }) {
  return <OdeScene label={title} width={440} height={130}>
    <OdeLabel x={10} y={18} colour={identity}>{title}</OdeLabel>
    {[0, 1, 2, 3].map(index => {
      const degree = first + 3 * index, x = 45 + index * 115, y = 62;
      return <g key={degree}>
        <circle cx={x} cy={y} r={24} stroke={identity} fill="none" />
        <OdeLabel x={x} y={y + 5} anchor="middle">a{subscript(degree)}</OdeLabel>
        <OdeLabel x={x} y={y + 50} anchor="middle">{values[index]}</OdeLabel>
        {index < 3 && <><OdeArrow x1={x + 28} y1={y} x2={x + 87} y2={y} colour={identity} />
          <OdeLabel x={x + 57} y={y - 10} anchor="middle">÷{(degree + 3) * (degree + 2)}</OdeLabel></>}
      </g>;
    })}
  </OdeScene>;
}

export function OrdinarySeriesChains() {
  const branches = [coefficients(1, 0), coefficients(0, 1)];
  return <OdeFigure id="E51" caption="For y″=ty, matching powers links each coefficient to the one three positions earlier, dividing by the number shown on each arrow. The two independent initial seeds create two separate nonzero chains: amber from a₀=1, violet from a₁=1; a₂=0 seeds a third chain that stays zero. Below, the plotted degree-15 polynomials are truncations of the two infinite solutions.">
    <SeriesChain title="seed (a₀, a₁) = (1, 0)" first={0} identity={colour.state} values={['1', '1/6', '1/180', '1/12960']} />
    <SeriesChain title="seed (a₀, a₁) = (0, 1)" first={1} identity={colour.second} values={['1', '1/12', '1/504', '1/45360']} />
    <OdePlot label="The two actual degree-15 truncated basis functions"
      xDomain={[0, 1]} yDomain={[0, 1.4]} xLabel="t" yLabel="polynomial state"
      series={branches.map((values, index) => ({ points: odeSamples(0, 1, t => values.reduce((sum, value, degree) => sum + value * t ** degree, 0)), colour: index ? colour.second : colour.state }))} />
  </OdeFigure>;
}

const significant = value => {
  if (value === 0) return '0';
  const sign = value < 0 ? '−' : '+';
  const size = Math.abs(value);
  if (size < 1e-3) {
    const [mantissa, exponent] = size.toExponential(1).split('e');
    return `${sign}${mantissa} × 10${String(Number(exponent)).replace('-', '⁻').replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit])}`;
  }
  return `${sign}${Number(size.toPrecision(2))}`;
};

// A zoom on the last 0.1 minute: the exact endpoint and every method's endpoint at the same width.
function EndpointInset({ method, step }) {
  const rate = (_time, state) => -.2 * state;
  const exactEnd = 40 * Math.exp(-.2 * step);
  const ends = methods.map(([id, name]) => ({ id, name: id === 'midpoint' ? 'midpoint' : id === 'rk4' ? 'RK4' : name, value: odeStep(id, rate, 0, 40, step).state }));
  const range = Math.max(.25, 1.3 * Math.max(...ends.map(end => Math.abs(end.value - exactEnd))));
  const start = Math.max(0, step - .1);
  return <OdePlot label="Zoom on the end of the step: exact endpoint and each method's endpoint"
    xDomain={[start, step]} yDomain={[exactEnd - range, exactEnd + range]} height={300} margin={{ right: 200 }}
    xLabel={`last ${f(step - start)} min of the step`} yLabel="state near the endpoint (K)"
    series={[{ points: odeSamples(start, step, t => 40 * Math.exp(-.2 * t), 20), colour: '#bbb' }]}>
    {({ x, y, right, top, bottom }) => {
      const sorted = [...ends, { id: 'exact', name: 'exact', value: exactEnd }].sort((a, b) => b.value - a.value);
      let previous = -Infinity;
      const rows = sorted.map(end => {
        const wanted = Math.min(bottom - 4, Math.max(top + 30, y(end.value) + 5));
        const at = Math.max(wanted, previous + 20);
        previous = at;
        return { ...end, at };
      });
      const shift = Math.max(0, previous - (bottom - 4));
      const selected = ends.find(end => end.id === method);
      return <>
        <line x1={x(step) - 7} x2={x(step) - 7} y1={y(exactEnd)} y2={y(selected.value)} stroke={colour.comparison} strokeWidth={4} />
        <circle cx={x(step)} cy={y(exactEnd)} r={7} fill="none" stroke="#eee" strokeWidth={2} />
        {rows.map(row => <g key={row.id}>
          {row.id !== 'exact' && <circle cx={x(step)} cy={y(row.value)} r={row.id === method ? 6 : 4} fill={row.id === method ? colour.state : '#bbb'} />}
          <line x1={x(step) + 8} y1={y(row.value)} x2={right + 10} y2={row.at - shift - 5} stroke="#666" />
          <OdeLabel x={right + 14} y={row.at - shift} colour={row.id === method ? colour.state : row.id === 'exact' ? '#eee' : '#bbb'}>{row.id === 'exact' ? `exact ${f(exactEnd)}` : `${row.name} ${significant(row.value - exactEnd)}`}</OdeLabel>
        </g>)}
      </>;
    }}
  </OdePlot>;
}

function StageDrawing({ method = 'rk4', step = .5 }) {
  const result = odeStep(method, (_time, state) => -.2 * state, 0, 40, step);
  const weights = method === 'rk4' ? [1 / 6, 2 / 6, 2 / 6, 1 / 6] : method === 'midpoint' ? [0, 1] : [1];
  return <>
    <OdePlot label="Trial stage states, their actual slopes and the one accepted endpoint"
      xDomain={[0, 1.5]} yDomain={[26, 42]} xLabel="elapsed time (min)" yLabel="temperature excess (K)"
      series={[{ points: odeSamples(0, 1.5, t => 40 * Math.exp(-.2 * t)), colour: '#bbb' },
        { points: [[0, 40], [step, result.state]], colour: colour.state, dashed: true, dots: true }]}>
      {({ x, y }) => <>
        {result.stages.map((stage, index) => <g key={index}>
          <circle cx={x(stage.time)} cy={y(stage.state)} r={5} fill={colour.input} />
          <OdeArrow x1={x(stage.time)} y1={y(stage.state)} x2={x(stage.time + .07)} y2={y(stage.state + stage.slope * .07)} colour={colour.input} />
        </g>)}
        <circle cx={x(step)} cy={y(result.state)} r={6} fill={colour.state} stroke="#eee" />
      </>}
    </OdePlot>
    <p className="ode-diagram-key">Grey is the exact solution. Cyan points probe rates; cyan arrows use the same 0.07-minute width. Amber is the single accepted endpoint and its secant from the start. Stage coordinates that coincide retain separate table rows. The zoom below shows the last 0.1 minute: the white ring is the exact endpoint, the amber dot this method’s endpoint with its rose gap, and grey dots the other two methods at the same width.</p>
    <EndpointInset method={method} step={step} />
    <OdeScene label="Actual weighted slope contributions to the single accepted average" width={440} height={300}>
      <OdeLabel x={20} y={26}>Width is weight; height is |stage slope|.</OdeLabel>
      <line x1={40} y1={220} x2={400} y2={220} stroke="#888" />
      {result.stages.map((stage, index) => {
        const left = 40 + 360 * weights.slice(0, index).reduce((sum, weight) => sum + weight, 0);
        return weights[index] === 0 ? null : <g key={index}>
          <rect x={left} y={220 - Math.min(170, Math.abs(stage.slope) * 20)} width={360 * weights[index]}
            height={Math.min(170, Math.abs(stage.slope) * 20)} fill={colour.input} fillOpacity={index % 2 ? .22 : .12} stroke={colour.input} />
          <OdeLabel x={left + 180 * weights[index]} y={245} anchor="middle">k{'₁₂₃₄'[index]}</OdeLabel>
        </g>;
      })}
      <OdeLabel x={20} y={288}>weighted average {f(result.average)} K/min</OdeLabel>
    </OdeScene>
    <OdeTable label="Actual stage times, states, slopes and weights in the accepted average"
      columns={['Stage', 'Time', 'Trial state', 'Slope (K/min)', 'Weight']}
      rows={result.stages.map((stage, index) => [`k${'₁₂₃₄'[index]}`, f(stage.time), f(stage.state), f(stage.slope), f(weights[index])])} />
    <OdeTable label="The weighted rate produces exactly one full step"
      columns={['Result', 'Value']} rows={[
        ['weighted slope', f(result.average)], ['accepted time', f(step)], ['accepted state', f(result.state)],
        ['exact state at that same time', f(40 * Math.exp(-.2 * step))],
        ['local state defect: accepted minus exact', f(result.state - 40 * Math.exp(-.2 * step), 9)],
      ]} />
  </>;
}

export function EulerRateRectangle() {
  return <OdeFigure id="E52" caption="The first rate −8 is held across 0.5 minute, producing change −4 and endpoint 36. The exact curve reaches 36.193497 at that same time; the zoom shows the 0.19 K gap that the full-height axis hides. This is one exact-start Euler step.">
    <StageDrawing method="euler" />
    <OdePlot label="Euler replaces the changing rate by a constant rate rectangle"
      xDomain={[0, .5]} yDomain={[-9, 0]} xLabel="elapsed time (min)" yLabel="rate (K/min)"
      series={[{ points: [[0, -8], [.5, -8]], colour: colour.input },
        { points: odeSamples(0, .5, t => -8 * Math.exp(-.2 * t)), colour: '#bbb' }]}>
      {({ x, y }) => <><rect x={x(0)} y={y(0)} width={x(.5) - x(0)} height={y(-8) - y(0)} fill={colour.input} fillOpacity={.12} />
        <OdeLabel x={x(.25)} y={y(-4)} anchor="middle">signed change −4 K</OdeLabel></>}
    </OdePlot>
  </OdeFigure>;
}

export function MidpointRateProbe() {
  return <OdeFigure id="E53" caption="The Euler half-step predicts 38 at 0.25 minute. Its rate −7.6, used across the full 0.5 minute, gives 36.2; the zoom shows that it overshoots the exact 36.193497 by only 0.0065 K, while Euler undershoots by 0.19 K. The cyan midpoint is a rate probe rather than an accepted intermediate step.">
    <StageDrawing method="midpoint" />
  </OdeFigure>;
}

export function NumericalStageLab() {
  const [method, setMethod] = useState('rk4'), [step, setStep] = useState(.5);
  return <FlowLab id="ode-E54" label="Which rate probes contribute to one accepted step?">
    <OdeFigure id="E54"><StageDrawing method={method} step={step} /></OdeFigure>
    <FlowControls>
      <FlowChoice label="Method" options={methods} value={method} onChange={setMethod} />
      <FlowSlider name="Step width (min)" value={step} min={.1} max={1.5} step={.05} onChange={setStep} />
      <button type="button" onClick={() => { setMethod('rk4'); setStep(.5); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Initial state 40 and rate constant 0.2 stay fixed. The zoom widens its scale when a gap exceeds 0.25 K. Each method uses its own stage weights; four probes are not four accepted time steps.</FlowReadout>
  </FlowLab>;
}

export function PropagatedNumericalDefects() {
  const step = .5, factor = 1 - .2 * step;
  const states = Array.from({ length: 5 }, (_, index) => 40 * factor ** index);
  const exact = index => 40 * Math.exp(-.2 * step * index);
  const defect = index => factor * exact(index) - exact(index + 1);
  return <OdeFigure id="E55" caption="Amber dots are accepted states (and, below, their accumulated signed errors eₙ); cyan dots are the exact-start one-step defects dₙ; grey is the exact solution. For this cooling equation the signed error obeys eₙ₊₁=0.9eₙ+dₙ, where dₙ is the exact-start one-step defect. The dynamics contract inherited error here. A general Lipschitz bound can be looser than this actual propagation.">
    <OdePlot label="The first step starts exactly, while later steps start from accumulated numerical states"
      xDomain={[0, 2]} yDomain={[24, 42]} xLabel="physical time (min)" yLabel="state (K)"
      series={[{ points: odeSamples(0, 2, t => 40 * Math.exp(-.2 * t)), colour: '#bbb' },
        { points: states.map((state, index) => [index * step, state]), dots: true }]} />
    <OdePlot label="Accumulated accepted-state error differs from each exact-start local defect"
      xDomain={[0, 4]} yDomain={[-.7, .1]} xLabel="accepted step index n (h=0.5)" yLabel="signed error (K)"
      references={[{ value: 0 }]} series={[
        { points: states.map((state, index) => [index, state - exact(index)]), dots: true },
        { points: states.slice(1).map((_state, index) => [index + 1, defect(index)]), colour: colour.input, dots: true },
      ]} />
    <OdeTable label="Each existing error is propagated before the new defect is added"
      columns={['Step n→n+1', '0.9eₙ', 'Exact-start defect dₙ', 'Sum = actual eₙ₊₁']}
      rows={states.slice(0, -1).map((state, index) => [index, f(factor * (state - exact(index))), f(defect(index)), f(states[index + 1] - exact(index + 1))])} />
  </OdeFigure>;
}

function HistoryDrawing({ method = 'euler', step = 1, refinement = true }) {
  const coarse = numericalCooling(method, step), fine = numericalCooling(method, step / 2);
  return <>
    <OdePlot label="All accepted states share the same physical horizon and initial condition"
      xDomain={[0, 5]} yDomain={[12, 42]} xLabel="physical time (min)" yLabel="temperature excess (K)"
      series={[{ points: odeSamples(0, 5, t => 40 * Math.exp(-.2 * t)), colour: '#bbb' },
        { points: coarse.history.map(row => [row.time, row.state]), dots: true },
        ...(refinement ? [{ points: fine.history.map(row => [row.time, row.state]), colour: colour.comparison, dots: true, dashed: true }] : [])]} />
    <OdeTable label="Actual attained horizons, work and final signed errors"
      columns={['Run', 'Steps', 'Final time', 'Final state', 'Signed error', 'Status']}
      rows={[['h', coarse.steps, f(coarse.endTime), f(coarse.history.at(-1).state), f(coarse.signedError, 9), coarse.status],
        ...(refinement ? [['h/2', fine.steps, f(fine.endTime), f(fine.history.at(-1).state), f(fine.signedError, 9), fine.status]] : [])]} />
    {refinement && <p>Absolute error ratio |error(h)|/|error(h/2)|: {fine.signedError === 0 ? 'not defined (the denominator is zero)' : f(Math.abs(coarse.signedError / fine.signedError))}.</p>}
    <OdeTable label="Every accepted coarse state, including the shortened final step" tall
      columns={['Index', 'Time', 'Actual step', 'Accepted state', 'Exact state at this time']}
      rows={coarse.history.map((row, index) => [index, f(row.time), index ? f(row.step) : 'initial', f(row.state), f(40 * Math.exp(-.2 * row.time))])} />
  </>;
}

export function CommonHorizonSteps() {
  const stopped = integrateScalar({ method: 'euler', derivative: (_time, state) => -.2 * state,
    initial: 40, endTime: 5, step: .7, maximumSteps: 3 });
  return <OdeFigure id="E56" caption="Width 0.7 advances seven full steps to 4.9, then a final 0.1 step to T=5 (amber ticks). The rose dots below are a run stopped by a three-step budget. The exact final reference is 40/e. A budget-stopped run reports its attained time separately; it cannot substitute that point for the requested horizon.">
    <OdeScene label="The common endpoint requires a shortened last interval" width={440} height={175}>
      <line x1={30} y1={85} x2={410} y2={85} stroke="#888" />
      {Array.from({ length: 9 }, (_, index) => Math.min(index * .7, 5)).map((time, index) => <g key={index}>
        <line x1={30 + 76 * time} y1={65} x2={30 + 76 * time} y2={105} stroke={colour.state} />
        <OdeLabel x={30 + 76 * time} y={index % 2 ? 130 : 50} anchor="middle">{f(time, 2)}</OdeLabel>
      </g>)}
      <OdeLabel x={30} y={168}>7 × 0.7, then 0.1: total time 5</OdeLabel>
    </OdeScene>
    <HistoryDrawing step={.7} refinement={false} />
    <OdePlot label="A three-step budget stops at the actual attained time, with no invented continuation"
      xDomain={[0, 5]} yDomain={[12, 42]} xLabel="requested physical time (min)" yLabel="budget-limited state (K)"
      series={[{ points: stopped.history.map(row => [row.time, row.state]), colour: colour.comparison, dots: true }]} />
    <p>Three-step budget: attained time {f(stopped.endTime)}; {stopped.status}. This is separate from the complete-horizon run above.</p>
  </OdeFigure>;
}

export function NumericalRefinementLab() {
  const [method, setMethod] = useState('euler'), [step, setStep] = useState(1);
  return <FlowLab id="ode-E57" label="Compare two step widths over the same complete cooling interval">
    <OdeFigure id="E57"><HistoryDrawing method={method} step={step} /></OdeFigure>
    <FlowControls>
      <FlowChoice label="Method" options={methods} value={method} onChange={setMethod} />
      <FlowSlider name="Coarse width h (min)" value={step} min={.1} max={1.5} step={.05} onChange={setStep} />
      <button type="button" onClick={() => { setMethod('euler'); setStep(1); }}>Reset</button>
    </FlowControls>
    <FlowReadout>Amber uses h and rose dashed uses h/2; grey is the exact solution. Both runs start at 40, use rate .2 and finish at 5. Error ratios describe this example and do not replace convergence assumptions.</FlowReadout>
  </FlowLab>;
}
