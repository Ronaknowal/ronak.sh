import { DynArrow, DynFigure, DynKey, DynPlot, DynPoint, DynScene, DynText, dynColours as c, dynNumber, dynSamples, useDynLabelScale } from './DynamicalSystemsReadingPrimitives.jsx';

// D01 — position alone does not determine the next position; velocity completes the state.
export function CompleteState() {
  const x = value => 50 + (value + 2) / 4 * 340;
  const row = (y, velocity, colour, name) => <g key={name}>
    <line x1={x(-2)} x2={x(2)} y1={y} y2={y} stroke={c.guide} />
    {[-2, -1, 0, 1, 2].map(tick => <g key={tick}>
      <line x1={x(tick)} x2={x(tick)} y1={y - 5} y2={y + 5} stroke={c.guide} />
      <DynText x={x(tick)} y={y + 24} anchor="middle" colour="#c8c5bf">{dynNumber(tick)}</DynText>
    </g>)}
    <rect x={x(0) - 18} y={y - 30} width={36} height={20} rx={4} fill={colour} />
    <circle cx={x(0) - 10} cy={y - 7} r={4} fill="#1a1a1a" stroke={colour} />
    <circle cx={x(0) + 10} cy={y - 7} r={4} fill="#1a1a1a" stroke={colour} />
    <DynArrow x1={x(0)} y1={y - 42} x2={x(velocity)} y2={y - 42} colour={colour} />
    <DynText x={x(velocity) + (velocity > 0 ? 8 : -8)} y={y - 37} anchor={velocity > 0 ? 'start' : 'end'} colour={colour}>
      velocity {velocity > 0 ? '+1' : '−1'}
    </DynText>
    <rect x={x(0.25 * velocity) - 18} y={y - 30} width={36} height={20} rx={4} fill="none"
      stroke={colour} strokeDasharray="4 3" />
    <DynText x={x(0.25 * velocity)} y={y + 52} anchor="middle" colour={colour}>
      after 0.25: {dynNumber(0.25 * velocity)}
    </DynText>
    <DynText x={12} y={y - 68} colour={colour} weight={600}>{name}</DynText>
  </g>;
  return <DynFigure id="D01" label="Two carts at the same position with opposite velocities"
    caption="Both carts sit at position 0. The upper cart has velocity +1 and the dashed outline shows it at +0.25 a quarter time unit later; the lower cart has velocity −1 and reaches −0.25. Position is the same, the state (position, velocity) is not.">
    <DynScene label="Two position rulers from −2 to 2 with a cart at 0 on each; arrows show velocity +1 and −1 and dashed outlines show positions +0.25 and −0.25 after 0.25 time units" width={440} height={300}>
      {row(100, 1, c.first, 'Cart A')}
      {row(240, -1, c.second, 'Cart B')}
    </DynScene>
  </DynFigure>;
}

// D02 — a rate (slope) times a width gives a tangent increment, not the exact change.
export function RateAndIncrement() {
  const exact = dynSamples(0, 0.5, t => 8 * Math.exp(-2 * t));
  return <DynFigure id="D02" label="Instantaneous slope versus finite increment for cooling"
    caption={<>Excess temperature x(t) = 8e<sup>−2t</sup>. At t = 0 the slope is −16 degrees per minute. Following that slope across the width h = 0.25 lowers x by 4 to 4.000; the exact state at t = 0.25 is 8e<sup>−0.5</sup> ≈ 4.852245.</>}>
    <DynKey items={[[{ colour: c.exact, shape: 'dashed' }, 'exact cooling curve'], [{ colour: c.correction }, 'tangent line, slope −16'], [{ colour: c.first, shape: 'dot' }, 'start (0, 8)']]} />
    <DynPlot label="Cooling curve from 8 with its tangent at t=0 reaching 4 at t=0.25 while the exact curve is at 4.852" xDomain={[0, 0.5]} yDomain={[0, 9]}
      xTicks={[0, 0.25, 0.5]} yTicks={[0, 4, 8]} xLabel="time t (minutes)" yLabel="excess temperature x (degrees)"
      series={[{ points: exact, colour: c.exact, dashed: true }, { points: [[0, 8], [0.25, 4]], colour: c.correction }]}>
      {({ x, y }) => <g>
        <DynPoint x={x(0)} y={y(8)} colour={c.first} />
        <DynPoint x={x(0.25)} y={y(4)} kind="square" colour={c.correction} r={5} />
        <DynPoint x={x(0.25)} y={y(8 * Math.exp(-0.5))} kind="open" colour={c.exact} r={5} />
        <line x1={x(0)} x2={x(0.25)} y1={y(8)} y2={y(8)} stroke={c.guide} strokeDasharray="3 3" />
        <DynText x={x(0.125)} y={y(8) - 8} anchor="middle" colour="#c8c5bf">width h = 0.25</DynText>
        <DynArrow x1={x(0.25)} y1={y(8)} x2={x(0.25)} y2={y(4) + 6} colour={c.correction} width={1.6} />
        <DynText x={x(0.25) - 8} y={y(4) + 26} anchor="end" colour={c.correction}>h·(−16) = −4</DynText>
        <DynText x={x(0.25) + 10} y={y(8 * Math.exp(-0.5)) - 8} colour={c.exact}>exact 4.852245</DynText>
      </g>}
    </DynPlot>
  </DynFigure>;
}

// D03 — exact flow composes; Euler samples follow a different discrete rule.
export function ExactAndEulerSamples() {
  const exact = dynSamples(0, 0.75, t => 8 * Math.exp(-2 * t));
  const euler = [[0, 8], [0.25, 4], [0.5, 2], [0.75, 1]];
  return <DynFigure id="D03" label="Exact cooling samples beside Euler updates at the same times"
    caption="At t = 0, 0.25, 0.5 and 0.75 the exact states are 8, 4.852245, 2.943036 and 1.785041; Euler with h=0.25 gives 8, 4, 2 and 1. The dotted segments only connect update results; they are not a flow between samples. Below, two exact quarter-steps compose into one half-step: Φ₀.₅(x)=Φ₀.₂₅(Φ₀.₂₅(x)).">
    <DynKey items={[[{ colour: c.exact, shape: 'dashed' }, 'exact flow'], [{ colour: c.correction, shape: 'square' }, 'Euler update result'], [{ colour: c.correction, shape: 'dotted' }, 'update order, not a trajectory']]} />
    <DynPlot label="Exact cooling curve and four Euler squares at 8, 4, 2 and 1" xDomain={[0, 0.75]} yDomain={[0, 9]}
      xTicks={[0, 0.25, 0.5, 0.75]} yTicks={[0, 2, 4, 8]} xLabel="time t" yLabel="x"
      series={[{ points: exact, colour: c.exact, dashed: true }, { points: euler, colour: c.correction, dotted: true, marks: 'square', markSize: 5 }]}>
      {({ x, y }) => <g>
        {[0.25, 0.5, 0.75].map(t => <DynPoint key={t} x={x(t)} y={y(8 * Math.exp(-2 * t))} kind="open" r={5} colour={c.exact} />)}
      </g>}
    </DynPlot>
    <DynScene label="Time strip: two exact quarter-minute flows composed equal one half-minute flow" width={440} height={124}>
      {[0, 0.25, 0.5].map(t => <g key={t}>
        <line x1={60 + t * 600} x2={60 + t * 600} y1={42} y2={58} stroke={c.guide} />
        <DynText x={60 + t * 600} y={78} anchor="middle" colour="#c8c5bf">{dynNumber(t)}</DynText>
      </g>)}
      <line x1={60} x2={360} y1={50} y2={50} stroke={c.guide} />
      <DynArrow x1={62} y1={36} x2={208} y2={36} colour={c.exact} width={1.6} />
      <DynArrow x1={212} y1={36} x2={358} y2={36} colour={c.exact} width={1.6} />
      <DynText x={135} y={26} anchor="middle" colour={c.exact}>Φ₀.₂₅</DynText>
      <DynText x={285} y={26} anchor="middle" colour={c.exact}>Φ₀.₂₅</DynText>
      <DynArrow x1={62} y1={96} x2={358} y2={96} colour={c.first} width={1.6} />
      <DynText x={210} y={116} anchor="middle" colour={c.first}>Φ₀.₅ = Φ₀.₂₅ ∘ Φ₀.₂₅</DynText>
    </DynScene>
  </DynFigure>;
}

// D04 — local existence does not promise a solution for all time.
export function LocalLifetime() {
  const curve = dynSamples(0, 0.95, t => 1 / (1 - t), 200);
  return <DynFigure id="D04" label="Solution of x′=x² from 1 reaching a pole at t=1"
    caption="x(t)=1/(1−t) leaves the drawing at x=10 (t=0.9) and grows without bound as t approaches 1. The maximal future interval is [0, 1); the branch beyond the pole is not a continuation of this solution.">
    <DynPlot label="Curve 1/(1−t) rising steeply toward a dashed vertical pole at t=1" xDomain={[0, 1.2]} yDomain={[0, 10]}
      xTicks={[0, 0.5, 1]} yTicks={[0, 5, 10]} xLabel="time t" yLabel="x(t)"
      references={[{ axis: 'x', value: 1, colour: c.correction }]}
      series={[{ points: curve, colour: c.first }]}>
      {({ x, y }) => <g>
        <DynPoint x={x(0)} y={y(1)} colour={c.first} />
        <DynText x={x(0) + 10} y={y(1) - 14} colour={c.first}>x(0) = 1</DynText>
        <line x1={x(0)} x2={x(0.3)} y1={y(0) - 10} y2={y(0) - 10} stroke={c.derived} strokeWidth={4} />
        <DynText x={x(0.5)} y={y(0) - 25} size={13} colour={c.derived}>locally valid</DynText>
        <DynText x={x(0.5)} y={y(0) - 5} size={13} colour={c.derived}>near t = 0</DynText>
        <DynArrow x1={x(0.88)} y1={y(8.3)} x2={x(0.9)} y2={y(9.8)} colour={c.first} />
        <DynText x={x(1) + 6} y={y(7.5)} colour={c.correction}>pole</DynText>
        <DynText x={x(0.02)} y={y(7.5)} colour={c.text}>maximal interval [0, 1)</DynText>
      </g>}
    </DynPlot>
  </DynFigure>;
}

// D05 — epsilon/delta tube: staying near versus leaving.
export function StabilityTube() {
  const decay = dynSamples(0, 2, t => 0.2 * Math.exp(-t));
  const growth = dynSamples(0, 2, t => 0.2 * Math.exp(t));
  const exit = Math.log(2.5);
  return <DynFigure id="D05" label="Stability tube of radius 0.5 with a starting band of radius 0.25"
    caption="The shaded tube |x| < ε = 0.5 and the starting band |x₀| < δ = 0.25. From x₀ = 0.2, x′=−x stays inside forever; x′=x leaves the tube at t = ln 2.5 ≈ 0.916291.">
    <DynKey items={[[{ colour: c.first }, 'x′ = −x from 0.2'], [{ colour: c.correction, shape: 'dashed' }, 'x′ = x from 0.2'], [{ colour: c.derived }, 'starting band δ']]} />
    <DynPlot label="A shaded band from −0.5 to 0.5; a decaying curve stays inside and a growing curve crosses 0.5 at t≈0.916" xDomain={[0, 2]} yDomain={[-0.6, 0.6]}
      xTicks={[0, 1, 2]} yTicks={[-0.5, -0.25, 0, 0.25, 0.5]} xLabel="time t" yLabel="x(t)"
      series={[{ points: decay, colour: c.first }, { points: growth, colour: c.correction, dashed: true }]}>
      {({ x, y }) => <g>
        <rect x={x(0)} y={y(0.5)} width={x(2) - x(0)} height={y(-0.5) - y(0.5)} fill="#ffffff0d" />
        <line x1={x(0)} x2={x(2)} y1={y(0.5)} y2={y(0.5)} stroke={c.guide} strokeDasharray="4 4" />
        <line x1={x(0)} x2={x(2)} y1={y(-0.5)} y2={y(-0.5)} stroke={c.guide} strokeDasharray="4 4" />
        <line x1={x(0) + 3} x2={x(0) + 3} y1={y(0.25)} y2={y(-0.25)} stroke={c.derived} strokeWidth={5} />
        <DynPoint x={x(exit)} y={y(0.5)} kind="ring" colour={c.correction} r={4} />
        <DynText x={x(exit) + 10} y={y(0.5) + 18} colour={c.correction}>exits at ln 2.5</DynText>
        <DynText x={x(0.3)} y={y(0.5) - 6} colour="#c8c5bf">ε = 0.5</DynText>
        <DynText x={x(0) + 12} y={y(-0.25) + 18} colour={c.derived}>δ = 0.25</DynText>
      </g>}
    </DynPlot>
  </DynFigure>;
}

// D06 — the same zero linearization, four different behaviours.
/** A curve's name and final value, right-aligned at its end and kept clear of the curve over the
 * label's whole width (the curve may rise or fall under a long label). */
function CurveEndLabel({ line, x, y }) {
  const scale = useDynLabelScale();
  const end = line.points[line.points.length - 1];
  const text = `${line.name} ${dynNumber(end[1])}`;
  const right = x(end[0]) - 4, left = right - [...text].length * 16 * .62 * scale;
  const under = line.points.filter(point => x(point[0]) >= left - 2).map(point => y(point[1]));
  const below = line.below && end[1] > 0.1;
  const baseline = below ? Math.max(...under) + 6 + 12 * scale : Math.min(...under) - 4 - 4 * scale;
  return <DynText x={right} y={baseline} anchor="end" colour={line.colour}>{text}</DynText>;
}
export function FourScalarRules() {
  const pair = (label, lines, caption) => <DynPlot label={label} xDomain={[0, 4]} yDomain={[0, 0.5]} width={420} height={250}
    xTicks={[0, 2, 4]} yTicks={[0, 0.25, 0.5]} xLabel="time t" yLabel="x(t)" series={lines}>
    {({ x, y }) => lines.map(line => <CurveEndLabel key={line.name} line={line} x={x} y={y} />)}
  </DynPlot>;
  return <DynFigure id="D06" label="Four scalar rules started at 0.25 compared over 0 ≤ t ≤ 4"
    caption="Values at t=4 from x₀ = 0.25: x′=−x gives 0.004579 (exponential return); x′=−x³ gives 0.204124 (algebraic return); x′=0 stays 0.25; x′=x³ gives 0.353553 and later reaches its pole at t=8, outside this window.">
    <div className="dyn-pair">
      {pair('Returning rules: exponential decay to 0.004579 and algebraic decay to 0.204124', [
        { name: 'x′=−x', points: dynSamples(0, 4, t => 0.25 * Math.exp(-t)), colour: c.first, below: true },
        { name: 'x′=−x³', points: dynSamples(0, 4, t => 0.25 / Math.sqrt(1 + 0.125 * t)), colour: c.derived },
      ])}
      {pair('Non-returning rules: constant 0.25 and departure to 0.353553', [
        { name: 'x′=0', points: dynSamples(0, 4, () => 0.25), colour: c.exact, dashed: true, below: true },
        { name: 'x′=x³', points: dynSamples(0, 4, t => 0.25 / Math.sqrt(1 - 0.125 * t)), colour: c.correction },
      ])}
    </div>
  </DynFigure>;
}

// D07 — the Jacobian maps a state disturbance to a rate disturbance.
export function JacobianDisturbance() {
  const plane = (label, title, children) => <DynPlot label={label} xDomain={[-0.25, 0.15]} yDomain={[-0.25, 0.15]} equal
    width={330} height={300} xTicks={[-0.2, 0, 0.1]} yTicks={[-0.2, 0, 0.1]} xLabel={title[0]} yLabel={title[1]}>{children}</DynPlot>;
  return <DynFigure id="D07" label="A state disturbance and the rate change it produces"
    caption="Left: the disturbance η=(0.1, 0.1) from the equilibrium (0, 0). Right, in rate units: the linear prediction Jη=(−0.1, −0.2), the actual rate change (−0.09, −0.2) and their remainder (0.01, 0), whose size is at most ‖η‖² = 0.02. The right plane holds rates, not a next state.">
    <DynKey items={[[{ colour: c.first }, 'state disturbance η'], [{ colour: c.exact, shape: 'dashed' }, 'linear prediction Jη'], [{ colour: c.second }, 'actual rate change'], [{ colour: c.correction, shape: 'dotted' }, 'remainder']]} />
    <div className="dyn-pair">
      {plane('State plane with the arrow from the origin to (0.1, 0.1)', ['q disturbance', 'p disturbance'], ({ x, y }) =>
        <g><DynArrow x1={x(0)} y1={y(0)} x2={x(0.1)} y2={y(0.1)} colour={c.first} />
          <DynText x={x(0) - 8} y={y(0.1) + 5} anchor="end" colour={c.first}>η = (0.1, 0.1)</DynText></g>)}
      {plane('Rate plane with the linear prediction (−0.1, −0.2), the actual change (−0.09, −0.2) and the remainder (0.01, 0)', ['q′ change', 'p′ change'], ({ x, y }) =>
        <g><DynArrow x1={x(0)} y1={y(0)} x2={x(-0.1)} y2={y(-0.2)} colour={c.exact} dashed />
          <DynArrow x1={x(0)} y1={y(0)} x2={x(-0.09)} y2={y(-0.2)} colour={c.second} />
          <line x1={x(-0.1)} x2={x(-0.09)} y1={y(-0.2)} y2={y(-0.2)} stroke={c.correction} strokeWidth={3} strokeDasharray="2 3" />
          <DynText x={x(-0.11)} y={y(-0.215) + 18} anchor="middle" colour={c.exact}>Jη</DynText>
          <DynText x={x(-0.07)} y={y(-0.09)} anchor="end" colour={c.second}>actual</DynText>
          <rect x={x(-0.115)} y={y(-0.185)} width={x(-0.08) - x(-0.115)} height={y(-0.215) - y(-0.185)} fill="none" stroke={c.guide} />
          <DynText x={x(-0.135)} y={y(-0.17)} anchor="end" colour={c.guide}>zoom</DynText>
          <DynText x={x(-0.135)} y={y(-0.17) + 24} anchor="end" colour={c.guide}>below</DynText></g>)}
    </div>
    <DynPlot label="Magnified tips (×10): the linear prediction ends at (−0.1, −0.2), the actual change at (−0.09, −0.2); the remainder (0.01, 0) joins them"
      xDomain={[-0.115, -0.08]} yDomain={[-0.215, -0.185]} equal width={440} height={260} xTicks={[-0.11, -0.1, -0.09, -0.08]} yTicks={[-0.21, -0.2, -0.19]}
      xLabel="q′ change (magnified ×10)" yLabel="p′ change">
      {({ x, y }) => <g>
        <line x1={x(-0.1)} y1={y(-0.2)} x2={x(-0.0925)} y2={y(-0.185)} stroke={c.exact} strokeDasharray="6 4" strokeWidth={2} />
        <line x1={x(-0.09)} y1={y(-0.2)} x2={x(-0.08325)} y2={y(-0.185)} stroke={c.second} strokeWidth={2} />
        <DynArrow x1={x(-0.1)} y1={y(-0.2)} x2={x(-0.09)} y2={y(-0.2)} colour={c.correction} width={3} />
        <DynPoint x={x(-0.1)} y={y(-0.2)} kind="open" colour={c.exact} r={5} /><DynPoint x={x(-0.09)} y={y(-0.2)} colour={c.second} r={5} />
        <DynText x={x(-0.1) - 10} y={y(-0.2) + 5} anchor="end" colour={c.exact}>Jη</DynText>
        <DynText x={x(-0.09) + 10} y={y(-0.2) + 5} colour={c.second}>actual</DynText>
        <DynText x={x(-0.095)} y={y(-0.2) + 38} anchor="middle" colour={c.correction}>remainder (0.01, 0)</DynText>
      </g>}
    </DynPlot>
  </DynFigure>;
}

// D08 — flow eigenvalues versus map multipliers.
export function StabilityRegions() {
  const plane = (label, kind) => <DynPlot label={label} xDomain={[-1.5, 1.5]} yDomain={[-1.5, 1.5]} equal width={330} height={330}
    xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="real part" yLabel="imaginary part">
    {({ x, y }) => kind === 'flow' ? <g>
      <rect x={x(-1.5)} y={y(1.5)} width={x(0) - x(-1.5)} height={y(-1.5) - y(1.5)} fill="#efb95f1f" />
      <line x1={x(0)} x2={x(0)} y1={y(1.5)} y2={y(-1.5)} stroke={c.text} strokeDasharray="6 4" />
      <DynPoint x={x(-1)} y={y(1)} colour={c.first} /><DynPoint x={x(-1)} y={y(-1)} colour={c.first} />
      <DynText x={x(-1) + 9} y={y(1) - 9} colour={c.first}>−1+i</DynText>
      <DynText x={x(-1) + 9} y={y(-1) + 20} colour={c.first}>−1−i</DynText>
      <DynPoint x={x(0)} y={y(0)} kind="neutral" colour={c.guide} />
      <DynText x={x(0) + 10} y={y(0) - 12} colour="#c8c5bf">0: inconclusive</DynText>
      <DynPoint x={x(1)} y={y(0)} kind="open" colour={c.correction} />
      <DynText x={x(1)} y={y(0) + 26} anchor="middle" colour={c.correction}>1</DynText>
      <DynText x={x(-1.45)} y={y(0.3)} colour={c.first}>Re λ &lt; 0</DynText>
    </g> : <g>
      <circle cx={x(0)} cy={y(0)} r={x(1) - x(0)} fill="#76b9ed1f" stroke={c.text} strokeDasharray="6 4" />
      <DynPoint x={x(0.5)} y={y(0.5)} colour={c.second} /><DynPoint x={x(0.5)} y={y(-0.5)} colour={c.second} />
      {/* The disc boundary leaves no room beside the dots, so each label sits just outside it on a leader. */}<line x1={x(0.5)} x2={x(0.5)} y1={y(0.5) - 8} y2={y(0.97) + 6} stroke={c.second} strokeWidth={1.2} />
      <line x1={x(0.5)} x2={x(0.5)} y1={y(-0.5) + 8} y2={y(-1.15) - 20} stroke={c.second} strokeWidth={1.2} />
      <DynText x={x(0.4)} y={y(0.97)} colour={c.second}>0.5+0.5i</DynText>
      <DynText x={x(0.4)} y={y(-1.15)} colour={c.second}>0.5−0.5i</DynText>
      <DynPoint x={x(1)} y={y(0)} kind="neutral" colour={c.guide} />
      <DynText x={x(1) + 5} y={y(0) - 13} colour="#c8c5bf">1</DynText>
      <DynPoint x={x(1.2)} y={y(0)} kind="open" colour={c.correction} />
      <DynText x={x(1.2)} y={y(0) + 26} anchor="middle" colour={c.correction}>1.2</DynText>
      <DynText x={x(-1.45)} y={y(1.3)} colour={c.second}>|μ| &lt; 1</DynText>
    </g>}
  </DynPlot>;
  return <DynFigure id="D08" label="Continuous-time stability half-plane beside the discrete-time unit disc"
    caption="Left (flow, eigenvalues λ in inverse time units): the strict left half-plane is shaded and −1±i lies inside it. Right (map, dimensionless per-update multipliers μ): the open unit disc is shaded and 0.5±0.5i, of magnitude √0.5, lies inside. Dashed boundaries — real part 0 for a flow, magnitude 1 for a map — leave the linear test inconclusive; 1 and 1.2 lie on or outside them.">
    <DynKey items={[[{ colour: c.first, marker: 'filled' }, 'filled: inside the strict region'], [{ colour: c.guide, marker: 'neutral' }, 'dashed ring with a centre dot: on the boundary, test inconclusive'], [{ colour: c.correction, marker: 'open' }, 'open: unstable']]} />
    <div className="dyn-pair">{plane('Flow plane: shaded left half-plane with points −1±i, 0 and 1', 'flow')}{plane('Map plane: shaded unit disc with points 0.5±0.5i, 1 and 1.2', 'map')}</div>
  </DynFigure>;
}
