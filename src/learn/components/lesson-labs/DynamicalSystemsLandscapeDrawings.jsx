import { useMemo } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import {
  DynArrow, DynFigure, DynKey, DynPlot, DynPoint, DynScene, DynText,
  createFamily, dynColours as c, dynNumber, dynSamples, useFamily,
} from './DynamicalSystemsReadingPrimitives.jsx';
import { CUBIC_FOLD, scalarFlowState } from '../../data/dynamical-systems-models.js';

const markerKind = stability => stability === 'attracting' ? 'filled'
  : stability === 'repelling' ? 'open' : 'half';

// A phase line: equilibria with their markers and arrows showing the sign of the rate.
function PhaseLine({ label, field, equilibria, xDomain, start, colour = c.first, height = 112, oneSide }) {
  const width = 440, left = 30, right = 410;
  const x = value => left + (value - xDomain[0]) / (xDomain[1] - xDomain[0]) * (right - left);
  const cuts = [xDomain[0], ...equilibria.map(e => e.value), xDomain[1]];
  return <DynScene label={label} width={width} height={height}>
    <line x1={left} x2={right} y1={40} y2={40} stroke={c.guide} />
    {cuts.slice(0, -1).map((low, index) => {
      const high = cuts[index + 1];
      if (high - low < 0.12) return null;
      const middle = (low + high) / 2;
      const sign = Math.sign(field(middle));
      if (sign === 0) return null;
      const from = sign > 0 ? x(low) + 10 : x(high) - 10;
      const to = sign > 0 ? x(high) - 12 : x(low) + 12;
      return <DynArrow key={index} x1={from} y1={40} x2={to} y2={40} colour={colour} width={2.4} />;
    })}
    {equilibria.map(e => <g key={e.value}>
      <DynPoint x={x(e.value)} y={40} kind={markerKind(e.stability)} side={oneSide?.(e) ?? 'left'} colour={c.text} />
      <DynText x={x(e.value)} y={70} anchor="middle" colour="#c8c5bf">{dynNumber(e.value, 3)}</DynText>
    </g>)}
    {start !== undefined && <g><DynPoint x={x(start)} y={40} kind="ring" colour={colour} r={6} />
      <DynText x={Math.min(right - 12, Math.max(left + 12, x(start)))} y={22} anchor="middle" colour={colour}>x₀</DynText></g>}
    <DynText x={right} y={height - 12} anchor="end" colour="#c8c5bf">state x</DynText>
  </DynScene>;
}

// The long-run limit from the phase line, not from a finite run: a start on an equilibrium
// stays there; otherwise the state moves in the direction of the rate to the next equilibrium.
function destination(state, field, x0) {
  const roots = state.equilibria.map(e => e.value);
  const at = roots.find(root => Math.abs(root - x0) < 1e-12);
  if (at !== undefined || field(x0) === 0) return at ?? x0;
  return field(x0) > 0 ? Math.min(...roots.filter(root => root > x0)) : Math.max(...roots.filter(root => root < x0));
}

// ---------- L1 pitchfork family, shared by D09 and D10 ----------
const pitchfork = createFamily({ a: 1, x0: 0.2 });
const PARAMETERS = [[-1, '−1'], [0, '0'], [0.25, '0.25'], [1, '1']];

function PitchforkControls() {
  const s = useFamily(pitchfork);
  return <FlowControls>
    <FlowChoice label="parameter a" options={PARAMETERS} value={s.a} onChange={a => pitchfork.set({ a })} />
    <FlowSlider name="initial x₀" value={s.x0} min={-1.8} max={1.8} step={0.1} onChange={x0 => pitchfork.set({ x0 })} />
    <button type="button" onClick={pitchfork.reset}>Reset a = 1, x₀ = 0.2</button>
  </FlowControls>;
}

function usePitchfork() {
  const s = useFamily(pitchfork);
  const state = useMemo(() => scalarFlowState({ kind: 'pitchfork', parameter: s.a, initial: s.x0 }), [s.a, s.x0]);
  return [s, state];
}

const describeEquilibria = state => state.equilibria.map(e =>
  `${dynNumber(e.value, 4)} (${state.parameter === 0 ? 'attracting through the cubic term' : e.stability})`).join(', ');

export function CubicPhaseLine() {
  const [s, state] = usePitchfork();
  const f = x => s.a * x - x ** 3;
  const target = destination(state, f, s.x0);
  return <FlowLab id="D09" label="Rate curve and phase line for x′ = a x − x³">
    <DynFigure id="D09" label="Rate f(x) = a x − x³ above its phase line">
      <DynPlot label={`Rate curve for a = ${dynNumber(s.a)} with zeros at ${describeEquilibria(state)}`} xDomain={[-1.8, 1.8]} yDomain={[-1.5, 1.5]}
        xTicks={[-1.8, -1, 0, 1, 1.8]} yTicks={[-1.5, 0, 1.5]} xLabel="state x" yLabel="rate f(x) (steep ends clipped)" height={260}
        series={[{ points: dynSamples(-1.8, 1.8, f, 180), colour: c.first }]}>
        {({ x, y }) => <g>
          {state.equilibria.map(e => <DynPoint key={e.value} x={x(e.value)} y={y(0)} kind={markerKind(e.stability)} colour={c.text} />)}
          {/* The rate marker stays inside the window (|rate| ≤ 1.5); a steeper rate is shown at the window edge,
              its ring drawn wholly inside so it stays clear of the tick values beyond the edge. */}
          {(() => { const edge = Math.min(y(-1.5) - 8, Math.max(y(1.5) + 8, y(f(s.x0)))); return <>
            <line x1={x(s.x0)} x2={x(s.x0)} y1={y(0)} y2={edge} stroke={c.first} strokeDasharray="3 3" />
            <DynPoint x={x(s.x0)} y={edge} kind="ring" colour={c.first} r={4} /></>; })()}
        </g>}
      </DynPlot>
      <PhaseLine label="Phase line with arrows pointing toward the attracting equilibria" field={f}
        equilibria={state.equilibria} xDomain={[-1.8, 1.8]} start={s.x0} />
    </DynFigure>
    <PitchforkControls />
    <FlowReadout>a = <strong>{dynNumber(s.a)}</strong>: equilibria {describeEquilibria(state)}. The rate at x₀ = <strong>{dynNumber(s.x0)}</strong> is {dynNumber(f(s.x0), 4)}, so the state {f(s.x0) > 0 ? 'moves right' : f(s.x0) < 0 ? 'moves left' : 'does not move'}{f(s.x0) !== 0 ? <> and its limit is <strong>{dynNumber(target, 4)}</strong>{s.a === 0 ? ', reached only algebraically slowly' : ''}</> : ''}. At t = 8 the computed state is {dynNumber(state.rows[state.rows.length - 1].value, 4)}.</FlowReadout>
  </FlowLab>;
}

export function PotentialLandscape() {
  const [s, state] = usePitchfork();
  const V = x => x ** 4 / 4 - s.a * x * x / 2;
  const rate = s.a * s.x0 - s.x0 ** 3;
  const trace = state.rows.filter((_, index) => index % 4 === 0).map(row => [row.time, row.value]);
  const slopeEnd = Math.max(-1.8, Math.min(1.8, s.x0 + Math.sign(rate) * 0.35));
  return <FlowLab id="D10" label="Potential landscape and time trace for the same rule">
    <DynFigure id="D10" label="Potential V(x) = x⁴/4 − a x²/2 with the selected state and its time trace">
      <DynPlot label={`Potential for a = ${dynNumber(s.a)} with the state at x₀ = ${dynNumber(s.x0)}`} xDomain={[-1.8, 1.8]} yDomain={[-0.4, 1.2]}
        xTicks={[-1.8, -1, 0, 1, 1.8]} yTicks={[0, 1]} xLabel="state x" yLabel="V(x)" height={250}
        series={[{ points: dynSamples(-1.8, 1.8, V, 180), colour: c.derived }]}>
        {({ x, y, top }) => {
          const yv = v => Math.max(top + 28, y(v));
          return <g>
            <DynPoint x={x(s.x0)} y={yv(V(s.x0))} colour={c.first} />
            {rate !== 0 && <DynArrow x1={x(s.x0)} y1={yv(V(s.x0)) - 12} x2={x(slopeEnd)} y2={yv(V(slopeEnd)) - 12} colour={c.first} />}
            <DynText x={x(s.x0) + (s.x0 < -0.6 ? -8 : s.x0 > 0.6 ? 8 : s.x0 >= 0 ? 6 : -6)} y={yv(V(s.x0)) - 30}
              anchor={s.x0 < -0.6 ? 'start' : s.x0 > 0.6 ? 'end' : s.x0 >= 0 ? 'start' : 'end'} colour={c.first}>{V(s.x0) > 1.2 ? 'downhill (V above the window)' : 'downhill'}</DynText>
          </g>;
        }}
      </DynPlot>
      <DynPlot label="Time trace of x(t) over 0 ≤ t ≤ 8 computed with RK4, step 0.02" xDomain={[0, 8]} yDomain={[-1.8, 1.8]}
        xTicks={[0, 4, 8]} yTicks={[-1.8, -1, 0, 1, 1.8]} xLabel="time t" yLabel="x(t)" height={220}
        series={[{ points: trace, colour: c.first }]}
        references={state.equilibria.map(e => ({ axis: 'y', value: e.value }))} />
    </DynFigure>
    <FlowReadout>Uses the a and x₀ set under the previous drawing. At x₀ = <strong>{dynNumber(s.x0)}</strong>: V = {dynNumber(V(s.x0), 4)}, rate x′ = {dynNumber(rate, 4)}, and dV/dt = −(x′)² = <strong>{dynNumber(-(rate ** 2), 4)}</strong>. After t = 8 the computed state is {dynNumber(state.rows[state.rows.length - 1].value, 4)}.</FlowReadout>
  </FlowLab>;
}

// D11 — two close starts on opposite sides of an unstable equilibrium.
export function BasinStarts() {
  const runs = [[-0.2, c.second], [0, c.exact], [0.2, c.first]].map(([x0, colour]) => ({
    x0, colour, rows: scalarFlowState({ kind: 'pitchfork', parameter: 1, initial: x0 }).rows,
  }));
  return <DynFigure id="D11" label="Starts at −0.2, 0 and 0.2 for x′ = x − x³"
    caption="At a = 1 the start −0.2 lies in the left basin (−∞, 0) and approaches −1; 0.2 lies in the right basin (0, ∞) and approaches 1; the exact start 0 stays at the unstable equilibrium. Close starts end 2 apart because a basin boundary separates them, not because of chaos.">
    <DynScene label="Phase line split into the left basin and the right basin at the boundary 0" width={440} height={90}>
      <line x1={30} x2={410} y1={40} y2={40} stroke={c.guide} />
      <rect x={30} y={30} width={190} height={20} fill="#76b9ed22" /><rect x={220} y={30} width={190} height={20} fill="#efb95f22" />
      <DynArrow x1={215} y1={40} x2={98} y2={40} colour={c.second} /><DynArrow x1={225} y1={40} x2={342} y2={40} colour={c.first} />
      <DynArrow x1={60} y1={40} x2={30} y2={40} colour={c.guide} /><DynArrow x1={380} y1={40} x2={410} y2={40} colour={c.guide} />
      <DynPoint x={93} y={40} colour={c.second} /><DynPoint x={220} y={40} kind="open" colour={c.text} /><DynPoint x={347} y={40} colour={c.first} />
      <DynText x={93} y={72} anchor="middle" colour={c.second}>−1</DynText><DynText x={220} y={72} anchor="middle" colour={c.text}>0</DynText>
      <DynText x={347} y={72} anchor="middle" colour={c.first}>1</DynText>
      <DynText x={40} y={22} colour={c.second}>left basin, to −∞</DynText><DynText x={400} y={22} anchor="end" colour={c.first}>right basin, to +∞</DynText>
    </DynScene>
    <DynPlot label="Three time traces: from −0.2 to −1, from 0 staying at 0, from 0.2 to 1" xDomain={[0, 8]} yDomain={[-1.5, 1.5]}
      xTicks={[0, 4, 8]} yTicks={[-1, 0, 1]} xLabel="time t" yLabel="x(t)" height={230}
      series={runs.map(run => ({ points: run.rows.filter((_, i) => i % 4 === 0).map(row => [row.time, row.value]), colour: run.colour, dashed: run.x0 === 0 }))}>
      {({ x, y }) => runs.map(run => <DynText key={run.x0} x={x(8) - 4} y={y(run.rows[run.rows.length - 1].value) + (run.x0 === 0 ? -8 : run.x0 > 0 ? -8 : -8)} anchor="end" colour={run.colour}>
        from {dynNumber(run.x0)}</DynText>)}
    </DynPlot>
  </DynFigure>;
}

// D12 — a local Lyapunov sublevel set around the right well.
export function LocalSublevel() {
  const W = x => (x * x - 1) ** 2 / 4;
  const low = Math.sqrt(3) / 2, high = Math.sqrt(5) / 2;
  return <DynFigure id="D12" label="Shifted potential W near x = 1 with the sublevel W ≤ 1/64"
    caption="W(x) = (x² − 1)²/4 near the right well. The level W = 1/64 = 0.015625 cuts the positive component C = [√3/2, √5/2] ≈ [0.866025, 1.118034], which lies inside |x − 1| < 1/4. The rate points inward at both ends, and within C the derivative Ẇ = −(x − x³)² is zero only at x = 1.">
    <DynPlot label="Curve W near x = 1 with a horizontal level at 1/64 meeting it at 0.866 and 1.118" xDomain={[0.7, 1.3]} yDomain={[0, 0.08]}
      xTicks={[0.75, 1, 1.25]} yTicks={[0, 0.015625, 0.08]} xLabel="state x" yLabel="W(x)" height={260}
      series={[{ points: dynSamples(0.7, 1.3, W, 120), colour: c.derived }]}
      references={[{ axis: 'y', value: 1 / 64, colour: c.guide }]}>
      {({ x, y }) => <g>
        <rect x={x(0.75)} y={y(0.08)} width={x(1.25) - x(0.75)} height={y(0) - y(0.08)} fill="#ffffff08" />
        <line x1={x(low)} x2={x(high)} y1={y(0) - 6} y2={y(0) - 6} stroke={c.first} strokeWidth={5} />
        <DynPoint x={x(low)} y={y(1 / 64)} colour={c.derived} r={4} /><DynPoint x={x(high)} y={y(1 / 64)} colour={c.derived} r={4} />
        <DynArrow x1={x(low) - 24} y1={y(0) - 22} x2={x(low) + 4} y2={y(0) - 22} colour={c.first} />
        <DynArrow x1={x(high) + 24} y1={y(0) - 22} x2={x(high) - 4} y2={y(0) - 22} colour={c.first} />
        <DynPoint x={x(1)} y={y(0)} colour={c.text} />
        <DynText x={x(1)} y={y(0) - 14} anchor="middle" colour={c.first}>C</DynText>
        <DynText x={x(low) + 8} y={y(1 / 64) - 10} colour={c.derived}>0.866</DynText>
        <DynText x={x(high) - 8} y={y(1 / 64) - 10} anchor="end" colour={c.derived}>1.118</DynText>
        <DynText x={x(1.24)} y={y(0.074)} anchor="end" colour="#c8c5bf">|x − 1| &lt; 0.25</DynText>
      </g>}
    </DynPlot>
  </DynFigure>;
}

// D13 — parameter branches of the pitchfork; horizontal axis is a rule parameter, not time.
export function PitchforkBranches() {
  const outer = dynSamples(0, 1, a => Math.sqrt(a), 100);
  return <DynFigure id="D13" label="Equilibria of x′ = a x − x³ as the parameter a varies"
    caption="Each vertical slice is a different fixed rule. For a < 0 the single equilibrium 0 attracts (solid). At a = 0 it still attracts, through the cubic term (ring). For a > 0 zero repels (dashed) and ±√a attract (solid). Moving along the horizontal axis changes the rule; it is not a later time.">
    <DynKey items={[[{ colour: c.first }, 'attracting equilibrium'], [{ colour: c.correction, shape: 'dashed' }, 'repelling equilibrium'], [{ colour: c.derived, marker: 'ring' }, 'a = 0: still attracts, through the cubic term']]} />
    <DynPlot label="Pitchfork diagram: solid zero branch for negative a, dashed zero branch and solid square-root branches for positive a" xDomain={[-1, 1]} yDomain={[-1.2, 1.2]}
      xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="parameter a (not time)" yLabel="equilibrium x*" height={280}
      series={[
        { points: [[-1, 0], [0, 0]], colour: c.first, width: 3 },
        { points: [[0, 0], [1, 0]], colour: c.correction, dashed: true },
        { points: outer, colour: c.first, width: 3 },
        { points: outer.map(([a, v]) => [a, -v]), colour: c.first, width: 3 },
      ]}>
      {({ x, y }) => <g><DynPoint x={x(0)} y={y(0)} kind="ring" colour={c.derived} r={5} />
        <DynText x={x(0.95)} y={y(1) - 8} anchor="end" colour={c.first}>+√a</DynText>
        <DynText x={x(0.95)} y={y(-1) + 20} anchor="end" colour={c.first}>−√a</DynText></g>}
    </DynPlot>
  </DynFigure>;
}

// ---------- L1 tilted family, D14 ----------
const tilted = createFamily({ b: 0, x0: 0.2 });
const TILTS = [[-0.6, '−0.6'], [-CUBIC_FOLD, '−2/(3√3)'], [0, '0'], [CUBIC_FOLD, '+2/(3√3)'], [0.6, '+0.6']];

export function TiltedWells() {
  const s = useFamily(tilted);
  const state = useMemo(() => scalarFlowState({ kind: 'tilted', parameter: s.b, initial: s.x0 }), [s.b, s.x0]);
  const f = x => s.b + x - x ** 3;
  const V = x => x ** 4 / 4 - x * x / 2 - s.b * x;
  const final = state.rows[state.rows.length - 1].value;
  const oneSide = e => e.stability === 'attracting from one side' ? (s.b > 0 ? 'left' : 'right') : 'left';
  return <FlowLab id="D14" label="Tilted double well x′ = b + x − x³">
    <DynFigure id="D14" label="Rate, phase line and potential for the tilted rule">
      <DynPlot label={`Rate b + x − x³ for b = ${dynNumber(s.b, 4)}`} xDomain={[-1.8, 1.8]} yDomain={[-2, 2]}
        xTicks={[-1.8, -1, 0, 1, 1.8]} yTicks={[-2, 0, 2]} xLabel="state x" yLabel="rate b + x − x³ (steep ends clipped)" height={230}
        series={[{ points: dynSamples(-1.8, 1.8, f, 180), colour: c.first }]}>
        {({ x, y }) => state.equilibria.map(e => <DynPoint key={e.value} x={x(e.value)} y={y(0)} kind={markerKind(e.stability)} side={oneSide(e)} colour={c.text} />)}
      </DynPlot>
      <PhaseLine label="Phase line of the tilted rule" field={f} equilibria={state.equilibria} xDomain={[-1.8, 1.8]} start={s.x0} oneSide={oneSide} />
      <DynPlot label="Tilted potential with the selected start" xDomain={[-1.8, 1.8]} yDomain={[-1, 2.4]}
        xTicks={[-1.8, -1, 0, 1, 1.8]} yTicks={[-1, 0, 2]} xLabel="state x" yLabel="V(x)" height={220}
        series={[{ points: dynSamples(-1.8, 1.8, V, 180), colour: c.derived }]}>
        {({ x, y }) => <DynPoint x={x(s.x0)} y={y(V(s.x0))} colour={c.first} />}
      </DynPlot>
    </DynFigure>
    <FlowControls>
      <FlowChoice label="tilt b" options={TILTS} value={s.b} onChange={b => tilted.set({ b })} />
      <FlowSlider name="initial x₀" value={s.x0} min={-1.8} max={1.8} step={0.1} onChange={x0 => tilted.set({ x0 })} />
      <button type="button" onClick={tilted.reset}>Reset b = 0, x₀ = 0.2</button>
    </FlowControls>
    <FlowReadout>b = <strong>{dynNumber(s.b, 6)}</strong>: equilibria {state.equilibria.map(e => `${dynNumber(e.value, 4)} (${e.stability})`).join(', ')}. From x₀ = {dynNumber(s.x0)} the limit is <strong>{dynNumber(destination(state, f, s.x0), 4)}</strong>; at t = 8 the computed state is {dynNumber(final, 4)}.</FlowReadout>
  </FlowLab>;
}

// D15 — quasistatic hysteresis along the branch curve b = x³ − x.
export function Hysteresis() {
  const lower = dynSamples(-1.5, -1 / Math.sqrt(3), x => x ** 3 - x, 80).map(([x, b]) => [b, x]);
  const middle = dynSamples(-1 / Math.sqrt(3), 1 / Math.sqrt(3), x => x ** 3 - x, 80).map(([x, b]) => [b, x]);
  const upper = dynSamples(1 / Math.sqrt(3), 1.5, x => x ** 3 - x, 80).map(([x, b]) => [b, x]);
  const fold = CUBIC_FOLD, root = 1 / Math.sqrt(3), jump = 2 / Math.sqrt(3);
  return <DynFigure id="D15" label="Equilibrium branches b = x³ − x with two jumps in opposite sweeps"
    caption="Solid outer branches attract and the dashed middle branch repels. Increasing b slowly along the lower branch, the state stays there until the fold at b = 2/(3√3) ≈ 0.3849 (x = −1/√3), then jumps to x = 2/√3 ≈ 1.1547. Decreasing b, it leaves the upper branch at b = −0.3849 and lands at x = −1.1547. Each branch point solves a fixed rule; no finite sweep speed or noise is simulated.">
    <DynKey items={[[{ colour: c.first }, 'attracting branch'], [{ colour: c.correction, shape: 'dashed' }, 'repelling branch'], [{ colour: c.second }, 'increasing-b sweep'], [{ colour: c.derived }, 'decreasing-b sweep']]} />
    <DynPlot label="S-shaped branch curve with two folds and vertical jump arrows in opposite directions" xDomain={[-0.65, 0.65]} yDomain={[-1.5, 1.5]}
      xTicks={[-0.6, -0.3849, 0, 0.3849, 0.6]} yTicks={[-1.1547, 0, 1.1547]} margin={{ left: 72 }} xLabel="tilt b (changed slowly)" yLabel="equilibrium x" height={300}
      series={[{ points: lower, colour: c.first, width: 3 }, { points: middle, colour: c.correction, dashed: true }, { points: upper, colour: c.first, width: 3 }]}>
      {({ x, y }) => <g>
        <DynArrow x1={x(fold)} y1={y(-root) - 6} x2={x(fold)} y2={y(jump) + 8} colour={c.second} />
        <DynArrow x1={x(-fold)} y1={y(root) + 6} x2={x(-fold)} y2={y(-jump) - 8} colour={c.derived} />
        <DynPoint x={x(fold)} y={y(-root)} kind="half" colour={c.text} side="left" />
        <DynPoint x={x(-fold)} y={y(root)} kind="half" colour={c.text} side="right" />
        <DynArrow x1={x(-0.5)} y1={y(-1.1) + 16} x2={x(0.1)} y2={y(-1.04) + 16} colour={c.second} width={1.6} />
        <DynArrow x1={x(0.5)} y1={y(1.1) - 16} x2={x(-0.1)} y2={y(1.04) - 16} colour={c.derived} width={1.6} />
      </g>}
    </DynPlot>
  </DynFigure>;
}
