import { useMemo } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import {
  DynArrow, DynFigure, DynKey, DynPlot, DynPoint, DynScene, DynText, DynTable,
  createFamily, dynColours as c, dynNumber, dynSamples, useFamily,
} from './DynamicalSystemsReadingPrimitives.jsx';
import { coolingTrace, lorenzTrace, oscillatorTrace } from '../../data/dynamical-systems-models.js';
import { lorenzProbeFixture } from '../../data/dynamical-systems-reading-models.js';

// ---------- L9 Lorenz family, D44 and D45 ----------
const lorenz = createFamily({ rho: 28, cursor: 2400 });
const traces = new Map();
const getTrace = rho => {
  if (!traces.has(rho)) traces.set(rho, lorenzTrace({ rho }));
  return traces.get(rho);
};

// Local stability from the Jacobian (σ = 10, β = 8/3). Origin: eigenvalues −β and the roots of
// λ² + (σ + 1)λ + σ(1 − ρ), so it attracts for ρ < 1 and is a saddle for ρ > 1. The nonzero pair:
// by the Routh–Hurwitz test on λ³ + (σ + β + 1)λ² + β(σ + ρ)λ + 2σβ(ρ − 1), it attracts for
// 1 < ρ < ρ_H = σ(σ + β + 3)/(σ − β − 1) ≈ 24.7368 and has an unstable spiral pair above it.
const SIGMA = 10, BETA = 8 / 3;
export const LORENZ_HOPF = SIGMA * (SIGMA + BETA + 3) / (SIGMA - BETA - 1);
const equilibriumKind = (rho, index) => index === 0
  ? (rho < 1 ? 'filled' : 'saddle')
  : (rho < LORENZ_HOPF ? 'filled' : 'saddle');

function Projection({ label, rows, cursor, axes, colour, extra, showSelected = true }) {
  const [i, j] = axes;
  const names = ['x', 'y', 'z'];
  const domains = [[-25, 25], [-35, 35], [0, 55]];
  const drawn = rows.slice(0, cursor + 1).filter((_, index) => index % 3 === 0 || index === cursor);
  const selected = rows[cursor].state;
  return <DynPlot label={label} xDomain={domains[i]} yDomain={domains[j]} width={400} height={300}
    xTicks={domains[i]} yTicks={domains[j]} xLabel={`${names[i]} (span ${domains[i][1] - domains[i][0]})`} yLabel={`${names[j]} (span ${domains[j][1] - domains[j][0]})`}
    series={[{ points: drawn.map(row => [row.state[i], row.state[j]]), colour, width: 1 }]}>
    {({ x, y }) => <g>{extra?.({ x, y, i, j })}{showSelected && <DynPoint x={x(selected[i])} y={y(selected[j])} colour={c.text} r={6} />}</g>}
  </DynPlot>;
}

function LorenzControls({ s }) {
  return <FlowControls>
    <FlowChoice label="ρ" options={[[0.5, '0.5'], [10, '10'], [28, '28']]} value={s.rho} onChange={rho => lorenz.set({ rho })} />
    <FlowSlider name="update index" value={s.cursor} min={0} max={4800} step={20} format={v => String(v)} onChange={cursor => lorenz.set({ cursor })} />
    <button type="button" onClick={lorenz.reset}>Reset ρ = 28, index 2400</button>
  </FlowControls>;
}

export function LorenzProjections() {
  const s = useFamily(lorenz);
  const trace = getTrace(s.rho);
  const row = trace.rows[s.cursor];
  return <FlowLab id="D44" label="One full Lorenz state seen in two projections">
    <DynFigure id="D44" label={`Lorenz path for ρ = ${s.rho}, σ = 10, β = 8/3 from (1, 1, 1), fixed-step RK4 h = 0.005`}>
      <div className="dyn-pair">
        <Projection label="x–z projection of the computed path up to the selected update" rows={trace.rows} cursor={s.cursor} axes={[0, 2]} colour={c.first} />
        <Projection label="x–y projection of the same path and the same selected state" rows={trace.rows} cursor={s.cursor} axes={[0, 1]} colour={c.first} />
      </div>
    </DynFigure>
    <LorenzControls s={s} />
    <FlowReadout>Update <strong>{s.cursor}</strong>, t = {dynNumber(row.time, 3)}: full state (x, y, z) = (<strong>{dynNumber(row.state[0], 4)}</strong>, <strong>{dynNumber(row.state[1], 4)}</strong>, <strong>{dynNumber(row.state[2], 4)}</strong>). Each view drops one coordinate; the white point is the same state in both.</FlowReadout>
  </FlowLab>;
}

export function LorenzEquilibria() {
  const s = useFamily(lorenz);
  const trace = getTrace(s.rho);
  return <FlowLab id="D45" label="Lorenz equilibria and a contracting volume">
    <DynFigure id="D45" label={`Equilibria of the Lorenz system for ρ = ${s.rho} in the x–z projection, and a schematic contracting volume`}>
      <DynKey items={[[{ colour: c.derived, marker: 'filled' }, 'filled: attracting'], [{ colour: c.derived, marker: 'saddle' }, 'ringed cross: saddle (some directions attract, at least one repels)'], [{ colour: '#efb95f88' }, 'the whole computed path to t = 24']]} />
      <Projection label="x–z projection of the whole path with the equilibria marked by their stability" rows={trace.rows} cursor={4800} axes={[0, 2]} colour="#efb95f55" showSelected={false}
        extra={({ x, y }) => trace.equilibria.map((e, k) => <DynPoint key={k} x={x(e[0])} y={y(e[2])} kind={equilibriumKind(s.rho, k)} colour={c.derived} r={7} />)} />
      {/* Named here rather than on the drawing, where the dense path would run through the names. */}
      <p className="dyn-values">Equilibria: the origin at the bottom centre{trace.equilibria.length > 1 ? '; C− at the centre of the left wing and C+ at the centre of the right wing' : ''}.</p>
      <DynScene label="Schematic: a small ball becomes a thinner, stretched ellipse with smaller volume" width={440} height={176}>
        <circle cx={90} cy={75} r={44} fill={c.second} fillOpacity={0.25} stroke={c.second} />
        <DynArrow x1={150} y1={75} x2={240} y2={75} colour={c.guide} />
        <DynText x={195} y={42} anchor="middle" colour={c.guide}>flow for</DynText>
        <DynText x={195} y={66} anchor="middle" colour={c.guide}>time t</DynText>
        <ellipse cx={340} cy={75} rx={80} ry={10} fill={c.second} fillOpacity={0.25} stroke={c.second} />
        <DynText x={300} y={124} anchor="middle" colour={c.text}>volume × e<tspan dy="-0.5em" fontSize="85%">−41t/3</tspan></DynText>
        <DynText x={300} y={158} anchor="middle" colour={c.guide}>schematic, not to scale</DynText>
      </DynScene>
    </DynFigure>
    <FlowControls>
      <FlowChoice label="ρ" options={[[0.5, '0.5'], [10, '10'], [28, '28']]} value={s.rho} onChange={rho => lorenz.set({ rho })} />
      <button type="button" onClick={() => lorenz.set({ rho: 28 })}>Reset ρ = 28</button>
    </FlowControls>
    <FlowReadout>ρ = <strong>{s.rho}</strong>: {trace.equilibria.length === 1 ? 'only the origin is an equilibrium (ρ ≤ 1), and it attracts' : <>the origin is a saddle, and C± = (±{dynNumber(trace.equilibria[1][0], 6)}, ±{dynNumber(trace.equilibria[1][1], 6)}, {dynNumber(trace.equilibria[1][2], 6)}) {s.rho < LORENZ_HOPF ? 'attract' : 'are saddles with an unstable spiral'} (their stability changes at ρ ≈ {dynNumber(LORENZ_HOPF, 4)})</>}. Divergence −σ − 1 − β = <strong>{dynNumber(trace.divergence, 6)}</strong> everywhere. The ρ choice is shared with the projections above.</FlowReadout>
  </FlowLab>;
}

// D46 — four vector probes make one RK4 step.
export function RungeKuttaProbes() {
  const { trials, accepted, times } = lorenzProbeFixture;
  // One coordinate per line, so the table fits a narrow column without breaking a number.
  const column = values => <span className="dyn-coords">{values.map((v, i) => <span key={i}>{v}{i < 2 ? ',' : ''}</span>)}</span>;
  const rows = trials.map((trial, k) => [<>k{['₁', '₂', '₃', '₄'][k]}, t = {['0', 'h/2', 'h/2', 'h'][k]}</>,
    column(trial.state.map(v => dynNumber(v, 6))), column(trial.slope.map(v => dynNumber(v, 5)))]);
  return <DynFigure id="D46" label="RK4 trial states and rates for one Lorenz step of h = 1/200 from (1, 1, 1)"
    caption={`Every trial state is built from the original state (1, 1, 1) plus a fraction of one rate; the two middle probes share time h/2 but differ. The accepted endpoint (${accepted.map(v => dynNumber(v, 6)).join(', ')}) uses (k₁ + 2k₂ + 2k₃ + k₄)/6. The projection uses unequal x and y scales.`}>
    <DynTable label="Trial states and the field evaluated at each (all three coordinates)" columns={['probe', 'trial state x, y, z', 'rate x′, y′, z′']} rows={rows} />
    <DynPlot label="x–y projection of the start, the three trial states and the accepted endpoint" xDomain={[0.999, 1.005]} yDomain={[0.99, 1.14]} height={260}
      xTicks={[0.999, 1.002, 1.005]} yTicks={[1, 1.065, 1.13]} xLabel="x (span 0.006)" yLabel="y (span 0.15)">
      {({ x, y }) => <g>
        {trials.slice(1).map((trial, k) => <g key={k}>
          <line x1={x(1)} y1={y(1)} x2={x(trial.state[0])} y2={y(trial.state[1])} stroke={c.guide} strokeDasharray="4 3" />
          <DynPoint x={x(trial.state[0])} y={y(trial.state[1])} kind="open" colour={c.derived} r={5} />
          <DynText x={x(trial.state[0]) + 8} y={y(trial.state[1]) + (k === 0 ? 16 : k === 1 ? 18 : -6)} colour={c.derived}>trial {k + 2}</DynText>
        </g>)}
        <DynPoint x={x(1)} y={y(1)} colour={c.first} /><DynText x={x(1) + 30} y={y(1) + 5} colour={c.first}>start</DynText>
        <DynPoint x={x(accepted[0])} y={y(accepted[1])} kind="square" colour={c.second} r={5} />
        <DynText x={x(accepted[0]) - 14} y={y(accepted[1]) - 2} anchor="end" colour={c.second}>accepted endpoint</DynText>
      </g>}
    </DynPlot>
    <p className="dyn-values">Probe times: {times.map(t => dynNumber(t, 4)).join(', ')}.</p>
  </DynFigure>;
}

// D47 — three different clocks: solver steps, requested reports and an event.
export function SolverClocks() {
  const x = t => 40 + t * 360;
  const mesh = [0, 0.04, 0.11, 0.2, 0.33, 0.45, 0.6, 0.71, 0.86, 1];
  return <DynFigure id="D47" label="Schematic of accepted steps, requested output times and a directed event"
    caption="Schematic, not stored solver output. Top: an adaptive solver chooses its own accepted steps. Middle: t_eval requests 101 report times (only 0, 0.5 and 1 labelled); values there come from interpolation. Bottom: a directed event finds where p crosses zero upward with q > 0, excluding the starting point.">
    <DynScene label="Three time rulers: irregular accepted steps, regular requested reports, and one event bracket" width={440} height={230}>
      {[50, 120, 190].map(yRow => <line key={yRow} x1={x(0)} x2={x(1)} y1={yRow} y2={yRow} stroke={c.guide} />)}
      <DynText x={x(0)} y={30} colour={c.first}>accepted solver steps (error control)</DynText>
      {mesh.map(t => <line key={t} x1={x(t)} x2={x(t)} y1={42} y2={58} stroke={c.first} strokeWidth={2} />)}
      <DynText x={x(0)} y={100} colour={c.second}>requested reports t_eval (101 times)</DynText>
      {Array.from({ length: 101 }, (_, k) => <line key={k} x1={x(k / 100)} x2={x(k / 100)} y1={115} y2={125} stroke={c.second} strokeOpacity={0.6} />)}
      {[0, 0.5, 1].map(t => <DynText key={t} x={x(t)} y={142} anchor="middle" colour={c.second}>{t}</DynText>)}
      <DynText x={x(0)} y={172} colour={c.derived}>event: p crosses 0 upward with q &gt; 0</DynText>
      <rect x={x(0.6)} y={182} width={x(0.71) - x(0.6)} height={16} fill={c.derived} fillOpacity={0.25} stroke={c.derived} />
      <DynPoint x={x(0.66)} y={190} kind="filled" colour={c.derived} r={5} />
      <DynText x={x(1)} y={222} anchor="end" colour={c.derived}>interpolated crossing</DynText>
      <DynPoint x={x(0)} y={190} kind="open" colour={c.guide} r={5} />
      <DynText x={x(0) + 10} y={222} colour={c.guide}>start excluded</DynText>
    </DynScene>
  </DynFigure>;
}

// ---------- L10 cooling step, D48 ----------
const cooling = createFamily({ h: 0.5 });

export function NumericalCooling() {
  const s = useFamily(cooling);
  const trace = coolingTrace({ decay: 2, step: s.h, steps: Math.round(6 / s.h), initial: 8 });
  const values = trace.rows.map(r => r.euler);
  const extent = Math.max(9, ...values.map(Math.abs));
  const status = Math.abs(trace.multiplier) < 1 ? 'strictly attracting' : Math.abs(trace.multiplier) === 1 ? 'boundary: no decay' : 'growing';
  return <FlowLab id="D48" label="Euler cooling at four step sizes">
    <DynFigure id="D48" label={`Exact cooling and Euler updates with h = ${s.h}, k = 2, from 8, up to time 6`}>
      <DynPlot label={`Vertical extent ±${dynNumber(extent, 4)}; Euler squares at times 0 to 6`} xDomain={[0, 6]} yDomain={[-extent, extent]} height={280}
        xTicks={[0, 3, 6]} yTicks={[-extent, 0, extent]} xLabel="time t" yLabel={`x (extent ±${dynNumber(extent, 4)})`}
        series={[{ points: dynSamples(0, 6, t => 8 * Math.exp(-2 * t), 200), colour: c.exact, dashed: true }, { points: trace.rows.map(r => [r.time, r.euler]), colour: c.correction, dotted: true, marks: 'square', markSize: 4 }]} />
      <DynKey items={[[{ colour: c.exact, shape: 'dashed' }, <>exact 8e<sup>−2t</sup></>], [{ colour: c.correction, shape: 'square' }, 'Euler update result']]} />
    </DynFigure>
    <FlowControls>
      <FlowChoice label="step h" options={[[0.25, '0.25'], [0.5, '0.5'], [1, '1'], [1.5, '1.5']]} value={s.h} onChange={h => cooling.set({ h })} />
      <button type="button" onClick={cooling.reset}>Reset h = 0.5</button>
    </FlowControls>
    <FlowReadout>h = <strong>{s.h}</strong>: Euler multiplier 1 − 2h = <strong>{dynNumber(trace.multiplier, 4)}</strong> ({status}); exact factor per interval e<sup>−2h</sup> = {dynNumber(trace.exactMultiplier, 6)}. First Euler states: {values.slice(0, 5).map(v => dynNumber(v, 4)).join(', ')}{extent > 9 ? `; the vertical axis has grown to ±${dynNumber(extent, 4)}` : ''}.</FlowReadout>
  </FlowLab>;
}

function OscillatorPlane({ label, children }) {
  return <DynPlot label={label} xDomain={[-1.5, 2.2]} yDomain={[-1.5, 1.5]} equal width={400} height={340} xTicks={[-1.5, 0, 1, 2.2]} yTicks={[-1.5, -0.5, 0, 1.5]} xLabel="q" yLabel="p">
    {({ x, y }) => <g><circle cx={x(0)} cy={y(0)} r={x(1) - x(0)} fill="none" stroke={c.exact} strokeDasharray="6 4" />{children({ x, y })}</g>}
  </DynPlot>;
}

// D49 — forward Euler adds both old-state increments at once.
export function EulerIncrements() {
  return <DynFigure id="D49" label="Forward Euler step of q′ = p, p′ = −q from (1, 0) with h = 0.5"
    caption="Both increments are computed from the old pair (1, 0): Δq = h·p = 0 and Δp = −h·q = −0.5. The endpoint (1, −0.5) lies outside the unit circle; ordinary energy rises from 0.5 to 0.625. The motion along the exact circle is clockwise in this convention.">
    <OscillatorPlane label="Unit circle, the start (1, 0) and the Euler endpoint (1, −0.5)">
      {({ x, y }) => <g>
        <DynArrow x1={x(1)} y1={y(0)} x2={x(1)} y2={y(-0.5)} colour={c.correction} width={2.6} />
        <DynPoint x={x(1)} y={y(0)} colour={c.first} /><DynPoint x={x(1)} y={y(-0.5)} kind="square" colour={c.correction} r={5} />
        <DynText x={x(1) + 10} y={y(-0.22)} colour={c.correction}>Δp = −0.5</DynText>
        <DynText x={x(1) + 10} y={y(-0.5) + 20} colour={c.correction}>(1, −0.5)</DynText>
        <DynText x={x(-1.45)} y={y(-1.35)} colour={c.text}>h = 0.5</DynText>
        <DynArrow x1={x(0.25)} y1={y(1.08)} x2={x(0.62)} y2={y(0.9)} colour={c.exact} width={1.4} />
        <DynText x={x(0.08)} y={y(1.3)} size={13} colour={c.exact}>exact: clockwise</DynText>
      </g>}
    </OscillatorPlane>
  </DynFigure>;
}

// D50 — kick then drift with the new momentum.
export function KickDrift() {
  return <DynFigure id="D50" label="Symplectic Euler: kick p, then drift q using the new p"
    caption="1. Kick: p ← p − h q = −0.5, giving (1, −0.5). 2. Drift with the new momentum: q ← q + h p = 1 − 0.25 = 0.75, giving (0.75, −0.5). The kinked path shows the order of arithmetic, not a physical trajectory during the step.">
    <OscillatorPlane label="Kick from (1, 0) down to (1, −0.5), then drift left to (0.75, −0.5)">
      {({ x, y }) => <g>
        <DynArrow x1={x(1)} y1={y(0)} x2={x(1)} y2={y(-0.5)} colour={c.second} width={2.4} />
        <DynArrow x1={x(1)} y1={y(-0.5)} x2={x(0.75)} y2={y(-0.5)} colour={c.second} width={2.4} />
        <DynPoint x={x(1)} y={y(0)} colour={c.first} /><DynPoint x={x(0.75)} y={y(-0.5)} colour={c.second} r={6} />
        <DynText x={x(1) + 8} y={y(-0.25)} colour={c.second}>1. kick</DynText>
        <DynText x={x(1) + 8} y={y(-0.5) + 24} colour={c.second}>2. drift</DynText>
        <line x1={x(0.75)} y1={y(-0.5) + 8} x2={x(0.64)} y2={y(-0.97)} stroke={c.second} strokeWidth={1} strokeDasharray="2 3" />
        <DynText x={x(0.2)} y={y(-1.25)} colour={c.second}>(0.75, −0.5)</DynText>
      </g>}
    </OscillatorPlane>
  </DynFigure>;
}

// D51 — determinant as transformed area.
export function UpdateArea() {
  const square = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const apply = (m, [u, v]) => [m[0][0] * u + m[0][1] * v, m[1][0] * u + m[1][1] * v];
  const shapes = [
    { name: 'forward Euler, det 1.25', m: [[1, 0.5], [-0.5, 1]], colour: c.correction },
    { name: 'kick–drift, det 1', m: [[0.75, 0.5], [-0.5, 1]], colour: c.second },
  ];
  return <DynFigure id="D51" label="Unit square mapped by the forward Euler and kick–drift matrices at h = 0.5"
    caption="The unit square (dashed) is mapped by [[1, 0.5], [−0.5, 1]] to a parallelogram of area 1.25 (forward Euler) and by [[0.75, 0.5], [−0.5, 1]] to one of area 1 (kick–drift). Equal area does not mean every point keeps its radius.">
    <div className="dyn-stack">{shapes.map(shape => <div key={shape.name}><p className="dyn-values" style={{ color: shape.colour }}>{shape.name} (h = 0.5)</p><DynPlot label={`Square and its image under ${shape.name}`} xDomain={[-0.2, 1.8]} yDomain={[-0.8, 1.2]} equal width={320} height={320}
      xTicks={[0, 1, 1.5]} yTicks={[-0.5, 0, 0.5]} xLabel="q" yLabel="p">
      {({ x, y }) => <g>
        <polygon points={square.map(([u, v]) => `${x(u)},${y(v)}`).join(' ')} fill="none" stroke={c.exact} strokeDasharray="5 4" />
        <polygon points={square.map(p => apply(shape.m, p)).map(([u, v]) => `${x(u)},${y(v)}`).join(' ')} fill={shape.colour} fillOpacity={0.25} stroke={shape.colour} strokeWidth={2} />
      </g>}
    </DynPlot></div>)}</div>
  </DynFigure>;
}

// D52 — ordinary and modified energy level sets, and the degenerate h = 2 case.
export function LevelSets() {
  const ellipse = dynSamples(0, 2 * Math.PI, t => t, 240).map(([t]) => {
    // Points on (q² + p² − 0.5 q p)/2 = 0.5 along a ray at angle t.
    const u = Math.cos(t), v = Math.sin(t);
    const r = Math.sqrt(1 / (1 - 0.5 * u * v));
    return [r * u, r * v];
  });
  return <DynFigure id="D52" label="Unit circle and the modified-energy ellipse at h = 0.5; the degenerate lines at h = 2"
    caption="Left (axes ±1.8): the ordinary energy level q² + p² = 1 is the dashed circle; the level of the modified energy (q² + p² − 0.5qp)/2 = 0.5 through (1, 0) is the blue ellipse, which bounds the numerical orbit. Right (scale changed to ±8): at h = 2 the form becomes (q − p)²/2 and its level through (1, 0) is the pair of parallel lines q − p = ±1, which extend without bound and so no longer confine the state.">
    <div className="dyn-pair">
      <DynPlot label="Circle and tilted ellipse through (1, 0)" xDomain={[-1.8, 1.8]} yDomain={[-1.8, 1.8]} equal width={320} height={320} xTicks={[-1.8, 0, 1, 1.8]} yTicks={[-1.8, 0, 1.8]} xLabel="q" yLabel="p"
        series={[{ points: ellipse, colour: c.second }]}>
        {({ x, y }) => <g><circle cx={x(0)} cy={y(0)} r={x(1) - x(0)} fill="none" stroke={c.exact} strokeDasharray="6 4" /><DynPoint x={x(1)} y={y(0)} colour={c.first} /></g>}
      </DynPlot>
      <DynPlot label="Two parallel lines q − p = ±1 through the start (1, 0)" xDomain={[-8, 8]} yDomain={[-8, 8]} equal width={320} height={320} xTicks={[-8, 0, 8]} yTicks={[-8, 0, 8]} xLabel="q (scale ±8)" yLabel="p"
        series={[{ points: [[-7, -8], [8, 7]], colour: c.second }, { points: [[-8, -7], [7, 8]], colour: c.second }]}>
        {({ x, y }) => <g><DynPoint x={x(1)} y={y(0)} colour={c.first} r={4} />
          <DynText x={x(1) + 10} y={y(0) + 18} colour={c.first}>(1, 0)</DynText>
          <DynText x={x(-7.6)} y={y(6.6)} colour={c.second}>q − p = −1</DynText>
          <DynText x={x(7.6)} y={y(-6.6)} anchor="end" colour={c.second}>q − p = 1</DynText></g>}
      </DynPlot>
    </div>
  </DynFigure>;
}

// ---------- L11 oscillator energies, D53 ----------
const energy = createFamily({ h: 0.2 });

export function EnergyComparison() {
  const s = useFamily(energy);
  const steps = Math.round(20 / s.h);
  const trace = useMemo(() => oscillatorTrace({ step: s.h, steps }), [s.h, steps]);
  const last = trace.rows[trace.rows.length - 1];
  return <FlowLab id="D53" label="Ordinary and modified energy up to time 20">
    <DynFigure id="D53" label={`Energies for h = ${s.h}, ${steps} updates, from (1, 0)`}>
      <DynPlot label="Ordinary energy on a base-10 log scale: Euler rises, symplectic oscillates near 0.5" xDomain={[0, 20]} yDomain={[-1, 4]} height={240}
        xTicks={[0, 10, 20]} yTicks={[-1, 0, 2, 4]} xLabel="time t" yLabel="log₁₀ E = log₁₀((q² + p²)/2)"
        series={[{ points: trace.rows.map(r => [r.time, Math.log10(r.eulerEnergy)]), colour: c.correction, marks: 'square', markSize: 2 }, { points: trace.rows.map(r => [r.time, Math.log10(r.symplecticEnergy)]), colour: c.second }]} />
      <DynPlot label="Modified energy of the symplectic states on a linear scale, constant at 0.5" xDomain={[0, 20]} yDomain={[0, 1]} height={200}
        xTicks={[0, 10, 20]} yTicks={[0, 0.5, 1]} xLabel="time t" yLabel="modified Ẽ (linear)"
        series={[{ points: trace.rows.map(r => [r.time, r.modifiedEnergy]), colour: c.derived }]} />
      <DynKey items={[[{ colour: c.correction, shape: 'square' }, 'forward Euler ordinary energy'], [{ colour: c.second }, 'symplectic ordinary energy'], [{ colour: c.derived }, 'symplectic modified energy']]} />
    </DynFigure>
    <FlowControls>
      <FlowChoice label="step h" options={[[0.1, '0.1'], [0.2, '0.2'], [0.25, '0.25'], [0.5, '0.5']]} value={s.h} onChange={h => energy.set({ h })} />
      <button type="button" onClick={energy.reset}>Reset h = 0.2</button>
    </FlowControls>
    <FlowReadout>h = <strong>{s.h}</strong>, {steps} updates to t = 20. Endpoint energies: Euler E = <strong>{dynNumber(last.eulerEnergy, 6)}</strong>, symplectic E = <strong>{dynNumber(last.symplecticEnergy, 6)}</strong>, symplectic Ẽ = <strong>{dynNumber(last.modifiedEnergy, 6)}</strong>. These are endpoint values, not maximum errors.</FlowReadout>
  </FlowLab>;
}

// D54 — gradient descent on a quadratic is the Euler cooling multiplier.
export function GradientMultiplier() {
  const L = x => x * x;
  return <DynFigure id="D54" label="Gradient steps on L(x) = x² (k = 2) from x = 1 with η = 0.25 and η = 1.25"
    caption="With k = 2 the update x ← x − η·2x has multiplier 1 − 2η. η = 0.25 gives multiplier 0.5: x = 0.5, loss 0.25. η = 1.25 gives multiplier −1.5: x = −1.5, loss 2.25 — it overshoots to the other side and the loss rises. Gradient flow instead has dL/dt = −4x² ≤ 0.">
    <DynPlot label="Parabola with a start at 1 and two steps landing at 0.5 and −1.5" xDomain={[-1.8, 1.8]} yDomain={[0, 3.3]} height={280}
      xTicks={[-1.5, 0, 0.5, 1, 1.8]} yTicks={[0, 1, 2.25, 3.3]} xLabel="parameter x" yLabel="loss L(x) = kx²/2"
      series={[{ points: dynSamples(-1.8, 1.8, L, 160), colour: c.derived }]}>
      {({ x, y }) => <g>
        <DynPoint x={x(1)} y={y(1)} colour={c.first} /><DynText x={x(1) + 10} y={y(1) + 20} colour={c.first}>start</DynText>
        <DynArrow x1={x(1)} y1={y(1) + 14} x2={x(0.5)} y2={y(0.25) - 6} colour={c.second} /><DynPoint x={x(0.5)} y={y(0.25)} kind="square" colour={c.second} r={5} />
        <DynText x={x(0.6)} y={y(0.08)} colour={c.second}>η = 0.25</DynText>
        <DynArrow x1={x(1) - 4} y1={y(1) - 4} x2={x(-1.5) + 6} y2={y(2.25) + 4} colour={c.correction} dashed /><DynPoint x={x(-1.5)} y={y(2.25)} kind="square" colour={c.correction} r={5} />
        <DynText x={x(-1.5) + 10} y={y(2.25) - 16} colour={c.correction}>η = 1.25</DynText>
      </g>}
    </DynPlot>
  </DynFigure>;
}

// A 2 × 2 matrix as a cell grid: rows are output coordinates, columns input coordinates.
function MatrixGrid({ name, entries, highlight, colour }) {
  return <DynScene label={`${name} as a grid; row = output coordinate, column = input coordinate`} width={200} height={130}>
    <DynText x={10} y={22} colour={colour} weight={600}>{name}</DynText>
    <DynText x={95} y={22} anchor="middle" colour={c.guide} size={13}>in e₁</DynText><DynText x={145} y={22} anchor="middle" colour={c.guide} size={13}>in e₂</DynText>
    {entries.map((row, i) => <g key={i}>
      <DynText x={58} y={62 + i * 44} anchor="end" colour={c.guide} size={13}>{`out e${i === 0 ? '₁' : '₂'}`}</DynText>
      {row.map((value, j) => <g key={j}>
        <rect x={70 + j * 50} y={36 + i * 44} width={50} height={44} fill={highlight[0] === i && highlight[1] === j ? colour : 'none'} fillOpacity={0.3} stroke={c.guide} />
        <DynText x={95 + j * 50} y={64 + i * 44} anchor="middle" colour={c.text}>{value}</DynText>
      </g>)}
    </g>)}
  </DynScene>;
}

// D55 — ordered Jacobian products.
export function OrderedTransfer() {
  const panel = (vector, title, colour) => <DynPlot label={`${title}: vector (${vector.join(', ')})`} xDomain={[-4.5, 4.5]} yDomain={[-4.5, 4.5]} equal width={220} height={240}
    xTicks={[-4, 0, 4]} yTicks={[-4, 0, 4]} xLabel="e₁" yLabel="e₂" margin={{ left: 44, bottom: 50 }}>
    {({ x, y }) => <g><DynArrow x1={x(0)} y1={y(0)} x2={x(vector[0])} y2={y(vector[1])} colour={colour} width={3} />
      <DynText x={x(0) + 6} y={y(4.2)} colour={colour}>{title}</DynText></g>}
  </DynPlot>;
  return <DynFigure id="D55" label="The vector e₂ carried by A to 2e₁ and then by B to 4e₂"
    caption="The shaded cell of A takes input e₂ to output e₁ with weight 2, so A sends e₂ to 2e₁; the shaded cell of B takes e₁ to e₂ with weight 2, so B then sends 2e₁ to 4e₂. Each matrix alone has only the eigenvalue 0, yet the ordered product BA has eigenvalue 4 along e₂. The order matters: AB sends e₂ to 0.">
    <div className="dyn-stack" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))' }}>
      <MatrixGrid name="A" entries={[[0, 2], [0, 0]]} highlight={[0, 1]} colour={c.second} />
      <MatrixGrid name="B" entries={[[0, 0], [2, 0]]} highlight={[1, 0]} colour={c.derived} />
    </div>
    <div className="dyn-stack" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 13rem), 1fr))' }}>
      {panel([0, 1], 'start e₂', c.first)}{panel([2, 0], 'after A: 2e₁', c.second)}{panel([0, 4], 'after B: 4e₂', c.derived)}
    </div>
  </DynFigure>;
}

// D56 — a small bias fed back by a rollout.
export function RolloutDefect() {
  const truth = [1, 0.5, 0.25, 0.125, 0.0625];
  const model = [1, 0.6, 0.4, 0.3, 0.25];
  return <DynFigure id="D56" label="True rule x/2 and biased model x/2 + 0.1 rolled out from 1"
    caption="True states 1, 0.5, 0.25, 0.125, 0.0625; model states 1, 0.6, 0.4, 0.3, 0.25. The gaps 0, 0.1, 0.15, 0.175, 0.1875 obey eₙ₊₁ = 0.5eₙ + 0.1 and approach 0.2, although each one-step defect is only 0.1. A constructed example, not a trained model.">
    <DynPlot label="Two sequences over updates 0 to 4 with vertical gap segments" xDomain={[0, 4]} yDomain={[0, 1.1]} height={260}
      xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 0.25, 0.5, 1]} xLabel="update n" yLabel="state"
      series={[{ points: truth.map((v, n) => [n, v]), colour: c.exact, dashed: true, marks: 'filled', markSize: 4 }, { points: model.map((v, n) => [n, v]), colour: c.correction, marks: 'square', markSize: 4 }]}>
      {({ x, y }) => truth.map((v, n) => n > 0 && <g key={n}><line x1={x(n)} x2={x(n)} y1={y(v)} y2={y(model[n])} stroke={c.derived} strokeWidth={3} />
        <DynText x={x(n) + (n === 4 ? -8 : 6)} y={n === 4 ? y(model[n]) - 46 : y(model[n]) - 10} anchor={n === 4 ? 'end' : 'start'} colour={c.derived}>{dynNumber(model[n] - v, 4)}</DynText></g>)}
    </DynPlot>
    <DynKey items={[[{ colour: c.exact, shape: 'dashed' }, 'true rule F(x) = x/2'], [{ colour: c.correction, shape: 'square' }, 'model G(x) = x/2 + 0.1'], [{ colour: c.derived }, 'rollout error']]} />
  </DynFigure>;
}

// D57 — sensitive dependence in the Lorenz flow: two starts 10⁻⁸ apart on the computed path.
const LORENZ_PAIR_STEP = 0.005;
const LORENZ_PAIR_STEPS = 5000;
let lorenzPairCache = null;
function lorenzPair() {
  if (lorenzPairCache) return lorenzPairCache;
  const field = ([x, y, z]) => [SIGMA * (y - x), x * (28 - z) - y, x * y - BETA * z];
  const step = state => {
    const h = LORENZ_PAIR_STEP;
    const shift = (s, k, a) => s.map((v, i) => v + a * k[i]);
    const k1 = field(state), k2 = field(shift(state, k1, h / 2)), k3 = field(shift(state, k2, h / 2)), k4 = field(shift(state, k3, h));
    return state.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
  };
  // The reference start is the state at t = 24 of the path drawn above, from (1, 1, 1).
  let start = [1, 1, 1];
  for (let i = 0; i < 4800; i += 1) start = step(start);
  let a = start, b = [start[0] + 1e-8, start[1], start[2]];
  const rows = [{ time: 0, a, b, gap: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }];
  for (let i = 1; i <= LORENZ_PAIR_STEPS; i += 1) {
    a = step(a); b = step(b);
    rows.push({ time: i * LORENZ_PAIR_STEP, a, b, gap: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) });
  }
  const firstLarge = rows.find(row => row.gap > 1);
  lorenzPairCache = { start, rows, firstLarge, last: rows[rows.length - 1] };
  return lorenzPairCache;
}

export function LorenzSeparation() {
  const { start, rows, firstLarge, last } = lorenzPair();
  const late = rows.filter(row => row.time >= 20);
  const thin = rows.filter((_, i) => i % 4 === 0);
  return <DynFigure id="D57" label="Two Lorenz trajectories from starts 10⁻⁸ apart, in the x–z projection, with their base-10 log separation"
    caption={<>Both starts lie on the computed path at ρ = 28: the reference is its state at t = 24, ({start.map(v => dynNumber(v, 4)).join(', ')}), and the partner differs by 10⁻⁸ in x. Same RK4 step h = 0.005 for both, 25 further time units. Upper: the two paths are indistinguishable for a long time; their last five time units are drawn thicker, and they end at different places (circle and square). Lower: the separation grows roughly along the dashed line of slope 0.906/ln 10 per time unit, first exceeds 1 at t ≈ {dynNumber(firstLarge.time, 3)}, and is {dynNumber(last.gap, 3)} at t = 25, the size of the attractor. Growth stops there; it cannot continue past the attractor's scale.</>}>
    <DynPlot label="x–z projection: reference path amber, partner path dashed blue; they separate in the final time units" xDomain={[-25, 25]} yDomain={[0, 55]} width={400} height={300}
      xTicks={[-25, 0, 25]} yTicks={[0, 55]} xLabel="x" yLabel="z"
      series={[{ points: thin.map(r => [r.a[0], r.a[2]]), colour: '#efb95f55', width: 1 },
        { points: late.map(r => [r.a[0], r.a[2]]), colour: c.first, width: 2 },
        { points: late.map(r => [r.b[0], r.b[2]]), colour: c.second, width: 2, dashed: true }]}>
      {({ x, y }) => <g>
        <DynPoint x={x(last.a[0])} y={y(last.a[2])} colour={c.first} r={6} />
        <DynPoint x={x(last.b[0])} y={y(last.b[2])} kind="square" colour={c.second} r={5} />
      </g>}
    </DynPlot>
    <DynPlot label="Base-10 log of the separation against time, rising from −8 to about 1" xDomain={[0, 25]} yDomain={[-9, 2]} height={220}
      xTicks={[0, 10, 20, 25]} yTicks={[-8, -4, 0]} xLabel="time after the split" yLabel="log₁₀ separation"
      series={[{ points: rows.filter((_, i) => i % 5 === 0).map(r => [r.time, Math.log10(r.gap)]), colour: c.correction, width: 1.6 },
        { points: [[0, -8], [25, -8 + 25 * 0.906 / Math.LN10]], colour: c.exact, dashed: true }]} />
    <DynKey items={[[{ colour: c.first }, 'reference path'], [{ colour: c.second, shape: 'dashed' }, 'partner from 10⁻⁸ away'], [{ colour: c.correction }, 'log₁₀ separation'], [{ colour: c.exact, shape: 'dashed' }, 'slope of λ ≈ 0.906 per time unit']]} />
  </DynFigure>;
}
