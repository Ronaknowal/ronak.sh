import { useMemo } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import {
  DynArrow, DynFigure, DynKey, DynNumberEditor, DynPlot, DynPoint, DynScene, DynText,
  createFamily, dynClean, dynColours as c, dynNumber, dynSamples, numberValidator, useFamily,
} from './DynamicalSystemsReadingPrimitives.jsx';
import { planarField, planarTrace } from '../../data/dynamical-systems-models.js';
import { hopfOrbit, hopfRadius, transientState } from '../../data/dynamical-systems-reading-models.js';

const TWO_PI = 2 * Math.PI;
const unitStart = numberValidator(-1, 1);

function StartEditors({ family, s, names = ['q0', 'p0'] }) {
  return <>{names.map((name, index) => <DynNumberEditor key={name} name={index === 0 ? 'start q₀' : 'start p₀'}
    value={s[name]} draft={s.drafts[name]} validate={unitStart} hint="in [−1, 1]"
    onDraft={text => family.draft(name, text)} onCommit={value => family.set({ [name]: value })} />)}</>;
}

function TimeCursor({ family, s, max = 320, step = 1, label = 'time index' }) {
  return <FlowSlider name={label} value={s.cursor} min={0} max={max} step={step}
    format={value => String(value)} onChange={cursor => family.set({ cursor, exact: false })} />;
}

// A field-arrow grid for a planar rule, normalized so arrows show direction.
function FieldArrows({ x, y, field, extent, count = 7, colour = c.faint }) {
  const marks = [];
  for (let i = 0; i < count; i += 1) for (let j = 0; j < count; j += 1) {
    const q = -extent + 2 * extent * (i + 0.5) / count;
    const p = -extent + 2 * extent * (j + 0.5) / count;
    const [dq, dp] = field(q, p);
    const size = Math.hypot(dq, dp);
    if (size < 1e-9) continue;
    const scale = 0.32 * extent / count / size;
    marks.push(<DynArrow key={`${i}-${j}`} x1={x(q - dq * scale)} y1={y(p - dp * scale)} x2={x(q + dq * scale)} y2={y(p + dp * scale)}
      colour={colour} width={1.3} head={5} />);
  }
  return <g>{marks}</g>;
}

// ---------- L2 centre family, D16 and D17 ----------
const centre = createFamily({ q0: 1, p0: 0, cursor: 160 });

function useCentre() {
  const s = useFamily(centre);
  const trace = useMemo(() => planarTrace({ mode: 'center', initial: [s.q0, s.p0], duration: 4 * Math.PI, steps: 320 }), [s.q0, s.p0]);
  return [s, trace];
}

function CentreControls({ s }) {
  return <FlowControls>
    <FlowChoice label="start (q₀, p₀)" options={[['1,0', '(1, 0)'], ['0,1', '(0, 1)'], ['0.5,-0.5', '(0.5, −0.5)'], ['0,0', '(0, 0)']]}
      value={`${s.q0},${s.p0}`} onChange={key => { const [q0, p0] = key.split(',').map(Number); centre.set({ q0, p0 }); }} />
    <TimeCursor family={centre} s={s} />
    <button type="button" onClick={centre.reset}>Reset start (1, 0), index 160</button>
  </FlowControls>;
}

export function PhasePlaneAndClock() {
  const [s, trace] = useCentre();
  const row = trace.rows[s.cursor];
  return <FlowLab id="D16" label="One rotating state seen as a phase curve and two time traces">
    <DynFigure id="D16" label="Phase plane of q′ = −p, p′ = q with linked coordinate traces">
      <DynPlot label={`Phase plane: circle through the start (${dynNumber(s.q0)}, ${dynNumber(s.p0)}); selected state (${dynNumber(dynClean(row.position[0]), 4)}, ${dynNumber(dynClean(row.position[1]), 4)})`}
        xDomain={[-2, 2]} yDomain={[-2, 2]} equal width={360} height={360} xTicks={[-2, 0, 2]} yTicks={[-2, 0, 2]} xLabel="q" yLabel="p"
        series={[{ points: trace.rows.map(r => r.position), colour: c.derived }]}>
        {({ x, y }) => <g>
          <FieldArrows x={x} y={y} extent={2} field={(q, p) => [-p, q]} />
          <DynPoint x={x(s.q0)} y={y(s.p0)} kind="ring" colour={c.guide} r={5} />
          <DynPoint x={x(row.position[0])} y={y(row.position[1])} colour={c.text} r={6} />
        </g>}
      </DynPlot>
      <DynPlot label="q(t) and p(t) over one 4π window with a cursor at the selected time" xDomain={[0, 4 * Math.PI]} margin={{ right: 44 }} yDomain={[-1.5, 1.5]}
        xTicks={[0, TWO_PI, 4 * Math.PI]} yTicks={[-1, 0, 1]} xLabel="time t (ticks at 0, 2π, 4π)" yLabel="coordinate" height={220}
        series={[{ points: trace.rows.map(r => [r.time, r.position[0]]), colour: c.first }, { points: trace.rows.map(r => [r.time, r.position[1]]), colour: c.second, dashed: true }]}
        references={[{ axis: 'x', value: row.time, colour: c.text }]} />
      <DynKey items={[[{ colour: c.first }, 'q(t)'], [{ colour: c.second, shape: 'dashed' }, 'p(t)'], [{ colour: c.derived }, 'phase curve'], [{ colour: c.text, shape: 'dot' }, 'selected state']]} />
    </DynFigure>
    <CentreControls s={s} />
    <FlowReadout>At t = <strong>{dynNumber(row.time, 4)}</strong> the state is (<strong>{dynNumber(dynClean(row.position[0]), 4)}</strong>, <strong>{dynNumber(dynClean(row.position[1]), 4)}</strong>); its radius stays {dynNumber(Math.hypot(s.q0, s.p0), 4)}.</FlowReadout>
  </FlowLab>;
}

export function ComponentZeroLines() {
  const [s, trace] = useCentre();
  const row = trace.rows[s.cursor];
  return <FlowLab id="D17" label="Nullclines of the centre field">
    <DynFigure id="D17" label="Horizontal nullcline p = 0 where q′ = 0 and vertical nullcline q = 0 where p′ = 0">
      <DynPlot label="Equal-scale plane with the two coordinate axes as nullclines and short field arrows on them" xDomain={[-2, 2]} yDomain={[-2, 2]} equal width={360} height={360}
        xTicks={[-2, 0, 2]} yTicks={[-2, 0, 2]} xLabel="q" yLabel="p">
        {({ x, y }) => <g>
          <line x1={x(-2)} x2={x(2)} y1={y(0)} y2={y(0)} stroke={c.first} strokeWidth={3} strokeDasharray="10 5" />
          <line x1={x(0)} x2={x(0)} y1={y(-2)} y2={y(2)} stroke={c.second} strokeWidth={3} strokeDasharray="2 4" />
          {[-1.5, -0.75, 0.75, 1.5].map(v => <g key={v}>
            <DynArrow x1={x(v)} y1={y(0)} x2={x(v)} y2={y(0.45 * Math.sign(v))} colour={c.first} />
            <DynArrow x1={x(0)} y1={y(v)} x2={x(-0.45 * Math.sign(v))} y2={y(v)} colour={c.second} />
          </g>)}
          <DynPoint x={x(0)} y={y(0)} kind="neutral" colour={c.text} />
          <DynPoint x={x(row.position[0])} y={y(row.position[1])} colour={c.text} r={6} />
          <DynText x={x(2) - 4} y={y(0) + 22} anchor="end" colour={c.first}>q′ = 0</DynText>
          <DynText x={x(2) - 4} y={y(0) + 46} anchor="end" colour={c.first}>on p = 0</DynText>
          <DynText x={x(0) + 8} y={y(2) + 16} colour={c.second}>p′ = 0 on q = 0</DynText>
        </g>}
      </DynPlot>
    </DynFigure>
    <FlowReadout>On p = 0 the arrows are vertical; on q = 0 they are horizontal. Only their intersection (0, 0) has both components zero; its dashed ring with a centre dot marks a centre, stable but not attracting. The selected state from the previous drawing is (<strong>{dynNumber(dynClean(row.position[0]), 4)}</strong>, <strong>{dynNumber(dynClean(row.position[1]), 4)}</strong>).</FlowReadout>
  </FlowLab>;
}

// ---------- L2 comparison family, D18 ----------
const comparison = createFamily({ mode: 'center', q0: 1, p0: 0, cursor: 160 });
const MODES = { center: { extent: 2, duration: 4 * Math.PI, text: 'centre (−p, q)' }, spiral: { extent: 2, duration: 4 * Math.PI, text: 'spiral (−0.4q − p, q − 0.4p)' }, saddle: { extent: 5.5, duration: 4, text: 'saddle (0.4q, −0.5p)' } };

export function CentreSpiralSaddle() {
  const s = useFamily(comparison);
  const mode = MODES[s.mode];
  const trace = useMemo(() => planarTrace({ mode: s.mode, initial: [s.q0, s.p0], duration: mode.duration, steps: 320 }), [s.mode, s.q0, s.p0, mode.duration]);
  const row = trace.rows[s.cursor];
  const clipped = trace.rows.some(r => Math.abs(r.position[0]) > mode.extent || Math.abs(r.position[1]) > mode.extent);
  return <FlowLab id="D18" label="Centre, spiral and saddle from the same start">
    <DynFigure id="D18" label={`Phase portrait of the ${mode.text} field`}>
      <DynPlot label={`${mode.text}: path from (${dynNumber(s.q0)}, ${dynNumber(s.p0)}) over 0 ≤ t ≤ ${s.mode === 'saddle' ? '4' : '4π'}`} xDomain={[-mode.extent, mode.extent]} yDomain={[-mode.extent, mode.extent]}
        equal width={360} height={360} xTicks={[-mode.extent, 0, mode.extent]} yTicks={[-mode.extent, 0, mode.extent]} xLabel="q" yLabel="p"
        series={[{ points: trace.rows.map(r => r.position), colour: c.derived }]}>
        {({ x, y }) => <g>
          <FieldArrows x={x} y={y} extent={mode.extent} field={(q, p) => planarField(s.mode, [q, p])} />
          <DynPoint x={x(s.q0)} y={y(s.p0)} kind="ring" colour={c.guide} r={5} />
          {Math.abs(row.position[0]) <= mode.extent && Math.abs(row.position[1]) <= mode.extent &&
            <DynPoint x={x(row.position[0])} y={y(row.position[1])} colour={c.text} r={6} />}
        </g>}
      </DynPlot>
      <DynPlot label="Radius against time for the same path" xDomain={[0, mode.duration]} margin={{ right: 44 }} yDomain={[0, mode.extent * 1.1]}
        xTicks={[0, mode.duration]} yTicks={s.mode === 'saddle' ? [0, mode.extent] : [0, 1, mode.extent]} xLabel={`time t (horizon ${s.mode === 'saddle' ? '4' : '4π'})`} yLabel="distance from origin" height={210}
        series={[{ points: trace.rows.map(r => [r.time, r.radius]), colour: c.derived }]}
        references={[{ axis: 'x', value: row.time, colour: c.text }]} />
    </DynFigure>
    <FlowControls>
      <FlowChoice label="field" options={[['center', 'centre'], ['spiral', 'spiral'], ['saddle', 'saddle']]} value={s.mode} onChange={value => comparison.set({ mode: value })} />
      <StartEditors family={comparison} s={s} />
      <TimeCursor family={comparison} s={s} />
      <button type="button" onClick={comparison.reset}>Reset centre, (1, 0)</button>
    </FlowControls>
    <FlowReadout>{s.mode === 'saddle' ? 'Horizon 4, extent ±5.5. ' : 'Horizon 4π, extent ±2. '}At t = {dynNumber(row.time, 4)} the state is (<strong>{dynNumber(dynClean(row.position[0]), 4)}</strong>, <strong>{dynNumber(dynClean(row.position[1]), 4)}</strong>), distance <strong>{dynNumber(row.radius, 4)}</strong>.{clipped ? ' Part of this path leaves the drawn square; the readout keeps the full state.' : ''}</FlowReadout>
  </FlowLab>;
}

// ---------- L3 transient family, D19 and D20 ----------
const transient = createFamily({ q0: 0, p0: 1, cursor: 160, exact: false });
const TRANSIENT_T = 6;

function useTransient() {
  const s = useFamily(transient);
  const rows = useMemo(() => Array.from({ length: 321 }, (_, i) => transientState(s.q0, s.p0, TRANSIENT_T * i / 320)), [s.q0, s.p0]);
  const selected = s.exact ? transientState(s.q0, s.p0, Math.log(2)) : rows[s.cursor];
  return [s, rows, selected];
}

function TransientControls({ s }) {
  return <FlowControls>
    <StartEditors family={transient} s={s} />
    <TimeCursor family={transient} s={s} />
    <button type="button" aria-pressed={s.exact} onClick={() => transient.set({ exact: true })}>Select exact t = ln 2</button>
    <button type="button" onClick={transient.reset}>Reset start (0, 1)</button>
  </FlowControls>;
}

export function CoordinateTransfer() {
  const [s, rows, selected] = useTransient();
  const early = rows.filter(r => r.time <= 6.01);
  return <FlowLab id="D19" label="A decaying p feeds q through the coupling 6">
    <DynFigure id="D19" label="Components of q′ = −q + 6p, p′ = −2p">
      <DynScene label="Coupling diagram: p decays at rate 2 and sends 6p into q, which decays at rate 1" width={440} height={120}>
        <circle cx={110} cy={60} r={34} fill="none" stroke={c.second} strokeWidth={2} />
        <circle cx={330} cy={60} r={34} fill="none" stroke={c.first} strokeWidth={2} />
        <DynText x={110} y={66} anchor="middle" colour={c.second} size={18}>p</DynText>
        <DynText x={330} y={66} anchor="middle" colour={c.first} size={18}>q</DynText>
        <DynArrow x1={146} y1={60} x2={292} y2={60} colour={c.derived} width={2.4} />
        <DynText x={220} y={50} anchor="middle" colour={c.derived}>transfer +6p</DynText>
        <DynArrow x1={110} y1={96} x2={110} y2={116} colour={c.guide} /><DynText x={124} y={114} colour={c.guide}>decay −2p</DynText>
        <DynArrow x1={330} y1={96} x2={330} y2={116} colour={c.guide} /><DynText x={344} y={114} colour={c.guide}>decay −q</DynText>
      </DynScene>
      <DynPlot label="Over 0 ≤ t ≤ 6: p, the direct part of q, the transferred part of q and the total q" xDomain={[0, 6]} yDomain={[-2, 2]}
        xTicks={[0, Math.log(2), 3, 6]} yTicks={[-2, 0, 1.5]} xLabel="time t (first tick ln 2)" yLabel="component" height={240}
        series={[
          { points: early.map(r => [r.time, r.p]), colour: c.second, dashed: true },
          { points: early.map(r => [r.time, r.direct]), colour: c.exact, dotted: true },
          { points: early.map(r => [r.time, r.transferred]), colour: c.derived },
          { points: early.map(r => [r.time, r.q]), colour: c.first, width: 3 },
        ]}
        references={selected.time <= 6 ? [{ axis: 'x', value: selected.time, colour: c.text }] : []} />
      <DynKey items={[[{ colour: c.second, shape: 'dashed' }, <>p = p₀e<sup>−2t</sup></>], [{ colour: c.exact, shape: 'dotted' }, <>direct q₀e<sup>−t</sup></>], [{ colour: c.derived }, <>transferred 6p₀e<sup>−t</sup>(1 − e<sup>−t</sup>)</>], [{ colour: c.first }, 'total q']]} />
    </DynFigure>
    <TransientControls s={s} />
    <FlowReadout>At t = <strong>{dynNumber(selected.time, 6)}</strong>{s.exact ? ' (exact ln 2)' : ''}: direct {dynNumber(selected.direct, 6)} + transferred {dynNumber(selected.transferred, 6)} = q <strong>{dynNumber(selected.q, 6)}</strong>; p = <strong>{dynNumber(selected.p, 6)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function TransientNorm() {
  const [s, rows, selected] = useTransient();
  const initialNorm = Math.hypot(s.q0, s.p0);
  return <FlowLab id="D20" label="Distance from the origin first grows, then decays">
    <DynFigure id="D20" label="State plane and Euclidean norm of the transient system">
      <DynPlot label={`State plane: path from (${dynNumber(s.q0)}, ${dynNumber(s.p0)}) with the selected state`} xDomain={[-2.5, 2.5]} yDomain={[-2.5, 2.5]} equal width={340} height={340}
        xTicks={[-2.5, 0, 2.5]} yTicks={[-2.5, 0, 2.5]} xLabel="q" yLabel="p" series={[{ points: rows.map(r => [r.q, r.p]), colour: c.derived }]}>
        {({ x, y }) => <g>
          <circle cx={x(0)} cy={y(0)} r={(x(1) - x(0)) * initialNorm} fill="none" stroke={c.guide} strokeDasharray="4 4" />
          <DynPoint x={x(s.q0)} y={y(s.p0)} kind="ring" colour={c.guide} r={5} />
          <DynPoint x={x(selected.q)} y={y(selected.p)} colour={c.text} r={6} />
        </g>}
      </DynPlot>
      <DynPlot label="Norm against time with a dashed line at the initial norm" xDomain={[0, 6]} yDomain={[0, 2.5]}
        xTicks={[0, Math.log(2), 3, 6]} yTicks={[0, 1, 1.520691, 2.5]} xLabel="time t (first tick ln 2)" yLabel="‖(q, p)‖" height={230}
        series={[{ points: rows.filter(r => r.time <= 6.01).map(r => [r.time, r.norm]), colour: c.derived }]}
        references={[{ axis: 'y', value: initialNorm, colour: c.guide }, ...(selected.time <= 6 ? [{ axis: 'x', value: selected.time, colour: c.text }] : [])]} />
    </DynFigure>
    <TransientControls s={s} />
    <FlowReadout>Initial norm {dynNumber(initialNorm, 6)}; at t = <strong>{dynNumber(selected.time, 6)}</strong>{s.exact ? ' (exact ln 2)' : ''} the state is ({dynNumber(selected.q, 6)}, {dynNumber(selected.p, 6)}) with norm <strong>{dynNumber(selected.norm, 6)}</strong>{selected.norm > initialNorm + 1e-12 ? ', larger than at the start' : ''}.</FlowReadout>
  </FlowLab>;
}

// D21 — radial and tangential parts of the Hopf field at one point (a = 1 for this drawing only).
/** Runs of a circle of the given radius about the origin that lie inside the window, in order around it. */
function circleRuns(radius, [q0, q1], [p0, p1]) {
  const inside = ([q, p]) => q >= q0 && q <= q1 && p >= p0 && p <= p1;
  const points = dynSamples(0, 2 * Math.PI, t => t, 240).map(([t]) => [radius * Math.cos(t), radius * Math.sin(t)]);
  const runs = []; let run = null;
  for (const point of points) {
    if (inside(point)) { if (!run) { run = []; runs.push(run); } run.push(point); } else run = null;
  }
  // The samples start and end at angle 0: join a run that crosses it.
  if (runs.length > 1 && inside(points[0]) && inside(points[points.length - 1])) runs[0] = [...runs.pop(), ...runs[0]];
  return runs.filter(r => r.length > 1);
}
export function RadialTangential() {
  return <DynFigure id="D21" label="Rate at (0.3, 0.4) split into radial and tangential parts"
    caption="With a = 1 at (q, p) = (0.3, 0.4), radius r = 0.5. The radial rate (0.225, 0.3) points along the ray, the tangential rate (−0.4, 0.3) is perpendicular to it, and their sum (−0.175, 0.6) is the full rate. So r′ = 0.375 and θ′ = 1. The later investigation uses a = 0.25.">
    <DynKey items={[[{ colour: c.text, marker: 'filled' }, 'point (0.3, 0.4), radius r = 0.5'], [{ colour: c.guide, shape: 'dashed' }, 'ray and circle through the point'], [{ colour: c.derived }, 'radial rate'], [{ colour: c.second }, 'tangential rate'], [{ colour: c.first }, 'total rate']]} />
    <DynPlot label="Point (0.3, 0.4) with radial, tangential and total rate arrows" xDomain={[-0.45, 0.7]} yDomain={[-0.1, 1.1]} equal width={400} height={420}
      xTicks={[0, 0.3, 0.7]} yTicks={[0, 0.4, 1]} xLabel="q" yLabel="p">
      {({ x, y }) => {
        const scale = 1;
        return <g>
          {/* The radius-0.5 circle, drawn only inside the plotted window so it stays clear of the tick values.
              The arc is split into its in-window runs, so no chord joins the ends of a removed piece. */}
          {circleRuns(0.5, [-0.45, 0.7], [-0.1, 1.1]).map((run, k) => <polyline key={k} points={run.map(([q, p]) => `${x(q)},${y(p)}`).join(' ')} fill="none" stroke={c.guide} strokeDasharray="4 4" />)}
          <line x1={x(0)} y1={y(0)} x2={x(0.6)} y2={y(0.8)} stroke={c.guide} strokeDasharray="4 4" />
          <DynArrow x1={x(0.3)} y1={y(0.4)} x2={x(0.3 + 0.225 * scale)} y2={y(0.4 + 0.3 * scale)} colour={c.derived} />
          <DynArrow x1={x(0.525)} y1={y(0.7)} x2={x(0.125)} y2={y(1.0)} colour={c.second} />
          <DynArrow x1={x(0.3)} y1={y(0.4)} x2={x(0.125)} y2={y(1.0)} colour={c.first} width={2.6} />
          <DynPoint x={x(0.3)} y={y(0.4)} colour={c.text} />
          <DynText x={x(0.44)} y={y(0.5)} colour={c.derived}>radial</DynText>
          <DynText x={x(0.36)} y={y(0.92)} colour={c.second}>tangential</DynText>
          {/* Left of the amber arrow, just above the circle and clear of the vertical axis. */}
          <DynText x={x(0.215)} y={y(0.56)} anchor="end" colour={c.first}>total</DynText>
        </g>;
      }}
    </DynPlot>
  </DynFigure>;
}

// ---------- L4 radius family, D22, D24 and D25 ----------
const hopf = createFamily({ a: 0.25, r0: 0.3, cursor: 160, phi: Math.PI / 4 });

function useHopf() {
  const s = useFamily(hopf);
  const reference = useMemo(() => hopfOrbit({ a: s.a, r0: s.r0 }), [s.a, s.r0]);
  return [s, reference];
}

// D22 changes the rule and start; D24 asks only about the phase gap; D25 about returns.
function HopfControls({ s, mode }) {
  const PHASES = [[0, '0'], [Math.PI / 8, 'π/8'], [Math.PI / 4, 'π/4'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']];
  return <FlowControls>
    {mode !== 'phase' && <FlowChoice label="parameter a" options={[[-0.25, '−0.25'], [0, '0'], [0.25, '0.25'], [1, '1']]} value={s.a} onChange={a => hopf.set({ a })} />}
    {mode !== 'phase' && <FlowSlider name="start radius r₀" value={s.r0} min={0} max={1.5} step={0.05} onChange={r0 => hopf.set({ r0 })} />}
    {mode === 'phase' && <FlowChoice label="comparison phase φ" options={PHASES} value={s.phi} onChange={phi => hopf.set({ phi })} />}
    {mode !== 'return' && <TimeCursor family={hopf} s={s} />}
    {mode === 'phase'
      ? <button type="button" onClick={() => hopf.set({ phi: Math.PI / 4, cursor: 160 })}>Reset φ = π/4, index 160</button>
      : <button type="button" onClick={() => hopf.set(mode === 'return' ? { a: 0.25, r0: 0.3 } : { a: 0.25, r0: 0.3, cursor: 160 })}>Reset a = 0.25, r₀ = 0.3</button>}
  </FlowControls>;
}

function RadialLine({ a }) {
  const left = 30, right = 410, x = r => left + r / 1.6 * (right - left);
  const target = a > 0 ? Math.sqrt(a) : null;
  return <DynScene label={`Radial phase line for r′ = a r − r³ with a = ${dynNumber(a)}`} width={440} height={94}>
    <line x1={left} x2={right} y1={40} y2={40} stroke={c.guide} />
    {target ? <>
      <DynArrow x1={x(0) + 10} y1={40} x2={x(target) - 12} y2={40} colour={c.derived} />
      <DynArrow x1={x(1.6) - 6} y1={40} x2={x(target) + 12} y2={40} colour={c.derived} />
      <DynPoint x={x(0)} y={40} kind="open" colour={c.text} /><DynPoint x={x(target)} y={40} colour={c.derived} />
      <DynText x={x(target)} y={70} anchor="middle" colour={c.derived}>√a = {dynNumber(target, 4)}</DynText>
    </> : <><DynArrow x1={x(1.6) - 6} y1={40} x2={x(0) + 12} y2={40} colour={c.derived} /><DynPoint x={x(0)} y={40} colour={c.text} /></>}
    <DynText x={x(0)} y={70} anchor="middle" colour={c.text}>0</DynText>
    <DynText x={right} y={20} anchor="end" colour="#c8c5bf">radius r</DynText>
  </DynScene>;
}

export function AttractingRadius() {
  const [s, reference] = useHopf();
  const row = reference[s.cursor];
  return <FlowLab id="D22" label="The radius equation selects an attracting circle">
    <DynFigure id="D22" label="Hopf normal-form orbit, its radius over time and the radial phase line">
      <DynPlot label={`Orbit from radius ${dynNumber(s.r0)} for a = ${dynNumber(s.a)}`} xDomain={[-1.6, 1.6]} yDomain={[-1.6, 1.6]} equal width={340} height={340}
        xTicks={[-1.6, 0, 1.6]} yTicks={[-1.6, 0, 1.6]} xLabel="q" yLabel="p" series={[{ points: reference.map(r => [r.q, r.p]), colour: c.first }]}>
        {({ x, y }) => <g>
          {s.a > 0 && <circle cx={x(0)} cy={y(0)} r={(x(1) - x(0)) * Math.sqrt(s.a)} fill="none" stroke={c.derived} strokeDasharray="6 4" />}
          <DynPoint x={x(0)} y={y(0)} kind={s.a > 0 ? 'open' : 'filled'} colour={c.text} r={4} />
          <DynPoint x={x(row.q)} y={y(row.p)} colour={c.text} r={6} />
        </g>}
      </DynPlot>
      <DynPlot label="Radius r(t) over 0 ≤ t ≤ 4π" xDomain={[0, 4 * Math.PI]} margin={{ right: 44 }} yDomain={[0, 1.6]} xTicks={[0, TWO_PI, 4 * Math.PI]} yTicks={[0, 0.5, 1, 1.6]}
        xLabel="time t (ticks 0, 2π, 4π)" yLabel="radius r" height={210} series={[{ points: reference.map(r => [r.time, r.radius]), colour: c.derived }]}
        references={[{ axis: 'x', value: row.time, colour: c.text }, ...(s.a > 0 ? [{ axis: 'y', value: Math.sqrt(s.a), colour: c.derived }] : [])]} />
      <RadialLine a={s.a} />
    </DynFigure>
    <HopfControls s={s} mode="radius" />
    <FlowReadout>a = <strong>{dynNumber(s.a)}</strong>, r₀ = <strong>{dynNumber(s.r0)}</strong>: at t = {dynNumber(row.time, 4)} the radius is <strong>{dynNumber(row.radius, 6)}</strong>. {s.r0 === 0 ? 'Radius 0 is the stationary origin, which has no angle.' : s.a > 0 ? `Nonzero radii approach √a = ${dynNumber(Math.sqrt(s.a), 4)}.` : s.a === 0 ? 'Radii decrease to 0 algebraically.' : 'Radii decrease to 0 exponentially.'}</FlowReadout>
  </FlowLab>;
}

// D23 — the squared radius u = r² turns the radius equation into a logistic equation.
export function SquaredRadius() {
  const a = 0.25, r0 = 0.3;
  const rCurve = dynSamples(0, 4 * Math.PI, t => hopfRadius(a, r0, t));
  return <DynFigure id="D23" label="Radius and squared radius for a = 0.25 from r₀ = 0.3"
    caption="Substituting u = r² turns r′ = a r − r³ into u′ = 2u(a − u), which separates and solves exactly. From r₀ = 0.3 (u₀ = 0.09) the curves approach u = 0.25 and r = 0.5. The two plots use different vertical units; the a = 0 limit is u₀/(1 + 2u₀t).">
    <DynScene label="Operation strip: r to u = r², solve u′ = 2u(a − u), return r = √u" width={440} height={70}>
      {m => {
        // Terms and arrows share the width; each arrow keeps a gap from the terms at any label size.
        const terms = [['r', c.derived], ['u = r²', c.first], ['solve u(t)', c.first], ['r = √u', c.derived]];
        const widths = terms.map(([text]) => [...text].length * 0.62 * 16 * m), gap = 10;
        const arrow = (420 - widths.reduce((a, b) => a + b, 0) - 6 * gap) / 3;
        let cursor = 10;
        return terms.map(([text, colour], i) => {
          const start = cursor; cursor += widths[i] + (i < 3 ? 2 * gap + arrow : 0);
          return <g key={text}><DynText x={start + widths[i] / 2} y={40} anchor="middle" colour={colour}>{text}</DynText>
            {i < 3 && <DynArrow x1={start + widths[i] + gap} y1={35} x2={start + widths[i] + gap + arrow} y2={35} colour={c.guide} />}</g>;
        });
      }}
    </DynScene>
    <div className="dyn-stack">
      <DynPlot label="u(t) from 0.09 toward 0.25" xDomain={[0, 4 * Math.PI]} yDomain={[0, 0.3]} width={440} height={220} margin={{ right: 44 }} xTicks={[0, TWO_PI, 4 * Math.PI]} yTicks={[0, 0.09, 0.25]}
        xLabel="time t" yLabel="u = r²" series={[{ points: rCurve.map(([t, r]) => [t, r * r]), colour: c.first }]} references={[{ axis: 'y', value: 0.25 }]} />
      <DynPlot label="r(t) from 0.3 toward 0.5" xDomain={[0, 4 * Math.PI]} yDomain={[0, 0.6]} width={440} height={220} margin={{ right: 44 }} xTicks={[0, TWO_PI, 4 * Math.PI]} yTicks={[0, 0.3, 0.5]}
        xLabel="time t" yLabel="r" series={[{ points: rCurve, colour: c.derived }]} references={[{ axis: 'y', value: 0.5 }]} />
    </div>
  </DynFigure>;
}

export function OrbitalPhase() {
  const [s, reference] = useHopf();
  const row = reference[s.cursor];
  const other = { q: row.radius * Math.cos(row.time + s.phi), p: row.radius * Math.sin(row.time + s.phi) };
  const distance = 2 * row.radius * Math.abs(Math.sin(s.phi / 2));
  const limit = s.a > 0 && s.r0 > 0 ? 2 * Math.sqrt(s.a) * Math.abs(Math.sin(s.phi / 2)) : 0;
  return <FlowLab id="D24" label="Two starts with the same radius keep their phase gap">
    <DynFigure id="D24" label="Reference start and a comparison start rotated by φ">
      <DynPlot label="Two orbits with equal radius and a chord between their equal-time points" xDomain={[-1.6, 1.6]} yDomain={[-1.6, 1.6]} equal width={340} height={340}
        xTicks={[-1.6, 0, 1.6]} yTicks={[-1.6, 0, 1.6]} xLabel="q" yLabel="p"
        series={[{ points: reference.map(r => [r.q, r.p]), colour: c.first }, { points: reference.map(r => [r.radius * Math.cos(r.time + s.phi), r.radius * Math.sin(r.time + s.phi)]), colour: c.second, dashed: true }]}>
        {({ x, y }) => <g>
          <line x1={x(0)} y1={y(0)} x2={x(row.q)} y2={y(row.p)} stroke={c.first} strokeDasharray="3 3" />
          <line x1={x(0)} y1={y(0)} x2={x(other.q)} y2={y(other.p)} stroke={c.second} strokeDasharray="3 3" />
          <line x1={x(row.q)} y1={y(row.p)} x2={x(other.q)} y2={y(other.p)} stroke={c.correction} strokeWidth={2.5} />
          <DynPoint x={x(row.q)} y={y(row.p)} colour={c.first} r={6} /><DynPoint x={x(other.q)} y={y(other.p)} kind="square" colour={c.second} r={5} />
        </g>}
      </DynPlot>
      <DynPlot label="Equal-time distance 2r(t)|sin(φ/2)| over 0 ≤ t ≤ 4π" xDomain={[0, 4 * Math.PI]} margin={{ right: 44 }} yDomain={[0, 1.6]} xTicks={[0, TWO_PI, 4 * Math.PI]} yTicks={[0, 0.382683, 1.6]}
        xLabel="time t" yLabel="distance" height={210} series={[{ points: reference.map(r => [r.time, 2 * r.radius * Math.abs(Math.sin(s.phi / 2))]), colour: c.correction }]}
        references={[{ axis: 'x', value: row.time, colour: c.text }]} />
      <DynKey items={[[{ colour: c.first, shape: 'dot' }, 'reference start, angle 0'], [{ colour: c.second, shape: 'square' }, 'comparison start, angle φ'], [{ colour: c.correction }, 'equal-time distance']]} />
    </DynFigure>
    <HopfControls s={s} mode="phase" />
    <FlowReadout>φ = <strong>{dynNumber(s.phi, 6)}</strong>: at t = {dynNumber(row.time, 4)} the two states are <strong>{dynNumber(distance, 6)}</strong> apart; the limiting distance is <strong>{dynNumber(limit, 6)}</strong>{s.a > 0 && s.r0 > 0 && s.phi !== 0 ? ', not zero: both reach the circle but keep their phase gap' : ''}.</FlowReadout>
  </FlowLab>;
}

export function ReturnSection() {
  const [s, reference] = useHopf();
  const returns = [0, 160, 320].map(index => reference[index].radius);
  const P = r => hopfRadius(s.a, r, TWO_PI);
  const multiplier = s.a > 0 ? Math.exp(-4 * Math.PI * s.a) : null;
  return <FlowLab id="D25" label="A Poincaré section turns one revolution into a map">
    <DynFigure id="D25" label="Section on the positive q-axis and the return map P">
      <DynPlot label="Orbit crossing the positive q-axis upward at times 0, 2π and 4π" xDomain={[-1.6, 1.6]} yDomain={[-1.6, 1.6]} equal width={340} height={340}
        xTicks={[-1.6, 0, 1.6]} yTicks={[-1.6, 0, 1.6]} xLabel="q" yLabel="p" series={[{ points: reference.map(r => [r.q, r.p]), colour: c.first, width: 1.6 }]}>
        {({ x, y }) => <g>
          <line x1={x(0)} x2={x(1.6)} y1={y(0)} y2={y(0)} stroke={c.derived} strokeWidth={3} />
          {returns.map((r, i) => r > 0 && <DynPoint key={i} x={x(r)} y={y(0)} kind={i === 0 ? 'ring' : 'filled'} colour={i === 0 ? c.guide : c.derived} r={i === 0 ? 4 : 5} />)}
        </g>}
      </DynPlot>
      <DynPlot label="Return map P(r) against the diagonal with the cobweb r₀ → P(r₀) → P²(r₀)" xDomain={[0, 1.5]} yDomain={[0, 1.5]} equal width={340} height={340}
        xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 0.5, 1, 1.5]} xLabel="radius at one crossing" yLabel="radius one turn later"
        series={[{ points: [[0, 0], [1.5, 1.5]], colour: c.guide, dashed: true }, { points: dynSamples(0, 1.5, P, 150), colour: c.derived }]}>
        {({ x, y }) => s.r0 > 0 && <g>
          <polyline fill="none" stroke={c.first} strokeWidth={1.8} points={[[returns[0], 0], [returns[0], returns[1]], [returns[1], returns[1]], [returns[1], returns[2]], [returns[2], returns[2]]].map(([u, v]) => `${x(u)},${y(v)}`).join(' ')} />
          {s.a > 0 && <DynPoint x={x(Math.sqrt(s.a))} y={y(Math.sqrt(s.a))} colour={c.derived} />}
        </g>}
      </DynPlot>
      <DynKey items={[[{ colour: c.derived }, 'section: p = 0, q > 0, crossed upward'], [{ colour: c.guide, marker: 'ring' }, 'starting section point'], [{ colour: c.derived, marker: 'filled' }, 'returns after 2π and 4π']]} />
    </DynFigure>
    <HopfControls s={s} mode="return" />
    <FlowReadout>{s.r0 === 0 ? 'Radius 0 never leaves the origin, so it has no nontrivial crossing.' : <>Starting section point {dynNumber(returns[0], 6)}; returns after 2π and 4π: <strong>{dynNumber(returns[1], 6)}</strong>, <strong>{dynNumber(returns[2], 6)}</strong>. </>}{multiplier ? <>Fixed radius √a = {dynNumber(Math.sqrt(s.a), 4)} with radial return multiplier e<sup>−4πa</sup> = <strong>{dynNumber(multiplier, 6)}</strong>.</> : ' For a ≤ 0 there is no positive fixed radius and no attracting cycle.'}</FlowReadout>
  </FlowLab>;
}

// D26 — a trapping annulus for a = 0.25.
export function TrappingAnnulus() {
  return <DynFigure id="D26" label="Annulus 0.25 ≤ r ≤ 0.75 with inward-pointing radial rates on both edges"
    caption="For a = 0.25 the radial rate is r(0.25 − r²): +0.046875 on the inner circle r = 0.25 and −0.234375 on the outer circle r = 0.75, so both boundaries push trajectories into the annulus. The origin lies in the excluded hole, and θ′ = 1 rules out any equilibrium inside.">
    <DynPlot label="Shaded ring between radius 0.25 and 0.75; short arrows point outward on the inner edge and inward on the outer edge" xDomain={[-0.9, 0.9]} yDomain={[-0.9, 0.9]} equal width={360} height={360}
      xTicks={[-0.75, -0.25, 0.25, 0.75]} yTicks={[-0.75, 0, 0.75]} xLabel="q" yLabel="p">
      {({ x, y }) => {
        const unit = x(1) - x(0);
        return <g>
          <path fillRule="evenodd" fill="#bb9be81f" d={`M ${x(0.75)} ${y(0)} A ${0.75 * unit} ${0.75 * unit} 0 1 0 ${x(-0.75)} ${y(0)} A ${0.75 * unit} ${0.75 * unit} 0 1 0 ${x(0.75)} ${y(0)} Z M ${x(0.25)} ${y(0)} A ${0.25 * unit} ${0.25 * unit} 0 1 0 ${x(-0.25)} ${y(0)} A ${0.25 * unit} ${0.25 * unit} 0 1 0 ${x(0.25)} ${y(0)} Z`} />
          <circle cx={x(0)} cy={y(0)} r={0.25 * unit} fill="none" stroke={c.derived} /><circle cx={x(0)} cy={y(0)} r={0.75 * unit} fill="none" stroke={c.derived} />
          {[0, 1, 2, 3, 4, 5].map(k => { const angle = k * Math.PI / 3 + 0.3; const u = Math.cos(angle), v = Math.sin(angle);
            return <g key={k}>
              <DynArrow x1={x(0.25 * u)} y1={y(0.25 * v)} x2={x(0.4 * u)} y2={y(0.4 * v)} colour={c.first} width={1.8} head={6} />
              <DynArrow x1={x(0.85 * u)} y1={y(0.85 * v)} x2={x(0.7 * u)} y2={y(0.7 * v)} colour={c.first} width={1.8} head={6} />
              <DynArrow x1={x(0.5 * u)} y1={y(0.5 * v)} x2={x(0.5 * u - 0.12 * v)} y2={y(0.5 * v + 0.12 * u)} colour={c.second} width={1.4} head={5} />
            </g>; })}
          <DynPoint x={x(0)} y={y(0)} kind="open" colour={c.text} r={4} />
        </g>;
      }}
    </DynPlot>
    <DynKey items={[[{ colour: c.first }, 'radial rate on a boundary'], [{ colour: c.second }, 'rotation θ′ = 1'], [{ colour: c.derived }, 'annulus edges r = 0.25 and r = 0.75']]} />
  </DynFigure>;
}
